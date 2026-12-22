import * as THREE from 'three'
import { figure, walk } from './figure'
import { Batch, box, clamp, cyl, floorDrawing, lerp, rng, runStage, ss, TAU, type Mats, type StartStage, type Station, type V3 } from './stage3d'

// The automatic door scene: a showroom entrance cut out of its building. One loop: somebody walks in from the right and
// the doors open and close for them; they look round; on their way out the camera moves up to the header, whose cover
// lifts to show the motor and belt moving the leaves. x runs along the front, z towards the viewer; the door is at z = 0.

const HALF = 1.06 // one leaf, and one fixed pane beside it
const TOP = 2.2 // under the header
const HEAD = 0.3
const ROOF = 3.2
const SIDE = 3 // where the building is cut
const DEEP = -4.3
const RUN = 0.98 // how far a leaf slides
const LEAF_Z = -0.1
const SPEED = 1.45

// ---- the visit: two paths with a pause between them
const curve = (pts: [number, number][]) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
const IN = curve([[6.6, 2.35], [3.4, 2.3], [1.2, 1.95], [0.15, 0.95], [0, -0.3], [-0.15, -1.5], [-0.85, -2.35]])
const OUT = curve([[-0.85, -2.35], [-0.2, -1.6], [0, -0.3], [0.15, 0.95], [1.2, 1.95], [3.4, 2.3], [6.6, 2.35]])
const LEN = IN.getLength()
const WALK = LEN / SPEED + 0.5 // a little longer: the last steps and the first are slower
const PAUSE = 3
const LEAVE = WALK + PAUSE
const LONG = LEAVE + WALK
/** Metres walked after `s` seconds of a walk that ends (or, backwards, begins) at a stand. */
const gone = (s: number) => {
  const left = Math.max(0, WALK - s)
  return LEN - (left > 1 ? (left - 0.5) * SPEED : (SPEED * left * left) / 2)
}
const place = (t: number) => {
  const coming = t < LEAVE
  const d = coming ? gone(clamp(t, 0, WALK)) : LEN - gone(clamp(LONG - t, 0, WALK))
  const c = coming ? IN : OUT
  const u = clamp(d / LEN)
  const p = c.getPointAt(u)
  const q = c.getTangentAt(u)
  return { d, x: p.x, z: p.z, turn: Math.atan2(q.x, q.z) }
}
const when = (from: number, test: (p: { x: number; z: number }) => boolean) => {
  let t = from
  while (t < LONG && !test(place(t))) t += 0.02
  return t
}
const seen = (p: { x: number; z: number }) => Math.hypot(p.x, p.z) < 2.05
const OPEN1 = when(0, seen)
const SHUT1 = when(OPEN1, (p) => p.z < -1.25)
const OPEN2 = when(LEAVE, (p) => p.z > -1.9)
const SHUT2 = when(OPEN2, (p) => p.z > 0 && !seen(p))
/** How far the doors are open, 0 to 1. */
const opening = (t: number) => Math.max(ss(OPEN1, OPEN1 + 1.1, t) * (1 - ss(SHUT1, SHUT1 + 1.5, t)), ss(OPEN2, OPEN2 + 1.3, t) * (1 - ss(SHUT2, SHUT2 + 1.6, t)))
const LOOK = LEAVE - 1.4 // when the camera starts for the header

function building(g: THREE.Group, m: Mats) {
  const std = (color: number, roughness: number, metalness = 0) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness })
  const lit = (color: number) => new THREE.MeshBasicMaterial({ color })
  const clad = std(0xbccabf, 0.85)
  const inside = std(0xe9e1d2, 0.9)
  const felt = std(0x2f5a50, 0.95)
  const paving = std(0xa9a59a, 0.9)
  const joint = std(0x8c887e, 0.9)
  const kerb = std(0xc4c0b5, 0.85)
  const floor = std(0xd8cfbd, 0.45)
  const oak = std(0xb08a5c, 0.55)
  const frame = std(0xc2c7c8, 0.38, 0.35)
  const dark = std(0x33393b, 0.5, 0.3)
  const mat = std(0x2c3030, 0.95)
  const b = new Batch(g)

  // pavement, running on past the right edge of the screen
  b.put(paving, new THREE.BoxGeometry(11, 0.12, 3.1), -SIDE + 5.5 - 0.3, -0.062, 1.68).put(kerb, box(11, 0.14, 0.2, 0.02), -SIDE + 5.5 - 0.3, -0.06, 3.3)
  for (let i = 1; i < 14; i++) b.put(joint, new THREE.BoxGeometry(0.008, 0.002, 3.1), -SIDE - 0.3 + i * 0.8, -0.001, 1.68)
  for (const z of [0.9, 1.7, 2.5]) b.put(joint, new THREE.BoxGeometry(11, 0.002, 0.008), -SIDE + 5.2, -0.001, z)
  b.put(mat, box(1.9, 0.012, 0.75, 0.004), 0, 0.004, 0.68)
  // showroom floor, back wall and right wall; the left side is cut away
  b.put(floor, new THREE.BoxGeometry(SIDE * 2, 0.12, -DEEP), 0, -0.061, DEEP / 2)
  for (let i = 1; i < 5; i++) b.put(joint, new THREE.BoxGeometry(0.006, 0.002, -DEEP), -SIDE + i * 1.2, 0, DEEP / 2).put(joint, new THREE.BoxGeometry(SIDE * 2, 0.002, 0.006), 0, 0, DEEP + i * 0.86)
  b.put(inside, new THREE.BoxGeometry(SIDE * 2, 2.6, 0.12), 0, 1.24, DEEP - 0.06).put(inside, new THREE.BoxGeometry(0.12, 2.6, -DEEP), SIDE + 0.06, 1.24, DEEP / 2)
  for (let i = 0; i < 22; i++) b.put(felt, box(0.1, 2.5, 0.03, 0.01), 0.05 + i * 0.135, 1.25, DEEP + 0.016)

  // the front: two cladding blocks and the fascia, with their section faces on the left end
  const block = (x0: number, x1: number, y0: number, y1: number, cut: boolean) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.26), [clad, cut ? m.cut : clad, clad, clad, clad, inside])
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0)
    mesh.castShadow = mesh.receiveShadow = true
    g.add(mesh)
  }
  const E = HALF * 2 + 0.04
  block(-SIDE, -E, -0.12, ROOF, true)
  block(E, SIDE + 0.12, -0.12, ROOF, false)
  block(-E, E, TOP + HEAD, ROOF, false)
  b.put(dark, box(SIDE * 2 + 0.2, 0.05, 0.34, 0.01), 0.06, ROOF + 0.02, 0)
  // aluminium: jambs, the posts between fixed and moving panes, and the sill
  for (const s of [-1, 1]) {
    b.put(frame, box(0.05, TOP, 0.12, 0.008), s * (E - 0.025), TOP / 2, 0).put(frame, box(0.045, TOP, 0.05, 0.006), s * (HALF + 0.01), TOP / 2, 0.02)
    b.put(frame, box(HALF, 0.07, 0.05, 0.006), s * (HALF * 1.5 + 0.01), 0.035, 0.02).put(frame, box(HALF, 0.05, 0.05, 0.006), s * (HALF * 1.5 + 0.01), TOP - 0.03, 0.02)
  }
  b.put(m.steel, new THREE.BoxGeometry(E * 2, 0.006, 0.14), 0, 0.003, LEAF_Z + 0.02)

  // showroom: a lit shelf wall, three plinths, a counter and a rug
  const goods = [m.amber, m.green, m.white, std(0xc98a55, 0.6), std(0x3b7a69, 0.5)]
  const r = rng(21)
  for (let k = 0; k < 3; k++) {
    const y = 0.75 + k * 0.55
    b.put(oak, box(2.5, 0.05, 0.34, 0.01), -1.5, y, DEEP + 0.18).put(lit(0xfff0cf), new THREE.BoxGeometry(2.4, 0.012, 0.02), -1.5, y - 0.032, DEEP + 0.3)
    for (let i = 0; i < 6; i++) {
      const h = 0.16 + r() * 0.18
      const x = -2.55 + i * 0.42 + r() * 0.06
      b.put(goods[Math.floor(r() * 5)], r() < 0.5 ? box(0.18 + r() * 0.08, h, 0.18, 0.015) : cyl(0.06 + r() * 0.03, h, 'y', 28, 0.04 + r() * 0.05), x, y + 0.026 + h / 2, DEEP + 0.18)
    }
  }
  const plinth = (x: number, z: number, h: number) => b.put(m.white, box(0.52, h, 0.52, 0.01), x, h / 2, z)
  plinth(-1.55, -2.55, 0.8).put(m.amber, new THREE.SphereGeometry(0.17, 40, 28), -1.55, 0.97, -2.55)
  plinth(-1.75, -1.15, 0.6).put(goods[4], cyl(0.13, 0.42, 'y', 40, 0.07), -1.75, 0.81, -1.15)
  plinth(1.55, -1.2, 0.7).put(goods[3], box(0.26, 0.34, 0.26, 0.02).rotateY(0.5), 1.55, 0.87, -1.2)
  b.put(oak, box(1.7, 0.95, 0.5, 0.02), 1.75, 0.475, -3.1).put(m.white, box(1.8, 0.05, 0.6, 0.012), 1.75, 0.97, -3.1)
  b.put(dark, new THREE.BoxGeometry(0.3, 0.2, 0.012).rotateX(-0.25), 1.6, 1.12, -3.1)
  b.done()

  const warm = (x: number, y: number, z: number, k: number) => {
    const l = new THREE.PointLight(0xffdfb5, k, 7, 1.5)
    l.position.set(x, y, z)
    g.add(l)
  }
  warm(-1.2, 2.3, -3, 4)
  warm(1.3, 2.3, -1.9, 4)

  // the sign
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 96
  const x = c.getContext('2d')!
  x.fillStyle = '#212325'
  x.font = '400 58px "Geist Mono", monospace'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.letterSpacing = '26px'
  x.fillText('SHOWROOM', 525, 50)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.225), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
  sign.position.set(0, ROOF - 0.2, 0.133)
  g.add(sign)
}

/** A glass panel in the plane of the front; the moving ones have an aluminium frame. */
function panel(m: Mats, w: number, h: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), [m.edge, m.edge, m.edge, m.edge, m.face, m.face])
  mesh.renderOrder = 3
  return mesh
}

function build(scene: THREE.Scene, m: Mats): Station[] {
  const g = new THREE.Group()
  scene.add(g)
  building(g, m)
  const drawing = floorDrawing('', 9.4, 9.4, '#5d6f69')
  drawing.position.set(0.3, -0.122, -0.5)
  scene.add(drawing)

  const std = (color: number, roughness: number, metalness = 0) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness })
  const alu = std(0xb4babb, 0.35, 0.55)
  const frame = std(0xc2c7c8, 0.38, 0.35)
  const black = std(0x23282a, 0.6)

  for (const s of [-1, 1]) {
    const p = panel(m, HALF - 0.06, TOP - 0.12)
    p.position.set(s * (HALF * 1.5 + 0.01), TOP / 2, 0.02)
    g.add(p)
  }

  // ---- the drive, in the header: a rail, two carriages per leaf, and a belt round two pulleys. One leaf is clamped to
  // the belt's upper run and the other to its lower run, so one motor moves them apart.
  const Y = TOP + 0.02
  const BELT = Y + 0.195
  const PR = 0.036
  const PX = 1.72
  const BZ = -0.055
  const works = new Batch(g)
  works.put(alu, new THREE.BoxGeometry(HALF * 4, HEAD, 0.012), 0, TOP + HEAD / 2, -0.16)
  works.put(frame, new THREE.BoxGeometry(HALF * 4, 0.012, 0.09), 0, TOP + 0.006, 0.02).put(frame, new THREE.BoxGeometry(HALF * 4, 0.012, 0.3), 0, TOP + HEAD - 0.006, -0.02)
  works.put(alu, box(HALF * 4 - 0.1, 0.05, 0.05, 0.008), 0, Y + 0.03, -0.13).put(m.chrome, cyl(0.009, HALF * 4 - 0.1, 'x', 16), 0, Y + 0.06, -0.105)
  works.put(black, box(0.62, 0.11, 0.06, 0.01), -0.35, Y + 0.2, -0.125) // control box
  works.put(black, box(0.13, 0.12, 0.075, 0.012), PX, BELT, -0.115).put(m.steel, cyl(0.046, 0.26, 'x', 36), PX - 0.2, BELT, -0.11).put(black, cyl(0.048, 0.05, 'x', 36), PX - 0.35, BELT, -0.11)
  works.put(alu, box(0.1, 0.12, 0.03, 0.008), -PX, BELT, -0.135)
  works.done()
  const ledMat = new THREE.MeshBasicMaterial()
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.009, 20), ledMat)
  led.position.set(-0.6, Y + 0.225, -0.093)
  g.add(led)

  const pulleys = [-PX, PX].map((x) => {
    const p = new THREE.Group()
    p.position.set(x, BELT, BZ)
    const b = new Batch(p)
    b.put(m.steel, cyl(PR - 0.003, 0.03, 'z', 40)).put(black, cyl(0.011, 0.034, 'z', 6))
    for (let i = 0; i < 5; i++) b.put(black, cyl(0.0055, 0.032, 'z', 14), 0.021 * Math.cos((i / 5) * TAU), 0.021 * Math.sin((i / 5) * TAU))
    b.done()
    g.add(p)
    return p
  })
  // the belt: a band, and teeth that travel round it
  const loop = 4 * PX + TAU * PR
  const along = (s: number): [number, number, number] => {
    const q = ((s % loop) + loop) % loop
    if (q < 2 * PX) return [-PX + q, PR, 0] // upper run, left to right
    const a = (q - 2 * PX) / PR
    if (a < Math.PI) return [PX + PR * Math.sin(a), PR * Math.cos(a), -a]
    const w = q - 2 * PX - Math.PI * PR
    if (w < 2 * PX) return [PX - w, -PR, Math.PI]
    const c = (w - 2 * PX) / PR
    return [-PX - PR * Math.sin(c), -PR * Math.cos(c), Math.PI - c]
  }
  const band = new Batch(g)
  for (const s of [-1, 1]) band.put(black, new THREE.BoxGeometry(PX * 2, 0.003, 0.022), 0, BELT + s * (PR + 0.001), BZ)
  for (const s of [-1, 1]) band.put(black, new THREE.CylinderGeometry(PR + 0.002, PR + 0.002, 0.022, 40, 1, true, s > 0 ? 0 : Math.PI, Math.PI).rotateX(Math.PI / 2), s * PX, BELT, BZ)
  band.done()
  const N = 170
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.005, 0.0225), std(0x8b8f8c, 0.6), N)
  teeth.frustumCulled = false
  g.add(teeth)

  // the leaves, each hung from the rail on two carriages
  const leaves = ([-1, 1] as const).map((s) => {
    const leaf = new THREE.Group()
    const b = new Batch(leaf)
    const h = TOP - 0.03
    for (const x of [-1, 1]) b.put(frame, box(0.05, h, 0.045, 0.006), (x * (HALF - 0.05)) / 2, h / 2 + 0.015, 0)
    b.put(frame, box(HALF, 0.09, 0.045, 0.006), 0, 0.06, 0).put(frame, box(HALF, 0.06, 0.045, 0.006), 0, h - 0.015, 0)
    for (const x of [-0.34, 0.34]) {
      b.put(m.steel, box(0.2, 0.085, 0.012, 0.004), x, Y + 0.075, 0.025).put(m.steel, box(0.05, 0.1, 0.012, 0.003), x, Y + 0.01, 0.025)
      for (const w of [-0.06, 0.06]) b.put(black, cyl(0.021, 0.018, 'z', 28), x + w, Y + 0.09, 0.008).put(m.chrome, cyl(0.008, 0.03, 'z', 12), x + w, Y + 0.09, 0.02)
    }
    // the clamp on the belt
    const run = s < 0 ? PR : -PR
    b.put(m.amber, box(0.075, 0.022, 0.034, 0.004), -s * 0.34, BELT + run, BZ - LEAF_Z).put(m.amber, box(0.03, BELT + run - Y - 0.08, 0.01, 0.003), -s * 0.34, (BELT + run + Y + 0.08) / 2, 0.032)
    b.done()
    const pane = panel(m, HALF - 0.1, h - 0.12)
    pane.position.y = h / 2 + 0.03
    leaf.add(pane)
    leaf.position.z = LEAF_Z
    g.add(leaf)
    return { s, leaf }
  })

  // the header's cover, hinged along its top edge
  const cover = new THREE.Group()
  cover.position.set(0, TOP + HEAD, 0.135)
  new Batch(cover).put(frame, box(HALF * 4 + 0.02, HEAD, 0.014, 0.004), 0, -HEAD / 2, 0).put(frame, box(HALF * 4 + 0.02, 0.014, 0.07, 0.004), 0, -HEAD + 0.007, -0.03).done()
  g.add(cover)

  // ---- the sensor and what it sees
  const eye = new THREE.Group()
  eye.position.set(0, TOP + 0.03, 0.155)
  const eyeMat = new THREE.MeshBasicMaterial()
  new Batch(eye).put(black, box(0.24, 0.07, 0.05, 0.018)).put(eyeMat, new THREE.CircleGeometry(0.012, 24), 0.07, 0, 0.026).done()
  g.add(eye)
  const [ZX, ZZ, CZ] = [1.5, 1.05, 1.2]
  const zoneMat = new THREE.MeshBasicMaterial({ color: 0x1f7a64, transparent: true, depthWrite: false })
  const rimMat = new THREE.MeshBasicMaterial({ color: 0x14614e, transparent: true, depthWrite: false })
  const coneMat = new THREE.MeshBasicMaterial({ color: 0x7fd6bb, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  const zone = new THREE.Group()
  const flat = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2).scale(ZX, 1, ZZ), zoneMat)
  const rims = [1, 0.66, 0.33].map((k) => new THREE.Mesh(new THREE.RingGeometry(k - 0.012, k, 96).rotateX(-Math.PI / 2).scale(ZX, 1, ZZ), rimMat))
  flat.position.set(0, 0.014, CZ)
  rims.forEach((o) => o.position.set(0, 0.016, CZ))
  const top = new THREE.Vector3(0, TOP, 0.17)
  const skirt: number[] = []
  const foot = (i: number) => [ZX * Math.cos((i / 72) * TAU), 0.014, CZ + ZZ * Math.sin((i / 72) * TAU)]
  for (let i = 0; i < 72; i++) skirt.push(...top, ...foot(i), ...foot(i + 1))
  const cone = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(skirt, 3)), coneMat)
  cone.renderOrder = 6
  zone.add(flat, ...rims, cone)
  g.add(zone)

  // ---- the visitor, who leaves with a bag
  const who = figure({ top: 0xefe7d8, legs: 0x3b6d62, skin: 0x8d5f45, hair: 0x1f1b1a, bun: true })
  g.add(who.g)
  const bag = new THREE.Group()
  new Batch(bag).put(m.amber, box(0.1, 0.26, 0.24, 0.01), 0, -0.24, 0).put(m.white, new THREE.TorusGeometry(0.06, 0.005, 8, 28, Math.PI).rotateY(Math.PI / 2), 0, -0.11, 0).done()
  bag.position.y = -0.28
  who.hand.add(bag)

  const o = new THREE.Object3D()
  const near = (t: number) => ss(LOOK, LOOK + 2, t) * (1 - ss(SHUT2 - 0.5, SHUT2 + 1.7, t))
  const lift = (t: number) => ss(LOOK + 0.3, LOOK + 1.6, t) * (1 - ss(SHUT2 + 0.9, SHUT2 + 2.2, t))
  const door: Station = {
    update(t) {
      const p = place(t)
      const k = t < WALK ? ss(0, 0.9, WALK - t) : ss(LEAVE, LEAVE + 0.9, t)
      const reach = ss(WALK + 0.3, WALK + 1, t) * (1 - ss(LEAVE - 1.1, LEAVE - 0.5, t))
      const pose = walk(p.d, k)
      who.pose({ ...pose, arm: [pose.arm![0] + reach * 1.05, pose.arm![1] + reach * 1.1], elbow: [pose.elbow![0] + reach * 0.5, pose.elbow![1] + reach * 0.4], nod: reach * 0.22 })
      who.g.position.x = p.x
      who.g.position.z = p.z
      // while standing: to the shelf plinth, then round to the way out
      const arrive = place(WALK).turn
      const face = -1.75 // towards the plinth on the left
      const away = place(LEAVE + 0.01).turn
      who.g.rotation.y = t < WALK ? p.turn : t < LEAVE ? lerp(lerp(arrive, face, ss(WALK - 0.1, WALK + 0.5, t)), away, ss(LEAVE - 0.9, LEAVE, t)) : p.turn
      bag.visible = t > LEAVE - 0.8

      const open = opening(t)
      const slide = open * RUN
      for (const { s, leaf } of leaves) leaf.position.x = s * (HALF / 2 + slide)
      pulleys.forEach((q) => (q.rotation.z = slide / PR))
      for (let i = 0; i < N; i++) {
        const [x, y, a] = along((i / N) * loop - slide)
        o.position.set(x, BELT + y * 0.94, BZ)
        o.rotation.z = a
        o.updateMatrix()
        teeth.setMatrixAt(i, o.matrix)
      }
      teeth.instanceMatrix.needsUpdate = true
      cover.rotation.x = -lift(t) * 3.02

      const on = Math.max(ss(OPEN1 - 0.9, OPEN1 - 0.3, t) * (1 - ss(SHUT1 - 0.9, SHUT1, t)), ss(OPEN2 + 0.4, OPEN2 + 1, t) * (1 - ss(SHUT2 + 0.4, SHUT2 + 1.2, t)) * 0.8)
      const hit = t > OPEN1 && t < SHUT1 ? 1 : 0
      zone.visible = on > 0.01
      zoneMat.opacity = on * lerp(0.16, 0.3, ss(OPEN1 - 0.1, OPEN1 + 0.2, t))
      rimMat.opacity = on * 0.75
      coneMat.opacity = on * 0.1
      eyeMat.color.set(on > 0.3 ? 0x59d6ae : 0xc79a4b)
      ledMat.color.set(open > 0.01 || hit ? 0x59d6ae : 0xc79a4b)
    },
    shot(t) {
      const k = near(t)
      const l = (a: number, b: number) => lerp(a, b, k)
      return { at: [l(-0.1, 0.9), l(1.3, TOP + 0.06), l(-0.8, 0)] as V3, w: l(7.2, 2.35), h: l(4.3, 1.5), az: l(lerp(-30, -22, ss(0, LOOK, t) * (1 - ss(SHUT2, LONG, t))), -14), el: l(12, 4) }
    },
    tags: [
      { text: 'Sensor', at: () => [0.03, TOP + 0.03, 0.18], from: OPEN1 - 0.7, to: SHUT1 + 0.2, up: 40 },
      { text: 'Toughened glass leaf', at: () => [leaves[0].leaf.position.x, 1.2, LEAF_Z + 0.02], from: OPEN1 + 1.1, to: SHUT1 + 1.6, up: 110 },
      { text: 'Motor', at: () => [PX - 0.2, BELT + 0.04, -0.09], from: LOOK + 1.9, to: SHUT2 - 0.3, up: 52 },
      { text: 'Belt', at: () => [0.45, BELT + PR, BZ], from: LOOK + 2.1, to: SHUT2 - 0.3, up: 52 },
      { text: 'Matrix Aluminium frame', at: () => [leaves[1].leaf.position.x - HALF / 2 + 0.03, TOP - 0.62, LEAF_Z + 0.03], from: LOOK + 2.3, to: SHUT2 - 0.3, up: 60 },
    ],
  }
  return [door]
}

export const start: StartStage = (...args) => runStage({
  name: 'door',
  fog: 0xe7e2db,
  durations: [LONG],
  stills: [OPEN1 + 1.5],
  floor: -0.125,
  shadow: 0.28,
  build,
}, ...args)
