import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { reducedMotion } from '../lib/motion'

// What the site's 3D scenes share (laminating-line.ts, glazing-unit.ts, switch-room.ts, auto-door.ts, shopfront.ts, dressing-room.ts, matrix-models.ts): small geometry helpers, the materials, the
// studio light, and runStage, which runs a list of stations: camera, labels, steps, dragging, pausing off screen.
// Made with the /machine skill's method: real proportions, closed solids with painted section faces, metal and glass
// lit by a studio environment. Materials and studio follow the skill's kit (MIT, (c) 2026 Air Supply Technologies Inc.).
// Units are metres, y is up, the viewer is on the +z side. Every pose is a pure function of (step, seconds).

export const HEAT = 0xe08a5b
export const TAU = Math.PI * 2

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** 0 to 1 between a and b, eased at both ends. */
export const ss = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const lin = (a: number, b: number, x: number) => clamp((x - a) / (b - a))
/** Seeded random, so the cracks and bubbles are the same on every visit. */
export const rng = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647

export type V3 = [number, number, number]

// ---------------------------------------------------------------- geometry

export const box = (w: number, h: number, d: number, r = 0.015) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1))
export const cyl = (r: number, len: number, axis: 'x' | 'y' | 'z' = 'y', seg = 40, r2 = r) => {
  const g = new THREE.CylinderGeometry(r2, r, len, seg)
  return axis === 'x' ? g.rotateZ(-Math.PI / 2) : axis === 'z' ? g.rotateX(Math.PI / 2) : g
}
export const pipe = (pts: V3[], r: number, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.12), pts.length * 14, r, 12, closed)

/** A closed profile of [radius, x] turned about the x axis over part of a turn; the cut faces are returned apart. */
export function turned(profile: [number, number][], from = 0, sweep = TAU) {
  const pts = [...profile, profile[0]].map(([r, x]) => new THREE.Vector2(r, x))
  const body = toCreasedNormals(new THREE.LatheGeometry(pts, 96, from, sweep), 0.6).rotateZ(-Math.PI / 2)
  const faces = [from, from + sweep].map((phi) =>
    new THREE.ShapeGeometry(new THREE.Shape(pts.slice(0, -1))).rotateY(phi - Math.PI / 2).rotateZ(-Math.PI / 2))
  return { body, faces }
}

/** Bolt heads on a circle about the x axis. */
export const bolts = (n: number, R: number, r: number, h: number, keep = (_: number) => true) =>
  mergeGeometries(Array.from({ length: n }, (_, i) => (i / n) * TAU).filter(keep).map((a) => cyl(r, h, 'x', 6).translate(0, R * Math.sin(a), R * Math.cos(a))))

/** Collects still parts by material and draws each material once. */
export class Batch {
  private map = new Map<THREE.Material, THREE.BufferGeometry[]>()
  constructor(private into: THREE.Object3D) {}
  put(m: THREE.Material, g: THREE.BufferGeometry, ...at: number[]) {
    const [x = 0, y = 0, z = 0] = at
    const flat = (g.index ? g.toNonIndexed() : g).translate(x, y, z)
    this.map.set(m, [...(this.map.get(m) ?? []), flat])
    return this
  }
  done() {
    for (const [m, list] of this.map) {
      const mesh = new THREE.Mesh(mergeGeometries(list), m)
      mesh.castShadow = mesh.receiveShadow = true
      this.into.add(mesh)
    }
    return this.into
  }
}

// ---------------------------------------------------------------- materials

/** Clear glass without a transmission pass: a faint tint whose reflections stay solid, so it is cheap on phones. */
export function glassMaterial(o: THREE.MeshPhysicalMaterialParameters) {
  const m = new THREE.MeshPhysicalMaterial({ metalness: 0, roughness: 0.05, transparent: true, depthWrite: false, envMapIntensity: 1.5, ...o })
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = clamp( diffuseColor.a + dot( totalSpecular, vec3( 0.4 ) ), 0.0, 1.0 );\n#include <opaque_fragment>')
  }
  return m
}

export function materials() {
  const std = (color: number, roughness: number, metalness = 0, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...o })
  return {
    paint: std(0xd9d8d0, 0.38, 0, { clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    green: std(0x7ba89b, 0.42, 0, { clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    dark: std(0x4a5556, 0.5, 0.25),
    steel: std(0xb9bdbd, 0.28, 1),
    chrome: std(0xdadddd, 0.1, 1),
    rubber: std(0x343a3a, 0.62, 0, { sheen: 0.4 }),
    amber: std(0xc79a4b, 0.36, 0.2, { clearcoat: 0.5 }),
    cut: std(0xc98a55, 0.6, 0, { side: THREE.DoubleSide }),
    shell: std(0xd9d8d0, 0.36, 0, { side: THREE.DoubleSide, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    face: glassMaterial({ color: 0xbfe3d6, opacity: 0.07 }),
    edge: glassMaterial({ color: 0x5fb79c, opacity: 0.86, roughness: 0.18, emissive: 0x1d5a4a, emissiveIntensity: 0.55 }),
    white: std(0xf0efe9, 0.6),
  }
}
export type Mats = ReturnType<typeof materials>

/** A softbox studio for the reflections: one big top light, a warm key, two cool rims, dark flags between them. */
export function studio(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: 0x16302b, side: THREE.BackSide })))
  const light = (w: number, h: number, at: V3, k: number, tint: V3 = [1, 1, 1]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...tint).multiplyScalar(k), side: THREE.DoubleSide }))
    p.position.set(...at)
    p.lookAt(0, 0, 0)
    s.add(p)
  }
  light(16, 10, [0, 14, 2], 3)
  light(4, 14, [-12, 4, 8], 3.2, [1, 0.94, 0.86])
  light(2.2, 14, [13, 5, -6], 7, [0.86, 1, 0.95])
  light(2.2, 14, [-11, 5, -9], 4)
  light(9, 3, [6, 1.5, 12], 1.4)
  light(5, 16, [12, 4, 7], 0.02)
  const pm = new THREE.PMREMGenerator(renderer)
  const map = pm.fromScene(s, 0.03).texture
  pm.dispose()
  s.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  return map
}

/** The two lights every scene has: a warm key with shadows, over `reach` metres each way, and a cool rim. */
export function suns(scene: THREE.Scene, map: number, reach: number) {
  const key = new THREE.DirectionalLight(0xfff1df, 2.1)
  key.castShadow = true
  key.shadow.mapSize.setScalar(map)
  key.shadow.radius = 5
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 20 })
  const rim = new THREE.DirectionalLight(0xbfe6d8, 1.1)
  scene.add(key, key.target, rim, rim.target)
  return { key, rim }
}

/** Frees what a scene holds on the graphics card, its environment apart. */
export const release = (scene: THREE.Scene) => scene.traverse((o) => {
  if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return
  o.geometry.dispose()
  for (const mat of [o.material].flat() as THREE.Material[]) {
    ;(mat as THREE.MeshPhysicalMaterial).map?.dispose()
    ;(mat as THREE.MeshPhysicalMaterial).envMap?.dispose()
    mat.dispose()
  }
})

/** The flat drawing under each station: hairlines, a centre line and the step number. */
export function floorDrawing(n: string, w: number, d: number, color = '#9cc9ba') {
  const c = document.createElement('canvas')
  const k = 1280 / w
  c.width = 1280
  c.height = Math.round(d * k)
  const g = c.getContext('2d')!
  g.strokeStyle = g.fillStyle = color
  g.lineWidth = 2.5
  g.strokeRect(20, 20, c.width - 40, c.height - 40)
  g.globalAlpha = 0.5
  g.lineWidth = 1.5
  for (let x = k; x < c.width - 20; x += k) g.strokeRect(x, 20, 0.01, 16), g.strokeRect(x, c.height - 36, 0.01, 16)
  g.setLineDash([34, 10, 6, 10])
  g.beginPath()
  g.moveTo(0, c.height / 2)
  g.lineTo(c.width, c.height / 2)
  g.stroke()
  g.globalAlpha = 1
  g.font = `300 ${Math.round(k * 0.62)}px Geist, sans-serif`
  g.fillText(n, 20 + k * 0.16, c.height - 20 - k * 0.2)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.7, depthWrite: false }))
  m.position.y = 0.004
  return m
}

// ---------------------------------------------------------------- stations

export type Anchor = () => V3
export type Tag = { text: string; at: Anchor; from: number; to: number; up: number }
export type Shot = { at: V3; w: number; h: number; az: number; el: number }
export type Station = { update(t: number, running: boolean): void; shot(t: number): Shot; tags: Tag[] }

// ---------------------------------------------------------------- the stage

export type Stage3D = { go(step: number): void; dispose(): void }
export type StageEvents = {
  /** A step has started. */
  step(i: number): void
  /** Every frame: the step and its progress, 0 to 1. */
  frame(i: number, u: number): void
}
export type StageSpec = {
  /** For the checks in development: `__stage.<name>(step, seconds)` holds that moment. */
  name: string
  /** The section's background, so distance fades into the page. */
  fog: number
  /** Seconds per step, and the moment each step is shown at when nothing may move (reduced motion). */
  durations: number[]
  stills: number[]
  /** Height of the floor that catches the shadows. */
  floor?: number
  /** How dark the shadows on it are; less on a light section. */
  shadow?: number
  /** A chosen step stays at its end instead of repeating: for a switch, where a step is a state. */
  hold?: boolean
  /** The steps are one story in one place: the camera travels on to the next step, and any other jump is a short fade. */
  story?: boolean
  build(scene: THREE.Scene, m: Mats, renderer: THREE.WebGLRenderer): Station[]
}
export type StartStage = (canvas: HTMLCanvasElement, tagLayer: HTMLElement, on: StageEvents, startAt?: number) => Promise<Stage3D>

/** Runs a scene of stations in `canvas`, with its labels in `tagLayer`. Rejects if the browser has no WebGL. */
export async function runStage(spec: StageSpec, canvas: HTMLCanvasElement, tagLayer: HTMLElement, on: StageEvents, startAt = 0): Promise<Stage3D> {
  const phone = innerWidth < 700
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.transmissionResolutionScale = 0.5 // only frosted glass uses it, and that is blurred anyway
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(spec.fog, 14, 30)
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.85
  const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 60)

  const { key, rim } = suns(scene, phone ? 1024 : 2048, 5)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 30).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x07110f, opacity: spec.shadow ?? 0.55 }))
  ground.position.set(10, spec.floor ?? 0, 0)
  ground.receiveShadow = true
  scene.add(ground)

  await new Promise((go) => setTimeout(go)) // the page gets a turn between the two long jobs, the studio and the scene
  const m = materials()
  const stations = spec.build(scene, m, renderer)
  // The graphics card prepares its programs in the background; drawing straight away would freeze the page for a second
  // or more. Programs depend on the number of lights, so a scene must dim its lights, never hide them.
  let frosted = false
  scene.traverse((o) => (frosted ||= o instanceof THREE.Mesh && [o.material].flat().some((x) => x.transmission > 0)))
  if (frosted) {
    // what is seen through frosted glass is first drawn into a picture of its own, with programs of its own
    const picture = new THREE.WebGLRenderTarget(1, 1)
    renderer.setRenderTarget(picture)
    const done = renderer.compileAsync(scene, camera)
    renderer.setRenderTarget(null)
    await done
    picture.dispose()
  }
  await renderer.compileAsync(scene, camera)

  let width = 1
  let height = 1
  let ratio = Math.min(devicePixelRatio, phone ? 2 : 1.75)
  const measure = () => {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  measure()

  let step = startAt
  let t = 0
  let picked = false
  let from: Shot | null = null // the camera's place when the step changed
  let now: Shot = stations[step].shot(0)
  let turn = 0 // the visitor's own turn of the camera, let go again when the step changes
  let turnTo = 0

  const tags = stations.map((s) => s.tags.map((tag) => {
    const el = document.createElement('span')
    el.className = 'line-tag'
    el.style.setProperty('--up', `${phone ? Math.round(tag.up * 0.6) : tag.up}px`)
    el.append(Object.assign(document.createElement('b'), { textContent: tag.text }))
    tagLayer.append(el)
    return { ...tag, el, w: 0 }
  }))
  const v = new THREE.Vector3()

  function draw() {
    stations[step].update(t, true)
    const want = stations[step].shot(t)
    if (from) {
      const k = ss(0, 1.7, t)
      const a = from
      now = { at: want.at.map((x, i) => lerp(a.at[i], x, k)) as V3, w: lerp(a.w, want.w, k), h: lerp(a.h, want.h, k), az: lerp(a.az, want.az, k), el: lerp(a.el, want.el, k) }
      // once the camera has left them, the other stations go back to their first position
      if (k >= 1) {
        from = null
        stations.forEach((s, i) => i !== step && s.update(0, false))
      }
    } else now = want

    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    // tall screens: let the sides run off a little, so the subject stays large
    const fit = camera.aspect < 1.2 ? 0.88 : 1
    const dist = Math.max(now.h / 2 / tan, (now.w * fit) / 2 / (tan * camera.aspect))
    const az = THREE.MathUtils.degToRad(now.az + turn)
    const el = THREE.MathUtils.degToRad(now.el)
    const [x, y, z] = now.at
    camera.position.set(x + dist * Math.sin(az) * Math.cos(el), y + dist * Math.sin(el), z + dist * Math.cos(az) * Math.cos(el))
    camera.lookAt(x, y, z)
    const fog = scene.fog as THREE.Fog
    fog.near = dist + 3
    fog.far = dist + 13
    key.target.position.set(x, 0.8, 0)
    key.position.set(x - 3.5, 8.5, 5)
    rim.target.position.set(x, 1, 0)
    rim.position.set(x + 5, 4, -6)
    renderer.render(scene, camera)

    camera.updateMatrixWorld()
    tags.forEach((list, i) => list.forEach((tag) => {
      const show = i === step && !from && t > tag.from && t < tag.to
      tag.el.classList.toggle('on', show)
      if (!show) return
      v.set(...tag.at()).project(camera)
      const px = ((v.x + 1) / 2) * width
      tag.w ||= (tag.el.firstElementChild as HTMLElement).offsetWidth
      tag.el.style.transform = `translate(${px.toFixed(1)}px, ${(((1 - v.y) / 2) * height).toFixed(1)}px)`
      // the words slide along their line to stay on the stage
      tag.el.style.setProperty('--dx', `${clamp(-8, 12 - px, width - 12 - tag.w - px).toFixed(1)}px`)
    }))
    on.frame(step, clamp(t / spec.durations[step]))
  }

  function begin(i: number) {
    from = spec.story && i !== step + 1 ? null : { ...now }
    if (i !== step) stations[step].update(t, false)
    step = i
    t = 0
    turnTo = 0
    on.step(i)
  }

  let raf = 0
  let last = 0
  let pace = 0 // the usual time between frames, in seconds
  let seen = false
  const tick = (ms: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (ms - last) / 1000)
    last = ms
    t += dt
    // a slow device gets a slightly softer picture instead of a jerky one; 30 fps is left alone, phones saving power are held there
    pace += (dt - pace) * 0.03
    if (pace > 1 / 28 && ratio > 1) {
      ratio = Math.max(1, ratio * 0.8)
      pace = 0
      measure()
    }
    turn += (turnTo - turn) * (1 - Math.exp(-dt * 7))
    if (t >= spec.durations[step]) {
      if (!picked && stations.length > 1) begin((step + 1) % stations.length)
      else if (!spec.hold) t = 0
    }
    // a step that repeats, or a story that starts again, dips out and in, so the jump isn't seen
    const dipIn = !spec.hold && !from && (picked || spec.story)
    const dipOut = !spec.hold && (picked || (spec.story && step === stations.length - 1))
    canvas.style.opacity = Math.min(1, dipIn ? t / 0.35 : 1, dipOut ? (spec.durations[step] - t) / 0.35 : 1).toFixed(2)
    draw()
  }
  /** Runs only while the stage is on screen and motion is allowed; otherwise shows the step's still. */
  function sync() {
    cancelAnimationFrame(raf)
    raf = 0
    if (reducedMotion()) {
      from = null
      turn = turnTo
      t = spec.stills[step]
      draw()
    } else if (seen) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }

  stations.forEach((s, i) => s.update(0, i === step))
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting
    sync()
  }, { threshold: 0.15 })
  io.observe(canvas)
  const ro = new ResizeObserver(() => {
    measure()
    draw()
  })
  ro.observe(canvas)
  addEventListener('motion-ok', sync)

  // drag sideways to look round the machine; up and down still scrolls the page (touch-action: pan-y)
  let grab: number | null = null
  const down = (e: PointerEvent) => {
    grab = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    if (grab === null) return
    turnTo = clamp(turnTo - (e.clientX - grab) * 0.22, -48, 48)
    grab = e.clientX
    if (!raf) sync()
  }
  const up = () => (grab = null)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  draw()
  // for checks and for making the stills in public/images: hold any moment of any step
  if (import.meta.env.DEV) Object.assign(((window as unknown as { __stage?: object }).__stage ??= {}), { [spec.name]: (i: number, s: number) => {
    io.disconnect()
    cancelAnimationFrame(raf)
    from = null
    stations.forEach((o, k) => k !== i && o.update(0, false))
    step = i
    t = s
    on.step(i)
    canvas.style.opacity = '1'
    draw()
    return renderer.info.render
  } })
  return {
    go(i) {
      picked = true
      begin(i)
      if (reducedMotion()) sync()
    },
    dispose() {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      removeEventListener('motion-ok', sync)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      tagLayer.replaceChildren()
      release(scene)
      scene.environment?.dispose()
      renderer.dispose()
    },
  }
}
