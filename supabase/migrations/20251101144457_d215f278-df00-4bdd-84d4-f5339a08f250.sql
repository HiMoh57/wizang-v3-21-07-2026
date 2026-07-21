-- Create search_queries table to store all user searches
CREATE TABLE public.search_queries (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  query text NOT NULL,
  ai_response text NOT NULL,
  sources jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.search_queries ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to insert queries (public search engine)
CREATE POLICY "Anyone can insert search queries"
ON public.search_queries
FOR INSERT
WITH CHECK (true);

-- Create policy to allow anyone to view search queries
CREATE POLICY "Anyone can view search queries"
ON public.search_queries
FOR SELECT
USING (true);

-- Create index on created_at for efficient sorting
CREATE INDEX idx_search_queries_created_at ON public.search_queries(created_at DESC);