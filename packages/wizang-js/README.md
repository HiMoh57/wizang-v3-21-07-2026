<div align="center">

# Wizang JS SDK
### The Live Data Engine for AI Agents & LLMs

[![npm version](https://img.shields.io/npm/v/wizang-js.svg?style=flat-square)](https://www.npmjs.com/package/wizang-js)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg?style=flat-square)](https://www.typescriptlang.org/)

[Documentation](https://wizang.vercel.app/docs) | [Dashboard](https://wizang.vercel.app/developer) | [Support](mailto:ideopark.help@gmail.com)

</div>

---

**Wizang** allows developers to connect their AI agents, RAG pipelines, and LLM applications to the real-time internet.

Unlike traditional search APIs that return 10 blue links, Wizang is optimized for LLMs: returning clean, parsed, and synthesized context that you can inject directly into your model's system prompt.

## ✨ Features

- **⚡ Real-time Grounding**: Fetch live data from the web in milliseconds.
- **🧠 Semantic Caching**: Built-in caching layer reduces latency and costs by serving repeated similar queries instantly.
- **🛡️ Hallucination Reduction**: Provide your LLM with factual, cited sources to anchor its responses.
- **🔌 Drop-in Integration**: Works with OpenAI, Anthropic, LangChain, and Vercel AI SDK.

---

## 📦 Installation

```bash
npm install wizang-js
# or
yarn add wizang-js
# or
pnpm add wizang-js
```

---

## 🚀 Quick Start

Initialize the client with your API key from the [Developer Dashboard](https://wizang.ai/developer/keys).

```typescript
import { WizangClient } from 'wizang-js';

const wizang = new WizangClient({
  apiKey: process.env.WIZANG_API_KEY
});

async function main() {
  // Fetch live context for a query
  const result = await wizang.enrich("What is the latest stock price of NVIDIA?");
  
  console.log(result.answer); 
  // "NVIDIA (NVDA) is currently trading at $145.23..."
  
  console.log(result.sources); 
  // [{ title: "Yahoo Finance", url: "...", snippet: "..." }]
}

main();
```

---

## 🏗️ Integration Patterns

### Pattern 1: Grounding LLMs (RAG)
The most common use case is fetching latest data to "ground" an LLM before it generates an answer. This is essential for questions about recent events (news, stocks, weather) that are outside the model's training cutoff.

```typescript
import OpenAI from 'openai';
import { WizangClient } from 'wizang-js';

const openai = new OpenAI();
const wizang = new WizangClient({ apiKey: '...' });

async function chatWithGrounding(userQuery: string) {
    // 1. Fetch live facts from Wizang
    const context = await wizang.enrich(userQuery, {
        domain_hint: 'general',
        max_results: 5
    });

    // 2. Inject facts into the System Prompt
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
            {
                role: 'system',
                content: `You are a helpful assistant. Use the following REAL-TIME DATA to answer the user's question. 
                
                REAL-TIME DATA:
                ${context.answer}
                
                SOURCES:
                ${JSON.stringify(context.sources)}
                `
            },
            { role: 'user', content: userQuery }
        ]
    });

    return completion.choices[0].message.content;
}
```

### Pattern 2: Raw Search for Agents
If you are building an autonomous agent that needs to browse multiple pages, you might want the raw search results without the summarization overhead.

```typescript
const result = await wizang.enrich("Competitors to Salesforce", {
    skip_summarization: true, // Faster response, returns raw snippets only
    max_results: 10
});

// Pass snippets to your agent's thinking loop
agent.think(result.sources);
```

---

### 🌐 API Endpoint
By default, the SDK connects to the official Wizang Production API. You can override this if needed (e.g. for enterprise instances).

**Public Endpoint:** `https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1`

```typescript
const wizang = new WizangClient({
  apiKey: '...',
  baseUrl: 'https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1' // Optional
});
```

---

## 📚 API Reference

### `client.enrich(query, options?)`

#### Parameters

| Param | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `query` | `string` | **Yes** | The search query or question to answer. |
| `options` | `EnrichOptions` | No | Configuration object (see below). |

#### `EnrichOptions`

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `domain_hint` | `'general' \| 'finance' \| 'weather'` | `'general'` | Optimizes the search engine routing for specific topics. |
| `max_results` | `number` | `5` | Maximum number of sources to retrieve. |
| `skip_summarization` | `boolean` | `false` | If `true`, returns only search sources without generating a synthesized answer (lower latency). |
| `include_embeddings` | `boolean` | `false` | If `true`, includes the vector embedding of the generated answer. |

#### Response Format (`EnrichResponse`)

```typescript
{
  id: string;          // Unique request ID
  answer: string;      // AI-synthesized summary (or empty if skipped)
  sources: Source[];   // List of cited sources
  related_questions?: string[]; // 🆕 Similar past queries
  embedding?: number[]; // 🆕 Optional: Vector embedding (if requested)
  meta: {
    latency_ms: number;
    cache_hit: boolean; // True if served from semantic cache
    rate_limit?: {      // 🆕 Monthly usage details
      limit: number;    // Your total monthly limit
      remaining: number; // Calls left this month
      reset: string;    // Date when limit resets
    };
  }
}
```

## 🚦 Rate Limits

Wizang enforces monthly rate limits (1,000 requests/month on Free tier). The SDK automatically parses response headers to give you real-time visibility into your usage.

```javascript
const result = await client.enrich("Latest AI news");

if (result.meta.rate_limit.remaining < 100) {
  console.warn("⚠️ Approaching monthly limit!");
}
```

---

## 🔒 Security & Best Practices

- **Never expose your API Key on the client side.** Always use this SDK in a backend environment (Node.js, Edge Functions, etc.).
- **Rate Limits:** The free tier includes 1,000 requests/month. For higher limits, upgrade to Pro on the dashboard. (Currently no payment is required as we have opened our API's to everyone for free (Fair Use))

---

## 🤝 Support

Need help? Join our [Discord Community](https://wizang.vercel.app) or email us at [ideopark.help@gmail.com](mailto:ideopark.help@gmail.com).

<div align="center">
  <small>© 2025 Wizang Inc. All rights reserved.</small>
</div>
