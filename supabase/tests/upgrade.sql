-- A site already running on 0001–0004, with edits made in the dashboard, must keep every edit after 0005 to 0008.
\set ON_ERROR_STOP 1
do $$
declare r record; n int;
begin
  select * into r from public.projects where slug = 'bonoful-tower';
  if r.status is distinct from 'Edited status' or r.summary <> 'Edited summary' or r.features <> array['Edited feature'] then raise exception 'FAIL  dashboard edits were overwritten'; end if;
  raise notice 'ok    upgrade keeps details edited in the dashboard';
  if r.land_area is distinct from '12.49 Decimal' then raise exception 'FAIL  blank details were not filled'; end if;
  raise notice 'ok    upgrade fills only blank details';
  if r.total_floors is distinct from '16 Floors' or r.unit_size is distinct from '1,360 sq ft' then raise exception 'FAIL  approved Bonoful details: % / %', r.total_floors, r.unit_size; end if;
  raise notice 'ok    approved Bonoful height and size are set';
  if (select unit_size from public.projects where slug = 'maskanda-garden-city') <> 'Edited size' then raise exception 'FAIL  edit made after 0006 was overwritten'; end if;
  raise notice 'ok    edits made after the previous version are kept';
  if (select string_agg(slug || ':' || jsonb_array_length(drawing -> 'pages'), ',' order by slug) from public.projects where drawing is not null) is distinct from 'bonoful-tower:10,brahmaputra-arch-lake-view:9,maison-one:19' then raise exception 'FAIL  drawings'; end if;
  raise notice 'ok    three projects have their own drawing set, Maskanda has none';
  select count(*) into n from public.projects where is_active; if n <> 4 then raise exception 'FAIL  active projects: %', n; end if;
  if exists (select 1 from public.projects where slug = 'older-project' and is_active) then raise exception 'FAIL  other project became active'; end if;
  raise notice 'ok    exactly the four named projects are active';
  select count(*) into n from public.project_gallery g join public.projects p on p.id = g.project_id where p.slug = 'maison-one'; if n <> 3 or (select count(*) from public.project_gallery) <> 10 then raise exception 'FAIL  gallery rows: %', n; end if;
  select count(*) into n from public.project_notes; if n <> 17 then raise exception 'FAIL  notes: %', n; end if;
  raise notice 'ok    running the data migration twice adds nothing twice';
  if (select string_agg(slug, ',' order by sort_order) from public.projects where is_active) <> 'brahmaputra-arch-lake-view,maskanda-garden-city,bonoful-tower,maison-one' then raise exception 'FAIL  order'; end if;
  raise notice 'ok    active projects are in the requested order';
end $$;
