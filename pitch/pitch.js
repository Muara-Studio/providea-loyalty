/* Providea Loyalty · business-model pitch page (pitch/index.html), 28 Nov 2026.
   Unlisted (noindex, not in the menu or footer). Prices here are a draft for discussion; the live prices stay on harga.html.
   Content: the merged decisions of the PRD section "Perbandingan model bisnis" (28 Nov 2026), business-model parts only.

   CALC is pure and has no DOM: the node test (providea/tools/pitch-check/pricing.test.mjs) loads this file through module.exports.
   - Extras are charged only above the plan quota: brand Rp199.000, outlet Launch 199.000 / Growth 179.000 / Scale 149.000,
     every 5 users Rp99.000, every 10.000 members Rp149.000.
   - WhatsApp: Meta rate + 10% (marketing Rp586,33, utility/auth Rp356,65 per message). Marketing campaigns start at Growth.
   - Setup once (Launch 500.000 / Growth 1.500.000 / Scale 3.000.000), waived on yearly. Yearly = 10 paid months.
   - All prices before PPN 11%.
   Worked example: Scale, 4 brands, 15 outlets = 1.799.000 + 1 × 199.000 + 5 × 149.000 = Rp2.743.000 per month.
   Simulator presets: 20/20/5 = Rp34.955.000 MRR, 40/35/10 = Rp65.415.000 MRR. */
(function () {
  'use strict';

  /* ══════════════ CALC (pure) ══════════════ */
  var PLANS = [
    { k: 'gratis', name: 'Gratis', m: 0, brands: 1, outlets: 1, users: 2, members: 300, pos: 0, setup: 0, xOutlet: 0, extras: false, campaigns: false },
    { k: 'launch', name: 'Launch', m: 399000, brands: 1, outlets: 1, users: 3, members: 3000, pos: 1, setup: 500000, xOutlet: 199000, extras: true, campaigns: false },
    { k: 'growth', name: 'Growth', m: 899000, brands: 1, outlets: 3, users: 10, members: 15000, pos: 3, setup: 1500000, xOutlet: 179000, extras: true, campaigns: true },
    { k: 'scale', name: 'Scale', m: 1799000, brands: 3, outlets: 10, users: 25, members: 75000, pos: 10, setup: 3000000, xOutlet: 149000, extras: true, campaigns: true },
    { k: 'enterprise', name: 'Enterprise', custom: true, campaigns: true }
  ];
  var X = { brand: 199000, userPack: 5, userPrice: 99000, memberPack: 10000, memberPrice: 149000 };
  var WA = { mkt: 586.33, util: 356.65, fee: 0.1 };
  var PPN = 0.11, PAID_MONTHS = 10;
  /* add-on per plan: 'add' = can be added, 'inc' = already in the plan, missing = not offered */
  var ADDONS = [
    { k: 'analytics', name: 'Advanced Analytics', m: 199000, plans: { launch: 'add', growth: 'add', scale: 'inc', enterprise: 'inc' } },
    { k: 'mktauto', name: 'Marketing Automation', m: 299000, plans: { growth: 'add', scale: 'inc', enterprise: 'inc' } },
    { k: 'waauto', name: 'WhatsApp Automation', m: 199000, usage: true, plans: { growth: 'add', scale: 'add', enterprise: 'inc' } },
    { k: 'cross', name: 'Cross-Brand Loyalty', m: 299000, plans: { scale: 'add', enterprise: 'inc' } },
    { k: 'api', name: 'Custom API', m: 299000, plans: { launch: 'add', growth: 'add', scale: 'inc', enterprise: 'inc' } }
  ];
  var PRESETS = { konservatif: { launch: 20, growth: 20, scale: 5 }, agresif: { launch: 40, growth: 35, scale: 10 } };

  function plan(k) { for (var i = 0; i < PLANS.length; i++) if (PLANS[i].k === k) return PLANS[i]; return null; }
  function int(v) { v = Math.floor(+v || 0); return v > 0 ? v : 0; }
  function addonStatus(a, pk, brands) {
    var s = (typeof a === 'string' ? ADDONS.filter(function (x) { return x.k === a; })[0] : a).plans[pk] || 'no';
    if ((a.k || a) === 'cross' && s === 'add' && brands < 2) return 'need2';
    return s;
  }
  function waCost(n, rate) { return Math.round(int(n) * rate * (1 + WA.fee)); }

  /* q = { plan, bill: 'm'|'y', brands, outlets, users, members, addons: [keys], waMkt, waUtil } */
  function quote(q) {
    var p = plan(q.plan);
    if (!p) return null;
    if (p.custom) return { plan: p, custom: true };
    var bill = q.bill === 'y' ? 'y' : 'm';
    var brands = Math.max(1, int(q.brands)), outlets = Math.max(1, int(q.outlets)), users = int(q.users), members = int(q.members);
    var ob = Math.max(0, brands - p.brands), oo = Math.max(0, outlets - p.outlets), ou = Math.max(0, users - p.users), om = Math.max(0, members - p.members);
    var lines = [{ k: 'plan', amt: p.m }], over = [];
    if (!p.extras) {
      if (ob) over.push('brands'); if (oo) over.push('outlets'); if (ou) over.push('users'); if (om) over.push('members');
    } else {
      if (ob) lines.push({ k: 'brands', n: ob, unit: X.brand, amt: ob * X.brand });
      if (oo) lines.push({ k: 'outlets', n: oo, unit: p.xOutlet, amt: oo * p.xOutlet });
      var up = Math.ceil(ou / X.userPack); if (up) lines.push({ k: 'users', n: up, over: ou, unit: X.userPrice, amt: up * X.userPrice });
      var mp = Math.ceil(om / X.memberPack); if (mp) lines.push({ k: 'members', n: mp, over: om, unit: X.memberPrice, amt: mp * X.memberPrice });
    }
    var sel = q.addons || [];
    ADDONS.forEach(function (a) { if (sel.indexOf(a.k) >= 0 && addonStatus(a, p.k, brands) === 'add') lines.push({ k: 'addon', addon: a.k, name: a.name, amt: a.m }); });
    var recurring = lines.reduce(function (s, l) { return s + l.amt; }, 0);
    var waM = p.campaigns ? waCost(q.waMkt, WA.mkt) : 0, waU = waCost(q.waUtil, WA.util), usage = waM + waU;
    var monthly = recurring + usage, yearRecurring = recurring * PAID_MONTHS, yearUsage = usage * 12, yearly = yearRecurring + yearUsage;
    var setup = bill === 'y' ? 0 : p.setup, period = bill === 'y' ? yearly : monthly;
    return {
      plan: p, bill: bill, lines: lines, over: over, recurring: recurring, waM: waM, waU: waU, usage: usage,
      monthly: monthly, yearRecurring: yearRecurring, yearUsage: yearUsage, yearly: yearly, yearSaving: recurring * (12 - PAID_MONTHS),
      setup: setup, waived: bill === 'y' ? p.setup : 0, period: period, ppn: Math.round(period * PPN), firstInvoice: period + setup,
      counts: { brands: brands, outlets: outlets, users: users, members: members, waMkt: int(q.waMkt), waUtil: int(q.waUtil) }
    };
  }
  /* a bigger plan that costs the same or less for the same needs (or, over the Gratis limits, the cheapest paid plan) */
  function better(q) {
    var cur = quote(q); if (!cur || cur.custom) return null;
    var ci = PLANS.indexOf(cur.plan), best = null;
    PLANS.forEach(function (p, i) {
      if (i <= ci || !p.extras) return;
      var r = quote(Object.assign({}, q, { plan: p.k }));
      if (cur.over.length ? true : r.recurring <= cur.recurring) { if (!best || r.recurring < best.recurring) best = r; }
    });
    return best ? { plan: best.plan, recurring: best.recurring, diff: cur.recurring - best.recurring } : null;
  }
  function mrr(c) { return int(c.launch) * plan('launch').m + int(c.growth) * plan('growth').m + int(c.scale) * plan('scale').m; }

  var CALC = { PLANS: PLANS, ADDONS: ADDONS, X: X, WA: WA, PPN: PPN, PAID_MONTHS: PAID_MONTHS, PRESETS: PRESETS, plan: plan, addonStatus: addonStatus, quote: quote, better: better, mrr: mrr };
  if (typeof module === 'object' && module.exports) module.exports = CALC;
  if (typeof window === 'undefined' || typeof document === 'undefined' || !window.PL) return;
  window.PLPitch = CALC;


  /* ══════════════ PAGE: a Notion-style document (Thomas, 28 Nov: "nantinya seperti notion") ══════════════
     Shell: left page tree (drawer on phones and tablets) · own top strip (breadcrumb, ID | EN, theme) · cover, page icon,
     title, properties, callout · blocks (headings with anchor links, paragraphs, lists, callouts, toggles, dividers,
     database tables, embedded tools) · mini table of contents on the right from 1280 px. */
  var P = window.PL, T = P.T, esc = P.esc, rp = P.rp, num = P.num;
  var app = document.getElementById('app');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var phone = matchMedia('(max-width: 767px)');
  var dec2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function rpd(n) { return 'Rp' + dec2.format(n); }
  /* a count with its unit: Indonesian has no plural, English does */
  var UNITS = { merek: ['brand', 'brands'], outlet: ['outlet', 'outlets'], user: ['user', 'users'], member: ['member', 'members'], 'konektor POS': ['POS connector', 'POS connectors'], klien: ['client', 'clients'], pesan: ['message', 'messages'], struk: ['receipt', 'receipts'] };
  function qty(n, w) { var u = UNITS[w]; return num(n) + ' ' + (P.lang() === 'en' && u ? u[n === 1 ? 0 : 1] : w); }

  /* Tabler outline icons this page adds (MIT, tabler.io) */
  Object.assign(window.ICONS, {
    building: '<path d="M3 21l18 0"/><path d="M9 8l1 0"/><path d="M9 12l1 0"/><path d="M9 16l1 0"/><path d="M14 8l1 0"/><path d="M14 12l1 0"/><path d="M14 16l1 0"/><path d="M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16"/>',
    buildings: '<path d="M4 21v-15c0 -1 1 -2 2 -2h5c1 0 2 1 2 2v15"/><path d="M16 8h2c1 0 2 1 2 2v11"/><path d="M3 21h18"/><path d="M10 12v.01"/><path d="M10 16v.01"/><path d="M10 8v.01"/><path d="M7 12v.01"/><path d="M7 16v.01"/><path d="M7 8v.01"/><path d="M17 12v.01"/><path d="M17 16v.01"/>',
    sitemap: '<path d="M3 17a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l0 -2"/><path d="M15 17a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l0 -2"/><path d="M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l0 -2"/><path d="M6 15v-1a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v1"/><path d="M12 9l0 3"/>',
    'eye-off': '<path d="M10.585 10.587a2 2 0 0 0 2.829 2.828"/><path d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87"/><path d="M3 3l18 18"/>',
    calculator: '<path d="M4 5a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -14"/><path d="M8 8a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1l0 -1"/><path d="M8 14l0 .01"/><path d="M12 14l0 .01"/><path d="M16 14l0 .01"/><path d="M8 17l0 .01"/><path d="M12 17l0 .01"/><path d="M16 17l0 .01"/>',
    puzzle: '<path d="M4 7h3a1 1 0 0 0 1 -1v-1a2 2 0 0 1 4 0v1a1 1 0 0 0 1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 1 0 4h-1a1 1 0 0 0 -1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-1a2 2 0 0 0 -4 0v1a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1h1a2 2 0 0 0 0 -4h-1a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1"/>',
    rocket: '<path d="M4 13a8 8 0 0 1 7 7a6 6 0 0 0 3 -5a9 9 0 0 0 6 -8a3 3 0 0 0 -3 -3a9 9 0 0 0 -8 6a6 6 0 0 0 -5 3"/><path d="M7 14a6 6 0 0 0 -3 6a6 6 0 0 0 6 -3"/><path d="M14 9a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/>',
    'file-invoice': '<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2"/><path d="M9 7l1 0"/><path d="M9 13l6 0"/><path d="M13 17l2 0"/>',
    headset: '<path d="M4 14v-3a8 8 0 1 1 16 0v3"/><path d="M18 19c0 1.657 -2.686 3 -6 3"/><path d="M4 14a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-3"/><path d="M15 14a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-3"/>',
    'user-shield': '<path d="M6 21v-2a4 4 0 0 1 4 -4h2"/><path d="M22 16c0 4 -2.5 6 -3.5 6s-3.5 -2 -3.5 -6c1 0 2.5 -.5 3.5 -1.5c1 1 2.5 1.5 3.5 1.5"/><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/>',
    'stack-2': '<path d="M12 4l-8 4l8 4l8 -4l-8 -4"/><path d="M4 12l8 4l8 -4"/><path d="M4 16l8 4l8 -4"/>',
    'receipt-refund': '<path d="M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2l-3 2"/><path d="M15 14v-2a2 2 0 0 0 -2 -2h-4l2 -2m0 4l-2 -2"/>',
    repeat: '<path d="M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3"/><path d="M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3"/>',
    'calendar-dollar': '<path d="M13 21h-7a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v3"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h12.5"/><path d="M21 15h-2.5a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-2.5"/><path d="M19 21v1m0 -8v1"/>',
    key: '<path d="M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0"/><path d="M15 9h.01"/>',
    packages: '<path d="M7 16.5l-5 -3l5 -3l5 3v5.5l-5 3l0 -5.5"/><path d="M2 13.5v5.5l5 3"/><path d="M7 16.545l5 -3.03"/><path d="M17 16.5l-5 -3l5 -3l5 3v5.5l-5 3l0 -5.5"/><path d="M12 19l5 3"/><path d="M17 16.5l5 -3"/><path d="M12 13.5v-5.5l-5 -3l5 -3l5 3v5.5"/><path d="M7 5.03v5.455"/><path d="M12 8l5 -3"/>',
    flag: '<path d="M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1 -7 0a5 5 0 0 0 -7 0v-9"/><path d="M5 21v-7"/>',
    'presentation-analytics': '<path d="M9 12v-4"/><path d="M15 12v-2"/><path d="M12 12v-1"/><path d="M3 4h18"/><path d="M4 4v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-10"/><path d="M12 16v4"/><path d="M9 20h6"/>',
    'letter-case': '<path d="M14 15.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0"/><path d="M3 19v-10.5a3.5 3.5 0 0 1 7 0v10.5"/><path d="M3 13h7"/><path d="M21 12v7"/>',
    hash: '<path d="M5 9l14 0"/><path d="M5 15l14 0"/><path d="M11 4l-4 16"/><path d="M17 4l-4 16"/>',
    'align-left': '<path d="M4 6l16 0"/><path d="M4 12l10 0"/><path d="M4 18l14 0"/>',
    'circle-chevron-down': '<path d="M15 11l-3 3l-3 -3"/><path d="M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0 -18"/>',
    'square-check': '<path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14"/><path d="M9 12l2 2l4 -4"/>',
    link: '<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>',
    progress: '<path d="M10 20.777a8.942 8.942 0 0 1 -2.48 -.969"/><path d="M14 3.223a9.003 9.003 0 0 1 0 17.554"/><path d="M4.579 17.093a8.961 8.961 0 0 1 -1.227 -2.592"/><path d="M3.124 10.5c.16 -.95 .468 -1.85 .9 -2.675l.169 -.305"/><path d="M6.907 4.579a8.954 8.954 0 0 1 3.093 -1.356"/>',
    'layout-grid': '<path d="M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4"/><path d="M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4"/><path d="M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4"/><path d="M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4"/>',
    table: '<path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14"/><path d="M3 10h18"/><path d="M10 3v18"/>',
    'layout-kanban': '<path d="M4 4l6 0"/><path d="M14 4l6 0"/><path d="M4 10a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l0 -8"/><path d="M14 10a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l0 -2"/>',
    'list-tree': '<path d="M9 6h11"/><path d="M12 12h8"/><path d="M15 18h5"/><path d="M5 6v.01"/><path d="M8 12v.01"/><path d="M11 18v.01"/>',
    'calendar-event': '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12"/><path d="M16 3l0 4"/><path d="M8 3l0 4"/><path d="M4 11l16 0"/><path d="M8 15h2v2h-2l0 -2"/>',
    'user-circle': '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M6.168 18.849a4 4 0 0 1 3.832 -2.849h4a4 4 0 0 1 3.834 2.855"/>'
  });
  /* an icon placed inside an inline SVG diagram */
  function svgIc(n, x, y, s, cls) { return '<svg x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="' + (cls || 'pt-sv-ic') + '" aria-hidden="true">' + (window.ICONS[n] || '') + '</svg>'; }

  /* ── state ── */
  var POOL = ['Cempaka', 'Kemang', 'Blok M', 'Tebet', 'Kelapa Gading', 'Menteng', 'Cikini', 'Pluit', 'Bintaro', 'Serpong', 'Depok', 'Cibubur', 'Rawamangun', 'Sunter', 'Puri', 'Pondok Indah', 'Kuningan', 'Cipete'];
  function tree0() { return [{ name: 'Kamtono', outlets: ['Cempaka', 'Kemang'] }, { name: 'Mendaya Ramen', outlets: ['Blok M', 'Tebet', 'Kelapa Gading'] }]; }
  function calc0() { return { plan: 'scale', bill: 'm', brands: 4, outlets: 15, users: 10, members: 20000, addons: [], waMkt: 0, waUtil: 0 }; }
  var st = {
    tree: tree0(), role: 'owner', rb: 0, ro: '0-0', nextBrand: 3,
    calc: calc0(), bill: 'm', pview: phone.matches ? 'gallery' : 'table', mx: 'growth', state: 'active', tw: { arsitektur: true },
    sim: { launch: 20, growth: 20, scale: 5 },
    pos: { log: [], recs: [], bal: 0, entries: 0, n: 0 }
  };
  var MAX_BRANDS = 6, MAX_OUTLETS = 12;

  /* ── page tree (also the order of the document) ── */
  var TOC = [
    ['ringkasan', 'Ringkasan', 'presentation-analytics'],
    ['struktur', 'Struktur akun', 'sitemap'],
    ['paket', 'Paket', 'packages'],
    ['kalkulator', 'Kalkulator', 'calculator'],
    ['addon', 'Add-on dan pemakaian', 'puzzle'],
    ['pendapatan', 'Sumber pendapatan', 'coins'],
    ['arsitektur', 'Arsitektur', 'stack-2', [['multi-tenant', 'Multi-tenant', 'buildings'], ['integrasi-pos', 'Lapisan integrasi POS', 'plug-connected'], ['entitlement', 'Entitlement', 'key']]],
    ['billing', 'Siklus billing', 'calendar-dollar'],
    ['roadmap', 'Roadmap', 'route'],
    ['simulasi', 'Simulasi pendapatan', 'chart-line'],
    ['kenapa', 'Kenapa Providea Loyalty', 'heart-handshake']
  ];
  function label(id) { var r = ''; TOC.forEach(function (t) { if (t[0] === id) r = t[1]; (t[3] || []).forEach(function (c) { if (c[0] === id) r = c[1]; }); }); return T(r); }

  /* ══ blocks ══ */
  function anchor(id) { return '<a class="nt-anchor" href="#' + id + '" data-pt="anchor" data-v="' + id + '" aria-label="' + esc(T('Salin tautan ke bagian ini')) + '" title="' + esc(T('Salin tautan ke bagian ini')) + '">' + ic('link', 16) + '</a>'; }
  function h1(id) { return '<h2 class="nt-h1" id="' + id + '-h">' + anchor(id) + '<span>' + label(id) + '</span></h2>'; }
  function h2(id, text) { return '<h3 class="nt-h2" id="' + id + '">' + anchor(id) + '<span>' + (text || label(id)) + '</span></h3>'; }
  function para(html, cls) { return '<p class="nt-p' + (cls ? ' ' + cls : '') + '">' + html + '</p>'; }
  function bullets(items, cls) { return '<ul class="nt-ul' + (cls ? ' ' + cls : '') + '">' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function lead(b, rest) { return '<b>' + b + '</b> ' + rest; }
  function callout(kind, icon, html) { return '<div class="nt-callout is-' + kind + '" role="note">' + ic(icon, 20) + '<div>' + html + '</div></div>'; }
  function toggle(title, body) { return '<details class="nt-toggle"><summary>' + ic('chevron-right', 18, 'nt-tg-ic') + '<span>' + title + '</span></summary><div class="nt-toggle-b">' + body + '</div></details>'; }
  function embed(id, caption, body, icon) { return '<figure class="nt-embed nt-wide"' + (id ? ' id="' + id + '-tool"' : '') + '><div class="nt-embed-frame">' + body + '</div><figcaption>' + ic(icon || 'hand-click', 14) + '<span>' + caption + '</span></figcaption></figure>'; }
  function section(id, body) { return '<section class="nt-sec" id="' + id + '" aria-labelledby="' + id + '-h">' + h1(id) + body + '</section>'; }
  /* database block: Notion-style table with a view bar */
  function th(icon, text, attrs) { return '<th scope="col"' + (attrs || '') + '><span class="nt-th">' + ic(icon, 14) + '<span>' + text + '</span></span></th>'; }
  function db(o) {
    return '<div class="nt-db nt-wide' + (o.cls ? ' ' + o.cls : '') + '" id="' + o.id + '"><div class="nt-db-head"><p class="nt-db-title">' + ic(o.icon, 18) + '<span>' + o.title + '</span></p>' +
      '<div class="nt-db-bar">' + (o.views ? '<div class="nt-views" role="tablist" aria-label="' + esc(T('Tampilan')) + '">' + o.views.map(function (v) {
        return '<button type="button" role="tab" aria-selected="' + (o.view === v[0]) + '" data-pt="' + o.viewAct + '" data-v="' + v[0] + '">' + ic(v[2], 15) + '<span>' + T(v[1]) + '</span></button>';
      }).join('') + '</div>' : '<span class="nt-views is-one"><span class="nt-view-on">' + ic('table', 15) + '<span>' + T('Tabel') + '</span></span></span>') +
      (o.tools ? '<div class="nt-db-tools">' + o.tools + '</div>' : '') + '</div></div><div class="nt-db-body">' + o.body + '</div>' + (o.foot ? '<p class="nt-db-foot">' + o.foot + '</p>' : '') + '</div>';
  }
  function billToggle(where) {
    return '<div class="pt-seg pt-bill" role="radiogroup" aria-label="' + T('Periode tagihan') + '" data-where="' + where + '">' +
      [['m', 'Bulanan'], ['y', 'Tahunan']].map(function (b) {
        return '<button type="button" role="radio" aria-checked="' + (st.bill === b[0]) + '" data-pt="bill" data-v="' + b[0] + '">' + T(b[1]) + (b[0] === 'y' ? '<span class="pt-save">' + T('2 bulan gratis') + '</span>' : '') + '</button>';
      }).join('') + '</div>';
  }
  function pname(p) { return T(p.name); }

  /* ══ header: cover, icon, title, properties, callout ══ */
  function pageHead() {
    return '<div class="nt-cover" aria-hidden="true"></div>' +
      '<header class="nt-head" id="top"><div class="nt-icon" aria-hidden="true">' + ic('presentation-analytics', 44) + '</div>' +
      '<h1 class="nt-title">' + T('Model bisnis Providea Loyalty') + '</h1>' +
      '<dl class="nt-props">' +
      '<div><dt>' + ic('progress', 16) + T('Status') + '</dt><dd><span class="tag tag-warning tag-sm"><span class="tag-dot"></span>' + T('Draf untuk diskusi') + '</span></dd></div>' +
      '<div><dt>' + ic('calendar-event', 16) + T('Diperbarui') + '</dt><dd class="num">28 Nov 2026</dd></div>' +
      '<div><dt>' + ic('user-circle', 16) + T('Pemilik') + '</dt><dd><span class="nt-owner"><span class="nt-owner-mark">' + P.mark(12) + '</span>Providea</span></dd></div>' +
      '<div><dt>' + ic('link', 16) + T('Harga resmi') + '</dt><dd><a class="nt-link" href="../harga.html">' + T('Harga') + '</a></dd></div>' +
      '</dl>' +
      callout('warning', 'alert-triangle', T('Usulan model bisnis untuk diskusi. Harga di halaman ini draf dan belum berlaku; harga resmi saat ini ada di {link}.', { link: '<a class="nt-link" href="../harga.html">' + T('Harga') + '</a>' })) +
      '</header>';
  }

  /* ══ 1. summary ══ */
  var FACTS = [
    ['users-group', 'Pasar', 'SMB', 'Merek dengan 1 sampai 20 outlet'],
    ['buildings', 'Model', 'B2B SaaS', 'Dijual ke bisnis, dipakai tim dan member mereka'],
    ['repeat', 'Harga', 'Langganan hybrid', 'Biaya paket, tambahan di atas kuota, dan pemakaian'],
    ['stack-2', 'Kategori', 'Platform CRM & Loyalty', 'Member, poin, kampanye, dan laporan di satu tempat']
  ];
  function secRingkasan() {
    return section('ringkasan',
      '<blockquote class="nt-quote">' + T('Satu platform. Banyak merek. Banyak outlet.') + '</blockquote>' +
      para(T('Satu akun company dengan satu tagihan. Merek dan outlet ditambah sesuai kebutuhan. Member tetap tanpa aplikasi.')) +
      '<ul class="nt-facts">' + FACTS.map(function (f) {
        return '<li><span class="nt-fact-l">' + ic(f[0], 16) + T(f[1]) + '</span><b>' + T(f[2]) + '</b><span class="nt-fact-x">' + T(f[3]) + '</span></li>';
      }).join('') + '</ul>');
  }

  /* ══ 2. account structure (tree tool) ══ */
  var ROLES = [['owner', 'Pemilik', 'user-shield'], ['brand', 'Manajer merek', 'user-check'], ['outlet', 'Manajer outlet', 'building-store']];
  function bname(b) { return b.name || T('Merek {n}', { n: b.n }); }
  function counts() { return { b: st.tree.length, o: st.tree.reduce(function (s, b) { return s + b.outlets.length; }, 0) }; }
  function secStruktur() {
    return section('struktur',
      para(T('Satu company memegang tagihan dan tim. Setiap merek punya program loyalty sendiri. Setiap outlet mencatat transaksi.')) +
      embed('struktur', T('Contoh: 1 company, 2 merek, 5 outlet. Tambah merek atau outlet, lalu lihat sebagai peran lain.'), '<div id="ptTree" class="pt-tree-wrap">' + treeBody() + '</div>') +
      h2('siapa-melihat', T('Siapa melihat apa')) +
      bullets([
        lead(T('Pemilik:'), T('semua merek dan outlet, tim, tagihan, dan laporan company.')),
        lead(T('Manajer merek:'), T('merek sendiri: program, member, kampanye, dan laporan merek.')),
        lead(T('Manajer outlet:'), T('outlet sendiri: transaksi, kasir, dan member yang belanja di sana.'))
      ]) +
      h2('loyalty-per-merek', T('Loyalty per merek')) +
      bullets([
        lead(T('Bawaan:'), T('setiap merek punya program, poin, dan daftar member sendiri.')),
        lead(T('Lintas merek, opsional:'), T('satu ID member dan poin dipakai di beberapa merek, lewat add-on Cross-Brand Loyalty.'))
      ]) +
      callout('info', 'shield-lock', T('Loyalty lintas merek perlu izin member. Tujuan pemakaian data berubah, jadi member harus setuju dulu (UU PDP).')));
  }
  function treeBody() {
    var c = counts(), role = st.role, ro = st.ro.split('-').map(Number), own = role === 'owner';
    var bar = '<div class="pt-tree-bar"><div class="pt-seg pt-roleseg" role="radiogroup" aria-label="' + T('Lihat sebagai') + '">' + ROLES.map(function (r) {
      return '<button type="button" role="radio" aria-checked="' + (role === r[0]) + '" data-pt="role" data-v="' + r[0] + '">' + ic(r[2], 16) + '<span>' + T(r[1]) + '</span></button>';
    }).join('') + '</div>';
    if (role === 'brand') bar += '<label class="pt-scope"><span>' + T('Merek') + '</span><span class="select select-sm"><select data-in="rb">' + st.tree.map(function (b, i) { return '<option value="' + i + '"' + (st.rb === i ? ' selected' : '') + '>' + esc(bname(b)) + '</option>'; }).join('') + '</select>' + ic('chevron-down', 14, 'select-chev') + '</span></label>';
    if (role === 'outlet') bar += '<label class="pt-scope"><span>' + T('Outlet') + '</span><span class="select select-sm"><select data-in="ro">' + st.tree.map(function (b, i) { return b.outlets.map(function (o, j) { var v = i + '-' + j; return '<option value="' + v + '"' + (st.ro === v ? ' selected' : '') + '>' + esc(o) + ' · ' + esc(bname(b)) + '</option>'; }).join(''); }).join('') + '</select>' + ic('chevron-down', 14, 'select-chev') + '</span></label>';
    bar += '</div>';
    var hid = '<span class="sr-only"> (' + T('tidak terlihat untuk peran ini') + ')</span>';
    return bar + '<p class="pt-tree-sum" aria-live="polite">' + roleSummary() + '</p>' +
      '<div class="pt-tree">' +
      '<div class="pt-node pt-co' + (own ? '' : ' is-dim') + '"><span class="pt-node-ic">' + ic(own ? 'building' : 'eye-off', 18) + '</span><div class="pt-node-t"><b>' + T('Company contoh') + '</b><small>' + T('{b} · {o} · satu tagihan', { b: qty(c.b, 'merek'), o: qty(c.o, 'outlet') }) + '</small></div>' + (own ? '' : hid) + '</div>' +
      '<ul class="pt-brands">' + st.tree.map(function (b, i) {
        var bDim = !(own || (role === 'brand' && st.rb === i));
        return '<li class="pt-brand"><div class="pt-node pt-bn' + (bDim ? ' is-dim' : '') + '"><span class="pt-node-ic">' + ic(bDim ? 'eye-off' : 'heart-handshake', 18) + '</span><div class="pt-node-t"><b title="' + esc(bname(b)) + '">' + esc(bname(b)) + '</b><small>' + T('Program loyalty sendiri · {o}', { o: qty(b.outlets.length, 'outlet') }) + '</small></div>' + (bDim ? hid : '') +
          (own && st.tree.length > 1 ? '<button type="button" class="icon-btn pt-x" data-pt="delBrand" data-i="' + i + '" aria-label="' + esc(T('Hapus merek {b}', { b: bname(b) })) + '" title="' + esc(T('Hapus merek {b}', { b: bname(b) })) + '">' + ic('x', 16) + '</button>' : '') + '</div>' +
          '<ul class="pt-outlets">' + b.outlets.map(function (o, j) {
            var oDim = !(own || (role === 'brand' && st.rb === i) || (role === 'outlet' && ro[0] === i && ro[1] === j));
            return '<li class="pt-chip' + (oDim ? ' is-dim' : '') + '">' + ic(oDim ? 'eye-off' : 'building-store', 15) + '<span class="pt-chip-t" title="' + esc(o) + '">' + esc(o) + '</span>' + (oDim ? hid : '') +
              (own && b.outlets.length > 1 ? '<button type="button" class="pt-chip-x" data-pt="delOutlet" data-i="' + i + '" data-j="' + j + '" aria-label="' + esc(T('Hapus outlet {o}', { o: o })) + '" title="' + esc(T('Hapus outlet {o}', { o: o })) + '">' + ic('x', 14) + '</button>' : '') + '</li>';
          }).join('') +
          (own && b.outlets.length < MAX_OUTLETS ? '<li><button type="button" class="pt-chip pt-chip-add" data-pt="addOutlet" data-i="' + i + '" aria-label="' + esc(T('Tambah outlet di {b}', { b: bname(b) })) + '">' + ic('plus', 15) + '<span>' + T('Outlet') + '</span></button></li>' : '') + '</ul></li>';
      }).join('') + '</ul></div>' +
      '<div class="pt-tree-foot">' + (own
        ? (st.tree.length < MAX_BRANDS ? '<button type="button" class="btn btn-secondary btn-sm" data-pt="addBrand">' + ic('plus', 16) + '<span class="btn-label">' + T('Tambah merek') + '</span></button>' : '') +
          '<button type="button" class="btn btn-ghost btn-sm" data-pt="resetTree">' + ic('refresh', 16) + '<span class="btn-label">' + T('Kembali ke contoh') + '</span></button>'
        : '<span class="pt-muted">' + ic('lock', 15) + T('Hanya pemilik yang bisa menambah merek dan outlet.') + '</span>') +
      '<button type="button" class="btn btn-primary btn-sm pt-tree-go" data-pt="treeToCalc">' + ic('calculator', 16) + '<span class="btn-label">' + T('Hitung biaya struktur ini') + '</span></button></div>';
  }
  function roleSummary() {
    var ro = st.ro.split('-').map(Number);
    if (st.role === 'brand') return T('Manajer merek {b} melihat merek itu dan outletnya: program, member, kampanye, dan laporan. Merek lain dan tagihan tidak terlihat.', { b: '<b>' + esc(bname(st.tree[st.rb])) + '</b>' });
    if (st.role === 'outlet') return T('Manajer outlet {o} melihat outlet itu saja: transaksi, kasir, dan member yang belanja di sana.', { o: '<b>' + esc(st.tree[ro[0]].outlets[ro[1]]) + '</b>' });
    return T('Pemilik melihat semua merek dan outlet, tim, tagihan, dan laporan company.');
  }
  function drawTree() { var el = document.getElementById('ptTree'); if (el) el.innerHTML = treeBody(); }
  function clampScope() {
    if (st.rb >= st.tree.length) st.rb = 0;
    var ro = st.ro.split('-').map(Number);
    if (!st.tree[ro[0]] || !st.tree[ro[0]].outlets[ro[1]]) st.ro = '0-0';
  }
  function freeName() {
    var used = {}; st.tree.forEach(function (b) { b.outlets.forEach(function (o) { used[o] = 1; }); });
    for (var i = 0; i < POOL.length; i++) if (!used[POOL[i]]) return POOL[i];
    var n = 1; while (used['Outlet ' + n]) n++; return 'Outlet ' + n;
  }

  /* ══ 3. plans database (table and gallery views) ══ */
  var PCARD = {
    gratis: { fit: 'Untuk outlet pertama yang mau mulai.', feats: ['Halaman member dengan QR', 'Poin atau stempel', 'Badge Providea di halaman member', 'Kasir Providea tersedia sebagai add-on'] },
    launch: { fit: 'Paket berbayar pertama, dengan integrasi POS.', feats: ['Integrasi POS', 'Poin dan stempel', 'Level member dan voucher', 'Riwayat poin, stempel, voucher, dan transaksi', 'Dashboard dasar', 'Notifikasi transaksi'] },
    growth: { fit: 'Untuk merek yang mulai menjalankan kampanye.', feats: ['Semua isi Launch', 'Segmen sendiri', 'Kampanye email dan WhatsApp', 'Pesan ulang tahun', 'Laporan retensi dan outlet', 'Ekspor laporan'] },
    scale: { fit: 'Untuk company dengan beberapa merek.', badge: 'Multi-merek', feats: ['Semua isi Growth', 'Multi-merek dan dashboard company', 'RFM dan CLV', 'Otomasi journey', 'API', 'Peran lanjutan', 'Dukungan prioritas'] },
    enterprise: { fit: 'Untuk jaringan besar dengan kebutuhan khusus.', feats: ['Semua isi Scale', 'White label', 'Infrastruktur khusus', 'Integrasi khusus', 'SLA'] }
  };
  function priceText(p) {
    if (p.custom) return [T('Custom'), T('Sesuai kontrak')];
    if (!p.m) return [rp(0), T('Tanpa batas waktu')];
    var y = st.bill === 'y';
    return [rp(y ? p.m * PAID_MONTHS : p.m) + ' <span class="nt-unit">' + T(y ? '/ tahun' : '/ bulan') + '</span>', y ? T('Hemat {p} per tahun', { p: rp(p.m * (12 - PAID_MONTHS)) }) : T('Ditagih bulanan')];
  }
  function setupText(p) {
    if (p.custom) return T('Sesuai kontrak');
    if (!p.setup) return rp(0);
    return st.bill === 'y' ? '<s>' + rp(p.setup) + '</s> ' + T('Gratis') : rp(p.setup);
  }
  function plansTable() {
    var K = T('Kontrak');
    return '<div class="nt-scroll"><table class="nt-table nt-plantable"><colgroup><col class="c-name"><col class="c-price"><col class="c-n"><col class="c-n"><col class="c-n"><col class="c-m"><col class="c-m"><col class="c-x"><col class="c-x"></colgroup><thead><tr>' +
      th('letter-case', T('Paket')) + th('hash', T(st.bill === 'y' ? 'Harga per tahun' : 'Harga per bulan')) + th('hash', T('Merek')) + th('hash', T('Outlet')) + th('hash', T('User')) + th('hash', T('Member')) + th('hash', T('Konektor POS')) + th('hash', T('Outlet tambahan')) + th('hash', T('Setup sekali bayar')) +
      '</tr></thead><tbody>' + PLANS.map(function (p) {
        var pr = priceText(p), c = PCARD[p.k];
        var n = function (v) { return p.custom ? K : v ? num(v) : ''; };
        return '<tr><th scope="row"><div class="nt-rowtitle"><span class="nt-rt-name">' + pname(p) + (c.badge ? ' <span class="tag tag-brand tag-sm">' + T(c.badge) + '</span>' : '') + '</span><span class="nt-rt-sub">' + T(c.fit) + '</span>' +
          (p.custom ? '' : '<button type="button" class="nt-open" data-pt="calcPlan" data-v="' + p.k + '">' + ic('calculator', 14) + '<span>' + T('Hitung') + '</span></button>') + '</div></th>' +
          '<td class="num"><span class="nt-strong">' + pr[0] + '</span><span class="nt-rt-sub">' + pr[1] + '</span></td>' +
          '<td class="num">' + n(p.brands) + '</td><td class="num">' + n(p.outlets) + '</td><td class="num">' + n(p.users) + '</td><td class="num">' + n(p.members) + '</td><td class="num">' + n(p.pos) + '</td>' +
          '<td class="num">' + (p.custom ? K : p.xOutlet ? rp(p.xOutlet) : '') + '</td><td class="num">' + setupText(p) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function quotaRows(p) {
    if (p.custom) return [['building', T('Merek, outlet, user, dan member sesuai kontrak')]];
    return [['heart-handshake', qty(p.brands, 'merek')], ['building-store', qty(p.outlets, 'outlet')], ['users', qty(p.users, 'user')], ['id', qty(p.members, 'member')],
      ['plug-connected', p.pos ? qty(p.pos, 'konektor POS') : T('Tanpa integrasi POS')]];
  }
  function plansGallery() {
    return '<div class="pt-plans">' + PLANS.map(function (p) {
      var c = PCARD[p.k], hi = p.k === 'scale', pr = priceText(p);
      return '<article class="pt-plan' + (hi ? ' is-hi' : '') + '" aria-labelledby="pp-' + p.k + '">' +
        '<div class="pt-plan-head"><h4 class="pt-plan-name" id="pp-' + p.k + '">' + pname(p) + '</h4>' + (c.badge ? '<span class="pt-badge">' + ic('buildings', 13) + T(c.badge) + '</span>' : '') + '</div>' +
        '<div class="pt-plan-body"><p class="pt-plan-fit">' + T(c.fit) + '</p>' +
        '<div class="pt-price"><span class="pt-amt num">' + pr[0] + '</span><span class="pt-save-line">' + pr[1] + '</span></div>' +
        '<div class="pt-plan-q"><p class="pt-plan-h">' + T('Kuota') + '</p><ul>' + quotaRows(p).map(function (r) { return '<li>' + ic(r[0], 16) + '<span>' + r[1] + '</span></li>'; }).join('') + '</ul></div>' +
        '<div class="pt-plan-f"><p class="pt-plan-h">' + T('Isi utama') + '</p><ul>' + c.feats.map(function (f, i) { return '<li' + (i === 0 && /^Semua/.test(f) ? ' class="is-all"' : '') + '>' + ic('check', 16) + '<span>' + T(f) + '</span></li>'; }).join('') + '</ul></div>' +
        '<dl class="pt-plan-x"><div><dt>' + T('Outlet tambahan') + '</dt><dd class="num">' + (p.custom ? T('Sesuai kontrak') : p.xOutlet ? rp(p.xOutlet) : T('Naik ke Launch')) + '</dd></div><div><dt>' + T('Setup') + '</dt><dd class="num">' + setupText(p) + '</dd></div></dl>' +
        '<div class="pt-plan-cta">' + (p.custom
          ? '<a class="btn btn-secondary btn-sm w-full" href="mailto:hello@providea.com.au?subject=' + encodeURIComponent(T('Model bisnis Providea Loyalty')) + '">' + ic('mail', 16) + '<span class="btn-label">' + T('Hubungi kami') + '</span></a>'
          : '<button type="button" class="btn btn-sm ' + (hi ? 'btn-primary' : 'btn-secondary') + ' w-full" data-pt="calcPlan" data-v="' + p.k + '">' + ic('calculator', 16) + '<span class="btn-label">' + T('Hitung paket ini') + '</span></button>') + '</div>' +
        '</div></article>';
    }).join('') + '</div>';
  }
  function plansBody() { return st.pview === 'gallery' ? plansGallery() : plansTable(); }
  function secPaket() {
    return section('paket',
      para(T('Lima paket dengan satu tagihan per company. Merek, outlet, user, dan member di atas kuota ditagih sebagai tambahan.')) +
      db({ id: 'db-paket', icon: 'packages', title: T('Paket'), views: [['table', 'Tabel', 'table'], ['gallery', 'Galeri', 'layout-grid']], view: st.pview, viewAct: 'pview', tools: billToggle('paket'), body: '<div id="ptPlans">' + plansBody() + '</div>',
        foot: T('{n} paket · semua harga sebelum PPN 11%', { n: PLANS.length }) }) +
      toggle(T('Aturan tambahan, bayar tahunan, dan PPN'), bullets([
        T('Tambahan dihitung hanya di atas kuota paket.'),
        T('Tambahan per bulan: merek {b}, setiap 5 user {u}, setiap 10.000 member {m}.', { b: rp(X.brand), u: rp(X.userPrice), m: rp(X.memberPrice) }),
        T('Outlet tambahan: Launch {a}, Growth {b}, Scale {c}. Makin besar paket, makin murah per outlet.', { a: rp(199000), b: rp(179000), c: rp(149000) }),
        T('Bayar tahunan: 2 bulan gratis, dan biaya setup dihapus.'),
        T('Semua harga sebelum PPN 11%.')
      ])));
  }

  /* ══ 4. calculator (tool) ══ */
  var FIELDS = {
    brands: { min: 1, max: 50, step: 1, label: 'Merek' },
    outlets: { min: 1, max: 500, step: 1, label: 'Outlet' },
    users: { min: 1, max: 500, step: 1, label: 'User' },
    members: { min: 0, max: 2000000, step: 1000, label: 'Member' },
    waMkt: { min: 0, max: 1000000, step: 500, label: 'Pesan marketing' },
    waUtil: { min: 0, max: 1000000, step: 500, label: 'Pesan notifikasi dan autentikasi' }
  };
  function fmin(f) { return f === 'outlets' ? Math.max(1, st.calc.brands) : FIELDS[f].min; }
  function stepper(f, hint, disabled) {
    var d = FIELDS[f], v = st.calc[f], lab = T(d.label);
    return '<div class="pt-field' + (disabled ? ' is-off' : '') + '"><div class="pt-field-top"><label for="pc-' + f + '">' + lab + '</label></div>' +
      '<div class="pt-step"><button type="button" class="pt-step-b" data-pt="dec" data-f="' + f + '" aria-label="' + esc(T('Kurangi {x}', { x: lab })) + '"' + (disabled ? ' disabled' : '') + '>' + ic('minus', 16) + '</button>' +
      '<input id="pc-' + f + '" class="num" type="text" inputmode="numeric" autocomplete="off" data-in="' + f + '" value="' + num(v) + '"' + (disabled ? ' disabled' : '') + ' aria-describedby="pc-' + f + '-h">' +
      '<button type="button" class="pt-step-b" data-pt="inc" data-f="' + f + '" aria-label="' + esc(T('Tambah {x}', { x: lab })) + '"' + (disabled ? ' disabled' : '') + '>' + ic('plus', 16) + '</button></div>' +
      '<p class="pt-hint" id="pc-' + f + '-h">' + hint + '</p></div>';
  }
  function calcIn() {
    var c = st.calc, p = plan(c.plan), paid = PLANS.filter(function (x) { return !x.custom; });
    var inc = function (n) { return T('Termasuk {n} di {p}', { n: num(n), p: pname(p) }); };
    return '<div class="pt-calc-presets"><span class="pt-muted">' + T('Isi cepat') + '</span>' +
      '<button type="button" class="pt-pill" data-pt="example">' + T('Contoh: Scale, 4 merek, 15 outlet') + '</button>' +
      '<button type="button" class="pt-pill" data-pt="treeToCalc">' + T('Struktur di atas: {b}, {o}', { b: qty(counts().b, 'merek'), o: qty(counts().o, 'outlet') }) + '</button></div>' +
      '<div class="pt-field"><span class="pt-field-l">' + T('Paket') + '</span><div class="pt-seg pt-planseg" role="radiogroup" aria-label="' + T('Paket') + '">' + paid.map(function (x) {
        return '<button type="button" role="radio" aria-checked="' + (c.plan === x.k) + '" data-pt="plan" data-v="' + x.k + '">' + pname(x) + '</button>';
      }).join('') + '</div><p class="pt-hint">' + T('Enterprise memakai harga sesuai kontrak.') + '</p></div>' +
      '<div class="pt-field"><span class="pt-field-l">' + T('Periode') + '</span>' + billToggle('calc') + '</div>' +
      '<div class="pt-fields">' +
      stepper('brands', p.extras ? inc(p.brands) + '. ' + T('Tambahan {p} per merek.', { p: rp(X.brand) }) : inc(p.brands) + '.') +
      stepper('outlets', p.extras ? inc(p.outlets) + '. ' + T('Tambahan {p} per outlet.', { p: rp(p.xOutlet) }) : inc(p.outlets) + '.') +
      stepper('users', p.extras ? inc(p.users) + '. ' + T('Tambahan {p} per 5 user.', { p: rp(X.userPrice) }) : inc(p.users) + '.') +
      stepper('members', p.extras ? inc(p.members) + '. ' + T('Tambahan {p} per 10.000 member.', { p: rp(X.memberPrice) }) : inc(p.members) + '.') +
      '</div>' +
      '<fieldset class="pt-field pt-addons"><legend class="pt-field-l">' + T('Add-on') + '</legend>' + ADDONS.map(function (a) {
        var s = addonStatus(a, p.k, c.brands), on = s === 'add' && c.addons.indexOf(a.k) >= 0, dis = s !== 'add';
        var tag = s === 'inc' ? '<span class="tag tag-success tag-sm">' + T('Termasuk') + '</span>' : s === 'need2' ? '<span class="pt-ad-why">' + T('Perlu 2 merek atau lebih') + '</span>' : s === 'no' ? '<span class="pt-ad-why">' + T('Tidak tersedia di {p}', { p: pname(p) }) + '</span>' : '';
        return '<label class="pt-ad' + (dis ? ' is-off' : '') + '"><span class="check"><input type="checkbox" data-in="addon" value="' + a.k + '"' + (on || s === 'inc' ? ' checked' : '') + (dis ? ' disabled' : '') + '><span class="check-box"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5l10 -10"/></svg></span></span>' +
          '<span class="pt-ad-t"><b>' + esc(a.name) + '</b>' + tag + '</span><span class="pt-ad-p num">' + rp(a.m) + (a.usage ? ' + ' + T('pemakaian') : '') + '</span></label>';
      }).join('') + '<p class="pt-hint pt-ad-note">' + ic('device-tablet', 14) + '<span>' + T('Kasir Providea: untuk outlet tanpa POS terhubung, harga per outlet dibahas saat penawaran.') + '</span></p></fieldset>' +
      '<div class="pt-fields">' +
      stepper('waMkt', p.campaigns ? T('Sekitar {p} per pesan: tarif Meta {m} + 10%.', { p: rp(WA.mkt * (1 + WA.fee)), m: rpd(WA.mkt) }) : T('Kampanye WhatsApp mulai Growth.'), !p.campaigns) +
      stepper('waUtil', T('Sekitar {p} per pesan: tarif Meta {m} + 10%.', { p: rp(WA.util * (1 + WA.fee)), m: rpd(WA.util) })) +
      '</div>';
  }
  function lineLabel(l, p) {
    if (l.k === 'plan') return [T('Paket {p}', { p: pname(p) }), ''];
    if (l.k === 'brands') return [T('Merek tambahan'), T('{n} × {p}', { n: num(l.n), p: rp(l.unit) })];
    if (l.k === 'outlets') return [T('Outlet tambahan'), T('{n} × {p}', { n: num(l.n), p: rp(l.unit) })];
    if (l.k === 'users') return [T('User tambahan'), T('{x} di atas kuota: {n} × {p} per 5 user', { x: qty(l.over, 'user'), n: num(l.n), p: rp(l.unit) })];
    if (l.k === 'members') return [T('Member tambahan'), T('{x} di atas kuota: {n} × {p} per 10.000 member', { x: qty(l.over, 'member'), n: num(l.n), p: rp(l.unit) })];
    return [T('Add-on {a}', { a: esc(l.name) }), ''];
  }
  function row(lab, sub, amt, cls) { return '<div class="pt-line' + (cls ? ' ' + cls : '') + '"><div class="pt-line-l"><span>' + lab + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</div><span class="pt-line-a num">' + amt + '</span></div>'; }
  var OVER = { brands: 'merek', outlets: 'outlet', users: 'user', members: 'member' };
  function calcOut() {
    var c = st.calc, q = quote(c), p = q.plan, y = q.bill === 'y', b = better(c);
    var lines = q.lines.map(function (l) { var t = lineLabel(l, p); return row(t[0], t[1], rp(l.amt)); }).join('');
    if (q.lines.length === 1 && !q.over.length) lines += '<p class="pt-line-note">' + ic('circle-check', 15) + T('Semua kebutuhan masih di dalam kuota {p}.', { p: pname(p) }) + '</p>';
    if (p.campaigns && q.counts.waMkt) lines += row(T('WhatsApp marketing'), T('{n} × sekitar {p}', { n: qty(q.counts.waMkt, 'pesan'), p: rp(WA.mkt * (1 + WA.fee)) }), rp(q.waM));
    if (q.counts.waUtil) lines += row(T('WhatsApp notifikasi dan autentikasi'), T('{n} × sekitar {p}', { n: qty(q.counts.waUtil, 'pesan'), p: rp(WA.util * (1 + WA.fee)) }), rp(q.waU));
    var tot = y ? row(T('Langganan per bulan'), '', rp(q.recurring), 'is-sub') + row(T('Langganan per tahun'), T('{p} × 10 bulan, 2 bulan gratis', { p: rp(q.recurring) }), rp(q.yearRecurring)) +
      (q.usage ? row(T('Pemakaian WhatsApp per tahun'), T('{p} × 12 bulan', { p: rp(q.usage) }), rp(q.yearUsage)) : '') : '';
    var warn = '';
    if (q.over.length) {
      warn = '<div class="pt-alert">' + ic('alert-triangle', 16) + '<div><p>' + T('Kebutuhan ini lewat batas Gratis: {w}. Gratis tidak punya tambahan.', { w: q.over.map(function (k) { return T(OVER[k]); }).join(', ') }) + '</p>' +
        (b ? '<button type="button" class="btn btn-secondary btn-sm" data-pt="plan" data-v="' + b.plan.k + '">' + T('Pakai {p}: {a} per bulan', { p: pname(b.plan), a: rp(b.recurring) }) + '</button>' : '') + '</div></div>';
    } else if (b) {
      warn = '<div class="pt-alert is-tip">' + ic('sparkles', 16) + '<div><p>' + (b.diff > 0
        ? T('{p} lebih hemat {d} per bulan untuk kebutuhan ini, dengan kuota dan fitur lebih banyak.', { p: pname(b.plan), d: rp(b.diff) })
        : T('{p} sama harganya untuk kebutuhan ini, dengan kuota dan fitur lebih banyak.', { p: pname(b.plan) })) + '</p>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-pt="plan" data-v="' + b.plan.k + '">' + T('Pakai {p}', { p: pname(b.plan) }) + '</button></div></div>';
    }
    var setup = p.setup ? (y ? row(T('Setup sekali bayar'), T('Gratis dengan bayar tahunan'), '<s>' + rp(q.waived) + '</s> ' + rp(0)) : row(T('Setup sekali bayar'), T('Ditagih di tagihan pertama'), rp(q.setup))) : '';
    return '<div class="pt-out-head"><span>' + T(y ? 'Rincian per tahun' : 'Rincian per bulan') + '</span><span class="tag tag-warning tag-sm">' + T('Draf harga') + '</span></div>' +
      '<div class="pt-lines">' + lines + tot + '</div>' +
      '<div class="pt-total"><span>' + T(y ? 'Total per tahun' : 'Total per bulan') + '</span><b class="num" id="ptTotal">' + rp(q.period) + '</b></div>' +
      '<p class="pt-ppn">' + T('Sebelum PPN 11%. Dengan PPN: {p}.', { p: rp(q.period + q.ppn) }) + (y ? ' ' + T('Setara {p} per bulan.', { p: rp(q.yearly / 12) }) : '') + '</p>' +
      (setup ? '<div class="pt-lines is-setup">' + setup + row('<b>' + T('Tagihan pertama') + '</b>', T('Sebelum PPN 11%'), '<b>' + rp(q.firstInvoice) + '</b>') + '</div>' : '') + warn;
  }
  function secKalkulator() {
    return section('kalkulator',
      para(T('Tambahan hanya dihitung di atas kuota paket. Setup ditagih sekali, dan gratis untuk bayar tahunan.')) +
      embed('kalkulator', T('Kalkulator harga draf. Semua angka sebelum PPN 11%.'), '<div class="pt-calc"><div id="ptCalcIn" class="pt-calc-in">' + calcIn() + '</div><div class="pt-calc-side"><div id="ptCalcOut" class="pt-out" aria-live="polite">' + calcOut() + '</div></div></div>', 'calculator') +
      toggle(T('Contoh hitungan: Scale, 4 merek, 15 outlet'), bullets([
        T('Paket Scale: {p}, termasuk 3 merek dan 10 outlet.', { p: rp(1799000) }),
        T('1 merek tambahan × {p} = {t}.', { p: rp(199000), t: rp(199000) }),
        T('5 outlet tambahan × {p} = {t}.', { p: rp(149000), t: rp(745000) }),
        '<b>' + T('Total per bulan: {t}, sebelum PPN 11%.', { t: rp(2743000) }) + '</b>'
      ])));
  }
  function drawCalc(all) {
    var a = document.getElementById('ptCalcIn'), b = document.getElementById('ptCalcOut');
    if (all && a) a.innerHTML = calcIn();
    if (b) b.innerHTML = calcOut();
  }
  function setField(f, v, fromInput) {
    var d = FIELDS[f]; v = Math.min(d.max, Math.max(fmin(f), Math.round(v || 0)));
    st.calc[f] = v;
    if (f === 'brands' && st.calc.outlets < v) st.calc.outlets = v;
    if (!fromInput) { var el = document.getElementById('pc-' + f); if (el) el.value = num(v); }
    if (f === 'brands') { var keep = document.activeElement && document.activeElement.id; drawCalc(true); if (keep) { var k = document.getElementById(keep); if (k) { k.focus(); if (k.setSelectionRange && k.type === 'text') { var L = k.value.length; k.setSelectionRange(L, L); } } } return; }
    drawCalc(false);
  }

  /* ══ 5. add-ons and usage database ══ */
  function ptag(name, inc) { return '<span class="tag tag-sm ' + (inc ? 'tag-brand' : 'nt-tag') + '">' + (inc ? ic('check', 12) : '') + name + '</span>'; }
  function addonPlans(a) {
    return ['launch', 'growth', 'scale', 'enterprise'].map(function (k) { var s = a.plans[k]; return s ? ptag(pname(plan(k)), s === 'inc') : ''; }).join('');
  }
  var ADD_X = { analytics: 'Analisis RFM dan CLV untuk melihat member yang paling bernilai.', mktauto: 'Otomasi journey: pesan berurutan sesuai perilaku member.', waauto: 'Pesan WhatsApp otomatis: ulang tahun, naik level, dan member yang lama tidak datang.', cross: 'Satu ID member dan poin di beberapa merek, dengan izin member. Perlu 2 merek atau lebih.', api: 'API dan webhook untuk menghubungkan sistem sendiri.' };
  function secAddon() {
    var all = ptag(T('Semua paket'), false), paid = ptag(T('Semua paket berbayar'), false);
    var groups = [
      { g: T('Semua add-on'), rows: ADDONS.map(function (a) { return [esc(a.name), rp(a.m) + ' ' + T('/ bulan') + (a.usage ? ' + ' + T('pemakaian') : ''), T(ADD_X[a.k]), addonPlans(a)]; }).concat([
        ['Kasir Providea', T('Per outlet, lewat penawaran'), T('Kasir Providea: untuk outlet tanpa POS terhubung, harga per outlet dibahas saat penawaran.'), all]]) },
      { g: T('Pemakaian WhatsApp: tarif Meta + 10%'), rows: [
        [T('Pesan marketing'), T('sekitar {p} per pesan', { p: rp(WA.mkt * 1.1) }), T('Tarif Meta {m} + 10%. Untuk kampanye dan promo.', { m: rpd(WA.mkt) }), ptag('Growth') + ptag('Scale') + ptag('Enterprise')],
        [T('Pesan notifikasi dan autentikasi'), T('sekitar {p} per pesan', { p: rp(WA.util * 1.1) }), T('Tarif Meta {m} + 10%. Untuk struk, poin masuk, dan kode masuk.', { m: rpd(WA.util) }), all]] },
      { g: T('Tambahan di atas kuota'), rows: [
        [T('Merek'), rp(X.brand) + ' ' + T('/ merek / bulan'), T('Merek berikutnya ikut tagihan company yang sama.'), paid],
        [T('Outlet'), rp(199000) + ' / ' + rp(179000) + ' / ' + rp(149000), T('Per outlet per bulan untuk Launch, Growth, dan Scale. Makin besar paket, makin murah.'), ptag('Launch') + ptag('Growth') + ptag('Scale')],
        [T('User'), rp(X.userPrice) + ' ' + T('/ 5 user / bulan'), T('Untuk tim yang bertambah di outlet dan kantor.'), paid],
        [T('Member'), rp(X.memberPrice) + ' ' + T('/ 10.000 member / bulan'), T('Member lama tidak pernah dihapus karena batas paket.'), paid]] }
    ];
    var L = [T('Item'), T('Harga'), T('Isi'), T('Paket')];
    var body = '<table class="nt-table nt-cards nt-addtable"><thead><tr>' + th('letter-case', L[0]) + th('hash', L[1]) + th('align-left', L[2]) + th('tags', L[3]) + '</tr></thead><tbody>' +
      groups.map(function (g) {
        return '<tr class="nt-grp"><th colspan="4" scope="colgroup"><span>' + g.g + '</span><span class="nt-count num">' + g.rows.length + '</span></th></tr>' + g.rows.map(function (r) {
          return '<tr><th scope="row" data-l="' + esc(L[0]) + '">' + r[0] + '</th><td data-l="' + esc(L[1]) + '" class="num nt-strong">' + r[1] + '</td><td data-l="' + esc(L[2]) + '">' + r[2] + '</td><td data-l="' + esc(L[3]) + '"><span class="nt-tags">' + r[3] + '</span></td></tr>';
        }).join('');
      }).join('') + '</tbody></table>';
    return section('addon',
      para(T('Add-on menambah modul ke paket. Pemakaian WhatsApp ditagih per pesan, dan biayanya tampil sebelum kampanye dikirim.')) +
      db({ id: 'db-addon', icon: 'puzzle', title: T('Add-on dan pemakaian'), body: body, foot: T('Tanda centang: sudah termasuk di paket itu.') }) +
      callout('info', 'brand-whatsapp', T('Tarif Meta bisa berubah. Biaya WhatsApp mengikuti tarif terbaru dan tampil sebelum kirim. SMS tidak dipakai.')));
  }

  /* ══ 6. revenue streams database ══ */
  var STREAMS = [
    ['building', 'Langganan company', 'Berulang', 'Biaya paket per bulan atau per tahun. Satu tagihan per company.', 'Rp0 sampai Rp1.799.000 per bulan'],
    ['heart-handshake', 'Merek', 'Berulang', 'Merek di atas kuota paket.', 'Rp199.000 per merek'],
    ['building-store', 'Outlet', 'Berulang', 'Outlet di atas kuota. Makin besar paket, makin murah per outlet.', 'Rp149.000 sampai Rp199.000'],
    ['users-group', 'Bundel user dan member', 'Berulang', 'Untuk tim dan basis member yang tumbuh.', 'Rp99.000 per 5 user, Rp149.000 per 10.000 member'],
    ['puzzle', 'Add-on', 'Berulang', 'Modul tambahan: analitik, otomasi, lintas merek, API, dan Kasir Providea untuk outlet tanpa POS terhubung.', 'Rp199.000 sampai Rp299.000; Kasir Providea lewat penawaran'],
    ['brand-whatsapp', 'Pemakaian WhatsApp', 'Pemakaian', 'Tarif Meta ditambah 10% biaya layanan.', 'Sekitar Rp392 sampai Rp645 per pesan'],
    ['rocket', 'Setup, migrasi, integrasi khusus', 'Sekali bayar', 'Onboarding, pindah data member, dan konektor khusus.', 'Setup Rp500.000 sampai Rp3.000.000'],
    ['headset', 'Dukungan khusus', 'Kontrak', 'Tim dukungan dan SLA untuk klien besar.', 'Sesuai kontrak']
  ];
  var KIND = { 'Berulang': 'tag-brand', 'Pemakaian': 'tag-info', 'Sekali bayar': 'tag-warning', 'Kontrak': 'nt-tag' };
  function secPendapatan() {
    var L = [T('Sumber'), T('Jenis'), T('Penjelasan'), T('Kisaran')];
    var body = '<table class="nt-table nt-cards nt-streamtable"><thead><tr>' + th('letter-case', L[0]) + th('circle-chevron-down', L[1]) + th('align-left', L[2]) + th('hash', L[3]) + '</tr></thead><tbody>' +
      STREAMS.map(function (s) {
        return '<tr><th scope="row" data-l="' + esc(L[0]) + '"><span class="nt-rowic">' + ic(s[0], 16) + '<span>' + T(s[1]) + '</span></span></th><td data-l="' + esc(L[1]) + '"><span class="tag tag-sm ' + KIND[s[2]] + '">' + T(s[2]) + '</span></td><td data-l="' + esc(L[2]) + '">' + T(s[3]) + '</td><td data-l="' + esc(L[3]) + '" class="num nt-strong">' + T(s[4]) + '</td></tr>';
      }).join('') + '</tbody></table>';
    return section('pendapatan',
      para(T('Langganan memberi dasar yang stabil. Tambahan dan add-on naik bersama klien. Pemakaian dan layanan menutup biaya variabel.')) +
      db({ id: 'db-pendapatan', icon: 'coins', title: T('Sumber pendapatan'), body: body, foot: T('{n} sumber', { n: STREAMS.length }) }));
  }

  /* ══ 7. architecture ══ */
  var SERVICES = [['user-shield', 'Login dan peran'], ['key', 'Entitlement'], ['file-invoice', 'Billing'], ['database', 'Ledger poin'], ['mail', 'Email dan WhatsApp'], ['plug-connected', 'Integrasi POS'], ['chart-bar', 'Laporan'], ['history', 'Log audit']];
  var TENANTS = [{ k: 'A', b: [2, 3] }, { k: 'B', b: [3] }, { k: 'C', b: [4, 5, 3] }];
  function tenantSub(t) { return qty(t.b.length, 'merek') + ' · ' + qty(t.b.reduce(function (s, n) { return s + n; }, 0), 'outlet'); }
  function tenantDesc() { return esc(T('Platform Providea Loyalty melayani tiga company contoh. Setiap company punya merek dan outlet sendiri, dan semua memakai layanan bersama: login dan peran, entitlement, billing, ledger poin, email dan WhatsApp, integrasi POS, laporan, dan log audit.')); }
  function tenantSVG(wide) {
    var s = '', k;
    if (wide) {
      var W = 1200;
      s += '<rect class="pt-sv-brand" x="0" y="0" width="' + W + '" height="88" rx="18"/>' +
        '<text class="pt-sv-on pt-sv-h" x="28" y="38">' + esc(T('Platform Providea Loyalty')) + '</text>' +
        '<text class="pt-sv-on2" x="28" y="66">' + esc(T('Satu aplikasi dan satu database.')) + ' ' + esc(T('Data dipisah per tenant.')) + '</text>' +
        svgIc('map-pin', W - 200, 33, 22, 'pt-sv-ic-on') + '<text class="pt-sv-on" x="' + (W - 172) + '" y="50">' + esc(T('Data di Jakarta')) + '</text>';
      TENANTS.forEach(function (t, ti) {
        var x = 20 + ti * 400, y = 140, w = 360, cx = x + w / 2;
        s += '<path class="pt-sv-line" d="M' + cx + ' 88V' + y + '"/><path class="pt-sv-line" d="M' + cx + ' 312V376"/>' +
          '<rect class="pt-sv-card" x="' + x + '" y="' + y + '" width="' + w + '" height="172" rx="16"/>' +
          '<text class="pt-sv-h2" x="' + (x + 20) + '" y="' + (y + 34) + '">' + esc(T('Company {k}', { k: t.k })) + '</text>' +
          '<text class="pt-sv-mut" x="' + (x + 20) + '" y="' + (y + 57) + '">' + esc(tenantSub(t)) + '</text>' +
          '<text class="pt-sv-tag" x="' + (x + w - 20) + '" y="' + (y + 34) + '" text-anchor="end">' + esc(T('Tenant')) + '</text>';
        t.b.forEach(function (n, bi) {
          var by = y + 76 + bi * 30;
          s += '<rect class="pt-sv-pill" x="' + (x + 20) + '" y="' + by + '" width="100" height="24" rx="7"/><text class="pt-sv-pt" x="' + (x + 30) + '" y="' + (by + 16.5) + '">' + esc(T('Merek {n}', { n: bi + 1 })) + '</text>';
          for (k = 0; k < n; k++) s += '<rect class="pt-sv-out" x="' + (x + 132 + k * 22) + '" y="' + (by + 4) + '" width="16" height="16" rx="4"/>';
        });
      });
      s += '<rect class="pt-sv-sub" x="0" y="376" width="' + W + '" height="196" rx="18"/><text class="pt-sv-h2" x="24" y="410">' + esc(T('Layanan bersama untuk semua tenant')) + '</text>';
      SERVICES.forEach(function (v, vi) {
        var cw = (W - 48 - 36) / 4, x = 24 + (vi % 4) * (cw + 12), y = 428 + Math.floor(vi / 4) * 68;
        s += '<rect class="pt-sv-card" x="' + x + '" y="' + y + '" width="' + cw + '" height="56" rx="12"/>' + svgIc(v[0], x + 16, y + 16, 24) + '<text class="pt-sv-t" x="' + (x + 52) + '" y="' + (y + 34) + '">' + esc(T(v[1])) + '</text>';
      });
      return '<svg class="pt-svg pt-svg-wide" viewBox="0 0 1200 572" role="img" aria-labelledby="ptTenT ptTenD"><title id="ptTenT">' + esc(T('Diagram multi-tenant')) + '</title><desc id="ptTenD">' + tenantDesc() + '</desc>' + s + '</svg>';
    }
    var y0 = 120, Wn = 360, mids = [];
    s += '<rect class="pt-sv-brand" x="0" y="0" width="' + Wn + '" height="100" rx="16"/>' +
      '<text class="pt-sv-on pt-sv-hn" x="18" y="34">' + esc(T('Platform Providea Loyalty')) + '</text>' +
      '<text class="pt-sv-on2 pt-sv-sm" x="18" y="58">' + esc(T('Satu aplikasi dan satu database.')) + '</text>' +
      '<text class="pt-sv-on2 pt-sv-sm" x="18" y="80">' + esc(T('Data dipisah per tenant.')) + '</text>';
    TENANTS.forEach(function (t) {
      var h = 70 + t.b.length * 28, x = 28, w = Wn - 28;
      s += '<rect class="pt-sv-card" x="' + x + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="14"/>' +
        '<text class="pt-sv-h3" x="' + (x + 16) + '" y="' + (y0 + 28) + '">' + esc(T('Company {k}', { k: t.k })) + '</text>' +
        '<text class="pt-sv-mut pt-sv-sm" x="' + (x + 16) + '" y="' + (y0 + 48) + '">' + esc(tenantSub(t)) + '</text>' +
        '<text class="pt-sv-tag pt-sv-sm" x="' + (x + w - 16) + '" y="' + (y0 + 28) + '" text-anchor="end">' + esc(T('Tenant')) + '</text>';
      t.b.forEach(function (n, bi) {
        var by = y0 + 62 + bi * 28;
        s += '<rect class="pt-sv-pill" x="' + (x + 16) + '" y="' + by + '" width="88" height="22" rx="6"/><text class="pt-sv-pt pt-sv-xs" x="' + (x + 25) + '" y="' + (by + 15.5) + '">' + esc(T('Merek {n}', { n: bi + 1 })) + '</text>';
        for (k = 0; k < n; k++) s += '<rect class="pt-sv-out" x="' + (x + 114 + k * 20) + '" y="' + (by + 4) + '" width="14" height="14" rx="4"/>';
      });
      mids.push(y0 + 28); y0 += h + 14;
    });
    var svcTop = y0 + 6;
    s += '<path class="pt-sv-line" d="M12 100V' + svcTop + '"/>' + mids.map(function (m) { return '<path class="pt-sv-line" d="M12 ' + m + 'H28"/>'; }).join('');
    var boxH = 52 + Math.ceil(SERVICES.length / 2) * 52;
    s += '<rect class="pt-sv-sub" x="0" y="' + svcTop + '" width="' + Wn + '" height="' + boxH + '" rx="16"/><text class="pt-sv-h3" x="16" y="' + (svcTop + 30) + '">' + esc(T('Layanan bersama')) + '</text>';
    SERVICES.forEach(function (v, vi) {
      var cw = (Wn - 32 - 8) / 2, x = 16 + (vi % 2) * (cw + 8), y = svcTop + 46 + Math.floor(vi / 2) * 52;
      s += '<rect class="pt-sv-card" x="' + x + '" y="' + y + '" width="' + cw + '" height="44" rx="10"/>' + svgIc(v[0], x + 9, y + 13, 18) + '<text class="pt-sv-t pt-sv-xs" x="' + (x + 33) + '" y="' + (y + 27) + '">' + esc(T(v[1])) + '</text>';
    });
    return '<svg class="pt-svg pt-svg-narrow" viewBox="0 0 360 ' + (svcTop + boxH) + '" role="img" aria-labelledby="ptTenTn ptTenDn"><title id="ptTenTn">' + esc(T('Diagram multi-tenant')) + '</title><desc id="ptTenDn">' + tenantDesc() + '</desc>' + s + '</svg>';
  }
  var POS_STEPS = [
    ['Normalisasi', 'Semua transaksi diubah ke satu format: outlet, member, nilai, item, dan waktu.'],
    ['Idempotent', 'Satu nomor struk dicatat sekali, walau terkirim dua kali.'],
    ['Retry', 'Kiriman yang gagal masuk antrian dan dicoba lagi otomatis.'],
    ['Rekonsiliasi', 'Cek harian: transaksi di POS sama dengan yang tercatat.'],
    ['Void dan refund', 'Transaksi batal membalik poin lewat entri baru. Entri lama tetap ada.']
  ];
  function posTool() {
    return '<div class="pt-posflow">' +
      '<div class="pt-pos-col"><p class="pt-plan-h">' + T('Sumber transaksi') + '</p><ul class="pt-pos-src">' +
        '<li>' + ic('device-tablet', 18) + '<b>iSeller</b><span class="tag tag-success tag-sm">' + T('Sekarang') + '</span></li>' +
        '<li>' + ic('cash-register', 18) + '<b>' + T('POS lain') + '</b><span class="tag nt-tag tag-sm">' + T('Nanti') + '</span></li>' +
        '<li>' + ic('shopping-cart', 18) + '<b>' + T('E-commerce') + '</b><span class="tag nt-tag tag-sm">' + T('Nanti') + '</span></li></ul></div>' +
      '<span class="pt-pos-arrow" aria-hidden="true">' + ic('arrow-right', 20) + '</span>' +
      '<div class="pt-pos-col pt-pos-mid"><p class="pt-plan-h">' + T('Lapisan integrasi') + '</p><p class="pt-pos-chips">' + POS_STEPS.map(function (p) { return '<span>' + T(p[0]) + '</span>'; }).join('') + '</p></div>' +
      '<span class="pt-pos-arrow" aria-hidden="true">' + ic('arrow-right', 20) + '</span>' +
      '<div class="pt-pos-col"><p class="pt-plan-h">' + T('Hasil') + '</p><ul class="pt-pos-src"><li>' + ic('database', 18) + '<b>' + T('Ledger poin') + '</b></li><li>' + ic('crown', 18) + '<b>' + T('Level dan voucher') + '</b></li><li>' + ic('chart-bar', 18) + '<b>' + T('Laporan') + '</b></li></ul></div>' +
      '</div>' +
      '<div class="pt-posdemo"><div class="pt-posdemo-head"><p><b>' + T('Coba lapisan integrasi') + '</b><span>' + T('Kirim kejadian dari POS dan lihat cara lapisan ini mencatatnya.') + '</span></p><div class="pt-posdemo-btns">' +
        [['sale', 'Transaksi masuk', 'receipt'], ['dup', 'Kiriman ganda', 'copy'], ['fail', 'Gangguan jaringan', 'wifi'], ['void', 'Void', 'receipt-off'], ['rec', 'Rekonsiliasi', 'list-details']].map(function (b) {
          return '<button type="button" class="btn btn-secondary btn-sm" data-pt="pos" data-v="' + b[0] + '">' + ic(b[2], 16) + '<span class="btn-label">' + T(b[1]) + '</span></button>';
        }).join('') + '<button type="button" class="btn btn-ghost btn-sm" data-pt="pos" data-v="reset" aria-label="' + T('Ulang') + '" title="' + T('Ulang') + '">' + ic('refresh', 16) + '</button></div></div>' +
      '<div class="pt-posdemo-body"><ol class="pt-poslog" id="ptPosLog" aria-live="polite">' + posLog() + '</ol><div class="pt-posbal" id="ptPosBal">' + posBal() + '</div></div></div>';
  }
  function posLog() {
    var L = st.pos.log;
    if (!L.length) return '<li class="pt-poslog-empty">' + T('Belum ada kejadian. Mulai dengan Transaksi masuk.') + '</li>';
    return L.slice(-6).reverse().map(function (e) { var v = e.qa == null ? e.v : Object.assign({}, e.v, { a: qty(e.qa, 'struk') }); return '<li class="is-' + e.kind + '">' + ic(e.icon, 16) + '<span>' + T(e.t, v) + '</span></li>'; }).join('');
  }
  function posBal() {
    return '<div><span>' + T('Saldo poin member contoh') + '</span><b class="num">' + num(st.pos.bal) + '</b></div><div><span>' + T('Entri ledger') + '</span><b class="num">' + num(st.pos.entries) + '</b></div><div><span>' + T('Struk tercatat') + '</span><b class="num">' + num(st.pos.recs.filter(function (r) { return r.ok; }).length) + '</b></div>';
  }
  var AMOUNTS = [85000, 120000, 46000, 230000, 64000];
  function posEvent(k) {
    var S = st.pos;
    function add(kind, icon, t, v) { S.log.push({ kind: kind, icon: icon, t: t, v: v }); if (S.log.length > 30) S.log.shift(); }
    function rc(n) { return 'C-' + String(1040 + n); }
    if (k === 'reset') st.pos = { log: [], recs: [], bal: 0, entries: 0, n: 0 };
    else if (k === 'sale' || k === 'fail') {
      var amt = AMOUNTS[S.n % AMOUNTS.length], pts = Math.floor(amt / 10000), r = { id: rc(++S.n), amt: amt, pts: pts, ok: false, voided: false };
      S.recs.push(r);
      if (k === 'sale') { r.ok = true; S.bal += pts; S.entries++; add('ok', 'circle-check', 'Struk {r} ({a}) dinormalisasi dan dicatat: +{p} poin.', { r: r.id, a: rp(amt), p: pts }); }
      else {
        add('warn', 'wifi', 'Struk {r} gagal terkirim. Masuk antrian, dicoba lagi otomatis.', { r: r.id });
        setTimeout(function () { if (st.pos !== S) return; r.ok = true; S.bal += pts; S.entries++; add('ok', 'repeat', 'Percobaan ulang struk {r} berhasil: +{p} poin.', { r: r.id, p: pts }); drawPos(); }, 1400);
      }
    } else if (k === 'dup') {
      var last = S.recs.filter(function (x) { return x.ok; }).slice(-1)[0];
      if (!last) add('info', 'info-circle', 'Belum ada struk untuk dikirim ulang.', {});
      else add('info', 'key', 'Struk {r} sudah tercatat. Kiriman kedua diabaikan, poin tidak dobel.', { r: last.id });
    } else if (k === 'void') {
      var v = S.recs.filter(function (x) { return x.ok && !x.voided; }).slice(-1)[0];
      if (!v) add('info', 'info-circle', 'Belum ada struk yang bisa dibatalkan.', {});
      else { v.voided = true; S.bal -= v.pts; S.entries++; add('void', 'receipt-refund', 'Struk {r} dibatalkan: entri balik −{p} poin. Entri lama tetap ada.', { r: v.id, p: v.pts }); }
    } else if (k === 'rec') {
      var pos = S.recs.length, ok = S.recs.filter(function (x) { return x.ok; }).length;
      add(pos === ok ? 'ok' : 'warn', 'list-details', pos === ok ? 'Rekonsiliasi: {a} di POS, {b} tercatat. Cocok.' : 'Rekonsiliasi: {a} di POS, {b} tercatat. Selisih dikirim ulang.', { b: ok });
      S.log[S.log.length - 1].qa = pos;
    }
    drawPos();
  }
  function drawPos() { var a = document.getElementById('ptPosLog'), b = document.getElementById('ptPosBal'); if (a) a.innerHTML = posLog(); if (b) b.innerHTML = posBal(); }

  /* entitlement matrix: 1 = included, 'a' = add-on, '' = not included, other text = a value */
  var MXCOLS = ['gratis', 'launch', 'growth', 'scale', 'enterprise'];
  var MX = [
    { g: 'Kuota', rows: [
      ['limit.brands', 'Merek', ['1', '1', '1', '3', 'Kontrak']],
      ['limit.outlets', 'Outlet', ['1', '1', '3', '10', 'Kontrak']],
      ['limit.users', 'User', ['2', '3', '10', '25', 'Kontrak']],
      ['limit.members', 'Member', ['300', '3.000', '15.000', '75.000', 'Kontrak']],
      ['limit.pos_connectors', 'Konektor POS', ['', '1', '3', '10', 'Kontrak']]] },
    { g: 'Loyalty', rows: [
      ['member.page', 'Halaman member tanpa aplikasi', [1, 1, 1, 1, 1]],
      ['loyalty.points_stamps', 'Poin dan stempel', ['Pilih satu', 1, 1, 1, 1]],
      ['loyalty.tiers', 'Level member', ['', 1, 1, 1, 1]],
      ['loyalty.vouchers', 'Voucher', ['', 1, 1, 1, 1]],
      ['loyalty.cross_brand', 'Loyalty lintas merek', ['', '', '', 'a', 1]]] },
    { g: 'Integrasi dan kasir', rows: [
      ['pos.connector', 'Integrasi POS', ['', 1, 1, 1, 1]],
      ['api.access', 'API dan webhook', ['', 'a', 'a', 1, 1]],
      ['pos.providea_cashier', 'Kasir Providea, untuk outlet tanpa POS terhubung', ['a', 'a', 'a', 'a', 'a']]] },
    { g: 'Pesan dan kampanye', rows: [
      ['notify.transaction', 'Notifikasi transaksi', [1, 1, 1, 1, 1]],
      ['segments.custom', 'Segmen sendiri', ['', '', 1, 1, 1]],
      ['campaign.email', 'Kampanye email', ['', '', 1, 1, 1]],
      ['campaign.whatsapp', 'Kampanye WhatsApp', ['', '', 1, 1, 1]],
      ['automation.birthday', 'Pesan ulang tahun', ['', '', 1, 1, 1]],
      ['automation.journey', 'Otomasi journey', ['', '', 'a', 1, 1]],
      ['whatsapp.automation', 'WhatsApp otomatis', ['', '', 'a', 'a', 1]]] },
    { g: 'Laporan', rows: [
      ['dashboard.basic', 'Dashboard dasar', [1, 1, 1, 1, 1]],
      ['reports.retention', 'Laporan retensi dan outlet', ['', '', 1, 1, 1]],
      ['reports.export', 'Ekspor laporan', ['', '', 1, 1, 1]],
      ['analytics.rfm_clv', 'RFM dan CLV', ['', 'a', 'a', 1, 1]],
      ['company.dashboard', 'Dashboard company lintas merek', ['', '', '', 1, 1]]] },
    { g: 'Tim dan layanan', rows: [
      ['brand.no_badge', 'Tanpa badge Providea', ['', 1, 1, 1, 1]],
      ['roles.advanced', 'Peran lanjutan', ['', '', '', 1, 1]],
      ['support.priority', 'Dukungan prioritas', ['', '', '', 1, 1]],
      ['whitelabel', 'White label dan domain sendiri', ['', '', '', '', 1]],
      ['sla', 'SLA', ['', '', '', '', 1]]] }
  ];
  function mxCell(v) {
    if (v === 1) return '<span class="pt-yes">' + ic('check', 18) + '<span class="sr-only">' + T('Termasuk') + '</span></span>';
    if (v === 'a') return '<span class="tag nt-tag tag-sm">' + T('Add-on') + '</span>';
    if (v === '') return '<span class="sr-only">' + T('Tidak termasuk') + '</span>';
    return '<span class="pt-mxv num">' + T(v) + '</span>';
  }
  function matrixBody() {
    return '<div class="pt-mx-switch pt-seg" role="radiogroup" aria-label="' + T('Pilih paket') + '">' + MXCOLS.map(function (k) {
        return '<button type="button" role="radio" aria-checked="' + (st.mx === k) + '" data-pt="mx" data-v="' + k + '">' + pname(plan(k)) + '</button>';
      }).join('') + '</div>' +
      '<table class="nt-table pt-mx" data-show="' + st.mx + '"><thead><tr>' + th('letter-case', T('Fitur dan feature key')) + MXCOLS.map(function (k) { return th('square-check', pname(plan(k)), ' data-p="' + k + '"'); }).join('') + '</tr></thead><tbody>' +
      MX.map(function (g) {
        return '<tr class="nt-grp"><th colspan="6" scope="colgroup"><span>' + T(g.g) + '</span><span class="nt-count num">' + g.rows.length + '</span></th></tr>' + g.rows.map(function (r) {
          return '<tr><th scope="row"><span class="pt-mx-name">' + T(r[1]) + '</span><span class="pt-key" translate="no">' + r[0] + '</span></th>' + r[2].map(function (v, i) { return '<td data-p="' + MXCOLS[i] + '">' + mxCell(v) + '</td>'; }).join('') + '</tr>';
        }).join('');
      }).join('') + '</tbody></table>';
  }
  function secArsitektur() {
    return section('arsitektur',
      para(T('Satu platform melayani banyak company. Data setiap company terpisah. Layanan bersama dipakai semua tenant.')) +
      h2('multi-tenant') +
      embed('multi-tenant', T('Tiga company contoh di satu platform. Kotak kecil adalah outlet.'), '<div class="pt-fig">' + tenantSVG(true) + tenantSVG(false) + '</div>', 'stack-2') +
      bullets([
        lead(T('Tenant scope:'), T('setiap baris data membawa ID company. Query tanpa tenant ditolak.')),
        lead(T('Tagihan per company:'), T('merek dan outlet di bawah satu company masuk satu tagihan.')),
        lead(T('Data di Jakarta:'), T('server dan cadangan di Jakarta, sesuai UU PDP.'))
      ]) +
      h2('integrasi-pos') +
      para(T('Satu lapisan untuk semua sumber transaksi. Sekarang iSeller, nanti POS lain dan e-commerce.')) +
      '<ol class="nt-ol">' + POS_STEPS.map(function (p) { return '<li>' + lead(T(p[0]) + ':', T(p[1])) + '</li>'; }).join('') + '</ol>' +
      embed('integrasi-pos', T('Simulasi. Struk dan poin di sini contoh.'), posTool(), 'plug-connected') +
      h2('entitlement') +
      para(T('Aplikasi mengecek feature key, bukan nama paket. Paket, add-on, dan kontrak hanya mengisi daftar key untuk setiap company.')) +
      db({ id: 'db-entitlement', icon: 'key', title: T('Entitlement per paket'), body: '<div id="ptMx">' + matrixBody() + '</div>', foot: T('Kosong berarti tidak termasuk. Fitur datang bertahap sesuai roadmap.') }));
  }

  /* ══ 8. billing lifecycle (tool) ══ */
  var STATES = [
    { k: 'trial', n: 'Trial', c: 'Uji coba', dot: 'info', team: 'Semua fitur paket yang dicoba terbuka.', mem: 'Kartu, poin, dan voucher berjalan normal.', next: 'Bayar: Active. Tidak bayar: kembali ke Gratis, data tetap.' },
    { k: 'active', n: 'Active', c: 'Lunas, berjalan', dot: 'success', team: 'Semua fitur paket dan add-on aktif.', mem: 'Berjalan normal.', next: 'Invoice berikutnya terbit di awal periode.' },
    { k: 'pastdue', n: 'Past Due', c: 'Lewat jatuh tempo', dot: 'warning', team: 'Fitur tetap jalan. Pengingat dikirim ke pemilik.', mem: 'Berjalan normal.', next: 'Bayar: Active. Belum bayar: Grace.' },
    { k: 'grace', n: 'Grace', c: 'Masa tenggang', dot: 'warning', team: 'Banner tagihan di dashboard. Kampanye baru ditahan.', mem: 'Kartu dan poin berjalan normal.', next: 'Bayar: Active. Tenggang habis: Suspended.' },
    { k: 'suspended', n: 'Suspended', c: 'Hanya baca', dot: 'danger', team: 'Dashboard hanya baca. Kampanye dan pesan berhenti.', mem: 'Poin yang sudah ada tetap terlihat.', next: 'Bayar: Active. Tidak dilanjutkan: Cancelled.' },
    { k: 'cancelled', n: 'Cancelled', c: 'Berhenti', dot: 'neutral', team: 'Akses berakhir. Data bisa diekspor dulu.', mem: 'Halaman member ditutup. Data dihapus setelah masa simpan, sesuai UU PDP.', next: 'Bisa berlangganan lagi kapan saja.' }
  ];
  var EDGES = ['Bayar', 'Jatuh tempo lewat', 'Belum bayar', 'Tenggang habis', 'Tidak dilanjutkan'];
  function stateNode(s, x, y, w, h, small) {
    var on = st.state === s.k;
    return '<g class="pt-st' + (on ? ' is-on' : '') + '" data-pt="state" data-v="' + s.k + '" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + esc(s.n + ': ' + T(s.c)) + '">' +
      '<rect class="pt-st-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (small ? 12 : 14) + '"/>' +
      '<circle class="pt-dot-' + s.dot + '" cx="' + (x + (small ? 18 : 22)) + '" cy="' + (y + (small ? 22 : 30)) + '" r="5"/>' +
      '<text class="pt-sv-h2' + (small ? ' pt-sv-h3' : '') + '" x="' + (x + (small ? 30 : 36)) + '" y="' + (y + (small ? 27 : 36)) + '">' + esc(s.n) + '</text>' +
      '<text class="pt-sv-mut' + (small ? ' pt-sv-sm' : '') + '" x="' + (x + (small ? 16 : 20)) + '" y="' + (y + (small ? 45 : 60)) + '">' + esc(T(s.c)) + '</text></g>';
  }
  function billSVG(wide) {
    var id = 'ptArr' + (wide ? 'W' : 'N'), m = 'url(#' + id + ')';
    var s = '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9" class="pt-sv-arrow"/></marker></defs>';
    if (wide) {
      var w = 164, h = 80, gap = (1200 - 6 * w) / 5, y = 96, xs = STATES.map(function (_, i) { return i * (w + gap); });
      for (var i = 0; i < 5; i++) {
        var x1 = xs[i] + w / 2 + 24, x2 = xs[i + 1] + w / 2 - 24;
        s += '<path class="pt-sv-edge" d="M' + x1 + ' ' + y + 'C' + x1 + ' ' + (y - 50) + ' ' + x2 + ' ' + (y - 50) + ' ' + x2 + ' ' + (y - 4) + '" marker-end="' + m + '"/>' +
          '<text class="pt-sv-el" x="' + ((x1 + x2) / 2) + '" y="' + (y - 52) + '" text-anchor="middle">' + esc(T(EDGES[i])) + '</text>';
      }
      var by = y + h + 54, ax = xs[1] + w / 2;
      s += '<path class="pt-sv-edge is-back" d="M' + (xs[4] + w / 2) + ' ' + (y + h) + 'V' + by + 'H' + ax + 'V' + (y + h + 4) + '" marker-end="' + m + '"/>' +
        '<path class="pt-sv-edge is-back" d="M' + (xs[2] + w / 2) + ' ' + (y + h) + 'V' + by + '"/><path class="pt-sv-edge is-back" d="M' + (xs[3] + w / 2) + ' ' + (y + h) + 'V' + by + '"/>' +
        '<text class="pt-sv-el is-back" x="' + ((ax + xs[4] + w / 2) / 2) + '" y="' + (by + 26) + '" text-anchor="middle">' + esc(T('Pembayaran masuk: kembali ke Active')) + '</text>';
      STATES.forEach(function (s0, i) { s += stateNode(s0, xs[i], y, w, h); });
      return '<svg class="pt-svg pt-svg-wide pt-billsvg" viewBox="0 0 1200 270" aria-label="' + esc(T('Diagram status billing')) + '" role="group">' + s + '</svg>';
    }
    var nx = 70, nw = 290, nh = 58, step = 104, ys = STATES.map(function (_, i) { return 6 + i * step; });
    for (var j = 0; j < 5; j++) {
      var ya = ys[j] + nh + 3, yb = ys[j + 1] - 4, ex = nx + 40;
      s += '<path class="pt-sv-edge" d="M' + ex + ' ' + ya + 'V' + yb + '" marker-end="' + m + '"/><text class="pt-sv-el pt-sv-sm" x="' + (ex + 14) + '" y="' + ((ya + yb) / 2 + 4) + '">' + esc(T(EDGES[j])) + '</text>';
    }
    var lx = 22, ay = ys[1] + nh / 2;
    s += '<path class="pt-sv-edge is-back" d="M' + nx + ' ' + (ys[4] + nh / 2) + 'H' + lx + 'V' + ay + 'H' + (nx - 4) + '" marker-end="' + m + '"/>' +
      '<path class="pt-sv-edge is-back" d="M' + nx + ' ' + (ys[2] + nh / 2) + 'H' + lx + '"/><path class="pt-sv-edge is-back" d="M' + nx + ' ' + (ys[3] + nh / 2) + 'H' + lx + '"/>' +
      '<text class="pt-sv-el is-back pt-sv-sm" transform="translate(12 ' + ((ys[1] + ys[4]) / 2 + nh / 2) + ') rotate(-90)" text-anchor="middle">' + esc(T('Pembayaran masuk')) + '</text>';
    STATES.forEach(function (s0, i) { s += stateNode(s0, nx, ys[i], nw, nh, true); });
    return '<svg class="pt-svg pt-svg-narrow pt-billsvg" viewBox="0 0 360 ' + (ys[5] + nh + 6) + '" aria-label="' + esc(T('Diagram status billing')) + '" role="group">' + s + '</svg>';
  }
  function stateDetail() {
    var s = STATES.filter(function (x) { return x.k === st.state; })[0];
    return '<div class="pt-stdet-h"><span class="pt-stdot pt-bg-' + s.dot + '"></span><b>' + s.n + '</b><span class="pt-muted">' + T(s.c) + '</span></div>' +
      '<dl class="pt-stdet-l"><div><dt>' + T('Tim merek') + '</dt><dd>' + T(s.team) + '</dd></div><div><dt>' + T('Member') + '</dt><dd>' + T(s.mem) + '</dd></div><div><dt>' + T('Selanjutnya') + '</dt><dd>' + T(s.next) + '</dd></div></dl>';
  }
  function secBilling() {
    return section('billing',
      para(T('Enam status, dari uji coba sampai berhenti. Pilot memakai invoice manual. Mesin billing dengan status ini masuk fase 2.')) +
      embed('billing', T('Ketuk status untuk melihat dampaknya bagi tim merek dan member.'), '<div class="pt-fig pt-billfig" id="ptBillSvg">' + billSVG(true) + billSVG(false) + '</div><div class="pt-stdet" id="ptStDet" aria-live="polite">' + stateDetail() + '</div>', 'calendar-dollar') +
      toggle(T('Semua status dalam satu daftar'), bullets(STATES.map(function (s) { return lead(s.n + ' (' + T(s.c) + '):', T(s.team) + ' ' + T(s.next)); }))));
  }
  function drawState() {
    document.querySelectorAll('#ptBillSvg .pt-st').forEach(function (g) { var on = g.getAttribute('data-v') === st.state; g.classList.toggle('is-on', on); g.setAttribute('aria-pressed', on); });
    var d = document.getElementById('ptStDet'); if (d) d.innerHTML = stateDetail();
  }

  /* ══ 9. roadmap board ══ */
  var ROAD = [
    { k: 'Pilot', when: '20 hari kerja, Desember 2026', dot: 'success', items: ['Fondasi tenant, merek, dan outlet', 'Peran (RBAC) dan entitlement', 'Member tanpa aplikasi, poin, dan stempel', 'Konektor POS pertama', 'Kasir Providea untuk outlet tanpa POS terhubung', 'Invoice manual'] },
    { k: 'Fase 2', when: 'Setelah pilot terbukti', dot: 'info', items: ['Mesin billing', 'Onboarding self-serve', 'Segmen dan kampanye', 'Dashboard rujukan iSeller'] },
    { k: 'Fase 3', when: 'Setelah fase 2', dot: 'neutral', items: ['Otomasi', 'Loyalty lintas merek', 'RFM dan CLV', 'API'] },
    { k: 'Fase 4', when: 'Setelah fase 3', dot: 'neutral', items: ['POS lain', 'White label', 'Franchise', 'Dashboard partner'] }
  ];
  function secRoadmap() {
    var board = '<div class="nt-board">' + ROAD.map(function (r) {
      return '<div class="nt-col"><div class="nt-col-h"><span class="tag tag-sm nt-tag"><span class="nt-dot pt-bg-' + r.dot + '"></span>' + T(r.k) + '</span><span class="nt-count num">' + r.items.length + '</span></div>' +
        '<p class="nt-col-when">' + ic('calendar-event', 14) + T(r.when) + '</p>' +
        '<ul class="nt-cards-list">' + r.items.map(function (x) { return '<li class="nt-card">' + T(x) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
    return section('roadmap',
      para(T('Fondasi multi-tenant masuk sejak pilot. Billing self-serve menunggu pilot terbukti.')) +
      db({ id: 'db-roadmap', icon: 'route', title: T('Urutan bangun'), views: [['board', 'Papan', 'layout-kanban']], view: 'board', viewAct: 'noop', body: board }));
  }

  /* ══ 10. revenue simulator (tool) ══ */
  var SIM = [['launch', 100], ['growth', 100], ['scale', 40]];
  function presetOn(k) { var p = PRESETS[k]; return p.launch === st.sim.launch && p.growth === st.sim.growth && p.scale === st.sim.scale; }
  function simIn() {
    return '<div class="pt-sim-presets" role="group" aria-label="' + T('Skenario') + '">' + [['konservatif', 'Konservatif'], ['agresif', 'Agresif']].map(function (k) {
        var p = PRESETS[k[0]];
        return '<button type="button" class="pt-preset" data-pt="preset" data-v="' + k[0] + '" aria-pressed="' + presetOn(k[0]) + '"><b>' + T(k[1]) + '</b><span>' + T('{a} Launch, {b} Growth, {c} Scale', { a: p.launch, b: p.growth, c: p.scale }) + '</span><span class="num">' + T('MRR {m}', { m: rp(mrr(p)) }) + '</span></button>';
      }).join('') + '</div>' +
      SIM.map(function (s) {
        var p = plan(s[0]);
        return '<div class="pt-range"><div class="pt-range-top"><label for="ps-' + s[0] + '">' + T('Klien {p}', { p: pname(p) }) + '</label><output class="num" id="ps-' + s[0] + '-o" for="ps-' + s[0] + '">' + qty(st.sim[s[0]], 'klien') + '</output></div>' +
          '<input type="range" id="ps-' + s[0] + '" min="0" max="' + s[1] + '" step="1" value="' + st.sim[s[0]] + '" data-in="sim" data-k="' + s[0] + '" style="--v:' + (st.sim[s[0]] / s[1] * 100) + '%">' +
          '<p class="pt-hint">' + T('{p} per klien per bulan', { p: rp(p.m) }) + '</p></div>';
      }).join('');
  }
  function simOut() {
    var m = mrr(st.sim), n = st.sim.launch + st.sim.growth + st.sim.scale;
    var parts = SIM.map(function (s) { return { k: s[0], v: st.sim[s[0]] * plan(s[0]).m }; });
    return '<div class="pt-kpis"><div class="pt-kpi is-main"><span>' + T('MRR bulan ke-12') + '</span><b class="num">' + rp(m) + '</b><p class="pt-kpi-arr"><span>' + T('ARR') + '</span><b class="num">' + rp(m * 12) + '</b></p></div>' +
      '<div class="pt-kpi"><span>' + T('Klien berbayar') + '</span><b class="num">' + num(n) + '</b></div>' +
      '<div class="pt-kpi"><span>' + T('Rata-rata per klien (ARPA)') + '</span><b class="num">' + rp(n ? m / n : 0) + '</b></div></div>' +
      '<div class="pt-mix"><p class="pt-plan-h">' + T('Komposisi MRR') + '</p><div class="pt-mix-bar" aria-hidden="true">' + parts.map(function (x) { return '<span class="pt-mix-' + x.k + '" style="width:' + (m ? x.v / m * 100 : 0) + '%"></span>'; }).join('') + '</div>' +
      '<ul class="pt-mix-leg">' + parts.map(function (x) { return '<li><span class="pt-sw pt-mix-' + x.k + '"></span><span>' + pname(plan(x.k)) + '</span><b class="num">' + rp(x.v) + '</b><span class="pt-muted num">' + (m ? Math.round(x.v / m * 100) : 0) + '%</span></li>'; }).join('') + '</ul></div>';
  }
  function secSimulasi() {
    return section('simulasi',
      callout('warning', 'alert-triangle', '<b>' + T('Simulasi, bukan target resmi.') + '</b> ' + T('Geser jumlah klien per paket untuk melihat MRR dan ARR di bulan ke-12.')) +
      embed('simulasi', T('Simulasi, bukan target resmi. Hanya biaya paket, tanpa tambahan.'), '<div class="pt-sim"><div id="ptSimIn" class="pt-sim-in">' + simIn() + '</div><div id="ptSimOut" class="pt-sim-out" aria-live="polite">' + simOut() + '</div></div>', 'chart-line') +
      toggle(T('Yang belum termasuk dan yang dipantau'), bullets([
        T('Belum termasuk tambahan, add-on, setup, PPN, dan biaya operasional.'),
        T('Pantau juga churn, CAC, ARPA, margin kotor, dan jumlah klien yang mengambil add-on.')
      ])));
  }
  function drawSim(all) {
    if (all) { var a = document.getElementById('ptSimIn'); if (a) a.innerHTML = simIn(); }
    else {
      SIM.forEach(function (s) { var o = document.getElementById('ps-' + s[0] + '-o'), r = document.getElementById('ps-' + s[0]); if (o) o.textContent = qty(st.sim[s[0]], 'klien'); if (r) r.style.setProperty('--v', (st.sim[s[0]] / s[1] * 100) + '%'); });
      document.querySelectorAll('.pt-preset').forEach(function (b) { b.setAttribute('aria-pressed', presetOn(b.getAttribute('data-v'))); });
    }
    var b = document.getElementById('ptSimOut'); if (b) b.innerHTML = simOut();
  }

  /* ══ 11. why ══ */
  function secKenapa() {
    return section('kenapa',
      para(T('Lima hal yang tetap kami pegang di model ini.')) +
      bullets([
        lead(T('Tanpa aplikasi.'), T('Member daftar dan memakai kartu lewat WhatsApp, web, dan Wallet. Tidak ada yang perlu diunduh.')),
        lead(T('Izin per kanal, data di Jakarta.'), T('Member memilih sendiri email atau WhatsApp. Data disimpan di Jakarta, sesuai UU PDP.')),
        lead(T('Poin tidak bisa diubah manual.'), T('Setiap poin tercatat di ledger. Koreksi dibuat sebagai entri baru, lengkap dengan alasan.')),
        lead(T('Email dulu, biaya kanal rendah.'), T('Promo dikirim lewat email dulu. WhatsApp dipakai saat perlu, dan biayanya tampil sebelum kirim.')),
        lead(T('Bekerja dengan iSeller.'), T('Transaksi dari POS masuk otomatis ke poin member.') + ' <span class="tag tag-warning tag-sm">' + T('Tahap pilot') + '</span>')
      ], 'nt-ul-loose') +
      callout('brand', 'mail', '<b>' + T('Bahas model ini dengan kami.') + '</b> ' + T('Kirim pertanyaan atau catatan ke {mail}. Kami balas lewat email.', { mail: '<a class="nt-link" href="mailto:hello@providea.com.au?subject=' + encodeURIComponent(T('Model bisnis Providea Loyalty')) + '">hello@providea.com.au</a>' }) +
        ' <a class="nt-link" href="../masuk.html#demo">' + T('Coba demo') + '</a>'));
  }

  /* ══ shell: page tree, top strip, mini contents ══ */
  function treeItem(t, lvl) {
    var kids = t[3], open = st.tw[t[0]];
    return '<li><div class="nt-ti-row" style="--lvl:' + lvl + '">' +
      (kids ? '<button type="button" class="nt-tw" data-pt="tw" data-v="' + t[0] + '" aria-expanded="' + !!open + '" aria-label="' + esc(T(open ? 'Tutup {x}' : 'Buka {x}', { x: T(t[1]) })) + '">' + ic('chevron-right', 14) + '</button>' : '<span class="nt-tw-sp"></span>') +
      '<a class="nt-ti" href="#' + t[0] + '" data-sec="' + t[0] + '" title="' + esc(T(t[1])) + '">' + ic(t[2], 16) + '<span>' + T(t[1]) + '</span></a></div>' +
      (kids ? '<ul' + (open ? '' : ' hidden') + '>' + kids.map(function (c) { return treeItem(c, lvl + 1); }).join('') + '</ul>' : '') + '</li>';
  }
  function sidebar() {
    return '<aside class="nt-side" id="ntSide" aria-label="' + esc(T('Daftar isi')) + '">' +
      '<div class="nt-side-top"><a class="nt-ws" href="../index.html"><span class="nt-ws-logo">' + P.mark(16) + '</span><span class="nt-ws-name">Providea Loyalty</span></a>' +
      '<button type="button" class="icon-btn nt-side-x" data-pt="drawer" data-v="0" aria-label="' + esc(T('Tutup daftar isi')) + '">' + ic('x', 18) + '</button></div>' +
      '<p class="nt-side-l">' + T('Dokumen') + '</p>' +
      '<ul class="nt-tree"><li><div class="nt-ti-row" style="--lvl:0"><span class="nt-tw-sp is-open">' + ic('chevron-down', 14) + '</span><a class="nt-ti is-root" href="#top" data-sec="top">' + ic('presentation-analytics', 16) + '<span>' + T('Model bisnis') + '</span></a></div>' +
      '<ul>' + TOC.map(function (t) { return treeItem(t, 1); }).join('') + '</ul></li></ul>' +
      '<div class="nt-side-foot"><a class="nt-ti" href="../harga.html">' + ic('tag', 16) + '<span>' + T('Harga resmi') + '</span></a>' +
      '<a class="nt-ti" href="../masuk.html#demo">' + ic('player-play', 16) + '<span>' + T('Coba demo') + '</span></a>' +
      '<a class="nt-ti" href="mailto:hello@providea.com.au">' + ic('mail', 16) + '<span>hello@providea.com.au</span></a></div></aside>';
  }
  function topStrip() {
    var L = P.lang(), dark = (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
    return '<button type="button" class="nt-menu" data-pt="drawer" data-v="1" aria-controls="ntSide" aria-expanded="false">' + ic('list-tree', 18) + '<span>' + T('Daftar isi') + '</span></button>' +
      '<nav class="nt-crumb" aria-label="' + esc(T('Lokasi halaman')) + '"><a href="../index.html"><span class="nt-crumb-mark">' + P.mark(14) + '</span><span>Providea Loyalty</span></a><span class="nt-crumb-sep" aria-hidden="true">/</span>' +
      '<a href="#top" aria-current="page">' + ic('presentation-analytics', 15) + '<span>' + T('Model bisnis') + '</span></a></nav>' +
      '<div class="nt-top-r"><span class="nt-edited">' + T('Diperbarui 28 Nov 2026') + '</span>' +
      '<span class="lang-seg" role="group" aria-label="' + esc(T('Bahasa')) + '">' + [['id', 'ID', 'Bahasa Indonesia'], ['en', 'EN', 'English']].map(function (l) {
        return '<button type="button" data-act="setLang" data-v="' + l[0] + '" aria-pressed="' + (L === l[0]) + '" lang="' + l[0] + '" title="' + l[2] + '"><span aria-hidden="true">' + l[1] + '</span><span class="sr-only">' + l[2] + '</span></button>';
      }).join('') + '</span>' +
      '<button type="button" class="icon-btn" data-pt="theme" aria-label="' + esc(T('Ganti tema')) + '" title="' + esc(T('Ganti tema')) + '">' + ic(dark ? 'sun' : 'moon', 18) + '</button></div>';
  }
  function miniToc() {
    var hs = document.querySelectorAll('.nt-doc .nt-h1, .nt-doc .nt-h2'), toc = document.getElementById('ntToc');
    if (!toc) return;
    toc.innerHTML = '<p class="nt-toc-t">' + T('Di halaman ini') + '</p>' + [].map.call(hs, function (h) {
      var id = h.classList.contains('nt-h1') ? h.parentNode.id : h.id;
      return '<a class="nt-toc-a ' + (h.classList.contains('nt-h1') ? 'is-h1' : 'is-h2') + '" href="#' + id + '" data-sec="' + id + '"><i aria-hidden="true"></i><span>' + esc(h.textContent) + '</span></a>';
    }).join('');
  }
  function render() {
    document.title = T('Model bisnis') + ' · Providea Loyalty';
    app.innerHTML = '<div class="nt" id="nt">' + sidebar() + '<div class="nt-scrim" data-pt="drawer" data-v="0" hidden></div>' +
      '<div class="nt-main"><header class="nt-top" id="ntTop">' + topStrip() + '</header>' +
      '<main class="nt-doc" id="ntDoc">' + pageHead() + secRingkasan() + '<hr class="nt-hr">' + secStruktur() + '<hr class="nt-hr">' + secPaket() + '<hr class="nt-hr">' + secKalkulator() + '<hr class="nt-hr">' +
      secAddon() + '<hr class="nt-hr">' + secPendapatan() + '<hr class="nt-hr">' + secArsitektur() + '<hr class="nt-hr">' + secBilling() + '<hr class="nt-hr">' + secRoadmap() + '<hr class="nt-hr">' +
      secSimulasi() + '<hr class="nt-hr">' + secKenapa() +
      '<p class="nt-end">' + T('Providea Loyalty · Model bisnis · draf 28 Nov 2026') + '</p></main></div>' +
      '<nav class="nt-toc" id="ntToc" aria-label="' + esc(T('Di halaman ini')) + '"></nav></div>';
    miniToc(); spy();
  }
  function drawBill() {
    document.querySelectorAll('.pt-bill [role=radio]').forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-v') === st.bill); });
    var pl = document.getElementById('ptPlans'); if (pl) pl.innerHTML = plansBody();
    drawCalc(false);
  }
  function go(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' }); }
  var lastFocus = null;
  function drawer(open) {
    var nt = document.getElementById('nt'), sc = nt && nt.querySelector('.nt-scrim'), btn = document.querySelector('.nt-menu');
    if (!nt) return;
    nt.classList.toggle('is-drawer', open); if (sc) sc.hidden = !open; if (btn) btn.setAttribute('aria-expanded', open);
    if (open) { lastFocus = document.activeElement; setTimeout(function () { var a = nt.querySelector('.nt-side .nt-ti.is-on') || nt.querySelector('.nt-side .nt-ti'); if (a) a.focus(); }, 30); }
    else if (lastFocus && lastFocus.focus) { lastFocus.focus(); lastFocus = null; }
  }

  var ACT = {
    noop: function () {},
    drawer: function (el) { drawer(el.getAttribute('data-v') === '1'); },
    theme: function () { P.ACT.theme(); var t = document.getElementById('ntTop'); if (t) { t.innerHTML = topStrip(); var b = t.querySelector('[data-pt=theme]'); if (b) b.focus(); } },
    tw: function (el) { var k = el.getAttribute('data-v'); st.tw[k] = !st.tw[k]; el.setAttribute('aria-expanded', st.tw[k]); el.setAttribute('aria-label', T(st.tw[k] ? 'Tutup {x}' : 'Buka {x}', { x: label(k) })); var ul = el.closest('li').querySelector('ul'); if (ul) ul.hidden = !st.tw[k]; },
    anchor: function (el) {
      var id = el.getAttribute('data-v'), url = location.href.split('#')[0] + '#' + id;
      try { history.replaceState(null, '', '#' + id); } catch (e) {}
      go(id);
      var done = function () { P.toast(T('Tautan disalin'), 'link'); };
      try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, function () {}); } catch (e) {}
    },
    pview: function (el) { st.pview = el.getAttribute('data-v'); document.querySelectorAll('#db-paket [role=tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-v') === st.pview); }); var pl = document.getElementById('ptPlans'); if (pl) pl.innerHTML = plansBody(); },
    bill: function (el) { st.bill = st.calc.bill = el.getAttribute('data-v'); drawBill(); },
    role: function (el) { st.role = el.getAttribute('data-v'); clampScope(); drawTree(); },
    addBrand: function () {
      if (st.tree.length >= MAX_BRANDS) return;
      var b = st.tree.some(function (x) { return x.name === 'Bobs'; }) ? { n: st.nextBrand } : { name: 'Bobs' };
      st.nextBrand++; b.outlets = [freeName()]; st.tree.push(b); drawTree(); drawCalc(true);
      var nb = document.querySelector('[data-pt="addBrand"]'); if (nb) nb.focus();
    },
    delBrand: function (el) { if (st.tree.length < 2) return; st.tree.splice(+el.getAttribute('data-i'), 1); clampScope(); drawTree(); drawCalc(true); var nb = document.querySelector('[data-pt="addBrand"]'); if (nb) nb.focus(); },
    addOutlet: function (el) { var i = el.getAttribute('data-i'), b = st.tree[+i]; if (!b || b.outlets.length >= MAX_OUTLETS) return; b.outlets.push(freeName()); drawTree(); drawCalc(true); var nb = document.querySelector('[data-pt="addOutlet"][data-i="' + i + '"]'); if (nb) nb.focus(); },
    delOutlet: function (el) { var i = el.getAttribute('data-i'), b = st.tree[+i]; if (!b || b.outlets.length < 2) return; b.outlets.splice(+el.getAttribute('data-j'), 1); clampScope(); drawTree(); drawCalc(true); var nb = document.querySelector('[data-pt="addOutlet"][data-i="' + i + '"]'); if (nb) nb.focus(); },
    resetTree: function () { st.tree = tree0(); st.nextBrand = 3; clampScope(); drawTree(); drawCalc(true); },
    treeToCalc: function () {
      var c = counts(); st.calc.brands = Math.min(FIELDS.brands.max, c.b); st.calc.outlets = Math.max(c.b, c.o);
      if (st.calc.plan === 'gratis' && (c.b > 1 || c.o > 1)) st.calc.plan = c.b > 1 ? 'scale' : 'growth';
      drawCalc(true); go('kalkulator-tool');
    },
    calcPlan: function (el) { st.calc.plan = el.getAttribute('data-v'); drawCalc(true); go('kalkulator-tool'); },
    plan: function (el) { var fromOut = !!el.closest('.pt-out'); st.calc.plan = el.getAttribute('data-v'); drawCalc(true); if (fromOut) { var b = document.querySelector('.pt-planseg [aria-checked=true]'); if (b) b.focus(); } },
    example: function () { var keep = st.calc.bill; st.calc = calc0(); st.calc.bill = keep; drawCalc(true); },
    inc: function (el) { var f = el.getAttribute('data-f'); setField(f, st.calc[f] + FIELDS[f].step); },
    dec: function (el) { var f = el.getAttribute('data-f'); setField(f, st.calc[f] - FIELDS[f].step); },
    pos: function (el) { posEvent(el.getAttribute('data-v')); },
    mx: function (el) { st.mx = el.getAttribute('data-v'); var t = document.querySelector('.pt-mx'); if (t) t.setAttribute('data-show', st.mx); document.querySelectorAll('.pt-mx-switch [role=radio]').forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-v') === st.mx); }); },
    state: function (el) { st.state = el.getAttribute('data-v'); drawState(); },
    preset: function (el) { var p = PRESETS[el.getAttribute('data-v')]; st.sim = { launch: p.launch, growth: p.growth, scale: p.scale }; drawSim(true); }
  };
  app.addEventListener('click', function (e) {
    var a = e.target.closest('[data-pt]');
    if (a && !a.disabled) { var f = ACT[a.getAttribute('data-pt')]; if (f) { e.preventDefault(); f(a, e); } return; }
    /* a link in the page tree closes the drawer */
    var l = e.target.closest('.nt-side a[href^="#"]'); if (l && document.getElementById('nt').classList.contains('is-drawer')) drawer(false);
  });
  app.addEventListener('keydown', function (e) {
    var g = e.target.closest && e.target.closest('g[data-pt]');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ACT[g.getAttribute('data-pt')](g); return; }
    var r = e.target.closest && e.target.closest('[role=radiogroup] [role=radio], [role=tablist] [role=tab]');
    if (r && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {
      var all = [].slice.call(r.parentNode.querySelectorAll('[role=radio], [role=tab]')), i = all.indexOf(r) + (/Right|Down/.test(e.key) ? 1 : -1);
      var nx = all[(i + all.length) % all.length]; e.preventDefault(); nx.click();
      if (nx.isConnected) nx.focus(); else { var same = document.querySelector('[data-pt="' + nx.getAttribute('data-pt') + '"][data-v="' + nx.getAttribute('data-v') + '"][role]'); if (same) same.focus(); }
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var nt = document.getElementById('nt'); if (nt && nt.classList.contains('is-drawer')) drawer(false); } });
  app.addEventListener('input', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-in'); if (!k) return;
    if (k === 'sim') { st.sim[el.getAttribute('data-k')] = +el.value; drawSim(false); return; }
    if (FIELDS[k]) { var digits = el.value.replace(/\D/g, ''); setField(k, digits ? +digits : 0, true); }
  });
  app.addEventListener('change', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-in'); if (!k) return;
    if (k === 'rb') { st.rb = +el.value; drawTree(); var s = document.querySelector('[data-in=rb]'); if (s) s.focus(); }
    else if (k === 'ro') { st.ro = el.value; drawTree(); var s2 = document.querySelector('[data-in=ro]'); if (s2) s2.focus(); }
    else if (k === 'addon') {
      var i = st.calc.addons.indexOf(el.value);
      if (el.checked && i < 0) st.calc.addons.push(el.value); else if (!el.checked && i >= 0) st.calc.addons.splice(i, 1);
      drawCalc(false);
    } else if (FIELDS[k]) el.value = num(st.calc[k]);
  });
  app.addEventListener('focusout', function (e) { var el = e.target, k = el.getAttribute && el.getAttribute('data-in'); if (k && FIELDS[k]) el.value = num(st.calc[k]); });

  /* scroll spy: the page tree and the mini contents follow the section in view */
  var spyOn = false, ticking = false;
  function spy() {
    if (!spyOn) { spyOn = true; addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; mark(); }); } }, { passive: true }); addEventListener('resize', mark); }
    mark();
  }
  function mark() {
    var line = 44 + 96, sec = 'top', sub = '';
    TOC.forEach(function (t) {
      var s = document.getElementById(t[0]); if (s && s.getBoundingClientRect().top <= line) { sec = t[0]; sub = ''; }
      (t[3] || []).forEach(function (c) { var h = document.getElementById(c[0]); if (s && h && s.getBoundingClientRect().top <= line && h.getBoundingClientRect().top <= line) sub = c[0]; });
    });
    var cur = sub || sec, curH = cur;
    document.querySelectorAll('.nt-doc .nt-h2').forEach(function (h) { if (h.closest('.nt-sec') && h.closest('.nt-sec').id === sec && h.getBoundingClientRect().top <= line) curH = h.id; });
    document.querySelectorAll('.nt-side .nt-ti[data-sec]').forEach(function (a) { var on = a.getAttribute('data-sec') === cur; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    document.querySelectorAll('.nt-toc-a').forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('data-sec') === curH); });
  }

  P.setView('site');
  P.onLang = function () { var y = scrollY; render(); scrollTo(0, y); };
  render();
  if (location.hash) { var t0 = document.getElementById(location.hash.slice(1)); if (t0) setTimeout(function () { t0.scrollIntoView(); }, 60); }
})();
