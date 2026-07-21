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

        // 2. Rate Limiting
        const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
        const { count, error: usageError } = await supabaseClient
            .from('api_usage')
            .select('id', { count: 'exact', head: true })
            .eq('key_id', keyData.id)
            .gte('created_at', oneMinuteAgo);

        if (usageError) {
            console.error("Rate limit check failed:", usageError);
        } else if (count !== null && count >= keyData.rate_limit) {
            return new Response(JSON.stringify({ error: "Too Many Requests" }), {
                status: 429,
                headers: {
                    ...corsHeaders,
                    "Content-Type": "application/json",
                    "X-RateLimit-Limit": keyData.rate_limit.toString(),
                    "X-RateLimit-Remaining": "0",
                    "X-RateLimit-Reset": new Date(Date.now() + 60000).toISOString()
                }
            });
        }

        // 3. Forward to Internal Engine
        const body = await req.json();
        const { query, domain_hint, max_results } = body;

        if (!query) {
            return new Response(JSON.stringify({ error: "Missing query parameter" }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" }
            });
        }

        const t0 = Date.now();

        // Invoke live-answer function with skip_summarization
        const { data: engineResult, error: engineError } = await supabaseClient.functions.invoke('live-answer', {
            body: {
                query,
                domain_hint,
                max_results,
                skip_summarization: true
            }
        });

        const latency = Date.now() - t0;

        // 4. Log Usage (Async)
        supabaseClient.from('api_usage').insert({
            key_id: keyData.id,
            endpoint: 'v1/search',
            status_code: engineError ? 500 : 200,
            latency_ms: latency
        }).then(({ error }) => {
            if (error) console.error("Failed to log usage:", error);
        });

        if (engineError) {
            console.error("Engine error:", engineError);
            return new Response(JSON.stringify({ error: "Internal Engine Error" }), {
                status: 500,
                headers: { ...corsHeaders, "Content-Type": "application/json" }
            });
        }

        // 5. Return Response (Sources Only)
        // engineResult is EnrichResponse. We want to return a cleaner SearchResponse.
        const searchResponse = {
            id: engineResult.id,
            query: query,
            sources: engineResult.sources,
            meta: {
                latency_ms: latency,
                api_source: engineResult.meta?.api_source
            }
        };

        return new Response(JSON.stringify(searchResponse), {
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
