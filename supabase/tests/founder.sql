-- 0009 sets the official designation and adds the homepage headlines, and leaves everything else as it was.
\set ON_ERROR_STOP 1
do $$
declare v jsonb; before jsonb; n int; t text;
begin
  select value into v from public.site_settings where key = 'leadership';
  if v ->> 'title' is distinct from 'Founder & Chairman, Apon Niketon Holdings' then raise exception 'FAIL  designation: %', v ->> 'title'; end if;
  raise notice 'ok    designation is Founder & Chairman, Apon Niketon Holdings';
  if v ->> 'name' <> 'Raihan Bin Sumon' or v ->> 'profile_url' <> 'https://www.raihanbinsumon.info/' or v ->> 'intro' <> 'Edited intro' or v ->> 'photo_path' <> 'site/portrait.webp' or v ->> 'cta_label' <> 'Visit the Official Profile'
    then raise exception 'FAIL  leadership fields: %', v; end if;
  raise notice 'ok    name, profile link, edited introduction and portrait are kept';
  select count(*) into n from public.site_settings where key = 'experience' and permission = 'site_content' and is_public;
  if n <> 1 then raise exception 'FAIL  homepage headlines: %', n; end if;
  if (select count(*) from public.site_settings) <> 10 then raise exception 'FAIL  settings rows: %', (select count(*) from public.site_settings); end if;
  raise notice 'ok    homepage headlines exist once, and no setting was lost';
end $$;

-- titles the office wrote itself are not touched
begin;
update public.site_settings set value = jsonb_set(value, '{title}', '"Chairman and Managing Director"') || '{"cta_label":"Own label"}' where key = 'leadership';
update public.site_settings set value = jsonb_set(value, '{closing_headline}', '"Own closing"') where key = 'experience';
savepoint s;
\set QUIET 1
\o /dev/null
\i ../migrations/0009_founder_and_homepage.sql
\o
do $$ begin
  if (select value ->> 'title' || '|' || (value ->> 'cta_label') from public.site_settings where key = 'leadership') <> 'Chairman and Managing Director|Own label'
    or (select value ->> 'closing_headline' from public.site_settings where key = 'experience') <> 'Own closing' then raise exception 'FAIL  own wording was overwritten'; end if;
  raise notice 'ok    wording written by the office is kept when 0009 runs again';
end $$;
update public.site_settings set value = jsonb_set(value, '{title}', '"CHAIRMAN"') where key = 'leadership';
\i ../migrations/0009_founder_and_homepage.sql
do $$ begin
  if (select value ->> 'title' from public.site_settings where key = 'leadership') <> 'Founder & Chairman, Apon Niketon Holdings' then raise exception 'FAIL  short form of the old title'; end if;
  raise notice 'ok    a short form of the old title is corrected too';
end $$;
