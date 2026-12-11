import { useEffect, useState } from 'react'
import { Link } from '../lib/router'
import { applications, clients, projects, settings } from '../lib/content'
import { useCountUp } from '../lib/motion'
import { FamilyCards, Img } from '../components/ui'
import { QuoteSection } from '../components/quote-section'
import { Process } from '../components/process'
import '../styles/home.css'

function Hero() {
  // The video only loads on a fast connection; everyone else keeps the still photograph.
  const [video, setVideo] = useState(false)
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const slow = c && (c.saveData || (c.effectiveType && c.effectiveType !== '4g'))
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (settings.heroVideo && !slow && !still) setVideo(true)
  }, [])

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <Img src={settings.heroImage} alt={settings.heroAlt} eager sizes="100vw" />
        {video && <video src={settings.heroVideo} poster={settings.heroImage} autoPlay muted loop playsInline aria-hidden="true" />}
      </div>
      <div className="hero__shade" />
      <div className="container hero__copy">
        <h1 id="hero-title" className="hero-line sweep">
          Glass and aluminium, made in the Northeast.
        </h1>
        <p className="hero__sub hero-line" style={{ '--i': 1 } as React.CSSProperties}>
          Safety glass from two Assam plants, and the aluminium it goes into.
        </p>
        <div className="hero__actions hero-line" style={{ '--i': 2 } as React.CSSProperties}>
          <Link to="/quote" className="btn btn--primary">
            Get a quote
          </Link>
          <Link to="/glass" className="btn btn--ghost">
            View products
          </Link>
        </div>
      </div>
    </section>
  )
}

function Figure({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [ref, shown] = useCountUp(value, decimals)
  return <span ref={ref}>{shown}</span>
}

function Why() {
  return (
    <section className="section" aria-labelledby="why-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <h2 id="why-title">Why builders choose Spectrum</h2>
        </div>
        <ul className="why" data-stagger>
          <li data-reveal>
            <p className="why__fig figure">
              <Figure value={1} /> group
            </p>
            <h3>Glass and frames together</h3>
            <p className="muted">{settings.matrixName} frames and Spectrum glass, one supplier.</p>
          </li>
          <li data-reveal>
            <p className="why__fig figure">
              <Figure value={2.8} decimals={1} /> x <Figure value={5.0} decimals={1} /> m
            </p>
            <h3>Large facade panels</h3>
            <p className="muted">Toughened locally on our Pathsala furnace.</p>
          </li>
          <li data-reveal>
            <p className="why__fig figure">
              <Figure value={2} /> plants
            </p>
            <h3>Closer to your site</h3>
            <p className="muted">Faster delivery and lower freight across the Northeast.</p>
          </li>
        </ul>
      </div>
    </section>
  )
}

function ApplicationsStrip() {
  return (
    <section className="section" aria-labelledby="apps-title">
      <div className="container">
        <div className="section-head flex flex-wrap items-end justify-between gap-6" data-reveal>
          <div className="grid gap-3">
            <h2 id="apps-title">Where our glass goes</h2>
            <p>See which glass suits each part of a building, and why.</p>
          </div>
          <Link to="/applications" className="link">
            All applications
          </Link>
        </div>
      </div>
      <ul className="apps-strip" data-stagger>
        {applications
          .filter((a) => a.slug !== 'canopies')
          .map((a) => (
            <li key={a.slug} className="card app-tile" data-reveal>
              <div className="card__media">
                <Img src={a.image} alt={a.alt} sizes="(min-width: 64rem) 320px, 70vw" />
              </div>
              <Link to={`/applications/${a.slug}`} className="card__title">
                {a.name}
              </Link>
            </li>
          ))}
      </ul>
    </section>
  )
}

function FeaturedProjects() {
  if (!projects.length) return null
  return (
    <section className="section section--tint" aria-labelledby="projects-title">
      <div className="container">
        <div className="section-head flex flex-wrap items-end justify-between gap-6" data-reveal>
          <h2 id="projects-title">Featured projects</h2>
          <Link to="/projects" className="link">
            All projects
          </Link>
        </div>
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

function AluminiumBand() {
  return (
    <section className="section" aria-labelledby="alu-title">
      <div className="container alu-band">
        <div className="alu-band__media" data-reveal>
          <Img src="/images/alu-windows.webp" alt="An aluminium sliding window frame with clear glass" sizes="(min-width: 64rem) 640px, 100vw" />
        </div>
        <div className="grid gap-6 content-center" data-reveal>
          {settings.matrixLogo ? <img src={settings.matrixLogo} alt={settings.matrixName} className="h-12 w-auto" /> : <p className="alu-band__brand">{settings.matrixName}</p>}
          <h2 id="alu-title">Aluminium doors, windows and facades</h2>
          <p className="muted max-w-[46ch]">Our sister brand makes sliding and casement windows, sliding, hinged and slim-profile doors, partitions, curtain walling and shopfronts, glazed with our own glass.</p>
          <p>
            <Link to="/aluminium" className="btn btn--quiet">
              Explore {settings.matrixName}
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}

function Clients() {
  if (!clients.length) return null
  return (
    <section className="section section--tint" aria-labelledby="clients-title">
      <div className="container">
        <h2 id="clients-title" className="mb-10">
          Clients and partners
        </h2>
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
      <section className="section" aria-labelledby="families-title">
        <div className="container">
          <div className="section-head flex flex-wrap items-end justify-between gap-6" data-reveal>
            <div className="grid gap-3">
              <h2 id="families-title">Our products</h2>
              <p>Six families of glass and aluminium, all processed in Assam.</p>
            </div>
            <Link to="/find-your-glass" className="link">
              Help me choose
            </Link>
          </div>
          <FamilyCards />
        </div>
      </section>
      <Why />
      <Process />
      <ApplicationsStrip />
      <FeaturedProjects />
      <AluminiumBand />
      <Clients />
      <QuoteSection pageName="Home" />
    </>
  )
}
