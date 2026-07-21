-- 1. Create a public 'profiles' table if it doesn't exist
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  role text,
  use_case text,
  team_size text,
  onboarding_completed boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- 3. Policy: User can see their own profile
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Users can insert their own profile." on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on public.profiles
  for update using (auth.uid() = id);

-- 4. Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role, use_case, team_size)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'role',
    new.raw_user_meta_data->>'use_case',
    new.raw_user_meta_data->>'team_size'
  );
  return new;
end;
$$ language plpgsql security definer;

-- 5. Trigger to call the function on signup
-- Note: You might need to drop existing trigger if re-running
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. Function to sync updates (when user completes onboarding)
create or replace function public.handle_user_update()
returns trigger as $$
begin
  update public.profiles
  set
    role = new.raw_user_meta_data->>'role',
    use_case = new.raw_user_meta_data->>'use_case',
    team_size = new.raw_user_meta_data->>'team_size',
    onboarding_completed = (new.raw_user_meta_data->>'onboarding_completed')::boolean,
    updated_at = now()
  where id = new.id;
  return new;
end;
$$ language plpgsql security definer;

-- 7. Trigger for updates
drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update on auth.users
  for each row execute procedure public.handle_user_update();
