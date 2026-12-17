# Release report

## Version 2.0.0, 17 December 2026

A new public experience, and the official designation Founder & Chairman. **One migration to run by hand: `0009_founder_and_homepage.sql`.** No new environment variables. One new package, `gsap`.

Chapters, tests, files, limits and what needs approval are in [docs/EXPERIENCE_REPORT.md](docs/EXPERIENCE_REPORT.md).

---

## Version 1.3.0, 17 December 2026

Faster dashboard navigation. **No new migrations and no new environment variables.** If version 1.2.0 is running, push the code and redeploy.

Cause, measurements, tests and changed files are in [docs/PERFORMANCE_REPORT.md](docs/PERFORMANCE_REPORT.md). Build and packaging checks below were repeated for this version and passed. The browser checks are now 109.

---

## Version 1.2.0

16 December 2026. Complete source for manual GitHub upload and Vercel deployment. Nothing was pushed, deployed, or run against any Supabase project.

### Result

Ready for manual upload. Start with [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

## Build and checks

The package was committed to a local Git repository, cloned fresh, installed with `npm ci`, and built with `npm run build`, as Vercel will do.

| Check | Result |
| --- | --- |
| Production build, Node.js 22 | Passed, no errors or warnings |
| TypeScript | Passed |
| Known vulnerabilities (`npm audit`) | 0 |
| Pages, images, PDFs and links on the built site | 251 addresses opened, none broken |
| References to a local computer in the built pages | None |
| Secrets or `.env` files in the repository | None |
| Three original PDFs after Git commit and clone | Identical to the supplied files |
| Files over GitHub's 100 MB limit | None. `maison-one.pdf` (69 MB) triggers a size warning only |
| Database checks, local PostgreSQL | 83 of 83 passed |
| Browser checks, public site and dashboard | 93 of 93 passed |
| Migrations 0001 to 0008 on an empty database | Passed, pasted as whole files, as in the SQL Editor |
| Upgrade of a database at 0004 that contains edits | Passed, edits kept |

## Migration status

None of these has been applied by this work. Run `supabase/check_status.sql`, which only reads, to see what your database has.

| File | Status in this package |
| --- | --- |
| `0001` to `0004` | Unchanged since the first version |
| `0005_project_details.sql` | Ready. Needed before this version is built |
| `0006_project_data.sql` | Ready |
| `0007_project_drawings.sql` | Ready. Needed before this version is built |
| `0008_approved_details.sql` | Ready |

## Prepared for this release

- Node.js is fixed at 22.x, the version everything was tested on. The earlier setting would have made Vercel pick a newer one.
- `vercel.json` states the install and build commands.
- `.gitattributes` protects the PDFs, images and fonts from being altered by Git on Windows.
- `supabase/check_status.sql` shows which migrations are missing.
- The layout placeholder file and an unused development dependency were removed.

## Changed files since the first version

**New**

- `DEPLOYMENT_GUIDE.md`, `RELEASE_REPORT.md`, `vercel.json`, `.gitattributes`, `.nvmrc`, `docs/PROJECT_UPGRADE_REPORT.md`
- `components/building.tsx`, `drawings.tsx`, `drawing-mount.tsx`, `admin/drawing-field.tsx`, `admin/notes.tsx`
- `lib/drawing-viewer.ts`, `lib/pdf.ts`, `lib/pdfjs.d.ts`, `scripts/copy-pdfjs.mjs`, `content/drawings.json`
- `public/drawings/`: 3 PDFs and 38 page pictures
- `public/images/`: 3 Maison One, 2 Maskanda and 2 Bonoful Tower images
- `supabase/migrations/0005` to `0008`, `supabase/check_status.sql`, `supabase/tests/upgrade.sql`

**Changed**

- `app/(site)/`: `layout.tsx`, `page.tsx`, `site.css`, `projects/page.tsx`, `projects/[slug]/page.tsx`
- `app/admin/`: `admin.css`, `(dash)/page.tsx`, `(dash)/[module]/page.tsx`, `(dash)/[module]/[id]/page.tsx`
- `components/ui.tsx`, `components/admin/lists.tsx`, `media.tsx`, `record-form.tsx`
- `lib/admin/`: `actions.ts`, `modules.ts`, `upload.ts`, `validate.ts`; `lib/content/`: `index.ts`, `types.ts`
- `content/seed.ts`, `next.config.ts`, `package.json`, `package-lock.json`, `.gitignore`
- `README.md`, `docs/SETUP.md`, `docs/ARCHITECTURE.md`, `supabase/tests/access.sql`, `supabase/tests/run.sh`

**Removed**

- `content/placeholders.ts`, `scripts/make-seed-sql.ts`
- `content/project-notes.ts`, which existed only in the second version
- `docs/DEPLOYMENT.md`, replaced by `DEPLOYMENT_GUIDE.md`

No project data, image or drawing was removed.

## Remaining limitations

1. **Not tested on Vercel or against a hosted Supabase project.** The browser checks used a local stand-in for Supabase, backed by PostgreSQL with the real migrations. Part 4 of the guide covers what to check after deploying.
2. **Invitation and password reset emails are untested.** They need the email templates and your own email sender.
3. **Not tested on a real iPhone or in Safari.**
4. **Every Maison One download uses 69 MB of Vercel bandwidth.** Reading it in the viewer loads only the opened pages.
5. **PDFs uploaded in the dashboard can be up to 50 MB.**
6. **New inquiries do not send an email alert.**
7. **Bangla is prepared in the database but not built.**
