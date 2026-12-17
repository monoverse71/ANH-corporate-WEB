-- Read only. Shows which migrations a database already has. Changes nothing.
-- Run the missing ones in order, from supabase/migrations.
with has as (
  select
    to_regclass('public.projects') is not null as m1,
    to_regprocedure('private.is_super_admin()') is not null as m2,
    to_regprocedure('private.can_write_media(text)') is not null as m3,
    exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'projects' and column_name = 'floor_usage') as m5,
    exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'projects' and column_name = 'drawing') as m7
), counted as (
  select has.*,
    case when m1 then (xpath('/row/n/text()', query_to_xml('select count(*) as n from public.site_settings', false, true, '')))[1]::text::int > 0 else false end as m4,
    case when m5 then (xpath('/row/n/text()', query_to_xml('select count(*) as n from public.project_notes', false, true, '')))[1]::text::int > 0 else false end as m6,
    case when m1 then (xpath('/row/n/text()', query_to_xml($$select count(*) as n from public.site_settings where key = 'experience'$$, false, true, '')))[1]::text::int > 0 else false end as m9,
    case when m7 then (xpath('/row/n/text()', query_to_xml('select count(*) as n from public.projects where drawing is not null', false, true, '')))[1]::text::int > 0 else false end as m8
  from has
)
select migration, case when applied then 'applied' else 'MISSING' end as status
from counted, lateral (values
  ('0001_schema.sql', m1), ('0002_security.sql', m2), ('0003_storage.sql', m3), ('0004_seed.sql', m4),
  ('0005_project_details.sql', m5), ('0006_project_data.sql', m6), ('0007_project_drawings.sql', m7), ('0008_approved_details.sql', m8),
  ('0009_founder_and_homepage.sql', m9)
) as v (migration, applied)
order by migration;
