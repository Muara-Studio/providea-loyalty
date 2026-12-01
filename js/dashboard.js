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
  var WA_RATE = 586.33, PPN = 0.11;
  /* sample numbers per brand (core.js brands[].dash); members and their history are the same people for every brand */
  function DN() { return P.BRAND.dash; }
  var period = '30', drawer = false, fTier = 'all', fSeg = 'all', fQ = '', draftRules = null;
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
  function extraNew() { return P.S.members.filter(function (m) { return m.id === 'm-new' || m.id.indexOf('m-k-') === 0; }).length; }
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

  function actRow(l) {
    var m = P.member(l.memberId); if (!m) return '';
    var who = '<a class="link-quiet" href="#/member/' + m.id + '">' + esc(m.name) + '</a>', t = '';
    if (l.kind === 'sale') t = l.void ? T('{m}: penjualan {rp} dibatalkan', { m: who, rp: P.rp(l.amount) }) : T('{m} belanja {rp}, dapat {n} poin', { m: who, rp: P.rp(l.amount), n: l.points });
    else if (l.kind === 'join') t = T('{m} jadi member', { m: who });
    else if (l.kind === 'tier') t = T('{m} naik ke {t}', { m: who, t: l.title });
    else if (l.kind === 'voucher') t = T('{m} memakai voucher {v}', { m: who, v: T(l.title) });
    else if (l.kind === 'redeem') t = T('{m} menukar {n} poin', { m: who, n: Math.abs(l.points) });
    else if (l.kind === 'pay') t = T('{m} bayar pakai {n} poin', { m: who, n: Math.abs(l.points) });
    return '<div class="tl-item tl-signed"><span class="tl-mark"></span><span class="tl-main"><span class="tl-title" style="font-weight:400">' + t + '</span><span class="tl-sub">' + P.ago(l.at) + (l.outlet ? ' · ' + l.outlet : '') + '</span></span></div>';
  }
  ACT.period = function (el) { period = el.dataset.v; render(); };
  /* one report of the Laporan page (data-k), or the six key numbers; the download is recorded in the audit log */
  ACT.report = function (el) {
    var k = el && el.getAttribute && el.getAttribute('data-k'), per = RPF[period] ? period : '30';
    if (!k || !RPT_NAME[k]) { P.toast(T('Laporan 6 angka diunduh sebagai CSV (demo)'), 'download'); return; }
    P.addAudit('Sinta Wirawan', 'Mengunduh laporan {rpt} ({per})', { rpt: k, per: per }); P.save();
    P.toast(T.text('{r}: CSV {p} diunduh (demo)', { r: T.text(RPT_NAME[k]), p: T.text(RPL[per]) }), 'file-download');
  };

  /* ── Member list ── */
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
        return '<tr class="is-clickable" data-act="openM" data-id="' + m.id + '"><td><span class="m-cell m-cell-plain"><span class="m-cell-text"><span class="t-strong ellip" title="' + esc(m.name) + '">' + esc(m.name) + '</span><span class="t-small sec num">' + (P.maskPhone(m.phone) || esc(m.email)) + '</span></span></span></td><td class="m-tier">' + P.tierTag(t, true) + (m.override ? ' <span class="tag tag-outline tag-sm">' + T('manual') + '</span>' : '') + (m.pending ? ' <span class="tag tag-wa tag-sm">' + T('Diundang') + '</span>' : '') + '</td><td class="al-right num">' + P.num(m.points) + '</td><td class="al-right num hide-m">' + P.rp(m.spend) + '</td><td class="al-right num hide-m">' + m.visits + '</td><td class="hide-m">' + P.ago(m.last) + '</td><td class="hide-m hide-t">' + P.segTag(P.segOf(m)) + (P.isTop(m) ? ' <span class="tag tag-brand tag-sm">Top 10%</span>' : '') + '</td><td class="hide-m hide-t"><span class="row" style="--gap:6px">' + (m.promoWa ? '<span class="ch ch-wa">' + ic('brand-whatsapp', 12) + 'WA</span>' : '') + (m.promoEmail ? '<span class="ch ch-email">' + ic('mail', 12) + T('Email') + '</span>' : '') + (!m.promoWa && !m.promoEmail ? '<span class="t-small muted">' + T('Tidak') + '</span>' : '') + '</span></td></tr>';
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
  var HOW = { join: 'Disetujui pelanggan saat daftar · {d}', 'import': 'Diimpor dari data lama · {d}', request: 'Disetujui pelanggan lewat tautan izin · {d}', self: 'Dinyalakan pelanggan di halaman member · {d}', selfOff: 'Dimatikan pelanggan di halaman member · {d}', staff: 'Dimatikan oleh {by} · {d}', stop: 'Pelanggan membalas BERHENTI · {d}', decline: 'Pelanggan menolak permintaan izin · {d}' };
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
      '<header class="page-head mh"><div class="page-head-text"><h1 class="t-h1 mh-name"><span class="mh-title" title="' + esc(m.name) + '">' + esc(m.name) + '</span>' + P.segTag(P.segOf(m)) + (m.pending ? '<span class="tag tag-wa tag-sm">' + T('Diundang') + '</span>' : '') + '</h1>' +
      '</div>' +
      '<div class="page-head-actions">' + btn(T('Ubah tier'), 'crown', 'data-act="tierOv" data-id="' + m.id + '"') + '<a class="btn btn-ghost mh-phone" href="anggota.html#/home" title="' + esc(T.text('Lihat di HP member')) + '">' + ic('device-mobile', 18) + '<span class="btn-label"><span class="only-desktop">' + T('Lihat di HP member') + '</span><span class="only-mobile">' + T('Lihat di HP') + '</span></span></a></div></header>';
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
        hint = !has ? (ch === 'wa' ? T('Belum ada nomor WhatsApp') : T('Belum ada email')) : last && !last.on ? T(last.how === 'staff' ? HOW.staff : last.how === 'stop' ? HOW.stop : last.how === 'decline' ? HOW.decline : HOW.selfOff, { d: P.fdate(last.at), by: esc(last.by || '') }) : T('Belum pernah diberikan');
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
  ACT.tierOv = function (el) {
    var m = P.member(el.dataset.id), cur = m.override || '';
    var md = P.modal({ title: T.text('Ubah tier {n}', { n: m.name }), desc: T('Tier otomatis sekarang: {t}. Perubahan manual wajib pakai alasan dan tercatat di log audit.', { t: (function () { var o = m.override; m.override = null; var t = P.tierOf(m).name; m.override = o; return t; })() }), width: 500,
      body: '<div class="stack" style="--gap:14px"><label class="field"><span class="field-label">' + T('Tier') + '</span><span class="select"><select id="tov"><option value="">' + T('Generate dari poin') + '</option>' + P.S.rules.tiers.map(function (t) { return '<option value="' + t.id + '"' + (cur === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        '<label class="field"><span class="field-label">' + T('Alasan') + ' <span class="field-req">*</span></span><textarea class="textarea" id="twhy" placeholder="' + T('Contoh: kompensasi keluhan pesanan 2 Nov') + '"></textarea></label></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="tgo" disabled>' + T('Simpan') + '</button>' });
    var why = md.el.querySelector('#twhy'), go = md.el.querySelector('#tgo');
    why.oninput = function () { go.disabled = why.value.trim().length < 4; };
    go.onclick = function () {
      var v = md.el.querySelector('#tov').value; m.override = v || null; m.overrideWhy = why.value.trim();
      P.addAudit('Sinta Wirawan', v ? 'Mengubah tier {m} ke {t} (alasan: {why})' : 'Mengembalikan tier {m} ke otomatis (alasan: {why})', { m: m.name, t: v || '', why: why.value.trim() }); P.save(); md.close(); render(); P.toast(T('Tier diperbarui. Kartu Wallet ikut berubah.'));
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
    md.el.querySelector('#coGo').onclick = function () { P.consentOff(m, ch, 'Sinta Wirawan', md.el.querySelector('#coWhy').value); P.save(); md.close(); render(); P.toast(T('Promo {c} dimatikan. Tercatat di log audit.', { c: nm }), 'bell-off'); };
  };
  /* the customer gets a consent link (email or WhatsApp utility message) and accepts it on the member phone */
  ACT.cReq = function (el) {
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
  ACT.addM = function () {
    var W = window.PLWA, st = { fname: '', lname: '', email: '', phone: '', gender: '', dob: '', line: '', city: '', prov: '', zip: '', tags: [], reqWa: true, reqEmail: true, cid: '' }, touched = {}, tried = false;
    var md = P.modal({ title: T('Tambah member'), desc: T('Untuk pelanggan yang tidak daftar lewat QR, WhatsApp, atau kasir. Poin hanya dari transaksi.'), width: 780, cls: 'addm' });
    function fld(k, label, ctrl, o) { o = o || {}; return '<' + (o.div ? 'div' : 'label') + ' class="field' + (o.cls ? ' ' + o.cls : '') + '" data-f="' + k + '"><span class="field-label">' + T(label) + (o.req ? ' <span class="field-req">*</span>' : '') + '</span>' + ctrl + (o.hint ? '<span class="field-hint">' + o.hint + '</span>' : '') + '<span class="field-error" hidden></span></' + (o.div ? 'div' : 'label') + '>'; }
    function inp(k, attrs, pre) { return '<span class="input">' + (pre || '') + '<input data-a="' + k + '" ' + (attrs || '') + ' value="' + esc(st[k]) + '"></span>'; }
    function sec(title, icon, body) { return '<section class="npanel addm-sec"><header class="npanel-head"><span class="npanel-title">' + ic(icon, 16) + T(title) + '</span></header><div class="npanel-body pad-md">' + body + '</div></section>'; }
    function ck(k, label, dis) { return '<label class="check' + (dis ? ' is-disabled' : '') + '" data-ck="' + k + '" style="align-items:flex-start"><input type="checkbox" data-a="' + k + '"' + (st[k] ? ' checked' : '') + (dis ? ' disabled' : '') + '><span class="check-box" style="margin-top:1px">' + ic('check', 14) + '</span><span class="check-label t-small">' + label + '</span></label>'; }
    var pfx = P.BRAND.prefix;
    var body = sec('Informasi umum', 'user', '<div class="grid cols-2" style="--gap:14px">' +
        fld('fname', 'Nama depan', inp('fname', 'autocomplete="given-name"'), { req: 1 }) + fld('lname', 'Nama belakang', inp('lname', 'autocomplete="family-name"')) +
        fld('email', 'Email', inp('email', 'type="email" inputmode="email" autocomplete="email" placeholder="' + T('nama@example.com') + '"')) +
        fld('phone', 'Nomor HP (WhatsApp)', inp('phone', 'inputmode="tel" autocomplete="tel-national" placeholder="812-3456-7890"', '<span class="input-suffix">+62</span>'), { hint: T('Isi nomor HP atau email, minimal satu.') }) +
        fld('gender', 'Jenis kelamin', '<span class="select"><select data-a="gender"><option value="">' + T('Pilih') + '</option>' + ['f', 'm', 'x'].map(function (g) { return '<option value="' + g + '">' + T(GENDER[g]) + '</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span>') +
        fld('dob', 'Tanggal lahir', inp('dob', 'type="date"'), { hint: T('Untuk hadiah ulang tahun.') }) + '</div>') +
      sec('Alamat', 'map-pin', '<div class="grid cols-2" style="--gap:14px">' + fld('line', 'Alamat', inp('line', 'autocomplete="street-address"'), { cls: 'span-2' }) +
        fld('city', 'Kota', inp('city', 'autocomplete="address-level2"')) + fld('prov', 'Provinsi', inp('prov', 'autocomplete="address-level1" placeholder="DKI Jakarta"')) + fld('zip', 'Kode pos', inp('zip', 'inputmode="numeric" maxlength="5" autocomplete="postal-code"')) + '</div>') +
      sec('Lainnya', 'adjustments', '<div class="stack" style="--gap:16px">' +
        fld('tags', 'Tag', '<div class="tagin" data-tagin></div><div class="tagin-sug" data-tagsug></div>', { div: 1, req: 1, hint: T('Minimal satu tag, untuk mengelompokkan member.') }) +
        '<div class="field" data-f="consent"><span class="field-label">' + T('Izin promo') + '</span><div class="stack" style="--gap:8px" data-cks></div><span class="field-hint">' + T('Izin milik pelanggan. Setelah disimpan, pelanggan menerima tautan dan menyetujuinya sendiri.') + '</span></div>' +
        '<div class="grid cols-2" style="--gap:14px">' + fld('pts', 'Poin', '<span class="input is-ro"><input value="0" readonly aria-readonly="true" tabindex="-1"><span class="input-suffix">' + T('poin') + '</span></span>', { div: 1, hint: T('Poin hanya dari transaksi.') }) +
          fld('cid', 'ID pelanggan (boleh dikosongkan)', '<span class="row" style="--gap:8px;flex-wrap:nowrap">' + inp('cid', 'autocomplete="off" placeholder="' + pfx + '-000123"').replace('class="input"', 'class="input grow"') + '<button type="button" class="btn btn-secondary" data-gen>' + ic('wand', 16) + '<span class="btn-label">' + T('Generate') + '</span></button></span>', { div: 1, hint: T('Setiap member juga punya GUID, terlihat di Detail teknis.') }) + '</div></div>');
    md.set(body, '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="amGo">' + ic('user-plus', 18) + '<span class="btn-label">' + T('Simpan member') + '</span></button>');
    function phoneD() { return st.phone ? W.digits(st.phone) : ''; }
    function emailOk() { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(st.email.trim()); }
    function errs() {
      var e = {}, ph = phoneD(), today = new Date(); today.setHours(23, 59, 59, 0);
      if (!st.fname.trim()) e.fname = T('Isi nama depan.');
      if (st.email.trim() && !emailOk()) e.email = T('Format email belum benar. Contoh: nama@example.com.');
      if (st.phone.trim() && !W.phoneOk(st.phone)) e.phone = T('Nomor belum lengkap. Contoh: 812-3456-7890.');
      else if (ph && P.S.members.some(function (x) { return x.phone === ph; })) e.phone = T('Nomor ini sudah terdaftar atas nama {n}.', { n: P.S.members.filter(function (x) { return x.phone === ph; })[0].name });
      if (!st.phone.trim() && !st.email.trim()) e.phone = T('Isi nomor HP atau email.');
      if (st.dob && new Date(st.dob + 'T00:00:00') > today) e.dob = T('Tanggal lahir tidak boleh di masa depan.');
      if (st.zip && !/^\d{5}$/.test(st.zip)) e.zip = T('Kode pos 5 angka.');
      if (!st.tags.length) e.tags = T('Pilih minimal satu tag.');
      if (st.cid.trim()) { var c = P.vcodeIn(st.cid); if (!/^KMT-\d{6}$/.test(c)) e.cid = T('Format ID: {p}-000123.', { p: pfx }); else if (P.S.members.some(function (x) { return x.cid === c; })) e.cid = T('ID ini sudah dipakai {n}.', { n: P.S.members.filter(function (x) { return x.cid === c; })[0].name }); }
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
      var m = { id: id, name: name, fname: st.fname.trim(), lname: st.lname.trim(), phone: ph, email: em, spend: 0, points: 0, stamps: 0, visits: 0, joined: now, last: now, promoWa: false, promoEmail: false,
        bday: st.dob ? P.fdate(new Date(st.dob + 'T00:00:00').getTime(), true) : '', dob: st.dob, gender: st.gender, addr: addr, tags: st.tags.slice(), cid: st.cid.trim() ? P.vcodeIn(st.cid) : '',
        no: '2611-' + String(4000 + Math.floor(Math.random() * 5000)), wallet: '', guid: P.guid(), src: { k: 'manual', at: now, oi: 0, by: 'Sinta Wirawan' }, clog: [], creq: {}, wev: [], migr: null };
      P.S.members.unshift(m);
      P.S.vouchers.unshift({ id: P.uid('v-'), memberId: id, title: 'Gratis topping', src: 'Hadiah sambutan', code: P.code('WL' + Math.floor(Math.random() * 9)), at: now, exp: now + 30 * P.DAY, kind: 'free', value: 8000 });
      P.S.log.unshift({ id: P.uid('l'), kind: 'join', memberId: id, at: now, by: 'Ditambah manual: Sinta', outlet: 'Cempaka' });
      P.addAudit('Sinta Wirawan', 'Menambah member {m} secara manual', { m: name });
      if (st.reqWa && ph) P.consentRequest(m, 'wa', 'wa', 'Sinta Wirawan');
      if (st.reqEmail && em) P.consentRequest(m, 'email', 'email', 'Sinta Wirawan');
      P.save(); md.close(); location.hash = '#/member/' + id; P.toast(T.text('{n} ditambahkan sebagai member', { n: name }), 'user-plus');
    };
    setTimeout(function () { var f = md.el.querySelector('[data-a="fname"]'); if (f) f.focus(); }, 60);
  };

  /* ── Tier & points ── */
  PAGES.tier = function () {
    var R = draftRules || (draftRules = JSON.parse(JSON.stringify(P.S.rules)));
    var tc = DN().tiers, counts = {}, upper = 0;
    Object.keys(tc).forEach(function (k) { counts[k] = tc[k]; upper += tc[k]; }); counts.silver = total() - upper;
    var ex = +(draftRules.preview || 45000);
    function seg(id, cur, opts) { return '<div class="tabs-segmented tabs-sm">' + opts.map(function (o) { return '<button type="button" class="tab' + (cur === o[0] ? ' is-active' : '') + '" data-act="rule" data-k="' + id + '" data-v="' + o[0] + '">' + T(o[1]) + '</button>'; }).join('') + '</div>'; }
    function num(id, val, pre, suf) { return '<span class="inline-input">' + (pre ? '<span class="sec">' + pre + '</span>' : '') + '<span class="input input-sm"><input data-rule="' + id + '" type="number" value="' + val + '" min="0"></span>' + (suf ? '<span class="sec">' + suf + '</span>' : '') + '</span>'; }
    function row(label, hint, ctrl) { return '<div class="form-row"><span class="form-row-label"><span class="t-strong">' + label + '</span>' + (hint ? '<span class="t-small sec">' + hint + '</span>' : '') + '</span><div>' + ctrl + '</div></div>'; }
    var rp1 = R.payMode === 'rp1';
    return pageHead(T('Tier dan poin'), T('Aturan berlaku untuk transaksi berikutnya di semua outlet.'), btn(T('Kembalikan contoh awal'), 'arrow-back-up', 'data-act="rulesReset"', 'ghost') + btn(T('Simpan aturan'), 'device-floppy', 'data-act="rulesSave"', 'primary')) +
      '<div class="tier-cards' + (R.tiers.length > 3 ? ' is-4' : '') + '">' + R.tiers.map(function (t, i) {
        return '<div class="tier-card"><div class="row between">' + P.tierTag(t) + '<button type="button" class="btn btn-ghost btn-sm" data-act="tierEdit" data-i="' + i + '">' + ic('pencil', 16) + '<span class="btn-label">' + T('Ubah') + '</span></button></div>' +
          (P.tierMean(t) ? '<span class="tier-mean">' + esc(P.tierMean(t)) + '</span>' : '') +
          '<div class="stack" style="--gap:2px"><span class="t-small sec">' + T('Syarat') + '</span><span class="t-strong">' + (t.min ? T('Belanja {rp} dalam 12 bulan', { rp: P.rp(t.min) }) : T('Mulai dari pembelian pertama')) + '</span></div>' +
          '<div class="row between"><span class="t-small sec">' + T('Pengali poin') + '</span><span class="t-h3 num">' + P.dec(t.mult) + '×</span></div>' +
          '<ul>' + P.benefits(t).slice(1).map(function (b) { return '<li>' + ic('check', 16) + '<span>' + esc(b) + '</span></li>'; }).join('') + '</ul>' +
          '<div class="row between"><span class="t-small sec">' + T('Member') + '</span><span class="t-strong num">' + P.num(counts[t.id] || 0) + '</span></div></div>';
      }).join('') + '</div>' +
      '<div class="dash-2 mt-16">' + npanel(T('Aturan poin dan stempel'), 'adjustments', '<div class="form-rows">' +
        row(T('Jenis program'), T('Poin untuk tier, stempel untuk cup.'), seg('type', R.type, [['points', 'Poin'], ['stamps', 'Stempel'], ['both', 'Poin dan stempel']])) +
        row(T('Poin didapat'), T('Dikali pengali tier.'), num('earnPer', R.earnPer, T('1 poin per Rp'), T('belanja'))) +
        row(T('Batas per transaksi'), '', num('capSale', R.capSale, '', T('poin'))) +
        row(T('Batas harian per member'), T('Mencegah satu nomor dipakai banyak orang.'), num('capDay', R.capDay, '', T('poin'))) +
        row(T('Masa berlaku poin'), T('Pengingat lewat WhatsApp 14 hari sebelum hangus.'), seg('expiry', String(R.expiry), [['6', '6 bulan'], ['12', '12 bulan'], ['24', '24 bulan']])) +
        row(T('Periode tier'), T('Naik langsung. Turun hanya saat tinjauan.'), seg('period', R.period, [['rolling', '12 bulan berjalan'], ['year', 'Tahun kalender'], ['quarter', 'Kuartal']])) +
        row(T('Kartu stempel'), T('1 cup = 1 stempel.'), num('stampGoal', R.stampGoal, '', T('stempel = cup kecil gratis'))) +
        row(T('Hadiah ulang tahun'), T('Voucher di bulan ulang tahun.'), num('bday', R.bday, 'Rp', '')) + '</div>') +
        '<div class="stack" style="--gap:16px">' + npanel(T('Bayar pakai poin'), 'coins', '<div class="radio-cards" style="grid-template-columns:minmax(0,1fr)">' +
          '<button type="button" class="radio-card' + (!rp1 ? ' is-on' : '') + '" data-act="rule" data-k="payMode" data-v="voucher"><span class="radio-dot"></span><span class="stack" style="--gap:4px"><span class="t-strong">' + T('Poin jadi potongan rupiah') + '</span><span class="t-small sec">' + T('1 poin = {rp}. Member memakai poin di kasir atau menukarnya di katalog hadiah.', { rp: P.rp(R.pointValue) }) + '</span></span></button>' +
          '<button type="button" class="radio-card' + (rp1 ? ' is-on' : '') + '" data-act="rule" data-k="payMode" data-v="rp1"><span class="radio-dot"></span><span class="stack" style="--gap:4px"><span class="t-strong">' + T('1 poin = Rp1') + '</span><span class="t-small sec">' + T('Poin dihitung dari rupiah belanja, misalnya 5% belanja jadi poin. Angka poin terasa besar dan mudah dipahami.') + '</span></span></button></div>' +
          (rp1 ? '<div class="demo-note mt-12">' + ic('info-circle', 14) + '<span>' + T('Di demo ini hanya pratinjau. Mengganti cara ini mengubah saldo semua member, jadi perlu migrasi saldo.') + '</span></div>' : '<div class="mt-12">' + num('pointValue', R.pointValue, T('1 poin = Rp'), '') + '</div>')) +
        npanel(T('Pratinjau hitungan'), 'arrows-exchange', '<span class="inline-input"><span class="sec">' + T('Belanja') + ' Rp</span><span class="input input-sm"><input data-rule="preview" type="number" value="' + ex + '"></span></span><table class="dtable mt-12"><thead><tr><th>' + T('Tier') + '</th><th class="al-right">' + T('Poin') + '</th><th class="al-right">' + T('Nilai') + '</th><th class="al-right">' + T('Persen kembali') + '</th></tr></thead><tbody>' +
          R.tiers.map(function (t) { var pts = rp1 ? Math.round(ex * 0.05 * t.mult) : Math.min(R.capSale, Math.floor(Math.floor(ex / R.earnPer) * t.mult)), val = rp1 ? pts : pts * R.pointValue; return '<tr><td>' + P.tierTag(t, true) + '</td><td class="al-right num">' + P.num(pts) + '</td><td class="al-right num">' + P.rp(val) + '</td><td class="al-right num">' + (ex ? P.dec((val / ex * 100).toFixed(1)) : 0) + '%</td></tr>'; }).join('') + '</tbody></table>') + '</div></div>';
  };
  AFTER.tier = function () {
    document.querySelectorAll('[data-rule]').forEach(function (i) { i.onchange = function () { var k = i.dataset.rule, v = +i.value; if (k === 'preview') draftRules.preview = v; else draftRules[k] = Math.max(k === 'earnPer' || k === 'pointValue' ? 1 : 0, v); render(); }; });
  };
  ACT.rule = function (el) { var k = el.dataset.k, v = el.dataset.v; draftRules[k] = k === 'expiry' ? +v : v; render(); };
  ACT.rulesSave = function () {
    var d = JSON.parse(JSON.stringify(draftRules)); delete d.preview;
    if (d.payMode === 'rp1') { d.payMode = 'voucher'; P.toast(T('Disimpan. Cara "1 poin = Rp1" tetap pratinjau di demo.'), 'info-circle'); } else P.toast(T('Aturan disimpan. Berlaku untuk transaksi berikutnya.'));
    P.S.rules = d; P.addAudit('Sinta Wirawan', 'Mengubah aturan tier dan poin', {}); P.save(); draftRules = null; render();
  };
  ACT.rulesReset = function () { draftRules = P.rules0(); render(); P.toast(T('Contoh awal dimuat. Klik Simpan aturan untuk memakainya.'), 'info-circle'); };
  ACT.tierEdit = function (el) {
    var i = +el.dataset.i, t = draftRules.tiers[i];
    var md = P.modal({ title: T('Ubah tier {t}', { t: t.name }), width: 460,
      body: '<div class="stack" style="--gap:14px"><label class="field"><span class="field-label">' + T('Nama tier') + '</span><span class="input"><input id="tn" value="' + esc(t.name) + '"></span></label>' +
        (i ? '<label class="field"><span class="field-label">' + T('Syarat belanja dalam 12 bulan') + '</span><span class="input"><span class="input-suffix">Rp</span><input id="tm" type="number" value="' + t.min + '"></span></label>' : '<p class="t-small sec">' + T('Tier pertama mulai dari pembelian pertama.') + '</p>') +
        '<label class="field"><span class="field-label">' + T('Pengali poin') + '</span><span class="select"><select id="tx">' + [1, 1.2, 1.25, 1.35, 1.5, 2].map(function (x) { return '<option value="' + x + '"' + (t.mult === x ? ' selected' : '') + '>' + P.dec(x) + '×</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="tgo">' + T('Terapkan') + '</button>' });
    md.el.querySelector('#tgo').onclick = function () { t.name = md.el.querySelector('#tn').value.trim() || t.name; if (i) t.min = Math.max(1, +md.el.querySelector('#tm').value || t.min); t.mult = +md.el.querySelector('#tx').value; md.close(); render(); P.toast(T('Diterapkan ke draf. Klik Simpan aturan.'), 'info-circle'); };
  };

  /* ── Vouchers ── */
  PAGES.voucher = function () {
    var iss = 0, used = 0; P.S.vtpl.forEach(function (v) { iss += v.issued; used += v.used; });
    return pageHead(T('Voucher'), T('Setiap voucher sekali pakai, dengan QR dan kode unik per member.'), btn(T('Buat voucher'), 'plus', 'data-act="newV"', 'primary')) +
      '<div class="kpi-grid">' + npanel(T('Voucher aktif di member'), 'ticket', stat(P.num(iss - used), T('voucher'))) + npanel(T('Dipakai 30 hari'), 'circle-check', stat('312', T('voucher'), T('Rata-rata 10 per hari'))) + npanel(T('Tingkat pakai'), 'percentage', stat(Math.round(used / iss * 100) + '%', null, T('{a} dari {b} voucher yang dibagikan', { a: P.num(used), b: P.num(iss) }))) + '</div>' +
      '<div class="npanel mt-16"><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + T('Voucher') + '</th><th class="hide-m">' + T('Pemicu') + '</th><th>' + T('Untuk tier') + '</th><th class="al-right hide-m">' + T('Dibagikan') + '</th><th class="al-right hide-m">' + T('Dipakai') + '</th><th>' + T('Tingkat pakai') + '</th><th>' + T('Aktif') + '</th></tr></thead><tbody>' +
      P.S.vtpl.map(function (v) {
        var pct = v.issued ? Math.round(v.used / v.issued * 100) : 0;
        return '<tr><td class="t-strong">' + esc(T(v.name)) + '</td><td class="hide-m">' + esc(T(v.trigger)) + '</td><td>' + (v.tier === 'all' ? '<span class="tag tag-sm">' + T('Semua') + '</span>' : P.tierTag(P.tierById(v.tier), true)) + '</td><td class="al-right num hide-m">' + P.num(v.issued) + '</td><td class="al-right num hide-m">' + P.num(v.used) + '</td><td><span class="row" style="--gap:8px;min-width:120px"><span class="pbar grow" style="height:6px"><span style="width:' + pct + '%"></span></span><span class="num t-small">' + pct + '%</span></span></td>' +
          '<td><button type="button" class="toggle' + (v.on ? ' is-on' : '') + '" role="switch" aria-checked="' + v.on + '" aria-label="' + esc(T(v.name)) + '" data-act="vOn" data-id="' + v.id + '"><span class="toggle-track"><span class="toggle-thumb"></span></span></button></td></tr>';
      }).join('') + '</tbody></table></div></div></div>';
  };
  ACT.vOn = function (el) { var v = P.S.vtpl.filter(function (x) { return x.id === el.dataset.id; })[0]; v.on = !v.on; P.save(); render(); P.toast(v.on ? T('Voucher diaktifkan') : T('Voucher dihentikan. Voucher yang sudah dibagikan tetap berlaku.')); };
  ACT.newV = function () {
    var md = P.modal({ title: T('Buat voucher'), desc: T('Sekali pakai. Tiap member dapat QR dan kode sendiri.'), width: 560,
      body: '<div class="stack" style="--gap:14px"><label class="field"><span class="field-label">' + T('Nama voucher') + '</span><span class="input"><input id="nvn" value="' + T('Akhir pekan · gratis topping') + '"></span></label>' +
        '<div class="grid cols-2" style="--gap:12px"><label class="field"><span class="field-label">' + T('Jenis') + '</span><span class="select"><select id="nvk"><option value="free">' + T('Produk gratis') + '</option><option value="rp">' + T('Potongan rupiah') + '</option><option value="pct">' + T('Diskon persen') + '</option></select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        '<label class="field"><span class="field-label">' + T('Untuk tier') + '</span><span class="select"><select id="nvt"><option value="all">' + T('Semua tier') + '</option>' + P.S.rules.tiers.slice(1).map(function (t) { return '<option value="' + t.id + '">' + T('{t} ke atas', { t: esc(t.name) }) + '</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        '<label class="field"><span class="field-label">' + T('Pemicu') + '</span><span class="select"><select id="nvg"><option>' + T('Campaign') + '</option><option>' + T('Saat daftar') + '</option><option>' + T('Bulan ulang tahun') + '</option><option>' + T('Tukar poin') + '</option></select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        '<label class="field"><span class="field-label">' + T('Berlaku') + '</span><span class="input"><input type="number" value="14"><span class="input-suffix">' + T('hari') + '</span></span></label></div>' +
        '<div class="info-note">' + ic('lock', 16) + '<span>' + T('Kasir memeriksa voucher dengan memindai QR atau mengetik kode. Voucher yang sudah dipakai ditolak.') + '</span></div></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="nvgo">' + T('Buat voucher') + '</button>' });
    md.el.querySelector('#nvgo').onclick = function () {
      P.S.vtpl.unshift({ id: P.uid('vt'), name: md.el.querySelector('#nvn').value.trim() || T('Voucher baru'), trigger: md.el.querySelector('#nvg').value, tier: md.el.querySelector('#nvt').value, issued: 0, used: 0, on: true });
      P.save(); md.close(); render(); P.toast(T('Voucher dibuat'));
    };
  };

  /* ── Segments ── */
  PAGES.segmen = function () {
    var tot = total();
    return pageHead(T('Segmen'), T('5 segmen siap pakai, dihitung ulang setiap malam.')) + '<div class="seg-cards">' +
      ['new', 'active', 'risk', 'lapsed', 'top'].map(function (k) {
        var s = SEGS[k], n = s.n();
        return '<div class="seg-card"><div class="row between"><span class="row"><span class="hub-card-icon" style="width:36px;height:36px">' + ic(s.icon, 18) + '</span><span class="t-h3">' + T(s.name) + '</span></span>' + '<span class="tag tag-sm num">' + T('{p}% member', { p: Math.round(n / tot * 100) }) + '</span>' + '</div>' +
          '<span class="t-small sec">' + T(s.rule) + '</span>' + stat(P.num(n), T('member'), T('Belanja rata-rata {rp} dalam 12 bulan', { rp: P.rp(DN().avg[k]) })) +
          '<p class="t-small sec grow">' + T(s.tip) + '</p><div class="row wrap">' + lbtn(T('Lihat member'), 'users', '#/member?seg=' + k) + lbtn(T('Kirim campaign'), 'send', '#/kampanye/baru?seg=' + k, 'primary') + '</div></div>';
      }).join('') +
      '<div class="seg-card" style="background:var(--bg-subtle)"><div class="row between"><span class="row"><span class="hub-card-icon" style="width:36px;height:36px">' + ic('filter', 18) + '</span><span class="t-h3">' + T('Segmen sendiri') + '</span></span><span class="tag tag-sm">' + T('Segera') + '</span></div><p class="t-small sec grow">' + T('Buat segmen dari menu favorit, outlet, ulang tahun, atau tier. Tersedia di versi berikutnya.') + '</p></div></div>';
  };

  /* ── Campaigns ── */
  var comp = null;
  function compDefault(seg) { return { name: T('Kangen Kamtono November'), seg: seg || 'risk', ch: { wa: true, email: false, wallet: true }, msg: T('Halo {nama}, sudah lama tidak mampir ke Kamtono. Ada gratis topping untukmu sampai akhir bulan. Tunjukkan voucher di kasir, ya.'), voucher: 'Gratis topping', when: 'now', prev: 'wa' }; }
  /* promo consent per channel in a segment (sample shares): 82% WhatsApp, 36% email, 30% both, the rest no promo.
     Messages only go to the channels a member consented to (28 Nov 2026). waPct: WhatsApp test on part of the segment. */
  var CONS = { wa: 0.82, email: 0.36, both: 0.3 };
  function reach(c) {
    var n = SEGS[c.seg].n(), pct = (c.waPct || 100) / 100, waOk = Math.round(n * CONS.wa), emOk = Math.round(n * CONS.email), none = Math.max(0, n - Math.round(n * (CONS.wa + CONS.email - CONS.both)));
    var wa = c.ch.wa ? Math.round(waOk * 0.97 * pct) : 0, em = c.ch.email ? emOk : 0, wl = c.ch.wallet ? Math.round(n * 0.61) : 0;
    return { n: n, waOk: waOk, emOk: emOk, none: none, pct: pct, wa: wa, email: em, wallet: wl, skip: c.ch.wa ? Math.round(waOk * 0.03 * pct) : 0, waCost: wa * WA_RATE };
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
    var on = c.ch.email && c.ch.wa && c.waPct === 10, testN = Math.round(R.waOk * 0.97 * 0.1), testRp = testN * WA_RATE * (1 + PPN);
    function row(icon, label, n, val, cls) { return '<div class="lv-row"><span class="lv-label"><span class="row" style="--gap:6px">' + ic(icon, 16) + label + '</span></span><span class="lv-value"><span class="num">' + T('{n} member', { n: P.num(n) }) + '</span><span class="crec-val ' + (cls || '') + '">' + val + '</span></span></div>'; }
    return '<div class="crec"><div class="crec-head"><span class="t-strong">' + T('Saluran paling hemat') + '</span><span class="t-small sec">' + T('Hanya ke saluran yang diizinkan member') + '</span></div><div class="lv-list">' +
      row('mail', T('Email'), R.emOk, 'Rp0', 'c-success') + row('brand-whatsapp', 'WhatsApp', R.waOk, P.rp(R.waOk * WA_RATE * (1 + PPN))) + row('bell-off', T('Tanpa izin promo'), R.none, T('tidak dikirimi'), 'muted') + '</div>' +
      '<p class="t-small crec-tip">' + ic('bulb', 16) + '<span>' + T('Saran: email dulu ke {e} member (Rp0), lalu uji WhatsApp di 10% segmen: {w} member, sekitar {rp} termasuk PPN. Lanjutkan WhatsApp bila hasil uji bagus.', { e: P.num(R.emOk), w: P.num(testN), rp: P.rp(testRp) }) + '</span></p>' +
      (on ? '<div class="row wrap" style="--gap:8px"><span class="tag tag-success tag-sm">' + ic('check', 12) + T('Saran dipakai') + '</span><button type="button" class="link t-small" data-act="cWaAll">' + T('Kirim WhatsApp ke semua yang mengizinkan') + '</button></div>'
        : '<button type="button" class="btn btn-secondary btn-sm" data-act="cRec" style="align-self:flex-start">' + ic('wand', 16) + '<span class="btn-label">' + T('Atur seperti saran') + '</span></button>') + '</div>';
  }
  PAGES.kampanye = function (r) {
    if (r.id === 'baru') return composer(r);
    return pageHead(T('Campaign'), T('Promo lewat WhatsApp, email, dan notifikasi kartu Wallet, ke member yang memberi izin.'), lbtn(T('Buat campaign'), 'plus', '#/kampanye/baru', 'primary')) +
      '<div class="npanel"><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + T('Campaign') + '</th><th class="hide-m">' + T('Segmen') + '</th><th>' + T('Saluran') + '</th><th class="al-right">' + T('Terkirim') + '</th><th class="al-right hide-m">' + T('Dibaca') + '</th><th class="al-right hide-m">' + T('Voucher dipakai') + '</th><th class="al-right">' + T('Biaya') + '</th><th class="hide-m">' + T('Tanggal') + '</th></tr></thead><tbody>' +
      P.S.campaigns.slice().sort(function (a, b) { return b.at - a.at; }).map(function (k) {
        return '<tr><td><span class="stack" style="--gap:0"><span class="t-strong">' + esc(T(k.name)) + '</span>' + (k.status === 'scheduled' ? '<span class="t-small c-info">' + T('Terjadwal') + '</span>' : '') + '</span></td><td class="hide-m">' + esc(segName(k.seg)) + '</td><td><span class="row" style="--gap:4px">' + k.ch.map(chCh).join('') + (k.waPct && k.waPct < 100 ? '<span class="t-small sec">' + T('WhatsApp uji {p}%', { p: k.waPct }) + '</span>' : '') + '</span></td><td class="al-right num">' + P.num(k.sent) + '</td><td class="al-right num hide-m">' + (k.read ? P.num(k.read) : '') + '</td><td class="al-right num hide-m">' + (k.used != null ? P.num(k.used) : '') + '</td><td class="al-right num">' + (k.cost ? P.rp(k.cost) : T('Gratis')) + '</td><td class="hide-m">' + P.fdate(k.at, true) + '</td></tr>';
      }).join('') + '</tbody></table></div></div></div>' +
      '<div class="info-note mt-16">' + ic('info-circle', 16) + '<span>' + T('Email promo termasuk paket. Pesan WhatsApp dibayar sesuai pemakaian, dan biayanya dibahas saat penawaran.') + '</span></div>';
  };
  function composer(r) {
    if (r.q.seg && !Object.prototype.hasOwnProperty.call(SEGS, r.q.seg)) r.q.seg = '';
    if (!comp || r.q.seg) { comp = compDefault(r.q.seg); if (r.q.seg) history.replaceState(null, '', '#/kampanye/baru'); }
    if (!Object.prototype.hasOwnProperty.call(SEGS, comp.seg)) comp.seg = 'risk';
    var c = comp, R = reach(c), ppn = R.waCost * PPN, prev = c.ch[c.prev] ? c.prev : (c.ch.wa ? 'wa' : c.ch.email ? 'email' : 'wallet');
    var rina = P.member('m-rina'), bn = esc(P.BRAND.name);
    var msg = esc(c.msg.replace(/\{(nama|name)\}/g, 'Rina').replace(/\{(poin|points)\}/g, rina ? P.num(rina.points) : '186').replace(/\{tier\}/g, rina ? P.tierOf(rina).name : ''));
    var preview = prev === 'wa' ? '<div class="wa-preview"><div class="row" style="justify-content:center;--gap:6px"><span class="t-small sec">Providea Loyalty</span>' + window.PLWA.chip() + '</div><div class="wa-bubble"><b>' + bn + '</b><span>' + msg + '</span>' + (c.voucher ? '<span class="t-small sec">' + T('Voucher: {v}', { v: esc(vLabel(c.voucher)) }) + '</span><span class="wa-btn">' + T('Lihat voucher') + '</span>' : '') + '<span class="t-small muted" style="align-self:flex-end">09.00</span></div><div class="wa-bubble" style="opacity:.7"><span class="t-small">' + T('Balas BERHENTI untuk tidak menerima promo.') + '</span></div></div>'
      : prev === 'email' ? '<div class="card pad-md stack" style="--gap:8px"><span class="t-small sec">' + T('Dari: Kamtono') + '</span><b>' + esc(c.name) + '</b><p class="sec" style="white-space:pre-wrap">' + msg + '</p>' + (c.voucher ? '<span class="btn btn-primary btn-sm" style="align-self:flex-start">' + T('Lihat voucher') + '</span>' : '') + '<span class="t-small muted">' + T('Berhenti berlangganan') + '</span></div>'
        : '<div class="wa-preview" style="background:linear-gradient(160deg,#2b2b29,#0f0f0e);justify-content:center"><div class="pnotif" style="position:static;animation:none"><span class="pnotif-app is-wallet">' + ic('wallet', 20) + '</span><span class="stack grow" style="--gap:2px"><b>' + bn + '</b><span class="t-small">' + msg.slice(0, 120) + (msg.length > 120 ? '…' : '') + '</span></span></div></div>';
    return pageHead(T('Campaign baru'), T('Pilih segmen dan saluran. Biaya terlihat sebelum dikirim.'), '', ['#/kampanye', T('Campaign')]) +
      '<div class="dash-2">' + npanel(T('Isi campaign'), 'pencil', '<div class="stack" style="--gap:16px">' +
        '<label class="field"><span class="field-label">' + T('Nama campaign') + '</span><span class="input"><input data-c="name" value="' + esc(c.name) + '"></span></label>' +
        '<label class="field"><span class="field-label">' + T('Segmen') + '</span><span class="select"><select data-c="seg">' + segOptions(c.seg) + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        recPanel(c, R) +
        '<div class="field"><span class="field-label">' + T('Saluran') + '</span><div class="ch-cards">' +
          [['wa', 'brand-whatsapp', 'WhatsApp', (c.waPct === 10 ? T('Uji 10%: {n} member', { n: P.num(Math.round(R.waOk * 0.97 * 0.1)) }) : T('{n} mengizinkan', { n: P.num(R.waOk) }))], ['email', 'mail', 'Email', T('{n} mengizinkan', { n: P.num(R.emOk) }) + ' · ' + T('Termasuk paket')], ['wallet', 'wallet', T('Notifikasi Wallet'), T('Gratis, hanya member dengan kartu Wallet')]].map(function (x) { return '<button type="button" class="ch-card' + (c.ch[x[0]] ? ' is-on' : '') + '" data-act="cch" data-v="' + x[0] + '" aria-pressed="' + !!c.ch[x[0]] + '"><span class="ch-card-top"><span class="row" style="--gap:6px">' + ic(x[1], 18) + '<span class="t-strong">' + x[2] + '</span></span>' + (c.ch[x[0]] ? ic('circle-check', 18) : '') + '</span><span class="t-small sec">' + x[3] + '</span></button>'; }).join('') + '</div></div>' +
        '<label class="field"><span class="field-label">' + T('Pesan') + '</span><textarea class="textarea" data-c="msg" rows="4">' + esc(c.msg) + '</textarea><span class="var-chips">' + (P.lang() === 'en' ? ['{name}', '{points}', '{tier}'] : ['{nama}', '{poin}', '{tier}']).map(function (v) { return '<button type="button" class="chip" data-act="cvar" data-v="' + v + '">' + ic('plus', 14) + v + '</button>'; }).join('') + '</span></label>' +
        '<label class="field"><span class="field-label">' + T('Lampirkan voucher') + '</span><span class="select"><select data-c="voucher"><option value="">' + T('Tanpa voucher') + '</option>' + ['Gratis topping', 'Potongan Rp20.000', 'Diskon 20% cup besar'].map(function (v) { return '<option value="' + v + '"' + (c.voucher === v ? ' selected' : '') + '>' + T(v) + '</option>'; }).join('') + '' + (function () { var gs = vprogGroups(); return gs.length ? '<optgroup label="' + esc(T('Program voucher')) + '">' + gs.map(function (g) { return '<option value="' + esc(g.key) + '"' + (c.voucher === g.key ? ' selected' : '') + '>' + esc(g.prog + ' · ' + g.name) + '</option>'; }).join('') + '</optgroup>' : ''; })() + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label>' +
        '<div class="field"><span class="field-label">' + T('Waktu kirim') + '</span><div class="tabs-segmented tabs-sm" style="align-self:flex-start"><button type="button" class="tab' + (c.when === 'now' ? ' is-active' : '') + '" data-act="cwhen" data-v="now">' + T('Kirim sekarang') + '</button><button type="button" class="tab' + (c.when === 'later' ? ' is-active' : '') + '" data-act="cwhen" data-v="later">' + T('Jadwalkan: Jumat 10.00') + '</button></div></div>' +
        '<div class="info-note">' + ic('shield-check', 16) + '<span>' + T('Batas 2 promo per member per minggu. {n} member dilewati karena sudah dapat 2 promo minggu ini.', { n: P.num(R.skip) }) + '</span></div></div>') +
      '<div class="stack" style="--gap:16px">' + npanel(T('Pratinjau'), 'eye', '<div class="tabs-segmented tabs-sm" style="margin-bottom:12px">' + ['wa', 'email', 'wallet'].filter(function (k) { return c.ch[k]; }).map(function (k) { return '<button type="button" class="tab' + (prev === k ? ' is-active' : '') + '" data-act="cprev" data-v="' + k + '">' + { wa: 'WhatsApp', email: 'Email', wallet: 'Wallet' }[k] + '</button>'; }).join('') + '</div>' + (c.ch.wa || c.ch.email || c.ch.wallet ? preview : '<p class="sec">' + T('Pilih minimal satu saluran.') + '</p>')) +
        npanel(T('Perkiraan biaya'), 'cash', '<div class="lv-list">' +
          (c.ch.wa ? '<div class="lv-row"><span class="lv-label">' + (R.pct < 1 ? T('WhatsApp, uji {p}%', { p: Math.round(R.pct * 100) }) : 'WhatsApp') + '<span class="lv-hint num">' + T('{n} penerima', { n: P.num(R.wa) }) + '</span></span><span class="lv-value num">' + P.rp(R.waCost) + '</span></div><div class="lv-row"><span class="lv-label">' + T('PPN 11%') + '</span><span class="lv-value num">' + P.rp(ppn) + '</span></div>' : '') +
          (c.ch.email ? '<div class="lv-row"><span class="lv-label">Email<span class="lv-hint num">' + T('{n} penerima', { n: P.num(R.email) }) + '</span></span><span class="lv-value">' + T('Termasuk paket') + '</span></div>' : '') +
          (c.ch.wallet ? '<div class="lv-row"><span class="lv-label">' + T('Notifikasi Wallet') + '<span class="lv-hint num">' + T('{n} kartu', { n: P.num(R.wallet) }) + '</span></span><span class="lv-value">' + T('Gratis') + '</span></div>' : '') +
          '<div class="lv-row"><span class="lv-label">' + T('Tanpa izin promo') + '<span class="lv-hint num">' + T('{n} member', { n: P.num(R.none) }) + '</span></span><span class="lv-value muted">' + T('Tidak dikirimi') + '</span></div>' +
          '<div class="lv-row is-total"><span class="lv-label">' + T('Total perkiraan') + '</span><span class="lv-value num t-h3">' + P.rp(R.waCost + ppn) + '</span></div></div>' +
          '<p class="t-small muted mt-8">' + T('Perkiraan, sebelum PPN. Biaya WhatsApp dibahas saat penawaran.') + '</p>' +
          '<div class="row wrap mt-16">' + btn(T('Kirim tes ke HP saya'), 'device-mobile', 'data-act="ctest"') + btn(c.when === 'now' ? T('Kirim ke {n} member', { n: P.num(R.wa + R.email + R.wallet) }) : T('Jadwalkan'), 'send', 'data-act="csend"' + (c.ch.wa || c.ch.email || c.ch.wallet ? '' : ' disabled'), 'primary') + '</div>') + '</div></div>';
  }
  AFTER.kampanye = function (r) {
    if (r.id !== 'baru') return;
    document.querySelectorAll('[data-c]').forEach(function (el) {
      var k = el.dataset.c;
      if (el.tagName === 'SELECT') el.onchange = function () { comp[k] = el.value; render(); };
      else el.oninput = function () { comp[k] = el.value; if (k === 'msg') { clearTimeout(el._t); el._t = setTimeout(function () { var pos = el.selectionStart; render(); var t = document.querySelector('[data-c="msg"]'); if (t) { t.focus(); t.setSelectionRange(pos, pos); } }, 400); } };
    });
  };
  ACT.cRec = function () { comp.ch.email = true; comp.ch.wa = true; comp.waPct = 10; comp.prev = 'email'; render(); P.toast(T('Email ke semua yang mengizinkan, WhatsApp uji 10%'), 'wand'); };
  ACT.cWaAll = function () { comp.waPct = 100; render(); };
  ACT.cch = function (el) { var k = el.dataset.v; comp.ch[k] = !comp.ch[k]; if (comp.ch[k]) comp.prev = k; render(); };
  ACT.cprev = function (el) { comp.prev = el.dataset.v; render(); };
  ACT.cwhen = function (el) { comp.when = el.dataset.v; render(); };
  ACT.cvar = function (el) { comp.msg += ' ' + el.dataset.v; render(); };
  ACT.ctest = function () { P.toast(T('Pesan tes terkirim ke WhatsApp pemilik (demo)'), 'brand-whatsapp'); };
  ACT.csend = function () {
    var c = comp, R = reach(c), ppn = R.waCost * PPN, chs = ['wa', 'email', 'wallet'].filter(function (k) { return c.ch[k]; });
    var md = P.modal({ title: c.when === 'now' ? T('Kirim campaign sekarang?') : T('Jadwalkan campaign?'), desc: esc(c.name) + ' · ' + esc(segName(c.seg)), width: 480,
      body: '<div class="lv-list"><div class="lv-row"><span class="lv-label">' + T('Penerima') + '</span><span class="lv-value num">' + P.num(R.wa + R.email + R.wallet) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Saluran') + '</span><span class="lv-value">' + chs.map(chCh).join(' ') + '</span></div><div class="lv-row is-total"><span class="lv-label">' + T('Biaya, termasuk PPN') + '</span><span class="lv-value num">' + P.rp(R.waCost + ppn) + '</span></div></div><p class="t-small sec mt-12">' + T('Pesan yang sudah terkirim tidak bisa ditarik kembali.') + '</p>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="cgo">' + ic('send', 18) + '<span class="btn-label">' + (c.when === 'now' ? T('Kirim') : T('Jadwalkan')) + '</span></button>' });
    md.el.querySelector('#cgo').onclick = function () {
      P.S.campaigns.unshift({ id: P.uid('k'), name: c.name, seg: c.seg, ch: chs, at: Date.now(), sent: R.wa + R.email + R.wallet, read: 0, used: null, cost: Math.round(R.waCost), waPct: c.ch.wa ? c.waPct || 100 : null, status: c.when === 'now' ? 'sent' : 'scheduled' });
      var rina = P.member('m-rina');
      /* Rina gets it only on a channel she consented to */
      var rc = rina ? (c.ch.wa && rina.promoWa ? 'wa' : c.ch.email && rina.promoEmail ? 'email' : c.ch.wallet && rina.wallet ? 'wallet' : '') : '';
      if (c.when === 'now' && ['all', 'active', 'gold'].indexOf(c.seg) >= 0 && rc) P.S.inbox.unshift({ id: P.uid('i'), memberId: 'm-rina', ch: rc, title: c.name, body: c.msg.replace(/\{(nama|name)\}/g, 'Rina').replace(/\{(poin|points)\}/g, String(rina.points)).replace(/\{tier\}/g, P.tierOf(rina).name), at: Date.now(), read: false });
      P.save(); md.close(); comp = null; location.hash = '#/kampanye'; P.toast(c.when === 'now' ? T('Campaign terkirim') : T('Campaign terjadwal'), 'send');
    };
  };

  /* ── WhatsApp (Cloud API, Providea Loyalty's own number) ── */
  var WA_USED = 318, WA_LIMIT = 2000;
  PAGES.whatsapp = function () {
    var W = window.PLWA, b = P.BRAND, pct = WA_USED / WA_LIMIT * 100;
    function cost(label, hint, val, unit) { return '<div class="lv-row"><span class="lv-label">' + label + '<span class="lv-hint">' + hint + '</span></span><span class="lv-value num">' + val + (unit ? '<span class="unit-pill">' + unit + '</span>' : '') + '</span></div>'; }
    var sender = '<div class="wa-sender">' + W.avatar(44, 'is-solid') + '<span class="stack" style="--gap:4px"><span class="t-strong">Providea Loyalty</span>' + W.chip() + '</span></div>' +
      '<div class="lv-list mt-12"><div class="lv-row"><span class="lv-label">' + T('Nomor') + '</span><span class="lv-value">' + T('Nomor bersama Providea Loyalty') + '</span></div>' +
      '<div class="lv-row"><span class="lv-label">' + T('Status') + '</span><span class="lv-value"><span class="tag tag-success tag-sm"><span class="tag-dot"></span>' + T('Aktif') + '</span></span></div>' +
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
    return pageHead(T('WhatsApp'), T('Pesan ke member dikirim lewat WhatsApp Cloud API resmi, dari nomor Providea Loyalty.'), btn(T('Kirim pesan tes'), 'send', 'data-act="waTest"')) +
      '<div class="dash-3 eq-row">' + npanel(T('Pengirim'), 'brand-whatsapp', sender) + npanel(T('Batas kirim harian'), 'gauge', limit) + npanel(T('Jenis pesan'), 'cash', costs) + '</div>' +
      '<div class="dash-2 eq-row mt-16">' + npanel(T('Template pesan'), 'template', tpl, '<span class="t-small sec">' + T('Disetujui WhatsApp sebelum dipakai') + '</span>', '', TPL.length) + npanel(T('Alur member lewat WhatsApp'), 'route', flows) + '</div>' +
      '<div class="npanel mt-16"><div class="npanel-body pad-md"><div class="wa-next"><span class="int-ic">' + ic('building-store', 18) + '</span><span class="stack grow" style="--gap:4px"><span class="row wrap" style="--gap:8px"><span class="t-strong">' + T('Nomor WhatsApp milik brand sendiri: tahap berikutnya') + '</span><span class="tag tag-info tag-sm">' + T('Segera') + '</span></span>' +
      '<span class="t-small sec">' + T('Sekarang semua brand mengirim dari nomor Providea Loyalty. Nama Kamtono tetap tampil di setiap pesan.') + '</span></span></div></div></div>';
  };
  ACT.waTest = function () { P.toast(T('Pesan tes terkirim ke WhatsApp pemilik (demo)'), 'brand-whatsapp'); };

  /* ── Email (2 Dec 2026, Thomas): sent from the Providea domain with the brand name as sender, included in the plan ── */
  var EM_DOMAIN = 'mail.providea.com.au';
  function emAddr() { return P.brand() + '@' + EM_DOMAIN; }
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
    var sender = '<div class="wa-sender">' + bIcon(b, 44) + '<span class="stack" style="--gap:2px;min-width:0"><span class="t-strong ellip">' + esc(b.name) + '</span><span class="t-small sec ellip" title="' + esc(addr) + '">' + esc(addr) + '</span></span></div>' +
      '<div class="lv-list em-list mt-12">' + lv(T('Nama pengirim'), esc(b.name)) +
      lv(T('Balas ke'), (reply ? '<span class="ellip" title="' + esc(reply) + '">' + esc(reply) + '</span>' : none()) + '<button type="button" class="link t-small" data-act="emReply">' + T('Ubah') + '</button>') + '</div>';
    var domain = '<div class="lv-list em-list">' + lv(T('Domain pengirim'), '<span class="ellip" title="' + EM_DOMAIN + '">' + EM_DOMAIN + '</span>') + lv('SPF', ok) + lv('DKIM', ok) +
      lv(T('Status'), '<span class="tag tag-success tag-sm"><span class="tag-dot"></span>' + T('Aktif') + '</span>') + '</div>' +
      '<p class="t-small muted mt-12">' + T('Domain diatur oleh Providea. Brand tidak perlu mengubah DNS.') + '</p>';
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
    return pageHead(T('Email'), T('Email ke member dikirim dari domain Providea, dengan nama brand sebagai pengirim.'), btn(T('Kirim email tes'), 'send', 'data-act="emTest"')) +
      '<div class="dash-3 eq-row">' + npanel(T('Pengirim'), 'mail', sender) + npanel(T('Status domain'), 'shield-check', domain) + npanel(T('30 hari terakhir'), 'chart-bar', stats) + '</div>' +
      '<div class="dash-2 eq-row mt-16">' + npanel(T('Template email'), 'template', tpl, '', '', TPL.length) + npanel(T('Biaya dan aturan kirim'), 'cash', rules) + '</div>';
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
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.textContent = T.text('Format email belum benar. Contoh: nama@example.com.'); err.hidden = false; inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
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
    var since = Date.now() - +k * P.DAY, ks = P.S.campaigns.filter(function (c) { return c.at >= since && c.status !== 'scheduled'; });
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

  /* ── Outlets & staff ── */
  var POS_OPT = ['POS yang sudah dipakai', 'Belum ada POS'];
  var PERMS = [['Lihat ringkasan dan laporan', 1, 1, 0], ['Cari member dan tambah penjualan', 1, 1, 1], ['Pakai voucher dan bayar pakai poin', 1, 1, 1], ['Batalkan penjualan', 1, 1, 1], ['Ubah tier manual, dengan alasan', 1, 1, 0], ['Ubah aturan dan voucher', 1, 0, 0], ['Kirim campaign', 1, 0, 0], ['Ekspor data member', 1, 0, 0], ['Kelola staf dan outlet', 1, 0, 0]];
  /* outlets of the active brand: Kamtono's list lives in the demo state; the sample brands start from their outlet names */
  function outlets() {
    var b = P.brand();
    if (b === 'kamtono') {
      if (!P.S.outlets) P.S.outlets = [{ id: 'o1', name: 'Cempaka', addr: 'Jl. Cempaka Raya 12 (alamat contoh)', pos: POS_OPT[0], opened: Date.now() - 138 * P.DAY, live: true }];
      return P.S.outlets;
    }
    var by = P.S.outletsBy || (P.S.outletsBy = {});
    if (!by[b]) by[b] = P.BRAND.outlets.map(function (n, i) { return { id: 'o-' + b + i, name: n, addr: 'Alamat contoh', pos: P.BRAND.pos === 'kasir' ? POS_OPT[1] : POS_OPT[0], opened: Date.now() - (182 - i * 9) * P.DAY, live: true }; });
    return by[b];
  }
  function outletPanel(o) {
    return npanel(T('Outlet {n}', { n: esc(o.name) }), 'building-store', '<div class="lv-list"><div class="lv-row"><span class="lv-label">' + T('Alamat') + '</span><span class="lv-value">' + esc(T(o.addr)) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Status') + '</span><span class="lv-value">' + (o.live ? '<span class="tag tag-success tag-dot">' + T('Aktif') + '</span>' : '<span class="tag tag-info tag-dot">' + T('Persiapan') + '</span>') + '</span></div><div class="lv-row"><span class="lv-label">' + T('POS') + '</span><span class="lv-value">' + esc(T(o.pos)) + (o.live ? ' · <span class="c-success" style="white-space:nowrap">' + T('terhubung') + '</span>' : '') + '</span></div><div class="lv-row"><span class="lv-label">' + T('Tablet kasir') + '</span><span class="lv-value num">' + (o.live ? '1' : '0') + '</span></div><div class="lv-row"><span class="lv-label">' + T('Dibuka') + '</span><span class="lv-value">' + P.fdate(o.opened) + '</span></div></div>',
      btn(T('QR standee'), 'qrcode', 'data-act="standee"'));
  }
  function outletTable(list) {
    return '<div class="npanel mt-16"><header class="npanel-head"><span class="npanel-title">' + ic('building-store', 16) + T('Semua outlet') + '<span class="npanel-count num">' + list.length + '</span></span><span class="npanel-action t-small sec">' + T('Satu kartu member untuk semua outlet') + '</span></header><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + T('Outlet') + '</th><th>' + T('Status') + '</th><th class="hide-m">' + T('POS') + '</th><th class="al-right hide-m">' + T('Tablet kasir') + '</th><th class="hide-m">' + T('Dibuka') + '</th></tr></thead><tbody>' +
      list.map(function (o) { return '<tr><td class="t-strong">' + esc(o.name) + '</td><td>' + (o.live ? '<span class="tag tag-success tag-dot tag-sm">' + T('Aktif') + '</span>' : '<span class="tag tag-info tag-dot tag-sm">' + T('Persiapan') + '</span>') + '</td><td class="hide-m">' + esc(T(o.pos)) + '</td><td class="al-right num hide-m">' + (o.live ? '1' : '0') + '</td><td class="hide-m">' + P.fdate(o.opened) + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>';
  }
  PAGES.outlet = function () {
    var list = outlets(), many = list.length > 2;
    /* older saves kept a POS product name or an option that no longer exists: map it to a neutral option */
    list.forEach(function (o) { if (POS_OPT.indexOf(o.pos) < 0) o.pos = POS_OPT[0]; });
    var yes = '<span class="ic-yes">' + ic('check', 18) + '</span>', no = '<span class="ic-no">' + ic('minus', 18) + '</span>';
    var posRow = ['cash-register', T('POS (integrasi fleksibel)'), T('Terhubung · sinkron {a}', { a: P.ago(Date.now() - 2 * P.MIN) }), 'success'];
    return pageHead(T('Outlet dan staf'), T('Peran per outlet. Semua perubahan tercatat di log audit.'), btn(T('Undang staf'), 'user-plus', 'data-act="invite"') + btn(T('Tambah outlet'), 'plus', 'data-act="addOutlet"', 'primary')) +
      '<div class="dash-2e eq-row">' + (many ? [list[0]] : list).map(function (o) {
        return outletPanel(o);
      }).join('') + npanel(T('Integrasi'), 'plug-connected', '<div>' +
        [posRow, ['brand-whatsapp', '<a class="link-quiet" href="#/whatsapp">WhatsApp</a>', T('Nomor Providea Loyalty · aktif'), 'success'], ['brand-apple', 'Apple Wallet', T('Aktif'), 'success'], ['wallet', 'Samsung Wallet', T('Aktif'), 'success'], ['mail', T('Email'), T('Aktif'), 'success']].map(function (x) { return '<div class="int-row"><span class="int-ic">' + ic(x[0], 18) + '</span><span class="grow t-strong">' + x[1] + '</span><span class="tag tag-' + x[3] + ' tag-sm">' + x[2] + '</span></div>'; }).join('') + '</div>') + '</div>' +
      (many ? outletTable(list) : '') +
      '<div class="npanel mt-16"><header class="npanel-head"><span class="npanel-title">' + ic('users', 16) + T('Staf') + '<span class="npanel-count num">' + P.S.staff.length + '</span></span></header><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + T('Nama') + '</th><th>' + T('Peran') + '</th><th class="hide-m">' + T('Outlet') + '</th><th class="hide-m">' + T('Target daftar bulan ini') + '</th><th class="hide-m">' + T('Terakhir masuk') + '</th></tr></thead><tbody>' +
        P.S.staff.map(function (s) { var r = ROLES[s.role]; return '<tr><td><span class="m-cell"><span class="avatar avatar-neutral" style="width:32px;height:32px;font-size:12px">' + P.initials(s.name) + '</span><span class="t-strong">' + esc(s.name) + '</span></span></td><td><span class="tag tag-' + r[1] + ' tag-sm">' + T(r[0]) + '</span></td><td class="hide-m">' + esc(T(s.outlet)) + '</td><td class="hide-m">' + (s.joins ? '<span class="row" style="--gap:8px;min-width:140px"><span class="pbar grow" style="height:6px"><span style="width:' + Math.min(100, s.joins[0] / s.joins[1] * 100) + '%"></span></span><span class="num t-small">' + s.joins[0] + '/' + s.joins[1] + '</span></span>' : '') + '</td><td class="hide-m">' + (s.last ? P.ago(s.last) : T('Undangan terkirim')) + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>' +
      '<div class="dash-2 mt-16">' + npanel(T('Hak akses per peran'), 'shield-lock', '<div class="dtable-wrap"><table class="dtable perm"><thead><tr><th>' + T('Bisa') + '</th><th>' + T('Pemilik') + '</th><th>' + T('Kepala outlet') + '</th><th>' + T('Kasir') + '</th></tr></thead><tbody>' + PERMS.map(function (p) { return '<tr><td>' + T(p[0]) + '</td><td>' + (p[1] ? yes : no) + '</td><td>' + (p[2] ? yes : no) + '</td><td>' + (p[3] ? yes : no) + '</td></tr>'; }).join('') + '</tbody></table></div>') +
        npanel(T('Log audit'), 'list-details', '<div class="timeline">' + P.S.audit.slice(0, 8).map(function (a) { return '<div class="tl-item tl-signed"><span class="tl-mark"></span><span class="tl-main"><span class="tl-title" style="font-weight:400">' + esc(T.text(a.what, av(a.v))) + '</span><span class="tl-sub">' + esc(a.who) + ' · ' + P.ago(a.at) + '</span></span></div>'; }).join('') + '</div>') + '</div>';
  };
  ACT.standee = function () { P.toast(T('QR standee meja kasir diunduh sebagai PDF (demo)'), 'download'); };
  ACT.invite = function () {
    var md = P.modal({ title: T('Undang staf'), desc: T('Undangan dikirim lewat WhatsApp. Staf masuk dengan kode, tanpa kata sandi.'), width: 480,
      body: '<div class="stack" style="--gap:14px"><label class="field"><span class="field-label">' + T('Nama') + '</span><span class="input"><input id="in" value="Raka Pratama"></span></label><label class="field"><span class="field-label">' + T('Nomor WhatsApp') + '</span><span class="input"><input id="ip" value="081377001122" inputmode="tel"></span></label>' +
        '<label class="field"><span class="field-label">' + T('Peran') + '</span><span class="select"><select id="ir"><option value="cashier">' + T('Kasir') + '</option><option value="lead">' + T('Kepala outlet') + '</option></select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="igo">' + ic('brand-whatsapp', 18) + '<span class="btn-label">' + T('Kirim undangan') + '</span></button>' });
    md.el.querySelector('#igo').onclick = function () { var n = md.el.querySelector('#in').value.trim() || 'Staf baru'; P.S.staff.push({ id: P.uid('s'), name: n, role: md.el.querySelector('#ir').value, outlet: 'Cempaka', last: 0, joins: [0, 150] }); P.addAudit('Sinta Wirawan', 'Mengundang {m} sebagai staf', { m: n }); P.save(); md.close(); render(); P.toast(T('Undangan terkirim lewat WhatsApp'), 'brand-whatsapp'); };
  };
  ACT.addOutlet = function () {
    var md = P.modal({ title: T('Tambah outlet'), width: 480,
      body: '<div class="stack" style="--gap:14px"><label class="field"><span class="field-label">' + T('Nama outlet') + '</span><span class="input"><input id="on" value="Kenari"></span></label><label class="field"><span class="field-label">' + T('Alamat') + '</span><span class="input"><input id="oa" value="' + T('Alamat contoh') + '"></span></label>' +
        '<label class="field"><span class="field-label">' + T('POS di outlet ini') + '</span><span class="select"><select id="op">' + POS_OPT.map(function (o) { return '<option value="' + o + '">' + T(o) + '</option>'; }).join('') + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span></label><div class="info-note">' + ic('info-circle', 16) + '<span>' + T('Member, poin, dan tier berlaku di semua outlet.') + '</span></div></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="ogo">' + T('Tambah outlet') + '</button>' });
    md.el.querySelector('#ogo').onclick = function () { var n = md.el.querySelector('#on').value.trim() || 'Outlet baru'; outlets().push({ id: P.uid('o'), name: n, addr: md.el.querySelector('#oa').value, pos: md.el.querySelector('#op').value, opened: Date.now() + 30 * P.DAY, live: false }); P.addAudit('Sinta Wirawan', 'Menambah outlet {m}', { m: n }); P.save(); md.close(); render(); P.toast(T('Outlet ditambahkan')); };
  };

  window.addEventListener('hashchange', function () { drawer = false; var par = navParent(route().page); if (par) sbOpen[par[0]] = true; render(); window.scrollTo(0, 0); });
  /* hook for page modules loaded after this file (js/dash-*.js): they may replace or add pages, then call render() */
  window.PLDash = { PAGES: PAGES, AFTER: AFTER, NAV: NAV, TITLES: TITLES, render: function () { render(); }, route: route, npanel: npanel, stat: stat, pageHead: pageHead, btn: btn, lbtn: lbtn, chCh: chCh, SEGS: SEGS, ROLES: ROLES, total: total, av: av, crumb: null };
  P.onLang = render;
  P.onBrand = function () { draftRules = null; comp = null; wsOpen = false; render(); };
  P.onSync = function () { if (!document.querySelector('.overlay') && document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(document.activeElement.tagName) < 0) render(); };
  render();
})();
