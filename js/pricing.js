/* Pricing page: two package cards (Basic, Pro) + one checkout-style builder.
   Data: js/pricing-data.js (window.PRICING.checkout), math: js/pricing-calc.js.
   Deep links: /pricing/?bundle=BUNDLE-GROW#checkout or /pricing/?package=WEB-BASIC,SEO-GROW#checkout
   preselect the checkout. The summary's CTA links to /contact/?package=<ids>, which
   js/contact.js reads to prefill the quote form. */
(function () {
  'use strict';
  var P = window.PRICING, C = window.PricingCalc;
  if (!P || !C) return;
  var d = document;
  var fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: P.currency, maximumFractionDigits: 0 });
  var money = function (n) { return fmt.format(Math.round(n)); };
  var $ = function (id) { return d.getElementById(id); };
  var host = $('builder');
  if (!host) return;

  function priceLabel(it) {
    var p = [];
    if (it.oneTime) p.push(money(it.oneTime));
    if (it.monthly) p.push(money(it.monthly) + '/mo');
    return p.join(' + ');
  }
  function row(type, name, id, it, checked) {
    return '<label class="opt compact" for="opt-' + id + '"><input type="' + type + '" name="' + name + '" id="opt-' + id + '" value="' + id + '"' + (checked ? ' checked' : '') + '>' +
      '<span><span class="opt-name">' + it.name + '</span><span class="opt-desc">' + it.desc + '</span></span>' +
      '<span class="opt-price" data-price="' + priceLabel(it) + '">' + priceLabel(it) + '</span></label>';
  }

  /* ---- Render the checkout groups ---- */
  var html = '';
  P.checkout.forEach(function (g, gi) {
    html += '<fieldset class="co-group" id="co-' + g.id + '"><legend><span class="co-step">' + (gi + 1) + '</span>' + g.title + ' <small>' + g.note + '</small></legend>';
    g.items.forEach(function (id) {
      html += row(g.mode === 'radio' ? 'radio' : 'checkbox', g.mode === 'radio' ? g.name : 'x-' + g.id, id, P.items[id], g.mode === 'radio' && id === 'WEB-BASIC');
    });
    if (g.autoAdd || g.autoAddByItem) {
      var bits = [];
      if (g.autoAdd) bits.push('Local plans include a one-time ' + P.items[g.autoAdd].name + ' (' + money(P.items[g.autoAdd].oneTime) + ')');
      Object.keys(g.autoAddByItem || {}).forEach(function (planId) {
        var s = P.items[g.autoAddByItem[planId]];
        bits.push(P.items[planId].name + ' includes a one-time ' + s.name + ' (' + money(s.oneTime) + ')');
      });
      html += '<p class="fine">' + bits.join('. ') + '. Setup is waived when your package and plan make a bundle.</p>';
    }
    html += '</fieldset>';
  });
  html += '<p class="co-more">Something else? Ask Elijah when you request a quote: copywriting, a local SEO audit or a custom build. More than 10 pages, a store or city pages? Pick the Pro Site. Want customers to book appointments on your Basic site? Add online booking for $400.</p>';
  host.insertAdjacentHTML('afterbegin', html);

  var out = {
    lines: $('sum-lines'), once: $('sum-once'), monthly: $('sum-monthly'), year: $('sum-year'),
    list: $('sum-list'), save: $('sum-save'), deal: $('sum-deal'), hint: $('sum-hint'),
    cta: $('builder-cta'), apply: $('sum-apply'), buy: $('builder-buy'), buyLink: $('builder-buy-link')
  };
  var planIds = P.checkout.filter(function (g) { return g.id === 'plan'; })[0].items;
  var careIds = P.checkout.filter(function (g) { return g.id === 'care'; })[0].items;
  var exclusive = [];
  P.checkout.forEach(function (g) { (g.exclusive || []).forEach(function (s) { exclusive.push(s); }); });

  function input(id) { return $('opt-' + id); }
  var DEPOSITS = {
    'WEB-BASIC': { url: 'https://buy.stripe.com/6oU00ifNL6B657p1Hm2kw00', label: '$375' },
    'WEB-BASIC,WEB-BOOK': { url: 'https://buy.stripe.com/cNifZg5979NibvN2Lq2kw01', label: '$575' },
    'WEB-PRO': { url: 'https://buy.stripe.com/00w14m9pn3oUdDVgCg2kw02', label: '$1,500' }
  };
  function selected() {
    var ids = [];
    host.querySelectorAll('input:checked').forEach(function (i) { if (i.value && !i.disabled) ids.push(i.value); });
    return ids;
  }
  function setIncluded(id, on, why) {
    var i = input(id); if (!i) return;
    i.disabled = on; if (on) i.checked = false;
    var pr = i.closest('label').querySelector('.opt-price');
    pr.textContent = on ? why : pr.getAttribute('data-price');
    i.closest('label').classList.toggle('included', on);
  }
  function setSelection(ids) {
    host.querySelectorAll('input').forEach(function (i) { i.checked = ids.indexOf(i.value) !== -1; });
    if (!host.querySelector('input[name="package"]:checked')) input('WEB-BASIC').checked = true;
    update();
  }

  function update() {
    // Care is part of every monthly plan; booking is part of Pro (Basic can add it for $400).
    setIncluded('WEB-BOOK', input('WEB-PRO').checked, 'Included');
    var hasPlan = planIds.some(function (id) { return input(id).checked; });
    careIds.forEach(function (id) { setIncluded(id, hasPlan, 'Included'); });

    var ids = selected();
    var q = C.quote(P, ids);
    out.lines.textContent = q.names.join(' + ');
    out.once.textContent = money(q.once);
    out.monthly.textContent = money(q.monthly) + '/mo';
    out.year.textContent = money(q.year);
    out.list.textContent = money(q.listYear);
    out.save.textContent = q.save ? money(q.save) + ' (' + Math.round(q.save / q.listYear * 1000) / 10 + '%)' : '—';
    out.deal.textContent = q.deal || 'None';

    var hint = '', suggest = null;
    if (q.bundle) hint = (q.extras && q.extras.length)
      ? 'Priced as the ' + q.bundle.name + ' bundle plus your extras at list price.'
      : 'This matches the ' + q.bundle.name + ' bundle, so the SEO setup fee is waived.';
    else if (q.lines === 1) hint = 'Add a monthly SEO & Maintenance plan to turn this package into a bundle and save.';
    else if (q.monthly) {
      suggest = C.closestBundle(P, ids);
      hint = 'The ' + suggest.name + ' bundle saves ' + money(C.quote(P, suggest.items).save) + ' over 12 months versus buying those items separately.';
    }
    if (q.warn) hint += (hint ? ' ' : '') + q.warn;
    out.hint.textContent = hint;
    out.apply.hidden = !suggest;
    if (suggest) { out.apply.textContent = 'Switch to ' + suggest.name + ' bundle'; out.apply.dataset.bundle = suggest.id; }

    var pkg = q.bundle ? [q.bundle.id].concat(q.extras || []).join(',') : ids.join(',');
    out.cta.href = out.cta.getAttribute('data-base') + '?package=' + encodeURIComponent(pkg);
    // Buy-now: show a Stripe deposit link only when the pick maps exactly to one link
    // (Basic, Basic + booking, or Pro alone). Everything else stays on the quote path.
    if (out.buy && out.buyLink) {
      var pick = ids.filter(function (id) { return !(id === 'WEB-BOOK' && ids.indexOf('WEB-PRO') !== -1); }).slice().sort().join(',');
      var dep = DEPOSITS[pick];
      out.buy.hidden = !dep;
      if (dep) { out.buyLink.href = dep.url; out.buyLink.textContent = 'Pay the 50% deposit online, ' + dep.label; }
    }
  }

  host.addEventListener('change', function (e) {
    var t = e.target;
    if (t.type === 'checkbox' && t.checked) {
      exclusive.forEach(function (set) {
        if (set.indexOf(t.value) === -1) return;
        set.forEach(function (id) { if (id !== t.value) input(id).checked = false; });
      });
    }
    update();
  });
  out.apply.addEventListener('click', function () {
    var bun = P.bundles.filter(function (x) { return x.id === out.apply.dataset.bundle; })[0];
    if (bun) setSelection(bun.items);
  });

  // "Choose <package>" buttons on the cards: select it in the checkout and jump there.
  d.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var tiers = P.checkout[0].items;
      var keep = selected().filter(function (id) { return tiers.indexOf(id) === -1; });
      setSelection(keep.concat(a.getAttribute('data-pick')));
      var target = $('checkout');
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#checkout');
    });
  });

  // Deep links: ?bundle=BUNDLE-GROW or ?package=WEB-BASIC,SEO-GROW (retired ids map via P.aliases)
  var qs = new URLSearchParams(location.search);
  var bid = qs.get('bundle'), pk = qs.get('package');
  var bun = bid && P.bundles.filter(function (x) { return x.id === bid; })[0];
  if (bun) setSelection(bun.items);
  else if (pk) setSelection(pk.split(',').map(function (id) { return (P.aliases || {})[id] || id; }).filter(function (id) { return P.items[id]; }));
  else update();
})();
