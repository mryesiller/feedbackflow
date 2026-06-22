-- Add DELETE policy for organizations (admins only)

create policy "Admins can delete their organizations"
  on public.organizations for delete
  using (
    id in (select public.get_user_org_ids())
    and
    exists (
      select 1 from public.org_members
      where organization_id = organizations.id
      and user_id = auth.uid()
      and role = 'admin'
    )
  );
