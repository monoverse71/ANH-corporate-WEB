-- ANH website: architectural drawings. Adds two columns, one guard and tighter storage rules. Deletes no data.
-- Run after 0005 and 0006, and before deploying the matching code.

alter table public.projects
  add column expected_completion text check (char_length(expected_completion) <= 60),
  -- { "path": original PDF, "size": bytes, "pages": [{ "src": picture, "w": 1500, "h": 1062, "title": "Ground floor plan" }] }
  add column drawing jsonb check (drawing is null or (jsonb_typeof(drawing) = 'object' and drawing ->> 'path' ~ '\.pdf$' and jsonb_typeof(drawing -> 'pages') = 'array'));

-- Other project details may be edited by anyone granted Projects. The drawing set is for super admins only.
create function private.guard_project_drawing() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not private.is_super_admin()
     and new.drawing is distinct from (case when tg_op = 'UPDATE' then old.drawing end) then
    raise exception 'Only a super admin can change architectural drawings.' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger guard_project_drawing before insert or update on public.projects
  for each row execute function private.guard_project_drawing();

-- PDFs are now accepted. The size limit stays at 50 MB.
update storage.buckets set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'application/pdf']
where id = 'site-media';

create or replace function private.can_write_media(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case split_part(object_name, '/', 1)
    when 'drawings' then private.is_super_admin()
    else lower(object_name) !~ '\.pdf$' and (private.can('media') or case split_part(object_name, '/', 1)
      when 'projects' then private.can('projects')
      when 'employees' then private.can('employees')
      when 'testimonials' then private.can('testimonials')
      when 'updates' then private.can('updates')
      when 'site' then private.can('site_content')
      else false end)
    end
$$;

drop policy "anh media managers delete" on storage.objects;
create policy "anh media managers delete" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and private.can('media') and (split_part(name, '/', 1) <> 'drawings' or private.is_super_admin()));
drop policy "media managers delete" on public.media_assets;
create policy "media managers delete" on public.media_assets for delete to authenticated
  using (private.can('media') and (split_part(path, '/', 1) <> 'drawings' or private.is_super_admin()));
