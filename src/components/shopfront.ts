import * as THREE from 'three'
import { figure, track, walk, type Pose, type Walk } from './figure'
import { Batch, box, cyl, floorDrawing, glassMaterial, lerp, rng, runStage, ss, turned, type Mats, type StartStage, type Station, type V3 } from './stage3d'

// The shopfront scene: one bay of a concrete building, seen from the street, that two fitters turn into a cloth shop.
// The four steps are one story on one clock, T: 0 the aluminium frame goes up; 1 the glass is carried in, with an
// enlarged cut through the frame that shows how it is held; 2 the doors are hung on floor pivots; 3 dusk, the lights
// come on and a customer walks in. x runs along the front, z towards the viewer; the front is at z = 0.

const LONG = [9.4, 11.6, 8.8, 10.2]
const S = LONG.map((_, i) => LONG.slice(0, i).reduce((a, b) => a + b, 0))

const W = 2.7 // half the opening
const TOP = 3.1
const BACK = -3.3
const F = 0.07 // the frame's face
const D = 0.11 // and its depth
const M1 = -0.6 // the two posts beside the doors
const M2 = 1.3
const TR = 2.42 // the rail over the doors and windows

// ---------------------------------------------------------------- who walks where

const shift = (walks: Walk[], dx: number, dz: number): Walk[] => walks.map((w) => ({ ...w, pts: w.pts.map(([x, z]) => [x + dx, z + dz]) }))

const IN = Math.PI // facing the shop
const REACH = 0.5 // from a fitter to what they carry
const [, G, H, O] = S
// what is carried in: a post, the large window, and the two door leaves
const POST: Walk[] = [{ a: 0.2, b: 3.7, pts: [[-5.2, 1], [M1, 1]], then: IN }, { a: 3.8, b: 4.7, pts: [[M1, 1], [M1, 0]], then: IN }]
const PX = (-W + F + M1 - F / 2) / 2
const RACK: [number, number] = [-4.3, 1.25]
const PANE: Walk[] = [{ a: G + 1.7, b: G + 4.4, pts: [RACK, [PX, 1.05]], then: IN }, { a: G + 4.5, b: G + 5.4, pts: [[PX, 1.05], [PX, 0]], then: IN }]
const LEAF = (M2 - M1 - F - 0.02) / 2
const LX = [M1 + F / 2 + 0.005 + LEAF / 2, M2 - F / 2 - 0.005 - LEAF / 2]
const DOOR: Walk[][] = [
  [{ a: H - 0.2, b: H + 3.9, pts: [[-6.2, 1], [LX[0], 1]], then: IN }, { a: H + 4, b: H + 4.8, pts: [[LX[0], 1], [LX[0], 0]], then: IN }],
  [{ a: H - 0.2, b: H + 3.7, pts: [[-4.9, 1], [LX[1], 1]], then: IN }, { a: H + 3.8, b: H + 4.6, pts: [[LX[1], 1], [LX[1], 0]], then: IN }],
]
const postAt = track(POST)
const paneAt = track(PANE)
const leafAt = DOOR.map(track)

const LOOK = 2.25 // from the pavement in front of the window towards the doors
const fitterA = track([
  { a: 6, b: G + 0.9, pts: [[1.75, -0.66], [0.6, -0.62], [0.1, 0.5], [-1.2, 1.5], [RACK[0] + 0.75, RACK[1] + REACH]], then: IN },
  ...shift(PANE, 0.75, REACH),
  { a: G + 5.7, b: G + 9.6, pts: [[PX + 0.75, REACH], [-2.2, 1.2], [-6.4, 1.3]], then: Math.PI / 2 },
  ...shift(DOOR[1], 0, REACH),
  { a: H + 5.2, b: H + 7.1, pts: [[LX[1], REACH], [0.2, 1.3], [-1.35, 1.6]], then: LOOK },
  { a: O + 0.3, b: O + 3.6, pts: [[-1.35, 1.6], [-6, 1.35]], then: -Math.PI / 2 },
])
const fitterB = track([
  ...shift(POST, -0.2, REACH),
  { a: 6, b: G + 0.7, pts: [[M1 - 0.2, REACH], [-1.6, 1.4], [RACK[0] - 0.75, RACK[1] + REACH]], then: IN },
  ...shift(PANE, -0.75, REACH),
  { a: G + 5.6, b: G + 9.2, pts: [[PX - 0.75, REACH], [-3.2, 1.2], [-7, 1.3]], then: Math.PI / 2 },
  ...shift(DOOR[0], 0, REACH),
  { a: H + 5.1, b: H + 6.7, pts: [[LX[0], REACH], [-0.8, 1.2], [-2.2, 1.55]], then: LOOK },
  { a: O + 0.15, b: O + 3.2, pts: [[-2.2, 1.55], [-6.6, 1.35]], then: -Math.PI / 2 },
])
const customer = track([{ a: O + 2, b: O + 8, pts: [[-5.6, 1.75], [-2.4, 1.75], [-0.75, 1.4], [-0.1, 0.55], [-0.08, -0.7], [-0.5, -1.45]], then: 2.75 }])

// ---------------------------------------------------------------- the building and the shop

const std = (color: number, roughness: number, metalness = 0, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...o })

function building(g: THREE.Group, m: Mats) {
  const concrete = std(0x9b9d9c, 0.9)
  const plaster = std(0xb9b4a9, 0.92)
  const paving = std(0x77797a, 0.9)
  const joint = std(0x55585a, 0.95)
  const kerb = std(0xa3a5a4, 0.85)
  const floor = std(0xb5ada0, 0.4)
  const b = new Batch(g)
  // pavement, running on past the left edge of the screen
  b.put(paving, new THREE.BoxGeometry(12, 0.12, 2.9), W + 0.7 - 6, -0.062, 1.58).put(kerb, box(12, 0.15, 0.2, 0.02), W + 0.7 - 6, -0.06, 3.12)
  for (let i = 1; i < 16; i++) b.put(joint, new THREE.BoxGeometry(0.01, 0.002, 2.9), W + 0.7 - i * 0.75, -0.001, 1.58)
  for (const z of [0.85, 1.6, 2.35]) b.put(joint, new THREE.BoxGeometry(12, 0.002, 0.01), W + 0.7 - 6, -0.001, z)
  b.put(floor, new THREE.BoxGeometry(W * 2 + 0.8, 0.12, -BACK + 0.13), 0, -0.061, BACK / 2 + 0.065)
  b.put(plaster, new THREE.BoxGeometry(W * 2 + 0.8, 3.6, 0.14), 0, 1.75, BACK - 0.07).put(plaster, new THREE.BoxGeometry(0.14, 3.6, -BACK), -W - 0.33, 1.75, BACK / 2)
  b.done()
  // the concrete frame; the right-hand ends are where the building is cut
  const block = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, cut: boolean) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), [cut ? m.cut : concrete, concrete, concrete, concrete, concrete, concrete])
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    mesh.castShadow = mesh.receiveShadow = true
    g.add(mesh)
  }
  block(-W - 0.4, -W, -0.12, TOP, -0.2, 0.13, false)
  block(W, W + 0.4, -0.12, TOP, -0.2, 0.13, false)
  block(-W - 0.4, W + 0.4, TOP, TOP + 0.62, -0.2, 0.13, true)
  block(-W - 0.4, W + 0.4, TOP + 0.62, TOP + 0.78, BACK - 0.14, 0.42, true)
}

const CLOTH = [0x9c3b35, 0xd79a35, 0x2f7d72, 0xe9dfc8, 0x3c4f80, 0xc77b76, 0x6f8f5a, 0xb8602f]

/** Cloth with folds in it: `fold(x, y)` moves each point out. */
const pleat = (g: THREE.BufferGeometry, fold: (p: THREE.Vector3) => void) => {
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    fold(v.fromBufferAttribute(p, i))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

/** The cloth shop's fittings, and its lamps, which the last step switches on. */
function shop(g: THREE.Group, m: Mats) {
  const oak = std(0xb09474, 0.6)
  const black = std(0x26292b, 0.5, 0.3)
  const cloth = CLOTH.map((c) => std(c, 0.85, 0, { side: THREE.DoubleSide, sheen: 0.5 }))
  const strip = new THREE.MeshBasicMaterial()
  const lens = new THREE.MeshBasicMaterial()
  const r = rng(9)
  const any = () => cloth[Math.floor(r() * cloth.length)]
  const b = new Batch(g)
  // the shelf wall: six bays of folded cloth
  const [x0, bay, z] = [-2.55, 0.85, BACK + 0.22]
  for (let i = 0; i <= 6; i++) b.put(oak, new THREE.BoxGeometry(0.035, 2.65, 0.42), x0 + i * bay, 1.325, z)
  b.put(oak, new THREE.BoxGeometry(bay * 6, 2.6, 0.02), x0 + bay * 3, 1.3, BACK + 0.02)
  for (let k = 0; k < 6; k++) {
    const y = 0.12 + k * 0.42
    b.put(oak, new THREE.BoxGeometry(bay * 6, 0.03, 0.42), x0 + bay * 3, y, z)
    b.put(strip, new THREE.BoxGeometry(bay * 6 - 0.04, 0.014, 0.016), x0 + bay * 3, y + 0.396, z + 0.19)
    if (k === 5) {
      for (let i = 0; i < 27; i++) b.put(any(), cyl(0.07 + r() * 0.02, 0.36, 'z', 24), x0 + 0.13 + i * 0.187, y + 0.1, z)
      break
    }
    for (let i = 0; i < 6; i++) for (const s of [-0.2, 0.2]) {
      const n = 3 + Math.floor(r() * 5)
      const h = 0.026 + r() * 0.012
      for (let j = 0; j < n; j++) b.put(any(), new THREE.BoxGeometry(0.33 - r() * 0.03, h - 0.004, 0.32), x0 + bay * (i + 0.5) + s, y + 0.017 + h * (j + 0.5), z + 0.01)
    }
  }
  b.put(oak, new THREE.BoxGeometry(bay * 6 + 0.03, 0.04, 0.44), x0 + bay * 3, 2.66, z)
  // the counter, with a roll of cloth and what has been unrolled from it
  b.put(oak, box(1.9, 0.86, 0.6, 0.015), 1.1, 0.43, -2.05).put(m.white, box(2, 0.05, 0.72, 0.012), 1.1, 0.885, -2.05)
  b.put(cloth[1], cyl(0.085, 0.8, 'z', 40).scale(1, 1, 0.8), 1.7, 1, -2.05).put(oak, cyl(0.025, 0.74, 'z', 20), 1.7, 1, -2.05)
  b.put(cloth[1], new THREE.BoxGeometry(0.75, 0.008, 0.62), 1.33, 0.915, -2.05).put(cloth[1], new THREE.BoxGeometry(0.7, 0.5, 0.008), 1.33, 0.66, -1.685)
  // two dress forms in the window, on a low stage
  b.put(oak, box(1.85, 0.12, 0.8, 0.015), PX, 0.06, -0.72)
  const form = (x: number, turn: number, c: number, sash: number) => {
    const at = (o: THREE.BufferGeometry, y = 0) => o.rotateY(turn).translate(x, 0.12 + y, -0.72)
    b.put(black, at(cyl(0.17, 0.02, 'y', 40), 0.01)).put(black, at(cyl(0.014, 0.9, 'y', 12), 0.45))
    b.put(cloth[3], at(turned([[0.0001, 0.92], [0.13, 0.92], [0.118, 1.02], [0.15, 1.2], [0.155, 1.3], [0.1, 1.41], [0.045, 1.45], [0.045, 1.51], [0.0001, 1.52]]).body.rotateZ(Math.PI / 2).scale(1.12, 1, 0.78)))
    b.put(cloth[c], at(pleat(new THREE.LatheGeometry([[0.128, 1.01], [0.17, 0.86], [0.19, 0.6], [0.215, 0.3], [0.245, 0.04]].map(([q, y]) => new THREE.Vector2(q, y)), 150), (v) => {
      const k = 1 + (0.02 + 0.11 * (1 - v.y)) * Math.sin(Math.atan2(v.x, v.z) * 15)
      v.set(v.x * k * 1.05, v.y, v.z * k * 0.86)
    })))
    // the cloth over the shoulder: a band round the body, and its end hanging behind
    b.put(cloth[sash], at(new THREE.CylinderGeometry(0.168, 0.16, 0.13, 60, 1, true).scale(1.1, 1, 0.84).rotateZ(0.72).translate(0, 1.2, 0)))
    b.put(cloth[sash], at(pleat(new THREE.PlaneGeometry(0.17, 0.85, 24, 1), (v) => v.set(v.x - 0.13, v.y + 0.96, 0.015 * Math.sin(v.x * 110) - 0.16))))
  }
  form(PX - 0.45, 0.35, 0, 1)
  form(PX + 0.42, 0.1, 2, 3)
  // lengths of cloth on a rail in the other window
  const rx = (M2 + W) / 2
  b.put(m.steel, cyl(0.012, 1.2, 'x', 14), rx, 2.12, -0.62)
  for (const s of [-0.59, 0.59]) b.put(m.steel, cyl(0.012, 2.12, 'y', 14), rx + s, 1.06, -0.62).put(m.steel, box(0.03, 0.02, 0.4, 0.008), rx + s, 0.012, -0.62)
  for (const [i, c] of [4, 1, 5].entries()) b.put(cloth[c], pleat(new THREE.PlaneGeometry(0.34, 1.5 - i * 0.12, 44, 1), (v) => v.setZ(0.022 * Math.sin(v.x * 75 + i))), rx - 0.37 + i * 0.37, 2.12 - (1.5 - i * 0.12) / 2, -0.62)
  // lamp track
  b.put(black, box(4.9, 0.03, 0.04, 0.008), 0, 2.98, -1.2)
  for (let i = 0; i < 6; i++) b.put(black, cyl(0.045, 0.14, 'y', 28), -2.1 + i * 0.84, 2.88, -1.2).put(lens, new THREE.CircleGeometry(0.036, 24).rotateX(Math.PI / 2), -2.1 + i * 0.84, 2.808, -1.2)
  b.done()

  const lamps = ([[-1.6, 2.3, -1.5, 9], [0.4, 2.3, -1.7, 6], [2, 2.2, -1.3, 6], [-0.2, 2.1, 0.75, 3.2]] as const).map(([x, y, zz, k]) => {
    const l = new THREE.PointLight(0xffd9a3, 0, 8, 1.5)
    l.position.set(x, y, zz)
    g.parent!.add(l) // not in the shop, which is hidden at first: see compileAsync in stage3d.ts
    return { l, k }
  })
  const off = new THREE.Color(0x4b4a46)
  const on = new THREE.Color(0xffedc8)
  /** `a` the shelves, `b` the lamps, both 0 to 1. */
  return (a: number, b2: number) => {
    strip.color.lerpColors(off, on, a)
    lens.color.lerpColors(off, on, b2)
    lamps.forEach(({ l, k }, i) => (l.intensity = k * (i === 1 ? a : b2)))
  }
}

/** The sign: gilt letters, and the light behind them. */
function sign(into: THREE.Group) {
  const layer = (blur: boolean) => {
    const c = document.createElement('canvas')
    c.width = 1536
    c.height = 192
    const x = c.getContext('2d')!
    x.fillStyle = '#fff'
    x.font = '400 74px Syncopate, "Geist Mono", sans-serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.letterSpacing = '30px'
    if (blur) x.filter = 'blur(16px)'
    for (let i = 0; i < (blur ? 3 : 1); i++) x.fillText('YOUR STORE', 783, 98)
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    const o = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.5), mat)
    o.position.set(0, 0, blur ? 0.028 : 0.032)
    into.add(o)
    return mat
  }
  const halo = layer(true)
  const face = layer(false)
  halo.color.set(0xffc46b)
  const [off, on] = [new THREE.Color(0x9a8a6c), new THREE.Color(0xffe2ad)]
  return (k: number) => {
    halo.opacity = 0.75 * k
    face.color.lerpColors(off, on, k)
  }
}

// ---------------------------------------------------------------- the enlarged cut through the frame

/** A piece of the post beside the large window, with its glass: seen from above, its cut end shows how it is held. */
function detail(m: Mats, alu: THREE.Material) {
  const g = new THREE.Group()
  const TALL = 0.15
  const face = std(0xd9bd8b, 0.45, 0.35)
  const rubber = std(0x1b1e1f, 0.8)
  /** Millimetres: outer edge, then the hollows. */
  const extruded = (rect: number[], holes: number[][]) => {
    const path = ([x0, z0, x1, z1]: number[], o: THREE.Path) => {
      o.moveTo(x0, z0)
      for (const [x, z] of [[x1, z0], [x1, z1], [x0, z1], [x0, z0]]) o.lineTo(x, z)
      return o
    }
    const shape = path(rect, new THREE.Shape()) as THREE.Shape
    for (const h of holes) shape.holes.push(path(h, new THREE.Path()))
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: TALL * 1000, bevelEnabled: false }).rotateX(Math.PI / 2).scale(0.001, 0.001, 0.001).translate(0, TALL, 0), [face, alu])
    o.castShadow = o.receiveShadow = true
    return o
  }
  const strip = (x0: number, x1: number, z0: number, z1: number) => new THREE.Mesh(box((x1 - x0) / 1000, TALL + 0.002, (z1 - z0) / 1000, 0.002).translate((x0 + x1) / 2000, TALL / 2, (z0 + z1) / 2000), rubber)
  const post = new THREE.Group()
  post.add(
    extruded([-5, -55, 40, 55], [[-1, -51, 36, -12], [-1, -8, 36, 22], [-1, 26, 36, 51]]),
    extruded([-27, -55, -5, -38], [[-23, -51, -5, -42]]),
    strip(-26, -8, -38, -31),
  )
  const pane = new THREE.Group()
  const sheet = (z: number) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(0.15, TALL, 0.007).translate(-0.085, TALL / 2, z), [m.edge, m.edge, m.edge, m.edge, m.face, m.face])
    o.renderOrder = 4
    return o
  }
  pane.add(sheet(-0.0275), sheet(-0.0185), new THREE.Mesh(new THREE.BoxGeometry(0.15, TALL, 0.002).translate(-0.085, TALL / 2, -0.023), glassMaterial({ color: 0xe0a24a, opacity: 0.26 })))
  const seal = strip(-26, -8, -15, -8)
  const bead = extruded([-27, -8, -5, 20], [[-23, -4, -9, 16]])
  g.add(post, pane, seal, bead)
  return { g, pane, seal, bead, TALL }
}

// ---------------------------------------------------------------- the scene

function build(scene: THREE.Scene, m: Mats): Station[] {
  const g = new THREE.Group()
  scene.add(g)
  building(g, m)
  const fit = new THREE.Group()
  g.add(fit)
  const light = shop(fit, m)
  const drawing = floorDrawing('', 9.2, 9.2, '#a99a7c')
  drawing.position.set(-0.4, -0.13, -0.2)
  scene.add(drawing)

  const alu = std(0xdfe1e0, 0.36, 0.3, { clearcoat: 0.4, clearcoatRoughness: 0.3 })
  const black = std(0x26292b, 0.55, 0.2)
  const clear = glassMaterial({ color: 0xb4e2d2, opacity: 0.12, envMapIntensity: 2.2 }) // a little stronger than m.face: the page is nearly black
  const gilt = std(0xc9ae80, 0.3, 0.8)
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], into: THREE.Object3D = g) => {
    const o = new THREE.Mesh(geo, mat)
    o.castShadow = o.receiveShadow = true
    into.add(o)
    return o
  }
  const glass = (w: number, h: number, into: THREE.Object3D = g) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.014), [m.edge, m.edge, m.edge, m.edge, clear, clear])
    o.renderOrder = 3
    into.add(o)
    return o
  }

  // ---- the frame: profiles lie on two timbers on the pavement, and go up one after another
  const timbers = new THREE.Group()
  new Batch(timbers).put(std(0xa98055, 0.7), new THREE.BoxGeometry(0.09, 0.07, 1.15), -1.5, 0.035, 2.4).put(std(0xa98055, 0.7), new THREE.BoxGeometry(0.09, 0.07, 1.15), 1.5, 0.035, 2.4).done()
  g.add(timbers)
  const long = TOP - F * 2
  const wide = (a: number, b: number) => ({ len: b - a - F, x: (a + b) / 2 })
  const bays = [wide(-W + F / 2, M1), wide(M1, M2), wide(M2, W - F / 2)]
  const list: [number, number, number, boolean, number, number][] = [ // length, x, y, upright, start, end
    [long, -W + F / 2, TOP / 2, true, 0.3, 1.7],
    [long, W - F / 2, TOP / 2, true, 0.6, 2],
    [W * 2, 0, TOP - F / 2, false, 1, 2.4],
    [long, M2, TOP / 2, true, 1.5, 2.9],
    [bays[0].len, bays[0].x, F / 2, false, 1.9, 3],
    [bays[2].len, bays[2].x, F / 2, false, 2.2, 3.3],
    [bays[2].len, bays[2].x, TR, false, 3.8, 4.9],
    [bays[1].len, bays[1].x, TR, false, 4.3, 5.4],
    [bays[0].len, bays[0].x, TR, false, 4.6, 5.7],
  ]
  const members = list.map(([len, x, y, up, a, b], i) => {
    const o = mesh(box(len, F, D, 0.006), alu)
    return (T: number) => {
      const u = (T - a) / (b - a)
      const lift = ss(0, 0.62, u)
      const home = ss(0.55, 1, u)
      o.position.set(lerp(len / 2 - 2.7 + (i % 3) * 0.06, x, lift), lerp(0.07 + F / 2, y, lift), lerp(lerp(1.95 + i * 0.115, 0.75, lift), 0, home))
      o.rotation.z = up ? (lift * Math.PI) / 2 : 0
    }
  })
  const post = mesh(box(F, long, D, 0.006), alu)
  // the fascia comes down on two slings
  const fascia = new THREE.Group()
  mesh(box(W * 2 + 0.8, 0.58, 0.05, 0.008), std(0x474c50, 0.5, 0.2), fascia)
  for (const s of [-1, 1]) mesh(box(W * 2 + 0.82, 0.018, 0.066, 0.004), gilt, fascia).position.y = s * 0.288
  const slings = mesh(new THREE.BoxGeometry(0.012, 3, 0.012).translate(-1.8, 1.7, 0), black, fascia)
  mesh(new THREE.BoxGeometry(0.012, 3, 0.012).translate(1.8, 1.7, 0), black, slings)
  const glow = sign(fascia)
  g.add(fascia)

  // ---- the glass: the rack it comes on, the large window, and the panels that follow it
  const low = TR - F / 2 - F
  const rack = new THREE.Group()
  const rb = new Batch(rack).put(m.amber, box(1.9, 0.08, 0.62, 0.01), 0, 0.2, 0.02)
  for (const x of [-0.7, 0.7]) {
    rb.put(m.amber, box(0.06, 1.75, 0.06, 0.008).rotateX(-0.1), x, 1.1, -0.17)
    for (const z of [-0.2, 0.24]) rb.put(black, cyl(0.07, 0.05, 'x', 28), x, 0.08, z)
  }
  rb.put(m.amber, box(1.46, 0.06, 0.05, 0.008), 0, 1.75, -0.24).put(black, box(1.8, 0.03, 0.2, 0.008), 0, 0.255, 0.04).done()
  rack.position.set(RACK[0], 0, RACK[1])
  g.add(rack)
  const pane = new THREE.Group()
  glass(bays[0].len - 0.004, low, pane)
  const cups = new THREE.Group()
  for (const x of [-0.75, 0.75]) for (const s of [-0.25, 0.25]) {
    mesh(cyl(0.055, 0.03, 'z', 28), black, cups).position.set(x + s, -0.07, 0.022)
    mesh(box(0.018, 0.1, 0.03, 0.006), m.amber, cups).position.set(x + s, -0.07, 0.05)
  }
  pane.add(cups)
  g.add(pane)
  const upper = TOP - F - TR - F / 2
  const later = [[bays[2], low, F + low / 2, 5.6], [bays[0], upper, TR + F / 2 + upper / 2, 5.9], [bays[1], upper, TR + F / 2 + upper / 2, 6.2], [bays[2], upper, TR + F / 2 + upper / 2, 6.5]] as const
  const panels = later.map(([b, h, y, a]) => ({ o: glass(b.len - 0.004, h), x: b.x, y, a }))

  // ---- the doors: a pivot in the floor under each leaf, and a pull handle on both faces
  const leaves = ([-1, 1] as const).map((s, i) => {
    const hinge = s < 0 ? LX[0] - LEAF / 2 : LX[1] + LEAF / 2
    const leaf = new THREE.Group() // origin on the hinge line, at the floor
    const mid = -s * (LEAF / 2)
    const h = low + F - 0.02
    const b = new Batch(leaf)
    for (const e of [-1, 1]) b.put(alu, box(0.055, h, 0.05, 0.006), mid + e * (LEAF / 2 - 0.03), h / 2 + 0.012, 0)
    b.put(alu, box(LEAF - 0.01, 0.11, 0.05, 0.006), mid, 0.068, 0).put(alu, box(LEAF - 0.01, 0.06, 0.05, 0.006), mid, h - 0.018, 0).done()
    glass(LEAF - 0.11, h - 0.15, leaf).position.set(mid, h / 2 + 0.03, 0)
    g.add(leaf)
    const pull = new THREE.Group()
    const pb = new Batch(pull)
    for (const z of [-0.085, 0.085]) {
      pb.put(gilt, cyl(0.016, 1.15, 'y', 24), 0, 0, z)
      for (const y of [-0.4, 0.4]) pb.put(gilt, cyl(0.01, 0.06, 'z', 14), 0, y, z * 0.65)
    }
    pb.done()
    leaf.add(pull)
    const px = -s * (LEAF - 0.03)
    // the hole in the floor, and the spring box that goes into it
    const hole = mesh(new THREE.BoxGeometry(0.34, 0.002, 0.13), std(0x141617, 1))
    hole.position.set(hinge - s * 0.14, 0.001, 0)
    const box2 = new THREE.Group()
    new Batch(box2).put(black, box(0.31, 0.075, 0.1, 0.008), 0, -0.042, 0).put(m.steel, box(0.34, 0.006, 0.13, 0.002), 0, 0.001, 0).put(m.chrome, cyl(0.015, 0.03, 'y', 20), s * 0.1, 0.016, 0).done()
    box2.position.set(hinge - s * 0.14, 0, 0)
    g.add(box2)
    return { s, i, hinge, leaf, pull, px, hole, box2 }
  })

  // ---- people
  const crew = [{ top: 0xd98a2b, legs: 0x3b4652, skin: 0x8d5f45, hair: 0x2a2523, helmet: 0xf1ede0 }, { top: 0xd98a2b, legs: 0x4a4a44, skin: 0x7a4f39, hair: 0x2a2523, helmet: 0xe9b93c }].map((l) => figure(l))
  const guest = figure({ top: 0xa8433c, legs: 0xe5d9bf, skin: 0x8d5f45, hair: 0x1f1b1a, bun: true })
  const keeper = figure({ top: 0xe9e1d0, legs: 0x3a3f42, skin: 0x9a6a4a, hair: 0x1c1816 })
  keeper.g.position.set(0.62, 0, -2.62)
  g.add(...crew.map((c) => c.g), guest.g, keeper.g)
  const drill = new THREE.Group()
  new Batch(drill).put(m.green, cyl(0.03, 0.17, 'y', 24), 0, -0.36, 0.02).put(m.steel, cyl(0.006, 0.12, 'y', 12), 0, -0.49, 0.02).put(black, box(0.035, 0.05, 0.13, 0.01), 0, -0.29, -0.05).done()
  crew[0].hand.add(drill)
  const step = new THREE.Group()
  const sb = new Batch(step).put(alu, box(0.7, 0.04, 0.42, 0.01), 0, 0.48, 0)
  for (const x of [-0.32, 0.32]) for (const z of [-0.18, 0.18]) sb.put(alu, box(0.035, 0.48, 0.035, 0.006), x, 0.24, z)
  sb.done()
  step.position.set(1.75, 0, -0.66)
  g.add(step)

  type Arms = Required<Pick<Pose, 'arm' | 'elbow' | 'out'>>
  const PUSH: Arms = { arm: [1.2, 1.2], elbow: [0.45, 0.45], out: [0.1, 0.1] } // both hands on what is in front
  const SIDE: Arms = { arm: [0.1, 0.55], elbow: [0.4, 0.55], out: [0.07, 0.8] } // one arm out to what is carried alongside
  const UP: Arms = { arm: [2.35, 2.65], elbow: [0.5, 0.3], out: [0.1, 0.05] }
  const two = (a: [number, number], b: [number, number], k: number): [number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
  /** Between two times, with a third of a second to get there and back. */
  const hold = (T: number, a: number, b: number) => ss(a, a + 0.35, T) * (1 - ss(b, b + 0.35, T))
  const act = (who: ReturnType<typeof figure>, p: ReturnType<ReturnType<typeof track>>, holds: [Arms, number][], more: Pose = {}) => {
    const w = walk(p.d, p.k)
    let a: Arms = { arm: w.arm!, elbow: w.elbow!, out: [0.07, 0.07] }
    for (const [to, k] of holds) a = { arm: two(a.arm, to.arm, k), elbow: two(a.elbow, to.elbow, k), out: two(a.out, to.out, k) }
    who.pose({ ...w, ...a, ...more })
    who.g.position.set(p.x, 0, p.z)
    who.g.rotation.y = p.face
  }

  // ---- the enlarged cut, brought forward out of the post beside the window
  const cut = detail(m, alu)
  const K = 3.4
  const HOME: V3 = [M1 - 0.005, 1.2, 0.06]
  cut.g.position.set(...HOME)
  g.add(cut.g)
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xc9ae80, transparent: true })
  const lines = [[-0.027, 0], [0.04, 0], [-0.027, 1], [0.04, 1]].map(([x, y]) => ({ x, y: y * cut.TALL, o: mesh(new THREE.BoxGeometry(0.004, 0.004, 1), lineMat) }))
  lines.forEach((l) => (l.o.castShadow = false))
  const OUT = 0.95
  const inCut = (x: number, y: number, z: number, o?: THREE.Object3D) => (): V3 => [cut.g.position.x + x * K, cut.g.position.y + y * K, cut.g.position.z + (z + (o?.position.z ?? 0)) * K]
  const from = new THREE.Vector3()
  const to = new THREE.Vector3()

  const suns = scene.children.filter((o) => o instanceof THREE.DirectionalLight)
  const bright = suns.map((l) => l.intensity)
  const air = scene.environmentIntensity

  /** Everything at time T of the story. */
  const set = (T: number) => {
    // the frame
    members.forEach((f) => f(T))
    timbers.visible = T < G + 7
    const pt = postAt(T)
    post.position.set(pt.x, TOP / 2 + 0.03 * (1 - ss(4.4, 4.7, T)), pt.z)
    const down = ss(6.2, 8.2, T)
    fascia.position.set(0, lerp(TOP + 3.4, TOP + 0.31, down), 0.165)
    fascia.visible = T > 6
    slings.visible = T < 8.8

    // the glass
    const g1 = T - G
    const pn = paneAt(T)
    const up = ss(1, 1.6, g1)
    const sit = ss(5.2, 5.6, g1)
    pane.position.set(pn.x, lerp(lerp(0.27, 0.16, up), F, sit) + low / 2, pn.z + (1 - up) * 0.05)
    pane.rotation.x = -0.1 * (1 - up)
    cups.visible = g1 > 0.9 && g1 < 5.7
    rack.visible = T < H + 1.2
    panels.forEach(({ o, x, y, a }, i) => {
      const k = ss(a, a + 1.5, g1)
      o.position.set(lerp(RACK[0], x, ss(0, 0.7, k)), lerp(o.geometry.parameters.height / 2 + 0.27, y, ss(0, 0.6, k)), lerp(lerp(RACK[1] - 0.02 - i * 0.02, 0.6, ss(0, 0.6, k)), 0, ss(0.6, 1, k)))
    })

    // the enlarged cut
    const out = ss(6.3, 7.3, g1) * (1 - ss(10, 10.8, g1))
    cut.g.visible = out > 0.01
    lines.forEach(({ o }) => (o.visible = cut.g.visible))
    if (cut.g.visible) {
      cut.g.position.z = lerp(HOME[2], OUT, out)
      cut.g.scale.setScalar(lerp(1, K, out))
      cut.pane.position.z = 0.16 * (1 - ss(7.3, 8, g1))
      cut.seal.position.z = 0.1 + 0.08 * (1 - ss(7.2, 7.4, g1)) - 0.1 * ss(8, 8.4, g1)
      cut.bead.position.z = 0.2 - 0.2 * ss(8.3, 8.8, g1) ** 1.5
      cut.pane.visible = g1 > 7.1
      cut.seal.visible = g1 > 7.7
      cut.bead.visible = g1 > 8
      lineMat.opacity = 0.7 * out
      for (const l of lines) {
        from.set(HOME[0] + l.x, HOME[1] + l.y, HOME[2])
        to.set(HOME[0] + l.x * cut.g.scale.x, HOME[1] + l.y * cut.g.scale.x, cut.g.position.z)
        l.o.position.addVectors(from, to).multiplyScalar(0.5)
        l.o.lookAt(to)
        l.o.scale.z = from.distanceTo(to)
      }
    }

    // the fittings go up as the camera draws back from the cut
    fit.visible = g1 > 10
    fit.scale.y = lerp(0.02, 1, ss(10, 11.3, g1))
    step.visible = g1 < 6.6

    // the doors
    const h1 = T - H
    for (const { s, i, hinge, leaf, pull, px, hole, box2 } of leaves) {
      const p = leafAt[i](T)
      leaf.visible = h1 > -0.3
      leaf.position.set(p.x + s * (LEAF / 2), 0.06 * (1 - ss(4.8, 5.1, h1)), p.z)
      const drop = ss(0.9 + i * 0.3, 1.9 + i * 0.3, h1)
      hole.visible = h1 > -4
      box2.visible = h1 > 0.6
      box2.position.set(hinge - s * 0.14, 0.75 * (1 - drop), 0)
      pull.position.set(px + s * 0.075, 1.08, 0.75 * (1 - ss(5.7, 6.4, h1)))
      pull.visible = h1 > 5.6
      // a test swing, then the customer pushes the left leaf, which closes by itself
      const test = ss(6.6 + i * 0.35, 7.3 + i * 0.35, h1) * (1 - ss(7.3 + i * 0.35, 8.4 + i * 0.35, h1))
      const push = i === 0 ? ss(5.05, 5.95, T - O) * (1 - ss(7.3, 9.2, T - O)) : 0
      leaf.rotation.y = -s * (test * 0.95 + push * 1.42)
    }

    // the fitters
    const a = fitterA(T)
    const b = fitterB(T)
    const work = Math.max(hold(T, 2.8, 3.7), hold(T, 4.8, 5.6))
    const gripPane = hold(T, G + 0.75, G + 5.5)
    const walkPane = hold(T, G + 1.7, G + 4.2)
    act(crew[0], a, [[UP, work], [PUSH, Math.max(gripPane, hold(T, H - 0.6, H + 4.9))], [SIDE, Math.max(walkPane, hold(T, H - 0.6, H + 3.5))]], work > 0.5 ? { nod: -0.35 } : {})
    crew[0].g.position.y = 0.5 * (1 - ss(6.05, 6.55, T))
    if (T < 6) crew[0].g.rotation.y = -0.45
    drill.visible = T < G
    act(crew[1], b, [[PUSH, Math.max(hold(T, -1, 5.6), gripPane, hold(T, H - 0.6, H + 5))], [SIDE, Math.max(hold(T, -1, 3.5), walkPane, hold(T, H - 0.6, H + 3.7))]])
    crew.forEach((c) => (c.g.visible = T < O + 3.7))

    // dusk, the lights, and the first customer
    const o1 = T - O
    const dusk = ss(0.2, 2.6, o1)
    suns.forEach((l, i) => (l.intensity = bright[i] * lerp(1, 0.3, dusk)))
    scene.environmentIntensity = air * lerp(1, 0.42, dusk)
    light(ss(1.3, 2, o1), ss(2, 2.5, o1))
    glow(ss(2.7, 3.1, o1))
    guest.g.visible = o1 > 1.9
    keeper.g.visible = o1 > 1.1
    act(guest, customer(T), [[{ arm: [1.25, 0.1], elbow: [0.35, 0.3], out: [0.12, 0.07] }, hold(T, O + 4.95, O + 6.1)]])
    const hi = hold(T, O + 6.9, O + 9)
    keeper.pose({ arm: [0.75, lerp(0.8, 1.5, hi)], elbow: [0.9, lerp(0.85, 1.5, hi)], out: [0.05, 0.3 * hi], look: -0.5 * ss(4, 5.5, o1), nod: 0.12 - 0.1 * hi })
  }

  const shots: ((t: number) => { at: V3; w: number; h: number; az: number; el: number })[] = [
    (t) => ({ at: [0, 1.68, 0], w: 7.5, h: 4.9, az: lerp(28, 20, ss(0, 9.4, t)), el: 8 }),
    (t) => {
      const near = ss(5.6, 7.2, t) * (1 - ss(9.9, 11.5, t))
      const l = (a: number, b: number) => lerp(a, b, near)
      return { at: [l(-0.4, M1 - 0.2), l(1.6, 1.52), l(0, OUT)], w: l(7.7, 1.4), h: l(4.9, 1.15), az: l(20, 24), el: l(8, 38) }
    },
    (t) => ({ at: [0.15, 1.16, 0], w: lerp(4.7, 4.3, ss(2, 8, t)), h: 3.05, az: lerp(20, 30, ss(1, 8.8, t)), el: 13 }),
    (t) => ({ at: [0.1, 1.7, 0], w: lerp(7.4, 6.7, ss(1, 10, t)), h: 4.9, az: lerp(24, 14, ss(0, 10.2, t)), el: 6 }),
  ]
  const tags: Station['tags'][] = [
    [
      { text: 'Bare opening', at: () => [0.4, TOP, 0.13], from: 0.2, to: 1.3, up: 44 },
      { text: 'Matrix aluminium profile', at: () => [post.position.x, 2.35, post.position.z], from: 2, to: 6, up: 96 },
    ],
    [
      { text: 'Aluminium profile', at: inCut(0.03, cut.TALL, -0.05), from: 7.2, to: 9.9, up: 60 },
      { text: 'Safety glass', at: inCut(-0.148, cut.TALL, -0.023, cut.pane), from: 7.9, to: 9.9, up: 60 },
      { text: 'Rubber gasket', at: inCut(-0.017, cut.TALL, -0.0115, cut.seal), from: 8.4, to: 9.9, up: 126 },
      { text: 'Glazing bead', at: inCut(-0.016, 0.04, 0.02, cut.bead), from: 8.8, to: 9.9, up: 26 },
    ],
    [
      { text: 'Floor pivot', at: () => [leaves[1].box2.position.x, leaves[1].box2.position.y, 0], from: 1.5, to: 3.4, up: 60 },
      { text: 'Toughened glass leaf', at: () => [LX[1], 1.9, 0], from: 5, to: 6.6, up: 70 },
      { text: 'Pull handle', at: () => [LX[0] + LEAF / 2 - 0.09, 1.45, 0.08], from: 6.3, to: 8.6, up: 50 },
    ],
    [],
  ]
  return LONG.map((_, i): Station => ({ update: (t, running) => running && set(S[i] + t), shot: shots[i], tags: tags[i] }))
}

export const start: StartStage = (...args) => runStage({
  name: 'shop',
  fog: 0x0f1113,
  durations: LONG,
  stills: [4.4, 9.2, 7.3, 6],
  floor: -0.135,
  story: true,
  build,
}, ...args)
