export interface Intent {
    type: 'general' | 'finance' | 'weather' | 'sports';
    keywords: string[];
    ticker?: string;
    location?: string;
}

export interface Source {
    title: string;
    url: string;
    snippet: string;
    timestamp?: string;
    confidence?: number;
    score?: number;
}

export interface EnrichResponse {
    id: string;
    answer: string;
    sources: Source[];
    intent: Intent;
    embedding?: number[];
    meta: {
        latency_ms: number;
        fetch_latency_ms?: number;
        rank_latency_ms?: number;
        summarize_latency_ms?: number;
        api_source: string;
        cache_hit: boolean;
        cached_at?: string;
    };
}
