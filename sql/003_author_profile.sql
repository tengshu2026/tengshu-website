-- Add optional author information without changing existing company content.
alter table public.site_info
  add column if not exists author_photo text not null default '',
  add column if not exists author_name text not null default '',
  add column if not exists author_intro text not null default '';
notify pgrst, 'reload schema';
