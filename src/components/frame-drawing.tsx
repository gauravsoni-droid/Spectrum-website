import { useRef } from 'react'
import { gsap, useGsap } from '../lib/motion'
import type { AluminiumSystem } from '../lib/content'

// A line drawing of the frame draws itself, then the sash opens and closes. Plays once, 1.5s.
// Without motion (or without scripts) the finished drawing simply shows.

const Line = (p: { x: number; y: number; w: number; h: number; className?: string }) => (
  <rect className={`fd-line ${p.className ?? ''}`} x={p.x} y={p.y} width={p.w} height={p.h} pathLength={1} />
)

function Sliding() {
  return (
    <>
      <Line x={20} y={20} w={360} h={260} />
      <g className="fd-fixed">
        <Line x={34} y={34} w={172} h={232} className="fd-pane" />
      </g>
      <g className="fd-sash">
        <Line x={194} y={34} w={172} h={232} className="fd-pane" />
        <line className="fd-line" x1={206} y1={140} x2={206} y2={170} pathLength={1} />
      </g>
    </>
  )
}

function Casement() {
  return (
    <>
      <Line x={20} y={20} w={360} h={260} />
      <g className="fd-sash" data-swing>
        <Line x={34} y={34} w={332} h={232} className="fd-pane" />
        <line className="fd-line" x1={350} y1={135} x2={350} y2={170} pathLength={1} />
      </g>
    </>
  )
}

function Door() {
  return (
    <>
      <Line x={110} y={10} w={180} h={290} />
      <g className="fd-sash" data-swing>
        <Line x={122} y={22} w={156} h={278} className="fd-pane" />
        <line className="fd-line" x1={262} y1={150} x2={262} y2={185} pathLength={1} />
      </g>
    </>
  )
}

function Facade() {
  const cols = [20, 115, 210, 305]
  const rows = [20, 110, 200]
  return (
    <>
      {cols.map((x) => rows.map((y) => <Line key={`${x}-${y}`} x={x} y={y} w={95} h={90} className={x === 210 && y === 110 ? '' : 'fd-pane'} />))}
      <g className="fd-sash" data-vent>
        <Line x={216} y={116} w={83} h={78} className="fd-pane" />
      </g>
    </>
  )
}

const KINDS = { sliding: Sliding, casement: Casement, door: Door, facade: Facade }

export function FrameDrawing({ kind, label }: { kind: NonNullable<AluminiumSystem['drawing']>; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const Kind = KINDS[kind]

  useGsap(ref, (el) => {
    const lines = el.querySelectorAll('.fd-line')
    const sash = el.querySelector('.fd-sash')
    const open =
      kind === 'sliding'
        ? { x: -150 }
        : kind === 'facade'
          ? { scaleY: 0.82, transformOrigin: '50% 0%' }
          : { scaleX: 0.35, transformOrigin: '0% 50%' }
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%', once: true } })
    // immediateRender false: the drawing stays visible until the trigger fires (nothing waits for a scroll)
    tl.fromTo(lines, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out', stagger: 0.02, immediateRender: false })
      .to(sash, { ...open, duration: 0.35, ease: 'power2.out' })
      .to(sash, { x: 0, scaleX: 1, scaleY: 1, duration: 0.35, ease: 'power2.out' })
    gsap.set(lines, { strokeDasharray: 1 })
  }, [kind])

  return (
    <div ref={ref} className="frame-drawing">
      <svg viewBox="0 0 400 310" role="img" aria-label={label}>
        <Kind />
      </svg>
    </div>
  )
}
