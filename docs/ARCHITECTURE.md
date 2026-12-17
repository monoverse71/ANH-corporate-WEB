# Architecture

## Content flow

Public pages read through `lib/content/index.ts` with the anonymous key, so they can only contain what any visitor is allowed to see. Pages are cached. Saving in the dashboard clears that cache, so a change is public at once. If Supabase is briefly unavailable, visitors keep getting the last good copy.

## Who can do what

| | Visitor | Content editor | Super admin |
| --- | --- | --- | --- |
| Published content | read | read | read |
| Drafts, future-dated updates | no | modules they are granted | all |
| Change content | no | modules they are granted | all |
| Architectural PDFs | view, download | never change | upload, replace, remove |
| Inquiries | send only | read if granted | read, delete |
| Users and roles | no | never | yes |

This is enforced three times: `proxy.ts` turns away anyone not signed in, every page and action checks the role, and Row Level Security in the database has the final say. Hiding a menu item is only a convenience.

Also enforced by the database: a testimonial or partner cannot be published without recorded permission, the last super admin cannot be removed, nobody can rewrite what a sender wrote, and inquiries are limited to three per contact in 15 minutes and 100 per hour in total.

**Facts to confirm.** Open questions about a project are stored in `project_notes`, not on the project itself, because visitors may read every column of a published project. Only staff with the Projects permission can read them.

**Project authors.** A person who looks after projects is a content editor with the Projects permission ticked. They can edit project details and images, but not drawings, users or settings.

**Architectural drawings.** `projects.drawing` holds the path of the original PDF and one light picture per page. The viewer shows the picture at once, then draws the page from the PDF, fetching only the parts it needs. The three supplied PDFs are in `public/drawings`, unchanged, and are part of every deployment. PDFs uploaded in the dashboard go to Supabase Storage, up to 50 MB each. To allow more, raise the limit on the `site-media` bucket and `MAX_PDF` in `lib/admin/upload.ts`; Supabase's free plan does not go above 50 MB.

**Files.** The `site-media` bucket is public, so images load quickly. File names are random and cannot be listed by visitors, but anyone holding the exact link to a file can open it, even if the entry using it is a draft. Do not upload private documents there. Uploaded photos are redrawn in the browser, which removes location data.

## Homepage

`app/(site)/page.tsx` is rendered on the server and is complete without JavaScript. Two small client components sit on top: `rooms.tsx` (the four views) and `motion.tsx`, which loads `lib/motion/home.ts` after the first screen. Scenes are pinned by CSS in `home.css`; GSAP only maps scroll position to transform, opacity and clip-path.

`content/experience.ts` says which composition a project gets. A project that is not listed gets the plain one.

## Adding things later

- **A field**: add the column in a new migration, then one line in `lib/admin/modules.ts`. The form, validation and saving follow from it. Then show it in the public component.
- **A content type**: add a table with RLS policies, an entry in `MODULES`, and a reader in `lib/content`.
- **Bangla**: every content table has a `translations` column, and `localized()` in `lib/format.ts` picks the right text. Still to build: Bangla inputs in the dashboard, translated interface labels, a Bangla typeface and a language switch.

## Tests

`npm run test:db` builds a throwaway PostgreSQL database, applies the migrations, and checks access as a visitor, a signed-in person without a role, an editor and a super admin. Never point it at Supabase.
