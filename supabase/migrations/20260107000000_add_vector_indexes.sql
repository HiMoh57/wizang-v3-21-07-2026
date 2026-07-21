-- Wizang v2: Add HNSW vector index for fast semantic similarity search
-- Without this, every match_cached_queries call does a full table scan

-- HNSW index for cosine similarity on embeddings
CREATE INDEX IF NOT EXISTS idx_query_cache_embedding_hnsw
ON public.query_cache
USING hnsw (embedding vector_cosine_ops);

-- B-tree index for fast cache expiration filtering
CREATE INDEX IF NOT EXISTS idx_query_cache_expires_at
ON public.query_cache (expires_at);
