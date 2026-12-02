/* Pricing data for the pricing page + package builder.
   Source of truth: docs/services/SERVICES-CATALOG.md, Section 5 (item_id, list_usd)
   and Section 6 (bundles). Approved by Elijah Roy on 2026-12-01 (t35u, t36u); restructured per t38u (two one-time sites; bigger builds and care rolled into SEO & Maintenance).
   Floors and negotiation limits are internal and intentionally NOT in this file.
   Prices exclude applicable Washington sales tax. */
window.PRICING = {
  currency: "USD",
  items: {
    "WEB-BASIC":     { name: "Basic Site",            desc: "1–5 pages, about 7 business days", line: "web", oneTime: 725 },
    "WEB-PLUS":      { name: "Plus Site",             desc: "Up to 10 pages, blog, service pages", line: "web", oneTime: 1695 },
    "WEB-LOGO":      { name: "Logo & brand kit",      desc: "Colors, fonts, 2 logo concepts", line: "web", oneTime: 350 },
    "WEB-BOOK":      { name: "Online booking",        desc: "Third-party scheduler, set up", line: "web", oneTime: 400 },
    "CARE-LITE":     { name: "Care Lite",             desc: "Hosting, SSL, backups, updates, uptime checks", line: "web", careFor: "site-only", monthly: 39 },
    "WEB-CARE":      { name: "Care plan",             desc: "Everything in Care Lite + 3 small edits/mo", line: "web", careFor: "site-only", monthly: 79 },
    "WEB-CARE-PLUS": { name: "Care plan Plus",        desc: "Unlimited small edits, 2 GBP posts/mo, traffic summary", line: "web", careFor: "site-only", monthly: 149 },
    "SEO-SETUP":     { name: "SEO setup",             desc: "GBP setup/cleanup, Analytics, Search Console, citations", line: "seo", oneTime: 300 },
    "SEO-NATIONAL-SETUP": { name: "National Reach setup", desc: "National keyword research, technical SEO audit, 90-day content plan", line: "seo", oneTime: 995 },
    "SEO-BASICS":    { name: "Local Basics",          desc: "Care Lite included, local SEO foundation, 10 tracked keywords (bring a site or add Basic/Plus)", line: "seo", careIncluded: "Care Lite", monthly: 345 },
    "SEO-GROW":      { name: "Local Growth",          desc: "Care plan included, site up to 25 pages with booking built in, 2 new pages/mo, 25 keywords", line: "seo", careIncluded: "Care plan", siteIncluded: "Site up to 25 pages with booking", monthly: 795 },
    "SEO-DOM":       { name: "Local Dominate",        desc: "Care plan Plus included, site + online store (50 products) built in, 4 new pages/mo, 50 keywords", line: "seo", careIncluded: "Care plan Plus", siteIncluded: "Site up to 25 pages, booking and online store (50 products)", monthly: 1495 },
    "SEO-NATIONAL":  { name: "National Reach",        desc: "Care plan Plus included, advanced custom build, US nationwide keywords, digital PR", line: "seo", careIncluded: "Care plan Plus", siteIncluded: "Advanced custom site or store, scoped in writing", monthly: 2995 },
    "QR-KIT-S":      { name: "Review Starter Kit",    desc: "QR setup + 1 counter stand + 10 NFC/QR cards", line: "qr", oneTime: 249 },
    "QR-KIT-C":      { name: "Review Counter Kit",    desc: "QR setup + 3 stands + 25 cards + 25 stickers", line: "qr", oneTime: 499 },
    "QR-MGMT-ESS":   { name: "Review mgmt Essentials", desc: "Monitoring, alerts, up to 10 drafted replies/mo", line: "qr", monthly: 59 },
    "QR-MGMT-PLUS":  { name: "Review mgmt Plus",      desc: "Every review answered, request campaigns", line: "qr", monthly: 129 }
  },
  // Builder groups. type "one" = pick one (radio), "many" = add-ons (checkboxes)
  groups: [
    { line: "web", title: "Website", note: "one-time build", parts: [
      { label: "Build", type: "one", name: "web-build", items: ["WEB-BASIC", "WEB-PLUS"] },
      { label: "Add-ons", type: "many", name: "web-addon", items: ["WEB-LOGO", "WEB-BOOK"] },
      { label: "Care plan (site only, included with any SEO & Maintenance plan)", type: "one", name: "web-care", items: ["CARE-LITE", "WEB-CARE", "WEB-CARE-PLUS"] }
    ]},
    { line: "seo", title: "SEO & Maintenance", note: "monthly subscription", parts: [
      { label: "Plan", type: "one", name: "seo-plan", items: ["SEO-BASICS", "SEO-GROW", "SEO-DOM", "SEO-NATIONAL"],
        autoAdd: "SEO-SETUP", autoAddByItem: { "SEO-NATIONAL": "SEO-NATIONAL-SETUP" } }
    ]},
    { line: "qr", title: "Google review QR", note: "kit + optional management", parts: [
      { label: "Kit", type: "one", name: "qr-kit", items: ["QR-KIT-S", "QR-KIT-C"] },
      { label: "Management", type: "one", name: "qr-mgmt", items: ["QR-MGMT-ESS", "QR-MGMT-PLUS"] }
    ]}
  ],
  // Section 6 bundles (12-month term). SEO setup is waived inside every bundle.
  // Care is included in every SEO & Maintenance plan; Grow, Dominate and Expand
  // also include their site build (so no separate site item appears in them).
  bundles: [
    { id: "BUNDLE-LAUNCH",   name: "Launch",   oneTime: 925,  monthly: 358,
      items: ["WEB-BASIC", "QR-KIT-S", "SEO-BASICS", "QR-MGMT-ESS"] },
    { id: "BUNDLE-GROW",     name: "Grow",     oneTime: 475,  monthly: 797,
      items: ["QR-KIT-C", "SEO-GROW", "QR-MGMT-PLUS"] },
    { id: "BUNDLE-DOMINATE", name: "Dominate", oneTime: 805,  monthly: 1341,
      items: ["WEB-LOGO", "QR-KIT-C", "SEO-DOM", "QR-MGMT-PLUS"] },
    { id: "BUNDLE-EXPAND",  name: "Expand",   oneTime: 805,  monthly: 2580,
      items: ["WEB-LOGO", "QR-KIT-C", "SEO-NATIONAL", "QR-MGMT-PLUS"] }
  ],
  // Mix & match: any 2 service lines on a 12-month term = 5% off the monthly items
  mixMatch: { lines: 2, monthlyPct: 0.05 }
};
