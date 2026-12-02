/* Pricing page: Launches / Bundles view switch + package builder.
   (The switch buttons keep data-bill="once" for launches and "monthly" for bundles.)
   Data: js/pricing-data.js (window.PRICING). The .toggle text swap itself is
   handled by js/main.js; this file shows/hides the matching price groups. */
(function () {
  'use strict';
  var P = window.PRICING;
  if (!P) return;
  var d = document;
  var fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: P.currency, maximumFractionDigits: 0 });
  var money = function (n) { return fmt.format(Math.round(n)); };

  /* ---- View switch: show one-time or monthly price groups ---- */
  var tog = d.querySelector('[data-view-toggle]');
  if (tog) {
    tog.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-bill]');
      if (!b) return;
      var mode = b.getAttribute('data-bill');
      // main.js handles .on/aria-pressed for .toggle; do it here too in case main.js is absent
      tog.setAttribute('data-mode', mode);
      tog.querySelectorAll('button').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      d.querySelectorAll('[data-price-group]').forEach(function (g) { g.hidden = g.getAttribute('data-price-group') !== mode; });
    });
  }

  // Deep links: Bundles is the default. /pricing/#bundles keeps that view;
  // /pricing/#launches opens the Launches view. Also reacts to in-page hash changes.
  if (tog) {
    var applyHash = function () {
      var want = (location.hash === '#launches') ? 'once' : 'monthly';
      var bb = tog.querySelector('button[data-bill="' + want + '"]');
      if (bb) bb.click();
    };
    applyHash();
    window.addEventListener('hashchange', function () {
      if (location.hash === '#launches' || location.hash === '#bundles') applyHash();
    });
  }

  /* ---- Package builder ---- */
  var form = d.getElementById('builder');
  if (!form) return;

  function priceLabel(it) {
    var p = [];
    if (it.oneTime) p.push(money(it.oneTime) + ' once');
    if (it.monthly) p.push(money(it.monthly) + '/mo');
    return p.join('<br>');
  }
  function opt(type, name, id, value, title, desc, price, checked) {
    return '<label class="opt' + (value ? '' : ' none') + '" for="' + id + '"><input type="' + type + '" name="' + name + '" id="' + id + '" value="' + value + '"' + (checked ? ' checked' : '') + '>' +
      '<span><span class="opt-name">' + title + '</span><span class="opt-desc">' + desc + '</span></span>' +
      '<span class="opt-price">' + price + '</span></label>';
  }

  // Render options from data
  P.groups.forEach(function (g) {
    var box = form.querySelector('[data-line="' + g.line + '"]');
    if (!box) return;
    var html = '';
    g.parts.forEach(function (part) {
      html += '<p class="sub-legend" id="lbl-' + part.name + '">' + part.label + '</p><div role="' + (part.type === 'one' ? 'radiogroup' : 'group') + '" aria-labelledby="lbl-' + part.name + '">';
      if (part.type === 'one') html += opt('radio', part.name, part.name + '-none', '', 'None', 'Skip for now', '—', true);
      part.items.forEach(function (id) {
        var it = P.items[id];
        html += opt(part.type === 'one' ? 'radio' : 'checkbox', part.name, 'opt-' + id, id, it.name, it.desc, priceLabel(it), false);
      });
      html += '</div>';
      if (part.autoAdd || part.autoAddByItem) {
        var bits = [];
        if (part.autoAdd) {
          var a = P.items[part.autoAdd];
          bits.push('Local SEO plans include a one-time ' + a.name + ' (' + money(a.oneTime) + ')');
        }
        if (part.autoAddByItem) {
          Object.keys(part.autoAddByItem).forEach(function (planId) {
            var s = P.items[part.autoAddByItem[planId]];
            var plan = P.items[planId];
            bits.push((plan ? plan.name : planId) + ' includes a one-time ' + s.name + ' (' + money(s.oneTime) + ')');
          });
        }
        html += '<p class="fine">' + bits.join('. ') + '. Setup is waived in bundles.</p>';
      }
    });
    box.insertAdjacentHTML('beforeend', html);
  });

  var $ = function (id) { return d.getElementById(id); };
  var out = {
    lines: $('sum-lines'), once: $('sum-once'), monthly: $('sum-monthly'), year: $('sum-year'),
    list: $('sum-list'), save: $('sum-save'), deal: $('sum-deal'), hint: $('sum-hint'),
    meter: form.parentNode.querySelectorAll('.meter i'), cta: $('builder-cta'), apply: $('sum-apply')
  };

  function selected() {
    var ids = [];
    form.querySelectorAll('input:checked').forEach(function (i) { if (i.value) ids.push(i.value); });
    return ids;
  }
  var C = window.PricingCalc;
  var quote = function (ids) { return C.quote(P, ids); };
  var closestBundle = function (ids) { return C.closestBundle(P, ids); };

  function setSelection(ids) {
    form.querySelectorAll('input').forEach(function (i) {
      if (i.type === 'radio') i.checked = i.value ? ids.indexOf(i.value) !== -1 : false;
      else i.checked = ids.indexOf(i.value) !== -1;
    });
    // any radio group left empty falls back to "None"
    P.groups.forEach(function (g) { g.parts.forEach(function (p) {
      if (p.type === 'one' && !form.querySelector('input[name="' + p.name + '"]:checked')) $(p.name + '-none').checked = true;
    }); });
    update();
  }

  function update() {
    var ids = selected();
    var q = quote(ids);
    out.lines.textContent = q.names.length ? q.names.join(' + ') : 'Nothing selected yet';
    out.once.textContent = money(q.once);
    out.monthly.textContent = money(q.monthly) + '/mo';
    out.year.textContent = money(q.year);
    out.list.textContent = money(q.listYear);
    out.save.textContent = q.save ? money(q.save) + ' (' + Math.round(q.save / q.listYear * 1000) / 10 + '%)' : '—';
    out.deal.textContent = q.deal || 'None yet';
    out.meter.forEach(function (m, i) { m.classList.toggle('on', i < q.lines); });

    var hint = '', suggest = null;
    if (!ids.length) hint = 'Pick a bundle, or start from a launch above.';
    else if (q.bundle) hint = (q.extras && q.extras.length)
      ? 'Priced as the ' + q.bundle.name + ' bundle plus your extras at list price. The 5% combo does not stack with a bundle.'
      : 'Nice: this matches the ' + q.bundle.name + ' bundle exactly.';
    else if (q.lines === 1) hint = q.monthly ? 'Monthly plans are sold with a launch. Add a Basic, Plus or Pro site to build a bundle and save.' : 'Add an SEO & Maintenance plan on a 12-month term to build a bundle and save.';
    else {
      suggest = closestBundle(ids);
      var sq = quote(suggest.items);
      hint = 'The ' + suggest.name + ' bundle saves ' + money(sq.save) + ' over 12 months versus buying those items separately.';
    }
    if (q.included && q.included.length) hint += (hint ? ' ' : '') + 'Already included at no extra charge: ' + q.included.join(', ') + '.';
    if (q.warn) hint += (hint ? ' ' : '') + q.warn;
    out.hint.textContent = hint;
    if (out.apply) {
      out.apply.hidden = !suggest;
      if (suggest) { out.apply.textContent = 'Switch to ' + suggest.name + ' bundle'; out.apply.dataset.bundle = suggest.id; }
    }
    var base = out.cta.getAttribute('data-base');
    var pkg = q.bundle ? [q.bundle.id].concat(q.extras || []).join(',') : ids.join(',');
    out.cta.href = base + (ids.length ? '?package=' + encodeURIComponent(pkg) : '');
  }

  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  d.querySelectorAll('[data-preset]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-preset');
      var bun = P.bundles.filter(function (x) { return x.id === id; })[0];
      setSelection(bun ? bun.items : (id ? [id] : []));
    });
  });
  if (out.apply) out.apply.addEventListener('click', function () {
    var bun = P.bundles.filter(function (x) { return x.id === out.apply.dataset.bundle; })[0];
    if (bun) setSelection(bun.items);
  });

  // Deep link: /pricing/?bundle=BUNDLE-GROW#builder
  var qp = new URLSearchParams(location.search).get('bundle');
  var pre = qp && P.bundles.filter(function (x) { return x.id === qp; })[0];
  if (pre) setSelection(pre.items); else update();
})();
