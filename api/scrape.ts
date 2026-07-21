import type { VercelRequest, VercelResponse } from '@vercel/node';

// ============================================================
// Wizang Custom Finance Scraper
// Scrapes real financial news directly from RSS feeds of top sources.
// No search engine wrappers. No third-party APIs. 100% custom.
// ============================================================

interface RSSItem {
  title: string;
  url: string;
  snippet: string;
  source: string;
  pubDate: string;
}

// Verified working RSS feeds for high diversity
const FINANCE_FEEDS = [
  { name: 'Yahoo Finance', url: 'https://finance.yahoo.com/news/rssindex' },
  { name: 'NYT Business', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml' },
  { name: 'Investing.com News', url: 'https://www.investing.com/rss/news.rss' },
  { name: 'Investing.com Commodities', url: 'https://www.investing.com/rss/commodities.rss' },
  { name: 'OilPrice.com', url: 'https://oilprice.com/rss/main' },
  { name: 'CNBC Top News', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114' },
  { name: 'WSJ Markets', url: 'https://feeds.a.dj.com/rss/RSSMarketsMain.xml' },
  { name: 'FT Markets', url: 'https://www.ft.com/markets?format=rss' }
];

// Parse RSS XML into structured items
function parseRSS(xml: string, sourceName: string): RSSItem[] {
  const items: RSSItem[] = [];
  const itemBlocks = xml.split('<item>').slice(1); // Skip header

  // Some feeds use <entry> instead of <item>
  const blocks = itemBlocks.length > 0 ? itemBlocks : xml.split('<entry>').slice(1);

  for (const block of blocks) {
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/) || block.match(/<link href="([^"]+)"/);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/) || block.match(/<summary>([\s\S]*?)<\/summary>/);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || block.match(/<published>([\s\S]*?)<\/published>/);

    if (titleMatch && linkMatch) {
      // Clean CDATA wrappers and HTML tags
      const clean = (str: string) => str
        .replace(/<!\[CDATA\[|\]\]>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .trim();

      items.push({
        title: clean(titleMatch[1]),
        url: clean(linkMatch[1]),
        snippet: descMatch ? clean(descMatch[1]).substring(0, 300) : '',
        source: sourceName,
        pubDate: dateMatch ? dateMatch[1].trim() : '',
      });
    }
  }

  return items;
}

// Score how relevant an item is to the user's query
function relevanceScore(item: RSSItem, query: string): number {
  let score = 0;
  const titleLower = item.title.toLowerCase();
  const snippetLower = item.snippet.toLowerCase();
  
  // Filter out stop words from conversational long-tail queries
  const stopWords = new Set(['what', 'is', 'the', 'current', 'following', 'reported', 'of', 'at', 'and', 'are', 'for', 'this', 'how', 'why', 'who']);
  const queryWords = query.toLowerCase()
    .replace(/[^\w\s]/g, '') // remove punctuation
    .split(/\s+/)
    .filter(w => w.length > 2 && !stopWords.has(w));

  // If no meaningful words left, return a baseline score
  if (queryWords.length === 0) return 1;

  let matchCount = 0;
  for (const word of queryWords) {
    let matched = false;
    if (titleLower.includes(word)) {
      score += 5; // Strong signal: target keyword in title
      matched = true;
    }
    if (snippetLower.includes(word)) {
      score += 2; // Medium signal: target keyword in description
      matched = true;
    }
    if (matched) matchCount++;
  }

  // Bonus: If the article contains multiple different keywords from the query, boost it heavily
  if (matchCount > 1) {
      score += (matchCount * 2);
  }

  // Boost recent articles slightly, but relevance is much more important
  if (item.pubDate && score > 0) {
    const age = Date.now() - new Date(item.pubDate).getTime();
    const hoursOld = age / (1000 * 60 * 60);
    if (hoursOld < 12) score += 2;
    else if (hoursOld < 48) score += 1;
  }

  return score;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // Internal auth
  const authHeader = req.headers.authorization;
  const expectedSecret = process.env.SCRAPER_INTERNAL_SECRET;
  if (expectedSecret && (!authHeader || authHeader !== `Bearer ${expectedSecret}`)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { query, maxResults = 5 } = req.body;
    if (!query) return res.status(400).json({ error: 'Query is required' });

    console.log(`[Wizang Scraper] Query: "${query}"`);

    // Fetch ALL feeds in parallel — maximum speed
    const feedPromises = FINANCE_FEEDS.map(async (feed) => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(feed.url, {
          headers: { 'User-Agent': 'Wizang-Bot/1.0' },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (!response.ok) return [];
        const xml = await response.text();
        return parseRSS(xml, feed.name);
      } catch {
        console.warn(`[Wizang Scraper] Feed failed: ${feed.name}`);
        return [];
      }
    });

    const feedResults = await Promise.all(feedPromises);
    const allItems = feedResults.flat();

    console.log(`[Wizang Scraper] Total items fetched: ${allItems.length}`);

    // Score and rank items by relevance to the query
    const scored = allItems
      .map(item => ({ ...item, score: relevanceScore(item, query) }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, maxResults);

    // Format output
    const results = scored.map(item => ({
      title: item.title,
      url: item.url,
      snippet: item.snippet,
      source: item.source,
      publishedAt: item.pubDate,
    }));

    console.log(`[Wizang Scraper] Returning ${results.length} relevant results`);

    return res.status(200).json({ results, count: results.length });

  } catch (error: any) {
    console.error('[Wizang Scraper] Error:', error.message);
    return res.status(500).json({ error: 'Scraper error', details: error.message });
  }
}
