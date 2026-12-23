# Home page redesign: plan of action

> Sources, all in the repo root: `Spectrum homepage developer handover (revised).pdf` (HAL, 19 Dec 2026), the prototype **`spectrum-homepage-prototype-standalone.html`** (copy markup, CSS and script from it), and the reference video `WhatsApp Video 2026-12-19 at 14.34.23.mp4` (the joined "all eleven" clip, 2 min 35 s, gitignored; to view it, pull frames with the ffmpeg in `C:/Users/01/AppData/Local/Temp/claude/s/665333147817/scratchpad/ffpkg/imageio_ffmpeg/binaries/`).
> Written 21 Dec 2026. Tick steps off here as they're done, and log each session in `PROJECT_CONTEXT.md`.

## Status (22 Dec 2026): phase 4 done; phase 6 (our own 3D animations) built, waiting for the user's review: laminated glass, double glazing, switchable glass, automatic doors, shopfront and dressing room committed (`32d6226`), the four range cards and the six interior systems committed (`1858c87`); phase 5 waits for the owner's material

| Phase | State | Commit on `staging` |
|---|---|---|
| 1 Fixes (nothing waits for a scroll, alt text) | Done | `750d5e6` |
| 2a Switch, offices, meeting places, appointment form, quote pre-fill | Done | `4932965` |
| 2b Footer | Done | `5fcd63c` |
| 2c Palette, Matrix tokens, Syncopate | Done | `ca737ce` |
| 3 Home rebuild, bands C1 to C5 | Done | C1 `cf4c627`, C2 `f637a54`, C3 and C4 together `6e1f7c7`, C5 `4c7ccd1` |
| **4 Final checks** | **Done; then the user's mobile review (below): not committed yet** | (D) |
| 5 Real material from the owner | Waiting on the owner | |
| 6 Our own 3D animations (section by section) | Laminated glass done, not committed; waiting for the user's review | |

Working rules: the user commits (Claude never does); after each phase, build, check in the browser, update this file and `PROJECT_CONTEXT.md`, and give the user a commit message.

## Decisions (agreed with the user, 21 Dec 2026)

| Topic | Decision |
|---|---|
| Header | Keep our top bar and dock menu on every page. Add the prototype's **Glass / Aluminium switch** to the top bar. |
| Hero | Use the prototype's **CSS glass panes** now. The watermarked AI hero video leaves the site; the real factory video replaces the panes when it arrives. |
| Palette | **Glass green replaces the navy accent across the whole site** (shared tokens). Inner page layouts don't change. |
| Matrix logo | On the graphite Matrix band: the client's **silver and orange** `Matrix-Aluminium-Metallic-Logo.png` (repo root). The light aluminium inner pages keep the black and orange logo. |
| Footer | The **prototype's near-black footer on every page**, replacing the Fluid photo footer. It lists the corporate office (Beltola, Guwahati 781028), the Silchar outlet and the two plants. |
| Releases | Everything stays on **`staging`**, one commit per phase, so each phase has a rollback point. Nothing is merged to `main` until the user decides. The user commits; Claude doesn't. |
| New products | Switchable glass, automatic sliding doors and Matrix Interiors got **no inner pages** at first; **they have their own pages since 23 Dec 2026** (client fix list, item 10). Their "Ask about…" buttons open the quote form with the product filled in. The user will review this after seeing it. |

## Defaults I chose (say if you want otherwise)

- **End-of-page menu:** the dock currently opens the menu by itself over the photo footer. With the photo footer gone, that behaviour (`mode: 'end'` and "back to top") is removed.
- **Prototype SVG artwork** goes in as raw markup strings rendered with `dangerouslySetInnerHTML`, instead of being hand-converted to JSX (about 100 KB of SVG). It is still prerendered, so crawlers see it. Buttons, the switch and the form are real React.
- **Sizes** follow our `--u` scale like the rest of the site, so the home page grows on wide screens the same way.
- **Lenis smooth scroll and the page transition stay** (the user asked for them). GSAP stays for those and the parallax. The prototype's own animations use no library.
- **Matrix typeface:** Syncopate, as in the prototype, on the Matrix band only, until the owner confirms the brand standard.
- **Removed from home with their code and files:** the plant map film (`plants-*.mp4`, `plants-map.webp`), the six-step process, the applications list, product collection, featured projects and client logos. Each stays on its inner page. Files that no other page uses are deleted and taken out of `image-register.json`.

---

## Phase 0: preparation (now)

- [x] Get the prototype HTML from the client. Received 21 Dec 2026; it stays in the repo root as `spectrum-homepage-prototype-standalone.html`. The zip of eleven separate clips is optional, because the joined video covers them all.
- [ ] Open the prototype once with reduced motion off and once with it on (the owner's computer has it on).
- [x] Matrix logo: `Matrix-Aluminium-Metallic-Logo.png` has a clean transparent background. Trimmed to the artwork (box 77,89 to 2111,570 of 2172×724) and exported as `public/brand/matrix-logo-dark.webp` (960×230, 48 KB), 21 Dec 2026.
- [ ] Tell the client: the silver logo's tagline says "Doors • Windows • Facades", but the handover lists four ranges, including Interiors.

## Phase 1: fixes on the current site (no prototype needed) → commit A on `staging`

> **Done and committed: `750d5e6` (21 Dec 2026).** What was done: `useReveal` in `motion.ts` now uses `.in` plus keyframes (`fade-up`, `rise`, `draw-x` in `site.css`); headings split into words (`.w > span`) and get their plain text back after rising; `useFluidMotion` keeps only the parallax and the footer; `useCountUp` (unused) is gone; `pageLeave` strips `.in` from the page copy so the keyframes don't replay. The line drawings (`frame-drawing.tsx`) and map pins (`service-map.tsx`) use `immediateRender: false`, so they stay visible until their trigger fires. The scrubbed process line and build-up labels were left as they are, because they follow the scroll position rather than waiting for it. 4 alt texts filled in; the remaining 6 empty ones are decorative on purpose (logos inside named links, `aria-hidden` pictures). Netlify badge: dropped (user, 21 Dec).
>
> **Checked against the prototype (21 Dec, file now in the repo root):** same observer (threshold 0, `.in` once), same keyframes and timings (fade-up 26 px 0.95 s; words rise 115 % over 1 s, 42 ms apart; `.clip` wipe 1.15 s with a 1.1 settle), same easing (`--ease-reveal` = the prototype's `--ease`), same word clip padding, and the same `--d` delay variable (staggers now set `--d`). `.rv` and `.clip` work as in the prototype, so its markup can be pasted as is. Deliberate differences: (1) we also split every text-only `h1`/`h2` on inner pages, not only `[data-split]`; (2) the word spans are removed after the rise (the prototype keeps them with `aria-label` and `aria-hidden`), which keeps React's DOM clean and screen readers reading plain text; (3) the word index variable is `--wi`, because `--i` is already used by the menu and build-up. **Still for phase 3:** the prototype's reduced-motion model (`html:not(.motion-ok)` turns off all animations, and the Play button adds `motion-ok` and starts the reveals), in place of our global reduced-motion rule.

1. **Nothing waits for a scroll to become visible** (build rule 1, the fault "sections stay blank until scrolled").
   - Cause: `.js .will-reveal { opacity: 0 }` in `site.css` (used by `useReveal`), and `useFluidMotion` hiding heading lines (`gsap.from` on `.ln > span`) and hairlines (`[data-draw]`, scaleX 0) until ScrollTrigger fires.
   - Fix: replace both with the prototype's pattern, site-wide. The resting style is always visible; an `IntersectionObserver` adds `in` once, and a CSS keyframe runs from hidden to visible. Put it in one small module (`src/lib/reveal.ts`) with `[data-split]` (words rise), `.rv` (fade up) and `.clip` (picture wipe). Delete `useReveal`, `.will-reveal`, and the split and draw parts of `useFluidMotion`. Phase 3 reuses this module.
   - Reduced motion: the page stays still; this phase adds no Play button (the home page gets it in phase 3).
2. **Empty alt text:** 10 `alt=""` in `layout.tsx`, `spectrum-logo.tsx`, `applications.tsx` and `home.tsx`. Describe the content images in a few words; leave truly decorative ones empty (the logo next to its text name, for example). Check the `content/` images too.
3. **Netlify badge** (not code): check whether the current Netlify plan allows turning it off. If it doesn't, it's a budget question for the client.
4. **Skipped on purpose:** the duplicate "Product collection" label and the application cards that repeat their title. Both sections leave the home page in phase 3.
5. **Waiting on the owner:** street address, GST number, certificates.
6. Check: build, type check, home and two inner pages at 1440 and 390 px, a fast scroll to the bottom with nothing blank, and reduced motion on.

## Phase 2: shared pieces → commit B on `staging`

**2a. No prototype needed**

> **Done and committed: `4932965` (21 Dec 2026).** Switch: `Topbar` in `layout.tsx`, styles `.houses-switch` in `site.css` (colours follow `--tb-fg`/`--tb-bg`, so it works on the light bar and over the dark hero); on phones (≤ 40rem) it takes a full row and `--header-h` is 112 px. New content: `settings.offices` (used in the JSON-LD now, the footer in 2b) and `settings.meetingPlaces` (the handover's list, verbatim), both in the CMS. `appointmentFields()` in `forms.tsx` is the shared appointment form (aluminium page now, home in phase 3); the place stays in the old `location` field so Netlify's columns don't change; date is optional, as in the prototype. Contact's "Book a visit" (plant visits) keeps its plants-only list. Quote pre-fill: `/quote?product=…&family=<slug>`, shown as "Asking about: …"; a named product makes the family choice optional. The prototype footer's "Aizawl · Agartala · Imphal" under Offices: **leave them out** (user, 21 Dec 2026).
1. **Brand switch** in `Topbar` (`layout.tsx`): two links, Glass → `/glass/` and Aluminium → `/aluminium/`, with the current one marked by `aria-current`. Check the phone top bar (logo left, quote right) at 320 to 400 px; the switch may need to drop to the menu below a width.
2. **Offices in content:** add the corporate office (Beltola, Guwahati 781028) and the Silchar outlet to `content/settings.json`, as a list next to `plants`, and to the CMS (`public/admin/config.yml`). Add the office to the LocalBusiness JSON-LD.
3. **Appointment form (`visit`)**: add "Where to meet" as a required choice, in this order: Corporate office, Beltola, Guwahati 781028 · Silchar outlet, Assam · Pathsala plant, near Guwahati · Sonai plant, near Silchar · At my site. Add it to `FORMS.visit` so Netlify detects the field. Rules: name required, phone at least 10 digits (the existing check), a place chosen.
4. **Quote form pre-fill:** `?product=…` fills the product field, for the "Ask about…" buttons.

**2b. Footer** (layout from the prototype's `.foot`)

> **Done and committed: `5fcd63c` (21 Dec 2026).** `Footer()` in `layout.tsx` is now the prototype's `.foot` (classes `.foot`, `.foot__cols`, `.foot__word`, `.foot__base`, `.foot__spacer` in `site.css`): Plants (`settings.plants[].place`), Offices (`settings.offices`, shown as "name: place", so "Silchar outlet: Silchar, Assam"), Contact (phone and email as `tel:`/`mailto:` links), the big "Spectrum", then ©, social, image credits, privacy, terms. Column headings are `h2` in mono capitals (12 px, the site's minimum) instead of the prototype's `h4`, so the heading order doesn't skip. Differences from the prototype: our night `#212325` until 2c; the word gets `max(1.25rem, 0.17em)` below it because Geist's "p" descender crossed the hairline; the bottom padding clears the dock and its "click here" tag. Removed: the photo footer and its CSS, the footer reveal in `useFluidMotion`, the dock's `end` mode and back-to-top button (the dock state is now a plain `open` boolean), `SpectrumLogo variant="footer"` with `.footer-logo` and `public/brand/logo-on-dark.{png,webp}`, `facade-dusk.webp` and `-800` with their register entry. Checked: build (66 pages) and type check; 7 pages at 1440, 900, 390 and 320 px: no sideways scroll, one column at 900 px, base row above the dock, dock stays closed at the end of the page, no console errors; menu open, Escape (focus returns to the menu button) and close button work.

5. Replace the photo footer on every page with the prototype's near-black footer. Keep phone and email as selectable text (build rule 8).
   - **Prototype:** markup at `<footer class="foot">` (about line 1449 of the prototype file), CSS `.foot`, `.foot-cols`, `.foot h4`, `.foot p`, `.foot-word`, `.foot-base` (lines 671 to 676; one column below 900 px at line 709). Three columns, **Plants** / **Offices** / **Contact**, then the large "Spectrum" word, then a base row with © Neo Bharat Industries LLP.
   - **Content:** plants from `settings.plants` (`place`), offices from `settings.offices` (Corporate office: Beltola, Guwahati 781028; Silchar outlet), phone and email from settings. **Leave out** "Aizawl · Agartala · Imphal" (user's decision), the prototype-only line "Prototype. Drawn artwork stands in…" and its "Replay the intro" button. Keep our social and legal links (privacy, terms, image credits) in the base row.
   - **Current code to replace:** `Footer()` in `src/components/layout.tsx` (about line 217; its photo uses `/images/facade-dusk.webp`); the `.footer…` rules in `src/styles/site.css` (from about line 412, plus `.footer` in the focus rule at about line 116, `.footer-logo` and the coarse-pointer `.footer__base` rule); the footer reveal in `useFluidMotion` (`src/lib/motion.ts`); `SpectrumLogo variant="footer"` if nothing else uses it.
   - **Also remove:** the dock's `end` mode and "back to top" in `Header()` (`layout.tsx`), which opened the menu over the old photo footer; `facade-dusk.webp` and its `-800` copy, plus its `image-register.json` entry (about line 324), if no other page uses it.
   - Check: every page at 1440, 390 and 320 px; the footer columns collapse to one at 900 px; no sideways scroll; the dock no longer opens by itself at the end of a page.

**2c. Needs the prototype's `:root` values**

> **Done and committed: `ca737ce` (21 Dec 2026).** In `@theme` (`site.css`): `--color-accent` is now `#2f6157` (the prototype's `--glass-deep`; 6.2:1 on paper, 5.5:1 on paper-3, 7.1:1 under white text on the primary button hover); new `--color-glass` `#9cc9ba` (8.6:1 on night; now the focus ring colour on `.on-night` and `.section--night`, as in the prototype) and `--color-glass-pale` `#dfeae5`; the unused `--color-accent-deep` is gone. Matrix tokens: `--color-mx-bg`, `-mx-panel`, `-mx-metal`, `-mx-metal-2`, `-mx-gold` (already there), `-mx-rule`, and `--font-matrix` (Syncopate, then Geist). `index.html`: Syncopate 400 and 700 added to the Google Fonts link (the files download only where the face is used), Geist now from weight 300 (the prototype's headings and the footer word use 300), `theme-color` `#212325` instead of navy. **Neutrals kept as they are** (paper `#f3f0ec`, ink and night `#212325`); the prototype's are slightly different (paper `#f1eee8`, ink `#1a1c1e`, night `#16181a`): decide in phase 3 whether to adopt them. The logo artwork stays navy and teal. Checked: build and type check; all 66 pages at 1440 and 390 px: no sideways scroll, footer and switch on every page, accent applied, no console errors; the five forms are in the prerendered HTML; map pins, button hover and footer focus ring looked at.
6. **Palette:** set the accent to glass green in the `@theme` tokens; add the Matrix tokens (graphite, metal, champagne) and the Syncopate font link. Check focus rings and link contrast (WCAG AA) on paper and on near-black. Update `theme-color`.
7. Check: all 66 pages at 390 and 1440 px (footer, top bar, colours), the forms in the prerendered HTML, build and type check.

## Phase 3: home page rebuild, band by band (needs the prototype) → commits C1 to C5 on `staging`

> **C1 done and committed: `cf4c627` (21 Dec 2026).** `home.tsx` and `home.css` (scoped under `.home`) rebuilt from the prototype: intro, hero, two brands, capability figures and glass range, plus the appointment band. How it was done, and where it differs from the setup notes below:
> - **Intro outside React.** An inline script at the top of `<body>` in `index.html` adds the `.shatter` overlay before first paint (first load of `/` only, once per tab via `sessionStorage`, never with reduced motion) and loads `public/intro.js`, the prototype's `runIntro()` as plain JS. Nothing about it is in the prerendered HTML or in React, so hydration can't flash or mismatch. If the script fails or hasn't started within 4 s, the overlay is removed. `html.shatter-on` delays the hero reveals by the prototype's 0.9 to 1.65 s. Named `.shatter`, because `.intro` is the inner pages' intro.
> - **Reduced motion** follows the prototype: `html:not(.motion-ok)` keeps the page still (the global rule in `site.css`); the hero shows "Animations are turned off on this device" with a Play animations button, placed under the hero buttons rather than fixed to the bottom of the screen, where the dock is. `playMotion()` (`motion.ts`) sets `motion-ok` and `useReveal` runs again. Play doesn't replay the intro.
> - **Reveals:** the prototype's `[data-split]`, `.rv` and `.clip` already work through our `useReveal` (phase 1), so no new reveal module; text-only `h1`/`h2` split by themselves.
> - **Kept from the site:** the top bar and dock (the prototype's own top row is left out), our neutrals (the prototype's paper, ink and night are still an open question), the site's `.btn` sizes with the prototype's colours and wipe hover, `.container` for `.wrap`. Mono text is at least 12 px (prototype 10 to 11 px), so the hero's pane note is set as two blocks and hidden below 35rem.
> - **Appointment band (8) brought forward from C5,** using the existing `visit` form, so "Book an appointment" has a target. C5 is now only the restyle to the prototype's underlined fields.
> - **Switchable glass** line → `/quote?product=Switchable%20glass` until C3 adds `#switchable` (change `RANGE` in `home.tsx`).
> - **Removed:** every old home section, the hero and plants videos and stills, `heroImage`/`heroVideo`/`heroImagePortrait`/`heroVideoPortrait`/`heroAlt` (settings, type, CMS) and three register entries. `og:image` stays `/images/hero.webp`.
> - Title and description in `routes.tsx` are now the headline and the lede.
> - Checked: build and type check (66 pages); 1440, 900, 400, 390, 320 px with no sideways scroll and no console errors; intro once per tab, skipped on reload and on in-app navigation; reduced motion still, Play starts the reveals; every home link resolves; wording search clean ("the largest" only appears about our own maximum sizes; LNBF correct).

> **C2 done and committed: `f637a54` (21 Dec 2026).** Bands 4 (laminated glass and the autoclave) and 5 (double glazing), in `home.tsx` (`Laminated`, `DoubleGlazing`).
> - **Artwork** in `src/pages/home-art.ts` (`PVB_ART`, `AC_ART`, `LENS_ART`, `CHART_ART`, `DGU_ART`): the inner markup of the prototype's SVGs, copied by a script so it is identical, rendered with `dangerouslySetInnerHTML` inside an `<svg>` that carries the viewBox and the prototype's `aria-label`. The script (scratchpad, not kept) also ported the CSS: lines 175 to 176, 214 to 337, 339 to 412 and 464 to 519 of the prototype, every selector prefixed with `.home`, small type raised to 0.75rem. `.film` and `.dot` were narrowed to `.dgu-stage`, because C1 uses those names. `.home` maps the prototype's variable names (`--night`, `--glass`, `--mx-gold`, `--heat`, `--deep` …) to the site's tokens, so later bands port the same way.
> - **`useLive(ref)`** is the prototype's `live` observer (25 % visible) and **`useSteps(steps)`** its `cycler()`: 5.2 s per step while live and motion is on, stopped for good by a tab press. `live` and `.in` are set on the DOM, never through `className`; the prototype's `.auto` is the attribute `data-auto` on the tabs for the same reason. Every observer and timer is cleaned up when the page is left.
> - **Autoclave:** one 16 s linear timeline, durations as in the prototype; `.live` goes on the whole `.ac` block.
> - **"Ask about laminated glass"** → `/quote?product=PVB%20laminated%20glass&family=laminated`; **"Ask about double glazing"** → `/quote?product=Double-glazed%20units&family=insulating` (the prototype sent both to `#visit`).
> - Checked: build and type check (66 pages, home chunk 9 KB gzipped with the artwork); 1440 px: steps advance only on screen, a tab press stops them, every step and all five glazing modes drawn as in the prototype, the autoclave frames match; 900, 400, 390, 320 px: one column, square stages below 35rem, no sideways scroll; reduced motion: still, tabs work, Play starts the cycling; no console or hydration errors.

> **C3 done and committed (21 Dec 2026), in the same commit as C4: `6e1f7c7`.** Band 6 (switchable glass and automatic sliding doors), `Fresh` in `home.tsx`, section `#switchable` with `#autodoors` inside it.
> - **Artwork:** `SW_ART` and `DOOR_ART` in `home-art.ts`, copied by the same kind of script. The door scene uses the `#glow` gradient defined in the switchable SVG, as in the prototype, so both must stay on the page together.
> - **CSS:** prototype lines 168 to 212 under `.home`, small type raised to 0.75rem. `.fresh` uses `--color-paper-3` (the prototype's paper-2 `#e6e2d9` is close to it; our paper-2 is lighter). `.btn.ghost` added (ink outline, ink wipe on hover). One addition: a pointer cursor on the switchable picture, because clicking it switches the glass.
> - **Switch:** React state; the stage and the switch row show it through `data-state` (not `className`, which would strip the `.in` that `useReveal` adds; the prototype's `.switch-row.on` is `[data-state="on"]`). It flips every 2.8 s while the stage is live and motion is on, until the switch or the picture is touched. **Deliberate difference:** the "Power on · Clear" tag has no `aria-live` and is `aria-hidden`, because it changes by itself every 2.8 s and would keep interrupting a screen reader; the `role="switch"` button announces its own state.
> - **Doors:** `useLive` on the stage; the 9 s loop runs only while it is live.
> - **Links:** the glass range's Switchable line now goes to `#switchable`. "Ask about switchable glass" → `/quote?product=Switchable%20glass`; "Ask about automatic doors" → `/quote?product=Automatic%20sliding%20doors` (the prototype sent both to `#visit`).
> - Checked in headless Edge: build and type check (66 pages); 1440 px: the switch flips on time, stays put after a click, the reveal classes survive, the doors open as the walker reaches them, the range line jumps to the band; 900, 400, 390, 320 px: one column with the picture first, no sideways scroll; reduced motion: still (no flipping, no door loop), the switch still works by hand; no console errors.

> **C4 done and committed: `6e1f7c7` (21 Dec 2026, together with C3).** Band 7, Matrix Aluminium (`#aluminium`), `Matrix` and `IntCard` in `home.tsx`.
> - **Artwork:** `MX_DRAW` (4 range drawings), `SF_ART` (shopfront), `INT_ART` (6 interior systems) and `DW_ART` (dressing room) in `home-art.ts`, copied by script (the button arrows filtered out).
> - **CSS:** prototype lines 37, 52 to 53, 413 to 462 and 522 to 649 under `.home`, plus its 1100 px two-column card rule and the 900 px collapse. Mono text raised to 0.75rem. The prototype's unscoped `.led` rule also restyles the door sensor in band 6 as a gold ring; kept, so both scenes match the prototype (C3's `.led` glass fill was dead in the prototype too and was removed).
> - **Logo:** the silver and orange `matrix-logo-dark.webp` replaces the prototype's drawn lockup (`.mx-mark`, `.mx-word`, not ported). Its tagline still says "Doors • Windows • Facades" (phase 0 item for the client).
> - **Links:** the four range cards are links: Doors, Windows, Facades → `/aluminium/doors`, `/windows`, `/facades`; Interiors → `/quote?product=Matrix%20Interiors&family=aluminium`. "Explore Matrix Aluminium" → `/aluminium`; "Ask about shopfronts" → `/quote?product=Aluminium%20shopfront&family=aluminium` (the prototype sent all of them to `#visit`). Each card shows a small gold arrow in its title, as the other home links do.
> - **Live:** `useLive` on the card grid, the shopfront block and the dressing room block, and **on each interior card on its own** (`IntCard`). The shopfront's four steps light up on its 12 s loop and the room's four on its 14 s loop.
> - **Dressing room:** in its own `overflow-x: auto` box with a 760 px minimum width (scrolls sideways below that), focusable so a keyboard can scroll it, `role="img"` with the prototype's label.
> - Checked in headless Edge: build and type check (66 pages; home chunk 15 KB gzipped); 1440, 1000 (two-column cards), 900, 400, 390, 320 px: no page sideways scroll, no console errors, links as above, Syncopate on the headings; reduced motion: still, finished shopfront shown, Play starts the loops.

> **C5 done and committed: `4c7ccd1` (21 Dec 2026).**
> - **Appointment form:** CSS only, `.home #visit` in `home.css` (prototype lines 657 to 668): fields are bare with one underline (ink-3, ink and a 1px shadow on focus, the error red when invalid), labels in mono capitals at 12px (prototype 10px), 1.6rem × 1.5rem gaps, a 5.5rem textarea, the select keeps the site's drawn arrow at the right edge, and the button is the prototype's ink button with a paper wipe on hover. `forms.tsx` is unchanged, so every other form on the site keeps the boxed fields, and validation, Netlify fields and the thank-you message are the same. Below 40rem the fields stack (the prototype stacks below 560px).
> - **Brand panels (user's request, 21 Dec):** the Spectrum panel shows the top bar's logo (`/brand/logo-horizontal.webp`, alt "Spectrum Safety Glass") instead of the words, matching the Matrix logo opposite (same width rule; the two logos have nearly the same proportions). Both logos now load straight away instead of lazily: a screenshot from the user showed the Matrix logo as a broken image with its alt text, which is what a lazy image looks like before it loads (the file itself is fine and committed). On phones both drawings sit at 25 % behind the logos.
> - Checked in headless Edge: build and type check (66 pages); 1440, 900, 390, 320 px: both logos load, no sideways scroll, no console errors; an empty submit marks name, phone and place; the Contact page's form still has boxed fields.

**Setup (with the first band)**
- New `src/styles/home.css`, ported from the prototype's `<style>` and scoped under `.home` so nothing leaks to inner pages. It uses the live fonts (Geist and Geist Mono), not the prototype's stand-ins.
- `src/pages/home-art.ts`: the SVG stages as markup strings.
- Port the prototype's script into the home page effect: the `live` observer (adds `live` while a stage is at least 25 % visible; loops are scoped to `.live`), `cycler()` for the step stages, `setGlass()`, and the hero pane pointer variables. **Disconnect every observer and timer when leaving the page**, because we are a single-page app and the prototype isn't.
- **Play animations button:** shown with reduced motion; it adds `motion-ok` to `<html>`.
- Remove the old home sections, the hero video code and settings (`heroVideo*`, `heroImage*`), their files in `public/video` and `public/images`, and their image register entries. Restore them from git if the factory video needs that code.

**Bands, in order. After each band: 400 px with no sideways scroll, 1440 px, reduced motion, and compare with its reference clip.**

| Commit | Band | Prototype id | Notes |
|---|---|---|---|
| C1 | 0 Shatter intro | `#intro`, `runIntro()` | Canvas, about 1.7 s, once per visit (`sessionStorage` flag in try/catch), click or any key skips. Only on a first load of `/`, never on in-app navigation. A tiny inline script in `index.html` must cover the page before first paint, otherwise the prerendered page flashes before the intro. |
| C1 | 1 Hero | `#top`, `.pane`, `sheen` | Owner's wording exactly: "Safety glass for those who build the Northeast." and the hero line. "View the glass" → `#glass`, "Book an appointment" → `#visit`. |
| C1 | 2 Two brands | `.houses` | Two equal panels, each one link: `/glass/` and `/aluminium/`. Matrix side uses the silver logo. |
| C1 | 3 Capability strip and glass range | `#glass`, `.facts`, `.rows` | 3 × 6 m, 2.8 × 5.0 m, 2 plants. Five lines: Laminated (Flagship) → `/glass/laminated/`, Toughened, Insulating and Decorative → their family pages, Switchable (New) → `#switchable`. |
| C2 | 4 PVB laminated glass and autoclave | `#pvb`, `#pvbStage`, `#acBlock` | Four steps as `<button aria-pressed>`, 5.2 s each, until clicked. Autoclave on one 16 s linear timeline; don't change any single duration. Stages switch to square below 560 px. |
| C2 | 5 Double glazing | `#dgu`, `#dguStage` | Five benefits, same pattern as the steps. |
| C3 ✓ | 6 Switchable glass and automatic doors | `#switchable`, `#swStage`, `#autodoors`, `#doorStage` | The switch is `role="switch"` and toggles itself every 2.8 s until touched. Door loop 9 s. "Ask about…" → quote form, pre-filled. |
| C4 ✓ | 7 Matrix Aluminium | `#aluminium`, `#mxGrid`, `#sfBlock`, `#mxInt`, `#dwBlock` | Graphite, metal, champagne, Syncopate. Four ranges: Doors, Windows, Facades → their pages; Interiors → quote form. Shopfront on a 12 s timeline. **`live` goes on each interior card, not the block.** The dressing room sits in its own `overflow-x: auto` box with a 760 px minimum width. |
| C5 ✓ | 8 Appointment form | `#visit` | The `visit` form from phase 2, styled like the prototype (underlined fields), on the home page only. |
| C5 | 9 Footer | `.foot` | Already done in phase 2. |

**Throughout phase 3**
- Wording comes from the prototype as written. Afterwards, search the whole site for "the largest" (must be "one of the largest"), "cupboard", "countertop", and every spelling of the line maker (must be "LNBF").
- Every stage SVG gets an `aria-label` saying what it shows.
- Update the home title and meta description in `routes.tsx` to the new headline.
- Don't invent figures: no autoclave temperatures, U-values or door specs until the owner sends them.

## Phase 4: final checks → commit D on `staging`

> **Done (21 Dec 2026). Everything passed; no code changed.** Checked with headless Edge (`puppeteer-core`); the scripts are in the session scratchpad (`p4all.cjs`, `p4home.cjs`, `p4net.cjs`, `p4ref.cjs` in `C:/Users/01/AppData/Local/Temp/claude/s/417656304159/scratchpad/`) and will be lost on a reboot.
> - **Build:** `npx tsc --noEmit` and `npm run build` pass, 66 pages.
> - **Every page × 6 widths** (66 pages plus `/admin/`, at 320, 390, 400, 768, 1440, 1920 px; 402 loads): no sideways scroll, no console errors, no hydration warnings, no failed requests or 4xx responses.
> - **Home, fast scroll** (1440, 390, 320, 1920 px): a jump to the bottom leaves nothing hidden, every band is visible after a jump straight to it, and no sideways scroll at any point while scrolling down the page.
> - **Reduced motion:** no intro, the Play button shows, no animations run in any band and nothing is hidden; Play sets `motion-ok` and every band's loops start (8 to 25 running animations per band).
> - **Intro:** the overlay is the first element of `<body>` and is in place at DOMContentLoaded (no flash); it is gone after 2.6 s; the `sessionStorage` flag is set; a reload, a key press and in-app navigation to `/` all skip it.
> - **JavaScript off:** all 7 section headings, 22 drawn stages and the 6 form fields are in the HTML; nothing hidden, no sideways scroll, no intro overlay.
> - **Sizes (gzip):** prerendered home HTML 16.5 KB (68 KB raw, with the inline SVG), home chunk 14.4 KB, site CSS 22.3 KB, shared JS 139 KB (React, GSAP, Lenis and content, unchanged by the redesign; it doesn't delay the first paint, because the page is prerendered). About 297 KB transferred for the home page.
> - **Throttled "slow 4G"** (150 ms, 1.6 Mbps, CPU ×4): first paint and LCP (the hero `h1`) 1.3 to 1.5 s at 390, 1440 and 1920 px; layout shift 0. **One risk found, not new:** the Google Fonts stylesheet blocks the first paint; in 1 run of 7 it took 9.4 s to arrive, so the page stayed blank for 10 s. Fix (not done, needs the user's go-ahead): self-host Geist, Geist Mono and Syncopate.
> - **Reference clips:** a frame from each of the 11 clips next to our page at the same moment (1280 × 800): layout, wording, artwork and animation timing match. Differences: our dock and WhatsApp button (agreed), and our mono labels at 12 px instead of 10 to 11 px (agreed). The handover's ids `#acBlock`, `#mxGrid`, `#mxInt` and the `…Stage` ids are classes in our page (`.ac`, `.mx-grid`, `.mx-int`, `.dgu-stage`, `.stage`); no link uses them.

- `npm run build` and `npx tsc --noEmit`; the page count is unchanged (66) unless new pages were added.
- Every page at 320, 390, 400, 768, 1440 and 1920 px: no sideways scroll (`scrollWidth` equals the width), no console errors, no hydration warnings (especially the SVG strings).
- With reduced motion on: everything visible and still, and the Play button starts it all. Intro: once per tab, skip works, no flash.
- Fast scroll from top to bottom: nothing blank. Turn JavaScript off: the page reads in full.
- Size: home chunk, CSS and prerendered HTML (inline SVG) gzipped; main content time on throttled 4G.
- Put frames from our page next to the 11 reference clips.
- The QA scripts from the first build were in a temp folder and are probably gone; rewrite a small Playwright check if needed.

### After phase 4: the user's mobile review (21 Dec 2026, same commit D)

The user asked about the glass product pages on phones, the home page on phones (the site is mobile first), and whether every form had changed. Decisions (user, 21 Dec): **each product gets its own animation, with the phone fix; every form gets the underlined fields.** This goes beyond the handover ("inner pages keep their current design"), so the client should see it.

- **Product pages.** Only 3 of the 12 products had an animation, all the same exploded stack (`BuildUp`), pinned and scrubbed over a 190vh track, which on phones meant about 1.5 screens of nearly empty page.
  - **PVB laminated glass** now shows the home page's laminated band (four steps, then the autoclave cycle) and **double-glazed units** the double glazing band (five jobs), below "What it is and how it is made". They moved, unchanged, from `home.tsx` to **`src/components/glass-stages.tsx`** (`Laminated`, `DoubleGlazing`, `useLive`, `useSteps`, `StepTabs`, `Arrow`), with their five drawings in **`src/components/glass-art.ts`** (out of `home-art.ts`), so product pages load 6.9 KB gzipped and not the Matrix artwork. Product pages wrap the band in `<div class="home">` for `home.css`; its "Ask about…" button goes to the page's own quote form (`#quote`, prop `quote`). The mapping is `BANDS` in `glass.tsx`.
  - **EVA laminated glass** keeps the layer drawing (the bands say PVB and autoclave, which would be wrong for EVA). `BuildUp` no longer pins or scrubs: when it comes into view the closed unit opens once (1.2 s) and the labels appear; at rest, with reduced motion and without scripts it is the open, labelled drawing. The 190vh track and sticky rules are gone from `glass.css`.
  - Toughened keeps its break slider; the other 7 products have their photo, as before.
- **Home page on phones** (390 px, every band looked at): two labels cut by the square stage crop, both prototype faults (outside its own 150 to 650 safe area). The laminating stage's "PVB" label (x 642) and its pointer are hidden below 35rem (the caption names the interlayer); the double glazing's left captions (centred on x 200: "Street noise", "View from outside") move 38 units right below 35rem. Everything else held up: one column, no sideways scroll, the dressing room scrolls in its own box. The autoclave door is cropped at the right edge on phones, as in the prototype.
- **Forms.** The underlined fields are now site-wide in `site.css` (forms): quote, contact, trade, sample, download and the catalogue and gallery filters. `home.css` keeps only the appointment button (ink with the paper wipe); other pages keep the site's buttons. Validation and Netlify fields are unchanged.
- Checked: type check and build (66 pages); all pages plus `/admin/` at six widths: no sideways scroll, console errors or hydration warnings; PVB, double glazing and EVA pages at 390 and 1440 px; quote, contact and catalogue forms at 390 and 1440 px; the bands' "Ask about…" link goes to `#quote`.

## Phase 5: real material, as the owner sends it

Photos and factory video (hero, two-brand panel, placeholders), logos, Matrix colours and typeface, interior photos or the supplier's permission, laminating line maximum panel, autoclave figures, double glazing figures and options, switchable and door specs, street addresses and GST number, certificates. See "Open items" in the handover.

## Phase 6: our own 3D animations instead of the prototype's (user, 22 Dec 2026)

The user's decision: **the prototype is inspiration only.** Use it for what each section explains and the kind of animation, never for a copy. Animations become 3D objects inside the flat page, planned with the `/machine` skill, one section at a time.

- [x] Laminated glass (`laminating-line.ts`), waiting for the user's review
- [x] Double glazing (`glazing-unit.ts`), waiting for the user's review
- [x] Switchable glass (`switch-room.ts`) and automatic doors (`auto-door.ts`), waiting for the user's review
- [x] Shopfront (`shopfront.ts`), waiting for the user's review
- [x] Dressing room (`dressing-room.ts`), waiting for the user's review
- [x] The four range cards (`matrix-models.ts`, one renderer for all the small models): here the user wants **the same design and movement as the prototype's drawings, in 3D**, not new scenes. Waiting for the user's review
- [x] Interior systems (six small cards, also in `matrix-models.ts`): the same designs and movements in 3D, waiting for the user's review

**How to do the next one.** The skill's output is a standalone page with its own interface, so don't embed it. Follow its method (real proportions, list of real parts, closed solids, cut faces, several rounds of looking at rendered frames) and build the scene in the site, using `stage3d.ts` (materials, studio lighting, labels, dragging, `runStage`); `laminating-line.ts` and `glazing-unit.ts` (and `shopfront.ts` and `dressing-room.ts`, one story in four steps) are the examples for a dark band, `switch-room.ts` and `auto-door.ts` for a light one; people come from `figure.ts`. No computed readouts: the site shows no figures the owner hasn't supplied. In `npm run dev`, `__stage.line(step, seconds)` (or `unit`, `switch`, `door`, `shop`, `dress`; `__stage.cards(a, b, c, d)` takes one time per card, ten in all) in the console holds any moment for a screenshot.

**Prompt for the skill** (replace the first line for each section):

> /machine a glass laminating line: two washed panes and a PVB interlayer are laid up under a suction gantry, pressed between two pairs of rubber rollers, cured on a rack in a horizontal autoclave, then the finished panel is struck by a steel ball, cracks and stays in one piece.
> Build it as a scene inside our React site, not as a standalone page: no title, prompt bar, slider or number readouts, and no invented figures. One continuous line on a flat drawn floor, see-through background on #1c3833, no frame. Off-white and sage painted steel, amber accents, green glass edges, amber interlayer that turns clear. Cut the autoclave open towards the viewer. Four steps (7.6, 6.6, 16 and 8.4 s) driven by our step buttons, with the camera travelling between stations. Must run smoothly on phones: no post-processing, load only near the section, pause off screen, a still for reduced motion and for browsers without WebGL.

**The same prompt for double glazing:**

> /machine a double-glazed window in a wall, cut open: two panes, a spacer filled with drying beads and a sealed cavity in an aluminium frame, with a street and an auto-rickshaw outside and a furnished room with a person inside.
> Build it as a scene inside our React site, with the same limits as the laminating line, on #212325. Five steps (8.4, 8.4, 9, 9 and 9.4 s): street noise shrinks through the unit; sun heat is turned back at the coating; close-up of the beads keeping the cavity dry; a cricket ball breaks the outer pane into dice and a new pane is fitted; the pane turns frosted, then reflective.

**For switchable glass and automatic doors** (same limits, on #e7e2db):

> /machine a glass-walled meeting cabin with switchable glass: three people at a table, a wall switch, five panes that turn from frosted to clear one after another. Then a sample of the glass pulled apart into pane, liquid-crystal film and pane, with the crystals lining up or scattering the light. Two states of 10.5 s, driven by the switch on our page.

> /machine an automatic sliding door in a showroom front cut out of its building: a visitor walks in and out, a sensor lights a zone on the pavement, two glass leaves in aluminium frames slide apart, and the header opens to show the rail, carriages, motor, pulleys and belt that move them. One loop of about 19 s.

**For the shopfront** (same limits, on #0f1113):

> /machine a shopfront in a concrete building, from bare opening to open doors: two fitters put up aluminium profiles, carry a large pane from a glass rack with suction cups and set it, then a piece of the frame is drawn out and enlarged to show the hollow profile, gaskets, glass and glazing bead. Two framed glass doors go onto floor pivots, get pull handles and swing. At dusk the lights come on in a cloth shop and a customer walks in. Four steps (9.4, 11.6, 8.8 and 10.2 s) on one clock, driven by our step buttons.

**For the dressing room** (same limits, on #0f1113):

> /machine a walk-in dressing room: aluminium-framed glass wardrobes on the left, open shelves and rails on floor-to-ceiling aluminium columns at the back, a sliding glass front on the right, an island with drawers and a glass top. A person opens the wardrobe, it lights from inside, close-up of the soft-closing hinge. The shelves light bay by bay; one shelf is drawn out, enlarged and taken apart into board, aluminium profile, LED strip and diffuser. The sliding front glides open. The island's drawers open, then the whole room. Four steps (11, 11, 8.6 and 11 s) on one clock, driven by our step buttons.
