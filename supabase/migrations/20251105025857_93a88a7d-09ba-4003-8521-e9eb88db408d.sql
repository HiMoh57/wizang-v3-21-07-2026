-- Create cache table for storing query results with TTL
CREATE TABLE IF NOT EXISTS public.query_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  query_hash TEXT NOT NULL UNIQUE,
  query_text TEXT NOT NULL,
  answer TEXT NOT NULL,
  sources JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '10 minutes')
);

-- Create index for fast lookups
CREATE INDEX idx_query_cache_hash ON public.query_cache(query_hash);
CREATE INDEX idx_query_cache_expires ON public.query_cache(expires_at);

-- Enable RLS
ALTER TABLE public.query_cache ENABLE ROW LEVEL SECURITY;

-- Anyone can read cache (public queries)
CREATE POLICY "Cache is readable by all"
  ON public.query_cache
  FOR SELECT
  USING (expires_at > now());

-- Service role can manage cache
CREATE POLICY "Service role can manage cache"
  ON public.query_cache
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Function to cleanup expired cache entries
CREATE OR REPLACE FUNCTION public.cleanup_expired_cache()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  DELETE FROM public.query_cache
  WHERE expires_at < now();
END;
$$;

-- Create analytics table for query logging
CREATE TABLE IF NOT EXISTS public.query_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  query TEXT NOT NULL,
  answer_length INTEGER,
  latency_ms INTEGER,
  sources_count INTEGER,
  api_source TEXT,
  cache_hit BOOLEAN DEFAULT false,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on analytics
ALTER TABLE public.query_analytics ENABLE ROW LEVEL SECURITY;

-- Users can view their own analytics
CREATE POLICY "Users can view own analytics"
  ON public.query_analytics
  FOR SELECT
  USING (auth.uid() = user_id);

-- Service role can manage analytics
CREATE POLICY "Service role can manage analytics"
  ON public.query_analytics
  FOR ALL
  USING (true)
  WITH CHECK (true);