import { useRef } from 'react'
import { about, facilities, services } from '../content'
import { gsap, MOTION, useSectionMotion } from '../motion'

export default function About() {
  const ref = useRef<HTMLElement>(null)

  useSectionMotion(ref, (mm) => {
    mm.add(MOTION, () => {
      // The statement brightens word by word as it crosses the viewport.
      gsap.fromTo(
        '.statement .w',
        { opacity: 0.22 },
        { opacity: 1, stagger: 0.04, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 45%', scrub: true } },
      )
      // Place names drift against the page, a slow second plane.
      gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
        gsap.fromTo(el, { yPercent: 18 }, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      gsap.from('[data-service]', { opacity: 0, y: 16, stagger: 0.07, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '[data-services]', start: 'top 85%' } })
    })
  })

  return (
    <section id="about" ref={ref} className="section" aria-labelledby="about-title">
      <div className="container">
        <h2 id="about-title" className="visually-hidden">About Spectrum</h2>
        <p className="statement">
          {about.split(' ').map((word, i) => (
            <span key={i} className="w">{word} </span>
          ))}
        </p>

        <div className="mt-[var(--section-gap-s)]">
          <div className="grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-12 sm:grid-cols-2">
            {facilities.map((f) => (
              <article key={f.place} className="rule-top pt-6">
                <p className="fig text-[clamp(3rem,7vw,7.5rem)]" data-drift aria-hidden="true">{f.place}</p>
                <h3 className="mt-6">{f.name}</h3>
                <p className="mt-3 label">Serving</p>
                <p className="mt-1 ink-2">{f.serves.join(', ')}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-[var(--section-gap-s)]" data-services>
          <p className="max-w-[40ch] text-[length:var(--text-lead)]">Enabling us to cater the entire Northeast market.</p>
          <ul className="mt-6 grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-4 sm:grid-cols-2 md:grid-cols-5">
            {services.map((s) => (
              <li key={s} data-service className="rule-top pt-4 font-medium">{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
