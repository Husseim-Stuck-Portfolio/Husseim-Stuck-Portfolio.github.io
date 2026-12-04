/* =========================================================
   UI behaviour shared by all pages
   ========================================================= */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var headerH = function () { return ($('.site-header') || { offsetHeight: 64 }).offsetHeight; };

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* header background once scrolled */
  var header = $('.site-header');
  function hdr() { if (header) header.classList.toggle('scrolled', window.scrollY > 12); }
  window.addEventListener('scroll', hdr, { passive: true }); hdr();

  /* theme toggle (light is the default) */
  var themeBtn = $('.theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (next === 'light') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('hs-theme', next); } catch (e) {}
    var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', next === 'dark' ? '#0b0f14' : '#f5f5f7');
    if (window.__bgRecolor) window.__bgRecolor();
  });

  /* mobile menu */
  var menuBtn = $('.menu-toggle'), links = $('.mainnav');
  function closeMenu() { if (!links) return; links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu'); }
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.nav')) closeMenu(); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  }

  /* reveal on scroll (also works for content inside tabs revealed later) */
  var io = hasIO && !reduce ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(i, 6) * 60 + 'ms';
      el.classList.add('in'); io.unobserve(el);
      setTimeout(function () { el.style.transitionDelay = ''; }, 1200);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;
  $$('.reveal, .tools').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* count-up numbers */
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count')), dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var num = $('.num', el), t0 = performance.now(), sep = el.hasAttribute('data-sep');
    (function tick(now) {
      var p = Math.min(1, (now - t0) / 1400), v = target * (1 - Math.pow(1 - p, 4));
      num.textContent = sep ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  if (hasIO && !reduce) {
    var cio = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); } }); }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { cio.observe(el); });
  }

  /* cursor spotlight on cards */
  document.addEventListener('pointermove', function (e) {
    var card = e.target.closest && e.target.closest('.card'); if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* portrait tilt */
  var portrait = $('#portrait');
  if (portrait && !reduce && window.matchMedia('(hover: hover)').matches) {
    portrait.addEventListener('pointermove', function (e) {
      var r = portrait.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      portrait.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); portrait.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
    });
    portrait.addEventListener('pointerleave', function () { portrait.style.setProperty('--ry', '0deg'); portrait.style.setProperty('--rx', '0deg'); });
  }

  /* language menu: open/close, remember choice, keep the #hash */
  var lang = $('.lang');
  if (lang) {
    var lb = $('.lang-btn', lang);
    lb.addEventListener('click', function (e) { e.stopPropagation(); var o = lang.classList.toggle('open'); lb.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.lang')) { lang.classList.remove('open'); lb.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { lang.classList.remove('open'); lb.setAttribute('aria-expanded', 'false'); } });
    $$('.lang-menu a', lang).forEach(function (a) {
      a.addEventListener('click', function () { try { localStorage.setItem('hs-lang', a.getAttribute('hreflang')); } catch (e) {} if (location.hash) a.href = a.getAttribute('href') + location.hash; });
    });
  }

  /* old single-page links (#cv, #data-engineer, …) go to the new pages */
  var legacyMap = { 'cv': 'cv/', 'experience': 'cv/', 'data-engineer': 'data-engineer/', 'skills': 'data-engineer/', 'about': 'data-engineer/', 'gis-engineer': 'gis-engineer/', 'resources': 'resources/', 'technical-cheat-sheets': 'resources/', 'ai-knowledge-base': 'resources/#faq', 'contact': 'contact/', 'volunteering': 'volunteering/' };
  if (document.body.hasAttribute('data-home')) {
    var h = (location.hash || '').slice(1);
    if (legacyMap[h]) location.replace(legacyMap[h]);
  }

  /* =========================================================
     GAME — "Spot the bad data"
     ========================================================= */
  $$('[data-game]').forEach(function (g) {
    var rows = $$('tr.row', g), total = rows.filter(function (r) { return r.hasAttribute('data-bad'); }).length;
    var timeEl = $('[data-time]', g), foundEl = $('[data-found]', g), log = $('.game-log', g), over = $('.game-over', g);
    var LIMIT = 60, left = LIMIT, timer = null, found = 0, misses = 0, started = false, t0 = 0;
    function fmt(tpl, o) { return tpl.replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); }
    function say(html) { var p = document.createElement('p'); p.innerHTML = html; log.insertBefore(p, log.firstChild); while (log.children.length > 3) log.removeChild(log.lastChild); }
    function upd() { timeEl.textContent = left + ' s'; foundEl.textContent = found + ' / ' + total; }
    function start() {
      if (started) return; started = true; t0 = Date.now();
      timer = setInterval(function () { left = Math.max(0, LIMIT - Math.round((Date.now() - t0) / 1000)); upd(); if (left <= 0) finish(); }, 250);
    }
    function finish() {
      clearInterval(timer); g.classList.add('done');
      var secs = Math.min(LIMIT, Math.round((Date.now() - t0) / 1000));
      $('[data-result]', g).textContent = fmt(g.getAttribute('data-result-tpl'), { found: found, total: total, secs: secs });
      $('[data-verdict]', g).textContent = g.getAttribute(found === total ? 'data-win' : found >= total - 2 ? 'data-close' : 'data-try');
      rows.forEach(function (r) { r.tabIndex = -1; });
      g.setAttribute('data-score', found + '/' + total + ' in ' + secs + ' s');
      over.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    }
    function reset() {
      clearInterval(timer); left = LIMIT; found = 0; misses = 0; started = false; g.classList.remove('done'); log.innerHTML = '';
      rows.forEach(function (r) { r.classList.remove('found', 'miss'); r.tabIndex = 0; }); upd();
    }
    rows.forEach(function (r) {
      function hit() {
        if (g.classList.contains('done') || r.classList.contains('found')) return;
        start();
        if (r.hasAttribute('data-bad')) { r.classList.add('found'); found++; say('✓ <b>' + r.getAttribute('data-title') + '</b> ' + r.getAttribute('data-why')); upd(); if (found === total) finish(); }
        else { misses++; r.classList.remove('miss'); void r.offsetWidth; r.classList.add('miss'); say(g.getAttribute('data-ok')); }
      }
      r.addEventListener('click', hit);
      r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
    });
    $$('.pick button', g).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }); });
    $('[data-mail]', g).addEventListener('click', function (e) {
      var topics = $$('.pick button[aria-pressed="true"]', g).map(function (b) { return b.textContent.trim(); });
      var list = topics.length ? topics.join(', ') : g.getAttribute('data-any');
      var subject = fmt(g.getAttribute('data-subject'), { topics: list });
      var body = fmt(g.getAttribute('data-body'), { topics: list, score: g.getAttribute('data-score') || '' });
      e.currentTarget.href = 'mailto:' + g.getAttribute('data-to') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
    $('[data-replay]', g).addEventListener('click', reset);
    upd();
  });

  /* =========================================================
     TABS — hash routed (#projects, #data-engineer, #gis-engineer, #cv, #resources, #contact)
     ========================================================= */
  var tablist = $('.tablist');
  if (tablist) {
    var tabs = $$('[role="tab"]', tablist), shell = $('.tabs-shell'), indicator = $('.tab-indicator', tablist);
    var ids = tabs.map(function (t) { return t.getAttribute('aria-controls'); });
    var legacy = { 'my-projects': 'projects', 'technical-cheat-sheets': 'resources', 'ai-knowledge-base': 'resources', 'experience': 'cv', 'skills': 'data-engineer', 'about': 'data-engineer' };
    var current = null;

    function moveIndicator(tab) {
      if (!indicator || !tab) return;
      tablist.style.setProperty('--ix', tab.offsetLeft + 'px'); tablist.style.setProperty('--iw', tab.offsetWidth + 'px');
      indicator.style.setProperty('--ix', tab.offsetLeft + 'px'); indicator.style.setProperty('--iw', tab.offsetWidth + 'px');
    }
    function scrollToTabs() {
      var y = shell.getBoundingClientRect().top + window.scrollY - headerH() + 1;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
    function activate(id, opts) {
      opts = opts || {};
      if (ids.indexOf(id) < 0) id = ids[0];
      tabs.forEach(function (t) {
        var on = t.getAttribute('aria-controls') === id;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        if (on) { moveIndicator(t); tablist.scrollTo({ left: Math.max(0, t.offsetLeft - 24), behavior: reduce ? 'auto' : 'smooth' }); if (opts.focus) t.focus(); }
      });
      ids.forEach(function (pid) {
        var p = document.getElementById(pid); if (!p) return;
        var on = pid === id; p.hidden = !on;
        if (on && current !== id && !reduce && current !== null) { p.classList.remove('entering'); void p.offsetWidth; p.classList.add('entering'); }
      });
      $$('.nav-links a').forEach(function (a) { a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id)); });
      if (opts.push && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
      if (opts.scroll) scrollToTabs();
      current = id;
      document.dispatchEvent(new CustomEvent('tabchange', { detail: id }));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        var id = t.getAttribute('aria-controls');
        var needScroll = shell.getBoundingClientRect().top > headerH() + 2 || window.scrollY > shell.offsetTop;
        activate(id, { push: true, scroll: needScroll });
      });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = (i + 1) % tabs.length; else if (k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (k === 'Home') n = 0; else if (k === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); activate(tabs[n].getAttribute('aria-controls'), { push: true, focus: true }); }
      });
    });
    /* any in-page link to a tab (header nav, buttons) switches tabs */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute('href').slice(1); id = legacy[id] || id;
      if (ids.indexOf(id) < 0) return;
      e.preventDefault(); closeMenu(); activate(id, { push: true, scroll: true });
    });
    function fromHash(scroll) {
      var h = (location.hash || '').slice(1); var id = legacy[h] || h;
      if (ids.indexOf(id) >= 0) { activate(id, { scroll: scroll }); return true; }
      activate(current || ids[0]); return false;
    }
    window.addEventListener('popstate', function () { fromHash(true); });
    window.addEventListener('resize', function () { moveIndicator($('[aria-selected="true"]', tablist)); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveIndicator($('[aria-selected="true"]', tablist)); });
    var hadHash = fromHash(false);
    if (hadHash) setTimeout(scrollToTabs, 60);
    function stuck() { shell.classList.toggle('stuck', shell.getBoundingClientRect().top <= headerH() + 1); }
    window.addEventListener('scroll', stuck, { passive: true }); stuck();
  }

  /* =========================================================
     PROJECT FILTERS
     ========================================================= */
  $$('.filters').forEach(function (group) {
    var chips = $$('.chip', group), scope = group.parentElement, projects = $$('.project', scope), status = $('.filter-status', scope);
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter'), shown = 0;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        projects.forEach(function (p) {
          var match = f === 'all' || (' ' + p.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') >= 0;
          p.hidden = !match;
          if (match) { shown++; p.classList.add('in'); p.classList.remove('entering'); void p.offsetWidth; if (!reduce) p.classList.add('entering'); }
        });
        if (status) status.textContent = (f === 'all' ? status.getAttribute('data-tpl-all') : status.getAttribute('data-tpl') + ' · ' + chip.childNodes[0].textContent.trim()).replace('{n}', projects.length).replace('{k}', shown);
      });
    });
  });

  /* =========================================================
     BEFORE / AFTER SATELLITE SLIDER
     ========================================================= */
  $$('[data-compare]').forEach(function (wrap) {
    var cmp = $('.compare', wrap), range = $('input[type="range"]', cmp), after = $('.after', cmp), labelR = $('.label.r', cmp), legend = $('.compare-legend', wrap);
    function set(v) { cmp.style.setProperty('--pos', v + '%'); range.value = v; }
    range.addEventListener('input', function () { set(range.value); });
    $$('.seg button', wrap).forEach(function (b, _, all) {
      b.addEventListener('click', function () {
        all.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        after.src = b.getAttribute('data-src'); after.alt = b.getAttribute('data-alt');
        labelR.textContent = b.getAttribute('data-label');
        if (legend) legend.hidden = b.getAttribute('data-legend') !== 'change';
      });
    });
    if (hasIO && !reduce) {
      var hint = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return; hint.disconnect();
        var keys = [[0, 50], [700, 72], [1500, 30], [2200, 50]], t0 = performance.now();
        (function step(now) {
          var e = now - t0, i = 0; while (i < keys.length - 1 && e > keys[i + 1][0]) i++;
          if (i >= keys.length - 1) { set(50); return; }
          var a = keys[i], b = keys[i + 1], p = (e - a[0]) / (b[0] - a[0]), s = p * p * (3 - 2 * p);
          set((a[1] + (b[1] - a[1]) * s).toFixed(2)); requestAnimationFrame(step);
        })(t0);
      }, { threshold: 0.5 });
      hint.observe(cmp);
    }
  });

  /* =========================================================
     CHANGE CHART — draw on view, tooltips on hover/focus
     ========================================================= */
  var tip = null;
  $$('.chart-card').forEach(function (card) {
    if (hasIO && !reduce) { var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { card.classList.add('drawn'); o.disconnect(); } }, { threshold: 0.3 }); o.observe(card); }
    else card.classList.add('drawn');
    $$('.fill', card).forEach(function (f) {
      function show(x, y) {
        if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
        tip.innerHTML = '<b>' + f.getAttribute('data-name') + '</b>' + f.getAttribute('data-detail');
        tip.style.left = Math.min(x + 14, window.innerWidth - 240) + 'px'; tip.style.top = (y + 14) + 'px'; tip.classList.add('show');
      }
      f.addEventListener('pointermove', function (e) { show(e.clientX, e.clientY); });
      f.addEventListener('pointerleave', function () { tip && tip.classList.remove('show'); });
      f.addEventListener('focus', function () { var r = f.getBoundingClientRect(); show(r.right, r.top); });
      f.addEventListener('blur', function () { tip && tip.classList.remove('show'); });
    });
  });

  /* =========================================================
     CASE STUDY: table-of-contents highlight + live app embed
     ========================================================= */
  var toc = $$('.toc a');
  if (toc.length && hasIO) {
    var map = {}; toc.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { toc.forEach(function (a) { a.classList.remove('active'); }); var a = map[en.target.id]; if (a) a.classList.add('active'); } });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) tio.observe(s); });
  }
  $$('[data-embed]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('.embed'), f = document.createElement('iframe');
      f.src = btn.getAttribute('data-embed'); f.title = btn.getAttribute('data-title') || 'Live app'; f.loading = 'lazy';
      f.setAttribute('allow', 'clipboard-write; fullscreen');
      box.innerHTML = ''; box.appendChild(f);
    });
  });
})();

/* ---------- analytics: GA4 events (no-op when gtag is blocked) ---------- */
(function () {
  window.hsTrack = function (name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    var src = a.closest('[data-pr]') ? 'pipeline_rush' : a.closest('[data-rr]') ? 'recruiter_run' : a.closest('footer') ? 'footer' : a.closest('.contact') ? 'contact_card' : 'page';
    window.hsTrack('generate_lead', { method: 'email', lead_source: src });
  }, true);
})();
