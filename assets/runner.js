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
  var PERS = {
    hunter: { body: '#16a34a', hair: '#2b1d14', skin: '#c98e62', acc: 'cap', tint: '#dcfce7', jumps: 2 },
    matchmaker: { body: '#db2777', hair: '#7c2d12', skin: '#f1c6a6', acc: 'heart', tint: '#fce7f3', slow: 0.88 },
    connector: { body: '#0d9488', hair: '#111827', skin: '#8d5a3b', acc: 'headset', tint: '#ccfbf1', magnet: 1 },
    advocate: { body: '#d97706', hair: '#3b2416', skin: '#e8b48f', acc: 'curls', tint: '#fef3c7', lives: 4, inv: 2.3 },
    analyst: { body: '#2563eb', hair: '#1f2937', skin: '#f3d2b8', acc: 'glasses', tint: '#dbeafe', shieldEvery: 15 },
    closer: { body: '#1e293b', hair: '#9ca3af', skin: '#f0c7a0', acc: 'tie', tint: '#e2e8f0', mult: 1.5 }
  };
  var CAND = { body: '#f5b400', hair: '#3a2a20', skin: '#d9a27a', acc: 'star' };

  /* ---------------- drawing helpers (shared by avatars and the game) ---------------- */
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function heart(ctx, x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.3); ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); ctx.fill(); }
  // feet at (x, feet); mode: run | air | duck | idle | wave
  function person(ctx, x, feet, c, ph, mode, s, t) {
    ctx.save(); ctx.translate(x, feet); ctx.scale(s, s);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var sw = Math.sin(ph), legs = '#2b2b3c';
    if (mode === 'duck') {
      ctx.strokeStyle = legs; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-14 + sw * 4, 0); ctx.moveTo(2, -12); ctx.lineTo(8 - sw * 4, 0); ctx.stroke();
      ctx.fillStyle = c.body; rrect(ctx, -17, -29, 32, 18, 9); ctx.fill();
      ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(18, -21, 9.5, 0, 7); ctx.fill();
      ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(18, -23, 9.8, Math.PI * 1.05, Math.PI * 2.05); ctx.fill();
      if (c.acc === 'glasses') { ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(22, -21, 2.6, 0, 7); ctx.stroke(); }
      ctx.restore(); return;
    }
    var bob = mode === 'run' ? Math.abs(Math.cos(ph)) * 2 : (mode === 'idle' || mode === 'wave') ? Math.sin(t * 2.4) * 0.8 : 0;
    var hip = -26 - bob;
    ctx.strokeStyle = legs; ctx.lineWidth = 5; ctx.beginPath();
    if (mode === 'air') { ctx.moveTo(-3, hip); ctx.lineTo(-10, hip + 14); ctx.lineTo(-4, hip + 24); ctx.moveTo(3, hip); ctx.lineTo(11, hip + 12); ctx.lineTo(16, hip + 20); }
    else if (mode === 'run') { ctx.moveTo(-2, hip); ctx.lineTo(-2 + sw * 11, 0); ctx.moveTo(2, hip); ctx.lineTo(2 - sw * 11, 0); }
    else { ctx.moveTo(-3, hip); ctx.lineTo(-4, 0); ctx.moveTo(3, hip); ctx.lineTo(4, 0); }
    ctx.stroke();
    var armA = mode === 'run' ? sw * 10 : mode === 'air' ? -8 : 2;
    ctx.strokeStyle = c.skin; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(0, hip - 20); ctx.lineTo(-2 - armA, hip - 6); ctx.stroke();
    ctx.fillStyle = c.body; rrect(ctx, -11, hip - 28, 22, 31, 9); ctx.fill();
    if (c.acc === 'tie') { ctx.fillStyle = '#e8a317'; ctx.beginPath(); ctx.moveTo(1, hip - 26); ctx.lineTo(5, hip - 12); ctx.lineTo(1, hip - 6); ctx.lineTo(-3, hip - 12); ctx.closePath(); ctx.fill(); }
    else if (c.acc === 'heart') heart(ctx, 3, hip - 19, 7, '#fff');
    else if (c.acc === 'star') { ctx.fillStyle = '#fff'; ctx.font = '700 9px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 2, hip - 14); }
    else { ctx.fillStyle = 'rgba(255,255,255,.88)'; rrect(ctx, 1, hip - 16, 7, 9, 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-4, hip - 27); ctx.lineTo(4, hip - 16); ctx.stroke(); }
    ctx.strokeStyle = c.skin; ctx.lineWidth = 4.5; ctx.beginPath();
    if (mode === 'wave') { var w = Math.sin(t * 9) * 5; ctx.moveTo(2, hip - 22); ctx.lineTo(10, hip - 34 + w * 0.3); ctx.lineTo(13 + w, hip - 46); }
    else { ctx.moveTo(2, hip - 20); ctx.lineTo(4 + armA, hip - 6); }
    ctx.stroke();
    var hy = hip - 38;
    if (c.acc === 'curls') { ctx.fillStyle = c.hair; [[-8, -3], [-4, -9], [3, -11], [9, -7], [11, 0], [-10, 4]].forEach(function (p) { ctx.beginPath(); ctx.arc(1 + p[0], hy + p[1], 5.2, 0, 7); ctx.fill(); }); }
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(2, hy, 10, 0, 7); ctx.fill();
    if (c.acc !== 'curls') { ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(1, hy - 2, 10.5, Math.PI * 0.95, Math.PI * 2.02); ctx.fill(); }
    if (c.acc === 'cap') { ctx.fillStyle = c.body; ctx.beginPath(); ctx.arc(2, hy - 3, 10.6, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(2, hy - 5, 15, 3.4); }
    if (c.acc === 'headset') { ctx.strokeStyle = '#111827'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(2, hy - 1, 12, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = '#111827'; rrect(ctx, -11, hy - 3, 4, 8, 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-9, hy + 5); ctx.quadraticCurveTo(-6, hy + 11, 4, hy + 9); ctx.stroke(); }
    ctx.fillStyle = '#1b1b2a'; ctx.beginPath(); ctx.arc(7, hy + 1, 1.4, 0, 7); ctx.fill();
    if (c.acc === 'glasses') { ctx.strokeStyle = '#111'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(7, hy + 1, 3.2, 0, 7); ctx.moveTo(4, hy + 0.5); ctx.lineTo(-2, hy - 1); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(90,40,30,.75)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(7, hy + 4.5, 2.6, 0.2, Math.PI - 0.6); ctx.stroke();
    ctx.restore();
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
    ghost: { e: '👻', w: 40, h: 46, st: 1, c: '#a8a2d6' },
    aicv: { e: '📄', w: 66, h: 40, st: 1, c: '#8fb0ea', stack: 1 },
    inmail: { e: '📨', w: 44, h: 32, st: 1, c: '#7c9cff', fly: 1 },
    unicorn: { e: '🦄', w: 48, h: 58, st: 1, c: '#f19ccb' },
    calendar: { e: '📅', w: 44, h: 44, st: 2, c: '#f08a8a' },
    deepfake: { e: '🎭', w: 44, h: 50, st: 2, c: '#c08ff0' },
    aicheat: { e: '🤖', w: 44, h: 52, st: 2, c: '#94a3b8' },
    slack: { e: '💬', w: 44, h: 32, st: 2, c: '#f7c548', fly: 1 },
    req: { e: '🔄', w: 42, h: 44, st: 2, c: '#f2a65c' },
    more: { e: '🙈', w: 44, h: 46, st: 2, c: '#7ccfb4' },
    refs: { e: '📋', w: 44, h: 48, st: 3, c: '#d2a679' },
    counter: { e: '💸', w: 42, h: 46, st: 3, c: '#6fcf97' },
    freeze: { e: '❄️', w: 50, h: 58, st: 3, c: '#7cc8f0' },
    rto: { e: '🏢', w: 46, h: 64, st: 3, c: '#9aa5bd' },
    replyall: { e: '🔔', w: 44, h: 32, st: 3, c: '#ff965c', fly: 1 }
  };
  var ALL_OB = Object.keys(OB);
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
    deco = { far: [], near: [], clouds: [] };
    for (var x = 0; x < 2400; x += rf(40, 90)) deco.far.push({ x: x, w: rf(36, 80), h: rf(30, 92) });
    for (x = 0; x < 2400; x += rf(70, 140)) deco.near.push({ x: x, w: rf(44, 90), h: rf(22, 60), win: Math.random() < 0.6 });
    for (x = 0; x < 2400; x += rf(220, 420)) deco.clouds.push({ x: x, y: rf(30, 92), s: rf(0.7, 1.3) });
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
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.2, 'sine', 0.04, 0, i * 0.13); }); }
  };
  var sbtn = $('[data-rr-sound]');
  function paintSound() { sbtn.setAttribute('aria-pressed', String(soundOn)); sbtn.setAttribute('aria-label', soundOn ? T.sound_on : T.sound_off); sbtn.title = soundOn ? T.sound_on : T.sound_off; sbtn.textContent = soundOn ? '🔊' : '🔇'; }
  sbtn.addEventListener('click', function () { soundOn = !soundOn; store.set('hs-rr-sound', soundOn ? '1' : '0'); paintSound(); if (soundOn) sfx.coin(); });
  paintSound();

  /* ---------------- persona chips ---------------- */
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
    var p = PERS[pid];
    return { pid: pid, p: p, phase: 'idle', t: 0, dist: 0, speed: 0, slow: 1, score: 0, replies: 0, dodged: 0, hits: 0, near: 0,
      lives: p.lives || 3, maxLives: (p.lives || 3) + 1, inv: 0, shield: p.shieldEvery ? 1 : 0, shieldCd: 0, boost: 0, shake: 0,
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
    if (dy > 26) { duck(true); S.duckT = 0.55; } else { jump(); setTimeout(cut, 170); }
  });
  $('.rr-ready').addEventListener('click', start);
  var bj = $('[data-rr-jump]'), bd = $('[data-rr-duck]');
  bj.addEventListener('pointerdown', function (e) { e.preventDefault(); if (idleish()) start(); else jump(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { bj.addEventListener(ev, cut); bd.addEventListener(ev, function () { if (S) S.duck = false; }); });
  bd.addEventListener('pointerdown', function (e) { e.preventDefault(); duck(true); });

  /* ---------------- spawning ---------------- */
  function pickType(fly) {
    var st = S.stage, pool = ALL_OB.filter(function (k) { return !!OB[k].fly === fly && OB[k].st <= st; });
    var fresh = pool.filter(function (k) { return OB[k].st === st && !S.seen[k]; });
    if (fresh.length && Math.random() < 0.8) return rand(fresh);
    var cur = pool.filter(function (k) { return OB[k].st === st; });
    return cur.length && Math.random() < 0.7 ? rand(cur) : rand(pool);
  }
  function addOb(type, x, hint) {
    var o = OB[type];
    S.obs.push({ type: type, x: x, y: o.fly ? gy - 40 - o.h : gy - o.h, w: o.w, h: o.h, fly: !!o.fly, bob: Math.random() * 6, passed: false, hit: false, gap: 99, hint: hint || null });
    if (!S.seen[type]) { S.seen[type] = 1; var all = seenSet(); if (!all[type]) { all[type] = 1; store.set('hs-rr-seen', Object.keys(all).join(',')); } }
  }
  function spawn() {
    var pr = progress(), sp = S.speed, x = Wd + 40;
    if (!S.taughtJump) { addOb('ghost', x, 'jump'); S.taughtJump = true; }
    else if (!S.taughtDuck && pr > 0.12) { addOb('inmail', x, 'duck'); S.taughtDuck = true; }
    else if (pr > 0.12 && Math.random() < 0.2 + pr * 0.15) addOb(pickType(true), x);
    else if (pr > 0.45 && Math.random() < 0.18) {
      var a = rand(ALL_OB.filter(function (k) { return !OB[k].fly && OB[k].h <= 50 && OB[k].st <= S.stage; })), b2 = rand(['ghost', 'calendar', 'req', 'counter']);
      var gap = Math.max(18, Math.min(56, 0.3 * sp - OB[a].w - OB[b2].w - 22));
      addOb(a, x); addOb(b2, x + OB[a].w + gap); x += OB[a].w + gap + OB[b2].w;
    } else addOb(pickType(false), x);
    var minGap = sp * 0.82 + 150 * S.k;
    S.nextOb = minGap + rf(0, sp * (0.95 - pr * 0.4)) + (x - Wd - 40);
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
    if (S.phase === 'won' || S.phase === 'lost') { S.endT -= realDt; stepParts(dt); stepPops(realDt); if (S.fin) S.fin.wave += realDt; if (S.endT <= 0) showEnd(); return; }
    var P = S.p; S.t += dt;
    var pr = progress(), st = stageOf(pr);
    if (st !== S.stage) { S.stage = st; banner(fmt(T.stage_banner, { n: st, name: T['stage' + st] }), 2.4); sfx.power(); }
    if (S.slow < 1) S.slow = Math.min(1, S.slow + dt * 0.4);
    S.speed = (400 + 270 * pr) * S.k * S.slow * (P.slow || 1) * (S.fin && S.fin.x < Wd * 0.7 ? 0.8 : 1);
    var dx = S.speed * dt; S.dist += dx; S.scroll += dx;
    var mult = (P.mult || 1) * (S.boost > 0 ? 2 : 1);
    S.score += dx / 10 / S.k * mult;
    if (S.inv > 0) S.inv -= dt; if (S.boost > 0) S.boost -= dt; if (S.shake > 0) S.shake -= realDt;
    if (P.shieldEvery && !S.shield) { S.shieldCd -= dt; if (S.shieldCd <= 0) { S.shield = 1; pop(92, gy - 90, '🛡', 'good'); toastLite('🛡 ' + T.shield_back); } }
    if (S.duckT > 0) { S.duckT -= dt; if (S.duckT <= 0 && !keys.d) S.duck = false; }
    if (S.jbuf > 0) S.jbuf -= dt;

    if (S.t >= CAP && S.dist < goal()) { S.dist = goal(); banner(T.cap, 2.4); }
    if (S.dist >= goal() && !S.fin) { S.fin = { x: Wd + 160 + Math.max(0, maxObX() - Wd), wave: 0 }; banner(T.fin, 2.6); }

    var g = S.duck && !S.ground ? G * 2.3 : G;
    if (!S.ground) { S.vy += g * dt; S.y += S.vy * dt; if (S.y >= 0) { S.y = 0; S.vy = 0; S.ground = true; S.jumpsLeft = P.jumps || 1; puff(4); if (S.jbuf > 0) { S.jbuf = 0; jump(); } } }

    if (!S.fin) {
      S.nextOb -= dx; if (S.nextOb <= 0) spawn();
      S.nextItem -= dx; if (S.nextItem <= 0) spawnReplies();
      S.nextPw -= dt; if (S.nextPw <= 0) spawnPower();
    }

    var hb = box(); S.tutor = 0;
    for (var i = S.obs.length - 1; i >= 0; i--) {
      var o = S.obs[i]; o.x -= dx; o.bob += dt * 4;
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
      if (P.magnet) { var mx = hb.x + hb.w / 2 - it.x, my = hb.y + hb.h / 2 - it.y, md = Math.hypot(mx, my) || 1; if (md < 150) { it.x += mx / md * 420 * dt; it.y += my / md * 420 * dt; } }
      if (it.x < -40 || it.got) { S.items.splice(i, 1); continue; }
      if (overlap(hb, { x: it.x - it.r, y: it.y - it.r, w: it.r * 2, h: it.r * 2 })) collect(it);
    }
    if (S.fin) { S.fin.x -= dx; S.fin.wave += dt; if (S.fin.x <= hb.x + hb.w + 6) win(); }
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
  function collect(it) {
    it.got = true; var mult = (S.p.mult || 1) * (S.boost > 0 ? 2 : 1);
    if (it.kind === 'reply') { S.replies++; S.score += 40 * mult; burst(it.x, it.y, ['#10b981', '#6ee7b7'], 6); sfx.coin(); return; }
    var dur = 8;
    if (it.kind === 'coffee') { S.shield = 1; toastLite('☕ ' + T.pw_coffee); }
    if (it.kind === 'referral') { S.boost = dur; toastLite('🤝 ' + fmt(T.pw_referral, { s: dur })); }
    if (it.kind === 'brand') { S.lives = Math.min(S.maxLives, S.lives + 1); toastLite('⭐ ' + T.pw_brand); }
    S.score += 100 * mult; burst(it.x, it.y, ['#ffd24d', '#a78bfa', '#10b981'], 24); sfx.power();
  }
  function win() {
    S.won = true; S.phase = 'won'; S.endT = reduce ? 0.4 : 2.3;
    var m = S.p.mult || 1;
    S.bonus = Math.round((1500 + S.lives * 400 + Math.max(0, Math.round((110 - S.t) * 20))) * m);
    S.score += S.bonus;
    banner(T.hired, 2.4); sfx.win();
    for (var i = 0; i < 5; i++) burst(rf(Wd * 0.2, Wd * 0.85), rf(40, 140), ['#ffd24d', '#f59e0b', '#10b981', '#8b5cf6', '#3b82f6', '#ec4899'], 40);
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
  function seenSet() { var o = {}; store.get('hs-rr-seen', '').split(',').forEach(function (k) { if (OB[k]) o[k] = 1; }); return o; }
  function painShow(type) {
    var o = OB[type];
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
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, D ? '#0d0c1a' : '#f7f5ff'); sky.addColorStop(1, D ? '#111a2c' : '#eaf3ff');
    ctx.fillStyle = sky; ctx.fillRect(-10, -10, Wd + 20, H + 20);
    ctx.fillStyle = D ? 'rgba(140,130,220,.10)' : 'rgba(255,255,255,.95)';
    deco.clouds.forEach(function (c) { var x = ((c.x - sc * 0.06) % 2400 + 2400) % 2400 - 100; if (x > Wd + 100) return; ctx.beginPath(); ctx.ellipse(x, c.y, 34 * c.s, 11 * c.s, 0, 0, 7); ctx.ellipse(x + 20 * c.s, c.y - 7 * c.s, 22 * c.s, 12 * c.s, 0, 0, 7); ctx.fill(); });
    ctx.fillStyle = D ? '#151429' : '#eeeafd';
    deco.far.forEach(function (b) { var x = ((b.x - sc * 0.15) % 2400 + 2400) % 2400 - 100; if (x > Wd + 100) return; ctx.fillRect(x, gy - b.h - 18, b.w, b.h + 18); });
    var idle = !S || S.phase === 'idle';
    // the goal is always visible on the horizon and grows as you get closer (goal-gradient)
    if (idle || !S.fin) horizonCandidate(idle ? 0 : progress(), D, now);
    deco.near.forEach(function (b) {
      var x = ((b.x - sc * 0.35) % 2400 + 2400) % 2400 - 100; if (x > Wd + 100) return;
      ctx.fillStyle = D ? '#1c1a36' : '#e4defa'; ctx.fillRect(x, gy - b.h, b.w, b.h);
      if (b.win) { ctx.fillStyle = D ? 'rgba(255,214,120,.22)' : 'rgba(255,255,255,.75)'; for (var wy = gy - b.h + 8; wy < gy - 10; wy += 14) for (var wx = x + 7; wx < x + b.w - 8; wx += 12) ctx.fillRect(wx, wy, 5, 6); }
    });
    ctx.fillStyle = D ? '#15142a' : '#f4f1fe'; ctx.fillRect(-10, gy, Wd + 20, H - gy + 10);
    ctx.strokeStyle = D ? '#5b54a8' : '#bcb2f2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, gy + 1); ctx.lineTo(Wd + 10, gy + 1); ctx.stroke();
    ctx.strokeStyle = D ? 'rgba(120,110,200,.35)' : 'rgba(150,135,225,.35)'; ctx.setLineDash([14, 22]); ctx.lineDashOffset = sc % 36;
    ctx.beginPath(); ctx.moveTo(-10, gy + 18); ctx.lineTo(Wd + 10, gy + 18); ctx.stroke(); ctx.setLineDash([]);

    if (idle) { idleScene(D, now); ctx.restore(); return; }
    S.items.forEach(function (it) { drawItem(it, D); });
    S.obs.forEach(function (o) { drawOb(o, D); });
    if (S.fin) drawCandidate(S.fin.x, D, S.fin.wave);
    drawPlayer(D, now);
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
    ctx.font = Math.round(18 * s + 6) + 'px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏆', x, feet - 92 * s - 6);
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
    } else {
      ctx.fillStyle = D ? 'rgba(255,210,77,.18)' : 'rgba(255,190,40,.22)'; ctx.beginPath(); ctx.arc(it.x, y, it.r + 7 + Math.sin(it.ph * 1.4) * 2, 0, 7); ctx.fill();
      ctx.fillStyle = D ? '#2a2650' : '#fff'; ctx.strokeStyle = '#ffc93d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(it.x, y, it.r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.font = '19px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(PW[it.kind], it.x, y + 1);
    }
  }
  function drawOb(o, D) {
    var def = OB[o.type], y = o.y + (o.fly ? Math.sin(o.bob) * 3 : 0), cx = o.x + o.w / 2;
    ctx.fillStyle = D ? 'rgba(0,0,0,.35)' : 'rgba(60,40,140,.10)'; ctx.beginPath(); ctx.ellipse(cx, gy + 3, o.w * 0.45, 4, 0, 0, 7); ctx.fill();
    if (o.fly) { ctx.strokeStyle = D ? 'rgba(255,255,255,.25)' : 'rgba(90,70,170,.28)'; ctx.lineWidth = 2; for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(o.x + o.w + 6 + i * 2, y + 8 + i * 8); ctx.lineTo(o.x + o.w + 20 + i * 6, y + 8 + i * 8); ctx.stroke(); } }
    ctx.globalAlpha = o.hit ? 0.5 : 1;
    ctx.fillStyle = D ? '#1e1b3a' : '#ffffff'; ctx.strokeStyle = def.c; ctx.lineWidth = 2;
    rrect(ctx, o.x, y, o.w, o.h, 11); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.globalAlpha *= 0.2; ctx.fillStyle = def.c; rrect(ctx, o.x, y, o.w, o.h, 11); ctx.fill(); ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (def.stack) { ctx.font = '22px ' + EMO; ctx.fillText(def.e, cx - 14, y + o.h / 2 + 3); ctx.fillText(def.e, cx, y + o.h / 2 - 1); ctx.fillText(def.e, cx + 14, y + o.h / 2 + 3); }
    else { ctx.font = Math.round(Math.min(o.w, o.h) * 0.6) + 'px ' + EMO; ctx.fillText(def.e, cx, y + o.h / 2 + 1); }
    var lab = T['o_' + o.type]; ctx.font = '700 11px ' + SANS; var lw = ctx.measureText(lab).width + 14, ly = y - 20;
    ctx.fillStyle = D ? 'rgba(10,9,24,.92)' : 'rgba(29,22,70,.9)'; rrect(ctx, cx - lw / 2, ly, lw, 16, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(lab, cx, ly + 8.5);
    ctx.globalAlpha = 1;
    if (o.hint && !o.passed && !o.hit && o.x < Wd * 0.8) hintBubble(o, y);
  }
  function hintBubble(o, y) {
    var text = o.hint === 'jump' ? T.hint_jump : T.hint_duck, cx = Math.max(150, o.x + o.w / 2 - 40), by = y - 58;
    ctx.font = '800 14px ' + SANS; var w = ctx.measureText(text).width + 26, pulse = reduce ? 1 : 1 + Math.sin(performance.now() / 120) * 0.04;
    ctx.save(); ctx.translate(cx, by + 12); ctx.scale(pulse, pulse);
    ctx.fillStyle = o.hint === 'jump' ? '#7c3aed' : '#0d9488'; rrect(ctx, -w / 2, -14, w, 28, 14); ctx.fill();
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
    person(ctx, x, feet, S.p, ph, mode, 1, now / 1000);
    if (S.shield) { ctx.strokeStyle = 'rgba(59,130,246,' + (0.45 + Math.sin(S.t * 6) * 0.2) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, feet - 32, 30, 40, 0, 0, 7); ctx.stroke(); }
    if (S.p.magnet && !reduce) { ctx.strokeStyle = 'rgba(13,148,136,.16)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, feet - 32, 60 + Math.sin(S.t * 3) * 6, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  function drawCandidate(x, D, w) {
    var feet = gy, glow = ctx.createRadialGradient(x, feet - 40, 4, x, feet - 40, 74);
    glow.addColorStop(0, 'rgba(255,210,77,.6)'); glow.addColorStop(1, 'rgba(255,210,77,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, feet - 40, 74, 0, 7); ctx.fill();
    person(ctx, x, feet, CAND, 0, 'wave', 1, w);
    ctx.font = '26px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏆', x, feet - 98 + Math.sin(w * 4) * 3);
    ctx.font = '700 12px ' + SANS; var lab = T.cand, lw = ctx.measureText(lab).width + 16;
    ctx.fillStyle = '#f5b400'; rrect(ctx, x - lw / 2, feet - 134, lw, 19, 9.5); ctx.fill(); ctx.fillStyle = '#3b2600'; ctx.fillText(lab, x, feet - 124);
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
    $('[data-v=e-seen]').textContent = Object.keys(seenSet()).length + ' / ' + ALL_OB.length;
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
    function paint(players, plays, wins) {
      if (!line) return;
      var parts = [];
      if (players) parts.push('🌍 ' + fmt(T.played, { n: num(players) }));
      if (plays > 4) parts.push('🏆 ' + fmt(T.hired_pct, { p: Math.round(100 * wins / plays) }));
      line.textContent = parts.join('   ·   '); line.hidden = !parts.length;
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
