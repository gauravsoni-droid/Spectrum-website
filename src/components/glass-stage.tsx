// Square architectural glass engine inspired by vercel-labs/vgpu (MIT License) optics,
// adapted to a fillet-rounded square glass block on Spectrum's 4-section WebGL stage.
import { type RefObject, useEffect, useRef } from 'react'
import * as THREE from 'three'
import Lenis from 'lenis'
import {
  DESKTOP_OBJECTS,
  MOBILE_OBJECTS,
  OBJECT_CELLS,
  STAGE_COLORS,
  STAGE_THEMES,
  getMetrics,
  smoothstep,
  type AntonMetrics,
  type Metrics,
  type StageId,
  type StageTheme,
} from '../lib/stage-layout'

const HERO_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const HERO_FRAGMENT = `
  uniform sampler2D tA;
  uniform sampler2D tB;
  uniform sampler2D wA;
  uniform sampler2D wB;
  uniform sampler2D oA;
  uniform sampler2D oB;
  uniform vec3 cwA;
  uniform vec3 cwB;
  uniform float pw;
  uniform float wordBaselineUv;
  uniform float wordCapHeightUv;
  varying vec2 vUv;

  void main() {
    float wave = 0.045 * sin(vUv.y * 7.0 + pw * 6.2831853) + 0.025 * sin(vUv.y * 15.0 - pw * 9.0);
    float edge = mix(1.12, -0.12, pw) + wave * smoothstep(0.0, 0.15, pw) * smoothstep(1.0, 0.85, pw);
    float onNew = step(edge, vUv.x);

    float near = exp(-pow((vUv.x - edge) / 0.16, 2.0));
    float s = sin((vUv.y - wordBaselineUv) / max(0.01, wordCapHeightUv) * 6.2831853 + 1.2);
    float bend = 0.07 * near * s * smoothstep(0.0, 0.12, pw) * smoothstep(1.0, 0.88, pw);

    vec2 uvOld = vec2(vUv.x + pw * 0.30 + bend, vUv.y);
    vec2 uvNew = vec2(vUv.x - (1.0 - pw) * 0.22 + bend, vUv.y);

    vec4 base = mix(texture2D(tA, vUv), texture2D(tB, vUv), onNew);

    float mOld = (uvOld.x >= 0.0 && uvOld.x <= 1.0) ? texture2D(wA, uvOld).a : 0.0;
    float mNew = (uvNew.x >= 0.0 && uvNew.x <= 1.0) ? texture2D(wB, uvNew).a : 0.0;

    vec3 col = base.rgb;
    col = mix(col, cwA, mOld * (1.0 - onNew));
    col = mix(col, cwB, mNew * onNew);

    vec4 ov = mix(texture2D(oA, vUv), texture2D(oB, vUv), onNew);
    col = mix(col, ov.rgb, ov.a);

    gl_FragColor = vec4(col, 1.0);
  }
`

const COPY_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const COPY_FRAGMENT = `
  uniform sampler2D tBg;
  varying vec2 vUv;
  vec3 toSRGB(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  }
  void main() {
    vec3 col = texture2D(tBg, vUv).rgb;
    gl_FragColor = vec4(toSRGB(col), 1.0);
  }
`

// Shared GLSL helpers for analytic studio environment + 6-plane square optical glass intersection
const GLASS_COMMON = `
  uniform mat4 uGlassModel;
  uniform mat4 uGlassInvModel;
  uniform mat4 uViewProj;
  uniform float uHalfSize;
  uniform float uHalfDepth;
  uniform float uIor;
  uniform float uF0;
  uniform float uReflectionStrength;
  uniform vec3 uAbsorption;

  float panelMask(vec3 dir, vec3 centerDir, vec2 size, float feather) {
    vec3 f = normalize(centerDir);
    vec3 upRef = abs(f.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 r = normalize(cross(upRef, f));
    vec3 u = cross(f, r);
    float d = dot(dir, f);
    if (d <= 0.05) return 0.0;
    vec2 p = vec2(dot(dir, r), dot(dir, u)) / d;
    vec2 q = abs(p) - size * 0.5;
    float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    return 1.0 - smoothstep(-feather, feather, dist);
  }

  // Analytic studio environment (vgpu softboxes + architectural contrast wall)
  vec3 studioEnv(vec3 dir) {
    vec3 d = normalize(dir);
    float backDark = smoothstep(0.35, -0.85, d.z);
    float floorLift = smoothstep(-0.15, -0.95, d.y);
    vec3 room = mix(vec3(0.06, 0.075, 0.095), vec3(0.015, 0.02, 0.028), backDark);
    room += vec3(0.055, 0.065, 0.08) * floorLift;

    // Back-left soft wall panel
    float p1 = panelMask(d, vec3(-0.82, 0.08, 0.57), vec2(1.35, 1.1), 0.22);
    room += vec3(0.82, 0.86, 0.92) * (0.28 * p1);

    // Lower soft warm fill
    float p2 = panelMask(d, vec3(0.0, -0.707, 0.707), vec2(0.38, 0.62), 0.18);
    room += vec3(1.0, 0.97, 0.91) * (0.35 * p2);

    // Crisp cool right architectural key strip
    float p3 = panelMask(d, vec3(0.612, 0.354, 0.707), vec2(0.50, 0.16), 0.035);
    room += vec3(0.76, 0.88, 1.0) * (14.0 * p3);

    vec3 mapped = room / (1.0 + room);
    return mapped * 1.15;
  }

  float schlick(float cosTheta) {
    return uF0 + (1.0 - uF0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
  }

  vec3 idealNormal(int idx) {
    if (idx == 0) return vec3(1.0, 0.0, 0.0);
    if (idx == 1) return vec3(-1.0, 0.0, 0.0);
    if (idx == 2) return vec3(0.0, 1.0, 0.0);
    if (idx == 3) return vec3(0.0, -1.0, 0.0);
    if (idx == 4) return vec3(0.0, 0.0, 1.0);
    return vec3(0.0, 0.0, -1.0);
  }

  // Intersect ray (local space) with the 6 ideal faces of the square glass slab.
  // Returns vec2(bestT, planeIndex).
  vec2 marchSquareBox(vec3 ro, vec3 rd, int excludeIdx) {
    float bestT = 1e6;
    int bestIdx = -1;

    if (excludeIdx != 0 && rd.x > 1e-5) {
      float t = (uHalfSize - ro.x) / rd.x;
      if (t > 1e-4 && t < bestT) { bestT = t; bestIdx = 0; }
    }
    if (excludeIdx != 1 && rd.x < -1e-5) {
      float t = (-uHalfSize - ro.x) / rd.x;
      if (t > 1e-4 && t < bestT) { bestT = t; bestIdx = 1; }
    }
    if (excludeIdx != 2 && rd.y > 1e-5) {
      float t = (uHalfSize - ro.y) / rd.y;
      if (t > 1e-4 && t < bestT) { bestT = t; bestIdx = 2; }
    }
    if (excludeIdx != 3 && rd.y < -1e-5) {
      float t = (-uHalfSize - ro.y) / rd.y;
      if (t > 1e-4 && t < bestT) { bestT = t; bestIdx = 3; }
    }
    if (excludeIdx != 4 && rd.z > 1e-5) {
      float t = (uHalfDepth - ro.z) / rd.z;
      if (t > 1e-4 && t < bestT) { bestT = t; bestIdx = 4; }
    }
    if (excludeIdx != 5 && rd.z < -1e-5) {
      float t = (-uHalfDepth - ro.z) / rd.z;
      if (t > 1e-4 && t < bestT) { bestT = t; bestIdx = 5; }
    }

    return vec2(bestT, float(bestIdx));
  }
`

const GLASS_VERTEX = `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const GLASS_BACK_FRAGMENT = `
  ${GLASS_COMMON}
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vWorldNormal);
    if (gl_FrontFacing) N = -N; // inward normal for back-face pass

    vec3 ro = (uGlassInvModel * vec4(vWorldPos, 1.0)).xyz;
    vec3 I_world = -V;
    vec3 I_local = normalize((uGlassInvModel * vec4(I_world, 0.0)).xyz);
    vec3 N_local = normalize((uGlassInvModel * vec4(N, 0.0)).xyz);

    float cosI = clamp(dot(-I_local, N_local), 0.0, 1.0);
    float F = schlick(cosI);

    // Follow inner-face reflection inside the glass up to 3 bounces
    vec3 ray = reflect(I_local, N_local);
    vec3 pos = ro;
    int lastIdx = -1;
    vec3 envCol = vec3(0.0);
    float weight = F;
    float totalDist = 0.0;

    for (int b = 0; b < 3; b++) {
      vec2 hit = marchSquareBox(pos, ray, lastIdx);
      int idx = int(hit.y + 0.5);
      if (idx < 0 || hit.x > 1e5) break;
      totalDist += hit.x;
      pos += ray * hit.x;
      vec3 hitN = idealNormal(idx);
      vec3 exitDir = refract(ray, -hitN, uIor);
      if (dot(exitDir, exitDir) > 0.001) {
        vec3 exitWorld = normalize((uGlassModel * vec4(exitDir, 0.0)).xyz);
        float exitCos = clamp(dot(-ray, hitN), 0.0, 1.0);
        float Fexit = schlick(exitCos);
        envCol = studioEnv(exitWorld) * (1.0 - Fexit) * exp(-uAbsorption * totalDist);
        weight = F;
        break;
      }
      ray = reflect(ray, -hitN);
      lastIdx = idx;
    }

    vec3 outLinear = envCol * uReflectionStrength * weight;
    vec3 outSRGB = pow(max(outLinear, vec3(0.0)), vec3(1.0 / 2.2));
    gl_FragColor = vec4(outSRGB, clamp(weight * 0.55, 0.0, 1.0));
  }
`

const GLASS_FRONT_FRAGMENT = `
  ${GLASS_COMMON}
  uniform sampler2D tBg;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  vec3 softShoulder(vec3 c) {
    return min(c, vec3(0.8)) + (max(c - vec3(0.8), vec3(0.0))) / (1.0 + max(c - vec3(0.8), vec3(0.0)));
  }

  void main() {
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vWorldNormal);
    vec3 I = -V;

    float facing = clamp(dot(N, V), 0.0, 1.0);
    float F = schlick(facing);

    // Studio reflection
    vec3 R = reflect(I, N);
    vec3 env = studioEnv(R);

    // Refraction into square glass block in local space
    vec3 ro = (uGlassInvModel * vec4(vWorldPos, 1.0)).xyz;
    vec3 I_local = normalize((uGlassInvModel * vec4(I, 0.0)).xyz);
    vec3 N_local = normalize((uGlassInvModel * vec4(N, 0.0)).xyz);
    vec3 T_local = refract(I_local, N_local, 1.0 / uIor);
    if (dot(T_local, T_local) < 0.001) T_local = reflect(I_local, N_local);

    vec2 hit = marchSquareBox(ro, T_local, -1);
    int exitIdx = int(hit.y + 0.5);
    float dist = (hit.y >= 0.0 && hit.x < 1e5) ? hit.x : uHalfDepth * 2.0;
    vec3 exitLocal = ro + T_local * dist;
    vec3 rayLocal = T_local;

    // If steep bevel ray hits a side wall, bounce once internally for true crystal edge refraction
    if (exitIdx >= 0 && exitIdx < 4) {
      vec3 wallN = idealNormal(exitIdx);
      rayLocal = reflect(T_local, -wallN);
      vec2 hit2 = marchSquareBox(exitLocal, rayLocal, exitIdx);
      if (hit2.y >= 0.0 && hit2.x < 1e5) {
        dist += hit2.x;
        exitLocal += rayLocal * hit2.x;
        exitIdx = int(hit2.y + 0.5);
      }
    }

    vec3 exitN_local = (exitIdx >= 0) ? idealNormal(exitIdx) : vec3(0.0, 0.0, -1.0);
    vec3 exitDir_local = refract(rayLocal, -exitN_local, uIor);
    if (dot(exitDir_local, exitDir_local) < 0.001) exitDir_local = rayLocal;

    vec3 exitWorld = (uGlassModel * vec4(exitLocal, 1.0)).xyz;
    vec3 exitDirWorld = normalize((uGlassModel * vec4(exitDir_local, 0.0)).xyz);

    // Project refracted ray onto the background plane at z = -1100 (clamp grazing angles gently)
    float denom = exitDirWorld.z < -0.25 ? exitDirWorld.z : -0.25;
    float planeDist = (-1100.0 - exitWorld.z) / denom;
    vec3 bgHitWorld = exitWorld + exitDirWorld * max(0.0, planeDist);

    vec4 clip = uViewProj * vec4(bgHitWorld, 1.0);
    vec2 bgUv = clamp((clip.xy / clip.w) * 0.5 + 0.5, vec2(0.001), vec2(0.999));

    vec3 transmitted = texture2D(tBg, bgUv).rgb * exp(-uAbsorption * dist);
    vec3 reflected = env * uReflectionStrength;

    float lum = dot(env, vec3(0.2126, 0.7152, 0.0722));
    float hi = smoothstep(0.5, 0.82, lum) * clamp(uReflectionStrength * 0.4, 0.0, 0.7) * (0.65 + 0.35 * pow(1.0 - facing, 1.5));

    vec3 col = transmitted * (1.0 - F) + reflected * F + vec3(hi);
    col = softShoulder(col);
    col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
    gl_FragColor = vec4(col, 1.0);
  }
`

const easeInCubic = (t: number) => t * t * t
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

function createShadowTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const ctx = c.getContext('2d')!
  ctx.translate(256, 128)
  ctx.scale(1, 0.28)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 240)
  g.addColorStop(0, 'rgba(13, 17, 23, 0.42)')
  g.addColorStop(0.55, 'rgba(13, 17, 23, 0.14)')
  g.addColorStop(1, 'rgba(13, 17, 23, 0)')
  ctx.fillStyle = g
  ctx.fillRect(-256, -512, 512, 1024)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function fitAntonText(ctx: CanvasRenderingContext2D, text: string, targetWidth: number, capRatio: number) {
  ctx.font = '400 100px Anton'
  const w = Math.max(1, ctx.measureText(text).width)
  const fontSize = (100 * targetWidth) / w
  return { fontSize, capHeight: fontSize * capRatio }
}

function drawStarburst(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill: string, textColor: string, label: string, capRatio: number) {
  const pts = 22
  const inner = r * 0.86
  ctx.beginPath()
  for (let i = 0; i < pts * 2; i++) {
    const a = (i * Math.PI) / pts - Math.PI / 2
    const rad = i % 2 === 0 ? r : inner
    const px = cx + Math.cos(a) * rad
    const py = cy + Math.sin(a) * rad
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  const fs = (0.48 * r) / capRatio
  ctx.font = `400 ${fs}px Anton`
  ctx.fillStyle = textColor
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(label, cx, cy + 0.18 * r)
  ctx.textAlign = 'left'
}

function makeHeroLayers(theme: StageTheme, m: Metrics, anton: AntonMetrics, dpr: number) {
  const W = Math.max(1, Math.round(m.vw * dpr))
  const H = Math.max(1, Math.round(m.secH[0] * dpr))
  const scale = m.s * dpr
  const ox = m.ox * dpr
  const oy = m.oy * dpr
  const X = (px: number) => ox + px * scale
  const Y = (px: number) => oy + px * scale
  const Z = (px: number) => px * scale

  const cStatic = document.createElement('canvas')
  cStatic.width = W
  cStatic.height = H
  const sCtx = cStatic.getContext('2d')!
  sCtx.fillStyle = theme.bg
  sCtx.fillRect(0, 0, W, H)
  sCtx.fillStyle = theme.copyColor
  sCtx.textBaseline = 'alphabetic'
  if (m.mobile) {
    sCtx.font = `400 ${Z(17)}px Newsreader`
    sCtx.fillText(theme.lines[0], X(20), Y(436))
    const words = theme.lines[1].split(' ')
    const half = Math.ceil(words.length / 2)
    sCtx.fillText(words.slice(0, half).join(' '), X(20), Y(462))
    sCtx.fillText(words.slice(half).join(' '), X(20), Y(488))
  } else {
    sCtx.font = `400 ${Z(23)}px Newsreader`
    sCtx.fillText(theme.lines[0], X(55), Y(770))
    sCtx.fillText(theme.lines[1], X(55), Y(803))
  }

  const cWord = document.createElement('canvas')
  cWord.width = W
  cWord.height = H
  const wCtx = cWord.getContext('2d')!
  const targetW = m.mobile ? Z(340) : Z(1180)
  const cx = m.mobile ? X(195) : X(725)
  const cy = m.mobile ? Y(290) : Y(453)
  const { fontSize, capHeight } = fitAntonText(wCtx, theme.word, targetW, anton.capRatio)
  wCtx.font = `400 ${fontSize}px Anton`
  wCtx.fillStyle = '#ffffff'
  wCtx.textAlign = 'center'
  wCtx.textBaseline = 'alphabetic'
  const baselinePx = cy + capHeight / 2
  wCtx.fillText(theme.word, cx, baselinePx)

  const cOver = document.createElement('canvas')
  cOver.width = W
  cOver.height = H
  const oCtx = cOver.getContext('2d')!
  const bx = m.mobile ? X(312) : X(137)
  const by = m.mobile ? Y(158) : Y(252)
  const br = m.mobile ? Z(36) : Z(70)
  drawStarburst(oCtx, bx, by, br, theme.badgeFill, theme.badgeText, theme.badgeLabel, anton.capRatio)

  const toTex = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
    t.minFilter = THREE.LinearFilter
    t.magFilter = THREE.LinearFilter
    return t
  }

  return {
    tStatic: toTex(cStatic, true),
    tWord: toTex(cWord, false),
    tOver: toTex(cOver, true),
    wordBaselineUv: 1 - baselinePx / H,
    wordCapHeightUv: capHeight / H,
  }
}

function drawOutlineLines(ctx: CanvasRenderingContext2D, lines: string[], x: number, ys: number[], cap: number, lineW: number, anton: AntonMetrics) {
  const fs = cap / anton.capRatio
  ctx.font = `400 ${fs}px Anton`
  ctx.strokeStyle = STAGE_COLORS.ink
  ctx.lineWidth = lineW
  ctx.lineJoin = 'round'
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  lines.forEach((line, i) => ctx.strokeText(line, x, ys[i] + cap / 2))
}

function makeSectionTexture(sectionIndex: number, m: Metrics, anton: AntonMetrics, dpr: number, facadeImg: HTMLImageElement | null) {
  const W = Math.max(1, Math.round(m.vw * dpr))
  const H = Math.max(1, Math.round(m.secH[sectionIndex] * dpr))
  const scale = m.s * dpr
  const ox = m.ox * dpr
  const oy = m.oy * dpr
  const X = (px: number) => ox + px * scale
  const Y = (px: number) => oy + px * scale
  const Z = (px: number) => px * scale

  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = STAGE_COLORS.stage
  ctx.fillRect(0, 0, W, H)

  if (sectionIndex === 1) {
    if (m.mobile) {
      drawOutlineLines(ctx, ['BUILT TO', 'HOLD', 'HEAT OUT.'], X(20), [Y(58), Y(122), Y(186)], Z(54), 1.4 * dpr * m.s, anton)
      ctx.fillStyle = STAGE_COLORS.ink
      ctx.font = `400 ${Z(15)}px Newsreader`
      ctx.fillText('Toughened, laminated & insulating glass.', X(20), Y(366))
      ctx.fillText('Processed in Assam for Northeast India.', X(20), Y(390))
    } else {
      drawOutlineLines(ctx, ['BUILT TO', 'HOLD', 'HEAT OUT.'], X(55), [Y(222), Y(412), Y(603)], Z(155), 1.7 * dpr * m.s, anton)
      ctx.fillStyle = STAGE_COLORS.ink
      ctx.font = `400 ${Z(23)}px Newsreader`
      ctx.fillText('Toughened, laminated and insulating glass.', X(55), Y(754))
      ctx.fillText('Processed in Assam for quieter, cooler rooms.', X(55), Y(789))
    }
  } else if (sectionIndex === 2) {
    if (m.mobile) {
      drawOutlineLines(ctx, ['MADE IN ASSAM,', 'SIZED FOR', 'FACADES.'], X(20), [Y(54), Y(104), Y(154)], Z(44), 1.4 * dpr * m.s, anton)
      ctx.fillStyle = STAGE_COLORS.ink
      ctx.font = `400 ${Z(15)}px Newsreader`
      ctx.fillText('Sonai and Pathsala glass plants.', X(20), Y(198))
      ctx.fillText('Shorter lead times and lower freight.', X(20), Y(222))
    } else {
      drawOutlineLines(ctx, ['MADE IN ASSAM,', 'SIZED FOR', 'FACADES.'], X(55), [Y(203), Y(354), Y(506)], Z(120), 1.7 * dpr * m.s, anton)
      ctx.fillStyle = STAGE_COLORS.ink
      ctx.font = `400 ${Z(23)}px Newsreader`
      ctx.fillText('Two processing plants at Sonai and Pathsala.', X(55), Y(686))
      ctx.fillText('Shorter lead times across Northeast India.', X(55), Y(721))
    }
    if (facadeImg && facadeImg.complete && facadeImg.naturalWidth > 0) {
      const rx = m.mobile ? X(20) : X(763)
      const rw = m.mobile ? Z(350) : Z(622)
      const rh = m.mobile ? Z(240) : Z(555)
      const ry = (m.mobile ? Y(365) : Y(453)) - rh / 2
      const rad = m.mobile ? Z(22) : Z(40)
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(rx, ry, rw, rh, rad)
      ctx.clip()
      const ir = facadeImg.naturalWidth / facadeImg.naturalHeight
      const br = rw / rh
      let dw = rw
      let dh = rh
      if (ir > br) dw = rh * ir
      else dh = rw / ir
      ctx.drawImage(facadeImg, rx + (rw - dw) / 2, ry + (rh - dh) / 2, dw, dh)
      ctx.restore()
    }
  } else if (sectionIndex === 3) {
    if (m.mobile) {
      drawOutlineLines(ctx, ['ONE GROUP,', 'WHOLE', 'OPENING.'], X(20), [Y(54), Y(104), Y(154)], Z(44), 1.4 * dpr * m.s, anton)
      const items = [
        ['SPECTRUM GLASS', 'Toughened, laminated and insulating glass.', 338, 356],
        ['MATRIX ALUMINIUM', 'Doors, windows and facades from one group.', 394, 412],
        ['ASSAM PLANTS', 'Sonai and Pathsala serving all eight NE states.', 450, 468],
      ] as const
      for (const [title, body, ty, by] of items) {
        ctx.fillStyle = STAGE_COLORS.label
        ctx.font = `600 ${Z(12)}px "Archivo Narrow"`
        ctx.fillText(title, X(20), Y(ty))
        ctx.fillStyle = STAGE_COLORS.ink
        ctx.font = `400 ${Z(15)}px Newsreader`
        ctx.fillText(body, X(20), Y(by))
      }
    } else {
      drawOutlineLines(ctx, ['ONE GROUP,', 'WHOLE', 'OPENING.'], X(55), [Y(177), Y(321), Y(456)], Z(120), 1.7 * dpr * m.s, anton)
      const blurbs = [
        ['SPECTRUM GLASS', 'Toughened, laminated and', 'insulating glass to order.', 55],
        ['MATRIX ALUMINIUM', 'Windows, doors and facades', 'from the same group.', 477],
        ['ASSAM PLANTS', 'Sonai and Pathsala plants', 'serving all eight NE states.', 825],
      ] as const
      for (const [title, b1, b2, bx] of blurbs) {
        ctx.fillStyle = STAGE_COLORS.label
        ctx.font = `600 ${Z(13)}px "Archivo Narrow"`
        ctx.fillText(title, X(bx), Y(587))
        ctx.fillStyle = STAGE_COLORS.ink
        ctx.font = `400 ${Z(16)}px Newsreader`
        ctx.fillText(b1, X(bx), Y(618))
        ctx.fillText(b2, X(bx), Y(647))
      }
      ctx.fillStyle = STAGE_COLORS.divider
      ctx.fillRect(X(420), Y(572), Math.max(1, dpr), Z(92))
      ctx.fillRect(X(768), Y(572), Math.max(1, dpr), Z(92))
    }
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  return tex
}

export type GlassStageProps = {
  onThemeChange: (theme: StageTheme, delays: number[]) => void
  onReady: () => void
  registerSwitch: (fn: () => void) => void
  sectionsRef: RefObject<HTMLDivElement | null>
}

export function GlassStage({ onThemeChange, onReady, registerSwitch, sectionsRef }: GlassStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let dead = false
    let raf = 0
    if (sectionsRef.current) {
      sectionsRef.current.style.transform = `translate3d(0, ${-window.scrollY}px, 0)`
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    renderer.toneMapping = THREE.NoToneMapping
    renderer.autoClear = false

    const bgScene = new THREE.Scene()
    bgScene.background = new THREE.Color(STAGE_COLORS.stage)
    const glassScene = new THREE.Scene()
    const copyScene = new THREE.Scene()
    const copyCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const camera = new THREE.PerspectiveCamera(18, innerWidth / Math.max(1, innerHeight), 10, 20000)
    const initMobile = innerWidth < 820 || innerWidth / Math.max(1, innerHeight) < 0.9
    const isCoarse = matchMedia('(pointer: coarse)').matches
    // Native touch scrolling on mobile/coarse pointers eliminates Lenis vs browser momentum lag
    const lenis = reduced || initMobile || isCoarse ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true })

    // HalfFloat render target for exact optical refraction of the background canvas
    let bgRT = new THREE.WebGLRenderTarget(innerWidth, innerHeight, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    })

    const copyMat = new THREE.ShaderMaterial({
      vertexShader: COPY_VERTEX,
      fragmentShader: COPY_FRAGMENT,
      uniforms: { tBg: { value: bgRT.texture } },
      depthTest: false,
      depthWrite: false,
    })
    const copyQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), copyMat)
    copyScene.add(copyQuad)

    // Square fillet-rounded optical glass panel (centred at origin)
    const S_UNIT = 430
    const DEPTH_UNIT = S_UNIT * 0.28 // ~120 units thick polished glass slab
    const CORNER_R = S_UNIT * 0.06
    const BEVEL_R = S_UNIT * 0.022
    const glassShape = roundedRectShape(S_UNIT - 2 * BEVEL_R, S_UNIT - 2 * BEVEL_R, CORNER_R)
    const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
      depth: DEPTH_UNIT - 2 * BEVEL_R,
      bevelEnabled: true,
      bevelThickness: BEVEL_R,
      bevelSize: BEVEL_R,
      bevelSegments: initMobile ? 8 : 16,
      curveSegments: initMobile ? 12 : 24,
    })
    glassGeo.translate(0, 0, -(DEPTH_UNIT - 2 * BEVEL_R) / 2)
    glassGeo.computeVertexNormals()

    const sharedUniforms = {
      uGlassModel: { value: new THREE.Matrix4() },
      uGlassInvModel: { value: new THREE.Matrix4() },
      uViewProj: { value: new THREE.Matrix4() },
      uHalfSize: { value: S_UNIT / 2 },
      uHalfDepth: { value: DEPTH_UNIT / 2 },
      uIor: { value: STAGE_THEMES.CLEAR.ior },
      uF0: { value: ((STAGE_THEMES.CLEAR.ior - 1) / (STAGE_THEMES.CLEAR.ior + 1)) ** 2 },
      uReflectionStrength: { value: STAGE_THEMES.CLEAR.reflectionStrength },
      uAbsorption: { value: new THREE.Vector3(0.0005, 0.0001, 0.0001) },
      tBg: { value: bgRT.texture },
    }

    const backMat = new THREE.ShaderMaterial({
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS_BACK_FRAGMENT,
      uniforms: sharedUniforms,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    })

    const frontMat = new THREE.ShaderMaterial({
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS_FRONT_FRAGMENT,
      uniforms: sharedUniforms,
      side: THREE.FrontSide,
    })

    const glassBackMesh = new THREE.Mesh(glassGeo, backMat)
    const glassFrontMesh = new THREE.Mesh(glassGeo, frontMat)
    const glassGroup = new THREE.Group()
    glassGroup.add(glassBackMesh, glassFrontMesh)
    glassScene.add(glassGroup)

    // Soft elliptical shadow at z = -1097
    const shadowTex = createShadowTexture()
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.45, depthWrite: false })
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat)
    bgScene.add(shadowMesh)

    // Hero plane with liquid S-bend shader wipe
    const heroUniforms = {
      tA: { value: null as THREE.Texture | null },
      tB: { value: null as THREE.Texture | null },
      wA: { value: null as THREE.Texture | null },
      wB: { value: null as THREE.Texture | null },
      oA: { value: null as THREE.Texture | null },
      oB: { value: null as THREE.Texture | null },
      cwA: { value: new THREE.Color(STAGE_THEMES.CLEAR.wordColor) },
      cwB: { value: new THREE.Color(STAGE_THEMES.SOLAR.wordColor) },
      pw: { value: 0 },
      wordBaselineUv: { value: 0.5 },
      wordCapHeightUv: { value: 0.35 },
    }
    const heroMat = new THREE.ShaderMaterial({ vertexShader: HERO_VERTEX, fragmentShader: HERO_FRAGMENT, uniforms: heroUniforms })
    const secGeos = [0, 1, 2, 3].map(() => new THREE.PlaneGeometry(1, 1))
    const secMats = [1, 2, 3].map(() => new THREE.MeshBasicMaterial({ color: 0xffffff }))
    const secMeshes = [
      new THREE.Mesh(secGeos[0], heroMat),
      new THREE.Mesh(secGeos[1], secMats[0]),
      new THREE.Mesh(secGeos[2], secMats[1]),
      new THREE.Mesh(secGeos[3], secMats[2]),
    ]
    secMeshes.forEach((m) => bgScene.add(m))

    // Floating hardware sprites behind the optical glass
    const objGroup = new THREE.Group()
    bgScene.add(objGroup)
    let objMeshes: { mesh: THREE.Mesh; spec: (typeof DESKTOP_OBJECTS)[number]; phase: number }[] = []

    let currentId: StageId = 'CLEAR'
    let nextId: StageId = 'SOLAR'
    let switching = false
    let switchStart = 0
    let swappedMaterial = false
    let lastAuto = performance.now()
    let heroLayers: Record<StageId, ReturnType<typeof makeHeroLayers>> | null = null

    let metrics: Metrics = getMetrics(innerWidth, innerHeight)
    let anton: AntonMetrics = { capRatio: 0.735, topToCapTop: 0.14 }
    let camZ = 1000
    let kz = 1
    let objKz = 1
    let shKz = 1
    let glassScale = 1
    let facadeImg: HTMLImageElement | null = null
    let objTex: THREE.Texture | null = null
    let firstFrameDone = false

    // Subtle pointer orbit (up to ±3.5° on desktop)
    const orbitTarget = { x: 0, y: 0 }
    const orbitCurr = { x: 0, y: 0 }
    let lastPointerTime = performance.now()

    const onPointerMove = (e: PointerEvent) => {
      if (!e.isPrimary || metrics.mobile) return
      lastPointerTime = performance.now()
      orbitTarget.x = (e.clientX / Math.max(1, innerWidth)) * 2 - 1
      orbitTarget.y = (e.clientY / Math.max(1, innerHeight)) * 2 - 1
    }
    const onPointerLeave = () => {
      orbitTarget.x = 0
      orbitTarget.y = 0
    }
    addEventListener('pointermove', onPointerMove, { passive: true })
    addEventListener('pointerleave', onPointerLeave)

    const applyThemeToGlass = (theme: StageTheme) => {
      sharedUniforms.uIor.value = theme.ior
      sharedUniforms.uF0.value = ((theme.ior - 1) / (theme.ior + 1)) ** 2
      sharedUniforms.uReflectionStrength.value = theme.reflectionStrength
      const scaleAbs = 0.57 / (S_UNIT * Math.max(0.1, glassScale))
      sharedUniforms.uAbsorption.value.set(
        theme.absorption[0] * scaleAbs,
        theme.absorption[1] * scaleAbs,
        theme.absorption[2] * scaleAbs,
      )
    }

    const rebuildTextures = () => {
      metrics = getMetrics(innerWidth, innerHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, metrics.mobile ? 1.25 : 2)
      renderer.setPixelRatio(dpr)
      renderer.setSize(metrics.vw, metrics.vh, false)

      bgRT.setSize(Math.max(1, Math.round(metrics.vw * dpr)), Math.max(1, Math.round(metrics.vh * dpr)))

      const fovRad = (18 * Math.PI) / 180
      camZ = metrics.vh / 2 / Math.tan(fovRad / 2)
      camera.aspect = metrics.vw / Math.max(1, metrics.vh)
      camera.position.set(0, 0, camZ)
      camera.updateProjectionMatrix()

      kz = (camZ + 1100) / camZ
      objKz = (camZ + 1082) / camZ
      shKz = (camZ + 1094) / camZ
      glassScale = ((metrics.mobile ? 210 : 430) / S_UNIT) * metrics.s
      applyThemeToGlass(STAGE_THEMES[switching && swappedMaterial ? nextId : currentId])

      secMeshes.forEach((mesh, i) => {
        mesh.scale.set(metrics.vw * kz, metrics.secH[i] * kz, 1)
        mesh.position.z = -1100
        if (i > 0) {
          secMats[i - 1].map?.dispose()
          secMats[i - 1].map = makeSectionTexture(i, metrics, anton, dpr, facadeImg)
          secMats[i - 1].needsUpdate = true
        }
      })

      if (heroLayers) {
        for (const k of ['CLEAR', 'SOLAR'] as StageId[]) {
          heroLayers[k].tStatic.dispose()
          heroLayers[k].tWord.dispose()
          heroLayers[k].tOver.dispose()
        }
      }
      heroLayers = {
        CLEAR: makeHeroLayers(STAGE_THEMES.CLEAR, metrics, anton, dpr),
        SOLAR: makeHeroLayers(STAGE_THEMES.SOLAR, metrics, anton, dpr),
      }
      const cur = heroLayers[currentId]
      const nxt = heroLayers[switching ? nextId : currentId]
      heroUniforms.tA.value = cur.tStatic
      heroUniforms.tB.value = nxt.tStatic
      heroUniforms.wA.value = cur.tWord
      heroUniforms.wB.value = nxt.tWord
      heroUniforms.oA.value = cur.tOver
      heroUniforms.oB.value = nxt.tOver
      heroUniforms.cwA.value.set(STAGE_THEMES[currentId].wordColor)
      heroUniforms.cwB.value.set(STAGE_THEMES[switching ? nextId : currentId].wordColor)
      heroUniforms.wordBaselineUv.value = cur.wordBaselineUv
      heroUniforms.wordCapHeightUv.value = cur.wordCapHeightUv

      objMeshes.forEach((o) => {
        o.mesh.geometry.dispose()
        ;(o.mesh.material as THREE.Material).dispose()
        objGroup.remove(o.mesh)
      })
      objMeshes = []
      if (objTex) {
        const list = metrics.mobile ? MOBILE_OBJECTS : DESKTOP_OBJECTS
        objMeshes = list.map((spec, idx) => {
          const cell = OBJECT_CELLS[spec.cell]
          const w = spec.width * metrics.s * objKz
          const h = w * (cell.h / cell.w)
          const geo = new THREE.PlaneGeometry(w, h)
          const uvAttr = geo.attributes.uv
          const u0 = cell.x
          const u1 = cell.x + cell.w
          const vTop = 1 - cell.y
          const vBot = 1 - (cell.y + cell.h)
          uvAttr.setXY(0, u0, vTop)
          uvAttr.setXY(1, u1, vTop)
          uvAttr.setXY(2, u0, vBot)
          uvAttr.setXY(3, u1, vBot)
          const mat = new THREE.MeshBasicMaterial({ map: objTex, alphaTest: 0.5, transparent: false })
          const mesh = new THREE.Mesh(geo, mat)
          mesh.position.z = -1082
          objGroup.add(mesh)
          return { mesh, spec, phase: idx * 1.37 }
        })
      }
    }

    const startSwitch = () => {
      if (reduced || switching || !heroLayers) return
      switching = true
      swappedMaterial = false
      switchStart = performance.now()
      nextId = currentId === 'CLEAR' ? 'SOLAR' : 'CLEAR'

      const cur = heroLayers[currentId]
      const nxt = heroLayers[nextId]
      heroUniforms.tA.value = cur.tStatic
      heroUniforms.tB.value = nxt.tStatic
      heroUniforms.wA.value = cur.tWord
      heroUniforms.wB.value = nxt.tWord
      heroUniforms.oA.value = cur.tOver
      heroUniforms.oB.value = nxt.tOver
      heroUniforms.cwA.value.set(STAGE_THEMES[currentId].wordColor)
      heroUniforms.cwB.value.set(STAGE_THEMES[nextId].wordColor)

      const m = metrics
      const xCenters = [
        m.ox + 56 * m.s,
        m.ox + 510 * m.s,
        m.ox + 640 * m.s,
        m.ox + 770 * m.s,
        m.ox + 885 * m.s,
        m.ox + (m.mobile ? 320 : 1270) * m.s,
        m.ox + (m.mobile ? 85 : 1225) * m.s,
      ]
      const delays = xCenters.map((px) => {
        const uvx = px / Math.max(1, m.vw)
        const targetPw = Math.max(0, Math.min(1, (1.12 - uvx) / 1.24))
        return 0.23 + targetPw * 0.84
      })
      onThemeChange(STAGE_THEMES[nextId], delays)
    }

    registerSwitch(startSwitch)

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve) => {
        const im = new Image()
        im.crossOrigin = 'anonymous'
        im.onload = () => resolve(im)
        im.onerror = () => resolve(im)
        im.src = src
      })

    const invMat = new THREE.Matrix4()
    const vpMat = new THREE.Matrix4()
    let prevTime = performance.now()

    Promise.all([
      document.fonts.load('400 48px Anton'),
      document.fonts.load('400 24px Newsreader'),
      document.fonts.load('600 16px "Archivo Narrow"'),
      loadImg('/images/app-facades.webp'),
      loadImg('/images/dgu-objects.webp'),
    ]).then(([, , , fImg, oImg]) => {
      if (dead) return
      anton = { capRatio: 0.735, topToCapTop: 0.14 }
      const tc = document.createElement('canvas').getContext('2d')!
      tc.font = '400 100px Anton'
      const met = tc.measureText('H')
      if (met.actualBoundingBoxAscent) {
        const fa = met.fontBoundingBoxAscent || 88
        anton = { capRatio: met.actualBoundingBoxAscent / 100, topToCapTop: Math.max(0, (fa - met.actualBoundingBoxAscent) / 100) }
      }
      facadeImg = fImg
      if (oImg.naturalWidth > 0) {
        objTex = new THREE.Texture(oImg)
        objTex.colorSpace = THREE.SRGBColorSpace
        objTex.needsUpdate = true
      }
      let builtW = innerWidth
      let builtH = innerHeight
      rebuildTextures()
      onThemeChange(STAGE_THEMES[currentId], [0, 0, 0, 0, 0, 0, 0])

      const onResize = () => {
        const nextMobile = innerWidth < 820 || innerWidth / Math.max(1, innerHeight) < 0.9
        // Ignore browser URL-bar height changes on mobile scroll so text/canvas never glitched or resize mid-scroll
        if (nextMobile && Math.abs(innerWidth - builtW) < 2 && Math.abs(innerHeight - builtH) < 160) return
        builtW = innerWidth
        builtH = innerHeight
        rebuildTextures()
      }
      addEventListener('resize', onResize)

      const loop = (now: number) => {
        if (dead) return
        const dt = Math.min(0.05, (now - prevTime) / 1000)
        prevTime = now

        lenis?.raf(now)
        const scrollY = lenis ? lenis.animatedScroll : window.scrollY
        // Lock fixed DOM headlines & pills to the exact WebGL scrollY on every frame (prevents iOS async scroll desync)
        if (sectionsRef.current) {
          sectionsRef.current.style.transform = `translate3d(0, ${-scrollY}px, 0)`
        }
        const vh = Math.max(1, metrics.vh)
        const tops = metrics.secTops
        const totalH = tops[3] + metrics.secH[3]
        const maxScroll = Math.max(1, totalH - vh)
        let sc = 0
        if (metrics.mobile) {
          if (scrollY <= tops[1]) sc = scrollY / Math.max(1, tops[1])
          else if (scrollY <= tops[2]) sc = 1 + (scrollY - tops[1]) / Math.max(1, tops[2] - tops[1])
          else sc = 2 + Math.min(1, (scrollY - tops[2]) / Math.max(1, maxScroll - tops[2]))
        } else {
          sc = Math.max(0, Math.min(3, scrollY / vh))
        }

        if (!reduced && sc < 0.25 && document.visibilityState === 'visible') {
          if (!switching && now - lastAuto > 4000) {
            startSwitch()
            lastAuto = now
          }
        } else {
          lastAuto = now
        }

        for (let i = 0; i < 4; i++) {
          secMeshes[i].position.y = -(tops[i] + metrics.secH[i] / 2 - scrollY - vh / 2) * kz
        }

        const tSec = now / 1000
        for (const item of objMeshes) {
          const { mesh, spec, phase } = item
          const secTop = tops[spec.section]
          const d = scrollY - secTop
          const screenX = metrics.ox + spec.x * metrics.s
          let screenY = metrics.oy + spec.y * metrics.s + secTop - scrollY - d * (spec.parallax - 1)
          let rot = spec.rot + (spec.parallax > 1 ? d * 0.00045 : 0)
          if (spec.idle && !reduced) {
            screenY += Math.sin(tSec * 0.9 + phase) * 3 * metrics.s
            rot += Math.sin(tSec * 0.6 + phase) * 0.02
          }
          mesh.visible = screenY > -300 && screenY < vh + 300
          if (mesh.visible) {
            mesh.position.x = (screenX - metrics.vw / 2) * objKz
            mesh.position.y = -(screenY - vh / 2) * objKz
            mesh.rotation.z = rot
          }
        }

        let xSlide = 0
        let glassVisible = true
        if (switching && heroLayers) {
          const el = (now - switchStart) / 1000
          const slideDist = metrics.vw * 0.5 + 0.8 * S_UNIT * glassScale
          if (el < 0.43) {
            xSlide = -slideDist * easeInCubic(el / 0.43)
          } else {
            if (!swappedMaterial) {
              swappedMaterial = true
              applyThemeToGlass(STAGE_THEMES[nextId])
            }
            if (el < 0.9) {
              glassVisible = false
            } else if (el < 1.35) {
              xSlide = slideDist * (1 - easeOutCubic((el - 0.9) / 0.45))
            }
          }
          const pwT = Math.max(0, Math.min(1, (el - 0.23) / 0.84))
          heroUniforms.pw.value = easeInOutCubic(pwT)
          if (el >= 1.35) {
            switching = false
            currentId = nextId
            lastAuto = now
            const cur = heroLayers[currentId]
            heroUniforms.tA.value = cur.tStatic
            heroUniforms.tB.value = cur.tStatic
            heroUniforms.wA.value = cur.tWord
            heroUniforms.wB.value = cur.tWord
            heroUniforms.oA.value = cur.tOver
            heroUniforms.oB.value = cur.tOver
            heroUniforms.cwA.value.set(STAGE_THEMES[currentId].wordColor)
            heroUniforms.cwB.value.set(STAGE_THEMES[currentId].wordColor)
            heroUniforms.pw.value = 0
          }
        }

        // Smooth camera / pointer orbit (up to ±3.5°); virtual idle circle after 6s
        if (!reduced && !metrics.mobile && now - lastPointerTime > 6000) {
          const ang = (tSec * Math.PI * 2) / 18
          orbitTarget.x = Math.cos(ang) * 0.34
          orbitTarget.y = Math.sin(ang) * 0.34
        }
        const easeFactor = 1 - Math.pow(1 - 0.08, dt * 60)
        orbitCurr.x += (orbitTarget.x - orbitCurr.x) * easeFactor
        orbitCurr.y += (orbitTarget.y - orbitCurr.y) * easeFactor
        const maxRad = (3.5 * Math.PI) / 180
        const camOrbitX = metrics.mobile ? 0 : orbitCurr.x * maxRad
        const camOrbitY = metrics.mobile ? 0 : orbitCurr.y * maxRad

        const centerX = (metrics.mobile ? metrics.ox + 195 * metrics.s : metrics.ox + 735 * metrics.s) + xSlide
        const centerY = metrics.mobile ? Math.min(290 * metrics.s, vh * 0.36) : metrics.oy + 450 * metrics.s
        const zPos = (DEPTH_UNIT / 2) * glassScale + 36
        const perspScale = (camZ - zPos) / camZ

        // Camera slightly orbits around glass centre
        camera.position.set(Math.sin(camOrbitX) * camZ, -Math.sin(camOrbitY) * camZ, Math.cos(camOrbitX) * camZ)
        camera.lookAt(0, 0, 0)
        camera.updateMatrixWorld()

        glassGroup.visible = glassVisible
        glassGroup.position.set((centerX - metrics.vw / 2) * perspScale, -(centerY - vh / 2) * perspScale, zPos)
        glassGroup.scale.setScalar(glassScale * perspScale)

        const yawP = smoothstep(2.2, 3.0, sc)
        glassGroup.rotation.z = -0.075 * (1 - smoothstep(0, 0.9, sc))
        glassGroup.rotation.y = -0.22 + sc * 0.2 + 0.44 * yawP + camOrbitX * 0.9
        glassGroup.rotation.x = 0.08 * Math.sin(sc * Math.PI) + camOrbitY * 0.9
        glassGroup.updateMatrixWorld(true)

        // Update optical shader matrices
        sharedUniforms.uGlassModel.value.copy(glassGroup.matrixWorld)
        invMat.copy(glassGroup.matrixWorld).invert()
        sharedUniforms.uGlassInvModel.value.copy(invMat)
        vpMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        sharedUniforms.uViewProj.value.copy(vpMat)

        // Shadow plane under square glass
        shadowMesh.visible = glassVisible
        const shX = centerX + 10 * metrics.s
        const shY = centerY + (metrics.mobile ? 132 : 246) * metrics.s
        shadowMesh.position.set((shX - metrics.vw / 2) * shKz, -(shY - vh / 2) * shKz, -1094)
        shadowMesh.scale.set(S_UNIT * glassScale * (1.05 - 0.28 * yawP) * shKz, 110 * glassScale * shKz, 1)

        // Pass 1: Background planes + floating hardware into HalfFloat bgRT
        renderer.setRenderTarget(bgRT)
        renderer.clear()
        renderer.render(bgScene, camera)

        // Pass 2: Copy linear bgRT to screen (linear -> sRGB)
        renderer.setRenderTarget(null)
        renderer.clear()
        renderer.render(copyScene, copyCam)

        // Pass 3: Render back faces (desktop) + front faces of square optical glass refracting bgRT
        if (glassVisible) {
          if (!metrics.mobile) {
            glassFrontMesh.visible = false
            glassBackMesh.visible = true
            renderer.render(glassScene, camera)
          }

          glassBackMesh.visible = false
          glassFrontMesh.visible = true
          renderer.render(glassScene, camera)
        }

        if (!firstFrameDone) {
          firstFrameDone = true
          lastAuto = now
          onReady()
        }
        raf = requestAnimationFrame(loop)
      }

      raf = requestAnimationFrame(loop)
      return () => removeEventListener('resize', onResize)
    })

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onPointerMove)
      removeEventListener('pointerleave', onPointerLeave)
      lenis?.destroy()
      bgRT.dispose()
      renderer.dispose()
      glassGeo.dispose()
      backMat.dispose()
      frontMat.dispose()
      copyQuad.geometry.dispose()
      copyMat.dispose()
      shadowTex.dispose()
      shadowMat.dispose()
      secGeos.forEach((g) => g.dispose())
      secMats.forEach((m) => {
        m.map?.dispose()
        m.dispose()
      })
      heroMat.dispose()
      objTex?.dispose()
    }
  }, [onReady, onThemeChange, registerSwitch, sectionsRef])

  return <canvas ref={canvasRef} className="gl-canvas" aria-hidden="true" />
}
