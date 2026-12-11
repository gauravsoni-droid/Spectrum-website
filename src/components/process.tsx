import { useRef } from 'react'
import { Link } from '../lib/router'
import { gsap, useGsap } from '../lib/motion'
import { ProcessIcon } from './process-icons'

export const STEPS = [
  { name: 'Cutting', text: 'Cut to size.' },
  { name: 'Edging', text: 'Ground and polished.' },
  { name: 'Drilling & cut-outs', text: 'Made before toughening.' },
  { name: 'Washing', text: 'Washed clean.' },
  { name: 'Toughening', text: 'Heated and quenched.' },
  { name: 'Dispatch', text: 'Checked and packed.' },
]

/** The six steps from cutting to dispatch. A line draws along them with the scroll; each step appears as the line reaches it. */
export function Process() {
  const ref = useRef<HTMLElement>(null)
  useGsap(ref, (el) => {
    const steps = el.querySelectorAll('.process__step')
    const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector('.process'), start: 'top 75%', end: 'bottom 55%', scrub: 0.5 } })
    // The line is horizontal on wide screens and vertical on phones; scaling both axes covers either.
    tl.fromTo(el.querySelector('.process__line span'), { scaleX: 0, scaleY: 0 }, { scaleX: 1, scaleY: 1, ease: 'none', duration: 1 }, 0)
    steps.forEach((s, i) => tl.fromTo(s, { opacity: 0.2, y: 12 }, { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out' }, (i / (steps.length - 1)) * 0.92))
  })
  return (
    <section ref={ref} className="section section--night" aria-labelledby="process-title">
      <div className="container">
        <div className="section-head">
          <h2 id="process-title">How our glass is made</h2>
          <p>Six steps from raw sheet to safety glass.</p>
        </div>
        <div className="process">
          <div className="process__line" aria-hidden="true">
            <span />
          </div>
          <ol className="process__steps">
            {STEPS.map((s, i) => (
              <li key={s.name} className="process__step">
                <span className="process__icon">
                  <ProcessIcon step={i} />
                </span>
                <h3>{s.name}</h3>
                <p className="muted small">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-12">
          <Link to="/manufacturing/process" className="link">
            Process and machinery
          </Link>
        </p>
      </div>
    </section>
  )
}
