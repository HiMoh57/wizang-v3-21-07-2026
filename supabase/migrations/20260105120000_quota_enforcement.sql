create table if not exists public.monthly_api_usage (
    id uuid default gen_random_uuid() primary key,
    key_id uuid references public.api_keys(id) on delete cascade not null,
    month date not null, -- stored as 'YYYY-MM-01'
    request_count int default 0,
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    unique(key_id, month)
);

-- RLS
alter table public.monthly_api_usage enable row level security;

-- Policy: Edge Functions (service role) can do anything
create policy "Service role has full access"
    on public.monthly_api_usage
    as permissive
    for all
    to service_role
    using (true)
    with check (true);

-- Policy: Users can view their own usage via key
create policy "Users can view own usage"
    on public.monthly_api_usage
    for select
    to authenticated
    using (
        exists (
            select 1 from public.api_keys
            where api_keys.id = monthly_api_usage.key_id
            and api_keys.user_id = auth.uid()
        )
    );

-- RPC for atomic increment
create or replace function public.increment_monthly_usage(p_key_id uuid, p_month date)
returns void
language plpgsql
security definer
as $$
begin
    insert into public.monthly_api_usage(key_id, month, request_count)
    values (p_key_id, p_month, 1)
    on conflict (key_id, month)
    do update set 
        request_count = monthly_api_usage.request_count + 1,
        updated_at = now();
end;
$$;
