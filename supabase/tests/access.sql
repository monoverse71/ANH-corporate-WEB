-- Checks what each kind of visitor can and cannot do. Any failure stops the run.
\set ON_ERROR_STOP 1
\set QUIET 1
create function public.t_as(who text) returns void language plpgsql as $$ begin
  perform set_config('request.jwt.claim.sub', case who
    when 'super' then '00000000-0000-4000-8000-000000000001' when 'editor' then '00000000-0000-4000-8000-000000000002'
    when 'norole' then '00000000-0000-4000-8000-000000000003' else '' end, false);
  execute 'set role ' || case who when 'anon' then 'anon' else 'authenticated' end;
end $$;
-- want: 'rows:N' rows returned or affected, or 'denied' for any refusal
create function public.t(who text, label text, want text, q text) returns void language plpgsql as $$
declare n bigint; got text; begin
  perform public.t_as(who);
  begin execute q; get diagnostics n = row_count; got := 'rows:' || n;
  exception when insufficient_privilege then got := 'denied'; when others then got := 'error:' || sqlerrm; end;
  reset role;
  if got not like want then raise exception 'FAIL  % | % | wanted %, got %', who, label, want, got; end if;
  raise notice 'ok    % | %', rpad(who, 6), label;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'super@test'), ('00000000-0000-4000-8000-000000000002', 'editor@test'), ('00000000-0000-4000-8000-000000000003', 'norole@test');
insert into public.user_roles values ('00000000-0000-4000-8000-000000000001', 'super_admin'), ('00000000-0000-4000-8000-000000000002', 'content_editor');
insert into public.user_permissions values ('00000000-0000-4000-8000-000000000002', 'updates'), ('00000000-0000-4000-8000-000000000002', 'site_content');
insert into public.employees (full_name, designation, is_published) values ('Shown', 'x', true), ('Hidden', 'x', false);
insert into public.projects (slug, name, is_published) values ('draft-project', 'Draft', false);
insert into public.project_gallery (project_id, path) select id, 'projects/secret.webp' from public.projects where slug = 'draft-project';
insert into public.corporate_updates (slug, title, category, is_published, published_on) values
  ('live', 'Live', 'c', true, '2026-01-01'), ('draft', 'Draft', 'c', false, '2026-01-01'), ('future', 'Future', 'c', true, '2999-01-01');
insert into public.update_media (update_id, path) select id, 'updates/x.webp' from public.corporate_updates;

select public.t('anon', 'sees the four published projects', 'rows:4', 'select * from public.projects');
select public.t('anon', 'sees only published employees', 'rows:1', 'select * from public.employees');
select public.t('anon', 'cannot see gallery of a draft project', 'rows:0', $$select * from public.project_gallery where path = 'projects/secret.webp'$$);
select public.t('anon', 'sees no drafts or future-dated updates', 'rows:1', 'select * from public.corporate_updates');
select public.t('anon', 'sees media of visible updates only', 'rows:1', 'select * from public.update_media');
select public.t('anon', 'reads public settings', 'rows:10', 'select * from public.site_settings');
select public.t('anon', 'cannot read inquiries', 'denied', 'select * from public.contact_inquiries');
select public.t('anon', 'cannot write inquiries directly', 'denied', $$insert into public.contact_inquiries (name, phone, message) values ('Bot', '123456', 'direct insert')$$);
select public.t('anon', 'cannot read profiles', 'denied', 'select * from public.profiles');
select public.t('anon', 'cannot read roles', 'denied', 'select * from public.user_roles');
select public.t('anon', 'cannot read media library', 'denied', 'select * from public.media_assets');
select public.t('anon', 'cannot read facts to confirm', 'denied', 'select * from public.project_notes');
select public.t('anon', 'reads building details of published projects', 'rows:1', $$select land_area, floor_usage from public.projects where slug = 'maison-one'$$);
select public.t('norole', 'sees no facts to confirm', 'rows:0', 'select * from public.project_notes');
select public.t('editor', 'sees no facts to confirm (not granted)', 'rows:0', 'select * from public.project_notes');
select public.t('editor', 'cannot add facts to confirm (not granted)', 'denied', $$insert into public.project_notes (project_id, topic) select id, 'x' from public.projects where slug = 'maison-one'$$);
select public.t('super', 'sees and resolves facts to confirm', 'rows:17', 'update public.project_notes set is_resolved = true');
select public.t('super', 'cannot store an unsafe map link', 'error:%map_url%', $$update public.projects set map_url = 'javascript:alert(1)'$$);
select public.t('super', 'changes an architectural drawing', 'rows:1', $$update public.projects set drawing = jsonb_set(drawing, '{size}', '1') where slug = 'maison-one'$$);
select public.t('super', 'uploads a drawing file', 'rows:1', $$insert into storage.objects (bucket_id, name) values ('site-media', 'drawings/a.pdf')$$);
select public.t('super', 'grants Projects and Media to the editor', 'rows:2', $$insert into public.user_permissions values ('00000000-0000-4000-8000-000000000002', 'projects'), ('00000000-0000-4000-8000-000000000002', 'media')$$);
select public.t('editor', 'project author edits project details', 'rows:1', $$update public.projects set summary = summary where slug = 'maison-one'$$);
select public.t('editor', 'project author cannot change a drawing', 'denied', $$update public.projects set drawing = null where slug = 'maison-one'$$);
select public.t('editor', 'project author cannot add a project with a drawing', 'denied', $$insert into public.projects (slug, name, drawing) values ('x-y', 'X', '{"path":"drawings/a.pdf","pages":[]}')$$);
select public.t('editor', 'project author cannot upload a drawing', 'denied', $$insert into storage.objects (bucket_id, name) values ('site-media', 'drawings/b.pdf')$$);
select public.t('editor', 'or hide a PDF in another folder', 'denied', $$insert into storage.objects (bucket_id, name) values ('site-media', 'projects/b.PDF')$$);
select public.t('editor', 'project author uploads a project image', 'rows:1', $$insert into storage.objects (bucket_id, name) values ('site-media', 'projects/b.webp')$$);
select public.t('editor', 'media manager cannot delete a drawing file', 'rows:0', $$delete from storage.objects where name = 'drawings/a.pdf'$$);
select public.t('editor', 'project author still cannot reach roles', 'denied', $$insert into public.user_permissions values ('00000000-0000-4000-8000-000000000002', 'settings')$$);
select public.t('super', 'takes those permissions back', 'rows:2', $$delete from public.user_permissions where permission in ('projects', 'media')$$);
select public.t('anon', 'reads the drawing of a published project', 'rows:3', 'select drawing from public.projects where drawing is not null');
select public.t('super', 'cannot point a drawing at a non-PDF', 'error:%drawing%', $$update public.projects set drawing = '{"path":"x.html","pages":[]}' where slug = 'maison-one'$$);
select public.t('anon', 'cannot edit projects', 'denied', $$update public.projects set name = 'x'$$);
select public.t('anon', 'cannot upload files', 'denied', $$insert into storage.objects (bucket_id, name) values ('site-media', 'projects/a.webp')$$);
select public.t('anon', 'cannot list files', 'rows:0', 'select * from storage.objects');

select public.t('anon', 'can send an inquiry', 'rows:1', $$select public.submit_inquiry('Visitor', 'V@Example.com', '', 'General', 'Hello from the test')$$);
select public.t('anon', 'inquiry with a bad email is refused', 'error:invalid_email%', $$select public.submit_inquiry('Visitor', 'nope', '', '', 'Hello from the test')$$);
select public.t('anon', 'inquiry without contact details is refused', 'error:%inquiry_has_contact%', $$select public.submit_inquiry('Visitor', '', '', '', 'Hello from the test')$$);
select public.t('anon', 'second inquiry', 'rows:1', $$select public.submit_inquiry('Visitor', 'v@example.com', '', '', 'Hello from the test')$$);
select public.t('anon', 'third inquiry', 'rows:1', $$select public.submit_inquiry('Visitor', 'v@example.com', '', '', 'Hello from the test')$$);
select public.t('anon', 'fourth within 15 minutes is limited', 'error:rate_limited%', $$select public.submit_inquiry('Visitor', 'v@example.com', '', '', 'Hello from the test')$$);

select public.t('norole', 'signed in without a role sees public content only', 'rows:1', 'select * from public.employees');
select public.t('norole', 'sees no inquiries', 'rows:0', 'select * from public.contact_inquiries');
select public.t('norole', 'sees no media library', 'rows:0', 'select * from public.media_assets');
select public.t('norole', 'cannot give themselves a role', 'denied', $$insert into public.user_roles values ('00000000-0000-4000-8000-000000000003', 'super_admin')$$);
select public.t('norole', 'cannot upload', 'denied', $$insert into storage.objects (bucket_id, name) values ('site-media', 'updates/a.webp')$$);
select public.t('norole', 'sees only their own profile', 'rows:1', 'select * from public.profiles');

select public.t('editor', 'edits updates (granted)', 'rows:3', $$update public.corporate_updates set category = 'News'$$);
select public.t('editor', 'sees draft updates (granted)', 'rows:3', 'select * from public.corporate_updates');
select public.t('editor', 'cannot edit projects (not granted)', 'rows:0', $$update public.projects set name = 'x'$$);
select public.t('editor', 'cannot add employees (not granted)', 'denied', $$insert into public.employees (full_name, designation) values ('a', 'b')$$);
select public.t('editor', 'sees no inquiries (not granted)', 'rows:0', 'select * from public.contact_inquiries');
select public.t('editor', 'uploads to the updates folder', 'rows:1', $$insert into storage.objects (bucket_id, name) values ('site-media', 'updates/a.webp')$$);
select public.t('editor', 'cannot upload to the employees folder', 'denied', $$insert into storage.objects (bucket_id, name) values ('site-media', 'employees/a.webp')$$);
select public.t('editor', 'cannot delete files', 'rows:0', 'delete from storage.objects');
select public.t('editor', 'edits hero copy (granted)', 'rows:1', $$update public.site_settings set value = value where key = 'hero'$$);
select public.t('editor', 'cannot edit company details', 'rows:0', $$update public.site_settings set value = '{}' where key = 'company'$$);
select public.t('editor', 'cannot reassign who may edit a setting', 'denied', $$update public.site_settings set permission = 'site_content'$$);
select public.t('editor', 'cannot promote themselves', 'rows:0', $$update public.user_roles set role = 'super_admin'$$);
select public.t('editor', 'cannot grant themselves permissions', 'denied', $$insert into public.user_permissions values ('00000000-0000-4000-8000-000000000002', 'inquiries')$$);
select public.t('editor', 'sees only their own role', 'rows:1', 'select * from public.user_roles');

select public.t('super', 'sees every inquiry', 'rows:3', 'select * from public.contact_inquiries');
select public.t('super', 'marks inquiries as read', 'rows:3', 'update public.contact_inquiries set is_read = true');
select public.t('super', 'cannot rewrite what a sender wrote', 'denied', $$update public.contact_inquiries set message = 'changed text'$$);
select public.t('super', 'sees drafts', 'rows:2', 'select * from public.employees');
select public.t('super', 'cannot publish a testimonial without permission', 'error:%testimonial_needs_permission%', $$insert into public.testimonials (client_name, category, quote, is_published) values ('a', 'Investor', 'b', true)$$);
select public.t('super', 'publishes one with permission', 'rows:1', $$insert into public.testimonials (client_name, category, quote, permission_confirmed, is_published) values ('a', 'Investor', 'b', true, true)$$);
select public.t('super', 'cannot store a javascript: link', 'error:%video_url%', $$insert into public.testimonials (client_name, category, quote, video_url) values ('a', 'Investor', 'b', 'javascript:alert(1)')$$);
select public.t('super', 'grants a permission', 'rows:1', $$insert into public.user_permissions values ('00000000-0000-4000-8000-000000000002', 'employees')$$);
select public.t('editor', 'can now add employees', 'rows:1', $$insert into public.employees (full_name, designation) values ('a', 'b')$$);
select public.t('super', 'cannot remove the last super admin', 'error:At least one super admin%', $$delete from public.user_roles where role = 'super_admin'$$);
select public.t('super', 'cannot demote the last super admin', 'error:At least one super admin%', $$update public.user_roles set role = 'content_editor' where role = 'super_admin'$$);
select public.t('super', 'revokes the editor', 'rows:1', $$delete from public.user_roles where role = 'content_editor'$$);
select public.t('editor', 'loses access immediately', 'rows:1', 'select * from public.corporate_updates');

-- every public table must have RLS on
do $$ declare t text; begin
  select string_agg(relname, ', ') into t from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity;
  if t is not null then raise exception 'FAIL  tables without RLS: %', t; end if;
  raise notice 'ok    every public table has Row Level Security';
end $$;
