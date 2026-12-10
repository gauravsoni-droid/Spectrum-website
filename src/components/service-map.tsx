import { useRef } from 'react'
import { cities, settings } from '../lib/content'
import { gsap, useGsap } from '../lib/motion'

// Service area map, projected from real coordinates (equirectangular, corrected for latitude).
// The two plant pins drop in, then the region each plant serves fades in around it. Once, about 1s.

const LON = [88.2, 95.6]
const LAT = [22.9, 28.2]
const W = 1000
const H = Math.round((W * (LAT[1] - LAT[0])) / ((LON[1] - LON[0]) * Math.cos((25.5 * Math.PI) / 180)))
const px = (lon: number, lat: number): [number, number] => [((lon - LON[0]) / (LON[1] - LON[0])) * W, ((LAT[1] - lat) / (LAT[1] - LAT[0])) * H]

/** Convex hull (monotone chain) of a handful of points. */
function hull(pts: [number, number][]) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: [number, number][]) => {
    const out: [number, number][] = []
    for (const q of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop()
      out.push(q)
    }
    out.pop()
    return out
  }
  return [...half(p), ...half([...p].reverse())]
}

/** Labels that would collide with a neighbour sit on the left of their dot. */
const LEFT = new Set(['silchar', 'dimapur', 'pathsala'])

export function ServiceMap() {
  const ref = useRef<HTMLDivElement>(null)

  useGsap(ref, (el) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
    tl.from(el.querySelectorAll('.smap-pin'), { y: -40, opacity: 0, duration: 0.45, ease: 'power3.out', stagger: 0.12 })
      .from(el.querySelectorAll('.smap-region'), { opacity: 0, duration: 0.45, ease: 'power2.out' }, '>-0.05')
  })

  const summary = settings.plants.map((p) => `${p.name} serves ${p.serves.join(', ')}`).join('. ')

  return (
    <div ref={ref} className="smap">
      <svg viewBox={`-40 -20 ${W + 80} ${H + 40}`} role="img" aria-label={`Service area map. ${summary}.`}>
        {settings.plants.map((p, i) => {
          const pts = [px(p.lon, p.lat), ...cities.filter((c) => c.plant === p.slug).map((c) => px(c.lon, c.lat))]
          return <polygon key={p.slug} className={`smap-region smap-region--${i}`} points={hull(pts).map((q) => q.join(',')).join(' ')} />
        })}
        {cities
          .filter((c) => !settings.plants.some((p) => Math.abs(p.lat - c.lat) < 0.05 && Math.abs(p.lon - c.lon) < 0.05))
          .map((c) => {
            const [x, y] = px(c.lon, c.lat)
            const left = LEFT.has(c.slug)
            return (
              <g key={c.slug} className="smap-city">
                <circle cx={x} cy={y} r={7} />
                <text x={left ? x - 16 : x + 16} y={y + 10} textAnchor={left ? 'end' : 'start'}>
                  {c.name}
                </text>
              </g>
            )
          })}
        {settings.plants.map((p) => {
          const [x, y] = px(p.lon, p.lat)
          const left = LEFT.has(p.slug)
          return (
            <g key={p.slug} className="smap-pin">
              <path d={`M${x} ${y} l-14 -30 a16 16 0 1 1 28 0 z`} />
              <circle cx={x} cy={y - 38} r={6} className="smap-pin__dot" />
              <text x={left ? x - 26 : x + 26} y={y - 28} textAnchor={left ? 'end' : 'start'} className="smap-pin__label">
                {p.name}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
