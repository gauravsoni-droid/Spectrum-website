/* Home page intro, ported from the client prototype's runIntro(): a toughened pane cracks into small blunt dice that
   fall away (about 1.7 s). index.html adds the .shatter overlay before first paint, on a first load of / only, and loads
   this file; it runs outside React, so hydration never sees it. A click or any key skips it. */
(function () {
  var intro = document.querySelector('.shatter')
  if (!intro) return
  window.__shatter = true
  var raf = 0
  function end(fast) {
    cancelAnimationFrame(raf)
    removeEventListener('keydown', onKey)
    if (fast) { intro.classList.add('gone'); setTimeout(function () { intro.remove() }, 260) }
    else intro.remove()
  }
  function onKey() { end(true) }
  intro.addEventListener('click', function () { end(true) })
  addEventListener('keydown', onKey)

  var cv = intro.querySelector('canvas'), ctx = cv.getContext('2d')
  var dpr = Math.min(window.devicePixelRatio || 1, 2), W = window.innerWidth, H = window.innerHeight
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  var s = Math.max(20, Math.min(34, Math.round(Math.min(W, H) / 24)))
  var cols = Math.ceil(W / s) + 2, rows = Math.ceil(H / s) + 2, P = [], r, c
  for (r = 0; r <= rows; r++) { P[r] = []; for (c = 0; c <= cols; c++) P[r][c] = [(c - 1) * s + (Math.random() - .5) * s * .62, (r - 1) * s + (Math.random() - .5) * s * .62] }
  var ix = W / 2, iy = H / 2, maxD = Math.hypot(Math.max(ix, W - ix), Math.max(iy, H - iy))
  var HOLD = 380, CRACK = 320, SPREAD = 360, FADE = 560, G = 0.0042
  var pieces = []
  function ch(a, b, t, sh) { return Math.max(0, Math.min(255, Math.round(a + (b - a) * t + sh))) }
  function add(pts) {
    var cx = 0, cy = 0, i; for (i = 0; i < pts.length; i++) { cx += pts[i][0]; cy += pts[i][1] } cx /= pts.length; cy /= pts.length
    var d = Math.hypot(cx - ix, cy - iy), t = Math.min(1, Math.max(0, cx / W * .6 + cy / H * .4)), sh = (Math.random() - .5) * 14
    pieces.push({ p: pts.map(function (q) { return [q[0] - cx, q[1] - cy] }), cx: cx, cy: cy,
      tc: HOLD + d / maxD * CRACK, tf: HOLD + CRACK + d / maxD * SPREAD + Math.random() * 110,
      vx: (cx - ix) / Math.max(d, 1) * (.02 + Math.random() * .05), vr: (Math.random() - .5) * .005,
      col: 'rgb(' + ch(240, 205, t, sh) + ',' + ch(244, 223, t, sh) + ',' + ch(241, 216, t, sh) + ')' })
  }
  for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
    var a = P[r][c], b = P[r][c + 1], e = P[r + 1][c + 1], f = P[r + 1][c], k = Math.random()
    if (k < .16) { add([a, b, e]); add([a, e, f]) } else if (k < .32) { add([a, b, f]); add([b, e, f]) } else add([a, b, e, f])
  }
  var sheet = ctx.createLinearGradient(0, 0, W, H); sheet.addColorStop(0, '#f0f4f1'); sheet.addColorStop(1, '#cddfd8')
  function trace(q, ox, oy) { ctx.moveTo(ox + q.p[0][0], oy + q.p[0][1]); for (var i = 1; i < q.p.length; i++) ctx.lineTo(ox + q.p[i][0], oy + q.p[i][1]); ctx.closePath() }
  function edges() {
    ctx.strokeStyle = 'rgba(47,97,87,.42)'; ctx.lineWidth = 1.6; ctx.stroke()
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = .7; ctx.stroke()
  }
  var t0 = performance.now(), last = HOLD + CRACK + SPREAD + 110 + FADE
  function frame(now) {
    var t = now - t0, i, q
    intro.classList.add('run') // the canvas draws the sheet from here on, so the overlay's own sheet colour goes
    ctx.clearRect(0, 0, W, H)
    if (t >= HOLD) intro.classList.add('hit')
    if (t < HOLD + CRACK) {
      ctx.fillStyle = sheet; ctx.fillRect(0, 0, W, H)
      if (t > HOLD) {
        ctx.beginPath(); for (i = 0; i < pieces.length; i++) { q = pieces[i]; if (t > q.tc) trace(q, q.cx, q.cy) }
        ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fill(); edges()
      }
    } else {
      ctx.beginPath(); for (i = 0; i < pieces.length; i++) { q = pieces[i]; if (t <= q.tf) trace(q, q.cx, q.cy) }
      ctx.fillStyle = sheet; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fill(); edges()
      for (i = 0; i < pieces.length; i++) {
        q = pieces[i]; var dt = t - q.tf; if (dt <= 0 || dt >= FADE) continue
        var u = dt / FADE; ctx.save(); ctx.globalAlpha = 1 - u * u; ctx.translate(q.cx + q.vx * dt, q.cy + .5 * G * dt * dt); ctx.rotate(q.vr * dt)
        ctx.beginPath(); trace(q, 0, 0); ctx.fillStyle = q.col; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = .8; ctx.stroke(); ctx.restore()
      }
    }
    if (t < last) raf = requestAnimationFrame(frame); else end(false)
  }
  raf = requestAnimationFrame(frame)
})()
