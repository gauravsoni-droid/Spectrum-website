import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Link } from '../lib/router'
import { phoneHref, settings } from '../lib/content'
import { playMotion, reducedMotion } from '../lib/motion'
import { EnquiryForm, appointmentFields } from '../components/forms'
import { AC_ART, CHART_ART, DGU_ART, DOOR_ART, DW_ART, INT_ART, LENS_ART, MX_DRAW, PVB_ART, SF_ART, SW_ART } from './home-art'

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

/**
 * The prototype's `live` observer: .live while at least a quarter of the element is on screen, and the stage's loops
 * (scoped to .live in home.css) run only then. Set on the DOM directly, beside useReveal's .in, never through className.
 */
function useLive(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.classList.toggle('live', e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
}

type Step = { mode: string; kicker?: string; name: string; text: string }

/**
 * The prototype's cycler(): a stage that steps through its modes every 5.2 s while it is live and motion is on, until
 * a tab is pressed. `auto` drives the progress line under the pressed tab.
 */
function useSteps(steps: Step[]) {
  const stage = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(false)
  const [auto, setAuto] = useState(false)
  useLive(stage)
  useEffect(() => {
    if (picked) return setAuto(false)
    const t = setInterval(() => {
      const run = !reducedMotion() && !!stage.current?.classList.contains('live')
      setAuto(run)
      if (run) setI((n) => (n + 1) % steps.length)
    }, 5200)
    return () => clearInterval(t)
  }, [picked, steps.length])
  const pick = (k: number) => {
    setPicked(true)
    setI(k)
  }
  return { stage, mode: steps[i].mode, i, auto, pick }
}

function StepTabs({ label, steps, at }: { label: string; steps: Step[]; at: ReturnType<typeof useSteps> }) {
  return (
    <div className="dgu-tabs rv" role="group" aria-label={label} data-auto={at.auto || undefined}>
      {steps.map((t, k) => (
        <button key={t.mode} className="dgu-tab" type="button" aria-pressed={k === at.i} onClick={() => at.pick(k)}>
          <b>
            {t.kicker && <i>{t.kicker}</i>}
            {t.name}
          </b>
          <span>{t.text}</span>
        </button>
      ))}
    </div>
  )
}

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

const PVB_STEPS: Step[] = [
  { mode: 'lay', kicker: 'Step 1', name: 'Lay-up', text: 'A PVB interlayer is laid between two washed panes.' },
  { mode: 'press', kicker: 'Step 2', name: 'Press', text: 'Rollers press the layers together and push out the air.' },
  { mode: 'auto', kicker: 'Step 3', name: 'Autoclave', text: 'Heat and pressure bond glass and interlayer into one panel. The cloudy interlayer turns clear.' },
  { mode: 'hold', kicker: 'The result', name: 'It holds', text: 'If the glass breaks, the pieces stay on the interlayer and the opening stays closed.' },
]

const AC_PHASES = [
  ['Load', 'Pressed panels stand on a rack and roll into the vessel. The door locks.'],
  ['Heat up', 'Heaters and a fan bring the air up to temperature while the pressure builds.'],
  ['Hold', 'Heat and pressure are held. The interlayer flows, the last air dissolves into it and the panels turn clear.'],
  ['Cool down', 'The vessel cools with the pressure still on, so no bubbles form.'],
  ['Unload', 'The pressure is released, the door opens and the finished panels roll out.'],
]

/**
 * Band 4. The flagship: four steps on one stage, then the autoclave up close, where every moving part runs on one
 * 16 s linear timeline (home.css; the durations belong together, so never change one alone).
 */
function Laminated() {
  const at = useSteps(PVB_STEPS)
  const ac = useRef<HTMLDivElement>(null)
  useLive(ac)
  return (
    <section className="band dgu pvb on-night" id="pvb" aria-labelledby="pvb-title">
      <div className="container">
        <div className="dgu-head">
          <div>
            <span className="label rv">Our most important product · PVB laminated glass</span>
            <h2 id="pvb-title">Laminated glass, bonded in our own autoclave.</h2>
          </div>
          <p className="lede rv">Two panes and a PVB interlayer become one panel on our fully automatic 3 × 6 m LNBF line with autoclave, one of the largest in the Northeast.</p>
        </div>
        <div className="dgu-grid">
          <div ref={at.stage} className="dgu-stage clip" data-mode={at.mode}>
            <svg
              viewBox="0 0 800 500"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="How PVB laminated glass is made: an interlayer is laid between two panes, rollers press out the air, an autoclave bonds the panel with heat and pressure, and the finished panel stays in one piece when cracked."
              dangerouslySetInnerHTML={{ __html: PVB_ART }}
            />
          </div>
          <div className="dgu-side">
            <StepTabs label="How laminated glass is made" steps={PVB_STEPS} at={at} />
            <ul className="chips rv" aria-label="Where it is used">
              <li>Overhead glazing</li>
              <li>Facades</li>
              <li>Railings</li>
              <li>Windows</li>
            </ul>
            <Link to="/quote?product=PVB%20laminated%20glass&family=laminated" className="btn light rv">
              <Arrow />
              Ask about laminated glass
            </Link>
          </div>
        </div>
        <div ref={ac} className="ac">
          <div className="ac-head">
            <span className="label rv">Step 3, up close</span>
            <h3 data-split>Inside the autoclave: one full cycle.</h3>
          </div>
          <div className="ac-grid">
            <div className="dgu-stage ac-stage clip">
              <svg
                viewBox="0 0 800 500"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="Cutaway of the autoclave. A rack of laminated panels rolls in, the door locks, heaters and a fan raise the temperature while pressure builds, the panels turn clear, the vessel cools and the rack rolls out."
                dangerouslySetInnerHTML={{ __html: AC_ART }}
              />
            </div>
            <div className="ac-side">
              <div className="ac-lens rv">
                <svg viewBox="0 0 480 214" role="img" aria-label="The interlayer, magnified. It starts cloudy with trapped air. Under heat and pressure the air disappears and it turns clear." dangerouslySetInnerHTML={{ __html: LENS_ART }} />
              </div>
              <div className="ac-chart rv">
                <svg viewBox="0 0 480 232" role="img" aria-label="Schematic of one cycle. Heat and pressure rise together and are held. Heat then falls first, and pressure is released last." dangerouslySetInnerHTML={{ __html: CHART_ART }} />
                <p className="ac-note">Schematic of one cycle. Not to scale.</p>
              </div>
            </div>
          </div>
          <ol className="ac-phases rv">
            {AC_PHASES.map(([name, text]) => (
              <li key={name}>
                <b>{name}</b>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

const DGU_STEPS: Step[] = [
  { mode: 'quiet', name: 'Quiet', text: 'Two panes and a sealed cavity take the edge off traffic and street noise. Acoustic units go further.' },
  { mode: 'cool', name: 'Cool', text: 'A standard unit lets through roughly half the heat of a single pane. Low-E and solar control coatings cut it further.' },
  { mode: 'last', name: 'Lasting', text: 'A drying agent in the spacer keeps the sealed cavity clear. Coatings sit inside the unit, out of the weather.' },
  { mode: 'safe', name: 'Safe', text: 'Either pane can be toughened or laminated, so the unit is safety glass as well.' },
  { mode: 'priv', name: 'Private', text: 'Build it with a frosted, reflective or switchable pane and the view stops at the glass.' },
]

/** Band 5. One cross-section of a double-glazed unit, five jobs. */
function DoubleGlazing() {
  const at = useSteps(DGU_STEPS)
  return (
    <section className="band dgu on-night" id="dgu" aria-labelledby="dgu-title">
      <div className="container">
        <div className="dgu-head">
          <div>
            <span className="label rv">Insulating glass · Double-glazed units</span>
            <h2 id="dgu-title">Double glazing that does five jobs.</h2>
          </div>
          <p className="lede rv">Two panes sealed around a dry cavity. Fitted in our aluminium windows, they make a room quieter, cooler and safer.</p>
        </div>
        <div className="dgu-grid">
          <div className="dgu-side">
            <StepTabs label="What a double-glazed unit does" steps={DGU_STEPS} at={at} />
            <Link to="/quote?product=Double-glazed%20units&family=insulating" className="btn light rv">
              <Arrow />
              Ask about double glazing
            </Link>
          </div>
          <div ref={at.stage} className="dgu-stage clip" data-mode={at.mode}>
            <svg
              viewBox="0 0 800 500"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="Cross-section of a double-glazed unit: an outer pane, a sealed cavity held by spacers, and an inner pane, with the outside on the left and the room on the right."
              dangerouslySetInnerHTML={{ __html: DGU_ART }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Band 6. New: switchable glass, then automatic sliding doors. The glass switches itself every 2.8 s while on screen
 * and motion is on, until someone touches the switch or the picture; the door scene is one 9 s loop (home.css).
 */
function Fresh() {
  const sw = useRef<HTMLDivElement>(null)
  const door = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(true)
  const [touched, setTouched] = useState(false)
  useLive(sw)
  useLive(door)
  useEffect(() => {
    if (touched) return
    const t = setInterval(() => {
      if (!reducedMotion() && sw.current?.classList.contains('live')) setOn((v) => !v)
    }, 2800)
    return () => clearInterval(t)
  }, [touched])
  const flip = () => {
    setTouched(true)
    setOn((v) => !v)
  }
  return (
    <section className="band fresh" id="switchable" aria-label="New: switchable glass and automatic sliding doors">
      <div className="container">
        <div className="feature">
          {/* a mouse shortcut beside the switch, which is the keyboard and screen reader control */}
          <div ref={sw} className="stage clip" data-state={on ? 'on' : 'off'} onClick={flip}>
            <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SW_ART }} />
            <div className="sw-panels" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            {/* no aria-live: it changes by itself every 2.8 s; the switch announces its own state */}
            <div className="sw-chip" aria-hidden="true">
              {on ? 'Power on · Clear' : 'Power off · Private'}
            </div>
          </div>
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
        </div>

        <div className="feature flip" id="autodoors">
          <div ref={door} className="stage door-stage clip">
            <svg
              viewBox="0 0 800 500"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="A showroom entrance. The sliding glass doors open as a person approaches and close behind them."
              dangerouslySetInnerHTML={{ __html: DOOR_ART }}
            />
          </div>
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
        </div>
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

const DW_STEPS = [
  ['Glass wardrobes', 'Aluminium-framed glass shutters on soft-closing hinges, lit from inside.'],
  ['LED shelves and columns', 'Floor-to-ceiling columns carrying lit shelves and hanging rails.'],
  ['Sliding wardrobes', 'Sliding fronts in glass or panel, in slim aluminium frames.'],
  ['Dressing islands', 'Centre islands with drawers and a glass top.'],
]

const Steps = ({ steps, className = '' }: { steps: string[][]; className?: string }) => (
  <ol className={`mx-steps rv ${className}`}>
    {steps.map(([name, text]) => (
      <li key={name}>
        <b>{name}</b>
        <span>{text}</span>
      </li>
    ))}
  </ol>
)

/** One interior system. Each card is live on its own (the prototype's .mx-int-card), so only those on screen move. */
function IntCard({ art, name, text }: { art: string; name: string; text: string }) {
  const ref = useRef<HTMLElement>(null)
  useLive(ref)
  return (
    <article ref={ref} className="mx-int-card rv">
      <div className="mx-stage sq">
        <svg viewBox="0 0 320 300" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
      </div>
      <h4>{name}</h4>
      <p>{text}</p>
    </article>
  )
}

/**
 * Band 7. Matrix Aluminium in its own graphite world (Syncopate headings, silver logo): the four ranges, a shopfront
 * that builds itself (one 12 s loop) and the interior systems, ending in a dressing room (one 14 s loop) that scrolls
 * sideways on narrow screens. The step lists light up in time with their loops, so keep the durations together.
 */
function Matrix() {
  const grid = useRef<HTMLDivElement>(null)
  const sf = useRef<HTMLDivElement>(null)
  const dw = useRef<HTMLDivElement>(null)
  useLive(grid)
  useLive(sf)
  useLive(dw)
  return (
    <section className="band mx" id="aluminium" aria-labelledby="mx-title">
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
        <div ref={grid} className="mx-grid">
          {MX_RANGES.map((m, i) => (
            <Link key={m.name} to={m.to} className="mx-card rv" style={{ '--d': `${i * 120}ms` } as CSSProperties}>
              <svg className="mx-draw" viewBox="0 0 240 280" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MX_DRAW[i] }} />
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

        <div ref={sf} className="mx-feature" id="sfBlock">
          <div className="mx-stage clip">
            <svg
              viewBox="0 0 800 500"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="A shopfront being built. The aluminium frame goes up, the glass panels are set, the doors are hung, then the lights come on and a customer walks in."
              dangerouslySetInnerHTML={{ __html: SF_ART }}
            />
          </div>
          <div className="mx-feature-copy">
            <span className="label rv">Shopfronts</span>
            <h3 className="mx-h" data-split>
              A shopfront, from bare opening to open doors.
            </h3>
            <p className="lede rv">Our aluminium profiles and our own glass, supplied together for stores and showrooms.</p>
            <Steps steps={SF_STEPS} />
            <Link to="/quote?product=Aluminium%20shopfront&family=aluminium" className="btn gold rv">
              <Arrow />
              Ask about shopfronts
            </Link>
          </div>
        </div>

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
            {INTERIORS.map(([name, text], i) => (
              <IntCard key={name} art={INT_ART[i]} name={name} text={text} />
            ))}
          </div>

          <div className="mx-sub rv">
            <h4>Wardrobes and dressing rooms</h4>
            <span>One room, four systems</span>
          </div>
          <div ref={dw} className="dw" id="dwBlock">
            {/* wider than a phone: it scrolls sideways inside its own box (tabIndex so keyboards can scroll it too) */}
            <div
              className="dw-scroll clip"
              tabIndex={0}
              role="img"
              aria-label="A dressing room. On the left a glass wardrobe opens and lights up inside. In the centre, lit shelves on floor-to-ceiling columns switch on one by one above a drawer island. On the right a sliding wardrobe door glides open."
            >
              <svg viewBox="0 0 1200 460" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DW_ART }} />
            </div>
            <Steps steps={DW_STEPS} className="dw-steps" />
            <ul className="chips mx-chips rv" aria-label="Also made">
              <li>Walk-in closets</li>
              <li>Edge handles</li>
              <li>Kitchen profiles</li>
              <li>Storage boxes</li>
              <li>Hanging accessories</li>
            </ul>
          </div>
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
