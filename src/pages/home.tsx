import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from '../lib/router'
import { phoneHref, settings } from '../lib/content'
import { playMotion, reducedMotion } from '../lib/motion'
import { EnquiryForm, appointmentFields } from '../components/forms'

// The home page from the client prototype (spectrum-homepage-prototype-standalone.html), band by band.
// Styles: home.css, scoped under .home. The intro runs before React (index.html, public/intro.js).

const Arrow = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M1 1v6h9M7 4l3 3-3 3" />
  </svg>
)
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
          playMotion()
        }}
      >
        Play animations
      </button>
    </p>
  )
}

/** Band 1. Three CSS glass panes stand in for the factory video; on a mouse they follow the pointer. */
function Hero() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const hero = ref.current
    const panes = hero?.querySelector<HTMLElement>('.panes')
    if (!hero || !panes || !matchMedia('(hover: hover)').matches) return
    const move = (e: PointerEvent) => {
      if (reducedMotion()) return
      panes.style.setProperty('--px', String((e.clientX / innerWidth - 0.5) * 2))
      panes.style.setProperty('--py', String((e.clientY / innerHeight - 0.5) * 2))
    }
    hero.addEventListener('pointermove', move)
    return () => hero.removeEventListener('pointermove', move)
  }, [])
  return (
    <section ref={ref} className="hero on-night" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="label rv">Glass specialists, Assam</span>
          <h1 id="hero-title">Safety glass for those who build the Northeast.</h1>
          <p className="lede rv">We make our own glass and our own aluminium profiles. So your doors, windows, facades and interiors come complete, from one company.</p>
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
        <div className="panes" aria-hidden="true">
          <div className="pane-note">
            <span>Largest toughened panel</span>
            <span>Pathsala furnace</span>
          </div>
          <div className="pane p1" />
          <div className="pane p2">
            <span className="dim v">5.0 m</span>
            <span className="dim h">2.8 m</span>
          </div>
          <div className="pane p3" />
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
        <span className="house-name">
          Spectrum
          <br />
          Safety Glass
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
          <img src="/brand/matrix-logo-dark.webp" alt={settings.matrixName} width={960} height={230} loading="lazy" decoding="async" />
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

/** Each line's cross-section (prototype .sect), drawn at 130 × 46. */
const SECT = {
  laminated: (
    <>
      <rect className="fill" x="6" y="11" width="118" height="10" />
      <rect className="ln" x="6" y="11" width="118" height="10" />
      <rect className="solid" x="6" y="21" width="118" height="4" />
      <rect className="fill" x="6" y="25" width="118" height="10" />
      <rect className="ln" x="6" y="25" width="118" height="10" />
    </>
  ),
  toughened: (
    <>
      <rect className="fill" x="6" y="15" width="118" height="16" />
      <rect className="ln" x="6" y="15" width="118" height="16" />
    </>
  ),
  insulating: (
    <>
      <rect className="fill" x="6" y="5" width="118" height="9" />
      <rect className="ln" x="6" y="5" width="118" height="9" />
      <rect className="solid" x="6" y="14" width="9" height="18" />
      <rect className="solid" x="115" y="14" width="9" height="18" />
      <rect className="fill" x="6" y="32" width="118" height="9" />
      <rect className="ln" x="6" y="32" width="118" height="9" />
    </>
  ),
  decorative: (
    <>
      <rect className="fill" x="6" y="17" width="118" height="14" />
      <rect className="ln" x="6" y="17" width="118" height="14" />
      <path className="ln" strokeDasharray="1.5 3.5" d="M8 13h114M10 9h110" />
    </>
  ),
  switchable: (
    <>
      <rect className="fill" x="6" y="9" width="118" height="10" />
      <rect className="ln" x="6" y="9" width="118" height="10" />
      <path className="ln film" d="M6 23h118" />
      <rect className="fill" x="6" y="27" width="118" height="10" />
      <rect className="ln" x="6" y="27" width="118" height="10" />
    </>
  ),
}

// Switchable glass has no page yet; until its band arrives (phase 3, C3, #switchable) the line opens the quote form for it.
const RANGE: { name: string; tag?: string; to: string; text: string; sect: keyof typeof SECT }[] = [
  { name: 'Laminated glass', tag: 'Flagship', to: '/glass/laminated', sect: 'laminated', text: 'Our most important product. PVB and EVA interlayers, bonded on our fully automatic 3 × 6 m LNBF line with autoclave.' },
  { name: 'Toughened glass', to: '/glass/toughened', sect: 'toughened', text: 'Four to five times stronger than ordinary glass. Panels up to 2.8 × 5.0 m.' },
  { name: 'Insulating glass', to: '/glass/insulating', sect: 'insulating', text: 'Double-glazed units that keep heat and noise out. See what they do.' },
  { name: 'Decorative glass', to: '/glass/decorative', sect: 'decorative', text: 'Frosted and sandblasted finishes, with holes, cut-outs and edges made to drawing.' },
  { name: 'Switchable glass', tag: 'New', to: '/quote?product=Switchable%20glass', sect: 'switchable', text: 'Clear to private at the touch of a switch.' },
]

/** Band 3. The capability figures, then the five lines of glass, each with its cross-section. */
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
            <Link key={r.name} to={r.to} className="row rv" style={{ '--d': `${i * 70}ms` } as CSSProperties}>
              <h3>
                {r.name} {r.tag && <span className="new">{r.tag}</span>}
              </h3>
              <svg className="sect" viewBox="0 0 130 46" aria-hidden="true">
                {SECT[r.sect]}
              </svg>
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

/** Band 8. The appointment form (forms.tsx), here ahead of its restyle to the prototype's underlined fields (C5). */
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
      <Visit />
    </div>
  )
}
