import { useId } from 'react'

type SpectrumLogoProps = {
  /** 'header' places the S-prism beside the wordmark; 'footer' stacks it cleanly above. */
  variant?: 'header' | 'footer'
  /** Primary wordmark ink (default adapts to light/dark context). */
  inkColor?: string
  /** Subtitle ("SAFETY GLASS") ink color. */
  subColor?: string
  /** Optional explicit scale factor (used by the responsive Home `/` WebGL frame). */
  scale?: number
  /** CSS transition delay for synchronized Home hero wipe recoloring. */
  transitionDelay?: string
}

/**
 * Redesigned architectural vector lockup faithful to Spectrum Safety Glass Logo.png:
 * keeps the interlocking faceted S-prism emblem paired with Anton + Archivo Narrow typography,
 * adapting seamlessly between light headers (#f3f5f8 / #dce8f8) and dark footers (#0d1117).
 */
export function SpectrumLogo({
  variant = 'header',
  inkColor,
  subColor,
  scale = 1,
  transitionDelay,
}: SpectrumLogoProps) {
  const uid = useId().replace(/:/g, '')
  const gTop = `${uid}-top`
  const gLeft = `${uid}-left`
  const gRight = `${uid}-right`
  const gBot = `${uid}-bot`

  const isFooter = variant === 'footer'
  const markH = Math.round((isFooter ? 46 : 32) * scale)
  const markW = Math.round(markH * (100 / 74))

  const wordColor = inkColor ?? (isFooter ? '#f3f5f8' : 'var(--color-ink)')
  const subInk = subColor ?? (isFooter ? 'var(--color-on-night-2)' : 'var(--color-ink-2)')
  const transitionStyle = transitionDelay
    ? { transition: 'color 0.35s ease', transitionDelay }
    : { transition: 'color 0.2s ease' }

  const mark = (
    <svg
      width={markW}
      height={markH}
      viewBox="0 0 100 74"
      fill="none"
      aria-hidden="true"
      style={{ flex: 'none', width: markW, height: markH, display: 'block' }}
    >
      <defs>
        <linearGradient id={gTop} x1="12" y1="22" x2="82" y2="2">
          <stop offset="0%" stopColor="#0066e6" />
          <stop offset="55%" stopColor="#009eff" />
          <stop offset="100%" stopColor="#00d2ff" />
        </linearGradient>
        <linearGradient id={gLeft} x1="4" y1="28" x2="54" y2="56">
          <stop offset="0%" stopColor="#0094ff" />
          <stop offset="55%" stopColor="#0066e6" />
          <stop offset="100%" stopColor="#0042b8" />
        </linearGradient>
        <linearGradient id={gRight} x1="46" y1="18" x2="96" y2="46">
          <stop offset="0%" stopColor="#004bc4" />
          <stop offset="65%" stopColor="#0078f0" />
          <stop offset="100%" stopColor="#00a6ff" />
        </linearGradient>
        <linearGradient id={gBot} x1="18" y1="72" x2="90" y2="48">
          <stop offset="0%" stopColor="#00a6ff" />
          <stop offset="55%" stopColor="#0098fa" />
          <stop offset="100%" stopColor="#00c8ff" />
        </linearGradient>
      </defs>

      {/* Upper S-hook: top horizontal chamfer + left downward bevel arm */}
      <polygon points="26.8,0 82.8,0 68.4,15.6 33.8,15.6 22.2,28.2 0.2,28.2" fill={`url(#${gTop})`} />
      <polygon points="0.2,28.2 22.2,28.2 55.6,53.6 24.4,53.6" fill={`url(#${gLeft})`} />

      {/* Lower interlocking S-hook: upper-right downward arm + bottom chamfer */}
      <polygon points="44.4,20.4 75.6,20.4 99.8,45.8 77.8,45.8" fill={`url(#${gRight})`} />
      <polygon points="77.8,45.8 99.8,45.8 73.2,74.0 17.2,74.0 31.6,58.4 66.2,58.4" fill={`url(#${gBot})`} />
    </svg>
  )

  if (isFooter) {
    return (
      <span
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          width: 'fit-content',
          lineHeight: 1,
        }}
      >
        {mark}
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              lineHeight: 0.92,
              color: wordColor,
              ...transitionStyle,
            }}
          >
            SPECTRUM
          </span>
          <span
            style={{
              fontFamily: 'var(--font-label)',
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.38em',
              textTransform: 'uppercase',
              lineHeight: 1,
              color: subInk,
              paddingLeft: '0.38em',
              ...transitionStyle,
            }}
          >
            SAFETY GLASS
          </span>
        </span>
      </span>
    )
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.round(10 * scale),
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {mark}
      <span style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: Math.max(2, Math.round(2 * scale)) }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: Math.round(23 * scale),
            letterSpacing: '0.02em',
            textTransform: 'uppercase',
            lineHeight: 0.92,
            color: wordColor,
            ...transitionStyle,
          }}
        >
          SPECTRUM
        </span>
        <span
          style={{
            fontFamily: 'var(--font-label)',
            fontSize: Math.max(7.5, +(8.5 * scale).toFixed(1)),
            fontWeight: 600,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            lineHeight: 1,
            color: subInk,
            ...transitionStyle,
          }}
        >
          SAFETY GLASS
        </span>
      </span>
    </span>
  )
}
