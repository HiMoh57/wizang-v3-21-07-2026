// ============================================================================
// Wizang v2 Embedder — Gemini Embedding via REST with timeout
// Model: gemini-embedding-001 (confirmed available)
// Non-blocking: failures return undefined, never crash the pipeline
// ============================================================================

const EMBED_TIMEOUT_MS = 3000;

export async function generateEmbedding(text: string): Promise<number[] | undefined> {
    const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");
    if (!GOOGLE_API_KEY) return undefined;

    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), EMBED_TIMEOUT_MS);

        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-embedding-001:embedContent?key=${GOOGLE_API_KEY}`;

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: { parts: [{ text }] } }),
            signal: controller.signal
        });

        clearTimeout(timer);

        if (!response.ok) {
            const errorBody = await response.text();
            console.warn(`Embedding API error ${response.status}: ${errorBody}`);
            return undefined;
        }

        const data = await response.json();
        return data.embedding?.values;
    } catch (error: any) {
        if (error.name === 'AbortError') {
            console.warn("Embedding timed out (non-blocking)");
        } else {
            console.warn("Embedding failed (non-blocking):", error.message);
        }
        return undefined;
    }
}

export function cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
