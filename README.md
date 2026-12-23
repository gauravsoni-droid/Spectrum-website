# Spectrum Safety Glass website

Marketing site for Spectrum Safety Glass (a brand of Neo Bharat Industries LLP), built to the client brief *Spectrum Safety Glass website brief* (10 Dec 2026).

**Live site:** https://www.spectrumsafetyglass.com (hosted on Netlify, domain and DNS at Namecheap). For the staging site and how to release, see `STAGING_GUIDE.md`.

React, TypeScript, Vite, Tailwind CSS and GSAP. Every page is prerendered to static HTML at build time, so pages load with their content, title and description already in place. Content lives in JSON files that staff edit through **Decap CMS** at `/admin`.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check, build, prerender every page into dist/
npm run preview  # serve dist/ at http://localhost:4173
```

The quotation and enquiry forms post to Netlify Forms, so they only send on the deployed Netlify site. In development they show the error message.

## Where things live

| What | Where |
| --- | --- |
| Company details: phone, WhatsApp, email, plant addresses, hero photo or video, the Matrix logo, the analytics ID | `content/settings.json` |
| Product families, products, applications, aluminium systems, projects, articles, cities | `content/<collection>/*.json` (one file each) |
| Downloads, certificates, client logos, gallery images, the FAQ page, the image register | `content/*.json` |
| Content editor setup | `public/admin/config.yml` |
| Pages | `src/pages/` (one file per section) |
| Header, footer, call and WhatsApp bar | `src/components/layout.tsx` |
| Forms and their field lists | `src/components/forms.tsx` |
| Routes, page titles and descriptions | `src/routes.tsx` |
| Colours, type and shared styles | `src/styles/site.css` (tokens at the top) |
| Prerender, sitemap and robots.txt | `scripts/prerender.mjs` |

A fact that is not confirmed is left empty in the content files, and the page leaves its row out. Fill it in through the editor once the client confirms it.

## Content system (Decap CMS)

Staff sign in at `https://www.spectrumsafetyglass.com/admin`, edit, and press Publish. Each change is committed to the Git repository, and Netlify rebuilds the site, live in about two minutes. They can:
- add, hide or rename a product or a whole family (the "Hide from the site" switch)
- add projects, articles and downloads
- change phone numbers, addresses, the hero photo or video, and the Matrix Aluminium logo

**Setup, once the site is on Netlify and GitHub** (not done in this build):
1. Put the repository name in `public/admin/config.yml` under `backend.repo`.
2. Create a GitHub OAuth app with callback `https://api.netlify.com/auth/done`. Add its ID and secret in Netlify under *Site configuration → Access & security → OAuth*.
3. Give each staff member write access to the repository.

Why Decap: it is free and open source, and it is widely used with Netlify. Content stays in plain files the client owns, with no database or monthly fee, and any developer can maintain it.

## Forms and leads

The forms are quote, trade (dealer and fabricator), visit, sample and download. All are Netlify Forms, with a honeypot field for spam protection. Netlify stores every entry, and you can export entries as CSV for an ERP or CRM. Every entry carries the page it was sent from, the first landing page, any `utm_` campaign tags and the referrer.

**Email setup in Netlify (once):**
1. Open the project, then **Forms**, and select **Enable form detection**. Until this is on, Netlify refuses every form (404) and visitors see "did not go through".
2. Deploy again. Detection only applies to deploys made after it is switched on, separately for staging and for the live site.
3. Under **Forms → Submission notifications**, add an email notification to `info@neobharatindustries.com` for **any form**. Leave the subject empty: the site sends its own ("New quotation request from ...").
4. Netlify emails that address once. Open the message and select **Confirm**. Nothing is sent until then. If Netlify says the address must belong to a team member, invite it to the Netlify team first.

**Test:** send each form (quote, visit, sample, trade) on the staging site with TEST as the name. Each one should show the thank-you message, appear under **Forms** in Netlify, and arrive by email. If it is in Netlify but not in the inbox, look in Netlify's spam submissions, the mailbox's spam folder and Namecheap's email forwarding. Delete the test entries afterwards.

Replying to an email goes to the customer only if they gave an email address. The visit form has none, so call or WhatsApp them. A drawing arrives as a link, and the upload limit is 7 MB, because Netlify takes 8 MB per request.

The visitor sees a thank-you message, the expected reply time (`replyTime` in settings) and a "Continue on WhatsApp" button. The brief also asks for a confirmation email to the customer. That needs an email service (for example a Netlify Function with Postmark or Resend), which is not set up yet.

## Tracking

Set `gaId` in settings to load Google Analytics 4. These events are recorded:
- `form_submit` (with the form name)
- `whatsapp_tap`
- `call_tap`
- `download`

Mark them as key events in GA4. Search Console, and claiming a Google Business Profile for each plant, are done on Google's side.

## Search

- Every product, application, aluminium system, project, article and city has its own page with a clean address, title and description.
- Prerendering puts the title and description in the HTML.
- The build writes `sitemap.xml` and `robots.txt`.
- The home and contact pages carry LocalBusiness data for both plants. Street address and opening hours appear once they are set.
- City pages are at `/locations/<city>`.

## Images

`content/image-register.json` lists every image, with its source and licence. The public page `/image-credits` is built from it, which also covers attribution for any Creative Commons photos.

Images marked `generated: true` were made with Google Gemini as interim stand-ins. The brief allows computer-generated images only for abstract backgrounds and detail shots, so replace any generated building scene with a licensed photograph before launch. Use the same file name, at 1600 px wide plus an 800 px copy named `<name>-800.webp`, or upload a new one through the editor.

The home hero takes a muted looping video through `heroVideo`. It needs a licensed clip, MP4, under 3 MB. Slow connections and visitors who ask for reduced motion keep the still photo.

## Motion

The brief's rules are followed:
- animations move position and opacity only, ease out, and play once
- nothing takes over scrolling
- everything is still for visitors with reduced motion set

The pieces are:
- the hero text rise and light sweep
- the scroll reveals
- the card sheen
- the count-up figures
- the process line
- the exploded build-ups on the insulating and laminated pages
- the breakage slider on the toughened pages
- the aluminium frame drawings
- the gallery filter and full-screen viewer
- the menu panel and phone drawer
- the plant map
- the form steps and tick
- the single WhatsApp pulse

## Later

The brief keeps a visualiser, Assamese and Hindi versions, and order tracking out of this build. For languages, Decap supports per-language content (`i18n` in `config.yml`), and the routes can take a language prefix.

## Needed from the client before launch

- The fact sheet: thickness ranges, maximum sizes, standards, lead times, machinery per plant, and certifications including BIS status.
- Plant street addresses and map links.
- The phone, WhatsApp number and sales emails that receive enquiries (trade enquiries included), and the expected reply time.
- A dark-on-light and a horizontal version of the Spectrum logo. The supplied file has white lettering, so it works only on the dark header and footer.
- The final Matrix Aluminium logo, plus its profile series, finishes and sizes.
- Licensed photographs, or approval to buy them, and a hero video.
- Project photos and names that can be published.
- Client logos (with permission) and social links.
- Legal review of the privacy policy and terms. 
