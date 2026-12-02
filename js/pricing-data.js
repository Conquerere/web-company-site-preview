/* Pricing data for the pricing page + package builder.
   Source of truth: docs/services/SERVICES-CATALOG.md, Section 5 (item_id, list_usd)
   and Section 6 (bundles). Approved by Elijah Roy on 2026-12-01 (t35u, t36u).
   Floors and negotiation limits are internal and intentionally NOT in this file.
   Prices exclude applicable Washington sales tax. */
window.PRICING = {
  currency: "USD",
  items: {
    "WEB-SIMPLE":    { name: "Simple Site",           desc: "1–5 pages, about 7 business days", line: "web", oneTime: 725 },
    "WEB-PLUS":      { name: "Site Plus",             desc: "Up to 10 pages, blog, service pages", line: "web", oneTime: 1695 },
    "WEB-PRO":       { name: "Pro Site",              desc: "Up to 25 pages, booking included", line: "web", oneTime: 3995 },
    "WEB-SHOP":      { name: "Online Store",          desc: "Up to 8 pages + up to 50 products, payments set up", line: "web", oneTime: 3500 },
    "WEB-LOGO":      { name: "Logo & brand kit",      desc: "Colors, fonts, 2 logo concepts", line: "web", oneTime: 350 },
    "WEB-BOOK":      { name: "Online booking",        desc: "Third-party scheduler, set up", line: "web", oneTime: 400 },
    "CARE-LITE":     { name: "Care Lite",             desc: "Hosting, SSL, backups, updates, uptime checks", line: "web", monthly: 39 },
    "WEB-CARE":      { name: "Care plan",             desc: "Everything in Care Lite + 3 small edits/mo", line: "web", monthly: 79 },
    "WEB-CARE-PLUS": { name: "Care plan Plus",        desc: "Unlimited small edits, 2 GBP posts/mo, traffic summary", line: "web", monthly: 149 },
    "SEO-SETUP":     { name: "SEO setup",             desc: "GBP setup/cleanup, Analytics, Search Console, citations", line: "seo", oneTime: 300 },
    "SEO-NATIONAL-SETUP": { name: "National Reach setup", desc: "National keyword research, technical SEO audit, 90-day content plan", line: "seo", oneTime: 995 },
    "SEO-BASICS":    { name: "Local Basics",          desc: "Local SEO foundation, no new pages, 10 tracked keywords", line: "seo", monthly: 345 },
    "SEO-GROW":      { name: "Local Growth",          desc: "2 new pages/mo, local links, 25 keywords, monthly call", line: "seo", monthly: 795 },
    "SEO-DOM":       { name: "Local Dominate",        desc: "4 new pages/mo, 50 keywords, competitor monitoring", line: "seo", monthly: 1495 },
    "SEO-NATIONAL":  { name: "National Reach",        desc: "US nationwide keywords, content at scale, digital PR, technical SEO", line: "seo", monthly: 2995 },
    "QR-KIT-S":      { name: "Review Starter Kit",    desc: "QR setup + 1 counter stand + 10 NFC/QR cards", line: "qr", oneTime: 249 },
    "QR-KIT-C":      { name: "Review Counter Kit",    desc: "QR setup + 3 stands + 25 cards + 25 stickers", line: "qr", oneTime: 499 },
    "QR-MGMT-ESS":   { name: "Review mgmt Essentials", desc: "Monitoring, alerts, up to 10 drafted replies/mo", line: "qr", monthly: 59 },
    "QR-MGMT-PLUS":  { name: "Review mgmt Plus",      desc: "Every review answered, request campaigns", line: "qr", monthly: 129 }
  },
  // Builder groups. type "one" = pick one (radio), "many" = add-ons (checkboxes)
  groups: [
    { line: "web", title: "Website", note: "one-time build", parts: [
      { label: "Build", type: "one", name: "web-build", items: ["WEB-SIMPLE", "WEB-PLUS", "WEB-PRO", "WEB-SHOP"] },
      { label: "Add-ons", type: "many", name: "web-addon", items: ["WEB-LOGO", "WEB-BOOK"] },
      { label: "Care plan", type: "one", name: "web-care", items: ["CARE-LITE", "WEB-CARE", "WEB-CARE-PLUS"] }
    ]},
    { line: "seo", title: "SEO", note: "monthly subscription", parts: [
      { label: "Plan", type: "one", name: "seo-plan", items: ["SEO-BASICS", "SEO-GROW", "SEO-DOM", "SEO-NATIONAL"],
        autoAdd: "SEO-SETUP", autoAddByItem: { "SEO-NATIONAL": "SEO-NATIONAL-SETUP" } }
    ]},
    { line: "qr", title: "Google review QR", note: "kit + optional management", parts: [
      { label: "Kit", type: "one", name: "qr-kit", items: ["QR-KIT-S", "QR-KIT-C"] },
      { label: "Management", type: "one", name: "qr-mgmt", items: ["QR-MGMT-ESS", "QR-MGMT-PLUS"] }
    ]}
  ],
  // Section 6 bundles (12-month term). The matching SEO setup is waived inside every bundle.
  bundles: [
    { id: "BUNDLE-LAUNCH",   name: "Launch",   oneTime: 925,  monthly: 393,
      items: ["WEB-SIMPLE", "QR-KIT-S", "CARE-LITE", "SEO-BASICS", "QR-MGMT-ESS"] },
    { id: "BUNDLE-GROW",     name: "Grow",     oneTime: 2049, monthly: 865,
      items: ["WEB-PLUS", "QR-KIT-C", "WEB-CARE", "SEO-GROW", "QR-MGMT-PLUS"] },
    { id: "BUNDLE-DOMINATE", name: "Dominate", oneTime: 4499, monthly: 1464,
      items: ["WEB-PRO", "WEB-LOGO", "QR-KIT-C", "WEB-CARE-PLUS", "SEO-DOM", "QR-MGMT-PLUS"] },
    { id: "BUNDLE-STOREFRONT", name: "Storefront", oneTime: 3599, monthly: 494,
      items: ["WEB-SHOP", "QR-KIT-S", "WEB-CARE-PLUS", "SEO-BASICS", "QR-MGMT-ESS"] },
    { id: "BUNDLE-EXPAND",  name: "Expand",   oneTime: 4499, monthly: 2703,
      items: ["WEB-PRO", "WEB-LOGO", "QR-KIT-C", "WEB-CARE-PLUS", "SEO-NATIONAL", "QR-MGMT-PLUS"] }
  ],
  // Mix & match: any 2 service lines on a 12-month term = 5% off the monthly items
  mixMatch: { lines: 2, monthlyPct: 0.05 }
};
