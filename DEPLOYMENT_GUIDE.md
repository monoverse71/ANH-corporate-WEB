# Deployment guide

**Updating from 1.2.0 or 1.3.0 to 2.0.0?** Run one migration, `0009_founder_and_homepage.sql` (part 1), then do part 2 and let Vercel deploy. From 1.2.0, also check that Vercel runs near your database (part 3, Function region).

Follow the parts in this order. The database comes before the Vercel build, because the build reads its content from Supabase.

1. [Database](#1-database-supabase)
2. [GitHub](#2-github)
3. [Vercel](#3-vercel)
4. [Check the result](#4-check-the-result)
5. [Official domain and launch](#5-official-domain-and-launch)

## 1. Database (Supabase)

### See what is already there

Open **SQL Editor** in Supabase and run `supabase/check_status.sql`. It only reads, and lists all nine migrations as `applied` or `MISSING`.

### Back up

If the database is already in use, take a backup first. On a paid plan: **Database → Backups**. On the free plan, use `supabase db dump` or `pg_dump`.

### Run the missing migrations, in this order

Open each missing file from `supabase/migrations`, paste its whole content into the SQL Editor, and run it. Run one file at a time, and stop if one shows an error.

| Order | File | What it does | Existing data |
| --- | --- | --- | --- |
| 1 | `0001_schema.sql` | Tables | New database only |
| 2 | `0002_security.sql` | Access rules and roles | New database only |
| 3 | `0003_storage.sql` | File storage and upload rules | New database only |
| 4 | `0004_seed.sql` | Starting copy and four projects | Keeps rows that exist |
| 5 | `0005_project_details.sql` | Project detail fields, active status, staff notes | Adds only |
| 6 | `0006_project_data.sql` | Project details | Fills blank fields only |
| 7 | `0007_project_drawings.sql` | Architectural PDFs, expected completion, super admin rule for drawings | Adds only |
| 8 | `0008_approved_details.sql` | Approved details and the three drawing sets | Fills blanks and updates values written by 0006. Dashboard edits are kept |
| 9 | `0009_founder_and_homepage.sql` | Official designation, homepage headlines | Changes the title only if it is still a form of "Chairman". Adds one settings row |

- **Already running 1.2.0 or 1.3.0?** Run only 9.
- **Already running the first version?** Run only 5 to 9.
- **New, empty project?** Run all nine.
- Never run 1, 2, 3, 5 or 7 twice. They stop with an "already exists" error.

Run `check_status.sql` again. Every line should say `applied`.

### Only for a new database

1. **Authentication → Sign In / Providers**: turn off public sign-ups, and set the minimum password length to 12.
2. **Authentication → Users → Add user**: create your own account and confirm it.
3. In the SQL Editor, with your own email:

```sql
insert into public.user_roles (user_id, role)
select id, 'super_admin' from public.profiles where email = 'you@example.com';
```

Invitation and password emails need the two templates in [docs/SETUP.md](docs/SETUP.md), part 5.

## 2. GitHub

### What to push

Everything in this folder, including these, which are easy to miss:

- `public/` with all images and the three original PDFs in `public/drawings/`
- `app/fonts/`
- `package-lock.json`, `vercel.json`, `.gitattributes`, `.gitignore`, `.nvmrc`, `.env.example`
- `supabase/migrations/`

### What not to push

`.env`, `.env.local`, `node_modules`, `.next` and `public/pdfjs`. The `.gitignore` already leaves them out. `public/pdfjs` is created again by every build.

### Use Git or GitHub Desktop, not the website

The upload button on github.com refuses files over 25 MB, and `public/drawings/maison-one.pdf` is 69 MB. A normal push accepts files up to 100 MB. Git will warn that the file is larger than 50 MB. That is expected.

### Updating your existing repository

```bash
git clone <your repository address> anh-live
cd anh-live
git checkout -b release
```

Copy everything from inside this package into `anh-live` and replace files when asked. Include the files that start with a dot, and do not touch the `.git` folder. Then remove four files that this version no longer uses:

```bash
git rm --ignore-unmatch scripts/make-seed-sql.ts content/project-notes.ts content/placeholders.ts docs/DEPLOYMENT.md
git add -A
git status
```

Read the list before you go on. No `.env` file should be in it. Then:

```bash
git commit -m "ANH, the experience: version 2.0"
git push -u origin release
```

### Starting a new repository

Create an empty private repository on GitHub, then, inside this folder:

```bash
git init -b main
git add -A
git status
git commit -m "ANH website"
git remote add origin <your repository address>
git push -u origin main
```

If the push stops with an HTTP error because of its size, run `git config http.postBuffer 157286400` and push again.

## 3. Vercel

### Environment variables

Set these in **Project → Settings → Environment Variables** before the first build. Values are in Supabase under **Project Settings → API**.

| Name | Value | Environments | Needed |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Production, Preview | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon or publishable key | Production, Preview | Yes |
| `NEXT_PUBLIC_SITE_URL` | `https://` and your official domain, no slash at the end | Production | When the domain is ready |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role or secret key | Production | Only for "Invite someone" |

- Never put `NEXT_PUBLIC_` in front of the service role key, and never commit it.
- These values are fixed during the build. After changing one, redeploy.
- Without the two Supabase values, the site still builds and shows its built-in content, but the dashboard and inquiry form do not work.

### Settings

`vercel.json` already sets these. Leave the dashboard fields on their defaults.

| Setting | Value |
| --- | --- |
| Framework | Next.js |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | default |
| Root directory | the folder that holds `package.json` |
| Node.js | 22.x, from `package.json` |

### Function region

Under **Settings → Functions → Function Regions**, choose the region nearest to your Supabase database, then redeploy. New projects run in Washington, D.C. by default, which makes every dashboard page slower if the database is in Asia. Supabase shows its region under **Project Settings → General**.

### Deploy

1. **New project:** **Add New → Project**, import the repository, add the variables, then deploy.
2. **Existing project:** pushing the `release` branch creates a preview deployment. Check it with part 4, then merge `release` into your production branch on GitHub. Vercel deploys production from that merge.

Deploy through GitHub rather than the Vercel command line. The command line limits a free account to 100 MB of source files, and this project is close to that.

A preview deployment uses the same database if you gave it the same variables. Changes made in its dashboard are real.

**Plan:** Vercel's free Hobby plan is for personal, non-commercial use. A company website needs Pro.

### If the build fails

| Message | Cause |
| --- | --- |
| `column … does not exist` | A migration is missing. Run `check_status.sql` |
| `Content could not be loaded` | Wrong Supabase URL or key, or the project is paused |
| `npm ci` reports a lock file mismatch | `package-lock.json` was not pushed |
| `No Next.js version detected` | Root directory is wrong. Choose the folder that holds `package.json` |

A failed build never replaces the version that is already online. To go back after a successful one, open **Deployments**, choose the earlier one, and pick **Promote to Production**.

## 4. Check the result

### Public website

- [ ] The homepage opens with Brahmaputra Arch Lake View as the hero image
- [ ] Scroll the whole homepage slowly, on a computer and on a phone
- [ ] Homepage, About and Our People show **Founder & Chairman, Apon Niketon Holdings**
- [ ] All four project pages open, with images and correct details
- [ ] Bonoful Tower, Brahmaputra and Maison One show **Architectural Plans & Building Drawings**; Maskanda does not
- [ ] In each viewer: change page, zoom, full screen
- [ ] **Download Original Drawing** saves a PDF that opens
- [ ] The same pages on a phone, including one iPhone
- [ ] `/contact`: send a test inquiry, and see the thank-you message

### Dashboard

- [ ] `/admin` in a private window goes to the sign-in page
- [ ] Sign in as super admin. The test inquiry is under Contact inquiries
- [ ] Change one line under a project, save, and see it on the public page. Change it back
- [ ] Upload a small image in the Media library, then delete it
- [ ] If you use content editors: sign in as one, and confirm that Users and roles, Website settings and the PDF buttons are not available

Delete the test inquiry when you finish.

## 5. Official domain and launch

1. Vercel: **Settings → Domains**, add the domain.
2. Set `NEXT_PUBLIC_SITE_URL` for Production, then redeploy.
3. Supabase: **Authentication → URL Configuration**, set the Site URL to the same address.
4. Submit `https://your-domain/sitemap.xml` in Google Search Console.

Until step 2 the site asks search engines not to index it, on purpose.

Before announcing the site:

- [ ] ANH has approved all copy
- [ ] ANH agrees that the full PDFs are public. Bonoful's names the landowner and lists land record numbers, and Maison One's includes a booking price
- [ ] Employees and clients have agreed to their profiles, photographs and words being public
- [ ] Someone checks inquiries every day. The site does not send email alerts
