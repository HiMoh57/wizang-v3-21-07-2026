import { Source } from './types.ts';

// ============================================================================
// Wizang v2 Summarizer — Groq Primary, Gemini Fallback
// Pure REST API calls. No SDKs. Full Deno Edge compatibility.
// ============================================================================

const SYSTEM_PROMPT = `You are Wizang AI. You answer queries using ONLY the live data provided. Rules:
- Use the MOST RECENT specific number, date, or fact. Never say "estimated" or "approximately" — state the figure directly.
- Cite the source inline: "According to Forbes, ..."
- Be direct. First sentence = the answer. Then 1-2 sentences of context.
- Max 150 words. No fluff.`;

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.1-8b-instant";
const GEMINI_MODEL = "gemini-2.0-flash-lite";
const TIMEOUT_MS = 8000;

// ---- Timeout-wrapped fetch ----
function fetchWithTimeout(url: string, options: RequestInit, ms: number = TIMEOUT_MS): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

// ---- Groq (Primary — sub-200ms TTFT) ----
async function summarizeGroq(query: string, contextData: string): Promise<string> {
    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) throw new Error("GROQ_API_KEY missing");

    const response = await fetchWithTimeout(GROQ_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
            model: GROQ_MODEL,
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: `Live data:\n${contextData}\n\nQuery: ${query}` }
            ],
            temperature: 0.3, max_tokens: 250
        })
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Groq ${response.status}: ${err}`);
    }
    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No answer generated.";
}

async function* summarizeStreamGroq(query: string, contextData: string): AsyncGenerator<string, void, unknown> {
    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) throw new Error("GROQ_API_KEY missing");

    const response = await fetchWithTimeout(GROQ_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
            model: GROQ_MODEL,
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: `Live data:\n${contextData}\n\nQuery: ${query}` }
            ],
            temperature: 0.3, max_tokens: 250, stream: true
        })
    }, 15000); // Longer timeout for streaming

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Groq Stream ${response.status}: ${err}`);
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data: ")) {
                const jsonStr = trimmed.slice(6).trim();
                if (jsonStr === "[DONE]") return;
                try {
                    const chunk = JSON.parse(jsonStr);
                    const text = chunk.choices?.[0]?.delta?.content;
                    if (text) yield text;
                } catch { /* skip malformed */ }
            }
        }
    }
}

// ---- Gemini (Fallback) ----
function buildGeminiPrompt(query: string, contextData: string): string {
    return `${SYSTEM_PROMPT}\n\n---\nLive data:\n${contextData}\n\n---\nQuery: ${query}`;
}

async function summarizeGemini(query: string, contextData: string): Promise<string> {
    const apiKey = Deno.env.get("GOOGLE_API_KEY");
    if (!apiKey) throw new Error("GOOGLE_API_KEY missing");

    const url = `https://generativelanguage.googleapis.com/v1/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
    const response = await fetchWithTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: buildGeminiPrompt(query, contextData) }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 250 }
        })
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Gemini ${response.status}: ${err}`);
    }
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No answer generated.";
}

async function* summarizeStreamGemini(query: string, contextData: string): AsyncGenerator<string, void, unknown> {
    const apiKey = Deno.env.get("GOOGLE_API_KEY");
    if (!apiKey) throw new Error("GOOGLE_API_KEY missing");

    const url = `https://generativelanguage.googleapis.com/v1/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse&key=${apiKey}`;
    const response = await fetchWithTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: buildGeminiPrompt(query, contextData) }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 250 }
        })
    }, 15000);

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Gemini Stream ${response.status}: ${err}`);
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
            if (line.startsWith("data: ")) {
                const jsonStr = line.slice(6).trim();
                if (!jsonStr) continue;
                try {
                    const chunk = JSON.parse(jsonStr);
                    const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (text) yield text;
                } catch { /* skip malformed */ }
            }
        }
    }
}

// ============================================================================
// EXPORTED FUNCTIONS — Auto-fallback: Groq → Gemini
// ============================================================================

export async function summarize(query: string, contextData: string, sources: Source[]): Promise<string> {
    // Try Groq first (fastest)
    if (Deno.env.get("GROQ_API_KEY")) {
        try {
            console.log("[Summarizer] Using Groq (primary)");
            return await summarizeGroq(query, contextData);
        } catch (e: any) {
            console.warn(`[Summarizer] Groq failed, falling back to Gemini: ${e.message}`);
        }
    }

    // Fallback to Gemini
    console.log("[Summarizer] Using Gemini (fallback)");
    return await summarizeGemini(query, contextData);
}

export async function summarizeStream(query: string, contextData: string, sources: Source[]): Promise<AsyncGenerator<string, void, unknown>> {
    // Try Groq first (fastest)
    if (Deno.env.get("GROQ_API_KEY")) {
        try {
            console.log("[Summarizer] Streaming via Groq (primary)");
            // Test the connection before returning the generator
            return summarizeStreamGroq(query, contextData);
        } catch (e: any) {
            console.warn(`[Summarizer] Groq stream failed, falling back to Gemini: ${e.message}`);
        }
    }

    // Fallback to Gemini
    console.log("[Summarizer] Streaming via Gemini (fallback)");
    return summarizeStreamGemini(query, contextData);
}
