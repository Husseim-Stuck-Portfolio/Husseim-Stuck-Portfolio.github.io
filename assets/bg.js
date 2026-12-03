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

  /* ---------------- FLOW MODE ---------------- */
  var nodes = [], edges = [], out = [], packets = [], staticLayer = null, spawnAt = 0;
  function bez(e, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * e.x0 + b * e.x1 + c * e.x2 + d * e.x3, a * e.y0 + b * e.y1 + c * e.y2 + d * e.y3];
  }
  function buildFlow() {
    var r = rnd(20260204), colW = Math.max(150, Math.min(230, W / 7)), cols = Math.ceil(W / colW) + 1;
    nodes = []; edges = []; out = [];
    var byCol = [];
    for (var c = 0; c < cols; c++) {
      var n = 3 + Math.floor(r() * 4), list = [];
      for (var i = 0; i < n; i++) {
        var y = (H * 0.08) + (H * 0.84) * ((i + 0.2 + r() * 0.6) / n);
        var node = { x: c * colW + (r() - 0.5) * colW * 0.35 + colW * 0.3, y: y, s: r() < 0.18 ? 6 : 4, glow: 0, id: nodes.length, w: Math.min(1, 0.35 + (c * colW) / W) };
        nodes.push(node); list.push(node); out.push([]);
      }
      byCol.push(list);
    }
    for (c = 0; c < byCol.length - 1; c++) {
      byCol[c].forEach(function (a) {
        var next = byCol[c + 1].slice().sort(function (p, q) { return Math.abs(p.y - a.y) - Math.abs(q.y - a.y); });
        var k = r() < 0.45 ? 2 : 1;
        for (var j = 0; j < k && j < next.length; j++) {
          var b = next[j], dx = (b.x - a.x) * 0.5;
          var e = { a: a, b: b, x0: a.x, y0: a.y, x1: a.x + dx, y1: a.y, x2: b.x - dx, y2: b.y, x3: b.x, y3: b.y };
          e.len = Math.hypot(b.x - a.x, b.y - a.y) * 1.08; e.w = Math.min(a.w, b.w);
          edges.push(e); out[a.id].push(e);
        }
      });
    }
    // static layer: dot grid + edges + nodes
    staticLayer = document.createElement('canvas');
    staticLayer.width = canvas.width; staticLayer.height = canvas.height;
    var s = staticLayer.getContext('2d'); s.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.fillStyle = colors['bg-line'];
    for (var gx = 14; gx < W; gx += 28) for (var gy = 14; gy < H; gy += 28) { s.globalAlpha = 0.35 * (0.3 + 0.7 * gx / W); s.fillRect(gx, gy, 1, 1); }
    s.lineWidth = 1; s.strokeStyle = colors['bg-line'];
    edges.forEach(function (e) { s.globalAlpha = e.w; s.beginPath(); s.moveTo(e.x0, e.y0); s.bezierCurveTo(e.x1, e.y1, e.x2, e.y2, e.x3, e.y3); s.stroke(); });
    s.fillStyle = colors['bg-node'];
    nodes.forEach(function (n) { s.globalAlpha = n.w; roundRect(s, n.x - n.s / 2, n.y - n.s / 2, n.s, n.s, 1.5); s.fill(); });
    s.globalAlpha = 1;
    packets = [];
  }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function spawn() {
    if (!edges.length || packets.length > 12) return;
    var e = edges[Math.floor(Math.random() * edges.length)];
    packets.push({ e: e, t: 0, v: 22 + Math.random() * 16, hops: 0, life: 1 });
  }
  function drawFlow(now, dt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    var intro = Math.min(1, (now - born) / INTRO);
    ctx.globalAlpha = intro; ctx.drawImage(staticLayer, 0, 0); ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // cursor: gently light up nearby nodes and their edges
    if (mouse.on) {
      ctx.lineWidth = 1; ctx.strokeStyle = colors['bg-packet'];
      nodes.forEach(function (n) {
        var d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (d < 160) {
          var a = (1 - d / 160) * 0.5;
          ctx.globalAlpha = a * 0.6;
          out[n.id].forEach(function (e) { ctx.beginPath(); ctx.moveTo(e.x0, e.y0); ctx.bezierCurveTo(e.x1, e.y1, e.x2, e.y2, e.x3, e.y3); ctx.stroke(); });
          ctx.globalAlpha = a; ctx.fillStyle = colors['bg-packet']; roundRect(ctx, n.x - 3, n.y - 3, 6, 6, 2); ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    }
    if (!reduce) {
      if (now > spawnAt) { spawn(); spawnAt = now + 650 + Math.random() * 700; }
      for (var i = packets.length - 1; i >= 0; i--) {
        var p = packets[i];
        p.t += (p.v * dt) / p.e.len;
        if (p.t >= 1) {
          p.e.b.glow = 1;
          var nxt = out[p.e.b.id];
          if (nxt.length && p.hops < 6 && Math.random() < 0.8) { p.e = nxt[Math.floor(Math.random() * nxt.length)]; p.t = 0; p.hops++; }
          else { packets.splice(i, 1); continue; }
        }
        var pt = bez(p.e, p.t), fade = Math.min(1, p.t * 4, (1 - p.t) * 4 + (p.hops < 6 ? 1 : 0)) * p.e.w;
        ctx.fillStyle = colors['bg-glow']; ctx.globalAlpha = 0.5 * fade; ctx.beginPath(); ctx.arc(pt[0], pt[1], 5, 0, 6.283); ctx.fill();
        ctx.fillStyle = colors['bg-packet']; ctx.globalAlpha = 0.75 * fade; ctx.beginPath(); ctx.arc(pt[0], pt[1], 1.6, 0, 6.283); ctx.fill();
      }
      nodes.forEach(function (n) {
        if (n.glow > 0.01) {
          ctx.globalAlpha = n.glow * 0.45 * n.w; ctx.fillStyle = colors['bg-packet'];
          roundRect(ctx, n.x - 3.5, n.y - 3.5, 7, 7, 2); ctx.fill();
          n.glow *= Math.pow(0.25, dt);
        }
      });
      ctx.globalAlpha = 1;
    }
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
    if (!reduce) tt += dt * 0.025;
    hill.x += (mouse.x - hill.x) * 0.08; hill.y += (mouse.y - hill.y) * 0.08; hill.a += ((mouse.on ? 1 : 0) - hill.a) * 0.04;
    var s = 0.0019, R2 = 2 * 140 * 140;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x = i * cell, y = j * cell, v = noise3(x * s, y * s, tt) * 0.9 + noise3(x * s * 2.3 + 40, y * s * 2.3, tt * 1.3) * 0.3 + (x / W) * 0.5;
      if (hill.a > 0.01) { var dx = x - hill.x, dy = y - hill.y; v += 0.45 * hill.a * Math.exp(-(dx * dx + dy * dy) / R2); }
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
    ctx.globalAlpha = Math.min(1, (now - born) / INTRO);
    ctx.lineWidth = 1; ctx.strokeStyle = colors.contour; ctx.stroke(P[0]);
    ctx.lineWidth = 1.3; ctx.strokeStyle = colors['contour-index']; ctx.stroke(P[1]);
    ctx.lineWidth = 1.1; ctx.strokeStyle = colors['contour-near']; ctx.stroke(P[2]);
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
