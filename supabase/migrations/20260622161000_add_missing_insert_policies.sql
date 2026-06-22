-- Add missing INSERT policies for organizations and org_members
-- The createOrganization server action needs these to work

-- Organizations: allow authenticated users to create
create policy "Authenticated users can create organizations"
  on public.organizations for insert
  with check (auth.uid() is not null);

-- Org Members: allow authenticated users to insert themselves
create policy "Users can add themselves to orgs"
  on public.org_members for insert
  with check (
    user_id = auth.uid() or
    exists (
      select 1 from public.org_members om
      where om.organization_id = org_members.organization_id
      and om.user_id = auth.uid()
      and om.role = 'admin'
    )
  );

