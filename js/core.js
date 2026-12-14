/* Providea Loyalty demo: shared core (state, rules, format, i18n, overlays, demo bar).
   Plain JS, no build step. All brands, people and numbers are fictional sample data. */
(function () {
  'use strict';
  var KEY = 'pl-demo-v3';
  /* Tabler outline icons used by the v7 member screens (not in icons.js) */
  if (window.ICONS) Object.assign(window.ICONS, {
    'file-import': '<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M5 13v-8a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2h-5.5m-9.5 -2h7m-3 -3l3 3l-3 3"/>',
    'wand': '<path d="M6 21l15 -15l-3 -3l-15 15l3 3"/><path d="M15 6l3 3"/><path d="M9 3a2 2 0 0 0 2 2a2 2 0 0 0 -2 2a2 2 0 0 0 -2 -2a2 2 0 0 0 2 -2"/><path d="M19 13a2 2 0 0 0 2 2a2 2 0 0 0 -2 2a2 2 0 0 0 -2 -2a2 2 0 0 0 2 -2"/>',
    'bulb': '<path d="M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7"/><path d="M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3"/><path d="M9.7 17l4.6 0"/>',
    'bell-off': '<path d="M9.346 5.353c.21 -.129 .428 -.246 .654 -.353a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3m-1 3h-13a4 4 0 0 0 2 -3v-3a6.996 6.996 0 0 1 1.273 -3.707"/><path d="M9 17v1a3 3 0 0 0 6 0v-1"/><path d="M3 3l18 18"/>'
  });
  var DAY = 864e5, HOUR = 36e5, MIN = 6e4;

  /* ── sample brands (all fictional). One brand is active in the three demo views (pl-brand); the site pages stay Kamtono.
     The demo state is shared: the same members and sales show for every brand. Stored texts use Kamtono's words
     ("Gratis topping", outlet "Cempaka", codes "KMT-", tier ids silver/gold/platinum = 1st/2nd/3rd tier) and T() maps them
     to the active brand: first the brand dictionary (exact Indonesian key), then the English table, then names. ── */
  var BR = {
    kamtono: {
      id: 'kamtono', name: 'Kamtono', cat: 'Froyo', outlet: 'Cempaka', domain: 'kamtono.providea.id', prefix: 'KMT', pdir: 'kamtono',
      icon: 'img/kamtono/icon.webp', meta: 'Froyo · 1 outlet', wm: 'img/kamtono/wordmark.svg', wmScale: 1, goal: 10, rewardValue: 32000,
      outlets: ['Cempaka'],
      tiers: [
        { id: 'silver', name: 'Cicip', min: 0, mult: 1, look: 'silver', mean: 'Cicip: baru mencoba' },
        { id: 'gold', name: 'Doyan', min: 1500000, mult: 1.25, look: 'gold', mean: 'Doyan: sudah suka, sering datang' },
        { id: 'platinum', name: 'Sultan', min: 4000000, mult: 1.5, look: 'platinum', mean: 'Sultan: pelanggan paling royal' }
      ],
      ben: { silver: ['Voucher ulang tahun Rp25.000', 'Kabar menu khusus member'], gold: ['Gratis topping saat naik tier', 'Voucher khusus Gold (Selasa Gold)', 'Voucher ulang tahun lebih besar'], platinum: ['Beli 1 gratis 1, sebulan sekali', 'Coba menu baru lebih dulu', 'Undangan acara tasting'] },
      cats: [['froyo', 'Froyo', 'ice-cream-2'], ['topping', 'Topping', 'sparkles'], ['minum', 'Minuman', 'cup']],
      menu: [
        { id: 'p1', cat: 'froyo', name: 'Froyo Original · cup kecil', price: 32000, cup: 1, img: 'froyo-original' },
        { id: 'p2', cat: 'froyo', name: 'Froyo Original · cup sedang', price: 42000, cup: 1, img: 'froyo-original' },
        { id: 'p3', cat: 'froyo', name: 'Froyo Original · cup besar', price: 55000, cup: 1, img: 'cup-besar-granola' },
        { id: 'p4', cat: 'froyo', name: 'Froyo Mangga Ketan', price: 48000, cup: 1, img: 'mangga-ketan' },
        { id: 'p5', cat: 'froyo', name: 'Froyo Stroberi Kemangi', price: 46000, cup: 1, img: 'stroberi-kemangi' },
        { id: 'p6', cat: 'froyo', name: 'Froyo Kopi Gula Aren', price: 46000, cup: 1, img: 'kopi-gula-aren' },
        { id: 't1', cat: 'topping', name: 'Topping buah segar', price: 8000 },
        { id: 't2', cat: 'topping', name: 'Topping granola madu', price: 8000 },
        { id: 't3', cat: 'topping', name: 'Topping mochi', price: 9000 },
        { id: 't4', cat: 'topping', name: 'Saus cokelat', price: 6000 },
        { id: 'd1', cat: 'minum', name: 'Smoothie yogurt', price: 38000, img: 'smoothie-yogurt' },
        { id: 'd2', cat: 'minum', name: 'Air mineral', price: 8000 }
      ],
      catalog: [8000, 20000, 42000],
      quick: [['Cup kecil', 32000], ['Cup sedang', 42000], ['Cup besar', 55000], ['+ Topping', 8000]], sale0: { amount: 47000, cups: 1 },
      dash: { total0: 2128, owed0: 19985, seg: { 'new': 400, active: 862, risk: 286, lapsed: 580, top: 214, gold: 256 }, avg: { 'new': 68000, active: 186000, risk: 142000, lapsed: 97000, top: 1940000 }, tiers: { gold: 231, platinum: 25 } },
      dict: {}
    },
    mendaya: {
      id: 'mendaya', name: 'Mendaya Corp', cat: 'FMCG dan ritel', outlet: 'Kelapa Gading', domain: 'mendaya.providea.id', prefix: 'MDY', pdir: 'mendaya',
      icon: 'img/brands/mendaya/icon.webp', meta: 'FMCG dan ritel · 6 outlet', wmScale: 0.62, goal: 8, rewardValue: 62000, pos: 'pos',
      outlets: ['Kelapa Gading', 'Menteng', 'Kemang Raya', 'Tebet', 'BSD', 'Gading Serpong'],
      tiers: [
        { id: 'silver', name: 'Basic', min: 0, mult: 1, look: 'silver', mean: 'Basic: member baru' },
        { id: 'gold', name: 'Silver', min: 1000000, mult: 1.2, look: 'gold', mean: 'Silver: sudah sering belanja produk Mendaya' },
        { id: 'platinum', name: 'Gold', min: 3000000, mult: 1.35, look: 'copper', mean: 'Gold: pelanggan setia' },
        { id: 'diamond', name: 'Platinum', min: 6000000, mult: 1.5, look: 'platinum', mean: 'Platinum: tier tertinggi' }
      ],
      ben: { silver: ['Voucher ulang tahun Rp25.000', 'Kabar promo produk khusus member'], gold: ['Gratis sambal sachet saat naik tier', 'Voucher khusus Silver (Selasa Silver)', 'Voucher ulang tahun lebih besar'], platinum: ['Paket Mi Hemat gratis, sebulan sekali', 'Coba produk baru lebih dulu'], diamond: ['Mi Goreng 5 pak gratis, sebulan sekali', 'Undangan acara coba produk baru', 'Kasir prioritas di Mendaya Store saat ramai'] },
      cats: [['mi', 'Mi instan', 'bowl-chopsticks'], ['paket', 'Paket hemat', 'sparkles'], ['saus', 'Saus dan bumbu', 'sparkles'], ['minum', 'Minuman', 'cup']],
      menu: [
        { id: 'p1', cat: 'mi', name: 'Mi Goreng Pedas 5 pak', price: 17500, cup: 1 },
        { id: 'p2', cat: 'mi', name: 'Mi Kuah Soto 5 pak', price: 16500, cup: 1 },
        { id: 'p3', cat: 'mi', name: 'Mi Goreng Rendang 5 pak', price: 19500, cup: 1 },
        { id: 'p4', cat: 'mi', name: 'Mi Cup Ayam Bawang', price: 8500, cup: 1 },
        { id: 'p5', cat: 'paket', name: 'Paket Mi Hemat 20 pak', price: 62000, cup: 1 },
        { id: 'p6', cat: 'paket', name: 'Paket Keluarga Hemat', price: 85000, cup: 1 },
        { id: 't1', cat: 'saus', name: 'Sambal Cabai 340 ml', price: 14500 },
        { id: 't2', cat: 'saus', name: 'Saus Tomat 275 ml', price: 12000 },
        { id: 't3', cat: 'saus', name: 'Kecap Manis 520 ml', price: 19500 },
        { id: 't4', cat: 'saus', name: 'Bumbu Racik Ayam Goreng', price: 6500 },
        { id: 'd1', cat: 'minum', name: 'Teh Melati Siap Minum 350 ml', price: 6000 },
        { id: 'd2', cat: 'minum', name: 'Kopi Susu Siap Minum 250 ml', price: 9500 }
      ],
      catalog: [8000, 20000, 62000],
      quick: [['Mi Goreng Pedas 5 pak', 17500], ['Mi Kuah Soto 5 pak', 16500], ['Paket Keluarga Hemat', 85000], ['+ Sambal Cabai', 14500]], sale0: { amount: 106000, cups: 1 },
      dash: { total0: 9788, owed0: 141300, seg: { 'new': 1250, active: 4120, risk: 1640, lapsed: 2790, top: 980, gold: 2900 }, avg: { 'new': 165000, active: 452000, risk: 341000, lapsed: 233000, top: 4650000 }, tiers: { gold: 1980, platinum: 720, diamond: 200 } },
      dict: {
        'Gratis topping': 'Gratis sambal sachet',
        'Cup sedang gratis': 'Paket Mi Hemat gratis',
        'Cup kecil gratis': 'Mi Goreng 5 pak gratis',
        'Diskon 20% cup besar': 'Diskon 20% mi instan',
        'Kumpulkan 10 stempel, dapat cup kecil gratis': 'Kumpulkan 8 stempel, dapat Mi Goreng 5 pak gratis',
        'Gratis topping untuk member baru': 'Gratis sambal sachet untuk member baru',
        '{n} cup lagi, dapat cup kecil gratis.': '{n} produk lagi, dapat Mi Goreng 5 pak gratis.',
        '{n} cup lagi, cup kecil gratis': '{n} produk lagi, Mi Goreng gratis',
        'Kartu stempel penuh. Voucher cup kecil gratis dibuat otomatis.': 'Kartu stempel penuh. Voucher Mi Goreng gratis dibuat otomatis.',
        'Voucher cup kecil gratis sudah masuk ke halaman member.': 'Voucher Mi Goreng gratis sudah masuk ke halaman member.',
        'Jumlah cup froyo': 'Jumlah produk',
        '1 cup = 1 stempel': '1 produk = 1 stempel',
        '1 cup = 1 stempel.': '1 produk = 1 stempel.',
        'Poin untuk tier, stempel untuk cup.': 'Poin untuk tier, stempel untuk produk.',
        'stempel = cup kecil gratis': 'stempel = Mi Goreng gratis',
        'Setiap cup menambah satu stempel. Stempel ke-10 menjadi voucher cup kecil gratis.': 'Setiap produk menambah satu stempel. Stempel ke-8 menjadi voucher Mi Goreng 5 pak gratis.',
        'Hadiah sambutan sudah ada di Voucher: gratis topping. Tunjukkan QR ke kasir setiap belanja.': 'Hadiah sambutan sudah ada di Voucher: gratis sambal sachet. Tunjukkan QR ke kasir setiap belanja.',
        'Kamu member Silver. Voucher gratis topping sudah ada di halaman member.': 'Kamu member Basic. Voucher gratis sambal sachet sudah ada di halaman member.',
        'Halo {nama}, sudah lama tidak mampir ke Kamtono. Ada gratis topping untukmu sampai akhir bulan. Tunjukkan voucher di kasir, ya.': 'Halo {nama}, sudah lama tidak mampir ke Mendaya Store. Ada gratis sambal sachet untukmu sampai akhir bulan. Tunjukkan voucher di kasir, ya.',
        'Akhir pekan · gratis topping': 'Akhir pekan · gratis sambal sachet',
        'Poinmu cukup untuk cup sedang gratis': 'Poinmu cukup untuk Paket Mi Hemat gratis',
        'Kamu punya 186 poin. Tukar 80 poin jadi cup sedang gratis di menu Voucher.': 'Kamu punya 186 poin. Tukar 80 poin jadi Paket Mi Hemat gratis di menu Voucher.',
        'Selasa Gold: diskon 20% cup besar': 'Selasa Silver: diskon 20% mi instan',
        'Khusus member Gold dan Platinum. Tunjukkan voucher di kasir setiap Selasa sampai akhir bulan.': 'Khusus member Silver ke atas. Tunjukkan voucher di kasir setiap Selasa sampai akhir bulan.',
        'Menu baru: Froyo Mangga Ketan': 'Produk baru: Mi Goreng Rendang',
        'Sudah ada di Outlet Cempaka. Member Gold dapat topping gratis untuk menu baru minggu ini.': 'Sudah ada di Mendaya Store dan toko mitra. Member Silver ke atas dapat sambal sachet gratis untuk produk baru minggu ini.',
        'Mulai sekarang poinmu 1,25×. Hadiah naik tier: gratis topping, sudah ada di Voucher.': 'Mulai sekarang poinmu 1,2×. Hadiah naik tier: gratis sambal sachet, sudah ada di Voucher.',
        'Menu baru Mangga Ketan': 'Produk baru Mi Goreng Rendang',
        'Hadiah sambutan · gratis topping': 'Hadiah sambutan · gratis sambal sachet',
        'Hadiah naik Gold · gratis topping': 'Hadiah naik Silver · gratis sambal sachet',
        'Selasa Gold · diskon 20% cup besar': 'Selasa Silver · diskon 20% mi instan',
        'Kartu stempel penuh · cup kecil gratis': 'Kartu stempel penuh · Mi Goreng gratis',
        'Tukar 15 poin · gratis topping': 'Tukar 15 poin · gratis sambal sachet',
        'Tukar 80 poin · cup sedang gratis': 'Tukar 80 poin · Paket Mi Hemat gratis',
        '10 stempel': '8 stempel',
        'Gold dan Platinum': 'Silver ke atas',
        'Froyo · Outlet Cempaka': 'Mi instan · Mendaya Store',
        'Bilah ini menunjukkan sisa belanja sampai tier berikutnya. Gold mendapat poin 1,25×, Platinum 1,5×.': 'Bilah ini menunjukkan sisa belanja sampai tier berikutnya. Silver mendapat poin 1,2×, Gold 1,35×, Platinum 1,5×.'
      }
    },
    bobs: {
      id: 'bobs', name: 'Bobs', cat: 'Boba milk tea', outlet: 'Kemang', domain: 'bobs.providea.id', prefix: 'BOB', pdir: 'bobs',
      icon: 'img/brands/bobs/icon.webp', meta: 'Boba · 18 outlet', wm: 'img/brands/bobs/logo.webp', wmScale: 1.06, goal: 10, rewardValue: 22000, noHeadIcon: true, pos: 'pos',
      outlets: ['Kemang', 'Tebet', 'Bintaro', 'Margonda', 'Kelapa Gading', 'Alam Sutera', 'Cibubur', 'Rawamangun', 'Pluit', 'Grogol', 'Cikini', 'Pondok Indah', 'BSD', 'Gading Serpong', 'Sunter', 'Cempaka Putih', 'Pasar Minggu', 'Cinere'],
      tiers: [
        { id: 'silver', name: 'Pearl', min: 0, mult: 1, look: 'silver' },
        { id: 'gold', name: 'Gold Pearl', min: 750000, mult: 1.25, look: 'gold' },
        { id: 'platinum', name: 'Black Pearl', min: 2000000, mult: 1.5, look: 'platinum' }
      ],
      ben: { silver: ['Voucher ulang tahun Rp25.000', 'Kabar menu khusus member'], gold: ['Gratis topping boba saat naik tier', 'Voucher khusus Gold (Selasa Gold)', 'Voucher ulang tahun lebih besar'], platinum: ['Beli 1 gratis 1, sebulan sekali', 'Coba menu baru lebih dulu', 'Upsize gratis setiap hari'] },
      cats: [['boba', 'Milk tea', 'cup'], ['topping', 'Topping', 'sparkles'], ['minum', 'Lainnya', 'cup']],
      menu: [
        { id: 'p1', cat: 'boba', name: 'Brown Sugar Boba Milk', price: 28000, cup: 1, img: 'brown-sugar-boba' },
        { id: 'p2', cat: 'boba', name: 'Klasik Milk Tea', price: 22000, cup: 1, img: 'klasik-milk-tea' },
        { id: 'p3', cat: 'boba', name: 'Thai Tea Boba', price: 24000, cup: 1, img: 'thai-tea-boba' },
        { id: 'p4', cat: 'boba', name: 'Matcha Latte Boba', price: 29000, cup: 1, img: 'matcha-latte-boba' },
        { id: 'p5', cat: 'boba', name: 'Taro Milk Tea', price: 25000, cup: 1, img: 'taro-milk-tea' },
        { id: 'p6', cat: 'boba', name: 'Cheese Foam Oolong', price: 30000, cup: 1, img: 'cheese-foam-oolong' },
        { id: 't1', cat: 'topping', name: 'Boba ekstra', price: 5000 },
        { id: 't2', cat: 'topping', name: 'Pudding', price: 6000 },
        { id: 't3', cat: 'topping', name: 'Cheese foam', price: 8000 },
        { id: 't4', cat: 'topping', name: 'Grass jelly', price: 5000 },
        { id: 'd1', cat: 'minum', name: 'Upsize ke large', price: 6000 },
        { id: 'd2', cat: 'minum', name: 'Air mineral', price: 6000 }
      ],
      catalog: [5000, 20000, 28000],
      quick: [['Klasik Milk Tea', 22000], ['Brown Sugar Boba', 28000], ['Cheese Foam Oolong', 30000], ['+ Topping boba', 5000]], sale0: { amount: 50000, cups: 2 },
      dash: { total0: 26388, owed0: 295100, seg: { 'new': 4320, active: 15800, risk: 3300, lapsed: 2980, top: 2640, gold: 4100 }, avg: { 'new': 54000, active: 152000, risk: 112000, lapsed: 76000, top: 1520000 }, tiers: { gold: 3640, platinum: 460 } },
      dict: {
        'Gratis topping': 'Gratis topping boba', 'Cup sedang gratis': 'Gratis 1 boba large', 'Cup kecil gratis': 'Gratis 1 boba', 'Diskon 20% cup besar': 'Diskon 20% ukuran large',
        'Kumpulkan 10 stempel, dapat cup kecil gratis': 'Kumpulkan 10 stempel, dapat 1 boba gratis', 'Gratis topping untuk member baru': 'Gratis topping boba untuk member baru',
        '{n} cup lagi, dapat cup kecil gratis.': '{n} cup lagi, dapat 1 boba gratis.', '{n} cup lagi, cup kecil gratis': '{n} cup lagi, 1 boba gratis',
        'Kartu stempel penuh. Voucher cup kecil gratis dibuat otomatis.': 'Kartu stempel penuh. Voucher 1 boba gratis dibuat otomatis.',
        'Voucher cup kecil gratis sudah masuk ke halaman member.': 'Voucher 1 boba gratis sudah masuk ke halaman member.',
        'Jumlah cup froyo': 'Jumlah cup minuman', 'stempel = cup kecil gratis': 'stempel = 1 boba gratis',
        'Setiap cup menambah satu stempel. Stempel ke-10 menjadi voucher cup kecil gratis.': 'Setiap cup menambah satu stempel. Stempel ke-10 menjadi voucher 1 boba gratis.',
        'Hadiah sambutan sudah ada di Voucher: gratis topping. Tunjukkan QR ke kasir setiap belanja.': 'Hadiah sambutan sudah ada di Voucher: gratis topping boba. Tunjukkan QR ke kasir setiap belanja.',
        'Kamu member Silver. Voucher gratis topping sudah ada di halaman member.': 'Kamu member Silver. Voucher gratis topping boba sudah ada di halaman member.',
        'Halo {nama}, sudah lama tidak mampir ke Kamtono. Ada gratis topping untukmu sampai akhir bulan. Tunjukkan voucher di kasir, ya.': 'Halo {nama}, sudah lama tidak mampir ke Kamtono. Ada gratis topping boba untukmu sampai akhir bulan. Tunjukkan voucher di kasir, ya.',
        'Akhir pekan · gratis topping': 'Akhir pekan · gratis topping boba', 'Poinmu cukup untuk cup sedang gratis': 'Poinmu cukup untuk 1 boba large gratis',
        'Kamu punya 186 poin. Tukar 80 poin jadi cup sedang gratis di menu Voucher.': 'Kamu punya 186 poin. Tukar 80 poin jadi 1 boba large gratis di menu Voucher.',
        'Selasa Gold: diskon 20% cup besar': 'Selasa Gold: diskon 20% ukuran large',
        'Menu baru: Froyo Mangga Ketan': 'Menu baru: Matcha Latte Boba', 'Sudah ada di Outlet Cempaka. Member Gold dapat topping gratis untuk menu baru minggu ini.': 'Sudah ada di Outlet Cempaka. Member Gold dapat topping boba gratis untuk menu baru minggu ini.',
        'Mulai sekarang poinmu 1,25×. Hadiah naik tier: gratis topping, sudah ada di Voucher.': 'Mulai sekarang poinmu 1,25×. Hadiah naik tier: gratis topping boba, sudah ada di Voucher.',
        'Menu baru Mangga Ketan': 'Matcha Latte Boba baru', 'Hadiah sambutan · gratis topping': 'Hadiah sambutan · gratis topping boba', 'Hadiah naik Gold · gratis topping': 'Hadiah naik Gold · gratis topping boba',
        'Selasa Gold · diskon 20% cup besar': 'Selasa Gold · diskon 20% ukuran large', 'Kartu stempel penuh · cup kecil gratis': 'Kartu stempel penuh · 1 boba gratis',
        'Tukar 15 poin · gratis topping': 'Tukar 15 poin · gratis topping boba', 'Tukar 80 poin · cup sedang gratis': 'Tukar 80 poin · 1 boba large gratis',
        'Froyo · Outlet Cempaka': 'Boba milk tea · Outlet Cempaka'
      }
    }
  };
  var BRAND_IDS = ['kamtono', 'mendaya', 'bobs'];
  function readBrand() {
    var b = null;
    try {
      b = localStorage.getItem('pl-brand');
      if (!BR[b]) { var o = JSON.parse(localStorage.getItem('pl-board') || 'null'); if (o && BR[o.brand]) { b = o.brand; localStorage.setItem('pl-brand', b); } }
    } catch (e) {}
    return BR[b] ? b : 'kamtono';
  }
  var BRAND_K = readBrand(), DEMO = false;
  /* the brand the current page shows: the chosen one in the demo views, Kamtono on the site pages */
  function db() { return DEMO ? BRAND_K : 'kamtono'; }
  function B() { return BR[db()]; }

  /* ── i18n: Indonesian strings are the keys; window.EN holds English ── */
  var LANG = 'en'; // English by default since 24 Nov 2026 (Thomas); a saved 'id' wins
  try { LANG = localStorage.getItem('pl-lang') === 'id' ? 'id' : 'en'; } catch (e) {}
  var HAS = Object.prototype.hasOwnProperty, LEGACY_TIER = { Silver: 0, Gold: 1, Platinum: 2 };
  /* the demo views speak for the active brand: brand dictionary, then English, then brand names, outlet, code prefix and tier names */
  function brandify(r) {
    var b = BR[BRAND_K];
    if (BRAND_K !== 'kamtono') r = r.replace(/Kamtono/g, b.name).replace(/Cempaka/g, b.outlet).replace(/KMT-/g, b.prefix + '-');
    /* tier names are editable by the owner: escaped where they enter a string */
    return r.replace(/\b(Silver|Gold|Platinum)\b/g, function (m) { var t = S && S.rules && S.rules.tiers[LEGACY_TIER[m]]; return t ? esc(t.name) : m; });
  }
  /* ── safe substitution (28 Nov 2026 audit). T() fills {vars}. A value is safe by default: plain text stays text, and
     markup survives only for the small set of tags and attributes our own builders put into vars (b, strong, span, a,
     br, i, em, small; class, id, title, style, href to a page, #route or mailto, target _blank, rel, aria-label, aria-hidden, lang). Any other "<" or ">"
     is escaped, so a name, tag, address or tier typed as "<img onerror=…>" shows as text.
     Opt-outs for trusted builder HTML only: P.raw(html) for one value, T.html(s, v) for a whole call.
     T.text(s, v) is the same raw fill for text sinks that escape the result themselves (toast, modal title, esc(T.text(...))). ── */
  var TAG_OK = { b: 1, strong: 1, span: 1, a: 1, br: 1, i: 1, em: 1, small: 1 };
  var ATTR_OK = { 'class': 1, id: 1, title: 1, style: 1, href: 1, target: 1, rel: 1, 'aria-label': 1, 'aria-hidden': 1, lang: 1 };
  var STRIPPED = window.__plStripped = [];
  function safeTag(tag) {
    var m = /^<\/?([a-zA-Z][a-zA-Z0-9]*)((?:\s+[a-zA-Z-]+(?:="[^"<>]*")?)*)\s*\/?>$/.exec(tag);
    if (!m || !HAS.call(TAG_OK, m[1].toLowerCase())) return false;
    var re = /\s+([a-zA-Z-]+)(?:="([^"<>]*)")?/g, a;
    while ((a = re.exec(m[2]))) {
      var n = a[1].toLowerCase(), val = a[2] || '';
      if (!HAS.call(ATTR_OK, n)) return false;
      if (n === 'href' && !/^(#|[\w-]+\.html|mailto:|\.\.?\/)/i.test(val)) return false;
      if (n === 'style' && /url\(|expression|javascript:|@import/i.test(val)) return false;
      if (n === 'id' && !/^[\w-]+$/.test(val)) return false;
      if (n === 'target' && val !== '_blank') return false;
    }
    return true;
  }
  function safeVal(x) {
    if (x == null) return '';
    if (typeof x === 'object' && HAS.call(x, '__html')) return String(x.__html);
    x = String(x);
    if (x.indexOf('<') < 0 && x.indexOf('>') < 0) return x;
    return x.replace(/<[^<>]*>|[<>]/g, function (t) { if (t.length > 1 && safeTag(t)) return t; if (t.length > 1 && STRIPPED.length < 50) STRIPPED.push(t); return t.replace(/</g, '&lt;').replace(/>/g, '&gt;'); });
  }
  function raw(html) { return { __html: html == null ? '' : String(html) }; }
  var MISS = window.__plMiss = {};
  function tr(s, v, unsafe) {
    var k = s;
    if (DEMO && typeof k === 'string' && HAS.call(BR[BRAND_K].dict, k)) k = BR[BRAND_K].dict[k];
    var r = k;
    if (LANG === 'en' && window.EN) { if (window.EN[k]) r = window.EN[k]; else if (DEMO && typeof k === 'string' && /[a-z]{3}/i.test(k)) MISS[k] = 1; }
    if (DEMO && typeof r === 'string') r = brandify(r);
    if (v) r = r.replace(/\{(\w+)\}/g, function (m, k2) { if (!HAS.call(v, k2) || v[k2] == null) return m; return unsafe ? (typeof v[k2] === 'object' && v[k2].__html != null ? v[k2].__html : v[k2]) : safeVal(v[k2]); });
    return r;
  }
  function T(s, v) { return tr(s, v, false); }
  T.html = function (s, v) { return tr(s, v, true); };
  /* plain text for sinks that escape the whole result themselves (toast, modal title, esc(T(...)), attributes): no double escaping */
  T.text = T.html;

  /* ── format (Indonesian number format in both languages) ── */
  var nf = new Intl.NumberFormat('id-ID');
  function num(n) { return nf.format(Math.round(n)); }
  function rp(n) { return (n < 0 ? '−' : '') + 'Rp' + nf.format(Math.abs(Math.round(n))); }
  /* 2 Dec 2026 (Thomas): rupiah inputs group thousands while typing (1.000, 10.000, 1.000.000), Indonesian format in
     both languages. Mark the input data-rp, type="text" inputmode="numeric"; read it with PL.rpParse(el.value). */
  function rpFmt(n) { n = Math.round(Math.abs(+n || 0)); return n ? nf.format(n) : ''; }
  function rpParse(s) { var d = String(s == null ? '' : s).replace(/[^0-9]/g, ''); return d ? +d : 0; }
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('input[data-rp]')) return;
    var v = el.value, pos = el.selectionStart == null ? v.length : el.selectionStart, digitsLeft = v.slice(0, pos).replace(/[^0-9]/g, '').length;
    var f = rpFmt(rpParse(v)); if (f === v) return;
    el.value = f; var i = 0, seen = 0; while (i < f.length && seen < digitsLeft) { if (/[0-9]/.test(f[i])) seen++; i++; }
    try { el.setSelectionRange(i, i); } catch (x) {}
  }, true);
  function dec(n) { return String(n).replace('.', ','); }
  var MON = { id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  function fdate(t, noYear) { var d = new Date(t); return d.getDate() + ' ' + MON[LANG][d.getMonth()] + (noYear ? '' : ' ' + d.getFullYear()); }
  function fmonth(t) { var d = new Date(t); return MON[LANG][d.getMonth()] + ' ' + d.getFullYear(); }
  function ftime(t) { var d = new Date(t); return String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0'); }
  function ago(t) {
    var m = Math.round((Date.now() - t) / MIN);
    if (m < 1) return T('baru saja');
    if (m < 60) return T('{n} menit lalu', { n: m });
    var h = Math.round(m / 60); if (h < 24) return T('{n} jam lalu', { n: h });
    return T('{n} hari lalu', { n: Math.round(h / 24) });
  }
  function daysSince(t) { return Math.floor((Date.now() - t) / DAY); }
  function maskPhone(p) { return p ? p.slice(0, 4) + '-****-' + p.slice(-4) : ''; }
  function fmtPhone(p) { return p ? p.slice(0, 4) + '-' + p.slice(4, 8) + '-' + p.slice(8) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return n.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function uid(p) { return p + Math.random().toString(36).slice(2, 8); }
  /* 10 random characters without look-alikes (0 O 1 I L), PRD FR-M7-06. rng: only for repeatable sample data */
  function rand10(rng) {
    var c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 10; i++) s += c[Math.floor((rng ? rng() : crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) * c.length)];
    return s.slice(0, 5) + '-' + s.slice(5);
  }
  function code(prefix) { return 'KMT-' + prefix + '-' + rand10(); }  /* stored codes keep KMT-; vcode() shows the brand prefix */

  /* ── rules + seed ── */
  /* rules per brand (stamp goal and tiers differ). S.R holds them; S.rules is the active brand's set. */
  function rules0(b) {
    var x = BR[b || db()];
    return {
      type: 'both', earnPer: 10000, pointValue: 500, payMode: 'voucher', capSale: 50, capDay: 100, expiry: 12, basis: 'points', period: 'none',
      stampGoal: x.goal, stampReward: 'Cup kecil gratis', bday: 25000,
      tiers: x.tiers.map(function (t) { return { id: t.id, name: t.name, min: t.min, mult: t.mult }; })
    };
  }
  function rulesAll() { var o = {}; BRAND_IDS.forEach(function (b) { o[b] = rules0(b); }); return o; }
  /* S.rules reads and writes the active brand's rules; it is not saved itself (S.R is) */
  function bindRules(s) {
    Object.defineProperty(s, 'rules', { configurable: true, enumerable: false, get: function () { return s.R[db()] || s.R.kamtono; }, set: function (v) { s.R[db()] = v; } });
    return s;
  }
  var CATALOG0 = [
    { id: 'c1', title: 'Gratis topping', pts: 15, kind: 'free' },
    { id: 'c2', title: 'Potongan Rp20.000', pts: 40, kind: 'rp' },
    { id: 'c3', title: 'Cup sedang gratis', pts: 80, kind: 'free' }
  ];
  function catalog() { var v = B().catalog; return CATALOG0.map(function (c, i) { return { id: c.id, title: c.title, pts: c.pts, kind: c.kind, value: v[i] }; }); }

  /* GUID for every member (shown only under "Detail teknis" in the dashboard) */
  function guid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  /* v7 (28 Nov 2026) data version: members carry sign-up source, tags, consent log, wallet events, GUID, address and
     an optional migrated opening balance; sales carry the POS order number, gross amount, voucher and points used. */
  var DV = 7, MIG_DAYS = 25, MIG_SUM = '9f2c41d7e0b35a86c4f1e29d7b60a3c58e14f7d2096ab3c1e5f8a2d47c90b61e';
  function seed() {
    var now = Date.now();
    /* a time d days ago at clock hour h (opening hours), so sample orders never land at night */
    function day(d, h, mi) { var t = new Date(now - d * DAY); t.setHours(h, mi || 0, 0, 0); return t.getTime(); }
    var MIG = day(MIG_DAYS, 9, 30);
    function M(id, name, phone, email, spend, points, stamps, visits, joinedD, lastD, o) {
      var m = { id: id, name: name, phone: phone, email: email, spend: spend, points: points, stamps: stamps, visits: visits,
        joined: now - joinedD * DAY, last: now - lastD * DAY, promoWa: true, promoEmail: !!email, bday: '', no: '26' + String(7 + (id.length % 4)).padStart(2, '0') + '-' + String(1000 + Math.floor(spend / 997) % 9000), wallet: '',
        guid: guid(), cid: '', gender: '', dob: '', addr: null, tags: [], src: null, clog: [], creq: {}, wev: [], migr: null };
      for (var k in o) m[k] = o[k];
      /* consent given at sign-up (or imported with the old data) */
      if (m.promoWa) m.clog.push({ ch: 'wa', on: true, at: m.joined, how: m.migr ? 'import' : 'join' });
      if (m.promoEmail) m.clog.push({ ch: 'email', on: true, at: m.joined, how: m.migr ? 'import' : 'join' });
      return m;
    }
    function mig() { return { at: MIG, by: 'Admin Providea', sum: MIG_SUM }; }
    function S0(k, d, oi, code) { return { k: k, at: now - d * DAY, oi: oi == null ? 0 : oi, code: code || '' }; }
    var members = [
      M('m-rina', 'Rina Maharani', '081288304471', 'rina.maharani@example.com', 1742000, 186, 7, 38, 138, 3, { no: '2607-0412', bday: '14 Mar', wallet: 'apple', promoEmail: false, cid: 'KMT-000412', gender: 'f', dob: '1996-03-14', tags: ['Pelanggan tetap', 'Kantor sekitar'], // i18n-ok: EN in en-member7.js; shown only in the demo views
        addr: { line: 'Jl. Kemang Selatan 8', city: 'Jakarta Selatan', prov: 'DKI Jakarta', zip: '12730' }, src: S0('qr', 138, 0), migr: mig(), wev: [{ type: 'apple', at: MIG + 2 * DAY + 3 * HOUR }] }),
      M('m-bagus', 'Bagus Santoso', '081377120938', '', 4215000, 402, 4, 81, 137, 1, { bday: '2 Feb', wallet: 'samsung', cid: 'KMT-000187', gender: 'm', dob: '1990-02-02', tags: ['Pelanggan tetap', 'Pesanan besar'], src: S0('invite', 137, 0), migr: mig(), wev: [{ type: 'samsung', at: MIG + 1 * DAY + 5 * HOUR }] }), // i18n-ok: EN in en-member7.js; shown only in the demo views
      M('m-anisa', 'Anisa Rahmawati', '085711023356', 'anisa.r@example.com', 2310000, 233, 5, 46, 130, 6, { wallet: 'samsung', gender: 'f', tags: ['Kantor sekitar'], src: S0('web', 130, 0), migr: mig(), wev: [{ type: 'samsung', at: MIG + 4 * DAY }] }), // i18n-ok: EN in en-member7.js; shown only in the demo views
      M('m-kevin', 'Kevin Tanoto', '081911870214', '', 1920000, 205, 9, 40, 121, 9, { wallet: 'apple', gender: 'm', tags: ['Mahasiswa'], src: S0('wa', 121, 0), migr: mig(), wev: [{ type: 'apple', at: MIG + 3 * DAY }] }),
      M('m-citra', 'Citra Ayuningtyas', '082122485510', 'citra.ayu@example.com', 1588000, 171, 5, 33, 110, 14, { promoWa: false, gender: 'f', tags: ['Keluarga'], src: S0('kol', 110, 1, 'KOL-RINAEATS'), migr: mig() }),
      M('m-laras', 'Laras Kinanti', '087820116645', '', 1120000, 112, 6, 25, 97, 4, { override: 'gold', overrideWhy: 'Kompensasi keluhan pesanan 2 Nov, disetujui pemilik', gender: 'f', tags: ['Pelanggan tetap'], src: S0('qr', 97, 0), migr: mig() }), // i18n-ok: EN in en-member7.js; shown only in the demo views
      M('m-hendra', 'Hendra Wijaya', '081564450021', '', 640000, 64, 6, 14, 88, 41, { gender: 'm', tags: ['Kantor sekitar'], src: S0('invite', 88, 0), migr: mig() }), // i18n-ok: EN in en-member7.js; shown only in the demo views
      M('m-melati', 'Melati Sari', '089611237780', '', 380000, 38, 8, 8, 52, 12, { tags: ['Mahasiswa'], src: S0('web', 52, 0), migr: mig() }),
      M('m-putri', 'Putri Anggraini', '081287765501', 'putri.ang@example.com', 96000, 9, 2, 2, 5, 2, { gender: 'f', tags: ['Pengikut KOL'], src: S0('kol', 5, 0, 'KOL-RINAEATS') }),
      M('m-gilang', 'Gilang Ramadhan', '085280014472', '', 210000, 21, 4, 4, 18, 8, { gender: 'm', tags: ['Mahasiswa'], src: S0('web', 18, 0) }),
      M('m-yosef', 'Yosef Manurung', '081298870035', '', 455000, 45, 1, 10, 126, 72, { gender: 'm', tags: ['Keluarga'], src: S0('qr', 126, 2), migr: mig() }),
      M('m-teguh', 'Teguh Prasetyo', '087755612209', '', 95000, 9, 2, 2, 115, 96, { gender: 'm', tags: ['Pesan antar'], src: S0('wa', 115, 0), migr: mig() }) // i18n-ok: EN in en-member7.js; shown only in the demo views
    ];
    var byId = {}; members.forEach(function (m) { byId[m.id] = m; });
    /* Hendra replied BERHENTI; Teguh asked the cashier to stop WhatsApp promos (switched off by staff, see audit) */
    byId['m-hendra'].promoWa = false; byId['m-hendra'].clog.push({ ch: 'wa', on: false, at: now - 31 * DAY, how: 'stop' });
    byId['m-teguh'].promoWa = false; byId['m-teguh'].clog.push({ ch: 'wa', on: false, at: now - 10 * DAY - 2 * HOUR, how: 'staff', by: 'Fajar Nugroho' });

    var vouchers = [
      { id: 'v-r1', memberId: 'm-rina', title: 'Gratis topping', src: 'Hadiah naik Gold', code: 'KMT-GT7-Q4MM9-EPXBC', at: day(22, 15, 20), exp: now + 42 * DAY, kind: 'free', value: 8000 },
      { id: 'v-r2', memberId: 'm-rina', title: 'Diskon 20% cup besar', src: 'Selasa Gold', camp: 'k2', code: 'KMT-SG2-K8PHC-UQB5V', at: now - 8 * DAY, exp: now + 12 * DAY, tier: 'gold', kind: 'pct', value: 20 },
      { id: 'v-r0', memberId: 'm-rina', title: 'Gratis topping', src: 'Hadiah sambutan', code: 'KMT-WL8-H2DFZ-3HCVK', at: now - 138 * DAY, exp: now - 40 * DAY, kind: 'free', value: 8000, used: { at: now - 136 * DAY, by: 'Ayu', outlet: 'Cempaka', ref: 'C-000873' } },
      { id: 'v-r3', memberId: 'm-rina', title: 'Cup kecil gratis', src: 'Kartu stempel penuh', code: 'KMT-ST4-R7KDV-VXGND', exp: now + 41 * DAY, kind: 'free', value: 32000 },
      { id: 'v-r4', memberId: 'm-rina', title: 'Potongan Rp20.000', src: 'Tukar poin', code: 'KMT-TP0-M3DUZ-CVBWG', at: day(11, 20, 5), exp: now + 19 * DAY, kind: 'rp', value: 20000 },
      { id: 'v-b0', memberId: 'm-bagus', title: 'Diskon 20% cup besar', src: 'Selasa Gold', camp: 'k2', code: 'KMT-SG7-B3NU6-EKQEU', at: now - 8 * DAY, exp: now + 12 * DAY, tier: 'gold', kind: 'pct', value: 20 },
      { id: 'v-b2', memberId: 'm-bagus', title: 'Cup kecil gratis', src: 'Kartu stempel penuh', code: 'KMT-ST2-B8WDV-KU5YF', exp: now + 49 * DAY, kind: 'free', value: 32000 },
      { id: 'v-b1', memberId: 'm-bagus', title: 'Beli 1 gratis 1', src: 'Platinum bulanan', code: 'KMT-PB1-7RXTG-BCQQC', at: now - 19 * DAY, exp: now + 11 * DAY, tier: 'platinum', kind: 'free', value: 42000 },
      { id: 'v-a1', memberId: 'm-anisa', title: 'Diskon 20% cup besar', src: 'Selasa Gold', camp: 'k2', code: 'KMT-SG4-A9FD9-HXXV9', at: now - 8 * DAY, exp: now + 12 * DAY, tier: 'gold', kind: 'pct', value: 20 },
      { id: 'v-p1', memberId: 'm-putri', title: 'Gratis topping', src: 'Hadiah sambutan', code: 'KMT-WL3-N6TSY-UQ3MR', at: now - 5 * DAY, exp: now + 25 * DAY, kind: 'free', value: 8000 },
      { id: 'v-k1', memberId: 'm-kevin', title: 'Diskon 20% cup besar', src: 'Selasa Gold', camp: 'k2', code: 'KMT-SG5-W2CBV-VPBHB', at: now - 8 * DAY, exp: now + 12 * DAY, tier: 'gold', kind: 'pct', value: 20 },
      { id: 'v-g1', memberId: 'm-gilang', title: 'Gratis topping', src: 'Hadiah sambutan', code: 'KMT-WL6-G2HV8-RNKH4', at: now - 18 * DAY, exp: now + 12 * DAY, kind: 'free', value: 8000 },
      { id: 'v-y1', memberId: 'm-yosef', title: 'Gratis topping', src: 'Kangen Kamtono', camp: 'k4', code: 'KMT-KK2-Y5T5U-DNVB8', at: now - 16 * DAY, exp: now - 2 * DAY, kind: 'free', value: 8000 }
    ];
    var vById = {}; vouchers.forEach(function (v) { vById[v.id] = v; });

    /* POS orders since the migration (25 days ago), plus the two members who joined after it (Putri, Gilang).
       O(member, days ago, hour offset, gross, {m: tier multiplier, cups, pay: points used, v: voucher id, cut: voucher Rp, void, by, oi}) */
    var ords = [];
    function O(mid, d, h, gross, x) { ords.push({ mid: mid, at: d ? day(d, h, (d * 17 + ords.length * 7) % 55) : now - h * HOUR, gross: gross, x: x || {} }); }
    O('m-rina', 23, 14, 42000, { m: 1 }); O('m-rina', 19, 13, 46000, { m: 1.25, reward: 'v-r3', oi: 1 }); O('m-rina', 16, 12, 62000, { m: 1.25, pay: 60 }); O('m-rina', 13, 15, 74000, { m: 1.25, v: 'v-r3', cut: 32000 });
    O('m-rina', 9, 16, 55000, { m: 1.25, v: 'v-r4', cut: 20000, oi: 1 }); O('m-rina', 7, 12, 42000, { m: 1.25 }); O('m-rina', 5, 19, 64000, { m: 1.25, cups: 2 }); O('m-rina', 3, 15, 47000, { m: 1.25, by: 'Lia' });
    O('m-bagus', 22, 11, 72000, { m: 1.5 }); O('m-bagus', 18, 17, 46000, { m: 1.5, oi: 2 }); O('m-bagus', 15, 12, 110000, { m: 1.5, cups: 2 }); O('m-bagus', 11, 13, 64000, { m: 1.5, reward: 'v-b2' });
    O('m-bagus', 6, 18, 87000, { m: 1.5, cups: 2, v: 'v-b0', cut: 11000 }); O('m-bagus', 3, 12, 58000, { m: 1.5, oi: 1 }); O('m-bagus', 0, 25 / 60, 64000, { m: 1.5 });
    O('m-anisa', 20, 12, 52000, { m: 1.25 }); O('m-anisa', 13, 13, 46000, { m: 1.25 }); O('m-anisa', 6, 12, 55000, { m: 1.25, v: 'v-a1', cut: 11000, by: 'Lia' });
    O('m-kevin', 17, 15, 42000, { m: 1.25 }); O('m-kevin', 9, 14, 64000, { m: 1.25, oi: 1 });
    O('m-kevin', 0, 135 / 60, 460000, { m: 1.25, void: 'Salah input nominal' }); O('m-kevin', 0, 130 / 60, 46000, { m: 1.25, by: 'Lia' });
    O('m-citra', 21, 16, 46000, { m: 1.25, oi: 1 }); O('m-citra', 14, 12, 42000, { m: 1.25 });
    O('m-laras', 22, 13, 42000, { m: 1 }); O('m-laras', 13, 16, 46000, { m: 1.25 }); O('m-laras', 6, 15, 32000, { m: 1.25 }); O('m-laras', 0, 48 / 60, 42000, { m: 1.25 });
    O('m-melati', 19, 14, 38000, { m: 1 }); O('m-melati', 12, 16, 42000, { m: 1, by: 'Lia' });
    O('m-putri', 5, 13, 46000, { m: 1, by: 'Lia' }); O('m-putri', 0, 80 / 60, 50000, { m: 1, by: 'Lia' });
    O('m-gilang', 18, 12, 70000, { m: 1 }); O('m-gilang', 14, 15, 58000, { m: 1, v: 'v-g1', cut: 8000 }); O('m-gilang', 11, 13, 40000, { m: 1, oi: 1 }); O('m-gilang', 8, 17, 50000, { m: 1 });
    ords.sort(function (a, b) { return a.at - b.at; });
    var log = [], n = 1180;
    ords.forEach(function (o, i) {
      var x = o.x, rec = 'C-00' + (++n), payRp = (x.pay || 0) * 500, paid = o.gross - (x.cut || 0) - payRp;
      var pts = Math.min(50, Math.floor(Math.floor(paid / 10000) * (x.m || 1))), by = x.by || 'Ayu';
      var sl = { id: 'l' + n, kind: 'sale', memberId: o.mid, at: o.at, amount: paid, gross: o.gross, points: pts, stamps: x.cups || 1, receipt: rec, by: by, outlet: 'Cempaka', oi: x.oi || 0, channel: i % 3 ? 'pos' : 'kasir', paidPoints: x.pay || 0 };
      if (x.v) { sl.vch = x.v; var v = vById[x.v]; v.used = { at: o.at - 40000, by: by, outlet: 'Cempaka', ref: rec }; if (!v.at) v.at = o.at - 3 * DAY; log.push({ id: 'lv' + n, kind: 'voucher', memberId: o.mid, at: o.at - 40000, title: v.title, by: by, outlet: 'Cempaka', ref: rec, vid: v.id }); }
      if (x.pay) log.push({ id: 'lp' + n, kind: 'pay', memberId: o.mid, at: o.at - 60000, points: -x.pay, amount: payRp, by: by, outlet: 'Cempaka', ref: rec });
      if (x.reward) { vById[x.reward].at = o.at + 1000; vById[x.reward].fromRef = rec; }
      if (x.void) { sl.void = true; sl.voidWhy = x.void; sl.voidAt = o.at + 4 * MIN; sl.voidBy = 'Ayu Kartika'; }
      log.push(sl);
    });
    var voidRec = log.filter(function (l) { return l.void; })[0].receipt;
    log.push({ id: 'l-tier1', kind: 'tier', memberId: 'm-rina', at: day(22, 15, 20), title: 'Gold', by: 'Sistem' });
    log.push({ id: 'l-red1', kind: 'redeem', memberId: 'm-rina', at: day(11, 20, 5), points: -40, title: 'Potongan Rp20.000', by: 'Rina', vid: 'v-r4' });
    log.push({ id: 'l-v1', kind: 'voucher', memberId: 'm-rina', at: day(136, 16, 40), title: 'Gratis topping', by: 'Ayu', outlet: 'Cempaka', ref: 'C-000873', vid: 'v-r0' });
    log.push({ id: 'l-exp1', kind: 'expire', memberId: 'm-yosef', at: day(6, 0, 5), points: -12, title: 'Poin dari belanja 12 bulan lalu' }); // i18n-ok: EN in en-member7.js; shown only in the demo views
    log.push({ id: 'l-join1', kind: 'join', memberId: 'm-rina', at: day(138, 14, 10), by: 'QR meja kasir', outlet: 'Cempaka' });
    log.push({ id: 'l-join2', kind: 'join', memberId: 'm-putri', at: day(5, 12, 50), by: 'Kode KOL', outlet: 'Cempaka' }); // i18n-ok: EN in en-member7.js; shown only in the demo views
    log.push({ id: 'l-join3', kind: 'join', memberId: 'm-gilang', at: day(18, 11, 40), by: 'Website', outlet: 'Cempaka' });
    log.push({ id: 'l-tier2', kind: 'tier', memberId: 'm-laras', at: day(17, 10, 15), title: 'Gold', by: 'Fajar (manual)' });
    log.sort(function (a, b) { return b.at - a.at; });
    /* last visit follows the latest valid sale */
    log.forEach(function (l) { if (l.kind === 'sale' && !l.void && byId[l.memberId] && l.at > byId[l.memberId].last) byId[l.memberId].last = l.at; });
    var inbox = [
      { id: 'i1', memberId: 'm-rina', ch: 'wallet', title: 'Poinmu cukup untuk cup sedang gratis', body: 'Kamu punya 186 poin. Tukar 80 poin jadi cup sedang gratis di menu Voucher.', at: now - 5 * DAY, read: false },
      { id: 'i2', memberId: 'm-rina', ch: 'wa', title: 'Selasa Gold: diskon 20% cup besar', body: 'Khusus member Gold dan Platinum. Tunjukkan voucher di kasir setiap Selasa sampai akhir bulan.', at: now - 8 * DAY, read: false },
      { id: 'i3', memberId: 'm-rina', ch: 'wallet', title: 'Menu baru: Froyo Mangga Ketan', body: 'Sudah ada di Outlet Cempaka. Member Gold dapat topping gratis untuk menu baru minggu ini.', at: now - 9 * DAY, read: true },
      { id: 'i4', memberId: 'm-rina', ch: 'wa', title: 'Selamat, kamu naik ke Gold', body: 'Mulai sekarang poinmu 1,25×. Hadiah naik tier: gratis topping, sudah ada di Voucher.', at: now - 22 * DAY, read: true }
    ];
    var campaigns = [
      { id: 'k1', name: 'Poin hampir cukup', seg: 'active', ch: ['email'], at: now - 5 * DAY, sent: 512, read: 196, used: 58, cost: 0, status: 'sent' },
      { id: 'k2', name: 'Selasa Gold', seg: 'gold', ch: ['wa'], at: now - 8 * DAY, sent: 231, read: 201, used: 64, cost: waBill(231).total, status: 'sent' },
      { id: 'k3', name: 'Menu baru Mangga Ketan', seg: 'all', ch: ['wallet'], at: now - 9 * DAY, sent: 1310, read: 0, used: 188, cost: 0, status: 'sent' },
      { id: 'k4', name: 'Kangen Kamtono', seg: 'risk', ch: ['wa'], at: now - 16 * DAY, sent: 286, read: 233, used: 41, cost: waBill(286).total, status: 'sent' }
    ];
    var vtpl = [
      { id: 'vt1', name: 'Hadiah sambutan · gratis topping', trigger: 'Saat daftar', tier: 'all', issued: 2140, used: 1426, on: true },
      { id: 'vt2', name: 'Hadiah naik Gold · gratis topping', trigger: 'Naik ke Gold', tier: 'gold', issued: 231, used: 152, on: true },
      { id: 'vt3', name: 'Ulang tahun · potongan Rp25.000', trigger: 'Bulan ulang tahun', tier: 'all', issued: 164, used: 97, on: true },
      { id: 'vt4', name: 'Selasa Gold · diskon 20% cup besar', trigger: 'Campaign', tier: 'gold', issued: 256, used: 64, on: true },
      { id: 'vt5', name: 'Kartu stempel penuh · cup kecil gratis', trigger: '10 stempel', tier: 'all', issued: 318, used: 271, on: true },
      { id: 'vt6', name: 'Platinum bulanan · beli 1 gratis 1', trigger: 'Tiap bulan', tier: 'platinum', issued: 75, used: 49, on: true },
      { id: 'vt7', name: 'Tukar 15 poin · gratis topping', trigger: 'Tukar poin', tier: 'all', issued: 402, used: 377, on: true },
      { id: 'vt8', name: 'Tukar 40 poin · potongan Rp20.000', trigger: 'Tukar poin', tier: 'all', issued: 188, used: 161, on: true },
      { id: 'vt9', name: 'Tukar 80 poin · cup sedang gratis', trigger: 'Tukar poin', tier: 'all', issued: 64, used: 51, on: true }
    ];
    var staff = [
      { id: 's1', name: 'Sinta Wirawan', role: 'owner', outlet: 'Semua outlet', last: now - 10 * MIN, joins: null },
      { id: 's2', name: 'Fajar Nugroho', role: 'lead', outlet: 'Cempaka', last: now - 3 * HOUR, joins: [102, 150] },
      { id: 's3', name: 'Ayu Kartika', role: 'cashier', outlet: 'Cempaka', last: now - 4 * MIN, joins: [168, 200] },
      { id: 's4', name: 'Lia Safitri', role: 'cashier', outlet: 'Cempaka', last: now - 26 * HOUR, joins: [142, 200] }
    ];
    var audit = [
      { at: now - 131 * MIN, who: 'Ayu Kartika', what: 'Membatalkan penjualan {r} (alasan: {why})', v: { r: voidRec, why: 'Salah input nominal' } },
      { at: now - 5 * DAY, who: 'Sinta Wirawan', what: 'Mengekspor {n} member ke CSV', v: { n: '2.140' } },
      { at: now - 10 * DAY - 2 * HOUR, who: 'Fajar Nugroho', what: 'Mematikan promo {c} untuk {m} (alasan: {why})', v: { c: 'WhatsApp', m: 'Teguh Prasetyo', why: 'Pelanggan minta berhenti di kasir' } }, // i18n-ok: EN in en-member7.js; shown only in the demo views
      { at: now - 17 * DAY, who: 'Fajar Nugroho', what: 'Mengubah tier {m} ke {t} (alasan: {why})', v: { m: 'Laras Kinanti', t: 'Gold', why: 'Kompensasi keluhan pesanan 2 Nov' } },
      { at: now - 24 * DAY, who: 'Sinta Wirawan', what: 'Mengubah aturan tier dan poin', v: {} },
      { at: MIG, who: 'Admin Providea', what: 'Mengimpor saldo awal {n} member dari {f}', v: { n: '2.098', f: '@mig' } } // i18n-ok: EN in en-member7.js; shown only in the demo views
    ];
    return bindRules({ v: 2, rv: 2, dv: DV, R: rulesAll(), members: members, log: log, vouchers: vouchers, inbox: inbox, campaigns: campaigns, vtpl: vtpl, staff: staff, audit: audit, checkins: [], me: 'm-rina', receiptNo: n });
  }

  var S;
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v === 2) {
        /* older saves kept one rules set (Kamtono, tiers Silver/Gold/Platinum): keep it as Kamtono's, give the tiers Kamtono's names */
        if (!s.R) { s.R = rulesAll(); if (s.rules) s.R.kamtono = s.rules; }
        delete s.rules;
        BRAND_IDS.forEach(function (b) { if (!s.R[b]) s.R[b] = rules0(b); });
        if ((s.rv || 0) < 2) { BRAND_IDS.forEach(function (b) { s.R[b].tiers.forEach(function (t, i) { if (LEGACY_TIER[t.name] === i && BR[b].tiers[i]) t.name = BR[b].tiers[i].name; }); }); s.rv = 2; }
        /* 29 Nov 2026 (deck review): tiers rise on a points target, with no time window */
        if (s.rv < 3) { BRAND_IDS.forEach(function (b) { var R = s.R[b]; R.basis = 'points'; R.period = 'none'; R.tiers.forEach(function (t) { t.period = 'none'; if (t.pts == null) t.pts = Math.round((t.min || 0) / (R.earnPer || 10000)); }); }); s.rv = 3; }
        /* saves from before v7 have members without source, consent log or order links: take the v7 sample members,
           sales, vouchers and inbox, and keep everything else (rules, campaigns, outlets, staff, other modules' data) */
        if (s.dv !== DV) { var f = seed(); ['members', 'log', 'vouchers', 'inbox', 'checkins', 'audit', 'me', 'receiptNo'].forEach(function (k) { s[k] = f[k]; }); delete s.wa; s.dv = DV; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e2) {} }
        return bindRules(s);
      }
    } catch (e) {}
    return seed();
  }
  function save() { if (window.PLAPI && window.PLAPI.on) return; /* API data never overwrites the browser demo */ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  /* demo reset also forgets what a visitor typed into the ask/access forms and the demo session (28 Nov 2026 audit) */
  function reset() { try { ['pl-visited', 'pl-ask-me', 'pl-asks'].forEach(function (k) { localStorage.removeItem(k); }); localStorage.removeItem(KEY); sessionStorage.removeItem('pl-session'); } catch (e) {} S = seed(); save(); }
  /* demo stamp card on the landing: which views a visitor has opened */
  function visited() { try { return JSON.parse(localStorage.getItem('pl-visited') || '{}') || {}; } catch (e) { return {}; } }
  function visit(k) { try { var v = visited(); if (!v[k]) { v[k] = 1; localStorage.setItem('pl-visited', JSON.stringify(v)); } } catch (e) {} }
  S = load();

  /* ── domain helpers ── */
  function member(id) { return S.members.filter(function (m) { return m.id === id; })[0]; }
  function tierById(id) { var ts = S.rules.tiers; return ts.filter(function (t) { return t.id === id; })[0] || (id === 'diamond' ? ts[ts.length - 1] : undefined); }
  function tierOf(m) {
    if (m.override) { var o = tierById(m.override); if (o) return o; }
    if (m.apiTier) { var a = tierById(m.apiTier); if (a) return a; } /* API mode (js/api.js): the backend computes the tier */
    var t = S.rules.tiers[0];
    S.rules.tiers.forEach(function (x) { if (m.spend >= x.min) t = x; });
    return t;
  }
  /* tier ids are ranks: silver = 1st tier, gold = 2nd, platinum = 3rd, diamond = 4th (Mendaya). Names, colour and meaning come from the brand. */
  function tierDef(t) { var d = B().tiers.filter(function (x) { return x.id === (t && t.id); })[0]; return d || {}; }
  function tierLook(t) { return tierDef(t).look || (t && t.id) || 'silver'; }
  function tierMean(t) { var m = tierDef(t).mean; return m ? T(m) : ''; }
  /* a stored tier (id, or a name saved by an older version or another brand) shown with the active brand's name */
  function tn(x) {
    if (x == null || x === '') return '';
    var t = tierById(x); if (t) return t.name;
    var i = LEGACY_TIER[x];
    if (i == null) BRAND_IDS.forEach(function (b) { BR[b].tiers.forEach(function (d, j) { if (d.name === x) i = j; }); });
    t = i != null ? S.rules.tiers[Math.min(i, S.rules.tiers.length - 1)] : null;
    return t ? t.name : x;
  }
  /* benefits per tier, for the member page and the tier screen */
  function benefits(t) {
    /* benefits edited in the dashboard (t.ben, js/dash-program.js) win; else the brand's defaults by tier id */
    var i = S.rules.tiers.indexOf(t), list = (Array.isArray(t.ben) ? t.ben : (B().ben[t.id] || [])).map(function (b) { return T(b); });
    return [i <= 0 ? T('1 poin tiap Rp10.000') : T('Poin {x}×', { x: dec(t.mult) })].concat(list);
  }
  /* outlet and voucher code as stored (Kamtono words) → the active brand */
  function ol(name) { return name === 'Cempaka' ? B().outlet : name; }
  function vcode(c) { return String(c || '').replace(/^KMT-/, B().prefix + '-'); }
  function vcodeIn(c) { return String(c || '').trim().toUpperCase().replace(/^(MDY|BOB)-/, 'KMT-'); }
  /* tier points: 1 per earnPer of all spend, before tier multipliers. Redeeming points never lowers them. */
  function tierPts(m) { if (m.apiTierPts != null) return m.apiTierPts; /* API mode: the backend's tier measure */ return Math.floor((m.spend || 0) / (S.rules.earnPer || 10000)); }
  function tierTarget(t) { return t.pts != null ? +t.pts : Math.round((t.min || 0) / (S.rules.earnPer || 10000)); }
  function nextTier(m) { var t = tierOf(m), i = S.rules.tiers.indexOf(t); return S.rules.tiers[i + 1] || null; }
  function earnFor(amount, m) { return Math.min(S.rules.capSale, Math.floor(Math.floor(amount / S.rules.earnPer) * tierOf(m).mult)); }
  /* what n WhatsApp promo messages cost the brand: Meta's rate, our 10% service fee, then VAT on both (PRD FR-M11b-08) */
  function waBill(n) {
    var msg = n * 586.33, fee = msg * 0.1, ppn = (msg + fee) * 0.11;
    return { msg: msg, fee: fee, ppn: ppn, total: Math.round(msg + fee + ppn) }; /* only the total is rounded (BR-M11b-05) */
  }
  /* pay with points on a bill: at most payCap % of it, at least payMin points (PRD FR-M4-16). max 0 = not available */
  function payLimit(m, bill) {
    var R = S.rules, cap = R.payCap == null ? 50 : R.payCap, min = Math.max(1, R.payMin == null ? 10 : R.payMin), max = Math.min(m.points, Math.floor(bill * cap / 100 / R.pointValue));
    return { cap: cap, min: min, max: max >= min ? max : 0 };
  }
  function earnedToday(m) { var d = new Date(); d.setHours(0, 0, 0, 0); return S.log.filter(function (l) { return l.memberId === m.id && l.kind === 'sale' && !l.void && l.at >= d.getTime(); }).reduce(function (a, l) { return a + l.points; }, 0); }
  function segOf(m) {
    var last = daysSince(m.last);
    if (last > 60) return 'lapsed';
    if (last > 30) return 'risk';
    if (daysSince(m.joined) <= 30) return 'new';
    return 'active';
  }
  function isTop(m) { return m.spend >= 2000000; }
  function memberVouchers(id, all) { return S.vouchers.filter(function (v) { return v.memberId === id && (all || (!v.used && v.exp > Date.now())); }); }
  function addAudit(who, what, v) { S.audit.unshift({ at: Date.now(), who: who, what: what, v: v || {} }); }
  function nextReceipt() { S.receiptNo += 1; return 'C-00' + S.receiptNo; }
  function bumpReceipt(r) { var n = parseInt(String(r).replace(/\D/g, ''), 10); if (n > S.receiptNo) S.receiptNo = n; return r; }

  /* record a sale and return {points, stamps, tierUp, stampReward}.
     opts: receipt (POS order number), gross (order total before voucher and points), vch (voucher id used), paidPoints */
  function recordSale(m, amount, cups, opts) {
    opts = opts || {};
    var before = tierOf(m), pts = earnFor(amount, m);
    var room = Math.max(0, S.rules.capDay - earnedToday(m)); var capped = pts > room; pts = Math.min(pts, room);
    /* 2 Dec 2026: stamp rules from the Stempel tab: per product (cups) or one per sale over a minimum, capped per sale */
    var SR = S.rules, stamps = SR.type === 'points' ? 0 : SR.stampBy === 'sale' ? (amount >= (SR.stampMin || 0) ? 1 : 0) : cups;
    if (SR.stampCap) stamps = Math.min(stamps, SR.stampCap);
    var rec = opts.receipt ? bumpReceipt(opts.receipt) : nextReceipt();
    m.points += pts; m.spend += amount; m.visits += 1; m.last = Date.now();
    var reward = null, start = m.stamps, ms = [];
    m.stamps += stamps;
    /* rewards part way through the card (rules.stampMs: [{ at, rw: 'item'|'rp', item, rp }]), counted across a card that fills up */
    (SR.stampMs || []).forEach(function (x) {
      for (var p = start + 1; p <= start + stamps; p++) if (((p - 1) % SR.stampGoal) + 1 === +x.at) {
        var it = x.rw === 'rp' ? null : (B().menu || []).filter(function (y) { return y.id === x.item; })[0];
        var v = { id: uid('v-'), memberId: m.id, title: x.rw === 'rp' ? 'Potongan ' + rp(x.rp || 0) : (it ? it.name : 'Produk') + ' gratis', src: 'Hadiah stempel ke-' + x.at, code: code('SM' + Math.floor(Math.random() * 9)), at: Date.now() + 1, fromRef: rec, exp: Date.now() + 60 * DAY, kind: x.rw === 'rp' ? 'rp' : 'free', value: x.rw === 'rp' ? x.rp || 0 : B().rewardValue };
        S.vouchers.unshift(v); ms.push(v);
      }
    });
    while (m.stamps >= S.rules.stampGoal) {
      m.stamps -= S.rules.stampGoal;
      reward = { id: uid('v-'), memberId: m.id, title: 'Cup kecil gratis', src: 'Kartu stempel penuh', code: code('ST' + Math.floor(Math.random() * 9)), at: Date.now() + 1, fromRef: rec, exp: Date.now() + 60 * DAY, kind: 'free', value: B().rewardValue };
      S.vouchers.unshift(reward);
    }
    var item = { id: uid('l'), kind: 'sale', memberId: m.id, at: Date.now(), amount: amount, gross: opts.gross || amount, points: pts, stamps: stamps, receipt: rec, by: opts.by || 'Ayu', outlet: 'Cempaka', oi: 0, channel: opts.channel || 'kasir', paidPoints: opts.paidPoints || 0 };
    if (opts.vch) item.vch = opts.vch;
    S.log.unshift(item);
    var after = tierOf(m), tierUp = after !== before && S.rules.tiers.indexOf(after) > S.rules.tiers.indexOf(before);
    if (tierUp) {
      S.log.unshift({ id: uid('l'), kind: 'tier', memberId: m.id, at: Date.now() + 1, title: after.id, by: 'Sistem' });
      S.inbox.unshift({ id: uid('i'), memberId: m.id, ch: 'wa', title: 'Selamat, kamu naik ke {t}', body: 'Mulai sekarang poinmu {x}×. Kartu di Wallet ikut berubah.', v: { t: after.id, x: dec(after.mult) }, at: Date.now(), read: false });
    }
    return { item: item, points: pts, stamps: stamps, tierUp: tierUp ? after : null, reward: reward, msRewards: ms, capped: capped };
  }

  /* ── v7 member data: sign-up source, consent, histories derived from the POS orders ── */
  /* source funnel of a sign-up (tracked link or the place it happened). Labels are Indonesian keys for T(). */
  var SOURCES = { qr: 'QR meja', invite: 'Undangan kasir', wa: 'WhatsApp "DAFTAR"', kol: 'Kode KOL', web: 'Website', manual: 'Ditambah manual' }; // i18n-ok: EN in en-member7.js; shown only in the demo views
  var TAGS0 = ['Pelanggan tetap', 'Kantor sekitar', 'Mahasiswa', 'Keluarga', 'Pesanan besar', 'Pengikut KOL', 'Pesan antar', 'Acara kantor']; // i18n-ok: EN in en-member7.js; shown only in the demo views
  /* outlet of a sale or a source: index into the active brand's outlets (Kamtono has one) */
  function olx(x) { var os = B().outlets; return x && x.oi != null ? os[x.oi % os.length] : ol((x && x.outlet) || 'Cempaka'); }
  function srcLabel(m) { var s = m && m.src; if (!s || !SOURCES[s.k]) return ''; return s.k === 'kol' && s.code ? T('Kode KOL {c}', { c: s.code }) : T(SOURCES[s.k]); } // i18n-ok: EN in en-member7.js; shown only in the demo views
  /* "QR meja · Outlet Cempaka · 12 Nov 2026"; manual: "Ditambah manual · Sinta Wirawan · 28 Nov 2026" */
  function srcLine(m) {
    var s = m && m.src; if (!s || !SOURCES[s.k]) return '';
    var parts = [srcLabel(m)];
    if (s.k === 'manual') { if (s.by) parts.push(s.by); }
    else if (s.k !== 'web') parts.push(T('Outlet {o}', { o: olx(s) })); // i18n-ok: EN in en-member7.js; shown only in the demo views
    parts.push(fdate(s.at || m.joined));
    return parts.join(' · ');
  }
  /* system tag from the promo consent (not editable) */
  function ctag(m) { return m.promoWa && m.promoEmail ? 'Email + WhatsApp' : m.promoWa ? 'WhatsApp saja' : m.promoEmail ? 'Email saja' : 'Tanpa promo'; } // i18n-ok: EN in en-member7.js; shown only in the demo views
  function chKey(ch) { return ch === 'wa' ? 'promoWa' : 'promoEmail'; }
  function clast(m, ch) { var l = (m.clog || []).filter(function (c) { return c.ch === ch; }); return l[l.length - 1] || null; }
  /* staff may switch a channel off at any time (audit log); switching on needs the customer (consentRequest → consentSet) */
  function consentOff(m, ch, who, why) {
    m[chKey(ch)] = false; (m.clog = m.clog || []).push({ ch: ch, on: false, at: Date.now(), how: 'staff', by: who, why: why || '' });
    if (m.creq) delete m.creq[ch];
    addAudit(who, 'Mematikan promo {c} untuk {m} (alasan: {why})', { c: ch === 'wa' ? 'WhatsApp' : 'email', m: m.name, why: why || '' }); // i18n-ok: EN in en-member7.js; shown only in the demo views
  }
  function consentRequest(m, ch, via, who) {
    var now = Date.now(); (m.creq = m.creq || {})[ch] = { at: now, via: via, by: who };
    S.inbox = S.inbox.filter(function (i) { return !(i.memberId === m.id && i.kind === 'consent' && i.cch === ch); });
    S.inbox.unshift({ id: uid('i'), memberId: m.id, ch: via, kind: 'consent', cch: ch, title: ch === 'wa' ? 'Izinkan promo lewat WhatsApp?' : 'Izinkan promo lewat email?', body: 'Kamtono minta izin mengirim promo dan voucher. Kamu bisa berhenti kapan saja.', at: now, read: false }); // i18n-ok: EN in en-member7.js; shown only in the demo views
    addAudit(who, 'Mengirim permintaan izin promo {c} ke {m} lewat {v}', { c: ch === 'wa' ? 'WhatsApp' : 'email', m: m.name, v: via === 'wa' ? 'WhatsApp' : 'email' }); // i18n-ok: EN in en-member7.js; shown only in the demo views
  }
  /* the customer's own choice (sign-up, consent link, member page) */
  function consentSet(m, ch, on, how) {
    var pend = m.creq && m.creq[ch];
    if (!!m[chKey(ch)] === !!on && !pend) return;
    m[chKey(ch)] = !!on; (m.clog = m.clog || []).push({ ch: ch, on: !!on, at: Date.now(), how: how || 'self' });
    if (m.creq) delete m.creq[ch];
    S.inbox.forEach(function (i) { if (i.memberId === m.id && i.kind === 'consent' && i.cch === ch) { i.read = true; i.done = on ? 'yes' : 'no'; } });
  }
  function walletAdd(m, type) { m.wallet = type; (m.wev = m.wev || []).push({ type: type, at: Date.now() }); }
  /* "migrasi-kamtono-2026-11.csv" for the migration date */
  function migFile(m) { var d = new Date((m && m.migr && m.migr.at) || Date.now() - MIG_DAYS * DAY); return 'migrasi-' + db() + '-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '.csv'; }
  /* next free customer ID KMT-000123 (stored with KMT-, shown with the brand prefix) */
  function cidNext() { var mx = 122; S.members.forEach(function (m) { var r = /^KMT-(\d{6})$/.exec(m.cid || ''); if (r) mx = Math.max(mx, +r[1]); }); return 'KMT-' + String(mx + 1).padStart(6, '0'); }
  function campName(id) { var k = S.campaigns.filter(function (c) { return c.id === id; })[0]; return k ? k.name : ''; }
  function vById(id) { return S.vouchers.filter(function (v) { return v.id === id; })[0]; }
  function salesOf(mid) { return S.log.filter(function (l) { return l.memberId === mid && l.kind === 'sale'; }); }
  /* Riwayat Order: one row per POS order */
  function orders(mid) {
    return salesOf(mid).map(function (l) {
      var vs = S.vouchers.filter(function (v) { return v.memberId === mid && v.used && v.used.ref === l.receipt; });
      if (l.vch && !vs.some(function (v) { return v.id === l.vch; })) { var v0 = vById(l.vch); if (v0) vs.push(v0); }
      var used = l.paidPoints || S.log.filter(function (p) { return p.kind === 'pay' && p.memberId === mid && p.ref === l.receipt; }).reduce(function (a, p) { return a + Math.abs(p.points); }, 0);
      return { ref: l.receipt, at: l.at, outlet: olx(l), amount: l.gross || l.amount, paid: l.amount, earned: l.points, used: used, vouchers: vs, valid: !l.void, why: l.voidWhy || '', l: l };
    }).sort(function (a, b) { return b.at - a.at; });
  }
  /* Riwayat Loyalty: every points movement with the balance after it. The opening balance is the migrated one. */
  function ledger(mid) {
    var m = member(mid); if (!m) return [];
    var ev = [];
    S.log.forEach(function (l) {
      if (l.memberId !== mid) return;
      if (l.kind === 'sale') {
        if (l.points) ev.push({ at: l.at, t: 'earn', pts: l.points, ref: l.receipt, d: 'Belanja' });
        if (l.void) {
          if (l.points) ev.push({ at: l.voidAt || l.at + 1000, t: 'void', pts: -l.points, ref: l.receipt, d: 'Penjualan dibatalkan', why: l.voidWhy });
          if (l.paidPoints) ev.push({ at: (l.voidAt || l.at + 1000) + 1, t: 'void', pts: l.paidPoints, ref: l.receipt, d: 'Poin yang dipakai dikembalikan', why: l.voidWhy }); // i18n-ok: EN in en-member7.js; shown only in the demo views
        }
      } else if (l.kind === 'pay') ev.push({ at: l.at, t: 'use', pts: -Math.abs(l.points), ref: l.ref || '', d: 'Bayar pakai poin' });
      else if (l.kind === 'redeem') ev.push({ at: l.at, t: 'use', pts: -Math.abs(l.points), ref: '', d: 'Tukar poin', v: l.title, vid: l.vid });
      else if (l.kind === 'expire') ev.push({ at: l.at, t: 'exp', pts: -Math.abs(l.points), ref: '', d: l.title || 'Poin kedaluwarsa' }); // i18n-ok: EN in en-member7.js; shown only in the demo views
    });
    var sum = ev.reduce(function (a, e) { return a + e.pts; }, 0), open = m.points - sum;
    if (m.migr || open) ev.push({ at: m.migr ? m.migr.at : m.joined, t: m.migr ? 'mig' : 'open', pts: open, ref: '', d: m.migr ? 'Saldo awal diimpor' : 'Saldo awal' });
    ev.sort(function (a, b) { return a.at - b.at || (a.t === 'mig' ? -1 : b.t === 'mig' ? 1 : 0); });
    var bal = 0; ev.forEach(function (e) { bal += e.pts; e.bal = bal; });
    return ev.reverse();
  }
  function migPts(mid) { var l = ledger(mid).filter(function (e) { return e.t === 'mig'; })[0]; return l ? l.pts : 0; }
  /* Riwayat Stamp: +1 per cup, card progress, reward voucher when the card is full */
  function stampHist(mid) {
    var m = member(mid); if (!m) return [];
    var goal = S.rules.stampGoal, ev = [];
    salesOf(mid).forEach(function (l) {
      if (!l.stamps) return;
      ev.push({ at: l.at, ref: l.receipt, n: l.stamps });
      if (l.void) ev.push({ at: l.voidAt || l.at + 1000, ref: l.receipt, n: -l.stamps, isVoid: true });
    });
    ev.sort(function (a, b) { return a.at - b.at; });
    var tot = ev.reduce(function (a, e) { return a + e.n; }, 0), prog = (((m.stamps - tot) % goal) + goal) % goal, rows = [];
    if (m.migr || prog) rows.push({ at: m.migr ? m.migr.at : m.joined, ref: '', n: 0, prog: prog, goal: goal, open: true });
    ev.forEach(function (e) {
      prog += e.n; var reward = null, full = false;
      if (prog >= goal) { prog -= goal; full = true; reward = S.vouchers.filter(function (v) { return v.memberId === mid && v.fromRef === e.ref; })[0] || null; }
      if (prog < 0) prog += goal;
      rows.push({ at: e.at, ref: e.ref, n: e.n, prog: full ? goal : prog, after: prog, goal: goal, full: full, reward: reward, isVoid: e.isVoid });
    });
    return rows.reverse();
  }
  /* Riwayat Voucher: issued (campaign or trigger), used (order ref), expired */
  function voucherHist(mid) {
    var now = Date.now();
    return S.vouchers.filter(function (v) { return v.memberId === mid; }).map(function (v) {
      return { v: v, at: v.at || v.exp - 30 * DAY, src: v.camp ? campName(v.camp) || v.src : v.src, isCamp: !!v.camp, used: v.used || null, status: v.used ? 'used' : v.exp < now ? 'exp' : 'active' };
    }).sort(function (a, b) { return b.at - a.at; });
  }

  /* ── fake QR (looks like a QR, not scannable) ── */
  function qr(seedStr, cls) {
    var h = 2166136261; for (var i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    function rnd() { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }
    var n = 25, d = '';
    function inF(x, y) { return (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9); }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { if (inF(x, y)) continue; if (rnd() < 0.5) d += 'M' + (x + 2) + ' ' + (y + 2) + 'h1v1h-1z'; }
    function f(x, y) { return 'M' + (x + 2) + ' ' + (y + 2) + 'h7v7h-7zM' + (x + 3) + ' ' + (y + 3) + 'v5h5v-5zM' + (x + 4) + ' ' + (y + 4) + 'h3v3h-3z'; }
    d += f(0, 0) + f(n - 7, 0) + f(0, n - 7);
    return '<svg class="qr ' + (cls || '') + '" viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path fill="#141413" fill-rule="evenodd" d="' + d + '"/></svg>';
  }

  /* ── small UI pieces ── */
  var MARK = 'M20.63 8H56.42C72.7 8 85.89 21.2 85.89 37.47V41.68C85.89 57.96 72.7 71.16 56.42 71.16H44.84C40.77 71.16 37.47 74.46 37.47 78.53V84.84C37.47 86.59 36.06 88 34.32 88H13.26C11.74 88 10.46 86.92 10.17 85.48C10.87 72.04 17.23 61.44 29.66 53.84C24.22 56.03 17.59 57.31 10.11 58.13V18.53C10.11 12.71 14.82 8 20.63 8ZM59.91 26.62Q48 36.38 36.09 26.62Q45.86 38.53 36.09 50.44Q48 40.67 59.91 50.44Q50.14 38.53 59.91 26.62ZM36.09 50.44C33.79 51.49 31.65 52.63 29.66 53.84C32.04 52.89 34.19 51.77 36.09 50.44ZM21.5 31Q19 33.05 16.5 31Q18.55 33.5 16.5 36Q19 33.95 21.5 36Q19.45 33.5 21.5 31ZM22.4 40.1Q19 42.89 15.6 40.1Q18.39 43.5 15.6 46.9Q19 44.11 22.4 46.9Q19.61 43.5 22.4 40.1ZM31 41Q28.5 43.05 26 41Q28.05 43.5 26 46Q28.5 43.95 31 46Q28.95 43.5 31 41Z'; /* Providea P and star with three small stars set as an L at bottom left: Providea Loyalty (Influence has a thin ring) */
  function mark(s) { return '<svg width="' + (s || 24) + '" height="' + (s || 24) + '" viewBox="8 6 80 84" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="' + MARK + '"/></svg>'; }
  function tierTag(t, sm) { var mn = tierMean(t); return '<span class="tier tier-' + tierLook(t) + (sm ? ' tier-sm' : '') + '"' + (mn ? ' title="' + esc(mn) + '"' : '') + '>' + ic('crown', sm ? 12 : 13) + esc(t.name) + '</span>'; }
  function avatar(m, s, cls) { return '<span class="avatar avatar-brand ' + (cls || '') + '" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.38) + 'px">' + esc(initials(m.name)) + '</span>'; }
  var SEG = { 'new': ['Baru', 'info'], active: ['Aktif', 'success'], risk: ['Berisiko', 'warning'], lapsed: ['Hilang', 'danger'] };
  function segTag(s) { return '<span class="tag tag-' + SEG[s][1] + ' tag-sm">' + T(SEG[s][0]) + '</span>'; }
  /* sample brand marks: square icon, wordmark and the stamp glyph of the active brand (Kamtono on the site pages) */
  function sjLogo(s) { return '<span class="sj-logo" style="--s:' + (s || 28) + 'px"><img src="' + B().icon + '" alt="" decoding="async"></span>'; }
  /* tone: 'dark' on a dark card, 'light' on a light surface, empty = follows the theme (Mendaya has an ink and a cream wordmark) */
  function wordmark(h, tone) {
    var b = B(), hh = Math.round((h || 28) * b.wmScale);
    if (b.id === 'mendaya') {
      var ink = '<img class="sj-wm wm-ink" src="img/brands/mendaya/word-ink.webp" alt="Mendaya Corp" style="height:' + hh + 'px" decoding="async">', cream = '<img class="sj-wm wm-cream" src="img/brands/mendaya/word-cream.webp" alt="Mendaya Corp" style="height:' + hh + 'px" decoding="async">';
      return tone === 'dark' ? cream : tone === 'light' ? ink : '<span class="sj-wm-auto">' + ink + cream + '</span>';
    }
    return '<img class="sj-wm" src="' + b.wm + '" alt="' + esc(b.name) + '" style="height:' + hh + 'px" decoding="async">';
  }
  var cupN = 0;
  function cup(s) {
    var id = 'kc' + (++cupN), b = db(), o = '<svg class="cup" width="' + s + '" height="' + s + '" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">';
    if (b === 'mendaya') return o + '<defs><mask id="' + id + '"><rect width="48" height="48" fill="#fff"/><path d="M11 28q3-2.6 6 0t6 0t6 0t6 0t6 0" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/></mask></defs><g stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M31 5L19 20"/><path d="M37 7L24 21"/></g><g mask="url(#' + id + ')"><path d="M7 23H41C41 32.5 33.4 40 24 40S7 32.5 7 23Z"/></g><rect x="17.5" y="40" width="13" height="3.6" rx="1.8"/></svg>';
    if (b === 'bobs') return o + '<defs><mask id="' + id + '"><rect width="48" height="48" fill="#fff"/><g fill="#000"><circle cx="19" cy="37" r="2.1"/><circle cx="24" cy="38" r="2.1"/><circle cx="29" cy="37" r="2.1"/><circle cx="21.5" cy="32.6" r="2.1"/><circle cx="26.5" cy="32.6" r="2.1"/></g></mask></defs><path d="M27 3L24 15" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><rect x="10" y="12" width="28" height="5" rx="2.5"/><path mask="url(#' + id + ')" d="M12.5 19H35.5L33 41.6C32.8 43.5 31.2 45 29.3 45H18.7C16.8 45 15.2 43.5 15 41.6Z"/></svg>';
    return o + '<defs><mask id="' + id + '"><rect width="48" height="48" fill="#fff"/><g fill="none" stroke="#000" stroke-width="2.1" stroke-linecap="round"><path d="M39.6 23.4C31 21.6 20.4 23 14.2 27.6"/><path d="M35.4 16.4C28.6 15.2 21.8 16.8 17.6 20.4"/><path d="M31.8 10.8C28.2 10.2 25 11.2 22.6 13.2"/><path d="M13.4 36.9H31.2C33.6 36.9 34.2 38.2 33.4 40.4"/></g></mask></defs><g mask="url(#' + id + ')"><path d="M9 29.2C9 24.4 12.4 21.4 16.4 20.4C15.4 15.8 19.2 12.2 23.4 11.8C22.8 8.6 24.8 5.4 28.6 4.4C27.2 6.6 27.6 9 29.6 10.2C33.2 11.4 34.8 14.4 33.8 17.6C37.8 18.8 39.8 22.2 39.2 25.8L38.6 29.2Z"/><rect x="6.5" y="30.2" width="35" height="3.8" rx="1.9"/><path d="M9 34H39C38.6 40.4 33.8 44.6 27.6 44.6H20.4C14.2 44.6 9.4 40.4 9 34Z"/></g></svg>';
  }
  /* product photo or an icon tile in the brand colour (POS) */
  function prodThumb(it, cls) {
    var b = B();
    if (it.img) return '<span class="pthumb ' + (cls || '') + '"><img src="img/products/' + b.pdir + '/' + it.img + '.webp" alt="" loading="lazy" decoding="async"></span>';
    var c = b.cats.filter(function (x) { return x[0] === it.cat; })[0];
    return '<span class="pthumb is-icon ' + (cls || '') + '">' + ic(c ? c[2] : 'cup', 24) + '</span>';
  }

  /* toast */
  /* act: { label, fn } adds a button (Undo); the toast then stays 8 s */
  function toast(msg, icon, act) {
    var reg = document.querySelector('.toast-region');
    if (!reg) { reg = document.createElement('div'); reg.className = 'toast-region'; reg.setAttribute('role', 'status'); document.body.appendChild(reg); }
    var el = document.createElement('div'), gone = false; el.className = 'toast';
    el.innerHTML = ic(icon || 'circle-check', 18) + '<span class="toast-msg">' + esc(msg) + '</span>' + (act ? '<button type="button" class="toast-action">' + esc(act.label) + '</button>' : '');
    reg.appendChild(el);
    function out() { if (gone) return; gone = true; el.setAttribute('data-leaving', ''); setTimeout(function () { el.remove(); }, 180); }
    if (act) el.querySelector('.toast-action').onclick = function () { out(); act.fn(); };
    setTimeout(out, act ? 8000 : 3200);
  }

  /* modal / sheet. host: element to mount in (defaults to body) */
  function modal(o) {
    var host = o.host || document.body;
    var wrap = document.createElement('div');
    wrap.className = 'overlay ' + (o.kind === 'sheet' ? 'overlay-sheet' : 'overlay-modal') + (o.cls ? ' ' + o.cls : '');
    wrap.setAttribute('data-open', '');
    wrap.innerHTML = '<div class="overlay-scrim" data-close></div><div class="overlay-panel" role="dialog" aria-modal="true" aria-label="' + esc(o.title || '') + '" tabindex="-1" style="--panel-w:' + (o.width || 520) + 'px">' +
      '<div class="overlay-grip"></div><div class="overlay-head"><div class="overlay-titles"><h2 class="t-h2">' + esc(o.title || '') + '</h2>' + (o.desc ? '<p class="overlay-desc">' + safeVal(o.desc) + '</p>' : '') + '</div>' +
      '<button type="button" class="icon-btn" data-close aria-label="' + T('Tutup') + '">' + ic('x', 18) + '</button></div>' +
      '<div class="overlay-body"></div><div class="overlay-foot"></div></div>';
    host.appendChild(wrap);
    var api = {
      el: wrap, body: wrap.querySelector('.overlay-body'), foot: wrap.querySelector('.overlay-foot'),
      set: function (body, foot) { api.body.innerHTML = body || ''; api.foot.innerHTML = foot || ''; api.foot.style.display = foot ? '' : 'none'; },
      close: function () { if (!wrap.isConnected) return; wrap.removeAttribute('data-open'); document.removeEventListener('keydown', onKey); setTimeout(function () { wrap.remove(); }, 160); if (o.onClose) o.onClose(); }
    };
    function onKey(e) { if (e.key === 'Escape') api.close(); }
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) api.close(); });
    api.set(o.body, o.foot);
    setTimeout(function () { var f = wrap.querySelector('[autofocus]') || wrap.querySelector('.overlay-panel'); f && f.focus({ preventScroll: true }); }, 30);
    return api;
  }

  /* delegated actions: data-act="name" → ACT.name(el, event) */
  var ACT = {};
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]');
    if (!a || a.disabled) return;
    var f = ACT[a.getAttribute('data-act')];
    if (f) { e.preventDefault(); f(a, e); }
  });

  /* theme */
  function theme() { var t = document.documentElement.dataset.theme; if (t) return t; return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
  ACT.theme = function () { var t = theme() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('pl-theme', t); } catch (e) {} renderBar(); };
  ACT.lang = function () { LANG = LANG === 'en' ? 'id' : 'en'; try { localStorage.setItem('pl-lang', LANG); } catch (e) {} document.documentElement.lang = LANG; renderBar(); if (window.PL.onLang) window.PL.onLang(); };
  /* ID | EN segmented control: the active language is filled; a click on it does nothing */
  ACT.setLang = function (el) { if (el.getAttribute('data-v') !== LANG) ACT.lang(el); };
  function langSeg(cls) {
    return '<span class="lang-seg ' + (cls || '') + '" role="group" aria-label="' + T('Bahasa') + '">' + [['id', 'ID', 'Bahasa Indonesia'], ['en', 'EN', 'English']].map(function (l) {
      return '<button type="button" data-act="setLang" data-v="' + l[0] + '" aria-pressed="' + (LANG === l[0]) + '" lang="' + l[0] + '" title="' + l[2] + '"><span aria-hidden="true">' + l[1] + '</span><span class="sr-only">' + l[2] + '</span></button>';
    }).join('') + '</span>';
  }
  ACT.resetDemo = function () {
    var m = modal({ title: T('Ulang demo?'), desc: T('Semua klik di demo ini kembali ke data contoh awal. Data hanya tersimpan di browser ini.'), width: 440,
      foot: '<button class="btn btn-secondary" data-close>' + T('Batal') + '</button><button class="btn btn-primary" id="rsGo">' + ic('refresh', 18) + '<span class="btn-label">' + T('Ulang demo') + '</span></button>' });
    m.el.querySelector('#rsGo').onclick = function () { reset(); m.close(); location.reload(); };
  };

  /* demo bar: switcher between the three views */
  var VIEW = '';
  /* site pages (landing, case pages, demo sign-in): a product-site menu instead of the view switcher */
  var NAV = [
    { t: 'Produk', items: [['anggota.html#/home', 'device-mobile', 'Kartu member di HP', 'Daftar dan pakai tanpa unduh aplikasi'], ['kasir.html', 'cash-register', 'Integrasi POS', 'POS yang sudah dipakai, terhubung ke kartu member'], ['demo/dashboard.html', 'layout-dashboard', 'Dashboard pemilik', 'Laporan, member, dan program'], ['demo/dashboard.html#/kampanye/baru', 'speakerphone', 'Promo WhatsApp', 'Pesan ke segmen, biaya terlihat dulu']] },
    { t: 'Cara kerja', href: 'index.html#cara-kerja' },
    { t: 'Manfaat', href: 'index.html#manfaat' },
    { t: 'Kisah pelanggan', items: [['kisah.html?k=kamtono', 'ice-cream-2', 'Kamtono', 'Froyo · outlet pertama'], ['kisah.html?k=mendaya', 'bowl-chopsticks', 'Mendaya Corp', 'FMCG dan ritel · 6 outlet'], ['kisah.html?k=bobs', 'cup', 'Bobs', 'Boba milk tea · 18 outlet']] },
    { t: 'Harga', href: 'harga.html' },
    { t: 'FAQ', href: 'index.html#faq' }
  ];
  function siteBar(el) {
    el.classList.add('is-site');
    el.innerHTML = '<a class="logo" href="index.html" aria-label="Providea Loyalty"><span class="logo-mark">' + mark(24) + '</span><span class="logo-word">Providea Loyalty</span></a>' +
      '<nav class="snav" aria-label="' + T('Menu utama') + '">' + NAV.map(function (n, i) {
        if (!n.items) return '<a class="snav-a" href="' + n.href + '">' + T(n.t) + '</a>';
        return '<div class="snav-dd"><button type="button" class="snav-a" aria-expanded="false" data-dd="' + i + '">' + T(n.t) + ic('chevron-down', 14) + '</button><div class="snav-panel">' + n.items.map(function (x) {
          return '<a class="snav-item" href="' + x[0] + '">' + ic(x[1], 20) + '<span><b>' + T(x[2]) + '</b><small>' + T(x[3]) + '</small></span></a>'; }).join('') + '</div></div>';
      }).join('') + '</nav>' +
      '<div class="demobar-actions">' + langSeg('lang-site') +
      '<button type="button" class="icon-btn" data-act="theme" aria-label="' + T('Ganti tema') + '" title="' + T('Ganti tema') + '">' + ic(theme() === 'dark' ? 'sun' : 'moon', 18) + '</button>' +
      '<a class="btn btn-secondary btn-sm snav-login" href="masuk.html">' + T('Masuk') + '</a><a class="btn btn-primary btn-sm" href="demo/masuk.html">' + T('Coba demo') + '</a>' +
      '<button type="button" class="icon-btn snav-burger" aria-label="' + T('Buka menu') + '" aria-expanded="false" data-burger>' + ic('menu-2', 20) + '</button></div>' +
      '<div class="snav-sheet" hidden>' + NAV.map(function (n) {
        return n.items ? '<p class="snav-sh">' + T(n.t) + '</p>' + n.items.map(function (x) { return '<a href="' + x[0] + '">' + ic(x[1], 18) + T(x[2]) + '</a>'; }).join('') : '<a href="' + n.href + '">' + T(n.t) + '</a>';
      }).join('') + '<div class="snav-lang"><span>' + T('Bahasa') + '</span>' + langSeg() + '</div><a class="btn btn-primary" href="demo/masuk.html">' + T('Coba demo') + '</a></div>';
    if (!el.dataset.wired) {
      el.dataset.wired = '1';
      el.addEventListener('click', function (e) {
        var dd = e.target.closest('[data-dd]'), bg = e.target.closest('[data-burger]');
        el.querySelectorAll('.snav-dd').forEach(function (d) { var b = d.querySelector('[data-dd]'); var open = dd === b ? b.getAttribute('aria-expanded') !== 'true' : false; b.setAttribute('aria-expanded', open); d.classList.toggle('is-open', open); });
        if (bg) { var sh = el.querySelector('.snav-sheet'), o = sh.hidden; sh.hidden = !o; bg.setAttribute('aria-expanded', o); }
        if (e.target.closest('.snav-sheet a, .snav-item')) { var s2 = el.querySelector('.snav-sheet'); if (s2) s2.hidden = true; }
        if (e.target.closest('[data-act=setLang]') && el.querySelector('.snav-sheet') && !el.querySelector('.snav-sheet').hidden) setTimeout(function () { var s3 = el.querySelector('.snav-sheet'), b3 = el.querySelector('[data-burger]'); if (s3) { s3.hidden = false; b3 && b3.setAttribute('aria-expanded', 'true'); } }, 0);
      });
      document.addEventListener('click', function (e) { if (!el.contains(e.target)) el.querySelectorAll('.snav-dd.is-open').forEach(function (d) { d.classList.remove('is-open'); d.querySelector('[data-dd]').setAttribute('aria-expanded', 'false'); }); });
    }
  }
  /* footer for the site pages (same build as the Providea Influence footer) */
  function footer() {
    var col = function (h, links) { return '<div class="sfoot-col"><h3>' + T(h) + '</h3>' + links.map(function (l) { return '<a href="' + l[1] + '"' + (l[2] ? ' target="_blank" rel="noopener"' : '') + '>' + (l[3] ? ic(l[3], 16) : '') + T(l[0]) + '</a>'; }).join('') + '</div>'; };
    return '<footer class="sfoot"><div class="sfoot-grid"><div class="sfoot-brand"><a class="logo" href="index.html"><span class="logo-mark">' + mark(22) + '</span><span class="logo-word">Providea Loyalty</span></a>' +
      '<p>' + T('Kartu member, poin, dan voucher tanpa aplikasi untuk brand dengan 1 sampai 20 outlet.') + '</p></div>' +
      col('Produk', [['Kartu member di HP', 'anggota.html#/home'], ['Integrasi POS', 'kasir.html'], ['Dashboard pemilik', 'demo/dashboard.html'], ['Cara kerja', 'index.html#cara-kerja'], ['Harga', 'harga.html']]) +
      col('Kisah pelanggan', [['Kamtono', 'kisah.html?k=kamtono'], ['Mendaya Corp', 'kisah.html?k=mendaya'], ['Bobs', 'kisah.html?k=bobs']]) +
      col('Providea', [['Tentang Providea', 'https://providea.com.au/'], ['Providea Influence', 'https://influence.providea.com.au/'], ['Hubungi kami', 'mailto:hello@providea.com.au', false, 'mail'], ['Coba demo', 'demo/masuk.html']]) +
      '</div><div class="sfoot-bottom"><span>© 2026 Providea</span><span>' + T('Providea Loyalty · demo produk. Brand, orang, dan angka di demo ini fiktif. Gambar kafe adalah ilustrasi.') + '</span></div></footer>';
  }
  function renderBar() {
    var el = document.getElementById('demobar'); if (!el) return;
    if (VIEW === 'hub' || VIEW === 'site') { siteBar(el); return; }
    el.classList.remove('is-site');
    var tabs = [['anggota.html', 'device-mobile', 'HP member', 'member'], ['kasir.html', 'device-tablet', 'Kasir POS', 'kasir'], ['demo/dashboard.html', 'layout-dashboard', 'Dashboard', 'dash']];
    el.innerHTML = '<a class="logo" href="./" aria-label="Providea Loyalty">' + '<span class="logo-mark">' + mark(24) + '</span><span class="logo-word">Providea Loyalty</span></a>' +
      '<nav class="tabs-segmented tabs-sm demo-switch" aria-label="' + T('Pilih tampilan') + '">' + tabs.map(function (t) {
        return '<a class="tab' + (VIEW === t[3] ? ' is-active' : '') + '" href="' + t[0] + '"' + (VIEW === t[3] ? ' aria-current="page"' : '') + ' title="' + T(t[2]) + '">' + ic(t[1], 16) + '<span>' + T(t[2]) + '</span></a>';
      }).join('') + '</nav>' +
      '<div class="demobar-actions"><span class="tag tag-warning demo-tag">' + ic('info-circle', 14) + '<span class="demo-tag-long">' + T('Demo · data contoh') + '</span><span class="demo-tag-short">Demo</span></span>' +
      langSeg() +
      '<button type="button" class="icon-btn" data-act="theme" aria-label="' + T('Ganti tema') + '" title="' + T('Ganti tema') + '">' + ic(theme() === 'dark' ? 'sun' : 'moon', 18) + '</button>' +
      '<button type="button" class="icon-btn demo-reset" data-act="resetDemo" aria-label="' + T('Ulang demo') + '" title="' + T('Ulang demo') + '">' + ic('refresh', 18) + '</button></div>';
    autoBar(el);
    setTitle();
  }

  /* ── demo views: the bar hides at the top and comes back on demand ──
     Pointer: within 12 px of the top edge or over the bar; hides 600 ms after the pointer leaves.
     Touch: the "Menu demo" pull tab toggles it; a tap outside hides it. Keyboard: focus shows it, Esc hides it.
     It never hides while it has focus or an open menu. The first demo view of a session shows it for 2,5 s. */
  var BAR = null;
  function autoBar(el) {
    var root = document.documentElement;
    root.classList.add('has-autobar');
    if (!window.ICONS['chevron-compact-down']) window.ICONS['chevron-compact-down'] = '<path d="M4 11l8 3l8 -3"/>';
    if (BAR) { syncTab(); return; }
    BAR = { el: el, shown: false, t: 0, over: false };
    var tab = document.createElement('button');
    tab.type = 'button'; tab.className = 'bar-tab'; tab.setAttribute('aria-controls', 'demobar'); tab.setAttribute('aria-expanded', 'false');
    document.body.appendChild(tab); BAR.tab = tab; syncTab();
    var fine = matchMedia('(hover: hover) and (pointer: fine)');
    function busy() { return el.contains(document.activeElement) || !!el.querySelector('[aria-expanded="true"]') || BAR.over; }
    function show() { clearTimeout(BAR.t); BAR.t = 0; if (BAR.shown) return; BAR.shown = true; el.classList.add('is-shown'); root.classList.add('bar-shown'); syncTab(); moved(); }
    function hide(force) { clearTimeout(BAR.t); BAR.t = 0; if (!BAR.shown || (!force && busy())) return; BAR.shown = false; el.classList.remove('is-shown'); root.classList.remove('bar-shown'); syncTab(); moved(); }
    function later(ms) { clearTimeout(BAR.t); BAR.t = setTimeout(function () { hide(); }, ms); }
    /* other layers (the guide's button) measure the bar: tell them once it has moved */
    function moved() { setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 260); }
    BAR.show = show; BAR.hide = hide;
    document.addEventListener('mousemove', function (e) {
      if (!fine.matches) return;
      if (e.clientY <= 12) show();
      else if (BAR.shown && !BAR.over && !busy() && !BAR.t) later(600);
    }, { passive: true });
    el.addEventListener('mouseenter', function () { BAR.over = true; show(); });
    el.addEventListener('mouseleave', function () { BAR.over = false; later(600); });
    el.addEventListener('focusin', show);
    el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget) && e.relatedTarget !== tab) later(600); });
    tab.addEventListener('click', function () { if (BAR.shown) hide(true); else show(); });
    document.addEventListener('pointerdown', function (e) { if (BAR.shown && !fine.matches && !el.contains(e.target) && !tab.contains(e.target)) hide(true); }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !BAR.shown || document.querySelector('.overlay[data-open], .psheet')) return;
      var inBar = el.contains(document.activeElement);
      hide(true);
      if (inBar) { if (getComputedStyle(tab).display !== 'none') tab.focus(); else document.activeElement.blur(); }
    });
    var hinted = false; try { hinted = sessionStorage.getItem('pl-bar-hint') === '1'; sessionStorage.setItem('pl-bar-hint', '1'); } catch (er) {}
    if (!hinted) (function hint() { if (document.querySelector('.pvl')) { setTimeout(hint, 300); return; } show(); later(2500); })();
  }
  function syncTab() {
    if (!BAR || !BAR.tab) return;
    BAR.tab.setAttribute('aria-expanded', String(BAR.shown));
    BAR.tab.setAttribute('aria-label', BAR.shown ? T('Tutup menu demo') : T('Buka menu demo'));
    BAR.tab.innerHTML = '<span class="bar-tab-pill">' + ic('chevron-compact-down', 16) + '<span>' + T('Menu demo') + '</span></span>';
  }
  var TITLES = { member: 'HP member', kasir: 'Kasir', dash: 'Dashboard' };
  function setTitle() { if (DEMO) document.title = T(TITLES[VIEW]) + ' · ' + BR[BRAND_K].name + ' · Providea Loyalty'; }

  function setView(v) {
    VIEW = v; DEMO = !!TITLES[v];
    document.documentElement.lang = LANG;
    if (DEMO && document.body) document.body.setAttribute('data-brand', BRAND_K);
    renderBar(); if (v !== 'hub' && v !== 'site') visit(v);
  }

  /* active sample brand (demo views). Views set PL.onBrand to re-render; without it they re-render like a language switch. */
  function applyBrand() {
    if (DEMO && document.body) document.body.setAttribute('data-brand', BRAND_K);
    setTitle();
    var f = window.PL.onBrand || window.PL.onLang; if (f) f();
  }
  function setBrand(k) {
    if (!BR[k] || k === BRAND_K) return;
    BRAND_K = k; try { localStorage.setItem('pl-brand', k); } catch (e) {}
    applyBrand();
  }

  /* cross-tab sync: another view changed the demo data or the brand */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { S = load(); window.PL.S = S; if (window.PL.onSync) window.PL.onSync(); }
    else if (e.key === 'pl-brand') { var nb = readBrand(); if (nb !== BRAND_K) { BRAND_K = nb; applyBrand(); } }
  });

  /* shared by every page script: one definition each */
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); }
  function extraNew() { return S.members.filter(function (m) { return m.id === 'm-new' || m.id.indexOf('m-k-') === 0; }).length; } // members added during this demo

  window.PL = {
    get S() { return S; }, set S(v) { S = v; },
    T: T, raw: raw, safe: safeVal, num: num, rp: rp, rpFmt: rpFmt, rpParse: rpParse, dec: dec, fdate: fdate, fmonth: fmonth, ftime: ftime, ago: ago, daysSince: daysSince, maskPhone: maskPhone, fmtPhone: fmtPhone,
    esc: esc, initials: initials, uid: uid, code: code, rand10: rand10, payLimit: payLimit, waBill: waBill, DAY: DAY, HOUR: HOUR, MIN: MIN,
    get BRAND() { return B(); }, get CATALOG() { return catalog(); }, get MENU() { return B().menu; }, rules0: rules0,
    brand: function () { return BRAND_K; }, setBrand: setBrand, brandInfo: function (k) { return BR[k || db()]; }, BRANDS: BRAND_IDS,
    tierLook: tierLook, tierMean: tierMean, tn: tn, benefits: benefits, ol: ol, vcode: vcode, vcodeIn: vcodeIn, prodThumb: prodThumb,
    save: save, reset: reset, member: member, tierOf: tierOf, tierById: tierById, nextTier: nextTier, tierPts: tierPts, tierTarget: tierTarget, earnFor: earnFor, earnedToday: earnedToday,
    segOf: segOf, isTop: isTop, memberVouchers: memberVouchers, addAudit: addAudit, recordSale: recordSale, nextReceipt: nextReceipt,
    guid: guid, SOURCES: SOURCES, TAGS0: TAGS0, olx: olx, srcLabel: srcLabel, srcLine: srcLine, ctag: ctag, clast: clast, consentOff: consentOff, consentRequest: consentRequest, consentSet: consentSet,
    walletAdd: walletAdd, migFile: migFile, migPts: migPts, cidNext: cidNext, campName: campName, orders: orders, ledger: ledger, stampHist: stampHist, voucherHist: voucherHist,
    qr: qr, mark: mark, MARK: MARK, tierTag: tierTag, avatar: avatar, segTag: segTag, SEG: SEG, sjLogo: sjLogo, wordmark: wordmark, cup: cup,
    emailOk: emailOk, extraNew: extraNew, toast: toast, modal: modal, ACT: ACT, setView: setView, renderBar: renderBar, footer: footer, visit: visit, visited: visited,
    lang: function () { return LANG; }, onLang: null, onSync: null, onBrand: null
  };
})();
