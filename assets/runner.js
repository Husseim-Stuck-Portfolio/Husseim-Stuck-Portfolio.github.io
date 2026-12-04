/* =========================================================
   ARCADE switcher + RECRUITER RUN (endless runner, < 3 min)
   Jump the chaos of recruiting in 2026 and reach the perfect candidate.
   ========================================================= */
(function () {
  /* ---------------- arcade tabs ---------------- */
  var arc = document.querySelector('[data-arcade]');
  if (arc) {
    var tabs = arc.querySelectorAll('[data-arc-tab]'), panels = arc.querySelectorAll('[data-arc-panel]');
    var sel = function (id, write) {
      tabs.forEach(function (b) { var on = b.getAttribute('data-arc-tab') === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-arc-panel') !== id; });
      document.dispatchEvent(new CustomEvent('arcade:switch', { detail: id }));
      if (write && window.hsTrack) window.hsTrack('select_content', { content_type: 'game_tab', item_id: id === 'rr' ? 'recruiter_run' : 'pipeline_rush' });
    };
    tabs.forEach(function (b) {
      b.addEventListener('click', function () { sel(b.getAttribute('data-arc-tab'), true); });
      b.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var n = b.getAttribute('data-arc-tab') === 'pr' ? 'rr' : 'pr'; sel(n, true); arc.querySelector('[data-arc-tab="' + n + '"]').focus(); } });
    });
    var fromHash = function () { if (location.hash === '#run') { sel('rr'); arc.scrollIntoView({ block: 'start' }); } else if (location.hash === '#game') sel('pr'); };
    fromHash(); window.addEventListener('hashchange', fromHash);
  }

  /* ---------------- runner ---------------- */
  var R = document.querySelector('[data-rr]');
  if (!R) return;
  var T = JSON.parse(document.getElementById('rr-i18n').textContent);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LANG = document.documentElement.lang || 'en';
  var $ = function (s) { return R.querySelector(s); };
  var fmt = function (s, o) { return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); };
  var num = function (x) { return Math.round(x).toLocaleString(LANG); };
  var rand = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var rf = function (a, b) { return a + Math.random() * (b - a); };
  var EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var SANS = 'Inter, "Helvetica Neue", system-ui, sans-serif';
  var track = function (n, p) { if (window.hsTrack) window.hsTrack(n, p); };

  var PERS = {
    tia: { emoji: '👩🏽‍💻', body: '#7c5cff', hair: '#2b1d14', skin: '#c98e62', jumps: 2, mult: 1, lives: 3, pw: 1 },
    hugo: { emoji: '🕴️', body: '#2f3a56', hair: '#8a8f98', skin: '#f0c7a0', jumps: 1, mult: 1.5, lives: 3, pw: 1, tie: '#e8a317' },
    pat: { emoji: '🧑🏾‍💼', body: '#00a88a', hair: '#1a1a1a', skin: '#7a4a2c', jumps: 1, mult: 1, lives: 4, pw: 1 },
    fran: { emoji: '🚀', body: '#ff5a7a', hair: '#e2a23b', skin: '#f3cfb0', jumps: 1, mult: 1, lives: 3, pw: 2, hoodie: 1 }
  };
  var OB = {
    ghost: { e: '👻', w: 40, h: 46, from: 0, c: '#b9b4d6' },
    aicv: { e: '📄', w: 64, h: 40, from: 0, c: '#9fb7e8', stack: 1 },
    counter: { e: '💸', w: 42, h: 46, from: 0, c: '#7fd1a8' },
    req: { e: '🔄', w: 42, h: 44, from: 0.08, c: '#f2b35c' },
    triple: { e: '📅', w: 44, h: 44, from: 0.12, c: '#f08a8a' },
    ats: { e: '🤖', w: 44, h: 52, from: 0.2, c: '#9aa6b8' },
    freeze: { e: '❄️', w: 50, h: 58, from: 0.3, c: '#8fd3f5' },
    deepfake: { e: '🎭', w: 44, h: 50, from: 0.42, c: '#c79bf2' },
    unicorn: { e: '🦄', w: 48, h: 60, from: 0.5, c: '#f5a3d0' },
    rto: { e: '🏢', w: 46, h: 66, from: 0.6, c: '#a9b2c6' },
    inmail: { e: '📨', w: 44, h: 32, fly: 1, from: 0.15, c: '#86a8ff' },
    slack: { e: '💬', w: 44, h: 32, fly: 1, from: 0.25, c: '#ffcf5c' },
    replyall: { e: '🔔', w: 44, h: 32, fly: 1, from: 0.4, c: '#ff9f6b' }
  };
  var PW = { coffee: { e: '☕' }, referral: { e: '🤝' }, brand: { e: '⭐' } };
  var RANK_AT = [0, 5000, 10000, 15000, 19000];
  var G = 2600, JV = 880, GOAL = 52000, CAP = 168;

  var cv = $('.rr-canvas'), ctx = cv.getContext('2d'), Wd = 800, H = 300, gy = 254, dpr = 1;
  var S = null, raf = 0, last = 0, running = false, keys = {}, deco = null;
  function dark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function size() {
    var r = cv.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    H = 300; Wd = Math.max(320, r.width * (H / r.height)); gy = H - 46;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    ctx.setTransform(cv.width / Wd, 0, 0, cv.height / H, 0, 0);
    if (!deco) makeDeco();
  }
  function makeDeco() {
    deco = { far: [], near: [], clouds: [] };
    for (var x = 0; x < 2400; x += rf(40, 90)) deco.far.push({ x: x, w: rf(36, 80), h: rf(30, 95) });
    for (x = 0; x < 2400; x += rf(70, 140)) deco.near.push({ x: x, w: rf(44, 90), h: rf(22, 62), win: Math.random() < 0.6 });
    for (x = 0; x < 2400; x += rf(220, 420)) deco.clouds.push({ x: x, y: rf(24, 90), s: rf(0.7, 1.3) });
  }
  function best(p) { try { return +localStorage.getItem('hs-rr-best-' + p) || 0; } catch (e) { return 0; } }
  function setBest(p, v) { try { localStorage.setItem('hs-rr-best-' + p, String(Math.round(v))); } catch (e) {} }
  function refreshBests() { R.querySelectorAll('[data-rr-best]').forEach(function (el) { var b = best(el.getAttribute('data-rr-best')); el.textContent = b ? T.best + ': ' + num(b) : T.notyet; }); }
  function show(which) { ['start', 'play', 'end'].forEach(function (s) { $('.rr-' + s).hidden = s !== which; }); }

  /* ---------------- state ---------------- */
  function start(pid) {
    var p = PERS[pid];
    S = { pid: pid, p: p, phase: 'count', count: 2.4, t: 0, dist: 0, speed: 0, slow: 1, score: 0, replies: 0, dodged: 0, hits: 0,
      lives: p.lives, maxLives: p.lives + 1, inv: 0, shield: 0, boost: 0, shake: 0,
      y: 0, vy: 0, ground: true, jumpsLeft: p.jumps, duck: false, duckT: 0,
      obs: [], items: [], parts: [], nextOb: 700, nextItem: 520, nextPw: rf(9, 13), banner: null, ms: [0.25, 0.5, 0.75], fin: null, won: false, scroll: 0 };
    keys = {};
    R.setAttribute('data-persona', pid);
    track('game_start', { game_name: 'recruiter_run', game_mode: pid });
    $('[data-v=rr-who]').textContent = p.emoji + ' ' + T['p_' + pid];
    show('play'); size(); S.k = Math.min(1, Wd / 760); S.goal = GOAL * S.k; hud(true);
    var rt = R.getBoundingClientRect(); if (rt.top < 66 || rt.top > 100) R.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    running = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function progress() { return Math.min(1, S.dist / S.goal); }

  /* ---------------- controls ---------------- */
  function jump() {
    if (!S || S.phase !== 'run') return;
    if (S.ground) { S.vy = -JV; S.ground = false; S.jumpsLeft = S.p.jumps - 1; S.duck = false; puff(6); }
    else if (S.jumpsLeft > 0) { S.vy = -JV * 0.86; S.jumpsLeft--; puff(8, '#a68bff'); }
  }
  function cut() { if (S && S.vy < -320) S.vy = -320; }
  function duck(on) { if (!S || S.phase !== 'run') return; S.duck = on; if (on && !S.ground && S.vy < 600) S.vy = 600; }
  function active() { return S && running && !R.closest('[hidden]') && !$('.rr-play').hidden; }
  document.addEventListener('keydown', function (e) {
    if (!active() || (e.target.closest && e.target.closest('input, textarea, select'))) return;
    var k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); if (!keys.j) jump(); keys.j = 1; }
    if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); duck(true); keys.d = 1; }
  });
  document.addEventListener('keyup', function (e) {
    var k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') { keys.j = 0; cut(); }
    if (k === 'ArrowDown' || k === 's' || k === 'S') { keys.d = 0; if (S) S.duck = false; }
  });
  var py0 = null;
  cv.addEventListener('pointerdown', function (e) { py0 = e.clientY; e.preventDefault(); });
  cv.addEventListener('pointerup', function (e) {
    if (py0 === null) return; var dy = e.clientY - py0; py0 = null;
    if (dy > 28) { duck(true); S && (S.duckT = 0.55); } else { jump(); setTimeout(cut, 170); }
  });
  var bj = $('[data-rr-jump]'), bd = $('[data-rr-duck]');
  bj.addEventListener('pointerdown', function (e) { e.preventDefault(); jump(); });
  bj.addEventListener('pointerup', cut); bj.addEventListener('pointerleave', cut);
  bd.addEventListener('pointerdown', function (e) { e.preventDefault(); duck(true); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { bd.addEventListener(ev, function () { if (S) S.duck = false; }); });

  /* ---------------- spawning ---------------- */
  function pool(fly) { var pr = progress(), out = []; for (var k in OB) if (!!OB[k].fly === fly && OB[k].from <= pr) out.push(k); return out; }
  function addOb(type, x) {
    var o = OB[type], y = o.fly ? gy - 40 - o.h : gy - o.h;
    S.obs.push({ type: type, x: x, y: y, w: o.w, h: o.h, fly: !!o.fly, bob: Math.random() * 6, passed: false, hit: false });
  }
  function spawn() {
    var pr = progress(), sp = S.speed, x = Wd + 40;
    var flyOk = pr > 0.15 && Math.random() < 0.22 + pr * 0.18;
    if (flyOk) addOb(rand(pool(true)), x);
    else if (pr > 0.45 && Math.random() < 0.2) { var a = rand(pool(false).filter(function (k) { return OB[k].h <= 50; })); addOb(a, x); var b2 = rand(['ghost', 'counter', 'req', 'triple']), gap = Math.max(18, Math.min(56, 0.3 * sp - OB[a].w - OB[b2].w - 22)); addOb(b2, x + OB[a].w + gap); x += OB[a].w + gap + OB[b2].w; }
    else addOb(rand(pool(false)), x);
    var minGap = sp * 0.78 + 140 * S.k;
    S.nextOb = minGap + rf(0, sp * (0.9 - pr * 0.35)) + (x - Wd - 40);
  }
  function spawnReplies() {
    var n = 3 + Math.floor(Math.random() * 3), high = Math.random() < 0.45, x = Wd + 30;
    for (var i = 0; i < n; i++) {
      var y = high ? gy - 70 - Math.sin((i / (n - 1)) * Math.PI) * 60 : gy - 26;
      S.items.push({ kind: 'reply', x: x + i * 34, y: y, r: 10, got: false, ph: i * 0.6 });
    }
    S.nextItem = rf(420, 900) * S.k;
  }
  function spawnPower() {
    var opts = ['coffee', 'referral']; if (S.lives < S.maxLives) opts.push('brand', 'brand');
    S.items.push({ kind: rand(opts), x: Wd + 30, y: gy - 118, r: 17, got: false, ph: 0 });
    S.nextPw = rf(11, 16);
  }

  /* ---------------- update ---------------- */
  function update(dt) {
    var P = S.p;
    if (S.phase === 'count') { S.count -= dt; if (S.count <= 0) { S.phase = 'run'; banner(T.go, 1); } return; }
    if (S.phase === 'won' || S.phase === 'lost') { S.endT -= dt; stepParts(dt); if (S.endT <= 0) end(); return; }
    S.t += dt;
    var pr = progress();
    if (S.slow < 1) S.slow = Math.min(1, S.slow + dt * 0.35);
    S.speed = (430 + 280 * pr) * S.k * S.slow * (S.fin && S.fin.x < Wd * 0.7 ? 0.85 : 1);
    var dx = S.speed * dt; S.dist += dx; S.scroll += dx;
    var mult = P.mult * (S.boost > 0 ? 2 : 1);
    S.score += dx / 10 / S.k * mult;
    if (S.inv > 0) S.inv -= dt; if (S.boost > 0) S.boost -= dt; if (S.shield > 0) S.shield -= dt; if (S.shake > 0) S.shake -= dt;
    if (S.duckT > 0) { S.duckT -= dt; if (S.duckT <= 0 && !keys.d) S.duck = false; }

    // milestones / cap / finish
    if (S.ms.length && pr >= S.ms[0]) { S.ms.shift(); banner(T['m' + (3 - S.ms.length)], 2.4); }
    if (S.t >= CAP && S.dist < S.goal) { S.dist = S.goal; toast(T.cap, 'warn'); }
    if (S.dist >= S.goal && !S.fin) { S.fin = { x: Wd + 160 + Math.max(0, maxObX() - Wd), wave: 0 }; banner(T.fin, 2.6); }

    // physics
    var g = S.duck && !S.ground ? G * 2.3 : G;
    if (!S.ground) { S.vy += g * dt; S.y += S.vy * dt; if (S.y >= 0) { S.y = 0; S.vy = 0; S.ground = true; S.jumpsLeft = P.jumps; puff(4); } }

    // spawn
    if (!S.fin) {
      S.nextOb -= dx; if (S.nextOb <= 0) spawn();
      S.nextItem -= dx; if (S.nextItem <= 0) spawnReplies();
      S.nextPw -= dt; if (S.nextPw <= 0) spawnPower();
    }

    // move + collide
    var hb = box();
    for (var i = S.obs.length - 1; i >= 0; i--) {
      var o = S.obs[i]; o.x -= dx; o.bob += dt * 4;
      if (o.x + o.w < -60) { S.obs.splice(i, 1); continue; }
      if (!o.passed && o.x + o.w < hb.x) { o.passed = true; if (!o.hit) { S.dodged++; S.score += 25 * mult; } }
      if (!o.hit && S.inv <= 0 && overlap(hb, { x: o.x + 5, y: o.y + 5 + (o.fly ? Math.sin(o.bob) * 3 : 0), w: o.w - 10, h: o.h - 8 })) hit(o);
    }
    for (i = S.items.length - 1; i >= 0; i--) {
      var it = S.items[i]; it.x -= dx; it.ph += dt * 5;
      if (it.x < -40 || it.got) { S.items.splice(i, 1); continue; }
      if (overlap(hb, { x: it.x - it.r, y: it.y - it.r, w: it.r * 2, h: it.r * 2 })) collect(it);
    }
    if (S.fin) {
      S.fin.x -= dx; S.fin.wave += dt;
      if (S.fin.x <= hb.x + hb.w + 4) win();
    }
    stepParts(dt);
    if (S.banner) { S.banner.t -= dt; if (S.banner.t <= 0) S.banner = null; }
  }
  function maxObX() { var m = 0; S.obs.forEach(function (o) { m = Math.max(m, o.x + o.w); }); return m; }
  function box() {
    var x = 92, feet = gy + S.y;
    if (S.duck && S.ground) return { x: x - 16, y: feet - 30, w: 38, h: 30 };
    return { x: x - 10, y: feet - 62, w: 22, h: 60 };
  }
  function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function hit(o) {
    o.hit = true;
    if (S.shield > 0) { S.shield = 0; S.inv = 0.8; toast('☕ ' + T.shield_used, 'warn'); burst(o.x, o.y + o.h / 2, ['#c58b4b', '#f4e3c8', '#7c5cff'], 18); return; }
    S.lives--; S.hits++; S.inv = 1.5; S.slow = 0.55; if (!reduce) S.shake = 0.35;
    toast(OB[o.type].e + ' ' + T['h_' + o.type], 'bad');
    burst(92, gy + S.y - 30, ['#ff5a4e', '#ff9a3d', '#ffd24d'], 22);
    R.classList.remove('hit'); void R.offsetWidth; R.classList.add('hit');
    if (S.lives <= 0) { S.phase = 'lost'; S.endT = reduce ? 0.1 : 1.1; }
  }
  function collect(it) {
    it.got = true; var mult = S.p.mult * (S.boost > 0 ? 2 : 1);
    if (it.kind === 'reply') { S.replies++; S.score += 50 * mult; burst(it.x, it.y, ['#00c4a1', '#34e0bf'], 6); return; }
    var dur = 9 * S.p.pw;
    if (it.kind === 'coffee') { S.shield = dur + 4; toast('☕ ' + T.pw_coffee, 'good'); }
    if (it.kind === 'referral') { S.boost = dur; toast('🤝 ' + fmt(T.pw_referral, { s: Math.round(dur) }), 'good'); }
    if (it.kind === 'brand') { S.lives = Math.min(S.maxLives, S.lives + 1); toast('⭐ ' + T.pw_brand, 'good'); }
    S.score += 100 * mult; burst(it.x, it.y, ['#ffd24d', '#a66bff', '#00c4a1'], 24);
  }
  function win() {
    S.won = true; S.phase = 'won'; S.endT = reduce ? 0.2 : 2.2;
    S.bonus = { base: 1000, lives: S.lives * 300, time: Math.max(0, Math.round((180 - S.t) * 10)) };
    S.score += (S.bonus.base + S.bonus.lives + S.bonus.time) * S.p.mult;
    banner(T.hired, 2.4);
    for (var i = 0; i < 4; i++) burst(rf(Wd * 0.2, Wd * 0.8), rf(40, 140), ['#ffd24d', '#ffb800', '#00c4a1', '#a66bff', '#4f8bff', '#ff5a7a'], 40);
  }

  /* ---------------- particles, banner, toast ---------------- */
  function burst(x, y, cols, n) { if (reduce) return; for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = rf(60, 320); S.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, l: 1, c: rand(cols), s: rf(2, 5) }); } }
  function puff(n, c) { if (reduce || !S) return; for (var i = 0; i < n; i++) S.parts.push({ x: 86 + rf(-6, 6), y: gy + S.y, vx: rf(-120, -20), vy: rf(-80, -10), l: 0.7, c: c || (dark() ? '#4a4670' : '#cfc8ee'), s: rf(2, 4) }); }
  function stepParts(dt) { for (var i = S.parts.length - 1; i >= 0; i--) { var p = S.parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.l -= dt * 1.1; if (p.l <= 0) S.parts.splice(i, 1); } }
  function banner(text, t) { S.banner = { text: text, t: t, T: t }; }
  function toast(html, kind) { var el = $('.rr-toast'); el.innerHTML = html; el.className = 'rr-toast show ' + (kind || ''); clearTimeout(toast._t); toast._t = setTimeout(function () { el.className = 'rr-toast'; }, kind === 'bad' ? 2600 : 1800); }

  /* ---------------- HUD ---------------- */
  var hudCache = {};
  function setV(k, v, html) { if (hudCache[k] === v) return; hudCache[k] = v; var el = $('[data-v=' + k + ']'); if (el) el[html ? 'innerHTML' : 'textContent'] = v; }
  function hud(force) {
    if (force) hudCache = {};
    var pr = progress();
    $('.rr-prog-fill').style.transform = 'scaleX(' + pr + ')';
    $('.rr-prog-me').style.left = (pr * 100) + '%';
    setV('rr-score', num(S.score)); setV('rr-replies', String(S.replies));
    setV('rr-time', Math.floor(S.t / 60) + ':' + ('0' + Math.floor(S.t % 60)).slice(-2));
    var h = ''; for (var i = 0; i < Math.max(S.p.lives, S.lives); i++) h += '<i class="' + (i < S.lives ? 'on' : '') + '">♥</i>'; setV('rr-lives', h, true);
    var fx = (S.shield > 0 ? '<b title="' + T.pw_coffee + '">☕</b>' : '') + (S.boost > 0 ? '<b>🤝 ×2</b>' : '') + (S.p.mult > 1 ? '<b>×' + S.p.mult + '</b>' : '');
    setV('rr-fx', fx, true);
  }

  /* ---------------- draw ---------------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw() {
    var D = dark(), sc = S.scroll;
    ctx.save();
    if (S.shake > 0) ctx.translate(rf(-4, 4), rf(-3, 3));
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, D ? '#0d0c1a' : '#f6f3ff'); sky.addColorStop(1, D ? '#121a2c' : '#eaf4ff');
    ctx.fillStyle = sky; ctx.fillRect(-10, -10, Wd + 20, H + 20);
    // clouds
    ctx.fillStyle = D ? 'rgba(140,130,220,.10)' : 'rgba(255,255,255,.9)';
    deco.clouds.forEach(function (c) { var x = ((c.x - sc * 0.06) % 2400 + 2400) % 2400 - 100; if (x > Wd + 100) return; ctx.beginPath(); ctx.ellipse(x, c.y, 34 * c.s, 11 * c.s, 0, 0, 7); ctx.ellipse(x + 20 * c.s, c.y - 7 * c.s, 22 * c.s, 12 * c.s, 0, 0, 7); ctx.fill(); });
    // skyline far + near
    ctx.fillStyle = D ? '#151429' : '#eeeafd';
    deco.far.forEach(function (b) { var x = ((b.x - sc * 0.15) % 2400 + 2400) % 2400 - 100; if (x > Wd + 100) return; ctx.fillRect(x, gy - b.h - 20, b.w, b.h + 20); });
    deco.near.forEach(function (b) {
      var x = ((b.x - sc * 0.35) % 2400 + 2400) % 2400 - 100; if (x > Wd + 100) return;
      ctx.fillStyle = D ? '#1c1a36' : '#e3ddfa'; ctx.fillRect(x, gy - b.h, b.w, b.h);
      if (b.win) { ctx.fillStyle = D ? 'rgba(255,214,120,.22)' : 'rgba(255,255,255,.7)'; for (var wy = gy - b.h + 8; wy < gy - 10; wy += 14) for (var wx = x + 7; wx < x + b.w - 8; wx += 12) ctx.fillRect(wx, wy, 5, 6); }
    });
    // ground
    ctx.fillStyle = D ? '#15142a' : '#f3f0fe'; ctx.fillRect(-10, gy, Wd + 20, H - gy + 10);
    ctx.strokeStyle = D ? '#5b54a8' : '#b8adf0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, gy + 1); ctx.lineTo(Wd + 10, gy + 1); ctx.stroke();
    ctx.strokeStyle = D ? 'rgba(120,110,200,.35)' : 'rgba(150,135,225,.35)'; ctx.lineWidth = 2; ctx.setLineDash([14, 22]); ctx.lineDashOffset = sc % 36;
    ctx.beginPath(); ctx.moveTo(-10, gy + 18); ctx.lineTo(Wd + 10, gy + 18); ctx.stroke(); ctx.setLineDash([]);

    // items
    S.items.forEach(function (it) {
      var y = it.y + Math.sin(it.ph) * 3;
      if (it.kind === 'reply') {
        var g = ctx.createRadialGradient(it.x - 3, y - 3, 1, it.x, y, it.r); g.addColorStop(0, '#7ff0d6'); g.addColorStop(1, '#00a88a');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(it.x, y, it.r, 0, 7); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(it.x - 4.5, y); ctx.lineTo(it.x - 1, y + 3.5); ctx.lineTo(it.x + 5, y - 3.5); ctx.stroke();
      } else {
        ctx.fillStyle = D ? 'rgba(255,210,77,.18)' : 'rgba(255,190,40,.22)'; ctx.beginPath(); ctx.arc(it.x, y, it.r + 7 + Math.sin(it.ph * 1.4) * 2, 0, 7); ctx.fill();
        ctx.fillStyle = D ? '#2a2650' : '#fff'; ctx.strokeStyle = '#ffc93d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(it.x, y, it.r, 0, 7); ctx.fill(); ctx.stroke();
        ctx.font = '19px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(PW[it.kind].e, it.x, y + 1);
      }
    });
    // obstacles
    S.obs.forEach(function (o) { drawOb(o, D); });
    // finish: the perfect candidate
    if (S.fin) drawCandidate(S.fin.x, D);
    drawPlayer(D);
    // particles
    S.parts.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.l); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s * 1.4); });
    ctx.globalAlpha = 1;
    // banner + countdown
    if (S.phase === 'count') bigText(String(Math.ceil(S.count / 0.8)), 1 - (S.count % 0.8) / 0.8, D);
    else if (S.banner) {
      var a = Math.min(1, S.banner.t * 2, (S.banner.T - S.banner.t) * 4);
      ctx.globalAlpha = a; ctx.font = '700 17px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tw = ctx.measureText(S.banner.text).width + 34;
      ctx.fillStyle = D ? 'rgba(20,18,40,.85)' : 'rgba(255,255,255,.92)'; rr(Wd / 2 - tw / 2, 18, tw, 36, 18); ctx.fill();
      ctx.strokeStyle = D ? 'rgba(166,139,255,.5)' : 'rgba(124,92,255,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = D ? '#efeaff' : '#2a2160'; ctx.fillText(S.banner.text, Wd / 2, 37); ctx.globalAlpha = 1;
    }
    if (S.phase === 'run' && S.t < 5.5) hint(D);
    ctx.restore();
  }
  function bigText(s, k, D) {
    ctx.globalAlpha = 0.25 + 0.75 * (1 - k); ctx.font = '800 ' + Math.round(64 + 30 * k) + 'px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = D ? '#cbbcff' : '#6a4cf0'; ctx.fillText(s, Wd / 2, H / 2 - 30); ctx.globalAlpha = 1;
  }
  function hint(D) {
    var a = Math.min(1, (5.5 - S.t) / 1.2);
    ctx.globalAlpha = a * 0.9; ctx.font = '600 13px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = D ? '#bdb5e8' : '#5b5490'; ctx.fillText(T.hint, Wd / 2, 74); ctx.globalAlpha = 1;
  }
  function drawOb(o, D) {
    var def = OB[o.type], y = o.y + (o.fly ? Math.sin(o.bob) * 3 : 0), cx = o.x + o.w / 2;
    // shadow
    ctx.fillStyle = D ? 'rgba(0,0,0,.35)' : 'rgba(60,40,140,.10)'; ctx.beginPath(); ctx.ellipse(cx, gy + 3, o.w * 0.45, 4, 0, 0, 7); ctx.fill();
    if (o.fly) {
      ctx.strokeStyle = D ? 'rgba(255,255,255,.25)' : 'rgba(90,70,170,.28)'; ctx.lineWidth = 2;
      for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(o.x + o.w + 6 + i * 2, y + 8 + i * 8); ctx.lineTo(o.x + o.w + 20 + i * 6, y + 8 + i * 8); ctx.stroke(); }
    }
    ctx.globalAlpha = o.hit ? 0.45 : 1;
    ctx.fillStyle = D ? 'rgba(255,255,255,.06)' : '#ffffff'; ctx.strokeStyle = def.c; ctx.lineWidth = 2;
    rr(o.x, y, o.w, o.h, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = def.c; ctx.globalAlpha *= 0.22; rr(o.x, y, o.w, o.h, 10); ctx.fill(); ctx.globalAlpha = o.hit ? 0.45 : 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (def.stack) { ctx.font = '22px ' + EMO; ctx.fillText(def.e, cx - 14, y + o.h / 2 + 3); ctx.fillText(def.e, cx, y + o.h / 2 - 1); ctx.fillText(def.e, cx + 14, y + o.h / 2 + 3); }
    else { ctx.font = Math.round(Math.min(o.w, o.h) * 0.6) + 'px ' + EMO; ctx.fillText(def.e, cx, y + o.h / 2 + 1); }
    // label pill
    var lab = T['o_' + o.type]; ctx.font = '700 10.5px ' + SANS; var lw = ctx.measureText(lab).width + 12, ly = y - 18;
    ctx.fillStyle = D ? 'rgba(15,14,30,.9)' : 'rgba(42,33,96,.88)'; rr(cx - lw / 2, ly, lw, 15, 7.5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(lab, cx, ly + 8);
    ctx.globalAlpha = 1;
  }
  function person(x, feet, c, phase, ducking, air) {
    var sw = Math.sin(phase), bob = air ? 0 : Math.abs(Math.cos(phase)) * 2;
    ctx.lineCap = 'round';
    if (ducking) {
      ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 6, feet - 12); ctx.lineTo(x - 14 + sw * 4, feet); ctx.moveTo(x + 2, feet - 12); ctx.lineTo(x + 8 - sw * 4, feet); ctx.stroke();
      ctx.fillStyle = c.body; rr(x - 16, feet - 28, 30, 17, 8); ctx.fill();
      ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(x + 18, feet - 21, 9.5, 0, 7); ctx.fill();
      ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(x + 18, feet - 23, 9.5, Math.PI * 1.05, Math.PI * 2.05); ctx.fill();
      return;
    }
    var hip = feet - 26 - bob;
    ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 5;
    ctx.beginPath();
    if (air) { ctx.moveTo(x - 3, hip); ctx.lineTo(x - 10, hip + 14); ctx.lineTo(x - 4, hip + 24); ctx.moveTo(x + 3, hip); ctx.lineTo(x + 11, hip + 12); ctx.lineTo(x + 16, hip + 20); }
    else { ctx.moveTo(x - 2, hip); ctx.lineTo(x - 2 + sw * 11, feet - bob * 0.2); ctx.moveTo(x + 2, hip); ctx.lineTo(x + 2 - sw * 11, feet - bob * 0.2); }
    ctx.stroke();
    // back arm
    ctx.strokeStyle = c.skin; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x, hip - 20); ctx.lineTo(x - 2 - sw * 10, hip - 6); ctx.stroke();
    ctx.fillStyle = c.body; rr(x - 11, hip - 28, 22, 31, 9); ctx.fill();
    if (c.tie) { ctx.fillStyle = c.tie; ctx.beginPath(); ctx.moveTo(x + 1, hip - 26); ctx.lineTo(x + 5, hip - 12); ctx.lineTo(x + 1, hip - 6); ctx.lineTo(x - 3, hip - 12); ctx.closePath(); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(255,255,255,.85)'; rr(x + 1, hip - 16, 7, 9, 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 4, hip - 27); ctx.lineTo(x + 4, hip - 16); ctx.stroke(); }
    // front arm
    ctx.strokeStyle = c.skin; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x + 2, hip - 20); ctx.lineTo(x + 4 + sw * 10, hip - 6); ctx.stroke();
    // head
    var hy = hip - 38;
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(x + 2, hy, 10, 0, 7); ctx.fill();
    ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(x + 1, hy - 2, 10.5, Math.PI * 0.95, Math.PI * 2.02); ctx.fill();
    if (c.hoodie) { ctx.strokeStyle = c.body; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 2, hy, 12, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke(); }
    ctx.fillStyle = '#1b1b2a'; ctx.beginPath(); ctx.arc(x + 7, hy + 1, 1.4, 0, 7); ctx.fill();
  }
  function drawPlayer(D) {
    var x = 92, feet = gy + S.y, c = S.p, ph = S.t * (S.speed / 34);
    if (S.inv > 0 && Math.floor(S.inv * 14) % 2) ctx.globalAlpha = 0.35;
    ctx.fillStyle = D ? 'rgba(0,0,0,.35)' : 'rgba(60,40,140,.12)'; ctx.beginPath(); ctx.ellipse(x, gy + 3, 16 - Math.min(10, -S.y / 14), 4, 0, 0, 7); ctx.fill();
    if (S.boost > 0 && !reduce) { ctx.fillStyle = 'rgba(255,200,60,.35)'; for (var i = 1; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 12 - i * 9, feet - 34 + Math.sin(ph + i) * 4, 4 - i * 0.6, 0, 7); ctx.fill(); } }
    person(x, feet, c, ph, S.duck && S.ground, !S.ground);
    if (S.shield > 0) { ctx.strokeStyle = 'rgba(0,196,161,' + (0.45 + Math.sin(S.t * 6) * 0.2) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, feet - 32, 30, 40, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  function drawCandidate(x, D) {
    var feet = gy, glow = ctx.createRadialGradient(x, feet - 40, 4, x, feet - 40, 70);
    glow.addColorStop(0, 'rgba(255,210,77,.55)'); glow.addColorStop(1, 'rgba(255,210,77,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, feet - 40, 70, 0, 7); ctx.fill();
    person(x, feet, { body: '#ffb800', skin: '#d9a27a', hair: '#3a2a20' }, S.fin.wave * 3, false, false);
    ctx.font = '26px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏆', x, feet - 96 + Math.sin(S.fin.wave * 4) * 3);
    ctx.font = '700 11px ' + SANS; var lab = T.cand, lw = ctx.measureText(lab).width + 14;
    ctx.fillStyle = '#ffb800'; rr(x - lw / 2, feet - 130, lw, 17, 8.5); ctx.fill(); ctx.fillStyle = '#2a1d00'; ctx.fillText(lab, x, feet - 121);
  }

  /* ---------------- loop / end ---------------- */
  function loop(now) {
    if (!running) return;
    var el = Math.min(0.1, (now - last) / 1000); last = now;
    while (el > 0 && running) { var st = Math.min(1 / 60, el); update(st); el -= st; }
    if (!S) return;
    if (!$('.rr-play').hidden) { draw(); hud(); }
    if (running) raf = requestAnimationFrame(loop);
  }
  function rankIdx(s) { var i = 0; RANK_AT.forEach(function (v, k) { if (s >= v) i = k; }); return i; }
  function end() {
    running = false; cancelAnimationFrame(raf);
    var b = best(S.pid), isBest = S.score > b; if (isBest) setBest(S.pid, S.score);
    var r = rankIdx(S.score), secs = Math.round(S.t);
    track('post_score', { score: Math.round(S.score), level: Math.round(progress() * 100), character: S.pid, game_name: 'recruiter_run' });
    track('game_end', { game_name: 'recruiter_run', game_mode: S.pid, score: Math.round(S.score), won: S.won ? 1 : 0, hits: S.hits, rank: r + 1, duration_sec: secs });
    $('[data-v=rr-e-title]').textContent = S.won ? T.win_t : T.lose_t;
    $('[data-v=rr-e-sub]').textContent = S.won ? fmt(T.win_d, { s: secs }) : T.lose_d;
    $('[data-v=rr-e-score]').textContent = num(S.score);
    var be = $('[data-v=rr-e-best]'); be.textContent = isBest ? T.newbest : T.best + ': ' + num(Math.max(b, S.score)); be.classList.toggle('new', isBest);
    $('[data-v=rr-e-rank]').textContent = T.ranks[r];
    $('.rr-ranks').innerHTML = T.ranks.map(function (x, i) { return '<li class="' + (i === r ? 'me' : i < r ? 'past' : '') + '"><span>' + x + '</span><b>' + num(RANK_AT[i]) + '+</b></li>'; }).join('');
    $('[data-v=rr-e-time]').textContent = Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2);
    $('[data-v=rr-e-dodged]').textContent = S.dodged; $('[data-v=rr-e-replies]').textContent = S.replies;
    $('[data-v=rr-e-hits]').textContent = S.hits; $('[data-v=rr-e-who]').textContent = S.p.emoji + ' ' + T['p_' + S.pid];
    $('[data-v=rr-e-prog]').textContent = Math.round(progress() * 100) + ' %';
    R.setAttribute('data-score', num(S.score)); R.setAttribute('data-rank', T.ranks[r]); R.classList.toggle('won', S.won);
    show('end'); refreshBests();
    $('.rr-end').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }
  function pauseNow() { if (running) { running = false; cancelAnimationFrame(raf); R.setAttribute('data-paused', ''); } }
  function resumeNow() { if (!running && S && R.hasAttribute('data-paused') && !$('.rr-play').hidden && !R.closest('[hidden]')) { R.removeAttribute('data-paused'); running = true; last = performance.now(); raf = requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange', function () { document.hidden ? pauseNow() : resumeNow(); });
  document.addEventListener('arcade:switch', function (e) { e.detail === 'rr' ? resumeNow() : pauseNow(); });
  window.addEventListener('resize', function () { if (S && !$('.rr-play').hidden) size(); });

  R.querySelectorAll('[data-persona-pick]').forEach(function (b) { b.addEventListener('click', function () { start(b.getAttribute('data-persona-pick')); }); });
  $('[data-rr-again]').addEventListener('click', function () { start(S.pid); });
  $('[data-rr-change]').addEventListener('click', function () { show('start'); refreshBests(); R.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); });
  $('[data-rr-mail]').addEventListener('click', function (e) {
    var o = { score: R.getAttribute('data-score'), rank: R.getAttribute('data-rank'), persona: T['p_' + S.pid] };
    e.currentTarget.href = 'mailto:' + R.getAttribute('data-to') + '?subject=' + encodeURIComponent(fmt(T.subject, o)) + '&body=' + encodeURIComponent(fmt(T.body, o));
  });
  $('[data-rr-share]').addEventListener('click', function () {
    var text = fmt(S.won ? T.share_win : T.share_lose, { score: R.getAttribute('data-score'), rank: R.getAttribute('data-rank'), persona: T['p_' + S.pid], s: Math.round(S.t), url: R.getAttribute('data-share-url') || (location.origin + location.pathname) });
    var done = function () { toast(T.copied, 'good'); };
    track('share', { method: navigator.share && window.matchMedia('(pointer: coarse)').matches ? 'native' : 'clipboard', content_type: 'game', item_id: 'recruiter_run' });
    if (window.__share) window.__share(text, T.title, done);
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(done);
  });
  refreshBests();
  window.__rr = { start: start, state: function () { return S; }, jump: jump, duck: duck, skip: function (f) { if (S) S.dist = S.goal * f; }, god: function () { if (S) S.inv = 1e9; } };
})();
