-- Create query_cache table
create table if not exists public.query_cache (
  query_hash text primary key,
  query_text text not null,
  answer text not null,
  sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Create query_analytics table
create table if not exists public.query_analytics (
  id uuid primary key default gen_random_uuid(),
  query text not null,
  answer_length int,
  latency_ms int,
  sources_count int,
  api_source text,
  cache_hit boolean default false,
  user_id uuid references auth.users(id),
  freshness_score float,
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table public.query_cache enable row level security;
alter table public.query_analytics enable row level security;

-- Policies for query_cache
create policy "Allow public read access to valid cache"
  on public.query_cache for select
  using (expires_at > now());

create policy "Allow service role to manage cache"
  on public.query_cache for all
  using (true)
  with check (true);

-- Policies for query_analytics
create policy "Allow service role to insert analytics"
  on public.query_analytics for insert
  with check (true);

create policy "Allow admins to view analytics"
  on public.query_analytics for select
  using (auth.role() = 'service_role' or auth.uid() in (
    select id from auth.users where email like '%@wizang.ai' -- Simple admin check example
  ));
