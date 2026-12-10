import { useRef, useState } from 'react'
import { cities, facilities } from '../content'
import { gsap, MOTION, useSectionMotion } from '../motion'

// Equirectangular projection of the Northeast, corrected for latitude (cos 25.5° ≈ 0.9).
const W = 1000, H = 900
const LON0 = 89.9, LON1 = 95.6, LAT0 = 22.9, LAT1 = 28.0
const px = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W
const py = (lat: number) => ((LAT1 - lat) / (LAT1 - LAT0)) * H

const factoryOf = Object.fromEntries(cities.filter((c) => c.isFactory).map((c) => [c.name, c]))

function route(from: { lat: number; lon: number }, to: { lat: number; lon: number }) {
  const x1 = px(from.lon), y1 = py(from.lat), x2 = px(to.lon), y2 = py(to.lat)
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
  const dx = x2 - x1, dy = y2 - y1
  // A gentle arc: the control point sits off the midpoint, perpendicular to the line.
  return `M${x1},${y1} Q${mx - dy * 0.18},${my + dx * 0.18} ${x2},${y2}`
}

const labelSide: Record<string, 'start' | 'end'> = { Agartala: 'end', Shillong: 'end', Guwahati: 'end', Sonai: 'end' }

export default function Presence() {
  const ref = useRef<HTMLElement>(null)
  const [focus, setFocus] = useState<string | null>(null)

  useSectionMotion(ref, (mm) => {
    mm.add(MOTION, () => {
      gsap.utils.toArray<SVGPathElement>('.route').forEach((path) => {
        const len = path.getTotalLength()
        gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.map', start: 'top 75%', end: 'center 45%', scrub: true } })
      })
      gsap.from('.map .node', { opacity: 0, scale: 0.4, transformOrigin: 'center', duration: 0.6, ease: 'power3.out', stagger: 0.05, scrollTrigger: { trigger: '.map', start: 'top 70%' } })
    })
  })

  return (
    <section id="presence" ref={ref} className="section" aria-labelledby="presence-title">
      <div className="container grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="presence-title">Our reach across Northeast India</h2>
          <div className="mt-12">
            {facilities.map((f) => (
              <button
                key={f.place}
                className="facility-btn"
                aria-pressed={focus === f.place}
                onClick={() => setFocus((cur) => (cur === f.place ? null : f.place))}
                onPointerEnter={() => setFocus(f.place)}
                onPointerLeave={() => setFocus(null)}
              >
                <h3>{f.name}</h3>
                <span className="mt-1 block muted">{f.serves.length} {f.place === 'Sonai' ? 'regions' : 'states'} served</span>
              </button>
            ))}
          </div>
          <div className="mt-10 rule-top pt-5">
            <p className="label">Strong distribution network covering</p>
            <p className="mt-2 ink-2">Guwahati, Aizawl, Agartala, Imphal, Shillong, Dibrugarh, Itanagar and beyond.</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <svg className="map" viewBox={`-150 -30 ${W + 300} ${H + 60}`} role="img" aria-labelledby="map-title map-desc" data-focus={focus ?? undefined}>
            <title id="map-title">Spectrum’s factories and distribution network</title>
            <desc id="map-desc">Routes run from the Guwahati factory to Shillong, Itanagar and Dibrugarh, and from the Sonai factory to Imphal, Aizawl and Agartala.</desc>
            {[24, 25, 26, 27].map((lat) => (
              <g key={lat}>
                <line className="grat" x1={0} x2={W} y1={py(lat)} y2={py(lat)} />
                <text className="grat-label" x={-34} y={py(lat) + 4}>{lat}°N</text>
              </g>
            ))}
            {[91, 92, 93, 94, 95].map((lon) => (
              <g key={lon}>
                <line className="grat" y1={0} y2={H} x1={px(lon)} x2={px(lon)} />
                <text className="grat-label" x={px(lon) - 14} y={H + 18}>{lon}°E</text>
              </g>
            ))}
            {cities.filter((c) => c.factory).map((c) => (
              <path key={c.name} className="route" data-from={c.factory} d={route(factoryOf[c.factory!], c)} />
            ))}
            {cities.map((c) => {
              const x = px(c.lon), y = py(c.lat)
              const end = labelSide[c.name] === 'end'
              return (
                <g key={c.name} className="node">
                  {c.isFactory
                    ? <rect className="factory" x={x - 13} y={y - 13} width={26} height={26} />
                    : <circle className="city" cx={x} cy={y} r={8} />}
                  <text x={end ? x - 24 : x + 24} y={y + 9} textAnchor={end ? 'end' : 'start'} style={c.isFactory ? { fontWeight: 600, fill: 'var(--color-ink)' } : undefined}>
                    {c.isFactory ? `${c.name} factory` : c.name}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>
    </section>
  )
}
