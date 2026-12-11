import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '../lib/router'
import { phoneHref, whatsappHref } from '../lib/content'
import { STAGE_COLORS, STAGE_THEMES, getMetrics, measureAnton, type AntonMetrics, type Metrics, type StageTheme } from '../lib/stage-layout'
import { GlassStage } from '../components/glass-stage'
import { SpectrumLogo } from '../components/spectrum-logo'
import '../styles/home.css'

export function Home() {
  const [m, setM] = useState<Metrics>(() => getMetrics(1440, 900))
  const [anton, setAnton] = useState<AntonMetrics>({ capRatio: 0.735, topToCapTop: 0.14 })
  const [theme, setTheme] = useState<StageTheme>(STAGE_THEMES.CLEAR)
  const [delays, setDelays] = useState<number[]>([0, 0, 0, 0, 0, 0, 0])
  const [ready, setReady] = useState(false)
  const switchRef = useRef<() => void>(() => {})

  useEffect(() => {
    const sync = () => setM(getMetrics(innerWidth, innerHeight))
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

  return (
    <div className="gl-root">
      <GlassStage onThemeChange={onThemeChange} onReady={onReady} registerSwitch={registerSwitch} />
      <div className={`gl-veil ${ready ? 'is-gone' : ''}`} aria-hidden="true" />

      <div className="gl-sections">
        {/* Section 0: Hero (CLEAR <-> SOLAR liquid wipe) */}
        <section className="gl-sec" style={{ height: m.vh }} aria-label="Spectrum Safety Glass showcase">
          <h1 className="visually-hidden">
            {theme.word} Double-Glazed Units, Spectrum Safety Glass. {theme.lines.join(' ')}
          </h1>

          <Link
            to="/"
            aria-label="Spectrum Safety Glass, home"
            style={{
              position: 'absolute',
              left: x(m.mobile ? 20 : 56),
              top: y(m.mobile ? 34 : 58),
              transform: 'translateY(-50%)',
              pointerEvents: 'auto',
              textDecoration: 'none',
            }}
          >
            <SpectrumLogo
              variant="header"
              scale={m.s * (m.mobile ? 0.78 : 1.12)}
              inkColor={theme.logoColor}
              subColor={theme.navColor}
              transitionDelay={`${delays[0] ?? 0}s`}
            />
          </Link>

          {!m.mobile && (
            <nav aria-label="Main">
              {[
                { to: '/glass', label: 'GLASS', x: 430, idx: 1 },
                { to: '/applications', label: 'APPLICATIONS', x: 520, idx: 1 },
                { to: '/aluminium', label: 'ALUMINIUM', x: 660, idx: 2 },
                { to: '/projects', label: 'PROJECTS', x: 785, idx: 3 },
                { to: '/professionals', label: 'PROFESSIONALS', x: 900, idx: 4 },
                { to: '/company', label: 'COMPANY', x: 1055, idx: 4 },
              ].map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  className="gl-nav"
                  style={{
                    ...antonPos(16, 58, { left: n.x }),
                    color: theme.navColor,
                    transitionDelay: `${delays[n.idx] ?? 0}s`,
                  }}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          )}

          <Link
            to="/glass"
            className="gl-pill"
            style={{
              ...pillPos(m.mobile ? 320 : 1270, m.mobile ? 34 : 58, m.mobile ? 96 : 124, m.mobile ? 34 : 48, m.mobile ? 12 : 14),
              backgroundColor: theme.pillBg,
              color: theme.pillText,
              transitionDelay: `${delays[5] ?? 0}s`,
            }}
          >
            CATALOGUE
          </Link>

          <button
            type="button"
            className="gl-switch"
            aria-label={`Switch glass specification from ${theme.word} to ${theme.id === 'CLEAR' ? 'SOLAR' : 'CLEAR'}`}
            onClick={() => switchRef.current()}
            style={
              m.mobile
                ? { left: x(20), top: y(470) - sz(160) / 2, width: sz(350), height: sz(160) }
                : { left: x(725) - sz(1209) / 2, top: y(453) - (sz(1209) * 0.4) / 2, width: sz(1209), height: sz(1209) * 0.4 }
            }
          />

          <span
            className="gl-hint"
            style={{
              left: m.mobile ? x(20) : x(56),
              top: m.mobile ? y(726) : y(734),
              fontSize: sz(m.mobile ? 11 : 12),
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
                  ...pillPos(82, 775, 124, 40, 13),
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
                  ...pillPos(202, 775, 92, 40, 12),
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
                  ...pillPos(312, 775, 108, 40, 12),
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
        <section className="gl-sec" style={{ height: m.vh }} aria-label="Double-glazed performance">
          <div className="gl-anton" style={{ ...antonPos(m.mobile ? 64 : 155, m.mobile ? 585 : 222, { right: m.mobile ? 370 : 1384 }), color: STAGE_COLORS.accent }}>
            DOUBLE
          </div>
          <div className="gl-anton" style={{ ...antonPos(m.mobile ? 64 : 155, m.mobile ? 662 : 417, { right: m.mobile ? 370 : 1384 }), color: STAGE_COLORS.accent }}>
            GLAZED
          </div>
          <Link
            to="/glass/insulating/double-glazed-units"
            className="gl-pill"
            style={{
              ...pillPos(m.mobile ? 95 : 840, m.mobile ? 800 : 676, m.mobile ? 148 : 172, m.mobile ? 40 : 52, m.mobile ? 13 : 15),
              backgroundColor: STAGE_COLORS.accent,
              color: '#ffffff',
            }}
          >
            DGU SPECS
          </Link>
        </section>

        {/* Section 2: Outline copy & facade photo sit BEHIND the 3D optical glass */}
        <section className="gl-sec" style={{ height: m.vh }} aria-label="Made in Assam" />

        {/* Section 3: Front headlines + final 3D cross-section turn */}
        <section className="gl-sec" style={{ height: m.vh }} aria-label="Manufacturing capacity">
          <div className="gl-anton" style={{ ...antonPos(m.mobile ? 52 : 128, m.mobile ? 330 : 244, { right: m.mobile ? 370 : 1384 }), color: STAGE_COLORS.accent }}>
            2.8 × 5.0M
          </div>
          <div className="gl-anton" style={{ ...antonPos(m.mobile ? 52 : 128, m.mobile ? 392 : 401, { right: m.mobile ? 370 : 1384 }), color: STAGE_COLORS.accent }}>
            FURNACE
          </div>
          <Link
            to="/quote"
            className="gl-pill"
            style={{
              ...pillPos(m.mobile ? 95 : 1226, m.mobile ? 795 : 616, m.mobile ? 148 : 158, m.mobile ? 40 : 50, m.mobile ? 13 : 15),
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
