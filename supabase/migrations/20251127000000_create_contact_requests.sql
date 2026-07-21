create table if not exists public.contact_requests (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  company text,
  role text,
  use_case text,
  message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  status text default 'new'
);

alter table public.contact_requests enable row level security;

create policy "Allow public insert"
  on public.contact_requests
  for insert
  with check (true);

-- Only admins can view
create policy "Allow admins to view"
  on public.contact_requests
  for select
  using (auth.role() = 'service_role');
