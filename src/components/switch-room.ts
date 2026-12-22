import * as THREE from 'three'
import { figure } from './figure'
import { Batch, box, cyl, floorDrawing, lerp, rng, runStage, ss, TAU, type Mats, type StartStage, type Station, type V3 } from './stage3d'

// The switchable glass scene: a meeting cabin with a glass front and side. Its two steps are the two states of the
// switch beside the text: 0 power on (clear), 1 power off (frosted). In each the panes change one after another, then
// the camera moves in on a sample of the glass, pulled apart, to show what the liquid crystals in the film do, and
// back out, where a chosen state stays. x runs along the front, z towards the viewer.

const X0 = -1.9 // the glass front, from the wall with the switch to the glass corner
const X1 = 1.9
const FRONT = 1.2
const BACK = -1.3
const H = 2.44
const LONG = 10.5

function room(g: THREE.Group, m: Mats) {
  const std = (color: number, roughness: number, metalness = 0) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness })
  const wall = std(0xe9e1d2, 0.9)
  const felt = std(0x2f5a50, 0.95)
  const oak = std(0xb08a5c, 0.55)
  const stone = std(0xb9b4a8, 0.85)
  const joint = std(0x9d988d, 0.9)
  const frame = std(0x33393b, 0.4, 0.5)
  const b = new Batch(g)
  // the floor outside runs on past the left edge of the screen; the cabin has boards
  b.put(stone, new THREE.BoxGeometry(12, 0.1, 4.3), X1 + 0.75 - 6, -0.055, 0.45)
  for (let i = 0; i < 13; i++) b.put(joint, new THREE.BoxGeometry(0.008, 0.002, 4.3), X1 + 0.75 - i * 0.95, -0.004, 0.45)
  for (const z of [1.65]) b.put(joint, new THREE.BoxGeometry(12, 0.002, 0.008), X1 + 0.75 - 6, -0.004, z)
  b.put(oak, new THREE.BoxGeometry(4.4, 0.03, FRONT - BACK), -0.28, 0, (FRONT + BACK) / 2)
  // back wall with felt slats, left wall, and the short front wall that carries the switch
  b.put(wall, new THREE.BoxGeometry(4.5, H + 0.06, 0.12), -0.29, H / 2 - 0.02, BACK - 0.06)
  for (let i = 0; i < 33; i++) b.put(felt, box(0.1, H - 0.06, 0.035, 0.01), -2.38 + 0.06 + i * 0.13, H / 2, BACK + 0.018)
  b.put(wall, new THREE.BoxGeometry(0.12, H + 0.06, FRONT - BACK + 0.12), -2.48, H / 2 - 0.02, (FRONT + BACK) / 2)
  b.put(wall, new THREE.BoxGeometry(0.64, H + 0.06, 0.12), -2.22, H / 2 - 0.02, FRONT)
  // ceiling, with a dark edge over the glass
  b.put(wall, new THREE.BoxGeometry(4.56, 0.08, FRONT - BACK + 0.24), -0.29, H + 0.05, (FRONT + BACK) / 2)
  b.put(frame, box(X1 - X0 + 0.1, 0.07, 0.09, 0.008), (X0 + X1) / 2, H - 0.02, FRONT).put(frame, box(0.09, 0.07, FRONT - BACK, 0.008), X1, H - 0.02, (FRONT + BACK) / 2)
  b.put(frame, box(X1 - X0 + 0.1, 0.05, 0.09, 0.008), (X0 + X1) / 2, 0.02, FRONT).put(frame, box(0.09, 0.05, FRONT - BACK, 0.008), X1, 0.02, (FRONT + BACK) / 2)
  for (const x of [X0, X1]) b.put(frame, box(0.06, H, 0.08, 0.008), x, H / 2, FRONT)
  b.put(frame, box(0.08, H, 0.06, 0.008), X1, H / 2, BACK + 0.03)
  // the first pane is the door: its handle
  const step = (X1 - X0) / 3
  for (const z of [-0.055, 0.055]) b.put(m.steel, cyl(0.014, 0.7, 'y', 16), X0 + step - 0.12, 1.08, FRONT + z)
  for (const y of [0.8, 1.36]) b.put(m.steel, cyl(0.01, 0.11, 'z', 12), X0 + step - 0.12, y, FRONT)
  // outside: a bench and a plant by the switch
  b.put(oak, box(1.2, 0.07, 0.4, 0.02), -3.75, 0.43, 0.75)
  for (const x of [-4.2, -3.3]) b.put(frame, box(0.05, 0.4, 0.34, 0.01), x, 0.2, 0.75)
  plant(b, m, -2.95, 0.72, 4)
  plant(b, m, 1.55, -1, 11)

  // table, chairs, laptop and cups
  b.put(oak, cyl(1, 0.04, 'y', 72).scale(0.92, 1, 0.42), TX, 0.74, TZ).put(frame, cyl(0.05, 0.72, 'y', 24), TX, 0.36, TZ).put(frame, cyl(0.36, 0.02, 'y', 48), TX, 0.025, TZ)
  const chair = (x: number, z: number, turn: number) => {
    const at = (geo: THREE.BufferGeometry, y: number, dz = 0, dx = 0) => geo.translate(dx, y, dz).rotateY(turn).translate(x, 0, z)
    b.put(m.amber, at(box(0.44, 0.06, 0.42, 0.028), 0.45)).put(m.amber, at(box(0.42, 0.36, 0.05, 0.024), 0.72, -0.23))
    for (const sx of [-0.17, 0.17]) for (const sz of [-0.17, 0.17]) b.put(frame, at(cyl(0.012, 0.44, 'y', 10), 0.23, sz, sx))
  }
  chair(TX - 1.02, TZ, Math.PI / 2)
  chair(TX + 0.12, TZ - 0.66, 0)
  b.put(m.steel, box(0.22, 0.012, 0.32, 0.005), TX - 0.55, 0.767, TZ).put(m.steel, new THREE.BoxGeometry(0.01, 0.22, 0.32).rotateZ(-0.3), TX - 0.41, 0.87, TZ)
  for (const [x, z] of [[TX + 0.35, TZ - 0.12], [TX - 0.25, TZ + 0.2]]) b.put(m.white, cyl(0.032, 0.08, 'y', 24, 0.038), x, 0.8, z)
  // the screen: bars and a line, no words
  b.put(frame, box(1.3, 0.78, 0.04, 0.012), 0.5, 1.42, BACK + 0.06)
  const lit = (color: number) => new THREE.MeshBasicMaterial({ color })
  b.put(lit(0xdfeee8), new THREE.PlaneGeometry(1.23, 0.71), 0.5, 1.42, BACK + 0.082)
  const bar = lit(0x2f7d69)
  for (const [i, h] of [0.16, 0.24, 0.2, 0.34, 0.42].entries()) b.put(bar, new THREE.PlaneGeometry(0.09, h), 0.07 + i * 0.15, 1.16 + h / 2, BACK + 0.084)
  b.put(lit(0xc79a4b), new THREE.CircleGeometry(0.13, 40, 0.6, 4.6), 0.93, 1.5, BACK + 0.084)
  // two pendants
  for (const x of [TX - 0.4, TX + 0.4]) {
    b.put(frame, cyl(0.006, 0.62, 'y', 8), x, H - 0.31, TZ).put(m.amber, cyl(0.15, 0.13, 'y', 40, 0.05), x, H - 0.68, TZ)
    b.put(lit(0xfff0cf), new THREE.CircleGeometry(0.135, 32).rotateX(Math.PI / 2), x, H - 0.747, TZ)
  }
  b.done()
  for (const [x, y, z, k] of [[TX, 1.6, TZ + 0.25, 3.4], [1.1, 2.1, 0.2, 2]]) {
    const l = new THREE.PointLight(0xffe0b8, k, 6, 1.6)
    l.position.set(x, y, z)
    g.add(l)
  }
}
const TX = -0.6 // the table
const TZ = -0.15

function plant(b: Batch, m: Mats, x: number, z: number, seed: number) {
  const leaf = new THREE.MeshPhysicalMaterial({ color: 0x4f7f5b, roughness: 0.6 })
  const r = rng(seed)
  b.put(m.white, cyl(0.13, 0.3, 'y', 32, 0.17), x, 0.15, z)
  for (let i = 0; i < 15; i++) b.put(leaf, new THREE.SphereGeometry(1, 14, 8).scale(0.06, 0.28 + r() * 0.16, 0.012).translate(0, 0.32, 0).rotateX(0.2 + r() * 0.6).rotateY((i / 15) * TAU * 2.3), x, 0.28, z)
}

/** One pane of the cabin: clear glass, and the frost that comes and goes on it. */
function pane(g: THREE.Group, m: Mats, w: number, at: V3, turned: boolean) {
  const o = new THREE.Group()
  o.position.set(...at)
  if (turned) o.rotation.y = Math.PI / 2
  const h = H - 0.1
  const glass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.014, h, 0.03), [m.edge, m.edge, m.edge, m.edge, m.face, m.face])
  glass.renderOrder = 3
  const frostMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0, thickness: 0.14, ior: 1.3, metalness: 0 })
  const milkMat = new THREE.MeshBasicMaterial({ color: 0xeef3ef, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  const sheet = new THREE.PlaneGeometry(w - 0.014, h)
  const frost = new THREE.Mesh(sheet, frostMat)
  const milk = new THREE.Mesh(sheet, milkMat)
  frost.renderOrder = 1
  milk.renderOrder = 2
  milk.position.z = 0.004
  o.add(glass, frost, milk)
  g.add(o)
  return (f: number) => {
    frost.visible = milk.visible = f > 0.01
    frostMat.roughness = 0.85 * f
    milkMat.opacity = 0.5 * f
  }
}

function build(scene: THREE.Scene, m: Mats): Station[] {
  const g = new THREE.Group()
  scene.add(g)
  room(g, m)
  const drawing = floorDrawing('', 6.6, 5.4, '#5d6f69')
  drawing.position.set(-0.2, -0.1, 0.2)
  scene.add(drawing)

  const step = (X1 - X0) / 3
  const deep = (FRONT - BACK - 0.06) / 2
  const panes = [
    ...[0, 1, 2].map((i) => pane(g, m, step, [X0 + step * (i + 0.5), H / 2, FRONT], false)),
    ...[1, 0].map((i) => pane(g, m, deep, [X1, H / 2, BACK + 0.06 + deep * (i + 0.5)], true)),
  ]

  // the wall switch, drawn a little larger than life
  const plate = new THREE.Group()
  plate.position.set(-2.2, 1.22, FRONT + 0.065)
  new Batch(plate).put(m.dark, box(0.2, 0.28, 0.02, 0.008)).done()
  const rocker = new THREE.Mesh(box(0.12, 0.17, 0.03, 0.01), m.white)
  rocker.position.set(0, -0.02, 0.014)
  const ledMat = new THREE.MeshBasicMaterial()
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.011, 24), ledMat)
  led.position.set(0, 0.105, 0.012)
  plate.add(rocker, led)
  g.add(plate)

  // three people in a meeting
  const lead = figure({ top: 0xefe7d8, legs: 0x33464a, skin: 0x8d5f45, hair: 0x1f1b1a, bun: true })
  lead.g.position.set(1.2, 0.015, -0.78)
  lead.g.rotation.y = -0.75
  const left = figure({ top: 0x3b7a69, legs: 0x3a3f42, skin: 0xa8734f, hair: 0x241d1a })
  left.g.position.set(TX - 1, 0.015, TZ)
  left.g.rotation.y = Math.PI / 2
  const mid = figure({ top: 0xc98a55, legs: 0x4a4f4c, skin: 0x7a4f39, hair: 0x17130f, bun: true })
  mid.g.position.set(TX + 0.12, 0.015, TZ - 0.64)
  g.add(lead.g, left.g, mid.g)
  const people = (t: number) => {
    const talk = Math.sin(t * 1.7) * 0.5 + Math.sin(t * 2.9) * 0.3
    lead.pose({ arm: [1.5 + talk * 0.14, 0.35], elbow: [0.35 + talk * 0.2, 1.3 + talk * 0.12], out: [0.5, 0.12], look: 0.25 + 0.3 * Math.sin(t * 0.6), thigh: [0.05, -0.04], knee: [0.04, 0.02] })
    left.pose({ seat: 0.54, thigh: [1.5, 1.5], knee: [1.5, 1.42], arm: [0.75, 0.8 + 0.05 * Math.sin(t * 5)], elbow: [0.95, 0.9], lean: 0.08, look: 0.5 + 0.25 * Math.sin(t * 0.5 + 1), nod: 0.08 })
    mid.pose({ seat: 0.54, thigh: [1.5, 1.45], knee: [1.5, 1.5], arm: [0.7, 0.8], elbow: [1.1, 1], out: [0.02, 0.02], lean: 0.1, look: 0.7 + 0.12 * Math.sin(t * 0.8), nod: 0.05 + 0.06 * Math.sin(t * 2.2) })
  }

  // ---- the sample: pane, film and pane drawn forward out of the glass, with thin lines back to where they came from
  const S = 0.56
  const at: V3 = [0.98, 1.4, FRONT]
  const sample = new THREE.Group()
  sample.position.set(...at)
  g.add(sample)
  const slab = (d: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(S, S, d), [m.edge, m.edge, m.edge, m.edge, m.face, m.face])
    mesh.renderOrder = 4
    sample.add(mesh)
    return mesh
  }
  const inner = slab(0.05)
  const outer = slab(0.05)
  const film = new THREE.Group()
  sample.add(film)
  const filmMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f7f4, roughness: 0.5, transparent: true, depthWrite: false })
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(S, S, 0.075), filmMat)
  sheet.renderOrder = 5
  const edge = new Batch(film)
  edge.put(m.amber, new THREE.BoxGeometry(S, 0.02, 0.079), 0, S / 2 - 0.01, 0).put(m.amber, new THREE.BoxGeometry(S, 0.02, 0.079), 0, -S / 2 + 0.01, 0).done()
  const rows = 9
  const r = rng(77)
  const rods = Array.from({ length: rows * rows * 2 }, (_, i) => {
    const k = Math.floor(i / 2)
    const u = (v: number) => ((v + 0.5) / rows - 0.5) * (S - 0.06) + (r() - 0.5) * 0.012
    return { p: new THREE.Vector3(u(k % rows), u(Math.floor(k / rows)), (i % 2 ? 1 : -1) * 0.019), loose: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * TAU, r() * TAU, r() * TAU)), d: r() }
  })
  const rodMat = new THREE.MeshPhysicalMaterial({ color: 0x1f7a64, roughness: 0.4 })
  const crystals = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0062, 0.036, 4, 10).rotateX(Math.PI / 2), rodMat, rods.length)
  crystals.frustumCulled = false
  film.add(sheet, crystals)
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x3f4f4a, transparent: true, opacity: 0.6 })
  const lines = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 1), lineMat)
    l.position.set((x * S) / 2, (y * S) / 2, 0)
    sample.add(l)
    return l
  })
  // light from the room: it passes straight through the lined-up crystals, or is scattered by the loose ones
  const rays = Array.from({ length: 54 }, (_, i) => {
    const a = r() * TAU
    const k = 0.35 + r() * 0.75
    return { x: ((i % 6) / 5 - 0.5) * (S - 0.14), y: ((Math.floor(i / 6) % 3) / 2 - 0.5) * (S - 0.18), p: Math.floor(i / 18) / 3 + (i % 18) * 0.017, dir: new THREE.Vector3(Math.sin(k) * Math.cos(a), Math.sin(k) * Math.sin(a), Math.cos(k)) }
  })
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xd08a1c })
  const light = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0055, 0.1, 3, 8).rotateX(Math.PI / 2), rayMat, rays.length)
  light.frustumCulled = false
  sample.add(light)
  const o = new THREE.Object3D()
  const Z = new THREE.Vector3(0, 0, 1)
  const GAP = [0.26, 0.68, 1.1] // where the three layers come to rest in front of the glass

  /** Everything, for frost `f` (0 clear, 1 frosted) that changes at the start of the step. */
  const set = (t: number, on: boolean) => {
    people(t)
    rocker.rotation.x = on ? -0.13 : 0.13
    ledMat.color.set(on ? 0x59d6ae : 0x59615f)
    panes.forEach((p, i) => {
      const k = ss(0.35 + i * 0.16, 1.15 + i * 0.16, t)
      p(on ? 1 - k : k)
    })
    const s = ss(2.7, 4, t) * (1 - ss(8, 9.2, t))
    sample.visible = s > 0.005
    if (!sample.visible) return
    // the sample starts in the other state and changes in view, so the crystals are seen to turn
    const order = ss(4.5, 5.5, t)
    inner.position.z = GAP[0] * s
    film.position.z = GAP[1] * s
    outer.position.z = GAP[2] * s
    lineMat.opacity = 0.6 * s
    for (const l of lines) l.scale.z = Math.max(0.001, GAP[2] * s), (l.position.z = (GAP[2] * s) / 2)
    filmMat.opacity = lerp(0.1, 0.5, on ? 1 - order : order)
    rods.forEach((q, i) => {
      const k = ss(4.4 + q.d * 0.5, 5.2 + q.d * 0.5, t)
      o.position.copy(q.p)
      o.quaternion.identity().slerp(q.loose, on ? 1 - k : k)
      o.scale.setScalar(1)
      o.updateMatrix()
      crystals.setMatrixAt(i, o.matrix)
    })
    crystals.instanceMatrix.needsUpdate = true
    const show = ss(3.8, 4.3, t) * (1 - ss(7.6, 8, t))
    const L = 1.95
    rays.forEach((q, i) => {
      const z = ((t * 0.42 + q.p) % 1) * L
      const past = z - GAP[1]
      const met = t - past / (L * 0.42) // when this one met the film
      const loose = on ? 1 - ss(4.6, 5.3, met) : ss(4.6, 5.3, met)
      let k = show * ss(0, 0.12, z) * (1 - ss(L - 0.35, L, z))
      o.position.set(q.x, q.y, z)
      o.quaternion.identity()
      if (past > 0 && loose > 0.5) {
        o.position.set(q.x + q.dir.x * past, q.y + q.dir.y * past, GAP[1] + q.dir.z * past)
        o.quaternion.setFromUnitVectors(Z, q.dir)
        k *= 1 - ss(0.3, 0.6, past)
      }
      o.scale.setScalar(Math.max(k, 0.0001))
      o.updateMatrix()
      light.setMatrixAt(i, o.matrix)
    })
    light.instanceMatrix.needsUpdate = true
  }

  const shot = (t: number) => {
    const k = ss(2.3, 4, t) * (1 - ss(8, 9.8, t))
    const l = (a: number, b: number) => lerp(a, b, k)
    return { at: [l(-0.42, 0.98), l(1.02, 1.42), l(0, FRONT + 0.6)] as V3, w: l(6.1, 2.2), h: l(3.6, 1.45), az: l(20, 50), el: l(10, 12) }
  }
  const zAt = (i: number, x: number, y: number) => (): V3 => [at[0] + x, at[1] + y, FRONT + GAP[i]]
  const both = [
    { text: 'Glass', at: zAt(0, 0.1, S / 2), from: 4, to: 7.8, up: 22 },
    { text: 'Glass', at: zAt(2, -0.1, S / 2), from: 4, to: 7.8, up: 22 },
  ]
  return [true, false].map((on): Station => ({
    update: (t, running) => running && set(t, on),
    shot,
    tags: [
      { text: 'Wall switch', at: () => [-2.2, 1.36, FRONT + 0.08], from: 0.1, to: 2.3, up: 54 },
      { text: on ? 'Power on · Clear' : 'Power off · Private', at: () => [0.62, 1.9, FRONT], from: 1.5, to: 2.6, up: 76 },
      { text: on ? 'Power on · Clear' : 'Power off · Private', at: () => [0.62, 1.9, FRONT], from: 9.6, to: Infinity, up: 76 },
      ...both,
      { text: 'Liquid-crystal film', at: zAt(1, 0, S / 2), from: 4, to: 5.3, up: 88 },
      { text: on ? 'Crystals line up' : 'Crystals scatter light', at: zAt(1, 0, S / 2), from: 5.5, to: 7.8, up: 88 },
    ],
  }))
}

export const start: StartStage = (...args) => runStage({
  name: 'switch',
  fog: 0xe7e2db,
  durations: [LONG, LONG],
  stills: [10.2, 10.2],
  floor: -0.105,
  shadow: 0.28,
  hold: true,
  build,
}, ...args)
