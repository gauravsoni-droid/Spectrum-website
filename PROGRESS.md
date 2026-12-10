# Progress: Spectrum Safety Glass website

Last updated: 10 Dec 2026, end of day. Pick up from **Next steps** below.

## Where we are

The site has been rebuilt to the client's PDF brief (`Spectrum Safety Glass website brief.pdf`), replacing the earlier dark "Midnight" parallax version. The earlier version is backed up in `.hallmark/previous-version/`. It differs because the brief asks for:
- a light, white-space design, with one accent colour taken from the logo (`#006ae4`)
- no scroll hijacking, so no smooth-scroll and no pinned parallax
- a content system staff can use themselves
- about 30 or more pages

**It builds and works.**
- `npm run build` type-checks and prerenders **66 pages** to static HTML.
- Every built page loads with no console errors or warnings, no missing files and no horizontal overflow on a 390px phone (checked in Edge).
- The design lint (Hallmark sloplint) passes its static checks across all files: 0 FAIL, 0 WARN.
- The render check on the home page has **1 FAIL left** (see Next steps).

## What is built

- **Stack:** React 19, TypeScript, Vite 8, Tailwind 4 and GSAP (ScrollTrigger, Flip).
  - A small custom router (`src/lib/router.tsx`).
  - A prerender step (`src/entry-server.tsx` and `scripts/prerender.mjs`) that writes one HTML file per page, plus `sitemap.xml`, `robots.txt` and `404.html`.
  - Lenis has been removed.
- **Logo:** the supplied PNG is cropped into `public/brand/` (logo, favicon, touch icon). It has white lettering, so the header and footer are dark.
- **Content:** everything is in `content/` (JSON).
  - Edited through **Decap CMS** at `/admin` (`public/admin/config.yml`).
  - Missing facts are left empty, and the page hides those rows. Nothing is invented.
- **Pages** (all in `src/pages/`):
  - home
  - glass catalogue, 5 glass family pages and 12 product pages
  - 7 application pages and the "Find your glass" guide
  - Matrix Aluminium section page and doors, windows and facades pages
  - projects gallery (representative images, clearly labelled) and a project page template
  - for professionals: architects, builders, dealers and fabricators
  - manufacturing: plants with an animated map, machinery, process, certifications
  - about, careers and contact (with visit booking)
  - knowledge centre with 3 articles, and the FAQ page
  - privacy and terms (placeholders marked for legal review)
  - image credits
  - 12 city pages at `/locations/<city>`
  - the quote page
- **Forms:** Netlify Forms (`src/components/forms.tsx`).
  - quote: two steps on a phone, with a file upload
  - trade, visit, sample and gated download
  - Each carries a honeypot field, plus the source page, landing page and UTM campaign, for lead tracking.
- **Contact:** a bottom bar on phones (Call, WhatsApp, Get a quote) and a floating WhatsApp button on desktop. WhatsApp messages name the page. The button pulses once, 5 seconds after load.
- **Tracking:** Google Analytics 4 loads when `gaId` is set in settings. It records form, WhatsApp, call and download events.
- **Motion from the brief, all done:**
  - hero text rise and light sweep
  - scroll reveals and card sheen
  - count-up figures
  - the process line, tied to scroll
  - exploded build-ups on the insulating and laminated pages
  - the breakage slider on the toughened pages
  - the aluminium frame drawings
  - the gallery Flip filter and lightbox
  - the menu panel and drawer
  - the map pins
  - the form steps and tick
  - All are switched off for reduced motion.
- **Images:** 29 images in `public/images/` (1600px plus 800px copies), listed in `content/image-register.json`.
  - Hero: a real photo from Wikimedia Commons, CC BY-SA, with the credit on `/image-credits`.
  - The other 28 were generated with Gemini. The detail shots are allowed by the brief. The building and room scenes are marked "stand-in, replace before launch".
- **README.md** covers running the site, the content system setup, forms, tracking, search and images.

## Next steps (tomorrow)

1. **Home page word count (last lint FAIL):**
   - At 1440px, the screen starting at y≈2350 holds 116 words. The fix is to get to about 80.
   - This is the "Why Spectrum" / process area. A screenshot is at `C:\Users\01\AppData\Local\Temp\claude\s\253593624103\scratchpad\shots\v\s-1440-2350.jpg`.
   - Then re-run the render lint (command below).
2. **One remaining REFLEX:** the footer link "Aluminium doors, windows and facades" wraps at 1280px. Shorten the label in the footer, or set nowrap.
3. Rebuild, then re-run the all-pages check (command below).
4. A fresh-eyes finish review of the whole site (Hallmark sweep step), then fix what it finds.
5. Optional improvement: code-split the JavaScript.
   - It is 183 KB gzipped now. Content is in the HTML first, so pages render before it loads, but splitting helps meet the brief's 2.5-second target on 4G.
   - This needs a preload-before-hydrate step for each route.
6. Optional: move `Process` and `STEPS` out of `src/pages/home.tsx` into their own component, since the manufacturing pages import them.

## Waiting on the client (also in README)

- **Fact sheet:** thickness ranges, maximum sizes, standards, lead times, machinery per plant, certifications and BIS status.
- **Plants and contacts:**
  - plant street addresses and map links
  - the enquiry phone, WhatsApp number and emails (trade included), and the expected reply time
- **Brand assets:**
  - Spectrum logo in a dark-on-light and a horizontal version
  - final Matrix Aluminium logo, plus its finishes, sizes and series (the brochure listed these under "Alumate")
  - confirmation that the offices in Guwahati, Aizawl, Agartala and Imphal still exist
- **Photos and proof:**
  - licensed photos to replace the generated building scenes, and a hero video (MP4, under 3 MB)
  - project photos and names, and client logos (with permission)
- **Admin:** social links, the domain, and legal review of the privacy policy and terms.
- **Not done, on purpose (user instruction):** deployment, domain and hosting setup. The Decap CMS and Netlify form notifications need setup after deployment; the README has the steps.

## Useful commands

```bash
npm run dev       # dev server, http://localhost:5173
npm run build     # full build + prerender into dist/
npm run preview   # serve dist/ at http://localhost:4173 (use trailing slashes, e.g. /glass/, locally)
```

QA scripts live in the session scratchpad (they may be cleared on reboot):
- All-pages check:
  `node C:/Users/01/AppData/Local/Temp/claude/s/253593624103/scratchpad/pup/allpages.mjs http://localhost:4173 dist/sitemap.xml`
- Render lint on home (dev server running):
  `HALLMARK_PUPPETEER=<scratchpad>/pup/node_modules/puppeteer-core CHROME_PATH="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" node C:/Users/01/.claude/skills/hallmark/scripts/sloplint.mjs src/styles/site.css src/styles/home.css src/pages/home.tsx src/components --genre editorial --render --url http://localhost:5173/`
- Static lint, all files:
  `node C:/Users/01/.claude/skills/hallmark/scripts/sloplint.mjs src/styles src/components src/pages --genre editorial`

Notes:
- `vite preview` serves the home page HTML for paths without a trailing slash (e.g. `/glass`), which causes a false hydration error locally. Netlify serves `glass/index.html` correctly.
- The Gemini key is in `.env.local` (gitignored). It is only used for image generation and is not in the built site.
