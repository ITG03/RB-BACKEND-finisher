-- Migration: create admin_roles table for RBAC

create table if not exists public.admin_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role text not null default 'admin',
  created_at timestamptz default now(),
  constraint fk_user foreign key (user_id) references auth.users(id) on delete cascade
);

-- Index for fast lookups
create index if not exists idx_admin_roles_user_id on public.admin_roles(user_id);

-- Example: insert an initial admin by replacing the uuid below with a real auth.user id
-- insert into public.admin_roles (user_id, role) values ('00000000-0000-0000-0000-000000000000', 'admin');

-- Note: Consider adding Row Level Security (RLS) policies separately depending on your Supabase setup.
