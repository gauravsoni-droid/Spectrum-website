import * as THREE from 'three'
import { Batch, box, glassMaterial, materials, release, ss, studio, suns, TAU } from './stage3d'

// The small models of the Matrix Aluminium band, the four range cards and the six interior systems: the client
// prototype's own drawings and movements, as real 3D objects (the user's wish, 22 Dec 2026). The measures are the
// drawings', 100 to the metre: range cards 240 by 280 with the floor at y = 262, interiors 320 by 300, floor at 272.
// One renderer draws all of them, one after another, and copies each picture to its card's canvas: phones allow only
// about eight WebGL contexts on a page and the other scenes have six. Nothing is dragged, as most cards are links;
// with a mouse, a model turns a little after the pointer.

/** `set` takes how far the moving part is open, 0 to 1, and the seconds; `mid` is the height the camera looks at. */
type Model = { mid: number; set(open: number, t: number): void }

const AZ = 30
const EL = 14

/** There from `a` to `b`, back from `c` to `d`. */
const swing = (t: number, a: number, b: number, c: number, d: number) => ss(a, b, t) * (1 - ss(c, d, t))

function palette() {
  const std = (color: number, roughness: number, metalness: number) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness })
  return {
    edge: materials().edge,
    alu: std(0xeef2f4, 0.3, 0.7),
    gilt: std(0xf0c987, 0.32, 0.45),
    base: std(0x2b3033, 0.6, 0.2),
    glass: glassMaterial({ color: 0x9cc9ba, opacity: 0.16, envMapIntensity: 2.4 }),
    wall: std(0x434a4f, 0.9, 0),
    panel: std(0x465056, 0.6, 0.1),
    soft: std(0x6f767a, 0.85, 0),
    warm: std(0xa88a56, 0.9, 0),
    frost: new THREE.MeshPhysicalMaterial({ color: 0xd3d6d8, roughness: 0.9, transparent: true, opacity: 0.3, depthWrite: false }),
    glint: new THREE.MeshBasicMaterial({ color: 0xd3d6d8, transparent: true, opacity: 0.45, depthWrite: false }),
  }
}
type Kit = ReturnType<typeof palette>

/** A rectangle of the drawing (x, y, width, height), in metres about its centre. */
const place = (x: number, y: number, w: number, h: number, mid = 120, ground = 262) => ({ x: (x + w / 2 - mid) / 100, y: (ground - y - h / 2) / 100, w: w / 100, h: h / 100 })
const inside = (x: number, y: number, w: number, h: number) => place(x, y, w, h, 160, 272)

/** Four bars round a rectangle, inside its edge. */
function bars(b: Batch, m: THREE.Material, w: number, h: number, face: number, depth: number, x = 0, y = 0, z = 0) {
  for (const s of [-1, 1]) {
    b.put(m, box(face, h, depth, 0.005), x + (s * (w - face)) / 2, y, z)
    b.put(m, box(w - face * 2, face, depth, 0.005), x, y + (s * (h - face)) / 2, z)
  }
  return b
}
const frame = (into: THREE.Object3D, k: Kit, ...at: [number, number, number, number, number?, number?, number?]) => bars(new Batch(into), k.alu, ...at).done()

/** A glazed leaf: slim frame, glass, and the drawing's slanting glint. Its origin is its centre. */
function leaf(into: THREE.Object3D, k: Kit, w: number, h: number, glint?: [number, number, number, number]) {
  const o = new THREE.Group()
  frame(o, k, w, h, 0.03, 0.05)
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, h - 0.05, 0.014), [k.edge, k.edge, k.edge, k.edge, k.glass, k.glass])
  pane.renderOrder = 3
  o.add(pane)
  if (glint) {
    const [x, y, dx, dy] = glint.map((n) => n / 100) // from the leaf's top left corner
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.009, Math.hypot(dx, dy)).rotateZ(Math.atan2(dx, dy)), k.glint)
    line.position.set(-w / 2 + x + dx / 2, h / 2 - y - dy / 2, 0.009)
    line.renderOrder = 4
    o.add(line)
  }
  into.add(o)
  return o
}

/** A gold bar on two studs, on the front of a leaf. */
function handle(into: THREE.Object3D, k: Kit, x: number, y: number, long: number, flat = false) {
  const g = new THREE.Group()
  const b = new Batch(g).put(k.gilt, box(0.028, long, 0.022, 0.007), 0, 0, 0.075)
  for (const s of [-1, 1]) b.put(k.gilt, box(0.016, 0.016, 0.05, 0.004), 0, s * (long / 2 - 0.03), 0.045)
  b.done()
  g.position.set(x, y, 0)
  if (flat) g.rotation.z = Math.PI / 2
  into.add(g)
}

/** The drawing's floor line, as a thin plate; `y` is its top. */
const floor = (into: THREE.Object3D, k: Kit, y = 0, w = 2.16, back = -0.27, front = 0.35) =>
  new Batch(into).put(k.base, box(w, 0.025, front - back, 0.006), 0, y - 0.0125, (front + back) / 2).put(k.alu, box(w, 0.008, 0.008, 0.002), 0, y - 0.004, front).done()

function doors(g: THREE.Object3D, k: Kit): Model {
  floor(g, k)
  const f = place(28, 18, 184, 244)
  frame(g, k, f.w, f.h, 0.045, 0.17, f.x, f.y)
  new Batch(g).put(k.alu, box(f.w - 0.09, 0.02, 0.13, 0.004), 0, 2.32).done() // the head rail
  const a = place(122, 34, 86, 224)
  leaf(g, k, a.w, a.h, [12, 24, 26, 56]).position.set(a.x, a.y, -0.035)
  const b = place(32, 34, 90, 224)
  const slide = leaf(g, k, b.w, b.h, [12, 24, 26, 56])
  handle(slide, k, 0.35, -0.02, 0.42)
  return { mid: 1.2, set: (open) => slide.position.set(b.x + 0.78 * open, b.y, 0.035) }
}

function windows(g: THREE.Object3D, k: Kit): Model {
  floor(g, k, 0.3)
  const f = place(24, 50, 192, 176)
  frame(g, k, f.w, f.h, 0.05, 0.13, f.x, f.y)
  new Batch(g).put(k.alu, box(0.04, f.h - 0.1, 0.1, 0.004), 0, f.y).done()
  const a = place(30, 56, 88, 164)
  leaf(g, k, a.w, a.h, [12, 20, 24, 50]).position.set(a.x, a.y, 0.03)
  const b = place(122, 56, 88, 164)
  const hinge = new THREE.Group()
  hinge.position.set(b.x + b.w / 2, b.y, 0.05)
  g.add(hinge)
  const sash = leaf(hinge, k, b.w, b.h, [12, 20, 24, 50])
  sash.position.x = -b.w / 2
  handle(sash, k, -0.35, 0, 0.22)
  return { mid: 1.2, set: (open) => (hinge.rotation.y = 0.8 * open) }
}

function facades(g: THREE.Object3D, k: Kit): Model {
  floor(g, k)
  const f = place(30, 18, 180, 244)
  frame(g, k, f.w, f.h, 0.04, 0.15, f.x, f.y)
  const b = new Batch(g)
  for (const x of [-0.3, 0.3]) b.put(k.alu, box(0.035, f.h - 0.08, 0.13, 0.004), x, f.y)
  for (const y of [0.61, 1.22, 1.83]) b.put(k.alu, box(f.w - 0.08, 0.035, 0.12, 0.004), 0, y)
  b.done()
  const vent = new THREE.Group()
  vent.position.set(0, 1.83 - 0.02, 0.06)
  g.add(vent)
  for (let i = 0; i < 12; i++) {
    const [col, row] = [i % 3, Math.floor(i / 3)]
    const c = place(30 + col * 60, 18 + row * 61, 60, 61)
    if (i === 4) {
      const wing = leaf(vent, k, c.w - 0.04, c.h - 0.04)
      wing.position.y = -c.h / 2 + 0.02
      handle(wing, k, 0, -0.235, 0.16, true)
    } else leaf(g, k, c.w - 0.02, c.h - 0.02, i === 0 || i === 8 ? [10, 12, 16, 34] : undefined).position.set(c.x, c.y, 0)
  }
  return { mid: 1.2, set: (open) => (vent.rotation.x = -0.75 * open) }
}

function interiors(g: THREE.Object3D, k: Kit): Model {
  floor(g, k)
  const f = place(24, 38, 192, 224)
  frame(g, k, f.w, f.h, 0.04, 0.14, f.x, f.y)
  new Batch(g).put(k.alu, box(2.08, 0.03, 0.09, 0.005), 0, 2.275, 0.03).done() // the track along the top
  for (const x of [24, 152]) {
    const c = place(x, 38, 64, 224)
    leaf(g, k, c.w - 0.02, c.h - 0.05, [12, 22, 16, 34]).position.set(c.x, c.y, -0.03)
  }
  const c = place(88, 38, 64, 224)
  const slide = leaf(g, k, c.w, c.h - 0.05)
  handle(slide, k, -0.22, 0, 0.38)
  return { mid: 1.2, set: (open) => slide.position.set(c.x - 0.62 * open, c.y, 0.03) }
}

// ---------------------------------------------------------------- the six interior systems

/** A wall with a door opening, and a warm room behind it. */
function wall(g: THREE.Object3D, k: Kit, o: { x: number; w: number; h: number }) {
  const [X, H, D] = [1.45, 2.5, 0.12]
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2]
  const b = new Batch(g)
  const block = (m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => b.put(m, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
  block(k.wall, -X, l, 0, H, -D, 0)
  block(k.wall, r, X, 0, H, -D, 0)
  block(k.wall, l, r, o.h, H, -D, 0)
  block(k.warm, l - 0.3, r + 0.3, 0, o.h + 0.1, -0.72, -0.7)
  block(k.warm, l - 0.32, l - 0.3, 0, o.h + 0.1, -0.72, -D)
  block(k.warm, l - 0.3, r + 0.3, -0.02, 0, -0.72, 0)
  b.done()
  const lamp = new THREE.PointLight(0xffd9a3, 1.6, 3, 1.5)
  lamp.position.set(o.x, 1.7, -0.35)
  g.add(lamp)
}

/** The drawings' sofa: a back and a seat with round corners. */
const sofa = (g: THREE.Object3D, k: Kit, x: number, w: number, z: number) =>
  new Batch(g).put(k.soft, box(w - 0.16, 0.36, 0.16, 0.07), x, 0.42, z - 0.24).put(k.soft, box(w, 0.28, 0.6, 0.08), x, 0.16, z).done()

function flushDoor(g: THREE.Object3D, k: Kit): Model {
  floor(g, k, 0, 2.9, -0.12, 1)
  const o = inside(116, 64, 92, 208)
  wall(g, k, o)
  frame(g, k, o.w, o.h + 0.02, 0.012, 0.11, o.x, o.y + 0.01, -0.06) // the frame, hidden until the door opens
  const hinge = new THREE.Group()
  hinge.position.set(o.x - o.w / 2 + 0.018, o.y, 0)
  g.add(hinge)
  const door = new THREE.Group()
  door.position.set(o.w / 2 - 0.018, 0, -0.024)
  new Batch(door).put(k.wall, box(o.w - 0.036, o.h - 0.02, 0.046, 0.003)).done()
  handle(door, k, 0.36, 0, 0.26)
  hinge.add(door)
  // the small table and its gold ball
  const b = new Batch(g).put(k.soft, box(0.56, 0.07, 0.36, 0.01), 1.04, 0.54, 0.3)
  for (const x of [0.8, 1.28]) for (const z of [0.16, 0.44]) b.put(k.soft, box(0.04, 0.5, 0.04, 0.006), x, 0.25, z)
  b.put(k.gilt, new THREE.SphereGeometry(0.09, 40, 28), 1.04, 0.665, 0.3).done()
  return { mid: 1.07, set: (open) => (hinge.rotation.y = -1.25 * open) }
}

function pivotDoor(g: THREE.Object3D, k: Kit): Model {
  floor(g, k, 0, 2.9, -1.15, 0.9)
  new Batch(g).put(k.alu, box(2.9, 0.04, 0.12, 0.006), 0, 2.42).done()
  for (const x of [20, 238]) {
    const c = inside(x, 34, 62, 238)
    leaf(g, k, c.w, c.h - 0.02).position.set(c.x, c.y, 0)
  }
  sofa(g, k, 0.14, 1.12, -0.75)
  const c = inside(86, 34, 148, 238)
  const turn = new THREE.Group() // the pivots stand a quarter of the way in
  turn.position.set(-0.37, c.y, 0)
  g.add(turn)
  const door = leaf(turn, k, c.w - 0.02, c.h - 0.05, [18, 22, 22, 46])
  door.position.x = c.x + 0.37
  new Batch(door).put(k.alu, box(c.w - 0.08, 0.02, 0.04, 0.004), 0, 0.01).done()
  handle(door, k, 0.62, 0.01, 0.4)
  const pin = new Batch(g)
  for (const y of [0.012, 2.4]) pin.put(k.gilt, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 32), -0.37, y)
  pin.done()
  return { mid: 1.08, set: (open) => (turn.rotation.y = -1.4 * open) }
}

function slidingDoors(g: THREE.Object3D, k: Kit): Model {
  floor(g, k, 0, 3.04, -1.15, 0.45)
  new Batch(g).put(k.alu, box(3.04, 0.1, 0.24, 0.008), 0, 2.41).done()
  // floor lamp and sofa behind the glass
  new Batch(g).put(k.soft, new THREE.CylinderGeometry(0.012, 0.012, 0.95, 12), -0.48, 0.47, -0.7).put(k.soft, new THREE.CylinderGeometry(0.11, 0.11, 0.015, 32), -0.48, 0.008, -0.7)
    .put(k.gilt, new THREE.CylinderGeometry(0.08, 0.14, 0.26, 40), -0.48, 1.05, -0.7).done()
  sofa(g, k, 0.62, 1.44, -0.72)
  const panels = [14, 112, 210].map((x, i) => {
    const c = inside(x, 36, 96, 236)
    const o = leaf(g, k, c.w, c.h - 0.02)
    new Batch(o).put(k.alu, box(c.w - 0.05, 0.016, 0.03, 0.003), 0, 0.4).put(k.alu, box(c.w - 0.05, 0.016, 0.03, 0.003), 0, -0.4).done()
    o.position.set(c.x, c.y, (i - 1) * 0.07)
    if (i === 2) handle(o, k, -0.38, 0.14, 0.4)
    return { o, x: c.x }
  })
  return { mid: 1.16, set: (open) => panels.forEach(({ o, x }, i) => (o.position.x = x - 0.88 * i * open)) }
}

function concealedTrack(g: THREE.Object3D, k: Kit): Model {
  floor(g, k, 0, 2.9, -0.12, 0.7)
  const o = inside(58, 70, 96, 202)
  wall(g, k, o)
  frame(g, k, o.w, o.h + 0.02, 0.012, 0.13, o.x, o.y + 0.01, -0.06)
  const c = inside(154, 64, 102, 208)
  const door = new THREE.Group()
  // five boards, with the drawing's four grooves between them
  const b = new Batch(door).put(k.base, box(c.w - 0.01, c.h - 0.03, 0.02, 0.003), 0, 0, -0.012)
  for (let i = 0; i < 5; i++) b.put(k.panel, box(0.196, c.h - 0.02, 0.03, 0.005), (i - 2) * 0.204, 0, 0.008)
  bars(b, k.alu, c.w + 0.012, c.h - 0.012, 0.008, 0.044)
  b.done()
  handle(door, k, -0.42, 0.06, 0.36)
  g.add(door)
  return { mid: 1.12, set: (open) => door.position.set(c.x - 0.96 * open, c.y + 0.005, 0.045) }
}

function partition(g: THREE.Object3D, k: Kit): Model {
  floor(g, k, 0, 3, -1.15, 0.45)
  const f = inside(14, 32, 292, 240)
  frame(g, k, f.w, f.h, 0.04, 0.14, f.x, f.y)
  // the cabin behind: a desk, somebody at it, and a lamp hanging from the ceiling
  const b = new Batch(g).put(k.soft, box(0.92, 0.06, 0.5, 0.008), 0.76, 0.63, -0.55)
  for (const x of [0.33, 1.19]) for (const z of [-0.76, -0.34]) b.put(k.soft, box(0.045, 0.6, 0.045, 0.006), x, 0.3, z)
  b.put(k.soft, new THREE.SphereGeometry(0.12, 40, 28), 0.76, 1.24, -0.9).put(k.soft, box(0.32, 0.56, 0.2, 0.09), 0.76, 0.8, -0.9)
  b.put(k.alu, box(3, 0.02, 0.05, 0.004), 0, 2.44, -0.6).put(k.alu, new THREE.CylinderGeometry(0.006, 0.006, 0.4, 10), -0.08, 2.24, -0.6).put(k.gilt, new THREE.SphereGeometry(0.075, 40, 28), -0.08, 1.98, -0.6)
  b.done()
  const glazed = (x: number, w: number, z: number) => {
    const c = inside(x, 32, w, 240)
    const o = leaf(g, k, c.w, c.h - 0.07)
    const band = new THREE.Mesh(new THREE.PlaneGeometry(c.w - 0.06, 0.4), k.frost) // the frosted band
    band.position.set(0, 0.68 - c.y, 0.01)
    band.renderOrder = 4
    o.add(band)
    o.position.set(c.x, c.y, z)
    return o
  }
  glazed(16, 94, -0.03)
  glazed(210, 94, -0.03)
  const door = glazed(110, 100, 0.03)
  const x = door.position.x
  handle(door, k, -0.38, 0, 0.4)
  return { mid: 1.18, set: (open) => (door.position.x = x - 0.92 * open) }
}

function shower(g: THREE.Object3D, k: Kit): Model {
  const [BACK, L, R, H] = [-0.95, -1.04, 1.04, 2.12]
  floor(g, k, 0, 2.9, BACK - 0.06, 0.95)
  // the tiled wall: tiles 80 by 60, the drawing's grid
  const b = new Batch(g).put(k.base, new THREE.BoxGeometry(2.9, 2.44, 0.05), 0, 1.22, BACK - 0.035)
  for (let j = 0; j < 4; j++) for (const [x0, x1] of [[-1.45, -0.8], [-0.8, 0], [0, 0.8], [0.8, 1.45]]) {
    const [y0, y1] = [j * 0.6, Math.min(2.44, j * 0.6 + 0.6 + (j === 3 ? 0.04 : 0))]
    b.put(k.wall, box(x1 - x0 - 0.012, y1 - y0 - 0.012, 0.02, 0.003), (x0 + x1) / 2, (y0 + y1) / 2, BACK)
  }
  b.put(k.alu, box(2.2, 0.1, -BACK + 0.04, 0.012), 0, 0.05, BACK / 2)
  // the shower arm and its head
  const Z = -0.5
  const HX = -0.47 // a little left of the drawing, clear of the frame
  b.put(k.alu, box(0.024, 0.024, Z - BACK, 0.006), HX, 2.1, (Z + BACK) / 2).put(k.alu, new THREE.CylinderGeometry(0.15, 0.15, 0.03, 48), HX, 2.07, Z)
  b.done()
  // falling water: dashes 4 long, 14 apart
  const water = new THREE.Group()
  const drop = new THREE.MeshBasicMaterial({ color: 0xc8efe2 })
  const wb = new Batch(water)
  for (const [i, [x, z]] of [[-0.11, 0], [0, 0.08], [0.11, 0], [0, -0.08], [-0.055, 0.03], [0.06, -0.03]].entries()) for (let n = 0; n < 13; n++) wb.put(drop, box(0.013, 0.06, 0.013, 0.005), HX + x, 0.24 + n * 0.14 + (i % 3) * 0.045, Z + z)
  wb.done()
  water.children[0].castShadow = false
  g.add(water)
  // the enclosure: a fixed panel and the door in front, a glass side each way back to the wall
  const y = 0.1 + H / 2
  const a = leaf(g, k, 1, H, [10, 20, 20, 42])
  a.position.set(L + 0.5, y, 0)
  for (const x of [L, R]) {
    const side = leaf(g, k, -BACK - 0.04, H)
    side.rotation.y = Math.PI / 2
    side.position.set(x, y, BACK / 2)
  }
  const hinge = new THREE.Group()
  hinge.position.set(R - 0.01, y, 0.03)
  g.add(hinge)
  const door = leaf(hinge, k, 1.05, H - 0.02)
  door.position.x = -0.525
  handle(door, k, -0.42, 0, 0.4)
  const hb = new Batch(hinge)
  for (const s of [0.78, -0.56]) hb.put(k.gilt, box(0.07, 0.16, 0.05, 0.008), 0, s, 0.01)
  hb.done()
  return { mid: 1.08, set(open, t) {
    hinge.rotation.y = 1.15 * open
    water.position.y = -((t * 0.7) % 0.14)
  } }
}

// ---------------------------------------------------------------- the cards

/** In the page's order, with the drawings' loops: how many seconds, open from-to, closed from-to, and how much later it starts. */
const RANGE = { long: 7, open: [0.84, 2.8, 4.34, 6.3], size: 3.2 } as const
const SYSTEM = { long: 8, open: [1.2, 3.36, 5.28, 7.36], size: 3.55 } as const
const MODELS = [
  { ...RANGE, make: doors, late: 0 },
  { ...RANGE, make: windows, late: 1.2 },
  { ...RANGE, make: facades, late: 2.4 },
  { ...RANGE, make: interiors, late: 3.6 },
  { ...SYSTEM, make: flushDoor, late: 0 },
  { ...SYSTEM, make: pivotDoor, late: 0 },
  { ...SYSTEM, make: slidingDoors, late: 1 },
  { ...SYSTEM, make: concealedTrack, late: 0 },
  { ...SYSTEM, make: partition, late: 0 },
  { ...SYSTEM, make: shower, late: 2 },
]

/**
 * Runs the models in `cards`, in the order of MODELS from number `first` (an inner page shows only some of them). Each is built when its card comes near the screen, one at a time,
 * so scrolling doesn't stop; its .mx-model then gets data-ready, which hides the still. Throws if the browser has no WebGL.
 */
export function start(cards: HTMLCanvasElement[], first = 0) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const env = studio(renderer)
  const k = palette()
  const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 60)
  const tan = Math.tan(THREE.MathUtils.degToRad(13))
  const shown = new Set<Element>()

  const list = MODELS.slice(first, first + cards.length).map(({ make, long, open, size, late }, i) => {
    const canvas = cards[i]
    const out = canvas.getContext('2d')!
    const card = canvas.closest<HTMLElement>('a, article')!
    let model: Model | undefined
    const scene = new THREE.Scene()
    const it = { canvas, card, long, t: long - late, turn: 0, turnTo: 0, scene, build() {
      if (model) return
      scene.environment = env
      scene.environmentIntensity = 1.25
      const { key, rim } = suns(scene, 1024, 2)
      key.position.set(-1.5, 4, 7)
      rim.position.set(5, 4, -6)
      model = make(scene, k)
    }, draw(t: number) {
      const ratio = Math.min(devicePixelRatio * 1.5, 2) // drawn larger than shown: the lines are fine and the cards small
      const w = Math.round(canvas.clientWidth * ratio)
      const h = Math.round(canvas.clientHeight * ratio)
      if (!w || !h || !model) return
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
      // the shared picture only grows, so cards of two sizes on screen don't make it change in every frame
      const full = renderer.domElement
      if (full.width < w || full.height < h) renderer.setSize(Math.max(full.width, w), Math.max(full.height, h), false)
      renderer.setViewport(0, full.height - h, w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      model.set(swing(t, open[0], open[1], open[2], open[3]), t)
      const az = THREE.MathUtils.degToRad(AZ + 5 * Math.sin((t / long) * TAU) + it.turn)
      const el = THREE.MathUtils.degToRad(EL)
      const far = size / 2 / tan
      camera.position.set(far * Math.sin(az) * Math.cos(el), model.mid + far * Math.sin(el), far * Math.cos(az) * Math.cos(el))
      camera.lookAt(0, model.mid, 0)
      renderer.render(scene, camera)
      out.clearRect(0, 0, w, h)
      out.drawImage(full, 0, 0, w, h, 0, 0, w, h)
    } }
    return it
  })

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const it = list.find((c) => c.card === e.currentTarget)!
    const r = it.card.getBoundingClientRect()
    it.turnTo = e.type === 'pointerleave' ? 0 : -30 * ((e.clientX - r.left) / r.width - 0.5)
  }
  for (const { card } of list) {
    card.addEventListener('pointermove', move)
    card.addEventListener('pointerleave', move)
  }

  let raf = 0
  let last = 0
  let pace = 0
  let slow = false
  let odd = 0
  const tick = (ms: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (ms - last) / 1000)
    last = ms
    pace += (dt - pace) * 0.03
    if (pace > 1 / 28) slow = true // a slow device draws half of the cards in each frame
    odd ^= 1
    list.forEach((it, i) => {
      if (!shown.has(it.canvas)) return
      it.t = (it.t + dt) % it.long
      it.turn += (it.turnTo - it.turn) * (1 - Math.exp(-dt * 5))
      if (!slow || i % 2 === odd) it.draw(it.t)
    })
  }
  const io = new IntersectionObserver((es) => {
    for (const e of es) shown[e.isIntersecting ? 'add' : 'delete'](e.target)
    if (!shown.size) cancelAnimationFrame(raf), (raf = 0)
    else if (!raf) (last = performance.now()), (raf = requestAnimationFrame(tick))
  }, { threshold: 0.1 })
  let gone = false
  let busy = false
  const free = () => {
    for (const { scene } of list) release(scene)
    env.dispose()
    renderer.dispose()
  }
  const queue: typeof list = []
  const work = async () => {
    if (busy) return
    busy = true
    while (queue.length) {
      const it = queue.shift()!
      it.build()
      await renderer.compileAsync(it.scene, camera)
      if (gone) return free()
      it.draw(it.t)
      it.canvas.parentElement!.dataset.ready = ''
      io.observe(it.canvas)
      await new Promise(requestAnimationFrame)
      if (gone) return free()
    }
    busy = false
  }
  const near = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      near.unobserve(e.target)
      queue.push(list.find((it) => it.canvas === e.target)!)
    }
    work()
  }, { rootMargin: '500px' })
  list.forEach((it) => near.observe(it.canvas))
  // for checks and for making the stills in public/images: hold every card at its own second
  if (import.meta.env.DEV) Object.assign(((window as unknown as { __stage?: object }).__stage ??= {}), { cards: (...t: number[]) => {
    io.disconnect()
    cancelAnimationFrame(raf)
    list.forEach((it, i) => {
      it.build()
      it.draw(t[i] ?? t[0])
    })
    return renderer.info.render
  } })

  return () => {
    gone = true
    cancelAnimationFrame(raf)
    io.disconnect()
    near.disconnect()
    for (const { card } of list) {
      card.removeEventListener('pointermove', move)
      card.removeEventListener('pointerleave', move)
    }
    if (!busy) free() // otherwise once the graphics card has finished what it is preparing
  }
}
