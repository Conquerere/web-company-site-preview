/* Pricing data for the pricing page + package builder.
   Source of truth: docs/services/SERVICES-CATALOG.md, Section 5 (item_id, list_usd)
   and Section 6 (bundles). Approved by Elijah Roy on 2026-12-01 (t35u, t36u);
   structure per t41u: three one-time launch tiers (Basic, Plus, Pro) and bundles
   that pair a launch with an SEO & Maintenance plan. Monthly plans are not sold
   alone on the page; they appear inside bundles.
   Floors and negotiation limits are intentionally NOT in this file.
   Prices exclude applicable Washington sales tax. */
window.PRICING = {
  currency: "USD",
  items: {
    "WEB-BASIC":     { name: "Basic Site",            desc: "1–5 pages, about 7 business days", line: "web", oneTime: 1000 },
    "WEB-PLUS":      { name: "Plus Site",             desc: "Up to 10 pages, blog, service pages", line: "web", oneTime: 1995 },
    "WEB-PRO":       { name: "Pro Site",              desc: "Up to 25 pages, booking included, store optional", line: "web", oneTime: 4495 },
    "WEB-LOGO":      { name: "Logo & brand kit",      desc: "Colors, fonts, 2 logo concepts", line: "web", oneTime: 350 },
    "WEB-STORE":     { name: "Online store add-on",   desc: "Pro Site only: up to 50 products, payments, shipping and tax", line: "web", oneTime: 1000 },
    "WEB-BOOK":      { name: "Online booking",        desc: "Third-party scheduler, set up (included in Pro Site)", line: "web", oneTime: 400 },
    "CARE-LITE":     { name: "Care Lite",             desc: "Hosting, SSL, backups, updates, uptime checks", line: "web", careFor: "site-only", monthly: 39 },
    "WEB-CARE":      { name: "Care plan",             desc: "Everything in Care Lite + 3 small edits/mo", line: "web", careFor: "site-only", monthly: 79 },
    "WEB-CARE-PLUS": { name: "Care plan Plus",        desc: "Unlimited small edits, 2 GBP posts/mo, traffic summary", line: "web", careFor: "site-only", monthly: 149 },
    "SEO-SETUP":     { name: "SEO setup",             desc: "GBP setup/cleanup, Analytics, Search Console, citations", line: "seo", oneTime: 300 },
    "SEO-NATIONAL-SETUP": { name: "National Reach setup", desc: "National keyword research, technical SEO audit, 90-day content plan", line: "seo", oneTime: 995 },
    "SEO-BASICS":    { name: "Local Basics",          desc: "Care Lite included, local SEO foundation, 10 tracked keywords", line: "seo", careIncluded: "Care Lite", monthly: 345 },
    "SEO-GROW":      { name: "Local Growth",          desc: "Care plan included, 2 new pages/mo, local links, 25 keywords, monthly call", line: "seo", careIncluded: "Care plan", monthly: 795 },
    "SEO-DOM":       { name: "Local Dominate",        desc: "Care plan Plus included, 4 new pages/mo, 50 keywords, competitor monitoring", line: "seo", careIncluded: "Care plan Plus", monthly: 1495 },
    "SEO-NATIONAL":  { name: "National Reach",        desc: "Care plan Plus included, US nationwide keywords, content at scale, digital PR", line: "seo", careIncluded: "Care plan Plus", monthly: 2995 },
    "QR-KIT-S":      { name: "Review Starter Kit",    desc: "QR setup + 1 counter stand + 10 NFC/QR cards", line: "qr", oneTime: 249 },
    "QR-KIT-C":      { name: "Review Counter Kit",    desc: "QR setup + 3 stands + 25 cards + 25 stickers", line: "qr", oneTime: 499 },
    "QR-MGMT-ESS":   { name: "Review mgmt Essentials", desc: "Monitoring, alerts, up to 10 drafted replies/mo", line: "qr", monthly: 59 },
    "QR-MGMT-PLUS":  { name: "Review mgmt Plus",      desc: "Every review answered, request campaigns", line: "qr", monthly: 129 }
  },
  // Builder groups. type "one" = pick one (radio), "many" = add-ons (checkboxes)
  groups: [
    { line: "web", title: "Launch", note: "one-time site", parts: [
      { label: "Launch tier", type: "one", name: "web-build", items: ["WEB-BASIC", "WEB-PLUS", "WEB-PRO"] },
      { label: "Add-ons", type: "many", name: "web-addon", items: ["WEB-LOGO", "WEB-BOOK", "WEB-STORE"] },
      { label: "Site care (site only, included with any SEO & Maintenance plan)", type: "one", name: "web-care", items: ["CARE-LITE", "WEB-CARE", "WEB-CARE-PLUS"] }
    ]},
    { line: "seo", title: "SEO & Maintenance", note: "monthly, sold with a launch", parts: [
      { label: "Plan", type: "one", name: "seo-plan", items: ["SEO-BASICS", "SEO-GROW", "SEO-DOM", "SEO-NATIONAL"],
        autoAdd: "SEO-SETUP", autoAddByItem: { "SEO-NATIONAL": "SEO-NATIONAL-SETUP" } }
    ]},
    { line: "qr", title: "Google review QR", note: "kit + optional management", parts: [
      { label: "Kit", type: "one", name: "qr-kit", items: ["QR-KIT-S", "QR-KIT-C"] },
      { label: "Management", type: "one", name: "qr-mgmt", items: ["QR-MGMT-ESS", "QR-MGMT-PLUS"] }
    ]}
  ],
  // Section 6 bundles (12-month term): a launch tier + an SEO & Maintenance plan.
  // SEO setup is waived inside every bundle. Care is included in every plan.
  // One-time = launch price less about 5% (to the nearest $5); monthly = plan price less 7/8/10/10%.
  // Review QR kits and management are add-ons, priced at list on top of a bundle.
  bundles: [
    { id: "BUNDLE-START",     name: "Start",    oneTime: 950,  monthly: 321,  items: ["WEB-BASIC", "SEO-BASICS"] },
    { id: "BUNDLE-GROW",      name: "Grow",     oneTime: 1895, monthly: 731,  items: ["WEB-PLUS", "SEO-GROW"] },
    { id: "BUNDLE-DOMINATE",  name: "Dominate", oneTime: 4270, monthly: 1346, items: ["WEB-PRO", "SEO-DOM"] },
    { id: "BUNDLE-NATIONAL",  name: "National", oneTime: 4270, monthly: 2696, items: ["WEB-PRO", "SEO-NATIONAL"] }
  ],
  // Mix & match: any 2 service lines on a 12-month term = 5% off the monthly items
  mixMatch: { lines: 2, monthlyPct: 0.05 }
};
