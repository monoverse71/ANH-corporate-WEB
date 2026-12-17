# Connecting Supabase

Nothing here has been applied to any database. If your database already has the first four migrations, skip to "Upgrading an existing database".

## 1. Create the database

Open **SQL Editor** and run these files from `supabase/migrations`, one at a time, in this order:

1. `0001_schema.sql`: tables
2. `0002_security.sql`: Row Level Security, roles, the inquiry function
3. `0003_storage.sql`: the `site-media` bucket and its upload rules
4. `0004_seed.sql`: starting copy and the four projects
5. `0005_project_details.sql`: project detail fields, the active flag, and the staff-only "facts to confirm" table
6. `0006_project_data.sql`: the details of the four active projects
7. `0007_project_drawings.sql`: architectural PDFs, expected completion, and the rule that only super admins change drawings
8. `0008_approved_details.sql`: the approved project details and the three drawing sets
9. `0009_founder_and_homepage.sql`: the official designation and the homepage headlines

### Upgrading an existing database

Take a backup, run the files you have not run yet, in order, then deploy the new code. Run them first: the new code reads columns that `0005` and `0007` add, and the build stops without them. The previous version of the site keeps working in between.

`0005` and `0007` add columns, one table and stricter rules. `0006` and `0008` fill blank fields, and `0008` also updates values that `0006` wrote. Anything entered in the dashboard is kept. None of them deletes anything.

`0001`, `0002`, `0003`, `0005` and `0007` run once. If one stops with an error, fix the cause before running the next.

## 2. Close public sign-up

**Authentication → Sign In / Providers**: turn off "Allow new users to sign up". An account without a role cannot reach the dashboard in any case, but there is no reason to let strangers create one.

Also set the minimum password length to 12, to match the dashboard.

## 3. Create the first super admin

1. **Authentication → Users → Add user**. Enter your email and a strong password, and tick auto-confirm.
2. In the SQL Editor, with your own email:

```sql
insert into public.user_roles (user_id, role)
select id, 'super_admin' from public.profiles where email = 'you@example.com';
```

Everyone after that is managed in the dashboard, under Users and roles.

## 4. Environment variables

Copy `.env.example` to `.env.local` for local work, and set the same names in Vercel.

| Name | Where it is used | Needed |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser and server | yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser and server (anon or publishable key) | yes |
| `NEXT_PUBLIC_SITE_URL` | canonical links, sitemap, email links | once the official domain is ready |
| `SUPABASE_SERVICE_ROLE_KEY` | server only, for "Invite someone" | optional |

The service-role key bypasses every access rule. Keep it in Vercel's environment settings only. Without it, add people in Supabase under Authentication, then set their access in the dashboard.

## 5. Emails for invitations and password resets

**Authentication → URL Configuration**: set the Site URL to your website address.

**Authentication → Email Templates**: replace the link in these two templates.

Invite user:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite">Accept the invitation</a>
```

Reset password:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery">Choose a new password</a>
```

An invited person needs a role before the link lets them in, so set their access straight after inviting them. Supabase's built-in email sender is only for testing. Add your own SMTP provider under Authentication before relying on these emails.

## 6. Check it

Run `npm run build && npm run start`, sign in at `/admin`, edit one line of copy, and confirm it changes on the public page. Then send a test inquiry from `/contact` and find it in the dashboard.
