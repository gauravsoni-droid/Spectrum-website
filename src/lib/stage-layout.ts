// Shared scaling, coordinates, states, and object layout for the 4-section 3D square glass home stage.

export type StageId = 'CLEAR' | 'SOLAR'

export type StageTheme = {
  id: StageId
  word: string
  bg: string
  wordColor: string
  copyColor: string
  badgeFill: string
  badgeText: string
  badgeLabel: string
  navColor: string
  logoColor: string
  pillBg: string
  pillText: string
  lines: [string, string]
  /** Beer-Lambert RGB absorption coefficients (scaled by 0.57 / S per px). */
  absorption: [number, number, number]
  ior: number
  reflectionStrength: number
}

export const STAGE_THEMES: Record<StageId, StageTheme> = {
  CLEAR: {
    id: 'CLEAR',
    word: 'CLEAR',
    bg: '#f3f5f8',
    wordColor: '#006ae4',
    copyColor: '#0d1117',
    badgeFill: '#0d1117',
    badgeText: '#ffffff',
    badgeLabel: '2.8×5M',
    navColor: '#4a5361',
    logoColor: '#0d1117',
    pillBg: '#006ae4',
    pillText: '#ffffff',
    lines: ['Crystal clarity. Toughened safety.', 'Processed architectural glass made in Assam for Northeast India.'],
    // Subtle emerald-aqua float-glass edge absorption
    absorption: [0.34, 0.06, 0.09],
    ior: 1.62,
    reflectionStrength: 1.35,
  },
  SOLAR: {
    id: 'SOLAR',
    word: 'SOLAR',
    bg: '#dce8f8',
    wordColor: '#0d1117',
    copyColor: '#0d1117',
    badgeFill: '#006ae4',
    badgeText: '#ffffff',
    badgeLabel: 'LOW-E',
    navColor: '#1e2a3b',
    logoColor: '#006ae4',
    pillBg: '#0d1117',
    pillText: '#ffffff',
    lines: ['Low-E coating. Solar control.', 'Double-glazed units that cut heat while keeping daylight crisp.'],
    // Cool sapphire solar-control absorption
    absorption: [0.58, 0.22, 0.03],
    ior: 1.645,
    reflectionStrength: 1.55,
  },
}

export const STAGE_COLORS = {
  stage: '#f3f5f8',
  ink: '#0d1117',
  accent: '#006ae4',
  label: '#5c6675',
  divider: '#d4dbe4',
}

export type Metrics = {
  vw: number
  vh: number
  mobile: boolean
  fw: number
  fh: number
  s: number
  ox: number
  oy: number
  secH: [number, number, number, number]
  secTops: [number, number, number, number]
}

export function getMetrics(vw: number, vh: number): Metrics {
  const mobile = vw < 820 || vw / Math.max(1, vh) < 0.9
  const fw = mobile ? 390 : 1440
  const fh = mobile ? 620 : 900
  const s = mobile ? vw / fw : Math.min(vw / fw, vh / fh)
  const ox = mobile ? 0 : (vw - fw * s) / 2
  const oy = mobile ? 0 : (vh - fh * s) / 2
  const secH: [number, number, number, number] = mobile
    ? [Math.round(620 * s), Math.round(520 * s), Math.round(530 * s), Math.round(620 * s)]
    : [vh, vh, vh, vh]
  const secTops: [number, number, number, number] = [
    0,
    secH[0],
    secH[0] + secH[1],
    secH[0] + secH[1] + secH[2],
  ]
  return { vw, vh, mobile, fw, fh, s, ox, oy, secH, secTops }
}

/** Exact measured UV rectangles on public/images/dgu-objects.webp (2048x2048). */
export const OBJECT_CELLS = [
  { x: 0.1577, y: 0.1396, w: 0.2002, h: 0.2236 }, // 0: 4-arm spider fitting
  { x: 0.6392, y: 0.1401, w: 0.2148, h: 0.2261 }, // 1: anodized aluminium corner profile
  { x: 0.1792, y: 0.6411, w: 0.1494, h: 0.2085 }, // 2: stainless steel patch clamp
  { x: 0.6489, y: 0.6855, w: 0.1733, h: 0.1226 }, // 3: pair of standoff fixings
]

export type FloatingItem = {
  section: number
  cell: number
  x: number
  y: number
  width: number
  rot: number
  parallax: number
  idle?: boolean
}

export const DESKTOP_OBJECTS: FloatingItem[] = [
  { section: 0, cell: 0, x: 1090, y: 225, width: 170, rot: -0.25, parallax: 1.0, idle: true },
  { section: 1, cell: 1, x: 695, y: 195, width: 175, rot: 0.12, parallax: 1.5 },
  { section: 1, cell: 2, x: 860, y: 175, width: 78, rot: -0.2, parallax: 1.5 },
  { section: 1, cell: 3, x: 1215, y: 590, width: 110, rot: 0.35, parallax: 1.5 },
  { section: 1, cell: 2, x: 960, y: 695, width: 84, rot: 0.55, parallax: 1.5 },
  { section: 1, cell: 0, x: 1120, y: 745, width: 145, rot: 0.15, parallax: 1.5 },
  { section: 2, cell: 2, x: 790, y: 735, width: 92, rot: 0.12, parallax: 1.5 },
  { section: 2, cell: 1, x: 1335, y: 675, width: 120, rot: 0.42, parallax: 1.5 },
  { section: 2, cell: 3, x: 1190, y: 740, width: 96, rot: -0.18, parallax: 1.5 },
  { section: 3, cell: 0, x: 615, y: 175, width: 150, rot: 0.4, parallax: 1.5 },
  { section: 3, cell: 1, x: 430, y: 760, width: 190, rot: -0.25, parallax: 1.5 },
  { section: 3, cell: 3, x: 205, y: 785, width: 86, rot: 0.08, parallax: 1.5 },
]

export const MOBILE_OBJECTS: FloatingItem[] = [
  { section: 0, cell: 0, x: 84, y: 148, width: 86, rot: -0.25, parallax: 1.0, idle: true },
  { section: 1, cell: 1, x: 308, y: 74, width: 78, rot: 0.12, parallax: 1.5 },
  { section: 1, cell: 2, x: 60, y: 295, width: 48, rot: 0.45, parallax: 1.5 },
  { section: 2, cell: 3, x: 315, y: 206, width: 68, rot: 0.25, parallax: 1.5 },
  { section: 3, cell: 0, x: 316, y: 515, width: 76, rot: 0.3, parallax: 1.5 },
]

export type AntonMetrics = { capRatio: number; topToCapTop: number }

export function measureAnton(): AntonMetrics {
  if (typeof document === 'undefined') return { capRatio: 0.735, topToCapTop: 0.14 }
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  ctx.font = '400 100px Anton'
  const m = ctx.measureText('H')
  const ascent = m.actualBoundingBoxAscent || 73.5
  const fontAscent = m.fontBoundingBoxAscent || 88
  return {
    capRatio: ascent / 100,
    topToCapTop: Math.max(0, (fontAscent - ascent) / 100),
  }
}

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
