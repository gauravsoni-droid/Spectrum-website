import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { Link } from '../lib/router'
import { reducedMotion } from '../lib/motion'
import { Arrow, StageView, useStage } from './glass-stages'

// The home page's switchable glass, automatic door, interior system and dressing room blocks, shared with those
// products' own pages. `page` marks the product's page: its button goes to that page's quote form, and the link to the
// page itself is left out. Styles: home.css, scoped under .home, so an inner page wraps them in a .home element.

const loadSwitch = () => import('./switch-room')
const loadDoor = () => import('./auto-door')
const loadRoom = () => import('./dressing-room')

/** The buttons under a feature: ask for a price and, on the home page, the product's page. */
const Actions = ({ page, product, ask, to, more }: { page?: boolean; product: string; ask: string; to: string; more: string }) => (
  <div className="cta-row rv">
    <Link to={page ? '#quote' : `/quote?product=${encodeURIComponent(product)}`} className="btn ghost">
      <Arrow />
      {ask}
    </Link>
    {!page && (
      <Link to={to} className="btn ghost">
        {more}
      </Link>
    )}
  </div>
)

/** The scene's two steps are the switch's two states: it changes by itself until someone touches the switch or the picture, then stays as chosen. */
export function Switchable({ page }: { page?: boolean }) {
  const glass = useStage(loadSwitch)
  const on = glass.i === 0
  const flip = () => glass.pick(on ? 1 : 0)
  return (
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
        <Actions page={page} product="Switchable glass" ask="Ask about switchable glass" to="/glass/laminated/switchable-glass" more="See switchable glass" />
      </div>
    </article>
  )
}

export function AutoDoors({ page }: { page?: boolean }) {
  const door = useStage(loadDoor)
  return (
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
        <Actions page={page} product="Automatic sliding doors" ask="Ask about automatic doors" to="/aluminium/automatic-sliding-doors" more="See automatic doors" />
      </div>
    </article>
  )
}

/** The numbered steps of a 3D scene; pressing one plays it. */
export const Steps = ({ on, steps, className = '' }: { on: ReturnType<typeof useStage>; steps: string[][]; className?: string }) => (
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

/** A small 3D model (matrix-models.ts) over its still. The card's heading names it, so screen readers skip the picture. */
export const Model = ({ still, alt, h = 720 }: { still: string; alt: string; h?: number }) => (
  <span className="mx-model" aria-hidden="true">
    <img src={`/images/${still}.webp`} alt={alt} width={720} height={h} loading="lazy" decoding="async" />
    <canvas />
  </span>
)

/**
 * The small 3D models of the range cards and the interior systems (matrix-models.ts). They load near the screen; until then, without WebGL, and while
 * reduced motion is asked for, each card shows a still. `first` is the first card's place in MODELS.
 */
export function useModels(band: RefObject<HTMLElement | null>, first = 0) {
  useLayoutEffect(() => {
    const el = band.current!
    let stop: (() => void) | undefined
    let gone = false
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || reducedMotion()) return
      io.disconnect()
      try {
        const { start } = await import('./matrix-models')
        if (gone) return
        stop = start([...el.querySelectorAll<HTMLCanvasElement>('.mx-model canvas')], first)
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
  }, [band, first])
}

const INTERIORS = [
  ['Flush doors', 'Door and wall in one plane, with the aluminium frame hidden. Wood or glass leaf.'],
  ['Pivot doors', 'Tall glass doors that turn on a floor pivot, with no side hinges.'],
  ['Sliding doors', 'Slim linked panels that follow each other and stack to one side.'],
  ['Concealed-track doors', 'A sliding door with no track in sight. It glides across the wall.'],
  ['Partitions and cabins', 'Glazed office walls with sliding or hinged doors, clear or with a frosted band.'],
  ['Shower enclosures', 'Toughened glass enclosures, made to measure, with matching hardware.'],
]

/** The six interior systems. Their models run from the band that holds them (useModels). */
export const InteriorSystems = ({ heading: H = 'h4' }: { heading?: 'h3' | 'h4' }) => (
  <div className="mx-int-grid">
    {INTERIORS.map(([name, text]) => (
      <article key={name} className="mx-int-card rv">
        <Model still={`interior-${name.toLowerCase().replaceAll(' ', '-')}`} alt={name} h={675} />
        <H>{name}</H>
        <p>{text}</p>
      </article>
    ))}
  </div>
)

const DW_STEPS = [
  ['Glass wardrobes', 'Aluminium-framed glass shutters on soft-closing hinges, lit from inside.'],
  ['LED shelves and columns', 'Floor-to-ceiling columns carrying lit shelves and hanging rails.'],
  ['Sliding wardrobes', 'Sliding fronts in glass or panel, in slim aluminium frames.'],
  ['Dressing islands', 'Centre islands with drawers and a glass top.'],
]

export function DressingRoom() {
  const room = useStage(loadRoom)
  return (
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
  )
}

const FreshBand = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="home">
    <section className="band fresh" aria-label={label}>
      <div className="container">{children}</div>
    </section>
  </div>
)

/** A Matrix band on an inner page: a heading row in the graphite world, then the block. */
function MatrixBand({ label, title, text, first, children }: { label: string; title: string; text?: string; first?: number; children: ReactNode }) {
  const band = useRef<HTMLElement>(null)
  useModels(band, first)
  return (
    <div className="home">
      <section ref={band} className="band mx" aria-label={label}>
        <div className="container">
          <div className="mx-int-head">
            <div>
              <span className="label rv">{label}</span>
              <h2>{title}</h2>
            </div>
            {text && <p className="lede rv">{text}</p>}
          </div>
          {children}
        </div>
      </section>
    </div>
  )
}

/** The aluminium pages that show one of these blocks in place of a photo and a line drawing, by slug. */
export const ALUMINIUM_BANDS: Partial<Record<string, () => ReactNode>> = {
  'automatic-sliding-doors': () => (
    <FreshBand label="Automatic sliding doors">
      <AutoDoors page />
    </FreshBand>
  ),
  'interior-doors': () => (
    <MatrixBand label="Interior solutions" title="Interiors, framed in aluminium." text="Slim aluminium systems with our own glass, for every room." first={4}>
      <InteriorSystems heading="h3" />
    </MatrixBand>
  ),
  'wardrobes-and-dressing-rooms': () => (
    <MatrixBand label="Wardrobes and dressing rooms" title="One room, four systems.">
      <DressingRoom />
    </MatrixBand>
  ),
}
