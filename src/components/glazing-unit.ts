import * as THREE from 'three'
import { Batch, box, clamp, cyl, floorDrawing, glassMaterial, HEAT, lerp, pipe, rng, runStage, ss, TAU, turned, type Mats, type StartStage, type Station, type V3 } from './stage3d'

// The double glazing band's 3D scene: a slice of a building, cut open towards the viewer, with a street on the left, a
// room on the right and one sealed unit between them. The camera moves round it for its five jobs: 0 quiet, 1 cool,
// 2 lasting (close up on the cut spacer), 3 safe, 4 private. Loaded only near the screen, like laminating-line.ts.
// x runs from outside to inside; the slice ends at z = CUT. The unit is drawn thicker than life; the stage says so.

const DURATIONS = [8.4, 8.4, 9, 9, 9.4]

const CUT = 0.35 // where the slice ends, towards the viewer
const BACK = -1.9
const WALL = 0.18 // half the wall
const Y0 = 0.8 // the opening
const Y1 = 2.3
const ZW = -1.6 // its far side
const G = 0.05 // one pane
const XP = 0.105 // a pane's centre, either side of the middle
const PB = Y0 + 0.125 // the panes' bottom, top and far edge
const PT = Y1 - 0.125
const PZ = ZW + 0.125
const PH = PT - PB
const PW = CUT - PZ
const MY = (PB + PT) / 2
const MZ = (PZ + CUT) / 2

/** An outline in x and y, drawn along z between two depths; its ends are section faces. */
function bar(outline: [number, number][], holes: [number, number, number, number][], z0: number, z1: number) {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))
  for (const [x0, y0, x1, y1] of holes) s.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([x, y]) => new THREE.Vector2(x, y))))
  return new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0)
}

/** The slice of building: walls, floors, window frame and the still parts of the unit. */
function building(g: THREE.Group, m: Mats) {
  const std = (color: number, roughness: number, metalness = 0) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness })
  const outer = std(0x8b9893, 0.85)
  const inner = std(0xe6dccb, 0.9)
  const wood = std(0xa98a66, 0.55)
  const paving = std(0x5c6467, 0.9)
  const kerb = std(0x9aa1a0, 0.85)
  const frame = std(0x7f898b, 0.42, 0.45)
  const tube = std(0xb4babb, 0.35, 0.55)
  const sawn = std(0xdfe3e2, 0.55) // freshly cut aluminium
  const seal = std(0x202527, 0.7)

  // wall blocks: outside face, inside face, and the section face towards the viewer
  const block = (y0: number, y1: number, z0: number, z1: number, end: THREE.Material = m.cut) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(WALL * 2, y1 - y0, z1 - z0), [inner, outer, inner, inner, end, outer])
    mesh.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2)
    mesh.castShadow = mesh.receiveShadow = true
    g.add(mesh)
  }
  block(-0.12, Y0, BACK, CUT)
  block(Y1, 2.78, BACK, CUT)
  block(Y0, Y1, BACK, ZW, outer)

  const b = new Batch(g)
  b.put(wood, new THREE.BoxGeometry(3.2, 0.12, CUT - BACK + 0.7), WALL + 1.6, -0.06, (BACK + CUT + 0.7) / 2)
  for (let i = 1; i < 14; i++) b.put(m.dark, new THREE.BoxGeometry(3.2, 0.002, 0.006), WALL + 1.6, 0.0005, BACK + i * 0.21)
  b.put(inner, new THREE.BoxGeometry(3.2, 2.9, 0.12), WALL + 1.6, 1.33, BACK - 0.06)
  b.put(m.white, box(3.2, 0.1, 0.02, 0.004), WALL + 1.6, 0.05, BACK + 0.01)
  b.put(paving, new THREE.BoxGeometry(3.1, 0.12, 6.2), -WALL - 2.05, -0.1, CUT + 0.7 - 3.1)
  b.put(kerb, box(0.5, 0.16, 6.2, 0.02), -WALL - 0.25, -0.05, CUT + 0.7 - 3.1)
  for (let i = 0; i < 4; i++) b.put(m.white, new THREE.BoxGeometry(0.07, 0.004, 0.7), -WALL - 3.3, -0.037, 0.5 - i * 1.5)
  b.put(kerb, box(0.16, 0.04, CUT - ZW + 0.1, 0.008), -WALL - 0.06, Y0 - 0.01, (CUT + ZW - 0.1) / 2) // outside sill
  b.put(m.white, box(0.22, 0.035, CUT - ZW + 0.1, 0.008), WALL + 0.07, Y0 - 0.01, (CUT + ZW - 0.1) / 2)

  // aluminium frame: a hollow bar with two lips that hold the unit, on all three sides
  const u: [number, number][] = [[-0.172, 0], [0.172, 0], [0.172, 0.185], [0.138, 0.185], [0.138, 0.11], [-0.138, 0.11], [-0.138, 0.185], [-0.172, 0.185]]
  const holes: [number, number, number, number][] = [[-0.158, 0.014, -0.05, 0.096], [-0.036, 0.014, 0.036, 0.096], [0.05, 0.014, 0.158, 0.096]]
  // spacer: a tube open towards the cavity by a slot, with the outer seal behind it
  const c: [number, number][] = [[-0.077, 0.055], [0.077, 0.055], [0.077, 0.15], [0.012, 0.15], [0.012, 0.138], [0.065, 0.138], [0.065, 0.067], [-0.065, 0.067], [-0.065, 0.138], [-0.012, 0.138], [-0.012, 0.15], [-0.077, 0.15]]
  const flip = (p: [number, number][]) => p.map(([x, y]): [number, number] => [x, -y])
  const flipH = holes.map(([x0, y0, x1, y1]): [number, number, number, number] => [x0, -y1, x1, -y0])
  b.put(frame, bar(u, holes, ZW, CUT), 0, Y0, 0).put(frame, bar(flip(u), flipH, ZW, CUT), 0, Y1, 0)
  b.put(tube, bar(c, [], PZ, CUT), 0, PB, 0).put(tube, bar(flip(c), [], PZ, CUT), 0, PT, 0)
  for (const [o, h, y] of [[u, holes, Y0], [flip(u), flipH, Y1], [c, [], PB], [flip(c), [], PT]] as [typeof u, typeof holes, number][]) b.put(sawn, bar(o, h, CUT, CUT + 0.002), 0, y, 0)
  const s: [number, number][] = [[-0.08, 0], [0.08, 0], [0.08, 0.055], [-0.08, 0.055]]
  b.put(seal, bar(s, [], PZ, CUT - 0.002), 0, PB, 0).put(seal, bar(flip(s), [], PZ, CUT - 0.002), 0, PT, 0)
  for (const x of [-0.08, 0.08]) for (const y of [PB + 0.1, PT - 0.1]) b.put(m.amber, new THREE.BoxGeometry(0.007, 0.075, PW), x, y, MZ)
  // the far side of the same frame, standing up
  const up = (o: [number, number][], h: typeof holes) => bar(o, h, Y0 + 0.02, Y1 - 0.02).rotateX(-Math.PI / 2).rotateY(Math.PI)
  b.put(frame, up(u, holes), 0, 0, ZW).put(tube, up(c, []), 0, 0, PZ).put(seal, up(s, []), 0, 0, PZ)
  for (const z of [-1.2, -0.2]) b.put(m.rubber, new THREE.BoxGeometry(0.27, 0.015, 0.12), 0, PB - 0.008, z)
  b.done()
}

/** A pane standing in the wall. */
function upright(m: Mats, x: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(G, PH, PW), [m.face, m.face, m.edge, m.edge, m.edge, m.edge])
  mesh.position.set(x, MY, MZ)
  mesh.renderOrder = 3
  return mesh
}
/** A film or coating on a face of the glass. */
function skin(mat: THREE.Material, x: number, order = 4) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.02, PH - 0.02).rotateY(-Math.PI / 2), mat)
  mesh.position.set(x, MY, MZ)
  mesh.renderOrder = order
  mesh.visible = false
  return mesh
}

/** The room: a person by an armchair, a floor lamp, a plant and a picture. */
function room(g: THREE.Group, m: Mats) {
  const std = (color: number, roughness = 0.8) => new THREE.MeshPhysicalMaterial({ color, roughness, sheen: 0.4 })
  const b = new Batch(g)
  const cloth = std(0x2f6157)
  const linen = std(0xefe7d8)
  const skinTone = std(0x8d5f45, 0.6)
  const hair = std(0x1f1b1a, 0.6)
  const leaf = std(0x4f7f5b, 0.6)
  // armchair, facing the window
  const [cx, cz] = [2.45, -0.95]
  b.put(cloth, box(0.72, 0.2, 0.74, 0.07), cx, 0.34, cz).put(cloth, box(0.2, 0.62, 0.78, 0.08), cx + 0.34, 0.62, cz)
  for (const s of [-1, 1]) b.put(cloth, box(0.7, 0.3, 0.14, 0.06), cx, 0.48, cz + s * 0.39)
  for (const x of [-0.28, 0.32]) for (const z of [-0.3, 0.3]) b.put(m.amber, cyl(0.018, 0.24, 'y', 12), cx + x, 0.12, cz + z)
  b.put(linen, box(0.12, 0.34, 0.36, 0.05).rotateZ(-0.2), cx + 0.2, 0.6, cz)
  // lamp
  const [lx, lz] = [2.85, -1.55]
  b.put(m.amber, cyl(0.15, 0.025, 'y', 36), lx, 0.013, lz).put(m.amber, cyl(0.011, 1.5, 'y', 12), lx, 0.76, lz)
  // plant
  const [px, pz] = [0.62, -1.55]
  b.put(m.white, cyl(0.13, 0.26, 'y', 32, 0.17), px, 0.13, pz)
  const r = rng(9)
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU * 2.3
    const lean = 0.25 + r() * 0.6
    b.put(leaf, new THREE.SphereGeometry(1, 14, 8).scale(0.055, 0.24 + r() * 0.12, 0.012).translate(0, 0.27, 0).rotateX(lean).rotateY(a), px, 0.26, pz)
  }
  // picture on the back wall
  b.put(m.dark, box(0.62, 0.8, 0.03, 0.006), 1.55, 1.62, BACK + 0.02).put(linen, new THREE.BoxGeometry(0.54, 0.72, 0.01), 1.55, 1.62, BACK + 0.038)
  b.put(cloth, new THREE.CircleGeometry(0.14, 40), 1.5, 1.68, BACK + 0.045).put(m.amber, new THREE.PlaneGeometry(0.34, 0.05), 1.55, 1.43, BACK + 0.045)
  // the person, looking out: a kurta, trousers, a cup in one hand
  const at: V3 = [1.2, 0, -0.72]
  const person = new THREE.Group()
  person.position.set(...at)
  person.rotation.y = -Math.PI / 2 // faces the window
  const p = new Batch(person)
  const body = turned([[0.0001, 0.62], [0.2, 0.62], [0.185, 0.85], [0.155, 1.08], [0.17, 1.28], [0.165, 1.38], [0.1, 1.45], [0.055, 1.47], [0.0001, 1.47]]).body.rotateZ(Math.PI / 2).scale(1.12, 1, 0.74)
  p.put(linen, body)
  for (const s of [-1, 1]) {
    p.put(cloth, cyl(0.055, 0.66, 'y', 20, 0.08), s * 0.085, 0.36, 0).put(hair, box(0.085, 0.06, 0.23, 0.028), s * 0.085, 0.03, 0.045)
  }
  p.put(linen, pipe([[-0.18, 1.37, 0], [-0.235, 1.12, 0], [-0.22, 0.9, 0.05]], 0.046)).put(skinTone, new THREE.SphereGeometry(0.045, 16, 12), -0.22, 0.86, 0.055)
  p.put(linen, pipe([[0.18, 1.37, 0], [0.25, 1.13, 0.03], [0.14, 1.16, 0.24]], 0.046)).put(skinTone, new THREE.SphereGeometry(0.045, 16, 12), 0.12, 1.17, 0.27)
  p.put(m.amber, cyl(0.034, 0.09, 'y', 24, 0.042), 0.1, 1.2, 0.31)
  p.put(skinTone, cyl(0.045, 0.1, 'y', 20), 0, 1.5, 0).put(skinTone, new THREE.SphereGeometry(0.1, 32, 24).scale(0.88, 1.14, 0.96), 0, 1.63, 0.01)
  p.put(hair, new THREE.SphereGeometry(0.108, 32, 24, 0, TAU, 0, 1.75).scale(0.92, 1.12, 1).rotateX(-0.42), 0, 1.648, -0.008).put(hair, new THREE.SphereGeometry(0.052, 20, 14), 0, 1.62, -0.125)
  p.done()
  g.add(person)
  b.done()

  const shade = new THREE.MeshPhysicalMaterial({ color: 0xf6e9c6, roughness: 0.8, emissive: 0xffc98a, emissiveIntensity: 0.9, side: THREE.DoubleSide })
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 0.27, 48, 1, true), shade)
  cone.position.set(lx, 1.6, lz)
  const light = new THREE.PointLight(0xffd2a0, 2.6, 6, 1.5)
  light.position.set(lx - 0.1, 1.62, lz + 0.12)
  g.add(cone, light)
}

/** An auto-rickshaw, its front towards the viewer. Origin on the road under its middle. */
function rickshaw(m: Mats) {
  const g = new THREE.Group()
  const std = (color: number, roughness = 0.4) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6, clearcoatRoughness: 0.2 })
  const green = std(0x3f8a72)
  const yellow = std(0xe3b04b)
  const black = std(0x25292a, 0.7)
  const lamp = new THREE.MeshPhysicalMaterial({ color: 0xfff3d8, emissive: 0xffe2ac, emissiveIntensity: 1.3, roughness: 0.3 })
  // side outlines (z forward, y up), given a width across
  const side = (pts: [number, number][], w: number, bevel = 0.025) => {
    const s = new THREE.Shape()
    pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)))
    return new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 }).translate(0, 0, -w / 2 + bevel).rotateY(-Math.PI / 2)
  }
  const b = new Batch(g)
  b.put(green, side([[-1.12, 0.3], [-1.12, 0.86], [-0.28, 0.86], [-0.2, 0.36], [0.42, 0.36], [0.42, 0.28], [-0.6, 0.28]], 1.16))
  b.put(green, side([[0.4, 0.28], [0.44, 0.92], [0.74, 0.92], [0.93, 0.62], [0.95, 0.44], [0.8, 0.36]], 0.84, 0.06)) // nose
  b.put(yellow, side([[-1.12, 0.9], [-1.16, 1.5], [-1.02, 1.64], [0.4, 1.62], [0.55, 1.54], [0.52, 1.5], [-0.98, 1.52], [-1.02, 0.9]], 1.14, 0.03)) // hood
  for (const s of [-1, 1]) {
    b.put(black, pipe([[s * 0.4, 0.9, 0.68], [s * 0.5, 1.56, 0.5]], 0.022)).put(black, pipe([[s * 0.55, 0.86, -0.3], [s * 0.54, 1.55, -0.34]], 0.02))
    b.put(yellow, side([[-1.1, 0.86], [-1.12, 1.52], [-0.72, 1.52], [-0.62, 0.86]], 0.05, 0.012), s * 0.54, 0, 0)
    b.put(black, cyl(0.21, 0.12, 'x', 40), s * 0.5, 0.21, -0.78).put(m.steel, cyl(0.1, 0.13, 'x', 28), s * 0.5, 0.21, -0.78)
    b.put(green, side([[-1.06, 0.3], [-1.02, 0.46], [-0.78, 0.52], [-0.54, 0.46], [-0.5, 0.3], [-0.58, 0.3], [-0.78, 0.44], [-0.98, 0.3]], 0.18, 0.012), s * 0.53, 0, 0)
    b.put(yellow, new THREE.SphereGeometry(0.032, 16, 12), s * 0.33, 0.8, 0.9)
    b.put(black, pipe([[s * 0.3, 0.98, 0.55], [s * 0.56, 1.12, 0.58]], 0.009)).put(black, box(0.11, 0.075, 0.02, 0.01), s * 0.6, 1.14, 0.58)
  }
  b.put(black, cyl(0.2, 0.11, 'x', 40), 0, 0.2, 0.86).put(m.steel, cyl(0.09, 0.12, 'x', 28), 0, 0.2, 0.86)
  b.put(yellow, side([[0.62, 0.3], [0.7, 0.44], [0.88, 0.48], [1.06, 0.4], [1.12, 0.24], [1.08, 0.22], [1, 0.36], [0.86, 0.43], [0.72, 0.38]], 0.15, 0.012))
  b.put(m.chrome, cyl(0.115, 0.16, 'z', 36), 0, 0.73, 0.93).put(lamp, cyl(0.095, 0.165, 'z', 36), 0, 0.73, 0.935)
  b.put(black, box(0.98, 0.14, 0.42, 0.05), 0, 0.68, -0.74).put(black, box(0.98, 0.4, 0.1, 0.04), 0, 0.96, -0.98).put(black, box(0.42, 0.1, 0.32, 0.04), 0, 0.72, 0.05)
  b.put(black, box(0.96, 0.045, 0.03, 0.01), 0, 1.53, 0.53).put(m.steel, box(0.36, 0.09, 0.012, 0.004), 0, 0.53, 1.015)
  b.done()
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.62).rotateX(-0.27), m.face)
  screen.position.set(0, 1.22, 0.6)
  screen.renderOrder = 3
  g.add(screen)
  return g
}

const RX = -2.35 // where the rickshaw stands
const RZ = -0.55

function build(scene: THREE.Scene, m: Mats, renderer: THREE.WebGLRenderer): Station[] {
  renderer.localClippingEnabled = true
  const g = new THREE.Group()
  scene.add(g)
  building(g, m)
  room(g, m)
  const drawing = floorDrawing('', 9.6, 5)
  drawing.position.set(-0.2, -0.155, -0.6)
  scene.add(drawing)

  const outer = upright(m, -XP)
  const inner = upright(m, XP)
  g.add(outer, inner)

  const auto = rickshaw(m)
  auto.scale.setScalar(0.98)
  g.add(auto)
  /** The street: the rickshaw drives in for the first job, waits through the second and is gone for the rest. */
  const street = (z: number | null) => {
    auto.visible = z !== null
    if (z !== null) auto.position.set(RX, -0.04, z)
  }

  // ---- 0 quiet
  const waves = new THREE.Group()
  g.add(waves)
  const front = (() => {
    const b = new Batch(waves)
    const mat = new THREE.MeshBasicMaterial()
    for (const a of [0.11, 0.24, 0.37]) b.put(mat, new THREE.TorusGeometry(Math.sin(a), 0.003, 8, 90).rotateY(Math.PI / 2), Math.cos(a), 0, 0)
    b.done()
    const mesh = waves.children[0] as THREE.Mesh
    waves.remove(mesh)
    mat.dispose()
    return mesh.geometry
  })()
  const cap = new THREE.SphereGeometry(1, 48, 16, 0, TAU, 0, 0.37).rotateZ(-Math.PI / 2)
  const wave = (color: number, clip: THREE.Plane) => {
    const w = new THREE.Group()
    const o = { color, transparent: true, depthWrite: false, clippingPlanes: [clip], side: THREE.DoubleSide, blending: THREE.AdditiveBlending }
    const lines = new THREE.MeshBasicMaterial(o)
    const sheet = new THREE.MeshBasicMaterial(o)
    for (const mesh of [new THREE.Mesh(front, lines), new THREE.Mesh(cap, sheet)]) {
      mesh.renderOrder = 6
      w.add(mesh)
    }
    waves.add(w)
    return { w, set(r: number, k: number) {
      w.visible = k > 0.01
      w.scale.setScalar(Math.max(0.001, r))
      lines.opacity = k
      sheet.opacity = k * 0.13
    } }
  }
  const outside = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -XP - G / 2)
  const inside = new THREE.Plane(new THREE.Vector3(1, 0, 0), -XP - G / 2)
  const loud = Array.from({ length: 5 }, () => wave(0xe9b765, outside))
  const soft = Array.from({ length: 5 }, () => wave(0x9cc9ba, inside))
  const horn: V3 = [RX + 0.3, 0.95, RZ + 0.35]
  const through = new THREE.Vector3(XP, MY, -0.45)
  for (const { w } of loud) {
    w.position.set(...horn)
    w.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), through.clone().sub(w.position).normalize())
  }
  for (const { w } of soft) w.position.copy(through).setX(-0.25)
  const quiet: Station = {
    update(t, running) {
      waves.visible = running
      if (!running) return
      street(lerp(-4.6, RZ, 1 - (1 - clamp(t / 1.9)) ** 3))
      auto.position.y = -0.04 + 0.004 * Math.sin(t * 41)
      const T = 2.6 // one wave's trip
      loud.forEach((w, i) => {
        const age = t - 1.7 - i * (T / 5)
        const u = age < 0 || t > 8.2 ? -1 : (age % T) / T
        w.set(lerp(0.25, 2.75, u), u < 0 ? 0 : 0.8 * ss(0, 0.12, u) * (1 - ss(0.78, 1, u)) * (1 - ss(7.4, 8.2, t)))
      })
      soft.forEach((w, i) => {
        const age = t - 1.7 - i * (T / 5) - T * 0.74
        const u = age < 0 ? -1 : (age % T) / T
        w.set(lerp(0.35, 1.7, u), u < 0 ? 0 : 0.3 * ss(0, 0.15, u) * (1 - ss(0.35, 0.95, u)) * (1 - ss(7.4, 8.2, t)))
      })
    },
    shot: (t) => ({ at: [-0.35, 1.2, -0.5], w: 7.1, h: 3.8, az: lerp(-24, -10, ss(0, 8.4, t)), el: 11 }),
    tags: [
      { text: 'Street noise', at: () => [RX + 0.05, 1.6, RZ + 0.3], from: 2.2, to: 7.8, up: 58 },
      { text: 'Quieter room', at: () => [1.2, 1.76, -0.72], from: 3.8, to: 7.8, up: 50 },
      { text: 'Sealed cavity', at: () => [0, PT - 0.02, CUT], from: 2.8, to: 7.8, up: 88 },
    ],
  }

  // ---- 1 cool
  const heat = new THREE.Group()
  g.add(heat)
  const sunAt = new THREE.Vector3(-1.62, 3.12, -0.5)
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffdf9c, transparent: true })
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 28), sunMat)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap(), color: HEAT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  halo.scale.setScalar(1.7)
  sun.position.copy(sunAt)
  halo.position.copy(sunAt)
  const coatMat = glassMaterial({ color: 0xe0b765, opacity: 0, emissive: 0xc79a4b, emissiveIntensity: 0.25, side: THREE.DoubleSide })
  const coat = skin(coatMat, -XP + G / 2 + 0.004)
  const patchMat = new THREE.MeshBasicMaterial({ color: 0xff9a55, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.98, PW).rotateX(-Math.PI / 2), patchMat)
  const N = 110
  const rand = rng(31)
  const D = new THREE.Vector3(0.64, -0.76, -0.06).normalize()
  patch.position.set(1.36, 0.006, MZ - 0.12)
  const rays = Array.from({ length: N }, () => ({ y: lerp(PB + 0.12, PT - 0.1, rand()), z: lerp(PZ + 0.1, CUT - 0.08, rand()), p: rand(), fate: rand(), v: 0.85 + rand() * 0.3 }))
  const beamMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const beams = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0075, 0.2, 3, 8).rotateZ(-Math.PI / 2), beamMat, N)
  beams.frustumCulled = false
  beams.renderOrder = 6
  heat.add(sun, halo, patch, beams)
  g.add(coat)
  const o = new THREE.Object3D()
  const X = new THREE.Vector3(1, 0, 0)
  const back = new THREE.Vector3(-D.x, D.y * 0.55, D.z).normalize()
  const hot = new THREE.Color(0xffa45e)
  const tint = new THREE.Color()
  const cool: Station = {
    update(t, running) {
      heat.visible = coat.visible = running
      if (!running) return
      street(RZ)
      const on = ss(0.5, 1.6, t) * (1 - ss(7.6, 8.4, t))
      const coated = ss(3.7, 4.7, t)
      sunMat.opacity = on
      halo.material.opacity = on * (0.75 + 0.08 * Math.sin(t * 2.4))
      coatMat.opacity = 0.34 * coated * (1 - ss(7.6, 8.4, t))
      patchMat.opacity = on * lerp(0.36, 0.08, ss(4.2, 5.6, t))
      rays.forEach((q, i) => {
        const T = 1.9 / q.v
        const s = ((t / T + q.p) % 1) * 4.1 // metres along the ray; the glass is at 1.75
        const hit = t - ((s - 1.75) / 4.1) * T // when this one met the glass
        const passes = q.fate < lerp(0.52, 0.14, ss(3.9, 4.6, hit))
        const reach = q.y / -D.y
        let k = on
        if (s < 1.75 || passes) {
          const d = s - 1.75
          o.position.set(-XP + D.x * d, q.y + D.y * d, q.z + D.z * d)
          o.quaternion.setFromUnitVectors(X, D)
          k *= ss(0, 0.35, s) * (s < 1.75 ? 1 : 0.62) * (1 - ss(reach - 0.3, reach - 0.1, d))
        } else {
          const d = s - 1.75
          o.position.set(-XP - G + back.x * d, q.y + back.y * d, q.z + back.z * d)
          o.quaternion.setFromUnitVectors(X, back)
          k *= 0.75 * (1 - ss(0.5, 1.25, d))
        }
        o.scale.setScalar(k > 0.02 ? 1 : 0.0001)
        o.updateMatrix()
        beams.setMatrixAt(i, o.matrix)
        beams.setColorAt(i, tint.copy(hot).multiplyScalar(k))
      })
      beams.instanceMatrix.needsUpdate = true
      beams.instanceColor!.needsUpdate = true
    },
    shot: (t) => ({ at: [-0.05, lerp(1.68, 1.74, ss(3, 6, t)), -0.5], w: 6.2, h: lerp(4, 3.75, ss(3, 6, t)), az: lerp(-14, -27, ss(0, 7, t)), el: 8 }),
    tags: [
      { text: 'Heat that gets in', at: () => [1.35, 0.02, 0.15], from: 1.8, to: 3.8, up: 84 },
      { text: 'Low-E coating', at: () => [-XP + G / 2, PT - 0.25, CUT], from: 4.6, to: 7.7, up: 92 },
      { text: 'Heat turned away', at: () => [-0.62, 1.12, 0.1], from: 5.1, to: 7.7, up: 56 },
    ],
  }

  // ---- 2 lasting: the cut spacer, close up
  const close = new THREE.Group()
  g.add(close)
  const rb = rng(57)
  const beadAt: V3[] = []
  for (let layer = 0; layer < 3; layer++) for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) {
    beadAt.push([-0.054 + k * 0.0215 + (row % 2) * 0.0008 + (rb() - 0.5) * 0.003, PB + 0.078 + row * 0.0208 + (rb() - 0.5) * 0.003, CUT - 0.013 - layer * 0.02 - rb() * 0.004])
  }
  const beadMat = new THREE.MeshPhysicalMaterial({ roughness: 0.75 })
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0106, 18, 12), beadMat, beadAt.length)
  beads.frustumCulled = false
  const dry = new THREE.Color(0xe8d3a6)
  const wet = new THREE.Color(0x5f9fb0)
  g.add(beads) // the spacer is never empty
  beadAt.forEach((p, i) => {
    beads.setMatrixAt(i, o.matrix.makeTranslation(...p))
    beads.setColorAt(i, dry)
  })
  const drops = Array.from({ length: 46 }, () => ({ x: (rb() - 0.5) * 0.12, y: PB + 0.2 + rb() * 0.62, z: CUT - 0.02 - rb() * 0.22, r: 0.0035 + rb() * 0.005, d: rb() }))
  const dropMat = glassMaterial({ color: 0xbfe6f2, opacity: 0.75, emissive: 0x6fb6c9, emissiveIntensity: 0.4 })
  const mist = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), dropMat, drops.length)
  mist.frustumCulled = false
  mist.renderOrder = 5
  const rain = Array.from({ length: 130 }, () => ({ x: -0.3 - rb() * 1.5, z: lerp(-1.5, 0.75, rb()), p: rb(), v: 0.85 + rb() * 0.4 }))
  const rainMat = new THREE.MeshBasicMaterial({ color: 0xb9dbe6, transparent: true, depthWrite: false })
  const wetRain = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0022, 0.11, 2, 6), rainMat, rain.length)
  wetRain.frustumCulled = false
  const fogMat = new THREE.MeshBasicMaterial({ color: 0xdfeeee, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  const haze = skin(fogMat, XP - G / 2 - 0.004)
  const lowE = glassMaterial({ color: 0xe0b765, opacity: 0.22, emissive: 0xc79a4b, emissiveIntensity: 0.25, side: THREE.DoubleSide })
  const kept = skin(lowE, -XP + G / 2 + 0.004)
  close.add(mist, wetRain)
  g.add(haze, kept)
  const last: Station = {
    update(t, running) {
      close.visible = haze.visible = kept.visible = running
      if (!running) return
      if (t > 1.7) street(null)
      const end = 1 - ss(8.3, 9, t)
      fogMat.opacity = 0.34 * ss(0.8, 1.6, t) * (1 - ss(2.6, 5.6, t))
      lowE.opacity = 0.22 * end
      drops.forEach((q, i) => {
        const go = ss(2.1 + q.d * 2.6, 3.7 + q.d * 2.6, t)
        const y = lerp(q.y + 0.012 * Math.sin(t * 1.1 + q.d * 20), PB + 0.12, go * go)
        const x = lerp(q.x + 0.006 * Math.sin(t * 0.9 + q.d * 31), (q.d - 0.5) * 0.012, ss(0.25, 0.85, go))
        const s = q.r * ss(0.9, 1.7, t) * (1 - ss(0.93, 1, go))
        mist.setMatrixAt(i, o.matrix.makeScale(Math.max(s, 1e-5), Math.max(s, 1e-5), Math.max(s, 1e-5)).setPosition(x, y, q.z))
      })
      mist.instanceMatrix.needsUpdate = true
      // the beads take the moisture up, those under the slot first
      beadAt.forEach((p, i) => {
        const far = Math.abs(p[0]) * 14 + (PB + 0.14 - p[1]) * 10
        beads.setColorAt(i, tint.copy(dry).lerp(wet, 0.8 * ss(3 + far, 5.6 + far, t) * end))
      })
      beads.instanceColor!.needsUpdate = true
      rainMat.opacity = 0.5 * ss(4.4, 5.4, t) * end
      wetRain.visible = rainMat.opacity > 0.01
      if (wetRain.visible) {
        rain.forEach((q, i) => wetRain.setMatrixAt(i, o.matrix.makeTranslation(q.x, 2.7 - ((q.p + t * q.v * 1.5) % 1) * 2.7, q.z)))
        wetRain.instanceMatrix.needsUpdate = true
      }
    },
    shot: (t) => {
      const out = ss(4.4, 7.4, t)
      return { at: [lerp(0, -0.12, out), lerp(PB + 0.24, PB + 0.36, out), CUT - 0.05], w: lerp(1.5, 2.1, out), h: lerp(0.72, 1.02, out), az: lerp(17, -13, ss(0, 8.6, t)), el: lerp(17, 11, out) }
    },
    tags: [
      { text: 'Drying agent', at: () => [0.045, PB + 0.1, CUT], from: 2, to: 5.2, up: 96 },
      { text: 'Moisture drawn in', at: () => [-0.03, PB + 0.36, CUT - 0.04], from: 2.4, to: 4.8, up: 72 },
      { text: 'Coating, sealed inside', at: () => [-XP + G / 2, PB + 0.52, CUT], from: 5.5, to: 8.3, up: 64 },
    ],
  }

  // ---- 3 safe: a cricket ball, and the outer pane falls as small dice
  const R = 0.055
  const ball = new THREE.Group()
  const bb = new Batch(ball)
  bb.put(new THREE.MeshPhysicalMaterial({ color: 0xa3252a, roughness: 0.35, clearcoat: 0.6 }), new THREE.SphereGeometry(R, 40, 28))
  for (const s of [-0.006, 0, 0.006]) bb.put(m.white, new THREE.TorusGeometry(Math.sqrt(R * R - s * s), 0.0016, 6, 64), 0, 0, s)
  bb.done()
  g.add(ball)
  const HIT = 1.55
  const hitY = 1.6
  const hitZ = -0.42
  const hitX = -XP - G / 2 - R
  const from: V3 = [-3.1, 1.15, 1.15]
  const nz = 38, ny = 26
  const dy = PH / ny, dz = PW / nz
  const rd = rng(1213)
  const FALL = 5.2 // gravity, slowed so the fall can be followed
  const dice = Array.from({ length: nz * ny }, (_, i) => {
    const y = PB + dy * (Math.floor(i / nz) + 0.5)
    const z = PZ + dz * ((i % nz) + 0.5)
    const away = Math.hypot(y - hitY, z - hitZ)
    const free = 0.12 + away / 2.1 + rd() * 0.12 // the break runs outwards from the blow
    const push = Math.exp(-away * 2.5)
    const vx = -(0.16 + rd() * 0.5 + push * 0.5), vy = (rd() - 0.3) * 0.5, vz = (rd() - 0.5) * 0.45
    // it lands on the frame's lip, on the sill, or on the ground
    const reach = (floor: number) => (vy + Math.sqrt(vy * vy + 2 * FALL * Math.max(0, y - floor))) / FALL
    let floor = 0.03
    for (const [level, edge] of [[Y0 + 0.185, -0.175], [Y0 + 0.01, -0.33]]) {
      if (y > level && -XP + vx * reach(level) > edge) {
        floor = level
        break
      }
    }
    floor += 0.012 + (floor < 0.1 ? rd() ** 3 * 0.05 : 0)
    return { y, z, free, vx, vy, vz, floor, land: reach(floor), hop: 0.2 + rd() * 0.16, ax: new THREE.Vector3(rd() - 0.5, rd() - 0.5, rd() - 0.5).normalize(), spin: 3 + rd() * 9 }
  })
  const diceMat = glassMaterial({ color: 0xbfe9da, opacity: 0.62, roughness: 0.12, emissive: 0x4f9c85, emissiveIntensity: 0.22 })
  const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(G * 0.94, dy * 0.95, dz * 0.95), diceMat, dice.length)
  bits.frustumCulled = false
  bits.renderOrder = 4
  g.add(bits)
  const safe: Station = {
    update(t, running) {
      ball.visible = running && t < 8.2
      const s = t - HIT
      bits.visible = running && s >= 0 && t < 7.7
      outer.visible = !running || s < 0 || t > 7.1
      // a new pane is fitted before the next job
      outer.position.x = -XP - (running && t > 7.1 ? 0.9 * (1 - ss(7.1, 8.5, t)) : 0)
      if (!running) return
      street(null)
      if (s < 0) {
        const u = clamp(t / HIT)
        ball.position.set(lerp(from[0], hitX, u), lerp(from[1], hitY, u) + 0.55 * 4 * u * (1 - u) * 0.6, lerp(from[2], hitZ, u))
      } else {
        const down = Math.sqrt((2 * (hitY - R)) / FALL)
        const b1 = s - down
        const hop = 0.62
        const y = b1 < 0 ? hitY - (FALL * s * s) / 2 : b1 < hop ? R + 0.25 * 4 * (b1 / hop) * (1 - b1 / hop) : R
        ball.position.set(hitX - 0.95 * (1 - Math.exp(-s * 0.9)), y, hitZ + 0.35 * (1 - Math.exp(-s * 0.7)))
      }
      ball.rotation.set(t * 5 * Math.exp(-Math.max(0, s) * 0.8), 0.5, t * 7 * Math.exp(-Math.max(0, s) * 0.8))
      if (!bits.visible) return
      const gone = 1 - ss(7, 7.7, t)
      dice.forEach((q, i) => {
        const a = Math.max(0, s - q.free)
        const f = Math.min(a, q.land)
        const after = clamp((a - q.land) / q.hop)
        const run = q.floor < 0.1 ? after * 0.12 : 0
        o.position.set(-XP + q.vx * (f + run), a < q.land ? q.y + q.vy * f - (FALL * f * f) / 2 : q.floor + (q.floor < 0.1 ? 0.05 : 0.01) * 4 * after * (1 - after), q.z + q.vz * (f + run))
        o.quaternion.setFromAxisAngle(q.ax, q.spin * (f + after * 0.15))
        o.scale.setScalar(Math.max(gone, 0.0001))
        o.updateMatrix()
        bits.setMatrixAt(i, o.matrix)
      })
      bits.instanceMatrix.needsUpdate = true
    },
    shot: (t) => ({ at: [lerp(-0.6, -0.35, ss(2, 5, t)), lerp(1.25, 0.98, ss(1.5, 4, t)), -0.45], w: 4.9, h: lerp(3.05, 2.95, ss(2, 5, t)), az: lerp(-38, -52, ss(0, 8, t)), el: lerp(9, 13, ss(1.5, 5, t)) }),
    tags: [
      { text: 'Toughened outer pane', at: () => [-XP - G / 2, PT - 0.2, 0.05], from: 0.2, to: HIT, up: 62 },
      { text: 'Inner pane still holds', at: () => [XP, PT - 0.3, 0.05], from: 3.2, to: 6.9, up: 84 },
      { text: 'Small, blunt pieces', at: () => [-0.72, 0.05, 0], from: 3.5, to: 6.9, up: 60 },
    ],
  }

  // ---- 4 private: frosted, then reflective
  const frostMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0, thickness: 0.12, ior: 1.3, metalness: 0, side: THREE.DoubleSide })
  const milkMat = new THREE.MeshBasicMaterial({ color: 0xe4efeb, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  const mirrorMat = new THREE.MeshPhysicalMaterial({ color: 0xc2d2d6, metalness: 1, roughness: 0.02, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMap: skyMap() })
  const frost = skin(frostMat, XP - G / 2 - 0.006, 1)
  const milk = skin(milkMat, XP - G / 2 - 0.008, 2)
  const mirror = skin(mirrorMat, -XP - G / 2 - 0.004)
  g.add(frost, milk, mirror)
  const priv: Station = {
    update(t, running) {
      const f = running ? ss(1.9, 2.9, t) * (1 - ss(5.1, 5.9, t)) : 0
      const r = running ? ss(5.7, 6.7, t) * (1 - ss(8.5, 9.3, t)) : 0
      frost.visible = milk.visible = f > 0.01
      mirror.visible = r > 0.01
      frostMat.roughness = 0.72 * f
      milkMat.opacity = 0.34 * f
      mirrorMat.opacity = 0.98 * r
      if (running) street(null)
    },
    shot: (t) => ({ at: [-0.1, 1.38, -0.95], w: 4.3, h: 2.95, az: lerp(-62, -50, ss(0, 9, t)), el: 5 }),
    tags: [
      { text: 'In plain view', at: () => [1.2, 1.72, -0.72], from: 0.3, to: 1.9, up: 62 },
      { text: 'Frosted', at: () => [XP, PT - 0.25, 0], from: 2.9, to: 5.1, up: 70 },
      { text: 'Reflective', at: () => [-XP, PT - 0.25, 0], from: 6.5, to: 8.5, up: 70 },
    ],
  }
  return [quiet, cool, last, safe, priv]
}

/** What the reflective pane mirrors: an open sky over hills, wrapped all round. */
function skyMap() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const g = c.getContext('2d')!
  const sky = g.createLinearGradient(0, 120, 0, 296)
  sky.addColorStop(0, '#5d8fa6')
  sky.addColorStop(1, '#e9e4d4')
  g.fillStyle = sky
  g.fillRect(0, 0, 1024, 512)
  for (const [color, y, a, k] of [['#b4c6c2', 278, 7, 5], ['#8fada6', 286, 5, 9], ['#6d9088', 294, 3, 17]] as const) {
    g.fillStyle = color
    g.beginPath()
    g.moveTo(0, 512)
    for (let x = 0; x <= 1024; x += 4) {
      const u = (x / 1024) * TAU // whole waves, so the ends meet
      g.lineTo(x, y - a * (Math.sin(u * k) + 0.5 * Math.sin(u * (k * 2 + 1) + 2)))
    }
    g.lineTo(1024, 512)
    g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.mapping = THREE.EquirectangularReflectionMapping
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** A soft round glow for the sun. */
function glowMap() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgb(255 255 255 / 0.9)')
  r.addColorStop(0.25, 'rgb(255 255 255 / 0.35)')
  r.addColorStop(1, 'rgb(255 255 255 / 0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

export const start: StartStage = (...args) => runStage({
  name: 'unit',
  fog: 0x212325,
  durations: DURATIONS,
  stills: [4.6, 6.2, 3.4, 3.6, 4.2],
  floor: -0.16,
  build,
}, ...args)

