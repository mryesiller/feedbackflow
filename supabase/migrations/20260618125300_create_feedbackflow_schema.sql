-- FeedbackFlow MVP Schema
-- Organizations, projects, feedback, votes, widget settings

-- 1. Organizations (the SaaS companies using FeedbackFlow)
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Organization members
create table public.org_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  unique(organization_id, user_id)
);

-- 3. Projects (products within an organization)
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(organization_id, slug)
);

-- 4. Widget settings per project
create table public.widget_settings (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade unique,
  primary_color text not null default '#6366f1',
  position text not null default 'bottom-right' check (position in ('bottom-right', 'bottom-left')),
  language text not null default 'en' check (language in ('en', 'tr')),
  title text not null default 'Feedback',
  show_email_field boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Feedback posts
create table public.feedback_posts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_email text,
  title text not null,
  description text not null default '',
  category text not null default 'feature' check (category in ('bug', 'feature', 'improvement', 'other')),
  status text not null default 'open' check (status in ('open', 'under_review', 'planned', 'in_progress', 'completed', 'closed')),
  screenshot_url text,
  votes_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_feedback_posts_project_id on public.feedback_posts(project_id);
create index idx_feedback_posts_status on public.feedback_posts(status);
create index idx_feedback_posts_category on public.feedback_posts(category);

-- 6. Votes
create table public.votes (
  id uuid primary key default gen_random_uuid(),
  feedback_id uuid not null references public.feedback_posts(id) on delete cascade,
  user_identifier text not null,
  created_at timestamptz not null default now(),
  unique(feedback_id, user_identifier)
);

create index idx_votes_feedback_id on public.votes(feedback_id);

-- 7. Comments (admin responses)
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  feedback_id uuid not null references public.feedback_posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  is_internal boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_comments_feedback_id on public.comments(feedback_id);

-- 8. Auto-create organization on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  org_id uuid;
  org_slug text;
  proj_id uuid;
begin
  -- Create personal organization
  org_slug := 'user-' || replace(new.id::text, '-', '');
  insert into public.organizations (name, slug)
  values (coalesce(new.raw_user_meta_data ->> 'full_name', new.email), org_slug)
  returning id into org_id;

  -- Add user as admin
  insert into public.org_members (organization_id, user_id, role)
  values (org_id, new.id, 'admin');

  -- Create default project
  insert into public.projects (organization_id, name, slug)
  values (org_id, 'My Project', 'my-project')
  returning id into proj_id;

  -- Create default widget settings
  insert into public.widget_settings (project_id)
  values (proj_id);

  return new;
end;
$$;

-- Trigger on auth.users insert
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- RLS Policies
-- ============================================================

-- Organizations
alter table public.organizations enable row level security;

create policy "Members can view their organizations"
  on public.organizations for select
  using (exists (
    select 1 from public.org_members
    where org_members.organization_id = organizations.id
    and org_members.user_id = auth.uid()
  ));

create policy "Members can update their organizations"
  on public.organizations for update
  using (exists (
    select 1 from public.org_members
    where org_members.organization_id = organizations.id
    and org_members.user_id = auth.uid()
    and org_members.role = 'admin'
  ));

-- Org Members
alter table public.org_members enable row level security;

create policy "Members can view org members"
  on public.org_members for select
  using (exists (
    select 1 from public.org_members om
    where om.organization_id = org_members.organization_id
    and om.user_id = auth.uid()
  ));

-- Projects
alter table public.projects enable row level security;

create policy "Members can view their projects"
  on public.projects for select
  using (exists (
    select 1 from public.org_members
    where org_members.organization_id = projects.organization_id
    and org_members.user_id = auth.uid()
  ));

create policy "Public can view projects for roadmap"
  on public.projects for select
  using (true);

create policy "Members can create projects"
  on public.projects for insert
  with check (exists (
    select 1 from public.org_members
    where org_members.organization_id = projects.organization_id
    and org_members.user_id = auth.uid()
  ));

-- Widget Settings
alter table public.widget_settings enable row level security;

create policy "Public can view widget settings"
  on public.widget_settings for select
  using (true);

create policy "Members can update widget settings"
  on public.widget_settings for update
  using (exists (
    select 1 from public.org_members om
    join public.projects p on p.organization_id = om.organization_id
    where p.id = widget_settings.project_id
    and om.user_id = auth.uid()
  ));

-- Feedback Posts
alter table public.feedback_posts enable row level security;

create policy "Public can view feedback"
  on public.feedback_posts for select
  using (true);

create policy "Anonymous can create feedback"
  on public.feedback_posts for insert
  with check (true);

create policy "Members can update feedback"
  on public.feedback_posts for update
  using (exists (
    select 1 from public.org_members om
    join public.projects p on p.organization_id = om.organization_id
    where p.id = feedback_posts.project_id
    and om.user_id = auth.uid()
  ));

create policy "Admins can delete feedback"
  on public.feedback_posts for delete
  using (exists (
    select 1 from public.org_members om
    join public.projects p on p.organization_id = om.organization_id
    where p.id = feedback_posts.project_id
    and om.user_id = auth.uid()
    and om.role = 'admin'
  ));

-- Votes
alter table public.votes enable row level security;

create policy "Public can view votes"
  on public.votes for select
  using (true);

create policy "Anonymous can vote"
  on public.votes for insert
  with check (true);

create policy "Users can remove own votes"
  on public.votes for delete
  using (user_identifier = (select user_identifier from public.votes v where v.id = votes.id));

-- Comments
alter table public.comments enable row level security;

create policy "Public can view non-internal comments"
  on public.comments for select
  using (is_internal = false or exists (
    select 1 from public.org_members om
    join public.feedback_posts f on f.id = comments.feedback_id
    join public.projects p on p.id = f.project_id
    where p.organization_id = om.organization_id
    and om.user_id = auth.uid()
  ));

create policy "Members can create comments"
  on public.comments for insert
  with check (exists (
    select 1 from public.org_members om
    join public.feedback_posts f on f.id = feedback_id
    join public.projects p on p.id = f.project_id
    where p.organization_id = om.organization_id
    and om.user_id = auth.uid()
  ));
