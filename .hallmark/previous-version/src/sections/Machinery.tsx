import { useRef } from 'react'
import { machines } from '../content'
import { gsap, WIDE_MOTION, MOTION, useSectionMotion } from '../motion'

export default function Machinery() {
  const ref = useRef<HTMLElement>(null)

  useSectionMotion(ref, (mm) => {
    // Wide screens: the section pins and the machines travel past horizontally.
    mm.add(WIDE_MOTION, () => {
      const section = ref.current!
      const track = section.querySelector<HTMLElement>('.track')!
      section.classList.add('is-horizontal')
      // How far the track must travel for its last panel to reach the right edge of the content box.
      const distance = () => {
        const box = track.parentElement!
        const cs = getComputedStyle(box)
        return Math.max(0, track.scrollWidth - (box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)))
      }
      const move = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: { trigger: '.machinery__pin', start: 'top top', end: () => '+=' + distance(), scrub: 0.6, pin: true, invalidateOnRefresh: true },
      })
      // Each photograph slides inside its frame against the track: parallax within the pin.
      gsap.utils.toArray<HTMLElement>('.machine img').forEach((img) => {
        gsap.fromTo(img, { xPercent: 8, scale: 1.16 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: img.parentElement!, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } })
      })
      return () => section.classList.remove('is-horizontal')
    })
    // Everywhere else: a plain reveal as each machine arrives.
    mm.add(`${MOTION} and (max-width: 63.99rem)`, () => {
      gsap.utils.toArray<HTMLElement>('.machine').forEach((el) => {
        gsap.from(el, { opacity: 0, y: 24, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } })
      })
    })
  })

  return (
    <section id="machinery" ref={ref} className="band overflow-hidden" aria-labelledby="machinery-title">
      <div className="machinery__pin flex min-h-svh flex-col justify-center py-[var(--section-gap-s)]">
        <div className="container">
          <h2 id="machinery-title" className="max-w-[18ch]">Powered by advanced technology. Manufactured with precision.</h2>
        </div>
        <div className="mt-14 pl-[max(var(--gutter),calc((100vw-var(--container))/2+var(--gutter)))] pr-[var(--gutter)]">
          <div className="track">
            {machines.map((m) => (
              <article key={m.name} className="machine">
                <div className="frame aspect-[4/3]">
                  <img src={m.image} alt={`Illustrative view of a ${m.name.toLowerCase()} in a glass factory`} width={1600} height={1200} loading="lazy" />
                </div>
                <div>
                  <h3 style={{ fontSize: 'var(--text-2xl)', fontWeight: 300, fontStretch: '125%' }}>{m.name}</h3>
                  <p className="mt-3 ink-2">{m.line}</p>
                  <ul className="tick-list mt-8">
                    {m.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
