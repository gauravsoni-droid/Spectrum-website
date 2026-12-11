import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '../lib/router'
import { phoneHref, whatsappHref } from '../lib/content'
import { STAGE_COLORS, STAGE_THEMES, getMetrics, measureAnton, type AntonMetrics, type Metrics, type StageTheme } from '../lib/stage-layout'
import { GlassStage } from '../components/glass-stage'
import '../styles/home.css'

export function Home() {
  const [m, setM] = useState<Metrics>(() => getMetrics(1440, 900))
  const [anton, setAnton] = useState<AntonMetrics>({ capRatio: 0.735, topToCapTop: 0.14 })
  const [theme, setTheme] = useState<StageTheme>(STAGE_THEMES.CLEAR)
  const [delays, setDelays] = useState<number[]>([0, 0, 0, 0, 0, 0, 0])
  const [ready, setReady] = useState(false)
  const switchRef = useRef<() => void>(() => {})
  const sectionsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let lastW = 0
    let lastH = 0
    const sync = () => {
      const vw = innerWidth
      const vh = innerHeight
      const mobile = vw < 820 || vw / Math.max(1, vh) < 0.9
      // Ignore small height-only shifts on mobile caused by browser URL bar collapsing/expanding while scrolling
      if (lastW > 0 && mobile && Math.abs(vw - lastW) < 2 && Math.abs(vh - lastH) < 160) return
      lastW = vw
      lastH = vh
      setM(getMetrics(vw, vh))
    }
    sync()
    addEventListener('resize', sync)
    Promise.all([
      document.fonts.load('400 48px Anton'),
      document.fonts.load('400 24px Newsreader'),
      document.fonts.load('600 16px "Archivo Narrow"'),
    ]).then(() => setAnton(measureAnton()))
    return () => removeEventListener('resize', sync)
  }, [])

  const onThemeChange = useCallback((next: StageTheme, nextDelays: number[]) => {
    setTheme(next)
    setDelays(nextDelays)
  }, [])

  const onReady = useCallback(() => setReady(true), [])
  const registerSwitch = useCallback((fn: () => void) => {
    switchRef.current = fn
  }, [])

  const x = (px: number) => m.ox + px * m.s
  const y = (px: number) => m.oy + px * m.s
  const sz = (px: number) => px * m.s

  // Places an Anton element so its visual cap-centre lands on capCenterY.
  const antonPos = (capPx: number, capCenterY: number, opts: { left?: number; right?: number }) => {
    const fs = sz(capPx) / anton.capRatio
    const capH = sz(capPx)
    const top = y(capCenterY) - capH / 2 - fs * anton.topToCapTop
    return {
      fontSize: fs,
      top,
      ...(opts.left !== undefined ? { left: x(opts.left) } : {}),
      ...(opts.right !== undefined ? { right: m.vw - x(opts.right) } : {}),
    }
  }

  const pillPos = (cx: number, cy: number, w: number, h: number, capPx: number) => ({
    left: x(cx) - sz(w) / 2,
    top: y(cy) - sz(h) / 2,
    width: sz(w),
    height: sz(h),
    fontSize: sz(capPx) / anton.capRatio,
  })

  const totalH = m.secTops[3] + m.secH[3]

  return (
    <div className="gl-root">
      <GlassStage onThemeChange={onThemeChange} onReady={onReady} registerSwitch={registerSwitch} sectionsRef={sectionsRef} />
      <div className={`gl-veil ${ready ? 'is-gone' : ''}`} aria-hidden="true" />
      <div className="gl-spacer" style={{ height: totalH }} aria-hidden="true" />

      <div ref={sectionsRef} className="gl-sections" style={{ height: totalH }}>
        {/* Section 0: Hero (CLEAR <-> SOLAR liquid wipe) */}
        <section className="gl-sec" style={{ height: m.secH[0] }} aria-label="Spectrum Safety Glass showcase">
          <h1 className="visually-hidden">
            {theme.word} Double-Glazed Units, Spectrum Safety Glass. {theme.lines.join(' ')}
          </h1>

          <button
            type="button"
            className="gl-switch"
            aria-label={`Switch glass specification from ${theme.word} to ${theme.id === 'CLEAR' ? 'SOLAR' : 'CLEAR'}`}
            onClick={() => switchRef.current()}
            style={
              m.mobile
                ? { left: x(20), top: y(290) - sz(148) / 2, width: sz(350), height: sz(148) }
                : { left: x(725) - sz(1209) / 2, top: y(453) - (sz(1209) * 0.4) / 2, width: sz(1209), height: sz(1209) * 0.4 }
            }
          />

          <span
            className="gl-hint"
            style={{
              left: m.mobile ? x(20) : x(56),
              top: m.mobile ? y(524) : y(712),
              fontSize: sz(m.mobile ? 10.5 : 12),
              color: theme.navColor,
              transitionDelay: `${delays[0] ?? 0}s`,
            }}
          >
            CLICK WORD TO SWITCH · SCROLL TO INSPECT GLASS
          </span>

          {m.mobile ? (
            <>
              <Link
                to="/quote"
                className="gl-pill"
                style={{
                  ...pillPos(82, 576, 124, 40, 13),
                  backgroundColor: theme.pillBg,
                  color: theme.pillText,
                  transitionDelay: `${delays[6] ?? 0}s`,
                }}
              >
                GET A QUOTE
              </Link>
              <a
                href={phoneHref}
                className="gl-pill"
                style={{
                  ...pillPos(202, 576, 92, 40, 12),
                  backgroundColor: '#ffffff',
                  color: '#0d1117',
                  border: '1px solid #cfd6e0',
                }}
              >
                CALL
              </a>
              <a
                href={whatsappHref('Home')}
                target="_blank"
                rel="noopener"
                className="gl-pill"
                style={{
                  ...pillPos(312, 576, 108, 40, 12),
                  backgroundColor: '#0d1117',
                  color: '#ffffff',
                }}
              >
                WHATSAPP
              </a>
            </>
          ) : (
            <>
              <a
                href={whatsappHref('Home')}
                target="_blank"
                rel="noopener"
                className="gl-pill"
                style={{
                  ...pillPos(1062, 775, 136, 52, 14),
                  backgroundColor: '#ffffff',
                  color: '#0d1117',
                  border: '1px solid #cfd6e0',
                }}
              >
                WHATSAPP
              </a>
              <Link
                to="/quote"
                className="gl-pill"
                style={{
                  ...pillPos(1225, 775, 159, 52, 15),
                  backgroundColor: theme.pillBg,
                  color: theme.pillText,
                  transitionDelay: `${delays[6] ?? 0}s`,
                }}
              >
                GET A QUOTE
              </Link>
            </>
          )}
        </section>

        {/* Section 1: Solid headlines & pill sit IN FRONT of the 3D optical glass */}
        <section className="gl-sec" style={{ height: m.secH[1] }} aria-label="Double-glazed performance">
          <div className="gl-anton" style={{ ...antonPos(m.mobile ? 52 : 155, m.mobile ? 248 : 222, { right: m.mobile ? 370 : 1384 }), color: STAGE_COLORS.accent }}>
            DOUBLE
          </div>
          <div className="gl-anton" style={{ ...antonPos(m.mobile ? 52 : 155, m.mobile ? 308 : 417, { right: m.mobile ? 370 : 1384 }), color: STAGE_COLORS.accent }}>
            GLAZED
          </div>
          <Link
            to="/glass/insulating/double-glazed-units"
            className="gl-pill"
            style={{
              ...pillPos(m.mobile ? 95 : 840, m.mobile ? 446 : 676, m.mobile ? 148 : 172, m.mobile ? 40 : 52, m.mobile ? 13 : 15),
              backgroundColor: STAGE_COLORS.accent,
              color: '#ffffff',
            }}
          >
            DGU SPECS
          </Link>
        </section>

        {/* Section 2: Outline copy & facade photo sit BEHIND the 3D optical glass */}
        <section className="gl-sec" style={{ height: m.secH[2] }} aria-label="Made in Assam" />

        {/* Section 3: Front headlines + final 3D cross-section turn */}
        <section className="gl-sec" style={{ height: m.secH[3] }} aria-label="Manufacturing capacity">
          <div className="gl-anton" style={{ ...antonPos(m.mobile ? 44 : 128, m.mobile ? 216 : 244, { right: m.mobile ? 370 : 1384 }), color: STAGE_COLORS.accent }}>
            2.8 × 5.0M
          </div>
          <div className="gl-anton" style={{ ...antonPos(m.mobile ? 44 : 128, m.mobile ? 268 : 401, { right: m.mobile ? 370 : 1384 }), color: STAGE_COLORS.accent }}>
            FURNACE
          </div>
          <Link
            to="/quote"
            className="gl-pill"
            style={{
              ...pillPos(m.mobile ? 95 : 1226, m.mobile ? 536 : 616, m.mobile ? 148 : 158, m.mobile ? 40 : 50, m.mobile ? 13 : 15),
              backgroundColor: STAGE_COLORS.accent,
              color: '#ffffff',
            }}
          >
            GET A QUOTE
          </Link>
        </section>
      </div>
    </div>
  )
}
