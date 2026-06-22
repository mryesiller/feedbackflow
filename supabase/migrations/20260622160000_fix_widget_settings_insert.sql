-- Add INSERT policy for widget_settings (needed for upsert)
-- The upsert operation requires both INSERT and UPDATE permissions
-- When saving settings for the first time, a new row is created

create policy "Members can insert widget settings"
  on public.widget_settings for insert
  with check (exists (
    select 1 from public.org_members om
    join public.projects p on p.organization_id = om.organization_id
    where p.id = widget_settings.project_id
    and om.user_id = auth.uid()
  ));
