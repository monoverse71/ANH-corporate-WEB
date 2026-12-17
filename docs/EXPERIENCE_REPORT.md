# ANH, the experience: report

Version 2.0.0, 17 December 2026. Compared with version 1.3.0. Nothing was pushed, deployed, or run against a real Supabase project.

## The idea

Two things already belong to ANH, and the homepage is built from them.

- **The slope of the logo.** Every stroke of the ANH mark leans at 58 degrees. Pictures open along that slope, scenes are cut on it, and one stroke of the mark grows into a full screen.
- **The light in each picture.** The four projects are drawn at dusk, in the morning, at night and in the last violet hour. Each scene takes its colour from its own picture's sky.

The typeface for headlines is now Forum, drawn after Roman inscriptions on buildings. It replaces Source Serif 4, and makes the fonts 100 KB lighter.

## The chapters

| Chapter | What happens |
| --- | --- |
| 1. Grand entrance | Brahmaputra Arch Lake View fills the screen. The headline opens line by line, and the camera moves in slowly as you scroll |
| 2. Philosophy | A large headline on ivory is inked in word by word |
| 3. Vision | One stroke of the mark opens into Maison One at sunset. The four standards take the screen in turn |
| 4. Projects | Brahmaputra: a wide view with its name across the foot. Maskanda: the view travels up the facade to the roof. Bonoful: the tower stands in front of its own name. Maison One: two overlapping pictures. A slim bar shows where you are |
| 5. Architecture and lifestyle | Four views: planning, architecture, spaces, lifestyle. Twelve points name what the picture shows |
| 6. Founder & Chairman | The name set large. With an official photograph, it stands beside the portrait |
| 7. People | Portrait, name, designation and department, at staggered heights |
| 8. Trust | Client words set large, partners, media, then project updates |
| 9. Closing | The rooftop terrace at sunset, an invitation, the inquiry form, and the slogan across the footer |

Chapters 7 and 8 appear only when real content is published. Today the built-in content has none, so the page goes from chapter 6 to updates and the closing.

On a phone the layout is its own: no long pinned scenes, shorter movement, and the project bar becomes a list. Inner pages share the new type, colours, header and footer.

## Motion

- Scenes are held with CSS `position: sticky`. The scroll is never taken over, and the page never moves by itself.
- GSAP links scroll position to movement. It loads after the first screen.
- With "reduce motion" on, or without JavaScript, the page is complete and still.
- **Lenis was not added.** The browser's own scrolling works with every effect here, and replacing it adds weight and risk on phones.
- **Three.js was not added.** Nothing here needs 3D.

## Founder & Chairman

| Where | Change |
| --- | --- |
| Homepage, About, Our People | Read the title from Supabase. Show "Founder & Chairman, Apon Niketon Holdings" once migration 0009 has run |
| Profile button | "Visit the Official Profile" |
| Footer | "Founder & Chairman's website" |
| Dashboard | Guidance and the photo reminder |
| Starting content | `content/seed.ts` |

## Migration to run by hand

`supabase/migrations/0009_founder_and_homepage.sql`. It changes data only: no table, column, policy or permission.

1. Sets the title, only if it is still a form of "Chairman", such as "Chairman, Apon Niketon Holdings". A different title written by your office is kept.
2. Changes the button text, only if it is still the original.
3. Adds one settings row with the new homepage headlines, so they can be edited under **Page copy, Homepage chapters**.

Safe to run twice. The site works before and after it. Until it runs, the old title stays on the site. After it runs, the change appears within about ten minutes, or at once when anything is saved in the dashboard.

The seed in `0004` was left as it was, because it has already been applied. On a new database, `0009` corrects it.

## New dependency

| Package | Why | Size |
| --- | --- | --- |
| `gsap` 3.15.1, with ScrollTrigger | Scroll-linked scenes. Free for commercial use under GSAP's standard licence | About 45 KB compressed, homepage only, after the first screen |

## Speed

Homepage, production build, median of 5 loads. Simulated on one computer, not on real phones or Vercel.

| | Before | After |
| --- | --- | --- |
| Phone, slow 4G: main picture visible | 3.4 s | **2.8 s** |
| Phone, slow 4G: downloaded for the first screen | 598 KB | **545 KB** |
| Desktop: main picture visible | 0.36 s | 0.37 s |
| Layout shift, after scrolling the whole page | 0.001 | **0.000** |
| Phone: time the processor is busy at the start | 0.18 s | 0.31 s |
| Phone: whole page downloaded, only if scrolled to the end | 896 KB | 1,313 KB |

The last two are the cost of the new scenes.

## Tests

| Test | Result |
| --- | --- |
| `npm run typecheck`, `npm run build` | Pass |
| `npm run test:db`, with 5 new checks for 0009 | 88 of 88 |
| `npm run test:admin`, against a local stand-in for Supabase | 182 of 182 |
| Security of all admin routes | 327 of 327, with both key types |
| Existing browser checks: site, dashboard, saving, roles, drawings viewer, original PDFs | 114 of 114, with both key types |
| New homepage checks, below | 57 of 57 |

The homepage checks cover: all routes and internal links, pictures, 14 screen sizes from 320 to 2560 pixels, headlines not cut off, header, menu, project bar, points by mouse, keyboard and touch, reduced motion, no JavaScript, browser errors, and WCAG A and AA rules on three pages with axe.

**Not tested:** Safari, Firefox, a real phone, a live Supabase project, Vercel.

## Needs your approval

1. **New wording.** Five short texts are mine: "Every address has its own light.", "From the drawing board to the rooftop", "Come and see what we are building." and the lines beside the first two. Edit them in the dashboard after 0009. The short captions in chapter 5 are also mine, based on your approved project text.
2. **New pictures, made only from your files.** Three crops from the Maison One PDF (skyline, terrace, rooftop), Bonoful's furnished floor plan from its own drawings, and a copy of the Bonoful picture without its sky. No building was redrawn.
3. **Official photograph** of Raihan Bin Sumon. Add it under Page copy, Leadership.
4. **Larger originals.** The hero picture is 1672 pixels wide, so it looks slightly soft on very large screens. Originals of 3000 pixels or more would fix that.

## Limits

- The compositions of the four projects belong to their current pictures. A new project, or a new cover for Bonoful Tower, gets a clean standard scene.
- The pictures and captions in chapter 5 and the sunset pictures in chapters 3 and 9 are part of the code (`content/experience.ts`, `app/(site)/page.tsx`), not the dashboard.

## Files

**New**

- `app/(site)/home.css`
- `app/fonts/forum.woff2`
- `components/experience/motion.tsx`
- `components/experience/rooms.tsx`
- `components/experience/scenes.tsx`
- `components/experience/words.tsx`
- `content/experience.ts`
- `docs/EXPERIENCE_REPORT.md`
- `lib/motion/home.ts`
- `public/images/bonoful-tower-floor-plan.webp`
- `public/images/bonoful-tower-front.webp`
- `public/images/maison-one-rooftop-wide.webp`
- `public/images/maison-one-skyline.webp`
- `public/images/maison-one-terrace.webp`
- `supabase/migrations/0009_founder_and_homepage.sql`
- `supabase/tests/founder.sql`

**Changed**

- `DEPLOYMENT_GUIDE.md`
- `README.md`
- `RELEASE_REPORT.md`
- `app/(site)/page.tsx`
- `app/(site)/site.css`
- `app/admin/(dash)/page.tsx`
- `app/layout.tsx`
- `components/site-footer.tsx`
- `components/site-header.tsx`
- `components/ui.tsx`
- `content/seed.ts`
- `docs/ARCHITECTURE.md`
- `docs/SETUP.md`
- `lib/admin/actions.ts`
- `lib/admin/modules.ts`
- `lib/content/types.ts`
- `package-lock.json`
- `package.json`
- `supabase/check_status.sql`
- `supabase/tests/access.sql`
- `supabase/tests/run.sh`
- `supabase/tests/upgrade.sql`

**Removed:** none. The earlier headline font file is still in `app/fonts`, unused.
