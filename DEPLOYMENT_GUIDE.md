# 🚀 Wizang Deployment Guide

This guide covers everything you need to deploy Wizang to production. Follow these steps exactly to ensure a smooth launch.

## 1. Prerequisites
Ensure you have the following installed:
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`npm install -g supabase`)
- [Node.js](https://nodejs.org/)

## 2. Environment Variables
You need to set these secrets in your Supabase project dashboard (Settings -> Edge Functions) or via CLI.

| Variable | Description | Required For |
|----------|-------------|--------------|
| `SUPABASE_URL` | Your Supabase Project URL | All Functions |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Service Role Key (Keep Secret!) | All Functions |
| `OPENAI_API_KEY` | OpenAI Key (if used) | `live-answer` (optional) |
| `GOOGLE_API_KEY` | Gemini API Key | `live-answer` (Embeddings/Summary) |
| `TAVILY_API_KEY` | Tavily Search API Key | `live-answer` (Search) |
| `RESEND_API_KEY` | Resend API Key | `send-email` |

To set them via CLI:
```bash
npx supabase secrets set GOOGLE_API_KEY=your_key_here
npx supabase secrets set TAVILY_API_KEY=your_key_here
npx supabase secrets set RESEND_API_KEY=your_key_here
```

## 3. Deploy Backend (Supabase)

Run these commands in your project root:

### Step 3.1: Link Project
If not already linked:
```bash
npx supabase link --project-ref fslxmffidlzbxyqhfvnv
```
*(Enter your database password if prompted)*

### Step 3.2: Push Database Schema
This creates the `contact_requests` table and others.
```bash
npx supabase db push
```

### Step 3.3: Deploy Edge Functions
This deploys `live-answer`, `v1-enrich`, `v1-search`, and `send-email`.
```bash
npx supabase functions deploy
```

## 4. Deploy Frontend (Vercel/Netlify)

1.  Push your code to GitHub.
2.  Import the project in Vercel.
3.  Set the **Build Command**: `npm run build`
4.  Set the **Output Directory**: `dist`
5.  Add Environment Variables in Vercel:
    *   `VITE_SUPABASE_URL`: Your Supabase URL
    *   `VITE_SUPABASE_ANON_KEY`: Your Supabase Anon Key

## 5. Verification
Once deployed, verify everything works:

1.  **Visit your site**: Check if the Landing page loads.
2.  **Test Contact Form**: Go to `/contact-sales`, submit a form.
    *   Check Supabase `contact_requests` table.
    *   Check your email (if Resend is configured).
3.  **Test API**:
    ```bash
    curl -X POST https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1/v1-enrich \
      -H "Authorization: Bearer sk_test_..." \
      -H "Content-Type: application/json" \
      -d '{"query": "What is Wizang?"}'
    ```

## ✅ Done!
Your platform is now live and fully functional.
