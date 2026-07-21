-- Fix: match_related_queries was querying non-existent 'id' column
-- query_cache uses query_hash (text) as primary key, not id (uuid)
create or replace function match_related_queries(
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id text,
  query text,
  similarity float
)
language plpgsql
stable
as $$
begin
  return query
  select
    query_hash as id,
    query_text as query,
    (1 - (embedding <=> query_embedding))::float as similarity
  from query_cache
  where 1 - (embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
end;
$$;
