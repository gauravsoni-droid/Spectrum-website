import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { Link } from '../lib/router'
import { applications, clients, families, familyHref, findProduct, projects, settings } from '../lib/content'
import { gsap, reducedMotion, useGsap } from '../lib/motion'
import { Img, MatrixMark } from '../components/ui'
import { Process } from '../components/process'
import { QuoteSection } from '../components/quote-section'

// The home page after https://fluid.glass/ (section by section), with Spectrum's own content.

/**
 * Video only on a fast connection and without reduced motion; everyone else keeps the still.
 * The second value goes to play().catch: when the browser refuses to play (iOS Low Power Mode blocks
 * even muted autoplay and draws a play button over the poster), the video is removed and the still stays.
 */
function useVideoOk() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const slow = c && (c.saveData || (c.effectiveType && c.effectiveType !== '4g'))
    if (!slow && !reducedMotion()) setOk(true)
  }, [])
  const blocked = useCallback((e: Error) => { if (e.name === 'NotAllowedError') setOk(false) }, [])
  return [ok, blocked] as const
}

/** True once the element comes within a screen of the viewport, so below-the-fold video loads late. */
function useNear(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref])
  return near
}

/** Section opening: a hairline that draws in, a "• label" on the left, the heading and actions on the right. */
function Head({ label, id, title, children }: { label: string; id: string; title: string; children?: ReactNode }) {
  return (
    <div className="fhead">
      <div className="rule-line fhead__rule" data-draw />
      <p className="eyebrow">{label}</p>
      <div className="fhead__body">
        <h2 id={id}>{title}</h2>
        {children}
      </div>
    </div>
  )
}

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const film = useRef<HTMLVideoElement>(null)
  const [videoOk, blocked] = useVideoOk()
  const video = videoOk && !!settings.heroVideo
  useEffect(() => { if (video) film.current?.play().catch(blocked) }, [video, blocked])
  // Portrait screens (phones, upright tablets) get the 9:16 cut. `video` is only true after hydration, so reading
  // the window here is safe, and the landscape file is never fetched first.
  const portrait = video && matchMedia('(orientation: portrait)').matches && !!settings.heroVideoPortrait
  useGsap(ref, (el) => {
    gsap.to(el.querySelector('.hh__media'), { yPercent: 28, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
  })

  return (
    <section ref={ref} className="hh on-night" aria-labelledby="hero-title">
      <div className="hh__media">
        <picture>
          {settings.heroImagePortrait && <source media="(orientation: portrait)" srcSet={settings.heroImagePortrait} />}
          <Img src={settings.heroImage} alt={settings.heroAlt} eager sizes="100vw" />
        </picture>
        {video && <video ref={film} src={portrait ? settings.heroVideoPortrait : settings.heroVideo} poster={portrait ? settings.heroImagePortrait : settings.heroImage} autoPlay muted loop playsInline aria-hidden="true" />}
      </div>
      <div className="container hh__title">
        <h1 id="hero-title">Safety glass for those who build the Northeast.</h1>
      </div>
      <div className="container hh__intro">
        <div className="rule-line" data-draw />
        <p className="eyebrow">Glass specialists</p>
        <div className="hh__intro-body">
          <p>
            Toughened, laminated and insulating glass, processed at two plants in Assam, with {settings.matrixName} frames from the same group.
          </p>
          <Link to="/glass" className="btn btn--light">
            View products
          </Link>
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="section" aria-labelledby="about-title">
      <div className="container statement">
        <p className="eyebrow">About Spectrum</p>
        <h2 id="about-title">One group for the glass and the frame, processed close to your site.</h2>
        <Link to="/company" className="btn btn--primary">
          Who we are
        </Link>
      </div>
      <ul className="container why" data-stagger>
        <li data-reveal>
          <div className="rule-line" data-draw />
          <p className="why__fig figure">1 group</p>
          <h3>Glass and frames together</h3>
          <p className="muted">{settings.matrixName} frames and Spectrum glass, from one supplier.</p>
        </li>
        <li data-reveal>
          <div className="rule-line" data-draw />
          <p className="why__fig figure">2.8 × 5.0 m</p>
          <h3>Large facade panels</h3>
          <p className="muted">Toughened locally on our Pathsala furnace.</p>
        </li>
        <li data-reveal>
          <div className="rule-line" data-draw />
          <p className="why__fig figure">2 plants</p>
          <h3>Closer to your site</h3>
          <p className="muted">Faster delivery and lower freight across the Northeast.</p>
        </li>
      </ul>
    </section>
  )
}

// Each card drifts at its own speed, as on Fluid Glass's collection.
const DRIFT = [0.04, 0.12, -0.03, 0.16, 0.08, -0.05]

function Collection() {
  return (
    <section className="section" aria-labelledby="collection-title">
      <div className="container">
        <div className="rule-line" data-draw />
        <p className="eyebrow mt-5">Product collection</p>
        <h2 id="collection-title" className="visually-hidden">
          Product collection
        </h2>
        <div className="coll">
          <div className="coll__text" data-reveal>
            <p>
              Our <strong>product collection</strong>: six families of glass and aluminium, all processed in Assam.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link to="/glass" className="btn btn--primary">
                Product overview
              </Link>
              <Link to="/find-your-glass" className="link">
                Help me choose
              </Link>
            </div>
          </div>
          {families.map((f, i) => (
            <Link key={f.slug} to={familyHref(f)} className="coll__item" style={{ '--n': i } as CSSProperties} data-speed={DRIFT[i % DRIFT.length]}>
              <Img src={f.image} alt={f.alt} sizes="(min-width: 64rem) 300px, 50vw" />
              <span>{f.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/**
 * Fluid Glass's showroom banner, for our plants. On wide screens the section pins for one screen of scrolling while the
 * film grows from 55% to full screen and dims from 70% to 30% (so the text over it stays readable), the two text
 * columns ease out to the edges and a hairline draws across above them. Phones get Fluid's simple stack instead:
 * heading, film in a frame, locations.
 * The film flies from a map of Assam down to a plant, so it starts again from the map each time the section comes into view.
 */
function Plants() {
  const ref = useRef<HTMLElement>(null)
  const film = useRef<HTMLVideoElement>(null)
  const near = useNear(ref)
  const [video, blocked] = useVideoOk()
  const [src, setSrc] = useState('/video/plants-1920.mp4')
  useEffect(() => {
    if (innerWidth < 768) setSrc('/video/plants-960.mp4')
  }, [])
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 64rem)', () => {
      const shift = () => 6.5 * Math.min(16, Math.max(10, innerWidth * 0.00625)) // 6.5 × --u, as on Fluid
      gsap
        .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el.querySelector('.sr__sticky'), start: 'top top', end: '+=100%', scrub: true, invalidateOnRefresh: true } })
        .fromTo(el.querySelector('.sr__media'), { scale: 0.55, opacity: 0.7 }, { scale: 1, opacity: 0.3 }, 0)
        .fromTo(el.querySelector('.sr__head'), { x: shift }, { x: 0 }, 0)
        .fromTo(el.querySelector('.sr__side'), { x: () => -shift() }, { x: 0 }, 0)
        .fromTo(el.querySelector('.sr__rule'), { scaleX: 0 }, { scaleX: 1 }, 0)
    })
    return () => mm.revert()
  }, [])
  useEffect(() => {
    const el = ref.current
    if (!el || !video) return
    const io = new IntersectionObserver(([e]) => {
      const v = film.current
      if (!v) return
      if (e.isIntersecting) {
        v.currentTime = 0
        v.play().catch(blocked)
      } else v.pause()
    }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [video, near, blocked])
  return (
    <section ref={ref} className="sr on-night" aria-labelledby="plants-title">
      <div className="container sr__top">
        <p className="eyebrow">Our plants</p>
      </div>
      <div className="sr__sticky">
        <div className="container sr__copy">
          <div className="sr__rule" />
          <div className="sr__head">
            <h2 id="plants-title">Two plants in Assam, close to the sites we supply.</h2>
          </div>
          <div className="sr__media">
            <Img src="/images/plants-map.webp" alt="Map of Assam with the Pathsala and Sonai plants marked" sizes="100vw" />
            {video && near && <video ref={film} src={src} poster="/images/plants-map.webp" muted loop playsInline preload="auto" aria-hidden="true" />}
          </div>
          <div className="sr__side">
            <p className="sr__label">Locations</p>
            <ul>
              {settings.plants.map((p) => (
                <li key={p.slug}>
                  {p.name}, {p.place}
                </li>
              ))}
            </ul>
            <Link to="/manufacturing" className="btn btn--light">
              Manufacturing
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function Applications() {
  const productNames = (slugs: string[]) => [...new Set(slugs.map((s) => findProduct(s)?.name).filter((n) => n !== undefined))]
  return (
    <section className="section" aria-labelledby="apps-title">
      <div className="container">
        <Head label="Where our glass goes" id="apps-title" title="Each part of a building asks something different of its glass.">
          <p>
            <Link to="/applications" className="btn btn--primary">
              Click here for all applications
            </Link>
          </p>
        </Head>
        <ul className="arows">
          {applications.map((a) => (
            <li key={a.slug}>
              <div className="rule-line" data-draw />
              <Link to={`/applications/${a.slug}`} className="arow">
                <span className="arow__name">{a.name}</span>
                <ul className="pills" aria-label={`Recommended for ${a.name.toLowerCase()}`}>
                  {productNames(a.recommended.map((r) => r.product)).map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
                <span className="arow__img" aria-hidden="true">
                  <Img src={a.image} alt="" sizes="200px" />
                </span>
                <span className="arow__go" aria-hidden="true">
                  ↳
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function FeaturedProjects() {
  if (!projects.length) return null
  return (
    <section className="section" aria-labelledby="projects-title">
      <div className="container">
        <Head label="Featured projects" id="projects-title" title="Our glass at work across the Northeast.">
          <p>
            <Link to="/projects" className="btn btn--primary">
              View projects
            </Link>
          </p>
        </Head>
        <ul className="grid-cards list-none p-0 m-0" data-stagger>
          {projects.slice(0, 6).map((p) => (
            <li key={p.slug} className="card" data-reveal>
              <div className="card__media">
                <Img src={p.images[0]} alt={p.alt} sizes="(min-width: 64rem) 400px, 100vw" />
              </div>
              <Link to={`/projects/${p.slug}`} className="card__title">
                {p.name}
              </Link>
              <p>{p.city}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Fluid Glass's pair of photographs moving against each other, for the aluminium range. */
function Aluminium() {
  return (
    <section className="section" aria-labelledby="alu-title">
      <div className="container">
        <Head label={settings.matrixName} id="alu-title" title="Aluminium doors, windows and facades.">
          <MatrixMark />
          <p className="muted max-w-[46ch]">
            Our sister brand makes sliding and casement windows, sliding, hinged and slim-profile doors, partitions, curtain walling and shopfronts, glazed with our own glass.
          </p>
          <p>
            <Link to="/aluminium" className="btn btn--primary">
              Explore {settings.matrixName}
            </Link>
          </p>
        </Head>
        <div className="duo">
          <div className="duo__a" data-speed="0.1">
            <Img src="/images/alu-windows.webp" alt="An aluminium sliding window frame with clear glass" sizes="(min-width: 64rem) 400px, 50vw" />
          </div>
          <div className="duo__b" data-speed="-0.06">
            <Img src="/images/alu-facades.webp" alt="Aluminium curtain wall framing on a glazed building" sizes="(min-width: 64rem) 640px, 50vw" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Clients() {
  if (!clients.length) return null
  return (
    <section className="section" aria-labelledby="clients-title">
      <div className="container">
        <Head label="Clients and partners" id="clients-title" title="Trusted on sites across the Northeast." />
        <ul className="clients">
          {clients.map((c) => (
            <li key={c.name}>
              <img src={c.image} alt={c.name} loading="lazy" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Home() {
  return (
    <>
      <Hero />
      <About />
      <Collection />
      <Plants />
      <Process />
      <Applications />
      <FeaturedProjects />
      <Aluminium />
      <Clients />
      <QuoteSection pageName="Home" />
    </>
  )
}
