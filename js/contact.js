/* Quote form (#quote-page-form, contact page + home page): validation, builder prefill, submit.
   Submits to /api/contact, a Cloudflare Worker (contact-worker/index.js) that emails
   contact@iwshq.com. Without JavaScript the form still posts to the same URL (HTML
   response). The Worker route exists only on inlandwebandseo.com, so on any other host
   (previews, GitHub Pages, local files) the form validates and shows a preview-mode note. */
(function () {
  'use strict';
  var d = document;
  var form = d.getElementById('quote-page-form');
  if (!form) return;
  var status = d.getElementById('qp-status');
  var P = window.PRICING;

  /* Prefill from ?service=web|seo|qr or ?package=BUNDLE-ID / item ids (from the builder) */
  var params = new URLSearchParams(location.search);
  var check = function (v) { var b = form.querySelector('input[name="services"][value="' + v + '"]'); if (b) b.checked = true; };
  var svc = params.get('service');
  if (svc) check(svc);
  var pkg = params.get('package');
  if (pkg) {
    var label = pkg;
    if (P) {
      var parts = pkg.split(',').map(function (id) { return (P.aliases || {})[id] || id; });
      var bun = P.bundles.filter(function (b) { return parts.indexOf(b.id) !== -1; })[0];
      var names = [];
      if (bun) { check('bundle'); names.push(bun.name + ' bundle'); }
      parts.forEach(function (id) {
        if (bun && (id === bun.id || bun.items.indexOf(id) !== -1)) return;
        var it = P.items[id];
        if (it) { names.push(it.name); check(it.line); }
      });
      if (names.length) label = names.join(', ');
    }
    var f = form.elements['package'];
    if (f) f.value = label;
    var note = d.getElementById('qp-package-note');
    if (note) { note.hidden = false; note.querySelector('b').textContent = label; }
  }

  var rules = {
    name: function (v) { return v.trim().length < 2 ? 'Please enter your name.' : ''; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'; },
    message: function (v) { return v.trim().length < 10 ? 'Tell me a little more (at least 10 characters).' : ''; }
  };
  function validate(el) {
    var msg = rules[el.name](el.value);
    var err = d.getElementById(el.id + '-err');
    if (err) err.textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  }
  var fields = Array.prototype.filter.call(form.elements, function (el) { return rules[el.name]; });
  fields.forEach(function (el) {
    el.addEventListener('blur', function () { if (el.value || el.hasAttribute('aria-invalid')) validate(el); });
    el.addEventListener('input', function () { if (el.hasAttribute('aria-invalid')) validate(el); });
  });

  function show(state, text) { status.hidden = false; status.className = 'status ' + state; status.textContent = text; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.elements.company_site && form.elements.company_site.value) return; // honeypot
    var bad = fields.filter(function (el) { return !validate(el); });
    if (bad.length) { bad[0].focus(); show('bad', 'Please fix ' + bad.length + (bad.length > 1 ? ' fields' : ' field') + ' above.'); return; }
    var btn = form.querySelector('button[type=submit]');
    var name = form.elements.name.value.trim().split(' ')[0];
    if (!/(^|\.)inlandwebandseo\.com$/.test(location.hostname)) {
      show('ok', 'Thanks, ' + name + '! This is a preview copy of the site, so nothing was sent. You can email Contact@iwsHQ.com instead.');
      return;
    }
    btn.disabled = true;
    fetch(form.getAttribute('action') || '/api/contact', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) { var e = new Error(String(r.status)); e.detail = r.status === 422 && j && j.message ? j.message : ''; throw e; }
        });
      })
      .then(function () { form.reset(); show('ok', 'Thanks, ' + name + '! I received your note and will reply personally. — Elijah'); })
      .catch(function (e) { show('bad', (e && e.detail ? e.detail + ' ' : 'Something didn’t send. ') + 'Please try again in a moment, or email Contact@iwsHQ.com.'); })
      .then(function () { btn.disabled = false; });
  });
})();
