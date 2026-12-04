/* Inland Web & SEO — vanilla JS, no dependencies. Every feature degrades gracefully. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* Header shadow + active link */
  var header = $('.site-header');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
    if (window.scrollY < 200) $$('.nav ul a').forEach(function (a) { a.classList.remove('active'); });
  }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  var links = $$('.nav ul a');
  if ('IntersectionObserver' in window) {
    var secs = links.filter(function (a) { return /^#[\w-]+$/.test(a.getAttribute('href') || ''); }).map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean); // only in-page anchors (multi-page nav safe)
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { spy.observe(s); });
  }

  /* Mobile nav: aria-expanded, focus management, Esc, focus trap, scroll lock */
  var btn = $('.menu-btn'), nav = $('#site-nav');
  var mq = window.matchMedia('(max-width: 860px)');
  function setMenu(open, focusBtn) {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
    d.body.classList.toggle('lock', open);
    if (open) nav.removeAttribute('inert'); // an inert nav cannot take focus
    if (open) { var f = $('a', nav); f && f.focus(); }
    else if (focusBtn) btn.focus();
  }
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { if (mq.matches) setMenu(false); }); });
  d.addEventListener('keydown', function (e) {
    if (btn.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') { setMenu(false, true); return; }
    if (e.key === 'Tab') {
      var f = [btn].concat($$('a', nav)), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function (e) { if (!e.matches) setMenu(false); });
  // Hidden nav must not be tabbable on mobile
  function syncInert() { if (mq.matches && btn.getAttribute('aria-expanded') !== 'true') nav.setAttribute('inert', ''); else nav.removeAttribute('inert'); }
  syncInert(); btn.addEventListener('click', syncInert); mq.addEventListener && mq.addEventListener('change', syncInert);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setTimeout(syncInert); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setTimeout(syncInert); }); });

  /* Scroll reveal */
  var rev = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) rev.forEach(function (n) { n.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (n) { io.observe(n); });
  }

  /* Cursor spotlight on cards (fine pointers only) */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.card').forEach(function (c) {
      if (c.matches('.form,.summary')) return;
      c.classList.add('spot');
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* One-time / monthly toggle */
  var tog = $('.toggle');
  if (tog) {
    var tb = $$('button', tog);
    tb.forEach(function (b) {
      b.addEventListener('click', function () {
        var mode = b.getAttribute('data-bill');
        tog.setAttribute('data-mode', mode);
        tb.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        $$('[data-once]').forEach(function (n) {
          n.textContent = n.getAttribute(mode === 'once' ? 'data-once' : 'data-monthly');
          if (n.classList.contains('amt') && !reduce) { n.classList.remove('flip'); void n.offsetWidth; n.classList.add('flip'); }
        });
      });
    });
  }

  /* FAQ: close others handled natively via name=faq; fallback for older browsers */
  var ds = $$('.faq details');
  if (!('name' in d.createElement('details'))) {
    ds.forEach(function (x) { x.addEventListener('toggle', function () { if (x.open) ds.forEach(function (y) { if (y !== x) y.open = false; }); }); });
  }

  /* Scroll progress bar */
  if (!reduce) {
    var bar = d.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
    var tick = false;
    var upd = function () { tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* Mobile sticky quote CTA. Dark ink bar + cyan-outlined pill (no gold fill)
     so iOS 26 Safari samples the bottom edge as dark and keeps its toolbar dark. */
  var cta = $('.nav-cta');
  if (cta && !/contact/.test(location.pathname)) {
    var sc = d.createElement('div'); sc.className = 'sticky-cta'; sc.setAttribute('role', 'region'); sc.setAttribute('aria-label', 'Get a quote');
    var a = d.createElement('a'); a.className = 'btn btn-primary btn-lg'; a.href = cta.getAttribute('href');
    a.innerHTML = 'Get a quote <span class="arr" aria-hidden="true">\u2192</span>';
    sc.appendChild(a); d.body.appendChild(sc);
    var hideEls = $$('.hero, .page-hero, .cta-band, #contact, #quote, #checkout, .site-footer'), vis = {};
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (es) {
        es.forEach(function (e) { vis[e.target.className + e.target.id] = e.isIntersecting; });
        var any = false; for (var k in vis) if (vis[k]) any = true;
        sc.classList.toggle('show', !any);
      });
      hideEls.forEach(function (n) { co.observe(n); });
    }
  }

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
