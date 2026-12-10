import { useState } from 'react'

// How ordinary and toughened glass break, side by side. The visitor drags to compare.
// Both patterns are drawn from a fixed seed, so the server and the browser draw the same lines.

const W = 400
const H = 300
const CX = 214
const CY = 136

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const r1 = (v: number) => Math.round(v)

/** Ordinary glass: cracks run out from the impact point, crossed by a few rings, leaving long sharp shards. */
function annealed() {
  const rand = rng(7)
  const radii = [26, 72, 138, 230, 420]
  const rays = 11
  const pts: [number, number][][] = []
  for (let k = 0; k < rays; k++) {
    const base = (k / rays) * Math.PI * 2 + rand() * 0.3
    pts.push(radii.map((r) => {
      const a = base + (rand() - 0.5) * 0.16
      return [r1(CX + Math.cos(a) * r), r1(CY + Math.sin(a) * r)]
    }))
  }
  let d = pts.map((ray) => `M${CX} ${CY}` + ray.map(([x, y]) => `L${x} ${y}`).join('')).join('')
  for (let ring = 0; ring < 3; ring++)
    for (let k = 0; k < rays; k++) {
      if (rand() < 0.3) continue
      const [a, b] = [pts[k][ring], pts[(k + 1) % rays][ring]]
      d += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`
    }
  return d
}

/** Toughened glass: a fine crackle of small, blunt pieces across the whole panel. */
function toughened() {
  const rand = rng(11)
  const s = 13
  const cols = Math.ceil(W / s) + 2
  const rows = Math.ceil(H / s) + 2
  const p = Array.from({ length: rows }, (_, j) => Array.from({ length: cols }, (_, i) => [r1((i - 1) * s + (rand() - 0.5) * s * 0.7), r1((j - 1) * s + (rand() - 0.5) * s * 0.7)]))
  const line = (q: number[][]) => 'M' + q.map(([x, y]) => `${x} ${y}`).join('L')
  return p.map(line).join('') + Array.from({ length: cols }, (_, i) => line(p.map((row) => row[i]))).join('')
}

const ANNEALED = annealed()
const TOUGHENED = toughened()

function Pattern({ d, dense }: { d: string; dense?: boolean }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect className="brk-glass" width={W} height={H} />
      <path className={dense ? 'brk-crack brk-crack--fine' : 'brk-crack'} d={d} />
      <circle className="brk-impact" cx={CX} cy={CY} r="4" />
    </svg>
  )
}

export function BreakSlider() {
  const [split, setSplit] = useState(50)
  return (
    <figure className="brk">
      <div className="brk-frame" style={{ '--split': `${split}%` } as React.CSSProperties}>
        <Pattern d={ANNEALED} />
        <div className="brk-over">
          <Pattern d={TOUGHENED} dense />
        </div>
        <span className="brk-handle" aria-hidden="true" />
        <span className="brk-tag brk-tag--left" aria-hidden="true">
          Ordinary glass
        </span>
        <span className="brk-tag brk-tag--right" aria-hidden="true">
          Toughened glass
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Compare how glass breaks: ordinary glass on the left, toughened glass on the right"
          aria-valuetext={`${split}% ordinary glass shown`}
        />
      </div>
      <figcaption className="small muted">Drag across the panel to compare. Ordinary glass breaks into long, sharp shards; toughened glass breaks into small, blunt pieces.</figcaption>
    </figure>
  )
}
