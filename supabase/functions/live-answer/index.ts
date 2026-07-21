import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { detectIntent, fetchData } from './fetcher.ts';
import { rankSources } from './ranker.ts';
import { summarize, summarizeStream } from './summarizer.ts';
import { EnrichResponse } from './types.ts';
import { generateEmbedding } from './embedder.ts';

// ============================================================================
// Wizang v2 Engine — Parallel execution, fail-open writes, semantic cache
// ============================================================================

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function createQueryHash(query: string): Promise<string> {
    const msgUint8 = new TextEncoder().encode(query.toLowerCase().trim());
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 32);
}

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const startTime = Date.now();
        const { query, skip_summarization, domain_hint, format, max_results, stream } = await req.json();

        if (!query || typeof query !== "string") {
            throw new Error("Query is required and must be a string");
        }

        const sanitizedQuery = query.trim();
        if (sanitizedQuery.length < 3 || sanitizedQuery.length > 500) {
            throw new Error("Query must be between 3 and 500 characters");
        }

        console.log(`Processing query: ${sanitizedQuery} (Stream: ${stream})`);

        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

        if (!supabaseUrl || !supabaseKey) {
            throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
        }

        const supabase = createClient(supabaseUrl, supabaseKey);

        // Auth (non-blocking — anonymous users are allowed)
        let userId: string | null = null;
        const authHeader = req.headers.get("authorization");
        if (authHeader) {
            try {
                const token = authHeader.replace("Bearer ", "");
                const { data: { user } } = await supabase.auth.getUser(token);
                userId = user?.id || null;
            } catch { /* anonymous is fine */ }
        }

        // =====================================================================
        // FAST PATH 1: Exact hash cache check
        // =====================================================================
        const queryHash = await createQueryHash(sanitizedQuery);

        const { data: hashMatch } = await supabase
            .from("query_cache")
            .select("*")
            .eq("query_hash", queryHash)
            .gt("expires_at", new Date().toISOString())
            .maybeSingle();

        if (hashMatch) {
            console.log(`Cache HIT (hash) — ${Date.now() - startTime}ms`);
            return serveCacheHit(hashMatch, queryHash, startTime, stream, corsHeaders);
        }

        // =====================================================================
        // FAST PATH 2: Semantic cache (vector similarity > 0.90)
        // =====================================================================
        const embedding = await generateEmbedding(sanitizedQuery).catch(() => undefined);

        if (embedding) {
            try {
                const { data: semanticMatch } = await supabase.rpc('match_cached_queries', {
                    query_embedding: embedding,
                    match_threshold: 0.90,
                    match_count: 1
                });

                if (semanticMatch && semanticMatch.length > 0) {
                    const hit = semanticMatch[0];
                    console.log(`Cache HIT (semantic, sim=${hit.similarity?.toFixed(3)}) — ${Date.now() - startTime}ms`);
                    return serveCacheHit(
                        { answer: hit.answer, sources: hit.sources, created_at: new Date().toISOString() },
                        queryHash, startTime, stream, corsHeaders, 'semantic-cache'
                    );
                }
            } catch (e: any) {
                console.warn("Semantic cache check failed (non-blocking):", e.message);
            }
        }

        // =====================================================================
        // LIVE PATH: Fetch + Rank + Summarize
        // =====================================================================
        const intent = detectIntent(sanitizedQuery, domain_hint);

        const t1 = Date.now();
        const fetchResult = await fetchData(sanitizedQuery, intent, max_results);
        const fetchLatency = Date.now() - t1;

        const t2 = Date.now();
        const rankedSources = await rankSources(fetchResult.sources);
        const rankLatency = Date.now() - t2;

        // ----- STREAMING RESPONSE -----
        if (stream) {
            const encoder = new TextEncoder();
            const responseStream = new ReadableStream({
                async start(controller) {
                    try {
                        const metaEvent = {
                            type: 'metadata',
                            data: {
                                id: `live_${crypto.randomUUID().split('-')[0]}`,
                                sources: rankedSources,
                                intent,
                                meta: { latency_ms: Date.now() - startTime, fetch_latency_ms: fetchLatency, rank_latency_ms: rankLatency, api_source: fetchResult.sourceType, cache_hit: false }
                            }
                        };
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify(metaEvent)}\n\n`));

                        let fullAnswer = "";
                        if (!skip_summarization) {
                            const answerStream = await summarizeStream(sanitizedQuery, fetchResult.data, rankedSources);
                            for await (const chunk of answerStream) {
                                fullAnswer += chunk;
                                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'chunk', text: chunk })}\n\n`));
                            }
                        }

                        controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
                        controller.close();

                        // Background save — NEVER blocks the response
                        backgroundSave(supabase, queryHash, sanitizedQuery, fullAnswer, rankedSources, embedding, intent, fetchResult.sourceType, Date.now() - startTime, fetchLatency, rankLatency, userId);

                    } catch (err: any) {
                        console.error("Stream error:", err);
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`));
                        controller.close();
                    }
                }
            });

            return new Response(responseStream, {
                headers: { ...corsHeaders, "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive" }
            });
        }

        // ----- NON-STREAMING RESPONSE -----
        let answer = "";
        let summarizeLatency = 0;
        if (!skip_summarization) {
            const t3 = Date.now();
            answer = await summarize(sanitizedQuery, fetchResult.data, rankedSources);
            summarizeLatency = Date.now() - t3;
        }

        const totalLatency = Date.now() - startTime;

        // Background save — fail open
        backgroundSave(supabase, queryHash, sanitizedQuery, answer, rankedSources, embedding, intent, fetchResult.sourceType, totalLatency, fetchLatency, rankLatency, userId, summarizeLatency);

        const response: EnrichResponse = {
            id: `live_${crypto.randomUUID().split('-')[0]}`, answer, sources: rankedSources, intent, embedding,
            meta: { latency_ms: totalLatency, fetch_latency_ms: fetchLatency, rank_latency_ms: rankLatency, summarize_latency_ms: summarizeLatency, api_source: fetchResult.sourceType, cache_hit: false }
        };

        return new Response(JSON.stringify(response), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    } catch (error: any) {
        console.error("Pipeline error:", error);
        return new Response(JSON.stringify({ error: error.message || "Unknown error" }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
    }
});

// ============================================================================
// HELPER: Serve cache hit (used by both hash and semantic cache paths)
// ============================================================================
function serveCacheHit(
    cached: any, queryHash: string, startTime: number,
    stream: boolean, headers: Record<string, string>, source: string = 'cache'
) {
    const responseMeta = {
        id: `cache_${queryHash.substring(0, 8)}`,
        sources: cached.sources || [],
        intent: { type: 'general', keywords: [] },
        meta: { latency_ms: Date.now() - startTime, api_source: source, cache_hit: true, cached_at: cached.created_at }
    };

    if (stream) {
        const encoder = new TextEncoder();
        const responseStream = new ReadableStream({
            start(controller) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'metadata', data: responseMeta })}\n\n`));
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'chunk', text: cached.answer })}\n\n`));
                controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
                controller.close();
            }
        });
        return new Response(responseStream, { headers: { ...headers, "Content-Type": "text/event-stream" } });
    }

    const response: EnrichResponse = { answer: cached.answer, ...responseMeta };
    return new Response(JSON.stringify(response), { headers: { ...headers, "Content-Type": "application/json" } });
}

// ============================================================================
// HELPER: Background save (fail-open — never crashes the pipeline)
// ============================================================================
function backgroundSave(
    supabase: any, queryHash: string, queryText: string, answer: string,
    sources: any[], embedding: number[] | undefined, intent: any,
    sourceType: string, totalLatency: number, fetchLatency: number,
    rankLatency: number, userId: string | null, summarizeLatency?: number
) {
    let ttlMinutes = 10;
    if (intent.type === 'finance') ttlMinutes = 1;
    if (intent.type === 'weather') ttlMinutes = 30;

    Promise.all([
        supabase.from("query_cache").upsert({
            query_hash: queryHash, query_text: queryText, answer, sources, embedding,
            created_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString(),
        }, { onConflict: 'query_hash' }),
        supabase.from("query_analytics").insert({
            query: queryText, answer_length: answer.length, latency_ms: totalLatency,
            sources_count: sources.length, api_source: sourceType, cache_hit: false,
            user_id: userId, freshness_score: 0.95
        })
    ]).catch(e => console.warn("Background DB save failed (non-blocking):", e));
}
