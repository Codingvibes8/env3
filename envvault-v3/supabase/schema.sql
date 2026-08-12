-- PostgreSQL Production Schema for EnvVault-v2 with Row Level Security (RLS) policies

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Projects Table
create table if not exists public.projects (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text,
  api_token text not null unique,
  webhook_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Project Members Table
create table if not exists public.project_members (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.projects(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  role text check (role in ('owner', 'admin', 'member')) not null default 'member',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(project_id, user_id)
);

-- 3. Secrets Table
create table if not exists public.secrets (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.projects(id) on delete cascade not null,
  key text not null,
  values jsonb not null default '{}'::jsonb,
  is_sensitive boolean default false not null,
  note text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_by uuid references auth.users(id),
  unique(project_id, key)
);

-- 4. Activity Log Table
create table if not exists public.activity (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.projects(id) on delete cascade not null,
  actor_id uuid references auth.users(id),
  actor_name text not null,
  actor_email text not null,
  action text not null,
  target text not null,
  environment text,
  details text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on all tables
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.secrets enable row level security;
alter table public.activity enable row level security;

-- Helper Function: Check if auth.uid() is a member of project
create or replace function public.is_project_member(p_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.project_members
    where project_id = p_id and user_id = auth.uid()
  );
end;
$$ language plpgsql security definer;

-- Helper Function: Check if auth.uid() is admin or owner
create or replace function public.is_project_admin(p_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.project_members
    where project_id = p_id and user_id = auth.uid() and role in ('owner', 'admin')
  );
end;
$$ language plpgsql security definer;

-- RLS Policies: Projects
create policy "Users can view projects they belong to"
  on public.projects for select
  using (public.is_project_member(id));

create policy "Admins can update their project"
  on public.projects for update
  using (public.is_project_admin(id));

-- RLS Policies: Project Members
create policy "Members can view co-workers"
  on public.project_members for select
  using (public.is_project_member(project_id));

create policy "Admins can manage members"
  on public.project_members for all
  using (public.is_project_admin(project_id));

-- RLS Policies: Secrets
create policy secrets_read on public.secrets
  for select using (
    exists (
      select 1 from public.project_members
      where project_members.project_id = secrets.project_id
      and project_members.user_id = auth.uid()
    )
  );

create policy secrets_write on public.secrets
  for all using (
    exists (
      select 1 from public.project_members
      where project_members.project_id = secrets.project_id
      and project_members.user_id = auth.uid()
      and project_members.role in ('owner', 'admin')
    )
  );

-- RLS Policies: Activity
create policy "Members can read activity logs"
  on public.activity for select
  using (public.is_project_member(project_id));

create policy "Members can insert activity entries"
  on public.activity for insert
  with check (public.is_project_member(project_id));

-- 5. Global Secrets Table (for LLM, inference harnesses, and subscription variables)
create table if not exists public.global_secrets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  key text not null,
  value text not null,
  category text check (category in ('llm', 'harness', 'subscription', 'other')) not null default 'other',
  provider text,
  is_sensitive boolean default false not null,
  note text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, key)
);

-- Enable RLS on global_secrets
alter table public.global_secrets enable row level security;

-- RLS Policies: Global Secrets
create policy global_secrets_owner on public.global_secrets
  for all using (user_id = auth.uid());

-- 6. Profiles Table (mirrors auth.users to store profile metadata safely)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update their own profile" on public.profiles for update using (id = auth.uid());

-- Trigger to automatically mirror new auth.users rows into public.profiles
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


