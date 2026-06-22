-- Fix infinite recursion in org_members RLS policy
-- Use a security definer function to bypass RLS for the membership check

create or replace function public.get_user_org_ids()
returns setof uuid
language sql
security definer
set search_path = ''
as $$
  select organization_id from public.org_members where user_id = auth.uid();
$$;

-- Drop the problematic policy
drop policy if exists "Members can view org members" on public.org_members;

-- Create fixed policy using the security definer function
create policy "Members can view org members"
  on public.org_members for select
  using (
    organization_id in (select public.get_user_org_ids())
  );

-- Also fix projects policy to avoid similar recursion
create or replace function public.is_org_member(org_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.org_members
    where organization_id = org_id and user_id = auth.uid()
  );
$$;

drop policy if exists "Members can view their projects" on public.projects;

create policy "Members can view their projects"
  on public.projects for select
  using (public.is_org_member(organization_id));
