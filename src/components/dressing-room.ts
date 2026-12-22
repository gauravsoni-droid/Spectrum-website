import * as THREE from 'three'
import { figure, track, walk, type Pose } from './figure'
import { Batch, box, cyl, floorDrawing, glassMaterial, lerp, rng, runStage, ss, type Mats, type StartStage, type Station, type V3 } from './stage3d'

// The dressing room scene: one room with four systems, which lights up as somebody uses it. The four steps are one
// story on one clock, T: 0 the glass wardrobe on the left opens (and its soft-closing hinge, close up); 1 the shelves
// on the back wall light bay by bay (and one shelf comes apart to show its light); 2 the sliding front on the right
// glides; 3 the island's drawers open under its glass top, then the whole room. x runs along the back wall, z towards
// the viewer. Walls and backs are single-sided, so the room can be looked into when it is turned.

const LONG = [11, 11, 8.6, 11]
const S = LONG.map((_, i) => LONG.slice(0, i).reduce((a, b) => a + b, 0))
const [, B, C, E] = S

const SIDE = 2.9
const BACK = -2.1
const H = 2.55
const FACE = 2.3 // the fronts of the side wardrobes, left and right of the middle
const Z0 = -1.65 // where they start
const Z1 = 1.15
const TOP = 2.42
const DOOR = (Z1 - Z0) / 5
const PAIR = [Z0 + DOOR, Z0 + DOOR * 3] // the hinge lines of the two doors that open
const SLIDE = (Z1 - Z0) / 3
const BAY = 0.9
const DEEP = 0.4
const SHELF = BACK + DEEP // the front edge of the shelves
const ISLAND = 0.15

// plain materials: the picture is wide and has four lamps, so every pixel counts
const std = (color: number, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })

/** A light that can be dimmed: 0 off, 1 on. */
type Dim = (k: number) => void
const OFF = new THREE.Color(0x57534b)
const ON = new THREE.Color(0xfff0d0)

function gradient() {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 128
  const g = c.getContext('2d')!
  const f = g.createLinearGradient(0, 0, 0, 128)
  f.addColorStop(0, '#fff')
  f.addColorStop(0.35, '#777')
  f.addColorStop(1, '#000')
  g.fillStyle = f
  g.fillRect(0, 0, 4, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** The clothes and everything else that is kept in the room. */
function belongings(b: Batch, m: Mats) {
  const cloth = [0xe9e0d0, 0xb5a892, 0x5b776f, 0x9a6b56, 0x43474d, 0x566480, 0xcbb691, 0x8b6c6e].map((c) => std(c, 0.85))
  const leather = [0x855d45, 0x302c2b, 0xbd9f78, 0x704040, 0xe2d9c8].map((c) => std(c, 0.4))
  const r = rng(31)
  const of = <T,>(list: T[]) => list[Math.floor(r() * list.length)]
  /** Something on a hanger; `turn` is the way the rail runs: 0 along z, a quarter turn along x. */
  const garment = (x: number, y: number, z: number, turn: number, len: number) => {
    const s = new THREE.Shape()
    const w = 0.17 + r() * 0.03
    const hem = w * (len > 1 ? 1.25 : 1.02)
    s.moveTo(-0.045, 0)
    s.quadraticCurveTo(0, -0.05, 0.045, 0)
    s.lineTo(w, -0.055)
    s.quadraticCurveTo(w + 0.03, -0.08, w, -0.22)
    s.lineTo(hem, -len)
    s.lineTo(-hem, -len)
    s.lineTo(-w, -0.22)
    s.quadraticCurveTo(-w - 0.03, -0.08, -w, -0.055)
    const t = 0.022 + r() * 0.014
    const c = of(cloth)
    const at = (g: THREE.BufferGeometry) => g.rotateY(turn + (r() - 0.5) * 0.12).translate(x, y - 0.075, z)
    b.put(c, at(new THREE.ExtrudeGeometry(s, { depth: t, bevelSize: 0.008, bevelThickness: 0.009, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -t / 2)))
    for (const e of [-1, 1]) b.put(c, at(new THREE.CapsuleGeometry(0.036, 0.42, 3, 8).scale(1, 1, 0.55).rotateZ(e * 0.1).translate(e * (w + 0.012), -0.32, 0)))
    b.put(m.steel, at(new THREE.TorusGeometry(0.022, 0.0028, 5, 10, Math.PI * 1.2).translate(0, 0.045, 0)))
  }
  const rail = (at: V3, len: number, turn: number, from: number, to: number) => {
    b.put(m.steel, cyl(0.011, len, turn ? 'x' : 'z', 16), ...at)
    const n = Math.floor(len / 0.082)
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.5) / n - 0.5) * (len - 0.05)
      garment(at[0] + (turn ? q : 0), at[1], at[2] + (turn ? 0 : q), turn, from + r() * (to - from))
    }
  }
  const folded = (x: number, y: number, z: number, turn = 0) => {
    const n = 2 + Math.floor(r() * 4)
    for (let j = 0; j < n; j++) b.put(of(cloth), box(0.3 - r() * 0.03, 0.034, 0.28, 0.012).rotateY(turn), x, y + 0.018 + j * 0.036, z)
  }
  const bag = (x: number, y: number, z: number, turn = 0) => {
    const c = of(leather)
    const h = 0.17 + r() * 0.06
    b.put(c, box(0.28, h, 0.11, 0.03).rotateY(turn), x, y + h / 2, z).put(c, new THREE.TorusGeometry(0.07, 0.007, 8, 20, Math.PI).rotateY(turn), x, y + h - 0.01, z)
    b.put(m.amber, box(0.04, 0.02, 0.12, 0.004).rotateY(turn), x, y + h * 0.62, z)
  }
  const shoes = (x: number, y: number, z: number, turn = 0) => {
    const c = of(leather)
    for (const s of [-0.055, 0.055]) {
      b.put(c, new THREE.CapsuleGeometry(0.038, 0.15, 4, 12).rotateX(Math.PI / 2).scale(1, 0.72, 1).translate(s, 0.036, 0).rotateY(turn), x, y, z)
      b.put(c, new THREE.CylinderGeometry(0.03, 0.036, 0.055, 18).translate(s, 0.065, -0.06).rotateY(turn), x, y, z)
    }
  }
  const carton = (x: number, y: number, z: number, turn = 0) => b.put(of([m.white, ...cloth.slice(0, 2)]), box(0.34, 0.17, 0.28, 0.01).rotateY(turn), x, y + 0.085, z)
  return { rail, folded, bag, shoes, carton, cloth, leather }
}

function build(scene: THREE.Scene, m: Mats): Station[] {
  const g = new THREE.Group()
  scene.add(g)
  const drawing = floorDrawing('', 8, 6, '#a99a7c')
  drawing.position.set(0, -0.12, -0.3)
  scene.add(drawing)

  const walnut = std(0x77604f, 0.55)
  const linen = std(0xa3978a, 0.92)
  const plaster = std(0xa8a094, 0.92)
  const oak = std(0xa38a6e, 0.5)
  const gap = std(0x6d5946, 0.8)
  const alu = std(0xd6c4a0, 0.3, 0.45)
  const black = std(0x26282a, 0.5, 0.2)
  const clear = glassMaterial({ color: 0xe0cfae, opacity: 0.1, envMapIntensity: 2 })
  const smoke = glassMaterial({ color: 0x7d6a55, opacity: 0.42, envMapIntensity: 2.2 })
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], into: THREE.Object3D = g) => {
    const o = new THREE.Mesh(geo, mat)
    o.castShadow = o.receiveShadow = true
    into.add(o)
    return o
  }
  const bright = std(0xe4e6e4, 0.3, 0.35)
  const b = new Batch(g)
  const have = belongings(b, m)

  // ---- light: strips, and the glow each leaves on the panel behind it
  const map = gradient()
  const glow = (w: number, h: number, at: V3, turn: number, up = false): Dim => {
    const mat = new THREE.MeshBasicMaterial({ map, color: 0xffdcae, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateZ(up ? Math.PI : 0).rotateY(turn), mat)
    o.position.set(...at)
    o.renderOrder = 1
    g.add(o)
    return (k) => {
      o.visible = k > 0.01
      mat.opacity = 0.42 * k
    }
  }
  const strip = (w: number, h: number, d: number, at: V3, into: THREE.Object3D = g): Dim => {
    const mat = new THREE.MeshBasicMaterial()
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    o.position.set(...at)
    into.add(o)
    return (k) => mat.color.lerpColors(OFF, ON, k)
  }
  const lamp = (x: number, y: number, z: number, power: number): Dim => {
    const l = new THREE.PointLight(0xffd6a0, 0, 6, 1.6)
    l.position.set(x, y, z)
    g.add(l)
    return (k) => (l.intensity = power * k)
  }

  // ---- the room
  b.put(oak, new THREE.BoxGeometry(SIDE * 2, 0.1, 3.75), 0, -0.052, BACK + 1.875)
  for (let i = 1; i < 25; i++) b.put(gap, new THREE.BoxGeometry(SIDE * 2, 0.002, 0.005), 0, -0.001, BACK + i * 0.15)
  const r = rng(5)
  for (let i = 0; i < 25; i++) for (let x = -SIDE + r() * 1.3; x < SIDE; x += 1.3) b.put(gap, new THREE.BoxGeometry(0.005, 0.002, 0.15), x, -0.001, BACK + 0.075 + i * 0.15)
  const wall = (w: number, x: number, z: number, turn: number, mat: THREE.Material, h = H, y = H / 2) => b.put(mat, new THREE.PlaneGeometry(w, h).rotateY(turn), x, y, z)
  wall(SIDE * 2, 0, BACK, 0, plaster)
  wall(3.75, -SIDE, BACK + 1.875, Math.PI / 2, plaster)
  wall(3.75, SIDE, BACK + 1.875, -Math.PI / 2, plaster)
  for (const s of [-1, 1]) b.put(m.cut, new THREE.BoxGeometry(0.1, H + 0.2, 0.02), s * (SIDE + 0.05), H / 2, BACK + 3.74)
  // the lowered ceiling over the systems
  b.put(plaster, new THREE.BoxGeometry(SIDE * 2, 0.1, 0.62), 0, H + 0.05, BACK + 0.31)
  for (const s of [-1, 1]) b.put(plaster, new THREE.BoxGeometry(0.68, 0.1, 3.12), s * (SIDE - 0.34), H + 0.05, BACK + 0.62 + 1.56).put(m.cut, new THREE.BoxGeometry(0.68, 0.1, 0.012), s * (SIDE - 0.34), H + 0.05, BACK + 3.746)
  b.put(std(0xcfc4b0, 1), box(2.9, 0.018, 1.9, 0.008), 0, 0.008, ISLAND + 0.05)

  // ---- the side wardrobes' carcasses
  const carcass = (s: number, ribs: number[]) => {
    const x = s * (SIDE + FACE) / 2
    const len = Z1 - Z0
    const mid = (Z0 + Z1) / 2
    const d = SIDE - FACE - 0.03
    b.put(walnut, new THREE.BoxGeometry(d, 0.09, len), x, 0.045, mid).put(walnut, new THREE.BoxGeometry(d, 0.025, len), x, 0.1, mid).put(walnut, new THREE.BoxGeometry(d, 0.03, len), x, TOP, mid)
    b.put(walnut, new THREE.BoxGeometry(d, H - TOP - 0.02, len), x + s * 0.02, (H + TOP) / 2 + 0.01, mid)
    b.put(walnut, new THREE.BoxGeometry(SIDE - FACE, H, Z0 - BACK - 0.01), x, H / 2, (BACK + Z0) / 2 - 0.005) // the closed corner
    for (const z of ribs) b.put(walnut, new THREE.BoxGeometry(d, TOP, 0.022), x, TOP / 2, z)
    wall(len, s * (SIDE - 0.012), mid, -s * Math.PI / 2, linen, TOP, TOP / 2)
  }
  const X = (SIDE + FACE) / 2
  carcass(-1, [Z0 + 0.011, PAIR[0] - 0.011, PAIR[1] + 0.011, Z0 + DOOR * 4, Z1 - 0.011])
  carcass(1, [Z0 + 0.011, Z0 + SLIDE, Z0 + SLIDE * 2, Z1 - 0.011])
  const plank = (x: number, y: number, z: number, len: number) => b.put(walnut, new THREE.BoxGeometry(0.52, 0.02, len - 0.03), x, y, z)
  const quarter = Math.PI / 2

  // left: shelves, the pair that opens on a full rail, long clothes, shelves
  const zl = (i: number) => Z0 + DOOR * (i + 0.5)
  for (const [i, y] of [[0, 0.55], [0, 0.98], [0, 1.41], [0, 1.84], [4, 0.6], [4, 1.05], [4, 1.5], [4, 1.95]] as const) plank(-X, y, zl(i), DOOR)
  for (const [k, y] of [0.115, 0.56, 0.99, 1.42, 1.85].entries()) k % 2 ? have.carton(-X, y, zl(0), quarter) : have.folded(-X, y, zl(0), quarter)
  for (const y of [0.115, 0.61, 1.06, 1.51, 1.96]) have.bag(-X + 0.05, y, zl(4), quarter)
  plank(-X, 2.1, (PAIR[0] + PAIR[1]) / 2, DOOR * 2)
  for (const z of [-0.36, 0.02, 0.36]) have.carton(-X, 2.11, (PAIR[0] + PAIR[1]) / 2 + z, quarter)
  have.rail([-X, 2, (PAIR[0] + PAIR[1]) / 2], DOOR * 2 - 0.06, 0, 0.85, 1.1)
  for (const z of [-0.38, -0.13, 0.13, 0.38]) have.shoes(-X + 0.08, 0.115, (PAIR[0] + PAIR[1]) / 2 + z, quarter)
  have.rail([-X, 2.2, zl(3)], DOOR - 0.05, 0, 1.35, 1.6)
  // right: shelves, suits behind the panel that glides, shelves
  const zr = (i: number) => Z0 + SLIDE * (i + 0.5)
  for (const i of [0, 2]) for (const y of [0.55, 0.98, 1.41, 1.84]) {
    plank(X, y, zr(i), SLIDE)
    for (const e of [-0.22, 0.22]) i ? have.bag(X, y + 0.01, zr(i) + e, quarter) : have.folded(X, y + 0.01, zr(i) + e, quarter)
  }
  have.rail([X, 2.2, zr(1)], SLIDE - 0.05, 0, 0.95, 1.1)
  plank(X, 0.72, zr(1), SLIDE)
  for (const e of [-0.27, 0, 0.27]) have.bag(X - 0.04, 0.73, zr(1) + e, quarter), have.shoes(X - 0.1, 0.115, zr(1) + e, -quarter)

  const sides = [-1, 1].map((s) => {
    const parts: Dim[] = []
    const ends = s < 0 ? [Z0 + 0.03, PAIR[0] + 0.012, PAIR[1] - 0.012, Z0 + DOOR * 4 - 0.02, Z1 - 0.03] : [Z0 + 0.03, Z0 + SLIDE + 0.018, Z0 + SLIDE * 2 - 0.018, Z1 - 0.03]
    for (const z of ends) parts.push(strip(0.012, TOP - 0.16, 0.008, [s * (FACE + 0.05), TOP / 2 + 0.05, z]))
    parts.push(glow(Z1 - Z0 - 0.05, 1.9, [s * (SIDE - 0.018), TOP - 0.97, (Z0 + Z1) / 2], -s * quarter), glow(Z1 - Z0 - 0.05, 0.8, [s * (SIDE - 0.017), 0.52, (Z0 + Z1) / 2], -s * quarter, true))
    parts.push(lamp(s * (FACE - 0.12), 1.75, -0.3, 2.6))
    return (k: number) => parts.forEach((f) => f(k))
  })

  // ---- the back wall: columns from floor to ceiling, shelves and rails between them
  const x0 = -BAY * 2.5
  for (let i = 0; i <= 5; i++) {
    b.put(alu, box(0.032, H, 0.045, 0.004), x0 + i * BAY, H / 2, SHELF - 0.03).put(alu, box(0.032, H, 0.02, 0.004), x0 + i * BAY, H / 2, BACK + 0.012)
  }
  const plan = [[0.1, 0.5, 0.9, 1.3, 1.7, 2.1], [0.1, 2.14], [0.1, 0.55, 1, 1.45, 1.9], [0.1, 1.12, 2.14], [0.1, 0.44, 0.78, 1.12, 1.46, 1.8, 2.14]]
  const board = std(0x77604f, 0.55)
  const wallLights: { at: number; dims: Dim[] }[] = []
  plan.forEach((ys, i) => {
    const x = x0 + BAY * (i + 0.5)
    ys.forEach((y, k) => {
      b.put(board, box(BAY - 0.036, 0.022, DEEP - 0.02, 0.003), x, y - 0.011, BACK + DEEP / 2 - 0.002)
      const under = k ? y - ys[k - 1] : 0
      if (k) wallLights.push({ at: 0.8 + i * 0.42 + (ys.length - k) * 0.07, dims: [strip(BAY - 0.08, 0.005, 0.012, [x, y - 0.0235, SHELF - 0.035]), glow(BAY - 0.04, under - 0.03, [x, y - 0.022 - (under - 0.03) / 2, BACK + 0.026], 0)] })
      const z = BACK + DEEP / 2 + 0.02
      if (i === 0) k % 2 ? have.carton(x - 0.2, y, z).put(have.cloth[0], new THREE.CylinderGeometry(0.075, 0.09, 0.11, 30), x + 0.22, y + 0.055, z) : (have.folded(x - 0.2, y, z), have.folded(x + 0.2, y, z))
      if (i === 2) k % 2 ? have.bag(x, y, z) : (have.bag(x - 0.21, y, z), have.bag(x + 0.21, y, z))
      if (i === 4) for (const e of [-0.27, 0, 0.27]) if (k < ys.length - 1) have.shoes(x + e, y, z)
      if ((i === 1 || i === 3) && k === ys.length - 1) have.carton(x - 0.2, y, z), have.carton(x + 0.2, y, z)
    })
    wall(BAY - 0.03, x, BACK + 0.022, 0, linen)
  })
  for (const e of [-0.27, 0, 0.27]) have.shoes(x0 + BAY * 1.5 + e, 0.1, BACK + 0.24), have.shoes(x0 + BAY * 3.5 + e, 0.1, BACK + 0.24)
  have.rail([x0 + BAY * 1.5, 2.04, BACK + 0.22], BAY - 0.05, quarter, 1.2, 1.55)
  have.rail([x0 + BAY * 3.5, 2.04, BACK + 0.22], BAY - 0.05, quarter, 0.66, 0.74)
  have.rail([x0 + BAY * 3.5, 1.02, BACK + 0.22], BAY - 0.05, quarter, 0.6, 0.68)
  const backLamp = lamp(0, 1.8, -0.95, 5.5)

  // ---- glass doors in aluminium frames. A leaf runs along its own x from the hinge, and z is its thickness.
  const leaf = (w: number, h: number, fill: THREE.Material) => {
    const o = new THREE.Group()
    const f = new Batch(o)
    for (const x of [0.011, w - 0.011]) f.put(alu, box(0.022, h, 0.022, 0.003), x, 0, 0)
    for (const y of [-h / 2 + 0.011, h / 2 - 0.011]) f.put(alu, box(w, 0.022, 0.022, 0.003), w / 2, y, 0)
    f.done()
    const p = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.006), fill)
    p.position.x = w / 2
    p.renderOrder = 3
    o.add(p)
    g.add(o)
    return o
  }
  const dh = TOP - 0.12
  const hung = (z: number, dir: 1 | -1) => { // dir: which way along z the closed leaf runs from its hinge
    const o = leaf(DOOR - 0.006, dh, clear)
    o.position.set(-FACE + 0.012, 0.11 + dh / 2, z)
    mesh(box(0.012, 0.34, 0.018, 0.003), alu, o).position.set(DOOR - 0.03, -0.1, -dir * 0.02)
    return (open: number) => (o.rotation.y = dir * (open - quarter))
  }
  hung(Z0 + 0.003, 1)(0)
  const back = hung(PAIR[0], 1)
  const front = hung(PAIR[1], -1)
  hung(Z0 + DOOR * 3 + 0.003, 1)(0)
  hung(Z1 - 0.003, -1)(0)

  // the concealed hinges of the rear leaf of the pair: a cup in the door, an arm on the side panel, a damper along it
  const hinges = [0.5, 1.66, 2.2].map((y) => {
    const fixed = new THREE.Group()
    fixed.position.set(-FACE, y, PAIR[0])
    new Batch(fixed)
      .put(bright, box(0.05, 0.056, 0.004, 0.0015), -0.1, 0, 0.003).put(bright, box(0.1, 0.017, 0.012, 0.003), -0.075, 0, 0.012)
      .put(black, cyl(0.0045, 0.05, 'x', 18), -0.092, 0, 0.0225).put(bright, cyl(0.0022, 0.03, 'x', 12), -0.052, 0, 0.0225)
      .put(m.amber, cyl(0.004, 0.004, 'z', 16), -0.112, 0.019, 0.006).put(m.amber, cyl(0.004, 0.004, 'z', 16), -0.112, -0.019, 0.006).done()
    g.add(fixed)
    const moving = new THREE.Group()
    new Batch(moving).put(bright, box(0.03, 0.064, 0.003, 0.001), 0.034, 0, 0.0125).put(bright, cyl(0.0165, 0.007, 'z', 36), 0.034, 0, 0.013).put(black, cyl(0.0125, 0.0075, 'z', 32), 0.034, 0, 0.0132).put(m.amber, cyl(0.0035, 0.003, 'z', 14), 0.034, 0.026, 0.0145).put(m.amber, cyl(0.0035, 0.003, 'z', 14), 0.034, -0.026, 0.0145).done()
    moving.position.set(-FACE + 0.012, y, PAIR[0])
    g.add(moving)
    const links = [-0.005, 0.005].map((e) => ({ e, o: mesh(box(0.0035, 0.006, 1, 0.001), bright) }))
    return { fixed, moving, links, y }
  })
  const a = new THREE.Vector3()
  const z = new THREE.Vector3()
  const swing = (open: number) => {
    back(open)
    for (const h of hinges) {
      h.moving.rotation.y = open - quarter
      h.moving.updateMatrixWorld()
      for (const { e, o } of h.links) {
        a.set(-FACE - 0.028, h.y + e, PAIR[0] + 0.012 + e * 0.6)
        h.moving.localToWorld(z.set(0.032 + e * 0.6, e, 0.014))
        o.position.addVectors(a, z).multiplyScalar(0.5)
        o.scale.z = a.distanceTo(z)
        o.lookAt(z)
      }
    }
  }

  // ---- the sliding front: two tracks, and a glass panel that glides in front of the next one
  const pw = SLIDE + 0.03
  const panels = [0, 1, 2].map((i) => {
    const o = leaf(pw, dh - 0.03, i === 1 ? clear : smoke)
    o.rotation.y = quarter
    o.position.set(FACE + (i === 1 ? -0.03 : 0.004), 0.115 + dh / 2, 0)
    if (i !== 1) for (const y of [-0.38, 0.38]) mesh(box(pw - 0.02, 0.014, 0.012, 0.002), alu, o).position.set(pw / 2, y, 0)
    else mesh(box(0.014, 0.5, 0.016, 0.003), alu, o).position.set(0.05, -0.1, -0.018)
    return (at: number) => (o.position.z = at + pw / 2)
  })
  panels[0](zr(0))
  panels[2](zr(2))
  for (const y of [0.105, TOP - 0.008]) b.put(alu, box(0.085, 0.016, Z1 - Z0, 0.003), FACE - 0.012, y, (Z0 + Z1) / 2)

  // ---- the island
  const [IW, IH, ID] = [1.6, 0.9, 0.82]
  const isle = new THREE.Group()
  isle.position.set(0, 0, ISLAND)
  g.add(isle)
  const ib = new Batch(isle)
  ib.put(black, new THREE.BoxGeometry(IW - 0.12, 0.08, ID - 0.12), 0, 0.055, 0).put(walnut, box(IW, 0.02, ID, 0.003), 0, 0.105, 0).put(walnut, box(IW, 0.02, ID, 0.003), 0, IH - 0.105, 0)
  for (const x of [-IW / 2 + 0.01, 0, IW / 2 - 0.01]) ib.put(walnut, box(0.02, IH - 0.21, ID - 0.03, 0.003), x, IH / 2, -0.015)
  ib.put(walnut, box(IW, IH - 0.21, 0.02, 0.003), 0, IH / 2, -ID / 2 + 0.01)
  // the tray under the glass: a felt bed in compartments, with small things in it
  const felt = std(0xe4d8c2, 1)
  const Y = IH - 0.093
  ib.put(felt, new THREE.BoxGeometry(IW - 0.03, 0.006, ID - 0.03), 0, Y, 0)
  for (const s of [-1, 1]) ib.put(alu, box(IW, 0.075, 0.016, 0.003), 0, IH - 0.05, s * (ID / 2 - 0.008)).put(alu, box(0.016, 0.075, ID - 0.03, 0.003), s * (IW / 2 - 0.008), IH - 0.05, 0)
  for (const x of [-0.4, 0, 0.4]) ib.put(walnut, new THREE.BoxGeometry(0.01, 0.05, ID - 0.04), x, IH - 0.066, 0)
  ib.put(walnut, new THREE.BoxGeometry(IW - 0.04, 0.05, 0.01), 0, IH - 0.066, 0)
  const gold = std(0xd8b26a, 0.22, 0.9)
  for (let i = 0; i < 4; i++) { // watches on cushions
    const [x, q] = [-0.7 + (i % 2) * 0.19, 0.12 + Math.floor(i / 2) * 0.16]
    ib.put(have.cloth[4], new THREE.CapsuleGeometry(0.024, 0.05, 6, 16).rotateX(quarter), x, Y + 0.028, q).put(have.leather[i], new THREE.TorusGeometry(0.029, 0.007, 10, 36), x, Y + 0.03, q)
    ib.put(i % 2 ? gold : m.chrome, cyl(0.02, 0.008, 'y', 32), x, Y + 0.062, q).put(i % 2 ? m.white : black, cyl(0.016, 0.0085, 'y', 32), x, Y + 0.0625, q)
  }
  for (let i = 0; i < 6; i++) ib.put(have.cloth[(i * 3) % 8], new THREE.CylinderGeometry(0.036, 0.036, 0.045, 30), -0.7 + (i % 3) * 0.1, Y + 0.025, -0.14 - Math.floor(i / 3) * 0.13) // rolled ties
  for (const [i, rr] of [0.075, 0.055, 0.09].entries()) ib.put(i === 1 ? m.chrome : gold, new THREE.TorusGeometry(rr, 0.0035, 8, 60).rotateX(quarter).scale(1, 1, 1.15), [-0.28, -0.12, -0.2][i], Y + 0.007, [0.27, 0.25, 0.12][i])
  for (const [x, q, t] of [[-0.2, -0.13, 0.2], [-0.2, -0.27, -0.1]]) for (const s of [-1, 1]) ib.put(black, new THREE.CylinderGeometry(0.03, 0.028, 0.006, 28).rotateX(0.9).translate(s * 0.036, 0.022, 0).rotateY(t), x, Y, q).put(black, new THREE.BoxGeometry(0.004, 0.004, 0.1).translate(s * 0.068, 0.012, -0.05).rotateY(t), x, Y, q)
  for (let i = 0; i < 5; i++) ib.put(i % 2 ? gold : m.chrome, new THREE.TorusGeometry(0.011, 0.0025, 8, 24), 0.08 + i * 0.06, Y + 0.014, 0.12).put(have.cloth[2], box(0.03, 0.012, 0.05, 0.005), 0.08 + i * 0.06, Y + 0.007, 0.12)
  ib.put(have.leather[0], box(0.12, 0.022, 0.095, 0.006), 0.14, Y + 0.013, 0.28).put(have.leather[1], box(0.12, 0.022, 0.095, 0.006), 0.29, Y + 0.013, 0.28)
  for (let i = 0; i < 4; i++) ib.put(have.cloth[[1, 5, 3, 7][i]], box(0.15, 0.022, 0.15, 0.008), 0.11 + (i % 2) * 0.18, Y + 0.013, -0.11 - Math.floor(i / 2) * 0.17)
  for (let i = 0; i < 3; i++) ib.put(have.leather[[1, 0, 2][i]], new THREE.TorusGeometry(0.05 - i * 0.002, 0.012, 8, 40).rotateX(quarter), 0.5 + i * 0.12, Y + 0.013, 0.2)
  for (let i = 0; i < 3; i++) ib.put(have.cloth[[6, 0, 2][i]], box(0.09, 0.03, 0.28, 0.01), 0.49 + i * 0.11, Y + 0.017, -0.2)
  // bottles on the top
  for (const [x, q, h, k] of [[0.62, -0.2, 0.1, 0], [0.7, -0.28, 0.14, 1], [0.56, -0.29, 0.075, 2]]) ib.put([gold, have.leather[3], have.cloth[2]][k], box(0.055, h, 0.04, 0.008), x, IH + h / 2, q).put(black, cyl(0.012, 0.03, 'y', 20), x, IH + h + 0.013, q)
  ib.done()
  const top = new THREE.Mesh(new THREE.BoxGeometry(IW + 0.01, 0.012, ID + 0.01), [m.edge, m.edge, clear, clear, m.edge, m.edge])
  top.position.y = IH - 0.006
  top.renderOrder = 4
  isle.add(top)
  const trayLights = [-1, 1].map((s) => strip(IW - 0.05, 0.006, 0.006, [0, IH - 0.02, s * (ID / 2 - 0.02)], isle))
  const plinth = strip(IW - 0.1, 0.008, 0.006, [0, 0.09, ID / 2 - 0.055], isle)
  const isleLamp = lamp(0, 1.5, 0.75, 2)
  const drawers = [0, 1, 2, 3, 4, 5].map((i) => {
    const o = new THREE.Group()
    const [w, h] = [IW / 2 - 0.02, (IH - 0.23) / 3]
    const db = new Batch(o)
    db.put(walnut, box(w - 0.004, h - 0.008, 0.02, 0.003), 0, 0, ID / 2 - 0.01).put(alu, box(w - 0.004, 0.012, 0.026, 0.003), 0, h / 2 - 0.01, ID / 2 - 0.008)
    db.put(linen, new THREE.BoxGeometry(w - 0.05, 0.01, 0.56), 0, -h / 2 + 0.03, ID / 2 - 0.3)
    for (const s of [-1, 1]) db.put(m.steel, new THREE.BoxGeometry(0.01, 0.12, 0.56), s * (w / 2 - 0.025), -h / 2 + 0.085, ID / 2 - 0.3)
    for (let k = 0; k < 3; k++) for (let n = 0; n < 2; n++) for (let q = 0; q < 2; q++) db.put(have.cloth[(i * 5 + k * 3 + n * 2 + q) % 8], box(0.21, 0.036, 0.23, 0.012), -0.235 + k * 0.235, -h / 2 + 0.056 + n * 0.038, ID / 2 - 0.15 - q * 0.25)
    db.done()
    o.position.set((i % 2 ? 1 : -1) * (IW / 4 - 0.005), 0.115 + h * (2 - Math.floor(i / 2) + 0.5), 0)
    isle.add(o)
    return o
  })
  b.done()

  // ---- one lit shelf, enlarged: board, aluminium profile, LED strip and diffuser, drawn as a cut (millimetres)
  const K = 6
  const LEN = 95
  const cut = new THREE.Group()
  g.add(cut)
  const section = (pts: [number, number][], faceMat: THREE.Material, side: THREE.Material, into: THREE.Object3D, inset = 0) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
    return mesh(new THREE.ExtrudeGeometry(s, { depth: LEN - inset * 2, bevelEnabled: false }).translate(0, 0, -LEN / 2 + inset).rotateY(quarter).scale(0.001, 0.001, 0.001), [faceMat, side], into)
  }
  const [boardPart, channel, tape, cover] = [0, 1, 2, 3].map(() => {
    const o = new THREE.Group()
    cut.add(o)
    return o
  })
  section([[0, 0], [8, 0], [8, 10], [30, 10], [30, 0], [105, 0], [105, 20], [0, 20]], std(0xc79a6a, 0.7), walnut, boardPart)
  const cutAlu = std(0xf0dcb2, 0.4, 0.3)
  section([[8.4, 0], [10, 0], [10, 8], [28, 8], [28, 0], [29.6, 0], [29.6, 9.6], [8.4, 9.6]], cutAlu, alu, channel)
  section([[12, 6.6], [26, 6.6], [26, 7.6], [12, 7.6]], m.white, m.white, tape)
  const diode = new THREE.MeshBasicMaterial()
  for (let i = 0; i < 9; i++) for (const q of [16, 22]) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.0012, 0.0036), diode)
    o.position.set((-LEN / 2 + 7.5 + i * 10) / 1000, 0.006, -q / 1000)
    tape.add(o)
  }
  const milk = new THREE.MeshBasicMaterial()
  section([[10.4, 0], [27.6, 0], [27.6, 2], [10.4, 2]], milk, milk, cover)
  const beamMat = new THREE.MeshBasicMaterial({ map, color: 0xffdcae, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
  const beams = [-0.011, -0.019, -0.027].map((q) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(LEN / 1000, 0.055).translate(0, -0.0275, q), beamMat)
    o.renderOrder = 5
    cut.add(o)
    return o
  })
  const HOME: V3 = [0, 1.428, SHELF - 0.012]
  const inCut = (x: number, y: number, q: number, o: THREE.Object3D) => (): V3 => [cut.position.x + (x / 1000) * K, cut.position.y + (y / 1000 + o.position.y) * K, cut.position.z - (q / 1000) * K]

  // ---- who uses it
  const who = figure({ top: 0xefe6d6, legs: 0x36424a, skin: 0x8d5f45, hair: 0x1f1b1a, bun: true })
  g.add(who.g)
  const path = track([
    { a: 0.1, b: 3.1, pts: [[3.6, 1.55], [0.4, 1.45], [-1, 0.75], [-1.52, -0.5]], then: -quarter },
    { a: 3.5, b: 4.6, pts: [[-1.52, -0.5], [-1.15, -0.42]], then: -quarter },
    { a: 5.6, b: 7.6, pts: [[-1.15, -0.42], [-1.2, 0.4], [-1.75, 1]], then: 2.5 },
    { a: C - 1.3, b: C + 2.1, pts: [[-1.75, 1], [-0.6, 1.4], [0.8, 1.35], [1.65, 0.7], [1.8, 0.1]], then: Math.PI },
    { a: C + 2.7, b: C + 4.2, pts: [[1.8, 0.1], [1.8, -0.85]], then: Math.PI },
    { a: C + 4.8, b: C + 6, pts: [[1.8, -0.85], [1.6, -0.45]], then: quarter },
    { a: E - 0.6, b: E + 1.4, pts: [[1.6, -0.45], [1.45, 0.2], [1.22, 0.3]], then: -quarter },
  ])
  const hold = (T: number, p: number, q: number, k = 0.35) => ss(p, p + k, T) * (1 - ss(q, q + k, T))

  const suns = scene.children.filter((o) => o instanceof THREE.DirectionalLight)
  suns.forEach((l, i) => (l.intensity *= i ? 0.3 : 0.62))
  scene.environmentIntensity *= 0.62

  /** Everything at time T of the story. */
  const set = (T: number) => {
    // 0: the pair of glass doors, their lights, and the hinge at work
    const open = ss(3.2, 4.5, T)
    // the leaf swings back by itself, and the damper slows the last part
    const shut = 0.82 * ss(6.7, 7.9, T) + 0.18 * ss(7.6, 9.3, T)
    swing(1.62 * open * (1 - shut))
    front(1.62 * open * (1 - ss(8.6, 10.2, T)))

    // 1: the back wall lights bay by bay, and one shelf comes apart
    const b1 = T - B
    const quiet = 1 - 0.72 * ss(3.7, 4.9, b1) * (1 - ss(8.6, 9.8, b1)) // the wall steps back while the shelf is shown
    for (const { at, dims } of wallLights) dims.forEach((f) => f(quiet * ss(at, at + 0.35, b1)))
    backLamp(quiet * ss(0.9, 3.2, b1))
    const out = ss(3.7, 5, b1) * (1 - ss(9.3, 10.2, b1))
    cut.visible = out > 0.01
    if (cut.visible) {
      cut.position.set(HOME[0], lerp(HOME[1], 1.62, out), lerp(HOME[2], -0.4, out))
      cut.scale.setScalar(lerp(1, K, out))
      const apart = ss(4.7, 5.6, b1)
      const join = (i: number) => apart * (1 - ss(6.7 + i * 0.35, 7.25 + i * 0.35, b1))
      channel.position.y = -0.013 * join(0)
      tape.position.y = -0.0235 * join(1)
      cover.position.y = -0.036 * join(2)
      const lit = b1 < 5 ? 1 - ss(4.4, 4.7, b1) : ss(8, 8.35, b1)
      diode.color.lerpColors(new THREE.Color(0xd9b65a), ON, lit)
      milk.color.lerpColors(new THREE.Color(0xb9b6ad), ON, lit)
      beamMat.opacity = 0.34 * lit * ss(0.5, 1, out)
      beams.forEach((o) => (o.visible = beamMat.opacity > 0.01))
    }

    // 2: the sliding front
    panels[1](lerp(zr(1), zr(0), ss(C + 2.7, C + 4.25, T)))
    sides[0](quiet * ss(3.5, 4.3, T))
    sides[1](ss(C + 2.9, C + 3.8, T))

    // 3: the island
    const e1 = T - E
    const tray = ss(0.9, 1.6, e1)
    trayLights.forEach((f) => f(tray))
    plinth(tray)
    isleLamp(tray)
    drawers.forEach((o, i) => {
      const at = [2, 2.7, 3.4, 9e9, 9e9, 4.1][i]
      o.position.z = 0.4 * [1, 0.92, 0.66, 0, 0, 0.42][i] * ss(at, at + 1, e1) * (1 - ss(7 + i * 0.18, 8.3 + i * 0.18, e1))
    })

    // the person
    const p = path(T)
    const w = walk(p.d, p.k)
    const pull = hold(T, 2.8, 4.4)
    const wide = ss(3.4, 4.4, T) * pull
    const push = hold(T, C + 2.3, C + 4.2)
    const pick = hold(T, C + 6, C + 7.4)
    const lean = hold(T, E + 1.6, E + 6.5, 0.6)
    const mix = (from: number, to: [number, number]) => lerp(lerp(from, to[0], Math.max(pull, pick)), to[1], lean)
    const pose: Pose = {
      ...w,
      arm: [mix(w.arm![0], [1.2, 0.5]) + push * 0.5, mix(w.arm![1], [1.2, 0.75])],
      elbow: [mix(w.elbow![0], [0.35, 0.5]) + push * 0.1, mix(w.elbow![1], [0.35, 0.6])],
      out: [0.07 + wide * 0.55 + push * 0.75, 0.07 + wide * 0.55],
      nod: 0.3 * lean,
      lean: (w.lean ?? 0) + 0.12 * lean,
      look: b1 > 0 && T < C - 1.2 ? 0.25 * Math.sin(b1 * 0.7) : 0,
    }
    who.pose(pose)
    who.g.position.x = p.x
    who.g.position.z = p.z
    who.g.rotation.y = p.face
  }

  type Look = { at: V3; w: number; h: number; az: number; el: number }
  const between = (p: Look, q: Look, k: number): Look => ({ at: p.at.map((v, i) => lerp(v, q.at[i], k)) as V3, w: lerp(p.w, q.w, k), h: lerp(p.h, q.h, k), az: lerp(p.az, q.az, k), el: lerp(p.el, q.el, k) })
  const ROOM: Look = { at: [0, 1.2, -0.3], w: 6.7, h: 3.6, az: 12, el: 11 }
  const LEFT: Look = { at: [-1.6, 1.22, -0.35], w: 3.9, h: 2.9, az: 38, el: 9 }
  const HINGE: Look = { at: [-FACE + 0.02, 1.665, PAIR[0] + 0.03], w: 0.5, h: 0.36, az: 36, el: 16 }
  const WALL: Look = { at: [0, 1.3, -1.6], w: 4.7, h: 2.9, az: -6, el: 7 }
  const CUT: Look = { at: [0.05, 1.59, -0.62], w: 1.35, h: 0.8, az: 47, el: 9 }
  const RIGHT: Look = { at: [1.6, 1.22, -0.3], w: 3.9, h: 2.9, az: -40, el: 9 }
  const ISLE: Look = { at: [0, 0.68, ISLAND + 0.15], w: 2.5, h: 1.5, az: -16, el: 33 }
  const shots: ((t: number) => Look)[] = [
    (t) => between(between(ROOM, LEFT, ss(0.6, 3.4, t)), HINGE, ss(4.9, 6.5, t) * (1 - ss(9.3, 10.9, t))),
    (t) => between({ ...WALL, az: lerp(-6, 6, ss(0, 11, t)) }, CUT, ss(3.7, 5.2, t) * (1 - ss(9.2, 10.8, t))),
    (t) => ({ ...RIGHT, az: lerp(-44, -34, ss(0, 8.6, t)), w: lerp(4, 3.5, ss(2, 8, t)) }),
    (t) => between({ ...ISLE, az: lerp(-20, 6, ss(0, 7, t)) }, { ...ROOM, az: lerp(8, -4, ss(6, 11, t)), w: 6.4, h: 3.5 }, ss(6.2, 8.8, t)),
  ]
  const tags: Station['tags'][] = [
    [
      { text: 'Aluminium-framed glass', at: () => [-FACE + 0.02, 1.95, PAIR[1] + DOOR * 0.98], from: 2.6, to: 5, up: 40 },
      { text: 'Soft-closing hinge', at: () => [-FACE - 0.07, hinges[1].y + 0.01, PAIR[0] + 0.02], from: 6.5, to: 9.4, up: 70 },
    ],
    [
      { text: 'Floor-to-ceiling column', at: () => [x0 + BAY * 2, 2.3, SHELF], from: 1.8, to: 3.8, up: 26 },
      { text: 'Shelf', at: inCut(LEN / 2, 14, 85, boardPart), from: 5.1, to: 9.2, up: 74 },
      { text: 'Aluminium profile', at: inCut(LEN / 2, 9, 19, channel), from: 5.6, to: 9.2, up: 112 },
      { text: 'LED strip', at: inCut(-LEN / 2 + 12, 7, 12, tape), from: 5.8, to: 7.2, up: 96 },
      { text: 'Diffuser', at: inCut(-LEN / 2 + 30, 1, 10, cover), from: 6, to: 7.5, up: -34 },
    ],
    [{ text: 'Slim aluminium frame', at: () => [FACE - 0.03, 1.9, lerp(zr(1), zr(0), 1) + pw / 2 - 0.01], from: 4.4, to: 8, up: 46 }],
    [
      { text: 'Glass top', at: () => [-0.5, IH, ISLAND - 0.3], from: 1.9, to: 6.3, up: 44 },
      { text: 'Drawers', at: () => [-0.42, drawers[0].position.y + 0.1, ISLAND + ID / 2 + drawers[0].position.z], from: 3.2, to: 6.3, up: 30 },
    ],
  ]
  return LONG.map((_, i): Station => ({ update: (t, running) => running && set(S[i] + t), shot: shots[i], tags: tags[i] }))
}

export const start: StartStage = (...args) => runStage({
  name: 'dress',
  fog: 0x0f1113,
  durations: LONG,
  stills: [4.7, 6.4, 5.4, 5.6],
  floor: -0.125,
  story: true,
  build,
}, ...args)
