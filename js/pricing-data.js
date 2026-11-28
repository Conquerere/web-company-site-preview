/* DRAFT pricing data for the pricing page + package builder.
   Source of truth: docs/services/SERVICES-CATALOG.md, Section 5 (item_id, list_usd)
   and Section 6 (bundles). ALL PRICES ARE DRAFT pending Elijah's approval.
   Floors and negotiation limits are internal and intentionally NOT in this file.
   Prices exclude applicable Washington sales tax. */
window.PRICING = {
  currency: "USD",
  items: {
    "WEB-START":     { name: "Starter website",       desc: "Up to 5 pages", line: "web", oneTime: 1500 },
    "WEB-BIZ":       { name: "Business website",      desc: "Up to 10 pages, blog, service pages", line: "web", oneTime: 3200 },
    "WEB-PRO":       { name: "Pro website",           desc: "Up to 20 pages, 5 pages of copywriting", line: "web", oneTime: 5500 },
    "WEB-LOGO":      { name: "Logo & brand kit",      desc: "Colors, fonts, 2 logo concepts", line: "web", oneTime: 350 },
    "WEB-BOOK":      { name: "Online booking",        desc: "Third-party scheduler, set up", line: "web", oneTime: 400 },
    "WEB-ECOM":      { name: "Online store",          desc: "Up to 25 products, payments set up", line: "web", oneTime: 1200 },
    "WEB-CARE":      { name: "Care plan",             desc: "Hosting, SSL, backups, updates, 30 min edits/mo", line: "web", monthly: 79 },
    "WEB-CARE-PLUS": { name: "Care plan Plus",        desc: "Everything in Care + 2 hrs edits/mo + traffic summary", line: "web", monthly: 149 },
    "SEO-SETUP":     { name: "SEO setup",             desc: "GBP setup/cleanup, Analytics, Search Console, citations", line: "seo", oneTime: 350 },
    "SEO-FOUND":     { name: "SEO Foundation",        desc: "Local SEO basics, 1 new page/mo, 10 tracked keywords", line: "seo", monthly: 495 },
    "SEO-GROW":      { name: "SEO Growth",            desc: "2 new pages/mo, local links, 25 keywords, monthly call", line: "seo", monthly: 895 },
    "SEO-DOM":       { name: "SEO Dominate",          desc: "4 new pages/mo, 50 keywords, competitor monitoring", line: "seo", monthly: 1495 },
    "QR-KIT-S":      { name: "Review Starter Kit",    desc: "QR setup + 1 counter stand + 10 NFC/QR cards", line: "qr", oneTime: 249 },
    "QR-KIT-C":      { name: "Review Counter Kit",    desc: "QR setup + 3 stands + 25 cards + 25 stickers", line: "qr", oneTime: 499 },
    "QR-MGMT-ESS":   { name: "Review mgmt Essentials", desc: "Monitoring, alerts, up to 10 drafted replies/mo", line: "qr", monthly: 59 },
    "QR-MGMT-PLUS":  { name: "Review mgmt Plus",      desc: "Every review answered, request campaigns", line: "qr", monthly: 129 }
  },
  // Builder groups. type "one" = pick one (radio), "many" = add-ons (checkboxes)
  groups: [
    { line: "web", title: "Website", note: "one-time build", parts: [
      { label: "Build", type: "one", name: "web-build", items: ["WEB-START", "WEB-BIZ", "WEB-PRO"] },
      { label: "Add-ons", type: "many", name: "web-addon", items: ["WEB-LOGO", "WEB-BOOK", "WEB-ECOM"] },
      { label: "Care plan", type: "one", name: "web-care", items: ["WEB-CARE", "WEB-CARE-PLUS"] }
    ]},
    { line: "seo", title: "SEO", note: "monthly subscription", parts: [
      { label: "Plan", type: "one", name: "seo-plan", items: ["SEO-FOUND", "SEO-GROW", "SEO-DOM"], autoAdd: "SEO-SETUP" }
    ]},
    { line: "qr", title: "Google review QR", note: "kit + optional management", parts: [
      { label: "Kit", type: "one", name: "qr-kit", items: ["QR-KIT-S", "QR-KIT-C"] },
      { label: "Management", type: "one", name: "qr-mgmt", items: ["QR-MGMT-ESS", "QR-MGMT-PLUS"] }
    ]}
  ],
  // Section 6 bundles (12-month term). SEO setup is waived inside every bundle.
  bundles: [
    { id: "BUNDLE-LAUNCH",   name: "Launch",   oneTime: 1699, monthly: 569,
      items: ["WEB-START", "QR-KIT-S", "WEB-CARE", "SEO-FOUND", "QR-MGMT-ESS"] },
    { id: "BUNDLE-GROW",     name: "Grow",     oneTime: 3399, monthly: 949,
      items: ["WEB-BIZ", "QR-KIT-C", "WEB-CARE", "SEO-GROW", "QR-MGMT-PLUS"] },
    { id: "BUNDLE-DOMINATE", name: "Dominate", oneTime: 5799, monthly: 1449,
      items: ["WEB-PRO", "WEB-LOGO", "WEB-BOOK", "QR-KIT-C", "WEB-CARE-PLUS", "SEO-DOM", "QR-MGMT-PLUS"] }
  ],
  // Mix & match: any 2 service lines on a 12-month term = 5% off the monthly items
  mixMatch: { lines: 2, monthlyPct: 0.05 }
};
