# Project context: Spectrum Safety Glass website

> **Start of session:** read this file first. **End of session:** update "Current state", "Session log" and "Open issues".
> It is the single source of truth for handoff. `PROGRESS.md` is older (written before the 3D redesign) and kept only for history.

Last updated: 14 Dec 2026

---

## 1. What this is

- A marketing site for **Spectrum Safety Glass**, a brand of Neo Bharat Industries LLP. It sells processed architectural glass from two plants in Assam (Sonai near Silchar, Pathsala near Guwahati). Its sister brand **Matrix Aluminium** makes aluminium doors, windows and facades.
- The client brief is in `Spectrum Safety Glass website brief.md` and `.pdf` (10 Dec 2026). It asks for:
  - a light, mobile-first site of 25 to 35 pages
  - a content system staff can edit
  - quote, WhatsApp and dealer enquiry routes
  - local SEO for the Northeast cities
- Repository: `github.com/gauravsoni-droid/Spectrum-website`. Netlify builds from it (`netlify.toml`, Node 22).
  - **Live (production, branch `main`):** https://spectrum-website-1nhz.netlify.app. Each production deploy costs 15 Netlify credits.
  - **Staging (branch `staging`):** https://staging--spectrum-website-1nhz.netlify.app. **Live since 14 Dec 2026.** Branch deploys cost 0 credits. The setup and daily workflow are in `STAGING_GUIDE.md`.
    - **Netlify setting:** Manage → Versions and previews → Branch previews is set to `staging` only.
    - **Access:** the staging address is publicly viewable with no Netlify login, and it has no `noindex` header. The canonical tags point to the production domain. Don't share the link publicly.
  - **Workflow:** day-to-day work goes to the `staging` branch: commit and push there. Merge to `main` only to release a batch, and check `git branch` first.
  - **Lock auto publishing:** not confirmed as set. It is under Versions and previews → Publishing; see `STAGING_GUIDE.md` rule 5.
- The planned domain is `https://www.spectrumsafetyglass.com` (`siteUrl` in `content/settings.json`).

## 2. Stack and commands

- React 19, TypeScript, Vite 8 and Tailwind 4 (`@theme` tokens at the top of `src/styles/site.css`).
- **Palette** (from the new logo, 14 Dec 2026):
  - ink and night `#0d223f` (wordmark navy; text, footer, dark sections)
  - accent `#1d4b87` (S-mark blue; buttons, links, focus), hover `#133a6b`
  - teal `#22acae` (glass edge), used only on dark backgrounds: the process line
  - paper `#f3f5f8`
  - The 3D stage can't read CSS variables, so it repeats these values in `src/lib/stage-layout.ts`, `src/pages/home.tsx` and the shadow in `glass-stage.tsx`. Change them together.
- GSAP (ScrollTrigger, Flip) drives page motion. **three.js** runs the 3D home stage. **Lenis** does smooth scroll on the home page, on desktop only.
- `marked` renders article bodies.
- There is no router library: `src/lib/router.tsx` is a small hand-written history router.

```bash
npm run dev       # http://localhost:5173
npm run build     # tsc → vite build → SSR build → scripts/prerender.mjs  (66 pages, last checked 14 Dec 2026)
npm run preview   # http://localhost:4173; use trailing slashes (/glass/) or you get a false hydration error
```

- The Gemini API key is in `.env.local` (gitignored). It is used only to generate images and is never shipped.

## 3. How it works (architecture)

| Concern | Where | Notes |
|---|---|---|
| Routes, titles and meta descriptions | `src/routes.tsx` | Each page module is a lazy `mod()` chunk. `matchRoute()` handles collections. `allPaths()` feeds the prerender. The route flags are `clearHeader` and `standalone`. |
| App shell | `src/App.tsx` | Sets the title and meta on navigation. Standalone routes (only the home page) get the Header but **no Footer or ContactBar**. |
| Hydration | `src/main.tsx` | Calls `preloadRoute(path)` before `hydrateRoot`, so the first render matches the prerendered HTML. |
| Prerender (SSG) | `src/entry-server.tsx` and `scripts/prerender.mjs` | Writes one `index.html` per path, plus `404.html`, `sitemap.xml` and `robots.txt`. Injects the static form HTML so Netlify can detect the forms. Adds LocalBusiness JSON-LD to `/` and `/contact`. |
| Content | `content/**/*.json`, loaded in `src/lib/content.ts` | **Rule: never invent facts.** Leave an unknown value empty and the page hides that row. Staff edit content through Decap CMS at `/admin` (`public/admin/config.yml`, repo already set). |
| Header, footer, contact bar | `src/components/layout.tsx` | `NAV` lists the nav items. The header has a "Catalogue" button (added in d66cec9). The contact bar shows Call, WhatsApp and Quote on phones. |
| Logo | `src/components/spectrum-logo.tsx` | Uses `new-logo.png` (repo root, **transparent background**, supplied 14 Dec 2026). Two variants: `header` is `public/brand/logo-horizontal.{png,webp}` (mark beside the wordmark; 44 px tall, 34 px on phones). `footer` is `logo-on-dark.{png,webp}` (the stacked logo recoloured for the navy footer: navy S and wordmark turned white, panes see-through, teal slightly lifted; 180 px wide). `spectrum-logo.{png,webp}` (the full logo on white) is still used as the logo in the search-engine data. `favicon.png`, `apple-touch-icon.png` and `mark-512.png` are made from the mark. To regenerate them, crop the mark and wordmark bands; the script was a one-off in the session scratchpad. |
| Forms | `src/components/forms.tsx` | Netlify Forms: quote (2-step, with upload), trade, visit, sample and download. Each has a honeypot plus lead fields (source page, landing page, UTM, referrer) from `src/lib/track.ts`. |
| Analytics | `src/lib/track.ts` | Loads GA4 only when `gaId` is set. Events: `form_submit`, `whatsapp_tap`, `call_tap`, `download`. |
| Motion helpers | `src/lib/motion.ts` | `useReveal`, `useGsap`, `useCountUp`. All respect reduced motion. |
| Static section data | `src/lib/sections.ts` | `AUDIENCES` (professionals pages) and `MANUFACTURING` topics. |
| Images | `public/images/*.webp` (1600 px plus `-800` copies) | Every image is listed in `content/image-register.json`, which also builds `/image-credits`. `generated: true` marks a Gemini stand-in. |

**Pages** (`src/pages/`):
- `home` is the 3D stage, see section 4.
- `glass` covers the index, 5 family pages and 12 product pages.
- `applications` covers 7 application pages; `finder` is "Find your glass".
- `aluminium` covers the index plus doors, windows and facades.
- `projects` covers the gallery and the project template.
- `professionals` covers architects, builders, dealers and fabricators.
- `manufacturing` covers plants, machinery, process and certifications.
- `company` covers about, careers and contact.
- `knowledge` covers 3 posts and the FAQ.
- `legal` covers privacy, terms and image credits.
- `city` covers 12 pages at `/locations/<city>`.
- `misc` covers the quote page and the 404.

## 4. The 3D home page (most of the recent work)

Commit `8a8d756` ("redesign the website to 3d according to the examples") replaced the brief-style home page with a full-screen WebGL showcase. The other pages kept the light editorial design, with some type changes: Anton headings, Archivo Narrow labels, and borders on tiles and cards.

- **`src/components/glass-stage.tsx`** (~1150 lines) is the three.js engine. Its optics are adapted from vercel-labs/vgpu (MIT).
  - **The glass slab:** one rounded-square slab (`ExtrudeGeometry`) with custom shaders.
    - Analytic studio environment.
    - Schlick Fresnel reflection.
    - Refraction by ray-marching a 6-plane box.
    - Beer-Lambert absorption.
    - Back faces get an internal-bounce pass on desktop only.
  - **Render passes:**
    1. Render the background scene (4 section planes plus floating hardware sprites) into a HalfFloat render target.
    2. Copy that target to the screen.
    3. Render the glass, which samples the target to show refraction.
  - **Hero:** two themes, `CLEAR` and `SOLAR`, switch with a "liquid S-bend" wipe shader. The switch runs every 4 s near the top of the page, or when the big word is clicked. During the switch the glass slides out and back in.
  - **Section text:** the hero copy and the copy for sections 1–3 are **drawn into canvases** (`makeHeroLayers`, `makeSectionTexture`). Section 2 also draws the image `app-facades.webp`.
  - **Floating hardware:** sprites cut from `public/images/dgu-objects.webp` (Gemini-generated) using `OBJECT_CELLS`.
  - **Movement:** the slab yaws as you scroll, the camera orbits with the pointer (±3.5°), and it drifts in an idle circle after 6 s without input.
- **`src/lib/stage-layout.ts`** holds the shared layout data:
  - the two themes
  - `getMetrics()`: the design frame is 1440×900 on desktop and 390×620 on mobile, with mobile section heights of 620/520/530/620 × scale
  - the object placements
  - Anton font measurement
- **`src/pages/home.tsx`** holds the DOM layer, positioned in the same design-frame coordinates:
  - a hidden `<h1>`
  - the invisible switch button over the word
  - the hint text, pills (quote, call, WhatsApp, DGU specs) and the solid Anton headlines that sit in front of the glass
  - a loading veil that fades out once the first frame is drawn
- **Mobile:**
  - Mobile means `vw < 820` or aspect ratio `< 0.9`.
  - Lenis is off on mobile and coarse-pointer devices, so scrolling is native.
  - `.gl-sections` is `position: fixed`. The render loop moves it with `translate3d(-scrollY)` every frame (000fe6b). This fixed the DOM text drifting out of sync with the canvas on real phones.
  - A `.gl-spacer` element provides the scroll height.
  - Resize events that only change the height by less than 160 px (the URL bar showing or hiding) are ignored.
  - Device pixel ratio is capped at 1.25 on mobile and 2 on desktop.
- **Bundle:** the home chunk is ~137 KB gzipped (three.js) and the main chunk ~139 KB gzipped.

### Deliberate deviations from the brief (made in the 3D redesign; confirm with the client)

| Brief says | Now |
|---|---|
| Avoid computer-generated glass | The hero is a CG refractive glass slab |
| No scroll that is taken over or slowed | Lenis smooth scroll on desktop |
| No loading screen | A white veil until the first WebGL frame |
| No floating particles or tilting 3D | Floating hardware sprites, and the slab tilts with the pointer |
| The home page has product families, Why Spectrum, featured projects, client logos and a quote form | The home page has 4 stage sections only, and no footer or contact bar |

## 5. Current state (14 Dec 2026)

- `npm run build` passes and prerenders 66 pages.
- **Branches:**
  - `staging` is at `31e0aae` (logo v1) and pushed. Logo v2, the palette change and the footer logo are **uncommitted**.
  - `main` is still at `000fe6b`. The live site has not changed since 11 Dec.
  - `staging` is ahead of `main` with the docs, the logo and the palette. None of it is released to the live site yet.
- The QA scripts from the first build are still in the old scratchpad, `C:/Users/01/AppData/Local/Temp/claude/s/253593624103/scratchpad/pup/` (`allpages.mjs`, `errs.mjs`, `b1test.mjs`). They will be lost on a reboot. The `PROGRESS.md` "Useful commands" section shows how to run them.

## 6. Open issues and tech debt

**Home page**
- **Accessibility and SEO:** the home copy for sections 1–3 exists only as canvas pixels. Screen readers and search engines see just the hidden h1, the Anton headlines and the pills. Fix by adding visually-hidden text, or by moving the copy into the DOM.
- **Content system:** the home copy and figures are hard-coded in `stage-layout.ts` and `glass-stage.tsx`, not in `content/`, so Decap cannot edit them. Examples are "2.8×5M", "LOW-E", "all eight NE states" and "Low-E coating. Solar control.".
  - The 2.8 × 5.0 m furnace is backed by `settings.json`.
  - "Low-E" and the "eight states" claim are not in the content. Check them against the brief's no-invention rule.
- **No-JS / no-WebGL:** without JS or WebGL the home page shows almost nothing. There is no fallback.

**Dependencies**
- `@types/three` (0.187) does not match the `three` version (0.160), and it sits in `dependencies`.

**Waiting on the client** (full list in `README.md`)
- the fact sheet (thicknesses, sizes, standards, lead times, BIS)
- plant addresses and map links
- the enquiry phone, WhatsApp and emails, and the expected reply time
- logo variants and the Matrix logo
- licensed photos and the hero video
- project photos and client logos
- social links, the domain, and a legal review of the privacy policy and terms

**Post-deploy setup** (`README.md`)
- the Decap GitHub OAuth app
- Netlify form notifications
- the customer confirmation email (needs a Netlify Function with Postmark or Resend)

## 7. Session log (newest first)

| Date | Commit(s) | What changed |
|---|---|---|
| 14 Dec 2026 | (staging, uncommitted) | **Footer logo.** Replaced the white tile, which looked odd, with `logo-on-dark`, a light recolour of the logo for the navy footer. Checked at 1440 px and 390 px. |
| 14 Dec 2026 | (staging, uncommitted) | **Logo v2 and logo palette.** Swapped in the transparent `new-logo.png` and regenerated all brand assets. Recoloured the site from the logo: navy ink and night, logo-blue accent, teal on the process line, `theme-color`, and the 3D stage themes. Removed the unused `--color-glint`. The build passes (66 pages). Glass, home (desktop and phone), process and footer were checked in Edge with no console errors. |
| 14 Dec 2026 | `31e0aae` (staging) | **New logo v1.** Replaced the hand-drawn SVG logo with the supplied `new-logo.png`. Covers the header lockup, the footer white tile, the favicon, the touch icon and the JSON-LD logo. The build passes (66 pages). Header and footer were checked in Edge at 1440 px and 390 px. |
| 14 Dec 2026 | `db15197` (staging) | Committed `PROJECT_CONTEXT.md` and `STAGING_GUIDE.md`, and deleted the 5.5 MB screen recording `.mov`. Not merged to `main` yet. |
| 14 Dec 2026 | `b429fd1` (staging) | **Staging is live.** The user created the `staging` branch on GitHub, set Netlify Branch previews to `staging` and pushed the first staging deploy. I verified that the staging URL returns 200 with the real site, publicly. The step-2 wording in `STAGING_GUIDE.md` was updated to match the new Netlify "Versions and previews" screen. |
| 14 Dec 2026 | none | Compared `STAGING_GUIDE.md` with the other project's CLI-alias approach. Kept the git `staging` branch. Added: lock auto publishing (recommended), a CLI `--alias preview` option (not `staging`, to avoid a name clash), and the low-credit pause warning. |
| 14 Dec 2026 | none | Added `STAGING_GUIDE.md` (free Netlify branch deploy on `staging`) and recorded the live URL. The `staging` branch and the Netlify branch-deploy setting are **not set up yet**: the user follows the guide. |
| 14 Dec 2026 | none | Read the whole project and created this file. The build was verified. |
| 11 Dec 2026 | `000fe6b` | Fixed DOM text desyncing from the canvas on real phones: the sections are fixed and translated per frame, and a spacer sets the scroll height. The screen recording was committed. |
| 11 Dec 2026 | `d66cec9` | Mobile stage spacing: a 390×620 frame, per-section heights, object positions moved. The home page now shows the Header. Added the "Catalogue" header button and smaller mobile header controls. |
| 11 Dec 2026 | `f4471e6` | README touch to re-trigger the Netlify deploy. |
| 11 Dec 2026 | `8a8d756` | **3D redesign of the home page:** glass-stage, stage-layout and the SpectrumLogo vector component. Added the Anton, Archivo Narrow and Newsreader fonts and the `standalone` route flag. Restyled the tiles, labels, choices and build-up labels. Added the generated `dgu-objects.webp`. The brief markdown was renamed. |
| 11 Dec 2026 | `ae3bf05` | Finished the brief build. Code-split the routes with preload-before-hydrate. Extracted `Process` and `STEPS` to `components/process.tsx`. Fixed the build-up labels. Lint passes. |
| 10 Dec 2026 | `acc9adc` | Initial commit. The site was rebuilt from the brief, replacing the earlier dark "Midnight" parallax version (backed up in `.hallmark/previous-version/`). |
