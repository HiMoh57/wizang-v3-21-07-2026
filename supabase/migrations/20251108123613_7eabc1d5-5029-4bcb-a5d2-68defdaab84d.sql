-- Add freshness_score column to query_analytics table
ALTER TABLE public.query_analytics 
ADD COLUMN freshness_score DECIMAL(3,2) CHECK (freshness_score >= 0 AND freshness_score <= 1.0);