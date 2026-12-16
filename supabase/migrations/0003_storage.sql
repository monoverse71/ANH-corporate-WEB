-- ANH website — storage. Files are served publicly by unguessable name; only permitted staff can write or list.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- The first folder of a path decides which permission it needs.
create function private.can_write_media(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.can('media') or case split_part(object_name, '/', 1)
    when 'projects' then private.can('projects')
    when 'employees' then private.can('employees')
    when 'testimonials' then private.can('testimonials')
    when 'updates' then private.can('updates')
    when 'site' then private.can('site_content')
    else false end
$$;
revoke all on function private.can_write_media(text) from public;
grant execute on function private.can_write_media(text) to authenticated;

create policy "anh staff list media" on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and private.is_staff());
create policy "anh staff upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and private.can_write_media(name));
create policy "anh media managers delete" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and private.can('media'));
