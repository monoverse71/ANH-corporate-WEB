# Apon Niketon Holdings website

Public corporate website and secure admin dashboard. Next.js 16 (App Router, TypeScript), Supabase, hosted on Vercel.

```bash
npm install        # Node.js 22
npm run dev        # http://localhost:3000
```

Without Supabase the public site runs on the starting content in `content/seed.ts`. The dashboard and the inquiry form need Supabase.

| Read this | For |
| --- | --- |
| **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** | GitHub, Supabase migrations, Vercel, checks after deployment |
| [RELEASE_REPORT.md](RELEASE_REPORT.md) | Changed files, test results, limitations |
| [docs/EXPERIENCE_REPORT.md](docs/EXPERIENCE_REPORT.md) | Version 2.0: the new homepage, tests, what needs approval |
| [docs/PERFORMANCE_REPORT.md](docs/PERFORMANCE_REPORT.md) | Dashboard speed: cause, measurements, how to measure the live site |
| [docs/SETUP.md](docs/SETUP.md) | Connecting Supabase and creating the first super admin |
| [docs/PROJECT_UPGRADE_REPORT.md](docs/PROJECT_UPGRADE_REPORT.md) | The project pages, drawings and dashboard upgrade |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it is built, security model, how to extend it, tests |

## Structure

```
app/(site)/        public pages, site.css, and home.css for the homepage
app/admin/         dashboard: sign-in pages and modules
app/auth/confirm/  landing point for invitation and reset emails
components/        shared public components; experience/ for the homepage, admin/ for the dashboard
content/seed.ts    starting copy and the four projects
content/experience.ts  how the homepage stages each project, and the picture captions
lib/motion/        scroll direction of the homepage (GSAP)
lib/content/       all public reads
lib/admin/         roles, module definitions, validation, save actions
supabase/          migrations and access tests
proxy.ts           session refresh and first gate for /admin
```

## Commands

`npm run build`, `npm run start`, `npm run typecheck`, `npm run test:db` (access checks on a throwaway local PostgreSQL), `npm run test:admin` (who can open each dashboard page on a running site).
