// Local test of the new relevance engine and expanded feeds
import * as cheerio from 'cheerio';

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

function parseRSS(xml, sourceName) {
  const items = [];
  const itemBlocks = xml.split('<item>').slice(1);
  const blocks = itemBlocks.length > 0 ? itemBlocks : xml.split('<entry>').slice(1);

  for (const block of blocks) {
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/) || block.match(/<link href="([^"]+)"/);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/) || block.match(/<summary>([\s\S]*?)<\/summary>/);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || block.match(/<published>([\s\S]*?)<\/published>/);

    if (titleMatch && linkMatch) {
      const clean = (str) => str
        .replace(/<!\[CDATA\[|\]\]>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/&apos;/g, "'").replace(/&quot;/g, '"').trim();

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

function relevanceScore(item, query) {
  let score = 0;
  const titleLower = item.title.toLowerCase();
  const snippetLower = item.snippet.toLowerCase();
  
  const stopWords = new Set(['what', 'is', 'the', 'current', 'following', 'reported', 'of', 'at', 'and', 'are', 'for', 'this', 'how', 'why', 'who', 'what', 'these', 'those', 'from', 'with']);
  const queryWords = query.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2 && !stopWords.has(w));

  if (queryWords.length === 0) return 1;

  let matchCount = 0;
  for (const word of queryWords) {
    let matched = false;
    if (titleLower.includes(word)) { score += 5; matched = true; }
    if (snippetLower.includes(word)) { score += 2; matched = true; }
    if (matched) matchCount++;
  }

  if (matchCount > 1) {
      score += (matchCount * 2);
  }

  if (item.pubDate && score > 0) {
    const age = Date.now() - new Date(item.pubDate).getTime();
    const hoursOld = age / (1000 * 60 * 60);
    if (hoursOld < 12) score += 2;
    else if (hoursOld < 48) score += 1;
  }

  return { score, matchedWords: Array.from(queryWords) };
}

async function testScraper() {
  const query = "What is the current Brent Crude oil price following the reported resumption of loading operations at the UAE's Fujairah terminal, and what are the specific source citations for this price move?";
  console.log(`\n[Test] Query: "${query}"\n`);

  const feedPromises = FINANCE_FEEDS.map(async (feed) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(feed.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) return [];
      const xml = await response.text();
      return parseRSS(xml, feed.name);
    } catch { return []; }
  });

  const feedResults = await Promise.all(feedPromises);
  const allItems = feedResults.flat();
  console.log(`Total items fetched: ${allItems.length}`);

  const scored = allItems
    .map(item => {
        const result = relevanceScore(item, query);
        return { ...item, score: result.score, words: result.matchedWords };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  console.log(`\nActive matching words: ${scored[0]?.words.join(', ')}\n`);
  
  console.log(`Top ${scored.length} relevant results:\n`);
  for (const item of scored) {
    console.log(`[Score: ${item.score}] [${item.source}]`);
    console.log(`  Title: ${item.title}`);
    console.log(`  Snippet: ${item.snippet.substring(0, 150)}...`);
    console.log();
  }
}

testScraper();
