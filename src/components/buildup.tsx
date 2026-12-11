import { useRef } from 'react'
import type { Layer } from '../lib/content'
import { gsap, useGsap } from '../lib/motion'

// The exploded build-up: the unit separates into its labelled layers as you scroll, then closes again.
// The markup is the exploded, labelled view, which is what people with reduced motion or no
// scripts see. Only transform and opacity move; the sticky stage never takes over scrolling.

const SPREAD = 0.2 // gap between exploded layers, as a share of the stage width
const CLOSED = 0.028 // gap when the unit is closed

function Pane({ kind }: { kind: Layer['kind'] }) {
  if (kind === 'spacer' || kind === 'gap')
    return (
      <svg viewBox="0 0 360 176" aria-hidden="true">
        <polygon className="bu-gap" points="180,0 360,80 180,160 0,80" />
        <polygon className="bu-spacer" points="180,6 347,80 180,154 13,80" />
      </svg>
    )
  const t = kind === 'interlayer' ? 4 : 12
  return (
    <svg viewBox="0 0 360 176" aria-hidden="true" className={kind === 'interlayer' ? 'bu-inter' : 'bu-glass'}>
      <polygon className="bu-side" points={`0,80 180,160 180,${160 + t} 0,${80 + t}`} />
      <polygon className="bu-side bu-side--dark" points={`180,160 360,80 360,${80 + t} 180,${160 + t}`} />
      <polygon className="bu-top" points="180,0 360,80 180,160 0,80" />
    </svg>
  )
}

export function BuildUp({ layers, name }: { layers: Layer[]; name: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const n = layers.length

  useGsap(ref, (el) => {
    const stage = el.querySelector<HTMLElement>('.bu-stage')!
    const items = gsap.utils.toArray<HTMLElement>('.bu-layer', el)
    const labels = gsap.utils.toArray<HTMLElement>('.bu-label', el)
    const w = () => stage.offsetWidth
    // Closed, the stack sits in the middle of the space the exploded view takes.
    const closed = (i: number) => w() * (i * CLOSED + ((n - 1) * (SPREAD - CLOSED)) / 2)
    const open = (i: number) => w() * i * SPREAD
    // Hide labels while the unit is closed; they appear once the layers separate.
    gsap.set(labels, { opacity: 0, x: -8 })
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 65%', end: 'bottom 85%', scrub: 0.5, invalidateOnRefresh: true },
      defaults: { ease: 'power2.out' },
    })
    tl.fromTo(items, { y: (i) => closed(i) }, { y: (i) => open(i), duration: 1 }, 0)
      .fromTo(labels, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.05 }, 0.65)
      .to({}, { duration: 0.6 })
      .to(labels, { opacity: 0, x: -8, duration: 0.25 }, 1.9)
      .to(items, { y: (i) => closed(i), duration: 1, ease: 'power2.inOut' }, 1.9)
  })

  return (
    <div ref={ref} className="bu-track">
      <figure className="bu-sticky" aria-label={`Layers of ${name.toLowerCase()}, from the outside in`}>
        <div className="bu-stage" style={{ '--n': n } as React.CSSProperties}>
          <ol className="bu-list">
            {layers.map((l, i) => (
              <li key={i} className="bu-layer" style={{ '--i': i } as React.CSSProperties}>
                <Pane kind={l.kind} />
                <span className="bu-label">{l.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </figure>
    </div>
  )
}
