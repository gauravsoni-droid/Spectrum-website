import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from '../lib/router'
import { phoneHref, settings } from '../lib/content'
import { playMotion, reducedMotion } from '../lib/motion'
import { Img } from '../components/ui'
import { EnquiryForm, appointmentFields } from '../components/forms'
import { Arrow, DoubleGlazing, Laminated, StageView, useStage } from '../components/glass-stages'
import { AutoDoors, DressingRoom, InteriorSystems, Model, Steps, Switchable, useModels } from '../components/product-bands'

// The home page from the client prototype (spectrum-homepage-prototype-standalone.html), band by band.
// Styles: home.css, scoped under .home. The intro runs before React (index.html, public/intro.js).

const Go = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M2 2l8 8M4 10h6V4" />
  </svg>
)

/** Devices with animations switched off get a still page and this button to play them anyway (prototype's .motion-note). */
function MotionNote() {
  const [show, setShow] = useState(false)
  useEffect(() => setShow(reducedMotion()), [])
  if (!show) return null
  return (
    <p className="motion-note">
      Animations are turned off on this device.
      <button
        type="button"
        onClick={() => {
          setShow(false)
          ;(window as { playIntro?: () => void }).playIntro?.() // index.html
          playMotion()
        }}
      >
        Play animations
      </button>
    </p>
  )
}

/** Band 1. A photo of a glass tower fills the band behind the copy; phones get a tall cut of it. */
function Hero() {
  return (
    <section className="hero on-night" aria-labelledby="hero-title">
      <picture className="hero-photo">
        <source media="(max-width: 56.25rem) and (orientation: portrait)" srcSet="/images/hero-tower-portrait.webp" />
        <img src="/images/hero-tower.webp" alt="A curved glass tower at dusk" fetchPriority="high" />
      </picture>
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="label rv">Glass specialists, Assam</span>
          <h1 id="hero-title">Safety glass for those who build the Northeast.</h1>
          <p className="lede rv">We make our own glass and our own aluminium. One-stop solution for all your needs: doors, windows, facades and interiors.</p>
          <div className="cta-row rv">
            <a className="btn light" href="#glass">
              <Arrow />
              View the glass
            </a>
            <a className="btn line" href="#visit">
              Book an appointment
            </a>
          </div>
          <MotionNote />
        </div>
      </div>
    </section>
  )
}

/** Band 2. The two brands, equal weight, each panel one link. */
function Houses() {
  return (
    <section className="houses" aria-label="Our two brands">
      <Link to="/glass" className="house house-glass">
        <span className="house-art" aria-hidden="true">
          <svg viewBox="0 0 300 260" fill="none">
            <g stroke="#2f6157" strokeWidth="1.2">
              <rect x="40" y="30" width="150" height="200" fill="rgba(156,201,186,.28)" />
              <rect x="85" y="55" width="150" height="200" fill="rgba(156,201,186,.22)" />
              <rect x="130" y="15" width="150" height="200" fill="rgba(156,201,186,.16)" />
            </g>
          </svg>
        </span>
        <span className="label">Glass</span>
        {/* the top bar's logo (logo-horizontal), matching the Matrix logo opposite */}
        <span className="house-name">
          <img src="/brand/logo-horizontal.webp" alt="Spectrum Safety Glass" width={696} height={168} decoding="async" />
        </span>
        <span className="house-foot">
          <span className="house-list">
            Toughened · Laminated
            <br />
            Insulating · Switchable
          </span>
          <span className="go">
            See the glass <Go />
          </span>
        </span>
      </Link>
      <Link to="/aluminium" className="house house-mx">
        <span className="house-art" aria-hidden="true">
          <svg viewBox="0 0 300 260" fill="none" stroke="#c9ae80" strokeWidth="1.3">
            <path d="M60 30h180v200H60z" />
            <path d="M78 48h144v164H78z" />
            <path d="M150 48v164" />
            <path d="M60 30l18 18M240 30l-18 18M60 230l18-18M240 230l-18-18" />
            <path d="M140 118v26M160 118v26" strokeWidth="3" />
          </svg>
        </span>
        <span className="label">Aluminium</span>
        {/* the client's silver and orange logo, for dark grounds (trimmed from Matrix-Aluminium-Metallic-Logo.png) */}
        <span className="house-name">
          <img src="/brand/matrix-logo-dark.webp" alt={settings.matrixName} width={960} height={230} decoding="async" />
        </span>
        <span className="house-foot">
          <span className="house-list">
            Doors · Windows
            <br />
            Facades · Interiors
          </span>
          <span className="go">
            See the aluminium <Go />
          </span>
        </span>
      </Link>
    </section>
  )
}

const RANGE: { name: string; tag?: string; to: string; text: string; image: string; alt: string }[] = [
  { name: 'Laminated glass', tag: 'Flagship', to: '/glass/laminated', image: '/images/fam-laminated.webp', alt: 'The edge of a laminated glass panel showing the interlayer between two panes', text: 'Our most important product. PVB and EVA interlayers, bonded on our fully automatic 3 × 6 m LNBF line with autoclave.' },
  { name: 'Toughened glass', to: '/glass/toughened', image: '/images/fam-toughened.webp', alt: 'Close view of the polished edge of a toughened glass panel', text: 'Four to five times stronger than ordinary glass. Panels up to 2.8 × 5.0 m.' },
  { name: 'Insulating glass', to: '/glass/insulating', image: '/images/fam-insulating.webp', alt: 'The corner of a double-glazed unit showing two panes and the spacer between them', text: 'Double-glazed units that keep heat and noise out. See what they do.' },
  { name: 'Decorative glass', to: '/glass/decorative', image: '/images/fam-decorative.webp', alt: 'A sandblasted glass panel with clear and frosted stripes', text: 'Frosted and sandblasted finishes, with holes, cut-outs and edges made to drawing.' },
  { name: 'Switchable glass', tag: 'New', to: '/glass/laminated/switchable-glass', image: '/images/fam-switchable.webp', alt: 'A switchable glass pane, half clear and half frosted', text: 'Clear to private at the touch of a switch.' },
]

/** Band 3. The capability figures, then the five lines of glass, each with its photo. */
function GlassRange() {
  return (
    <section className="band" id="glass" aria-labelledby="glass-title">
      <div className="container">
        <div className="range-head">
          <div>
            <span className="label rv">The glass</span>
            <h2 id="glass-title">Five kinds of glass. One standard of work.</h2>
          </div>
          <p className="lede rv">Each is cut, edged and drilled to your drawing at our own plants, then processed and delivered across the Northeast.</p>
        </div>
        <dl className="facts rv">
          <div className="lead">
            <dt>Laminating line with autoclave</dt>
            <dd className="fig">3 × 6 m</dd>
            <dd className="note">
              <strong>One of the largest laminating lines in the Northeast.</strong> A fully automatic LNBF line with autoclave, for panels up to 3 × 6 m.
            </dd>
          </div>
          <div>
            <dt>Toughening furnace</dt>
            <dd className="fig">2.8 × 5.0 m</dd>
            <dd className="note">Large facade panels, toughened at Pathsala.</dd>
          </div>
          <div>
            <dt>Plants in Assam</dt>
            <dd className="fig">2</dd>
            <dd className="note">Sonai, near Silchar, and Pathsala, near Guwahati.</dd>
          </div>
        </dl>
        <div className="rows">
          {RANGE.map((r, i) => (
            <Link key={r.name} to={r.to} className="row rv" style={{ '--d': `${i * 40}ms` } as CSSProperties}>
              <h3>
                {r.name} {r.tag && <span className="new">{r.tag}</span>}
              </h3>
              <span className="shot">
                <Img src={r.image} alt={r.alt} sizes="200px" />
              </span>
              <p>{r.text}</p>
              <span className="go">
                <Go />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Band 6. New: switchable glass, then automatic sliding doors, both our own 3D scenes. */
function Fresh() {
  return (
    <section className="band fresh" id="switchable" aria-label="New: switchable glass and automatic sliding doors">
      <div className="container">
        <Switchable />
        <AutoDoors />
      </div>
    </section>
  )
}

const MX_RANGES = [
  { name: 'Doors', to: '/aluminium/doors', text: 'Sliding, hinged and slim-profile doors, glazed with our own glass.' },
  { name: 'Windows', to: '/aluminium/windows', text: 'Sliding and casement windows, glazed with our double-glazed units for a quieter, cooler room.' },
  { name: 'Facades', to: '/aluminium/facades', text: 'Curtain walling and shopfronts, in our profiles and our glass.' },
  { name: 'Interiors', to: '/aluminium/interior-doors', text: 'Doors, partitions, showers, wardrobes and dressing rooms.' },
]

const loadShop = () => import('../components/shopfront')

const SF_STEPS = [
  ['Frame', 'Matrix aluminium profiles go up first.'],
  ['Glass', 'Toughened or laminated panels from our plants are set in.'],
  ['Doors', 'The door leaves are hung and fitted with hardware.'],
  ['Open', 'Lights on. Frame and glass came from one company.'],
]

/**
 * Band 7. Matrix Aluminium in its own graphite world (Syncopate headings, silver logo): the four ranges, a shopfront
 * that is built and opened in four steps, and the interior systems, ending in a dressing room that lights up system by
 * system. The shopfront and the dressing room are our own 3D scenes, driven by their step buttons.
 */
function Matrix() {
  const band = useRef<HTMLElement>(null)
  const shop = useStage(loadShop)
  useModels(band)
  return (
    <section ref={band} className="band mx" id="aluminium" aria-labelledby="mx-title">
      <div className="container">
        <div className="mx-lockup rv">
          {/* the client's silver and orange logo for dark grounds, in place of the prototype's drawn lockup */}
          <img src="/brand/matrix-logo-dark.webp" alt={settings.matrixName} width={960} height={230} loading="lazy" decoding="async" />
        </div>
        <div className="mx-head">
          <h2 id="mx-title">Doors, windows, facades and interiors. One source.</h2>
          <div className="mx-side">
            <p className="lede rv">We make the glass at Spectrum and the aluminium profiles at Matrix. You get the complete solution from one group, and one company answers for it.</p>
            <Link to="/aluminium" className="btn gold rv">
              <Arrow />
              Explore Matrix Aluminium
            </Link>
          </div>
        </div>
        <div className="mx-grid">
          {MX_RANGES.map((m, i) => (
            <Link key={m.name} to={m.to} className="mx-card rv" style={{ '--d': `${i * 120}ms` } as CSSProperties}>
              <Model still={`range-${m.name.toLowerCase()}`} alt={m.name} />
              <h3>
                {m.name} <Go />
              </h3>
              <p>{m.text}</p>
            </Link>
          ))}
        </div>
        <div className="mx-also rv">
          <span>Glass and aluminium profiles, both made in-house</span>
          <span>Shopfronts and interiors, in detail below</span>
        </div>

        <article ref={shop.band} className="mx-feature" id="sfBlock">
          <StageView
            on={shop}
            still="shopfront"
            note="Frame detail enlarged"
            label="A shopfront being built, in 3D. Two fitters put up the aluminium frame, carry in the glass and hang the doors on floor pivots. An enlarged cut through the frame shows the hollow profile, the rubber gaskets and the bead that hold the glass. At dusk the lights come on in a cloth shop and a customer walks in."
          />
          <div className="mx-feature-copy">
            <span className="label rv">Shopfronts</span>
            <h3 className="mx-h" data-split>
              A shopfront, from bare opening to open doors.
            </h3>
            <p className="lede rv">Our aluminium profiles and our own glass, supplied together for stores and showrooms.</p>
            <Steps on={shop} steps={SF_STEPS} />
            <Link to="/quote?product=Aluminium%20shopfront&family=aluminium" className="btn gold rv">
              <Arrow />
              Ask about shopfronts
            </Link>
          </div>
        </article>

        <div className="mx-int">
          <div className="mx-int-head">
            <div>
              <span className="label rv">Interior solutions</span>
              <h3 className="mx-h" data-split>
                Interiors, framed in aluminium.
              </h3>
            </div>
            <p className="lede rv">Slim aluminium systems with our own glass, for every room. Doors, partitions, showers, wardrobes and dressing rooms: we make all of them.</p>
          </div>

          <div className="mx-sub rv">
            <h4>Doors, partitions and showers</h4>
            <span>Six systems</span>
          </div>
          <InteriorSystems />
          <Link to="/aluminium/interior-doors" className="btn gold mx-more rv">
            <Arrow />
            See interior doors and partitions
          </Link>

          <div className="mx-sub rv">
            <h4>Wardrobes and dressing rooms</h4>
            <span>One room, four systems</span>
          </div>
          <DressingRoom />
          <Link to="/aluminium/wardrobes-and-dressing-rooms" className="btn gold mx-more rv">
            <Arrow />
            See wardrobes and dressing rooms
          </Link>
        </div>
      </div>
    </section>
  )
}

/** Band 8. The appointment form: the shared visit form (forms.tsx), restyled here to the prototype's underlined fields (home.css). */
function Visit() {
  return (
    <section className="band" id="visit" aria-labelledby="visit-title">
      <div className="container visit-grid">
        <div className="visit-copy">
          <span className="label rv">Talk to us</span>
          <h2 id="visit-title">Book an appointment</h2>
          <p className="lede rv">Pick a date and a place. We will confirm by WhatsApp or phone.</p>
          <dl className="contact rv">
            <div>
              <dt>Phone, WhatsApp</dt>
              <dd>
                <a href={phoneHref}>{settings.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </dd>
            </div>
          </dl>
        </div>
        <div className="rv">
          <EnquiryForm name="visit" fields={appointmentFields()} submitLabel="Book the appointment" thanks={{ title: 'Thank you, we will confirm your appointment.' }} pageName="Home" />
        </div>
      </div>
    </section>
  )
}

export function Home() {
  return (
    <div className="home">
      <Hero />
      <Houses />
      <GlassRange />
      <Laminated />
      <DoubleGlazing />
      <Fresh />
      <Matrix />
      <Visit />
    </div>
  )
}
