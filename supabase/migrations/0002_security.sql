-- ANH website — authorization. Everything the dashboard shows or hides is enforced here.

-- ---------- permission helpers ----------
create function private.is_super_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = (select auth.uid()) and role = 'super_admin')
$$;

create function private.can(p public.app_permission) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_super_admin() or exists (
    select 1 from public.user_permissions where user_id = (select auth.uid()) and permission = p
  )
$$;

create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = (select auth.uid()))
$$;

revoke all on schema private from public;
grant usage on schema private to anon, authenticated;
revoke all on all functions in schema private from public;
grant execute on function private.is_super_admin(), private.can(public.app_permission), private.is_staff()
  to anon, authenticated;

-- ---------- RLS on, and table grants narrowed to what each role needs ----------
do $$ declare t text; begin
  foreach t in array array[
    'profiles','user_roles','user_permissions','projects','project_gallery','employees','testimonials',
    'recognition_items','corporate_updates','update_media','media_assets','contact_inquiries','site_settings'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

grant select on public.projects, public.project_gallery, public.employees, public.testimonials,
  public.recognition_items, public.corporate_updates, public.update_media, public.site_settings to anon;
grant select, insert, update, delete on public.projects, public.project_gallery, public.employees,
  public.testimonials, public.recognition_items, public.corporate_updates, public.update_media,
  public.media_assets, public.user_roles, public.user_permissions to authenticated;
grant select on public.site_settings, public.profiles, public.contact_inquiries to authenticated;
grant update (value) on public.site_settings to authenticated;          -- key, permission, visibility are fixed
grant update (full_name) on public.profiles to authenticated;
grant update (status, is_read, internal_note) on public.contact_inquiries to authenticated; -- sender details are read-only
grant delete on public.contact_inquiries to authenticated;

-- ---------- public content ----------
create policy "read published projects" on public.projects for select to anon, authenticated
  using (is_published or private.can('projects'));
create policy "manage projects" on public.projects for all to authenticated
  using (private.can('projects')) with check (private.can('projects'));

create policy "read gallery of published projects" on public.project_gallery for select to anon, authenticated
  using (private.can('projects') or exists (
    select 1 from public.projects p where p.id = project_id and p.is_published and p.has_detail_page));
create policy "manage project gallery" on public.project_gallery for all to authenticated
  using (private.can('projects')) with check (private.can('projects'));

create policy "read published employees" on public.employees for select to anon, authenticated
  using (is_published or private.can('employees'));
create policy "manage employees" on public.employees for all to authenticated
  using (private.can('employees')) with check (private.can('employees'));

create policy "read published testimonials" on public.testimonials for select to anon, authenticated
  using (is_published or private.can('testimonials'));
create policy "manage testimonials" on public.testimonials for all to authenticated
  using (private.can('testimonials')) with check (private.can('testimonials'));

create policy "read published recognition" on public.recognition_items for select to anon, authenticated
  using (is_published or private.can('testimonials'));
create policy "manage recognition" on public.recognition_items for all to authenticated
  using (private.can('testimonials')) with check (private.can('testimonials'));

-- an update dated in the future stays private until that day in Bangladesh
create policy "read published updates" on public.corporate_updates for select to anon, authenticated
  using ((is_published and published_on <= (now() at time zone 'Asia/Dhaka')::date) or private.can('updates'));
create policy "manage updates" on public.corporate_updates for all to authenticated
  using (private.can('updates')) with check (private.can('updates'));

create policy "read media of visible updates" on public.update_media for select to anon, authenticated
  using (exists (select 1 from public.corporate_updates u where u.id = update_id));
create policy "manage update media" on public.update_media for all to authenticated
  using (private.can('updates')) with check (private.can('updates'));

create policy "read public settings" on public.site_settings for select to anon, authenticated
  using (is_public or private.can(permission));
create policy "edit settings by permission" on public.site_settings for update to authenticated
  using (private.can(permission)) with check (private.can(permission));

-- ---------- private data ----------
create policy "staff read media library" on public.media_assets for select to authenticated using (private.is_staff());
create policy "staff register uploads" on public.media_assets for insert to authenticated
  with check (private.is_staff() and uploaded_by = (select auth.uid()));
create policy "media managers update" on public.media_assets for update to authenticated
  using (private.can('media')) with check (private.can('media'));
create policy "media managers delete" on public.media_assets for delete to authenticated using (private.can('media'));

create policy "read inquiries" on public.contact_inquiries for select to authenticated using (private.can('inquiries'));
create policy "update inquiries" on public.contact_inquiries for update to authenticated
  using (private.can('inquiries')) with check (private.can('inquiries'));
create policy "delete inquiries" on public.contact_inquiries for delete to authenticated using (private.is_super_admin());

-- ---------- users and roles: super admin only ----------
create policy "read own profile or all as super admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.is_super_admin());
create policy "edit own name or any as super admin" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or private.is_super_admin())
  with check (id = (select auth.uid()) or private.is_super_admin());

create policy "read own role or all as super admin" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or private.is_super_admin());
create policy "super admin manages roles" on public.user_roles for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy "read own permissions or all as super admin" on public.user_permissions for select to authenticated
  using (user_id = (select auth.uid()) or private.is_super_admin());
create policy "super admin manages permissions" on public.user_permissions for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

-- The site can never be left without a super admin.
create function private.keep_one_super_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'super_admin' and (tg_op = 'DELETE' or new.role <> 'super_admin') then
    lock table public.user_roles in share row exclusive mode;
    if not exists (select 1 from public.user_roles where role = 'super_admin' and user_id <> old.user_id) then
      raise exception 'At least one super admin is required.';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger keep_one_super_admin before update or delete on public.user_roles
  for each row execute function private.keep_one_super_admin();

-- ---------- contact form ----------
-- Visitors hold no privileges on contact_inquiries. This function is the only way in, and returns nothing.
create function public.submit_inquiry(
  p_name text, p_email text, p_phone text, p_subject text, p_message text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := nullif(lower(btrim(p_email)), '');
  v_phone text := nullif(btrim(p_phone), '');
begin
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  if v_phone is not null and v_phone !~ '^[0-9+() -]{6,40}$' then
    raise exception 'invalid_phone' using errcode = '22023';
  end if;
  if (select count(*) from public.contact_inquiries
      where created_at > now() - interval '15 minutes'
        and (email = v_email or phone = v_phone)) >= 3
     or (select count(*) from public.contact_inquiries where created_at > now() - interval '1 hour') >= 100 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  insert into public.contact_inquiries (name, email, phone, subject, message)
  values (btrim(p_name), v_email, v_phone, btrim(coalesce(p_subject, '')), btrim(p_message));
end $$;
revoke all on function public.submit_inquiry(text, text, text, text, text) from public;
grant execute on function public.submit_inquiry(text, text, text, text, text) to anon, authenticated;
