// Builds public/images/ne-map.svg, the grey base map behind the service-area map (src/components/service-map.tsx).
// Data: Natural Earth 1:10m (public domain), geojson files from github.com/nvkelso/natural-earth-vector:
//   ne_10m_admin_0_countries_ind (India's point of view), ne_10m_admin_1_states_provinces, ne_10m_lakes,
//   ne_10m_rivers_lake_centerlines, ne_10m_roads.
// Run: node scripts/build-map.mjs <folder with those files>
// LON, LAT and W must match service-map.tsx.
import { readFileSync, writeFileSync } from 'node:fs'

const LON = [88.0, 96.0]
const LAT = [22.6, 28.4]
const W = 1000
const H = Math.round((W * (LAT[1] - LAT[0])) / ((LON[1] - LON[0]) * Math.cos((25.5 * Math.PI) / 180)))
const px = ([lon, lat]) => [((lon - LON[0]) / (LON[1] - LON[0])) * W, ((LAT[1] - lat) / (LAT[1] - LAT[0])) * H]

const dir = process.argv[2]
if (!dir) throw new Error('usage: node scripts/build-map.mjs <natural-earth-geojson-folder>')
const load = (f) => JSON.parse(readFileSync(`${dir}/${f}.geojson`, 'utf8')).features.filter((f) => f.geometry)

const M = 30 // clip margin around the frame, in map units
const E = [-M, -M, W + M, H + M]

/** Sutherland-Hodgman: clip a ring to the frame plus margin. */
function clipRing(ring) {
  const edges = [
    (p) => p[0] >= E[0], (p) => p[0] <= E[2], (p) => p[1] >= E[1], (p) => p[1] <= E[3],
  ]
  const cut = [
    (a, b) => lerp(a, b, (E[0] - a[0]) / (b[0] - a[0])), (a, b) => lerp(a, b, (E[2] - a[0]) / (b[0] - a[0])),
    (a, b) => lerp(a, b, (E[1] - a[1]) / (b[1] - a[1])), (a, b) => lerp(a, b, (E[3] - a[1]) / (b[1] - a[1])),
  ]
  let out = ring
  edges.forEach((inside, i) => {
    const src = out
    out = []
    src.forEach((cur, j) => {
      const prev = src[(j + src.length - 1) % src.length]
      if (inside(cur)) {
        if (!inside(prev)) out.push(cut[i](prev, cur))
        out.push(cur)
      } else if (inside(prev)) out.push(cut[i](prev, cur))
    })
  })
  return out
}
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const inFrame = (p) => p[0] >= E[0] && p[0] <= E[2] && p[1] >= E[1] && p[1] <= E[3]

/** Drop points closer than 2 units to the last kept one; round to whole units. */
function thin(pts) {
  const out = []
  for (const p of pts) {
    const q = out[out.length - 1]
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 2) out.push(p)
  }
  return out.map((p) => p.map((v) => Math.round(v)))
}
const d = (pts, close) => (pts.length < 2 ? '' : `M${pts.map((p) => p.join(' ')).join('L')}${close ? 'Z' : ''}`)

function polyPath(geom) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
  return polys
    .flatMap((rings) => rings.map((r) => thin(clipRing(r.map(px)))))
    .filter((r) => r.length > 2)
    .map((r) => d(r, true))
    .join('')
}

/** Lines: keep the runs that pass through the frame, with one point either side. */
function linePath(geom) {
  const lines = geom.type === 'LineString' ? [geom.coordinates] : geom.coordinates
  let s = ''
  for (const line of lines) {
    const p = line.map(px)
    let run = []
    p.forEach((q, i) => {
      if (inFrame(q) || (p[i - 1] && inFrame(p[i - 1])) || (p[i + 1] && inFrame(p[i + 1]))) run.push(q)
      else if (run.length) (s += d(thin(run)), (run = []))
    })
    if (run.length) s += d(thin(run))
  }
  return s
}

const countries = load('ne_10m_admin_0_countries_ind')
const india = countries.filter((f) => f.properties.ADM0_A3 === 'IND').map((f) => polyPath(f.geometry)).join('')
const others = countries.filter((f) => f.properties.ADM0_A3 !== 'IND').map((f) => polyPath(f.geometry)).join('')
const states = load('ne_10m_admin_1_states_provinces').filter((f) => f.properties.adm0_a3 === 'IND').map((f) => polyPath(f.geometry)).join('')
const lakes = load('ne_10m_lakes').map((f) => polyPath(f.geometry)).join('')
const rivers = load('ne_10m_rivers_lake_centerlines')
const bigRivers = rivers.filter((f) => f.properties.scalerank <= 3).map((f) => linePath(f.geometry)).join('')
const smallRivers = rivers.filter((f) => f.properties.scalerank > 3).map((f) => linePath(f.geometry)).join('')
const roads = load('ne_10m_roads')
const highways = roads.filter((f) => f.properties.type === 'Major Highway').map((f) => linePath(f.geometry)).join('')
const minor = roads.filter((f) => f.properties.type !== 'Major Highway' && f.properties.type !== 'Ferry Route').map((f) => linePath(f.geometry)).join('')

// Light grey, after the "silver" Google Maps style.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#d4d8dc"/>
<path d="${others}" fill="#e7e7e5"/>
<path d="${india}" fill="#f5f5f4"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="${smallRivers}" stroke="#d4d8dc" stroke-width="2.2"/>
<path d="${bigRivers}" stroke="#d4d8dc" stroke-width="5"/>
<path d="${minor}" stroke="#dddddb" stroke-width="3.6"/>
<path d="${highways}" stroke="#d6d6d3" stroke-width="5.6"/>
<path d="${minor}" stroke="#fff" stroke-width="2"/>
<path d="${highways}" stroke="#fff" stroke-width="3.6"/>
<path d="${states}" stroke="#bdbdbb" stroke-width="1.4" stroke-dasharray="6 4"/>
<path d="${others}" stroke="#a9a9a7" stroke-width="1.6"/>
</g>
<path d="${lakes}" fill="#d4d8dc"/>
</svg>
`
writeFileSync('public/images/ne-map.svg', svg)
console.log(`ne-map.svg ${W}x${H}, ${(svg.length / 1024).toFixed(0)} KB`)
