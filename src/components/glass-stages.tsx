import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { Stage3D, StartStage } from './stage3d'
import { heat, PHASES, pressure } from '../lib/autoclave'
import { Link } from '../lib/router'

// The laminated glass and double glazing bands, shared by the home page and the PVB laminated and double-glazed unit
// product pages, and the stage the home page's other 3D scenes use too (useStage, StageView). Each is our own 3D scene
// (laminating-line.ts, glazing-unit.ts, switch-room.ts, auto-door.ts) on one shared stage (stage3d.ts).
// Styles: home.css, scoped under .home, so a product page wraps them in a .home element.

export const Arrow = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M1 1v6h9M7 4l3 3-3 3" />
  </svg>
)

/**
 * The prototype's `live` observer: .live while at least a quarter of the element is on screen, and the stage's loops
 * (scoped to .live in home.css) run only then. Set on the DOM directly, beside useReveal's .in, never through className.
 */
export function useLive(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.classList.toggle('live', e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
}

type Step = { kicker?: string; name: string; text: string }

/**
 * A 3D stage with its step buttons. three.js loads only when the band is near the screen; until then, and where WebGL
 * is missing, the stage shows a still. The scene keeps the time: it sets --p (progress) on the band, so the line over
 * the pressed button stops when the scene stops. Every scene file exports `start`; keep `load` a constant.
 */
export function useStage(load: () => Promise<{ start: StartStage }>, onFrame?: (band: HTMLElement, i: number, u: number) => void) {
  const band = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tags = useRef<HTMLDivElement>(null)
  const scene = useRef<Stage3D | null>(null)
  const at = useRef(0)
  const frame = useRef(onFrame)
  const [i, setI] = useState(0)
  const [ready, setReady] = useState(false)

  // Layout effect: its cleanup stops the scene in the same step that removes the band, so no frame runs without it.
  useLayoutEffect(() => {
    let gone = false
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      try {
        const { start } = await load()
        if (gone || !canvas.current || !tags.current) return
        scene.current = start(canvas.current, tags.current, {
          step: setI,
          frame(n, u) {
            band.current!.style.setProperty('--p', u.toFixed(4))
            frame.current?.(band.current!, n, u)
          },
        }, at.current)
        setReady(true)
      } catch {
        // no WebGL, or the file didn't load: the still stays
      }
    }, { rootMargin: '700px' })
    io.observe(stage.current!)
    return () => {
      gone = true
      io.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
  }, [load])

  const pick = (k: number) => {
    at.current = k
    setI(k)
    scene.current?.go(k)
  }
  return { band, stage, canvas, tags, i, ready, pick }
}

type ViewProps = { on: ReturnType<typeof useStage>; label: string; still: string; note?: string; onTap?: () => void }

export function StageView({ on, label, still, note = 'Layers drawn thicker than life', onTap }: ViewProps) {
  const x = useRef(0)
  return (
    <div
      ref={on.stage}
      className="line-stage"
      data-ready={on.ready || undefined}
      role="img"
      aria-label={label}
      onPointerDown={(e) => (x.current = e.clientX)}
      onClick={(e) => Math.abs(e.clientX - x.current) < 6 && onTap?.()} // a drag turns the scene and isn't a tap
    >
      <picture>
        <source media="(max-width: 700px)" srcSet={`/images/${still}-800.webp`} />
        <img src={`/images/${still}.webp`} alt="" loading="lazy" decoding="async" />
      </picture>
      <canvas ref={on.canvas} />
      <div ref={on.tags} className="line-tags" />
      <span className="line-note">{on.ready && <b>Drag to turn</b>}{note}</span>
    </div>
  )
}

function StageSteps({ on, label, steps }: { on: ReturnType<typeof useStage>; label: string; steps: Step[] }) {
  return (
    <div className="line-steps" data-n={steps.length} role="group" aria-label={label}>
      {steps.map((t, k) => (
        <button key={t.name} type="button" aria-pressed={k === on.i} onClick={() => on.pick(k)}>
          {t.kicker && <i>{t.kicker}</i>}
          <b>{t.name}</b>
          <span>{t.text}</span>
        </button>
      ))}
    </div>
  )
}

const PVB_STEPS: Step[] = [
  { kicker: 'Step 1', name: 'Lay-up', text: 'A PVB interlayer is laid between two washed panes.' },
  { kicker: 'Step 2', name: 'Press', text: 'Rollers press the layers together and push out the air.' },
  { kicker: 'Step 3', name: 'Autoclave', text: 'Heat and pressure bond glass and interlayer into one panel. The cloudy interlayer turns clear.' },
  { kicker: 'The result', name: 'It holds', text: 'If the glass breaks, the pieces stay on the interlayer and the opening stays closed.' },
]

const AC_PHASES = [
  ['Load', 'Pressed panels stand on a rack and roll into the vessel. The door locks.'],
  ['Heat up', 'Heaters and a fan bring the air up to temperature while the pressure builds.'],
  ['Hold', 'Heat and pressure are held. The interlayer flows, the last air dissolves into it and the panels turn clear.'],
  ['Cool down', 'The vessel cools with the pressure still on, so no bubbles form.'],
  ['Unload', 'The pressure is released, the door opens and the finished panels roll out.'],
]

const loadLine = () => import('./laminating-line')

/** Band 4. The flagship: one laminating line that the camera follows from lay-up to the break test. */
export function Laminated({ quote = '/quote?product=PVB%20laminated%20glass&family=laminated' }: { quote?: string }) {
  const [phase, setPhase] = useState(0)
  const on = useStage(loadLine, (band, i, u) => {
    if (i !== 2) return
    band.style.setProperty('--heat-now', heat(u).toFixed(3))
    band.style.setProperty('--press-now', pressure(u).toFixed(3))
    setPhase(PHASES.filter((p) => u >= p).length - 1)
  })
  return (
    <section ref={on.band} className="band dgu pvb on-night" id="pvb" aria-labelledby="pvb-title">
      <div className="container">
        <div className="dgu-head">
          <div>
            <span className="label rv">Our most important product · PVB laminated glass</span>
            <h2 id="pvb-title">Laminated glass, bonded in our own autoclave.</h2>
          </div>
          <p className="lede rv">Two panes and a PVB interlayer become one panel on our fully automatic 3 × 6 m LNBF line with autoclave, one of the largest in the Northeast.</p>
        </div>
      </div>
      <StageView
        on={on}
        still="laminating-line"
        label="How PVB laminated glass is made, in 3D: an interlayer is laid between two panes, rollers press out the air, an autoclave bonds the panel with heat and pressure, and the finished panel stays in one piece when a steel ball cracks it."
      />
      <div className="container">
        <StageSteps on={on} label="How laminated glass is made" steps={PVB_STEPS} />
        <div className="line-cycle" data-on={on.i === 2 || undefined}>
          <h3>Inside the autoclave</h3>
          <div className="line-meters" aria-hidden="true">
            <span>Heat</span>
            <span>Pressure</span>
          </div>
          <ol>
            {AC_PHASES.map(([name, text], k) => (
              <li key={name} data-now={(on.i === 2 && k === phase) || undefined}>
                <b>{name}</b>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="line-foot">
          <ul className="chips rv" aria-label="Where it is used">
            <li>Overhead glazing</li>
            <li>Facades</li>
            <li>Railings</li>
            <li>Windows</li>
          </ul>
          <Link to={quote} className="btn light rv">
            <Arrow />
            Ask about laminated glass
          </Link>
        </div>
      </div>
    </section>
  )
}

const DGU_STEPS: Step[] = [
  { name: 'Quiet', text: 'Two panes and a sealed cavity take the edge off traffic and street noise. Acoustic units go further.' },
  { name: 'Cool', text: 'A standard unit lets through roughly half the heat of a single pane. Low-E and solar control coatings cut it further.' },
  { name: 'Lasting', text: 'A drying agent in the spacer keeps the sealed cavity clear. Coatings sit inside the unit, out of the weather.' },
  { name: 'Safe', text: 'Either pane can be toughened or laminated, so the unit is safety glass as well.' },
  { name: 'Private', text: 'Build it with a frosted, reflective or switchable pane and the view stops at the glass.' },
]

const loadUnit = () => import('./glazing-unit')

/** Band 5. One sealed unit between a street and a room, and its five jobs. */
export function DoubleGlazing({ quote = '/quote?product=Double-glazed%20units&family=insulating' }: { quote?: string }) {
  const on = useStage(loadUnit)
  return (
    <section ref={on.band} className="band dgu on-night" id="dgu" aria-labelledby="dgu-title">
      <div className="container">
        <div className="dgu-head">
          <div>
            <span className="label rv">Insulating glass · Double-glazed units</span>
            <h2 id="dgu-title">Double glazing that does five jobs.</h2>
          </div>
          <p className="lede rv">Two panes sealed around a dry cavity. Fitted in our aluminium windows, they make a room quieter, cooler and safer.</p>
        </div>
      </div>
      <StageView
        on={on}
        still="glazing-unit"
        label="A double-glazed unit in 3D, in a wall cut open between a street and a room. It quietens an auto-rickshaw, turns the sun's heat away, keeps its cavity dry with beads in the spacer, breaks into small blunt pieces when a ball hits it while the inner pane holds, and hides the room when it is frosted or reflective."
      />
      <div className="container">
        <StageSteps on={on} label="What a double-glazed unit does" steps={DGU_STEPS} />
        <div className="line-foot">
          <Link to={quote} className="btn light rv">
            <Arrow />
            Ask about double glazing
          </Link>
        </div>
      </div>
    </section>
  )
}
