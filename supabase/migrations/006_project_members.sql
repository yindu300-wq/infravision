-- Migration: 006_project_members.sql
-- Add a table to store project-specific team members and roles.

create table if not exists public.project_members (
    id uuid primary key default uuid_generate_v4(),
    project_id uuid not null references public.projects(id) on delete cascade,
    user_id uuid not null references public.profiles(id) on delete cascade,
    project_role varchar(30) not null,
    assigned_by uuid references public.profiles(id),
    assigned_at timestamptz not null default now(),
    status varchar(20) not null default 'active',
    removed_at timestamptz,
    removed_by uuid references public.profiles(id)
);

-- Ensure a user can belong to a project only once.
create unique index if not exists project_members_unique on public.project_members (project_id, user_id);

-- Enum-like check for allowed roles.
alter table public.project_members
    add constraint project_role_check check (project_role in ('owner', 'project_manager', 'field_engineer', 'monitoring_officer', 'viewer'));

-- Grant appropriate privileges (Supabase default is public).
grant select, insert, update, delete on table public.project_members to anon, authenticated;
