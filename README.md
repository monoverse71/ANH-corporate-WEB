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
| [docs/SETUP.md](docs/SETUP.md) | Connecting Supabase and creating the first super admin |
| [docs/PROJECT_UPGRADE_REPORT.md](docs/PROJECT_UPGRADE_REPORT.md) | The project pages, drawings and dashboard upgrade |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it is built, security model, how to extend it, tests |

## Structure

```
app/(site)/        public pages and their stylesheet
app/admin/         dashboard: sign-in pages and modules
app/auth/confirm/  landing point for invitation and reset emails
components/        shared public components; components/admin for the dashboard
content/seed.ts    starting copy and the four projects
lib/content/       all public reads
lib/admin/         roles, module definitions, validation, save actions
supabase/          migrations and access tests
proxy.ts           session refresh and first gate for /admin
```

## Commands

`npm run build`, `npm run start`, `npm run typecheck`, `npm run test:db` (access checks on a throwaway local PostgreSQL).
