-- CloudBase PostgreSQL schema for Altree public site.
-- Run with a privileged CloudBase PG SQL session, not from the browser client.
create table if not exists public.products (
  id text primary key,
  kind text not null check (kind in ('catalog','shop')),
  name text not null,
  category text not null,
  category_label text,
  tagline text,
  description text,
  applications text,
  featured boolean not null default false,
  is_published boolean not null default true,
  specs jsonb not null default '[]'::jsonb,
  price text,
  selling text,
  scene text,
  image text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_public_order_idx on public.products(kind, is_published, sort_order);

create table if not exists public.solutions (
  id text primary key,
  number text not null,
  name text not null,
  english text not null,
  image text not null,
  intro text not null,
  pain text not null,
  answer text not null,
  value text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_info (
  id text primary key,
  company_name text not null,
  brand_name text not null,
  home_slogan text not null,
  home_intro text not null,
  company_intro text not null,
  vision text not null,
  phone text not null,
  email text not null,
  address text not null,
  author_photo text not null default '',
  author_name text not null default '',
  author_intro text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 40),
  email text not null,
  phone text,
  company text,
  content text not null check (char_length(content) between 8 and 1200),
  created_at timestamptz not null default now(),
  is_read boolean not null default false
);

create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  must_change_password boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.solutions enable row level security;
alter table public.site_info enable row level security;
alter table public.messages enable row level security;
alter table public.admins enable row level security;

drop policy if exists products_anon_read on public.products;
create policy products_anon_read on public.products for select to anon using (is_published = true);
drop policy if exists solutions_anon_read on public.solutions;
create policy solutions_anon_read on public.solutions for select to anon using (is_published = true);
drop policy if exists site_info_anon_read on public.site_info;
create policy site_info_anon_read on public.site_info for select to anon using (true);
drop policy if exists messages_anon_insert on public.messages;
create policy messages_anon_insert on public.messages for insert to anon with check (true);
-- admins has RLS enabled and deliberately has no anon policies.

 grant usage on schema public to anon;
 grant select on public.products, public.solutions, public.site_info to anon;
 grant insert (name, email, phone, company, content) on public.messages to anon;
 revoke all on public.admins from anon;
 revoke select, update, delete on public.messages from anon;
