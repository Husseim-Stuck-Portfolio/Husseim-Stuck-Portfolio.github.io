/* =========================================================
   PIPELINE RUSH v2 — data-quality arcade game with decks
   Decks: geo (maps), pop (pop culture), hr (HR), rec (recruiting)
   Accept clean records, reject broken ones. ← / → , swipe or tap.
   ========================================================= */
(function () {
  var root = document.querySelector('[data-pr]');
  if (!root) return;
  var T = JSON.parse(document.getElementById('pr-i18n').textContent);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LANG = document.documentElement.lang || 'en';
  var $ = function (s, c) { return (c || root).querySelector(s); };
  var fmt = function (s, o) { return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); };
  var rand = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var num = function (x, d) { return Number(x).toLocaleString(LANG, { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var pad = function (v) { return v < 10 ? '0' + v : '' + v; };
  var Y = new Date().getFullYear();
  var day = function (y, m, d) { return y + '-' + pad(m) + '-' + pad(d); };
  var randDate = function (y0, y1) { return { y: ri(y0, y1), m: ri(1, 12), d: ri(1, 28) }; };
  var dstr = function (o) { return day(o.y, o.m, o.d); };
  var addDays = function (o, n) { var x = new Date(Date.UTC(o.y, o.m - 1, o.d) + n * 864e5); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
  var t = function (k, o) { return fmt(T[k] != null ? T[k] : k, o || {}); };
  var track = function (n, p) { if (window.hsTrack) window.hsTrack(n, p); };

  /* ---------------- pools ---------------- */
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
  var FILMS = [['Titanic', 'James Cameron', 1997], ['Jurassic Park', 'Steven Spielberg', 1993], ['The Matrix', 'The Wachowskis', 1999], ['Inception', 'Christopher Nolan', 2010],
    ['Barbie', 'Greta Gerwig', 2023], ['Parasite', 'Bong Joon-ho', 2019], ['Pulp Fiction', 'Quentin Tarantino', 1994], ['The Godfather', 'Francis Ford Coppola', 1972],
    ['Spirited Away', 'Hayao Miyazaki', 2001], ['Black Panther', 'Ryan Coogler', 2018], ['La La Land', 'Damien Chazelle', 2016], ['Pan’s Labyrinth', 'Guillermo del Toro', 2006],
    ['Amélie', 'Jean-Pierre Jeunet', 2001], ['Roma', 'Alfonso Cuarón', 2018], ['Everything Everywhere All at Once', 'Daniel Kwan & Daniel Scheinert', 2022]];
  var SONGS = [['Thriller', 'Michael Jackson', 1982], ['Bohemian Rhapsody', 'Queen', 1975], ['Despacito', 'Luis Fonsi', 2017], ['Rolling in the Deep', 'Adele', 2010],
    ['Shake It Off', 'Taylor Swift', 2014], ['Bad Guy', 'Billie Eilish', 2019], ['Dancing Queen', 'ABBA', 1976], ['Smells Like Teen Spirit', 'Nirvana', 1991],
    ['Hips Don’t Lie', 'Shakira', 2006], ['Gangnam Style', 'PSY', 2012], ['Blinding Lights', 'The Weeknd', 2019], ['Single Ladies', 'Beyoncé', 2008],
    ['Like a Prayer', 'Madonna', 1989], ['Wonderwall', 'Oasis', 1995], ['Flowers', 'Miley Cyrus', 2023]];
  var NAMES = ['Lena Fischer', 'Amir Haddad', 'Sofia Rossi', 'Jonas Weber', 'Mei Lin', 'Kwame Mensah', 'Ana Souza', 'Tomás García', 'Elif Kaya', 'Noah Schmidt', 'Priya Nair', 'Lucas Martin', 'Chloé Dubois', 'Yuki Tanaka', 'Omar Benali', 'Hanna Novák'];
  var DEPTS = ['Engineering', 'Finance', 'Marketing', 'People & Culture', 'Sales', 'Data'];
  var ROLES = ['Data Engineer', 'GIS Analyst', 'Frontend Developer', 'Product Manager', 'UX Designer', 'Account Executive', 'HR Business Partner', 'Data Scientist'];
  var TECH = [['Python', 1991], ['SQL', 1974], ['JavaScript', 1995], ['React', 2013], ['Kubernetes', 2014], ['TypeScript', 2012], ['Rust', 2015], ['Docker', 2013],
    ['Figma', 2016], ['ChatGPT', 2022], ['Excel', 1985], ['Salesforce', 1999], ['Power BI', 2015], ['Tableau', 2003]];
  var mail = function (n) { return n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, '').replace(' ', '.') + '@corp.example'; };

  /* ---------------- generators: {src, f:[[labelKey, html]], bad, why, key, rec:[title, sub]} ---------------- */
  function pick(pool, keyFn, S) { var p = pool.filter(function (x) { return !S.recent.some(function (r) { return r.key === keyFn(x); }); }); return rand(p.length ? p : pool); }
  var GEN = {
    place: function (bad, S) {
      var p, c, why = '';
      if (bad === 'lat') p = rand(PLACES.filter(function (x) { return Math.abs(x[4]) > 90; }));
      else if (bad === 'cc') p = rand(PLACES.filter(function (x) { return FAMOUS.indexOf(x[1]) >= 0; }));
      else p = pick(PLACES, function (x) { return x[0]; }, S);
      c = { name: p[0], city: p[1], cc: p[2], lat: p[3], lon: p[4] };
      if (bad === 'name') { c.name = ''; why = t('geo_e_name'); }
      if (bad === 'lat') { c.lat = p[4]; c.lon = p[3]; why = t('geo_e_lat'); }
      if (bad === 'lon') { c.lon = p[4] + (p[4] >= 0 ? 200 : -200); why = t('geo_e_lon'); }
      if (bad === 'cc') { c.cc = rand(CODES.filter(function (x) { return x !== p[2]; })); why = t('geo_e_cc', { city: p[1], cc: c.cc }); }
      return { src: 'places_feed.json', bad: bad, why: why, key: p[0], rec: [p[0], p[1] + ' · ' + p[2]],
        f: [['geo_f_name', c.name || null], ['geo_f_city', c.city], ['geo_f_cc', c.cc], ['geo_f_lat', num(c.lat, 4)], ['geo_f_lon', num(c.lon, 4)]] };
    },
    sat: function (bad) {
      var dt = randDate(2021, 2023), why = '', c = { scene: 'PS_' + dt.y + pad(dt.m) + pad(dt.d) + '_' + ri(1000, 9999), date: dstr(dt), cloud: ri(0, 55), ndvi: 0.55 + Math.random() * 0.36, area: 1 + Math.random() * 23 };
      if (bad === 'cloud') { c.cloud = Math.random() < 0.5 ? ri(101, 140) : -ri(1, 15); why = t('geo_e_cloud'); }
      if (bad === 'ndvi') { c.ndvi = Math.random() < 0.6 ? 1.05 + Math.random() * 0.6 : -(1.05 + Math.random() * 0.5); why = t('geo_e_ndvi'); }
      if (bad === 'date') { c.date = day(Y + ri(2, 7), dt.m, dt.d); why = t('geo_e_date'); }
      if (bad === 'area') { c.area = -c.area; why = t('geo_e_area'); }
      return { src: 'planetscope_para.json', bad: bad, why: why, sat: 1,
        f: [['geo_f_scene', c.scene], ['geo_f_date', c.date], ['geo_f_cloud', num(c.cloud) + ' %'], ['geo_f_ndvi', num(c.ndvi, 2)], ['geo_f_area', num(c.area, 1) + ' ha']] };
    },
    media: function (bad, S) {
      var film = bad === 'rating' || Math.random() < 0.5, pool = film ? FILMS : SONGS, p = pick(pool, function (x) { return x[0]; }, S), why = '';
      var c = { title: p[0], who: p[1], year: p[2], rating: 7 + Math.random() * 2.3 };
      if (bad === 'title') { c.title = ''; why = t('pop_e_title'); }
      if (bad === 'rating') { c.rating = Math.random() < 0.6 ? 10.5 + Math.random() * 2 : -(1 + Math.random() * 3); why = t('pop_e_rating'); }
      if (bad === 'future') { c.year = Y + ri(3, 9); why = t('pop_e_future'); }
      if (bad === 'who') { c.who = rand(pool.filter(function (x) { return x[1] !== p[1]; }))[1]; why = t('pop_e_who', { title: p[0], who: p[1] }); }
      if (bad === 'era') { var sh = ri(25, 40); c.year = p[2] - sh >= 1920 ? p[2] - sh : Math.min(Y - 1, p[2] + sh); why = t('pop_e_era', { title: p[0], year: p[2] }); }
      var f = [[film ? 'pop_f_film' : 'pop_f_song', c.title || null], [film ? 'pop_f_dir' : 'pop_f_artist', c.who], ['pop_f_year', c.year]];
      if (film) f.push(['pop_f_rating', num(c.rating, 1) + ' / 10']);
      return { src: 'media_catalog.csv', bad: bad, why: why, key: p[0], rec: [p[0], p[1]], f: f };
    },
    chart: function (bad) {
      var s = rand(SONGS), w = randDate(Y - 2, Y - 1), why = '', c = { pos: ri(1, 100), streams: ri(1200, 48000) * 1000, week: dstr(w) };
      if (bad === 'pos') { c.pos = Math.random() < 0.3 ? 0 : ri(101, 180); why = t('pop_e_pos'); }
      if (bad === 'streams') { c.streams = -ri(1000, 900000); why = t('pop_e_streams'); }
      if (bad === 'week') { c.week = day(Y + ri(2, 6), w.m, w.d); why = t('pop_e_week'); }
      return { src: 'charts_weekly.csv', bad: bad, why: why, sat: 1,
        f: [['pop_f_track', s[0] + ' — ' + s[1]], ['pop_f_pos', '#' + c.pos], ['pop_f_streams', num(c.streams)], ['pop_f_week', c.week]] };
    },
    emp: function (bad, S) {
      var n = pick(NAMES, function (x) { return x; }, S), id = 'EMP-' + ri(1000, 9999), why = '', c = { name: n, email: mail(n), hours: rand([20, 30, 32, 35, 38, 40]), vac: ri(25, 30), sal: ri(38, 96) * 1000 };
      if (bad === 'name') { c.name = ''; why = t('hr_e_name'); }
      if (bad === 'email') { c.email = Math.random() < 0.5 ? c.email.replace('@', '.') : c.email.replace('@', '@@'); why = t('hr_e_email'); }
      if (bad === 'vac') { c.vac = Math.random() < 0.5 ? -ri(1, 5) : rand([120, 200, 365]); why = t('hr_e_vac'); }
      if (bad === 'salary') { c.sal = Math.random() < 0.4 ? 0 : -ri(30, 80) * 1000; why = t('hr_e_salary'); }
      if (bad === 'hours') { c.hours = ri(52, 72); why = t('hr_e_hours'); }
      return { src: 'hris_employees.csv', bad: bad, why: why, key: n, rec: [n, id],
        f: [['hr_f_id', id], ['hr_f_name', c.name || null], ['hr_f_email', c.email], ['hr_f_dept', rand(DEPTS)], ['hr_f_hours', c.hours + ' h'], ['hr_f_vac', c.vac], ['hr_f_salary', num(c.sal) + ' €']] };
    },
    leave: function (bad) {
      var n = rand(NAMES), hire = randDate(2016, Y - 2), exit = Math.random() < 0.35 ? addDays(hire, ri(400, 1500)) : null, why = '';
      var c = { ent: ri(25, 30), sick: ri(0, 18) }; c.taken = ri(0, c.ent);
      if (exit && exit.y >= Y) exit = null;
      if (bad === 'exit') { exit = addDays(hire, -ri(60, 900)); why = t('hr_e_exit'); }
      if (bad === 'taken') { c.taken = c.ent + ri(4, 20); why = t('hr_e_taken', { taken: c.taken, ent: c.ent }); }
      if (bad === 'sick') { c.sick = Math.random() < 0.4 ? -ri(1, 6) : ri(270, 400); why = t('hr_e_sick'); }
      return { src: 'hris_leave.csv', bad: bad, why: why, sat: 1,
        f: [['hr_f_name', n], ['hr_f_hire', dstr(hire)], ['hr_f_exit', exit ? dstr(exit) : '—'], ['hr_f_ent', c.ent], ['hr_f_taken', c.taken], ['hr_f_sick', c.sick]] };
    },
    cand: function (bad, S) {
      var n = pick(NAMES, function (x) { return x; }, S), tech = rand(TECH), why = '';
      var c = { name: n, email: mail(n).replace('corp', 'mail'), exp: ri(1, Math.max(1, Math.min(15, Y - tech[1] - 1))), sal: ri(45, 110) * 1000 };
      if (bad === 'exp') { tech = rand(TECH.filter(function (x) { return Y - x[1] < 16; })); c.exp = Y - tech[1] + ri(2, 8); why = t('rec_e_exp', { tech: tech[0], year: tech[1], max: Y - tech[1] }); }
      if (bad === 'name') { c.name = ''; why = t('rec_e_name'); }
      if (bad === 'email') { c.email = c.email.replace('@', ' at '); why = t('rec_e_email'); }
      if (bad === 'salary') { c.sal = Math.random() < 0.4 ? 0 : -ri(40, 90) * 1000; why = t('rec_e_salary'); }
      return { src: 'ats_candidates.json', bad: bad, why: why, key: n, rec: [n, tech[0]],
        f: [['rec_f_name', c.name || null], ['rec_f_role', rand(ROLES)], ['rec_f_skill', tech[0] + ' <small>(' + t('rec_since', { y: tech[1] }) + ')</small>'], ['rec_f_exp', t('rec_years', { n: c.exp })], ['rec_f_salary', num(c.sal) + ' €'], ['rec_f_email', c.email]] };
    },
    proc: function (bad) {
      var n = rand(NAMES), a = randDate(Y - 1, Y - 1), iv = addDays(a, ri(5, 25)), of = addDays(iv, ri(3, 20)), st = addDays(of, ri(25, 90)), why = '';
      if (bad === 'order') {
        var v = ri(1, 3);
        if (v === 1) { iv = addDays(a, -ri(3, 30)); why = t('rec_e_order', { a: t('rec_f_interview'), b: t('rec_f_applied') }); }
        if (v === 2) { of = addDays(iv, -ri(2, 15)); why = t('rec_e_order', { a: t('rec_f_offer'), b: t('rec_f_interview') }); }
        if (v === 3) { st = addDays(of, -ri(5, 40)); why = t('rec_e_order', { a: t('rec_f_start'), b: t('rec_f_offer') }); }
      }
      return { src: 'ats_pipeline.json', bad: bad, why: why, sat: 1,
        f: [['rec_f_name', n], ['rec_f_role', rand(ROLES)], ['rec_f_applied', dstr(a)], ['rec_f_interview', dstr(iv)], ['rec_f_offer', dstr(of)], ['rec_f_start', dstr(st)]] };
    }
  };
  var DECKS = {
    geo: { icon: '🌍', L: [null, { gen: 'place', kinds: ['name', 'lat', 'lon'], rules: ['name', 'lat', 'lon'], time: 8 },
      { gen: 'place', kinds: ['cc', 'dup', 'name', 'lat', 'lon'], rules: ['cc', 'dup'], time: 7 },
      { gen: 'sat', kinds: ['cloud', 'ndvi', 'date', 'area'], rules: ['cloud', 'ndvi', 'date', 'area'], time: 6.5 }] },
    pop: { icon: '🎬', L: [null, { gen: 'media', kinds: ['title', 'rating', 'future'], rules: ['title', 'rating', 'future'], time: 8 },
      { gen: 'media', kinds: ['who', 'era', 'dup', 'who', 'title'], rules: ['who', 'era', 'dup'], time: 7.5 },
      { gen: 'chart', kinds: ['pos', 'streams', 'week'], rules: ['pos', 'streams', 'week'], time: 6.5 }] },
    hr: { icon: '👥', L: [null, { gen: 'emp', kinds: ['name', 'email', 'vac'], rules: ['name', 'email', 'vac'], time: 8.5 },
      { gen: 'emp', kinds: ['salary', 'hours', 'dup', 'email', 'vac'], rules: ['salary', 'hours', 'dup'], time: 7.5 },
      { gen: 'leave', kinds: ['exit', 'taken', 'sick'], rules: ['exit', 'taken', 'sick'], time: 7 }] },
    rec: { icon: '🎯', L: [null, { gen: 'cand', kinds: ['name', 'email', 'salary'], rules: ['name', 'email', 'salary'], time: 8.5 },
      { gen: 'cand', kinds: ['exp', 'exp', 'dup', 'email', 'salary'], rules: ['exp', 'dup'], time: 7.5 },
      { gen: 'proc', kinds: ['order'], rules: ['order'], time: 7 }] }
  };
  var SIZE = 10, RANK_AT = [0, 2500, 6000, 11000, 18000];

  /* ---------------- state ---------------- */
  var S = {}, D = null, card = null, deadline = 0, raf = 0, paused = false, pauseLeft = 0, busy = false, serial = 41;
  function best(d) { try { return +localStorage.getItem('hs-pr-best-' + d) || 0; } catch (e) { return 0; } }
  function setBest(d, v) { try { localStorage.setItem('hs-pr-best-' + d, String(v)); } catch (e) {} }
  function rulesFor(level) { var out = []; for (var l = 1; l <= Math.min(level, 3); l++) D.L[l].rules.forEach(function (r) { out.push(r); }); return out; }
  function nextCard() {
    var lv = S.level < 4 ? D.L[S.level] : D.L[ri(1, 3)], kind = Math.random() < 0.46 ? rand(lv.kinds) : null, c;
    if (kind === 'dup' && !S.recent.length) kind = rand(lv.kinds.filter(function (k) { return k !== 'dup'; }));
    if (kind === 'dup') { c = JSON.parse(JSON.stringify(rand(S.recent).card)); c.bad = 'dup'; c.why = t(S.deck + '_e_dup'); }
    else c = GEN[lv.gen](kind, S);
    c.gold = !c.bad && Math.random() < 0.07; serial++; c.no = serial;
    return c;
  }
  function timeFor() { return S.level < 4 ? D.L[S.level].time : Math.max(2.8, 6 - Math.floor(S.inLevel / 5) * 0.3); }

  /* ---------------- rendering ---------------- */
  var deck = $('.pr-deck'), fx = $('.pr-fx'), fctx = fx.getContext('2d'), parts = [];
  function renderCard(c) {
    var body = c.f.map(function (p) { return '<div><dt>' + t(p[0]) + '</dt><dd>' + (p[1] === null || p[1] === '' ? '<span class="pr-empty">∅ null</span>' : p[1]) + '</dd></div>'; }).join('');
    var el = document.createElement('div');
    el.className = 'pr-card' + (c.gold ? ' gold' : '') + (c.sat ? ' sat' : '');
    el.innerHTML = '<div class="pr-timer"><span></span></div><div class="pr-card-head"><span class="mono">' + c.src + ' · #' + String(c.no).padStart(4, '0') + '</span>' +
      (c.gold ? '<span class="pr-vip">★ ' + T.golden + '</span>' : '') + '</div><dl class="pr-fields">' + body + '</dl>' +
      '<span class="pr-stamp ok">' + T.accept + '</span><span class="pr-stamp no">' + T.reject + '</span>';
    deck.querySelectorAll('.pr-card:not(.out)').forEach(function (o) { o.remove(); });
    deck.appendChild(el);
    if (!reduce) { el.classList.add('enter'); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('enter'); }); }); }
    bindDrag(el);
    return el;
  }
  function mult() { return 1 + Math.floor(S.combo / 4); }
  function hud() {
    $('[data-v=level]').textContent = S.level < 4 ? S.level + ' / 3' : '∞';
    $('[data-v=lname]').textContent = D.icon + ' ' + (S.level < 4 ? T[S.deck + '_l' + S.level] : T.lv4);
    $('[data-v=score]').textContent = num(S.score);
    $('[data-v=combo]').textContent = '×' + mult();
    $('[data-v=combo]').parentNode.classList.toggle('hot', mult() > 1);
    $('[data-v=lives]').innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < S.lives ? 'on' : '') + '">♥</i>'; }).join('') + (S.shield ? '<b class="pr-shield" title="' + T.shield + '">🛡</b>' : '');
    $('[data-v=queue]').textContent = S.level < 4 ? SIZE - S.inLevel : '∞';
    var all = rulesFor(3), on = S.level >= 4 ? all : rulesFor(S.level), fresh = S.level > 1 && S.level < 4 ? D.L[S.level].rules : [];
    $('.pr-rules').innerHTML = all.filter(function (r) { return on.indexOf(r) >= 0; }).map(function (r) {
      var n = fresh.indexOf(r) >= 0; return '<li' + (n ? ' class="new"' : '') + '>' + t(S.deck + '_r_' + r) + (n ? ' <em>' + T.new + '</em>' : '') + '</li>';
    }).join('');
    $('.pr-recent-box').hidden = on.indexOf('dup') < 0;
    $('.pr-recent').innerHTML = S.recent.length ? S.recent.map(function (r) { return '<li><b>' + r.rec[0] + '</b><span>' + r.rec[1] + '</span></li>'; }).join('') : '<li class="muted">' + T.recent_empty + '</li>';
  }
  function pop(text, kind) { var p = document.createElement('span'); p.className = 'pr-pop ' + (kind || ''); p.textContent = text; $('.pr-arena').appendChild(p); setTimeout(function () { p.remove(); }, 1100); }
  function toast(html, kind) { var el = $('.pr-toast'); el.innerHTML = html; el.className = 'pr-toast show ' + (kind || ''); clearTimeout(toast._t); toast._t = setTimeout(function () { el.className = 'pr-toast'; }, kind === 'bad' ? 2700 : 1500); }

  /* ---------------- particles ---------------- */
  function sizeFx() { var r = fx.getBoundingClientRect(); fx.width = r.width * 1.5; fx.height = r.height * 1.5; fctx.setTransform(1.5, 0, 0, 1.5, 0, 0); }
  function burst(colors, n, spread) { if (reduce) return; var r = fx.getBoundingClientRect(); for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (spread || 4) * (0.4 + Math.random()); parts.push({ x: r.width / 2, y: r.height * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, c: rand(colors), s: 2 + Math.random() * 3, rot: Math.random() * 6 }); } }
  function fxLoop() { var r = fx.getBoundingClientRect(); fctx.clearRect(0, 0, r.width, r.height); for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= 0.018; p.rot += 0.1; if (p.life <= 0) { parts.splice(i, 1); continue; } fctx.globalAlpha = p.life; fctx.fillStyle = p.c; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.6); fctx.restore(); } }
  var GOOD = ['#00c4a1', '#34e0bf', '#7c5cff', '#4f8bff'], BAD = ['#ff5a4e', '#ff9a3d'], GOLD = ['#ffd24d', '#ffb800', '#fff1a8', '#00c4a1', '#a66bff'];

  /* ---------------- flow ---------------- */
  function show(which) { ['start', 'play', 'end'].forEach(function (s) { $('.pr-' + s).hidden = s !== which; }); }
  function start(deckId) {
    S = { deck: deckId, level: 1, inLevel: 0, score: 0, combo: 0, maxCombo: 0, lives: 3, shield: false, recent: [], right: 0, total: 0, caught: 0, shipped: 0 };
    D = DECKS[deckId]; root.setAttribute('data-deck', deckId); S.t0 = Date.now();
    track('game_start', { game_name: 'pipeline_rush', game_mode: deckId });
    show('play'); sizeFx(); hud(); levelIntro(1);
    parts.length = 0;
    var rt = root.getBoundingClientRect(); if (rt.top < 66 || rt.top > 100) root.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }
  function levelIntro(l) {
    paused = true; cancelAnimationFrame(raf);
    $('[data-v=ol-k]').textContent = D.icon + ' ' + T[S.deck + '_name'] + ' · ' + (l < 4 ? T.level + ' ' + l : '∞');
    $('[data-v=ol-t]').textContent = l < 4 ? T[S.deck + '_l' + l] : T.lv4;
    $('[data-v=ol-d]').textContent = l < 4 ? T[S.deck + '_l' + l + 'd'] : T.lv4d;
    $('[data-v=ol-r]').innerHTML = (l < 4 ? D.L[l].rules : []).map(function (r) { return '<li>' + t(S.deck + '_r_' + r) + '</li>'; }).join('');
    $('[data-v=ol-f]').textContent = l > 1 ? T[S.deck + '_fact' + (l - 1)] : '';
    $('.pr-overlay').hidden = false;
    if (l > 1) burst(GOLD, 90, 7);
    setTimeout(function () { $('[data-go]').focus({ preventScroll: true }); }, 50);
  }
  function go() { $('.pr-overlay').hidden = true; paused = false; deal(); }
  function deal() { card = nextCard(); card.el = renderCard(card); card.ms = timeFor() * 1000; deadline = performance.now() + card.ms; busy = false; tick(); }
  function tick() {
    cancelAnimationFrame(raf);
    (function loop() {
      if (paused || !card) return;
      var left = deadline - performance.now(), f = Math.max(0, left / card.ms), bar = card.el && card.el.querySelector('.pr-timer span');
      if (bar) { bar.style.transform = 'scaleX(' + f + ')'; bar.classList.toggle('low', f < 0.3); }
      fxLoop();
      if (left <= 0 && !busy) { decide(null); return; }
      raf = requestAnimationFrame(loop);
    })();
  }
  function decide(accept) {
    if (!card || busy || paused) return;
    busy = true;
    var c = card, ok = accept === null ? false : (accept ? !c.bad : !!c.bad), frac = Math.max(0, (deadline - performance.now()) / c.ms), dir = accept === null ? 0 : accept ? 1 : -1;
    S.total++; S.inLevel++;
    if (ok) {
      S.right++; S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
      var gain = Math.round((100 + 60 * frac) * mult()) + (c.gold && accept ? 300 : 0); S.score += gain;
      if (accept) { S.shipped++; if (c.key) { var copy = JSON.parse(JSON.stringify(c, function (k, v) { return k === 'el' ? undefined : v; })); S.recent.unshift({ key: c.key, rec: c.rec, card: copy }); S.recent = S.recent.slice(0, 4); } }
      else S.caught++;
      pop('+' + gain, c.gold ? 'gold' : 'good');
      if (c.gold) { toast('★ ' + T.golden_got, 'gold'); burst(GOLD, 60, 6); } else burst(GOOD, 18, 3.5);
      if (S.combo % 4 === 0) pop(rand(T.cheer) + ' ×' + mult(), 'combo');
      if (S.combo % 8 === 0 && !S.shield) { S.shield = true; toast('🛡 ' + T.shield_got, 'good'); }
      else if (!accept && c.why) toast('✓ ' + c.why, 'good');
    } else {
      S.combo = 0;
      var msg = accept === null ? T.slow : (accept ? c.why : T.ok_good);
      if (S.shield) { S.shield = false; toast('🛡 ' + T.shield_used + ' ' + msg, 'warn'); }
      else { S.lives--; toast('✕ ' + msg, 'bad'); root.classList.remove('hit'); void root.offsetWidth; root.classList.add('hit'); }
      burst(BAD, 14, 3);
    }
    if (c.el) { c.el.classList.add('out', dir > 0 ? 'right' : dir < 0 ? 'left' : 'drop', ok ? 'was-ok' : 'was-bad'); var old = c.el; setTimeout(function () { old.remove(); }, reduce ? 0 : 420); }
    hud();
    if (S.lives <= 0) { card = null; setTimeout(end, reduce ? 0 : 650); return; }
    if (S.level < 4 && S.inLevel >= SIZE) { track('level_up', { level: S.level + 1, character: S.deck, game_name: 'pipeline_rush' }); S.level++; S.inLevel = 0; card = null; setTimeout(function () { hud(); levelIntro(S.level); }, reduce ? 0 : 500); return; }
    setTimeout(deal, reduce ? 0 : 260);
  }
  function rankIdx(s) { var i = 0; RANK_AT.forEach(function (v, k) { if (s >= v) i = k; }); return i; }
  function end() {
    cancelAnimationFrame(raf); paused = true;
    var b = best(S.deck), isBest = S.score > b; if (isBest) setBest(S.deck, S.score);
    var r = rankIdx(S.score), acc = S.total ? Math.round(100 * S.right / S.total) : 0;
    track('post_score', { score: S.score, level: S.level, character: S.deck, game_name: 'pipeline_rush' });
    track('game_end', { game_name: 'pipeline_rush', game_mode: S.deck, score: S.score, level: S.level, accuracy: acc, rank: r + 1, duration_sec: Math.round((Date.now() - S.t0) / 1000) });
    $('[data-v=e-title]').textContent = D.icon + ' ' + T[S.deck + '_name'] + ' · ' + (S.level >= 4 ? T.done : T.over);
    $('[data-v=e-score]').textContent = num(S.score);
    $('[data-v=e-best]').textContent = isBest ? T.newbest : T.best + ': ' + num(Math.max(b, S.score));
    $('[data-v=e-best]').classList.toggle('new', isBest);
    $('[data-v=e-rank]').textContent = T.ranks[r];
    $('.pr-ranks').innerHTML = T.ranks.map(function (x, i) { return '<li class="' + (i === r ? 'me' : i < r ? 'past' : '') + '"><span>' + x + '</span><b>' + num(RANK_AT[i]) + '+</b></li>'; }).join('');
    $('[data-v=e-acc]').textContent = acc + ' %'; $('[data-v=e-caught]').textContent = S.caught; $('[data-v=e-ship]').textContent = S.shipped;
    $('[data-v=e-combo]').textContent = S.maxCombo; $('[data-v=e-level]').textContent = S.level < 4 ? S.level : '∞';
    root.setAttribute('data-score', num(S.score)); root.setAttribute('data-rank', T.ranks[r]);
    show('end'); refreshBests();
    if (isBest || r >= 3) setTimeout(confetti, 30);
    $('.pr-end').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }
  function confetti() {
    var c = $('.pr-end-fx'); if (!c || reduce) return; var ctx = c.getContext('2d'), r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height;
    var ps = []; for (var i = 0; i < 120; i++) ps.push({ x: r.width / 2, y: r.height * 0.3, vx: (Math.random() - .5) * 10, vy: -Math.random() * 8 - 2, c: rand(GOLD), s: 3 + Math.random() * 4, l: 1 });
    (function f() { ctx.clearRect(0, 0, r.width, r.height); var alive = 0; ps.forEach(function (p) { if (p.l <= 0) return; alive++; p.x += p.vx; p.y += p.vy; p.vy += .25; p.l -= .012; ctx.globalAlpha = Math.max(0, p.l); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s * 1.5); }); if (alive) requestAnimationFrame(f); })();
  }
  function refreshBests() { root.querySelectorAll('[data-deck-best]').forEach(function (el) { var b = best(el.getAttribute('data-deck-best')); el.textContent = b ? T.best + ': ' + num(b) : T.notyet; }); }

  /* ---------------- input ---------------- */
  function bindDrag(el) {
    var x0 = null, dx = 0;
    el.addEventListener('pointerdown', function (e) { if (busy) return; x0 = e.clientX; dx = 0; try { el.setPointerCapture(e.pointerId); } catch (er) {} el.classList.add('drag'); });
    el.addEventListener('pointermove', function (e) { if (x0 === null) return; dx = e.clientX - x0; el.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 18 + 'deg)'; el.classList.toggle('lean-ok', dx > 40); el.classList.toggle('lean-no', dx < -40); });
    function up() { if (x0 === null) return; x0 = null; el.classList.remove('drag', 'lean-ok', 'lean-no'); el.style.transform = ''; if (Math.abs(dx) > 90) decide(dx > 0); }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  $('[data-accept]').addEventListener('click', function () { decide(true); });
  $('[data-reject]').addEventListener('click', function () { decide(false); });
  root.querySelectorAll('[data-deck-pick]').forEach(function (b) { b.addEventListener('click', function () { start(b.getAttribute('data-deck-pick')); }); });
  $('[data-again]').addEventListener('click', function () { start(S.deck); });
  $('[data-change]').addEventListener('click', function () { show('start'); refreshBests(); root.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); });
  $('[data-go]').addEventListener('click', go);
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    if (root.closest('[hidden]') || $('.pr-play').hidden) return;
    if (!$('.pr-overlay').hidden) { if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(); } return; }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); decide(true); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); decide(false); }
  });
  function pauseNow() { if (!card || paused) return; pauseLeft = deadline - performance.now(); paused = true; cancelAnimationFrame(raf); }
  function resumeNow() { if (!card || !paused || !$('.pr-overlay').hidden || root.closest('[hidden]')) return; paused = false; deadline = performance.now() + pauseLeft; tick(); }
  document.addEventListener('visibilitychange', function () { document.hidden ? pauseNow() : resumeNow(); });
  document.addEventListener('arcade:switch', function (e) { e.detail === 'pr' ? resumeNow() : pauseNow(); });
  window.addEventListener('resize', function () { if (!$('.pr-play').hidden) sizeFx(); });

  root.querySelectorAll('.pick button').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }); });
  $('[data-mail]').addEventListener('click', function (e) {
    var topics = [].map.call(root.querySelectorAll('.pick button[aria-pressed="true"]'), function (b) { return b.textContent.trim(); });
    var o = { topics: topics.length ? topics.join(', ') : T.any, score: root.getAttribute('data-score'), rank: root.getAttribute('data-rank'), deck: T[S.deck + '_name'] };
    e.currentTarget.href = 'mailto:' + root.getAttribute('data-to') + '?subject=' + encodeURIComponent(fmt(T.subject, o)) + '&body=' + encodeURIComponent(fmt(T.body, o));
  });
  function share(text, title, done) {
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) { navigator.share({ title: title, text: text }).catch(function () {}); return; }
    var fb = function () { var a = document.createElement('textarea'); a.value = text; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
  }
  window.__share = share;
  $('[data-share]').addEventListener('click', function () {
    var text = fmt(T.share_text, { score: root.getAttribute('data-score'), rank: root.getAttribute('data-rank'), deck: T[S.deck + '_name'], url: root.getAttribute('data-share-url') || (location.origin + location.pathname) });
    share(text, T.title, function () { toast(T.copied, 'good'); });
    track('share', { method: navigator.share && window.matchMedia('(pointer: coarse)').matches ? 'native' : 'clipboard', content_type: 'game', item_id: 'pipeline_rush' });
  });
  refreshBests();
  window.__pr = { decide: decide, start: start, state: function () { return { S: S, card: card }; } };
})();
