import { Source } from './types.ts';

export async function rankSources(sources: Source[], queryEmbedding?: number[]): Promise<Source[]> {
    // 1. Deduplicate by URL
    const uniqueSources = new Map<string, Source>();
    sources.forEach(source => {
        if (!uniqueSources.has(source.url)) {
            uniqueSources.set(source.url, source);
        }
    });

    let ranked = Array.from(uniqueSources.values());

    // 2. Sort by score (fallback to original scoring for now)
    // TODO: Semantic reranking disabled temporarily due to API rate limits
    // Will be re-enabled after optimizing embedding batch processing
    ranked = ranked.sort((a, b) => (b.score || 0) - (a.score || 0));

    // 3. Limit to top 5
    return ranked.slice(0, 5);
}
