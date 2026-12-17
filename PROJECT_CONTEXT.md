# Project context: Spectrum Safety Glass website

> **Start of session:** read this file first. **End of session:** update "Current state", "Session log" and "Open issues".
> It is the single source of truth for handoff. `PROGRESS.md` is older (written before the 3D redesign) and kept only for history.

Last updated: 17 Dec 2026 (custom domain live)

---

## 1. What this is

- A marketing site for **Spectrum Safety Glass**, a brand of Neo Bharat Industries LLP. It sells processed architectural glass from two plants in Assam (Sonai near Silchar, Pathsala near Guwahati). Its sister brand **Matrix Aluminium** makes aluminium doors, windows and facades.
- The client brief is in `Spectrum Safety Glass website brief.md` and `.pdf` (10 Dec 2026). It asks for:
  - a light, mobile-first site of 25 to 35 pages
  - a content system staff can edit
  - quote, WhatsApp and dealer enquiry routes
  - local SEO for the Northeast cities
- Repository: `github.com/gauravsoni-droid/Spectrum-website`. Netlify builds from it (`netlify.toml`, Node 22).
  - **Live (production, branch `main`):** https://www.spectrumsafetyglass.com, on the custom domain since 17 Dec 2026. The Netlify address https://spectrum-website-1nhz.netlify.app still works too. Each production deploy costs 15 Netlify credits.
  - **Staging (branch `staging`):** https://staging--spectrum-website-1nhz.netlify.app. **Live since 14 Dec 2026.** Branch deploys cost 0 credits. The setup and daily workflow are in `STAGING_GUIDE.md`.
    - **Netlify setting:** Manage → Versions and previews → Branch previews is set to `staging` only.
    - **Access:** the staging address is publicly viewable with no Netlify login, and it has no `noindex` header. The canonical tags point to the production domain. Don't share the link publicly.
  - **Workflow:** day-to-day work goes to the `staging` branch: commit and push there. Merge to `main` only to release a batch, and check `git branch` first.
  - **Lock auto publishing:** not confirmed as set. It is under Versions and previews → Publishing; see `STAGING_GUIDE.md` rule 5.
- **Domain:** `spectrumsafetyglass.com`, registered at Namecheap and using Namecheap's DNS (not Netlify DNS). `www` is the main address and matches `siteUrl` in `content/settings.json`; the bare domain and `http://` both redirect to `https://www`.
  - **DNS records (Namecheap → Advanced DNS):** ALIAS `@` → `apex-loadbalancer.netlify.com`; CNAME `www` → `spectrum-website-1nhz.netlify.app`. **Don't rename the Netlify project** without changing the `www` record: it points at the project name.
  - **Email:** the MX records are Namecheap's email forwarding. Leave Mail Settings alone when editing DNS.

## 2. Stack and commands

- React 19, TypeScript, Vite 8 and Tailwind 4 (`@theme` tokens at the top of `src/styles/site.css`).
- **Site style** (after https://fluid.glass/, 14 Dec 2026, on `staging`). It covers every page, the home page included:
  - Geist for headings and body: normal case, tracking -0.035em on h1 and h2. Geist Mono for uppercase labels, buttons, breadcrumbs, header links and pills. Both load from Google Fonts in `index.html`. Fluid's own fonts (Aeonik Pro and Mono) are paid.
  - **Sizes follow the viewport, as on Fluid:** `--u: clamp(10px, 0.625vw, 16px)` in `site.css` (12 px at 1920). The root font is `max(100%, 1.6u)`, so every rem size (type, `--container` 77.5rem, `--section`, Tailwind spacing) is unchanged up to 1600 px wide and grows beyond that (19.2 px root at 1920). `--text-display` (6.4u) is used for page `h1`s and the home hero, about and section headings; `--text-h2` tops out at 4.8u. Buttons, the top bar, the dock, the menu, WhatsApp, the hero `h1` and the home about statement are set in multiples of `--u` (button 4.1u tall, 1.2u text; headings 6.4u). Use `--u` for any new chrome.
  - Square corners (`--radius: 0`). Buttons start with "↳" (CSS `::before`, empty alt). Primary buttons are ink, turning accent on hover; `.btn--light` is the white button used on photos.
  - `.eyebrow` is the "• LABEL" section label. Breadcrumbs also start with "•".
  - `.link--inline` marks a link inside a sentence: no arrow and no mono capitals. Use it for any new inline link.
  - **Navigation is Fluid's:** a slim top bar that scrolls away (phone, centred logo, "Get a quote") and a dark **dock** fixed to the bottom centre (mark, page name, menu button). The menu opens upwards from the dock. There is no top nav, glass mega-panel or phone drawer any more. WhatsApp is a small dark button beside the dock.
    - **Menu animation (Fluid's timings, read from its bundle):** the panel scales up from the bottom centre (0.5 s, power3.inOut) while each link rises out of its own mask, 0.02 s apart (0.8 s); the label and quote button fade in after 0.3 s. The dock background narrows to one square, the title slides up, the mark and burger fade towards the middle, and the close icon rises in (0.6 s). Closing reverses it. All CSS transitions (`--ease-io`, `--ease-p3-out` in `site.css`).
    - **End of page:** when the scroll comes to rest at the very bottom, the menu opens on its own over the footer (`mode: 'end'`: no scrim, no scroll lock, no focus move) and the dock shows "↑ back to top". Scrolling away closes it.
    - The menu is always in the DOM (`inert` when closed), so its links are in the prerendered HTML.
  - **Page change (Fluid's):** in `motion.ts`, `pageLeave()` leaves a still copy of the old `.page` behind and dims it to 50 %; `pageEnter()` raises the new `.page` from below over 1 s while it grows from 80 % (90 % on phones) to full size. The router calls them on link navigation only: the back button and the same page with a new hash don't animate. `.page` wraps the top bar, `main` and the footer; the dock and WhatsApp sit outside it. The body is night, so the old page darkens.
  - On phones (≤ 40rem) the top bar puts the logo on the left and the quote on the right, because the wide logo collides with the quote when centred.
  - The footer is Fluid's: exactly one screen of photo (`facade-dusk.webp`) with the mark at the top, "Spectrum" set very large, and one row of ©, social and legal links. **It has no link columns any more** (15 Dec 2026): the description, product families and quick links were removed because the menu opens over the footer at the end of the page. Under the mark it keeps two short centred lines, agreed with the user for local SEO and trust: phone · WhatsApp · email, and the plants (`address`, falling back to `place`). They sit above where the menu opens, so they stay visible at the end of the page on phones 390 px and wider (on short phones such as 360×780 the menu covers the plants line). The phone footer went from 1,471 px to 844 px. **Reveal (Fluid's):** the footer's contents (`.footer__reveal`) slide from −50% to 0 as the footer scrolls in (`useFluidMotion`, scrubbed), so the page seems to slide off a footer lying underneath it.
  - The closing quote section (`QuoteSection`, every page) sits in a hairline box (`.qbox`).
- **Palette** (Fluid's neutrals, 14 Dec 2026): paper `#f3f0ec`, ink and night `#212325`, primary buttons `#0b1012`. The logo navy `#1d4b87` stays as the accent (hover, focus); teal `#22acae` only on the dark process line.
- **Motion** (`src/lib/motion.ts`), after Fluid:
  - Lenis eased wheel scrolling (`startSmoothScroll()` in `main.tsx`; touch stays native). The router jumps through `lenis.scrollTo` on navigation. The menu stops Lenis while open.
  - `useFluidMotion(path)` in `App.tsx`: every text-only `h1`/`h2` in `main` rises line by line from a mask (split, animated, then the original text is put back); `[data-draw]` hairlines draw in; `[data-speed]` elements drift against the scroll.
  - All of it is off with reduced motion. GSAP ScrollTrigger runs it.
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
| Routes, titles and meta descriptions | `src/routes.tsx` | Each page module is a lazy `mod()` chunk. `matchRoute()` handles collections. `allPaths()` feeds the prerender. The only route flag is `clearHeader`, which the home page uses so the header sits clear over the hero. |
| App shell | `src/App.tsx` | Sets the title and meta on navigation. Every route gets `.page` (Topbar, main, Footer), then Header (dock and menu) and ContactBar. |
| Hydration | `src/main.tsx` | Calls `preloadRoute(path)` before `hydrateRoot`, so the first render matches the prerendered HTML. |
| Prerender (SSG) | `src/entry-server.tsx` and `scripts/prerender.mjs` | Writes one `index.html` per path, plus `404.html`, `sitemap.xml` and `robots.txt`. Injects the static form HTML so Netlify can detect the forms. Adds LocalBusiness JSON-LD to `/` and `/contact`. |
| Content | `content/**/*.json`, loaded in `src/lib/content.ts` | **Rule: never invent facts.** Leave an unknown value empty and the page hides that row. Staff edit content through Decap CMS at `/admin` (`public/admin/config.yml`, repo already set). |
| Header, footer, contact bar | `src/components/layout.tsx` | `Topbar` is the top bar; `Header` renders the dock and the menu; `NAV` (big menu links) and `MORE` (small links) list the items. App passes the dock's page name (first part of the path). `ContactBar` is now only the WhatsApp button. |
| Logo | `src/components/spectrum-logo.tsx` | Uses `new-logo.png` (repo root, **transparent background**, supplied 14 Dec 2026). Two variants: `header` is `public/brand/logo-horizontal.{png,webp}` (mark beside the wordmark; 44 px tall, 34 px on phones). `footer` is `logo-on-dark.{png,webp}` (the stacked logo recoloured for the navy footer: navy S and wordmark turned white, panes see-through, teal slightly lifted; 180 px wide). `spectrum-logo.{png,webp}` (the full logo on white) is still used as the logo in the search-engine data. `mark-512.png` is the colour mark. `favicon.png` (96 px) is the user's own version: the white mark with dimmed glass panes on a **transparent** background. `apple-touch-icon.png` (180 px) is the white mark on an ink `#212325` square, because iOS fills transparent icons with black. If you change either icon, raise the `?v=` number on its link in `index.html` (and, for the favicon, `public/admin/index.html`), because browsers cache icons. To regenerate them, crop the mark and wordmark bands; the script was a one-off in the session scratchpad. |
| Forms | `src/components/forms.tsx` | Netlify Forms: quote (2-step, with upload), trade, visit, sample and download. Each has a honeypot plus lead fields (source page, landing page, UTM, referrer) from `src/lib/track.ts`. |
| Analytics | `src/lib/track.ts` | Loads GA4 only when `gaId` is set. Events: `form_submit`, `whatsapp_tap`, `call_tap`, `download`. |
| Motion helpers | `src/lib/motion.ts` | `startSmoothScroll`, `lenis`, `useFluidMotion`, `useReveal`, `useGsap`, `useCountUp`. All respect reduced motion. |
| Static section data | `src/lib/sections.ts` | `AUDIENCES` (professionals pages) and `MANUFACTURING` topics. |
| Images | `public/images/*.webp` (1600 px plus `-800` copies) | Every image is listed in `content/image-register.json`, which also builds `/image-credits`. `generated: true` marks a Gemini stand-in. |

**Pages** (`src/pages/`):
- `home` is the landing page, see section 4.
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

## 4. The home page

The home page (`src/pages/home.tsx`, `src/styles/home.css`) follows https://fluid.glass/ section by section (studied with Playwright on 14 Dec 2026), with Spectrum's content. Fluid's client reviews section is left out on purpose.

1. **Hero** (Fluid's home header): portrait screens (phones, upright tablets) play `public/video/hero-portrait.mp4` (9:16) with the still `hero-portrait.webp`; everything else plays `hero-landscape.mp4` (16:9) with `hero-video.webp`. Settings: `heroVideo`, `heroImage`, `heroVideoPortrait`, `heroImagePortrait` (all editable in the CMS). The phone only downloads its own file. The headline is centred low; an intro row ("• Glass specialists", text, View products) sits over the foot of the film; the film drifts with the scroll. The video is skipped on slow connections and with reduced motion. The sources (since 16 Dec 2026) are `Bg-video-full-Trim.mp4` (1280×720) and `Mobile-video-Trim.mp4` (406×720; it matches a crop of the landscape film at x≈655, so it is not a separate shoot), both about 7 s, in the repo root and gitignored. The earlier phone source `Mobile-view-Trim.mp4` (a true 720×1280 shot) has been deleted from the folder; the pushed `staging` commits `c1a048e`/`ef42c00` still hold encodes of it. Both were kept at normal speed (a half-speed version was tried and rejected on 16 Dec 2026), made into seamless loops without cutting the ending: the file starts at the source's second 1 and plays to the source's very last frame, which is then held and dissolved (ffmpeg `tpad` clone + `xfade`, 1 s) into the source's first second, which flows back into the file's start (7.1 s and 6.7 s; every source frame is shown). Re-encoded with no audio, CRF 23 and faststart. The stills are the loops' first frames with ffmpeg from the `imageio-ffmpeg` wheel, since there's no system ffmpeg. **Both are AI-generated and show the Google AI sparkle watermark in the bottom right corner: ask for clean exports before launch.**
2. **About** (Fluid's text CTA): centred statement, then three facts on drawn hairlines.
3. **Product collection:** the six family cards scattered over a 12-column grid, each drifting at its own speed (`DRIFT`), with the intro text and buttons beside the first card.
4. **Our plants** (Fluid's showroom banner): on wide screens (≥ 64rem) a 200svh dark section that pins for one screen while the map film `public/video/plants-1920.mp4` (`plants-960.mp4` on phones, poster `plants-map.webp`, source `Location_video.mp4`, gitignored) grows from 55 % to full screen and dims from 0.7 to 0.3, the heading and locations ease out ±6.5u to the edges, and a hairline draws across above them (all scrubbed, linear, as on Fluid). On phones it is Fluid's one-screen stack: heading, film in a 16:9 frame, locations, all centred, no pinning. It restarts from the map each time the section comes into view and pauses when it leaves. **The film is AI-generated, and its baked-in labels are wrong ("Pathsati" for Pathsala, plus a garbled label): regenerate it without text before launch.** Plant names come from `settings.plants`.
5. **Process:** the existing six-step section.
6. **Applications** (Fluid's featured projects): one row each with glass tags; on desktop the other rows dim and a photo appears on hover.
7. **Featured projects** and **client logos:** shown only once content exists.
8. **Aluminium** (Fluid's pair of photos): heading row, then two photos moving against each other.
9. **Quote box**, then the photo footer.

There are no reviews or testimonials, because none exist; don't invent any.

**History:** from 11 to 14 Dec 2026 the home page was a three.js 3D glass stage (`8a8d756`, removed on 14 Dec); a first, calmer Fluid-style home replaced it the same day, then this full version. Its code is in git history: `glass-stage.tsx`, `stage-layout.ts` and the old `home.css`.

## 5. Current state (17 Dec 2026)

- **The site is live on https://www.spectrumsafetyglass.com** with HTTPS (checked 17 Dec 2026).
- `npm run build` passes and prerenders 66 pages (last run 16 Dec 2026).
- **Branches:** `main` and `staging` are both at `37860e8`. Uncommitted: the new favicon (`index.html`, `public/admin/index.html`, `public/brand/favicon.png`, `public/brand/apple-touch-icon.png`) and documentation (`PROJECT_CONTEXT.md`, `README.md`, `STAGING_GUIDE.md`).
  - On 16 Dec 2026 the user committed and pushed the hero video work and fast-forwarded `main` to it. **Everything since `000fe6b` is now live** on https://spectrum-website-1nhz.netlify.app (one production deploy, 15 credits): the Fluid Glass redesign, new logo and palette, dock menu, page transition, footer, plants section, mobile audit fixes and the new hero videos.
  - Open issues that went live with it (section 6): the Google AI watermark on both hero videos, the misspelled labels in the plants film, unconfirmed licences, and the placeholder content still waiting on the client.
- **Commits:** the user commits and pushes; Claude doesn't (see the memory note "No commits without asking").
- The QA scripts from the first build are still in the old scratchpad, `C:/Users/01/AppData/Local/Temp/claude/s/253593624103/scratchpad/pup/` (`allpages.mjs`, `errs.mjs`, `b1test.mjs`). They will be lost on a reboot. The `PROGRESS.md` "Useful commands" section shows how to run them.

## 6. Open issues and tech debt

**Home page**
- The Our plants film has misspelled place labels (see section 4) and shows an illustrative plant, not the real one.
- The brief asks for a single light sweep across the hero headline. It isn't implemented yet.
- The hero videos (`Bg-video-full-Trim.mp4`, `Mobile-view-Trim.mp4`, supplied 16 Dec 2026) are AI-generated and carry a visible Google AI watermark (bottom right); they're only 720p. Get clean, ideally 1080p exports, and confirm the licence; their stills are in the image register as generated, "To confirm".
- The brief said motion must never take over scrolling; the user asked for Fluid's smooth scroll on 14 Dec 2026, so Lenis is back (wheel only, off with reduced motion).
- Wheel scrolling inside a scrollable box (a long textarea) moves the page; add `data-lenis-prevent` to such boxes if it matters.

**Waiting on the client** (full list in `README.md`)
- the fact sheet (thicknesses, sizes, standards, lead times, BIS)
- plant addresses and map links
- the enquiry phone, WhatsApp and emails, and the expected reply time
- logo variants and the Matrix logo
- licensed photos and the hero video
- project photos and client logos
- social links, and a legal review of the privacy policy and terms

**Post-deploy setup** (`README.md`)
- the Decap GitHub OAuth app
- Netlify form notifications
- the customer confirmation email (needs a Netlify Function with Postmark or Resend)
- Google Search Console: add the domain and submit `https://www.spectrumsafetyglass.com/sitemap.xml`
- `info@spectrumsafetyglass.com` (shown on the site): confirm that Namecheap forwards it to a real inbox, and send a test email

**Netlify account transfer** (asked about on 17 Dec 2026; not confirmed as done)
- The user may move the project to another Netlify account: Project configuration → General → Project information → Transfer project. You must be Owner of the current team and Owner or Developer of the new one; otherwise Netlify support does it.
- Export form entries first. Afterwards check the domain, form notifications, the `staging` branch preview setting and the GitHub link. Keep the project name, because of the `www` record.

## 7. Session log (newest first)

| Date | Commit(s) | What changed |
|---|---|---|
| 17 Dec 2026 | none (not committed) | **Black and orange Matrix logo, "Click here" hints.** Replaced the silver logo with the client's `matrix_aluminium_black_orange_transparent.png` (now `public/brand/matrix-logo.png`; the silver source was overwritten and was never committed). Its transparent background held faint white noise, so whitish and near-transparent pixels were cleared before making `matrix-logo.webp` (960×235, 31 KB); same path, so `settings.json` is unchanged. Client request: small "click here" text by every button that opens a pop-up. Two such buttons exist: the dock menu button (`.dock__hint`, a dark speech-bubble tag "Click here" whose notch points down at the menu icon, on menu open it drops and shrinks into the button (0.25–0.35s), on close it springs back up after 0.35s; the bubble bobs gently up and down (5px, 1.6s loop) and the menu icon pulses (scales up) twice 1.2 s after load, off under reduced motion) and the Projects gallery photos that open the lightbox (`.g-card__hint`, "Click here to view larger" under each photo). Matrix logo moved above the heading via a new `mark` prop on `PageIntro`: on `/aluminium` and on the Doors, Windows and Facades pages, whose headings are now just the product name (the logo carries the brand; tab title and breadcrumb unchanged); the Matrix logo is sized to match the Spectrum top-bar logo (4.8u, 36px on phones). Both hints are `aria-hidden` (the buttons have their own labels). Build passes (66 pages); checked at 1440 and 390 px. |
| 17 Dec 2026 | none (not committed) | **Matrix Aluminium logo.** The client asked for the supplied `Matrix-Aluminium-Metallic-Logo.png` in the Matrix section. Moved it to `public/brand/matrix-logo.png` (source, 2172×724) and made `matrix-logo.webp` (trimmed, 960 px, 55 KB), set as `matrixLogo` in `content/settings.json`. The logo is silver on transparent, and `MatrixMark` (now in `components/ui.tsx`, style `.matrix-mark` in `site.css`) shows it as supplied, with no background (an ink tile was tried and removed at the user's request; the thin tagline is faint on the light paper); it is used at the top of `/aluminium` and in the home page's aluminium section. Checked at 1440 and 390 px. Ask the client for a dark version for light backgrounds. |
| 17 Dec 2026 | none (not committed) | **Service area map redone as a grey road map** (after a Google Maps "silver" reference from the user). `ServiceMap` (manufacturing index and plants pages) now sits on `public/images/ne-map.svg`, a static base map (land, neighbouring countries, dashed state borders, rivers, white roads; 39 KB gzipped) built by `scripts/build-map.mjs` from Natural Earth 1:10m data (public domain, India's point of view; the data is downloaded separately, see the script header). Overlay: Google-style pins, white city dots, labels on a halo, region names in mono capitals (hidden below 48rem). The two blob regions are gone. `LON`, `LAT`, `W` must match in the script and the component. Also fixed `.split--map` never applying (a later `.split` rule overrode it), so the map now gets 7/12 of the row. Added to the image register. The build passes (66 pages). Checked at 1440 px and 390 px in Edge headless: no label collisions. |
| 17 Dec 2026 | none (not committed) | **New favicon.** The browser tab icon and the phone home-screen icon now use the header's white mark instead of the colour mark. The tab icon has a transparent background (file supplied by the user); the phone icon sits on a dark square. The content editor (`/admin`) now has the tab icon too. The build passes (66 pages). |
| 17 Dec 2026 | none (docs only, not committed) | **Custom domain live.** `spectrumsafetyglass.com` (Namecheap) now points to Netlify with an ALIAS and a CNAME record. Checked: both records resolve on public DNS, HTTPS is valid on both addresses, the bare domain and `http://` redirect to `https://www`, the sitemap loads, the canonical tag on the home page is the `www` address, and staging still works. No code changed. Updated this file, `README.md` and `STAGING_GUIDE.md`. |
| 16 Dec 2026 | `c1a048e`, `ef42c00`, `37860e8` (staging and main) | **New hero videos, first release to `main`.** Replaced the hero film with the supplied landscape and portrait cuts (`hero-landscape.mp4`, `hero-portrait.mp4`, new stills `hero-video.webp` and `hero-portrait.webp`). Portrait screens get the portrait cut and still (`<picture>` source and `matchMedia('(orientation: portrait)')`); the old 960, 1920 and 2560 encodes were removed. A half-speed version was pushed (`ef42c00`), then rejected by the user; now normal speed; the clip plays to its very end, then a 1 s dissolve into its opening leads back to the start (an earlier crossfade that overlapped the last second was rejected because it cut the ending). Later the same day the phone video was replaced with the user's `Mobile-video-Trim.mp4`, a 406×720 crop of the landscape film (lower resolution than the previous 720×1280 clip) The user committed the final version as `37860e8` and pushed it to `staging` and `main`, so the live site now carries all the staging work. Verified the phone file is `Mobile-view-Trim.mp4` itself, not a crop of the landscape clip (PSNR 47 dB against it, 21 dB against a crop). Added the CMS fields `heroVideoPortrait` and `heroImagePortrait`, updated `heroAlt` and the image register. The build passes (66 pages). Checked at 1440×900 (landscape plays) and 390×844 (portrait plays, only the portrait file is fetched), no console errors. |
| 15 Dec 2026 | (committed later; live since 16 Dec) | **Fluid's footer, plants section and menu animation.** Studied fluid.glass again (1440 and 390 px, frame sampling, and its JS bundle for the menu and header timelines). Footer: now one screen with no link columns (see section 2). Plants: the film now grows while the section is pinned, dims, and the text columns and hairline animate as on Fluid; phones get Fluid's stacked layout. Menu: Fluid's open and close animation, the auto-open at the end of the page with "back to top", and the menu always rendered (inert) so its links are crawlable. The build passes (66 pages). Checked at 1440 and 390 px: scrub values match Fluid's, open and close frames match its timings, Escape returns focus to the menu button, back to top works, reduced motion shows the final states, and there are no console errors. |
| 15 Dec 2026 | (committed later; live since 16 Dec) | **iOS Low Power Mode video fix.** In Low Power Mode, iOS (every browser on the phone, since they all use Safari's engine) refuses even muted autoplay and draws a ▶ over the poster. `navigator.connection` doesn't exist on iOS, so `useVideoOk()` can't detect this in advance. Now `useVideoOk()` also returns `blocked`, which is passed to `play().catch`: on `NotAllowedError` the hero and plants videos are removed and the still underneath stays. CSS hides the start-playback button for the moment before that. Tested in Chromium by forcing `play()` to reject: both videos are removed, the stills show and there are no errors; normal playback is unchanged. Not yet checked on a real iPhone in Low Power Mode. Also found: Netlify's "Powered by Netlify" badge (Free plan projects created from 19 Aug 2026) overlaps the dock on phones; visitors can dismiss it, and the owner can turn it off only on a plan that allows it. |
| 14 Dec 2026 | (committed later; live since 16 Dec) | **Mobile audit.** Audited all 66 pages in an iPhone emulator (390 px, touch, 3×) against WCAG 2.2 target size (24 px AA), the iOS 16 px input-zoom rule, sideways overflow, text under 12 px and console errors. Fixed: form fields 15→16 px (iOS zoomed on focus); taller tap areas for standalone `.link`s, the top bar links, breadcrumbs, footer links and pill links (city pages); pills and footer labels 11→12 px; the image-credits table now scrolls inside itself on phones (it was cut off); `.container` respects notch safe areas (the page uses `viewport-fit=cover`); compact two-column menu on short landscape screens. Result: no overflow, no small text, no small inputs and no errors on any page; the only small target left is an email link inside a sentence (exempt). Speed on throttled 4G: main content in 0.5–1.1 s, layout shift 0. Lighthouse itself was blocked by the permission system, so it wasn't run. |
| 14 Dec 2026 | (committed later; live since 16 Dec) | **Upscaled hero, map film, page-wide scaling.** Re-encoded the 4K upscaled hero into 960, 1920 (2.9 MB) and the new 2560 (4.1 MB) widths, with a new poster. Replaced `facade-1280.mp4` with the supplied map film (`plants-1920/960.mp4`, poster `plants-map.webp`, in the image register as generated). Scaled the root font with `--u` so the whole site grows on wide screens like Fluid; section headings use `--text-display`. The plants heading, side text, collection text and application rows are sized to Fluid's. Checked at 1920, 1440 and 390 px with no console errors. Found the film's label typos (open issue). |
| 14 Dec 2026 | (committed later; live since 16 Dec) | **Fluid sizes and page transition.** Measured fluid.glass at 1440 and 1920 px: it scales everything from 0.625vw. Added `--u` and resized the buttons, top bar (logo, phone, quote), dock, menu, WhatsApp, hero headline and intro, and the home "About" statement to Fluid's proportions (identical at 1920 px, never smaller than before). Copied Fluid's page transition from its bundle: the new page rises and grows (`power3.inOut`) and the old page dims behind it (`pageLeave`/`pageEnter`, the `Topbar` split, the `.page` wrapper, night body). Phone fixes: logo on the left, narrower dock title so WhatsApp doesn't overlap. Also wrote a video prompt for the Our plants film (it isn't made yet; if it is generated, register it as `generated: true`). The build passes (66 pages). Checked at 1920, 1440, 768, 390, 375 and 320 px with no console errors. |
| 14 Dec 2026 | `225aa80` (staging) | **Fluid Glass look and motion, hero video.** Studied fluid.glass with Playwright (Lenis, line reveals, drawn hairlines, parallax, growing showroom film, bottom dock menu, photo footer) and rebuilt to match, keeping our content and leaving out reviews. Added Lenis back, `useFluidMotion`, the top bar plus dock menu (replaces the header nav, glass panel, drawer and phone contact bar), the photo footer, the `.qbox` quote box, and Fluid's neutral palette. Home restructured (section 4). The supplied 34 MB video became `hero-1920.mp4` (2.0 MB), `hero-960.mp4` (0.6 MB) and `facade-1280.mp4` (0.4 MB), plus stills `hero-video.webp` and `facade-dusk.webp`, and `brand/mark-on-dark.png` for the dock. The build passes (66 pages). Checked home, glass, applications and the menu at 1440 px, and home and the menu at 390 px, with no console errors. |
| 14 Dec 2026 | (committed later; live since 16 Dec) | **New home page.** Replaced the 3D stage with a Fluid Glass-style landing page in the brief's order (see section 4). Removed `glass-stage.tsx`, `stage-layout.ts`, `dgu-objects.webp` and its image-register entry, the `standalone` route flag, the Anton, Newsreader and Archivo fonts, and the `three`, `@types/three` and `lenis` packages. Added the clear header over the hero, `.eyebrow`, `.btn--light` and `.link--inline`. The home chunk dropped from ~137 KB to ~2 KB gzipped. The build passes (66 pages). Home was checked at 1440 px and 390 px with no console errors. |
| 14 Dec 2026 | (committed later; live since 16 Dec) | **Fluid Glass styling.** Restyled every page except the 3D home through shared CSS: Geist and Geist Mono, sentence-case headings, square corners, "↳" mono buttons, square chips, a floating phone contact bar, and links inside sentences left as plain text. Colours are unchanged. The build passes (66 pages). Glass, projects, manufacturing, quote, company, footer, home and the phone drawer were checked with no console errors. |
| 14 Dec 2026 | none | **Design inspiration.** Browsed Awwwards with the Playwright plugin and shortlisted reference sites for the user to review. Top picks: fluid.glass, oknoplast.com.pl/pilar, sanwa-fl.co.jp/en, materiallibrary.irisceramicagroup.com, ceragres.ca, loopindustries.com, q-industrial.com. The user also sent capezzonearchitecture.com; I advised borrowing its typography, project slides and alternating light and dark sections for the inner pages, but not its intro video (the brief forbids a loading screen). Nothing adopted yet. The Playwright plugin writes to `.playwright-mcp/` in the repo; delete it after use. |
| 14 Dec 2026 | `6d4de88` (staging) | **Footer logo.** Replaced the white tile, which looked odd, with `logo-on-dark`, a light recolour of the logo for the navy footer. Checked at 1440 px and 390 px. |
| 14 Dec 2026 | `6d4de88` (staging) | **Logo v2 and logo palette.** Swapped in the transparent `new-logo.png` and regenerated all brand assets. Recoloured the site from the logo: navy ink and night, logo-blue accent, teal on the process line, `theme-color`, and the 3D stage themes. Removed the unused `--color-glint`. The build passes (66 pages). Glass, home (desktop and phone), process and footer were checked in Edge with no console errors. |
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
