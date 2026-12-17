-- ANH website 2.0: the official designation of Raihan Bin Sumon, and the headlines of the new homepage.
-- Changes two values inside one existing row and adds one new row. Every other field and setting is left alone.
-- Safe to run more than once. No table, column, policy or permission changes.

begin;

-- The designation. Runs only while the saved title is some form of "Chairman" that is not yet the official one,
-- so a title in another language or a later change by the office is never touched.
update public.site_settings
set value = jsonb_set(value, '{title}', '"Founder & Chairman, Apon Niketon Holdings"'::jsonb)
where key = 'leadership'
  and value ->> 'title' ~* '^\s*(the\s+)?chairman\s*(,\s*(apon niketon holdings|anh)\s*)?$';

-- The button under it, only if nobody has changed its first wording.
update public.site_settings
set value = jsonb_set(value, '{cta_label}', '"Visit the Official Profile"'::jsonb)
where key = 'leadership' and value ->> 'cta_label' = 'Explore Chairman''s Profile';

-- Headlines for the homepage chapters, editable in the dashboard under Page copy.
insert into public.site_settings (key, value, permission) values ('experience', '{"projects_headline":"Every address has its own light.","projects_text":"Dusk over the courts, a clear morning, deep night, the last violet hour. Meet our active projects, each in the light it was pictured in.","rooms_headline":"From the drawing board to the rooftop","rooms_text":"Look closer at how a building is planned, shaped and lived in. Select a point on a picture to see what it shows.","closing_headline":"Come and see what we are building.","closing_text":"For project information, land proposals or partnership discussions, call, message or write to us."}'::jsonb, 'site_content') on conflict (key) do nothing;

commit;
