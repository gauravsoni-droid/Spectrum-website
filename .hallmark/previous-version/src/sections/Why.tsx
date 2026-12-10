import { useRef } from 'react'
import { reasons } from '../content'
import { gsap, MOTION, useSectionMotion } from '../motion'

export default function Why() {
  const ref = useRef<HTMLElement>(null)

  useSectionMotion(ref, (mm) => {
    mm.add(MOTION, () => {
      // The statement head wipes on from the left as it enters.
      gsap.fromTo('.why-head', { clipPath: 'inset(0% 100% 0% 0%)', x: -24 }, { clipPath: 'inset(0% 0% 0% 0%)', x: 0, ease: 'none', scrollTrigger: { trigger: '.why-head', start: 'top 85%', end: 'top 40%', scrub: true } })
      gsap.from('.reason', { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: '.reasons', start: 'top 80%' } })
    })
  })

  return (
    <section id="why" ref={ref} className="section band" aria-labelledby="why-title">
      <div className="container">
        <h2 id="why-title" className="why-head !max-w-[14ch]" style={{ fontSize: 'var(--text-display)' }}>
          Building the future. Securing every space.
        </h2>
        <p className="mt-6 max-w-[44ch] ink-2 text-[length:var(--text-lead)]">Why choose Spectrum: stronger glass, better safety, beautiful spaces.</p>
        <ul className="reasons mt-20 grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((r) => (
            <li key={r.title} className="reason rule-top pt-5">
              <h3>{r.title}</h3>
              <p className="mt-2 muted">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
