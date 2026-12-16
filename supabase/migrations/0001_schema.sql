-- ANH website — schema
-- Run order: 0001_schema → 0002_security → 0003_storage → 0004_seed

create schema if not exists private;

-- ---------- enums ----------
create type public.app_role as enum ('super_admin', 'content_editor');
create type public.app_permission as enum (
  'projects', 'employees', 'testimonials', 'updates',
  'media', 'inquiries', 'site_content', 'settings'
);
create type public.client_category as enum (
  'Corporate Client', 'Business Partner', 'Investor', 'Landowner', 'Professional Client'
);
create type public.inquiry_status as enum ('new', 'in_progress', 'resolved', 'archived');

-- ---------- people who can sign in ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '' check (char_length(full_name) <= 120),
  created_at timestamptz not null default now()
);

-- One role per person. No row here = no dashboard access at all.
create table public.user_roles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now()
);

-- What a content editor may manage. Super admins implicitly hold everything.
create table public.user_permissions (
  user_id uuid not null references public.user_roles (user_id) on delete cascade,
  permission public.app_permission not null,
  primary key (user_id, permission)
);

-- ---------- content ----------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name text not null check (char_length(name) between 1 and 120),
  category text check (char_length(category) <= 80),
  status text check (char_length(status) <= 80),
  location text check (char_length(location) <= 200),
  summary text not null default '' check (char_length(summary) <= 400),
  overview text not null default '' check (char_length(overview) <= 8000),
  cover_path text,
  cover_alt text not null default '' check (char_length(cover_alt) <= 250),
  specifications jsonb not null default '[]' check (jsonb_typeof(specifications) = 'array'),
  features text[] not null default '{}',
  has_detail_page boolean not null default false,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 100,
  translations jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_public_idx on public.projects (is_published, sort_order);

create table public.project_gallery (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  path text not null,
  alt text not null default '' check (char_length(alt) <= 250),
  sort_order integer not null default 0
);
create index project_gallery_project_idx on public.project_gallery (project_id, sort_order);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  designation text not null check (char_length(designation) between 1 and 120),
  department text not null default '' check (char_length(department) <= 120),
  bio text not null default '' check (char_length(bio) <= 1200),
  photo_path text,
  is_published boolean not null default false,
  sort_order integer not null default 100,
  translations jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index employees_public_idx on public.employees (is_published, sort_order);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(client_name) between 1 and 120),
  designation text not null default '' check (char_length(designation) <= 120),
  organization text not null default '' check (char_length(organization) <= 160),
  category public.client_category not null,
  quote text not null check (char_length(quote) between 1 and 1500),
  portrait_path text,
  video_url text check (video_url ~ '^https://'),
  permission_confirmed boolean not null default false,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 100,
  translations jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- the database itself refuses to publish a client without their permission
  constraint testimonial_needs_permission check (not is_published or permission_confirmed)
);

-- Corporate partners and media coverage. Public sections stay hidden while empty.
create table public.recognition_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('partner', 'media')),
  title text not null check (char_length(title) between 1 and 200),
  logo_path text,
  link_url text check (link_url ~ '^https://'),
  permission_confirmed boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint recognition_needs_permission check (not is_published or permission_confirmed)
);

create table public.corporate_updates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  title text not null check (char_length(title) between 1 and 180),
  category text not null check (char_length(category) between 1 and 60),
  body text not null default '' check (char_length(body) <= 20000),
  cover_path text,
  cover_alt text not null default '' check (char_length(cover_alt) <= 250),
  video_url text check (video_url ~ '^https://'),
  project_id uuid references public.projects (id) on delete set null,
  published_on date not null default (now() at time zone 'Asia/Dhaka')::date,
  is_published boolean not null default false,
  translations jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index corporate_updates_public_idx on public.corporate_updates (is_published, published_on desc);
create index corporate_updates_project_idx on public.corporate_updates (project_id);

create table public.update_media (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.corporate_updates (id) on delete cascade,
  path text not null,
  alt text not null default '' check (char_length(alt) <= 250),
  sort_order integer not null default 0
);
create index update_media_update_idx on public.update_media (update_id, sort_order);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  width integer,
  height integer,
  alt text not null default '' check (char_length(alt) <= 250),
  uploaded_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 40),
  subject text not null default '' check (char_length(subject) <= 160),
  message text not null check (char_length(message) between 10 and 4000),
  status public.inquiry_status not null default 'new',
  is_read boolean not null default false,
  internal_note text not null default '' check (char_length(internal_note) <= 2000),
  created_at timestamptz not null default now(),
  constraint inquiry_has_contact check (email is not null or phone is not null)
);
create index contact_inquiries_recent_idx on public.contact_inquiries (created_at desc);

-- One row per block of site copy. `permission` decides who may edit it.
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  permission public.app_permission not null,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------- housekeeping ----------
create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

do $$ declare t text; begin
  foreach t in array array['projects','employees','testimonials','recognition_items','corporate_updates','site_settings'] loop
    execute format('create trigger touch before update on public.%I for each row execute function private.touch_updated_at()', t);
  end loop;
end $$;

-- A profile row appears automatically for every auth user. It carries no access by itself.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

insert into public.profiles (id, email)
  select id, coalesce(email, '') from auth.users on conflict do nothing;
