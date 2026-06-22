-- Drop hardcoded category constraint to support custom categories
-- Custom categories are defined per project in widget_settings.custom_categories

alter table public.feedback_posts
  drop constraint if exists feedback_posts_category_check;

alter table public.feedback_posts
  add constraint feedback_posts_category_check
  check (length(category) > 0 and length(category) <= 50);
