// One autoclave cycle as schematic curves over 0 to 1, with no figures: heat falls first, pressure is released last.
// Shared by the 3D scene (laminating-line.ts) and the text and meters under it (glass-stages.tsx).

const ramp = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Where load, heat up, hold, cool down and unload begin. */
export const PHASES = [0, 0.2, 0.4, 0.62, 0.82]
export const heat = (u: number) => ramp(0.21, 0.38, u) * (1 - ramp(0.62, 0.8, u))
export const pressure = (u: number) => ramp(0.23, 0.4, u) * (1 - ramp(0.8, 0.84, u))
