import { useRef } from 'react'
import { company } from '../content'
import { gsap, MOTION, useSectionMotion } from '../motion'

export default function Hero() {
  const ref = useRef<HTMLElement>(null)

  useSectionMotion(ref, (mm) => {
    mm.add(MOTION, () => {
      // Entrance: the copy settles in once, from a visible default.
      gsap.from('[data-hero-line]', { opacity: 0.4, y: 18, duration: 1.1, ease: 'power3.out', stagger: 0.08 })

      // Signature: pinned, the three planes part at different speeds and the stage closes into one framed pane.
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.hero__stage', start: 'top top', end: '+=90%', scrub: true, pin: true },
      })
      tl.to('.hero__scene', { scale: 1, yPercent: -4 }, 0)
        .fromTo('.hero__near', { y: 0, yPercent: 12 }, { yPercent: 34, scale: 1.08 }, 0)
        .to('.hero__copy', { yPercent: -18, opacity: 0 }, 0)
        .fromTo('.hero__stage', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(7% 5% 7% 5%)' }, 0)
    })
  })

  return (
    <section id="top" ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero__stage">
        <img
          className="hero__plane hero__scene"
          src="/images/hero-scene.webp"
          srcSet="/images/hero-scene-1280.webp 1280w, /images/hero-scene.webp 2400w"
          sizes="100vw"
          width={2400}
          height={1350}
          alt="A glass curtain-wall tower at blue hour above the green hills of Northeast India"
          fetchPriority="high"
        />
        <div className="hero__shade" />
        <div className="container hero__copy">
          <h1 id="hero-title" data-hero-line>{company.tagline}</h1>
          <p className="hero__sub" data-hero-line>{company.promise}.</p>
          <div className="mt-9 flex flex-wrap gap-3" data-hero-line>
            <a className="btn btn--primary" href="#contact">Request a quote</a>
            <a className="btn btn--secondary" href="#products">Explore products</a>
          </div>
        </div>
        <img className="hero__plane hero__near" src="/images/hero-near.webp" width={2400} height={1350} alt="" aria-hidden="true" />
      </div>
    </section>
  )
}
