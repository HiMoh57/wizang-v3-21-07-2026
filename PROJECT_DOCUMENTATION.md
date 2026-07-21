# Wizang AI - Project Documentation

## 1. Project Overview
**Project Name:** Wizang AI
**Description:** An intelligent, real-time answer engine that synthesizes data from multiple live sources (Weather, Finance, Web Search) to provide accurate, up-to-date responses with citations.
**Target Audience:** Users seeking immediate, factual information backed by credible sources.

## 2. System Architecture

### High-Level Flow
1.  **User Interface (Frontend):** User submits a query via the chat interface.
2.  **Edge Function (`live-answer`):** The core logic processor.
    *   **Input Validation:** Checks query length and content.
    *   **Rate Limiting:** Enforces 10 requests/minute per user.
    *   **Caching Layer:** Checks `query_cache` for recent identical queries (10-minute TTL).
    *   **Intent Detection:** Classifies query as `weather`, `finance`, or `general`.
    *   **Data Retrieval:** Fetches raw data from specific APIs based on intent.
    *   **AI Synthesis:** Sends raw data + user query to Google Gemini 2.5 Flash to generate a natural language response.
    *   **Response:** Returns the answer, sources, and metadata to the frontend.
3.  **Database (Supabase):** Stores chat history, analytics, and cache.

## 3. Tech Stack

### Frontend
*   **Framework:** React 18 (Vite)
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS, Shadcn UI (Radix Primitives)
*   **State/Data Fetching:** React Query (TanStack Query)
*   **Routing:** React Router DOM
*   **Icons:** Lucide React

### Backend & Infrastructure
*   **Platform:** Supabase
*   **Database:** PostgreSQL
*   **Auth:** Supabase Auth
*   **Serverless:** Supabase Edge Functions (Deno)

### AI & APIs
*   **LLM:** Google Gemini 2.5 Flash (via Lovable Gateway)
*   **Search/Data APIs:**
    *   **Tavily:** General web search and fallback.
    *   **Open-Meteo:** Real-time weather data.
    *   **Yahoo Finance:** Stock market data.
    *   **Nominatim (OpenStreetMap):** Geocoding (City -> Lat/Lon).

## 4. Database Schema

### Core Tables
*   **`chats`**
    *   `id`: UUID (PK)
    *   `user_id`: UUID (FK to auth.users)
    *   `title`: Text (Chat title)
    *   `created_at`, `updated_at`: Timestamps
*   **`messages`**
    *   `id`: UUID (PK)
    *   `chat_id`: UUID (FK to chats)
    *   `role`: Text ('user' or 'assistant')
    *   `content`: Text (Message body)
    *   `sources`: JSONB (Array of source objects used for the answer)

### System Tables
*   **`query_cache`**
    *   Stores processed AI responses to reduce latency and API costs.
    *   Key fields: `query_hash`, `answer`, `sources`, `expires_at`.
*   **`rate_limits`**
    *   Tracks request counts by IP or User ID.
    *   Window: 1 minute. Limit: 10 requests.
*   **`query_analytics`**
    *   Logs performance metrics.
    *   Fields: `latency_ms`, `api_source`, `cache_hit`, `freshness_score`.
*   **`search_queries`**
    *   History of all queries run by authenticated users.

## 5. Logic & Data Flow (Edge Function: `live-answer`)

The `live-answer` function is the brain of the application. Here is its execution path:

1.  **Sanitization:** Trims and validates input (3-500 chars).
2.  **Auth Check:** Identifies user (if logged in) for rate limiting and history.
3.  **Cache Lookup:** Generates SHA-256 hash of query. If found and valid, returns cached result immediately.
4.  **Intent Routing:**
    *   **Weather:** Extracts city name -> Geocodes via Nominatim -> Fetches Open-Meteo data.
    *   **Finance:** Extracts ticker symbol -> Fetches Yahoo Finance chart data.
    *   **General:** Searches Tavily API.
5.  **AI Reasoning:**
    *   Constructs a prompt with the fetched raw data (Context) and User Query.
    *   System Prompt: "You are Wizang AI... Synthesize provided data... Cite sources."
    *   Calls Gemini 2.5 Flash.
6.  **Storage:**
    *   Saves result to `query_cache`.
    *   Logs to `query_analytics`.
    *   If user is logged in, saves to `search_queries`.
7.  **Response:** Returns JSON with `answer`, `sources`, `latency`, etc.

## 6. Environment Variables
The following variables are required in the Supabase Edge Function environment:
*   `SUPABASE_URL`: Project URL.
*   `SUPABASE_SERVICE_ROLE_KEY`: Admin key for DB access.
*   `TAVILY_API_KEY`: For web search.
*   `LOVABLE_API_KEY`: For accessing Gemini gateway.

## 7. Future Roadmap (Inferred)
*   **Multi-modal support:** Handling images/files (UI has placeholders for file upload).
*   **Enhanced Auth:** More granular user tiers.
*   **More Integrations:** Additional specialized APIs beyond Weather/Finance.
