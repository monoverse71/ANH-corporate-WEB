# Project pages and architectural drawings: implementation report

16 December 2026. Nothing was pushed, deployed, or run against any Supabase project.

## Completed

**Project information.** All four projects show the approved details.

| | Bonoful Tower | Maskanda Garden City | Brahmaputra Arch Lake View | Maison One |
| --- | --- | --- | --- | --- |
| Type | Residential | Residential | Mixed-Use Residential & Commercial | Residential Project |
| Building | 16 Floors | 16 Floors | 20 Floors | Ground + 12 Floors + Rooftop |
| Land | 12.49 Decimal | 28 Decimal | 120 Decimal | 12 Katha |
| Unit size | 1,360 sq ft | 1,524 sq ft | 1,456 sq ft residential, 1,000 sq ft commercial | 1,456 sq ft each |
| Units | 60 | 120 | 390 residential, 269 commercial | 36 |
| Status | Ongoing | Ongoing, completion 2028 | Upcoming | not supplied, so not shown |
| Drawing | 10 pages | none, section hidden | 9 pages | 19 pages |

Details the approval left open come from ANH's brochure: Bonoful's land, size, units and location; Maskanda's units and bedrooms; Brahmaputra's sizes, units, lifts and location.

**Architectural Plans & Building Drawings.** An embedded PDF viewer with page buttons, page menu, page strip, zoom to 800%, fit, rotate, full screen and Download Original Drawing. It works with mouse, keyboard and touch, including pinch to zoom and swipe to turn the page. If a PDF cannot load, pictures of its pages remain, with the download button.

**Original PDFs.** Stored unchanged in `public/drawings` and served with the website. Each download was compared with the supplied file and is identical.

**Project pages.** Full-height hero with type and status, key facts, floor usage, specifications, amenities, drawings, gallery, location, construction status and inquiry form.

**Dashboard.** A super admin can upload, replace or remove a project's PDF and name its pages. Expected completion was added. Project authors can edit project details and images, but cannot change drawings. The database and storage enforce this, not only the screen.

## Files

| Area | Files |
| --- | --- |
| New migrations | `0007_project_drawings.sql`, `0008_approved_details.sql` |
| Viewer | `components/drawings.tsx`, `drawing-mount.tsx`, `lib/drawing-viewer.ts`, `lib/pdf.ts`, `lib/pdfjs.d.ts`, `scripts/copy-pdfjs.mjs` (all new) |
| Drawings | `public/drawings/`: three PDFs and one picture per page; `content/drawings.json` |
| Public pages | `projects/[slug]/page.tsx`, `site.css`, `components/building.tsx`, `content/seed.ts`, `lib/content/` |
| Images | Four new crops of the supplied Maskanda and Bonoful images for their galleries |
| Dashboard | `components/admin/drawing-field.tsx` (new), `record-form.tsx`, `media.tsx`, `lib/admin/` modules, validate, actions, upload |
| Settings and docs | `next.config.ts` (allows the PDF viewer to run), `package.json` (adds `pdfjs-dist`), `docs/`, `supabase/tests/` |
| Removed | `scripts/make-seed-sql.ts`, `content/project-notes.ts`. They only produced `0006`, which is now fixed history |

Migrations `0001` to `0006`, sign-in, roles and environment variables are unchanged.

## Database changes

- **0007** adds `expected_completion` and `drawing` to projects, accepts PDFs in storage, and limits drawing changes to super admins.
- **0008** writes the approved details and drawing sets. It updates blank fields and values written by `0006`. Dashboard edits are kept. Nothing is deleted.

Run any migrations you have not run yet, in order, before deploying.

## Tests

- **83 database checks** on a local PostgreSQL, including an upgrade of a database with existing edits.
- **93 browser checks** on a production build: approved details, opening and downloading all three PDFs, every viewer control, PDF upload and replacement, super admin and project author permissions, and all earlier features.
- Pinch, swipe and the full-window fallback on a simulated phone. All pages viewed at desktop, tablet or phone width.

The browser checks ran in Chrome against a local stand-in for Supabase, backed by that PostgreSQL with the real migrations.

## Technical limits

1. **Not tested against a hosted Supabase project.** No connection was available. Follow section 6 of `docs/SETUP.md` after connecting.
2. **Not tested on a real iPhone or in Safari.**
3. **The Maison One PDF is 69 MB.** Reading it in the viewer loads only the pages opened, but each download uses the full 69 MB of hosting bandwidth. It also exceeds the 50 MB dashboard upload limit, so a replacement must be smaller or the limit raised.
4. **The drawings are public in full.** The Bonoful PDF names the landowner and lists land record numbers, and the Maison One PDF includes a booking price.
