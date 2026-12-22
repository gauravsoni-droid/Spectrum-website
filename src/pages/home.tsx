import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Link } from '../lib/router'
import { phoneHref, settings } from '../lib/content'
import { playMotion, reducedMotion } from '../lib/motion'
import { EnquiryForm, appointmentFields } from '../components/forms'
import { Arrow, DoubleGlazing, Laminated, StageView, useStage } from '../components/glass-stages'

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

// Switchable glass has no page yet; its line goes to its band below (#switchable).
const RANGE: { name: string; tag?: string; to: string; text: string; sect: keyof typeof SECT }[] = [
  { name: 'Laminated glass', tag: 'Flagship', to: '/glass/laminated', sect: 'laminated', text: 'Our most important product. PVB and EVA interlayers, bonded on our fully automatic 3 × 6 m LNBF line with autoclave.' },
  { name: 'Toughened glass', to: '/glass/toughened', sect: 'toughened', text: 'Four to five times stronger than ordinary glass. Panels up to 2.8 × 5.0 m.' },
  { name: 'Insulating glass', to: '/glass/insulating', sect: 'insulating', text: 'Double-glazed units that keep heat and noise out. See what they do.' },
  { name: 'Decorative glass', to: '/glass/decorative', sect: 'decorative', text: 'Frosted and sandblasted finishes, with holes, cut-outs and edges made to drawing.' },
  { name: 'Switchable glass', tag: 'New', to: '#switchable', sect: 'switchable', text: 'Clear to private at the touch of a switch.' },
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

const loadSwitch = () => import('../components/switch-room')
const loadDoor = () => import('../components/auto-door')

/**
 * Band 6. New: switchable glass, then automatic sliding doors, both our own 3D scenes. The glass scene's two steps are
 * the switch's two states: it changes by itself until someone touches the switch or the picture, then stays as chosen.
 */
function Fresh() {
  const glass = useStage(loadSwitch)
  const door = useStage(loadDoor)
  const on = glass.i === 0
  const flip = () => glass.pick(on ? 1 : 0)
  return (
    <section className="band fresh" id="switchable" aria-label="New: switchable glass and automatic sliding doors">
      <div className="container">
        <article ref={glass.band} className="feature">
          {/* a tap on the picture is a shortcut beside the switch, which is the keyboard and screen reader control */}
          <StageView
            on={glass}
            onTap={flip}
            still={on || glass.ready ? 'switch-room' : 'switch-room-private'}
            label="A glass meeting cabin in 3D. With the power on its glass is clear and the people inside can be seen; with the power off the glass turns frosted. A sample of the glass, pulled apart, shows the liquid crystals in its film lining up or scattering."
          />
          <div className="feature-copy">
            <span className="label rv">New · Switchable glass</span>
            <h2>Clear when you want to show. Private when you don't.</h2>
            <p className="lede rv">A liquid-crystal film is laminated between two panes. With the power on, the glass is clear. Switch it off and it turns frosted. It works from a wall switch or a remote.</p>
            <div className="switch-row rv" data-state={on ? 'on' : 'off'}>
              <span data-on="0">Private</span>
              <button className="switch" type="button" role="switch" aria-checked={on} aria-label="Glass power" onClick={flip} />
              <span data-on="1">Clear</span>
            </div>
            <ul className="chips rv" aria-label="Where it is used">
              <li>Showroom fronts</li>
              <li>Cabins and meeting rooms</li>
              <li>Clinics</li>
              <li>Bathrooms</li>
            </ul>
            <Link to="/quote?product=Switchable%20glass" className="btn ghost rv">
              <Arrow />
              Ask about switchable glass
            </Link>
          </div>
        </article>

        <article ref={door.band} className="feature flip" id="autodoors">
          <StageView
            on={door}
            still="auto-door"
            note=""
            label="A showroom entrance in 3D. A sensor over the doors sees a person coming, the two glass leaves slide apart and close behind them. When they leave, the cover over the doors lifts to show the motor and belt that move the leaves."
          />
          <div className="feature-copy">
            <span className="label rv">New · Automatic sliding doors</span>
            <h2>An entrance that opens itself.</h2>
            <p className="lede rv">Sensor-operated sliding doors for stores and showrooms. They open on approach and close behind you. The leaves are our toughened glass, set in Matrix Aluminium frames.</p>
            <ul className="chips rv" aria-label="Where they are used">
              <li>Showrooms</li>
              <li>Retail stores</li>
              <li>Banks</li>
              <li>Hospitals</li>
              <li>Hotels</li>
            </ul>
            <Link to="/quote?product=Automatic%20sliding%20doors" className="btn ghost rv">
              <Arrow />
              Ask about automatic doors
            </Link>
          </div>
        </article>
      </div>
    </section>
  )
}

// Doors, Windows and Facades have pages; Interiors has none yet, so it opens the quote form.
const MX_RANGES = [
  { name: 'Doors', to: '/aluminium/doors', text: 'Sliding, hinged and slim-profile doors, glazed with our own glass.' },
  { name: 'Windows', to: '/aluminium/windows', text: 'Sliding and casement windows, glazed with our double-glazed units for a quieter, cooler room.' },
  { name: 'Facades', to: '/aluminium/facades', text: 'Curtain walling and shopfronts, in our profiles and our glass.' },
  { name: 'Interiors', to: '/quote?product=Matrix%20Interiors&family=aluminium', text: 'Doors, partitions, showers, wardrobes and dressing rooms.' },
]

const loadShop = () => import('../components/shopfront')

const SF_STEPS = [
  ['Frame', 'Matrix aluminium profiles go up first.'],
  ['Glass', 'Toughened or laminated panels from our plants are set in.'],
  ['Doors', 'The door leaves are hung and fitted with hardware.'],
  ['Open', 'Lights on. Frame and glass came from one company.'],
]

const INTERIORS = [
  ['Flush doors', 'Door and wall in one plane, with the aluminium frame hidden. Wood or glass leaf.'],
  ['Pivot doors', 'Tall glass doors that turn on a floor pivot, with no side hinges.'],
  ['Sliding doors', 'Slim linked panels that follow each other and stack to one side.'],
  ['Concealed-track doors', 'A sliding door with no track in sight. It glides across the wall.'],
  ['Partitions and cabins', 'Glazed office walls with sliding or hinged doors, clear or with a frosted band.'],
  ['Shower enclosures', 'Toughened glass enclosures, made to measure, with matching hardware.'],
]

const loadRoom = () => import('../components/dressing-room')

const DW_STEPS = [
  ['Glass wardrobes', 'Aluminium-framed glass shutters on soft-closing hinges, lit from inside.'],
  ['LED shelves and columns', 'Floor-to-ceiling columns carrying lit shelves and hanging rails.'],
  ['Sliding wardrobes', 'Sliding fronts in glass or panel, in slim aluminium frames.'],
  ['Dressing islands', 'Centre islands with drawers and a glass top.'],
]

/** The numbered steps of a 3D scene; pressing one plays it. */
const Steps = ({ on, steps, className = '' }: { on: ReturnType<typeof useStage>; steps: string[][]; className?: string }) => (
  <ol className={`mx-steps rv ${className}`}>
    {steps.map(([name, text], k) => (
      <li key={name}>
        <button type="button" aria-pressed={k === on.i} onClick={() => on.pick(k)}>
          <b>{name}</b>
          <span>{text}</span>
        </button>
      </li>
    ))}
  </ol>
)

/** A small 3D model (matrix-models.ts) over its still. */
const Model = ({ still, h = 720 }: { still: string; h?: number }) => (
  <span className="mx-model" aria-hidden="true">
    <img src={`/images/${still}.webp`} alt="" width={720} height={h} loading="lazy" decoding="async" />
    <canvas />
  </span>
)

/**
 * The small 3D models of the range cards and the interior systems (matrix-models.ts). They load near the screen; until then, without WebGL, and while
 * reduced motion is asked for, each card shows a still.
 */
function useModels(band: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = band.current!
    let stop: (() => void) | undefined
    let gone = false
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || reducedMotion()) return
      io.disconnect()
      try {
        const { start } = await import('../components/matrix-models')
        if (gone) return
        stop = start([...el.querySelectorAll<HTMLCanvasElement>('.mx-model canvas')])
      } catch {
        // no WebGL, or the file didn't load: the stills stay
      }
    }, { rootMargin: '700px' })
    const watch = () => {
      io.unobserve(el)
      io.observe(el)
    }
    watch()
    addEventListener('motion-ok', watch)
    return () => {
      gone = true
      io.disconnect()
      removeEventListener('motion-ok', watch)
      stop?.()
    }
  }, [band])
}

/**
 * Band 7. Matrix Aluminium in its own graphite world (Syncopate headings, silver logo): the four ranges, a shopfront
 * that is built and opened in four steps, and the interior systems, ending in a dressing room that lights up system by
 * system. The shopfront and the dressing room are our own 3D scenes, driven by their step buttons.
 */
function Matrix() {
  const band = useRef<HTMLElement>(null)
  const shop = useStage(loadShop)
  const room = useStage(loadRoom)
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
              <Model still={`range-${m.name.toLowerCase()}`} />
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
          <div className="mx-int-grid">
            {INTERIORS.map(([name, text]) => (
              <article key={name} className="mx-int-card rv">
                <Model still={`interior-${name.toLowerCase().replaceAll(' ', '-')}`} h={675} />
                <h4>{name}</h4>
                <p>{text}</p>
              </article>
            ))}
          </div>

          <div className="mx-sub rv">
            <h4>Wardrobes and dressing rooms</h4>
            <span>One room, four systems</span>
          </div>
          <article ref={room.band} className="dw" id="dwBlock">
            <StageView
              on={room}
              still="dressing-room"
              note="Shelf detail enlarged"
              label="A dressing room in 3D that lights up as somebody uses it. On the left a glass wardrobe opens, and its soft-closing hinge is shown close up. On the back wall, shelves on floor-to-ceiling columns light up bay by bay, and one shelf comes apart to show its LED strip. On the right a sliding front glides open. In the middle an island's drawers open under a glass top."
            />
            <Steps on={room} steps={DW_STEPS} className="dw-steps" />
            <ul className="chips mx-chips rv" aria-label="Also made">
              <li>Walk-in closets</li>
              <li>Edge handles</li>
              <li>Kitchen profiles</li>
              <li>Storage boxes</li>
              <li>Hanging accessories</li>
            </ul>
          </article>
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
