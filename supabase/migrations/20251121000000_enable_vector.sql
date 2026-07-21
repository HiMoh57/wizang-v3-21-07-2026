-- Enable the pgvector extension to work with embedding vectors
create extension if not exists vector;

-- Add embedding column to query_cache table
-- Using 768 dimensions for Google Gemini text-embedding-004
alter table query_cache 
add column if not exists embedding vector(768);

-- Create a function to search for similar queries
create or replace function match_cached_queries (
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id text,
  query_text text,
  answer text,
  sources jsonb,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    query_cache.query_hash as id,
    query_cache.query_text,
    query_cache.answer,
    query_cache.sources,
    1 - (query_cache.embedding <=> query_embedding) as similarity
  from query_cache
  where 1 - (query_cache.embedding <=> query_embedding) > match_threshold
  and query_cache.expires_at > now()
  order by query_cache.embedding <=> query_embedding
  limit match_count;
end;
$$;
