/* Providea Loyalty demo · brand owner dashboard (desktop app shell from Providea Influence). */
(function () {
  'use strict';
  var P = PL, T = P.T, esc = P.esc, ACT = P.ACT;
  Object.assign(window.ICONS, { selector: '<path d="M8 9l4 -4l4 4"/><path d="M16 15l-4 4l-4 -4"/>' });
  /* Tabler outline, 2 Dec 2026: sidebar Laporan and Broadcast, report downloads */
  [['broadcast', '<path d="M18.364 19.364a9 9 0 1 0 -12.728 0"/><path d="M15.536 16.536a5 5 0 1 0 -7.072 0"/><path d="M11 13a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/>'],
    ['report-analytics', '<path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/><path d="M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2"/><path d="M9 17v-5"/><path d="M12 17v-1"/><path d="M15 17v-3"/>'],
    ['file-download', '<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2"/><path d="M12 17v-6"/><path d="M9.5 14.5l2.5 2.5l2.5 -2.5"/>']
  ].forEach(function (x) { if (!window.ICONS[x[0]]) window.ICONS[x[0]] = x[1]; });
  P.setView('dash');
  var app = document.getElementById('app');
  /* sample numbers per brand (core.js brands[].dash); members and their history are the same people for every brand */
  function DN() { return P.BRAND.dash; }
  var period = '30', drawer = false, fTier = 'all', fSeg = 'all', fQ = '';
  var SEGS = {
    all: { name: 'Semua member', n: function () { return total(); } },
    'new': { name: 'Baru', rule: 'Daftar 30 hari terakhir', icon: 'user-plus', n: function () { return DN().seg['new'] + extraNew(); }, tip: 'Dorong kunjungan kedua dalam 14 hari.' },
    active: { name: 'Aktif', rule: 'Datang dalam 30 hari terakhir', icon: 'flame', n: function () { return DN().seg.active; }, tip: 'Jaga dengan poin dan kabar menu baru.' },
    risk: { name: 'Berisiko', rule: 'Tidak datang 30–60 hari', icon: 'alert-triangle', n: function () { return DN().seg.risk; }, tip: 'Kirim pesan kangen dengan voucher kecil.' },
    lapsed: { name: 'Hilang', rule: 'Tidak datang lebih dari 60 hari', icon: 'hourglass', n: function () { return DN().seg.lapsed; }, tip: 'Coba sekali. Berhenti kirim bila tidak ada respons.' },
    top: { name: 'Top 10%', rule: '10% member dengan belanja tertinggi', icon: 'award', n: function () { return DN().seg.top; }, tip: 'Beri akses menu baru lebih dulu.' },
    gold: { name: 'Gold dan Platinum', n: function () { return DN().seg.gold; } }
  };
  var ROLES = { owner: ['Pemilik', 'brand'], lead: ['Kepala outlet', 'info'], cashier: ['Kasir', 'neutral'] };

  function total() { return DN().total0 + P.S.members.length; }
  var extraNew = P.extraNew;
  function route() { var h = location.hash.replace(/^#\/?/, '') || 'ringkasan'; var p = h.split('?'); var q = {}; (p[1] || '').split('&').forEach(function (kv) { var s = kv.split('='); if (s[0]) { var dv = s[1] || ''; try { dv = decodeURIComponent(dv); } catch (e) { dv = ''; } q[s[0]] = dv; } }); var seg = p[0].split('/'); return { page: seg[0], id: seg[1], q: q }; }
  function npanel(title, icon, body, action, cls, count) { return '<section class="npanel ' + (cls || '') + '"><header class="npanel-head"><span class="npanel-title">' + (icon ? ic(icon, 16) : '') + title + (count != null ? '<span class="npanel-count num">' + count + '</span>' : '') + '</span>' + (action ? '<span class="npanel-action">' + action + '</span>' : '') + '</header><div class="npanel-body pad-md">' + body + '</div></section>'; }
  function stat(value, unit, status) { return '<div class="stat stat-lg kpi"><span class="stat-row"><span class="stat-value num">' + value + '</span>' + (unit ? '<span class="unit-pill">' + unit + '</span>' : '') + '</span>' + (status ? '<span class="stat-status">' + status + '</span>' : '') + '</div>'; }
  function pageHead(title, sub, actions, back) { return (back ? '<a class="back-link" href="' + back[0] + '">' + ic('chevron-left', 16) + back[1] + '</a>' : '') + '<header class="page-head"><div class="page-head-text"><h1 class="t-h1">' + title + '</h1>' + (sub ? '<p class="page-head-sub">' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="page-head-actions">' + actions + '</div>' : '') + '</header>'; }
  function btn(label, icon, attrs, variant) { return '<button type="button" class="btn btn-' + (variant || 'secondary') + '" ' + (attrs || '') + '>' + (icon ? ic(icon, 18) : '') + '<span class="btn-label">' + label + '</span></button>'; }
  function lbtn(label, icon, href, variant) { return '<a class="btn btn-' + (variant || 'secondary') + '" href="' + href + '">' + (icon ? ic(icon, 18) : '') + '<span class="btn-label">' + label + '</span></a>'; }
  function chCh(c) { var m = { wa: ['ch-wa', 'brand-whatsapp', 'WhatsApp'], email: ['ch-email', 'mail', 'Email'], wallet: ['ch-wallet', 'wallet', 'Wallet'] }[c]; return '<span class="ch ' + m[0] + '">' + ic(m[1], 12) + m[2] + '</span>'; }

  /* ── shell ── */
  var NAV = [
    { items: [['ringkasan', 'layout-dashboard', 'Ringkasan'], ['member', 'users', 'Member'], ['segmen', 'target', 'Segmen']] },
    { label: 'Program', items: [['tier', 'crown', 'Tier dan poin'], ['voucher', 'ticket', 'Voucher'], ['kampanye', 'speakerphone', 'Campaign']] },
    /* 2 Dec 2026 (Thomas): Laporan, and Broadcast as an accordion parent of WhatsApp and Email. Item = [route, icon, label, sub-items] */
    { label: 'Bisnis', items: [['outlet', 'building-store', 'Outlet dan staf'], ['laporan', 'report-analytics', 'Laporan'], ['broadcast', 'broadcast', 'Broadcast', [['whatsapp', 'brand-whatsapp', 'WhatsApp'], ['email', 'mail', 'Email']]]] }
  ];
  var TITLES = { ringkasan: 'Ringkasan', member: 'Member', segmen: 'Segmen', tier: 'Tier dan poin', voucher: 'Voucher', kampanye: 'Campaign', outlet: 'Outlet dan staf', laporan: 'Laporan', whatsapp: 'WhatsApp', email: 'Email' };
  /* accordion parents: open while one of their pages is shown; a click on the parent opens or closes it (kept until the owner opens one of its pages) */
  var sbOpen = {};
  function navParent(page) { var hit = null; NAV.forEach(function (g) { g.items.forEach(function (it) { if (it[3] && it[3].some(function (s) { return s[0] === page; })) hit = it; }); }); return hit; }
  function navLink(it, page, cls) { var on = page === it[0]; return '<a class="sb-item' + (cls ? ' ' + cls : '') + (on ? ' is-active' : '') + '" href="#/' + it[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(it[1], cls ? 18 : 20) + '<span class="sb-label">' + T(it[2]) + '</span></a>'; }
  function navItem(it, page) {
    if (!it[3]) return navLink(it, page);
    var here = it[3].some(function (s) { return s[0] === page; }), open = sbOpen[it[0]] != null ? sbOpen[it[0]] : here, id = 'sb-sub-' + it[0];
    return '<div class="sb-acc' + (open ? ' is-open' : '') + '"><button type="button" class="sb-item sb-acc-btn' + (here && !open ? ' is-active' : '') + '" data-act="sbAcc" data-g="' + it[0] + '" aria-expanded="' + open + '" aria-controls="' + id + '">' + ic(it[1], 20) + '<span class="sb-label">' + T(it[2]) + '</span>' + ic('chevron-down', 16, 'sb-chev') + '</button>' +
      '<div class="sb-sub" id="' + id + '" role="group" aria-label="' + esc(T.text(it[2])) + '"' + (open ? '' : ' hidden') + '>' + it[3].map(function (s) { return navLink(s, page, 'sb-subitem'); }).join('') + '</div></div>';
  }
  ACT.sbAcc = function (el) {
    var k = el.getAttribute('data-g'), open = el.getAttribute('aria-expanded') !== 'true', sub = document.getElementById('sb-sub-' + k), p = navParent(route().page);
    sbOpen[k] = open; el.setAttribute('aria-expanded', String(open)); el.parentNode.classList.toggle('is-open', open); if (sub) sub.hidden = !open;
    el.classList.toggle('is-active', !open && !!p && p[0] === k);
  };
  function render() {
    var r = route(), page = Object.prototype.hasOwnProperty.call(PAGES, r.page) && typeof PAGES[r.page] === 'function' ? r.page : 'ringkasan';
    var sub = r.id && page === 'member' && P.member(r.id) ? esc(P.member(r.id).name) : r.id === 'baru' ? T('Campaign baru') : '';
    if (!sub && r.id && typeof window.PLDash.crumb === 'function') { try { sub = esc(window.PLDash.crumb(page, r) || ''); } catch (e) { sub = ''; } }
    var par = navParent(page);
    var crumbs = '<a class="crumb" href="#/ringkasan">' + esc(P.BRAND.name) + '</a><span class="crumb-sep">/</span>' + (par ? '<span class="crumb">' + T(par[2]) + '</span><span class="crumb-sep">/</span>' : '') + (sub ? '<a class="crumb" href="#/' + page + '">' + T(TITLES[page]) + '</a><span class="crumb-sep">/</span><span class="crumb is-current">' + sub + '</span>' : '<span class="crumb is-current">' + T(TITLES[page]) + '</span>');
    app.innerHTML = (drawer ? '<div class="sb-scrim" data-act="drawer"></div>' : '') + '<div class="app"><aside class="sidebar' + (drawer ? ' is-drawer' : '') + '" aria-label="' + T('Menu') + '"><div class="sb-brand"><a class="sb-logo" href="#/ringkasan">' + P.mark(24) + '<span class="sb-logo-word">Providea Loyalty</span></a>' + (drawer ? '<button type="button" class="icon-btn icon-btn-sm" data-act="drawer" aria-label="' + T('Tutup') + '">' + ic('x', 16) + '</button>' : '') + '</div>' +
      '<div class="sb-ws">' + wsHtml() + '</div>' +
      '<nav class="sb-nav">' + NAV.map(function (g) {
        return '<div class="sb-group">' + (g.label ? '<span class="sb-group-label">' + T(g.label) + '</span>' : '') + g.items.map(function (it) { return navItem(it, page); }).join('') + '</div>';
      }).join('') + '</nav><div class="sb-foot"><div class="sb-user"><span class="avatar avatar-brand" style="width:32px;height:32px;font-size:12px">SW</span><span class="sb-user-text"><span class="t-strong">Sinta Wirawan</span><span class="t-small c-secondary">' + T('Pemilik') + '</span></span></div></div></aside>' +
      '<div class="app-main"><header class="topbar"><nav class="crumbs" aria-label="' + T('Lokasi') + '">' + crumbs + '</nav><div class="topbar-actions"><a class="btn btn-ghost btn-sm" href="kasir.html">' + ic('device-tablet', 16) + '<span class="btn-label">' + T('Layar kasir') + '</span></a><a class="btn btn-ghost btn-sm" href="anggota.html">' + ic('device-mobile', 16) + '<span class="btn-label">' + T('HP member') + '</span></a></div></header>' +
      '<div class="m-dash-bar"><button type="button" class="icon-btn" data-act="drawer" aria-label="' + T('Buka menu') + '">' + ic('menu-2', 20) + '</button><span class="t-strong ellip">' + T(TITLES[page]) + '</span></div>' +
      '<div class="app-content"><div class="page">' + PAGES[page](r) + '</div></div></div></div>';
    if (AFTER[page]) AFTER[page](r);
  }
  ACT.drawer = function () { drawer = !drawer; render(); };

  /* ── sample brand switcher (sidebar): changes brand, look and data in all three demo views ── */
  var wsOpen = false;
  function bIcon(b, s) { return '<span class="ws-bicon" style="--s:' + s + 'px"><img src="' + b.icon + '" alt="" decoding="async"></span>'; }
  function wsHtml() {
    var cur = P.BRAND;
    return '<button type="button" class="ws-card ws-brand" id="wsBtn" data-act="ws" aria-haspopup="menu" aria-expanded="' + wsOpen + '" aria-controls="wsMenu" aria-label="' + esc(T('Brand contoh: {b}. Ganti brand', { b: cur.name })) + '">' + bIcon(cur, 32) +
      '<span class="ws-tx"><span class="t-strong ellip">' + esc(cur.name) + '</span><span class="t-small sec ellip">' + T(cur.meta) + '</span></span>' + ic('selector', 16, 'ws-chev') + '</button>' +
      '<div class="popover ws-menu" id="wsMenu" role="menu" aria-label="' + T('Brand contoh') + '"' + (wsOpen ? '' : ' hidden') + '><div class="menu-header">' + T('Ganti brand contoh') + '</div><div class="menu-list">' +
      P.BRANDS.map(function (k) {
        var b = P.brandInfo(k), on = k === P.brand();
        return '<button type="button" class="menu-item ws-item" role="menuitemradio" aria-checked="' + on + '" data-act="wsPick" data-v="' + k + '" tabindex="-1">' + bIcon(b, 28) +
          '<span class="ws-tx"><span class="ws-name">' + esc(b.name) + '</span><span class="ws-meta">' + T(b.meta) + '</span></span><span class="ws-check">' + (on ? ic('check', 16, 'menu-check') : '') + '</span></button>';
      }).join('') + '</div><p class="ws-foot">' + ic('info-circle', 14) + '<span>' + T('Brand, orang, dan angka contoh. Kasir dan HP member ikut berganti.') + '</span></p></div>';
  }
  function wsItems() { return [].slice.call(document.querySelectorAll('#wsMenu .ws-item')); }
  function wsSet(open, focusItem) {
    wsOpen = open;
    var m = document.getElementById('wsMenu'), b = document.getElementById('wsBtn'); if (!m || !b) return;
    m.hidden = !open; b.setAttribute('aria-expanded', String(open));
    if (open && focusItem) { var it = m.querySelector('[aria-checked="true"]') || wsItems()[0]; if (it) it.focus(); }
  }
  ACT.ws = function () { wsSet(!wsOpen, true); };
  ACT.wsPick = function (el) {
    var k = el.getAttribute('data-v');
    wsOpen = false;
    if (k === P.brand()) { wsSet(false); var b0 = document.getElementById('wsBtn'); if (b0) b0.focus(); return; }
    P.setBrand(k);
    var b = document.getElementById('wsBtn'); if (b) b.focus();
    P.toast(T('Contoh {b} ditampilkan di semua tampilan', { b: P.BRAND.name }), 'arrows-exchange');
  };
  document.addEventListener('keydown', function (e) {
    var btn = document.getElementById('wsBtn'); if (!btn) return;
    if (e.target === btn && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); wsSet(true, true); return; }
    if (!wsOpen) return;
    var its = wsItems(), i = its.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); wsSet(false); btn.focus(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); its[(i + 1) % its.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); its[(i - 1 + its.length) % its.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); its[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); its[its.length - 1].focus(); }
    else if (e.key === 'Tab') wsSet(false);
  }, true);
  document.addEventListener('pointerdown', function (e) { if (wsOpen && !e.target.closest('.sb-ws')) wsSet(false); }, true);

  var PAGES = {}, AFTER = {};

  /* ── Ringkasan ── */
  /* summary: the customisable board for the three sample brands (js/board.js, css/board.css) */
  PAGES.ringkasan = function () { return PLBoard.html(); };
  AFTER.ringkasan = function () { PLBoard.mount(); };

  ACT.period = function (el) { period = el.dataset.v; render(); };
  /* one report of the Laporan page (data-k), or the six key numbers; the download is recorded in the audit log */
  ACT.report = function (el) {
    var k = el && el.getAttribute && el.getAttribute('data-k'), per = RPF[period] ? period : '30';
    if (!k || !RPT_NAME[k]) { P.toast(T('Laporan 6 angka diunduh sebagai CSV (demo)'), 'download'); return; }
    P.addAudit('Sinta Wirawan', 'Mengunduh laporan {rpt} ({per})', { rpt: k, per: per }); P.save();
    P.toast(T.text('{r}: CSV {p} diunduh (demo)', { r: T.text(RPT_NAME[k]), p: T.text(RPL[per]) }), 'file-download');
  };

  /* ── Member list ── */
  /* added by a cashier, sign-up not finished yet. invited: false = saved without consent, so nothing was sent */
  function pendTag(m) { return m.invited === false ? '<span class="tag tag-sm">' + T('Belum diundang') + '</span>' : '<span class="tag tag-wa tag-sm">' + T('Diundang') + '</span>'; }
  PAGES.member = function (r) {
    if (r.id) return memberProfile(r.id);
    if (r.q.seg && ['all', 'new', 'active', 'risk', 'lapsed', 'top'].indexOf(r.q.seg) >= 0) fSeg = r.q.seg;
    var list = P.S.members.filter(function (m) {
      var t = P.tierOf(m), s = P.segOf(m), q = fQ.toLowerCase().replace(/[\s-]/g, '');
      if (fTier !== 'all' && t.id !== fTier) return false;
      if (fSeg === 'top' ? !P.isTop(m) : (fSeg !== 'all' && s !== fSeg)) return false;
      if (q && !(m.name.toLowerCase().replace(/\s/g, '').indexOf(q) >= 0 || (m.phone || '').indexOf(q) >= 0 || (m.email || '').indexOf(q) >= 0 || P.vcode(m.cid || '').toLowerCase().replace(/-/g, '').indexOf(q) >= 0)) return false;
      return true;
    }).sort(function (a, b) { return b.last - a.last; });
    return pageHead(T('Member'), T('{n} member · data contoh, tabel menampilkan 12 member pertama', { n: P.num(total()) }), btn(T('Ekspor CSV'), 'file-export', 'data-act="export"') + btn(T('Tambah member'), 'user-plus', 'data-act="addM"', 'primary')) +
      '<div class="filters" style="margin-bottom:16px"><span class="input"><span class="input-icon">' + ic('search', 18) + '</span><input id="mq" placeholder="' + T('Cari nama, nomor HP, atau email') + '" value="' + esc(fQ) + '"></span>' +
      '<span class="select"><select id="mt" aria-label="' + T('Tier') + '"><option value="all">' + T('Semua tier') + '</option>' + P.S.rules.tiers.map(function (t) { return '<option value="' + t.id + '"' + (fTier === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span>' +
      [['all', 'Semua'], ['new', 'Baru'], ['active', 'Aktif'], ['risk', 'Berisiko'], ['lapsed', 'Hilang'], ['top', 'Top 10%']].map(function (s) { return '<button type="button" class="chip' + (fSeg === s[0] ? ' is-selected' : '') + '" data-act="fseg" data-v="' + s[0] + '">' + T(s[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="npanel"><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + T('Member') + '</th><th>' + T('Tier') + '</th><th class="al-right">' + T('Poin') + '</th><th class="al-right hide-m">' + T('Total belanja') + '</th><th class="al-right hide-m">' + T('Kunjungan') + '</th><th class="hide-m">' + T('Terakhir datang') + '</th><th class="hide-m hide-t">' + T('Segmen') + '</th><th class="hide-m hide-t">' + T('Izin promo') + '</th></tr></thead><tbody>' +
      (list.length ? list.map(function (m) {
        var t = P.tierOf(m);
        return '<tr class="is-clickable" data-act="openM" data-id="' + m.id + '"><td><span class="m-cell m-cell-plain"><span class="m-cell-text"><span class="t-strong ellip" title="' + esc(m.name) + '">' + esc(m.name) + '</span><span class="t-small sec num">' + (P.maskPhone(m.phone) || esc(m.email)) + '</span></span></span></td><td class="m-tier">' + P.tierTag(t, true) + (m.override ? ' <span class="tag tag-outline tag-sm">' + T('manual') + '</span>' : '') + (m.pending ? ' ' + pendTag(m) : '') + '</td><td class="al-right num">' + P.num(m.points) + '</td><td class="al-right num hide-m">' + P.rp(m.spend) + '</td><td class="al-right num hide-m">' + m.visits + '</td><td class="hide-m">' + P.ago(m.last) + '</td><td class="hide-m hide-t">' + P.segTag(P.segOf(m)) + (P.isTop(m) ? ' <span class="tag tag-brand tag-sm">Top 10%</span>' : '') + '</td><td class="hide-m hide-t"><span class="row" style="--gap:6px">' + (m.promoWa ? '<span class="ch ch-wa">' + ic('brand-whatsapp', 12) + 'WA</span>' : '') + (m.promoEmail ? '<span class="ch ch-email">' + ic('mail', 12) + T('Email') + '</span>' : '') + (!m.promoWa && !m.promoEmail ? '<span class="t-small muted">' + T('Tidak') + '</span>' : '') + '</span></td></tr>';
      }).join('') : '<tr><td colspan="8" class="dtable-empty">' + T('Tidak ada member yang cocok dengan filter ini.') + '</td></tr>') + '</tbody></table></div></div></div>';
  };
  AFTER.member = function (r) {
    if (r.id) { if (hTab === 'stamp') scMount(); return; }
    var q = document.getElementById('mq'); if (q) q.oninput = function (e) { fQ = e.target.value; var pos = e.target.selectionStart; render(); var i = document.getElementById('mq'); i.focus(); i.setSelectionRange(pos, pos); };
    var t = document.getElementById('mt'); if (t) t.onchange = function (e) { fTier = e.target.value; render(); };
  };
  ACT.fseg = function (el) { fSeg = el.dataset.v; if (location.hash.indexOf('seg=') >= 0) history.replaceState(null, '', '#/member'); render(); };
  ACT.openM = function (el) { location.hash = '#/member/' + el.dataset.id; };
  ACT.export = function () {
    var md = P.modal({ title: T('Ekspor data member?'), desc: T('File CSV berisi {n} member dengan nama, nomor HP, email, tier, dan poin.', { n: P.num(total()) }), width: 480,
      body: '<div class="info-note">' + ic('shield-lock', 16) + '<span>' + T('Ekspor tercatat di log audit dengan nama kamu. Simpan file di tempat aman, sesuai UU PDP.') + '</span></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="exgo">' + ic('download', 18) + '<span class="btn-label">' + T('Ekspor CSV') + '</span></button>' });
    md.el.querySelector('#exgo').onclick = function () { P.addAudit('Sinta Wirawan', 'Mengekspor {n} member ke CSV', { n: P.num(total()) }); P.save(); md.close(); P.toast(T('CSV dibuat. Tercatat di log audit.'), 'download'); };
  };

  /* ── Member profile (v7, 28 Nov 2026): one label/value grid under the name, four histories from the POS orders,
     promo consent per channel (the customer's), points read-only (they change only through sales, voids and refunds) ── */
  var hTab = 'order', hAll = false, hFor = '', H_ROWS = 8;
  var LT = { earn: ['Diperoleh', 'success'], use: ['Digunakan', 'info'], exp: ['Kedaluwarsa', 'warning'], 'void': ['Dibatalkan', 'danger'], mig: ['Saldo awal', 'brand'], open: ['Saldo awal', 'brand'] };
  var HOW = { join: 'Disetujui pelanggan saat daftar · {d}', 'import': 'Diimpor dari data lama · {d}', request: 'Disetujui pelanggan lewat tautan izin · {d}', self: 'Dinyalakan pelanggan di halaman member · {d}', selfOff: 'Dimatikan pelanggan di halaman member · {d}', staff: 'Dimatikan oleh {by} · {d}', stop: 'Pelanggan membalas BERHENTI · {d}', decline: 'Pelanggan menolak permintaan izin · {d}', change: 'Kontak diganti oleh {by}, perlu izin baru · {d}' };
  function none() { return '<span class="muted">' + T('Belum diisi') + '</span>'; }
  function when(t) { return P.fdate(t, true) + ' · ' + P.ftime(t); }
  function sysTag(m) { return '<span class="tag tag-outline tag-sm tag-sys" title="' + esc(T('Tag sistem, mengikuti izin promo. Tidak bisa diubah.')) + '">' + ic('lock', 12) + T(P.ctag(m)) + '</span>'; }
  function tagLabel(t) { return P.TAGS0.indexOf(t) >= 0 ? T(t) : t; }
  function userTags(m) { return (m.tags || []).map(function (t) { return '<span class="tag tag-sm">' + esc(tagLabel(t)) + '</span>'; }).join(''); }
  function walletLine(m) {
    var ev = (m.wev || []).slice().sort(function (a, b) { return b.at - a.at; }), seen = {}, out = [];
    ev.forEach(function (e) { if (seen[e.type]) return; seen[e.type] = 1; out.push((e.type === 'apple' ? 'Apple Wallet' : 'Samsung Wallet') + ' · ' + T('ditambahkan {d}', { d: P.fdate(e.at) })); });
    if (!out.length && m.wallet) out.push(m.wallet === 'apple' ? 'Apple Wallet' : 'Samsung Wallet');
    return out.length ? out.map(esc).join('<br>') : '<span class="muted">' + T('Belum ditambahkan') + '</span>';
  }
  function memberProfile(id) {
    var m = P.member(id); if (!m) return pageHead(T('Member tidak ditemukan'), '', '', ['#/member', T('Member')]);
    if (hFor !== id) { hFor = id; hTab = 'order'; hAll = false; scSel = null; }
    var t = P.tierOf(m), nt = P.nextTier(m), R = P.S.rules;
    var audits = P.S.audit.filter(function (a) { return JSON.stringify(a.v || {}).indexOf(m.name) >= 0; });
    function gi(label, val, cls) { return '<div class="mh-item' + (cls ? ' ' + cls : '') + '"><dt>' + T(label) + '</dt><dd>' + val + '</dd></div>'; }
    var head = '<a class="back-link" href="#/member">' + ic('chevron-left', 16) + T('Member') + '</a>' +
      '<header class="page-head mh"><div class="page-head-text"><h1 class="t-h1 mh-name"><span class="mh-title" title="' + esc(m.name) + '">' + esc(m.name) + '</span>' + P.segTag(P.segOf(m)) + (m.pending ? pendTag(m) : '') + '</h1>' +
      '</div>' +
      '<div class="page-head-actions">' + btn(T('Ubah data'), 'pencil', 'data-act="mEdit" data-id="' + m.id + '"') + btn(T('Ubah tier'), 'crown', 'data-act="tierOv" data-id="' + m.id + '"') + '<a class="btn btn-ghost mh-phone" href="anggota.html#/home" title="' + esc(T.text('Lihat di HP member')) + '">' + ic('device-mobile', 18) + '<span class="btn-label"><span class="only-desktop">' + T('Lihat di HP member') + '</span><span class="only-mobile">' + T('Lihat di HP') + '</span></span></a></div></header>';
    /* 29 Nov 2026 (Thomas): phone, member no., join date, tier and source sit in a card like Data pelanggan */
    var mem = npanel(T('Keanggotaan'), 'user-check', '<dl class="mdata mdata-mem">' + gi('Telepon', m.phone ? '<span class="num">' + P.fmtPhone(m.phone) + '</span>' : none()) + gi('No. member', '<span class="num">' + esc(m.no) + '</span>') + gi('Bergabung', P.fdate(m.joined)) +
        gi('Tier', '<span class="row" style="--gap:6px">' + P.tierTag(t, true) + (m.override ? '<span class="tag tag-outline tag-sm" title="' + esc(T(m.overrideWhy || '')) + '">' + T('tier manual') + '</span>' : '') + '</span>') + gi('Sumber', P.srcLine(m) ? esc(P.srcLine(m)) : none(), 'is-src') + '</dl>');
    var pts = stat(P.num(m.points), T('poin'), T('senilai {rp}', { rp: P.rp(m.points * R.pointValue) })) +
      '<p class="pt-ro">' + ic('lock', 14) + '<span>' + T('Poin hanya dari transaksi POS. Koreksi lewat pembatalan atau refund penjualan.') + '</span></p>';
    return head + (m.override ? '<div class="info-note" style="margin-bottom:16px">' + ic('info-circle', 16) + '<span>' + T('Tier diubah manual. Alasan: {why}', { why: esc(T(m.overrideWhy || '')) }) + '</span></div>' : '') +
      mem + '<div class="dash-3 mt-16">' + npanel(T('Poin'), 'coins', pts) +
      npanel(T('Poin tier'), 'receipt', stat(P.num(P.tierPts(m)), T('poin'), nt ? T('{n} poin lagi ke {t}', { n: P.num(Math.max(0, P.tierTarget(nt) - P.tierPts(m))), t: nt.name }) : T('Tier tertinggi')) + (nt ? '<div class="pbar mt-12' + (P.tierLook(t) === 'gold' ? ' is-gold' : '') + '"><span style="width:' + Math.min(100, P.tierPts(m) / Math.max(1, P.tierTarget(nt)) * 100).toFixed(1) + '%"></span></div>' : '')) +
      npanel(T('Kunjungan'), 'map-pin', stat(P.num(m.visits), T('kali'), T('Terakhir {a} · stempel {s}/{g}', { a: P.ago(m.last), s: m.stamps, g: R.stampGoal }))) + '</div>' +
      '<div class="dash-2 mt-16">' + histPanel(m) +
      '<div class="stack" style="--gap:16px">' + consentPanel(m) + (m.migr ? migPanel(m) : '') +
        (audits.length ? npanel(T('Log audit'), 'list-details', audits.slice(0, 6).map(function (a) { return '<div class="t-small mh-audit">' + esc(a.who) + ': ' + esc(T.text(a.what, av(a.v))) + ' <span class="muted">· ' + P.ago(a.at) + '</span></div>'; }).join('')) : '') + '</div></div>' +
      '<div class="mt-16">' + dataPanel(m) + '</div>';
  }
  /* four histories as tabs; rows come from the POS orders (order number = receipt) */
  function histPanel(m) {
    var od = P.orders(m.id), lg = P.ledger(m.id), sh = P.stampHist(m.id), vh = P.voucherHist(m.id);
    var tabs = [['order', 'Pesanan', od.length], ['loyalty', 'Loyalty', lg.length], ['stamp', 'Stempel', sh.filter(function (r) { return !r.open; }).length], ['voucher', 'Voucher', vh.length]];
    var bar = '<div class="tabs tabs-underline mhist-tabs" role="tablist" aria-label="' + T('Riwayat') + '">' + tabs.map(function (x) { var on = hTab === x[0]; return '<button type="button" class="tab' + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + on + '" data-act="hTab" data-v="' + x[0] + '">' + T(x[1]) + ' <span class="tab-count num">' + x[2] + '</span></button>'; }).join('') + '</div>';
    var rows = hTab === 'order' ? od : hTab === 'loyalty' ? lg : hTab === 'stamp' ? sh : vh, more = hTab !== 'stamp' && rows.length > H_ROWS && !hAll, list = more ? rows.slice(0, H_ROWS) : rows;
    var since = m.migr ? T('Riwayat di Providea Loyalty mulai {d}, saat saldo awal diimpor.', { d: P.fdate(m.migr.at) }) : '';
    var body;
    if (hTab === 'order') body = table(['No. referensi', ['Outlet', 'hide-m'], ['Nominal', 'al-right'], ['Poin didapat/dipakai', 'al-right mh-th-wrap'], ['Voucher', 'hide-m'], ['Status', 'hide-m']], list.map(function (o) {
      var p = [];
      if (o.earned) p.push('<span class="' + (o.valid ? 'c-success' : 'strike muted') + '">+' + P.num(o.earned) + '</span>');
      if (o.used) p.push('<span class="c-danger">−' + P.num(o.used) + '</span>');
      var vc = o.vouchers.map(function (v) { var nm = v.camp ? P.campName(v.camp) || v.src : v.src; return '<span class="mh-v"><span class="num">' + esc(P.vcode(v.code)) + '</span><span class="t-small sec ellip" title="' + esc(T(nm)) + '">' + esc(T(nm)) + '</span></span>'; }).join('');
      var stag = o.valid ? '<span class="tag tag-success tag-sm">' + T('Sah') + '</span>' : '<span class="tag tag-danger tag-sm" title="' + esc(T(o.why)) + '">' + T('Tidak sah') + '</span>';
      return '<tr><td><span class="mh-cell"><span class="t-strong num">' + esc(o.ref) + '</span><span class="t-small sec">' + when(o.at) + '</span><span class="only-mobile">' + stag + '</span></span></td><td class="hide-m">' + esc(o.outlet) + '</td><td class="al-right num">' + P.rp(o.amount) + '</td><td class="al-right num">' + p.join(' · ') + '</td><td class="hide-m">' + vc + '</td>' +
        '<td class="hide-m">' + (o.valid ? stag : '<span class="mh-cell">' + stag + '<span class="t-small sec">' + esc(T(o.why)) + '</span></span>') + '</td></tr>';
    }), m.migr ? T('Belum ada order sejak {d}.', { d: P.fdate(m.migr.at) }) : T('Belum ada order.'));
    else if (hTab === 'loyalty') body = table(['Tanggal', ['Jenis', 'hide-m'], ['Poin', 'al-right'], ['Saldo setelahnya', 'al-right mh-th-wrap'], ['Pesanan', 'hide-m']], list.map(function (e) {
      var k = LT[e.t], d = e.t === 'mig' ? T('Saldo awal diimpor') + ' · ' + esc(P.migFile(m)) : e.v ? T('Tukar poin: {v}', { v: esc(T(e.v)) }) : esc(T(e.d)) + (e.why ? ' · ' + esc(T(e.why)) : '');
      return '<tr><td><span class="mh-cell is-wide"><span>' + when(e.at) + '</span><span class="t-small sec mh-desc" title="' + esc(d.replace(/<[^>]+>/g, '')) + '">' + d + '</span><span class="only-mobile"><span class="tag tag-' + k[1] + ' tag-sm">' + T(k[0]) + '</span></span></span></td><td class="hide-m"><span class="tag tag-' + k[1] + ' tag-sm">' + T(k[0]) + '</span></td>' +
        '<td class="al-right num ' + (e.pts < 0 ? 'c-danger' : 'c-success') + '">' + (e.pts < 0 ? '−' : '+') + P.num(Math.abs(e.pts)) + '</td><td class="al-right num">' + P.num(e.bal) + '</td><td class="hide-m num">' + esc(e.ref || '') + '</td></tr>';
    }), T('Belum ada perubahan poin.'));
    else if (hTab === 'stamp') body = stampView(m);
    else body = table(['Voucher', ['Diterbitkan', 'hide-m'], 'Dipakai', 'Status', ['Berlaku s.d.', 'hide-m']], list.map(function (x) {
      var v = x.v, st = x.status === 'used' ? '<span class="tag tag-sm">' + T('Dipakai') + '</span>' : x.status === 'exp' ? '<span class="tag tag-warning tag-sm">' + T('Kedaluwarsa') + '</span>' : '<span class="tag tag-success tag-sm">' + T('Aktif') + '</span>';
      return '<tr><td><span class="mh-v"><span class="t-strong ellip" title="' + esc(T(v.title)) + '">' + esc(T(v.title)) + '</span><span class="t-small sec num">' + esc(P.vcode(v.code)) + '</span><span class="t-small sec ellip only-mobile">' + P.fdate(x.at, true) + ' · ' + esc(T(x.src)) + '</span></span></td>' +
        '<td class="hide-m"><span class="mh-v"><span>' + P.fdate(x.at, true) + '</span><span class="t-small sec ellip" title="' + esc(T(x.src)) + '">' + (x.isCamp ? T('Campaign: {k}', { k: esc(T(x.src)) }) : esc(T(x.src))) + '</span></span></td>' +
        '<td>' + (x.used ? '<span class="mh-v"><span class="num">' + esc(x.used.ref || '') + '</span><span class="t-small sec">' + P.fdate(x.used.at, true) + '</span></span>' : '') + '</td><td>' + st + '</td><td class="hide-m">' + P.fdate(v.exp, true) + '</td></tr>';
    }), T('Belum ada voucher.'));
    var foot = (more ? '<div class="mhist-more"><button type="button" class="btn btn-ghost btn-sm" data-act="hAll">' + T('Tampilkan semua ({n})', { n: rows.length }) + '</button></div>' : '') +
      (hTab === 'voucher' ? '<p class="mhist-note">' + ic('info-circle', 14) + '<span>' + T('Kelola voucher per member: tahap berikutnya.') + '</span></p>' : since ? '<p class="mhist-note">' + ic('info-circle', 14) + '<span>' + since + '</span></p>' : '');
    return '<section class="npanel mhist"><header class="npanel-head"><span class="npanel-title">' + ic('history', 16) + T('Riwayat') + '</span><span class="npanel-action t-small sec">' + T('Dari order POS') + '</span></header><div class="npanel-body pad-none">' + bar + body + foot + '</div></section>';
  }
  function sbar(p, g) { return '<span class="mh-sbar"><span class="pbar" style="height:6px"><span style="width:' + Math.min(100, p / g * 100).toFixed(0) + '%"></span></span><span class="num t-small">' + p + '/' + g + '</span></span>'; }

  /* ── Stempel tab (2 Dec 2026, Thomas): the member's stamp cards as a carousel (oldest = Kartu 1, the newest is chosen),
     the stamps of the chosen card below it, then how many cards the member used. Built from P.stampHist (newest first).
     A sale that fills a card and has stamps left over puts the rest on the next card. ── */
  var scSel = null, scCards = [], scLock = 0, scT = 0;
  function stampCards(m) {
    var goal = P.S.rules.stampGoal, cards = [], cur = null;
    function next(carry, from) { cur = { rows: [], have: carry || 0, full: false, reward: null }; cards.push(cur); if (carry && from) cur.rows.push({ at: from.at, ref: from.ref, n: carry }); }
    P.stampHist(m.id).slice().reverse().forEach(function (r) {
      if (!cur) next(0);
      if (r.open) { cur.rows.push({ at: r.at, n: r.prog, open: true }); cur.have = r.prog; return; }
      if (r.full) { var carry = r.after || 0; cur.rows.push({ at: r.at, ref: r.ref, n: r.n - carry, isVoid: r.isVoid }); cur.have = goal; cur.full = true; cur.reward = r.reward; next(carry, r); }
      else { cur.rows.push({ at: r.at, ref: r.ref, n: r.n, isVoid: r.isVoid }); cur.have = Math.max(0, r.after); }
    });
    if (!cur) next(0);
    cards.forEach(function (c, i) { c.no = i + 1; c.goal = goal; });
    return cards;
  }
  function scReward(c) {
    if (!c.full) return T('{n} stempel lagi untuk hadiah', { n: c.goal - c.have });
    var rw = c.reward; if (!rw) return T('Kartu penuh');
    return '<span class="num">' + esc(P.vcode(rw.code)) + '</span> · ' + (rw.used ? T('dipakai di {r}', { r: esc(rw.used.ref || '') }) : rw.exp < Date.now() ? T('kedaluwarsa') : T('belum dipakai'));
  }
  function scCard(c, on) {
    var st = c.full ? T('Penuh') : T('Sedang diisi'), slots = '', fl = scReward(c);
    for (var i = 0; i < c.goal; i++) slots += '<span class="sc-slot' + (i < c.have ? ' is-on' : i === c.goal - 1 ? ' is-gift' : '') + '">' + (i < c.have ? P.cup(18) : i === c.goal - 1 ? ic('gift', 16) : '<span class="num">' + (i + 1) + '</span>') + '</span>';
    return '<button type="button" class="sc-card' + (on ? ' is-sel' : '') + '" data-sc="' + (c.no - 1) + '" aria-pressed="' + on + '" tabindex="' + (on ? 0 : -1) + '" aria-label="' + esc(T.text('Kartu {n}', { n: c.no }) + ', ' + st + ', ' + c.have + '/' + c.goal) + '">' +
      '<span class="sc-top"><span class="t-strong">' + T('Kartu {n}', { n: c.no }) + '</span><span class="tag tag-sm ' + (c.full ? 'tag-success' : 'tag-info') + '">' + st + '</span></span>' +
      '<span class="sc-slots" aria-hidden="true">' + slots + '</span>' + sbar(c.have, c.goal) +
      '<span class="sc-foot" title="' + esc(fl.replace(/<[^>]+>/g, '')) + '">' + ic(c.full ? 'gift' : 'hourglass', 14) + '<span class="ellip">' + fl + '</span></span></button>';
  }
  function scHist(c, m) {
    var rows = c.rows.slice().reverse().map(function (r) {
      var ref = r.open ? '<span class="mh-cell"><span class="t-strong">' + T('Saldo awal') + '</span>' + (m.migr ? '<span class="t-small sec">' + T('Stempel awal diimpor') + '</span>' : '') + '</span>'
        : '<span class="mh-cell"><span class="t-strong num">' + esc(r.ref) + '</span>' + (r.isVoid ? '<span class="t-small c-danger">' + T('Dibatalkan') + '</span>' : '') + '</span>';
      return '<tr><td>' + ref + '</td><td>' + when(r.at) + '</td><td class="al-right num ' + (r.n < 0 ? 'c-danger' : 'c-success') + '">' + (r.n < 0 ? '−' : '+') + Math.abs(r.n) + '</td></tr>';
    });
    return '<div class="sc-sub"><span class="t-strong">' + T('Stempel di kartu {n}', { n: c.no }) + '</span><span class="t-small sec num">' + c.have + '/' + c.goal + '</span></div>' +
      table(['No. transaksi', 'Tanggal', ['Stempel', 'al-right']], rows, T('Belum ada stempel di kartu ini.'));
  }
  function stampView(m) {
    var cards = scCards = stampCards(m), i = scSel == null || scSel >= cards.length ? cards.length - 1 : scSel; scSel = i;
    var full = cards.filter(function (c) { return c.full; }).length, used = cards.filter(function (c) { return c.reward && c.reward.used; }).length;
    function sum(v, l) { return '<div class="sc-sum-i"><span class="sc-sum-v num">' + v + '</span><span class="t-small sec">' + T(l) + '</span></div>'; }
    return '<div class="sc"><div class="sc-nav"><span class="t-small sec" data-sc-pos>' + T('Kartu {a} dari {b}', { a: i + 1, b: cards.length }) + '</span><span class="sc-btns">' +
        '<button type="button" class="icon-btn icon-btn-sm" data-sc-step="-1" aria-label="' + T('Kartu sebelumnya') + '"' + (i ? '' : ' disabled') + '>' + ic('chevron-left', 16) + '</button>' +
        '<button type="button" class="icon-btn icon-btn-sm" data-sc-step="1" aria-label="' + T('Kartu berikutnya') + '"' + (i < cards.length - 1 ? '' : ' disabled') + '>' + ic('chevron-right', 16) + '</button></span></div>' +
      '<div class="sc-track" role="group" aria-label="' + T('Kartu stempel') + '">' + cards.map(function (c, k) { return scCard(c, k === i); }).join('') + '</div>' +
      '<div data-sc-body>' + scHist(cards[i], m) + '</div>' +
      '<div class="sc-sum"><div class="sc-sub"><span class="t-strong">' + T('Kartu stempel dipakai') + '</span></div><div class="sc-sum-grid">' + sum(cards.length, 'Total kartu') + sum(full, 'Kartu sudah penuh') + sum(used, 'Hadiah dipakai') + '</div></div></div>';
  }
  function scCenter(tr, i, smooth) {
    var c = tr && tr.querySelector('[data-sc="' + i + '"]'); if (!c) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    tr.scrollTo({ left: c.offsetLeft - (tr.clientWidth - c.offsetWidth) / 2, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }
  function scNearest(tr) { var mid = tr.scrollLeft + tr.clientWidth / 2, best = 0, bd = Infinity; tr.querySelectorAll('[data-sc]').forEach(function (c, k) { var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } }); return best; }
  function scPick(i, scroll, focus) {
    var root = document.querySelector('.sc'); if (!root || i < 0 || i >= scCards.length) return;
    scSel = i;
    root.querySelectorAll('[data-sc]').forEach(function (b, k) { var on = k === i; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', String(on)); b.tabIndex = on ? 0 : -1; });
    root.querySelector('[data-sc-pos]').innerHTML = T('Kartu {a} dari {b}', { a: i + 1, b: scCards.length });
    var prev = root.querySelector('[data-sc-step="-1"]'), nxt = root.querySelector('[data-sc-step="1"]'), was = document.activeElement;
    prev.disabled = i === 0; nxt.disabled = i === scCards.length - 1;
    root.querySelector('[data-sc-body]').innerHTML = scHist(scCards[i], P.member(hFor));
    if (scroll) { scLock = Date.now() + 700; scCenter(root.querySelector('.sc-track'), i, true); }
    if (focus || (was && was.disabled)) { var b = root.querySelector('[data-sc="' + i + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  function scMount() {
    var root = document.querySelector('.sc'), tr = root && root.querySelector('.sc-track'); if (!tr) return;
    scCenter(tr, scSel, false);
    tr.addEventListener('scroll', function () { clearTimeout(scT); scT = setTimeout(function () { if (Date.now() < scLock) return; var i = scNearest(tr); if (i !== scSel) scPick(i, false); }, 140); }, { passive: true });
    tr.addEventListener('keydown', function (e) {
      var n = scCards.length, i = e.key === 'ArrowRight' ? scSel + 1 : e.key === 'ArrowLeft' ? scSel - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
      if (i == null) return; e.preventDefault(); scPick(Math.max(0, Math.min(n - 1, i)), true, true);
    });
    root.addEventListener('click', function (e) {
      var c = e.target.closest('[data-sc]'), s = e.target.closest('[data-sc-step]');
      if (c) scPick(+c.getAttribute('data-sc'), true); else if (s && !s.disabled) scPick(Math.max(0, Math.min(scCards.length - 1, scSel + +s.getAttribute('data-sc-step'))), true);
    });
  }
  function table(cols, rows, empty) {
    return '<div class="dtable-wrap"><table class="dtable mh-table"><thead><tr>' + cols.map(function (c) { var a = typeof c === 'string' ? [c, ''] : c; return '<th' + (a[1] ? ' class="' + a[1] + '"' : '') + '>' + T(a[0]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.join('') : '<tr><td colspan="' + cols.length + '" class="dtable-empty">' + empty + '</td></tr>') + '</tbody></table></div>';
  }
  /* consent per channel: on = a toggle staff may switch off; off = a consent request the customer accepts */
  function consentPanel(m) {
    function row(ch) {
      var on = ch === 'wa' ? m.promoWa : m.promoEmail, has = ch === 'wa' ? !!m.phone : !!m.email, req = m.creq && m.creq[ch], last = P.clast(m, ch);
      var label = ch === 'wa' ? T('Promo WhatsApp') : T('Promo email'), hint, ctrl;
      if (on) {
        hint = last ? T(HOW[last.how] || HOW.join, { d: P.fdate(last.at), by: esc(last.by || '') }) : T('Disetujui pelanggan');
        ctrl = '<button type="button" class="toggle is-on" role="switch" aria-checked="true" aria-label="' + esc(T('Matikan {c}', { c: label })) + '" title="' + esc(T('Matikan {c}', { c: label })) + '" data-act="cOff" data-ch="' + ch + '"><span class="toggle-track"><span class="toggle-thumb"></span></span></button>';
      } else if (req) {
        hint = T('Dikirim lewat {v} · {a}', { v: req.via === 'wa' ? 'WhatsApp' : T('email'), a: P.ago(req.at) });
        ctrl = '<span class="cons-wait"><span class="tag tag-info tag-sm">' + ic('clock', 12) + T('Menunggu persetujuan pelanggan') + '</span><button type="button" class="link t-small" data-act="cReq" data-ch="' + ch + '">' + T('Kirim ulang') + '</button></span>';
      } else {
        hint = !has ? (ch === 'wa' ? T('Belum ada nomor WhatsApp') : T('Belum ada email')) : last && !last.on ? T(last.how === 'staff' ? HOW.staff : last.how === 'stop' ? HOW.stop : last.how === 'decline' ? HOW.decline : last.how === 'change' ? HOW.change : HOW.selfOff, { d: P.fdate(last.at), by: esc(last.by || '') }) : T('Belum pernah diberikan');
        ctrl = '<button type="button" class="btn btn-secondary btn-sm" data-act="cReq" data-ch="' + ch + '"' + (has ? '' : ' disabled') + '>' + ic('send', 16) + '<span class="btn-label">' + T('Kirim permintaan izin') + '</span></button>';
      }
      return '<div class="cons-row"><span class="cons-main"><span class="t-strong">' + label + '</span><span class="t-small sec">' + hint + '</span></span>' + ctrl + '</div>';
    }
    return npanel(T('Izin dan data'), 'shield-lock', '<div class="cons-list">' + row('wa') + row('email') + '</div>' +
      '<div class="lv-list cons-meta"><div class="lv-row"><span class="lv-label">' + T('Tag sistem') + '</span><span class="lv-value">' + sysTag(m) + '</span></div>' +
      '<div class="lv-row"><span class="lv-label">' + T('Kartu Wallet') + '<span class="lv-hint">' + T('Dari HP member') + '</span></span><span class="lv-value">' + walletLine(m) + '</span></div></div>' +
      '<p class="t-small muted mt-8">' + T('Izin promo milik pelanggan. Staf bisa mematikan kapan saja. Menyalakan lagi butuh persetujuan pelanggan.') + '</p>');
  }
  var GENDER = { f: 'Perempuan', m: 'Laki-laki', x: 'Tidak disebutkan' };
  function dataPanel(m) {
    function r(label, val, cls) { return '<div class="mh-item' + (cls ? ' ' + cls : '') + '"><dt>' + T(label) + '</dt><dd>' + (val || none()) + '</dd></div>'; }
    var a = m.addr, addr = a && (a.line || a.city || a.prov || a.zip) ? esc([a.line, a.city, a.prov, a.zip].filter(Boolean).join(', ')) : '';
    var dob = m.dob ? P.fdate(new Date(m.dob + 'T00:00:00').getTime()) : m.bday ? esc(m.bday) : '';
    return npanel(T('Data pelanggan'), 'id', '<dl class="mdata">' + r('Nama depan', esc(m.fname || m.name.split(' ')[0])) + r('Nama belakang', esc(m.fname != null ? m.lname || '' : m.name.split(' ').slice(1).join(' '))) + r('Email', m.email ? '<span class="ellip" title="' + esc(m.email) + '">' + esc(m.email) + '</span>' : '', 'is-email') +
      r('Jenis kelamin', m.gender ? T(GENDER[m.gender]) : '') + r('Tanggal lahir', dob) + r('ID pelanggan', m.cid ? '<span class="num">' + esc(P.vcode(m.cid)) + '</span>' : '') +
      r('Alamat', addr ? '<span class="mh-wrap">' + addr + '</span>' : '', 'is-wide') + r('Tag', (m.tags || []).length ? '<span class="row wrap" style="--gap:4px">' + userTags(m) + '</span>' : '', 'is-tags') + '</dl>' +
      '<details class="mtech"><summary>' + ic('chevron-right', 14) + T('Detail teknis') + '</summary><div class="lv-list"><div class="lv-row"><span class="lv-label">GUID</span><span class="lv-value num mtech-v">' + esc(m.guid || '') + '</span></div><div class="lv-row"><span class="lv-label">' + T('ID internal') + '</span><span class="lv-value num">' + esc(m.id) + '</span></div></div></details>');
  }
  /* opening balance from the old system: read-only, imported by a Providea admin */
  function migPanel(m) {
    var s = m.migr;
    return npanel(T('Migrasi saldo awal'), 'file-import', '<p class="mig-line">' + T('Saldo awal diimpor admin Providea · {d} · {f} · checksum {c}', { d: P.fdate(s.at), f: esc(P.migFile(m)), c: '<span class="num" title="' + esc(s.sum) + '">' + esc(s.sum.slice(0, 4)) + '…</span>' }) + '</p>' +
      '<div class="lv-list"><div class="lv-row"><span class="lv-label">' + T('Saldo awal') + '</span><span class="lv-value num">' + T('{n} poin', { n: P.num(P.migPts(m.id)) }) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Stempel awal') + '</span><span class="lv-value num">' + (function () { var o = P.stampHist(m.id).filter(function (x) { return x.open; })[0]; return o ? o.prog + '/' + o.goal : '0'; })() + '</span></div></div>' +
      '<p class="t-small muted mt-8">' + T('Saldo awal diimpor oleh admin Providea setelah perjanjian migrasi data ditandatangani. Unggah sendiri oleh pemilik menyusul sebagai opsi, sesuai kontrak.') + '</p>', '<span class="tag tag-outline tag-sm">' + ic('lock', 12) + T('Hanya baca') + '</span>');
  }
  /* audit variables keep what was saved: tier ids or old names, the Kamtono outlet. Show them for the active brand. */
  function av(v) { var o = {}; for (var k in v || {}) o[k] = v[k]; if (o.t) o.t = P.tn(o.t); if (o.why) o.why = T(o.why); if (o.f === '@mig') o.f = P.migFile(); if (o.c === 'email') o.c = T('email'); if (o.v === 'email') o.v = T('email');
    if (o.rpt && RPT_NAME[o.rpt]) o.rpt = T.text(RPT_NAME[o.rpt]); if (o.per && RPL[o.per]) o.per = T.text(RPL[o.per]); return o; }
  /* save from a dialog: through the API when it is on, else in the browser demo. The dialog stays open when saving fails. */
  async function saveFrom(md, api, demo, toast) {
    if (PLAPI.on) {
      var go = md.el.querySelector('.btn-primary, .btn-danger'); go.disabled = true;
      if (!await api()) { go.disabled = false; return; }
      md.close(); return;
    }
    demo(); P.save(); md.close(); render(); P.toast(toast[0], toast[1]);
  }
  ACT.tierOv = function (el) {
    var m = P.member(el.dataset.id), cur = m.override || '';
    var md = P.modal({ title: T.text('Ubah tier {n}', { n: m.name }), desc: T('Tier otomatis sekarang: {t}. Perubahan manual wajib pakai alasan dan tercatat di log audit.', { t: (function () { var o = m.override; m.override = null; var t = P.tierOf(m).name; m.override = o; return t; })() }), width: 500,
      body: '<div class="stack" style="--gap:14px"><label class="field"><span class="field-label">' + T('Tier') + '</span><span class="select"><select id="tov"><option value="">' + T('Generate dari poin') + '</option>' + P.S.rules.tiers.map(function (t) { return '<option value="' + t.id + '"' + (cur === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        '<label class="field"><span class="field-label">' + T('Alasan') + ' <span class="field-req">*</span></span><textarea class="textarea" id="twhy" placeholder="' + T('Contoh: kompensasi keluhan pesanan 2 Nov') + '"></textarea></label></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="tgo" disabled>' + T('Simpan') + '</button>' });
    var why = md.el.querySelector('#twhy'), go = md.el.querySelector('#tgo');
    why.oninput = function () { go.disabled = why.value.trim().length < 4; };
    go.onclick = function () {
      var v = md.el.querySelector('#tov').value;
      saveFrom(md, function () { return PLAPI.setTier(m, v, why.value); }, function () { m.override = v || null; m.overrideWhy = why.value.trim(); P.addAudit('Sinta Wirawan', v ? 'Mengubah tier {m} ke {t} (alasan: {why})' : 'Mengembalikan tier {m} ke otomatis (alasan: {why})', { m: m.name, t: v || '', why: why.value.trim() }); }, [T('Tier diperbarui. Kartu Wallet ikut berubah.')]);
    };
  };
  ACT.hTab = function (el) { hTab = el.dataset.v; hAll = false; render(); var b = document.querySelector('.mhist-tabs [data-v="' + hTab + '"]'); if (b) b.focus({ preventScroll: true }); };
  ACT.hAll = function () { hAll = true; render(); };
  /* points are never adjusted by hand (28 Nov 2026): corrections go through a void or refund of the sale at the till */
  /* staff switch a promo channel off (audit log). Switching on again needs the customer. */
  ACT.cOff = function (el) {
    var m = P.member(hFor), ch = el.dataset.ch, nm = ch === 'wa' ? 'WhatsApp' : T('email'); if (!m) return;
    var md = P.modal({ title: T.text('Matikan promo {c} untuk {n}?', { c: nm, n: m.name }), desc: T('Pelanggan tidak menerima promo lewat {c} lagi. Menyalakannya lagi butuh persetujuan pelanggan.', { c: nm }), width: 480,
      body: '<label class="field"><span class="field-label">' + T('Alasan') + '</span><span class="select"><select id="coWhy">' + ['Pelanggan minta berhenti', 'Nomor atau email salah', 'Keluhan pelanggan', 'Lainnya'].map(function (o) { return '<option value="' + o + '">' + T(o) + '</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span><span class="field-hint">' + T('Tercatat di log audit dengan nama kamu.') + '</span></label>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-danger" id="coGo">' + T('Matikan promo') + '</button>' });
    md.el.querySelector('#coGo').onclick = function () { var w = md.el.querySelector('#coWhy').value; saveFrom(md, function () { return PLAPI.promoOff(m, ch, w); }, function () { P.consentOff(m, ch, 'Sinta Wirawan', w); }, [T('Promo {c} dimatikan. Tercatat di log audit.', { c: nm }), 'bell-off']); };
  };
  /* the customer gets a consent link (email or WhatsApp utility message) and accepts it on the member phone */
  ACT.cReq = function (el) {
    if (PLAPI.on) { P.toast(T('Segera hadir'), 'hourglass'); return; } // sending consent requests is not built yet
    var m = P.member(hFor), ch = el.dataset.ch, nm = ch === 'wa' ? 'WhatsApp' : T('email'); if (!m) return;
    var vias = [m.email ? ['email', 'mail', T('Lewat email'), T('Gratis')] : null, m.phone ? ['wa', 'brand-whatsapp', T('Lewat WhatsApp'), T('Template utility, berbayar')] : null].filter(Boolean);
    var via = vias.filter(function (v) { return v[0] === ch; })[0] ? ch : vias[0][0];
    var md = P.modal({ title: T('Kirim permintaan izin promo {c}', { c: nm }), desc: T('{n} menerima tautan persetujuan. Promo lewat {c} baru dikirim setelah pelanggan setuju.', { n: esc(m.name), c: nm }), width: 520 });
    function draw() {
      md.set('<div class="field"><span class="field-label">' + T('Kirim tautan') + '</span><div class="radio-cards" style="grid-template-columns:repeat(' + vias.length + ',minmax(0,1fr))">' + vias.map(function (v) { return '<button type="button" class="radio-card' + (via === v[0] ? ' is-on' : '') + '" data-via="' + v[0] + '" aria-pressed="' + (via === v[0]) + '"><span class="radio-dot"></span><span class="stack" style="--gap:4px"><span class="row" style="--gap:6px">' + ic(v[1], 16) + '<span class="t-strong">' + v[2] + '</span></span><span class="t-small sec">' + v[3] + '</span></span></button>'; }).join('') + '</div></div>' +
        '<div class="creq-prev mt-12"><span class="t-small sec">' + T('Isi pesan') + '</span><b>' + esc(T(ch === 'wa' ? 'Izinkan promo lewat WhatsApp?' : 'Izinkan promo lewat email?')) + '</b><span class="t-small">' + esc(T('Kamtono minta izin mengirim promo dan voucher. Kamu bisa berhenti kapan saja.')) + '</span><span class="btn btn-secondary btn-sm" aria-hidden="true">' + T('Lihat permintaan') + '</span></div>' +
        '<p class="t-small muted mt-12">' + T('Tautan berlaku 7 hari. Permintaan tercatat di log audit.') + '</p>',
        '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="crGo">' + ic('send', 18) + '<span class="btn-label">' + T('Kirim permintaan') + '</span></button>');
      md.el.querySelector('#crGo').onclick = function () {
        P.consentRequest(m, ch, via, 'Sinta Wirawan'); P.save(); md.close(); render();
        P.toast(m.id === 'm-rina' || m.id === P.S.me ? T('Permintaan terkirim. Buka HP member untuk menyetujuinya.') : T('Permintaan izin terkirim. Menunggu persetujuan pelanggan.'), 'send');
      };
    }
    md.el.addEventListener('click', function (e) { var b = e.target.closest('[data-via]'); if (b) { via = b.dataset.via; draw(); } });
    draw();
  };

  /* ── Add one customer. Form structure follows the reference POS customer form named in the 28 Nov review brief
     (help articles 2361213 and 2361215): general information, address, other. Structure only; no vendor name anywhere. ── */
  /* 5 Dec 2026 (Thomas): the same form edits a member (every field and the tags). Tier and points are not in it. */
  ACT.addM = function () { memberModal(null); };
  ACT.mEdit = function (el) {
    var m = P.member(el.dataset.id); if (!m) return;
    if (PLAPI.on) { P.toast(T.text('Ubah data member belum tersimpan ke server di pilot ini.'), 'info-circle'); return; }
    memberModal(m);
  };
  function memberModal(m0) {
    var W = window.PLWA, a0 = (m0 && m0.addr) || {}, st = m0 ? { fname: m0.fname != null ? m0.fname : m0.name.split(' ')[0], lname: m0.fname != null ? m0.lname || '' : m0.name.split(' ').slice(1).join(' '), email: m0.email || '', phone: m0.phone ? String(m0.phone).replace(/^0/, '') : '',
      gender: m0.gender || '', dob: m0.dob || '', line: a0.line || '', city: a0.city || '', prov: a0.prov || '', zip: a0.zip || '', tags: (m0.tags || []).slice(), reqWa: false, reqEmail: false, cid: m0.cid ? P.vcode(m0.cid) : '' }
      : { fname: '', lname: '', email: '', phone: '', gender: '', dob: '', line: '', city: '', prov: '', zip: '', tags: [], reqWa: true, reqEmail: true, cid: '' }, touched = {}, tried = false;
    var md = P.modal({ title: m0 ? T('Ubah data member') : T('Tambah member'), desc: m0 ? T('Lengkapi data dan tag {n}. Tier dan poin tidak diubah di sini.', { n: esc(m0.name) }) : T('Untuk pelanggan yang tidak daftar lewat QR, WhatsApp, atau kasir. Poin hanya dari transaksi.'), width: 780, cls: 'addm' });
    function fld(k, label, ctrl, o) { o = o || {}; return '<' + (o.div ? 'div' : 'label') + ' class="field' + (o.cls ? ' ' + o.cls : '') + '" data-f="' + k + '"><span class="field-label">' + T(label) + (o.req ? ' <span class="field-req">*</span>' : '') + '</span>' + ctrl + (o.hint ? '<span class="field-hint">' + o.hint + '</span>' : '') + '<span class="field-error" hidden></span></' + (o.div ? 'div' : 'label') + '>'; }
    function inp(k, attrs, pre) { return '<span class="input">' + (pre || '') + '<input data-a="' + k + '" ' + (attrs || '') + ' value="' + esc(st[k]) + '"></span>'; }
    function sec(title, icon, body) { return '<section class="npanel addm-sec"><header class="npanel-head"><span class="npanel-title">' + ic(icon, 16) + T(title) + '</span></header><div class="npanel-body pad-md">' + body + '</div></section>'; }
    function ck(k, label, dis) { return '<label class="check' + (dis ? ' is-disabled' : '') + '" data-ck="' + k + '" style="align-items:flex-start"><input type="checkbox" data-a="' + k + '"' + (st[k] ? ' checked' : '') + (dis ? ' disabled' : '') + '><span class="check-box" style="margin-top:1px">' + ic('check', 14) + '</span><span class="check-label t-small">' + label + '</span></label>'; }
    var pfx = P.BRAND.prefix;
    var body = sec('Informasi umum', 'user', '<div class="grid cols-2" style="--gap:14px">' +
        fld('fname', 'Nama depan', inp('fname', 'autocomplete="given-name"'), { req: 1 }) + fld('lname', 'Nama belakang', inp('lname', 'autocomplete="family-name"')) +
        fld('email', 'Email', inp('email', 'type="email" inputmode="email" autocomplete="email" placeholder="' + T('nama@example.com') + '"')) +
        fld('phone', 'Nomor HP (WhatsApp)', inp('phone', 'inputmode="tel" autocomplete="tel-national" placeholder="812-3456-7890"', '<span class="input-suffix">+62</span>'), { hint: T('Isi nomor HP atau email, minimal satu.') }) +
        fld('gender', 'Jenis kelamin', '<span class="select"><select data-a="gender"><option value="">' + T('Pilih') + '</option>' + ['f', 'm', 'x'].map(function (g) { return '<option value="' + g + '"' + (st.gender === g ? ' selected' : '') + '>' + T(GENDER[g]) + '</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span>') +
        fld('dob', 'Tanggal lahir', inp('dob', 'type="date"'), { hint: T('Untuk hadiah ulang tahun.') }) + '</div>') +
      sec('Alamat', 'map-pin', '<div class="grid cols-2" style="--gap:14px">' + fld('line', 'Alamat', inp('line', 'autocomplete="street-address"'), { cls: 'span-2' }) +
        fld('city', 'Kota', inp('city', 'autocomplete="address-level2"')) + fld('prov', 'Provinsi', inp('prov', 'autocomplete="address-level1" placeholder="DKI Jakarta"')) + fld('zip', 'Kode pos', inp('zip', 'inputmode="numeric" maxlength="5" autocomplete="postal-code"')) + '</div>') +
      sec('Lainnya', 'adjustments', '<div class="stack" style="--gap:16px">' +
        fld('tags', 'Tag', '<div class="tagin" data-tagin></div><div class="tagin-sug" data-tagsug></div>', { div: 1, req: 1, hint: T('Minimal satu tag, untuk mengelompokkan member.') }) +
        '<div class="field" data-f="consent"><span class="field-label">' + T('Izin promo') + '</span><div class="stack" style="--gap:8px" data-cks></div><span class="field-hint">' + (m0 ? T('Izin promo diatur pelanggan sendiri. Mengganti nomor HP atau email mematikan izin saluran itu sampai pelanggan setuju lagi.') : T('Izin milik pelanggan. Setelah disimpan, pelanggan menerima tautan dan menyetujuinya sendiri.')) + '</span></div>' +
        '<div class="grid cols-2" style="--gap:14px">' + fld('pts', 'Poin', '<span class="input is-ro"><input value="' + (m0 ? P.num(m0.points) : '0') + '" readonly aria-readonly="true" tabindex="-1"><span class="input-suffix">' + T('poin') + '</span></span>', { div: 1, hint: T('Poin hanya dari transaksi.') }) +
          fld('cid', 'ID pelanggan (boleh dikosongkan)', '<span class="row" style="--gap:8px;flex-wrap:nowrap">' + inp('cid', 'autocomplete="off" placeholder="' + pfx + '-000123"').replace('class="input"', 'class="input grow"') + '<button type="button" class="btn btn-secondary" data-gen>' + ic('wand', 16) + '<span class="btn-label">' + T('Generate') + '</span></button></span>', { div: 1, hint: T('Setiap member juga punya GUID, terlihat di Detail teknis.') }) + '</div></div>');
    md.set(body, '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="amGo">' + ic(m0 ? 'device-floppy' : 'user-plus', 18) + '<span class="btn-label">' + (m0 ? T('Simpan perubahan') : T('Simpan member')) + '</span></button>');
    function phoneD() { return st.phone ? W.digits(st.phone) : ''; }
    function emailOk() { return P.emailOk(st.email); }
    function errs() {
      var e = {}, ph = phoneD(), today = new Date(); today.setHours(23, 59, 59, 0);
      if (!st.fname.trim()) e.fname = T('Isi nama depan.');
      if (st.email.trim() && !emailOk()) e.email = T('Format email belum benar. Contoh: nama@example.com.');
      if (st.phone.trim() && !W.phoneOk(st.phone)) e.phone = T('Nomor belum lengkap. Contoh: 812-3456-7890.');
      else if (ph && P.S.members.some(function (x) { return x.phone === ph && x !== m0; })) e.phone = T('Nomor ini sudah terdaftar atas nama {n}.', { n: P.S.members.filter(function (x) { return x.phone === ph && x !== m0; })[0].name });
      if (!st.phone.trim() && !st.email.trim()) e.phone = T('Isi nomor HP atau email.');
      if (st.dob && new Date(st.dob + 'T00:00:00') > today) e.dob = T('Tanggal lahir tidak boleh di masa depan.');
      if (st.zip && !/^\d{5}$/.test(st.zip)) e.zip = T('Kode pos 5 angka.');
      if (!st.tags.length) e.tags = T('Pilih minimal satu tag.');
      /* an unchanged ID is kept as it is; a new one follows the brand prefix */
      if (st.cid.trim() && !(m0 && P.vcodeIn(st.cid) === m0.cid)) { var c = P.vcodeIn(st.cid); if (!new RegExp('^' + pfx + '-\\d{6}$').test(c)) e.cid = T('Format ID: {p}-000123.', { p: pfx }); else if (P.S.members.some(function (x) { return x.cid === c && x !== m0; })) e.cid = T('ID ini sudah dipakai {n}.', { n: P.S.members.filter(function (x) { return x.cid === c && x !== m0; })[0].name }); }
      return e;
    }
    function show() {
      var e = errs();
      md.el.querySelectorAll('[data-f]').forEach(function (f) {
        var k = f.getAttribute('data-f'), er = f.querySelector('.field-error'), box = f.querySelector('.input, .tagin'), msg = (tried || touched[k]) ? e[k] : '';
        if (!er) return; er.hidden = !msg; er.textContent = msg || ''; if (box) box.classList.toggle('is-invalid', !!msg);
        var i = f.querySelector('input:not([readonly]), select'); if (i) { if (msg) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', 'err-' + k); er.id = 'err-' + k; } else i.removeAttribute('aria-invalid'); }
      });
      return e;
    }
    function allTags() { var o = P.TAGS0.slice(); P.S.members.forEach(function (x) { (x.tags || []).forEach(function (t) { if (o.indexOf(t) < 0) o.push(t); }); }); return o; }
    function drawTags(focus) {
      var box = md.el.querySelector('[data-tagin]'), sug = md.el.querySelector('[data-tagsug]');
      box.innerHTML = st.tags.map(function (t, i) { return '<span class="tagin-chip">' + esc(tagLabel(t)) + '<button type="button" data-untag="' + i + '" aria-label="' + esc(T('Hapus tag {t}', { t: tagLabel(t) })) + '">' + ic('x', 12) + '</button></span>'; }).join('') +
        '<input data-a="tq" placeholder="' + T('Ketik tag, lalu Enter') + '" aria-label="' + T('Tambah tag') + '" autocomplete="off">';
      var left = allTags().filter(function (t) { return st.tags.indexOf(t) < 0; });
      sug.innerHTML = left.length ? '<span class="t-small sec">' + T('Saran') + '</span>' + left.map(function (t) { return '<button type="button" class="chip chip-sm" data-tag="' + esc(t) + '">' + ic('plus', 12) + esc(tagLabel(t)) + '</button>'; }).join('') : '';
      if (focus) { var i = box.querySelector('input'); if (i) i.focus(); }
    }
    function drawChecks() {
      if (PLAPI.on) { md.el.querySelector('[data-f="consent"]').style.display = 'none'; return; } // consent requests are not sent yet
      if (m0) return; // editing: consent stays with the customer
      var ph = W.phoneOk(st.phone), em = emailOk();
      md.el.querySelector('[data-cks]').innerHTML = ck('reqWa', T('Kirim permintaan izin promo WhatsApp') + (ph ? '' : ' <span class="muted">· ' + T('isi nomor HP dulu') + '</span>'), !ph) + ck('reqEmail', T('Kirim permintaan izin promo email') + (em ? '' : ' <span class="muted">· ' + T('isi email dulu') + '</span>'), !em);
    }
    function addTag(t) { t = String(t || '').replace(/,/g, ' ').trim(); if (!t) return; var hit = allTags().filter(function (x) { return x.toLowerCase() === t.toLowerCase() || tagLabel(x).toLowerCase() === t.toLowerCase(); })[0]; t = hit || t.slice(0, 32); if (st.tags.indexOf(t) < 0) st.tags.push(t); touched.tags = true; drawTags(true); show(); }
    drawTags(); drawChecks();
    md.el.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-a'); if (!k || k === 'tq') return;
      st[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (k === 'phone' || k === 'email') { var a = document.activeElement; drawChecks(); if (a && a.isConnected) a.focus(); }
      if (tried || touched[k]) show();
    });
    md.el.addEventListener('change', function (e) { var k = e.target.getAttribute('data-a'); if (k && k !== 'tq') { st[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; touched[k] = true; show(); } });
    md.el.addEventListener('focusout', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-a'); if (k && k !== 'tq' && e.target.type !== 'checkbox') { touched[k] = true; show(); } });
    md.el.addEventListener('keydown', function (e) {
      if (e.target.getAttribute('data-a') !== 'tq') return;
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(e.target.value); }
      else if (e.key === 'Backspace' && !e.target.value && st.tags.length) { st.tags.pop(); drawTags(true); show(); }
    });
    md.el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tag]'), u = e.target.closest('[data-untag]'), g = e.target.closest('[data-gen]');
      if (t) addTag(t.getAttribute('data-tag'));
      else if (u) { st.tags.splice(+u.getAttribute('data-untag'), 1); touched.tags = true; drawTags(true); show(); }
      else if (g) { st.cid = P.vcode(P.cidNext()); var ci = md.el.querySelector('[data-a="cid"]'); ci.value = st.cid; touched.cid = true; show(); }
      else if (e.target.closest('[data-tagin]') && e.target.tagName !== 'INPUT') { var i = md.el.querySelector('[data-a="tq"]'); if (i) i.focus(); }
    });
    md.el.querySelector('#amGo').onclick = function () {
      var tq = md.el.querySelector('[data-a="tq"]'); if (tq && tq.value.trim()) addTag(tq.value);
      tried = true; var e = show(), bad = Object.keys(e);
      if (bad.length) { var f = md.el.querySelector('[data-f="' + bad[0] + '"] input:not([readonly]), [data-f="' + bad[0] + '"] select'); if (f) f.focus(); return; }
      var now = Date.now(), id = 'm-k-' + now.toString(36), ph = phoneD(), em = st.email.trim(), name = (st.fname.trim() + ' ' + st.lname.trim()).trim();
      var addr = st.line.trim() || st.city.trim() || st.prov.trim() || st.zip ? { line: st.line.trim(), city: st.city.trim(), prov: st.prov.trim(), zip: st.zip } : null;
      if (m0) { saveEdit(m0, { name: name, fname: st.fname.trim(), lname: st.lname.trim(), phone: ph, email: em, gender: st.gender, dob: st.dob, bday: st.dob ? P.fdate(new Date(st.dob + 'T00:00:00').getTime(), true) : m0.bday || '', addr: addr, tags: st.tags.slice(), cid: st.cid.trim() ? P.vcodeIn(st.cid) : '' }); md.close(); return; }
      var m = { id: id, name: name, fname: st.fname.trim(), lname: st.lname.trim(), phone: ph, email: em, spend: 0, points: 0, stamps: 0, visits: 0, joined: now, last: now, promoWa: false, promoEmail: false,
        bday: st.dob ? P.fdate(new Date(st.dob + 'T00:00:00').getTime(), true) : '', dob: st.dob, gender: st.gender, addr: addr, tags: st.tags.slice(), cid: st.cid.trim() ? P.vcodeIn(st.cid) : '',
        no: '2611-' + String(4000 + Math.floor(Math.random() * 5000)), wallet: '', guid: P.guid(), src: { k: 'manual', at: now, oi: 0, by: 'Sinta Wirawan' }, clog: [], creq: {}, wev: [], migr: null };
      if (PLAPI.on) { saveFrom(md, function () { return PLAPI.addMember(m).then(function (r) { if (r) location.hash = '#/member/' + r.member_id; return r; }); }); return; }
      P.S.members.unshift(m);
      P.S.vouchers.unshift({ id: P.uid('v-'), memberId: id, title: 'Gratis topping', src: 'Hadiah sambutan', code: P.code('WL' + Math.floor(Math.random() * 9)), at: now, exp: now + 30 * P.DAY, kind: 'free', value: 8000 });
      P.S.log.unshift({ id: P.uid('l'), kind: 'join', memberId: id, at: now, by: 'Ditambah manual: Sinta', outlet: 'Cempaka' });
      P.addAudit('Sinta Wirawan', 'Menambah member {m} secara manual', { m: name });
      if (st.reqWa && ph) P.consentRequest(m, 'wa', 'wa', 'Sinta Wirawan');
      if (st.reqEmail && em) P.consentRequest(m, 'email', 'email', 'Sinta Wirawan');
      P.save(); md.close(); location.hash = '#/member/' + id; P.toast(T.text('{n} ditambahkan sebagai member', { n: name }), 'user-plus');
    };
    setTimeout(function () { var f = md.el.querySelector('[data-a="fname"]'); if (f) f.focus(); }, 60);
  }
  /* a new phone number or email has no consent yet: that channel's promo is switched off until the customer agrees again */
  function saveEdit(m, x) {
    var now = Date.now(), by = me().name, ch = [];
    if (x.phone !== m.phone && m.promoWa) { m.promoWa = false; (m.clog = m.clog || []).push({ ch: 'wa', on: false, at: now, how: 'change', by: by }); ch.push('WhatsApp'); }
    if (x.email !== m.email && m.promoEmail) { m.promoEmail = false; (m.clog = m.clog || []).push({ ch: 'email', on: false, at: now, how: 'change', by: by }); ch.push(T.text('email')); }
    for (var k in x) m[k] = x[k];
    P.addAudit(by, 'Mengubah data member {m}', { m: m.name }); P.save(); render();
    P.toast(ch.length ? T.text('Data disimpan. Izin promo {c} perlu disetujui lagi.', { c: ch.join(', ') }) : T.text('Data member disimpan'), 'circle-check');
  }

  /* Tier, voucher, segment and outlet pages: js/dash-program.js */

  /* ── Campaigns ── */
  var comp = null;
  function compDefault(seg) { return { name: T('Kangen Kamtono November'), seg: seg || 'risk', ch: { wa: true, email: false, wallet: true }, msg: T('Halo {nama}, sudah lama tidak mampir ke Kamtono. Ada gratis topping untukmu sampai akhir bulan. Tunjukkan voucher di kasir, ya.'), voucher: 'Gratis topping', when: 'now', prev: 'wa' }; }
  /* promo consent per channel in a segment (sample shares): 82% WhatsApp, 36% email, 30% both, the rest no promo.
     Messages only go to the channels a member consented to (28 Nov 2026). waPct: WhatsApp test on part of the segment. */
  var CONS = { wa: 0.82, email: 0.36, both: 0.3 };
  /* who gets it: one message per member, on the first chosen channel they allow: email, WhatsApp, Wallet (PRD FR-M11b-04).
     The WhatsApp test group (waPct) gets WhatsApp only, so it is taken out of the email count. */
  function reach(c) {
    var n = SEGS[c.seg].n(), pct = (c.waPct || 100) / 100, waOk = Math.round(n * CONS.wa), emOk = Math.round(n * CONS.email), both = Math.round(n * CONS.both), none = Math.max(0, n - Math.round(n * (CONS.wa + CONS.email - CONS.both)));
    var first = !c.ch.wa ? 0 : c.ch.email && pct === 1 ? waOk - both : waOk * pct, wa = Math.round(first * 0.97), skip = Math.round(first * 0.03);
    var em = c.ch.email ? emOk - (c.ch.wa && pct < 1 ? Math.round(both * pct) : 0) : 0, wl = c.ch.wallet ? Math.round(Math.max(0, n - none - wa - skip - em) * 0.61) : 0;
    return { n: n, waOk: waOk, emOk: emOk, none: none, pct: pct, wa: wa, email: em, wallet: wl, all: wa + em + wl, skip: skip, bill: P.waBill(wa) };
  }
  /* segment choices: the presets, then own segments and tier segments that js/dash-program.js registers in SEGS */
  function segOptions(cur) {
    var HAS = Object.prototype.hasOwnProperty, pre = ['all', 'new', 'active', 'risk', 'lapsed', 'top', 'gold'], own = [], tier = [];
    Object.keys(SEGS).forEach(function (k) { var x = SEGS[k]; if (!x || pre.indexOf(k) >= 0 || typeof x.n !== 'function') return; if (x.tier) tier.push(k); else if (x.custom) own.push(k); });
    function opt(k) { var x = SEGS[k], nm = x.tier ? esc(x.name) : x.custom ? esc(seedT(x.name)) : T(x.name); return '<option value="' + esc(k) + '"' + (cur === k ? ' selected' : '') + '>' + nm + ' · ' + P.num(x.n()) + '</option>'; }
    return pre.filter(function (k) { return HAS.call(SEGS, k); }).map(opt).join('') +
      (own.length ? '<optgroup label="' + esc(T('Segmen sendiri')) + '">' + own.map(opt).join('') + '</optgroup>' : '') +
      (tier.length ? '<optgroup label="' + esc(T('Per tier')) + '">' + tier.map(opt).join('') + '</optgroup>' : '');
  }
  /* sample text seeded by js/dash-program.js has an English entry; text the owner typed is shown as typed */
  function seedT(t) { return window.EN && Object.prototype.hasOwnProperty.call(window.EN, t) ? T(t) : t; }
  function segName(k) { var x = Object.prototype.hasOwnProperty.call(SEGS, k) ? SEGS[k] : null; return x ? (x.tier ? x.name : x.custom ? seedT(x.name) : T(x.name)) : ''; }
  /* vouchers to attach: the simple ones, plus the groups of the voucher programs (PL.S.vprog[brand], js/dash-program.js) */
  function vprogGroups() {
    var out = [], all = P.S.vprog && P.S.vprog[P.brand()];
    (Array.isArray(all) ? all : []).forEach(function (pg) {
      if (!pg || pg.archived || pg.active === false || (pg.end && pg.end < Date.now()) || !Array.isArray(pg.groups)) return;
      pg.groups.forEach(function (g) { if (g && g.active !== false) out.push({ key: 'vg:' + pg.id + ':' + g.id, prog: seedT(pg.name), name: g.name ? g.name : g.type === 'pct' ? T('Diskon {p}%', { p: P.dec(g.value) }) : T('Potongan {rp}', { rp: P.rp(g.value) }) }); });
    });
    return out;
  }
  function vLabel(v) { if (String(v).indexOf('vg:') !== 0) return T(v); var g = vprogGroups().filter(function (x) { return x.key === v; })[0]; return g ? g.prog + ' · ' + g.name : ''; }
  /* the cheapest consented channel first: email (Rp0), then a WhatsApp test on 10% of the segment */
  function recPanel(c, R) {
    var on = c.ch.email && c.ch.wa && c.waPct === 10, S = reach({ seg: c.seg, ch: { wa: true, email: true }, waPct: 10 });
    function row(icon, label, n, val, cls) { return '<div class="lv-row"><span class="lv-label"><span class="row" style="--gap:6px">' + ic(icon, 16) + label + '</span></span><span class="lv-value"><span class="num">' + T('{n} member', { n: P.num(n) }) + '</span><span class="crec-val ' + (cls || '') + '">' + val + '</span></span></div>'; }
    return '<div class="crec"><div class="crec-head"><span class="t-strong">' + T('Saluran paling hemat') + '</span><span class="t-small sec">' + T('Hanya ke saluran yang diizinkan member') + '</span></div><div class="lv-list">' +
      row('mail', T('Email'), R.emOk, 'Rp0', 'c-success') + row('brand-whatsapp', 'WhatsApp', R.waOk, P.rp(P.waBill(R.waOk).total)) + row('bell-off', T('Tanpa izin promo'), R.none, T('tidak dikirimi'), 'muted') + '</div>' +
      '<p class="t-small crec-tip">' + ic('bulb', 16) + '<span>' + T('Saran: email dulu ke {e} member (Rp0), lalu uji WhatsApp di 10% segmen: {w} member, sekitar {rp} termasuk PPN. Lanjutkan WhatsApp bila hasil uji bagus.', { e: P.num(S.email), w: P.num(S.wa), rp: P.rp(S.bill.total) }) + '</span></p>' +
      (on ? '<div class="row wrap" style="--gap:8px"><span class="tag tag-success tag-sm">' + ic('check', 12) + T('Saran dipakai') + '</span><button type="button" class="link t-small" data-act="cWaAll">' + T('Kirim WhatsApp ke semua yang tidak dapat email') + '</button></div>'
        : '<button type="button" class="btn btn-secondary btn-sm" data-act="cRec" style="align-self:flex-start">' + ic('wand', 16) + '<span class="btn-label">' + T('Atur seperti saran') + '</span></button>') + '</div>';
  }
  PAGES.kampanye = function (r) {
    if (r.id === 'baru') return composer(r);
    if (comp && comp.draftId) comp = null; /* leaving a draft: the next "Buat campaign" starts a new one */
    if (r.id) return campDetail(r.id);
    return pageHead(T('Campaign'), T('Promo lewat WhatsApp, email, dan notifikasi kartu Wallet, ke member yang memberi izin.'), lbtn(T('Buat campaign'), 'plus', '#/kampanye/baru', 'primary')) +
      '<div class="npanel"><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + T('Campaign') + '</th><th class="hide-m">' + T('Segmen') + '</th><th>' + T('Saluran') + '</th><th class="al-right">' + T('Terkirim') + '</th><th class="al-right hide-m">' + T('Dibaca') + '</th><th class="al-right hide-m">' + T('Voucher dipakai') + '</th><th class="al-right">' + T('Biaya') + '</th><th class="hide-m">' + T('Tanggal') + '</th></tr></thead><tbody>' +
      P.S.campaigns.slice().sort(function (a, b) { return b.at - a.at; }).map(function (k) {
        var dr = kStatus(k) === 'draft', nm = seedT(k.name || '');
        return '<tr class="is-clickable" data-act="kOpen" data-id="' + esc(k.id) + '" title="' + esc(T.text('Lihat detail')) + '"><td><span class="stack pg-cell" style="--gap:0"><span class="t-strong ellip" title="' + esc(nm) + '">' + esc(nm) + '</span>' + (k.pz ? '<span class="t-small c-warning">' + T('Dijeda') + '</span>' : k.status === 'scheduled' ? '<span class="t-small c-info">' + T('Terjadwal') + '</span>' : dr ? '<span class="t-small c-warning">' + T('Draf') + '</span>' : '') + '</span></td><td class="hide-m">' + esc(segName(k.seg)) + '</td><td><span class="row" style="--gap:4px">' + (k.ch || []).map(chCh).join('') + (k.waPct && k.waPct < 100 ? '<span class="t-small sec">' + T('WhatsApp uji {p}%', { p: k.waPct }) + '</span>' : '') + '</span></td><td class="al-right num">' + (dr ? '' : P.num(kSent(k))) + '</td><td class="al-right num hide-m">' + (k.read ? P.num(k.read) : '') + '</td><td class="al-right num hide-m">' + (k.used != null ? P.num(k.used) : '') + '</td><td class="al-right num">' + (dr ? '' : k.cost ? P.rp(k.cost) : T('Gratis')) + '</td><td class="hide-m">' + P.fdate(k.at, true) + '</td></tr>';
      }).join('') + '</tbody></table></div></div></div>' +
      '<div class="info-note mt-16">' + ic('info-circle', 16) + '<span>' + T('Email promo termasuk paket. Pesan WhatsApp dibayar sesuai pemakaian, dan biayanya dibahas saat penawaran.') + '</span></div>';
  };
  /* message preview for one channel; sl = sender labels { wa: number ('' = the shared Providea number), email: address } */
  function cPreview(c, prev, sl) {
    var rina = P.member('m-rina'), bn = esc(P.BRAND.name);
    var msg = esc(String(c.msg || '').replace(/\{(nama|name)\}/g, 'Rina').replace(/\{(poin|points)\}/g, rina ? P.num(rina.points) : '186').replace(/\{tier\}/g, rina ? P.tierOf(rina).name : ''));
    return prev === 'wa' ? '<div class="wa-preview"><div class="row" style="justify-content:center;--gap:6px"><span class="t-small sec">' + (sl.wa ? esc(P.fmtPhone(sl.wa)) : 'Providea Loyalty') + '</span>' + window.PLWA.chip() + '</div><div class="wa-bubble"><b>' + bn + '</b><span>' + msg + '</span>' + (c.voucher ? '<span class="t-small sec">' + T('Voucher: {v}', { v: esc(vLabel(c.voucher)) }) + '</span><span class="wa-btn">' + T('Lihat voucher') + '</span>' : '') + '<span class="t-small muted" style="align-self:flex-end">09.00</span></div><div class="wa-bubble" style="opacity:.7"><span class="t-small">' + T('Balas BERHENTI untuk tidak menerima promo.') + '</span></div></div>'
      : prev === 'email' ? '<div class="card pad-md stack" style="--gap:8px"><span class="stack" style="--gap:0;min-width:0"><span class="t-small sec">' + T('Dari: Kamtono') + '</span><span class="t-small muted ellip" title="' + esc(sl.email) + '">' + esc(sl.email) + '</span></span><b>' + esc(c.name) + '</b><p class="sec" style="white-space:pre-wrap">' + msg + '</p>' + (c.voucher ? '<span class="btn btn-primary btn-sm" style="align-self:flex-start">' + T('Lihat voucher') + '</span>' : '') + '<span class="t-small muted">' + T('Berhenti berlangganan') + '</span></div>'
        : '<div class="wa-preview" style="background:linear-gradient(160deg,#2b2b29,#0f0f0e);justify-content:center"><div class="pnotif" style="position:static;animation:none"><span class="pnotif-app is-wallet">' + ic('wallet', 20) + '</span><span class="stack grow" style="--gap:2px"><b>' + bn + '</b><span class="t-small">' + msg.slice(0, 120) + (msg.length > 120 ? '…' : '') + '</span></span></div></div>';
  }
  function composer(r) {
    if (r.q.seg && !Object.prototype.hasOwnProperty.call(SEGS, r.q.seg)) r.q.seg = '';
    var dk = r.q.d ? kById(r.q.d) : null;
    if (dk && kStatus(dk) === 'draft') { comp = kComp(dk); comp.draftId = dk.id; history.replaceState(null, '', '#/kampanye/baru'); }
    else if (!comp || r.q.seg || r.q.new || r.q.d) { comp = compDefault(r.q.seg); if (r.q.seg || r.q.new || r.q.d) history.replaceState(null, '', '#/kampanye/baru'); }
    if (!Object.prototype.hasOwnProperty.call(SEGS, comp.seg)) comp.seg = 'risk';
    if (!comp.snd) comp.snd = {};
    var c = comp, R = reach(c), prev = c.ch[c.prev] ? c.prev : (c.ch.wa ? 'wa' : c.ch.email ? 'email' : 'wallet');
    var drec = c.draftId ? kById(c.draftId) : null, dv = drec ? kVers(drec)[0] : null, preview = cPreview(c, prev, sndLabels(c));
    return pageHead(drec ? T('Ubah draf') : T('Campaign baru'), drec ? T('Versi {v} disimpan {t}. Setiap simpan membuat versi baru.', { v: dv.v, t: P.ago(dv.at) }) : T('Pilih segmen dan saluran. Biaya terlihat sebelum dikirim.'), '', drec ? ['#/kampanye/' + encodeURIComponent(drec.id), esc(seedT(drec.name || ''))] : ['#/kampanye', T('Campaign')]) +
      '<div class="dash-2">' + npanel(T('Isi campaign'), 'pencil', '<div class="stack" style="--gap:16px">' +
        '<label class="field"><span class="field-label">' + T('Nama campaign') + '</span><span class="input"><input data-c="name" value="' + esc(c.name) + '"></span></label>' +
        '<label class="field"><span class="field-label">' + T('Segmen') + '</span><span class="select"><select data-c="seg">' + segOptions(c.seg) + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        recPanel(c, R) +
        '<div class="field"><span class="field-label">' + T('Saluran') + '</span><div class="ch-cards">' +
          [['wa', 'brand-whatsapp', 'WhatsApp', (c.waPct === 10 ? T('Uji 10%: {n} member', { n: P.num(R.wa || reach({ seg: c.seg, ch: { wa: true }, waPct: 10 }).wa) }) : T('{n} mengizinkan', { n: P.num(R.waOk) }))], ['email', 'mail', 'Email', T('{n} mengizinkan', { n: P.num(R.emOk) }) + ' · ' + T('Termasuk paket')], ['wallet', 'wallet', T('Notifikasi Wallet'), T('Gratis, hanya member dengan kartu Wallet')]].map(function (x) { return '<button type="button" class="ch-card' + (c.ch[x[0]] ? ' is-on' : '') + '" data-act="cch" data-v="' + x[0] + '" aria-pressed="' + !!c.ch[x[0]] + '"><span class="ch-card-top"><span class="row" style="--gap:6px">' + ic(x[1], 18) + '<span class="t-strong">' + x[2] + '</span></span>' + (c.ch[x[0]] ? ic('circle-check', 18) : '') + '</span><span class="t-small sec">' + x[3] + '</span></button>'; }).join('') + '</div><span class="field-hint">' + T('Satu member dapat satu pesan: email dulu, lalu WhatsApp, lalu Wallet.') + '</span></div>' +
        sndPicker(c) +
        '<label class="field"><span class="field-label">' + T('Pesan') + '</span><textarea class="textarea" data-c="msg" rows="4">' + esc(c.msg) + '</textarea><span class="var-chips">' + (P.lang() === 'en' ? ['{name}', '{points}', '{tier}'] : ['{nama}', '{poin}', '{tier}']).map(function (v) { return '<button type="button" class="chip" data-act="cvar" data-v="' + v + '">' + ic('plus', 14) + v + '</button>'; }).join('') + '</span></label>' +
        '<label class="field"><span class="field-label">' + T('Lampirkan voucher') + '</span><span class="select"><select data-c="voucher"><option value="">' + T('Tanpa voucher') + '</option>' + ['Gratis topping', 'Potongan Rp20.000', 'Diskon 20% cup besar'].map(function (v) { return '<option value="' + v + '"' + (c.voucher === v ? ' selected' : '') + '>' + T(v) + '</option>'; }).join('') + '' + (function () { var gs = vprogGroups(); return gs.length ? '<optgroup label="' + esc(T('Program voucher')) + '">' + gs.map(function (g) { return '<option value="' + esc(g.key) + '"' + (c.voucher === g.key ? ' selected' : '') + '>' + esc(g.prog + ' · ' + g.name) + '</option>'; }).join('') + '</optgroup>' : ''; })() + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        '<div class="field"><span class="field-label">' + T('Waktu kirim') + '</span><div class="tabs-segmented tabs-sm" style="align-self:flex-start"><button type="button" class="tab' + (c.when === 'now' ? ' is-active' : '') + '" data-act="cwhen" data-v="now">' + T('Kirim sekarang') + '</button><button type="button" class="tab' + (c.when === 'later' ? ' is-active' : '') + '" data-act="cwhen" data-v="later">' + T('Jadwalkan: Jumat 10.00') + '</button></div></div>' +
        '<div class="info-note">' + ic('shield-check', 16) + '<span>' + T('Batas 2 promo per member per minggu. {n} member dilewati karena sudah dapat 2 promo minggu ini.', { n: P.num(R.skip) }) + '</span></div></div>') +
      '<div class="stack" style="--gap:16px">' + npanel(T('Pratinjau'), 'eye', '<div class="tabs-segmented tabs-sm" style="margin-bottom:12px">' + ['wa', 'email', 'wallet'].filter(function (k) { return c.ch[k]; }).map(function (k) { return '<button type="button" class="tab' + (prev === k ? ' is-active' : '') + '" data-act="cprev" data-v="' + k + '">' + { wa: 'WhatsApp', email: 'Email', wallet: 'Wallet' }[k] + '</button>'; }).join('') + '</div>' + (c.ch.wa || c.ch.email || c.ch.wallet ? preview : '<p class="sec">' + T('Pilih minimal satu saluran.') + '</p>')) +
        npanel(T('Perkiraan biaya'), 'cash', '<div class="lv-list">' +
          (c.ch.wa ? '<div class="lv-row"><span class="lv-label">' + (R.pct < 1 ? T('WhatsApp, uji {p}%', { p: Math.round(R.pct * 100) }) : 'WhatsApp') + '<span class="lv-hint num">' + T('{n} penerima', { n: P.num(R.wa) }) + '</span></span><span class="lv-value num">' + P.rp(R.bill.msg) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Biaya layanan 10%') + '</span><span class="lv-value num">' + P.rp(R.bill.fee) + '</span></div><div class="lv-row"><span class="lv-label">' + T('PPN 11%') + '</span><span class="lv-value num">' + P.rp(R.bill.ppn) + '</span></div>' : '') +
          (c.ch.email ? '<div class="lv-row"><span class="lv-label">Email<span class="lv-hint num">' + T('{n} penerima', { n: P.num(R.email) }) + '</span></span><span class="lv-value">' + T('Termasuk paket') + '</span></div>' : '') +
          (c.ch.wallet ? '<div class="lv-row"><span class="lv-label">' + T('Notifikasi Wallet') + '<span class="lv-hint num">' + T('{n} kartu', { n: P.num(R.wallet) }) + '</span></span><span class="lv-value">' + T('Gratis') + '</span></div>' : '') +
          '<div class="lv-row"><span class="lv-label">' + T('Tanpa izin promo') + '<span class="lv-hint num">' + T('{n} member', { n: P.num(R.none) }) + '</span></span><span class="lv-value muted">' + T('Tidak dikirimi') + '</span></div>' +
          '<div class="lv-row is-total"><span class="lv-label">' + T('Total perkiraan') + '</span><span class="lv-value num t-h3">' + P.rp(R.bill.total) + '</span></div></div>' +
          '<p class="t-small muted mt-8">' + T('Perkiraan, sudah termasuk PPN. Biaya WhatsApp dibahas saat penawaran.') + '</p>' +
          '<div class="row wrap mt-16">' + btn(T('Simpan draf'), 'device-floppy', 'data-act="cdraft"') + btn(c.when === 'now' ? T('Kirim ke {n} member', { n: P.num(R.all) }) : T('Jadwalkan'), 'send', 'data-act="csend"' + (c.ch.wa || c.ch.email || c.ch.wallet ? '' : ' disabled'), 'primary') + '</div>' +
          '<div class="row wrap mt-8"><button type="button" class="btn btn-ghost btn-sm" data-act="ctestMail">' + ic('mail-forward', 16) + '<span class="btn-label">' + T('Kirim uji ke email saya') + '</span></button><button type="button" class="btn btn-ghost btn-sm" data-act="ctest">' + ic('device-mobile', 16) + '<span class="btn-label">' + T('Kirim tes ke HP saya') + '</span></button></div>') + '</div></div>';
  }
  AFTER.kampanye = function (r) {
    clearTimeout(gTick);
    if (r.id && r.id !== 'baru') { var k = kById(r.id), pg = k && !k.pz && gProg(k); if (pg && !pg.done) gTick = setTimeout(function () { var q = route(); if (q.page === 'kampanye' && q.id === r.id) quietRender(); }, 10000); }
    if (r.id !== 'baru') return;
    document.querySelectorAll('[data-c]').forEach(function (el) {
      var k = el.dataset.c;
      if (el.tagName === 'SELECT') el.onchange = function () { if (k.indexOf('snd-') === 0) comp.snd[k.slice(4)] = el.value; else comp[k] = el.value; render(); };
      else el.oninput = function () { comp[k] = el.value; if (k === 'msg') { clearTimeout(el._t); el._t = setTimeout(function () { var pos = el.selectionStart; render(); var t = document.querySelector('[data-c="msg"]'); if (t) { t.focus(); t.setSelectionRange(pos, pos); } }, 400); } };
    });
  };
  ACT.cRec = function () { comp.ch.email = true; comp.ch.wa = true; comp.waPct = 10; comp.prev = 'email'; render(); P.toast(T('WhatsApp uji 10%, email ke member lain yang mengizinkan'), 'wand'); };
  ACT.cWaAll = function () { comp.waPct = 100; render(); };
  ACT.cch = function (el) { var k = el.dataset.v; comp.ch[k] = !comp.ch[k]; if (comp.ch[k]) comp.prev = k; render(); };
  ACT.cprev = function (el) { comp.prev = el.dataset.v; render(); };
  ACT.cwhen = function (el) { comp.when = el.dataset.v; render(); };
  ACT.cpool = function (el) { comp.pool = el.dataset.v === 'main' ? 'main' : 'all'; render(); };
  ACT.cvar = function (el) { comp.msg += ' ' + el.dataset.v; render(); };
  ACT.ctest = function () { P.toast(T('Pesan tes terkirim ke WhatsApp pemilik (demo)'), 'brand-whatsapp'); };
  ACT.csend = function () {
    var c = comp, R = reach(c), chs = ['wa', 'email', 'wallet'].filter(function (k) { return c.ch[k]; }), rs = c.resendId ? kById(c.resendId) : null;
    if (!R.all) { P.toast(T.text('Belum ada member di segmen ini yang memberi izin di saluran ini.'), 'info-circle'); return; }
    var md = P.modal({ title: rs ? T('Kirim ulang campaign?') : c.when === 'now' ? T('Kirim campaign sekarang?') : T('Jadwalkan campaign?'), desc: esc(c.name) + ' · ' + esc(segName(c.seg)), width: 560, cls: 'csr',
      body: '<div class="lv-list"><div class="lv-row"><span class="lv-label">' + T('Penerima') + '</span><span class="lv-value num">' + P.num(R.all) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Saluran') + '</span><span class="lv-value">' + chs.map(chCh).join(' ') + '</span></div>' + sndRows(c, sndLabels(c)) + '<div class="lv-row"><span class="lv-label">' + T('Biaya, termasuk PPN') + '</span><span class="lv-value num">' + P.rp(R.bill.total) + '</span></div></div>' + gReview(gPlan(c, R, Date.now())) + (rs ? '<div class="info-note mt-16">' + ic('repeat', 16) + '<span>' + T('Dikirim lagi ke member segmen ini yang memberi izin, termasuk yang sudah menerima. Hasil pengiriman sebelumnya tetap tersimpan.') + '</span></div>' : '') + '<p class="t-small muted mt-16">' + T('Pesan yang sudah terkirim tidak bisa ditarik kembali.') + '</p>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="cgo">' + ic('send', 18) + '<span class="btn-label">' + (rs ? T('Kirim ulang') : c.when === 'now' ? T('Kirim') : T('Jadwalkan')) + '</span></button>' });
    md.el.querySelector('#cgo').onclick = function () {
      var n = R.all, snap = cSnap(c), rec = rs || (c.draftId ? kById(c.draftId) : null), last = rec ? kSnap(rec) : null;
      if (!rs && (!rec || kStatus(rec) !== 'draft')) { rec = { id: P.uid('k') }; P.S.campaigns.unshift(rec); }
      if (rs) rs.sends = [kNums(rs)].concat(rs.sends || []); /* the earlier send keeps its results */
      var pl = gPlan(c, R, Date.now()), pids = pl.rows.filter(function (r) { return r.k === 'wa' && !r.sys; }).map(function (r) { return r.id; });
      kSet(rec, snap, { at: Date.now(), sent: n, read: 0, used: null, clicked: null, cost: R.bill.total, waPct: c.ch.wa ? c.waPct || 100 : null, status: c.when === 'now' ? 'sent' : 'scheduled', plan: pl });
      delete rec.pz; gUse(pl); if (c.when === 'now' && pids.length > 1) gDemoFail(P.brand(), pids);
      kAdd(rec, rs ? { k: 'resend', n: n } : { k: c.when === 'now' ? 'send' : 'sched', n: n, f: last ? kDiff(last, snap) : [], snap: snap });
      P.addAudit(me().name, rs ? 'Mengirim ulang campaign {c} ke {n} member' : c.when === 'now' ? 'Mengirim campaign {c} ke {n} member' : 'Menjadwalkan campaign {c}', { c: c.name, n: P.num(n) });
      var rina = P.member('m-rina');
      /* Rina gets it only on a channel she consented to */
      var rc = rina ? (c.ch.email && rina.promoEmail ? 'email' : c.ch.wa && rina.promoWa ? 'wa' : c.ch.wallet && rina.wallet ? 'wallet' : '') : '';
      if (c.when === 'now' && ['all', 'active', 'gold'].indexOf(c.seg) >= 0 && rc) P.S.inbox.unshift({ id: P.uid('i'), memberId: 'm-rina', ch: rc, title: c.name, body: c.msg.replace(/\{(nama|name)\}/g, 'Rina').replace(/\{(poin|points)\}/g, String(rina.points)).replace(/\{tier\}/g, P.tierOf(rina).name), at: Date.now(), read: false });
      P.save(); md.close(); comp = null; var h = c.draftId || rs ? '#/kampanye/' + encodeURIComponent(rec.id) : '#/kampanye'; if (location.hash === h) render(); else location.hash = h; P.toast(rs ? T('Campaign dikirim ulang') : c.when === 'now' ? T('Campaign terkirim') : T('Campaign terjadwal'), 'send');
    };
  };

  /* ── Campaign detail, drafts, versions, test sends (5 Dec 2026, Thomas). A draft is saved and opened again in the composer;
     every save adds a version { v, at, by, k, f, snap } (newest first), a test goes to the signed-in owner's own email.
     Older saved campaigns have none of these fields: the status comes from the stored status and the log shows one "Dibuat" entry. ── */
  Object.assign(window.ICONS, { 'mail-forward': '<path d="M12 18h-7a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v7.5"/><path d="M3 6l9 6l9 -6"/><path d="M15 18h6"/><path d="M18 15l3 3l-3 3"/>' });
  function me() { var p = P.S.profile; return { name: (p && p.name) || 'Sinta Wirawan', email: (p && p.email) || 'sinta.wirawan@example.com' }; }
  /* sample messages of the seeded campaigns (the same text as the member inbox) */
  var K_MSG = { k1: 'Kamu punya 186 poin. Tukar 80 poin jadi cup sedang gratis di menu Voucher.', k2: 'Khusus member Gold dan Platinum. Tunjukkan voucher di kasir setiap Selasa sampai akhir bulan.', k3: 'Sudah ada di Outlet Cempaka. Member Gold dapat topping gratis untuk menu baru minggu ini.', k4: 'Halo {nama}, sudah lama tidak mampir ke Kamtono. Ada gratis topping untukmu sampai akhir bulan. Tunjukkan voucher di kasir, ya.' };
  var K_F = { name: 'nama campaign', seg: 'segmen', ch: 'saluran', msg: 'isi pesan', voucher: 'voucher', when: 'waktu kirim', snd: 'pengirim' };
  var kPrevCh = null, K_NOV = { test: 1, pause: 1, resume: 1, npz: 1, nres: 1, resend: 1 };
  function kById(id) { return P.S.campaigns.filter(function (k) { return k.id === id; })[0] || null; }
  function kStatus(k) { return k.status === 'draft' ? 'draft' : k.status === 'scheduled' ? 'scheduled' : 'sent'; }
  function kTag(k) { var s = kStatus(k), pg = s === 'draft' ? null : gProg(k); if (pg && k.pz) return gTag('warning', 'Dijeda'); if (s === 'sent' && pg && !pg.done) return gTag('info', 'Sedang dikirim'); return s === 'draft' ? '<span class="tag tag-warning tag-sm">' + T('Draf') + '</span>' : s === 'scheduled' ? '<span class="tag tag-info tag-sm">' + T('Terjadwal') + '</span>' : '<span class="tag tag-success tag-sm">' + T('Terkirim') + '</span>'; }
  function kVers(k) { return Array.isArray(k.vers) && k.vers.length ? k.vers : [{ v: 1, at: k.at, by: me().name, k: 'base' }]; }
  function kSnap(k) { var e = (k.vers || []).filter(function (x) { return x.snap; })[0]; return e ? e.snap : null; }
  /* composer state from a stored campaign or from one of its versions */
  function kComp(k, s) {
    s = s || k;
    var legacy = !Array.isArray(k.vers) || !k.vers.length, ch = Array.isArray(s.ch) ? { wa: s.ch.indexOf('wa') >= 0, email: s.ch.indexOf('email') >= 0, wallet: s.ch.indexOf('wallet') >= 0 } : s.ch || {};
    return { name: legacy ? seedT(s.name || '') : String(s.name || ''), seg: Object.prototype.hasOwnProperty.call(SEGS, s.seg) ? s.seg : 'risk', ch: { wa: !!ch.wa, email: !!ch.email, wallet: !!ch.wallet }, waPct: s.waPct || null,
      msg: s.msg != null ? String(s.msg) : seedT(K_MSG[k.id] || ''), voucher: s.voucher || '', when: s.when === 'later' || (!s.when && k.status === 'scheduled') ? 'later' : 'now',
      snd: s.snd ? { wa: s.snd.wa, email: s.snd.email } : {}, pool: s.pool === 'main' ? 'main' : 'all', prev: ch.wa ? 'wa' : ch.email ? 'email' : 'wallet' };
  }
  function sndLabels(c) { var w = sndPick(c, 'wa'), e = sndPick(c, 'email'), n = c.ch && c.ch.wa ? waPool(c).length : 1; return n > 1 ? { wa: w.sys ? '' : w.addr, email: e.addr, pool: n } : { wa: w.sys ? '' : w.addr, email: e.addr }; }
  function cSnap(c) { var w = sndPick(c, 'wa'), e = sndPick(c, 'email'); return { name: String(c.name || '').trim() || T.text('Campaign tanpa nama'), seg: c.seg, ch: { wa: !!c.ch.wa, email: !!c.ch.email, wallet: !!c.ch.wallet }, waPct: c.ch.wa ? c.waPct || 100 : null, msg: String(c.msg || ''), voucher: c.voucher || '', when: c.when === 'later' ? 'later' : 'now', snd: { wa: w.id, email: e.id }, pool: c.pool === 'main' ? 'main' : 'all', sndL: sndLabels(c) }; }
  function kSet(rec, s, x) { rec.name = s.name; rec.seg = s.seg; rec.ch = ['wa', 'email', 'wallet'].filter(function (k) { return s.ch[k]; }); rec.waPct = s.waPct; rec.msg = s.msg; rec.voucher = s.voucher; rec.when = s.when; rec.snd = s.snd; rec.pool = s.pool; rec.sndL = s.sndL; rec.brand = P.brand(); for (var k in x) rec[k] = x[k]; }
  function kDiff(a, b) { return Object.keys(K_F).filter(function (f) { function v(x) { return f === 'ch' ? [x.ch, x.waPct] : f === 'snd' ? [x.snd, x.pool || 'all'] : x[f]; } return JSON.stringify(v(a)) !== JSON.stringify(v(b)); }); }
  /* saves and sends raise the version number; a test send is logged under the current version */
  function kAdd(rec, e) { if (!Array.isArray(rec.vers)) rec.vers = []; var v = rec.vers.length ? rec.vers[0].v : 0; e.v = K_NOV[e.k] ? Math.max(1, v) : v + 1; e.at = Date.now(); e.by = me().name; rec.vers.unshift(e); }
  function kWhat(e) {
    if (e.k === 'test') return T('Kirim uji ke {e}', { e: e.e });
    if (e.k === 'send') return T('Dikirim ke {n} member', { n: P.num(e.n || 0) });
    if (e.k === 'resend') return T('Dikirim ulang ke {n} member', { n: P.num(e.n || 0) });
    if (e.k === 'sched') return T('Dijadwalkan untuk Jumat 10.00');
    if (e.k === 'create') return T('Draf dibuat');
    if (e.k === 'pause') return T('Campaign dijeda');
    if (e.k === 'resume') return T('Campaign dilanjutkan');
    if (e.k === 'npz') return T('Nomor {s} dijeda otomatis: {why}', { s: e.s, why: T.text(PZ[e.why] || PZ.fail) });
    if (e.k === 'nres') return T('Nomor {s} mengirim lagi', { s: e.s });
    if (e.k === 'edit') return e.f && e.f.length ? T('Mengubah {f}', { f: e.f.map(function (x) { return T.text(K_F[x] || x); }).join(', ') }) : T('Disimpan tanpa perubahan');
    return T('Dibuat');
  }
  function lvRow(l, v) { return '<div class="lv-row"><span class="lv-label">' + l + '</span><span class="lv-value">' + v + '</span></div>'; }
  function ell(t) { return '<span class="ellip" title="' + esc(t) + '">' + esc(t) + '</span>'; }
  function sndRows(c, sl) { return (c.ch.wa ? lvRow(T('Pengirim WhatsApp'), sl.pool > 1 ? T('{n} nomor, bergiliran', { n: sl.pool }) : sl.wa ? '<span class="num">' + esc(P.fmtPhone(sl.wa)) + '</span>' : T('Nomor bersama Providea Loyalty')) : '') + (c.ch.email ? lvRow(T('Pengirim email'), ell(sl.email)) : ''); }
  function kWhen(c, k) { var s = k ? kStatus(k) : 'draft'; return s === 'sent' ? P.fdate(k.at) + ' ' + P.ftime(k.at) : c.when === 'later' || s === 'scheduled' ? T('Jumat 10.00') : T('Saat dikirim'); }
  /* composer: one sender list per chosen channel, only the senders connected to the active brand */
  function sndPicker(c) {
    var f = ['wa', 'email'].filter(function (k) { return c.ch[k]; }).map(function (k) {
      var cur = sndPick(c, k), d = sndDef(k), lb = k === 'wa' ? 'Pengirim WhatsApp' : 'Pengirim email', own = k === 'wa' ? waOwn() : [];
      var sel = '<span class="select"><select data-c="snd-' + k + '" aria-label="' + esc(T.text(lb)) + '">' + sndList(k).map(function (x) {
        var pend = x.st !== 'ok', pz = !pend && x.pause;
        return '<option value="' + esc(x.id) + '"' + (x.id === cur.id ? ' selected' : '') + (pend || pz ? ' disabled' : '') + '>' + esc(sndText(k, x)) + (pend ? ' · ' + esc(T.text(k === 'wa' ? 'Menghubungkan' : 'Menunggu DNS')) : pz ? ' · ' + esc(T.text('Dijeda otomatis')) : x.id === d.id ? ' · ' + esc(T.text('Utama')) : '') + '</option>';
      }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span>';
      if (own.length < 2) return '<label class="field"><span class="field-label">' + T(lb) + '</span>' + sel + '</label>';
      var all = c.pool !== 'main';
      return '<div class="field"><span class="field-label">' + T(lb) + '</span><div class="tabs-segmented tabs-sm" style="align-self:flex-start">' + [['all', T('Semua nomor · {n}', { n: own.length })], ['main', T('Satu nomor')]].map(function (x) { var on = (x[0] === 'all') === all; return '<button type="button" class="tab' + (on ? ' is-active' : '') + '" aria-pressed="' + on + '" data-act="cpool" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        (all ? '<span class="t-small sec">' + T('Dibagi bergiliran ke {n} nomor. Setiap nomor punya batas harian, pemanasan, dan jeda sendiri.', { n: own.length }) + '</span>' : sel) + '</div>';
    });
    return f.length ? '<div class="stack" style="--gap:12px">' + f.join('') + '<span class="t-small sec">' + T('Hanya pengirim yang terhubung ke {b}.', { b: P.BRAND.name }) + ' <a class="link" href="#/' + (c.ch.wa ? 'whatsapp' : 'email') + '">' + T('Atur pengirim') + '</a></span></div>' : '';
  }
  function campDetail(id) {
    var k = kById(id);
    if (!k) return pageHead(T('Campaign tidak ditemukan'), T('Campaign ini sudah tidak ada.'), '', ['#/kampanye', T('Campaign')]);
    var st = kStatus(k), dr = st === 'draft', c = kComp(k), sl = dr ? sndLabels(c) : k.sndL || { wa: '', email: P.brand() + '@' + EM_DOMAIN };
    var chs = ['wa', 'email', 'wallet'].filter(function (x) { return c.ch[x]; }), prev = chs.indexOf(kPrevCh) >= 0 ? kPrevCh : chs[0];
    var vers = kVers(k), saved = vers.filter(function (e) { return e.k !== 'test'; })[0] || vers[0], kid = esc(k.id), nm = seedT(k.name || ''), dis = chs.length ? '' : ' disabled';
    var acts = dr ? btn(T('Kirim uji ke email saya'), 'mail-forward', 'data-act="kTest" data-id="' + kid + '"') + lbtn(T('Ubah draf'), 'pencil', '#/kampanye/baru?d=' + encodeURIComponent(k.id)) +
      btn(T('Jadwalkan'), 'clock', 'data-act="kSend" data-v="later" data-id="' + kid + '"' + dis) + btn(T('Kirim sekarang'), 'send', 'data-act="kSend" data-v="now" data-id="' + kid + '"' + dis, 'primary') : (function () { var pg = gProg(k); return !pg || pg.done ? (st === 'sent' && chs.length ? btn(T('Kirim ulang'), 'repeat', 'data-act="kResend" data-id="' + kid + '"', 'primary') : '') : k.pz ? btn(T('Lanjutkan'), 'player-play', 'data-act="kResume" data-id="' + kid + '"', 'primary') : btn(T('Jeda'), 'player-pause', 'data-act="kPause" data-id="' + kid + '"'); })();
    var sub = kTag(k) + ' ' + (dr ? T('Versi {v} disimpan {t} oleh {by}.', { v: saved.v, t: P.ago(saved.at), by: saved.by }) : st === 'scheduled' ? T('Dikirim Jumat 10.00.') : T('Terkirim {d}.', { d: P.fdate(k.at) }));
    var cost = dr ? (Object.prototype.hasOwnProperty.call(SEGS, k.seg) && chs.length ? P.rp(reach(c).bill.total) : '') : k.cost ? P.rp(k.cost) : T('Gratis');
    var info = '<div class="lv-list">' + lvRow(T('Status'), kTag(k)) + lvRow(T('Segmen'), segName(k.seg) ? esc(segName(k.seg)) : none()) +
      lvRow(T('Saluran'), chs.length ? '<span class="row wrap" style="--gap:4px;justify-content:flex-end">' + chs.map(chCh).join('') + (c.ch.wa && c.waPct && c.waPct < 100 ? '<span class="t-small sec">' + T('WhatsApp uji {p}%', { p: c.waPct }) + '</span>' : '') + '</span>' : none()) +
      sndRows(c, sl) + lvRow(T('Voucher'), c.voucher ? ell(vLabel(c.voucher)) : T('Tanpa voucher')) + lvRow(T('Waktu kirim'), kWhen(c, k)) + lvRow(dr ? T('Perkiraan biaya') : T('Biaya'), cost ? '<span class="num">' + cost + '</span>' : none()) + '</div>';
    var pg0 = dr ? null : gProg(k), busy = pg0 && !pg0.done && !k.pz;
    var del = busy ? '' : btn(T('Hapus'), 'trash', 'data-act="kDel" data-id="' + kid + '"', 'ghost btn-sm');
    var tabs = chs.length > 1 ? '<div class="tabs-segmented tabs-sm" style="margin-bottom:12px">' + chs.map(function (x) { return '<button type="button" class="tab' + (prev === x ? ' is-active' : '') + '" data-act="kPrev" data-v="' + x + '">' + { wa: 'WhatsApp', email: 'Email', wallet: 'Wallet' }[x] + '</button>'; }).join('') + '</div>' : '';
    var log = '<div class="timeline">' + vers.map(function (e, i) {
      return '<div class="tl-item' + (i === 0 ? ' tl-current' : '') + '"><span class="tl-mark"></span><span class="tl-main"><span class="tl-title">' + (K_NOV[e.k] ? '' : T('Versi {v}', { v: e.v }) + ' · ') + kWhat(e) + '</span><span class="tl-sub">' + esc(e.by || '') + ' · ' + P.fdate(e.at) + ' ' + P.ftime(e.at) + '</span></span>' +
        (e.snap && e.k !== 'test' ? '<button type="button" class="btn btn-ghost btn-sm" data-act="kVer" data-id="' + kid + '" data-v="' + e.v + '" aria-label="' + esc(T.text('Lihat versi {v}', { v: e.v })) + '">' + ic('eye', 16) + '<span class="btn-label">' + T('Lihat') + '</span></button>' : '') + '</div>';
    }).join('') + '</div>';
    return pageHead(esc(nm), sub, acts, ['#/kampanye', T('Campaign')]) +
      (st === 'sent' ? kRes(k) : '') + '<div class="dash-2' + (st === 'sent' ? ' mt-16' : '') + '"><div class="stack" style="--gap:16px">' + (dr ? '' : gPanel(k)) + npanel(T('Rincian'), 'speakerphone', info, del) + (st === 'sent' ? kRcp(k) : '') + '</div>' +
      '<div class="stack" style="--gap:16px">' + npanel(T('Pratinjau'), 'eye', chs.length ? tabs + cPreview(c, prev, sl) : '<p class="sec">' + T('Pilih minimal satu saluran.') + '</p>') + npanel(T('Riwayat versi'), 'history', log, '', '', vers.length) + '</div></div>';
  }
  /* ── Results, recipients, send again, delete (5 Dec 2026, Thomas) ── */
  Object.assign(window.ICONS, { repeat: '<path d="M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3"/><path d="M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3"/>' });
  var K_RD = { wa: 0.88, email: 0.34, wallet: 0 }, kRcpAll = {};
  var K_FN = ['Ayu', 'Bima', 'Citra', 'Dimas', 'Eka', 'Fitri', 'Gilang', 'Hana', 'Indra', 'Joko', 'Kartika', 'Lukman', 'Maya', 'Nanda', 'Putri', 'Raka', 'Sari', 'Tegar', 'Utami', 'Vina', 'Wahyu', 'Yuni'],
    K_LN = ['Pratama', 'Lestari', 'Saputra', 'Wulandari', 'Nugroho', 'Permata', 'Hidayat', 'Anggraini', 'Setiawan', 'Rahmawati', 'Kusuma', 'Siregar'];
  /* delivered per channel: WhatsApp and email from the send plan, Wallet at once; older campaigns split by reach */
  function kChN(k, c, n) {
    var o = { wa: 0, email: 0, wallet: 0 }, pg = gProg(k), on = ['wa', 'email', 'wallet'].filter(function (x) { return c.ch[x]; });
    if (pg) { pg.rows.forEach(function (x) { o[x.r.k] += x.sent; }); if (c.ch.wallet) o.wallet = Math.max(0, (k.sent || 0) - pg.n); return o; }
    var R = reach(c), w = on.map(function (x) { return R[x] || 0; }), tw = w.reduce(function (a, b) { return a + b; }, 0), left = n;
    on.forEach(function (x, i) { var v = i === on.length - 1 ? left : tw ? Math.round(n * w[i] / tw) : 0; o[x] = v; left -= v; });
    return o;
  }
  /* one send's results per channel. Seeded campaigns keep their stored totals; a send made in the demo grows over its first day (sample numbers). */
  function kNums(k) {
    var c = kComp(k), n = kSent(k) || 0, by = kChN(k, c, n), chs = ['wa', 'email', 'wallet'].filter(function (x) { return by[x]; });
    var f = k.used === null ? 1 - Math.exp(-(Date.now() - k.at) / (6 * 36e5)) : null, wr = chs.reduce(function (a, x) { return a + by[x] * K_RD[x]; }, 0);
    var read = f == null ? k.read || 0 : Math.round(wr * f), clk = k.clicked != null ? k.clicked : f == null ? (read ? Math.round(read * 0.4) : Math.round((k.used || 0) * 1.6)) : Math.round(read * 0.38 + by.wallet * 0.05 * f), used = f == null ? k.used || 0 : Math.round(clk * 0.32);
    return { at: k.at, n: n, read: read, clk: clk, used: used, cost: k.cost || 0, grow: f != null && f < 0.98,
      rows: chs.map(function (x) { return { ch: x, n: by[x], read: wr ? Math.round(read * by[x] * K_RD[x] / wr) : 0, clk: n ? Math.round(clk * by[x] / n) : 0, used: n ? Math.round(used * by[x] / n) : 0 }; }) };
  }
  function kPc(x, n) { return n ? Math.round(x / n * 100) : 0; }
  function kRes(k) {
    var cur = kNums(k), all = [cur].concat(k.sends || []), t = { n: 0, read: 0, clk: 0, used: 0, cost: 0 }, noRd = cur.rows.length > 0 && cur.rows.every(function (r) { return r.ch === 'wallet'; });
    all.forEach(function (x) { for (var f in t) t[f] += x[f] || 0; });
    function cell(x, n) { return '<span class="num">' + P.num(x) + '</span><span class="sec num"> · ' + kPc(x, n) + '%</span>'; }
    var tiles = [['send', 'Terkirim', P.num(t.n), all.length > 1 ? T('{s} kali kirim, terakhir {d}', { s: all.length, d: P.fdate(k.at) }) : T('Dikirim {d}', { d: P.fdate(k.at) }), 100],
      ['eye', 'Dibaca', noRd ? '' : kPc(t.read, t.n) + '%', noRd ? T('Tidak tercatat untuk Wallet') : T('{n} member', { n: P.num(t.read) }), kPc(t.read, t.n)],
      ['hand-click', 'Diklik', kPc(t.clk, t.n) + '%', T('{n} member', { n: P.num(t.clk) }), kPc(t.clk, t.n)],
      ['ticket', 'Voucher dipakai', kPc(t.used, t.n) + '%', T('{n} voucher', { n: P.num(t.used) }), kPc(t.used, t.n)]];
    var kpis = '<div class="bd-kpis bd-kpis-4">' + tiles.map(function (x) {
      return '<div class="bd-kpi"><span class="bd-kpi-label">' + ic(x[0], 16) + T(x[1]) + '</span><span class="bd-kpi-value num">' + (x[2] || '<span class="muted">' + T('Tidak tercatat') + '</span>') + '</span><span class="bd-kpi-note">' + x[3] + '</span><div class="pbar"><span style="width:' + x[4] + '%"></span></div></div>';
    }).join('') + '</div>';
    var byCh = table(['Saluran', ['Terkirim', 'al-right'], ['Dibaca', 'al-right'], ['Diklik', 'al-right hide-m'], ['Voucher dipakai', 'al-right hide-m']], cur.rows.map(function (r) {
      return '<tr><td>' + chCh(r.ch) + '</td><td class="al-right num">' + P.num(r.n) + '</td><td class="al-right nowrap">' + (r.ch === 'wallet' ? '<span class="muted">' + T('Tidak tercatat') + '</span>' : cell(r.read, r.n)) + '</td><td class="al-right nowrap hide-m">' + cell(r.clk, r.n) + '</td><td class="al-right nowrap hide-m">' + cell(r.used, r.n) + '</td></tr>';
    }));
    var sends = all.length < 2 ? '' : '<div><span class="kres-sub">' + T('Pengiriman') + '</span>' + table(['Tanggal', ['Terkirim', 'al-right'], ['Dibaca', 'al-right hide-m'], ['Diklik', 'al-right hide-m'], ['Voucher dipakai', 'al-right']], all.map(function (x, i) {
      return '<tr><td class="nowrap">' + P.fdate(x.at) + ' ' + P.ftime(x.at) + ' <span class="t-small sec">' + (i === all.length - 1 ? T('Kiriman pertama') : T('Kirim ulang')) + '</span></td><td class="al-right num">' + P.num(x.n) + '</td><td class="al-right nowrap hide-m">' + (noRd ? '' : cell(x.read, x.n)) + '</td><td class="al-right nowrap hide-m">' + cell(x.clk, x.n) + '</td><td class="al-right nowrap">' + cell(x.used, x.n) + '</td></tr>';
    })) + '</div>';
    var cost = lvRow(T('Biaya'), t.cost ? '<span class="num">' + P.rp(t.cost) + '</span>' : T('Gratis')) + (t.cost && t.used ? lvRow(T('Biaya per voucher dipakai'), '<span class="num">' + P.rp(Math.round(t.cost / t.used)) + '</span>') : '');
    return '<section class="npanel kres"><header class="npanel-head"><span class="npanel-title">' + ic('chart-bar', 16) + T('Hasil') + '</span><span class="npanel-action t-small muted">' + (cur.grow ? T('Bertambah selama 24 jam pertama. Angka contoh.') : T('Angka contoh.')) + '</span></header>' +
      '<div class="npanel-body pad-none">' + kpis + '<div class="kres-body"><div><span class="kres-sub">' + T('Per saluran') + '</span>' + byCh + '</div>' + sends + '<div class="lv-list">' + cost + '</div></div></div></section>';
  }
  /* FNV-1a with a murmur3 finish, so ids that differ in one character still land far apart */
  function kH(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  /* who got it: the sample members of the segment, on the first channel they allow, with how far each one went */
  function kRcp(k) {
    var c = kComp(k), cur = kNums(k), pg = gProg(k), x = SEGS[k.seg] || {}, seg = String(k.seg || ''), tid = seg.indexOf('tier-') === 0 ? seg.slice(5) : '';
    var list = P.S.members.filter(function (m) {
      var t = P.tierOf(m);
      return seg === 'all' || x.custom ? true : seg === 'top' ? P.isTop(m) : seg === 'gold' ? /gold|platinum/i.test(t.id + ' ' + t.name) : tid ? t.id === tid : P.segOf(m) === seg;
    }).map(function (m) { var ch = c.ch.email && m.promoEmail ? 'email' : c.ch.wa && m.promoWa ? 'wa' : c.ch.wallet && m.wallet ? 'wallet' : ''; return ch ? { m: m, ch: ch } : null; }).filter(Boolean);
    var rate = {}; cur.rows.forEach(function (r) { rate[r.ch] = r; });
    /* the demo has few named members: sample recipients fill the list up to 24, picked the same way every time */
    var seen = {}; list.forEach(function (o) { seen[o.m.name] = 1; });
    for (var j = 0, cap = Math.min(cur.n, 24); list.length < cap && cur.rows.length; j++) {
      var h1 = kH(k.id + ':' + j), h2 = kH(j + ':' + k.id), fi = Math.floor(h1 * K_FN.length), li = Math.floor(h2 * K_LN.length), fn = K_FN[fi], ln = K_LN[li], acc = 0, ch = cur.rows[cur.rows.length - 1].ch;
      for (var q = 1; seen[fn + ' ' + ln] && q < K_LN.length; q++) ln = K_LN[(li + q) % K_LN.length];
      seen[fn + ' ' + ln] = 1;
      cur.rows.some(function (r) { acc += r.n / (cur.n || 1); if (h2 < acc) { ch = r.ch; return true; } return false; });
      list.push({ m: { id: 'x' + j, name: fn + ' ' + ln, email: (fn + '.' + ln).toLowerCase() + '@example.com', phone: '08' + (11 + Math.floor(h1 * 9)) + ' •••• ' + String(1000 + Math.floor(h2 * 9000)) }, ch: ch, fake: true });
    }
    var done = pg && !pg.done ? pg.att / (pg.n || 1) : 1, more = kRcpAll[k.id], shown = more ? list : list.slice(0, 8);
    var rows = shown.map(function (o, i) {
      var r = rate[o.ch] || { n: 1, read: 0, clk: 0, used: 0 }, h = kH(k.id + o.m.id), at = k.at + Math.round(h * 40) * 6e4, tg;
      if (i / list.length >= done) tg = gTag('outline', 'Menunggu');
      else tg = h < r.used / r.n ? gTag('success', 'Voucher dipakai') : h < r.clk / r.n ? gTag('info', 'Diklik') : h < r.read / r.n ? gTag('info', 'Dibaca') : '<span class="tag tag-sm">' + T('Terkirim') + '</span>';
      return '<tr' + (o.fake ? '' : ' class="is-clickable" data-act="openM" data-id="' + esc(o.m.id) + '" title="' + esc(T.text('Lihat member')) + '"') + '><td><span class="stack pg-cell" style="--gap:0"><span class="t-strong ellip">' + esc(o.m.name) + '</span><span class="t-small sec ellip num">' + esc(o.ch === 'email' ? o.m.email : o.fake ? o.m.phone : P.fmtPhone(o.m.phone)) + '</span></span></td>' +
        '<td>' + chCh(o.ch) + '</td><td>' + tg + '</td><td class="hide-m nowrap sec">' + (i / list.length >= done ? '' : P.ftime(at)) + '</td></tr>';
    });
    var foot = (list.length > 8 ? '<div class="pg-more">' + btn(more ? T('Tampilkan 8 member') : T('Tampilkan semua {n} member contoh', { n: list.length }), more ? 'chevron-up' : 'chevron-down', 'data-act="kRcpMore" data-id="' + esc(k.id) + '"', 'ghost') + '</div>' : '') +
      '<p class="t-small muted pg-groups-note">' + T('Contoh dari {n} penerima. Member yang terdaftar di demo bisa dibuka profilnya.', { n: P.num(cur.n) }) + '</p>';
    return '<section class="npanel"><header class="npanel-head"><span class="npanel-title">' + ic('users', 16) + T('Penerima') + '<span class="npanel-count num">' + P.num(cur.n) + '</span></span></header><div class="npanel-body pad-none">' +
      table(['Member', 'Saluran', 'Status', ['Waktu', 'hide-m']], rows, T('Tidak ada member contoh di segmen ini.')) + foot + '</div></section>';
  }
  ACT.kRcpMore = function (el) { kRcpAll[el.dataset.id] = !kRcpAll[el.dataset.id]; render(); };
  ACT.kResend = function (el) { var k = kById(el.dataset.id); if (!k || kStatus(k) !== 'sent') return; comp = kComp(k); comp.resendId = k.id; comp.when = 'now'; ACT.csend(); };
  /* delete: gone at once, the toast at the bottom brings it back */
  ACT.kDel = function (el) {
    var k = kById(el.dataset.id); if (!k) return;
    var i = P.S.campaigns.indexOf(k), nm = seedT(k.name || '');
    P.S.campaigns.splice(i, 1); P.addAudit(me().name, 'Menghapus campaign {c}', { c: k.name }); P.save(); location.hash = '#/kampanye';
    P.toast(T.text('{c} dihapus', { c: nm }), 'trash', { label: T.text('Urungkan'), fn: function () {
      if (kById(k.id)) return;
      P.S.campaigns.splice(Math.min(i, P.S.campaigns.length), 0, k); P.addAudit(me().name, 'Mengembalikan campaign {c}', { c: k.name }); P.save(); render(); P.toast(T.text('Campaign dikembalikan'), 'arrow-back-up');
    } });
  };
  ACT.kOpen = function (el) { location.hash = '#/kampanye/' + encodeURIComponent(el.dataset.id); };
  ACT.kPrev = function (el) { kPrevCh = el.dataset.v; render(); };
  ACT.kSend = function (el) { var k = kById(el.dataset.id); if (!k || kStatus(k) !== 'draft') return; comp = kComp(k); comp.draftId = k.id; comp.when = el.dataset.v === 'later' ? 'later' : 'now'; ACT.csend(); };
  ACT.kVer = function (el) {
    var k = kById(el.dataset.id), v = +el.dataset.v, e = k ? kVers(k).filter(function (x) { return x.v === v && x.snap && x.k !== 'test'; })[0] : null;
    if (!e) return;
    var c = kComp(k, e.snap), sl = e.snap.sndL || { wa: '', email: '' }, chs = ['wa', 'email', 'wallet'].filter(function (x) { return c.ch[x]; });
    P.modal({ title: T.text('Versi {v}', { v: v }), desc: esc(e.by || '') + ' · ' + P.fdate(e.at) + ' ' + P.ftime(e.at) + ' · ' + kWhat(e), width: 560,
      body: '<div class="info-note">' + ic('eye', 16) + '<span>' + T('Hanya dibaca. Versi lama tidak bisa diubah.') + '</span></div><div class="lv-list mt-12">' + lvRow(T('Nama campaign'), ell(c.name)) + lvRow(T('Segmen'), segName(e.snap.seg) ? esc(segName(e.snap.seg)) : none()) +
        lvRow(T('Saluran'), chs.length ? '<span class="row wrap" style="--gap:4px;justify-content:flex-end">' + chs.map(chCh).join('') + '</span>' : none()) + sndRows(c, sl) + lvRow(T('Voucher'), c.voucher ? ell(vLabel(c.voucher)) : T('Tanpa voucher')) + lvRow(T('Waktu kirim'), c.when === 'later' ? T('Jumat 10.00') : T('Saat dikirim')) + '</div>' +
        (chs.length ? '<div class="mt-12">' + cPreview(c, chs[0], sl) + '</div>' : ''),
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Tutup') + '</button>' });
  };
  /* test send: only to the signed-in owner's own email; nothing real is sent in the demo */
  function testMail(c, save) {
    var m = me(), se = sndPick(c, 'email');
    var md = P.modal({ title: T.text('Kirim uji ke email saya'), desc: T('Hanya ke email kamu. Member tidak menerima apa pun.'), width: 460,
      body: '<div class="lv-list">' + lvRow(T('Ke'), ell(m.email)) + lvRow(T('Dari'), ell(se.addr)) + lvRow(T('Subjek'), ell(c.name)) + '</div><p class="t-small sec mt-12">' + T('Email uji memakai data contoh member. Ini demo, tidak ada email yang benar-benar dikirim.') + '</p>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="tmGo">' + ic('send', 18) + '<span class="btn-label">' + T('Kirim uji') + '</span></button>' });
    md.el.querySelector('#tmGo').onclick = function () {
      var rec = save(); if (!rec) return;
      kAdd(rec, { k: 'test', e: m.email });
      P.addAudit(m.name, 'Mengirim email uji campaign {c} ke {e}', { c: rec.name, e: m.email });
      P.save(); md.close(); render(); P.toast(T('Email uji terkirim ke {e}', { e: m.email }), 'mail');
    };
  }
  /* save the composer as a draft: a new version only when something changed */
  function cSave() {
    var c = comp, snap = cSnap(c), rec = c.draftId ? kById(c.draftId) : null;
    if (rec && kStatus(rec) !== 'draft') rec = null;
    var last = rec ? kSnap(rec) : null, f = last ? kDiff(last, snap) : null;
    if (rec && last && !f.length) return { rec: rec, changed: false };
    if (!rec) { rec = { id: P.uid('k'), sent: 0, read: 0, used: null, cost: 0 }; P.S.campaigns.unshift(rec); c.draftId = rec.id; }
    kSet(rec, snap, { at: Date.now(), status: 'draft' });
    kAdd(rec, { k: f ? 'edit' : 'create', f: f || [], snap: snap });
    P.addAudit(me().name, 'Menyimpan draf campaign {c} (versi {v})', { c: snap.name, v: rec.vers[0].v });
    P.save();
    return { rec: rec, changed: true };
  }
  ACT.cdraft = function () { var r = cSave(), v = kVers(r.rec)[0].v; render(); P.toast(r.changed ? T('Draf disimpan sebagai versi {v}', { v: v }) : T('Belum ada perubahan sejak versi {v}', { v: v }), 'device-floppy'); };
  ACT.ctestMail = function () { testMail(comp, function () { return cSave().rec; }); };
  ACT.kTest = function (el) { var k = kById(el.dataset.id); if (k) testMail(kComp(k), function () { return k; }); };

  /* ── Senders per brand (5 Dec 2026, Thomas): each brand keeps its own connected email addresses and WhatsApp numbers and
     marks one as the default. The Providea domain and number stay as the fallback (2 Dec rule) and cannot be removed.
     Adding is a demo: pending, then verified or connected after a short check. State: P.S.senders[brand] = { wa: [], email: [] } ── */
  function senders() {
    var s = P.S, b = P.brand();
    if (!s.senders || typeof s.senders !== 'object') s.senders = {};
    var x = s.senders[b];
    if (!x || !Array.isArray(x.wa) || !Array.isArray(x.email)) { x = s.senders[b] = { wa: [{ id: 'pv', addr: '', sys: true, st: 'ok', def: true }], email: [{ id: 'pv', addr: b + '@' + EM_DOMAIN, sys: true, st: 'ok', def: true }] }; P.save(); }
    return x;
  }
  function sndList(k) { return senders()[k]; }
  function sndDef(k) { var ok = sndList(k).filter(function (x) { return x.st === 'ok'; }); return ok.filter(function (x) { return x.def; })[0] || ok.filter(function (x) { return x.sys; })[0] || ok[0] || { id: 'pv', sys: true, st: 'ok', addr: k === 'email' ? P.brand() + '@' + EM_DOMAIN : '' }; }
  function sndPick(c, k) { var id = c.snd && c.snd[k], l = sndList(k).filter(gOk), d = sndDef(k); return l.filter(function (x) { return x.id === id; })[0] || (d.pause ? l[0] : d) || d; }
  function sndText(k, x) { return x.sys && k === 'wa' ? T.text('Nomor bersama Providea Loyalty') : k === 'wa' ? P.fmtPhone(x.addr) : x.addr; }
  function sndAddBtn(k) { return '<button type="button" class="btn btn-secondary btn-sm" data-act="sndAdd" data-k="' + k + '">' + ic('plus', 16) + '<span class="btn-label">' + T('Tambah') + '</span></button>'; }
  function sndPanel(k) {
    var d = sndDef(k), wa = k === 'wa';
    return sndList(k).map(function (x) {
      var on = x.id === d.id, pend = x.st !== 'ok', t = sndText(k, x), del = T.text('Hapus {s}', { s: t });
      return '<div class="lv-row" style="padding:8px 0"><span class="lv-label" style="flex-shrink:1;max-width:none;gap:4px"><span class="t-strong ellip' + (wa && !x.sys ? ' num' : '') + '" title="' + esc(t) + '">' + esc(t) + '</span><span class="row wrap" style="--gap:6px">' +
        (pend ? '<span class="tag tag-warning tag-sm"><span class="tag-dot"></span>' + (wa ? T('Menghubungkan') : T('Menunggu DNS')) + '</span>' : '<span class="tag tag-success tag-sm"><span class="tag-dot"></span>' + (wa ? T('Terhubung') : T('Terverifikasi')) + '</span>') +
        (on ? '<span class="tag tag-brand tag-sm">' + T('Utama') + '</span>' : '') + (x.pause ? gTag('danger', 'Dijeda otomatis') : '') + (x.sys ? '<span class="t-small sec">' + T('Cadangan dari Providea') + '</span>' : '') +
        (!on && !pend ? '<button type="button" class="link t-small" data-act="sndMain" data-k="' + k + '" data-id="' + esc(x.id) + '">' + T('Jadikan utama') + '</button>' : '') + '</span></span><span class="lv-value" style="flex-shrink:0">' +
        (x.sys ? '' : '<button type="button" class="btn btn-ghost btn-sm btn-icon-only" data-act="sndDel" data-k="' + k + '" data-id="' + esc(x.id) + '" aria-label="' + esc(del) + '" title="' + esc(del) + '">' + ic('trash', 16) + '</button>') + '</span></div>';
    }).join('');
  }
  function sndFind(b, k, id) { var x = P.S.senders && P.S.senders[b]; return x && Array.isArray(x[k]) ? x[k].filter(function (s) { return s.id === id; })[0] : null; }
  function quietRender() { var a = document.activeElement; if (!document.querySelector('.overlay') && !(a && ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(a.tagName) >= 0)) render(); }
  ACT.sndAdd = function (el) {
    var k = el.getAttribute('data-k') === 'wa' ? 'wa' : 'email', wa = k === 'wa', b = P.brand();
    var md = P.modal({ title: wa ? T.text('Tambah nomor WhatsApp') : T.text('Tambah alamat email'), desc: T('Untuk {b}. Brand lain tidak memakai pengirim ini.', { b: P.BRAND.name }), width: 460,
      body: '<label class="field"><span class="field-label">' + (wa ? T('Nomor WhatsApp') : T('Email')) + '</span><span class="input"><input id="sdIn" ' + (wa ? 'type="tel" inputmode="tel" autocomplete="tel" placeholder="0812 3456 7890"' : 'type="email" inputmode="email" autocomplete="email" placeholder="' + T('nama@example.com') + '"') + '></span>' +
        '<span class="field-hint">' + (wa ? T('Nomor WhatsApp Business milik brand. Status jadi terhubung setelah nomor dicek.') : T('Domain email perlu catatan SPF dan DKIM. Status jadi terverifikasi setelah DNS dicek.')) + '</span><span class="field-error" id="sdErr" hidden></span></label>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="sdGo">' + T('Tambah') + '</button>' });
    var inp = md.el.querySelector('#sdIn'), err = md.el.querySelector('#sdErr');
    function bad(m) { err.textContent = m; err.hidden = false; inp.setAttribute('aria-invalid', 'true'); inp.focus(); }
    md.el.querySelector('#sdGo').onclick = function () {
      var v = inp.value.trim();
      if (wa) { v = v.replace(/[\s().-]/g, '').replace(/^\+?62/, '0'); if (!/^08\d{7,12}$/.test(v)) return bad(T.text('Nomor belum benar. Contoh: 0812 3456 7890.')); }
      else { v = v.toLowerCase(); if (!P.emailOk(v)) return bad(T.text('Format email belum benar. Contoh: nama@example.com.')); }
      if (sndList(k).some(function (x) { return x.addr === v; })) return bad(T.text('Pengirim ini sudah ada.'));
      var id = P.uid('s'), t = wa ? P.fmtPhone(v) : v;
      sndList(k).push({ id: id, addr: v, st: 'pending', at: Date.now() });
      P.addAudit(me().name, 'Menambah pengirim {s}', { s: t });
      P.save(); md.close(); render(); P.toast(wa ? T('Nomor sedang dihubungkan') : T('DNS sedang dicek'), wa ? 'brand-whatsapp' : 'mail');
      setTimeout(function () { var x = sndFind(b, k, id); if (!x) return; x.st = 'ok'; P.save(); quietRender(); P.toast(wa ? T('{s} terhubung', { s: t }) : T('{s} terverifikasi', { s: t }), 'circle-check'); }, 2600);
    };
    setTimeout(function () { inp.focus(); }, 60);
  };
  ACT.sndMain = function (el) {
    var k = el.getAttribute('data-k'), id = el.getAttribute('data-id'), x = sndList(k).filter(function (s) { return s.id === id && s.st === 'ok'; })[0]; if (!x) return;
    sndList(k).forEach(function (s) { s.def = s.id === id; });
    P.addAudit(me().name, 'Menjadikan {s} pengirim utama', { s: sndText(k, x) }); P.save(); render(); P.toast(T('Pengirim utama diganti'), 'circle-check');
  };
  ACT.sndDel = function (el) {
    var k = el.getAttribute('data-k'), id = el.getAttribute('data-id'), l = sndList(k), x = l.filter(function (s) { return s.id === id && !s.sys; })[0]; if (!x) return;
    var t = sndText(k, x), md = P.modal({ title: T.text('Hapus pengirim?'), desc: T('{s} tidak bisa dipakai lagi untuk campaign {b}. Draf yang memakainya pindah ke pengirim utama.', { s: t, b: P.BRAND.name }), width: 460,
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-danger" id="sxGo">' + ic('trash', 18) + '<span class="btn-label">' + T('Hapus') + '</span></button>' });
    md.el.querySelector('#sxGo').onclick = function () {
      l.splice(l.indexOf(x), 1);
      if (!l.some(function (s) { return s.def && s.st === 'ok'; })) l.forEach(function (s) { s.def = !!s.sys; });
      P.addAudit(me().name, 'Menghapus pengirim {s}', { s: t }); P.save(); md.close(); render(); P.toast(T('Pengirim dihapus'), 'trash');
    };
  };

  /* ── Sending safeguards (5 Dec 2026, Thomas; the safe sending rules of his WhatsApp Multi-Number Bridge). Providea sends
     through the official WhatsApp Cloud API, so these are pacing and quality rules only: quiet hours (WIB), a random gap
     between WhatsApp messages, a daily cap per number (never above the Meta 24 h limit), warm-up for a new number,
     auto-pause on low quality or piled-up failures, an opt-out re-check before every message. Email: quiet hours and a cap
     per address. State: P.S.guard[brand]; a sender keeps its use today (day) and pause. A sent campaign keeps
     plan { t0, sched, g, rows: [{ id, k, addr, sys, at, n, used, first, why, end, hold, off }] }: progress comes from the
     clock (hold stops a row, off is the time it was held), so nothing runs in the background. Old saves get the defaults. ── */
  Object.assign(window.ICONS, { 'player-pause': '<path d="M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z"/><path d="M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z"/>' });
  var HR = 36e5, DMS = 24 * HR, WIBO = 7 * HR, WARM0 = 50, WARM_D = 7, FAIL_MAX = 5, SKIP_EVERY = 80, EM_GAP = 0.2, E_MAX = 10000, gTick = null;
  var G0 = { qOn: true, qFrom: 22, qTo: 7, gMin: 8, gMax: 20, cap: 250, warm: true, auto: true, eqOn: true, eCap: 2000 };
  var PZ = { fail: 'Banyak pesan gagal berturut-turut', q: 'Kualitas nomor turun ke rendah' }, WHY = { cap: 'Batas harian', warm: 'Pemanasan nomor baru', quiet: 'Jam tenang' };
  function guard() {
    var s = P.S, b = P.brand(); if (!s.guard || typeof s.guard !== 'object') s.guard = {};
    var g = s.guard[b]; if (!g || typeof g !== 'object') g = s.guard[b] = {};
    for (var k in G0) if (typeof g[k] !== typeof G0[k]) g[k] = G0[k];
    g.cap = Math.max(1, Math.min(g.cap, WA_LIMIT)); return g;
  }
  function wDay(t) { return Math.floor((t + WIBO) / DMS) * DMS - WIBO; } /* WIB midnight */
  function wShift(t) { return t + WIBO + new Date(t).getTimezoneOffset() * 6e4; } /* P.fdate and P.ftime then show WIB */
  function wT(t) { return P.ftime(wShift(t)) + ' WIB'; }
  function wDT(t) { return (wDay(t) === wDay(Date.now()) ? T.text('Hari ini') : P.fdate(wShift(t), true)) + ', ' + wT(t); }
  function hh(h) { return (h < 10 ? '0' : '') + h + '.00'; }
  function gQuiet(t, g, q) { var h = (t + WIBO) % DMS / HR; return !!q && (h >= g.qFrom || h < g.qTo); }
  function gOpen(t, g) { var x = wDay(t) + g.qTo * HR; return x > t ? x : x + DMS; }
  function gNext(t) { var d = wDay(t), x = d + ((5 - new Date(d + WIBO).getUTCDay() + 7) % 7) * DMS + 10 * HR; return x <= t ? x + 7 * DMS : x; } /* "Jumat 10.00" */
  /* daily limit of a sender on the WIB day d: the email cap, or the WhatsApp cap with warm-up for a number connected in the last 7 days */
  function gCap(x, k, d, g) {
    if (k === 'email') return g.eCap;
    if (!g.warm || x.sys || !x.at) return g.cap;
    var i = Math.max(0, Math.floor((d - wDay(x.at)) / DMS));
    return i >= WARM_D - 1 ? g.cap : Math.min(g.cap, Math.round(WARM0 + (g.cap - WARM0) * i / (WARM_D - 1)));
  }
  /* n messages from one sender from t0, one every average gap, inside the open hours and the daily cap.
     stop: count only up to that time. first: sent on the WIB day of t0; why: what holds the rest (cap or quiet hours) */
  function gSim(x, k, n, t0, g, stop, used0) {
    var q = k === 'email' ? g.eqOn : g.qOn, gap = (k === 'email' ? EM_GAP : (g.gMin + g.gMax) / 2) * 1e3, t = t0, d0 = wDay(t0), sent = 0, first = 0, why = '', end = t0, i = 0;
    while (sent < n && i++ < 400) {
      var d = wDay(t), ws = q ? d + g.qTo * HR : d, we = q ? d + g.qFrom * HR : d + DMS;
      if (t < ws) t = ws;
      var cap = Math.max(0, gCap(x, k, d, g) - (d === d0 ? used0 || 0 : 0)), fit = t < we ? Math.ceil((we - t) / gap) : 0, m = Math.min(n - sent, cap, fit);
      if (stop != null) { if (stop < t) break; var c = Math.min(m, Math.floor((stop - t) / gap) + 1); if (c < m) { sent += c; break; } }
      if (d === d0) { first = m; if (n - sent - m > 0) why = cap <= fit || !q ? 'cap' : 'quiet'; }
      if (m > 0) end = t + (m - 1) * gap;
      sent += m; t = d + DMS;
    }
    return { sent: sent, first: first, why: why, end: end };
  }
  function gOk(x) { return x.st === 'ok' && !x.pause; }
  function waOwn() { return sndList('wa').filter(function (x) { return !x.sys && gOk(x); }); }
  /* sender pool: with two or more connected own numbers a campaign goes round robin over them, unless the owner picks one number */
  function waPool(c) { var own = waOwn(); return c.pool !== 'main' && own.length > 1 ? own : [sndPick(c, 'wa')]; }
  function gPlan(c, R, now) {
    var g = guard(), t0 = c.when === 'later' ? gNext(now) : now, rows = [];
    function row(x, k, n) {
      if (!n) return;
      var used = x.day && x.day.d === wDay(t0) ? x.day.n : 0, r = { id: x.id, k: k, addr: x.addr, sys: !!x.sys, at: x.at || 0, n: n, used: used }, s = gSim(r, k, n, t0, g, null, used);
      r.first = s.first; r.end = s.end; r.why = s.why === 'cap' && gCap(r, k, wDay(t0), g) < (k === 'email' ? g.eCap : g.cap) ? 'warm' : s.why; rows.push(r);
    }
    if (c.ch.wa && R.wa) { var pool = waPool(c), m = pool.length; pool.forEach(function (x, i) { row(x, 'wa', Math.floor(R.wa / m) + (i < R.wa % m ? 1 : 0)); }); }
    if (c.ch.email && R.email) row(sndPick(c, 'email'), 'email', R.email);
    return { t0: t0, sched: c.when === 'later', g: JSON.parse(JSON.stringify(g)), rows: rows };
  }
  /* composer review: recipients per sender, how many go on the first day, how many wait, the estimated finish */
  function gReview(pl) {
    if (!pl.rows.length) return '';
    var g = pl.g, first = 0, wait = 0, why = [], end = 0, wa = pl.rows.filter(function (r) { return r.k === 'wa'; }).length, dl = pl.sched ? T.text('hari Jumat') : T.text('hari ini');
    pl.rows.forEach(function (r) { first += r.first; wait += r.n - r.first; if (r.why && why.indexOf(r.why) < 0) why.push(r.why); end = Math.max(end, r.end); });
    var start = pl.sched ? T('Jumat, {t}', { t: wT(pl.t0) }) : gQuiet(pl.t0, g, wa ? g.qOn : g.eqOn) ? T('{t}, setelah jam tenang', { t: wT(gOpen(pl.t0, g)) }) : T('Sekarang');
    return '<section class="npanel csr-plan mt-16"><div class="npanel-head"><span class="npanel-title">' + ic('clock', 16) + T('Rencana kirim') + '</span><span class="t-small muted">' + (wa > 1 ? T('Dibagi bergiliran ke {n} nomor.', { n: wa }) + ' ' : '') + (wa ? T('Jeda acak {a} sampai {b} detik antarpesan WhatsApp.', { a: g.gMin, b: g.gMax }) + ' ' : '') + T('Izin promo dicek lagi tepat sebelum setiap pesan.') + '</span></div>' +
      '<div class="npanel-body"><div class="lv-list">' + pl.rows.map(function (r) {
        var t = sndText(r.k, r);
        return '<div class="lv-row"><span class="lv-label"><span class="row" style="--gap:6px;min-width:0">' + ic(r.k === 'wa' ? 'brand-whatsapp' : 'mail', 14) + '<span class="ellip' + (r.k === 'wa' && !r.sys ? ' num' : '') + '" title="' + esc(t) + '">' + esc(t) + '</span></span><span class="lv-hint num">' + T('{n} penerima', { n: P.num(r.n) }) + '</span></span><span class="lv-value num">' + T('{a} {d}, {b} menunggu', { a: P.num(r.first), d: dl, b: P.num(r.n - r.first) }) + '</span></div>';
      }).join('') + lvRow(T('Mulai kirim'), start) + lvRow(pl.sched ? T('Terkirim hari Jumat') : T('Terkirim hari ini'), '<span class="num">' + P.num(first) + '</span>') +
      '<div class="lv-row"><span class="lv-label">' + T('Menunggu hari berikutnya') + (why.length ? '<span class="lv-hint" title="' + esc(why.map(function (w) { return T.text(WHY[w]); }).join(', ')) + '">' + why.map(function (w) { return T.text(WHY[w]); }).join(', ') + '</span>' : '') + '</span><span class="lv-value num">' + P.num(wait) + '</span></div>' +
      lvRow(T('Perkiraan selesai'), '<span class="num">' + esc(wDT(end)) + '</span>') + '</div></div></section>';
  }
  /* a "now" send uses part of today's cap of every sender */
  function gUse(pl) {
    if (pl.sched) return;
    var d = wDay(pl.t0);
    pl.rows.forEach(function (r) { var x = sndFind(P.brand(), r.k, r.id); if (x) x.day = { d: d, n: (x.day && x.day.d === d ? x.day.n : 0) + r.first }; });
  }
  function numPz(b, id) { var x = sndFind(b || P.brand(), 'wa', id); return !!(x && x.pause); }
  function gAtt(r, pl, now) { return Math.min(r.n, gSim(r, r.k, r.n, pl.t0, pl.g || guard(), (r.hold != null ? r.hold : now) - (r.off || 0), r.used).sent); }
  function gProg(k) {
    var pl = k && k.plan; if (!pl || !Array.isArray(pl.rows) || !pl.rows.length) return null;
    var now = Date.now(), g = pl.g || guard(), o = { n: 0, att: 0, sent: 0, wait: 0, skip: 0, held: 0, end: 0, rows: [] };
    pl.rows.forEach(function (r) {
      var att = gAtt(r, pl, now), skip = Math.floor(att / SKIP_EVERY), rest = r.n - att, h = r.hold != null;
      var x = { r: r, att: att, sent: att - skip, skip: skip, wait: h ? 0 : rest, held: h ? rest : 0 };
      o.n += r.n; o.att += att; o.sent += x.sent; o.skip += skip; o.wait += x.wait; o.held += x.held; o.rows.push(x);
      if (!h && rest) o.end = Math.max(o.end, gSim(r, r.k, r.n, pl.t0, g, null, r.used).end + (r.off || 0));
    });
    o.done = o.att >= o.n; return o;
  }
  /* sent so far: Wallet goes at once, WhatsApp and email follow the plan */
  function kSent(k) { var pg = gProg(k); return pg ? Math.max(0, (k.sent || 0) - pg.n) + pg.sent : k.sent; }
  function gTag(cls, t) { return '<span class="tag tag-' + cls + ' tag-sm">' + T(t) + '</span>'; }
  function gRowTag(k, x, g) {
    var r = x.r, now = Date.now(), pl = k.plan;
    if (x.att >= r.n) return gTag('success', 'Selesai');
    if (r.hold != null) return r.k === 'wa' && numPz(k.brand, r.id) ? gTag('danger', 'Dijeda otomatis') : gTag('warning', 'Dijeda');
    if (now < pl.t0) return gTag('info', 'Terjadwal');
    if (gQuiet(now, g, r.k === 'email' ? g.eqOn : g.qOn)) return gTag('outline', 'Jam tenang');
    var e = now - (r.off || 0), d = wDay(e), today = x.att - gSim(r, r.k, r.n, pl.t0, g, d - 1, r.used).sent;
    if (today >= gCap(r, r.k, d, g) - (d === wDay(pl.t0) ? r.used || 0 : 0)) return gTag('outline', 'Batas harian tercapai');
    return gTag('info', 'Berjalan');
  }
  /* campaign detail: progress per sender, paused numbers with their reason and a resume link */
  function gPanel(k) {
    var pg = gProg(k); if (!pg) return '';
    var g = k.plan.g || guard(), pct = pg.n ? Math.round(pg.att / pg.n * 100) : 100, b = esc(k.brand || P.brand());
    var rows = pg.rows.map(function (x) {
      var r = x.r, t = sndText(r.k, r), tag = gRowTag(k, x, g);
      return '<tr><td><span class="mh-cell"><span class="row" style="--gap:6px;min-width:0">' + ic(r.k === 'wa' ? 'brand-whatsapp' : 'mail', 14) + '<span class="t-strong ellip' + (r.k === 'wa' && !r.sys ? ' num' : '') + '" title="' + esc(t) + '">' + esc(t) + '</span></span>' +
        '<span class="t-small sec num only-mobile">' + T('{w} menunggu · {s} dilewati', { w: P.num(x.wait + x.held), s: P.num(x.skip) }) + '</span><span class="only-mobile">' + tag + '</span></span></td>' +
        '<td class="al-right num">' + P.num(x.sent) + '</td><td class="al-right num hide-m">' + P.num(x.wait) + '</td><td class="al-right num hide-m">' + P.num(x.skip) + '</td><td class="al-right num hide-m">' + P.num(x.held) + '</td><td class="hide-m">' + tag + '</td></tr>';
    });
    /* a paused number shows its reason and the resume link above the table */
    var notes = pg.rows.filter(function (x) { return x.r.k === 'wa' && x.r.hold != null && x.att < x.r.n && numPz(k.brand, x.r.id); }).map(function (x) {
      var xs = sndFind(k.brand || P.brand(), 'wa', x.r.id);
      return '<div class="info-note mt-12">' + ic('alert-triangle', 16) + '<span>' + T('{s} dijeda otomatis: {why}', { s: esc(sndText('wa', x.r)), why: T.text(PZ[(xs.pause || {}).why] || PZ.fail) }) + '. <button type="button" class="link t-small" data-act="gNumOn" data-b="' + b + '" data-id="' + esc(x.r.id) + '">' + T('Lanjutkan nomor') + '</button></span></div>';
    }).join('');
    return npanel(T('Progres kirim'), 'send', '<div class="pbar"><span style="width:' + pct + '%"></span></div>' +
      '<div class="wa-limit-row mt-8"><span class="sec">' + T('Terkirim') + '</span><span class="num t-strong">' + P.num(pg.sent) + ' / ' + P.num(pg.n) + '</span></div>' +
      (k.pz ? '<div class="wa-limit-row mt-8"><span class="sec">' + T('Status') + '</span>' + gTag('warning', 'Dijeda') + '</div>' : !pg.done && pg.end ? '<div class="wa-limit-row mt-8"><span class="sec">' + T('Perkiraan selesai') + '</span><span class="num">' + esc(wDT(pg.end)) + '</span></div>' : '') +
      notes + '<div class="mt-16">' + table(['Pengirim', ['Terkirim', 'al-right'], ['Menunggu', 'al-right hide-m'], ['Dilewati', 'al-right hide-m'], ['Dijeda', 'al-right hide-m'], ['Status', 'hide-m']], rows) + '</div>' +
      '<p class="t-small muted mt-12">' + T('Dilewati: member yang berhenti menerima promo sebelum pesannya terkirim.') + '</p>', '', '', pg.rows.length);
  }
  function gRelease(r, now) { r.off = (r.off || 0) + now - r.hold; r.hold = null; }
  ACT.kPause = function (el) {
    var k = kById(el.dataset.id); if (!k || !k.plan || k.pz) return;
    var now = Date.now(); k.pz = now; k.plan.rows.forEach(function (r) { if (r.hold == null) r.hold = now; });
    kAdd(k, { k: 'pause' }); P.addAudit(me().name, 'Menjeda campaign {c}', { c: k.name }); P.save(); render(); P.toast(T('Campaign dijeda. Pesan yang belum terkirim menunggu.'), 'player-pause');
  };
  ACT.kResume = function (el) {
    var k = kById(el.dataset.id); if (!k || !k.plan || !k.pz) return;
    var now = Date.now(); delete k.pz; k.plan.rows.forEach(function (r) { if (r.hold != null && !(r.k === 'wa' && numPz(k.brand, r.id))) gRelease(r, now); });
    kAdd(k, { k: 'resume' }); P.addAudit(me().name, 'Melanjutkan campaign {c}', { c: k.name }); P.save(); render(); P.toast(T('Campaign dilanjutkan'), 'player-play');
  };
  /* auto-pause of one number (low quality or failures): its rows in every campaign of the brand wait until the owner resumes */
  function gNumHold(b, x, why) {
    var now = Date.now(), t = P.fmtPhone(x.addr);
    x.pause = { why: why, at: now }; if (why === 'fail') x.fail = FAIL_MAX; else x.q = 'low';
    P.S.campaigns.forEach(function (k) {
      if (k.brand !== b || !k.plan || !Array.isArray(k.plan.rows)) return;
      var hit = 0; k.plan.rows.forEach(function (r) { if (r.k === 'wa' && r.id === x.id && r.hold == null && gAtt(r, k.plan, now) < r.n) { r.hold = now; hit = 1; } });
      if (hit) { kAdd(k, { k: 'npz', s: t, why: why }); k.vers[0].by = 'Providea Loyalty'; }
    });
    P.addAudit('Providea Loyalty', 'Menjeda nomor {s} otomatis: {why}', { s: t, why: PZ[why] });
  }
  /* demo: the newest number of a pool hits five failed messages in a row on its first campaign, once */
  function gDemoFail(b, ids) {
    setTimeout(function () {
      var g = P.S.guard && P.S.guard[b]; if (g && g.auto === false) return;
      var x = ids.map(function (id) { return sndFind(b, 'wa', id); }).filter(function (s) { return s && !s.pause && !s.demoFail; }).sort(function (a, c) { return (c.at || 0) - (a.at || 0); })[0];
      if (!x) return;
      x.demoFail = 1; gNumHold(b, x, 'fail'); P.save(); quietRender();
      P.toast(T('{s} dijeda otomatis: {why}', { s: P.fmtPhone(x.addr), why: T.text(PZ.fail) }), 'alert-triangle');
    }, 5000);
  }
  ACT.gNumOn = function (el) {
    var b = el.getAttribute('data-b') || P.brand(), id = el.getAttribute('data-id'), x = sndFind(b, 'wa', id); if (!x || !x.pause) return;
    var now = Date.now(), t = P.fmtPhone(x.addr); delete x.pause; x.fail = 0;
    P.S.campaigns.forEach(function (k) {
      if (k.brand !== b || !k.plan || !Array.isArray(k.plan.rows) || k.pz) return;
      var hit = 0; k.plan.rows.forEach(function (r) { if (r.k === 'wa' && r.id === id && r.hold != null) { gRelease(r, now); hit = 1; } });
      if (hit) kAdd(k, { k: 'nres', s: t });
    });
    P.addAudit(me().name, 'Melanjutkan nomor {s}', { s: t }); P.save(); render(); P.toast(T('{s} mengirim lagi', { s: t }), 'player-play');
  };
  /* WhatsApp and Email pages: the settings and today's use per sender */
  function gSet(k) {
    var g = guard(), wa = k === 'wa', on = '<span class="tag tag-success tag-sm"><span class="tag-dot"></span>' + T('Aktif') + '</span>', off = '<span class="tag tag-outline tag-sm">' + T('Mati') + '</span>';
    function r(l, h, v) { return '<div class="lv-row"><span class="lv-label">' + l + (h ? '<span class="lv-hint">' + h + '</span>' : '') + '</span><span class="lv-value">' + v + '</span></div>'; }
    return '<div class="lv-list">' + r(T('Jam tenang'), T('Pesan menunggu sampai jam tenang selesai'), (wa ? g.qOn : g.eqOn) ? '<span class="num">' + T('{a} sampai {b} WIB', { a: hh(g.qFrom), b: hh(g.qTo) }) + '</span>' : off) +
      (wa ? r(T('Jeda antarpesan'), T('Acak, per nomor'), '<span class="num">' + T('{a} sampai {b} detik', { a: g.gMin, b: g.gMax }) + '</span>') +
        r(T('Batas harian per nomor'), T('Batas Meta {n} per 24 jam', { n: P.num(WA_LIMIT) }), '<span class="num">' + T('{n} pesan', { n: P.num(g.cap) }) + '</span>') +
        r(T('Pemanasan nomor baru'), T('Mulai {a} per hari, naik ke batas dalam {d} hari', { a: WARM0, d: WARM_D }), g.warm ? on : off) +
        r(T('Jeda otomatis'), T('Bila kualitas rendah atau banyak pesan gagal'), g.auto ? on : off)
        : r(T('Batas harian per alamat'), T('Hitungan mulai lagi pukul 00.00 WIB'), '<span class="num">' + T('{n} email', { n: P.num(g.eCap) }) + '</span>')) +
      r(T('Cek izin promo'), T('Tepat sebelum setiap pesan'), '<span class="tag tag-outline tag-sm" title="' + esc(T.text('Selalu aktif. Tidak bisa dimatikan.')) + '">' + ic('lock', 12) + T('Selalu aktif') + '</span>') + '</div>';
  }
  function gToday(k) {
    var g = guard(), d = wDay(Date.now()), wa = k === 'wa';
    return '<div class="lv-list">' + sndList(k).filter(function (x) { return x.st === 'ok'; }).map(function (x) {
      var t = sndText(k, x), used = x.day && x.day.d === d ? x.day.n : 0, wi = wa && g.warm && !x.sys && x.at ? Math.floor((d - wDay(x.at)) / DMS) + 1 : 0;
      var sub = !wa ? '' : x.pause ? T(PZ[x.pause.why] || PZ.fail) : (wi && wi < WARM_D ? T('Pemanasan hari {d} dari {n}', { d: wi, n: WARM_D }) : T('Batas penuh')) + ' · ' + (x.q === 'low' ? T('Kualitas rendah') : T('Kualitas tinggi'));
      return '<div class="lv-row" style="padding:8px 0"><span class="lv-label" style="flex-shrink:1;max-width:none;gap:4px"><span class="t-strong ellip' + (wa && !x.sys ? ' num' : '') + '" title="' + esc(t) + '">' + esc(t) + '</span>' + (sub ? '<span class="t-small sec">' + sub + '</span>' : '') + '</span><span class="lv-value" style="flex-shrink:0">' +
        (x.pause ? '<span class="row wrap" style="--gap:8px;justify-content:flex-end">' + gTag('danger', 'Dijeda otomatis') + '<button type="button" class="link t-small" data-act="gNumOn" data-id="' + esc(x.id) + '">' + T('Lanjutkan') + '</button></span>' : '<span class="num">' + P.num(used) + ' / ' + P.num(gCap(x, k, d, g)) + '</span>') + '</span></div>';
    }).join('') + '</div><p class="t-small muted mt-12">' + T('Terkirim hari ini dari batas harian. Hitungan mulai lagi pukul 00.00 WIB.') + '</p>';
  }
  function gEditBtn(k) { return '<button type="button" class="btn btn-secondary btn-sm" data-act="gEdit" data-k="' + k + '">' + ic('pencil', 16) + '<span class="btn-label">' + T('Ubah') + '</span></button>'; }
  ACT.gEdit = function (el) {
    var k = el.getAttribute('data-k') === 'email' ? 'email' : 'wa', wa = k === 'wa', g = guard(), on = { q: wa ? g.qOn : g.eqOn, warm: g.warm, auto: g.auto };
    function tg(id, label, dis) { var v = dis || on[id]; return '<button type="button" class="toggle' + (v ? ' is-on' : '') + '" role="switch" aria-checked="' + !!v + '"' + (dis ? ' disabled' : ' data-gt="' + id + '"') + ' aria-label="' + esc(T.text(label)) + '"><span class="toggle-track"><span class="toggle-thumb"></span></span></button>'; }
    function trow(title, hint, ctrl) { return '<div class="pg-trow"><span class="pg-trow-text"><span class="t-strong">' + T(title) + '</span><span class="t-small sec">' + hint + '</span></span>' + ctrl + '</div>'; }
    function hsel(id, a, z, cur, label) { var o = ''; for (var h = a; h <= z; h++) o += '<option value="' + h + '"' + (h === cur ? ' selected' : '') + '>' + hh(h) + '</option>'; return '<span class="select select-sm"><select id="' + id + '" aria-label="' + esc(T.text(label)) + '">' + o + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span>'; }
    function nin(id, v, max, label) { return '<span class="input input-sm"><input id="' + id + '" type="number" inputmode="numeric" min="1" max="' + max + '" value="' + v + '" aria-label="' + esc(T.text(label)) + '"></span>'; }
    function fld(label, ctrl, hint, eid) { return '<div class="field"><span class="field-label">' + T(label) + '</span><span class="inline-input">' + ctrl + '</span><span class="field-hint">' + hint + '</span><span class="field-error" id="' + eid + '" hidden></span></div>'; }
    var lock = trow('Cek izin promo', T('Selalu aktif. Izin dicek lagi tepat sebelum setiap pesan.'), tg('o', 'Cek izin promo', true));
    var body = wa ? '<div class="stack" style="--gap:16px"><div class="pg-trow-box">' + trow('Jam tenang', T('Pesan pada jam ini menunggu sampai jam tenang selesai.'), tg('q', 'Jam tenang')) + '</div>' +
      fld('Waktu jam tenang', hsel('gqF', 19, 23, g.qFrom, 'Mulai') + '<span class="sec">' + T('sampai') + '</span>' + hsel('gqT', 5, 9, g.qTo, 'Selesai') + '<span class="sec">WIB</span>', T('Berlaku juga untuk email bila jam tenang email aktif.'), 'gqE') +
      fld('Jeda antarpesan', nin('gMin', g.gMin, 120, 'Paling cepat') + '<span class="sec">' + T('sampai') + '</span>' + nin('gMax', g.gMax, 120, 'Paling lama') + '<span class="sec">' + T('detik') + '</span>', T('Acak di antara dua angka ini, untuk setiap nomor.'), 'gGE') +
      fld('Batas harian per nomor', nin('gCap', g.cap, WA_LIMIT, 'Batas harian per nomor') + '<span class="sec">' + T('pesan') + '</span>', T('Maksimal {n}, batas Meta 24 jam nomor ini.', { n: P.num(WA_LIMIT) }), 'gCE') +
      '<div class="pg-trow-box">' + trow('Pemanasan nomor baru', T('Mulai {a} pesan per hari, naik ke batas harian dalam {d} hari.', { a: WARM0, d: WARM_D }), tg('warm', 'Pemanasan nomor baru')) +
      trow('Jeda otomatis', T('Nomor berhenti bila kualitas turun ke rendah atau {n} pesan gagal berturut-turut. Kamu yang melanjutkan.', { n: FAIL_MAX }), tg('auto', 'Jeda otomatis')) + lock + '</div></div>'
      : '<div class="stack" style="--gap:16px"><div class="pg-trow-box">' + trow('Jam tenang', T('{a} sampai {b} WIB, sama dengan WhatsApp.', { a: hh(g.qFrom), b: hh(g.qTo) }), tg('q', 'Jam tenang')) + '</div>' +
      fld('Batas harian per alamat', nin('gECap', g.eCap, E_MAX, 'Batas harian per alamat') + '<span class="sec">' + T('email') + '</span>', T('Maksimal {n} per alamat pengirim.', { n: P.num(E_MAX) }), 'gEE') + '<div class="pg-trow-box">' + lock + '</div></div>';
    var md = P.modal({ title: T.text('Pengaman kirim'), desc: T('Untuk {b}. Berlaku untuk campaign berikutnya.', { b: esc(P.BRAND.name) }), width: 520, body: body,
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="gGo">' + T('Simpan') + '</button>' });
    md.el.addEventListener('click', function (e) { var b = e.target.closest('[data-gt]'); if (!b) return; var v = !b.classList.contains('is-on'); b.classList.toggle('is-on', v); b.setAttribute('aria-checked', String(v)); });
    function val(id) { var i = md.el.querySelector('#' + id); return i ? parseInt(i.value, 10) : NaN; }
    function isOn(id) { var b = md.el.querySelector('[data-gt="' + id + '"]'); return !!(b && b.classList.contains('is-on')); }
    function bad(eid, inp, m) { var e = md.el.querySelector('#' + eid); e.textContent = m; e.hidden = false; var i = md.el.querySelector('#' + inp); i.setAttribute('aria-invalid', 'true'); i.focus(); return true; }
    md.el.querySelector('#gGo').onclick = function () {
      md.el.querySelectorAll('.field-error').forEach(function (e) { e.hidden = true; }); md.el.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); });
      if (wa) {
        var a = val('gMin'), z = val('gMax'), cap = val('gCap');
        if (!(a >= 3 && z <= 120 && a <= z) && bad('gGE', 'gMin', T.text('Isi 3 sampai 120 detik. Angka pertama tidak boleh lebih besar.'))) return;
        if (!(cap >= 1 && cap <= WA_LIMIT) && bad('gCE', 'gCap', T.text('Isi 1 sampai {n}. Batas Meta nomor ini {n} per 24 jam.', { n: P.num(WA_LIMIT) }))) return;
        g.qOn = isOn('q'); g.qFrom = val('gqF'); g.qTo = val('gqT'); g.gMin = a; g.gMax = z; g.cap = cap; g.warm = isOn('warm'); g.auto = isOn('auto');
      } else {
        var ec = val('gECap');
        if (!(ec >= 1 && ec <= E_MAX) && bad('gEE', 'gECap', T.text('Isi 1 sampai {n}.', { n: P.num(E_MAX) }))) return;
        g.eqOn = isOn('q'); g.eCap = ec;
      }
      P.addAudit(me().name, 'Mengubah pengaman kirim {c}', { c: wa ? 'WhatsApp' : 'email' }); P.save(); md.close(); render(); P.toast(T('Pengaman kirim disimpan'), 'shield-check');
    };
  };

  /* ── WhatsApp (Cloud API, Providea Loyalty's own number) ── */
  var WA_USED = 318, WA_LIMIT = 2000;
  PAGES.whatsapp = function () {
    var W = window.PLWA, b = P.BRAND, pct = WA_USED / WA_LIMIT * 100;
    function cost(label, hint, val, unit) { return '<div class="lv-row"><span class="lv-label">' + label + '<span class="lv-hint">' + hint + '</span></span><span class="lv-value num">' + val + (unit ? '<span class="unit-pill">' + unit + '</span>' : '') + '</span></div>'; }
    var sender = '<div class="lv-list">' + sndPanel('wa') +
      '<div class="lv-row"><span class="lv-label">' + T('Kualitas pesan') + '</span><span class="lv-value"><span class="tag tag-success tag-sm">' + T('Tinggi') + '</span></span></div>' +
      '<div class="lv-row"><span class="lv-label">' + T('Nama di isi pesan') + '</span><span class="lv-value">' + esc(b.name) + '</span></div></div>';
    var limit = stat(P.num(WA_LIMIT), T('per 24 jam'), T('Batas kirim pesan template')) +
      '<div class="pbar mt-16"><span style="width:' + pct.toFixed(1) + '%"></span></div>' +
      '<div class="wa-limit-row mt-8"><span class="sec">' + T('Terpakai hari ini') + '</span><span class="num t-strong">' + P.num(WA_USED) + ' / ' + P.num(WA_LIMIT) + '</span></div>' +
      '<div class="wa-limit-row mt-8"><span class="sec">' + T('Sisa') + '</span><span class="num">' + P.num(WA_LIMIT - WA_USED) + '</span></div>' +
      '<p class="t-small muted mt-12">' + T('Dihitung dari jumlah penerima pesan template dalam 24 jam. Angka contoh.') + '</p>';
    var costs = '<div class="lv-list wa-cost">' + cost('Utility', T('Undangan daftar, notifikasi poin'), T('Berbayar')) + cost('Authentication', T('Kode untuk masuk'), T('Berbayar')) + cost('Marketing', T('Promo campaign'), T('Berbayar')) +
      cost(T('Balasan untuk pesan member'), T('dalam 24 jam'), T('Gratis')) + '</div>' +
      '<p class="t-small muted mt-12">' + T('Pesan berbayar ditagih sesuai pemakaian. Tarifnya dibahas saat penawaran.') + '</p>';
    var TPL = [
      ['Undangan daftar', 'Utility', T('Lengkapi pendaftaran member Kamtono')],
      ['Kode untuk masuk', 'Authentication', T('{c} adalah kode verifikasi kamu. Demi keamanan, jangan bagikan kode ini.', { c: W.code }) + ' ' + T('Berlaku 10 menit.')],
      ['Notifikasi poin', 'Utility', T('Poin bertambah {n}. Saldo kamu {s} poin.', { n: 4, s: 190 })],
      ['Promo campaign', 'Marketing', T('Dibuat dari menu Campaign, satu template per campaign.'), 1]
    ];
    var tpl = '<div class="dtable-wrap"><table class="dtable wa-tpl"><thead><tr><th>' + T('Template') + '</th><th>' + T('Kategori') + '</th><th class="hide-m">' + T('Contoh isi') + '</th><th>' + T('Status') + '</th></tr></thead><tbody>' +
      TPL.map(function (t) { var ex = esc(t[2]); return '<tr><td class="t-strong">' + T(t[0]) + '</td><td><span class="tag tag-outline tag-sm">' + t[1] + '</span></td><td class="hide-m"><span class="wa-ex" title="' + ex + '">' + ex + '</span></td><td>' + (t[3] ? '<span class="tag tag-info tag-sm">' + T('Per campaign') + '</span>' : '<span class="tag tag-success tag-sm">' + T('Disetujui') + '</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    var FLOWS = [
      ['user-plus', 'Daftar via WhatsApp', T('Member mengirim {kw}. Tanpa OTP.', { kw: W.kwJoin() }), T('Gratis'), 'anggota.html#/wa'],
      ['send', 'Undangan dari kasir', T('Kasir mengetik nomor, pelanggan setuju. Template utility.'), T('Berbayar'), 'kasir.html'],
      ['login', 'Masuk lewat WhatsApp', T('Member mengirim kode {kw}.', { kw: W.kwLogin() }), T('Gratis'), 'anggota.html#/masuk'],
      ['message-2', 'Kode OTP', T('Cara kedua untuk masuk. Template authentication.'), T('Berbayar'), 'anggota.html#/masuk']
    ];
    var flows = FLOWS.map(function (f) { return '<div class="wa-flow"><span class="int-ic">' + ic(f[0], 18) + '</span><span class="wa-flow-main"><a class="t-strong link-quiet" href="' + f[4] + '">' + T(f[1]) + '</a><span class="t-small sec">' + esc(f[2]) + '</span></span><span class="wa-flow-val">' + f[3] + '</span></div>'; }).join('') +
      '<p class="t-small muted mt-8">' + T('Pesan berbayar ditagih sesuai pemakaian.') + '</p>';
    tpl += '<p class="t-small muted mt-12">' + T('Isi pesan memakai nama brand dan data member. Contoh di atas memakai data contoh.') + '</p>';
    return pageHead(T('WhatsApp'), T('Pesan ke member dikirim lewat WhatsApp Cloud API resmi, dari nomor yang terhubung ke brand ini.'), btn(T('Kirim pesan tes'), 'send', 'data-act="waTest"')) +
      '<div class="dash-3 eq-row">' + npanel(T('Pengirim'), 'brand-whatsapp', sender, sndAddBtn('wa'), '', sndList('wa').length) + npanel(T('Batas kirim harian'), 'gauge', limit) + npanel(T('Jenis pesan'), 'cash', costs) + '</div>' +
      '<div class="dash-2 eq-row mt-16">' + npanel(T('Pengaman kirim'), 'shield-check', gSet('wa'), gEditBtn('wa')) + npanel(T('Nomor hari ini'), 'gauge', gToday('wa'), '', '', sndList('wa').filter(function (x) { return x.st === 'ok'; }).length) + '</div>' +
      '<div class="dash-2 eq-row mt-16">' + npanel(T('Template pesan'), 'template', tpl, '<span class="t-small sec">' + T('Disetujui WhatsApp sebelum dipakai') + '</span>', '', TPL.length) + npanel(T('Alur member lewat WhatsApp'), 'route', flows) + '</div>' +
      '<div class="npanel mt-16"><div class="npanel-body pad-md"><div class="wa-next"><span class="int-ic">' + ic('building-store', 18) + '</span><span class="stack grow" style="--gap:4px"><span class="t-strong">' + T('Nomor WhatsApp milik brand sendiri') + '</span>' +
      '<span class="t-small sec">' + T('Tambah nomor {b} di panel Pengirim dan pilih satu sebagai utama. Nomor Providea Loyalty tetap tersedia sebagai cadangan.', { b: b.name }) + '</span></span></div></div></div>';
  };
  ACT.waTest = function () { P.toast(T('Pesan tes terkirim ke WhatsApp pemilik (demo)'), 'brand-whatsapp'); };

  /* ── Email (2 Dec 2026, Thomas): sent from the Providea domain with the brand name as sender, included in the plan ── */
  var EM_DOMAIN = 'mail.providea.com.au';
  function emAddr() { return sndDef('email').addr; }
  function emReplyTo() { var x = P.S.emReply; return x && typeof x === 'object' && x[P.brand()] ? String(x[P.brand()]) : ''; }
  /* [key, name, kind, sample subject, sample body]; promo emails go only to members who allow promo email */
  function emTpls() {
    var b = P.BRAND.name, W = window.PLWA, rina = P.member('m-rina'), pts = rina ? rina.points : 186;
    return [
      ['kode', 'Kode untuk masuk', 'tx', T.text('Kode masuk {b}: {c}', { b: b, c: W ? W.code : '482913' }), T.text('Pakai kode ini untuk masuk ke halaman member. Kode berlaku 10 menit. Jangan bagikan kode ini.')],
      ['poin', 'Poin masuk', 'tx', T.text('Poin kamu bertambah {n}', { n: 4 }), T.text('Terima kasih sudah belanja di {b}. Poin bertambah {n}. Saldo kamu sekarang {s} poin.', { b: b, n: 4, s: P.num(pts) })],
      ['hangus', 'Pengingat poin hangus', 'tx', T.text('{n} poin akan hangus dalam 14 hari', { n: 40 }), T.text('Pakai poin sebelum {d}. Poin bisa jadi potongan harga di kasir.', { d: P.fdate(Date.now() + 14 * P.DAY) })],
      ['ultah', 'Voucher ulang tahun', 'promo', T.text('Selamat ulang tahun, {n}', { n: 'Rina' }), T.text('Ada voucher ulang tahun untukmu dari {b}. Tunjukkan voucher di kasir bulan ini.', { b: b })],
      ['campaign', 'Campaign', 'promo', T.text('Subjek mengikuti campaign'), T.text('Isi email dibuat di menu Campaign. Satu email untuk setiap campaign.')]
    ];
  }
  PAGES.email = function () {
    var b = P.BRAND, addr = emAddr(), reply = emReplyTo(), n30 = Math.round(total() * CONS.email * 1.8), open = Math.round(n30 * 0.46);
    function lv(label, val, hint) { return '<div class="lv-row"><span class="lv-label">' + label + (hint ? '<span class="lv-hint">' + hint + '</span>' : '') + '</span><span class="lv-value">' + val + '</span></div>'; }
    var ok = '<span class="tag tag-success tag-sm">' + ic('check', 12) + T('Terverifikasi') + '</span>';
    var sender = '<div class="lv-list em-list">' + sndPanel('email') + lv(T('Nama pengirim'), esc(b.name)) +
      lv(T('Balas ke'), (reply ? '<span class="ellip" title="' + esc(reply) + '">' + esc(reply) + '</span>' : none()) + '<button type="button" class="link t-small" data-act="emReply">' + T('Ubah') + '</button>') + '</div>';
    var dd = sndDef('email'), dom = String(dd.addr).split('@')[1] || EM_DOMAIN;
    var domain = '<div class="lv-list em-list">' + lv(T('Domain pengirim'), '<span class="ellip" title="' + esc(dom) + '">' + esc(dom) + '</span>') + lv('SPF', ok) + lv('DKIM', ok) +
      lv(T('Status'), '<span class="tag tag-success tag-sm"><span class="tag-dot"></span>' + T('Aktif') + '</span>') + '</div>' +
      '<p class="t-small muted mt-12">' + (dd.sys ? T('Domain diatur oleh Providea. Brand tidak perlu mengubah DNS.') : T('Domain milik brand. Catatan SPF dan DKIM sudah dicek.')) + '</p>';
    var stats = stat(P.num(n30), T('email'), T('Terkirim 30 hari terakhir')) +
      '<div class="lv-list em-list mt-12">' + lv(T('Dibuka'), '<span class="num">' + P.num(open) + ' · 46%</span>') + lv(T('Biaya'), T('Termasuk paket')) + '</div>' +
      '<p class="t-small muted mt-12">' + T('Angka contoh.') + '</p>';
    var TPL = emTpls();
    var tpl = '<div class="dtable-wrap"><table class="dtable em-tpl"><thead><tr><th>' + T('Template') + '</th><th class="hide-m">' + T('Jenis') + '</th><th class="hide-m">' + T('Contoh subjek') + '</th><th class="al-right"><span class="sr-only">' + T('Aksi') + '</span></th></tr></thead><tbody>' +
      TPL.map(function (t) { var kind = t[2] === 'promo' ? T('Email promo') : T('Email transaksi'); return '<tr><td><span class="mh-cell"><span class="t-strong ellip" title="' + esc(T.text(t[1])) + '">' + T(t[1]) + '</span><span class="t-small sec only-mobile">' + kind + '</span></span></td><td class="hide-m"><span class="tag tag-outline tag-sm">' + kind + '</span></td><td class="hide-m"><span class="wa-ex" title="' + esc(t[3]) + '">' + esc(t[3]) + '</span></td>' +
        '<td class="al-right"><button type="button" class="btn btn-ghost btn-sm" data-act="emPrev" data-k="' + t[0] + '" aria-label="' + esc(T.text('Lihat contoh {t}', { t: T.text(t[1]) })) + '">' + ic('eye', 16) + '<span class="btn-label">' + T('Lihat') + '</span></button></td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="t-small muted mt-12">' + T('Isi email memakai nama brand dan data member. Contoh di atas memakai data contoh.') + '</p>';
    var rules = '<div class="lv-list em-list em-cost">' + lv(T('Email transaksi'), T('Termasuk paket'), T('Kode masuk, poin, pengingat')) + lv(T('Email promo'), T('Termasuk paket'), T('Campaign, voucher ulang tahun')) + '</div>' +
      '<ul class="em-rules">' + ['Email promo hanya dikirim ke member yang mengizinkan.', 'Setiap email promo punya tautan berhenti berlangganan.', 'Maksimal 2 promo per member per minggu.'].map(function (x) { return '<li>' + ic('check', 16) + '<span>' + T(x) + '</span></li>'; }).join('') + '</ul>';
    return pageHead(T('Email'), T('Email ke member dikirim dari alamat yang terhubung ke brand ini, dengan nama brand sebagai pengirim.'), btn(T('Kirim email tes'), 'send', 'data-act="emTest"')) +
      '<div class="dash-3 eq-row">' + npanel(T('Pengirim'), 'mail', sender, sndAddBtn('email'), '', sndList('email').length) + npanel(T('Status domain'), 'shield-check', domain) + npanel(T('30 hari terakhir'), 'chart-bar', stats) + '</div>' +
      '<div class="dash-2 eq-row mt-16">' + npanel(T('Template email'), 'template', tpl, '', '', TPL.length) + npanel(T('Biaya dan aturan kirim'), 'cash', rules) + '</div>' +
      '<div class="dash-2 eq-row mt-16">' + npanel(T('Pengaman kirim'), 'shield-check', gSet('email'), gEditBtn('email')) + npanel(T('Alamat hari ini'), 'gauge', gToday('email'), '', '', sndList('email').filter(function (x) { return x.st === 'ok'; }).length) + '</div>';
  };
  ACT.emTest = function () { P.toast(T('Email tes terkirim ke email pemilik (demo)'), 'mail'); };
  ACT.emPrev = function (el) {
    var t = emTpls().filter(function (x) { return x[0] === el.getAttribute('data-k'); })[0]; if (!t) return;
    var promo = t[2] === 'promo', reply = emReplyTo();
    var md = P.modal({ title: T.text(t[1]), desc: T('Contoh email dengan data contoh.'), width: 520,
      body: '<div class="em-mock"><div class="em-from">' + bIcon(P.BRAND, 32) + '<span class="stack" style="--gap:0;min-width:0"><span class="t-strong ellip">' + esc(P.BRAND.name) + '</span><span class="t-small sec ellip">' + esc(emAddr()) + '</span></span></div>' +
        (reply ? '<span class="t-small sec ellip">' + T('Balas ke: {e}', { e: esc(reply) }) + '</span>' : '') +
        '<b class="em-subj">' + esc(t[3]) + '</b><p class="sec">' + esc(t[4]) + '</p>' + (promo ? '<span class="btn btn-primary btn-sm" aria-hidden="true" style="align-self:flex-start">' + T('Lihat voucher') + '</span><span class="t-small muted">' + T('Berhenti berlangganan') + '</span>' : '') + '</div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Tutup') + '</button><button type="button" class="btn btn-secondary btn-soon" disabled aria-disabled="true">' + ic('hourglass', 16) + '<span class="btn-label">' + T('Segera hadir') + '</span></button>' });
    return md;
  };
  ACT.emReply = function () {
    var md = P.modal({ title: T('Alamat balasan'), desc: T('Balasan member untuk email dari {b} masuk ke alamat ini.', { b: esc(P.BRAND.name) }), width: 460,
      body: '<label class="field"><span class="field-label">' + T('Email') + '</span><span class="input"><input id="erIn" type="email" inputmode="email" autocomplete="email" placeholder="' + T('nama@example.com') + '" value="' + esc(emReplyTo()) + '"></span><span class="field-hint">' + T('Boleh dikosongkan. Tercatat di log audit.') + '</span><span class="field-error" id="erErr" hidden></span></label>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="erGo">' + T('Simpan') + '</button>' });
    var inp = md.el.querySelector('#erIn'), err = md.el.querySelector('#erErr');
    md.el.querySelector('#erGo').onclick = function () {
      var v = inp.value.trim();
      if (v && !P.emailOk(v)) { err.textContent = T.text('Format email belum benar. Contoh: nama@example.com.'); err.hidden = false; inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
      if (!P.S.emReply || typeof P.S.emReply !== 'object') P.S.emReply = {};
      P.S.emReply[P.brand()] = v;
      P.addAudit('Sinta Wirawan', v ? 'Mengubah alamat balasan email ke {m}' : 'Menghapus alamat balasan email', { m: v });
      P.save(); md.close(); render(); P.toast(T('Alamat balasan disimpan'), 'mail');
    };
    setTimeout(function () { inp.focus(); }, 60);
  };

  /* ── Laporan (2 Dec 2026, Thomas): six CSV reports for the owner. Sample numbers, the same as the summary board
     (js/board.js KD, OUT, TICKET), so both pages agree. p[period] = [new members, repeat rate %, transactions,
     member transactions, vouchers used]; out = [outlet, members, member visits in 30 days, member spend per visit] ── */
  var RPF = { '7': 0.24, '30': 1, '90': 2.9 }, RPL = { '7': '7 hari', '30': '30 hari', '90': '90 hari' }, rAll = false, R_ROWS = 6;
  var RPT = {
    kamtono: { vp: 28, ticket: 47800, p: { '7': [96, 41, 1150, 449, 74], '30': [400, 41, 4920, 1870, 312], '90': [1188, 38, 13640, 4910, 905] }, out: [['Cempaka', 0, 0, 47800]] },
    mendaya: { vp: 31, ticket: 118000, p: { '7': [296, 14, 3360, 1546, 320], '30': [1250, 36, 14400, 6336, 1380], '90': [4010, 52, 43200, 17712, 3960] },
      out: [['Kelapa Gading', 2140, 1450, 124000], ['Menteng', 1860, 1220, 121000], ['Kemang Raya', 1720, 1110, 116000], ['Tebet', 1510, 960, 113000], ['BSD', 1420, 900, 117000], ['Gading Serpong', 1150, 700, 109000]] },
    bobs: { vp: 44, ticket: 31500, p: { '7': [990, 31, 23200, 14384, 1140], '30': [4320, 57, 99540, 60720, 4860], '90': [16460, 72, 286000, 163020, 13900] },
      out: [['Tebet', 2110, 4580, 32000], ['Kemang', 1950, 4290, 33500], ['Bintaro', 1790, 4010, 31000], ['Margonda', 1720, 3800, 29500], ['Kelapa Gading', 1660, 4050, 32500], ['Alam Sutera', 1540, 3770, 31500], ['Cibubur', 1480, 3620, 30500], ['Rawamangun', 1430, 3500, 30000], ['Pluit', 1390, 3420, 32000], ['Grogol', 1350, 3330, 31000], ['Cikini', 1400, 3240, 33000], ['Pondok Indah', 1380, 3170, 34000], ['BSD', 1350, 3100, 31500], ['Gading Serpong', 1290, 2960, 30500], ['Sunter', 1230, 2810, 30000], ['Cempaka Putih', 1170, 2680, 29500], ['Pasar Minggu', 1100, 2510, 29000], ['Cinere', 1060, 1880, 30500]] }
  };
  var RPT_NAME = { member: 'Member', poin: 'Poin', voucher: 'Voucher', campaign: 'Campaign', outlet: 'Penjualan per outlet', tier: 'Member per tier' };
  function rptPer() { return RPF[period] ? period : '30'; }
  function rptOutlets(b, k) {
    var X = RPT[b] || RPT.kamtono, K = X.p[k];
    return X.out.map(function (o) {
      var visits = b === 'kamtono' ? K[3] : Math.round(o[2] * RPF[k]);
      return { name: o[0], members: b === 'kamtono' ? total() : o[1], visits: visits, avg: o[3], sales: visits * o[3] };
    }).sort(function (x, y) { return y.sales - x.sales; });
  }
  PAGES.laporan = function () {
    var b = P.brand(), X = RPT[b] || RPT.kamtono, k = rptPer(), K = X.p[k], R = P.S.rules || {}, pl = T(RPL[k]);
    var nm = K[0] + (b === 'kamtono' ? extraNew() : 0);
    var perTx = Math.min(R.capSale || 50, Math.max(1, Math.floor(X.ticket / Math.max(1, R.earnPer || 10000))) * 1.12), earn = Math.round(K[3] * perTx);
    var owed = DN().owed0 + P.S.members.reduce(function (a, m) { return a + (m.points || 0); }, 0);
    var since = Date.now() - +k * P.DAY, ks = P.S.campaigns.filter(function (c) { return c.at >= since && c.status !== 'scheduled' && c.status !== 'draft'; });
    var sent = 0, read = 0, cost = 0; ks.forEach(function (c) { sent += c.sent || 0; read += c.read || 0; cost += c.cost || 0; });
    var outs = rptOutlets(b, k), oSales = outs.reduce(function (a, o) { return a + o.sales; }, 0), oVisits = outs.reduce(function (a, o) { return a + o.visits; }, 0);
    var tiers = R.tiers || [], tc = DN().tiers || {}, up = 0; tiers.slice(1).forEach(function (t) { up += tc[t.id] || 0; });
    function row(label, val, hint) { return [T(label) + (hint ? '<span class="lv-hint">' + hint + '</span>' : ''), val]; }
    var REP = [
      ['member', 'users', 'Member baru, member aktif, dan repeat rate.', [row('Member baru', P.num(nm), pl), row('Member aktif 30 hari', P.num(DN().seg.active)), row('Repeat rate', K[1] + '%', pl)]],
      ['poin', 'coins', 'Poin diperoleh, dipakai, hangus, dan poin beredar.', [row('Diperoleh', P.num(earn)), row('Dipakai', P.num(Math.round(earn * 0.41))), row('Hangus', P.num(Math.round(earn * 0.06))), row('Poin beredar', P.num(owed), T('senilai {rp}', { rp: P.rp(owed * (R.pointValue || 500)) }))]],
      ['voucher', 'ticket', 'Voucher diterbitkan dan dipakai, per program voucher.', [row('Diterbitkan', P.num(Math.round(K[4] / (X.vp / 100)))), row('Dipakai', P.num(K[4])), row('Tingkat pakai', X.vp + '%')]],
      ['campaign', 'speakerphone', 'Pesan terkirim, dibaca, dan biaya per campaign.', [row('Campaign dikirim', P.num(ks.length)), row('Terkirim', P.num(sent)), row('Dibaca', P.num(read)), row('Biaya', cost ? P.rp(cost) : T('Gratis'))]],
      ['outlet', 'building-store', 'Penjualan member per outlet.', [row('Jumlah outlet', P.num(outs.length)), row('Kunjungan member', P.num(oVisits)), row('Penjualan member', P.rp(oSales))]],
      ['tier', 'crown', 'Jumlah member per tier.', tiers.map(function (t, i) { return [P.tierTag(t, true), P.num(i ? tc[t.id] || 0 : Math.max(0, total() - up))]; })]
    ];
    var seg = '<div class="tabs-segmented tabs-sm" role="group" aria-label="' + T('Periode') + '">' + ['7', '30', '90'].map(function (v) { return '<button type="button" class="tab' + (k === v ? ' is-active' : '') + '" aria-pressed="' + (k === v) + '" data-act="period" data-v="' + v + '">' + T(RPL[v]) + '</button>'; }).join('') + '</div>';
    var cards = REP.map(function (x) {
      return npanel(T(RPT_NAME[x[0]]), x[1], '<p class="t-small sec rpt-desc">' + T(x[2]) + '</p><div class="lv-list rpt-nums">' + x[3].map(function (r) { return '<div class="lv-row"><span class="lv-label">' + r[0] + '</span><span class="lv-value num">' + r[1] + '</span></div>'; }).join('') + '</div>',
        '<button type="button" class="btn btn-secondary btn-sm" data-act="report" data-k="' + x[0] + '" aria-label="' + esc(T.text('Unduh CSV {r}', { r: T.text(RPT_NAME[x[0]]) })) + '">' + ic('file-download', 16) + '<span class="btn-label">' + T('Unduh CSV') + '</span></button>', 'rpt-card');
    }).join('');
    var many = outs.length > R_ROWS && !rAll, list = many ? outs.slice(0, R_ROWS) : outs;
    var otable = '<div class="dtable-wrap"><table class="dtable rpt-out"><thead><tr><th>' + T('Outlet') + '</th><th class="al-right hide-m">' + T('Member') + '</th><th class="al-right hide-m">' + T('Kunjungan member') + '</th><th class="al-right hide-m">' + T('Belanja per kunjungan') + '</th><th class="al-right">' + T('Penjualan member') + '</th></tr></thead><tbody>' +
      list.map(function (o) { return '<tr><td><span class="mh-cell"><span class="t-strong ellip" title="' + esc(o.name) + '">' + esc(o.name) + '</span><span class="t-small sec num only-mobile">' + T('{n} kunjungan', { n: P.num(o.visits) }) + '</span></span></td><td class="al-right num hide-m">' + P.num(o.members) + '</td><td class="al-right num hide-m">' + P.num(o.visits) + '</td><td class="al-right num hide-m">' + P.rp(o.avg) + '</td><td class="al-right num">' + P.rp(o.sales) + '</td></tr>'; }).join('') +
      (outs.length > 1 ? '<tr class="rpt-total"><td><span class="mh-cell"><span>' + T('Total') + '</span><span class="t-small sec num only-mobile">' + T('{n} kunjungan', { n: P.num(oVisits) }) + '</span></span></td><td class="al-right num hide-m"></td><td class="al-right num hide-m">' + P.num(oVisits) + '</td><td class="hide-m"></td><td class="al-right num">' + P.rp(oSales) + '</td></tr>' : '') + '</tbody></table></div>' +
      (many ? '<div class="mhist-more"><button type="button" class="btn btn-ghost btn-sm" data-act="rptAll">' + T('Tampilkan semua ({n})', { n: outs.length }) + '</button></div>' : '');
    return pageHead(T('Laporan'), T('Unduh angka program loyalty sebagai file CSV. Semua angka di sini data contoh.'), seg) +
      '<div class="rpt-grid eq-row">' + cards + '</div>' +
      '<section class="npanel mt-16"><header class="npanel-head"><span class="npanel-title">' + ic('building-store', 16) + T('Penjualan member per outlet') + '<span class="npanel-count num">' + outs.length + '</span></span><span class="npanel-action"><span class="tag tag-sm">' + pl + '</span></span></header><div class="npanel-body pad-none">' + otable + '</div></section>' +
      '<div class="info-note mt-16">' + ic('info-circle', 16) + '<span>' + T('File CSV memakai periode yang dipilih. Setiap unduhan tercatat di log audit dengan nama kamu.') + '</span></div>';
  };
  ACT.rptAll = function () { rAll = true; render(); };

  window.addEventListener('hashchange', function () { drawer = false; var par = navParent(route().page); if (par) sbOpen[par[0]] = true; render(); window.scrollTo(0, 0); });
  /* hook for page modules loaded after this file (js/dash-*.js): they may replace or add pages, then call render() */
  window.PLDash = { DN: DN, PAGES: PAGES, AFTER: AFTER, NAV: NAV, TITLES: TITLES, render: function () { render(); }, route: route, npanel: npanel, stat: stat, pageHead: pageHead, btn: btn, lbtn: lbtn, chCh: chCh, SEGS: SEGS, ROLES: ROLES, total: total, av: av, crumb: null };
  P.onLang = render;
  P.onBrand = function () { comp = null; wsOpen = false; render(); };
  P.onSync = function () { if (!document.querySelector('.overlay') && document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(document.activeElement.tagName) < 0) render(); };
  render();
})();
