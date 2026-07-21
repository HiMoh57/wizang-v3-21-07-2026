import { Intent, FetchResult, Source } from './types.ts';

// ============================================================================
// Wizang v2 Fetcher — Timeouts on ALL network calls, clean fallback chain
// ============================================================================

const FETCH_TIMEOUT_MS = 4000; // Hard cap: 4 seconds per external call

function fetchWithTimeout(url: string, options: RequestInit, ms: number = FETCH_TIMEOUT_MS): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

// ---- Intent Detection ----
export function detectIntent(query: string, domainHint?: string): Intent {
    const lowerQuery = query.toLowerCase();

    if (domainHint === 'weather') return { type: 'weather', keywords: ['weather'], location: query };
    if (domainHint === 'finance') return { type: 'finance', keywords: ['finance'], ticker: 'AAPL' };
    if (domainHint === 'news') return { type: 'news', keywords: ['news'] };
    if (domainHint === 'sports') return { type: 'sports', keywords: ['sports'] };
    if (domainHint === 'code') return { type: 'code', keywords: ['code'] };

    if (lowerQuery.includes('weather') || lowerQuery.includes('temperature') || lowerQuery.includes('forecast')) {
        const cityMatch = query.match(/(?:in|for|at)\s+([a-zA-Z\s]+)/i);
        const location = cityMatch ? cityMatch[1].trim() : query.replace(/weather|temperature|forecast/gi, '').trim();
        return { type: 'weather', keywords: ['weather'], location };
    }
    if (lowerQuery.includes('stock') || lowerQuery.includes('price') || lowerQuery.includes('market') ||
        lowerQuery.includes('ticker') || lowerQuery.includes('finance') || lowerQuery.includes('economy') ||
        lowerQuery.includes('fed') || lowerQuery.includes('interest rate') || lowerQuery.includes('inflation')) {
        return { type: 'finance', keywords: ['finance'] };
    }
    if (lowerQuery.includes('news') || lowerQuery.includes('latest') || lowerQuery.includes('update') || lowerQuery.includes('happening')) {
        return { type: 'news', keywords: ['news'] };
    }
    if (lowerQuery.includes('score') || lowerQuery.includes('game') || lowerQuery.includes('match') || lowerQuery.includes('won') || lowerQuery.includes('nfl') || lowerQuery.includes('nba')) {
        return { type: 'sports', keywords: ['sports'] };
    }
    if (lowerQuery.includes('code') || lowerQuery.includes('function') || lowerQuery.includes('error') || lowerQuery.includes('debug') || lowerQuery.includes('python') || lowerQuery.includes('javascript')) {
        return { type: 'code', keywords: ['code'] };
    }
    return { type: 'general', keywords: [] };
}

// ---- Weather (Nominatim + Open-Meteo) with timeouts ----
async function fetchWeather(location: string): Promise<FetchResult> {
    const geoResponse = await fetchWithTimeout(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)}&format=json&limit=1`,
        { headers: { 'User-Agent': 'Wizang-AI/2.0' } },
        3000
    );
    const geoData = await geoResponse.json();
    if (!geoData || geoData.length === 0) throw new Error('City not found');
    const { lat, lon, display_name } = geoData[0];

    const weatherResponse = await fetchWithTimeout(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`,
        {},
        3000
    );
    const weather = await weatherResponse.json();
    const current = weather.current;

    const data = `Weather for ${display_name}:\nTemperature: ${current.temperature_2m}°C (Feels like ${current.apparent_temperature}°C)\nHumidity: ${current.relative_humidity_2m}%\nWind Speed: ${current.wind_speed_10m} km/h\nPrecipitation: ${current.precipitation} mm`;

    return {
        data,
        sources: [{ title: `Open-Meteo Weather: ${location}`, url: 'https://open-meteo.com', snippet: `Current weather for ${display_name}: ${current.temperature_2m}°C`, score: 1.0 }],
        sourceType: 'open-meteo'
    };
}

// ---- Custom Finance Scraper (Vercel) with timeout ----
async function fetchCustomFinance(query: string, maxResults: number = 5): Promise<FetchResult> {
    console.log(`[Finance Scraper] Calling custom Vercel scraper for: "${query}"`);
    const SCRAPER_URL = Deno.env.get("SCRAPER_URL") || "https://wizang.vercel.app/api/scrape";
    const SCRAPER_SECRET = Deno.env.get("SCRAPER_INTERNAL_SECRET") || "";

    const response = await fetchWithTimeout(SCRAPER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${SCRAPER_SECRET}` },
        body: JSON.stringify({ query, domains: ['reuters.com', 'cnbc.com', 'bloomberg.com', 'wsj.com', 'ft.com'], maxResults })
    });

    if (!response.ok) throw new Error(`Scraper returned ${response.status}`);
    const data = await response.json();
    const sources: Source[] = [];

    if (data.results?.length > 0) {
        for (const result of data.results) {
            if (sources.length >= maxResults) break;
            let domain = 'finance';
            try { domain = new URL(result.url).hostname.replace('www.', ''); } catch (_e) {}
            sources.push({ title: `[${domain}] ${result.title}`, url: result.url, snippet: result.snippet || "", score: 0.95 });
        }
    }
    if (sources.length === 0) throw new Error('Custom scraper returned 0 results');

    const contextData = sources.map((s, i) => `[${i + 1}] ${s.title}\n${s.snippet}\nSource: ${s.url}`).join("\n\n");
    return { data: contextData, sources, sourceType: 'custom-finance-scraper' };
}

// ---- Serper (Google Search) with timeout ----
async function fetchSerper(query: string, maxResults: number = 5): Promise<FetchResult> {
    console.log(`[Serper] Fetching from Google via Serper: "${query}"`);
    const SERPER_API_KEY = Deno.env.get("SERPER_API_KEY");
    if (!SERPER_API_KEY) throw new Error("SERPER_API_KEY missing");

    const response = await fetchWithTimeout("https://google.serper.dev/search", {
        method: "POST",
        headers: { "X-API-KEY": SERPER_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ q: query, num: maxResults })
    });

    if (!response.ok) throw new Error(`Serper API error: ${response.status}`);
    const data = await response.json();
    const sources: Source[] = [];

    if (data.organic?.length > 0) {
        for (const result of data.organic) {
            if (sources.length >= maxResults) break;
            sources.push({ title: result.title, url: result.link, snippet: result.snippet, score: 0.95 });
        }
    }

    if (sources.length === 0) throw new Error("No results from Serper");
    const contextData = sources.map((s, i) => `[${i + 1}] ${s.title}\n${s.snippet}\nSource: ${s.url}`).join("\n\n");
    return { data: contextData, sources, sourceType: 'serper' };
}

// ---- General Search (Serper primary, error = throw for now) ----
async function fetchGeneral(query: string, intent: Intent, maxResults: number = 5): Promise<FetchResult> {
    let optimizedQuery = query;
    if (intent.type === 'code') {
        optimizedQuery += " site:stackoverflow.com OR site:github.com OR site:docs.python.org";
    }
    return await fetchSerper(optimizedQuery, maxResults);
}

// ---- Quality Check ----
function isHighQuality(sources: Source[], query: string): boolean {
    if (sources.length < 2) return false;
    const withSnippets = sources.filter(s => s.snippet && s.snippet.length > 30);
    if (withSnippets.length < 2) return false;

    const stopWords = new Set(['what', 'is', 'the', 'current', 'following', 'reported', 'of', 'at', 'and', 'are', 'for', 'this', 'how', 'why', 'who', 'from', 'with']);
    const queryWords = query.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 3 && !stopWords.has(w));
    if (queryWords.length === 0) return true;

    let matchingSourceCount = 0;
    for (const source of sources) {
        const combined = `${source.title} ${source.snippet}`.toLowerCase();
        const matchCount = queryWords.filter(w => combined.includes(w)).length;
        if (matchCount >= Math.ceil(queryWords.length * 0.4)) matchingSourceCount++;
    }
    return matchingSourceCount >= 2;
}

// ============================================================================
// EXPORTED PIPELINE ROUTER
// ============================================================================

export async function fetchData(query: string, intent: Intent, maxResults?: number): Promise<FetchResult> {
    // Weather path
    if (intent.type === 'weather' && intent.location) {
        try {
            return await fetchWeather(intent.location);
        } catch (e) {
            console.warn("[Weather] Failed, falling back to Serper:", e);
            return await fetchGeneral(`weather in ${intent.location}`, intent, maxResults);
        }
    }

    // Finance path — custom scraper + Serper merge
    if (intent.type === 'finance') {
        let customResult: FetchResult | null = null;
        try {
            customResult = await fetchCustomFinance(query, maxResults);
        } catch (e) {
            console.warn("Custom finance scraper failed:", e);
        }

        if (customResult && isHighQuality(customResult.sources, query)) {
            console.log('[Hybrid] Custom scraper results high quality, using directly.');
            return customResult;
        }

        console.log('[Hybrid] Enhancing with Serper...');
        try {
            const generalResult = await fetchGeneral(query, intent, maxResults);
            const mergedSources: Source[] = [];
            const seenUrls = new Set<string>();

            for (const s of generalResult.sources) {
                if (!seenUrls.has(s.url)) { mergedSources.push(s); seenUrls.add(s.url); }
            }
            if (customResult) {
                for (const s of customResult.sources) {
                    if (!seenUrls.has(s.url) && mergedSources.length < (maxResults || 5)) {
                        mergedSources.push(s); seenUrls.add(s.url);
                    }
                }
            }
            const contextData = mergedSources.map((s, i) => `[${i + 1}] ${s.title}\n${s.snippet}\nSource: ${s.url}`).join("\n\n");
            return { data: contextData, sources: mergedSources, sourceType: 'custom-scraper-hybrid' };
        } catch (generalError) {
            if (customResult && customResult.sources.length > 0) {
                return { ...customResult, sourceType: 'custom-finance-scraper' };
            }
            throw generalError;
        }
    }

    // Default: Serper
    return fetchGeneral(query, intent, maxResults);
}
