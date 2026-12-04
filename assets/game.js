/* =========================================================
   PIPELINE RUSH — a data-quality arcade game
   Records stream in; accept clean ones, reject broken ones.
   Keys ← / →, swipe the card, or tap the buttons.
   ========================================================= */
(function () {
  var root = document.querySelector('[data-pr]');
  if (!root) return;
  var T = JSON.parse(document.getElementById('pr-i18n').textContent);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || root).querySelector(s); };
  var fmt = function (s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); };
  var rand = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var num = function (x, d) { return Number(x).toLocaleString(document.documentElement.lang || 'en', { minimumFractionDigits: d, maximumFractionDigits: d }); };

  /* ---------------- data ---------------- */
  var PLACES = [
    ['Brandenburger Tor', 'Berlin', 'DE', 52.5163, 13.3777], ['Marienplatz', 'München', 'DE', 48.1374, 11.5755],
    ['Speicherstadt', 'Hamburg', 'DE', 53.5436, 9.9887], ['Kölner Dom', 'Köln', 'DE', 50.9413, 6.9583],
    ['Tour Eiffel', 'Paris', 'FR', 48.8584, 2.2945], ['Place Bellecour', 'Lyon', 'FR', 45.7578, 4.8320],
    ['Puerta del Sol', 'Madrid', 'ES', 40.4169, -3.7035], ['Sagrada Família', 'Barcelona', 'ES', 41.4036, 2.1744],
    ['Praça do Comércio', 'Lisboa', 'PT', 38.7077, -9.1366], ['Colosseo', 'Roma', 'IT', 41.8902, 12.4922],
    ['Stephansdom', 'Wien', 'AT', 48.2085, 16.3731], ['Karlův most', 'Praha', 'CZ', 50.0865, 14.4114],
    ['Dam', 'Amsterdam', 'NL', 52.3731, 4.8926], ['Big Ben', 'London', 'GB', 51.5007, -0.1246],
    ['Times Square', 'New York', 'US', 40.7580, -73.9855], ['Avenida Paulista', 'São Paulo', 'BR', -23.5614, -46.6559],
    ['Ver-o-Peso', 'Belém', 'BR', -1.4521, -48.5036], ['Zócalo', 'Ciudad de México', 'MX', 19.4326, -99.1332],
    ['Shibuya Crossing', 'Tokyo', 'JP', 35.6595, 139.7005], ['Opera House', 'Sydney', 'AU', -33.8568, 151.2153],
    ['Kings Park', 'Perth', 'AU', -31.9608, 115.8320], ['Hollywood Sign', 'Los Angeles', 'US', 34.1341, -118.3215],
    ['Gyeongbokgung', 'Seoul', 'KR', 37.5796, 126.9770], ['Marina Bay', 'Singapore', 'SG', 1.2834, 103.8607]
  ];
  var FAMOUS = ['Berlin', 'Paris', 'Madrid', 'Roma', 'London', 'New York', 'Tokyo', 'Sydney', 'München', 'Barcelona', 'Lisboa', 'Amsterdam'];
  var CODES = ['DE', 'FR', 'ES', 'IT', 'GB', 'US', 'JP', 'AU', 'PT', 'NL', 'BR'];
  var LEVELS = [
    null,
    { size: 10, time: 8.0, kinds: ['name', 'lat', 'lon'], rules: ['r_name', 'r_lat', 'r_lon'], sat: 0 },
    { size: 10, time: 7.0, kinds: ['name', 'lat', 'lon', 'cc', 'dup'], rules: ['r_cc', 'r_dup'], sat: 0 },
    { size: 10, time: 6.5, kinds: ['cloud', 'ndvi', 'date', 'area'], rules: ['r_cloud', 'r_ndvi', 'r_date', 'r_area'], sat: 1 },
    { size: Infinity, time: 5.5, kinds: ['name', 'lat', 'lon', 'cc', 'dup', 'cloud', 'ndvi', 'date', 'area'], rules: [], sat: 0.4 }
  ];
  var RULES_ALL = ['r_name', 'r_lat', 'r_lon', 'r_cc', 'r_dup', 'r_cloud', 'r_ndvi', 'r_date', 'r_area'];
  var RANK_AT = [0, 2500, 6000, 11000, 18000];

  /* ---------------- state ---------------- */
  var S = {}, card = null, deadline = 0, raf = 0, paused = false, pauseLeft = 0, busy = false, serial = 41;
  function best() { try { return +localStorage.getItem('hs-pr-best') || 0; } catch (e) { return 0; } }
  function setBest(v) { try { localStorage.setItem('hs-pr-best', String(v)); } catch (e) {} }

  /* ---------------- card generation ---------------- */
  function placeCard(bad, kinds) {
    var p, c, kind = bad ? rand(kinds) : null;
    if (kind === 'dup' && !S.recent.length) kind = 'name';
    if (kind === 'dup') { var d = rand(S.recent); return { type: 'place', bad: 'dup', name: d.name, city: d.city, cc: d.cc, lat: d.lat, lon: d.lon, why: T.e_dup }; }
    if (kind === 'lat') p = rand(PLACES.filter(function (x) { return Math.abs(x[4]) > 90; }));
    else if (kind === 'cc') p = rand(PLACES.filter(function (x) { return FAMOUS.indexOf(x[1]) >= 0; }));
    else p = rand(PLACES.filter(function (x) { return !S.recent.some(function (r) { return r.name === x[0]; }); }) .concat([]) ) || rand(PLACES);
    c = { type: 'place', bad: kind, name: p[0], city: p[1], cc: p[2], lat: p[3], lon: p[4] };
    if (kind === 'name') { c.name = ''; c.why = T.e_name; }
    if (kind === 'lat') { c.lat = p[4]; c.lon = p[3]; c.why = T.e_lat; }
    if (kind === 'lon') { c.lon = p[4] + (p[4] >= 0 ? 200 : -200); c.why = T.e_lon; }
    if (kind === 'cc') { c.cc = rand(CODES.filter(function (x) { return x !== p[2]; })); c.why = fmt(T.e_cc, { city: p[1], cc: c.cc }); }
    return c;
  }
  function satCard(bad, kinds) {
    var kind = bad ? rand(kinds.filter(function (k) { return ['cloud', 'ndvi', 'date', 'area'].indexOf(k) >= 0; })) : null;
    var y = 2021 + Math.floor(Math.random() * 3), m = 1 + Math.floor(Math.random() * 12), d = 1 + Math.floor(Math.random() * 28);
    var pad = function (v) { return v < 10 ? '0' + v : '' + v; };
    var c = { type: 'sat', bad: kind, scene: 'PS_' + y + pad(m) + pad(d) + '_' + (1000 + Math.floor(Math.random() * 8999)), date: y + '-' + pad(m) + '-' + pad(d),
      cloud: Math.round(Math.random() * 55), ndvi: +(0.55 + Math.random() * 0.36).toFixed(2), area: +(1 + Math.random() * 23).toFixed(1) };
    if (kind === 'cloud') { c.cloud = Math.random() < 0.5 ? 100 + Math.ceil(Math.random() * 40) : -Math.ceil(Math.random() * 15); c.why = T.e_cloud; }
    if (kind === 'ndvi') { c.ndvi = Math.random() < 0.6 ? +(1.05 + Math.random() * 0.6).toFixed(2) : -(1.05 + Math.random() * 0.5).toFixed(2); c.why = T.e_ndvi; }
    if (kind === 'date') { var fy = new Date().getFullYear() + 2 + Math.floor(Math.random() * 6); c.date = fy + '-' + pad(m) + '-' + pad(d); c.why = T.e_date; }
    if (kind === 'area') { c.area = -c.area; c.why = T.e_area; }
    return c;
  }
  function nextCard() {
    var L = LEVELS[S.level], bad = Math.random() < 0.46, isSat = Math.random() < L.sat;
    var c = isSat ? satCard(bad, L.kinds) : placeCard(bad, L.kinds.filter(function (k) { return ['cloud', 'ndvi', 'date', 'area'].indexOf(k) < 0; }));
    c.gold = !c.bad && Math.random() < 0.07; serial++; c.id = serial;
    return c;
  }
  function timeFor() {
    var L = LEVELS[S.level];
    if (S.level < 4) return L.time;
    return Math.max(2.6, L.time - Math.floor(S.inLevel / 5) * 0.3);
  }

  /* ---------------- rendering ---------------- */
  var deck = $('.pr-deck'), fx = $('.pr-fx'), fctx = fx.getContext('2d'), parts = [];
  function fld(k, v, cls) { return '<div' + (cls ? ' class="' + cls + '"' : '') + '><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
  function renderCard(c) {
    var src = c.type === 'sat' ? 'planetscope_para.json' : 'places_feed.json';
    var body = c.type === 'sat'
      ? fld(T.f_scene, c.scene, 'mono') + fld(T.f_date, c.date) + fld(T.f_cloud, num(c.cloud, 0) + ' %') + fld(T.f_ndvi, num(c.ndvi, 2)) + fld(T.f_area, num(c.area, 1) + ' ha')
      : fld(T.f_name, c.name ? c.name : '<span class="pr-empty">∅ null</span>') + fld(T.f_city, c.city) + fld(T.f_cc, c.cc) + fld(T.f_lat, num(c.lat, 4)) + fld(T.f_lon, num(c.lon, 4));
    var el = document.createElement('div');
    el.className = 'pr-card' + (c.gold ? ' gold' : '') + (c.type === 'sat' ? ' sat' : '');
    el.innerHTML = '<div class="pr-timer"><span></span></div><div class="pr-card-head"><span class="mono">' + src + ' · #' + String(c.id).padStart(4, '0') + '</span>' +
      (c.gold ? '<span class="pr-vip">★ ' + T.golden + '</span>' : '') + '</div><dl class="pr-fields">' + body + '</dl>' +
      '<span class="pr-stamp ok">' + T.accept + '</span><span class="pr-stamp no">' + T.reject + '</span>';
    deck.querySelectorAll('.pr-card:not(.out)').forEach(function (o) { o.remove(); });
    deck.appendChild(el);
    if (!reduce) { el.classList.add('enter'); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('enter'); }); }); }
    bindDrag(el);
    return el;
  }
  function hud() {
    $('[data-v=level]').textContent = S.level < 4 ? S.level + ' / 3' : '∞';
    $('[data-v=lname]').textContent = T['lv' + S.level];
    $('[data-v=score]').textContent = num(S.score, 0);
    $('[data-v=combo]').textContent = '×' + mult();
    $('[data-v=combo]').parentNode.classList.toggle('hot', mult() > 1);
    $('[data-v=lives]').innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < S.lives ? 'on' : '') + '">♥</i>'; }).join('') + (S.shield ? '<b class="pr-shield" title="' + T.shield + '">🛡</b>' : '');
    var left = S.level < 4 ? (LEVELS[S.level].size - S.inLevel) : '∞';
    $('[data-v=queue]').textContent = left;
    var unlocked = [];
    for (var l = 1; l <= Math.min(S.level, 3); l++) unlocked = unlocked.concat(LEVELS[l].rules);
    if (S.level === 4) unlocked = RULES_ALL.slice();
    $('.pr-rules').innerHTML = RULES_ALL.filter(function (r) { return unlocked.indexOf(r) >= 0; }).map(function (r) {
      var isNew = S.level < 4 && LEVELS[S.level].rules.indexOf(r) >= 0 && S.level > 1;
      return '<li' + (isNew ? ' class="new"' : '') + '>' + T[r] + (isNew ? ' <em>' + T.new + '</em>' : '') + '</li>';
    }).join('');
    var rec = $('.pr-recent');
    rec.innerHTML = S.recent.length ? S.recent.map(function (r) { return '<li><b>' + r.name + '</b><span>' + r.city + ' · ' + r.cc + '</span></li>'; }).join('') : '<li class="muted">' + T.recent_empty + '</li>';
    $('.pr-recent-box').hidden = S.level === 1;
  }
  function mult() { return 1 + Math.floor(S.combo / 4); }
  function pop(text, kind) {
    var p = document.createElement('span'); p.className = 'pr-pop ' + (kind || ''); p.textContent = text;
    $('.pr-arena').appendChild(p); setTimeout(function () { p.remove(); }, 1100);
  }
  function toast(html, kind) {
    var t = $('.pr-toast'); t.innerHTML = html; t.className = 'pr-toast show ' + (kind || '');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.className = 'pr-toast'; }, kind === 'bad' ? 2600 : 1500);
  }

  /* ---------------- particles ---------------- */
  function sizeFx() { var r = fx.getBoundingClientRect(); fx.width = r.width * 1.5; fx.height = r.height * 1.5; fctx.setTransform(1.5, 0, 0, 1.5, 0, 0); }
  function burst(colors, n, spread) {
    if (reduce) return;
    var r = fx.getBoundingClientRect(), cx = r.width / 2, cy = r.height * 0.42;
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (spread || 4) * (0.4 + Math.random()); parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, c: rand(colors), s: 2 + Math.random() * 3, rot: Math.random() * 6 }); }
  }
  function fxLoop() {
    var r = fx.getBoundingClientRect(); fctx.clearRect(0, 0, r.width, r.height);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= 0.018; p.rot += 0.1;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      fctx.globalAlpha = p.life; fctx.fillStyle = p.c; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.6); fctx.restore();
    }
  }
  var GOOD = ['#00c4a1', '#34e0bf', '#7c5cff', '#4f8bff'], BAD = ['#ff5a4e', '#ff9a3d'], GOLD = ['#ffd24d', '#ffb800', '#fff1a8', '#00c4a1', '#a66bff'];

  /* ---------------- flow ---------------- */
  function show(which) { ['start', 'play', 'end'].forEach(function (s) { $('.pr-' + s).hidden = s !== which; }); }
  function start() {
    S = { level: 1, inLevel: 0, score: 0, combo: 0, maxCombo: 0, lives: 3, shield: false, recent: [], right: 0, total: 0, caught: 0, shipped: 0 };
    show('play'); sizeFx(); hud(); levelIntro(1);
    var rt = root.getBoundingClientRect(); if (rt.top < 70 || rt.top > innerHeight * 0.35) root.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }
  function levelIntro(l) {
    paused = true; cancelAnimationFrame(raf);
    var o = $('.pr-overlay'), L = LEVELS[l];
    $('[data-v=ol-k]').textContent = l < 4 ? T.level + ' ' + l : T.lv4;
    $('[data-v=ol-t]').textContent = l < 4 ? T['lv' + l] : '∞';
    $('[data-v=ol-d]').textContent = T['lv' + l + 'd'];
    $('[data-v=ol-r]').innerHTML = (l < 4 ? L.rules : []).map(function (r) { return '<li>' + T[r] + '</li>'; }).join('');
    $('[data-v=ol-f]').textContent = l > 1 ? T['fact' + (l - 1)] : '';
    o.hidden = false; o.classList.toggle('first', l === 1);
    if (l > 1) burst(GOLD, 90, 7);
    setTimeout(function () { $('[data-go]').focus(); }, 50);
  }
  function go() {
    $('.pr-overlay').hidden = true; paused = false; deal();
  }
  function deal() {
    card = nextCard(); var el = renderCard(card); card.el = el;
    var t = timeFor(); card.ms = t * 1000; deadline = performance.now() + card.ms; busy = false;
    tick();
  }
  function tick() {
    cancelAnimationFrame(raf);
    (function loop() {
      if (paused || !card) return;
      var left = deadline - performance.now(), f = Math.max(0, left / card.ms);
      var bar = card.el && card.el.querySelector('.pr-timer span');
      if (bar) { bar.style.transform = 'scaleX(' + f + ')'; bar.classList.toggle('low', f < 0.3); }
      fxLoop();
      if (left <= 0 && !busy) { decide(null); return; }
      raf = requestAnimationFrame(loop);
    })();
  }
  function decide(accept) {
    if (!card || busy || paused) return;
    busy = true;
    var c = card, ok, frac = Math.max(0, (deadline - performance.now()) / c.ms);
    if (accept === null) ok = false; else ok = accept ? !c.bad : !!c.bad;
    S.total++; S.inLevel++;
    var dir = accept === null ? 0 : accept ? 1 : -1;
    if (ok) {
      S.right++; S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
      var gain = Math.round((100 + 60 * frac) * mult()) + (c.gold && accept ? 300 : 0);
      S.score += gain;
      if (accept) { S.shipped++; if (c.type === 'place') { S.recent.unshift({ name: c.name, city: c.city, cc: c.cc, lat: c.lat, lon: c.lon }); S.recent = S.recent.slice(0, 4); } }
      else S.caught++;
      pop('+' + gain, c.gold ? 'gold' : 'good');
      if (c.gold) { toast('★ ' + T.golden_got, 'gold'); burst(GOLD, 60, 6); } else burst(GOOD, 18, 3.5);
      if (S.combo > 0 && S.combo % 4 === 0) pop(rand(T.cheer) + ' ×' + mult(), 'combo');
      if (S.combo > 0 && S.combo % 8 === 0 && !S.shield) { S.shield = true; toast('🛡 ' + T.shield_got, 'good'); }
      if (!accept && c.why) toast('✓ ' + c.why, 'good');
    } else {
      S.combo = 0;
      var msg = accept === null ? T.slow : (accept ? c.why : T.ok_good);
      if (S.shield) { S.shield = false; toast('🛡 ' + T.shield_used + ' ' + msg, 'warn'); }
      else { S.lives--; toast('✕ ' + msg, 'bad'); root.classList.remove('hit'); void root.offsetWidth; root.classList.add('hit'); }
      burst(BAD, 14, 3);
    }
    if (c.el) {
      c.el.classList.add('out', dir > 0 ? 'right' : dir < 0 ? 'left' : 'drop', ok ? 'was-ok' : 'was-bad');
      var old = c.el; setTimeout(function () { old.remove(); }, reduce ? 0 : 420);
    }
    hud();
    if (S.lives <= 0) { card = null; setTimeout(end, reduce ? 0 : 650); return; }
    var L = LEVELS[S.level];
    if (S.inLevel >= L.size) { S.level++; S.inLevel = 0; card = null; setTimeout(function () { hud(); levelIntro(S.level); }, reduce ? 0 : 500); return; }
    setTimeout(deal, reduce ? 0 : 260);
  }
  function rankIdx(s) { var i = 0; RANK_AT.forEach(function (v, k) { if (s >= v) i = k; }); return i; }
  function end() {
    cancelAnimationFrame(raf); paused = true;
    var b = best(), isBest = S.score > b; if (isBest) setBest(S.score);
    var ri = rankIdx(S.score), acc = S.total ? Math.round(100 * S.right / S.total) : 0;
    $('[data-v=e-title]').textContent = S.level >= 4 ? T.done : T.over;
    $('[data-v=e-score]').textContent = num(S.score, 0);
    $('[data-v=e-best]').textContent = isBest ? T.newbest : T.best + ': ' + num(Math.max(b, S.score), 0);
    $('[data-v=e-best]').classList.toggle('new', isBest);
    $('[data-v=e-rank]').textContent = T.ranks[ri];
    $('.pr-ranks').innerHTML = T.ranks.map(function (r, i) { return '<li class="' + (i === ri ? 'me' : i < ri ? 'past' : '') + '"><span>' + r + '</span><b>' + num(RANK_AT[i], 0) + '+</b></li>'; }).join('');
    $('[data-v=e-acc]').textContent = acc + ' %';
    $('[data-v=e-caught]').textContent = S.caught;
    $('[data-v=e-ship]').textContent = S.shipped;
    $('[data-v=e-combo]').textContent = S.maxCombo;
    $('[data-v=e-level]').textContent = S.level < 4 ? S.level : '∞';
    root.setAttribute('data-score', num(S.score, 0)); root.setAttribute('data-rank', T.ranks[ri]);
    show('end');
    if (isBest || ri >= 3) setTimeout(function () { sizeFxEnd(); }, 30);
    $('.pr-end').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }
  function sizeFxEnd() { /* small celebration on the end card */
    var c = $('.pr-end-fx'); if (!c || reduce) return; var ctx = c.getContext('2d'), r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height;
    var ps = []; for (var i = 0; i < 120; i++) ps.push({ x: r.width / 2, y: r.height * 0.3, vx: (Math.random() - .5) * 10, vy: -Math.random() * 8 - 2, c: rand(GOLD), s: 3 + Math.random() * 4, l: 1 });
    (function f() { ctx.clearRect(0, 0, r.width, r.height); var alive = 0; ps.forEach(function (p) { if (p.l <= 0) return; alive++; p.x += p.vx; p.y += p.vy; p.vy += .25; p.l -= .012; ctx.globalAlpha = Math.max(0, p.l); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s * 1.5); }); if (alive) requestAnimationFrame(f); })();
  }

  /* ---------------- input ---------------- */
  function bindDrag(el) {
    var x0 = null, dx = 0;
    el.addEventListener('pointerdown', function (e) { if (busy) return; x0 = e.clientX; dx = 0; el.setPointerCapture(e.pointerId); el.classList.add('drag'); });
    el.addEventListener('pointermove', function (e) {
      if (x0 === null) return; dx = e.clientX - x0;
      el.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 18 + 'deg)';
      el.classList.toggle('lean-ok', dx > 40); el.classList.toggle('lean-no', dx < -40);
    });
    function up() {
      if (x0 === null) return; x0 = null; el.classList.remove('drag', 'lean-ok', 'lean-no');
      if (Math.abs(dx) > 90) { el.style.transform = ''; decide(dx > 0); }
      else el.style.transform = '';
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  $('[data-accept]').addEventListener('click', function () { decide(true); });
  $('[data-reject]').addEventListener('click', function () { decide(false); });
  root.querySelectorAll('[data-start]').forEach(function (b) { b.addEventListener('click', start); });
  $('[data-go]').addEventListener('click', go);
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    var playing = !$('.pr-play').hidden;
    if (!playing) return;
    if (!$('.pr-overlay').hidden) { if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(); } return; }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); decide(true); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); decide(false); }
  });
  document.addEventListener('visibilitychange', function () {
    if (!card || $('.pr-play').hidden || !$('.pr-overlay').hidden) return;
    if (document.hidden) { pauseLeft = deadline - performance.now(); paused = true; cancelAnimationFrame(raf); }
    else if (paused) { paused = false; deadline = performance.now() + pauseLeft; tick(); }
  });
  window.addEventListener('resize', function () { if (!$('.pr-play').hidden) sizeFx(); });

  /* end screen: topics, mail, share */
  root.querySelectorAll('.pick button').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }); });
  $('[data-mail]').addEventListener('click', function (e) {
    var topics = [].map.call(root.querySelectorAll('.pick button[aria-pressed="true"]'), function (b) { return b.textContent.trim(); });
    var list = topics.length ? topics.join(', ') : T.any;
    var o = { topics: list, score: root.getAttribute('data-score'), rank: root.getAttribute('data-rank') };
    e.currentTarget.href = 'mailto:' + root.getAttribute('data-to') + '?subject=' + encodeURIComponent(fmt(T.subject, o)) + '&body=' + encodeURIComponent(fmt(T.body, o));
  });
  $('[data-share]').addEventListener('click', function () {
    var url = location.origin + location.pathname + '#game';
    var text = fmt(T.share_text, { score: root.getAttribute('data-score'), rank: root.getAttribute('data-rank'), url: url });
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) { navigator.share({ title: T.title, text: text }).catch(function () {}); return; }
    var done = function () { toast(T.copied, 'good'); var b = $('[data-share]'); b.classList.add('done'); setTimeout(function () { b.classList.remove('done'); }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    else { fallback(text); done(); }
  });
  function fallback(t) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }

  var b0 = best(); if (b0) { $('[data-v=s-best]').textContent = T.best + ': ' + num(b0, 0); }
  if (location.hash === '#game') setTimeout(function () { root.scrollIntoView({ block: 'center' }); }, 120);
  window.__pr = { decide: decide, state: function () { return { S: S, card: card }; } };
})();
