// Writes one static HTML file per page after `vite build`, so every page loads with its
// content, title and description already in place, and Netlify can detect the forms.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = 'dist'
const { render, paths, formsHtml, siteUrl } = await import(pathToFileURL(join('dist-ssr', 'entry-server.js')).href)
const template = await readFile(join(dist, 'index.html'), 'utf8')

const page = async (url) => {
  const { html, head } = await render(url)
  return template
    .replace(/<!--app-head-->[\s\S]*?<!--\/app-head-->/, head)
    .replace('<!--static-forms-->', formsHtml)
    .replace('<!--app-html-->', html)
}

for (const url of paths) {
  const file = url === '/' ? join(dist, 'index.html') : join(dist, url, 'index.html')
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, await page(url))
}
await writeFile(join(dist, '404.html'), await page('/404'))

const today = new Date().toISOString().slice(0, 10)
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${siteUrl}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
)
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
await rm('dist-ssr', { recursive: true, force: true })
console.log(`prerendered ${paths.length} pages`)
