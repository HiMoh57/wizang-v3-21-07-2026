import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        );

        // 1. Authentication
        const authHeader = req.headers.get('Authorization');
        if (!authHeader?.startsWith('Bearer sk_')) {
            return new Response(JSON.stringify({ error: "Unauthorized: Missing or invalid API key format" }), {
                status: 401,
                headers: { ...corsHeaders, "Content-Type": "application/json" }
            });
        }

        const apiKey = authHeader.split(' ')[1];
        // In a real app, we'd hash the key. For MVP, we might store it directly or hash it here.
        // Let's assume we store a hash.
        const keyHash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(apiKey));
        const keyHashHex = Array.from(new Uint8Array(keyHash)).map(b => b.toString(16).padStart(2, '0')).join('');

        const { data: keyData, error: keyError } = await supabaseClient
            .from('api_keys')
            .select('id, status, rate_limit')
            .eq('key_hash', keyHashHex)
            .single();

        if (keyError || !keyData || keyData.status !== 'active') {
            return new Response(JSON.stringify({ error: "Unauthorized: Invalid or revoked API key" }), {
                status: 401,
                headers: { ...corsHeaders, "Content-Type": "application/json" }
            });
        }

        // 1.5 Monthly Quota Check
        const currentMonth = new Date().toISOString().slice(0, 7) + '-01'; // YYYY-MM-01
        const MONTHLY_LIMIT = 1000; // Hardcoded for now, could be column in api_keys

        const { data: monthlyData } = await supabaseClient
            .from('monthly_api_usage')
            .select('request_count, warning_sent')
            .eq('key_id', keyData.id)
            .eq('month', currentMonth)
            .maybeSingle();

        const currentUsage = monthlyData?.request_count ?? 0;

        if (currentUsage >= MONTHLY_LIMIT) {
            return new Response(JSON.stringify({ error: "Monthly Quota Exceeded" }), {
                status: 429,
                headers: { ...corsHeaders, "Content-Type": "application/json" }
            });
        }

        // 1.6 Soft Limit Warning (80%)
        const SOFT_LIMIT = MONTHLY_LIMIT * 0.8;
        if (currentUsage >= SOFT_LIMIT && !monthlyData?.warning_sent) {
            // Async Trigger Warning
            Promise.all([
                supabaseClient.functions.invoke('send-email', {
                    body: {
                        type: 'quota_warning',
                        data: {
                            email: 'user_email_placeholder@wizang.ai', // TODO: Fetch user email
                            usage: currentUsage,
                            limit: MONTHLY_LIMIT,
                            percent: Math.round((currentUsage / MONTHLY_LIMIT) * 100)
                        }
                    }
                }),
                supabaseClient.rpc('mark_warning_sent', {
                    p_key_id: keyData.id,
                    p_month: currentMonth
                })
            ]).catch(err => console.error("Failed to process soft limit:", err));
        }

        // 2. Rate Limiting (MVP: Database-based)
        const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
        const { count, error: usageError } = await supabaseClient
            .from('api_usage')
            .select('id', { count: 'exact', head: true })
            .eq('key_id', keyData.id)
            .gte('created_at', oneMinuteAgo);

        if (usageError) {
            console.error("Rate limit check failed:", usageError);
            // Fail open or closed? Let's fail open for now but log error.
        } else if (count !== null && count >= keyData.rate_limit) {
            return new Response(JSON.stringify({ error: "Too Many Requests" }), {
                status: 429,
                headers: {
                    ...corsHeaders,
                    "Content-Type": "application/json",
                    "X-RateLimit-Limit": keyData.rate_limit.toString(),
                    "X-RateLimit-Remaining": "0",
                    "X-RateLimit-Reset": new Date(Date.now() + 60000).toISOString() // Approximate
                }
            });
        }

        // 3. Forward to Internal Engine via raw Fetch (supports streaming)
        const body = await req.json();
        const { query, domain_hint, format, max_results, include_embeddings, skip_summarization, stream } = body;

        if (!query) {
            return new Response(JSON.stringify({ error: "Missing query parameter" }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" }
            });
        }

        const t0 = Date.now();

        const liveAnswerUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/live-answer`;
        const engineResponse = await fetch(liveAnswerUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query, domain_hint, format, max_results, skip_summarization, stream })
        });

        const latency = Date.now() - t0;

        // 4. Log Usage (Async)
        supabaseClient.from('api_usage').insert({
            key_id: keyData.id,
            endpoint: 'v1/enrich',
            status_code: engineResponse.ok ? 200 : engineResponse.status,
            latency_ms: latency
        }).then(({ error }) => {
            if (error) console.error("Failed to log usage:", error);
        });

        if (!engineResponse.ok) {
            console.error("Engine error:", engineResponse.statusText);
            return new Response(JSON.stringify({ error: "Internal Engine Error" }), {
                status: engineResponse.status,
                headers: { ...corsHeaders, "Content-Type": "application/json" }
            });
        }

        // 5. Increment Monthly Quota (Async)
        supabaseClient.rpc('increment_monthly_usage', {
            p_key_id: keyData.id,
            p_month: currentMonth
        }).then(({ error }) => {
            if (error) console.error("Failed to increment quota:", error);
        });

        if (stream) {
            // Proxy the SSE stream directly back to the client
            return new Response(engineResponse.body, {
                headers: {
                    ...corsHeaders,
                    "Content-Type": "text/event-stream",
                    "X-RateLimit-Limit": keyData.rate_limit.toString(),
                    "X-RateLimit-Remaining": (keyData.rate_limit - (count || 0) - 1).toString()
                }
            });
        }

        // For non-streaming requests, parse JSON and process related questions
        const engineResult = await engineResponse.json();

        // 3.5 Related Queries Service (Parallel)
        let relatedQuestions: string[] = [];
        if (engineResult?.embedding) {
            const { data: related } = await supabaseClient.rpc('match_related_queries', {
                query_embedding: engineResult.embedding,
                match_threshold: 0.75,
                match_count: 3
            });
            if (related) {
                relatedQuestions = related.map((r: any) => r.query).filter((q: string) => q !== query);
            }
        }

        const { embedding, ...publicResult } = engineResult || {};
        const enrichedResult = {
            ...publicResult,
            related_questions: relatedQuestions,
            ...(include_embeddings ? { embedding: engineResult.embedding } : {})
        };

        // 6. Return Response
        return new Response(JSON.stringify(enrichedResult), {
            headers: {
                ...corsHeaders,
                "Content-Type": "application/json",
                "X-RateLimit-Limit": keyData.rate_limit.toString(),
                "X-RateLimit-Remaining": (keyData.rate_limit - (count || 0) - 1).toString()
            }
        });

    } catch (error) {
        console.error("API Error:", error);
        return new Response(JSON.stringify({ error: "Internal Server Error" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
    }
});
