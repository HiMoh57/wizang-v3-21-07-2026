-- Add user_id column to search_queries table for user ownership
ALTER TABLE public.search_queries
ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create index for better query performance
CREATE INDEX idx_search_queries_user_id ON public.search_queries(user_id);

-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Anyone can view search queries" ON public.search_queries;
DROP POLICY IF EXISTS "Anyone can insert search queries" ON public.search_queries;

-- Create secure RLS policies that restrict access to user's own data
CREATE POLICY "Users can view their own search queries"
ON public.search_queries
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own search queries"
ON public.search_queries
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create rate limiting table to prevent API abuse
CREATE TABLE public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier text NOT NULL,
  request_count integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on rate_limits table
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Create index for rate limiting lookups
CREATE INDEX idx_rate_limits_identifier ON public.rate_limits(identifier);
CREATE INDEX idx_rate_limits_window ON public.rate_limits(window_start);

-- Allow service role to manage rate limits (edge functions use service role)
CREATE POLICY "Service role can manage rate limits"
ON public.rate_limits
FOR ALL
USING (true)
WITH CHECK (true);

-- Create function to clean up old rate limit records
CREATE OR REPLACE FUNCTION public.cleanup_old_rate_limits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.rate_limits
  WHERE window_start < now() - interval '1 hour';
END;
$$;