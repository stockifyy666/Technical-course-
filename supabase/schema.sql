-- Run this whole file in Supabase Dashboard -> SQL Editor

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role text not null default 'student' check (role in ('admin', 'student')),
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  options text[] not null check (array_length(options, 1) = 4),
  correct_index int not null check (correct_index between 0 and 3),
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  question_ids uuid[] not null,
  answers jsonb not null default '{}'::jsonb,
  score int,
  total int not null,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Lock everything down. The app reads/writes through the server (service role)
-- after checking who is logged in, so students can never read correct answers.
alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.attempts enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select using (auth.uid() = id);

-- Auto-create a profile for every new auth user
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''), 'student')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- MAKE YOURSELF ADMIN:
-- 1) Supabase Dashboard -> Authentication -> Users -> Add user (your email + password, auto-confirm)
-- 2) Run:  update public.profiles set role = 'admin', full_name = 'Instructor' where email = 'you@example.com';

-- Written questions: also run supabase/migration-written-questions.sql
