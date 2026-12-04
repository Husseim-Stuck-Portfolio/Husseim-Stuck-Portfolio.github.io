/* =========================================================
   RECRUITER RUN v3
   An instant-start runner: pick a recruiter type, jump the real pain points
   of recruiting in 2026 and reach the perfect candidate in about a minute.
   ========================================================= */
(function () {
  'use strict';
  var I18N = document.getElementById('rr-i18n');
  var T = I18N ? JSON.parse(I18N.textContent) : {};
  var LANG = document.documentElement.lang || 'en';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Helvetica Neue", system-ui, sans-serif';
  var fmt = function (s, o) { return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); };
  var num = function (x) { return Math.round(x).toLocaleString(LANG); };
  var rand = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var rf = function (a, b) { return a + Math.random() * (b - a); };
  var track = function (n, p) { if (window.hsTrack) window.hsTrack(n, p); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  };

  /* ---------------- the six recruiter types ---------------- */
  var ORDER = ['hunter', 'matchmaker', 'connector', 'advocate', 'analyst', 'closer'];
  // the cast: mixed ages, skin tones and looks, and roles against the usual stereotypes
  // (a woman closer with silver hair, a man as the empathic advocate and in pink as the matchmaker)
  var PERS = {
    hunter: { body: '#16a34a', hair: '#1a1210', skin: '#7b4a2d', acc: 'cap', hs: 'braids', tint: '#dcfce7', jumps: 2 },
    matchmaker: { body: '#db2777', hair: '#2a1a12', skin: '#c68a5e', acc: 'heart', beard: 1, tint: '#fce7f3', slow: 0.88 },
    connector: { body: '#0d9488', hair: '#111827', skin: '#d8a47f', acc: 'headset', hs: 'hijab', scarf: '#6d28d9', tint: '#ccfbf1', magnet: 1 },
    advocate: { body: '#d97706', hair: '#24160d', skin: '#9a5f3c', acc: 'curls', beard: 1, tint: '#fef3c7', lives: 4, inv: 2.3 },
    analyst: { body: '#2563eb', hair: '#0f0f14', skin: '#f1d1b0', acc: 'glasses', hs: 'bun', tint: '#dbeafe', shieldEvery: 15 },
    closer: { body: '#1e293b', hair: '#d1d5db', skin: '#f0c7a0', acc: 'lapel', hs: 'bob', tint: '#e2e8f0', mult: 1.5 }
  };
  var CAND = { body: '#f5b400', hair: '#4a2c1d', skin: '#e3b08a', acc: 'star', hs: 'long', chair: 1, fem: 1 };

  /* ---------------- drawing helpers (shared by avatars and the game) ---------------- */
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function heart(ctx, x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.3); ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); ctx.fill(); }
  // feet at (x, feet); mode: run | air | duck | idle | wave
  // modes: run | air | duck | idle | wave | sign | hold | toast; returns the front hand in canvas space
  function person(ctx, x, feet, c, ph, mode, s, t, ex) {
    ctx.save(); ctx.translate(x, feet); ctx.scale(s, s);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var suit = ex && ex.suit, blazer = c.acc === 'lapel' ? '#7c2d12' : '#1f2a44';
    var sw = Math.sin(ph), legs = suit ? '#a8865f' : '#2b2b3c', top = c.hs === 'hijab' ? c.scarf : c.hair, hand = null;
    if (mode === 'duck') {
      ctx.strokeStyle = legs; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-14 + sw * 4, 0); ctx.moveTo(2, -12); ctx.lineTo(8 - sw * 4, 0); ctx.stroke();
      ctx.fillStyle = c.body; rrect(ctx, -17, -29, 32, 18, 9); ctx.fill();
      if (c.hs === 'hijab') { ctx.fillStyle = c.scarf; ctx.beginPath(); ctx.arc(17, -21, 11.5, 0, 7); ctx.fill(); }
      ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(c.hs === 'hijab' ? 20 : 18, -21, c.hs === 'hijab' ? 7.6 : 9.5, 0, 7); ctx.fill();
      if (c.hs !== 'hijab') { ctx.fillStyle = top; ctx.beginPath(); ctx.arc(18, -23, 9.8, Math.PI * 1.05, Math.PI * 2.05); ctx.fill(); }
      if (c.acc === 'glasses') { ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(22, -21, 2.6, 0, 7); ctx.stroke(); }
      ctx.restore(); return null;
    }
    var seated = !!c.chair, calm = mode !== 'run' && mode !== 'air';
    var bob = seated ? 0 : mode === 'run' ? Math.abs(Math.cos(ph)) * 2 : calm ? Math.sin(t * 2.4) * 0.8 : 0;
    var hip = (seated ? -23 : -26) - bob;
    if (seated) {
      // wheelchair: push handles, big wheel, caster, seat; legs bent forward
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-9, hip + 3); ctx.lineTo(-12, hip - 19); ctx.lineTo(-17, hip - 20); ctx.stroke();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.arc(-2, -13, 13, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.beginPath();
      for (var q = 0; q < 4; q++) { var an = q * Math.PI / 4 + (ex && ex.roll || 0); ctx.moveTo(-2 + Math.cos(an) * 12, -13 + Math.sin(an) * 12); ctx.lineTo(-2 - Math.cos(an) * 12, -13 - Math.sin(an) * 12); }
      ctx.stroke();
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(17, -3, 3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-7, hip + 3); ctx.lineTo(14, hip + 3); ctx.lineTo(17, -3); ctx.stroke();
      ctx.strokeStyle = legs; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-2, hip); ctx.lineTo(13, hip + 1); ctx.lineTo(15, -5); ctx.stroke();
      ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(15, -4); ctx.lineTo(20, -4); ctx.stroke();
    } else {
      ctx.strokeStyle = legs; ctx.lineWidth = 5; ctx.beginPath();
      if (mode === 'air') { ctx.moveTo(-3, hip); ctx.lineTo(-10, hip + 14); ctx.lineTo(-4, hip + 24); ctx.moveTo(3, hip); ctx.lineTo(11, hip + 12); ctx.lineTo(16, hip + 20); }
      else if (mode === 'run') { ctx.moveTo(-2, hip); ctx.lineTo(-2 + sw * 11, 0); ctx.moveTo(2, hip); ctx.lineTo(2 - sw * 11, 0); }
      else { ctx.moveTo(-3, hip); ctx.lineTo(-4, 0); ctx.moveTo(3, hip); ctx.lineTo(4, 0); }
      ctx.stroke();
    }
    var armA = seated ? 3 : mode === 'run' ? sw * 10 : mode === 'air' ? -8 : 2;
    ctx.strokeStyle = c.skin; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(0, hip - 20); ctx.lineTo(-2 - armA, hip - 6); ctx.stroke();
    // long hair and braids hang behind the body
    if (c.hs === 'long') { ctx.fillStyle = c.hair; rrect(ctx, -11.5, hip - 44, 11, 25, 5.5); ctx.fill(); }
    if (c.hs === 'braids') { ctx.fillStyle = c.hair; for (var b = 0; b < 5; b++) { ctx.beginPath(); ctx.arc(-8.5 - b * 0.5, hip - 35 + b * 4.6, 3.3 - b * 0.22, 0, 7); ctx.fill(); } }
    ctx.fillStyle = suit ? blazer : c.body; rrect(ctx, -11, hip - 28, 22, 31, 9); ctx.fill();
    if (suit) {
      ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.moveTo(-4, hip - 27.5); ctx.lineTo(1, hip - 14); ctx.lineTo(6, hip - 27.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-5, hip - 27); ctx.lineTo(0, hip - 12); ctx.moveTo(7, hip - 27); ctx.lineTo(2, hip - 12); ctx.stroke();
      ctx.fillStyle = c.body; ctx.beginPath(); ctx.moveTo(4, hip - 19); ctx.lineTo(9, hip - 19); ctx.lineTo(6.5, hip - 15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8a317'; circ(1, hip - 6, 1); ctx.fill();
    }
    else if (c.acc === 'lapel') {
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.moveTo(-6, hip - 27); ctx.lineTo(1, hip - 12); ctx.lineTo(8, hip - 27); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(-2, hip - 27); ctx.lineTo(1, hip - 17); ctx.lineTo(4, hip - 27); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8a317'; ctx.beginPath(); ctx.arc(6.5, hip - 19, 2, 0, 7); ctx.fill();
    }
    else if (c.acc === 'heart') heart(ctx, 3, hip - 19, 7, '#fff');
    else if (c.acc === 'star') { ctx.fillStyle = '#fff'; ctx.font = '700 9px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 2, hip - 14); }
    else { ctx.fillStyle = 'rgba(255,255,255,.88)'; rrect(ctx, 1, hip - 16, 7, 9, 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-4, hip - 27); ctx.lineTo(4, hip - 16); ctx.stroke(); }
    ctx.strokeStyle = c.skin; ctx.lineWidth = 4.5; ctx.beginPath();
    var reach = ex && ex.reach || 0;
    if (mode === 'wave') { var w = Math.sin(t * 9) * 5; ctx.moveTo(2, hip - 22); ctx.lineTo(10, hip - 34 + w * 0.3); ctx.lineTo(13 + w, hip - 46); }
    else if (mode === 'sign') { var sg = Math.sin(t * 16) * 1.6; ctx.moveTo(2, hip - 20); ctx.lineTo(11, hip - 12); ctx.lineTo(20 + sg, hip - 10 + Math.cos(t * 11) * 0.8); hand = [20 + sg, hip - 10]; }
    else if (mode === 'hold') { ctx.moveTo(2, hip - 21); ctx.lineTo(12, hip - 25); ctx.lineTo(19, hip - 34); hand = [19, hip - 34]; }
    else if (mode === 'toast') { ctx.moveTo(2, hip - 21); ctx.lineTo(11 + reach * 3, hip - 31); ctx.lineTo(15 + reach * 7, hip - 43); hand = [15 + reach * 7, hip - 43]; }
    else { ctx.moveTo(2, hip - 20); ctx.lineTo(4 + armA, hip - 6); }
    ctx.stroke();
    var hy = hip - 38;
    // hair and scarves behind the head
    if (c.hs === 'bun') { ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(-8, hy - 8, 5.4, 0, 7); ctx.fill(); }
    if (c.hs === 'bob') { ctx.fillStyle = c.hair; rrect(ctx, -10.5, hy - 7, 14, 18, 6); ctx.fill(); }
    if (c.hs === 'long') { ctx.fillStyle = c.hair; rrect(ctx, -11, hy - 6, 10, 16, 5); ctx.fill(); }
    if (c.hs === 'hijab') {
      ctx.fillStyle = c.scarf; ctx.beginPath(); ctx.arc(1.5, hy - 0.5, 12.8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-11, hy + 2); ctx.lineTo(-12.5, hy + 15); ctx.lineTo(10, hy + 15); ctx.lineTo(12, hy + 6); ctx.closePath(); ctx.fill();
    }
    if (c.acc === 'curls') { ctx.fillStyle = c.hair; [[-8, -3], [-4, -9], [3, -11], [9, -7], [11, 0], [-10, 4]].forEach(function (p) { ctx.beginPath(); ctx.arc(1 + p[0], hy + p[1], 5.2, 0, 7); ctx.fill(); }); }
    ctx.fillStyle = c.skin; ctx.beginPath(); if (c.hs === 'hijab') ctx.arc(4.5, hy + 1, 8.3, 0, 7); else ctx.arc(2, hy, 10, 0, 7); ctx.fill();
    if (c.hs !== 'hijab' && c.acc !== 'curls') { ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(1, hy - 2, 10.5, Math.PI * 0.95, Math.PI * 2.02); ctx.fill(); }
    if (c.beard) { ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(2, hy, 10.3, 0.04 * Math.PI, 0.84 * Math.PI); ctx.arc(4.5, hy + 0.6, 6.4, 0.82 * Math.PI, 0.08 * Math.PI, true); ctx.closePath(); ctx.fill(); }
    if (c.acc === 'cap' && !suit) { ctx.fillStyle = c.body; ctx.beginPath(); ctx.arc(2, hy - 3, 10.6, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(2, hy - 5, 15, 3.4); }
    if (c.acc === 'headset') { ctx.strokeStyle = '#111827'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(2, hy - 1, 13, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = '#111827'; rrect(ctx, -12, hy - 3, 4, 8, 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-10, hy + 5); ctx.quadraticCurveTo(-6, hy + 12, 5, hy + 9); ctx.stroke(); }
    ctx.fillStyle = '#1b1b2a'; ctx.beginPath(); ctx.arc(7.5, hy + 1, 1.4, 0, 7); ctx.fill();
    if (c.fem) { ctx.strokeStyle = '#1b1b2a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6.2, hy - 0.6); ctx.lineTo(5.2, hy - 2.2); ctx.moveTo(7.6, hy - 0.8); ctx.lineTo(7.4, hy - 2.6); ctx.stroke(); ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(-1, hy + 6.5, 1.8, 0, 7); ctx.fill(); }
    if (c.acc === 'glasses') { ctx.strokeStyle = '#111'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(7, hy + 1, 3.2, 0, 7); ctx.moveTo(4, hy + 0.5); ctx.lineTo(-2, hy - 1); ctx.stroke(); }
    ctx.strokeStyle = c.beard ? 'rgba(255,236,224,.9)' : c.fem ? '#db2777' : 'rgba(90,40,30,.75)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(7, hy + 4.5, 2.6, 0.2, Math.PI - 0.6); ctx.stroke();
    ctx.restore();
    return hand ? { x: x + hand[0] * s, y: feet + hand[1] * s } : null;
  }
  function avatar(cv, pid) {
    var c = PERS[pid] || CAND, ctx = cv.getContext('2d'), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = 88 * d; cv.height = 88 * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.arc(44, 44, 44, 0, 7); ctx.clip();
    var g = ctx.createLinearGradient(0, 0, 0, 88); g.addColorStop(0, c.tint || '#fff7d6'); g.addColorStop(1, '#ffffff'); ctx.fillStyle = g; ctx.fillRect(0, 0, 88, 88);
    person(ctx, 42, 156, c, 0, 'idle', 1.85, 0);
    ctx.restore();
  }
  document.querySelectorAll('canvas[data-ava]').forEach(function (cv) { avatar(cv, cv.getAttribute('data-ava')); });

  var R = document.querySelector('[data-rr]');
  if (!R) return;
  var $ = function (s) { return R.querySelector(s); };
  var $$ = function (s) { return [].slice.call(R.querySelectorAll(s)); };

  /* ---------------- obstacles: real recruiting pain points, by hiring stage ---------------- */
  var OB = {
    ghost: { e: '👻', w: 40, h: 46, st: 1, c: '#a8a2d6', a: 'float' },
    aicv: { e: '📄', w: 66, h: 40, st: 1, c: '#8fb0ea', a: 'flutter' },
    inmail: { e: '📨', w: 44, h: 32, st: 1, c: '#7c9cff', fly: 1, a: 'flap' },
    unicorn: { e: '🦄', w: 48, h: 58, st: 1, c: '#f19ccb', a: 'gallop' },
    calendar: { e: '📅', w: 44, h: 44, st: 2, c: '#f08a8a', a: 'flip' },
    deepfake: { e: '🎭', w: 44, h: 50, st: 2, c: '#c08ff0', a: 'glitch' },
    aicheat: { e: '💻', w: 50, h: 44, st: 2, c: '#94a3b8', a: 'laptop' },
    slack: { e: '💬', w: 44, h: 32, st: 2, c: '#f7c548', fly: 1, a: 'typing' },
    req: { e: '🔄', w: 42, h: 44, st: 2, c: '#f2a65c', a: 'spin' },
    more: { e: '🙈', w: 44, h: 46, st: 2, c: '#7ccfb4', a: 'monkeys' },
    refs: { e: '📋', w: 44, h: 48, st: 3, c: '#d2a679', a: 'check' },
    counter: { e: '💸', w: 42, h: 46, st: 3, c: '#6fcf97', a: 'cash' },
    freeze: { e: '❄️', w: 50, h: 58, st: 3, c: '#7cc8f0', a: 'spin' },
    rto: { e: '🏢', w: 46, h: 64, st: 3, c: '#9aa5bd', a: 'lights' },
    replyall: { e: '🔔', w: 44, h: 32, st: 3, c: '#ff965c', fly: 1, a: 'ring' },
    flock: { e: '📄', w: 30, h: 22, st: 2, c: '#94a3b8', fly: 1, a: 'flock', special: 1 }
  };
  var ALL_OB = Object.keys(OB);
  var SPECIAL = { boss: { e: '📥', st: 3, c: '#ef4444' } };
  var KNOWN = ALL_OB.concat(['boss']);
  var PW = { coffee: '☕', referral: '🤝', brand: '⭐' };
  var RANK_AT = [0, 2000, 4500, 7000, 9500, 12000];
  var BUCKETS = [0, 500, 1000, 2000, 3000, 4500, 6000, 8000, 10000, 12500, 15000, 18000];
  var G = 2600, JV = 880, GOAL = 34000, CAP = 150, KM = 1200;

  /* ---------------- canvas setup ---------------- */
  var cv = $('.rr-canvas'), ctx = cv.getContext('2d'), Wd = 800, H = 300, gy = 254;
  var deco = null, S = null, raf = 0, last = 0, keys = {}, inView = true, pid = store.get('hs-rr-type', 'hunter');
  if (!PERS[pid]) pid = 'hunter';
  function dark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function size() {
    var r = cv.getBoundingClientRect(); if (!r.width) return;
    var d = Math.min(2, window.devicePixelRatio || 1);
    H = 300; Wd = Math.max(320, r.width * (H / r.height)); gy = H - 46;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    ctx.setTransform(cv.width / Wd, 0, 0, cv.height / H, 0, 0);
    if (!deco) makeDeco();
  }
  function makeDeco() {
    deco = { win: [], wall: [], desk: [], lights: [] };
    for (var x = 0; x < 2400; x += 520) deco.win.push({ x: x + rf(0, 60), w: rf(190, 240), city: Array.apply(null, Array(9)).map(function () { return [rf(0, 1), rf(0.25, 0.9), rf(0.06, 0.13)]; }) });
    var kinds = ['board', 'banner', 'clock', 'tv', 'board', 'poster', 'banner', 'tv'];
    for (x = 120, i = 0; x < 2400; i++) { var k = kinds[i % kinds.length]; deco.wall.push({ x: x, k: k, seed: Math.random() }); x += { board: 210, banner: 170, clock: 90, tv: 170, poster: 120 }[k] + rf(40, 110); }
    for (x = 60; x < 2400; x += rf(150, 230)) deco.desk.push({ x: x, plant: Math.random() < 0.3, mug: Math.random() < 0.6, lid: Math.random() });
    for (x = 40; x < 2400; x += 200) deco.lights.push({ x: x });
    var i;
  }
  /* office backdrop, drawn in three parallax layers so the scene reads as "a recruiting team at work" */
  function wrapX(x0, f, sc, span) { return ((x0 - sc * f) % span + span) % span - 120; }
  function drawBackdrop(D, sc, now) {
    var t = now / 1000, wallTop = D ? '#141326' : '#f6f4fd', wallBot = D ? '#18172d' : '#efecfa';
    var g = ctx.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, wallTop); g.addColorStop(1, wallBot);
    ctx.fillStyle = g; ctx.fillRect(-10, -10, Wd + 20, gy + 10);
    // ceiling lights
    deco.lights.forEach(function (l) { var x = wrapX(l.x, 0.18, sc, 2400); if (x > Wd + 80) return;
      ctx.fillStyle = D ? 'rgba(255,240,200,.12)' : 'rgba(255,255,255,.95)'; rrect(ctx, x, 6, 74, 6, 3); ctx.fill();
      var lg = ctx.createLinearGradient(0, 12, 0, 70); lg.addColorStop(0, D ? 'rgba(255,236,180,.07)' : 'rgba(255,255,255,.55)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x + 74, 12); ctx.lineTo(x + 100, 70); ctx.lineTo(x - 26, 70); ctx.fill(); });
    // windows with the city outside
    deco.win.forEach(function (w) { var x = wrapX(w.x, 0.12, sc, 2400), y = 30, h = 120; if (x > Wd + 20 || x + w.w < -20) return;
      var sg = ctx.createLinearGradient(0, y, 0, y + h); sg.addColorStop(0, D ? '#1b2440' : '#dbeafe'); sg.addColorStop(1, D ? '#263052' : '#eef5ff');
      ctx.fillStyle = sg; ctx.fillRect(x, y, w.w, h);
      ctx.fillStyle = D ? 'rgba(120,130,200,.25)' : 'rgba(150,165,210,.35)';
      w.city.forEach(function (b) { var bw = w.w * b[2], bh = h * b[1] * 0.75; ctx.fillRect(x + b[0] * (w.w - bw), y + h - bh, bw, bh); });
      ctx.strokeStyle = D ? '#2e2c4d' : '#ffffff'; ctx.lineWidth = 4; ctx.strokeRect(x, y, w.w, h);
      ctx.lineWidth = 2; ctx.beginPath(); for (var m = 1; m < 3; m++) { ctx.moveTo(x + w.w * m / 3, y); ctx.lineTo(x + w.w * m / 3, y + h); } ctx.stroke(); });
    // wall: pipeline boards, hiring banners, clocks, video calls
    deco.wall.forEach(function (it) { var x = wrapX(it.x, 0.3, sc, 2400); if (x > Wd + 40 || x < -240) return; wallItem(it, x, D, t); });
    // back row of desks with laptops (pale, so they never look like obstacles)
    var deskY = gy - 34;
    deco.desk.forEach(function (d) { var x = wrapX(d.x, 0.42, sc, 2400); if (x > Wd + 40) return;
      ctx.globalAlpha = D ? 0.5 : 0.55;
      ctx.fillStyle = D ? '#2a2846' : '#dcd6f3'; ctx.fillRect(x, deskY, 96, 5); ctx.fillRect(x + 6, deskY + 5, 4, 24); ctx.fillRect(x + 86, deskY + 5, 4, 24);
      var open = 0.55 + 0.45 * Math.sin(t * 0.6 + d.lid * 6);
      ctx.fillStyle = D ? '#3a3760' : '#c9c1ec'; ctx.fillRect(x + 30, deskY - 2, 30, 2);
      ctx.save(); ctx.translate(x + 32, deskY - 2); ctx.rotate(-Math.PI / 2 * open); ctx.fillStyle = D ? '#4b4880' : '#b9afe6'; ctx.fillRect(0, -2, 22, 2.5); ctx.restore();
      if (d.mug) { ctx.fillStyle = D ? '#5b5890' : '#c4b8f0'; ctx.fillRect(x + 70, deskY - 8, 6, 8); }
      if (d.plant) { ctx.fillStyle = D ? '#2f5d4f' : '#a7dcc6'; ctx.beginPath(); ctx.arc(x + 14, deskY - 12, 7, 0, 7); ctx.arc(x + 20, deskY - 16, 6, 0, 7); ctx.fill(); ctx.fillStyle = D ? '#4a4566' : '#d8cdb8'; ctx.fillRect(x + 11, deskY - 7, 10, 7); }
      ctx.globalAlpha = 1; });
    // carpet
    ctx.fillStyle = D ? '#15142a' : '#f1eefb'; ctx.fillRect(-10, gy, Wd + 20, H - gy + 10);
    ctx.strokeStyle = D ? '#5b54a8' : '#bcb2f2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, gy + 1); ctx.lineTo(Wd + 10, gy + 1); ctx.stroke();
    ctx.strokeStyle = D ? 'rgba(120,110,200,.18)' : 'rgba(150,135,225,.2)'; ctx.lineWidth = 1;
    var off = sc % 48; ctx.beginPath(); for (var cx = -off; cx < Wd + 48; cx += 48) { ctx.moveTo(cx, gy + 4); ctx.lineTo(cx - 30, H); } ctx.moveTo(-10, gy + 22); ctx.lineTo(Wd + 10, gy + 22); ctx.stroke();
  }
  function wallItem(it, x, D, t) {
    var ink = D ? '#e9e6ff' : '#2a2160', paper = D ? '#232142' : '#ffffff', line = D ? '#3a3762' : '#ddd6f6';
    if (it.k === 'board') {
      var y = 46, w = 186, h = 104, cols = T.bg_cols || ['Applied', 'Screen', 'Interview', 'Offer'], cw = w / 4;
      ctx.fillStyle = paper; rrect(ctx, x, y, w, h, 6); ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = '700 8px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var notes = ['#fde68a', '#bbf7d0', '#fbcfe8', '#bfdbfe'];
      for (var c = 0; c < 4; c++) {
        ctx.fillStyle = D ? '#bdb5ef' : '#6d5bd0'; ctx.fillText(cols[c], x + cw * c + cw / 2, y + 10);
        var n = [5, 3, 2, 1][c];
        for (var k = 0; k < n; k++) { var r = (it.seed * 97 + c * 13 + k * 7) % 1; ctx.fillStyle = notes[(c + k) % 4]; ctx.globalAlpha = D ? 0.75 : 1;
          ctx.fillRect(x + cw * c + 6 + (k % 2) * 18, y + 20 + Math.floor(k / 2) * 18 + r * 2, 15, 14); ctx.globalAlpha = 1; }
        if (c) { ctx.strokeStyle = line; ctx.beginPath(); ctx.moveTo(x + cw * c, y + 4); ctx.lineTo(x + cw * c, y + h - 4); ctx.stroke(); }
      }
    } else if (it.k === 'banner') {
      var bw = 140, by = 52, sw = Math.sin(t * 1.3 + it.seed * 6) * 2;
      ctx.strokeStyle = D ? '#4b4880' : '#c9c1ec'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 10, 30); ctx.lineTo(x + 10, by); ctx.moveTo(x + bw - 10, 30); ctx.lineTo(x + bw - 10, by); ctx.stroke();
      var bg = ctx.createLinearGradient(x, 0, x + bw, 0); bg.addColorStop(0, '#8b5cf6'); bg.addColorStop(0.55, '#3b82f6'); bg.addColorStop(1, '#10b981');
      ctx.save(); ctx.translate(x + bw / 2, by + 15); ctx.rotate(sw * 0.01); ctx.globalAlpha = D ? 0.8 : 0.92; ctx.fillStyle = bg; rrect(ctx, -bw / 2, -15, bw, 30, 6); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.font = '800 12px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(T.bg_hiring || "We're hiring!", 0, 1); ctx.restore();
    } else if (it.k === 'clock') {
      var cx = x + 22, cy = 72, d = new Date(), m = d.getMinutes() + d.getSeconds() / 60, hr = (d.getHours() % 12) + m / 60;
      ctx.fillStyle = paper; ctx.beginPath(); ctx.arc(cx, cy, 17, 0, 7); ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hr / 12 * 6.283) * 8, cy - Math.cos(hr / 12 * 6.283) * 8); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(m / 60 * 6.283) * 12, cy - Math.cos(m / 60 * 6.283) * 12); ctx.stroke();
    } else if (it.k === 'tv') {
      var tw = 130, th = 78, ty = 52;
      ctx.fillStyle = D ? '#0b0a16' : '#1f1b3a'; rrect(ctx, x, ty, tw, th, 6); ctx.fill();
      var faces = ['#f3d2b8', '#c98e62', '#8d5a3b', '#e8b48f'], hair = ['#2b1d14', '#111827', '#7c2d12', '#9ca3af'];
      for (var q = 0; q < 4; q++) { var qx = x + 5 + (q % 2) * 61, qy = ty + 5 + Math.floor(q / 2) * 35, talk = Math.floor(t * 0.8 + it.seed * 4) % 4 === q;
        ctx.fillStyle = talk ? '#2d2a55' : '#28254a'; ctx.fillRect(qx, qy, 59, 33); if (talk) { ctx.strokeStyle = '#10b981'; ctx.lineWidth = 1.5; ctx.strokeRect(qx, qy, 59, 33); }
        ctx.fillStyle = faces[q]; ctx.beginPath(); ctx.arc(qx + 29, qy + 15, 7, 0, 7); ctx.fill(); ctx.fillStyle = hair[q]; ctx.beginPath(); ctx.arc(qx + 29, qy + 13, 7.3, Math.PI, Math.PI * 2); ctx.fill();
        ctx.fillStyle = faces[(q + 1) % 4]; ctx.fillRect(qx + 21, qy + 24, 16, 9); }
    } else {
      var px = x, py = 56; ctx.fillStyle = paper; rrect(ctx, px, py, 70, 88, 4); ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = D ? '#6d5bd0' : '#c4b5fd'; [30, 46, 38, 60].forEach(function (b, i2) { ctx.fillRect(px + 10 + i2 * 13, py + 76 - b, 9, b); });
      ctx.fillStyle = '#10b981'; ctx.fillRect(px + 10, py + 12, 26, 4);
    }
  }

  /* ---------------- sound (off by default, remembered) ---------------- */
  var AC = null, soundOn = store.get('hs-rr-sound', '0') === '1';
  function tone(f, d, type, v, f2, delay) {
    if (!soundOn) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t0 = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
      g.gain.setValueAtTime(v || 0.05, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch (e) {}
  }
  var sfx = {
    jump: function () { tone(520, 0.1, 'sine', 0.045, 820); },
    coin: function () { tone(988, 0.06, 'triangle', 0.035); tone(1319, 0.08, 'triangle', 0.03, 0, 0.05); },
    hit: function () { tone(180, 0.28, 'sawtooth', 0.05, 60); },
    power: function () { [523, 659, 784].forEach(function (f, i) { tone(f, 0.12, 'triangle', 0.04, 0, i * 0.07); }); },
    near: function () { tone(1200, 0.05, 'sine', 0.025, 1500); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.05, 0, i * 0.11); }); },
    pop: function () { tone(140, 0.09, 'square', 0.06, 70); tone(1800, 0.25, 'sine', 0.02, 600, 0.05); },
    stamp: function () { tone(110, 0.14, 'triangle', 0.08, 55); },
    clink: function () { tone(2093, 0.35, 'sine', 0.04); tone(2637, 0.3, 'sine', 0.03, 0, 0.02); },
    sweep: function () { tone(330, 1.7, 'sine', 0.03, 1320); for (var i = 0; i < 10; i++) tone(1800 + i * 240, 0.12, 'sine', 0.014, 0, 0.15 + i * 0.15); },
    chime: function () { tone(1568, 0.7, 'sine', 0.045); tone(2093, 0.7, 'sine', 0.03, 0, 0.08); tone(2637, 0.8, 'sine', 0.02, 0, 0.16); },
    fanfare: function () {
      [[523, 0, 0.15], [659, 0.14, 0.15], [784, 0.28, 0.15], [1047, 0.42, 0.34], [784, 0.78, 0.15], [1047, 0.92, 0.9]].forEach(function (n) {
        tone(n[0], n[2], 'triangle', 0.055, 0, n[1]); tone(n[0] * 1.26, n[2], 'sine', 0.022, 0, n[1]);
      });
      tone(1319, 0.9, 'sine', 0.025, 0, 0.92); tone(1568, 0.9, 'sine', 0.02, 0, 0.92);
      [262, 330, 392].forEach(function (f) { tone(f, 1.1, 'triangle', 0.03, 0, 0.92); });
    },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.2, 'sine', 0.04, 0, i * 0.13); }); }
  };
  var sbtn = $('[data-rr-sound]');
  function paintSound() { sbtn.setAttribute('aria-pressed', String(soundOn)); sbtn.setAttribute('aria-label', soundOn ? T.sound_on : T.sound_off); sbtn.title = soundOn ? T.sound_on : T.sound_off; sbtn.textContent = soundOn ? '🔊' : '🔇'; }
  sbtn.addEventListener('click', function () { soundOn = !soundOn; store.set('hs-rr-sound', soundOn ? '1' : '0'); paintSound(); if (soundOn) sfx.coin(); });
  paintSound();

  /* ---------------- persona chips ---------------- */
  // difficulty: speed, room between obstacles, lives, how long the boss stays, score weight
  var DIFF = {
    easy: { sp: 0.82, gap: 1.3, lives: 1, boss: 10, mult: 0.8 },
    normal: { sp: 1, gap: 1, lives: 0, boss: 16, mult: 1 },
    hard: { sp: 1.16, gap: 0.8, lives: -1, boss: 20, mult: 1.3 }
  };
  var diff = store.get('hs-rr-diff', 'normal'); if (!DIFF[diff]) diff = 'normal';
  var dbtns = $$('[data-diff]');
  function setDiff(d, save) {
    if (!DIFF[d]) return; diff = d;
    dbtns.forEach(function (b) { var on = b.getAttribute('data-diff') === d; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    R.setAttribute('data-diff', d); if (save) { store.set('hs-rr-diff', d); track('select_content', { content_type: 'rr_difficulty', item_id: d }); }
  }
  dbtns.forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); if (busy()) return; setDiff(b.getAttribute('data-diff'), true); }); });
  setDiff(diff, false);
  var chips = $$('[data-persona]');
  function busy() { return S && (S.phase === 'run' || S.phase === 'won' || S.phase === 'lost'); }
  function select(id, startNow) {
    if (!PERS[id]) return;
    pid = id; store.set('hs-rr-type', id);
    chips.forEach(function (b) { var on = b.getAttribute('data-persona') === id; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    R.setAttribute('data-persona', id);
    if (startNow) start();
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { if (busy()) return; select(b.getAttribute('data-persona'), true); }); });
  select(pid, false);

  /* ---------------- state ---------------- */
  function newState() {
    var p = PERS[pid], dd = DIFF[diff], lv = Math.max(2, (p.lives || 3) + dd.lives);
    return { pid: pid, p: p, d: dd, diff: diff, suit: false, trans: null, phase: 'idle', t: 0, dist: 0, speed: 0, slow: 1, score: 0, replies: 0, dodged: 0, hits: 0, near: 0,
      lives: lv, maxLives: lv + 1, inv: 0, shield: p.shieldEvery ? 1 : 0, shieldCd: 0, boost: 0, shake: 0,
      y: 0, vy: 0, ground: true, jumpsLeft: p.jumps || 1, duck: false, duckT: 0, jbuf: 0,
      obs: [], items: [], parts: [], pops: [], nextOb: 420, nextItem: 520, nextPw: rf(10, 13), banner: null,
      stage: 1, fin: null, won: false, scroll: 0, ts: 1, slowT: 0, tutor: 0, taughtJump: false, taughtDuck: false,
      seen: {}, focus: null, k: Math.min(1, Wd / 760), endT: 0 };
  }
  function goal() { return GOAL * S.k; }
  function progress() { return Math.min(1, S.dist / goal()); }
  function stageOf(pr) { return pr < 1 / 3 ? 1 : pr < 2 / 3 ? 2 : 3; }

  function start() {
    if (busy()) return;
    size(); S = newState(); S.phase = 'run';
    R.classList.add('playing'); R.classList.remove('ended', 'won');
    $('.rr-end').hidden = true; $('.rr-ready').hidden = true;
    painHide(); hud(true);
    banner(T.go, 1.6);
    track('game_start', { game_name: 'recruiter_run', game_mode: pid });
    stats.onStart(pid);
    sfx.power();
    var rt = R.getBoundingClientRect();
    if (rt.top < 56 || rt.bottom > innerHeight + 60) R.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    kick();
  }

  /* ---------------- controls ---------------- */
  function jump() {
    if (!S || S.phase !== 'run') return;
    if (S.ground) { S.vy = -JV; S.ground = false; S.jumpsLeft = (S.p.jumps || 1) - 1; S.duck = false; puff(6); sfx.jump(); }
    else if (S.jumpsLeft > 0) { S.vy = -JV * 0.86; S.jumpsLeft--; puff(8, '#86efac'); sfx.jump(); }
    else S.jbuf = 0.14;
  }
  function cut() { if (S && S.vy < -320) S.vy = -320; }
  function duck(on) { if (!S || S.phase !== 'run') return; S.duck = on; if (on && !S.ground && S.vy < 650) S.vy = 650; }
  function idleish() { return !S || S.phase === 'idle' || S.phase === 'end'; }
  function cycle(dir) { var i = ORDER.indexOf(pid); select(ORDER[(i + dir + ORDER.length) % ORDER.length], false); }
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (!inView) return;
    var k = e.key;
    if (idleish()) {
      if (e.target.closest && e.target.closest('a, button') && !e.target.closest('[data-persona], [data-rr-again]')) return;
      if (k === ' ' || k === 'Enter' || k === 'ArrowUp') {
        if (S && S.phase === 'end' && S.endAt && performance.now() - S.endAt < 700) { e.preventDefault(); return; }
        e.preventDefault(); start();
      } else if (k === 'ArrowRight' || k === 'ArrowLeft') {
        e.preventDefault(); cycle(k === 'ArrowRight' ? 1 : -1);
        if (document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-persona]')) { var b = R.querySelector('[data-persona="' + pid + '"]'); if (b) b.focus(); }
      }
      return;
    }
    if (S && S.phase === 'won') { if (k === ' ' || k === 'Enter' || k === 'ArrowUp') { e.preventDefault(); skipCer(); } return; }
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); if (!keys.j) jump(); keys.j = 1; }
    if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); duck(true); keys.d = 1; }
  });
  document.addEventListener('keyup', function (e) {
    var k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') { keys.j = 0; cut(); }
    if (k === 'ArrowDown' || k === 's' || k === 'S') { keys.d = 0; if (S) S.duck = false; }
  });
  var py0 = null;
  cv.addEventListener('pointerdown', function (e) { py0 = e.clientY; if (S && S.phase === 'run') e.preventDefault(); });
  cv.addEventListener('pointerup', function (e) {
    if (py0 === null) return; var dy = e.clientY - py0; py0 = null;
    if (idleish()) { if (!(S && S.phase === 'end')) start(); return; }
    if (S.phase === 'won') { skipCer(); return; }
    if (dy > 26) { duck(true); S.duckT = 0.55; } else { jump(); setTimeout(cut, 170); }
  });
  $('.rr-ready').addEventListener('click', start);
  var bj = $('[data-rr-jump]'), bd = $('[data-rr-duck]');
  bj.addEventListener('pointerdown', function (e) { e.preventDefault(); if (idleish()) start(); else if (S.phase === 'won') skipCer(); else jump(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { bj.addEventListener(ev, cut); bd.addEventListener(ev, function () { if (S) S.duck = false; }); });
  bd.addEventListener('pointerdown', function (e) { e.preventDefault(); duck(true); });

  /* ---------------- spawning ---------------- */
  function pickType(fly) {
    var st = S.stage, pool = ALL_OB.filter(function (k) { return !!OB[k].fly === fly && OB[k].st <= st && !OB[k].special; });
    var fresh = pool.filter(function (k) { return OB[k].st === st && !S.seen[k]; });
    if (fresh.length && Math.random() < 0.8) return rand(fresh);
    var cur = pool.filter(function (k) { return OB[k].st === st; });
    return cur.length && Math.random() < 0.7 ? rand(cur) : rand(pool);
  }
  function markSeen(type) { if (S.seen[type]) return; S.seen[type] = 1; var all = seenSet(); if (!all[type]) { all[type] = 1; store.set('hs-rr-seen', Object.keys(all).join(',')); } }
  function addOb(type, x, hint, vx) {
    var o = OB[type];
    S.obs.push({ type: type, x: x, y: o.fly ? gy - 40 - o.h : gy - o.h, w: o.w, h: o.h, fly: !!o.fly, bob: Math.random() * 6, t: Math.random() * 3, passed: false, hit: false, gap: 99, hint: hint || null, vx: vx || 0 });
    markSeen(type);
  }
  // a V-shaped flock of identical AI CVs at head height: duck to let them pass
  function spawnFlock(n, x, hint, vx) {
    var mid = (n - 1) / 2;
    for (var i = 0; i < n; i++) {
      var bottom = gy - 40 - Math.abs(i - mid) * 4;
      S.obs.push({ type: 'flock', x: x + i * 34, y: bottom - 22, w: 30, h: 22, fly: true, bob: i * 0.9, t: i * 0.4, passed: false, hit: false, gap: 99,
        hint: hint && i === 0 ? 'duck' : null, nolab: i !== 0, vx: vx || 110 });
    }
    markSeen('flock');
    return x + n * 34;
  }
  function spawn() {
    var pr = progress(), sp = S.speed, x = Wd + 40;
    if (!S.flock2 && pr > 0.42) { S.flock2 = true; x = spawnFlock(6, x, true, 110); S.nextOb = sp * 1.1 + (x - Wd - 40); return; }
    if (!S.flock3 && pr > 0.74) { S.flock3 = true; x = spawnFlock(8, x, false, 130); S.nextOb = sp * 1.1 + (x - Wd - 40); return; }
    if (!S.taughtJump) { addOb('ghost', x, 'jump'); S.taughtJump = true; }
    else if (!S.taughtDuck && pr > 0.12) { addOb('inmail', x, 'duck'); S.taughtDuck = true; }
    else if (pr > 0.12 && Math.random() < 0.2 + pr * 0.15) addOb(pickType(true), x);
    else if (pr > 0.45 && Math.random() < 0.18) {
      var a = rand(ALL_OB.filter(function (k) { return !OB[k].fly && OB[k].h <= 50 && OB[k].st <= S.stage; })), b2 = rand(['ghost', 'calendar', 'req', 'counter']);
      var gap = Math.max(18, Math.min(56, 0.3 * sp - OB[a].w - OB[b2].w - 22));
      addOb(a, x); addOb(b2, x + OB[a].w + gap); x += OB[a].w + gap + OB[b2].w;
    } else addOb(pickType(false), x);
    var minGap = sp * 0.82 + 150 * S.k;
    S.nextOb = (minGap + rf(0, sp * (0.95 - pr * 0.4))) * S.d.gap + (x - Wd - 40);
  }
  function spawnReplies() {
    var n = 3 + Math.floor(Math.random() * 2), high = Math.random() < 0.45, x = Wd + 30;
    for (var i = 0; i < n; i++) S.items.push({ kind: 'reply', x: x + i * 34, y: high ? gy - 74 - Math.sin((i / (n - 1)) * Math.PI) * 56 : gy - 26, r: 10, ph: i * 0.6 });
    S.nextItem = rf(650, 1200) * S.k;
  }
  function spawnPower() {
    var opts = ['coffee', 'referral']; if (S.lives < S.maxLives) opts.push('brand', 'brand');
    S.items.push({ kind: rand(opts), x: Wd + 30, y: gy - 116, r: 17, ph: 0 });
    S.nextPw = rf(10, 14);
  }

  /* ---------------- update ---------------- */
  function update(dt, realDt) {
    if (S.phase === 'won' || S.phase === 'lost') { S.endT -= realDt; if (S.cer) stepCer(realDt); stepParts(realDt); stepPops(realDt); if (S.banner) { S.banner.t -= realDt; if (S.banner.t <= 0) S.banner = null; } if (S.fin) S.fin.wave += realDt; if (S.endT <= 0) showEnd(); return; }
    if (S.trans) { stepTrans(realDt); return; }
    var P = S.p; S.t += dt;
    var pr = progress(), st = stageOf(pr);
    if (st !== S.stage) { S.stage = st; banner(fmt(T.stage_banner, { n: st, name: T['stage' + st] }), 2.4); sfx.power(); }
    if (S.slow < 1) S.slow = Math.min(1, S.slow + dt * 0.4);
    S.speed = (400 + 270 * pr) * S.k * S.slow * (P.slow || 1) * S.d.sp * (S.fin && S.fin.x < Wd * 0.7 ? 0.8 : 1);
    var dx = S.speed * dt; S.dist += dx; S.scroll += dx;
    if (S.boss && !S.bossDone) S.dist = Math.min(S.dist, goal() * 0.9);
    var mult = (P.mult || 1) * (S.boost > 0 ? 2 : 1);
    S.score += dx / 10 / S.k * mult * S.d.mult;
    if (S.inv > 0) S.inv -= dt; if (S.boost > 0) S.boost -= dt; if (S.shake > 0) S.shake -= realDt;
    if (P.shieldEvery && !S.shield) { S.shieldCd -= dt; if (S.shieldCd <= 0) { S.shield = 1; pop(92, gy - 90, '🛡', 'good'); toastLite('🛡 ' + T.shield_back); } }
    if (S.duckT > 0) { S.duckT -= dt; if (S.duckT <= 0 && !keys.d) S.duck = false; }
    if (S.jbuf > 0) S.jbuf -= dt;

    if (S.t >= CAP && S.dist < goal()) { if (S.boss && !S.bossDone) { S.boss.hp = 1; hitBoss(); } S.dist = goal(); banner(T.cap, 2.4); }
    if (S.dist >= goal() && !S.fin) {
      S.fin = { x: Wd + 300 + Math.max(0, maxObX() - Wd), wave: 0 }; banner(T.fin, 2.2);
      S.items.push({ kind: 'pen', x: S.fin.x - 300, y: gy - 44, r: 18, ph: 0 });
    }

    var g = S.duck && !S.ground ? G * 2.3 : G;
    if (!S.ground) { S.vy += g * dt; S.y += S.vy * dt; if (S.y >= 0) { S.y = 0; S.vy = 0; S.ground = true; S.jumpsLeft = P.jumps || 1; puff(4); if (S.jbuf > 0) { S.jbuf = 0; jump(); } } }

    if (!S.fin) {
      // teach the boss move early: grab a practice filter or two long before the boss shows up
      var calm = !S.obs.some(function (o) { return o.hint && !o.passed; });
      if (!S.prac1 && pr >= 0.16 && pr < 0.5 && calm) { S.prac1 = 1; S.items.push({ kind: 'filter', practice: 1, hint: 1, x: Wd + 40, y: gy - 96, r: 17, ph: 0 }); S.nextOb = Math.max(S.nextOb, 420); }
      if (!S.prac2 && pr >= 0.58 && pr < 0.82 && calm) { S.prac2 = 1; S.items.push({ kind: 'filter', practice: 1, hint: 1, x: Wd + 40, y: gy - 96, r: 17, ph: 0 }); S.nextOb = Math.max(S.nextOb, 360); }
      if (!S.warned && pr >= 0.85) { S.warned = 1; banner(T.boss_warn, 3.4); }
      if (!S.boss && !S.bossDone && pr >= 0.9) startBoss();
      if (S.boss) bossUpdate(dt);
      if (!S.boss && !S.bossDone) {
        S.nextOb -= dx; if (S.nextOb <= 0) spawn();
        S.nextPw -= dt; if (S.nextPw <= 0) spawnPower();
      }
      if (!S.boss) { S.nextItem -= dx; if (S.nextItem <= 0) spawnReplies(); }
    } else if (S.boss) bossUpdate(dt);

    var hb = box(); S.tutor = 0;
    for (var i = S.obs.length - 1; i >= 0; i--) {
      var o = S.obs[i]; o.x -= dx + (o.vx || 0) * dt; o.bob += dt * 4; o.t = (o.t || 0) + dt;
      if (o.x + o.w < -60) { S.obs.splice(i, 1); continue; }
      var oy = o.y + (o.fly ? Math.sin(o.bob) * 3 : 0), ob = { x: o.x + 5, y: oy + 5, w: o.w - 10, h: o.h - 8 };
      // teach through play: the world slows down until the player reacts to the first two obstacles
      if (o.hint && !o.passed && !o.hit) { var d = o.x - (hb.x + hb.w); if (d < 150 && d > 6 && (o.hint === 'jump' ? S.ground : !S.duck)) S.tutor = 1; }
      if (ob.x < hb.x + hb.w && ob.x + ob.w > hb.x) o.gap = Math.min(o.gap, o.fly ? hb.y - (ob.y + ob.h) : ob.y - (hb.y + hb.h));
      if (!o.passed && o.x + o.w < hb.x) {
        o.passed = true;
        if (!o.hit) { S.dodged++; S.score += 20 * mult; if (o.gap < 12 && o.gap > -2) { S.near++; S.score += 50 * mult; pop(hb.x + 20, hb.y - 14, T.near + ' +' + Math.round(50 * mult), 'near'); sfx.near(); } }
      }
      if (!o.hit && S.inv <= 0 && overlap(hb, ob)) hit(o);
    }
    for (i = S.items.length - 1; i >= 0; i--) {
      var it = S.items[i]; it.x -= dx; it.ph += dt * 5;
      if (it.kind === 'pen' && !it.got && it.x - hb.x < 260) { var pdx = hb.x + hb.w / 2 - it.x, pdy = hb.y + 26 - it.y; it.x += pdx * Math.min(1, dt * 5); it.y += pdy * Math.min(1, dt * 5); }
      if (it.hint && !it.got) { var di = it.x - (hb.x + hb.w); if (di < 170 && di > -10 && S.ground) S.tutor = 1; }
      if (P.magnet) { var mx = hb.x + hb.w / 2 - it.x, my = hb.y + hb.h / 2 - it.y, md = Math.hypot(mx, my) || 1; if (md < 150) { it.x += mx / md * 420 * dt; it.y += my / md * 420 * dt; } }
      if (it.x < -40 || it.got) { S.items.splice(i, 1); continue; }
      var cr = it.kind === 'filter' ? it.r + 16 : it.r;
      if (overlap(hb, { x: it.x - cr, y: it.y - cr, w: cr * 2, h: cr * 2 })) collect(it);
    }
    if (S.fin) { S.fin.x -= dx; S.fin.wave += dt; if (!S.fin.broke && S.fin.x - 120 <= hb.x + hb.w) { S.fin.broke = performance.now(); sfx.coin(); burst(S.fin.x - 120, gy - 44, PARTY, 30); } if (S.fin.x <= hb.x + hb.w + 6) win(); }
    stepParts(dt); stepPops(realDt);
    if (S.banner) { S.banner.t -= realDt; if (S.banner.t <= 0) S.banner = null; }
  }
  function maxObX() { var m = 0; S.obs.forEach(function (o) { m = Math.max(m, o.x + o.w); }); return m; }
  function box() {
    var x = 92, feet = gy + S.y;
    if (S.duck && S.ground) return { x: x - 16, y: feet - 30, w: 38, h: 30 };
    return { x: x - 10, y: feet - 62, w: 22, h: 60 };
  }
  function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  function hit(o) {
    o.hit = true; S.focus = { o: o, t: 1.2 };
    painShow(o.type);
    if (S.shield) {
      S.shield = 0; S.shieldCd = S.p.shieldEvery || 0; S.inv = 0.9;
      pop(92, gy - 90, '🛡 ' + T.shield_used, 'good'); burst(o.x, o.y + o.h / 2, ['#60a5fa', '#e0e7ff', '#a78bfa'], 18); sfx.power();
      S.slowT = reduce ? 0 : 0.5; return;
    }
    S.lives--; S.hits++; S.inv = S.p.inv || 1.6; S.slow = 0.6; S.slowT = reduce ? 0 : 1.0; if (!reduce) S.shake = 0.3;
    burst(92, gy + S.y - 30, ['#ff5a4e', '#ff9a3d', '#ffd24d'], 22); sfx.hit();
    try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) {}
    R.classList.remove('hit'); void R.offsetWidth; R.classList.add('hit');
    if (S.lives <= 0) { S.phase = 'lost'; S.endT = reduce ? 0.3 : 1.6; S.slowT = reduce ? 0 : 1.3; sfx.lose(); }
  }
  /* ---------------- final boss: The Applicant Avalanche (the #1 recruiting pain point) ---------------- */
  function startBoss() {
    S.boss = { x: Wd + 150, tx: Wd - Math.min(132, Wd * 0.27), t: 0, hp: 3, atk: 2.4, n: 0, flash: 0, mouth: 0, fil: 1.2, dead: 0, hintT: 1.8, life: S.d.boss, nf: 0, gone: 0 };
    markSeen('boss'); banner(T.boss_intro, 2.8); painShow('boss'); S.slowT = reduce ? 0 : 0.6; sfx.hit();
    S.obs = S.obs.filter(function (o) { return o.x < Wd * 0.6; }); S.items = S.items.filter(function (it) { return it.x < Wd * 0.6; });
  }
  function bossUpdate(dt) {
    var b = S.boss; b.t += dt; b.x += (b.tx - b.x) * Math.min(1, dt * 2.2);
    if (b.flash > 0) b.flash -= dt; if (b.mouth > 0) b.mouth -= dt;
    if (b.dead > 0) { b.dead -= dt; if (b.dead <= 0) S.boss = null; return; }
    if (b.gone > 0) { b.gone -= dt; b.tx = Wd + 280; if (b.gone <= 0) S.boss = null; return; }
    if (b.x - b.tx > 24) return;
    // optional fight: survive long enough and it gives up
    b.life -= dt;
    if (b.life <= 0) {
      b.gone = 1.6; S.bossDone = true; banner(T.boss_flee, 2.6); sfx.near();
      S.obs = S.obs.filter(function (o) { return !o.vx || o.x < 70; }); S.items = S.items.filter(function (it) { return it.kind !== 'filter'; });
      return;
    }
    b.atk -= dt;
    if (b.atk <= 0) {
      var kind = ['roll', 'plane', 'roll', 'flock', 'plane', 'roll', 'flock'][b.n % 7], sx = b.x - 72; b.n++; b.mouth = 0.45;
      if (kind === 'roll') addOb('aicv', sx, null, 150);
      else if (kind === 'plane') spawnFlock(1, sx, false, 190);
      else spawnFlock(4, sx, false, 150);
      b.atk = Math.max(1.05, 1.65 - b.n * 0.05); sfx.near();
    }
    b.fil -= dt;
    if (b.fil <= 0) { S.items.push({ kind: 'filter', x: Wd + 30, y: gy - 96, r: 17, ph: 0, hint: b.nf < 2 ? 1 : 0 }); b.nf++; b.fil = 2.1; }
  }
  function hitBoss() {
    var b = S.boss; if (!b || b.dead > 0 || b.gone) return;
    var mult = (S.p.mult || 1) * (S.boost > 0 ? 2 : 1);
    b.hp--; b.flash = 0.4; S.beam = { t: 0.45, x: b.x, y: gy - 74 }; S.score += 300 * mult; sfx.power();
    burst(b.x, gy - 80, ['#ffd24d', '#a78bfa', '#10b981'], 30);
    pop(b.x, gy - 160, fmt(T.boss_hit, { n: 3 - Math.max(0, b.hp) }), 'good');
    if (b.hp <= 0) {
      b.dead = 1.1; S.bossDone = true; S.score += Math.round(1500 * (S.p.mult || 1));
      banner(T.boss_down, 2.6); sfx.win();
      for (var i = 0; i < 4; i++) burst(b.x + rf(-50, 50), gy - rf(40, 140), ['#ffffff', '#cbd5e1', '#ffd24d', '#a78bfa', '#10b981'], 34);
      S.obs = S.obs.filter(function (o) { return !o.vx || o.x < 70; });
    }
  }
  function collect(it) {
    it.got = true; var mult = (S.p.mult || 1) * (S.boost > 0 ? 2 : 1);
    if (it.kind === 'pen') {
      S.trans = { t: 0 }; banner(T.pen_grab, 1.6); sfx.sweep(); burst(it.x, it.y, ['#fde68a', '#fbbf24', '#ffffff'], 30); return;
    }
    if (it.kind === 'filter') {
      if (S.boss && !S.boss.gone && !(S.boss.dead > 0)) { hitBoss(); return; }
      S.score += 150 * mult; S.filters = (S.filters || 0) + 1; burst(it.x, it.y, ['#10b981', '#6ee7b7', '#ffffff'], 22); sfx.power();
      pop(it.x, it.y - 30, '+' + Math.round(150 * mult), 'good'); toastLite('🟢 ' + T.filter_learn); return;
    }
    if (it.kind === 'reply') { S.replies++; S.score += 40 * mult; burst(it.x, it.y, ['#10b981', '#6ee7b7'], 6); sfx.coin(); return; }
    var dur = 8;
    if (it.kind === 'coffee') { S.shield = 1; toastLite('☕ ' + T.pw_coffee); }
    if (it.kind === 'referral') { S.boost = dur; toastLite('🤝 ' + fmt(T.pw_referral, { s: dur })); }
    if (it.kind === 'brand') { S.lives = Math.min(S.maxLives, S.lives + 1); toastLite('⭐ ' + T.pw_brand); }
    S.score += 100 * mult; burst(it.x, it.y, ['#ffd24d', '#a78bfa', '#10b981'], 24); sfx.power();
  }
  // magical-girl style transformation into business casual, right before the finish line
  function stepTrans(dt) {
    var tr = S.trans, t0 = tr.t; tr.t += dt; var t = tr.t;
    if (t0 < 1.4 && t >= 1.4) { S.suit = true; sfx.chime(); banner(T.cer_glow, 1.8); for (var k = 0; k < 3; k++) burst(92 + rf(-30, 30), gy - rf(40, 110), ['#f9a8d4', '#fde68a', '#c4b5fd', '#ffffff'], 30); }
    if (!reduce && Math.random() < dt * 30) S.parts.push({ x: 92 + rf(-30, 30), y: gy - rf(10, 110), vx: rf(-40, 40), vy: rf(-260, -80), l: 0.8, c: rand(['#f9a8d4', '#fde68a', '#c4b5fd', '#ffffff']), s: rf(2, 4) });
    stepParts(dt); stepPops(dt);
    if (S.banner) { S.banner.t -= dt; if (S.banner.t <= 0) S.banner = null; }
    if (t >= (reduce ? 1.5 : 1.95)) { S.suit = true; S.trans = null; }
  }
  function drawTrans(x, feet, t, now) {
    var tr = Math.min(1, t / 1.9), T2 = now / 1000, s1 = Math.sin(tr * Math.PI);
    if (reduce) { person(ctx, x, feet, S.p, 0, 'wave', 1, T2, { suit: S.suit }); return; }
    var lift = s1 * 18, spin = (1 - Math.cos(tr * Math.PI)) / 2 * 5 * Math.PI * 2, sx = Math.cos(spin);
    var col = ctx.createLinearGradient(0, 0, 0, feet); col.addColorStop(0, 'rgba(249,168,212,0)'); col.addColorStop(0.5, 'rgba(253,230,138,' + (0.55 * s1) + ')'); col.addColorStop(1, 'rgba(196,181,253,' + (0.7 * s1) + ')');
    ctx.fillStyle = col; ctx.fillRect(x - 26 - 10 * s1, 0, 52 + 20 * s1, feet);
    ['#f472b6', '#fbbf24', '#a78bfa'].forEach(function (rc, ri) {
      ctx.strokeStyle = rc; ctx.globalAlpha = 0.85 * s1; ctx.lineWidth = 3.2; ctx.beginPath();
      for (var k = 0; k <= 36; k++) { var an = k * 0.38 + T2 * 9 + ri * 2.1, rad = 24 - k * 0.25; var px = x + Math.cos(an) * rad, py = feet - 2 - k * 2.6 - lift * 0.5; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke(); ctx.globalAlpha = 1;
    });
    for (var sp = 0; sp < 7; sp++) { var sa = T2 * 3 + sp * 0.9; emo(sp % 2 ? '✨' : '⭐', 10 + (sp % 3) * 3, x + Math.cos(sa) * (34 + sp * 2), feet - 50 - lift + Math.sin(sa * 1.3) * 42); }
    ctx.save(); ctx.translate(x, feet - lift); ctx.scale(Math.abs(sx) < 0.08 ? 0.08 * (sx < 0 ? -1 : 1) : sx, 1);
    person(ctx, 0, 0, S.p, 0, 'wave', 1, T2, { suit: S.suit }); ctx.restore();
    if (t > 1.2 && t < 1.7) { ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * (1 - Math.abs(t - 1.4) / 0.3)) + ')'; ctx.fillRect(0, 0, Wd, H); }
  }
  function win() {
    S.won = true; S.phase = 'won'; S.endT = reduce ? 0.4 : 2.3;
    var m = S.p.mult || 1;
    S.bonus = Math.round((1500 + S.lives * 400 + Math.max(0, Math.round((110 - S.t) * 20))) * m * S.d.mult);
    S.score += S.bonus;
    // a short signing ceremony before the score sheet (skippable)
    S.endT = reduce ? 1.6 : 9.4; S.suit = true; S.trans = null;
    S.cer = { t: reduce ? 6.5 : 0, px: 92, cx: S.fin ? S.fin.x : 140, ax: S.fin ? S.fin.x - 120 : 40, broke: S.fin && S.fin.broke, conf: [], acc: 0, neck: null, mid: null, cork: null, fw: 0 };
    S.obs = []; S.items = []; S.beam = null;
    if (reduce) banner(T.cer_cheers, 2); else { sfx.power(); burst(S.cer.cx, gy - 60, PARTY, 26); }
  }
  var PARTY = ['#ffd24d', '#f59e0b', '#10b981', '#8b5cf6', '#3b82f6', '#ec4899'];
  function skipCer() { if (S && S.phase === 'won' && S.cer && S.cer.t > 0.6) S.endT = Math.min(S.endT, 0.01); }
  function sm(a, b, v) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
  function cannon() {
    var C = S.cer; if (reduce) return;
    for (var i = 0; i < 70; i++) [0, 1].forEach(function (side) {
      C.conf.push({ x: side ? Wd + 4 : -4, y: gy - 6, vx: (side ? -1 : 1) * rf(120, 380), vy: rf(-600, -300), vmax: rf(50, 110), sw: rf(0, 6.28), r: rf(0, 6.28), vr: rf(-8, 8), c: rand(PARTY), w: rf(3, 5), h: rf(6, 10) });
    });
  }
  function stepCer(dt) {
    var C = S.cer, t0 = C.t; C.t += dt; var t = C.t;
    function at(x) { return t0 < x && t >= x; }
    if (at(0.95)) banner(T.cer_sign, 1.4);
    if (at(2.4)) banner(T.cer_sign2, 1.0);
    if (at(3.4)) { banner(T.hired, 1.2); sfx.stamp(); burst(Wd * 0.5, gy - 130, PARTY, 40); cannon(); }
    if (at(4.0)) banner(T.cer_pop, 1.1);
    if (at(4.35) && C.neck) { sfx.pop(); C.cork = { x: C.neck.x, y: C.neck.y, vx: 170, vy: -460, r: 0 }; }
    if (t > 4.35 && t < 5.0 && C.neck && !reduce) for (var i = 0; i < 3; i++) S.parts.push({ x: C.neck.x, y: C.neck.y, vx: rf(40, 200), vy: rf(-380, -160), l: 0.9, c: rand(['#fffbeb', '#fde68a', '#fef3c7']), s: rf(2, 4) });
    if (at(5.15)) banner(T.cer_cheers, 4);
    if (at(5.55)) { sfx.clink(); if (C.mid) burst(C.mid.x, C.mid.y, ['#fde68a', '#ffffff', '#fbbf24'], 30); setTimeout(sfx.fanfare, 150); cannon(); }
    if (!reduce && t > 5.6 && t < 8.6) { C.fw -= dt; if (C.fw <= 0) { C.fw = 0.32; burst(rf(Wd * 0.12, Wd * 0.88), rf(50, 130), [rand(PARTY), rand(PARTY), '#ffffff'], 36); if (Math.random() < 0.5) tone(rf(500, 900), 0.08, 'triangle', 0.015); } }
    if (C.cork) { C.cork.x += C.cork.vx * dt; C.cork.y += C.cork.vy * dt; C.cork.vy += 760 * dt; C.cork.r += dt * 16; if (C.cork.y > gy + 20) C.cork = null; }
    if (!reduce && t > 3.4 && t < 8.8) { C.acc += dt * 90; while (C.acc > 1) { C.acc--; var vm = rf(50, 110); C.conf.push({ x: rf(0, Wd), y: -8, vx: 0, vy: vm, vmax: vm, sw: rf(0, 6.28), r: rf(0, 6.28), vr: rf(-6, 6), c: rand(PARTY), w: rf(3, 5), h: rf(6, 9) }); } }
    for (var k2 = C.conf.length - 1; k2 >= 0; k2--) { var f = C.conf[k2]; f.vx *= Math.max(0, 1 - 1.6 * dt); f.vy = Math.min(f.vmax, f.vy + 420 * dt); f.x += f.vx * dt + Math.sin(f.sw) * 30 * dt; f.y += f.vy * dt; f.sw += dt * 3; f.r += f.vr * dt; if (f.y > gy + 10) C.conf.splice(k2, 1); }
  }


  /* ---------------- effects ---------------- */
  function burst(x, y, cols, n) { if (reduce) return; for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = rf(60, 320); S.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, l: 1, c: rand(cols), s: rf(2, 5) }); } }
  function puff(n, c) { if (reduce || !S) return; for (var i = 0; i < n; i++) S.parts.push({ x: 86 + rf(-6, 6), y: gy + S.y, vx: rf(-120, -20), vy: rf(-80, -10), l: 0.7, c: c || (dark() ? '#4a4670' : '#d4cef0'), s: rf(2, 4) }); }
  function stepParts(dt) { for (var i = S.parts.length - 1; i >= 0; i--) { var p = S.parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.l -= dt * 1.1; if (p.l <= 0) S.parts.splice(i, 1); } }
  function pop(x, y, text, kind) { S.pops.push({ x: x, y: y, text: text, kind: kind, t: 1.2 }); }
  function stepPops(dt) { for (var i = S.pops.length - 1; i >= 0; i--) { var p = S.pops[i]; p.t -= dt; p.y -= 26 * dt; if (p.t <= 0) S.pops.splice(i, 1); } }
  function banner(text, t) { S.banner = { text: text, t: t, T: t }; }
  var lite = $('.rr-lite');
  function toastLite(text) { lite.textContent = text; lite.classList.add('show'); clearTimeout(toastLite._t); toastLite._t = setTimeout(function () { lite.classList.remove('show'); }, 1900); }

  /* ---------------- pain-point card (below the game, easy to read) ---------------- */
  var help = $('.rr-help'), pain = $('.rr-pain'), painTimer = 0;
  function seenSet() { var o = {}; store.get('hs-rr-seen', '').split(',').forEach(function (k) { if (OB[k] || SPECIAL[k]) o[k] = 1; }); return o; }
  function painShow(type) {
    var o = OB[type] || SPECIAL[type];
    $('[data-v=pain-e]').textContent = o.e;
    $('[data-v=pain-k]').textContent = T['stage' + o.st];
    $('[data-v=pain-t]').textContent = T['h_' + type + '_t'];
    $('[data-v=pain-d]').textContent = T['h_' + type];
    var f = T['f_' + type], fe = $('[data-v=pain-f]');
    fe.hidden = !f; if (f) fe.innerHTML = '<b>' + T.fact_k + ':</b> ' + f + ' <span>(' + T['s_' + type] + ')</span>';
    pain.style.setProperty('--pain', o.c);
    help.hidden = true; pain.hidden = false; pain.classList.remove('in'); void pain.offsetWidth; pain.classList.add('in');
    clearTimeout(painTimer); painTimer = setTimeout(function () { if (S && S.phase === 'run') painHide(); }, 6500);
  }
  function painHide() { clearTimeout(painTimer); pain.hidden = true; help.hidden = false; }

  /* ---------------- HUD ---------------- */
  var cache = {};
  function setV(k, v, html) { if (cache[k] === v) return; cache[k] = v; var el = R.querySelector('[data-v=' + k + ']'); if (el) el[html ? 'innerHTML' : 'textContent'] = v; }
  function hud(force) {
    if (force) cache = {};
    var pr = S ? progress() : 0;
    $('.rr-bar-fill').style.transform = 'scaleX(' + pr + ')';
    $('.rr-bar-me').style.left = (pr * 100) + '%';
    if (!S) return;
    setV('score', num(S.score));
    var h = ''; for (var i = 0; i < Math.max(S.p.lives || 3, S.lives); i++) h += '<i class="' + (i < S.lives ? 'on' : '') + '">♥</i>';
    setV('lives', h + (S.shield ? '<b class="rr-shield" title="Shield">🛡</b>' : '') + (S.boost > 0 ? '<b class="rr-boost">×2</b>' : ''), true);
    setV('dist', fmt(T.dist, { m: num(Math.max(0, (1 - pr) * KM)) }));
    if (R.getAttribute('data-stage') !== String(S.stage)) R.setAttribute('data-stage', S.stage);
  }

  /* ---------------- draw ---------------- */
  function draw(now) {
    var D = dark(), sc = S && S.phase !== 'idle' ? S.scroll : now * 0.02;
    ctx.save();
    if (S && S.shake > 0) ctx.translate(rf(-4, 4), rf(-3, 3));
    drawBackdrop(D, sc, now);
    var idle = !S || S.phase === 'idle';
    // the goal is always visible in the distance and grows as you get closer (goal-gradient)
    if (idle || (!S.fin && !S.boss)) horizonCandidate(idle ? 0 : progress(), D, now);
    if (idle) { idleScene(D, now); ctx.restore(); return; }
    S.items.forEach(function (it) { drawItem(it, D); });
    if (S.boss) drawBoss(D, now);
    S.obs.forEach(function (o) { drawOb(o, D, now); });
    if (S.beam && S.beam.t > 0) drawBeam();
    if (S.cer) drawCeremony(D, now);
    else { if (S.fin) drawCandidate(S.fin.x, D, S.fin.wave); drawPlayer(D, now); }
    S.parts.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.l); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s * 1.4); });
    ctx.globalAlpha = 1;
    S.pops.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.t * 2); ctx.font = '700 13px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = p.kind === 'near' ? (D ? '#fcd34d' : '#b45309') : (D ? '#6ee7b7' : '#047857'); ctx.fillText(p.text, p.x, p.y); });
    ctx.globalAlpha = 1;
    if (S.focus && S.focus.t > 0) callout(S.focus.o, D);
    if (S.banner) drawBanner(D);
    ctx.restore();
  }
  function horizonCandidate(pr, D, now) {
    var s = 0.42 + pr * 0.4, x = Wd - 44, feet = gy - 16, rG = 46 * s + 10;
    ctx.globalAlpha = 0.6 + pr * 0.35;
    var g = ctx.createRadialGradient(x, feet - 30 * s, 2, x, feet - 30 * s, rG); g.addColorStop(0, 'rgba(255,200,60,.5)'); g.addColorStop(1, 'rgba(255,200,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, feet - 30 * s, rG, 0, 7); ctx.fill();
    person(ctx, x, feet, CAND, 0, 'wave', s, now / 1000);
    emo('🏆', 18 * s + 8, x, feet - 92 * s - 6);
    ctx.globalAlpha = 1;
  }
  function idleScene(D, now) {
    var t = now / 1000, x = 110, cx = Wd - 44;
    ctx.strokeStyle = D ? 'rgba(252,211,77,.5)' : 'rgba(217,119,6,.5)'; ctx.lineWidth = 2; ctx.setLineDash([3, 9]); ctx.lineDashOffset = -t * 18;
    ctx.beginPath(); ctx.moveTo(x + 30, gy - 44); ctx.quadraticCurveTo(Wd * 0.55, gy - 130, cx - 26, gy - 72); ctx.stroke(); ctx.setLineDash([]);
    var lab = '🏆 ' + T.cand + ' · ' + num(KM) + ' m';
    ctx.font = '700 12px ' + SANS; var lw = ctx.measureText(lab).width + 20, lx = Math.min(cx, Wd - lw / 2 - 8);
    ctx.fillStyle = '#f5b400'; rrect(ctx, lx - lw / 2, gy - 158, lw, 24, 12); ctx.fill();
    ctx.fillStyle = '#3b2600'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, lx, gy - 145.5);
    ctx.fillStyle = D ? 'rgba(0,0,0,.35)' : 'rgba(60,40,140,.12)'; ctx.beginPath(); ctx.ellipse(x, gy + 3, 18, 4.5, 0, 0, 7); ctx.fill();
    person(ctx, x, gy, PERS[pid], 0, 'idle', 1.15, t);
  }
  function drawItem(it, D) {
    var y = it.y + Math.sin(it.ph) * 3;
    if (it.kind === 'reply') {
      var g = ctx.createRadialGradient(it.x - 3, y - 3, 1, it.x, y, it.r); g.addColorStop(0, '#86efac'); g.addColorStop(1, '#059669');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(it.x, y, it.r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(it.x - 4.5, y); ctx.lineTo(it.x - 1, y + 3.5); ctx.lineTo(it.x + 5, y - 3.5); ctx.stroke();
    } else if (it.kind === 'pen') {
      var pp = it.ph;
      ctx.save(); ctx.translate(it.x, y);
      var pg = ctx.createRadialGradient(0, 0, 2, 0, 0, 34); pg.addColorStop(0, 'rgba(253,224,71,.65)'); pg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 34 + Math.sin(pp * 1.3) * 3, 0, 7); ctx.fill();
      for (var q = 0; q < 4; q++) { var qa = pp * 0.8 + q * 1.57; star4(Math.cos(qa) * 24, Math.sin(qa) * 18, 4 + (q % 2) * 2, '#fbbf24'); }
      ctx.rotate(-0.7 + Math.sin(pp * 0.9) * 0.15);
      ctx.fillStyle = '#1e1b4b'; rrect(ctx, -5, -18, 10, 26, 4); ctx.fill();
      ctx.fillStyle = '#e8a317'; ctx.fillRect(-5, -6, 10, 3); ctx.fillRect(-5, 3, 10, 2); ctx.fillRect(3, -16, 2, 12);
      ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(4, 8); ctx.lineTo(0, 19); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.font = '800 11px ' + SANS; var plw = ctx.measureText(T.pen_lab).width + 16;
      ctx.fillStyle = '#b45309'; rrect(ctx, it.x - plw / 2, y - 48, plw, 18, 9); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(T.pen_lab, it.x, y - 38.5);
    } else if (it.kind === 'filter') {
      var pulse = 1 + Math.sin(it.ph * 1.6) * 0.08;
      ctx.save(); ctx.translate(it.x, y); ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(16,185,129,.22)'; ctx.beginPath(); ctx.arc(0, 0, it.r + 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.arc(0, 0, it.r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.lineTo(2, 2); ctx.lineTo(2, 9); ctx.lineTo(-2, 7); ctx.lineTo(-2, 2); ctx.closePath(); ctx.stroke();
      ctx.restore();
      if (it.hint && !it.got && it.x < Wd * 0.9) hintBubble({ hint: 'grab', x: it.x - 20, w: 40 }, y - 22);
    } else {
      ctx.fillStyle = D ? 'rgba(255,210,77,.18)' : 'rgba(255,190,40,.22)'; ctx.beginPath(); ctx.arc(it.x, y, it.r + 7 + Math.sin(it.ph * 1.4) * 2, 0, 7); ctx.fill();
      ctx.fillStyle = D ? '#2a2650' : '#fff'; ctx.strokeStyle = '#ffc93d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(it.x, y, it.r, 0, 7); ctx.fill(); ctx.stroke();
      emo(PW[it.kind], 24, it.x, y + 1);
    }
  }
  /* ---------- vector icons: drawn in code, so they look the same on every system
     (no colour-emoji font needed; some browsers draw nothing for emoji on a canvas) ---------- */
  function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); }
  function oval(x, y, rx, ry, a) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a || 0, 0, 7); }
  function star5(x, y, R1, r1, c) { ctx.fillStyle = c; ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r1 : R1; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  function star4(x, y, R1, c) { ctx.fillStyle = c; ctx.beginPath(); for (var i = 0; i < 8; i++) { var a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? R1 * 0.28 : R1; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  function bill(x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);
    ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 1.3; rrect(ctx, -14, -8, 28, 16, 2.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dcfce7'; circ(0, 0, 5); ctx.fill();
    ctx.fillStyle = '#15803d'; ctx.font = '800 8px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.5);
    ctx.restore();
  }
  function mask(x, y, r, c, happy) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);
    ctx.fillStyle = c; ctx.strokeStyle = 'rgba(30,27,58,.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-10, -10); ctx.quadraticCurveTo(0, -14, 10, -10); ctx.quadraticCurveTo(11, 8, 0, 13); ctx.quadraticCurveTo(-11, 8, -10, -10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e1b3a'; oval(-4.5, -3, 2.6, 1.8); ctx.fill(); oval(4.5, -3, 2.6, 1.8); ctx.fill();
    ctx.strokeStyle = '#1e1b3a'; ctx.lineWidth = 1.8; ctx.beginPath(); if (happy) ctx.arc(0, 3, 4.5, 0.2, Math.PI - 0.2); else ctx.arc(0, 10, 4.5, Math.PI + 0.35, -0.35); ctx.stroke();
    ctx.restore();
  }
  function monkey(k) {
    ctx.fillStyle = '#92400e'; circ(-14, -2, 5.5); ctx.fill(); circ(14, -2, 5.5); ctx.fill();
    ctx.fillStyle = '#fcd9b6'; circ(-14, -2, 3); ctx.fill(); circ(14, -2, 3); ctx.fill();
    ctx.fillStyle = '#92400e'; circ(0, 0, 14); ctx.fill();
    ctx.fillStyle = '#fcd9b6'; circ(-4.5, -3, 5.2); ctx.fill(); circ(4.5, -3, 5.2); ctx.fill(); oval(0, 5, 9.5, 7); ctx.fill();
    ctx.fillStyle = '#1e1b3a'; circ(-4.5, -3, 1.9); ctx.fill(); circ(4.5, -3, 1.9); ctx.fill();
    ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 5, 4, 0.25, Math.PI - 0.25); ctx.stroke();
    var hands = [[[-5, -3], [5, -3]], [[-14, -2], [14, -2]], [[-3.5, 7], [3.5, 7]]][k];
    hands.forEach(function (h) { ctx.fillStyle = '#b45309'; circ(h[0], h[1], 5.4); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(h[0] - 2.5, h[1] - 2); ctx.lineTo(h[0] - 2.5, h[1] + 2); ctx.moveTo(h[0], h[1] - 2.5); ctx.lineTo(h[0], h[1] + 2.5); ctx.moveTo(h[0] + 2.5, h[1] - 2); ctx.lineTo(h[0] + 2.5, h[1] + 2); ctx.stroke(); });
  }
  function snow() {
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (var i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -17); ctx.moveTo(0, -10); ctx.lineTo(-5, -14.5); ctx.moveTo(0, -10); ctx.lineTo(5, -14.5); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#e0f2fe'; circ(0, 0, 3.2); ctx.fill();
  }
  var V = {
    '👻': function () {
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#a8a2d6'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-14, 16); ctx.lineTo(-14, -4); ctx.arc(0, -4, 14, Math.PI, 0); ctx.lineTo(14, 16);
      for (var i = 0; i < 4; i++) ctx.quadraticCurveTo(14 - i * 7 - 3.5, 10, 14 - (i + 1) * 7, 16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a2160'; oval(-5, -4, 2.4, 3.4); ctx.fill(); oval(5, -4, 2.4, 3.4); ctx.fill(); oval(0, 5, 3, 4); ctx.fill();
      ctx.fillStyle = 'rgba(244,114,182,.5)'; oval(-9, 1, 2.6, 1.6); ctx.fill(); oval(9, 1, 2.6, 1.6); ctx.fill();
    },
    '📄': function () {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-11, -15); ctx.lineTo(5, -15); ctx.lineTo(11, -9); ctx.lineTo(11, 15); ctx.lineTo(-11, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(5, -15); ctx.lineTo(5, -9); ctx.lineTo(11, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(-7, -9, 9, 2.4);
      ctx.fillStyle = '#cbd5e1'; for (var i = 0; i < 4; i++) ctx.fillRect(-7, -3 + i * 4.5, 14 - (i % 2) * 4, 2);
    },
    '📨': function () {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 1.7; rrect(ctx, -16, -11, 32, 22, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(0, 2); ctx.lineTo(15, -10); ctx.stroke();
      ctx.fillStyle = '#ef4444'; circ(14, -10, 4.2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 6px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('0', 14, -9.6);
    },
    '🦄': function () {
      ['#f472b6', '#a78bfa', '#60a5fa'].forEach(function (c, i) { ctx.fillStyle = c; circ(9 + i * 2.5, -8 + i * 7, 7); ctx.fill(); });
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d8b4fe'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(7, -10); ctx.lineTo(10, -20); ctx.lineTo(13, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      oval(2, 0, 11, 13, -0.3); ctx.fill(); ctx.stroke();
      oval(-9, 8, 8.5, 6.5, -0.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f9a8d4'; oval(-13, 9, 1.8, 1.3); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(-8, -27); ctx.lineTo(3, -12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-4.8, -14); ctx.lineTo(0.5, -13.5); ctx.moveTo(-6, -19); ctx.lineTo(-1.8, -18.5); ctx.stroke();
      ctx.fillStyle = '#2a2160'; circ(-1, -2, 2.1); ctx.fill(); ctx.fillStyle = '#fff'; circ(-0.3, -2.7, 0.7); ctx.fill();
    },
    '📅': function () {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.2; rrect(ctx, -16, -14, 32, 30, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; rrect(ctx, -16, -14, 32, 9, 4); ctx.fill(); ctx.fillRect(-16, -8, 32, 3);
      ctx.fillStyle = '#475569'; rrect(ctx, -9.5, -18, 3, 7, 1.5); ctx.fill(); rrect(ctx, 6.5, -18, 3, 7, 1.5); ctx.fill();
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) { ctx.fillStyle = (r === 1 && c === 2) ? '#ef4444' : '#cbd5e1'; ctx.fillRect(-12 + c * 7, -1 + r * 5.5, 4, 3); }
    },
    '🎭': function () { mask(-5, -2, -0.25, '#60a5fa', 1); mask(6, 3, 0.25, '#fbbf24', 0); },
    '🙂': function () {
      ctx.fillStyle = '#fcd34d'; circ(0, 0, 15); ctx.fill();
      ctx.fillStyle = '#1e1b3a'; circ(-5, -4, 2); ctx.fill(); circ(5, -4, 2); ctx.fill();
      ctx.strokeStyle = '#1e1b3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 1, 7, 0.3, Math.PI - 0.3); ctx.stroke();
    },
    '🤖': function () {
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -18); ctx.stroke();
      ctx.fillStyle = '#ef4444'; circ(0, -19, 2.8); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(-17.5, -4, 4, 8); ctx.fillRect(13.5, -4, 4, 8);
      ctx.fillStyle = '#cbd5e1'; rrect(ctx, -14, -12, 28, 23, 6); ctx.fill();
      ctx.fillStyle = '#1e293b'; rrect(ctx, -10, -8, 20, 10, 4); ctx.fill();
      ctx.fillStyle = '#38bdf8'; circ(-5, -3, 2.4); ctx.fill(); circ(5, -3, 2.4); ctx.fill();
      ctx.fillStyle = '#64748b'; for (var i = 0; i < 4; i++) ctx.fillRect(-7 + i * 4, 5, 2.5, 3);
    },
    '💬': function () {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(-13, 16); ctx.lineTo(1, 9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      oval(0, -2, 17, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-6, 7); ctx.lineTo(-10.5, 12.5); ctx.lineTo(0, 8.5); ctx.closePath(); ctx.fill();
    },
    '🔄': function () {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; rrect(ctx, -6, -7.5, 12, 15, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2a65c'; ctx.fillRect(-3.5, -4, 7, 1.8); ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-3.5, -0.5, 7, 1.5); ctx.fillRect(-3.5, 2.5, 5, 1.5);
      ctx.strokeStyle = '#ea8a2e'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      [[0.15, 0.85], [1.15, 1.85]].forEach(function (a) {
        ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI * a[0], Math.PI * a[1]); ctx.stroke();
        var e = Math.PI * a[1]; ctx.save(); ctx.translate(Math.cos(e) * 14, Math.sin(e) * 14); ctx.rotate(e); ctx.fillStyle = '#ea8a2e';
        ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(-5.5, -1.5); ctx.lineTo(5.5, -1.5); ctx.closePath(); ctx.fill(); ctx.restore();
      });
    },
    '🙈': function () { monkey(0); }, '🙉': function () { monkey(1); }, '🙊': function () { monkey(2); },
    '📋': function () {
      ctx.fillStyle = '#c08a4d'; rrect(ctx, -14, -17, 28, 34, 4); ctx.fill();
      ctx.fillStyle = '#fff'; rrect(ctx, -11, -12, 22, 27, 2); ctx.fill();
      ctx.fillStyle = '#64748b'; rrect(ctx, -6, -20, 12, 7, 2.5); ctx.fill();
      for (var i = 0; i < 4; i++) { ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.strokeRect(-8, -8 + i * 6, 4, 4); ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-2, -7 + i * 6, 9, 2); }
    },
    '💸': function () {
      ctx.fillStyle = '#f0fdf4'; ctx.strokeStyle = '#86efac'; ctx.lineWidth = 1;
      [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.moveTo(sd * 10, -8); ctx.quadraticCurveTo(sd * 24, -20, sd * 22, -4); ctx.quadraticCurveTo(sd * 18, -6, sd * 10, -2); ctx.closePath(); ctx.fill(); ctx.stroke(); });
      bill(-1, 6, -0.12); bill(1, 1, 0.08); bill(0, -4, -0.04);
    },
    '💵': function () { bill(0, 0, 0); },
    '❄️': snow, '❄': snow,
    '🏢': function () {
      ctx.fillStyle = '#94a3b8'; rrect(ctx, -14, -22, 28, 44, 3); ctx.fill();
      ctx.fillStyle = '#64748b'; ctx.fillRect(-16, -24, 32, 4);
      ctx.fillStyle = '#e2e8f0'; for (var r = 0; r < 5; r++) for (var c = 0; c < 3; c++) ctx.fillRect(-10 + c * 7.5, -17 + r * 6.5, 5, 4);
      ctx.fillStyle = '#475569'; rrect(ctx, -4, 13, 8, 9, 1.5); ctx.fill();
    },
    '⏰': function () {
      ctx.fillStyle = '#ef4444'; circ(-9, -11, 5); ctx.fill(); circ(9, -11, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; circ(0, 1, 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, -6); ctx.moveTo(0, 1); ctx.lineTo(5, 4); ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-8, 11); ctx.lineTo(-11, 16); ctx.moveTo(8, 11); ctx.lineTo(11, 16); ctx.stroke();
    },
    '🔔': function () {
      ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-14, 9); ctx.quadraticCurveTo(-11, 6, -11, -2); ctx.quadraticCurveTo(-11, -14, 0, -14); ctx.quadraticCurveTo(11, -14, 11, -2); ctx.quadraticCurveTo(11, 6, 14, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d97706'; circ(0, 12.5, 3.6); ctx.fill(); rrect(ctx, -2, -18, 4, 5, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; oval(-5, -5, 2, 5, 0.2); ctx.fill();
    },
    '✨': function () { star4(-2, 2, 13, '#fbbf24'); star4(10, -10, 6, '#fde68a'); },
    '⭐': function () { star5(0, 0, 16, 7, '#fbbf24'); },
    '🏆': function () {
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.arc(-11, -8, 5, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(11, -8, 5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.moveTo(-11, -15); ctx.lineTo(11, -15); ctx.quadraticCurveTo(11, 3, 0, 5); ctx.quadraticCurveTo(-11, 3, -11, -15); ctx.fill();
      ctx.fillStyle = '#d97706'; ctx.fillRect(-2.5, 4, 5, 6); rrect(ctx, -9, 10, 18, 6, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-6, -12, 3, 10);
    },
    '☕': function () {
      ctx.strokeStyle = 'rgba(148,163,184,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4, -10); ctx.quadraticCurveTo(-7, -14, -4, -18); ctx.moveTo(2, -10); ctx.quadraticCurveTo(-1, -14, 2, -18); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.8; rrect(ctx, -11, -7, 18, 17, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, 1, 4.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.fillStyle = '#92400e'; ctx.fillRect(-9, -5, 14, 3);
    },
    '🤝': function () {
      ctx.fillStyle = '#8b5cf6'; circ(-6, -6, 5); ctx.fill(); ctx.beginPath(); ctx.ellipse(-6, 9, 8, 7, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#10b981'; circ(6, -4, 5); ctx.fill(); ctx.beginPath(); ctx.ellipse(6, 11, 8, 7, 0, Math.PI, 0); ctx.fill();
    }
  };
  function emo(ch, size, x, y) {
    var f = V[ch];
    if (f) { ctx.save(); ctx.translate(x, y); var k = size / 40; ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; f(); ctx.restore(); return; }
    ctx.font = Math.round(size) + 'px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, x, y);
  }
  function drawOb(o, D, now) {
    var def = OB[o.type], t = o.t || 0, y = o.y + (o.fly ? Math.sin(o.bob) * 3 : 0), cx = o.x + o.w / 2, cy = y + o.h / 2, sz = Math.min(o.w, o.h) * 0.98;
    // obstacles always animate (they are small, in-place loops); reduced motion only calms them
    var A = reduce ? 0.45 : 1, still = reduce ? 0.6 : 1, tt = t * still, base = o.hit ? 0.45 : 1;
    ctx.fillStyle = D ? 'rgba(0,0,0,.35)' : 'rgba(60,40,140,.12)'; ctx.beginPath(); ctx.ellipse(cx, gy + 3, o.w * (o.fly ? 0.3 : 0.45), o.fly ? 2.5 : 4, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = base;
    var pulse = 1 + 0.12 * Math.sin(tt * 6) * A, gr = Math.max(o.w, o.h) * 0.75 * pulse;
    var glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, gr);
    glow.addColorStop(0, def.c + (D ? '55' : '66')); glow.addColorStop(1, def.c + '00');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, gr, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(cx, cy);
    switch (def.a) {
      case 'float': // the ghost drifts, sways and fades in and out
        ctx.globalAlpha = base * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tt * 4)));
        ctx.translate(Math.sin(tt * 2.6) * 6 * A, Math.sin(tt * 5) * 7 * A); ctx.rotate(Math.sin(tt * 2.6) * 0.25 * A);
        emo(def.e, sz * 1.05, 0, 0);
        ctx.globalAlpha = base * 0.5 * (0.5 + 0.5 * Math.sin(tt * 4 + 1.5)); ctx.font = '800 9px ' + SANS; ctx.fillStyle = '#6d5fd3'; ctx.textAlign = 'center'; ctx.fillText('✓✓', 0, -sz * 0.62); break;
      case 'flutter': // a pile of AI CVs blowing about
        for (var i = 0; i < 4; i++) { ctx.save(); ctx.translate((i - 1.5) * 13 + Math.sin(tt * 5 + i) * 4 * A, Math.sin(tt * 9 + i * 1.3) * 6 * A); ctx.rotate(Math.sin(tt * 7 + i * 2) * 0.45 * A); emo('📄', 22, 0, 0); ctx.restore(); }
        ctx.save(); ctx.rotate(-0.25 + Math.sin(tt * 10) * 0.08 * A); ctx.scale(1 + 0.15 * Math.abs(Math.sin(tt * 5)) * A, 1 + 0.15 * Math.abs(Math.sin(tt * 5)) * A); ctx.fillStyle = '#ef4444'; rrect(ctx, -11, -7, 22, 14, 3); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 9px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AI', 0, 0.5); ctx.restore(); break;
      case 'flap': // a flying envelope with flapping paper wings
        var wf = Math.sin(tt * 16) * A;
        ctx.fillStyle = D ? '#c7d2fe' : '#e0e7ff'; ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 1;
        [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.moveTo(sd * 6, -2); ctx.lineTo(sd * 24, -10 - wf * 12); ctx.lineTo(sd * 18, 4 - wf * 4); ctx.closePath(); ctx.fill(); ctx.stroke(); });
        ctx.translate(0, -wf * 2); emo(def.e, sz * 0.95, 0, 0); break;
      case 'flock':
        ctx.rotate(Math.sin(tt * 9) * 0.25 * A); ctx.scale(0.6 + 0.4 * Math.abs(Math.sin(tt * 14)), 1); emo('📄', 20, 0, 0);
        ctx.fillStyle = '#ef4444'; ctx.font = '800 7px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AI', 0, 1); break;
      case 'gallop': // the unicorn job ad prances and sheds sparkles
        var hop = Math.abs(Math.sin(tt * 9)) * 12 * A;
        for (var sp = 0; sp < 4; sp++) { var sph = (tt * 1.6 + sp / 4) % 1; ctx.globalAlpha = base * (1 - sph); emo(['✨', '⭐'][sp % 2], 10, 14 + sph * 26, -6 - sp * 6 + Math.sin(sph * 9) * 3); }
        ctx.globalAlpha = base; ctx.translate(0, -hop); ctx.rotate(Math.sin(tt * 9) * 0.2 * A); emo(def.e, sz, 0, 0); break;
      case 'flip': // calendar pages tear off one after another
        var pg = (tt * 1.5) % 1;
        emo(def.e, sz, 0, 0);
        ctx.save(); ctx.translate(-6 - pg * 22, -12 - pg * 18 + pg * pg * 30); ctx.rotate(-pg * 4); ctx.globalAlpha = base * (1 - pg);
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.2; rrect(ctx, -7, -7, 14, 14, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ef4444'; ctx.fillRect(-7, -7, 14, 4); ctx.restore();
        ctx.font = '800 9px ' + SANS; ctx.fillStyle = '#b91c1c'; ctx.textAlign = 'center'; ctx.globalAlpha = base * (0.6 + 0.4 * Math.sin(tt * 8)); ctx.fillText('18:45?', 0, sz * 0.62); break;
      case 'glitch': // a face that never quite holds together
        var j = Math.floor(tt * 10) % 3 === 0, face = Math.floor(tt * 2.2) % 3;
        ctx.shadowColor = 'rgba(255,0,90,.9)'; ctx.shadowOffsetX = j ? -5 * A : -2; emo(['🎭', '🙂', '🤖'][face], sz, j ? rf(-3, 3) * A : 0, 0);
        ctx.shadowColor = 'rgba(0,220,255,.9)'; ctx.shadowOffsetX = j ? 5 * A : 2; emo(['🎭', '🙂', '🤖'][face], sz, 0, 0); ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0;
        if (j) { ctx.fillStyle = 'rgba(0,220,255,.55)'; ctx.fillRect(-20, rf(-16, 12), 40, 3); ctx.fillStyle = 'rgba(255,0,90,.45)'; ctx.fillRect(-20, rf(-16, 12), 40, 2); } break;
      case 'laptop':
        // a laptop that snaps open and shut: the candidate reading AI answers off screen
        var open = Math.min(1, Math.max(0, 0.5 + 0.9 * Math.sin(tt * 5.2))), lh = 34 * open;
        ctx.fillStyle = D ? '#cbd5e1' : '#64748b'; ctx.beginPath(); ctx.moveTo(-24, 20); ctx.lineTo(24, 20); ctx.lineTo(19, 13); ctx.lineTo(-19, 13); ctx.closePath(); ctx.fill();
        ctx.fillStyle = D ? '#94a3b8' : '#475569'; ctx.fillRect(-15, 15, 30, 2);
        if (lh > 1.5) {
          ctx.fillStyle = D ? '#e2e8f0' : '#334155'; rrect(ctx, -20, 13 - lh, 40, lh, 3); ctx.fill();
          if (lh > 6) {
            var sg2 = ctx.createLinearGradient(0, 13 - lh, 0, 13); sg2.addColorStop(0, '#38bdf8'); sg2.addColorStop(1, '#1d4ed8');
            ctx.fillStyle = sg2; ctx.fillRect(-17, 16 - lh, 34, lh - 5);
            ctx.save(); ctx.beginPath(); ctx.rect(-17, 16 - lh, 34, lh - 5); ctx.clip();
            ctx.fillStyle = 'rgba(255,255,255,.75)'; for (var ln2 = 0; ln2 < 4; ln2++) { var lw2 = 8 + ((ln2 * 7 + Math.floor(tt * 6)) % 16); ctx.fillRect(-13, 16 - lh + 4 + ln2 * 6, lw2, 2); }
            if (open > 0.7) emo('🤖', 13, 9, 16 - lh + 11);
            ctx.restore();
          }
        } else { ctx.fillStyle = D ? '#e2e8f0' : '#334155'; ctx.fillRect(-20, 11, 40, 3); }
        if (open > 0.6) { ctx.globalAlpha = base * Math.min(1, (open - 0.6) / 0.25);
          var q = T.laptop_q || 'Great question!'; ctx.font = '700 9px ' + SANS; var qw = ctx.measureText(q).width + 12;
          ctx.fillStyle = D ? '#1e293b' : '#ffffff'; rrect(ctx, -qw / 2 + 8, -40, qw, 15, 7); ctx.fill(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = D ? '#e2e8f0' : '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q, 8, -32.5); }
        break;
      case 'typing': // "quick question" bubble keeps typing and growing
        var grow = 1 + 0.18 * Math.abs(Math.sin(tt * 3)) * A; ctx.scale(grow, grow); emo(def.e, sz, 0, 0);
        for (var d = 0; d < 3; d++) { ctx.fillStyle = '#334155'; ctx.globalAlpha = base * (0.25 + 0.75 * Math.max(0, Math.sin(tt * 9 - d * 0.9))); ctx.beginPath(); ctx.arc(-6 + d * 6, -2 - Math.max(0, Math.sin(tt * 9 - d * 0.9)) * 2 * A, 2, 0, 7); ctx.fill(); }
        break;
      case 'spin':
        if (o.type === 'freeze') { // frost spreading, flakes falling
          for (var fl = 0; fl < 5; fl++) { var fph = (tt * 0.8 + fl / 5) % 1; ctx.globalAlpha = base * (1 - fph); emo('❄', 9, (fl - 2) * 9 + Math.sin(fph * 6 + fl) * 4, -sz * 0.5 + fph * sz * 1.1); }
          ctx.globalAlpha = base; ctx.rotate(tt * 1.6); ctx.scale(1 + 0.1 * Math.sin(tt * 4) * A, 1 + 0.1 * Math.sin(tt * 4) * A); emo(def.e, sz, 0, 0);
        } else { ctx.rotate(tt * 7); emo(def.e, sz, 0, 0); }
        break;
      case 'monkeys': ctx.translate(0, -Math.abs(Math.sin(tt * 7.5)) * 4 * A); emo(['🙈', '🙉', '🙊'][Math.floor(tt * 4) % 3], sz, 0, 0); break;
      case 'check':
        ctx.rotate(Math.sin(tt * 4) * 0.1 * A); emo(def.e, sz, 0, 0); var ok = Math.floor(tt * 3) % 2 === 0;
        ctx.save(); ctx.translate(14, -14); var cs = 1 + 0.4 * (1 - ((tt * 3) % 1)) * A; ctx.scale(cs, cs);
        ctx.font = '900 16px ' + SANS; ctx.fillStyle = ok ? '#10b981' : '#ef4444'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ok ? '✓' : '✗', 0, 0); ctx.restore(); break;
      case 'cash':
        ctx.translate(Math.sin(tt * 14) * 2 * A, 0); emo(def.e, sz, 0, 0);
        for (var k = 0; k < 4; k++) { var ph = ((tt * 1.4 + k / 4) % 1); ctx.globalAlpha = base * (1 - ph); ctx.save(); ctx.translate((k - 1.5) * 9 + Math.sin(ph * 7 + k) * 5 * A, -12 - ph * 34); ctx.rotate(Math.sin(ph * 8 + k) * 0.6 * A); emo('💵', 12, 0, 0); ctx.restore(); }
        break;
      case 'lights': // "flexible" office: alarm clock rattling, windows flicking on
        emo(def.e, sz * 0.95, 0, 0);
        ctx.save(); var kk = sz * 0.95 / 40; ctx.scale(kk, kk); ctx.fillStyle = '#fde047';
        for (var wv = 0; wv < 15; wv++) if ((Math.floor(tt * 4) + wv * 7) % 5 < 2) ctx.fillRect(-10 + (wv % 3) * 7.5, -17 + Math.floor(wv / 3) * 6.5, 5, 4);
        ctx.restore();
        ctx.save(); ctx.translate(16, -26); ctx.rotate(Math.sin(tt * 30) * 0.3 * A); emo('⏰', 16, 0, 0); ctx.restore(); break;
      case 'ring':
        ctx.translate(0, -10); ctx.rotate(Math.sin(tt * 18) * 0.45 * A); emo(def.e, sz, 0, 10);
        ctx.rotate(-Math.sin(tt * 18) * 0.45 * A);
        for (var rr2 = 0; rr2 < 2; rr2++) { var rp = (tt * 1.8 + rr2 / 2) % 1; ctx.globalAlpha = base * (1 - rp); ctx.strokeStyle = '#ff965c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 10, 12 + rp * 16, -2.4, -0.7); ctx.stroke(); }
        ctx.globalAlpha = base; ctx.font = '800 9px ' + SANS; ctx.fillStyle = '#ef4444'; ctx.textAlign = 'center'; ctx.fillText('+' + (30 + Math.floor(tt * 12) % 70), 18, -6); break;
      default: emo(def.e, sz, 0, 0);
    }
    ctx.restore();
    ctx.globalAlpha = o.hit ? 0.45 : 1;
    if (!o.nolab) {
      var lab = T['o_' + o.type]; ctx.font = '700 11px ' + SANS; var lw = ctx.measureText(lab).width + 14, ly = y - (def.a === 'laptop' ? 46 : 22);
      ctx.fillStyle = D ? 'rgba(10,9,24,.92)' : 'rgba(29,22,70,.9)'; rrect(ctx, cx - lw / 2, ly, lw, 16, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, cx, ly + 8.5);
    }
    ctx.globalAlpha = 1;
    if (o.hint && !o.passed && !o.hit && o.x < Wd * 0.8) hintBubble(o, y);
  }
  function drawBoss(D, now) {
    var b = S.boss, t = b.t, bob = reduce ? 0 : Math.sin(t * 2) * 4, x = b.x, top = gy - 138 + bob, w = 116, h = 138 - bob;
    var dying = b.dead > 0, k = dying ? Math.max(0, b.dead / 1.1) : 1;
    ctx.save(); ctx.translate(x, gy); ctx.scale(k, k); ctx.rotate(dying ? (1 - k) * 0.6 : 0); ctx.translate(-x, -gy);
    ctx.fillStyle = D ? 'rgba(0,0,0,.4)' : 'rgba(60,40,140,.16)'; ctx.beginPath(); ctx.ellipse(x, gy + 4, 64, 7, 0, 0, 7); ctx.fill();
    // a mountain of CVs with a face
    for (var i = 5; i >= 0; i--) {
      ctx.save(); ctx.translate(x + Math.sin(i * 1.7 + t * (reduce ? 0 : 1.5)) * 3, top + 12 + i * 20); ctx.rotate(Math.sin(i * 2.3) * 0.08);
      ctx.fillStyle = i % 2 ? (D ? '#e2e8f0' : '#ffffff') : (D ? '#cbd5e1' : '#f1f5f9'); ctx.strokeStyle = D ? '#64748b' : '#cbd5e1'; ctx.lineWidth = 1.2;
      rrect(ctx, -w / 2 + i * 2, -4, w - i * 4, 30, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; for (var ln = 0; ln < 3; ln++) ctx.fillRect(-w / 2 + 12 + i * 2, 2 + ln * 6, (w - 30) * (0.5 + 0.5 * ((i + ln) % 3) / 2), 2);
      ctx.restore();
    }
    for (var f = 0; f < 6; f++) { var ft = t * (reduce ? 0 : 1) + f; ctx.save(); ctx.translate(x - 40 + f * 16, top - 4 - Math.abs(Math.sin(ft * 3)) * 10); ctx.rotate(Math.sin(ft * 4) * 0.5); emo('📄', 14, 0, 0); ctx.restore(); }
    if (b.flash > 0 && Math.floor(b.flash * 20) % 2) { ctx.fillStyle = 'rgba(255,255,255,.75)'; rrect(ctx, x - w / 2, top, w, h, 10); ctx.fill(); }
    // eyes follow the recruiter
    var ey = top + 44, look = Math.max(-3, Math.min(3, (92 - x) / 120));
    [-20, 20].forEach(function (dx) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + dx, ey, 11, 12, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#1e1b3a'; ctx.lineWidth = 2; ctx.stroke();
      var blink = Math.floor(t * 0.7) % 5 === 0 && (t % 1.43) < 0.12;
      ctx.fillStyle = '#1e1b3a'; if (blink) ctx.fillRect(x + dx - 9, ey - 1, 18, 2.5); else { ctx.beginPath(); ctx.arc(x + dx + look, ey + 2, 5, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#1e1b3a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x + dx - 12 * Math.sign(dx), ey - 20); ctx.lineTo(x + dx + 8 * Math.sign(dx), ey - 13); ctx.stroke();
    });
    var mo = b.mouth > 0 ? 1 : 0.35;
    ctx.fillStyle = '#7f1d1d'; rrect(ctx, x - 22, ey + 22, 44, 8 + 16 * mo, 6); ctx.fill();
    ctx.fillStyle = '#fff'; for (var tth = 0; tth < 5; tth++) ctx.fillRect(x - 19 + tth * 8.5, ey + 22, 5, 4);
    ctx.restore();
    if (dying) return;
    // name and health
    var lab = '📥 ' + T.boss_name; ctx.font = '800 12px ' + SANS; var lw = ctx.measureText(lab).width + 18, lx = Math.min(Wd - lw / 2 - 6, x);
    ctx.fillStyle = '#dc2626'; rrect(ctx, lx - lw / 2, top - 46, lw, 20, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, lx, top - 35.5);
    for (var hp = 0; hp < 3; hp++) { ctx.fillStyle = hp < b.hp ? '#ef4444' : (D ? '#3f3d56' : '#e5e7eb'); rrect(ctx, lx - 33 + hp * 23, top - 20, 20, 6, 3); ctx.fill(); }
    if (!dying && !b.gone && b.x - b.tx < 30) {
      var cap = fmt(T.boss_opt, { s: Math.max(0, Math.ceil(b.life)) }); ctx.font = '800 13px ' + SANS; var cw = ctx.measureText(cap).width + 40, ccx = Wd * 0.5, ccy = gy + 24;
      ctx.fillStyle = '#059669'; rrect(ctx, ccx - cw / 2, ccy - 13, cw, 26, 13); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; rrect(ctx, ccx - cw / 2 + 4, ccy + 7, (cw - 8) * Math.max(0, b.life / S.d.boss), 3, 1.5); ctx.fill();
      ctx.save(); ctx.translate(ccx - cw / 2 + 16, ccy); ctx.scale(0.55, 0.55); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.lineTo(2, 2); ctx.lineTo(2, 9); ctx.lineTo(-2, 7); ctx.lineTo(-2, 2); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cap, ccx + 8, ccy);
    }
  }
  function drawBeam() {
    var bm = S.beam, a = Math.max(0, bm.t / 0.45); bm.t -= 1 / 60;
    var g2 = ctx.createLinearGradient(92, gy - 40, bm.x, bm.y); g2.addColorStop(0, 'rgba(16,185,129,' + a + ')'); g2.addColorStop(1, 'rgba(139,92,246,' + a + ')');
    ctx.strokeStyle = g2; ctx.lineWidth = 6 * a + 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(100, gy + S.y - 40); ctx.lineTo(bm.x - 30, bm.y); ctx.stroke();
  }
  function hintBubble(o, y) {
    var text = o.hint === 'jump' ? T.hint_jump : o.hint === 'grab' ? T.hint_grab : T.hint_duck, cx = Math.max(150, o.x + o.w / 2 - 40), by = y - 58;
    ctx.font = '800 14px ' + SANS; var w = ctx.measureText(text).width + 26, pulse = reduce ? 1 : 1 + Math.sin(performance.now() / 120) * 0.04;
    ctx.save(); ctx.translate(cx, by + 12); ctx.scale(pulse, pulse);
    ctx.fillStyle = o.hint === 'jump' ? '#7c3aed' : o.hint === 'grab' ? '#059669' : '#0d9488'; rrect(ctx, -w / 2, -14, w, 28, 14); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(6, 14); ctx.lineTo(0, 21); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 1);
    ctx.restore();
  }
  function callout(o, D) {
    var a = Math.min(1, S.focus.t * 2), text = T['h_' + o.type + '_t'];
    ctx.font = '800 17px ' + SANS; var w = ctx.measureText(text).width + 52;
    var cx = Math.min(Wd - w / 2 - 10, Math.max(w / 2 + 10, o.x + o.w / 2)), y = Math.max(30, o.y - 64);
    ctx.globalAlpha = a;
    ctx.fillStyle = D ? 'rgba(20,18,40,.95)' : 'rgba(255,255,255,.97)'; ctx.strokeStyle = OB[o.type].c; ctx.lineWidth = 2.5;
    rrect(ctx, cx - w / 2, y - 18, w, 36, 18); ctx.fill(); ctx.stroke();
    ctx.font = '18px ' + EMO; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(OB[o.type].e, cx - w / 2 + 12, y + 1);
    ctx.font = '800 17px ' + SANS; ctx.fillStyle = D ? '#f5f3ff' : '#1d1646'; ctx.fillText(text, cx - w / 2 + 38, y + 1);
    ctx.globalAlpha = 1;
  }
  function drawBanner(D) {
    var b = S.banner, a = Math.min(1, b.t * 2, (b.T - b.t) * 4);
    ctx.globalAlpha = a; ctx.font = '700 16px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var tw = ctx.measureText(b.text).width + 34, y = 70;
    ctx.fillStyle = D ? 'rgba(20,18,40,.88)' : 'rgba(255,255,255,.94)'; rrect(ctx, Wd / 2 - tw / 2, y - 18, tw, 36, 18); ctx.fill();
    ctx.strokeStyle = D ? 'rgba(167,139,250,.5)' : 'rgba(124,92,255,.3)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = D ? '#efeaff' : '#2a2160'; ctx.fillText(b.text, Wd / 2, y + 1); ctx.globalAlpha = 1;
  }
  function drawPlayer(D, now) {
    var x = 92, feet = gy + S.y, ph = S.t * (S.speed / 34);
    if (S.inv > 0 && S.phase === 'run' && Math.floor(S.inv * 14) % 2) ctx.globalAlpha = 0.35;
    ctx.fillStyle = D ? 'rgba(0,0,0,.35)' : 'rgba(60,40,140,.12)'; ctx.beginPath(); ctx.ellipse(x, gy + 3, Math.max(6, 16 - Math.min(10, -S.y / 14)), 4, 0, 0, 7); ctx.fill();
    if (S.boost > 0 && !reduce) { ctx.fillStyle = 'rgba(255,200,60,.4)'; for (var i = 1; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 12 - i * 9, feet - 34 + Math.sin(ph + i) * 4, 4 - i * 0.6, 0, 7); ctx.fill(); } }
    var mode = S.phase === 'won' ? 'wave' : (S.duck && S.ground) ? 'duck' : !S.ground ? 'air' : 'run';
    if (S.trans) drawTrans(x, feet, S.trans.t, now);
    else person(ctx, x, feet, S.p, ph, mode, 1, now / 1000, { suit: S.suit });
    if (S.shield) { ctx.strokeStyle = 'rgba(59,130,246,' + (0.45 + Math.sin(S.t * 6) * 0.2) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, feet - 32, 30, 40, 0, 0, 7); ctx.stroke(); }
    if (S.p.magnet && !reduce) { ctx.strokeStyle = 'rgba(13,148,136,.16)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, feet - 32, 60 + Math.sin(S.t * 3) * 6, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  // a finish arch with a ribbon the recruiter runs through
  function drawFinish(ax, D, broke, alpha) {
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    var top = gy - 140, bt = broke ? (performance.now() - broke) / 1000 : -1;
    ctx.fillStyle = D ? '#cbd5e1' : '#64748b'; rrect(ctx, ax - 36, top, 6, gy - top, 3); ctx.fill(); rrect(ctx, ax + 30, top, 6, gy - top, 3); ctx.fill();
    ctx.fillStyle = '#ffffff'; rrect(ctx, ax - 48, top - 6, 96, 26, 6); ctx.fill();
    for (var i = 0; i < 12; i++) for (var j = 0; j < 2; j++) if ((i + j) % 2) { ctx.fillStyle = '#1e1b3a'; ctx.fillRect(ax - 46 + i * 7.67, top - 4 + j * 5, 7.67, 5); }
    ctx.fillStyle = '#7c3aed'; rrect(ctx, ax - 34, top + 6, 68, 16, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 11px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(T.finish, ax, top + 14.5);
    [-1, 1].forEach(function (sd) { ctx.fillStyle = PARTY[sd > 0 ? 3 : 5]; ctx.beginPath(); ctx.ellipse(ax + sd * 33, top - 14 + Math.sin(performance.now() / 300 + sd) * 2, 8, 10, 0, 0, 7); ctx.fill(); });
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (bt < 0) { ctx.beginPath(); ctx.moveTo(ax - 30, gy - 44); ctx.quadraticCurveTo(ax, gy - 40 + Math.sin(performance.now() / 200) * 2, ax + 30, gy - 44); ctx.stroke(); }
    else { var dr = Math.min(1, bt * 2.5);
      ctx.beginPath(); ctx.moveTo(ax - 30, gy - 44); ctx.quadraticCurveTo(ax - 24, gy - 40 + dr * 8, ax - 22 - dr * 4, gy - 40 + dr * 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax + 30, gy - 44); ctx.quadraticCurveTo(ax + 24, gy - 40 + dr * 8, ax + 22 + dr * 4, gy - 40 + dr * 26); ctx.stroke(); }
    ctx.restore();
  }
  function candSign(x, top, w, alpha) {
    var lab = T.cand_sign || T.cand; ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.font = '900 15px ' + SANS; var tw = ctx.measureText(lab).width, bw = tw + 74, bh = 34, by = top + Math.sin(w * 3) * 2;
    var g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#fde047'); g.addColorStop(1, '#f59e0b');
    ctx.shadowColor = 'rgba(180,83,9,.35)'; ctx.shadowBlur = 14; ctx.fillStyle = g; rrect(ctx, x - bw / 2, by, bw, bh, 12); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; rrect(ctx, x - bw / 2 + 3, by + 3, bw - 6, bh - 6, 9); ctx.stroke();
    emo('🏆', 22, x - bw / 2 + 20, by + bh / 2); star5(x + bw / 2 - 19, by + bh / 2, 8, 3.5, '#fff');
    ctx.fillStyle = '#3b2600'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, x + 1, by + bh / 2 + 1);
    // a bouncing arrow down to her
    var ay = by + bh + 8 + Math.abs(Math.sin(w * 4)) * 6;
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(x - 9, ay); ctx.lineTo(x + 9, ay); ctx.lineTo(x, ay + 11); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawCandidate(x, D, w) {
    drawFinish(x - 120, D, S.fin && S.fin.broke);
    var feet = gy, glow = ctx.createRadialGradient(x, feet - 40, 4, x, feet - 40, 80);
    glow.addColorStop(0, 'rgba(255,210,77,.7)'); glow.addColorStop(1, 'rgba(255,210,77,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, feet - 40, 80, 0, 7); ctx.fill();
    for (var q = 0; q < 5; q++) { var qa = w * 1.4 + q * 1.26; star4(x + Math.cos(qa) * 38, feet - 48 + Math.sin(qa) * 34, 3 + (q % 2) * 2, '#fbbf24'); }
    person(ctx, x, feet, CAND, 0, 'wave', 1, w);
    candSign(x, feet - 178, w);
  }


  /* ---------------- the signing ceremony ---------------- */
  function personAt(x, feet, c, ph, mode, t, flip, ex) {
    if (!flip) return person(ctx, x, feet, c, ph, mode, 1, t, ex);
    ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); var h = person(ctx, 0, feet, c, ph, mode, 1, t, ex); ctx.restore();
    return h ? { x: x - h.x, y: h.y } : null;
  }
  function flute(x, y, fill) {
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.4;
    ctx.fillStyle = 'rgba(253,224,71,' + (0.35 + 0.55 * fill) + ')';
    ctx.beginPath(); ctx.moveTo(x - 4, y - 15); ctx.lineTo(x + 4, y - 15); ctx.lineTo(x + 1.5, y - 3); ctx.lineTo(x - 1.5, y - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 4); ctx.moveTo(x - 3, y + 4); ctx.lineTo(x + 3, y + 4); ctx.stroke();
  }
  function bottle(x, y, ang, corked) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = '#14532d'; rrect(ctx, -4.5, -6, 9, 20, 3); ctx.fill();
    ctx.fillRect(-2, -14, 4, 9);
    ctx.fillStyle = '#e8a317'; ctx.fillRect(-2.6, -15, 5.2, 5); ctx.fillStyle = '#fef3c7'; ctx.fillRect(-4.5, 1, 9, 6);
    if (corked) { ctx.fillStyle = '#b45309'; rrect(ctx, -2.2, -19, 4.4, 5, 1.5); ctx.fill(); }
    ctx.restore();
    return { x: x + Math.sin(ang) * 17, y: y - Math.cos(ang) * 17 };
  }
  function drawCeremony(D, now) {
    var C = S.cer, t = C.t, T2 = now / 1000, tx = Wd * 0.5, gyT = gy - 34;
    var walk = sm(0, 0.9, t), close = sm(5.0, 5.4, t), reach = sm(5.35, 5.55, t) - sm(5.65, 5.9, t) * 0.6;
    if (C.ax != null && t < 1.6) drawFinish(C.ax, D, C.broke || 1, 1 - sm(0.6, 1.5, t));
    var rx = C.px + (tx - 54 - C.px) * walk + 22 * close, cx = C.cx + (tx + 58 - C.cx) * walk - 24 * close;
    // warm spotlight
    var g = ctx.createRadialGradient(tx, gy - 60, 10, tx, gy - 60, 190);
    g.addColorStop(0, D ? 'rgba(252,211,77,.22)' : 'rgba(255,210,77,.38)'); g.addColorStop(1, 'rgba(255,210,77,0)');
    ctx.globalAlpha = walk; ctx.fillStyle = g; ctx.fillRect(tx - 200, gy - 250, 400, 260); ctx.globalAlpha = 1;
    // bunting drops in
    var drop = sm(0.1, 0.8, t), n = 15, x0 = Wd * 0.1, x1 = Wd * 0.9;
    ctx.strokeStyle = D ? 'rgba(255,255,255,.35)' : 'rgba(60,40,140,.25)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (var i = 0; i <= n; i++) { var bx = x0 + (x1 - x0) * i / n, by = 92 + Math.sin(Math.PI * i / n) * 26 - (1 - drop) * 90; i ? ctx.lineTo(bx, by) : ctx.moveTo(bx, by); }
    ctx.stroke();
    for (i = 0; i < n; i++) {
      var fx = x0 + (x1 - x0) * (i + 0.5) / n, fy = 92 + Math.sin(Math.PI * (i + 0.5) / n) * 26 - (1 - drop) * 90, sway = Math.sin(T2 * 2 + i) * 1.5;
      ctx.fillStyle = PARTY[i % PARTY.length]; ctx.beginPath(); ctx.moveTo(fx - 7, fy); ctx.lineTo(fx + 7, fy); ctx.lineTo(fx + sway, fy + 14); ctx.closePath(); ctx.fill();
    }
    // the scene itself is drawn a little larger, so the moment reads at a glance
    var Z = Wd < 520 ? 1.15 : 1.35, scr = function (q) { return q && { x: tx + (q.x - tx) * Z, y: gy + (q.y - gy) * Z }; };
    ctx.save(); ctx.translate(tx, gy); ctx.scale(Z, Z); ctx.translate(-tx, -gy);
    // balloons rise behind the table
    var bt = Math.max(0, t - 3.4);
    if (bt > 0) [[-48, '#ec4899', 0], [44, '#8b5cf6', 0.7], [-8, '#10b981', 1.3]].forEach(function (b) {
      var by = gy - 70 - Math.min(52, (bt - b[2] * 0.3) * 50) + Math.sin(T2 * 1.6 + b[2]) * 3, bx = tx + b[0] + Math.sin(T2 * 1.1 + b[2]) * 4;
      if (bt < b[2] * 0.3) return;
      ctx.strokeStyle = D ? 'rgba(255,255,255,.4)' : 'rgba(60,40,140,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx, by + 13); ctx.quadraticCurveTo(bx + 4, by + 30, bx, gyT); ctx.stroke();
      ctx.fillStyle = b[1]; ctx.beginPath(); ctx.ellipse(bx, by, 10, 13, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(bx - 3.5, by - 4, 2.5, 4, -0.4, 0, 7); ctx.fill();
    });
    // the table
    var ta = sm(0.4, 0.9, t);
    ctx.globalAlpha = ta;
    ctx.fillStyle = D ? '#6b4a2b' : '#c08a4d'; rrect(ctx, tx - 32, gyT, 64, 6, 3); ctx.fill();
    ctx.fillStyle = D ? '#4a331d' : '#9a6a36'; ctx.fillRect(tx - 26, gyT + 6, 4, gy - gyT - 6); ctx.fillRect(tx + 22, gyT + 6, 4, gy - gyT - 6);
    if (t < 4.0) bottle(tx + 16, gyT - 13, 0, true); else if (t > 5.1) bottle(tx - 2, gyT - 13, 0, false);
    ctx.fillStyle = '#ffffff'; rrect(ctx, tx - 20, gyT - 3, 22, 3, 1); ctx.fill();
    ctx.globalAlpha = 1;
    // the two of them
    var rMode = t < 0.9 ? 'run' : t < 2.4 ? 'idle' : t < 3.35 ? 'sign' : t < 4.0 ? 'idle' : t < 5.1 ? 'hold' : 'toast';
    var cMode = t < 1.05 ? 'wave' : t < 2.35 ? 'sign' : t < 5.1 ? 'wave' : 'toast';
    var rh = personAt(rx, gy, S.p, t * 14, rMode, T2, false, { reach: reach, suit: true });
    if (rMode === 'sign' && rh) { ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rh.x, rh.y); ctx.lineTo(rh.x + 5, rh.y + 5); ctx.stroke(); }
    var ch = personAt(cx, gy, CAND, 0, cMode, T2, t >= 0.9, { reach: reach, roll: -walk * 9 });
    if (cMode === 'sign' && ch) { ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ch.x, ch.y); ctx.lineTo(ch.x - 5, ch.y + 5); ctx.stroke(); }
    if (rMode === 'hold' && rh) { C.neck = scr(bottle(rh.x, rh.y, 0.75, t < 3.3)); }
    if (rMode === 'toast' && rh && ch) { var fill = sm(5.1, 5.3, t); flute(rh.x, rh.y, fill); flute(ch.x, ch.y, fill); C.mid = scr({ x: (rh.x + ch.x) / 2, y: Math.min(rh.y, ch.y) - 12 });
      if (!reduce) { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (i = 0; i < 6; i++) { var bb = (T2 * 0.9 + i / 6) % 1, side = i % 2 ? rh : ch; ctx.beginPath(); ctx.arc(side.x + Math.sin(i * 3 + T2 * 4) * 2, side.y - 15 - bb * 22, 1.3, 0, 7); ctx.fill(); } }
    }
    ctx.restore();
    if (t < 1) candSign(tx + (cx - tx) * Z, gy - 178, T2, 1 - sm(0.3, 0.9, t));
    if (C.cork) { ctx.save(); ctx.translate(C.cork.x, C.cork.y); ctx.rotate(C.cork.r); ctx.fillStyle = '#b45309'; rrect(ctx, -2.5, -3, 5, 6, 1.5); ctx.fill(); ctx.restore(); }
    // the contract card
    var ca = sm(0.95, 1.25, t) * (1 - sm(3.75, 4.05, t));
    if (ca > 0.01) {
      var cw = 132, chh = 74, cxx = tx - cw / 2, cyy = gy - 166 - sm(3.75, 4.05, t) * 20;
      ctx.globalAlpha = ca;
      ctx.fillStyle = D ? '#f5f3ff' : '#ffffff'; ctx.shadowColor = 'rgba(40,20,120,.25)'; ctx.shadowBlur = 16; rrect(ctx, cxx, cyy, cw, chh, 8); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#2a2160'; ctx.font = '700 10px ' + SANS; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(T.cer_contract, cxx + 20, cyy + 16); emo('📄', 14, cxx + 12, cyy + 12);
      ctx.fillStyle = '#d4d0ea'; [26, 33, 40].forEach(function (yy, k) { ctx.fillRect(cxx + 9, cyy + yy, cw - 18 - k * 14, 3); });
      ctx.strokeStyle = '#a5a0c8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cxx + 10, cyy + 62); ctx.lineTo(cxx + cw / 2 - 6, cyy + 62); ctx.moveTo(cxx + cw / 2 + 6, cyy + 62); ctx.lineTo(cxx + cw - 10, cyy + 62); ctx.stroke();
      ctx.fillStyle = '#a5a0c8'; ctx.font = '9px ' + SANS; ctx.textAlign = 'left'; ctx.fillText('✕', cxx + 8, cyy + 60); ctx.fillText('✕', cxx + cw / 2 + 4, cyy + 60);
      [[sm(1.2, 2.3, t), cxx + 18, '#1d4ed8'], [sm(2.5, 3.25, t), cxx + cw / 2 + 14, '#7c3aed']].forEach(function (sg) {
        if (sg[0] <= 0) return; ctx.strokeStyle = sg[2]; ctx.lineWidth = 1.6; ctx.beginPath(); var L = cw / 2 - 26;
        for (var u = 0; u <= sg[0] * 50; u++) { var px = sg[1] + L * u / 50, py = cyy + 56 - Math.sin(u * 0.6) * 4.5 * (1 - u / 80) - Math.sin(u * 0.19) * 2; u ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.stroke();
      });
      if (t > 3.4) {
        var sc = 1 + 1.4 * (1 - sm(3.4, 3.55, t));
        ctx.save(); ctx.translate(cxx + cw - 32, cyy + 30); ctx.rotate(-0.22); ctx.scale(sc, sc);
        ctx.font = '800 11px ' + SANS; var sw2 = ctx.measureText(T.cer_signed).width + 12;
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 2; rrect(ctx, -sw2 / 2, -9, sw2, 18, 4); ctx.stroke();
        ctx.fillStyle = '#059669'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(T.cer_signed, 0, 1);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    // confetti rain
    C.conf.forEach(function (f) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.r); ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h * Math.abs(Math.cos(f.r * 1.7)) + 1); ctx.restore(); });
    // skip hint
    if (t > 1.2 && !reduce) { ctx.globalAlpha = 0.7; ctx.font = '600 11px ' + SANS; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = D ? '#c4b5fd' : '#5b4bb0'; ctx.fillText(T.cer_skip + ' ›', Wd - 14, gy + 30); ctx.globalAlpha = 1; }
  }

  /* ---------------- loop ---------------- */
  function loop(now) {
    raf = 0;
    var realDt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    if (busy()) {
      if (S.slowT > 0) S.slowT -= realDt;
      if (S.focus) { S.focus.t -= realDt; if (S.focus.t <= 0) S.focus = null; }
      var target = S.slowT > 0 ? 0.16 : S.tutor ? 0.4 : 1;
      S.ts += (target - S.ts) * Math.min(1, realDt * (target < S.ts ? 14 : 5));
      var el = realDt;
      while (el > 0 && busy()) { var stp = Math.min(1 / 60, el); update(stp * S.ts, stp); el -= stp; }
      hud();
    }
    draw(now);
    if (inView && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting && es[0].intersectionRatio > 0.3; if (inView) kick(); }, { threshold: [0, 0.3, 0.6] }).observe($('.rr-stage'));
  window.addEventListener('resize', function () { size(); if (S) S.k = Math.min(1, Wd / 760); });
  new MutationObserver(function () { if (!raf) draw(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------------- end screen ---------------- */
  function rankIdx(s) { var i = 0; RANK_AT.forEach(function (v, k) { if (s >= v) i = k; }); return i; }
  function showEnd() {
    S.phase = 'end'; S.endAt = performance.now(); S.score = Math.round(S.score);
    var key = 'hs-rr-best-' + S.pid, b = +store.get(key, 0), isBest = S.score > b; if (isBest) store.set(key, S.score);
    var r = rankIdx(S.score), secs = Math.round(S.t), left = Math.max(0, Math.round((1 - progress()) * KM));
    R.classList.remove('playing'); R.classList.add('ended'); R.classList.toggle('won', S.won);
    $('[data-v=e-title]').textContent = S.won ? T.win_t : T.lose_t;
    $('[data-v=e-sub]').textContent = S.won ? fmt(T.win_d, { s: secs }) : fmt(T.lose_d, { m: num(left) });
    $('[data-v=e-score]').textContent = num(S.score);
    var be = $('[data-v=e-best]'); be.textContent = isBest ? '★ ' + T.newbest : T.best + ': ' + num(Math.max(b, S.score)); be.classList.toggle('new', isBest);
    $('[data-v=e-rank]').textContent = T.ranks[r];
    $('[data-v=e-type]').textContent = T['p_' + S.pid + '_type'];
    $('[data-v=e-time]').textContent = Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2);
    $('[data-v=e-dodged]').textContent = S.dodged; $('[data-v=e-replies]').textContent = S.replies;
    $('[data-v=e-seen]').textContent = Object.keys(seenSet()).length + ' / ' + KNOWN.length;
    $('[data-v=e-beat]').textContent = ''; $('[data-v=e-pop]').textContent = '';
    $('.rr-end').hidden = false;
    R.setAttribute('data-score', num(S.score)); R.setAttribute('data-rank', T.ranks[r]);
    track('post_score', { score: S.score, level: Math.round(progress() * 100), character: S.pid, game_name: 'recruiter_run' });
    track('game_end', { game_name: 'recruiter_run', game_mode: S.pid, score: S.score, won: S.won ? 1 : 0, hits: S.hits, rank: r + 1, duration_sec: secs });
    stats.onEnd(S.score, S.won);
    refreshBests();
    setTimeout(function () { var a = $('[data-rr-again]'); if (a && inView) a.focus({ preventScroll: true }); }, 60);
  }
  $('[data-rr-again]').addEventListener('click', function () { start(); });
  $('[data-rr-mail]').addEventListener('click', function (e) {
    var o = { score: R.getAttribute('data-score') || '0', rank: R.getAttribute('data-rank') || '', type: T['p_' + pid + '_type'] };
    e.currentTarget.href = 'mailto:' + R.getAttribute('data-to') + '?subject=' + encodeURIComponent(fmt(T.subject, o)) + '&body=' + encodeURIComponent(fmt(T.body, o));
  });
  $('[data-rr-share]').addEventListener('click', function () {
    var o = { score: R.getAttribute('data-score'), rank: R.getAttribute('data-rank'), type: T['p_' + S.pid + '_type'], s: Math.round(S.t), url: R.getAttribute('data-share-url') || location.href };
    var text = fmt(S.won ? T.share_win : T.share_lose, o), done = function () { toastLite(T.copied); };
    var native = navigator.share && coarse;
    track('share', { method: native ? 'native' : 'clipboard', content_type: 'game', item_id: 'recruiter_run' });
    if (native) { navigator.share({ title: T.title, text: text }).catch(function () {}); return; }
    var fb = function () { var a = document.createElement('textarea'); a.value = text; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
  });
  function refreshBests() { chips.forEach(function (b) { var v = +store.get('hs-rr-best-' + b.getAttribute('data-persona'), 0), el = b.querySelector('[data-best]'); if (el) el.textContent = v ? T.best + ' ' + num(v) : ''; }); }

  /* ---------------- shared stats: anonymous counters, no personal data ---------------- */
  var stats = (function () {
    var API = 'https://abacus.jasoncameron.dev', NS = R.getAttribute('data-ns') || 'hs-portfolio-rr';
    var on = location.protocol === 'https:' && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
    var line = $('[data-v=stats]');
    function req(path) {
      return fetch(API + path, { cache: 'no-store' }).then(function (r) {
        if (r.status === 404) return { value: 0 };
        if (!r.ok) throw new Error(r.status); return r.json();
      }).then(function (j) { return +j.value || 0; });
    }
    function get(k) { return req('/get/' + NS + '/' + k); }
    function hitK(k) { return on ? req('/hit/' + NS + '/' + k).catch(function () { return null; }) : Promise.resolve(null); }
    function countUp(el, to, suf) {
      if (reduce || to < 3) { el.textContent = num(to) + suf; return; }
      var t0 = performance.now(), dur = 1100;
      (function step(now) { var k = Math.min(1, (now - t0) / dur); k = 1 - Math.pow(1 - k, 3); el.textContent = num(Math.round(to * k)) + suf; if (k < 1) requestAnimationFrame(step); })(t0);
    }
    window.__rrPaint = function (a, b, c) { paint(a, b, c); };
    function paint(players, plays, wins) {
      if (!line) return;
      var cards = [];
      if (players) cards.push(['🌍', players, '', T.cnt_players]);
      if (plays > 1) cards.push(['🎮', plays, '', T.cnt_runs]);
      if (plays > 4) cards.push(['🏆', Math.round(100 * wins / plays), ' %', T.cnt_won]);
      line.innerHTML = '';
      cards.forEach(function (c) {
        var d = document.createElement('div'); d.className = 'rr-cnt';
        d.innerHTML = '<span class="rr-cnt-i" aria-hidden="true"></span><div><b></b><span class="l"></span></div>';
        d.querySelector('.rr-cnt-i').textContent = c[0]; d.querySelector('.l').textContent = c[3];
        var b = d.querySelector('b'); line.appendChild(d); countUp(b, c[1], c[2]);
      });
      line.hidden = !cards.length;
    }
    if (on) setTimeout(function () { Promise.all([get('players'), get('plays'), get('wins')]).then(function (v) { paint(v[0], v[1], v[2]); }).catch(function () {}); }, 700);
    return {
      onStart: function (id) {
        if (!on) return;
        if (store.get('hs-rr-player', '') !== '1') { store.set('hs-rr-player', '1'); hitK('players'); }
        hitK('plays'); hitK('p-' + id);
      },
      onEnd: function (score, won) {
        if (!on) return;
        var beat = $('[data-v=e-beat]'), pop = $('[data-v=e-pop]'), b = 0;
        BUCKETS.forEach(function (v, i) { if (score >= v) b = i; });
        Promise.all([hitK('b' + b), won ? hitK('wins') : Promise.resolve(null)]).then(function () {
          return Promise.all(BUCKETS.map(function (_, i) { return get('b' + i); }).concat(ORDER.map(function (id) { return get('p-' + id); }), [get('players'), get('plays'), get('wins')]));
        }).then(function (v) {
          var counts = v.slice(0, BUCKETS.length), per = v.slice(BUCKETS.length, BUCKETS.length + ORDER.length), tail = v.slice(-3);
          var total = counts.reduce(function (a, c) { return a + c; }, 0), below = 0;
          for (var i = 0; i < b; i++) below += counts[i];
          below += Math.max(0, counts[b] - 1) * 0.5;
          if (total > 1) beat.textContent = fmt(T.beat, { p: Math.round(100 * below / (total - 1)) });
          var top = 0; per.forEach(function (c, i) { if (c > per[top]) top = i; });
          if (per[top] > 0) pop.textContent = fmt(T.popular, { type: T['p_' + ORDER[top] + '_type'] });
          paint(tail[0], tail[1], tail[2]);
        }).catch(function () {});
      }
    };
  })();

  /* ---------------- boot: the stage is ready before anyone clicks ---------------- */
  size(); refreshBests(); hud(true);
  $('.rr-ready').hidden = false;
  kick();
  window.__rr = { start: start, state: function () { return S; }, jump: jump, duck: duck, select: select,
    skip: function (f) { if (S) S.dist = goal() * f; }, god: function () { if (S) S.inv = 1e9; } };
})();
