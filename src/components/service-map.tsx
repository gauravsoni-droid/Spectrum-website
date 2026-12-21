import { useRef } from 'react'
import { cities, settings } from '../lib/content'
import { gsap, useGsap } from '../lib/motion'

// Service area map: a grey base map (public/images/ne-map.svg, built from Natural Earth by
// scripts/build-map.mjs) with the plants and cities on top, projected from real coordinates
// (equirectangular, corrected for latitude). LON, LAT and W must match scripts/build-map.mjs.
// The two plant pins drop in, then the cities fade in. Once, about 1s.

const LON = [88.0, 96.0]
const LAT = [22.6, 28.4]
const W = 1000
const H = Math.round((W * (LAT[1] - LAT[0])) / ((LON[1] - LON[0]) * Math.cos((25.5 * Math.PI) / 180)))
const px = (lon: number, lat: number): [number, number] => [((lon - LON[0]) / (LON[1] - LON[0])) * W, ((LAT[1] - lat) / (LAT[1] - LAT[0])) * H]

/** Where a label sits against its dot, when the default (right) would collide or leave the frame. */
const SIDE: Record<string, 'l' | 'b'> = { silchar: 'b', dibrugarh: 'l', agartala: 'l', pathsala: 'l', sonai: 'l' }

/** Region names, placed by hand clear of the city labels. */
const AREAS: [string, number, number][] = [
  ['Arunachal Pradesh', 93.3, 27.9],
  ['Assam', 93.0, 26.45],
  ['Meghalaya', 90.7, 25.5],
  ['Nagaland', 94.5, 26.25],
  ['Manipur', 93.8, 24.4],
  ['Mizoram', 92.75, 23.1],
  ['Tripura', 91.7, 23.45],
  ['Sikkim', 88.55, 27.85],
  ['Bhutan', 90.4, 27.45],
  ['Bangladesh', 90.3, 24.0],
  ['Myanmar', 95.15, 24.0],
]

function Label({ x, y, side, gap, className, children }: { x: number; y: number; side?: 'l' | 'b'; gap: number; className?: string; children: string }) {
  if (side === 'b') return <text x={x} y={y + gap + 26} textAnchor="middle" className={className}>{children}</text>
  return (
    <text x={side === 'l' ? x - gap : x + gap} y={y + 10} textAnchor={side === 'l' ? 'end' : 'start'} className={className}>
      {children}
    </text>
  )
}

export function ServiceMap() {
  const ref = useRef<HTMLDivElement>(null)

  useGsap(ref, (el) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
    // immediateRender false: pins and cities stay visible until the trigger fires (nothing waits for a scroll)
    tl.from(el.querySelectorAll('.smap-pin'), { y: -40, opacity: 0, duration: 0.45, ease: 'power3.out', stagger: 0.12, immediateRender: false })
      .from(el.querySelectorAll('.smap-city'), { opacity: 0, duration: 0.45, ease: 'power2.out', stagger: 0.03, immediateRender: false }, '>-0.05')
  })

  const summary = settings.plants.map((p) => `${p.name} serves ${p.serves.join(', ')}`).join('. ')

  return (
    <div ref={ref} className="smap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Service area map. ${summary}.`}>
        <image href="/images/ne-map.svg" width={W} height={H} />
        {AREAS.map(([name, lon, lat]) => {
          const [x, y] = px(lon, lat)
          return (
            <text key={name} x={x} y={y} textAnchor="middle" className="smap-area">
              {name}
            </text>
          )
        })}
        {cities
          .filter((c) => !settings.plants.some((p) => Math.abs(p.lat - c.lat) < 0.05 && Math.abs(p.lon - c.lon) < 0.05))
          .map((c) => {
            const [x, y] = px(c.lon, c.lat)
            return (
              <g key={c.slug} className="smap-city">
                <circle cx={x} cy={y} r={7} />
                <Label x={x} y={y} side={SIDE[c.slug]} gap={16}>
                  {c.name}
                </Label>
              </g>
            )
          })}
        {settings.plants.map((p) => {
          const [x, y] = px(p.lon, p.lat)
          return (
            <g key={p.slug} className="smap-pin">
              <path d={`M${x} ${y} l-14 -30 a16 16 0 1 1 28 0 z`} />
              <circle cx={x} cy={y - 38} r={6} className="smap-pin__dot" />
              <Label x={x} y={y - 38} side={SIDE[p.slug]} gap={26} className="smap-pin__label">
                {p.name}
              </Label>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
