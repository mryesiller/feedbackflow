-- Add custom categories support to widget_settings
-- Allow projects to define their own feedback categories

alter table public.widget_settings
  add column if not exists custom_categories jsonb default '[
    {"value": "feature", "label": "✨ Feature", "enabled": true},
    {"value": "bug", "label": "🐛 Bug", "enabled": true},
    {"value": "improvement", "label": "📝 Improvement", "enabled": true},
    {"value": "other", "label": "💡 Other", "enabled": true}
  ]'::jsonb;

comment on column public.widget_settings.custom_categories is 'Custom feedback categories as JSON array. Each item: {value, label, enabled}';
