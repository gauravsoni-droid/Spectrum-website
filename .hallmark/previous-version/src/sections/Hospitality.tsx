import { useRef } from 'react'
import { applications, hospitality } from '../content'
import { gsap, MOTION, useSectionMotion } from '../motion'

export default function Hospitality() {
  const ref = useRef<HTMLElement>(null)

  useSectionMotion(ref, (mm) => {
    mm.add(MOTION, () => {
      // The picture moves slower than its frame, and the frame opens from a narrow pane.
      gsap.fromTo('.hosp-img img', { yPercent: -10, scale: 1.15 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hosp-img', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.fromTo('.hosp-img', { clipPath: 'inset(0% 18% 0% 18%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.hosp-img', start: 'top 90%', end: 'top 25%', scrub: true } })
      // Application rows drift in opposite directions with the scroll.
      gsap.utils.toArray<HTMLElement>('.drift').forEach((row, i) => {
        gsap.fromTo(row, { xPercent: i % 2 ? -18 : 0 }, { xPercent: i % 2 ? 0 : -18, ease: 'none', scrollTrigger: { trigger: '.drift-wrap', start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    })
  })

  return (
    <section id="hospitality" ref={ref} className="section !pt-0" aria-labelledby="hosp-title">
      <div className="hosp-img frame h-[78svh] min-h-[480px] w-full !outline-0">
        <img src="/images/hospitality.webp" alt="A resort with glass facades and railings around an infinity pool at blue hour" width={2400} height={1350} loading="lazy" />
      </div>

      <div className="container mt-16 grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="hosp-title">Hospitality solutions</h2>
          <p className="mt-4 text-[length:var(--text-lead)]">{hospitality.title}</p>
          <p className="mt-6 max-w-[48ch] ink-2">{hospitality.text}</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <ul className="grid grid-cols-1 gap-y-3">
            {hospitality.items.map((x) => (
              <li key={x} className="rule-top pt-3 font-medium">{x}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="drift-wrap mt-[var(--section-gap)] overflow-hidden" aria-labelledby="apps-title">
        <h2 id="apps-title" className="container !max-w-none">
          Where our glass goes
        </h2>
        {applications.map((row, i) => (
          <ul key={i} className={`drift mt-4 ${i % 2 ? 'muted' : ''}`}>
            {[...row, ...row].map((w, j) => <li key={j} aria-hidden={j >= row.length || undefined}>{w}</li>)}
          </ul>
        ))}
      </div>
    </section>
  )
}
