# Dashboard navigation: performance report

Version 1.3.0, 17 December 2026. Compared with version 1.2.0. No migration, schema, role, RLS policy or production data was changed.

## Root cause

**The browser was not allowed to change the address until the server had finished the whole page.**

The dashboard had no loading boundary (`loading.tsx`). Without one, Next.js keeps the old page and the old address on screen until the complete response for the new page arrives. Every network delay on the server therefore looked like a click that did nothing.

Proof: adding that one file to version 1.2.0, and changing nothing else, took the median time from click to address change from 1306 ms to 13 ms. The content still took as long as before.

**Why the wait was long.** Each click made four trips to Supabase, one after another:

| Step | Version 1.2.0 | Time in the lab |
| --- | --- | --- |
| 1 | Proxy asks the Auth server who is signed in | 0 to 251 ms |
| 2 | The page asks the Auth server the same question again | 260 to 511 ms |
| 3 | Role, permissions and name | 513 to 767 ms |
| 4 | The page's own data | 771 to 1024 ms |

The Overview needed seven. With no network delay a whole page took 99 ms, so the code and rendering were not the problem. The number of trips in a row was.

**About the 4 to 5 seconds on the live site.** The lab reproduces about 3.9 seconds when each trip to Supabase takes 900 ms. Distance alone rarely costs that much, so the live site probably also has cold starts, a Vercel region far from the database, or a slow database. This could not be measured from here. See "Measure the live site".

## Measurements

Production builds in Chrome, on PostgreSQL with the real migrations and a realistic amount of content. Network distance was added artificially. Median of 12 sections, from the click.

| Browser to server / server to Supabase | Address changes, before | after | Content ready, before | after |
| --- | --- | --- | --- | --- |
| 250 / 250 ms, a far region | 1306 ms | **13 ms** | 1374 ms | **562 ms** |
| 250 / 900 ms, close to what you saw | 3906 ms | **14 ms** | 3934 ms | **1211 ms** |
| 70 / 10 ms, regions close together | 154 ms | **13 ms** | 201 ms | 341 ms |

The last row is slower for content. Once a loading state appears, React keeps it for about 0.3 seconds so that it does not flicker. The click itself responds at once.

| Section, 250 / 250 ms | Address before | after | Content before | after |
| --- | --- | --- | --- | --- |
| Overview | 2087 | 15 | 2107 | 588 |
| Contact inquiries | 1624 | 14 | 1690 | 655 |
| Projects | 1298 | 16 | 1340 | 548 |
| Employees | 1309 | 14 | 1382 | 552 |
| Client testimonials | 1302 | 12 | 1397 | 558 |
| Partners and media | 1294 | 12 | 1310 | 540 |
| Corporate updates | 1296 | 12 | 1335 | 565 |
| Media library | 1320 | 14 | 1365 | 580 |
| Page copy, navigation, footer | 1563 | 13 | 1580 | 828 |
| Website settings | 1290 | 11 | 1315 | 542 |
| Users and roles | 1553 | 12 | 1574 | 810 |
| Password | 1038 | 14 | 1056 | 559 |

| Other | Before | After |
| --- | --- | --- |
| Supabase trips in a row, per click | 4 (Overview 7) | 1 |
| First load of the dashboard, 250 / 250 ms | 2215 ms | 760 ms |
| Auth server calls during that load | 54 | 1 |
| Downloaded when opening Media library | 12.4 MB | 0.14 MB |
| Downloaded when opening Employees | 3.1 MB | 0.015 MB |
| Full page reloads | 0 | 0 |

"After" uses Supabase's current signing keys. A project still on the older shared secret makes 2 trips per click, with content in 816 ms, and 37 Auth server calls on the first load. The address changes just as fast.

## What was checked

| Area | Finding | Action |
| --- | --- | --- |
| Routing and server rendering | No loading boundary. The root cause | `loading.tsx` with a skeleton for all sections |
| Proxy and auth on every navigation | Auth server asked twice per click, and once for every prefetched link | Proxy verifies the token's signature itself. The page still asks the Auth server |
| Queries in a row | Auth, then roles, then data. Four more on Overview, up to three on an entry | All run together |
| Cold starts | Cannot be measured outside Vercel | Script and region advice below |
| Full page reloads | None found | None needed |
| Large data | Lists loaded every column, including long texts and drawings | Lists load only what they show |
| Images | Full photographs, about 0.5 MB each, shown at 60 pixels | Small versions through Next.js. Media library shows 48 files per page |
| Repeated calls | Every row in a list prefetched its page | Prefetched on hover, focus or touch |
| Rendering | Not a bottleneck | None needed |

## Security

- Every page and action still checks the role, and the database still has the final say.
- The page still asks the Auth server on every request, so a session that was ended is refused even if its token has not expired.
- A page's queries now start while that check is running. They run as the signed-in person under RLS, and the result is dropped if the check fails.
- Dashboard content is not cached between visits, so it is always fresh.

## Tests

| Test | Result |
| --- | --- |
| Raw responses of all admin routes: no session, forged, expired and ended sessions, no role, editor without permission | 327 of 327, with both key types. Version 1.2.0 gives the same |
| Browser regression: public site, all admin sections, saving, uploads, roles, back and forward | 109 of 109, with both key types |
| Database checks | 83 of 83 |
| Access test in this package, `npm run test:admin` | 182 of 182. With one permission check removed on purpose, it reported the gap |
| Screens compared with 1.2.0, 14 pages at two widths | Same sizes and layout. Only the smaller images differ in fine detail |

One browser check, a new update appearing on its project page, failed once in an early run. It did not happen again in later full runs or in 320 repeated saves, and the public site's code was not changed. Cause not found.

Not tested: a live Vercel or Supabase project, and Safari.

### Run the access test yourself

`npm run test:admin` opens every dashboard page on a running site as a visitor, a Super Admin, an editor, and with a forged token. It checks who gets in. It saves no content: it signs in, reads and signs out.

1. Create a file named `.env.test.local` in the project folder. Git ignores it. Use test accounts, not your own.

   ```
   TEST_SITE=https://your-preview-address.vercel.app
   TEST_SUPER_EMAIL=
   TEST_SUPER_PASSWORD=
   TEST_EDITOR_EMAIL=
   TEST_EDITOR_PASSWORD=
   ```

2. Keep the two public Supabase values in `.env.local`, as in `.env.example`.
3. Run `npm run test:admin`. The last line should say `0 failed`.

A preview address with Vercel's Deployment Protection on will fail every check, because Vercel asks for a sign-in first.

## Measure the live site

1. Sign in at `/admin`, press F12, open **Console**, paste the content of `docs/measure-admin.js` and press Enter. Do this before and after deploying.
2. Read the table:
   - **first** much higher than **typical**: cold starts.
   - **typical** still above about 1000 ms: distance or a slow database.
   - **x-vercel-id**, for example `bom1::iad1::…`: the second code is where the server runs.

### Put the server next to the database

This is the most useful setting still open, and needs no code. New Vercel projects run in Washington, D.C. (`iad1`) unless changed.

1. Supabase: **Project Settings → General** shows the database region.
2. Vercel: **Settings → Functions → Function Regions**. Choose the same or the nearest region, for example Singapore `sin1` or Mumbai `bom1`.
3. Redeploy.

It is not set in `vercel.json`, because the region of your database is not known here.

### Optional: Supabase signing keys

If **JWT Keys** in Supabase still shows only the legacy secret, moving to the current keys removes one more trip per click. Read Supabase's guide first. Revoking the old secret too early signs people out.

## Changed files

- **New:** `app/admin/(dash)/loading.tsx`, `app/admin/(dash)/[module]/loading.tsx`, `components/admin/skeleton.tsx`, `components/admin/hover-link.tsx`, `docs/PERFORMANCE_REPORT.md`, `docs/measure-admin.js`, `scripts/test-admin.mjs`
- **Access and data:** `proxy.ts`, `lib/admin/auth.ts`, `lib/supabase/server.ts`, `lib/admin/actions.ts` (reordering saves in parallel)
- **Pages in `app/admin/(dash)/`:** `layout.tsx`, `page.tsx`, `[module]/page.tsx`, `[module]/[id]/page.tsx`, `inquiries/page.tsx`, `media/page.tsx`, `content/page.tsx`, `settings/page.tsx`, `users/page.tsx`
- **Components in `components/admin/`:** `media.tsx`, `lists.tsx`, `drawing-field.tsx`, `settings-forms.tsx`
- **Other:** `app/admin/admin.css` (skeleton only), `package.json`, `package-lock.json`, `README.md`, `RELEASE_REPORT.md`, `DEPLOYMENT_GUIDE.md`
- **Removed:** none
