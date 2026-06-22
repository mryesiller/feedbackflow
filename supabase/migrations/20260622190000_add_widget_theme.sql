-- Add theme support to widget_settings (light / dark / auto)

alter table public.widget_settings
  add column if not exists theme text not null default 'dark'
  check (theme in ('dark', 'light', 'auto'));

comment on column public.widget_settings.theme is 'Widget theme: dark, light, or auto (detect from host page)';
