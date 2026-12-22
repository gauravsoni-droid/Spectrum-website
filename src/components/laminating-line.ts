import * as THREE from 'three'
import { Batch, bolts, box, clamp, cyl, floorDrawing, glassMaterial, HEAT, lerp, lin, pipe, rng, runStage, ss, TAU, turned, type Mats, type StartStage, type Station, type V3 } from './stage3d'
import { heat, pressure } from '../lib/autoclave'

// The laminated glass band's 3D scene: one laminating line standing on a flat floor drawing. The camera follows a panel
// along it: 0 lay-up, 1 nip rollers, 2 autoclave (cut open), 3 the break test. Loaded only when the band comes near
// the screen (glass-stages.tsx), so three.js is never in the page's own scripts.
// x runs along the line. The panel layers are drawn about six times thicker than life, or they would be invisible at
// this distance; the stage says so.

const DURATIONS = [7.6, 6.6, 16, 8.4]

const FILM = 0xe6c48c
const filmMaterial = (opacity = 0.8) => new THREE.MeshPhysicalMaterial({ color: FILM, roughness: 0.5, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, emissive: FILM, emissiveIntensity: 0.12 })

const L = 2.4 // panel length
const W = 1.5 // panel width
const TG = 0.045 // glass
const TF = 0.032 // interlayer
const TOP = 0.9 // conveyor height

/** One pane lying flat: clear faces, green edges. */
const pane = (m: Mats, l = L, w = W, t = TG) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(l, t, w), [m.edge, m.edge, m.face, m.face, m.edge, m.edge])
  mesh.castShadow = true
  mesh.renderOrder = 3
  return mesh
}

// ---------------------------------------------------------------- stations

function conveyor(b: Batch, m: Mats, x0: number, x1: number) {
  const mid = (x0 + x1) / 2
  for (const z of [-0.86, 0.86]) b.put(m.paint, box(x1 - x0, 0.14, 0.07), mid, TOP - 0.1, z)
  for (let x = x0 + 0.12; x < x1 - 0.05; x += 0.24) {
    b.put(m.steel, cyl(0.036, 1.66, 'z', 20), x, TOP - 0.036, 0)
    for (const z of [-0.5, 0, 0.5]) b.put(m.rubber, cyl(0.0365, 0.05, 'z', 20), x, TOP - 0.036, z)
  }
  const n = Math.max(2, Math.round((x1 - x0) / 1.7) + 1)
  for (let i = 0; i < n; i++) {
    const x = lerp(x0 + 0.15, x1 - 0.15, i / (n - 1))
    for (const z of [-0.86, 0.86]) b.put(m.paint, box(0.09, TOP - 0.16, 0.07), x, (TOP - 0.16) / 2, z).put(m.dark, box(0.18, 0.025, 0.16), x, 0.0125, z)
    b.put(m.paint, box(0.05, 0.05, 1.66), x, 0.3, 0)
  }
}

function layUp(scene: THREE.Scene, m: Mats): Station {
  const g = new THREE.Group()
  scene.add(g)
  const b = new Batch(g)
  conveyor(b, m, -1.5, 2.9)
  // gantry behind the table
  for (const x of [-1.05, 1.05]) b.put(m.green, box(0.14, 2.75, 0.14), x, 1.375, -1.25).put(m.dark, box(0.34, 0.03, 0.34), x, 0.015, -1.25)
  b.put(m.green, box(2.5, 0.18, 0.18), 0, 2.72, -1.25)
  b.put(m.green, box(0.16, 0.16, 1.5), 0, 2.72, -0.5).put(m.dark, box(0.3, 0.3, 0.26), 0, 2.72, 0.02).put(m.paint, cyl(0.075, 0.3, 'y', 28), 0, 2.46, 0)
  // interlayer stand
  for (const z of [-0.86, 0.86]) b.put(m.paint, box(0.09, 1.52, 0.07), -2.15, 0.76, z).put(m.dark, box(0.42, 0.03, 0.18), -2.15, 0.015, z).put(m.steel, cyl(0.075, 0.1, 'z', 28), -2.15, 1.52, z)
  b.put(m.steel, cyl(0.035, 1.75, 'z', 20), -2.15, 1.52, 0)
  b.put(m.steel, cyl(0.03, 1.62, 'z', 20), -1.4, TOP + TG + 0.05, 0)
  b.done()

  const film = filmMaterial(0.85)
  const rollMat = filmMaterial(0.96)
  const roll = new THREE.Group()
  roll.position.set(-2.15, 1.52, 0)
  const rb = new Batch(roll)
  rb.put(rollMat, cyl(0.21, W, 'z', 56)).put(m.white, cyl(0.085, W + 0.02, 'z', 32))
  for (const z of [-0.765, 0.765]) rb.put(m.amber, box(0.02, 0.15, 0.012), 0, 0.12, z)
  rb.done()
  g.add(roll)

  const bottom = pane(m)
  bottom.position.y = TOP + TG / 2
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(1, TF, W - 0.01).translate(0.5, 0, 0), film)
  sheet.renderOrder = 2
  // the free length between the roll and the pane, hung from the pane's end
  const a = new THREE.Vector2(-2.15 + 0.17, 1.52 - 0.13)
  const e = new THREE.Vector2(-L / 2, TOP + TG + TF / 2)
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, W - 0.01).translate(0.5, 0, 0), film)
  tail.position.set(a.x, a.y, 0)
  tail.rotation.z = Math.atan2(e.y - a.y, e.x - a.x)
  const top = pane(m)
  const stack = new THREE.Group()
  stack.add(bottom, sheet, top)
  g.add(stack, tail)

  // suction frame
  const lift = new THREE.Group()
  const lb = new Batch(lift)
  lb.put(m.chrome, cyl(0.045, 1.2, 'y', 24), 0, 0.8, 0).put(m.dark, box(0.26, 0.14, 0.26), 0, 0.19, 0)
  for (const z of [-0.42, 0.42]) lb.put(m.amber, box(1.75, 0.06, 0.06), 0, 0.12, z)
  for (const x of [-0.5, 0.5]) lb.put(m.amber, box(0.06, 0.06, 0.9), x, 0.12, 0)
  for (const x of [-0.8, 0, 0.8]) for (const z of [-0.42, 0.42]) lb.put(m.steel, cyl(0.016, 0.1, 'y', 12), x, 0.07, z).put(m.rubber, cyl(0.085, 0.03, 'y', 28, 0.04), x, 0.015, z)
  lb.done()
  g.add(lift)

  return {
    update(t, running) {
      stack.visible = running // the press takes the panel over from the same place
      const drawn = ss(0.5, 2.9, t)
      const free = 1 - ss(2.95, 3.5, t)
      const down = ss(3.3, 5, t)
      const away = ss(6, 7.6, t) * 1.8
      sheet.visible = drawn > 0.002
      sheet.scale.x = Math.max(0.001, drawn * L)
      sheet.position.set(-L / 2, TOP + TG + TF / 2, 0)
      tail.scale.x = Math.max(0.001, a.distanceTo(e) * free)
      tail.visible = free > 0.01
      roll.rotation.z = -(drawn * L - (1 - free) * 0.8) / 0.21
      const seat = TOP + TG + TF + TG / 2
      top.position.y = seat + 0.95 * (1 - down)
      stack.position.x = away
      lift.position.set(0, top.position.y + TG / 2 + ss(5.2, 6, t) * 0.95, 0)
    },
    shot: (t) => ({ at: [lerp(-0.35, 0.1, ss(3, 7, t)), 1.52, 0], w: 5.6, h: 3.75, az: lerp(-34, -20, ss(0, 7.6, t)), el: lerp(20, 15, ss(0, 5, t)) }),
    tags: [
      { text: 'PVB interlayer', at: () => [-2.15, 1.73, 0.4], from: 0.3, to: 3.4, up: 64 },
      { text: 'Washed pane', at: () => [0.7, TOP + TG, 0.7], from: 0.6, to: 3, up: 40 },
      { text: 'Second pane', at: () => [0.9, top.position.y, 0.7], from: 3.5, to: 5.8, up: 56 },
    ],
  }
}

const NX = 4.2 // the nip
function press(scene: THREE.Scene, m: Mats): Station {
  const g = new THREE.Group()
  scene.add(g)
  const b = new Batch(g)
  conveyor(b, m, 2.98, NX - 0.45)
  conveyor(b, m, NX + 0.45, 7.5)
  const total = 2 * TG + TF
  const R = 0.15
  for (const z of [-1.06, 1.06]) {
    for (const x of [NX - 0.5, NX + 0.5]) b.put(m.green, box(0.13, 1.62, 0.13), x, 0.81, z).put(m.dark, box(0.26, 0.03, 0.26), x, 0.015, z)
    b.put(m.green, box(1.2, 0.17, 0.17), NX, 1.68, z).put(m.green, box(1, 0.1, 0.1), NX, 0.42, z)
    for (const x of [NX - 0.19, NX + 0.19]) {
      b.put(m.paint, box(0.2, 0.2, 0.12), x, TOP - R, z).put(m.steel, cyl(0.055, 0.15, 'z', 24), x, TOP - R, z)
      b.put(m.dark, box(0.1, 0.24, 0.1), x, 0.57, z)
      // the pneumatic cylinder that presses the upper roller down
      b.put(m.paint, box(0.2, 0.2, 0.12), x, TOP + total + R, z).put(m.steel, cyl(0.055, 0.15, 'z', 24), x, TOP + total + R, z)
      b.put(m.chrome, cyl(0.022, 0.34, 'y', 16), x, TOP + total + R + 0.24, z).put(m.steel, cyl(0.055, 0.28, 'y', 28), x, 1.9, z).put(m.amber, cyl(0.06, 0.03, 'y', 28), x, 2.04, z)
    }
  }
  b.put(m.green, box(0.15, 0.13, 2.1), NX, 1.7, 0)
  b.put(m.dark, box(0.5, 0.36, 0.3), NX, 0.62, -1.32).put(m.dark, cyl(0.15, 0.34, 'x', 32), NX + 0.4, 0.62, -1.32)
  b.done()

  const rollers = [NX - 0.19, NX + 0.19].flatMap((x) => [-1, 1].map((s) => {
    const r = new THREE.Group()
    const rb = new Batch(r)
    rb.put(m.rubber, cyl(R, 1.62, 'z', 64)).put(m.steel, cyl(0.045, 2.02, 'z', 24))
    for (const z of [-0.815, 0.815]) {
      rb.put(m.steel, cyl(R - 0.02, 0.012, 'z', 48), 0, 0, z)
      for (let i = 0; i < 6; i++) rb.put(m.dark, cyl(0.02, 0.02, 'z', 12), 0.085 * Math.cos((i / 6) * TAU), 0.085 * Math.sin((i / 6) * TAU), z)
    }
    rb.done()
    r.position.set(x, s < 0 ? TOP - R : TOP + total + R, 0)
    g.add(r)
    return { r, s }
  }))

  const panel = new THREE.Group()
  const low = pane(m)
  low.position.y = TOP + TG / 2
  const high = pane(m)
  const before = filmMaterial(0.85)
  const after = filmMaterial(0.42)
  const unit = new THREE.BoxGeometry(1, TF, W - 0.01).translate(0.5, 0, 0)
  const loose = new THREE.Mesh(unit, before)
  const pressed = new THREE.Mesh(unit, after)
  loose.renderOrder = pressed.renderOrder = 2
  // trapped air, squeezed back ahead of the nip
  const rand = rng(71)
  const air = Array.from({ length: 170 }, () => ({ x: (rand() - 0.5) * (L - 0.1), z: (rand() - 0.5) * (W - 0.12), r: 0.012 + rand() * rand() * 0.034 }))
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), glassMaterial({ color: 0xffffff, opacity: 0.5, emissive: 0xffffff, emissiveIntensity: 0.18 }), air.length)
  bubbles.renderOrder = 4
  bubbles.frustumCulled = false
  panel.add(low, high, loose, pressed, bubbles)
  g.add(panel)
  const mat = new THREE.Matrix4()

  return {
    update(t, running) {
      panel.visible = running
      const x = 1.8 + 0.71 * t
      panel.position.x = x
      const nip = clamp(NX - x, -L / 2, L / 2) // where the rollers are on the panel
      high.position.y = TOP + TG + TF + TG / 2
      loose.scale.x = Math.max(0.001, nip + L / 2)
      loose.position.set(-L / 2, TOP + TG + TF / 2, 0)
      loose.visible = nip > -L / 2 + 0.001
      pressed.scale.x = Math.max(0.001, L / 2 - nip)
      pressed.position.set(nip, TOP + TG + TF / 2, 0)
      pressed.visible = nip < L / 2 - 0.001
      air.forEach((p, i) => {
        // each bubble runs ahead of the rollers for a moment, shrinks and is gone
        const near = clamp((nip - p.x + 0.12) / 0.42)
        const s = p.r * near * ss(0, 0.9, t)
        mat.makeScale(s * (1 + (1 - near) * 1.4), Math.min(s, TF * 0.7), s).setPosition(p.x - (1 - near) * 0.22, TOP + TG + TF * 0.75, p.z)
        bubbles.setMatrixAt(i, mat)
      })
      bubbles.instanceMatrix.needsUpdate = true
      for (const { r, s } of rollers) r.rotation.z = (s * x) / R
    },
    shot: (t) => ({ at: [lerp(NX - 0.35, NX + 0.25, ss(0, 6, t)), 1.2, 0.2], w: 3.7, h: 2.3, az: lerp(-36, -14, ss(0, 6.6, t)), el: lerp(26, 20, ss(0, 6, t)) }),
    tags: [
      { text: 'Trapped air', at: () => [Math.min(panel.position.x + 0.2, NX - 0.72), TOP + total, 0.4], from: 0.8, to: 3.6, up: 58 },
      { text: 'Rollers', at: () => [NX + 0.19, TOP + total + 2 * R, 0.6], from: 1.4, to: 6, up: 86 },
      { text: 'Air pressed out', at: () => [NX + 0.95, TOP + total, 0.5], from: 3.8, to: 6.4, up: 44 },
    ],
  }
}

const VX = 11.3 // the vessel's mouth
const VL = 4.5
const VY = 1.62
const VR = 1.16
function autoclave(scene: THREE.Scene, m: Mats): Station {
  const g = new THREE.Group()
  scene.add(g)
  const b = new Batch(g)
  // the shell, with the side towards the viewer cut away (25 degrees below the axis to 82 above)
  const from = THREE.MathUtils.degToRad(27)
  const sweep = THREE.MathUtils.degToRad(360 - 109)
  const dish = (R: number, depth: number, x0: number): [number, number][] => Array.from({ length: 15 }, (_, i) => {
    const a = (i / 14) * (Math.PI / 2)
    return [Math.max(0.0001, R * Math.cos(a)), x0 + depth * Math.sin(a)]
  })
  const ro = VR + 0.09
  const shell = turned([[VR, 0], ...dish(VR, 0.5, VL), ...dish(ro, 0.59, VL).reverse(), [ro, 0]], from, sweep)
  b.put(m.shell, shell.body, VX, VY, 0)
  for (const f of shell.faces) b.put(m.cut, f, VX, VY, 0)
  const ring = turned([[ro - 0.02, -0.012], [ro + 0.12, -0.012], [ro + 0.12, 0.2], [ro - 0.02, 0.2]], from, sweep)
  b.put(m.green, ring.body, VX, VY, 0)
  for (const f of ring.faces) b.put(m.cut, f, VX - 0.001, VY, 0)
  const kept = (a: number) => a > THREE.MathUtils.degToRad(86) && a < THREE.MathUtils.degToRad(330)
  b.put(m.steel, bolts(40, ro + 0.06, 0.026, 0.05, kept), VX + 0.22, VY, 0)
  for (const x of [1.55, 3.1]) {
    const band = turned([[ro, x], [ro + 0.035, x], [ro + 0.035, x + 0.09], [ro, x + 0.09]], from, sweep)
    b.put(m.steel, band.body, VX, VY, 0)
    for (const f of band.faces) b.put(m.cut, f, VX, VY, 0)
  }
  // saddles
  for (const x of [0.95, 3.75]) {
    const s = new THREE.Shape()
    s.moveTo(-0.95, 0)
    s.lineTo(0.95, 0)
    s.lineTo(0.88, VY - Math.sqrt(ro * ro - 0.88 * 0.88))
    s.absarc(0, VY, ro, -Math.acos(0.88 / ro), -Math.PI + Math.acos(0.88 / ro), true)
    s.closePath()
    b.put(m.dark, new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false, curveSegments: 40 }).rotateY(Math.PI / 2), VX + x - 0.1, 0, 0)
    b.put(m.dark, box(0.42, 0.04, 2.1), VX + x, 0.02, 0)
  }
  // rails, inside the vessel and on the loading bridge
  const RY = 0.86
  for (const z of [-0.45, 0.45]) {
    b.put(m.steel, box(VL + 3.1, 0.06, 0.05), VX - 3 + (VL + 3.1) / 2, RY, z)
    for (const x of [-2.9, -1.7, -0.5]) b.put(m.paint, box(0.08, RY - 0.03, 0.08), VX + x, (RY - 0.03) / 2, z).put(m.dark, box(0.18, 0.025, 0.18), VX + x, 0.0125, z)
    for (const x of [0.6, 2.1, 3.6]) b.put(m.dark, box(0.08, 0.12, 0.06), VX + x, RY - 0.08, z)
  }
  // pipework, safety valve and gauge on top
  b.put(m.steel, pipe([[VX + 2.3, VY + ro - 0.02, -0.35], [VX + 2.3, VY + ro + 0.4, -0.35], [VX + 3.5, VY + ro + 0.4, -0.35], [VX + 3.5, VY + ro + 0.4, -1.55], [VX + 3.5, 0.02, -1.55]], 0.055))
  b.put(m.steel, cyl(0.11, 0.05, 'y', 28), VX + 2.3, VY + ro - 0.01, -0.35).put(m.green, box(0.2, 0.2, 0.2, 0.04), VX + 2.9, VY + ro + 0.4, -0.35)
  b.put(m.amber, new THREE.TorusGeometry(0.12, 0.016, 10, 36).rotateX(Math.PI / 2), VX + 2.9, VY + ro + 0.58, -0.35).put(m.steel, cyl(0.018, 0.12, 'y', 12), VX + 2.9, VY + ro + 0.53, -0.35)
  b.put(m.steel, cyl(0.03, 0.26, 'y', 16), VX + 1, VY + ro + 0.1, -0.2)
  b.put(m.dark, cyl(0.17, 0.09, 'z', 48), VX + 1, VY + ro + 0.38, -0.2).put(m.white, cyl(0.15, 0.01, 'z', 48), VX + 1, VY + ro + 0.38, -0.151)
  for (let i = 0; i < 9; i++) {
    const a = THREE.MathUtils.degToRad(220 - i * 32.5)
    b.put(m.dark, new THREE.BoxGeometry(0.028, 0.007, 0.004).rotateZ(a), VX + 1 + 0.12 * Math.cos(a), VY + ro + 0.38 + 0.12 * Math.sin(a), -0.145)
  }
  // fan motor behind the dished end
  b.put(m.steel, cyl(0.07, 0.5, 'x', 24), VX + VL + 0.62, VY, 0).put(m.dark, cyl(0.24, 0.55, 'x', 40), VX + VL + 1.1, VY, 0)
  for (let i = 0; i < 9; i++) b.put(m.dark, cyl(0.265, 0.02, 'x', 40), VX + VL + 0.88 + i * 0.055, VY, 0)
  b.put(m.dark, box(0.5, VY - 0.22, 0.3), VX + VL + 1.1, (VY - 0.22) / 2, 0)
  // the baffle the air returns behind
  b.put(m.steel, turned([[0.62, VL - 0.12], [VR - 0.12, VL - 0.12], [VR - 0.12, VL - 0.09], [0.62, VL - 0.09]], from, sweep).body, VX, VY, 0)
  b.done()

  // heaters: loops of tube along the far wall
  const hot = new THREE.MeshPhysicalMaterial({ color: 0x5b3a2c, roughness: 0.5, metalness: 0.6, emissive: HEAT, emissiveIntensity: 0 })
  const loops: V3[] = []
  for (let i = 0; i < 9; i++) {
    const a = THREE.MathUtils.degToRad(108 + i * 9)
    const p = (x: number): V3 => [VX + x, VY + (VR - 0.1) * Math.sin(a), (VR - 0.1) * Math.cos(a)]
    loops.push(...(i % 2 ? [p(4), p(0.5)] : [p(0.5), p(4)]))
  }
  const heater = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loops.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.02), 700, 0.026, 8), hot)
  g.add(heater)
  const glow = new THREE.PointLight(HEAT, 0, 7, 1.6)
  glow.position.set(VX + 2.2, VY + 0.35, 0.5)
  g.add(glow)

  const fan = new THREE.Group()
  const fb = new Batch(fan)
  fb.put(m.steel, cyl(0.1, 0.16, 'x', 28))
  for (let i = 0; i < 6; i++) fb.put(m.steel, new THREE.BoxGeometry(0.012, 0.42, 0.17).rotateY(0.6).translate(0, 0.29, 0).rotateX((i / 6) * TAU))
  fb.done()
  fan.position.set(VX + VL + 0.1, VY, 0)
  g.add(fan)

  // the door, hinged on the far side, with its locking ring
  const door = new THREE.Group()
  door.position.set(VX - 0.02, VY, -(ro + 0.12))
  const leaf = new THREE.Group()
  leaf.position.z = ro + 0.12
  const db = new Batch(leaf)
  db.put(m.shell, turned([[0.0001, -0.34], ...dish(ro - 0.02, 0.3, 0).map(([r, x]): [number, number] => [r, -x - 0.04]).reverse(), [ro + 0.1, -0.04], [ro + 0.1, 0], [0.0001, 0]]).body)
  db.put(m.rubber, new THREE.TorusGeometry(VR + 0.045, 0.02, 10, 90).rotateY(Math.PI / 2), 0, 0, 0)
  db.put(m.steel, turned([[0.5, 0], [0.54, 0], [0.54, 0.03], [0.5, 0.03]]).body).put(m.steel, turned([[0.98, 0], [1.02, 0], [1.02, 0.03], [0.98, 0.03]]).body)
  for (let i = 0; i < 8; i++) db.put(m.steel, box(0.03, 0.44, 0.04).translate(0.012, 0.76, 0).rotateX((i / 8) * TAU))
  db.put(m.steel, cyl(0.06, 0.5, 'y', 20), -0.08, 0, -(ro + 0.1))
  db.put(m.amber, new THREE.TorusGeometry(0.2, 0.02, 10, 44).rotateY(Math.PI / 2), -0.46, 0, 0).put(m.steel, cyl(0.035, 0.16, 'x', 16), -0.4, 0, 0)
  for (let i = 0; i < 3; i++) db.put(m.amber, cyl(0.013, 0.4, 'y', 10).rotateX((i / 3) * Math.PI), -0.46, 0, 0)
  db.done()
  door.add(leaf)
  const lock = new THREE.Group()
  lock.position.set(-0.1, 0, 0)
  const lugs = new Batch(lock)
  lugs.put(m.steel, turned([[ro + 0.04, 0], [ro + 0.15, 0], [ro + 0.15, 0.09], [ro + 0.04, 0.09]]).body)
  for (let i = 0; i < 16; i++) lugs.put(m.steel, box(0.12, 0.09, 0.16).translate(0.04, ro + 0.17, 0).rotateX((i / 16) * TAU))
  lugs.done()
  leaf.add(lock)
  g.add(door)

  // the rack: five pressed panels standing on edge
  const rack = new THREE.Group()
  const kb = new Batch(rack)
  const PH = 1.18
  const base = RY + 0.17
  kb.put(m.green, box(2.56, 0.07, 0.1), 0, base - 0.05, -0.45).put(m.green, box(2.56, 0.07, 0.1), 0, base - 0.05, 0.45)
  for (const x of [-1.2, 0, 1.2]) kb.put(m.green, box(0.08, 0.06, 1.42), x, base - 0.02, 0)
  for (const x of [-1.27, 1.27]) {
    for (const z of [-0.7, 0.7]) kb.put(m.green, box(0.05, 0.82, 0.05), x, base + 0.4, z)
    for (const y of [0.3, 0.78]) kb.put(m.green, box(0.04, 0.04, 1.42), x, base + y, 0)
  }
  for (const x of [-0.95, 0.95]) for (const z of [-0.45, 0.45]) kb.put(m.steel, cyl(0.06, 0.05, 'z', 28), x, RY + 0.09, z)
  kb.done()
  const cloudy = filmMaterial(0.6)
  for (const z of [-0.56, -0.28, 0, 0.28, 0.56]) {
    const p = new THREE.Group()
    p.rotation.x = Math.PI / 2
    p.position.set(0, base + 0.02 + PH / 2, z)
    for (const y of [-0.03, 0.03]) {
      const q = pane(m, L, PH, 0.032)
      q.position.y = y
      p.add(q)
    }
    const f = new THREE.Mesh(new THREE.BoxGeometry(L - 0.01, 0.026, PH - 0.01), cloudy)
    f.renderOrder = 2
    p.add(f)
    rack.add(p)
  }
  g.add(rack)

  const needle = new THREE.Group()
  needle.position.set(VX + 1, VY + ro + 0.38, -0.138)
  needle.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.006).translate(0.04, 0, 0), m.amber))
  g.add(needle)

  // air: out along the top, round the door, back between the panels to the fan
  const N = 64
  const rand = rng(23)
  const lanes = Array.from({ length: N }, () => ({ z: (rand() - 0.5) * 1.5, p: rand(), v: 0.8 + rand() * 0.5, j: rand() }))
  const streaks = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0035, 0.3, 3, 6).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd9b8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), N)
  streaks.frustumCulled = false
  streaks.renderOrder = 5
  g.add(streaks)
  const o = new THREE.Object3D()

  const D = DURATIONS[2]

  return {
    update(t) {
      const u = t / D
      const inside = ss(0.01, 0.12, u) * (1 - ss(0.89, 1, u))
      const x = lerp(VX - 1.62, VX + 2.02, inside)
      rack.position.x = x
      const shut = ss(0.115, 0.175, u) * (1 - ss(0.845, 0.9, u))
      door.rotation.y = -(1 - shut) * 1.95
      lock.rotation.x = (ss(0.175, 0.2, u) - ss(0.83, 0.845, u)) * (TAU / 32)
      const h = heat(u)
      const p = pressure(u)
      hot.emissiveIntensity = h * 3.2
      glow.intensity = h * 9
      cloudy.opacity = lerp(0.6, 0.035, ss(0.4, 0.6, u))
      needle.rotation.z = THREE.MathUtils.degToRad(220 - 230 * p)
      fan.rotation.x = -t * 7 * ss(0.19, 0.25, u)
      const wind = ss(0.2, 0.3, u) * (1 - ss(0.76, 0.82, u))
      ;(streaks.material as THREE.MeshBasicMaterial).opacity = wind * lerp(0.2, 0.5, h)
      streaks.visible = wind > 0.01
      if (streaks.visible) lanes.forEach((q, i) => {
        const s = (q.p + t * 0.16 * q.v) % 1
        const up = Math.sqrt(1 - (q.z / 1.05) ** 2) * (VR - 0.12)
        const y0 = up - q.j * 0.1
        const y1 = -0.2 + q.j * 0.75
        if (s < 0.42) o.position.set(lerp(VL - 0.3, 0.35, s / 0.42), y0, q.z), o.rotation.set(0, 0, 0)
        else if (s < 0.54) {
          const a = ((s - 0.42) / 0.12) * Math.PI
          o.position.set(0.35 - Math.sin(a) * 0.22, lerp(y0, y1, (1 - Math.cos(a)) / 2), q.z)
          o.rotation.set(0, 0, a)
        } else o.position.set(lerp(0.35, VL - 0.2, (s - 0.54) / 0.46), y1, Math.round(q.z / 0.28) * 0.28 + 0.14), o.rotation.set(0, 0, 0)
        o.scale.setScalar(s > 0.38 && s < 0.58 ? 0.35 : 1)
        o.position.x += VX
        o.position.y += VY
        o.updateMatrix()
        streaks.setMatrixAt(i, o.matrix)
      })
      streaks.instanceMatrix.needsUpdate = true
    },
    shot: (t) => {
      const u = t / D
      const close = ss(0.3, 0.46, u) * (1 - ss(0.66, 0.84, u))
      return { at: [lerp(lerp(VX + 0.9, VX + 1.6, ss(0, 0.2, u)), VX + 2.1, close), lerp(1.6, 1.62, close), 0], w: lerp(8.2, 5, close), h: lerp(3.9, 2.9, close), az: lerp(lerp(-34, -26, ss(0, 0.3, u)), -10, close) + 6 * lin(0.84, 1, u), el: lerp(15, 9, close) }
    },
    tags: [
      { text: 'Pressed panels', at: () => [rack.position.x - 0.6, base + PH, 0.56], from: 0.4, to: 3, up: 60 },
      { text: 'Heaters', at: () => [VX + 1.1, VY + 0.55, -0.88], from: 4, to: 6.4, up: 66 },
      { text: 'Fan', at: () => [VX + VL + 0.05, VY + 0.35, 0.2], from: 4.4, to: 6.6, up: 74 },
      { text: 'Turning clear', at: () => [VX + 2.4, base + PH * 0.8, 0.56], from: 7, to: 10, up: 72 },
    ],
  }
}

const DX = 20.6
function breakTest(scene: THREE.Scene, m: Mats): Station {
  const g = new THREE.Group()
  g.position.x = DX
  scene.add(g)
  const PW = 2.3
  const PH = 1.7
  const CY = 1.42
  const b = new Batch(g)
  // a steel frame that holds the panel on four sides
  for (const s of [-1, 1]) {
    b.put(m.green, box(0.14, 2.45, 0.22), s * (PW / 2 + 0.06), 1.225, 0).put(m.dark, box(0.3, 0.035, 1.3), s * (PW / 2 + 0.06), 0.017, 0)
    b.put(m.green, pipe([[s * (PW / 2 + 0.06), 1.3, -0.08], [s * (PW / 2 + 0.06), 0.05, -0.58]], 0.035))
    b.put(m.steel, box(0.05, PH, 0.17, 0.006), s * (PW / 2 - 0.025), CY, 0)
  }
  b.put(m.green, box(PW + 0.26, 0.14, 0.22), 0, CY + PH / 2 + 0.06, 0).put(m.green, box(PW + 0.26, 0.14, 0.22), 0, CY - PH / 2 - 0.06, 0)
  for (const s of [-1, 1]) b.put(m.steel, box(PW, 0.05, 0.17, 0.006), 0, CY + s * (PH / 2 - 0.025), 0)
  for (const x of [-0.9, -0.3, 0.3, 0.9]) for (const s of [-1, 1]) b.put(m.steel, cyl(0.02, 0.02, 'z', 6), x, CY + s * (PH / 2 + 0.06), 0.115)
  // the arm the ball hangs from
  const BR = 0.115
  const half = 0.055
  const pz = half + BR
  const py = 3.05
  b.put(m.green, box(0.12, 0.75, 0.12), 0, CY + PH / 2 + 0.45, 0).put(m.green, box(0.1, 0.1, 0.42), 0, py, 0.1).put(m.steel, cyl(0.03, 0.16, 'x', 20), 0, py, pz)
  b.done()

  // glass, interlayer and cracks share one bend, as morph targets
  const HX = 0
  const HY = 0.06
  const bend = (geo: THREE.BufferGeometry) => {
    const p = geo.attributes.position
    const d = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i)
      const hold = Math.max(0, 1 - (x / (PW / 2)) ** 2) * Math.max(0, 1 - (y / (PH / 2)) ** 2)
      d[i * 3 + 2] = -hold * Math.exp(-((x - HX) ** 2 + (y - HY) ** 2) * 1.6)
    }
    geo.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3)]
    geo.morphTargetsRelative = true
    return geo
  }
  const bent: THREE.Mesh[] = []
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], z: number, order: number) => {
    const mesh = new THREE.Mesh(bend(geo), mat)
    mesh.position.set(0, CY, z)
    mesh.renderOrder = order
    g.add(mesh)
    bent.push(mesh)
    return mesh
  }
  const T = 0.042
  const slab = (t: number) => new THREE.BoxGeometry(PW - 0.04, PH - 0.04, t, 30, 22, 1)
  const glass = [m.edge, m.edge, m.edge, m.edge, m.face, m.face]
  add(slab(T), glass, -0.034, 3)
  add(slab(0.026), filmMaterial(0.05), 0, 2)
  add(slab(T), glass, 0.034, 3).castShadow = true

  /** One pane's break: rays from the blow, rings between them, and a glint on some of the pieces. */
  function cracks(seed: number, z: number) {
    const r = rng(seed)
    const rays = 26
    const rings = [0.03, 0.065, 0.11, 0.17, 0.26, 0.38, 0.54, 0.76, 1.05, 1.5]
    const hx = PW / 2 - 0.05, hy = PH / 2 - 0.05
    const P: [number, number][][] = Array.from({ length: rays }, (_, i) => {
      const a0 = ((i + (r() - 0.5) * 0.55) / rays) * TAU
      return rings.map((R, j) => {
        const a = a0 + (r() - 0.5) * 0.05 * (1 + j * 0.25)
        const rr = R * (0.86 + r() * 0.28)
        return [clamp(HX + rr * Math.cos(a), -hx, hx), clamp(HY + rr * Math.sin(a), -hy, hy)]
      })
    })
    type Seg = { d: number; v: number[]; n: number }
    const lines: Seg[] = []
    const bits: (Seg & { a: number })[] = []
    const line = (p: [number, number], q: [number, number], w: number) => {
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy)
      if (l < 0.004) return
      const nx = (-dy / l) * w, ny = (dx / l) * w
      const v = [p[0] + nx, p[1] + ny, 0, p[0] - nx, p[1] - ny, 0, q[0] + nx, q[1] + ny, 0, q[0] + nx, q[1] + ny, 0, p[0] - nx, p[1] - ny, 0, q[0] - nx, q[1] - ny, 0]
      lines.push({ d: Math.hypot(p[0] - HX, p[1] - HY), v, n: 6 })
    }
    for (let i = 0; i < rays; i++) {
      const k = (i + 1) % rays
      line([HX, HY], P[i][0], 0.0032)
      const stop = r() < 0.3 ? 6 : rings.length - 1 // some rays die out before the edge
      for (let j = 0; j < rings.length - 1; j++) {
        if (j < stop) line(P[i][j], P[i][j + 1], 0.0034 - j * 0.0002)
        if (r() < 0.92 - j * 0.07) line(P[i][j], P[k][j], 0.0026 - j * 0.0001)
        const [a, b2, c, d] = [P[i][j], P[i][j + 1], P[k][j + 1], P[k][j]]
        bits.push({ d: rings[j], n: 6, a: r() ** 3 * (j < 3 ? 0.55 : 0.3), v: [a[0], a[1], 0, b2[0], b2[1], 0, c[0], c[1], 0, a[0], a[1], 0, c[0], c[1], 0, d[0], d[1], 0] })
      }
    }
    const build = (list: Seg[], mat: THREE.Material, order: number, alpha?: (s: Seg) => number) => {
      list.sort((p, q) => p.d - q.d)
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap((s) => s.v), 3))
      if (alpha) geo.setAttribute('color', new THREE.Float32BufferAttribute(list.flatMap((s) => Array.from({ length: s.n }, () => [1, 1, 1, alpha(s)]).flat()), 4))
      const mesh = add(geo, mat, z, order)
      mesh.frustumCulled = false
      return { mesh, ends: list.map((s) => s.d) }
    }
    const white = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial({ color: 0xeef7f2, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o })
    return [build(lines, white({ opacity: z > 0 ? 0.92 : 0.5 }), 5), build(bits, white({ vertexColors: true, opacity: 0.8 }), 4, (s) => (s as (typeof bits)[number]).a)]
  }
  const web = [...cracks(4021, 0.057), ...cracks(977, -0.012)]

  const swing = new THREE.Group()
  swing.position.set(0, py, pz)
  const len = py - (CY + HY)
  const sb = new Batch(swing)
  sb.put(m.steel, cyl(0.007, len - BR, 'y', 8), 0, -(len - BR) / 2, 0).put(m.chrome, new THREE.SphereGeometry(BR, 48, 32), 0, -len, 0).put(m.dark, cyl(0.022, 0.05, 'y', 16), 0, -len + BR + 0.01, 0)
  sb.done()
  g.add(swing)

  const HOLD = 1.1 // released
  const wv = Math.sqrt(9.81 / len) // a real pendulum of this length
  const HIT = HOLD + Math.PI / 2 / wv
  const A0 = 1.02
  const REST = 0.42 // how much of its speed the ball keeps
  return {
    update(t) {
      let a: number
      if (t < HIT) a = -A0 * Math.cos(wv * Math.max(0, t - HOLD))
      else {
        const s = ((t - HIT) * wv) / Math.PI
        a = -A0 * REST ** (Math.floor(s) + 1) * Math.sin((s % 1) * Math.PI)
      }
      swing.rotation.x = a
      const s = t - HIT
      const front = s < 0 ? -1 : 0.05 + 2.1 * ss(0, 0.5, s) // slowed down: a real crack is far too fast to see
      for (const { mesh, ends } of web) {
        mesh.visible = s >= 0
        let n = ends.findIndex((d) => d > front)
        if (n < 0) n = ends.length
        mesh.geometry.setDrawRange(0, n * 6)
      }
      const flex = s < 0 ? 0 : 0.045 + 0.1 * Math.exp(-3.2 * s) * Math.cos(15 * s)
      for (const mesh of bent) mesh.morphTargetInfluences![0] = flex
    },
    shot: (t) => {
      const near = ss(HIT + 0.2, HIT + 3.4, t)
      return { at: [0.05 * near + DX, lerp(1.62, 1.5, near), lerp(0.35, 0, near)], w: lerp(4.4, 2.9, near), h: lerp(3.4, 2.15, near), az: lerp(lerp(52, 44, ss(0, HIT, t)), 27, near) - 6 * lin(5, 8.4, t), el: lerp(9, 6, near) }
    },
    tags: [
      { text: 'Finished panel', at: () => [DX - 0.65, CY + 0.35, 0.06], from: 0.3, to: HIT, up: 60 },
      { text: 'Cracked, still in one piece', at: () => [DX - 0.72, CY + 0.42, 0.06], from: HIT + 1.4, to: 8, up: 74 },
    ],
  }
}

// ---------------------------------------------------------------- the line

export const start: StartStage = (...args) => runStage({
  name: 'line',
  fog: 0x1c3833,
  durations: DURATIONS,
  stills: [2.3, 2.9, 7.4, 5],
  build(scene, m) {
    for (const [n, x, w, d] of [['1', 0.2, 5.6, 3.6], ['2', 5.3, 4.4, 3.6], ['3', 12.55, 9.4, 4.4], ['4', DX, 4.2, 3.6]] as const) {
      const f = floorDrawing(n, w, d)
      f.position.x = x
      scene.add(f)
    }
    return [layUp(scene, m), press(scene, m), autoclave(scene, m), breakTest(scene, m)]
  },
}, ...args)
