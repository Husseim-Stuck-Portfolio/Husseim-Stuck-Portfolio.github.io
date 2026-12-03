/* =========================================================
   Live topographic background
   - contours rise from flat on landing
   - terrain drifts continuously; a light "satellite pass" sweeps across
   - cursor raises a hill (an autopilot hill wanders when idle / on touch)
   - click empty space to drop a pin
   - static frame when prefers-reduced-motion
   ========================================================= */
(function () {
  var canvas = document.getElementById('terrain');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceMQ.matches;

  // ---- seeded 3-D simplex noise (Gustavson) ----
  var grad3 = [1,1,0,-1,1,0,1,-1,0,-1,-1,0,1,0,1,-1,0,1,1,0,-1,-1,0,-1,0,1,1,0,-1,1,0,1,-1,0,-1,-1];
  var perm = new Uint8Array(512), pm12 = new Uint8Array(512);
  (function (s) {
    var p = new Uint8Array(256), i;
    for (i = 0; i < 256; i++) p[i] = i;
    for (i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; var r = s % (i + 1), t = p[i]; p[i] = p[r]; p[r] = t; }
    for (i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm12[i] = perm[i] % 12; }
  })(52520134);
  var F3 = 1 / 3, G3 = 1 / 6;
  function noise3(x, y, z) {
    var s = (x + y + z) * F3, i = Math.floor(x + s), j = Math.floor(y + s), k = Math.floor(z + s);
    var t = (i + j + k) * G3, x0 = x - (i - t), y0 = y - (j - t), z0 = z - (k - t), i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) { if (y0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=1;k2=0; } else if (x0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=0;k2=1; } else { i1=0;j1=0;k1=1;i2=1;j2=0;k2=1; } }
    else { if (y0 < z0) { i1=0;j1=0;k1=1;i2=0;j2=1;k2=1; } else if (x0 < z0) { i1=0;j1=1;k1=0;i2=0;j2=1;k2=1; } else { i1=0;j1=1;k1=0;i2=1;j2=1;k2=0; } }
    var x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3, x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3, x3 = x0 - .5, y3 = y0 - .5, z3 = z0 - .5;
    var ii = i & 255, jj = j & 255, kk = k & 255, n = 0, q, g;
    q = .6 - x0*x0 - y0*y0 - z0*z0; if (q > 0) { g = pm12[ii + perm[jj + perm[kk]]] * 3; q *= q; n += q * q * (grad3[g]*x0 + grad3[g+1]*y0 + grad3[g+2]*z0); }
    q = .6 - x1*x1 - y1*y1 - z1*z1; if (q > 0) { g = pm12[ii + i1 + perm[jj + j1 + perm[kk + k1]]] * 3; q *= q; n += q * q * (grad3[g]*x1 + grad3[g+1]*y1 + grad3[g+2]*z1); }
    q = .6 - x2*x2 - y2*y2 - z2*z2; if (q > 0) { g = pm12[ii + i2 + perm[jj + j2 + perm[kk + k2]]] * 3; q *= q; n += q * q * (grad3[g]*x2 + grad3[g+1]*y2 + grad3[g+2]*z2); }
    q = .6 - x3*x3 - y3*y3 - z3*z3; if (q > 0) { g = pm12[ii + 1 + perm[jj + 1 + perm[kk + 1]]] * 3; q *= q; n += q * q * (grad3[g]*x3 + grad3[g+1]*y3 + grad3[g+2]*z3); }
    return 32 * n;
  }

  // ---- state ----
  var W = 0, H = 0, dpr = 1, cell = 14, cols = 0, rows = 0, field = null;
  var STEP = 0.085, BASE = -2, HILL_R = 150, HILL_A = 0.75;
  var mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, a: 0, ta: 0, last: 0, real: false };
  var pins = [], colors = {}, scrollY = window.scrollY || 0;
  var running = false, lastFrame = 0, t = 0, born = performance.now(), rise = reduce ? 1 : 0;
  var sweep = { x: -1e4, next: born + 700, active: false, start: 0 };
  var SWEEP_MS = 3400, SWEEP_GAP = 9000;

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    ['contour', 'contour-index', 'contour-near', 'contour-near-index', 'contour-sweep', 'accent', 'ink'].forEach(function (k) { colors[k] = cs.getPropertyValue('--' + k).trim(); });
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    cell = Math.max(11, Math.min(18, Math.round(W / 115)));
    HILL_R = Math.max(110, Math.min(190, W * 0.11));
    cols = Math.ceil(W / cell) + 2; rows = Math.ceil(H / cell) + 2;
    field = new Float32Array(cols * rows);
    if (!running) frame(performance.now(), true);
  }
  function heightAt(x, y) {
    var s = 0.0019, wy = y + scrollY * 0.35;
    var v = noise3(x * s, wy * s, t) * 0.9 + noise3(x * s * 2.3 + 40, wy * s * 2.3, t * 1.4) * 0.32 + noise3(x * s * 5.1 - 90, wy * s * 5.1, t * 0.8) * 0.08;
    v = v * rise + (x / W) * 0.55;
    if (mouse.a > 0.001) { var dx = x - mouse.x, dy = y - mouse.y; v += HILL_A * mouse.a * Math.exp(-(dx * dx + dy * dy) / (2 * HILL_R * HILL_R)); }
    for (var p = 0; p < pins.length; p++) {
      var pin = pins[p], px = x - pin.x, py = y - pin.y, d = Math.sqrt(px * px + py * py), ring = pin.age * 260;
      v += pin.amp * Math.exp(-((d - ring) * (d - ring)) / 7200) * Math.max(0, 1 - pin.age / 2.6) * 0.6;
      v += pin.amp * 0.9 * Math.exp(-(d * d) / 6050) * Math.max(0, 1 - pin.age / 3.2);
    }
    return v;
  }
  function sampleField() {
    for (var j = 0; j < rows; j++) { var y = j * cell, r = j * cols; for (var i = 0; i < cols; i++) field[r + i] = heightAt(i * cell, y); }
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var P = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    var nearR2 = Math.pow(HILL_R * 1.5, 2), hasHill = mouse.a > 0.05, px = new Float32Array(8);
    var sweepOn = sweep.active, sx = sweep.x, sw = 70;
    for (var j = 0; j < rows - 1; j++) {
      var y0 = j * cell, y1 = y0 + cell;
      for (var i = 0; i < cols - 1; i++) {
        var k = j * cols + i, a = field[k], b = field[k + 1], c = field[k + cols + 1], d = field[k + cols];
        var mn = Math.min(a, b, c, d), mx = Math.max(a, b, c, d);
        var l0 = Math.ceil((mn - BASE) / STEP), l1 = Math.floor((mx - BASE) / STEP);
        if (l1 < l0) continue;
        var x0 = i * cell, x1 = x0 + cell, near = false, inSweep = false;
        if (hasHill) { var ddx = x0 - mouse.x, ddy = y0 - mouse.y; near = ddx * ddx + ddy * ddy < nearR2; }
        if (sweepOn) { var sd = (x0 + y0 * 0.45) - sx; inSweep = sd > -sw && sd < sw; }
        for (var l = l0; l <= l1; l++) {
          var v = BASE + l * STEP, n = 0;
          if ((a < v) !== (b < v)) { px[n++] = x0 + cell * (v - a) / (b - a); px[n++] = y0; }
          if ((b < v) !== (c < v)) { px[n++] = x1; px[n++] = y0 + cell * (v - b) / (c - b); }
          if ((d < v) !== (c < v)) { px[n++] = x0 + cell * (v - d) / (c - d); px[n++] = y1; }
          if ((a < v) !== (d < v)) { px[n++] = x0; px[n++] = y0 + cell * (v - a) / (d - a); }
          if (n < 4) continue;
          var idx = (((l % 5) + 5) % 5) === 0;
          var path = inSweep ? P[4] : near ? (idx ? P[3] : P[2]) : (idx ? P[1] : P[0]);
          path.moveTo(px[0], px[1]); path.lineTo(px[2], px[3]);
          if (n === 8) { path.moveTo(px[4], px[5]); path.lineTo(px[6], px[7]); }
        }
      }
    }
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.globalAlpha = Math.min(1, rise * 1.4);
    ctx.lineWidth = 1; ctx.strokeStyle = colors.contour; ctx.stroke(P[0]);
    ctx.lineWidth = 1.4; ctx.strokeStyle = colors['contour-index']; ctx.stroke(P[1]);
    ctx.lineWidth = 1.1; ctx.strokeStyle = colors['contour-near']; ctx.stroke(P[2]);
    ctx.lineWidth = 1.6; ctx.strokeStyle = colors['contour-near-index']; ctx.stroke(P[3]);
    ctx.lineWidth = 1.3; ctx.strokeStyle = colors['contour-sweep']; ctx.stroke(P[4]);
    ctx.globalAlpha = 1;
    for (var p = 0; p < pins.length; p++) {
      var pin = pins[p], al = Math.max(0, 1 - pin.age / 3.2);
      if (al <= 0) continue;
      ctx.globalAlpha = al; ctx.strokeStyle = colors.accent; ctx.fillStyle = colors.accent; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(pin.x, pin.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(pin.x - 14, pin.y); ctx.lineTo(pin.x - 7, pin.y); ctx.moveTo(pin.x + 7, pin.y); ctx.lineTo(pin.x + 14, pin.y);
      ctx.moveTo(pin.x, pin.y - 14); ctx.lineTo(pin.x, pin.y - 7); ctx.moveTo(pin.x, pin.y + 7); ctx.lineTo(pin.x, pin.y + 14); ctx.stroke();
      ctx.font = '500 11px ui-monospace, SF Mono, Menlo, monospace'; ctx.fillStyle = colors.ink; ctx.fillText(pin.label, pin.x + 14, pin.y - 12);
      ctx.globalAlpha = 1;
    }
  }

  // ---- coordinate readout (stylised lat/lon around Berlin) ----
  var hudLat = document.getElementById('hud-lat'), hudLon = document.getElementById('hud-lon'), hudElev = document.getElementById('hud-elev'), hudTick = 0;
  function geo(x, y) { return { lat: 52.52 + (H / 2 - y - scrollY * 0.35) * 0.00011, lon: 13.405 + (x - W / 2) * 0.00018 }; }
  function elevAt(x, y) { return Math.round(34 + heightAt(x, y) * 26); }
  function updateHud(now) {
    if (!hudLat || now - hudTick < 80 || mouse.a < 0.05) return;
    hudTick = now;
    var g = geo(mouse.x, mouse.y);
    hudLat.textContent = g.lat.toFixed(4) + '° N'; hudLon.textContent = g.lon.toFixed(4) + '° E'; hudElev.textContent = elevAt(mouse.x, mouse.y) + ' m';
  }

  // ---- loop ----
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function frame(now, once) {
    if (!once && now - lastFrame < 1000 / 40) { requestAnimationFrame(loop); return; }
    var dt = Math.min(0.05, (now - (lastFrame || now)) / 1000); lastFrame = now;
    if (!reduce) {
      t += dt * 0.07;
      rise = ease(Math.min(1, (now - born) / 2200));
      // autopilot hill when the visitor isn't steering
      if (!mouse.real || now - mouse.last > 3500) {
        var k = now / 1000;
        mouse.tx = W * (0.62 + 0.26 * Math.sin(k * 0.21)); mouse.ty = H * (0.45 + 0.3 * Math.sin(k * 0.13 + 1.2));
        if (mouse.x < -1000) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
        mouse.ta = 0.55;
      }
      // satellite sweep
      if (!sweep.active && now >= sweep.next) { sweep.active = true; sweep.start = now; }
      if (sweep.active) {
        var p = (now - sweep.start) / SWEEP_MS;
        sweep.x = -200 + p * (W + H * 0.45 + 400);
        if (p >= 1) { sweep.active = false; sweep.next = now + SWEEP_GAP; }
      }
    }
    mouse.x += (mouse.tx - mouse.x) * 0.12; mouse.y += (mouse.ty - mouse.y) * 0.12; mouse.a += (mouse.ta - mouse.a) * 0.06;
    for (var q = pins.length - 1; q >= 0; q--) { pins[q].age += dt; if (pins[q].age > 3.4) pins.splice(q, 1); }
    sampleField(); draw(); updateHud(now);
    if (!once) requestAnimationFrame(loop);
  }
  function loop(now) { if (running) frame(now, false); }
  function start() { if (running || reduce || document.hidden) return; running = true; lastFrame = performance.now(); requestAnimationFrame(loop); }
  function stop() { running = false; }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouse.real = true; mouse.last = performance.now();
    mouse.tx = e.clientX; mouse.ty = e.clientY; mouse.ta = 1;
    if (reduce) { mouse.x = mouse.tx; mouse.y = mouse.ty; mouse.a = 1; updateHud(performance.now()); }
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mouse.last = 0; });

  var toast = document.getElementById('toast'), toastTimer;
  window.addEventListener('pointerdown', function (e) {
    if (reduce) return;
    if (e.target.closest('a, button, summary, input, textarea, select, label, .card, img, h1, h2, h3, h4, p, li, dd, dt, .tablist, .compare')) return;
    var g = geo(e.clientX, e.clientY);
    pins.push({ x: e.clientX, y: e.clientY, age: 0, amp: 1, label: g.lat.toFixed(3) + '°N ' + g.lon.toFixed(3) + '°E' });
    if (pins.length > 6) pins.shift();
    if (toast) {
      toast.textContent = 'Pin dropped · ' + g.lat.toFixed(4) + '° N  ' + g.lon.toFixed(4) + '° E · ' + elevAt(e.clientX, e.clientY) + ' m';
      toast.classList.add('show'); clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }
  });

  function onScroll() {
    scrollY = window.scrollY || 0;
    var k = Math.min(1, scrollY / window.innerHeight);
    canvas.style.setProperty('--terrain-opacity', (1 - k * 0.5).toFixed(3));
    if (reduce && !running) frame(performance.now(), true);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { resize(); onScroll(); });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  var onReduce = function (e) { reduce = e.matches; if (reduce) { rise = 1; stop(); } else start(); frame(performance.now(), true); };
  reduceMQ.addEventListener ? reduceMQ.addEventListener('change', onReduce) : reduceMQ.addListener(onReduce);
  window.__terrainRecolor = function () { readColors(); frame(performance.now(), true); };

  readColors(); resize(); onScroll(); start();
})();
