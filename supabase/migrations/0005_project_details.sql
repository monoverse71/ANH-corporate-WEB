-- ANH website: project details. Adds columns and one staff-only table. Changes and deletes no existing data.
-- Run before deploying the matching code. The previous version of the site keeps working after it.

alter table public.projects
  add column land_area text check (char_length(land_area) <= 120),
  add column total_area text check (char_length(total_area) <= 120),
  add column total_floors text check (char_length(total_floors) <= 120),
  add column commercial_floors text check (char_length(commercial_floors) <= 120),
  add column residential_floors text check (char_length(residential_floors) <= 120),
  add column units_per_floor text check (char_length(units_per_floor) <= 120),
  add column total_units text check (char_length(total_units) <= 160),
  add column unit_size text check (char_length(unit_size) <= 160),
  -- top floor first: [{ "floors": "4th–12th Floor", "usage": "Residential", "detail": "4 units per floor", "levels": "9" }]
  add column floor_usage jsonb not null default '[]' check (jsonb_typeof(floor_usage) = 'array'),
  add column progress_note text check (char_length(progress_note) <= 600),
  add column map_url text check (map_url ~ '^https://'),
  -- active projects lead the portfolio; everything else stays in the general listing
  add column is_active boolean not null default false;

-- Open questions about a project's facts. These live in their own table, not on projects,
-- because visitors may read every column of a published project.
create table public.project_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  topic text not null check (char_length(topic) between 1 and 120),
  detail text not null default '' check (char_length(detail) <= 1500),
  is_resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create index project_notes_project_idx on public.project_notes (project_id, is_resolved);

alter table public.project_notes enable row level security;
revoke all on public.project_notes from anon, authenticated;
grant select, insert, update, delete on public.project_notes to authenticated;
create policy "project managers only" on public.project_notes for all to authenticated
  using (private.can('projects')) with check (private.can('projects'));
