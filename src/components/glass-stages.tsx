import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link } from '../lib/router'
import { reducedMotion } from '../lib/motion'
import { AC_ART, CHART_ART, DGU_ART, LENS_ART, PVB_ART } from './glass-art'

// The prototype's laminated glass and double glazing bands (spectrum-homepage-prototype-standalone.html), shared by
// the home page and the PVB laminated and double-glazed unit product pages. Styles: home.css, scoped under .home, so a
// product page wraps them in a .home element.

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

export type Step = { mode: string; kicker?: string; name: string; text: string }

/**
 * The prototype's cycler(): a stage that steps through its modes every 5.2 s while it is live and motion is on, until
 * a tab is pressed. `auto` drives the progress line under the pressed tab.
 */
export function useSteps(steps: Step[]) {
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

export function StepTabs({ label, steps, at }: { label: string; steps: Step[]; at: ReturnType<typeof useSteps> }) {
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
export function Laminated({ quote = '/quote?product=PVB%20laminated%20glass&family=laminated' }: { quote?: string }) {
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
            <Link to={quote} className="btn light rv">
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
export function DoubleGlazing({ quote = '/quote?product=Double-glazed%20units&family=insulating' }: { quote?: string }) {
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
            <Link to={quote} className="btn light rv">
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
