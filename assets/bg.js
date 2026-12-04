/* =========================================================
   Background, two calm modes chosen by <body data-bg="...">
   flow    : a faint data-pipeline network; small packets travel
             slowly from stage to stage (default)
   contour : a quiet topographic map (GIS pages)
   Both stay faint, run at ~30 fps, pause when the tab is hidden
   and draw a single still frame for reduced-motion users.
   ========================================================= */
(function () {
  var canvas = document.getElementById('bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var mode = document.body.getAttribute('data-bg') || 'flow';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, dpr = 1, colors = {}, running = false, last = 0;
  var mouse = { x: -9999, y: -9999, on: false };
  var firstVisit = true;
  try { firstVisit = !sessionStorage.getItem('hs-bg'); sessionStorage.setItem('hs-bg', '1'); } catch (e) {}
  var born = performance.now(), INTRO = firstVisit && !reduce ? 1800 : 500;

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    ['bg-line', 'bg-node', 'bg-packet', 'bg-glow', 'contour', 'contour-index', 'contour-near'].forEach(function (k) { colors[k] = cs.getPropertyValue('--' + k).trim(); });
  }
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------------- FLOW MODE: plexus network ----------------
     A diagonal band of points (lower-left → upper-right) joined to their
     neighbours, coloured purple → blue → teal with a slow hue drift.
     Small balls travel slowly from node to node. */
  var nodes = [], adj = [], packets = [], spawnAt = 0, R = 140, T0 = performance.now();
  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function gauss(r) { var u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function buildFlow() {
    var r = rnd(20261204), n = Math.round(Math.min(330, Math.max(90, (W * H) / 4300)));
    R = Math.max(90, Math.min(135, W / 11));
    nodes = [];
    for (var i = 0; i < n; i++) {
      var x, y;
      if (r() < 0.9) {                       // inside the diagonal band
        var t = r() * 1.1 - 0.05, off = gauss(r) * H * (0.11 + 0.05 * Math.sin(t * 5.3));
        x = t * W + off * 0.45; y = H * (0.86 - 0.74 * t) + off;
      } else { x = r() * W; y = r() * H; }     // a few loners, like the reference
      nodes.push({ bx: x, by: y, x: x, y: y, ph: r() * 6.283, amp: 3 + r() * 7, sp: 0.06 + r() * 0.1, s: r() < 0.12 ? 2.4 : 1.2 + r() * 0.9 });
    }
    packets = [];
  }
  function colorsAt(now) {
    var k = (now - T0) / 1000, shift = 16 * Math.sin(k / 28) + 8 * Math.sin(k / 11.3), dark = isDark();
    var L = dark ? 66 : 50, S = dark ? 80 : 72;
    return { a: 'hsl(' + (282 + shift) + ',' + S + '%,' + L + '%)', b: 'hsl(' + (226 + shift) + ',' + S + '%,' + (L + 4) + '%)', c: 'hsl(' + (162 + shift) + ',' + S + '%,' + (L - 2) + '%)', dark: dark };
  }
  function grad(cl) {
    var g = ctx.createLinearGradient(0, H, W, 0);
    g.addColorStop(0, cl.a); g.addColorStop(0.5, cl.b); g.addColorStop(1, cl.c); return g;
  }
  function spawn() {
    if (nodes.length < 2 || packets.length >= Math.min(26, nodes.length / 5)) return;
    var a = Math.floor(Math.random() * nodes.length); if (!adj[a] || !adj[a].length) return;
    var b = adj[a][Math.floor(Math.random() * adj[a].length)];
    packets.push({ a: a, b: b, t: 0, v: 12 + Math.random() * 12, hops: 0, max: 4 + Math.floor(Math.random() * 6) });
  }
  function drawFlow(now, dt) {
    var k = (now - T0) / 1000, i, j, n = nodes.length;
    for (i = 0; i < n; i++) { var p = nodes[i]; if (!reduce) { p.x = p.bx + Math.cos(k * p.sp + p.ph) * p.amp; p.y = p.by + Math.sin(k * p.sp * 1.3 + p.ph) * p.amp; } }
    // neighbours (plexus): link to the closest few within R
    adj = []; for (i = 0; i < n; i++) adj.push([]);
    var near = [new Path2D(), new Path2D(), new Path2D()], hot = new Path2D(), R2 = R * R;
    for (i = 0; i < n; i++) {
      var cand = [];
      for (j = i + 1; j < n; j++) { var dx = nodes[j].x - nodes[i].x, dy = nodes[j].y - nodes[i].y, d2 = dx * dx + dy * dy; if (d2 < R2) cand.push([d2, j]); }
      cand.sort(function (u, v) { return u[0] - v[0]; });
      for (var c = 0; c < cand.length && c < 5; c++) {
        j = cand[c][1]; adj[i].push(j); adj[j].push(i);
        var q = Math.sqrt(cand[c][0]) / R, bucket = q < 0.45 ? 0 : q < 0.75 ? 1 : 2;
        var mx = (nodes[i].x + nodes[j].x) / 2 - mouse.x, my = (nodes[i].y + nodes[j].y) / 2 - mouse.y;
        var path = mouse.on && mx * mx + my * my < 170 * 170 ? hot : near[bucket];
        path.moveTo(nodes[i].x, nodes[i].y); path.lineTo(nodes[j].x, nodes[j].y);
      }
    }
    var cl = colorsAt(now), g = grad(cl), intro = Math.min(1, (now - born) / INTRO), base = cl.dark ? 0.34 : 0.17;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 0.8; ctx.strokeStyle = g;
    [1, 0.62, 0.32].forEach(function (a, b) { ctx.globalAlpha = base * a * intro; ctx.stroke(near[b]); });
    ctx.globalAlpha = Math.min(1, base * 2.2) * intro; ctx.lineWidth = 1; ctx.stroke(hot);
    // nodes with a soft glow
    ctx.fillStyle = g;
    var glow = new Path2D(), dots = new Path2D();
    for (i = 0; i < n; i++) {
      var nd = nodes[i], tw = 1 + 0.25 * Math.sin(k * 1.3 + nd.ph), s = nd.s * tw;
      if (mouse.on) { var ex = nd.x - mouse.x, ey = nd.y - mouse.y; if (ex * ex + ey * ey < 150 * 150) s *= 1.6; }
      dots.moveTo(nd.x + s, nd.y); dots.arc(nd.x, nd.y, s, 0, 6.283);
      glow.moveTo(nd.x + s * 3.2, nd.y); glow.arc(nd.x, nd.y, s * 3.2, 0, 6.283);
    }
    ctx.globalAlpha = (cl.dark ? 0.16 : 0.07) * intro; ctx.fill(glow);
    ctx.globalAlpha = (cl.dark ? 0.95 : 0.5) * intro; ctx.fill(dots);
    if (cl.dark) { ctx.globalAlpha = 0.55 * intro; ctx.fillStyle = '#ffffff'; for (i = 0; i < n; i += 3) { ctx.beginPath(); ctx.arc(nodes[i].x, nodes[i].y, nodes[i].s * 0.5, 0, 6.283); ctx.fill(); } ctx.fillStyle = g; }
    // travelling balls
    if (!reduce) {
      if (now > spawnAt) { spawn(); spawnAt = now + 380 + Math.random() * 520; }
      for (i = packets.length - 1; i >= 0; i--) {
        var pk = packets[i], A = nodes[pk.a], B = nodes[pk.b], len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
        pk.t += (pk.v * dt) / len;
        if (pk.t >= 1) {
          var opts = (adj[pk.b] || []).filter(function (x) { return x !== pk.a; });
          if (opts.length && pk.hops < pk.max) { pk.a = pk.b; pk.b = opts[Math.floor(Math.random() * opts.length)]; pk.t = 0; pk.hops++; }
          else { packets.splice(i, 1); continue; }
          A = nodes[pk.a]; B = nodes[pk.b];
        }
        var x = A.x + (B.x - A.x) * pk.t, y = A.y + (B.y - A.y) * pk.t;
        var fade = (pk.hops === 0 ? Math.min(1, pk.t * 3) : 1) * (pk.hops >= pk.max ? Math.min(1, (1 - pk.t) * 3) : 1) * intro;
        ctx.fillStyle = g; ctx.globalAlpha = (cl.dark ? 0.35 : 0.22) * fade; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.283); ctx.fill();
        ctx.fillStyle = cl.dark ? '#ffffff' : g; ctx.globalAlpha = (cl.dark ? 0.95 : 0.85) * fade; ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------------- CONTOUR MODE (calm) ---------------- */
  var F3 = 1 / 3, G3 = 1 / 6, perm = new Uint8Array(512), pm12 = new Uint8Array(512);
  var grad3 = [1,1,0,-1,1,0,1,-1,0,-1,-1,0,1,0,1,-1,0,1,1,0,-1,-1,0,-1,0,1,1,0,-1,1,0,1,-1,0,-1,-1];
  (function (s) { var p = new Uint8Array(256), i; for (i = 0; i < 256; i++) p[i] = i; for (i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; var r = s % (i + 1), t = p[i]; p[i] = p[r]; p[r] = t; } for (i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm12[i] = perm[i] % 12; } })(52520134);
  function noise3(x, y, z) {
    var s = (x + y + z) * F3, i = Math.floor(x + s), j = Math.floor(y + s), k = Math.floor(z + s), t = (i + j + k) * G3, x0 = x - (i - t), y0 = y - (j - t), z0 = z - (k - t), i1, j1, k1, i2, j2, k2;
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
  var cell = 16, cols = 0, rows = 0, field = null, tt = 0, hill = { x: -9999, y: -9999, a: 0 };
  function buildContour() { cell = Math.max(12, Math.min(18, Math.round(W / 110))); cols = Math.ceil(W / cell) + 2; rows = Math.ceil(H / cell) + 2; field = new Float32Array(cols * rows); }
  function drawContour(now, dt) {
    if (!reduce) tt += dt * 0.009;  // slow drift: the map should breathe, not swim
    hill.x += (mouse.x - hill.x) * 0.035; hill.y += (mouse.y - hill.y) * 0.035; hill.a += ((mouse.on ? 1 : 0) - hill.a) * 0.025;
    var s = 0.0019, R2 = 2 * 140 * 140;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x = i * cell, y = j * cell, v = noise3(x * s, y * s, tt) * 0.9 + noise3(x * s * 2.3 + 40, y * s * 2.3, tt * 1.3) * 0.3 + (x / W) * 0.5;
      if (hill.a > 0.01) { var dx = x - hill.x, dy = y - hill.y; v += 0.3 * hill.a * Math.exp(-(dx * dx + dy * dy) / R2); }
      field[j * cols + i] = v;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var P = [new Path2D(), new Path2D(), new Path2D()], STEP = 0.1, BASE = -2, px = new Float32Array(8), near2 = 200 * 200;
    for (j = 0; j < rows - 1; j++) for (i = 0; i < cols - 1; i++) {
      var k = j * cols + i, a = field[k], b = field[k + 1], c = field[k + cols + 1], d = field[k + cols];
      var l0 = Math.ceil((Math.min(a, b, c, d) - BASE) / STEP), l1 = Math.floor((Math.max(a, b, c, d) - BASE) / STEP);
      if (l1 < l0) continue;
      var x0 = i * cell, y0 = j * cell, x1 = x0 + cell, y1 = y0 + cell, ddx = x0 - hill.x, ddy = y0 - hill.y, nr = hill.a > 0.1 && ddx * ddx + ddy * ddy < near2;
      for (var l = l0; l <= l1; l++) {
        var vv = BASE + l * STEP, n = 0;
        if ((a < vv) !== (b < vv)) { px[n++] = x0 + cell * (vv - a) / (b - a); px[n++] = y0; }
        if ((b < vv) !== (c < vv)) { px[n++] = x1; px[n++] = y0 + cell * (vv - b) / (c - b); }
        if ((d < vv) !== (c < vv)) { px[n++] = x0 + cell * (vv - d) / (c - d); px[n++] = y1; }
        if ((a < vv) !== (d < vv)) { px[n++] = x0; px[n++] = y0 + cell * (vv - a) / (d - a); }
        if (n < 4) continue;
        var path = nr ? P[2] : (((l % 5) + 5) % 5 === 0 ? P[1] : P[0]);
        path.moveTo(px[0], px[1]); path.lineTo(px[2], px[3]); if (n === 8) { path.moveTo(px[4], px[5]); path.lineTo(px[6], px[7]); }
      }
    }
    var fadeIn = Math.min(1, (now - born) / INTRO);
    ctx.globalAlpha = fadeIn * 0.6;   // kept faint so the content stays in front
    ctx.lineWidth = 1; ctx.strokeStyle = colors.contour; ctx.stroke(P[0]);
    ctx.lineWidth = 1.2; ctx.strokeStyle = colors['contour-index']; ctx.stroke(P[1]);
    ctx.globalAlpha = fadeIn * 0.45;
    ctx.lineWidth = 1; ctx.strokeStyle = colors['contour-near']; ctx.stroke(P[2]);
    ctx.globalAlpha = 1;
  }

  /* ---------------- shared loop ---------------- */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75); W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    mode === 'contour' ? buildContour() : buildFlow();
    frame(performance.now(), true);
  }
  function frame(now, once) {
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    mode === 'contour' ? drawContour(now, dt) : drawFlow(now, dt);
    if (!once && running) setTimeout(function () { requestAnimationFrame(function (t) { frame(t, false); }); }, 1000 / 30 - 4);
  }
  function start() { if (running || reduce || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(function (t) { frame(t, false); }); }
  function stop() { running = false; }

  window.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; if (reduce) frame(performance.now(), true); }, { passive: true });
  document.addEventListener('pointerleave', function () { mouse.on = false; });
  window.addEventListener('scroll', function () { var k = Math.min(1, window.scrollY / window.innerHeight); canvas.style.opacity = (1 - k * 0.45).toFixed(3); }, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  window.__bgRecolor = function () { readColors(); resize(); };
  readColors(); resize(); start();
})();
