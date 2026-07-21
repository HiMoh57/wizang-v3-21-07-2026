-- Create API Keys table
CREATE TABLE IF NOT EXISTS public.api_keys (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    key_hash text NOT NULL UNIQUE,
    name text NOT NULL,
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
    rate_limit int NOT NULL DEFAULT 60, -- Requests per minute
    created_at timestamptz DEFAULT now() NOT NULL,
    last_used_at timestamptz
);

-- Create API Usage table
CREATE TABLE IF NOT EXISTS public.api_usage (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    key_id uuid REFERENCES public.api_keys(id) ON DELETE CASCADE NOT NULL,
    endpoint text NOT NULL,
    status_code int NOT NULL,
    latency_ms int NOT NULL,
    created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_usage ENABLE ROW LEVEL SECURITY;

-- Policies for api_keys
-- Users can view their own keys
CREATE POLICY "Users can view own api_keys" ON public.api_keys
    FOR SELECT USING (auth.uid() = user_id);

-- Users can create their own keys
CREATE POLICY "Users can create own api_keys" ON public.api_keys
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update (revoke) their own keys
CREATE POLICY "Users can update own api_keys" ON public.api_keys
    FOR UPDATE USING (auth.uid() = user_id);

-- Policies for api_usage
-- Users can view usage for their own keys
CREATE POLICY "Users can view own api_usage" ON public.api_usage
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.api_keys
            WHERE api_keys.id = api_usage.key_id
            AND api_keys.user_id = auth.uid()
        )
    );

-- Service role (Edge Functions) can insert usage
CREATE POLICY "Service role can insert api_usage" ON public.api_usage
    FOR INSERT WITH CHECK (true);

-- Indexes for performance
CREATE INDEX idx_api_keys_user_id ON public.api_keys(user_id);
CREATE INDEX idx_api_keys_key_hash ON public.api_keys(key_hash);
CREATE INDEX idx_api_usage_key_id ON public.api_usage(key_id);
CREATE INDEX idx_api_usage_created_at ON public.api_usage(created_at);
