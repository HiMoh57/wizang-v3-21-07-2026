-- Add warning_sent column
alter table public.monthly_api_usage 
add column if not exists warning_sent boolean default false;

-- RPC to atomic mark warning as sent
create or replace function public.mark_warning_sent(p_key_id uuid, p_month date)
returns void
language plpgsql
security definer
as $$
begin
    update public.monthly_api_usage
    set warning_sent = true, updated_at = now()
    where key_id = p_key_id and month = p_month;
end;
$$;
