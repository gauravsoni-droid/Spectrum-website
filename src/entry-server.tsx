import { renderToString } from 'react-dom/server'
import { App } from './App'
import { allPaths, matchRoute, notFound, preloadRoute } from './routes'
import { settings } from './lib/content'
import { staticFormsHtml } from './components/forms'

// Used only at build time by scripts/prerender.mjs to write one HTML file per page.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Business details for search engines: one entry per plant and per office. Address and hours appear once they are set. */
const businessJson = () => {
  const base = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    parentOrganization: settings.owner,
    telephone: settings.phone,
    email: settings.email,
    url: settings.siteUrl,
    image: `${settings.siteUrl}/brand/spectrum-logo.png`,
  }
  return JSON.stringify([
    ...settings.plants.map((p) => ({
      ...base,
      name: `${settings.brand}, ${p.name}`,
      address: { '@type': 'PostalAddress', streetAddress: p.address || undefined, addressLocality: p.place.split(',')[0], addressRegion: 'Assam', addressCountry: 'IN' },
      geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lon },
    })),
    ...settings.offices.map((o) => ({
      ...base,
      name: `${settings.brand}, ${o.name}`,
      address: { '@type': 'PostalAddress', addressLocality: o.city, postalCode: o.postalCode || undefined, addressRegion: 'Assam', addressCountry: 'IN' },
    })),
  ]).replace(/</g, '\\u003c')
}

export async function render(url: string) {
  await preloadRoute(url)
  const route = (url === '/404' ? null : matchRoute(url)) ?? notFound
  const canonical = settings.siteUrl + (url === '/' ? '/' : url)
  const head = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    route.status === 404 ? '<meta name="robots" content="noindex" />' : '',
    url === '/' || url === '/contact' ? `<script type="application/ld+json">${businessJson()}</script>` : '',
  ].join('\n    ')
  return { html: renderToString(<App url={url} />), head, status: route.status ?? 200 }
}

export const paths = allPaths()
export const formsHtml = staticFormsHtml()
export const siteUrl = settings.siteUrl
