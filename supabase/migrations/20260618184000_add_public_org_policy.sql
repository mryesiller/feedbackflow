-- Add public read access to organizations and projects for roadmap
-- Without this, the public roadmap page (/[orgSlug]) returns 404

-- Organizations: allow public read (for roadmap page)
create policy "Public can view organizations"
  on public.organizations for select
  using (true);

-- Projects: already has "Public can view projects for roadmap" policy
  
-- Feedback: already has "Public can view feedback" policy

-- Comments: already has "Public can view non-internal comments" policy

-- Votes: already has "Public can view votes" policy
