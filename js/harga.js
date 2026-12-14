/* Providea Loyalty demo · pricing (20 Nov 2026). Not public until Thomas approves (listed in .deployignore).
   window.PLPrice = { section(), page(), init(root) }
   - section(): landing block <section id="harga"> (toggle, Gratis / Launch / Growth / Scale, Enterprise line, PPN note, link to harga.html)
   - page():    full pricing page content for harga.html (plans + Enterprise, add-ons, comparison table, billing FAQ, closing panel)
   - init(root): wires the Bulanan | Tahunan toggle (remembered in localStorage 'pl-billing'), the phone plan switcher and the FAQ.
                 Returns destroy(). Calling init again on the same root replaces the earlier wiring.
   Plans, limits and prices follow the PRD (M14, M15; 13 Dec 2026): one bill per company, before PPN 11%. Yearly = 10 paid months and no
   setup fee. Change them together with pitch/pitch.js PLANS. WhatsApp: the WhatsApp (Meta) rate + 10% handling. */
(function () {
  'use strict';
  var P = window.PL, T = P.T;
  if (window.ICONS) Object.assign(window.ICONS, {
    headset: '<path d="M4 14v-3a8 8 0 1 1 16 0v3"/><path d="M18 19c0 1.657 -2.686 3 -6 3"/><path d="M4 14a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-3"/><path d="M15 14a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-3"/>',
    'file-invoice': '<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2"/><path d="M9 7l1 0"/><path d="M9 13l6 0"/><path d="M13 17l2 0"/>'
  });

  var KEY = 'pl-billing';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var bill = 'm', show = 'growth';
  try { if (localStorage.getItem(KEY) === 'y') bill = 'y'; } catch (e) {}

  /* ── plans (m = per month billed monthly, y = per month billed yearly, setup = paid once) ── */
  var PLANS = [
    { k: 'gratis', name: 'Gratis', fit: 'Untuk outlet pertama yang mau mulai mengenal pelanggannya.', m: 0,
      keys: ['1 brand, 1 outlet, 300 member', 'Halaman member dengan QR, tanpa aplikasi', 'Poin atau stempel, pilih salah satu', 'Penjualan masuk lewat impor CSV', 'Dengan badge Providea'],
      cta: { t: 'Mulai gratis', href: 'demo/masuk.html' }, cap: 'Mulai dengan akun demo dulu.',
      not: [['Integrasi POS', 'Launch'], ['Tier dan voucher', 'Launch'], ['Campaign email dan WhatsApp', 'Growth']],
      note: ['arrow-up-right', 'Naik ke Launch saat member lewat 300 atau POS mau disambungkan.'] },
    { k: 'launch', name: 'Launch', fit: 'Untuk satu outlet yang ingin poin masuk otomatis dari POS.', m: 399000, setup: 500000,
      keys: ['1 brand, 1 outlet, 3 user, 3.000 member', 'Terhubung dengan 1 POS yang sudah dipakai (integrasi fleksibel)', 'Poin dan stempel, tier, dan voucher', 'Riwayat poin, stempel, voucher, dan transaksi', 'Dashboard dasar dan notifikasi transaksi'],
      cta: { t: 'Hubungi tim', act: 'access' }, cap: 'Kami bantu menyambungkan POS kamu.',
      not: [['Segmen sendiri dan campaign', 'Growth'], ['Ekspor data', 'Growth']],
      note: ['building-store', 'Outlet tambahan {p} per bulan.', 199000] },
    { k: 'growth', name: 'Growth', hot: true, badge: 'Disarankan', fit: 'Untuk brand dengan 1 sampai 3 outlet yang ingin pelanggan kembali lebih sering.', m: 899000, setup: 1500000,
      keys: ['1 brand, 3 outlet, 10 user, 15.000 member', 'Semua fitur Launch', 'Segmen sendiri, campaign email dan WhatsApp', 'Pesan ulang tahun', 'Laporan retensi dan outlet, dan ekspor data', '3 koneksi POS'],
      cta: { t: 'Hubungi tim', act: 'access' }, cap: 'Biaya WhatsApp terlihat sebelum campaign dikirim.',
      not: [['Beberapa brand', 'Scale'], ['API dan webhook', 'Scale']],
      note: ['building-store', 'Outlet tambahan {p} per bulan.', 179000] },
    { k: 'scale', name: 'Scale', fit: 'Untuk company dengan beberapa brand dan sampai 10 outlet.', m: 1799000, setup: 3000000,
      keys: ['3 brand, 10 outlet, 25 user, 75.000 member', 'Semua fitur Growth', 'Dashboard company untuk semua brand', 'Analisis RFM dan CLV, dan pesan otomatis', 'API dan webhook, 10 koneksi POS', 'Peran lanjutan dan dukungan prioritas'],
      cta: { t: 'Hubungi tim', act: 'access' }, cap: 'Kami bantu hitung kebutuhan outletmu.',
      not: [['Domain sendiri untuk halaman member', 'Enterprise'], ['Kontrak dan SLA sesuai kebutuhan', 'Enterprise']],
      note: ['building-store', 'Outlet tambahan {p} per bulan.', 149000] }
  ];
  PLANS.forEach(function (p) { p.y = Math.round(p.m * 10 / 12); });
  var ENT = { k: 'enterprise', name: 'Enterprise', cta: { t: 'Hubungi kami', act: 'access' } };

  /* ── add-ons ── */
  var ADDONS = [
    { ic: 'brand-whatsapp', t: 'Pesan WhatsApp', fig: 'Sesuai pemakaian', figT: true, unit: 'dibahas saat penawaran',
      x: 'Promo dan notifikasi lewat WhatsApp resmi. Perkiraan biaya tampil sebelum campaign dikirim.',
      rows: [['Notifikasi transaksi', 'semua paket'], ['Campaign WhatsApp', 'mulai Growth'], ['Campaign email', 'termasuk paket']], foot: 'Email dan notifikasi Wallet tidak dihitung per pesan.' },
    { ic: 'building-store', t: 'Outlet tambahan', fig: 199000, unit: 'per outlet / bulan',
      x: 'Tambah outlet kapan saja. Makin besar paket, makin murah per outlet.',
      rows: [['Launch', '{p} per outlet', 199000], ['Growth', '{p} per outlet', 179000], ['Scale', '{p} per outlet', 149000]], foot: 'Outlet baru langsung memakai kartu, aturan poin, dan laporan yang sama.' },
    { ic: 'users-group', t: 'Tambahan member', fig: 149000, unit: 'per 10.000 member / bulan',
      x: 'Tambah saat member mendekati batas paket, tanpa perlu naik paket.',
      rows: [['Launch', '3.000 member termasuk'], ['Growth', '15.000 member termasuk'], ['Scale', '75.000 member termasuk']], foot: 'Member lama tidak pernah dihapus karena batas paket.' },
    { ic: 'rubber-stamp', t: 'Biaya setup', fig: 500000, unit: 'sekali bayar',
      x: 'Kami bantu menyambungkan POS dan menyusun program loyalitas di awal.',
      rows: [['Launch', R(500000)], ['Growth', R(1500000)], ['Scale', R(3000000)]], foot: 'Gratis kalau bayar tahunan. Paket Gratis tanpa biaya setup.' }
  ];

  /* ── comparison (1 = included, 0 = not included, string = text) ── */
  function R(n) { return P.rp(n); }
  function add(n) { return 'Add-on ' + P.rp(n); }
  var KTR = 'Sesuai kontrak';
  var CMP = [
    { g: 'Batas paket', ic: 'building-store', rows: [
      ['Brand', '1', '1', '1', '3', KTR],
      ['Outlet', '1', '1', '3', '10', KTR],
      ['User', '2', '3', '10', '25', KTR],
      ['Member', '300', '3.000', '15.000', '75.000', KTR],
      ['Koneksi POS', 0, '1', '3', '10', KTR],
      ['Tambahan 1 outlet per bulan', 0, R(199000), R(179000), R(149000), KTR],
      ['Tambahan 1 brand per bulan', 0, R(199000), R(199000), R(199000), KTR],
      ['Tambahan 5 user per bulan', 0, R(99000), R(99000), R(99000), KTR],
      ['Tambahan 10.000 member per bulan', 0, R(149000), R(149000), R(149000), KTR],
      ['Biaya setup, sekali bayar', R(0), R(500000), R(1500000), R(3000000), KTR]] },
    { g: 'Member, poin, dan hadiah', ic: 'gift', rows: [
      ['Halaman member dengan QR, tanpa aplikasi', 1, 1, 1, 1, 1],
      ['Poin dan stempel', 'Pilih salah satu', 1, 1, 1, 1],
      ['Sumber penjualan', 'Impor CSV', 'Otomatis dari POS', 'Otomatis dari POS', 'Otomatis dari POS', 'Otomatis dari POS'],
      ['Bayar pakai poin di kasir', 0, 1, 1, 1, 1],
      ['Tier dengan nama sendiri', 0, 1, 1, 1, 1],
      ['Voucher sekali pakai', 0, 1, 1, 1, 1],
      ['Kartu di Apple Wallet dan Samsung Wallet', 0, 1, 1, 1, 1],
      ['Tampilan brand kamu sendiri, tanpa badge', 'Dengan badge Providea', 1, 1, 1, 1],
      ['Beberapa brand dalam satu ID member', 0, 0, 0, add(299000), 1],
      ['Domain sendiri untuk halaman member', 0, 0, 0, 0, 1]] },
    { g: 'Promo dan pesan', ic: 'speakerphone', rows: [
      ['Notifikasi transaksi', 1, 1, 1, 1, 1],
      ['Campaign email dan WhatsApp', 0, 0, 1, 1, 1],
      ['Segmen sendiri', 0, 0, 1, 1, 1],
      ['Pesan ulang tahun', 0, 0, 1, 1, 1],
      ['Pesan otomatis mengikuti perjalanan member', 0, 0, add(299000), 1, 1],
      ['Alur WhatsApp otomatis', 0, 0, add(199000), add(199000), 1],
      ['Biaya pesan WhatsApp', 'Sesuai pemakaian', 'Sesuai pemakaian', 'Sesuai pemakaian', 'Sesuai pemakaian', KTR]] },
    { g: 'Laporan', ic: 'chart-bar', rows: [
      ['Dashboard dasar', 1, 1, 1, 1, 1],
      ['Laporan retensi dan outlet', 0, 0, 1, 1, 1],
      ['Ekspor data member dan transaksi', 0, 0, 1, 1, 1],
      ['Analisis RFM dan CLV', 0, add(199000), add(199000), 1, 1],
      ['Dashboard company untuk semua brand', 0, 0, 0, 1, 1]] },
    { g: 'Integrasi, tim, dan dukungan', ic: 'headset', rows: [
      ['API dan webhook', 0, add(299000), add(299000), 1, 1],
      ['Peran lanjutan', 0, 0, 0, 1, 1],
      ['Log audit', 1, 1, 1, 1, 1],
      ['Data disimpan di Jakarta', 1, 1, 1, 1, 1],
      ['Panduan di aplikasi dan bantuan lewat email', 1, 1, 1, 1, 1],
      ['Dukungan prioritas', 0, 0, 0, 1, 1],
      ['Kontrak dan SLA sesuai kebutuhan', 0, 0, 0, 0, 1]] }
  ];
  var COLS = ['gratis', 'launch', 'growth', 'scale', 'enterprise'];

  /* ── billing FAQ ── */
  var FAQ = [
    ['Bagaimana cara bayar?', 'Bayar lewat transfer bank atau QRIS. Satu tagihan untuk semua brand dan outlet, dikirim ke email penagihan di awal setiap periode.'],
    ['Bisa ganti paket kapan saja?', 'Bisa. Naik paket berlaku hari itu juga. Turun paket berlaku di awal periode berikutnya, dan tidak menghapus data.'],
    ['Apakah ada biaya setup?', 'Ada, sekali bayar di awal: Rp500.000 untuk Launch, Rp1.500.000 untuk Growth, dan Rp3.000.000 untuk Scale. Biaya setup gratis kalau kamu bayar tahunan. Paket Gratis tanpa biaya setup.'],
    ['Berapa biaya outlet tambahan?', 'Launch sudah termasuk 1 outlet, Growth 3 outlet, dan Scale 10 outlet. Outlet berikutnya Rp199.000 per bulan di Launch, Rp179.000 di Growth, dan Rp149.000 di Scale.'],
    ['Apakah harga sudah termasuk PPN?', 'Belum. Semua harga belum termasuk PPN 11%. Faktur dan faktur pajak dikirim ke email setelah pembayaran, sesuai data NPWP brand kamu.'],
    ['Bisa berhenti kapan saja?', 'Bisa, dari dashboard dan tanpa biaya. Paket tetap aktif sampai akhir periode yang sudah dibayar. Data member dan transaksi milik brand kamu, dan bisa kamu minta dalam format CSV sebelum berhenti.']
  ];
  var openQ = 0;

  /* ── helpers ── */
  function both(m, y) { return '<span data-only="m">' + m + '</span><span data-only="y">' + y + '</span>'; }
  function per(p) { return bill === 'y' ? p.y : p.m; }
  function amt(p, cls) { return '<b class="' + (cls || 'hg-amt') + ' num" data-m="' + p.m + '" data-y="' + p.y + '">' + P.rp(per(p)) + '</b>'; }
  function cta(p, cls) {
    var c = 'btn ' + (cls || '') + (p.hot ? ' hg-btn-pro' : ' btn-secondary');
    if (p.cta.href) return '<a class="' + c + '" href="' + p.cta.href + '"><span class="btn-label">' + T(p.cta.t) + '</span>' + ic('arrow-right', 16) + '</a>';
    return '<button type="button" class="' + c + '" data-act="' + p.cta.act + '" data-feature="harga-' + p.k + '"><span class="btn-label">' + T(p.cta.t) + '</span></button>';
  }
  function toggle(id) {
    return '<div class="hg-toggle" role="radiogroup" aria-label="' + T('Periode tagihan') + '"' + (id ? ' id="' + id + '"' : '') + '><span class="hg-thumb" aria-hidden="true"></span>' +
      '<button type="button" role="radio" data-hg-bill="m" aria-checked="' + (bill === 'm') + '" tabindex="' + (bill === 'm' ? 0 : -1) + '">' + T('Bulanan') + '</button>' +
      '<button type="button" role="radio" data-hg-bill="y" aria-checked="' + (bill === 'y') + '" tabindex="' + (bill === 'y' ? 0 : -1) + '">' + T('Tahunan') + '<span class="hg-save">' + T('2 bulan gratis') + '</span></button></div>';
  }

  /* price block: amount + unit, billing line, value line */
  function price(p) {
    if (!p.m) return '<div class="hg-price"><div class="hg-amt-row"><b class="hg-amt num">Rp0</b><span class="hg-unit">' + T('selamanya') + '</span></div>' +
      '<p class="hg-bill">' + T('Tanpa kartu kredit. Tanpa batas waktu.') + '</p></div>';
    function n(v) { return '<span class="num">' + P.rp(v) + '</span>'; }
    return '<div class="hg-price"><div class="hg-amt-row">' + amt(p) + '<span class="hg-unit">' + T('/ bulan') + '</span></div>' +
      '<p class="hg-bill">' + both(T('Ditagih tiap bulan. Setup {s}, sekali bayar.', { s: n(p.setup) }), T('{t} ditagih per tahun. Biaya setup gratis.', { t: n(p.m * 10) })) + '</p>' +
      '<p class="hg-value">' + ic('sparkles', 16) + '<span>' + both(T('Bayar tahunan, hemat {s} di tahun pertama.', { s: n(p.m * 2 + p.setup) }), T('Hemat {s} di tahun pertama.', { s: n(p.m * 2 + p.setup) })) + '</span></p></div>';
  }

  function card(p, full) {
    var not = full && p.not ? '<div class="hg-not"><p class="hg-not-h">' + T('Belum termasuk') + '</p><ul>' + p.not.map(function (n) {
      return '<li>' + ic('minus', 16) + '<span>' + T(n[0]) + ' <span class="hg-at">' + T('Ada di {p}', { p: T(n[1]) }) + '</span></span></li>'; }).join('') + '</ul></div>' : '';
    var note = p.note ? '<p class="hg-note">' + ic(p.note[0], 16) + '<span>' + T(p.note[1], p.note[2] ? { p: '<span class="num">' + P.rp(p.note[2]) + '</span>' } : null) + '</span></p>' : '<p class="hg-note"></p>';
    return '<article class="hg-card is-' + (p.hot ? 'pro' : p.k) /* is-pro = the crimson card in harga.css */ + '" aria-labelledby="hg-n-' + p.k + (full ? '-f' : '') + '">' +
      (p.hot ? '<div class="hg-tex" aria-hidden="true"><img src="img/hero.webp" alt="" loading="lazy" decoding="async"></div>' : '') +
      '<div class="hg-card-head"><h3 class="hg-name" id="hg-n-' + p.k + (full ? '-f' : '') + '">' + T(p.name) + '</h3>' + (p.badge ? '<span class="hg-badge">' + ic('star', 14) + T(p.badge) + '</span>' : '') + '</div>' +
      '<div class="hg-card-body"><p class="hg-fit">' + T(p.fit) + '</p>' + price(p) +
      '<div class="hg-cta">' + cta(p, 'btn-block') + '<p class="hg-cap">' + T(p.cap) + '</p></div>' +
      '<ul class="hg-list">' + p.keys.map(function (k, i) { return '<li' + (k.indexOf('Semua fitur') === 0 ? ' class="is-all"' : '') + '>' + ic('check', 18) + '<span>' + T(k) + '</span></li>'; }).join('') + '</ul>' +
      not + note + '</div></article>';
  }

  function ent() {
    return '<div class="hg-ent"><span class="hg-ent-ic">' + ic('building-store', 22) + '</span><p><b>' + T('Enterprise') + '</b><span>' + T('Lebih dari 10 outlet, white label, integrasi khusus, atau SLA. Harga sesuai kontrak.') + '</span></p>' +
      '<button type="button" class="btn btn-secondary" data-act="access" data-feature="harga-enterprise">' + T('Hubungi kami') + '</button></div>';
  }

  /* ── landing section ── */
  function section() {
    return '<section class="lp-wrap hg" id="harga" data-bill="' + bill + '" aria-labelledby="hg-t">' +
      '<div class="lp-head is-center"><h2 id="hg-t" class="lp-h2">' + T('Mulai gratis. Naik paket saat pelanggan bertambah.') + '</h2>' +
      '<p class="lp-sub">' + T('Satu tagihan untuk semua brand dan outlet, tanpa biaya per transaksi. Pilih bulanan, atau tahunan dengan 2 bulan gratis.') + '</p>' + toggle() + '</div>' +
      '<div class="hg-plans is-4" data-reveal>' + PLANS.map(function (p) { return card(p, false); }).join('') + '</div>' +
      ent() +
      '<div class="hg-foot"><p>' + ic('info-circle', 16) + '<span>' + T('Harga belum termasuk PPN 11%. Pesan WhatsApp dibayar sesuai pemakaian.') + '</span></p>' +
      '<a class="lp-go" href="harga.html">' + T('Lihat detail harga') + ic('arrow-right', 16) + '</a></div></section>';
  }

  /* ── full page ── */
  function addons() {
    return '<section class="lp-wrap hg-add" id="tambahan" aria-labelledby="hg-add-t"><div class="lp-head lp-head-row"><div><h2 id="hg-add-t" class="lp-h2">' + T('Tambahan sesuai kebutuhan') + '</h2>' +
      '<p class="lp-sub">' + T('Bayar hanya untuk yang dipakai. Semua harga sebelum PPN 11%.') + '</p></div></div><div class="hg-addons">' +
      ADDONS.map(function (a) {
        var fig = typeof a.fig === 'number' ? P.rp(a.fig) : a.figT ? T(a.fig) : a.fig;
        return '<article class="npanel hg-addon"><div class="npanel-head"><h3 class="npanel-title">' + ic(a.ic, 16) + T(a.t) + '</h3></div><div class="npanel-body">' +
          '<div class="stat-row"><b class="hg-add-fig num">' + fig + '</b><span class="unit-pill">' + T(a.unit) + '</span></div><p class="hg-add-x">' + T(a.x) + '</p>' +
          '<dl class="hg-add-rows">' + a.rows.map(function (r) { return '<div><dt>' + T(r[0]) + '</dt><dd class="num">' + T(r[1], r[2] ? { p: P.rp(r[2]) } : null) + '</dd></div>'; }).join('') + '</dl>' +
          '<p class="hg-add-foot">' + T(a.foot) + '</p></div></article>';
      }).join('') + '</div></section>';
  }
  function cell(v, k) {
    if (v === 1) return '<td data-p="' + k + '"><span class="hg-yes">' + ic('check', 18) + '<span class="sr-only">' + T('Termasuk') + '</span></span></td>';
    if (v === 0) return '<td data-p="' + k + '"><span class="hg-no">' + ic('minus', 16) + '<span class="sr-only">' + T('Tidak termasuk') + '</span></span></td>';
    return '<td data-p="' + k + '"><span class="hg-txt num">' + T(v) + '</span></td>';
  }
  function thead() {
    var all = PLANS.concat([ENT]);
    return '<thead><tr><th scope="col" class="hg-th-label"><span class="hg-th-hint">' + T('Harga per bulan, sebelum PPN') + '</span></th>' + all.map(function (p) {
      var pr = p.k === 'enterprise' ? '<span class="hg-th-price">' + T('Sesuai kebutuhan') + '</span>' : !p.m ? '<span class="hg-th-price"><b class="num">Rp0</b></span>' :
        '<span class="hg-th-price">' + amt(p, 'hg-amt-sm') + '<span>' + T('/ bulan') + '</span></span>';
      return '<th scope="col" data-p="' + p.k + '"><span class="hg-th-name">' + T(p.name) + (p.badge ? '<span class="hg-dot" aria-hidden="true"></span>' : '') + '</span>' + pr + cta(p, 'btn-sm') + '</th>';
    }).join('') + '</tr></thead>';
  }
  function compare() {
    var all = PLANS.concat([ENT]);
    return '<section class="lp-wrap hg-cmp" id="bandingkan" aria-labelledby="hg-cmp-t"><div class="lp-head lp-head-row"><div><h2 id="hg-cmp-t" class="lp-h2">' + T('Bandingkan semua fitur') + '</h2>' +
      '<p class="lp-sub">' + T('Semua paket memakai data pelanggan yang sama. Pindah paket tidak menghapus apa pun.') + '</p></div>' + toggle() + '</div>' +
      '<div class="hg-switch" role="tablist" aria-label="' + T('Pilih paket untuk dibandingkan') + '">' + all.map(function (p) {
        var on = p.k === show;
        return '<button type="button" role="tab" data-hg-show="' + p.k + '" aria-selected="' + on + '" aria-controls="hgTable" tabindex="' + (on ? 0 : -1) + '"><b>' + T(p.name) + '</b><small class="num">' +
          (p.k === 'enterprise' ? T('Hubungi kami') : !p.m ? 'Rp0' : amt(p, 'hg-amt-xs')) + '</small></button>';
      }).join('') + '</div>' +
      '<table class="hg-table" id="hgTable" data-show="' + show + '"><caption class="sr-only">' + T('Perbandingan fitur paket Providea Loyalty') + '</caption>' +
      '<colgroup><col class="hg-col-label">' + all.map(function (p) { return '<col class="hg-col is-' + p.k + '">'; }).join('') + '</colgroup>' + thead() +
      CMP.map(function (g) {
        return '<tbody><tr class="hg-grp"><th scope="colgroup" colspan="' + (COLS.length + 1) + '"><span class="hg-grp-t">' + ic(g.ic, 18) + T(g.g) + '</span></th></tr>' + g.rows.map(function (r) {
          return '<tr><th scope="row">' + T(r[0]) + '</th>' + COLS.map(function (k, i) { return cell(r[i + 1], k); }).join('') + '</tr>';
        }).join('') + '</tbody>';
      }).join('') + '</table>' +
      '<p class="hg-cmp-note">' + ic('info-circle', 16) + '<span>' + T('Harga belum termasuk PPN 11%. Pesan WhatsApp dibayar sesuai pemakaian, dan biayanya dibahas saat penawaran.') + '</span></p></section>';
  }
  function faqHtml() {
    return '<section class="lp-wrap hg-faq" id="tagihan" aria-labelledby="hg-faq-t"><div class="hg-faq-side"><h2 id="hg-faq-t" class="lp-h2">' + T('Soal tagihan') + '</h2>' +
      '<p class="lp-sub">' + T('Hal yang biasa ditanyakan sebelum memilih paket.') + '</p>' +
      '<button type="button" class="btn btn-secondary" data-act="ask" data-feature="harga-faq" data-title="' + P.esc(T('Pertanyaan soal harga Providea Loyalty')) + '">' + ic('mail', 16) + T('Tanya tim kami') + '</button></div>' +
      '<div class="hg-qs">' + FAQ.map(function (f, i) {
        var open = i === openQ;
        return '<div class="hg-qa' + (open ? ' is-open' : '') + '"><h3><button type="button" class="hg-q" data-hg-q="' + i + '" aria-expanded="' + open + '" aria-controls="hg-a' + i + '"><span>' + T(f[0]) + '</span><span class="hg-q-ic">' + ic('plus', 16) + '</span></button></h3>' +
          '<div class="hg-a" id="hg-a' + i + '" role="region"' + (open ? '' : ' hidden') + '><p>' + T(f[1]) + '</p></div></div>';
      }).join('') + '</div></section>';
  }
  function closing() {
    var steps = [['login-2', 'Coba akun demo', 'Kasir, HP member, dan dashboard dengan data contoh.', 'demo/masuk.html'], ['building-store', 'Pakai Gratis di outlet pertama', '300 member, poin atau stempel.', 'index.html#cara-kerja'], ['trending-up', 'Naik ke Launch saat POS siap', 'Poin masuk otomatis setiap transaksi.', '#paket']];
    return '<section class="lp-close hg-close" aria-labelledby="hg-cl-t"><div class="lp-tex"><img src="img/arc.webp" alt="" loading="lazy" decoding="async"></div><div>' +
      '<h2 id="hg-cl-t" class="lp-close-t">' + T('Coba dulu, putuskan nanti.') + '</h2>' +
      '<p class="lp-close-x">' + T('Akun demo berisi data contoh, cukup 2 menit. Paket Gratis bisa dipakai tanpa batas waktu untuk outlet pertama.') + '</p>' +
      '<div class="lp-close-btns"><a class="lp-close-btn" href="demo/masuk.html">' + T('Mulai gratis') + ic('arrow-right', 18) + '</a><button type="button" class="lp-close-btn is-glass" data-act="access" data-feature="harga-penutup">' + T('Minta akses untuk brand kamu') + '</button></div></div>' +
      '<ol class="lp-steps">' + steps.map(function (s, i) { return '<li><a href="' + s[3] + '"><span class="lp-step-n num">' + (i + 1) + '</span><span><b>' + T(s[1]) + '</b><small>' + T(s[2]) + '</small></span>' + ic(s[0], 22) + '</a></li>'; }).join('') + '</ol></section>';
  }
  function page() {
    return '<div class="lp hg-page hg" data-bill="' + bill + '">' +
      '<section class="lp-wrap hg-hero" id="paket" aria-labelledby="hg-h1"><nav class="hg-crumb" aria-label="' + T('Lokasi halaman') + '"><a href="index.html">' + T('Beranda') + '</a><span aria-hidden="true">/</span><span aria-current="page">' + T('Harga') + '</span></nav>' +
      '<div class="lp-head is-center"><h1 id="hg-h1" class="lp-h2 hg-h1">' + T('Paket yang pas untuk jumlah outletmu.') + '</h1>' +
      '<p class="lp-sub">' + T('Mulai gratis di outlet pertama. Naik paket saat member dan outlet bertambah. Satu tagihan untuk semua brand dan outlet, tanpa biaya per transaksi.') + '</p>' + toggle() + '</div>' +
      '<div class="hg-plans is-full">' + PLANS.map(function (p) { return card(p, true); }).join('') + '</div>' + ent() +
      '<div class="hg-foot"><p>' + ic('info-circle', 16) + '<span>' + T('Harga belum termasuk PPN 11%. Pesan WhatsApp dibayar sesuai pemakaian.') + '</span></p>' +
      '<a class="lp-go" href="#bandingkan">' + T('Bandingkan semua fitur') + ic('arrow-down', 16) + '</a></div></section>' +
      addons() + compare() + faqHtml() + closing() + '</div>';
  }

  /* ── behaviour ── */
  function tween(el, from, to) {
    if (reduce.matches || from === to) { el.textContent = P.rp(to); return; }
    var t0 = performance.now(), ms = 420;
    if (el._hgRaf) cancelAnimationFrame(el._hgRaf);
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = P.rp(k < 1 ? Math.round((from + (to - from) * e) / 1000) * 1000 : to);
      if (k < 1) el._hgRaf = requestAnimationFrame(step); else el._hgRaf = 0;
    })(t0);
  }
  function place(tg) {
    var b = tg.querySelector('[aria-checked="true"]'), th = tg.querySelector('.hg-thumb');
    if (!b || !th || !b.offsetWidth) return;
    th.style.setProperty('--x', b.offsetLeft + 'px'); th.style.setProperty('--w', b.offsetWidth + 'px');
    if (!tg.classList.contains('is-ready')) { void th.offsetWidth; tg.classList.add('is-ready'); } /* first placement: no slide in from the left */
  }

  function init(root) {
    root = root || document;
    if (root._hgOff) root._hgOff();
    var scopes = function () { var s = [].slice.call(root.querySelectorAll('.hg')); if (root.classList && root.classList.contains('hg')) s.unshift(root); return s; };
    var toggles = function () { return [].slice.call(root.querySelectorAll('.hg-toggle')); };

    function setBill(v, focusEl) {
      if (v !== 'm' && v !== 'y') return;
      var prev = bill; bill = v;
      try { localStorage.setItem(KEY, v); } catch (e) {}
      scopes().forEach(function (s) { s.setAttribute('data-bill', v); });
      toggles().forEach(function (tg) {
        tg.querySelectorAll('[data-hg-bill]').forEach(function (b) { var on = b.getAttribute('data-hg-bill') === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
        place(tg);
      });
      if (prev !== v) root.querySelectorAll('[data-m][data-y]').forEach(function (el) { tween(el, +el.getAttribute('data-' + prev), +el.getAttribute('data-' + v)); });
      if (focusEl) focusEl.focus();
    }
    function setShow(k, focus) {
      show = k;
      var t = root.querySelector('.hg-table'); if (t) t.setAttribute('data-show', k);
      root.querySelectorAll('[data-hg-show]').forEach(function (b) { var on = b.getAttribute('data-hg-show') === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    }
    function onClick(e) {
      var b = e.target.closest('[data-hg-bill]');
      if (b && root.contains(b)) { setBill(b.getAttribute('data-hg-bill')); return; }
      var s = e.target.closest('[data-hg-show]');
      if (s && root.contains(s)) { setShow(s.getAttribute('data-hg-show')); return; }
      var q = e.target.closest('[data-hg-q]');
      if (q && root.contains(q)) {
        var i = +q.getAttribute('data-hg-q'); openQ = openQ === i ? -1 : i;
        root.querySelectorAll('.hg-qa').forEach(function (qa, j) {
          var open = j === openQ, a = qa.querySelector('.hg-a');
          qa.classList.toggle('is-open', open); qa.querySelector('.hg-q').setAttribute('aria-expanded', open);
          if (open) a.removeAttribute('hidden'); else a.setAttribute('hidden', '');
        });
      }
    }
    function onKey(e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
      var b = e.target.closest('[data-hg-bill]');
      if (b) { e.preventDefault(); var v = e.key === 'ArrowLeft' || e.key === 'Home' ? 'm' : 'y'; setBill(v, b.parentNode.querySelector('[data-hg-bill="' + v + '"]')); return; }
      var s = e.target.closest('[data-hg-show]');
      if (s) {
        e.preventDefault(); var all = COLS, i = all.indexOf(s.getAttribute('data-hg-show'));
        i = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
        setShow(all[i], true);
      }
    }
    var raf = 0;
    function onResize() { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { toggles().forEach(place); }); }

    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);
    addEventListener('resize', onResize);
    var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    toggles().forEach(function (tg) { place(tg); if (ro) ro.observe(tg); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);

    function destroy() {
      root.removeEventListener('click', onClick); root.removeEventListener('keydown', onKey); removeEventListener('resize', onResize);
      if (ro) ro.disconnect(); cancelAnimationFrame(raf); root._hgOff = null;
    }
    root._hgOff = destroy;
    return destroy;
  }

  window.PLPrice = { section: section, page: page, init: init };
})();
