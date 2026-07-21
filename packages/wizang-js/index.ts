export interface WizangConfig {
    apiKey: string;
    baseUrl?: string;
}

export interface EnrichOptions {
    domain_hint?: 'finance' | 'weather' | 'general' | 'sports';
    format?: 'summary' | 'raw';
    max_results?: number;
    skip_summarization?: boolean;
    include_embeddings?: boolean;
}

export interface SearchOptions {
    domain_hint?: 'finance' | 'weather' | 'general' | 'sports';
    max_results?: number;
}

export interface Source {
    title: string;
    url: string;
    snippet: string;
    score?: number;
    confidence?: number;
    timestamp?: string;
    published_at?: string;
}

export interface Intent {
    type: 'general' | 'finance' | 'weather' | 'sports';
    keywords: string[];
    ticker?: string;
    location?: string;
}

export interface RateLimitInfo {
    limit: number;
    remaining: number;
    reset: string | null;
}

export interface EnrichResponse {
    id: string;
    answer: string;
    sources: Source[];
    intent?: Intent;
    related_questions?: string[];
    embedding?: number[];
    meta: {
        latency_ms: number;
        fetch_latency_ms?: number;
        rank_latency_ms?: number;
        summarize_latency_ms?: number;
        cache_hit: boolean;
        api_source?: string;
        cached_at?: string;
        rate_limit?: RateLimitInfo;
    };
}

export interface SearchResponse {
    id: string;
    query: string;
    sources: Source[];
    meta: {
        latency_ms: number;
        api_source?: string;
        rate_limit?: RateLimitInfo;
    };
}

export type WizangStreamEvent =
    | { type: 'metadata'; data: Omit<EnrichResponse, 'answer'> }
    | { type: 'chunk'; text: string }
    | { type: 'error'; error: string };

export class WizangClient {
    private apiKey: string;
    private baseUrl: string;

    constructor(config: WizangConfig) {
        if (!config.apiKey) {
            throw new Error('WizangClient Error: apiKey is required');
        }
        this.apiKey = config.apiKey;
        this.baseUrl = config.baseUrl || 'https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1';
    }

    private parseRateLimitHeaders(headers: Headers): RateLimitInfo {
        const limitStr = headers.get('X-RateLimit-Limit');
        const remainingStr = headers.get('X-RateLimit-Remaining');
        const resetStr = headers.get('X-RateLimit-Reset');

        return {
            limit: limitStr ? parseInt(limitStr, 10) : 0,
            remaining: remainingStr ? parseInt(remainingStr, 10) : 0,
            reset: resetStr,
        };
    }

    /**
     * Fetch enriched context and a synthesized answer for a query.
     */
    async enrich(query: string, options: EnrichOptions = {}): Promise<EnrichResponse> {
        const response = await fetch(`${this.baseUrl}/v1-enrich`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query,
                ...options,
            }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(`Wizang API Error: ${response.status} ${response.statusText} - ${JSON.stringify(error)}`);
        }

        const data = (await response.json()) as EnrichResponse;

        if (data.meta) {
            data.meta.rate_limit = this.parseRateLimitHeaders(response.headers);
        }

        return data;
    }

    /**
     * Stream real-time synthesized answers for a query.
     */
    async *enrichStream(query: string, options: EnrichOptions = {}): AsyncGenerator<WizangStreamEvent, void, unknown> {
        const response = await fetch(`${this.baseUrl}/v1-enrich`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query,
                stream: true,
                ...options,
            }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(`Wizang API Error: ${response.status} ${response.statusText} - ${JSON.stringify(error)}`);
        }

        if (!response.body) {
            throw new Error('Wizang API Error: Response body is null');
        }

        const rateLimit = this.parseRateLimitHeaders(response.headers);
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        try {
            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed) continue;
                    if (trimmed.startsWith('data: ')) {
                        const dataStr = trimmed.slice(6).trim();
                        if (dataStr === '[DONE]') return;
                        try {
                            const parsed = JSON.parse(dataStr) as WizangStreamEvent;
                            if (parsed.type === 'metadata' && parsed.data) {
                                parsed.data.meta = parsed.data.meta || {};
                                parsed.data.meta.rate_limit = rateLimit;
                            }
                            yield parsed;
                        } catch (e) {
                            console.error('Failed to parse SSE chunk:', dataStr, e);
                        }
                    }
                }
            }

            if (buffer.trim()) {
                const trimmed = buffer.trim();
                if (trimmed.startsWith('data: ')) {
                    const dataStr = trimmed.slice(6).trim();
                    if (dataStr !== '[DONE]') {
                        try {
                            const parsed = JSON.parse(dataStr) as WizangStreamEvent;
                            if (parsed.type === 'metadata' && parsed.data) {
                                parsed.data.meta = parsed.data.meta || {};
                                parsed.data.meta.rate_limit = rateLimit;
                            }
                            yield parsed;
                        } catch (e) {
                            console.error('Failed to parse SSE chunk:', dataStr, e);
                        }
                    }
                }
            }
        } finally {
            reader.releaseLock();
        }
    }

    /**
     * Search only (returns cited web search sources without summary overhead).
     */
    async search(query: string, options: SearchOptions = {}): Promise<SearchResponse> {
        const response = await fetch(`${this.baseUrl}/v1-search`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query,
                ...options,
            }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(`Wizang API Error: ${response.status} ${response.statusText} - ${JSON.stringify(error)}`);
        }

        const data = (await response.json()) as SearchResponse;

        if (data.meta) {
            data.meta.rate_limit = this.parseRateLimitHeaders(response.headers);
        }

        return data;
    }
}
