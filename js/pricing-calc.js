/* Pure pricing math for the package builder (no DOM). Used by js/pricing.js and
   scripts/test_builder.js. Rules (docs/services/SERVICES-CATALOG.md §6):
   - A selection that contains a named bundle is priced as bundle + extras at
     list. SEO setup stays waived. No combo discount on top.
   - Every SEO & Maintenance plan includes its care plan, so standalone care
     items are dropped from the price when an SEO plan is selected. Online
     Online booking is a $400 add-on for the Basic Site and is included in
     the Pro Site, so it is dropped from the price when Pro is selected.
   - Otherwise, a local SEO plan adds SEO setup at list; National Reach adds National Reach setup at list.
   - 2+ service lines on a 12-month term -> 5% off monthly items only
     (rounded on the monthly total). Does not stack with a named bundle.
   - Annual prepay (opts.prepay) is 10% off monthly in total, combo included.
   Floors and negotiation limits are internal and never used here. */
(function (root) {
  'use strict';
  function containedBundles(P, ids) {
    return P.bundles.filter(function (b) {
      return b.items.every(function (x) { return ids.indexOf(x) !== -1; });
    });
  }
  function quote(P, ids, opts) {
    opts = opts || {};
    // Items already covered by the selection cost nothing extra.
    var hasPlan = ids.some(function (id) { return P.items[id] && P.items[id].careIncluded; });
    var hasPro = ids.indexOf('WEB-PRO') !== -1;
    var included = [], warn = '';
    ids = ids.filter(function (id) {
      var it = P.items[id]; if (!it) return true;
      var drop = (hasPlan && it.careFor === 'site-only') || (hasPro && id === 'WEB-BOOK');
      if (drop) included.push(it.name);
      return !drop;
    });
    if (ids.indexOf('WEB-STORE') !== -1 && !hasPro) warn = 'The online store is an add-on to the Pro Site; Elijah will quote it separately for other sites.';
    var once = 0, monthly = 0, lines = {}, names = [];
    ids.forEach(function (id) {
      var it = P.items[id]; if (!it) return;
      once += it.oneTime || 0; monthly += it.monthly || 0; lines[it.line] = true; names.push(it.name);
    });
    var setupId = null;
    if (ids.indexOf('SEO-NATIONAL') !== -1) setupId = 'SEO-NATIONAL-SETUP';
    else if (ids.some(function (id) { return id === 'SEO-BASICS' || id === 'SEO-GROW' || id === 'SEO-DOM'; })) setupId = 'SEO-SETUP';
    var hasSeo = !!setupId;
    var setup = hasSeo ? P.items[setupId].oneTime : 0;
    var nLines = Object.keys(lines).length;
    var listOnce = once + setup, listMonthly = monthly, listYear = listOnce + listMonthly * 12;
    var r = { ids: ids, included: included, warn: warn,  names: names, lines: nLines, listOnce: listOnce, listMonthly: listMonthly, listYear: listYear, deal: '', bundle: null, extras: [] };
    var contained = containedBundles(P, ids);
    if (contained.length) {
      var best = null, bestYear = Infinity;
      contained.forEach(function (b) {
        var extraOnce = 0, extraMonthly = 0, extras = [];
        ids.forEach(function (id) {
          if (b.items.indexOf(id) !== -1) return;
          var it = P.items[id]; if (!it) return;
          extraOnce += it.oneTime || 0; extraMonthly += it.monthly || 0; extras.push(id);
        });
        var y = b.oneTime + extraOnce + (b.monthly + extraMonthly) * 12;
        if (y < bestYear) { bestYear = y; best = { b: b, extraOnce: extraOnce, extraMonthly: extraMonthly, extras: extras }; }
      });
      r.once = best.b.oneTime + best.extraOnce;
      r.monthly = best.b.monthly + best.extraMonthly;
      r.bundle = best.b;
      r.extras = best.extras;
      r.deal = best.extras.length
        ? best.b.name + ' bundle + extras at list (12-month term)'
        : best.b.name + ' bundle (12-month term)';
    } else {
      if (hasSeo) names.push(P.items[setupId].name);
      r.once = listOnce;
      var off = 0;
      if (nLines >= P.mixMatch.lines) off = P.mixMatch.monthlyPct;
      if (opts.prepay) off = 0.10; // 10% total, inclusive of the combo
      r.monthly = listMonthly * (1 - off);
      if (opts.prepay) r.deal = '10% off monthly (annual prepay, 12-month term)';
      else if (off) r.deal = Math.round(off * 100) + '% off monthly (2+ service lines, 12-month term)';
    }
    r.monthly = Math.round(r.monthly);
    r.year = r.once + r.monthly * 12;
    r.save = Math.max(0, listYear - r.year);
    return r;
  }
  function closestBundle(P, ids) {
    var best = null, score = -1;
    P.bundles.forEach(function (b) {
      var s = b.items.filter(function (x) { return ids.indexOf(x) !== -1; }).length;
      if (s > score) { score = s; best = b; }
    });
    return best;
  }
  root.PricingCalc = { quote: quote, closestBundle: closestBundle };
})(typeof window !== 'undefined' ? window : globalThis);
