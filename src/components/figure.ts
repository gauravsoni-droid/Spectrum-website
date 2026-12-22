import * as THREE from 'three'
import { Batch, ss, TAU, turned } from './stage3d'

// A jointed person for the 3D scenes, 1.72 m tall, facing +z, origin on the floor between the feet.
// `pose` takes angles in radians, left then right; a standing or walking figure is always lowered onto its lower foot.

type Two = [number, number]
export type Pose = {
  /** Forward from hanging straight down. */
  thigh?: Two
  knee?: Two
  arm?: Two
  elbow?: Two
  /** Arms away from the body. */
  out?: Two
  lean?: number
  nod?: number
  look?: number
  /** Seated: the height of the hips. */
  seat?: number
}

const THIGH = 0.43
const SHIN = 0.41
const FOOT = 0.06

export function figure(look: { top: number; legs: number; skin: number; hair: number; bun?: boolean; helmet?: number }) {
  const std = (color: number, roughness: number) => new THREE.MeshPhysicalMaterial({ color, roughness, sheen: 0.4 })
  const top = std(look.top, 0.8)
  const legs = std(look.legs, 0.8)
  const skin = std(look.skin, 0.6)
  const hair = new THREE.MeshPhysicalMaterial({ color: look.hair, roughness: 0.75 })
  const g = new THREE.Group()
  const hips = new THREE.Group()
  const chest = new THREE.Group()
  const head = new THREE.Group()
  g.add(hips)
  hips.add(chest)
  chest.add(head)

  new Batch(chest)
    .put(top, turned([[0.0001, -0.07], [0.165, -0.07], [0.168, 0.02], [0.15, 0.16], [0.168, 0.36], [0.166, 0.45], [0.105, 0.53], [0.056, 0.56], [0.0001, 0.56]]).body.rotateZ(Math.PI / 2).scale(1.12, 1, 0.72))
    .put(skin, new THREE.CylinderGeometry(0.043, 0.047, 0.12, 20), 0, 0.59, 0)
    .done()
  head.position.y = 0.62
  const h = new Batch(head).put(skin, new THREE.SphereGeometry(0.1, 64, 48).scale(0.88, 1.14, 0.96), 0, 0.1, 0.012)
  h.put(hair, new THREE.SphereGeometry(0.109, 64, 48, 0, TAU, 0, 1.75).scale(0.92, 1.12, 1).rotateX(-0.42), 0, 0.118, -0.006)
  if (look.bun) h.put(hair, new THREE.SphereGeometry(0.05, 20, 14), 0, 0.1, -0.125)
  if (look.helmet) h.put(std(look.helmet, 0.35), new THREE.SphereGeometry(0.124, 48, 24, 0, TAU, 0, 1.5).scale(0.96, 1, 1.08), 0, 0.125, 0).put(std(look.helmet, 0.35), new THREE.CylinderGeometry(0.135, 0.14, 0.012, 40).scale(0.93, 1, 1.12), 0, 0.133, 0.012)
  h.done()

  /** A limb hanging from its joint. */
  const limb = (into: THREE.Object3D, m: THREE.Material, r: number, len: number, x: number, y: number) => {
    const j = new THREE.Group()
    j.position.set(x, y, 0)
    new Batch(j).put(m, new THREE.CapsuleGeometry(r, len, 6, 20), 0, -len / 2, 0).done()
    into.add(j)
    return j
  }
  const side = ([-1, 1] as const).map((s) => {
    const thigh = limb(hips, legs, 0.074, THIGH, s * 0.085, 0)
    const shin = limb(thigh, legs, 0.055, SHIN - 0.05, 0, -THIGH)
    const foot = new THREE.Group()
    foot.position.y = -SHIN
    new Batch(foot).put(hair, new THREE.CapsuleGeometry(0.04, 0.15, 6, 16).rotateX(Math.PI / 2).scale(1, 0.75, 1), 0, -FOOT + 0.03, 0.05).done()
    shin.add(foot)
    const arm = limb(chest, top, 0.047, 0.27, s * 0.205, 0.45)
    const fore = limb(arm, top, 0.04, 0.22, 0, -0.27)
    new Batch(fore).put(skin, new THREE.SphereGeometry(0.043, 16, 12), 0, -0.27, 0).done()
    return { s, thigh, shin, foot, arm, fore }
  })

  function pose({ thigh = [0, 0], knee = [0, 0], arm = [0.04, 0.04], elbow = [0.18, 0.18], out = [0.07, 0.07], lean = 0, nod = 0, look: turn = 0, seat }: Pose) {
    let y = 0
    side.forEach((l, i) => {
      l.thigh.rotation.x = -thigh[i]
      l.shin.rotation.x = knee[i]
      l.foot.rotation.x = (thigh[i] - knee[i]) * (seat ? 1 : 0.75)
      l.arm.rotation.set(-arm[i] - lean, 0, l.s * out[i])
      l.fore.rotation.x = -elbow[i]
      y = Math.max(y, THIGH * Math.cos(thigh[i]) + SHIN * Math.cos(thigh[i] - knee[i]) + FOOT)
    })
    hips.position.y = seat ?? y
    chest.rotation.x = lean
    head.rotation.set(nod, turn, 0)
  }
  pose({})
  /** The right hand, for something to carry. */
  return { g, pose, hand: side[1].fore }
}

/** A walking pose after `d` metres; `k` (0 to 1) brings the walk to a stand. */
export function walk(d: number, k = 1): Pose {
  const a = (d / 1.42) * TAU
  const s = Math.sin(a)
  const c = Math.cos(a)
  const bend = (x: number) => k * (0.1 + 0.85 * Math.max(0, x) ** 1.4)
  return {
    thigh: [0.44 * s * k, -0.44 * s * k],
    knee: [bend(c), bend(-c)],
    arm: [-0.4 * s * k, 0.4 * s * k],
    elbow: [0.2 + 0.2 * k, 0.2 + 0.2 * k],
    lean: 0.04 * k,
  }
}

/** From time `a` to `b` along `pts`, then standing, turned to `then`. */
export type Walk = { a: number; b: number; pts: [number, number][]; then: number }
const RAMP = 0.35
/** Walks between stands: where somebody is at T, which way they face, and how far they have walked. */
export function track(walks: Walk[]) {
  const all = walks.map((w) => {
    const curve = new THREE.CatmullRomCurve3(w.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
    return { ...w, curve, len: curve.getLength() }
  })
  const blend = (a: number, b: number, k: number) => a + (((((b - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI) * k
  return (t: number) => {
    let i = 0
    while (i + 1 < all.length && t >= all[i + 1].a) i++
    const w = all[i]
    const long = w.b - w.a
    const s = Math.min(long, Math.max(0, t - w.a))
    const u = (s < RAMP ? (s * s) / 2 / RAMP : s > long - RAMP ? long - RAMP - (long - s) ** 2 / 2 / RAMP : s - RAMP / 2) / (long - RAMP)
    const p = w.curve.getPointAt(u)
    const q = w.curve.getTangentAt(u)
    const before = i ? all[i - 1].then : Math.atan2(q.x, q.z)
    const face = blend(blend(before, Math.atan2(q.x, q.z), ss(0, 0.4, s)), w.then, ss(long - 0.3, long + 0.15, t - w.a))
    return { x: p.x, z: p.z, face, d: w.len * u, k: Math.min(1, s / RAMP, (long - s) / RAMP) }
  }
}
