# Spectrum Industries website

React + TypeScript + Vite + Tailwind CSS v4 + GSAP (ScrollTrigger) + Lenis smooth scrolling.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then builds to dist/
npm run preview  # serve the production build locally
```

## Where things live

| To change | Edit |
| --- | --- |
| Any company text, products, contacts, cities | `src/content.ts` (single source of truth) |
| A section's layout or motion | `src/sections/<Section>.tsx` |
| Nav / footer | `src/components/` |
| Terms & Conditions (placeholder, **needs legal review**) | `src/pages/Terms.tsx` |
| Colours, fonts, spacing tokens | `src/styles/tokens.css` |
| Component styles | `src/styles/site.css` |
| Images | `public/images/` (keep the same filenames to swap in real photos) |

Motion respects `prefers-reduced-motion`; pinned/horizontal scenes only run at 1024px and wider.

## Images

All images in `public/images/` are AI-generated illustrations, not photos of Spectrum's own sites or machines.
Replace them with real photography before launch where possible. Suggested sizes: products 1200×1500 (4:5),
machinery 1600×1200 (4:3), hero and hospitality 2400×1350 (16:9). `hero-near.webp` is a transparent
foreground layer (glass balustrade) used for the hero parallax.

## Logo

The nav and footer use a text wordmark. Add the official logo as `public/logo.svg` and swap it in at the
comment in `src/components/Nav.tsx`.

## Netlify (ready, not deployed)

- `netlify.toml` sets the build command, `dist` publish folder, SPA fallback (so `/terms-and-conditions` works) and cache headers.
- The enquiry form uses **Netlify Forms**: the hidden form in `index.html` lets Netlify detect it at build time.
  After the first deploy, enable form notifications in the Netlify dashboard (Forms → enquiry) to get emails.
  Submissions only work on Netlify, not on the local dev server.

## Things to confirm before launch

- The EVA lamination line's brand name (unclear on the reference sheet; shown as "EVA lamination line").
- Full postal addresses for Sonai and Guwahati facilities, if they should be shown.
- Terms & Conditions and a privacy policy, written by a legal advisor.
