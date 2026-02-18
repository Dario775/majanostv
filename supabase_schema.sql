
-- 1. Create the table if it doesn't exist
create table if not exists profiles (
  id uuid references auth.users on delete cascade not null,
  email text,
  role text default 'user',
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- 2. Enable RLS (safe to run multiple times)
alter table profiles enable row level security;

-- 3. Create policies (drop first to handle re-runs)
drop policy if exists "Admins can do everything" on profiles;
create policy "Admins can do everything"
  on profiles for all
  using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

drop policy if exists "Users can read own profile" on profiles;
create policy "Users can read own profile"
  on profiles for select
  using ( auth.uid() = id );

-- 4. Create trigger function
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role, is_active)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'role', 'user'), true);
  return new;
end;
$$ language plpgsql security definer;

-- 5. Create trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. CRITICAL: Backfill profiles for users created BEFORE this script ran
insert into profiles (id, email)
select id, email from auth.users
where id not in (select id from profiles);

-- 7. Set your specific email as admin
update profiles set role = 'admin' where email = 'chanchomajanos@gmail.com';
