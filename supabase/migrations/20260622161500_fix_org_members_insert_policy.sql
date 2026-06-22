-- Fix infinite recursion in org_members INSERT policy
-- The old policy referenced org_members from within itself

-- Drop the problematic policy
drop policy if exists "Users can add themselves to orgs" on public.org_members;

-- Create fixed version using security definer functions (no self-reference)
create policy "Users can add themselves to orgs"
  on public.org_members for insert
  with check (
    user_id = auth.uid()
    or
    organization_id in (select public.get_user_org_ids())
  );
