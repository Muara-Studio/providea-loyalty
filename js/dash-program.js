/* Providea Loyalty demo · dashboard program pages (v7, 28 Nov 2026).
   C Segmen: preset segments plus own segments with a rule builder (AND/OR groups, live estimate).
   D Voucher: program → voucher groups → codes (generate or import), conditions, delete only while unused.
   E Tier dan poin: 2 to 8 tiers per brand with threshold, period, multiplier, benefits, retention and grace.
   H Outlet dan staf: outlet form (outlets are disabled, never deleted), staff with roles (sign-in by email link only),
     and the user profile (#/profil, opened from the user block at the bottom of the sidebar).
   Loaded after js/dashboard.js: replaces PLDash.PAGES.segmen/voucher/tier/outlet and adds PLDash.PAGES.profil.
   State in PL.S: segs[brand], vprog[brand], outlets2[brand], staff2[brand], profile, segsGone; tiers stay in PL.S.R[brand].
   Outlet and voucher rules follow the structure of common POS back offices (v7 brief, parts D and H). */
(function () {
  'use strict';
  var P = window.PL, D = window.PLDash;
  if (!P || !D) return;
  var T = P.T, esc = P.esc, ACT = P.ACT, DAY = P.DAY, MIN = P.MIN, HOUR = P.HOUR;
  var npanel = D.npanel, stat = D.stat, pageHead = D.pageHead, btn = D.btn, lbtn = D.lbtn, PAGES = D.PAGES, AFTER = D.AFTER;
  Object.assign(window.ICONS, {
    archive: '<path d="M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10"/><path d="M10 12l4 0"/>',
    upload: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 9l5 -5l5 5"/><path d="M12 4l0 12"/>',
    key: '<path d="M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0"/><path d="M15 9h.01"/>',
    'current-location': '<path d="M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0"/><path d="M12 2l0 2"/><path d="M12 20l0 2"/><path d="M20 12l2 0"/><path d="M2 12l2 0"/>',
    'device-desktop': '<path d="M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-10"/><path d="M7 20h10"/><path d="M9 16v4"/><path d="M15 16v4"/>',
    'file-import': '<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M5 13v-8a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2h-5.5m-9.5 -2h7m-3 -3l3 3l-3 3"/>',
    'stack-2': '<path d="M12 4l-8 4l8 4l8 -4l-8 -4"/><path d="M4 12l8 4l8 -4"/><path d="M4 16l8 4l8 -4"/>',
    restore: '<path d="M3.06 13a9 9 0 1 0 .49 -4.087"/><path d="M3 4.001v5h5"/><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/>',
    photo: '<path d="M15 8h.01"/><path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12"/><path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5"/><path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3"/>',
    'list-check': '<path d="M3.5 5.5l1.5 1.5l2.5 -2.5"/><path d="M3.5 11.5l1.5 1.5l2.5 -2.5"/><path d="M3.5 17.5l1.5 1.5l2.5 -2.5"/><path d="M11 6l9 0"/><path d="M11 12l9 0"/><path d="M11 18l9 0"/>',
    gauge: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M13.41 10.59l2.59 -2.59"/><path d="M7 12a5 5 0 0 1 5 -5"/>',
    'address-book': '<path d="M20 6v12a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2"/><path d="M10 16h6"/><path d="M11 11a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M4 8h3"/><path d="M4 12h3"/><path d="M4 16h3"/>',
    template: '<path d="M4 5a1 1 0 0 1 1 -1h14a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-14a1 1 0 0 1 -1 -1l0 -2"/><path d="M4 13a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -6"/><path d="M14 12l6 0"/><path d="M14 16l6 0"/><path d="M14 20l6 0"/>',
    'map-2': '<path d="M12 18.5l-3 -1.5l-6 3v-13l6 -3l6 3l6 -3v7.5"/><path d="M9 4v13"/><path d="M15 7v5.5"/><path d="M21.121 20.121a3 3 0 1 0 -4.242 0c.418 .419 1.125 1.045 2.121 1.879c1.051 -.89 1.759 -1.516 2.121 -1.879"/><path d="M19 18v.01"/>',
    'user-cog': '<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h2.5"/><path d="M17.001 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M19.001 15.5v1.5"/><path d="M19.001 21v1.5"/><path d="M22.032 17.25l-1.299 .75"/><path d="M17.27 20l-1.3 .75"/><path d="M15.97 17.25l1.3 .75"/><path d="M20.733 20l1.3 .75"/>'
  });
  var app = document.getElementById('app');

  /* ── shared helpers ── */
  var rerender = D.render, DN = D.DN, total = D.total, av = D.av;
  function bk() { return P.brand(); }
  function perBrand(k, init) { var s = P.S; if (!s[k] || typeof s[k] !== 'object') s[k] = {}; var b = bk(); if (!s[k][b]) { s[k][b] = init(b); P.save(); } return s[k][b]; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function by(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function rng(seed) { var h = 2166136261; for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return function () { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }; }
  /* seeded sample text has an English entry; text a user typed is shown as typed */
  function dt(s, seed) { return esc(seed ? T(s) : s); }
  function opt(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + (o[2] ? ' disabled' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function selH(attrs, list, cur, cls) { return '<span class="select' + (cls ? ' ' + cls : '') + '"><select ' + attrs + '>' + opt(list, cur) + '</select><span class="select-chev">' + ic('chevron-down', 16) + '</span></span>'; }
  function inH(attrs, val, pre, suf, cls) { return '<span class="input' + (cls ? ' ' + cls : '') + '">' + (pre ? '<span class="input-suffix">' + pre + '</span>' : '') + '<input ' + attrs + ' value="' + esc(val == null ? '' : val) + '">' + (suf ? '<span class="input-suffix">' + suf + '</span>' : '') + '</span>'; }
  function fld(label, ctrl, o) { o = o || {}; var tg = o.div ? 'div' : 'label'; return '<' + tg + ' class="field' + (o.cls ? ' ' + o.cls : '') + '"><span class="field-label">' + label + (o.req ? ' <span class="field-req">*</span>' : '') + '</span>' + ctrl + (o.hint ? '<span class="field-hint">' + o.hint + '</span>' : '') + (o.err ? '<span class="field-error" id="' + o.err + '" hidden></span>' : '') + '</' + tg + '>'; }
  function tgl(on, attrs, label) { return '<button type="button" class="toggle' + (on ? ' is-on' : '') + '" role="switch" aria-checked="' + !!on + '" ' + (attrs || '') + (label ? ' aria-label="' + esc(label) + '"' : '') + '><span class="toggle-track"><span class="toggle-thumb"></span></span></button>'; }
  function chk(attrs, on, label, dis) { return '<label class="check' + (dis ? ' is-disabled' : '') + '"><input type="checkbox" ' + attrs + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '><span class="check-box">' + ic('check', 14) + '</span><span class="check-label">' + label + '</span></label>'; }
  function tag(kind, label, title) { return '<span class="tag ' + (kind ? 'tag-' + kind + ' ' : '') + 'tag-sm"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + label + '</span>'; }
  /* 2 Dec 2026 (Thomas): every call to action for a feature that is not live yet is this disabled button */
  function soonBtn() { return '<button type="button" class="btn btn-secondary btn-sm btn-soon" disabled aria-disabled="true">' + ic('hourglass', 16) + '<span class="btn-label">' + T('Segera hadir') + '</span></button>'; }
  function segTabs(act, list, cur, extra) { return '<div class="tabs-segmented tabs-sm"' + (extra || '') + '>' + list.map(function (o) { return '<button type="button" class="tab' + (String(cur) === String(o[0]) ? ' is-active' : '') + '" data-act="' + act + '" data-v="' + esc(o[0]) + '"' + (o[2] || '') + ' aria-pressed="' + (String(cur) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function trow(title, hint, ctrl) { return '<div class="pg-trow"><span class="pg-trow-text"><span class="t-strong">' + title + '</span>' + (hint ? '<span class="t-small sec">' + hint + '</span>' : '') + '</span>' + ctrl + '</div>'; }
  function isoDay(t) { if (!t) return ''; var d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fromIso(s, end) { var p = String(s || '').split('-'); if (p.length !== 3) return 0; var d = new Date(+p[0], +p[1] - 1, +p[2], end ? 23 : 0, end ? 59 : 0); return isNaN(d) ? 0 : d.getTime(); }
  var okEmail = P.emailOk;
  function showErr(md, id, msg) { var e = (md ? md.el : document).querySelector('#' + id); if (!e) return; e.textContent = msg || ''; e.hidden = !msg; }
  function download(name, text) {
    try { var b = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); } catch (e) {}
  }
  function csv(rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",;\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n'); }
  function confirmBox(o) {
    var md = P.modal({ title: o.title, desc: o.desc, width: o.width || 460, body: o.body || '',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button>' + (o.alt ? '<button type="button" class="btn btn-secondary" id="cfAlt">' + (o.alt.icon ? ic(o.alt.icon, 18) : '') + '<span class="btn-label">' + o.alt.label + '</span></button>' : '') + (o.go ? '<button type="button" class="btn ' + (o.safe ? 'btn-primary' : 'btn-danger') + '" id="cfGo">' + (o.icon ? ic(o.icon, 18) : '') + '<span class="btn-label">' + o.go + '</span></button>' : '') });
    var g = md.el.querySelector('#cfGo'), a = md.el.querySelector('#cfAlt');
    if (g) g.onclick = function () { md.close(); o.ok(); };
    if (a) a.onclick = function () { md.close(); o.alt.ok(); };
    return md;
  }
  function profile() { var s = P.S; if (!s.profile || typeof s.profile !== 'object') s.profile = { name: 'Sinta Wirawan', email: 'sinta.wirawan@example.com', phone: '081299001122' }; return s.profile; }
  function who() { return profile().name || 'Sinta Wirawan'; }
  function audit(what, v) { P.addAudit(who(), what, v || {}); }
  /* audit variables keep what was saved: tier ids, reasons. Show them for the active brand (same as dashboard.js). */
  ACT.pgGo = function (el) { location.hash = el.getAttribute('href'); };

  /* ══════════ C. Segmen ══════════ */
  var FIELDS = {
    tag: ['Tag', 'tag', [['has', 'punya'], ['not', 'tidak punya']]],
    tier: ['Tier', 'crown', [['is', 'adalah'], ['gte', 'minimal'], ['not', 'bukan']]],
    last: ['Terakhir datang', 'clock', [['within', 'dalam'], ['over', 'lebih dari']]],
    spend: ['Belanja', 'receipt', [['gte', 'minimal'], ['lte', 'maksimal']]],
    visits: ['Jumlah kunjungan', 'map-pin', [['gte', 'minimal'], ['lte', 'maksimal']]],
    consent: ['Izin saluran', 'shield-check', [['is', 'adalah']]],
    source: ['Sumber daftar', 'route', [['is', 'adalah'], ['not', 'bukan']]],
    bday: ['Bulan ulang tahun', 'cake', [['is', 'adalah']]]
  };
  var FORDER = ['tag', 'tier', 'last', 'spend', 'visits', 'consent', 'source', 'bday'];
  var PERIODS = [['30', '30 hari'], ['90', '90 hari'], ['365', '12 bulan']];
  var CONSENT = [['email', 'Email diizinkan'], ['wa', 'WhatsApp diizinkan'], ['both', 'Email dan WhatsApp'], ['none', 'Tanpa izin promo']];
  /* source ids and labels as in core (P.SOURCES); the fallback list is for older saves */
  var SOURCES = (function () { var s = P.SOURCES || { qr: 'QR meja', invite: 'Undangan kasir', wa: 'WhatsApp "DAFTAR"', kol: 'Kode KOL', web: 'Website', manual: 'Ditambah manual' }; return ['qr', 'invite', 'wa', 'kol', 'web', 'manual'].map(function (k) { return [k, s[k] || k]; }); })();
  var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var AUTO_TAGS = ['Email + WhatsApp', 'WhatsApp saja', 'Email saja', 'Tanpa promo'];
  var MON3 = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'], MON3E = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  /* member fields from core v7: m.tags (staff tags), m.src {k, at, oi, code} (sign-up source), promoWa/promoEmail (current consent),
     P.ctag(m) (system tag from consent), P.TAGS0 (sample tags), P.SOURCES (labels). Read defensively: older saves may lack them. */
  function consentOf(m) { var c = m.consent || {}; return { email: c.email != null ? !!c.email : !!m.promoEmail, wa: c.wa != null ? !!c.wa : c.whatsapp != null ? !!c.whatsapp : !!m.promoWa }; }
  function autoTag(m) { if (P.ctag) return P.ctag(m); var c = consentOf(m); return c.email && c.wa ? 'Email + WhatsApp' : c.wa ? 'WhatsApp saja' : c.email ? 'Email saja' : 'Tanpa promo'; }
  function tagsOf(m) { var t = (Array.isArray(m.tags) ? m.tags : []).slice(); var a = autoTag(m); if (t.indexOf(a) < 0) t.push(a); return t; }
  function allTags() { var o = (P.TAGS0 || []).slice(); P.S.members.forEach(function (m) { (Array.isArray(m.tags) ? m.tags : []).forEach(function (t) { if (o.indexOf(t) < 0) o.push(t); }); }); AUTO_TAGS.forEach(function (t) { if (o.indexOf(t) < 0) o.push(t); }); return o; }
  function tagLabel(t) { return AUTO_TAGS.indexOf(t) >= 0 || (P.TAGS0 || []).indexOf(t) >= 0 || (P.lang() === 'en' && window.EN && (t in window.EN)) ? T(t) : t; }
  function srcOf(m) {
    var s = m.src || m.source, k = '';
    if (s) k = String(typeof s === 'string' ? s : (s.k || s.kind || s.type || s.channel || '')).toLowerCase();
    if (!k) { var j = P.S.log.filter(function (l) { return l.kind === 'join' && l.memberId === m.id; })[0]; k = j ? String(j.by || '').toLowerCase() : m.pending ? 'invite' : ''; }
    if (/qr/.test(k)) return 'qr'; if (/invite|kasir|cashier|undang/.test(k)) return 'invite'; if (/^wa$|whats|daftar/.test(k)) return 'wa'; if (/kol|kreator|creator/.test(k)) return 'kol'; if (/web|site/.test(k)) return 'web';
    return 'manual';
  }
  function bdayMonth(m) {
    var d = m.dob || m.birthDate || m.birthday; if (d) { var t = new Date(d); if (!isNaN(t)) return t.getMonth(); }
    var s = String(m.bday || '').toLowerCase().match(/[a-z]{3}/); if (!s) return -1;
    var i = MON3.indexOf(s[0]); return i >= 0 ? i : MON3E.indexOf(s[0]);
  }
  function inWindow(m, days, kind) {
    var since = Date.now() - days * DAY, n = 0;
    P.S.log.forEach(function (l) { if (l.memberId === m.id && l.kind === 'sale' && !l.void && l.at >= since) n += kind === 'spend' ? l.amount : 1; });
    return n;
  }
  function spendIn(m, days) { if (days >= 365) return m.spend; var est = P.daysSince(m.last) <= days ? Math.round(m.spend * days / 365) : 0; return Math.max(inWindow(m, days, 'spend'), est); }
  function visitsIn(m, days) { if (days >= 365) return m.visits; var life = Math.max(30, P.daysSince(m.joined)), est = P.daysSince(m.last) <= days ? Math.round(m.visits * Math.min(days, life) / life) : 0; return Math.max(inWindow(m, days, 'visits'), est); }
  function tierIdx(id) { var ts = P.S.rules.tiers; for (var i = 0; i < ts.length; i++) if (ts[i].id === id) return i; return -1; }
  function condOk(m, c) {
    var v = c.v;
    switch (c.f) {
      case 'tag': var has = tagsOf(m).indexOf(v) >= 0; return c.op === 'not' ? !has : has;
      case 'tier': var i = P.S.rules.tiers.indexOf(P.tierOf(m)), j = tierIdx(v); if (j < 0) return false; return c.op === 'gte' ? i >= j : c.op === 'not' ? i !== j : i === j;
      case 'last': var d = P.daysSince(m.last); return c.op === 'over' ? d > +v : d <= +v;
      case 'spend': var s = spendIn(m, +c.per || 365); return c.op === 'lte' ? s <= +v : s >= +v;
      case 'visits': var n = visitsIn(m, +c.per || 365); return c.op === 'lte' ? n <= +v : n >= +v;
      case 'consent': var k = consentOf(m); return v === 'email' ? k.email : v === 'wa' ? k.wa : v === 'both' ? k.email && k.wa : !k.email && !k.wa;
      case 'source': var so = srcOf(m); return c.op === 'not' ? so !== v : so === v;
      case 'bday': var mo = bdayMonth(m), cur = new Date().getMonth(); return mo === (v === 'this' ? cur : v === 'next' ? (cur + 1) % 12 : +v);
    }
    return true;
  }
  function groupOk(m, g) { return g.match === 'or' ? g.conds.some(function (c) { return condOk(m, c); }) : g.conds.every(function (c) { return condOk(m, c); }); }
  function segOk(m, s) { var gs = s.groups.filter(function (g) { return g.conds.length; }); if (!gs.length) return true; return s.match === 'or' ? gs.some(function (g) { return groupOk(m, g); }) : gs.every(function (g) { return groupOk(m, g); }); }
  /* estimate: the share of demo members that match, applied to the brand's sample total */
  function segCount(s) { var ms = P.S.members, hit = ms.filter(function (m) { return segOk(m, s); }); return { hit: hit, n: hit.length, of: ms.length, est: ms.length ? Math.round(hit.length / ms.length * total()) : 0 }; }
  function condDefault(f) {
    var ts = P.S.rules.tiers;
    return { f: f, op: FIELDS[f][2][0][0], v: f === 'tag' ? allTags()[0] : f === 'tier' ? (ts[1] || ts[0]).id : f === 'last' ? 30 : f === 'spend' ? 500000 : f === 'visits' ? 5 : f === 'consent' ? 'wa' : f === 'source' ? 'qr' : f === 'bday' ? 'this' : '', per: f === 'spend' || f === 'visits' ? '90' : undefined };
  }
  function perLabel(p) { var x = PERIODS.filter(function (o) { return o[0] === String(p); })[0]; return T(x ? x[1] : '12 bulan'); }
  function monthLabel(v) { return v === 'this' ? T('bulan ini') : v === 'next' ? T('bulan depan') : T(MONTHS[+v] || ''); }
  function condText(c) {
    var t;
    switch (c.f) {
      case 'tag': return T(c.op === 'not' ? 'Tidak punya tag {t}' : 'Punya tag {t}', { t: tagLabel(c.v) });
      case 'tier': t = P.S.rules.tiers[tierIdx(c.v)]; t = t ? t.name : P.tn(c.v); return T(c.op === 'gte' ? 'Tier minimal {t}' : c.op === 'not' ? 'Bukan tier {t}' : 'Tier {t}', { t: t });
      case 'last': return T(c.op === 'over' ? 'Tidak datang lebih dari {n} hari' : 'Datang dalam {n} hari terakhir', { n: P.num(+c.v) });
      case 'spend': return T(c.op === 'lte' ? 'Belanja maksimal {rp} dalam {p}' : 'Belanja minimal {rp} dalam {p}', { rp: P.rp(+c.v), p: perLabel(c.per) });
      case 'visits': return T(c.op === 'lte' ? 'Maksimal {n} kunjungan dalam {p}' : 'Minimal {n} kunjungan dalam {p}', { n: P.num(+c.v), p: perLabel(c.per) });
      case 'consent': t = CONSENT.filter(function (o) { return o[0] === c.v; })[0]; return T(t ? t[1] : '');
      case 'source': t = SOURCES.filter(function (o) { return o[0] === c.v; })[0]; return T(c.op === 'not' ? 'Bukan daftar lewat {s}' : 'Daftar lewat {s}', { s: T(t ? t[1] : '') });
      case 'bday': return T('Ulang tahun di {m}', { m: monthLabel(c.v) });
    }
    return '';
  }
  function segSummary(s) {
    var gs = s.groups.filter(function (g) { return g.conds.length; });
    var parts = gs.map(function (g) { return g.conds.map(condText).join(g.match === 'or' ? ' ' + T('atau') + ' ' : ' · '); });
    if (parts.length < 2) return parts[0] || '';
    return parts.map(function (p) { return '(' + p + ')'; }).join(' ' + (s.match === 'or' ? T('atau') : T('dan')) + ' ');
  }
  function segSeed() {
    var t = Date.now();
    return [
      { id: 'cs-belanja', seed: 1, name: 'Belanja besar, izin WhatsApp', match: 'and', at: t - 6 * DAY, groups: [{ match: 'and', conds: [{ f: 'spend', op: 'gte', v: 1500000, per: '365' }, { f: 'consent', op: 'is', v: 'wa' }] }] },
      { id: 'cs-setia', seed: 1, name: 'Pelanggan setia yang mulai jarang datang', match: 'and', at: t - 13 * DAY, groups: [{ match: 'and', conds: [{ f: 'visits', op: 'gte', v: 20, per: '365' }, { f: 'last', op: 'over', v: 7 }] }] },
      { id: 'cs-kol', seed: 1, name: 'Pengikut KOL atau mahasiswa', match: 'or', at: t - 21 * DAY, groups: [{ match: 'and', conds: [{ f: 'source', op: 'is', v: 'kol' }] }, { match: 'and', conds: [{ f: 'tag', op: 'has', v: 'Mahasiswa' }] }] }
    ];
  }
  function segs() { return perBrand('segs', segSeed); }
  function findSeg(id) { return by(segs(), id); }
  function segName(s) { return dt(s.name, s.seed); }
  /* own segments and tiers are registered in PLDash.SEGS so the campaign composer (#/kampanye/baru?seg=<id>) can count them */
  function syncSegs() {
    var all = P.S.segs || {};
    function reg(s) { D.SEGS[s.id] = { name: s.name, custom: true, n: function () { var cur = findSeg(s.id) || s; return segCount(cur).est; } }; }
    Object.keys(all).forEach(function (b) { (all[b] || []).forEach(reg); });
    segs().forEach(reg);
    var gone = P.S.segsGone || {}; Object.keys(gone).forEach(function (id) { if (!D.SEGS[id]) D.SEGS[id] = { name: gone[id], custom: true, n: function () { return 0; } }; });
    P.S.rules.tiers.forEach(function (t) { D.SEGS['tier-' + t.id] = { name: t.name, tier: true, n: function () { return tierCounts(P.S.rules)[tierIdx(t.id)] || 0; } }; });
  }

  function presetCard(k) {
    var s = D.SEGS[k], n = s.n(), tot = total();
    /* 2 Dec 2026 (Thomas, review 30 Nov): generated segments are not live yet. Each card says so and its buttons are a disabled Coming Soon button. */
    return '<div class="seg-card is-soon"><div class="seg-soon">' + ic('hourglass', 14) + '<span>' + T('Segera hadir') + '</span></div><div class="row between"><span class="row" style="min-width:0"><span class="hub-card-icon" style="width:36px;height:36px">' + ic(s.icon, 18) + '</span><span class="t-h3 ellip">' + T(s.name) + '</span></span>' + tag('', T('{p}% member', { p: Math.round(n / tot * 100) })) + '</div>' +
      '<span class="t-small sec">' + T(s.rule) + '</span>' + stat(P.num(n), T('member'), T('Belanja rata-rata {rp} dalam 12 bulan', { rp: P.rp(DN().avg[k]) })) +
      '<p class="t-small sec grow">' + T(s.tip) + '</p><div class="row wrap">' + soonBtn() + '</div></div>';
  }
  function tierSegCard() {
    var ts = P.S.rules.tiers, cnt = tierCounts(P.S.rules);
    return '<div class="seg-card"><div class="row between"><span class="row" style="min-width:0"><span class="hub-card-icon" style="width:36px;height:36px">' + ic('crown', 18) + '</span><span class="t-h3 ellip">' + T('Per tier') + '</span></span>' + tag('', T('{n} tier', { n: ts.length })) + '</div>' +
      '<span class="t-small sec">' + T('Member dikelompokkan menurut tier sekarang') + '</span>' +
      '<div class="pg-tier-rows grow">' + ts.map(function (t, i) { return '<div class="pg-tier-row">' + P.tierTag(t, true) + '<span class="num t-strong">' + P.num(cnt[i] || 0) + '</span><a class="btn btn-ghost btn-sm" href="#/kampanye/baru?seg=tier-' + t.id + '" aria-label="' + esc(T.text('Kirim campaign ke tier {t}', { t: t.name })) + '">' + ic('send', 16) + '<span class="btn-label">' + T('Kirim') + '</span></a></div>'; }).join('') + '</div>' +
      '<div class="row wrap">' + lbtn(T('Atur tier'), 'crown', '#/tier') + '</div></div>';
  }
  var segDraft = null;
  PAGES.segmen = function (r) {
    syncSegs();
    if (r.id) return segEditor(r);
    segDraft = null;
    var own = segs();
    var rows = own.map(function (s) {
      var c = segCount(s), sum = segSummary(s);
      return '<tr class="is-clickable" data-act="segOpen" data-id="' + s.id + '"><td><span class="stack pg-cell" style="--gap:2px"><span class="t-strong ellip" title="' + esc(s.seed ? T(s.name) : s.name) + '">' + segName(s) + '</span><span class="t-small sec ellip pg-only-m" title="' + esc(sum) + '">' + esc(sum) + '</span></span></td>' +
        '<td class="hide-m"><span class="pg-rule ellip" title="' + esc(sum) + '">' + esc(sum) + '</span></td><td class="al-right num">' + P.num(c.est) + '</td><td class="hide-m">' + P.fdate(s.at || Date.now(), true) + '</td>' +
        '<td class="al-right"><a class="btn btn-ghost btn-sm" data-act="pgGo" href="#/kampanye/baru?seg=' + s.id + '">' + ic('send', 16) + '<span class="btn-label">' + T('Kirim campaign') + '</span></a></td></tr>';
    }).join('');
    return pageHead(T('Segmen'), T('Buat segmen sendiri dari data member. Jumlah member dihitung ulang setiap malam.'), lbtn(T('Buat segmen'), 'plus', '#/segmen/buat', 'primary')) +
      '<div class="npanel"><header class="npanel-head"><span class="npanel-title">' + ic('filter', 16) + T('Segmen sendiri') + '<span class="npanel-count num">' + own.length + '</span></span><span class="npanel-action t-small sec">' + T('Perkiraan dari data contoh') + '</span></header><div class="npanel-body pad-none">' +
      (own.length ? '<div class="dtable-wrap"><table class="dtable pg-segs"><thead><tr><th>' + T('Segmen') + '</th><th class="hide-m">' + T('Aturan') + '</th><th class="al-right">' + T('Perkiraan member') + '</th><th class="hide-m">' + T('Diubah') + '</th><th class="al-right"><span class="sr-only">' + T('Aksi') + '</span></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<div class="pg-empty">' + ic('filter', 24) + '<span class="t-strong">' + T('Belum ada segmen sendiri') + '</span><span class="t-small sec">' + T('Gabungkan tag, tier, kunjungan, belanja, izin, sumber daftar, dan bulan ulang tahun.') + '</span>' + lbtn(T('Buat segmen'), 'plus', '#/segmen/buat', 'primary') + '</div>') +
      '</div></div>' +
      '<div class="pg-sec-head"><h2 class="t-h3">' + T('Generate segmen') + '</h2><span class="t-small sec">' + T('Contoh dari aktivitas member di data demo') + '</span></div>' +
      '<div class="seg-cards">' + ['new', 'active', 'risk', 'lapsed', 'top'].map(presetCard).join('') + tierSegCard() + '</div>';
  };
  ACT.segOpen = function (el) { location.hash = '#/segmen/' + el.dataset.id; };

  function valueCtrl(c, g, i) {
    var a = 'data-rb="v" data-g="' + g + '" data-c="' + i + '" aria-label="' + esc(T.text('Nilai')) + '"';
    switch (c.f) {
      case 'tag': var tl = allTags(); if (tl.indexOf(c.v) < 0) tl.push(c.v); return selH(a, tl.map(function (t) { return [t, tagLabel(t)]; }), c.v);
      case 'tier': return selH(a, P.S.rules.tiers.map(function (t) { return [t.id, t.name]; }), c.v);
      case 'last': return inH(a + ' type="number" min="0" step="1" inputmode="numeric"', c.v, '', T('hari'));
      case 'spend': return inH(a + ' data-rp type="text" inputmode="numeric"', P.rpFmt(c.v), 'Rp', '');
      case 'visits': return inH(a + ' type="number" min="0" step="1" inputmode="numeric"', c.v, '', T('kali'));
      case 'consent': return selH(a, CONSENT.map(function (o) { return [o[0], T(o[1])]; }), c.v);
      case 'source': return selH(a, SOURCES.map(function (o) { return [o[0], T(o[1])]; }), c.v);
      case 'bday': return selH(a, [['this', T('Bulan ini')], ['next', T('Bulan depan')]].concat(MONTHS.map(function (m, k) { return [String(k), T(m)]; })), c.v);
    }
    return '';
  }
  function condRow(c, g, i) {
    var F = FIELDS[c.f], per = c.f === 'spend' || c.f === 'visits';
    return '<div class="rb-cond' + (per ? ' has-per' : '') + '"><span class="rb-ic">' + ic(F[1], 16) + '</span>' +
      selH('data-rb="f" data-g="' + g + '" data-c="' + i + '" aria-label="' + esc(T.text('Data')) + '"', FORDER.map(function (k) { return [k, T(FIELDS[k][0])]; }), c.f, 'rb-f') +
      selH('data-rb="op" data-g="' + g + '" data-c="' + i + '" aria-label="' + esc(T.text('Cara cocok')) + '"', F[2].map(function (o) { return [o[0], T(o[1])]; }), c.op, 'rb-op') +
      '<span class="rb-v">' + valueCtrl(c, g, i) + '</span>' +
      (per ? selH('data-rb="per" data-g="' + g + '" data-c="' + i + '" aria-label="' + esc(T.text('Periode')) + '"', PERIODS.map(function (o) { return [o[0], T(o[1])]; }), c.per, 'rb-per') : '') +
      '<button type="button" class="icon-btn icon-btn-sm rb-del" data-act="rbDel" data-g="' + g + '" data-c="' + i + '" aria-label="' + esc(T.text('Hapus syarat')) + '" title="' + esc(T.text('Hapus syarat')) + '">' + ic('x', 16) + '</button></div>';
  }
  function countHtml(c) {
    var tot = total(), pct = tot ? c.est / tot * 100 : 0;
    return stat(P.num(c.est), T('member'), T('{n} dari {of} member contoh cocok', { n: c.n, of: c.of })) +
      '<div class="pbar mt-12"><span style="width:' + Math.min(100, pct).toFixed(1) + '%"></span></div>' +
      '<p class="t-small muted mt-8">' + T('Perkiraan dari data contoh: bagian member contoh yang cocok, dikali {n} member {b}. Angka asli dihitung ulang setiap malam.', { n: P.num(tot), b: esc(P.BRAND.name) }) + '</p>';
  }
  function matchList(c) {
    if (!c.hit.length) return '<p class="t-small sec">' + T('Belum ada member contoh yang cocok. Coba longgarkan syaratnya.') + '</p>';
    return '<div class="pg-mlist">' + c.hit.slice(0, 8).map(function (m) { return '<a class="pg-mrow link-quiet" href="#/member/' + m.id + '">' + P.avatar(m, 28) + '<span class="stack grow" style="--gap:0;min-width:0"><span class="t-strong ellip">' + esc(m.name) + '</span><span class="t-small sec ellip">' + T('Terakhir datang {a}', { a: P.ago(m.last) }) + '</span></span>' + P.tierTag(P.tierOf(m), true) + '</a>'; }).join('') + '</div>' +
      (c.hit.length > 8 ? '<p class="t-small sec mt-8">' + T('dan {n} lainnya', { n: c.hit.length - 8 }) + '</p>' : '');
  }
  function segEditor(r) {
    var key = bk() + '|' + r.id;
    if (!segDraft || segDraft.key !== key) {
      var ex = r.id === 'buat' ? null : findSeg(r.id);
      if (!ex && r.id !== 'buat') return pageHead(T('Segmen tidak ditemukan'), T('Segmen ini sudah dihapus atau milik brand lain.'), '', ['#/segmen', T('Segmen')]);
      segDraft = { key: key, isNew: !ex, s: ex ? clone(ex) : { id: P.uid('cs-'), name: '', match: 'and', groups: [{ match: 'and', conds: [condDefault('last'), condDefault('consent')] }] } };
      if (ex && ex.seed) segDraft.s.name = T(ex.name);
    }
    var s = segDraft.s, c = segCount(s), many = s.groups.length > 1;
    var groups = s.groups.map(function (g, gi) {
      var conds = g.conds.map(function (cd, i) { return (i ? '<div class="rb-join"><span>' + (g.match === 'or' ? T('atau') : T('dan')) + '</span></div>' : '') + condRow(cd, gi, i); }).join('');
      return (gi ? '<div class="rb-gjoin"><span>' + (s.match === 'or' ? T('atau') : T('dan')) + '</span></div>' : '') +
        '<div class="rb-group"><div class="rb-ghead"><span class="t-strong">' + (many ? T('Kondisi {n}', { n: gi + 1 }) : T('Kondisi')) + '</span>' +
        (g.conds.length > 1 ? segTabs('rbMatch', [['and', T('Semua syarat')], ['or', T('Salah satu')]], g.match, ' data-g="' + gi + '" role="group" aria-label="' + esc(T.text('Cara cocok grup {n}', { n: gi + 1 })) + '"').replace(/data-act="rbMatch"/g, 'data-act="rbMatch" data-g="' + gi + '"') : '') +
        (many ? '<button type="button" class="icon-btn icon-btn-sm" data-act="rbDelGroup" data-g="' + gi + '" aria-label="' + esc(T.text('Hapus grup {n}', { n: gi + 1 })) + '" title="' + esc(T.text('Hapus grup')) + '">' + ic('trash', 16) + '</button>' : '') + '</div>' +
        (conds || '<p class="t-small sec">' + T('Grup ini belum punya syarat.') + '</p>') +
        '<button type="button" class="btn btn-ghost btn-sm rb-add" data-act="rbAdd" data-g="' + gi + '">' + ic('plus', 16) + '<span class="btn-label">' + T('Tambah syarat') + '</span></button></div>';
    }).join('');
    var rules = '<div class="stack" style="--gap:16px">' +
      fld(T('Nama segmen'), inH('id="rbName" data-rb="name" maxlength="60" autocomplete="off" placeholder="' + esc(T.text('Contoh: Pelanggan setia di Kelapa Gading')) + '"', s.name), { req: 1, err: 'rbNameErr' }) +
      '<div class="rb-mcount" id="rbCountM">' + mCount(c) + '</div>' +
      (many ? '<div class="rb-top"><span class="t-small sec">' + T('Member masuk segmen bila') + '</span>' + segTabs('rbTop', [['and', T('semua grup cocok')], ['or', T('salah satu grup cocok')]], s.match) + '</div>' : '') +
      /* 5 Dec 2026 (Thomas): one condition block, no grouping. Segments saved with more groups still show and can lose groups. */
      '<div class="rb-groups">' + groups + '</div></div>';
    return pageHead(segDraft.isNew ? T('Segmen baru') : segName(findSeg(s.id) || s), segDraft.isNew ? T('Pilih syarat. Jumlah member terlihat langsung.') : T('Ubah syarat. Jumlah member terlihat langsung.'),
      lbtn(T('Batal'), '', '#/segmen', 'ghost') + btn(T('Simpan segmen'), 'device-floppy', 'data-act="segSave"', 'primary'), ['#/segmen', T('Segmen')]) +
      '<div class="dash-2 rb-layout">' + npanel(T('Aturan segmen'), 'filter', rules) +
      '<div class="stack rb-side" style="--gap:16px">' + npanel(T('Perkiraan jumlah'), 'users', '<div id="rbCount">' + countHtml(c) + '</div>') +
      npanel(T('Member contoh yang cocok'), 'list-check', '<div id="rbList">' + matchList(c) + '</div>') +
      (segDraft.isNew ? '' : npanel(T('Pakai atau hapus'), 'settings', '<div class="stack" style="--gap:12px"><p class="t-small sec">' + T('Kirim campaign ke segmen ini, atau hapus bila tidak dipakai lagi. Campaign yang sudah terkirim tetap tercatat.') + '</p><div class="row wrap">' + lbtn(T('Kirim campaign'), 'send', '#/kampanye/baru?seg=' + s.id, 'secondary') + btn(T('Hapus segmen'), 'trash', 'data-act="segDel"', 'ghost') + '</div></div>')) +
      '</div></div>';
  }
  function mCount(c) { return '<span class="t-strong num">' + T('Sekitar {n} member', { n: P.num(c.est) }) + '</span><span class="t-small sec">' + T('Perkiraan dari data contoh') + '</span>'; }
  function refreshCount() {
    if (!segDraft) return;
    var c = segCount(segDraft.s), a = document.getElementById('rbCount'), m = document.getElementById('rbCountM'), l = document.getElementById('rbList');
    if (a) a.innerHTML = countHtml(c); if (m) m.innerHTML = mCount(c); if (l) l.innerHTML = matchList(c);
  }
  function rbSet(el) {
    var k = el.dataset.rb, s = segDraft && segDraft.s; if (!s) return;
    if (k === 'name') { s.name = el.value; showErr(null, 'rbNameErr', ''); return; }
    var g = s.groups[+el.dataset.g], c = g && g.conds[+el.dataset.c]; if (!c) return;
    if (k === 'f') { if (c.f !== el.value) { g.conds[+el.dataset.c] = condDefault(el.value); rerender(); } return; }
    if (k === 'v') c.v = el.hasAttribute('data-rp') ? P.rpParse(el.value) : el.type === 'number' ? Math.max(0, +el.value || 0) : el.value; else c[k] = el.value;
    refreshCount();
  }
  AFTER.segmen = function (r) {
    if (!r.id) return;
    var root = app.querySelector('.rb-layout'); if (!root) return;
    root.addEventListener('change', function (e) { var el = e.target.closest('[data-rb]'); if (el) rbSet(el); });
    root.addEventListener('input', function (e) { var el = e.target.closest('input[data-rb]'); if (el) rbSet(el); });
  };
  function rbKeepName() { var n = document.getElementById('rbName'); if (n && segDraft) segDraft.s.name = n.value; }
  ACT.rbAdd = function (el) { rbKeepName(); var g = segDraft.s.groups[+el.dataset.g]; if (g.conds.length >= 8) return; var used = g.conds.map(function (c) { return c.f; }), f = FORDER.filter(function (k) { return used.indexOf(k) < 0; })[0] || 'tag'; g.conds.push(condDefault(f)); rerender(); };
  ACT.rbDel = function (el) { rbKeepName(); var g = segDraft.s.groups[+el.dataset.g]; g.conds.splice(+el.dataset.c, 1); rerender(); };
  ACT.rbAddGroup = function () { rbKeepName(); if (segDraft.s.groups.length >= 4) return; segDraft.s.groups.push({ match: 'and', conds: [condDefault('tag')] }); rerender(); };
  ACT.rbDelGroup = function (el) { rbKeepName(); segDraft.s.groups.splice(+el.dataset.g, 1); if (!segDraft.s.groups.length) segDraft.s.groups.push({ match: 'and', conds: [] }); rerender(); };
  ACT.rbMatch = function (el) { rbKeepName(); segDraft.s.groups[+el.dataset.g].match = el.dataset.v; rerender(); };
  ACT.rbTop = function (el) { rbKeepName(); segDraft.s.match = el.dataset.v; rerender(); };
  ACT.segSave = function () {
    rbKeepName();
    var d = segDraft, s = d.s, nm = String(s.name || '').trim(), list = segs(), ex = findSeg(s.id);
    if (!nm) { showErr(null, 'rbNameErr', T('Beri nama segmen.')); var i = document.getElementById('rbName'); if (i) i.focus(); return; }
    if (list.some(function (x) { return x.id !== s.id && (x.seed ? T(x.name) : x.name).toLowerCase() === nm.toLowerCase(); })) { showErr(null, 'rbNameErr', T('Nama ini sudah dipakai segmen lain.')); return; }
    s.groups = s.groups.filter(function (g) { return g.conds.length; }); delete s.asGroup;
    if (!s.groups.length) { s.groups = [{ match: 'and', conds: [] }]; P.toast(T('Tambahkan minimal satu syarat.'), 'alert-triangle'); rerender(); return; }
    if (ex && ex.seed && nm === T(ex.name)) { s.name = ex.name; s.seed = 1; } else { s.name = nm; delete s.seed; }
    s.at = Date.now();
    if (ex) list[list.indexOf(ex)] = s; else list.unshift(s);
    audit(ex ? 'Mengubah segmen {m}' : 'Membuat segmen {m}', { m: nm }); P.save(); syncSegs(); segDraft = null;
    location.hash = '#/segmen'; P.toast(T('Segmen disimpan. Bisa dipakai di campaign.'));
  };
  ACT.segDel = function () {
    var s = segDraft && findSeg(segDraft.s.id); if (!s) return;
    var nm = s.seed ? T(s.name) : s.name, usedBy = P.S.campaigns.filter(function (k) { return k.seg === s.id; }).length;
    confirmBox({ title: T('Hapus segmen {n}?', { n: nm }), desc: T('Segmen hilang dari daftar dan dari pilihan campaign. Tindakan ini tidak bisa dikembalikan.'),
      body: usedBy ? '<div class="info-note">' + ic('info-circle', 16) + '<span>' + T('{n} campaign memakai segmen ini. Campaign itu tetap tercatat dengan nama segmen.', { n: usedBy }) + '</span></div>' : '',
      go: T('Hapus segmen'), icon: 'trash', ok: function () {
        var list = segs(); list.splice(list.indexOf(s), 1);
        if (usedBy) { P.S.segsGone = P.S.segsGone || {}; P.S.segsGone[s.id] = nm; } else delete D.SEGS[s.id];
        audit('Menghapus segmen {m}', { m: nm }); P.save(); segDraft = null; syncSegs(); location.hash = '#/segmen'; P.toast(T('Segmen dihapus'), 'trash');
      } });
  };

  /* ══════════ D. Voucher ══════════ */
  function mkCode(pre, tg, r) { return pre + '-' + tg + '-' + P.rand10(r); }
  function grp(id, type, value, o) { var g = { id: id, name: '', type: type, value: value, maxDisc: 0, minSpend: 0, outlets: 'all', items: 'all', perMember: 1, use: 'single', usesPerCode: 1, limit: 0, stack: false, active: true, days: [0, 1, 2, 3, 4, 5, 6], hours: null, codes: [] }; for (var k in o) g[k] = o[k]; return g; }
  function vSeed(b) {
    var x = P.brandInfo(b), pre = x.prefix, r = rng('vprog-' + b), t = Date.now(), outs = x.outlets;
    var val = { kamtono: [20000, 50000, 15000, 20000, 60000, 150000], mendaya: [50000, 100000, 25000, 30000, 150000, 300000], bobs: [10000, 25000, 10000, 15000, 40000, 100000] }[b] || [20000, 50000, 15000, 20000, 60000, 150000];
    function codes(tg, n, used, days) {
      var a = [], seen = {};
      while (a.length < n) { var c = mkCode(pre, tg, r); if (!seen[c]) { seen[c] = 1; a.push({ c: c, used: 0 }); } }
      for (var u = 0; u < used;) { var i = Math.floor(r() * n); if (!a[i].used) { a[i].used = 1; a[i].at = t - Math.round((1 + r() * days) * DAY); a[i].outlet = outs[Math.floor(r() * outs.length)]; u++; } }
      return a;
    }
    function k(v) { return v >= 1000 ? Math.round(v / 1000) + 'K' : String(v); }
    return [
      { id: 'vp-open', seed: 1, name: 'Voucher Opening', desc: 'Dibagikan di acara pembukaan outlet.', start: t - 20 * DAY, end: t + 40 * DAY, active: true, archived: false, created: t - 24 * DAY, groups: [
        grp('vg-a', 'rp', val[0], { minSpend: val[4], codes: codes(k(val[0]), 40, 9, 18) }),
        grp('vg-b', 'rp', val[1], { minSpend: val[5], codes: codes(k(val[1]), 20, 3, 18) })] },
      { id: 'vp-kantor', seed: 1, name: 'Kerja sama kantor', desc: 'Satu kode bersama untuk karyawan kantor di sekitar outlet.', start: t - 60 * DAY, end: t + 120 * DAY, active: true, archived: false, created: t - 62 * DAY, groups: [
        grp('vg-k', 'pct', 10, { maxDisc: val[1] / 2, use: 'multi', usesPerCode: 200, perMember: 4, days: [1, 2, 3, 4, 5], hours: { from: '11:00', to: '14:00' }, codes: [{ c: pre + '-KANTOR10', used: 37, at: t - 2 * DAY, outlet: outs[0] }] })] },
      { id: 'vp-lebaran', seed: 1, name: 'Promo Lebaran 2026', desc: 'Program musiman yang sudah selesai.', start: t - 260 * DAY, end: t - 230 * DAY, active: true, archived: false, created: t - 265 * DAY, groups: [
        grp('vg-l', 'rp', val[2], { minSpend: val[4], codes: codes('LBR', 15, 6, 28).map(function (c) { if (c.used) c.at -= 230 * DAY; return c; }) })] },
      { id: 'vp-kol', seed: 1, name: 'Kolaborasi kreator', desc: 'Kode untuk kreator konten. Belum dibagikan.', start: t + 5 * DAY, end: t + 65 * DAY, active: false, archived: false, created: t - 3 * DAY, groups: [
        grp('vg-c', 'rp', val[3], { codes: codes('KOL', 10, 0, 1) })] }
    ];
  }
  function progs() { return perBrand('vprog', vSeed); }
  function findProg(id) { return by(progs(), id); }
  function cap(g) { return g.use === 'multi' ? Math.max(1, +g.usesPerCode || 1) : 1; }
  function cStat(p, g, c) {
    if (c.used >= cap(g)) return 'used';
    if (c.off || !g.active || !p.active || p.archived) return 'off';
    if (p.end && p.end < Date.now()) return 'exp';
    return c.used ? 'part' : 'free';
  }
  var CST = { free: ['Belum dipakai', 'success'], part: ['Dipakai', 'info'], used: ['Dipakai', ''], exp: ['Kedaluwarsa', 'warning'], off: ['Nonaktif', 'outline'] };
  function gUses(g) { return g.codes.reduce(function (a, c) { return a + (c.used || 0); }, 0); }
  function pUses(p) { return p.groups.reduce(function (a, g) { return a + gUses(g); }, 0); }
  function pCodes(p) { return p.groups.reduce(function (a, g) { return a + g.codes.length; }, 0); }
  function pStat(p) { if (p.archived) return ['Diarsipkan', 'outline']; if (!p.active) return ['Nonaktif', 'outline']; var t = Date.now(); if (p.end && p.end < t) return ['Berakhir', 'warning']; if (p.start && p.start > t) return ['Terjadwal', 'info']; return ['Aktif', 'success']; }
  function pName(p) { return dt(p.name, p.seed); }
  function gName(g) { return g.name ? esc(g.name) : g.type === 'pct' ? esc(T.text('Diskon {p}%', { p: P.dec(g.value) })) : esc(T.text('Potongan {rp}', { rp: P.rp(g.value) })); }
  function gValue(g) { return g.type === 'pct' ? P.dec(g.value) + '%' : P.rp(g.value); }
  function range(p) { return p.start || p.end ? (p.start ? P.fdate(p.start) : T('Sekarang')) + ' – ' + (p.end ? P.fdate(p.end) : T('tanpa batas')) : T('Tanpa batas waktu'); }
  function outlets() { return perBrand('outlets2', oSeed); }
  function oName(id) { var o = by(outlets(), id); return o ? o.name : ''; }
  function allCodes() { var o = {}; progs().forEach(function (p) { p.groups.forEach(function (g) { g.codes.forEach(function (c) { o[c.c] = 1; }); }); }); return o; }
  function codeTag(g) { return g.type === 'pct' ? P.dec(g.value).replace(',', '') + 'P' : g.value >= 1000 ? Math.round(g.value / 1000) + 'K' : String(g.value); }
  function genCodes(g, n, tg) { var have = allCodes(), pre = P.BRAND.prefix, out = []; for (var guard = 0; out.length < n && guard < n * 20; guard++) { var c = mkCode(pre, tg); if (!have[c]) { have[c] = 1; out.push({ c: c, used: 0 }); } } g.codes = g.codes.concat(out); return out.length; }
  function itemsText(it) {
    if (!it || it === 'all') return T('Semua produk');
    var cats = it.cats || [], prods = it.prods || [], parts = [];
    if (cats.length === 1 && !prods.length) { var c = P.BRAND.cats.filter(function (x) { return x[0] === cats[0]; })[0]; return T('Hanya kategori {c}', { c: c ? T(c[1]) : cats[0] }); }
    if (cats.length) parts.push(T('{n} kategori', { n: cats.length })); if (prods.length) parts.push(T('{n} produk', { n: prods.length }));
    return parts.join(', ') || T('Semua produk');
  }
  /* 29 Nov 2026 (iSeller voucher groups): valid days of the week and an optional hour window, e.g. quiet-hour vouchers */
  var DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  function hm(v) { v = String(v || ''); return P.lang() === 'en' ? v : v.replace(':', '.'); }
  function daysText(d) { d = Array.isArray(d) ? d.slice().sort() : [0, 1, 2, 3, 4, 5, 6]; if (d.length === 7) return T('Semua hari'); if (d.join() === '1,2,3,4,5') return T('Senin sampai Jumat'); if (d.join() === '0,6') return T('Akhir pekan'); return d.map(function (i) { return T(DAYS[i]); }).join(', '); }
  function gConds(g) {
    var out = [['receipt', g.minSpend ? T('Min. belanja {rp}', { rp: P.rp(g.minSpend) }) : T('Tanpa minimal belanja')]];
    if (g.type === 'pct') out.push(['discount', g.maxDisc ? T('Maks. potongan {rp}', { rp: P.rp(g.maxDisc) }) : T('Tanpa batas potongan')]);
    var os = g.outlets === 'all' ? [] : g.outlets || [];
    out.push(['building-store', !os.length ? T('Semua outlet') : os.length === 1 ? T('Hanya outlet {o}', { o: esc(oName(os[0])) }) : T('{n} outlet', { n: os.length })]);
    out.push(['tag', itemsText(g.items)]);
    out.push(['user', g.perMember ? T('{n}× per member', { n: g.perMember }) : T('Tanpa batas per member')]);
    out.push(['ticket', g.use === 'multi' ? T('Berulang, {n}× per kode', { n: P.num(cap(g)) }) : T('Sekali pakai per kode')]);
    out.push(['gauge', g.limit ? T('Batas total {n} pemakaian', { n: P.num(g.limit) }) : T('Tanpa batas total')]);
    out.push(['calendar-event', daysText(g.days)]);
    out.push(['clock', g.hours ? T('Jam {a} sampai {b}', { a: hm(g.hours.from), b: hm(g.hours.to) }) : T('Sepanjang hari')]);
    out.push(['stack-2', g.stack ? T('Bisa digabung promo lain') : T('Tidak bisa digabung promo lain')]);
    return out;
  }
  function posLine() { return '<div class="pg-pos">' + ic('plug-connected', 16) + '<span class="pg-pos-text"><span class="t-strong">' + T('Terhubung ke POS: tahap berikutnya') + '</span><span class="sec">' + T('Sekarang kode dibuat dan dicatat di Providea Loyalty. Penukaran langsung di POS menyusul.') + '</span></span></div>'; }
  function sysStats() { var iss = 0, used = 0, on = 0; P.S.vtpl.forEach(function (v) { iss += v.issued; used += v.used; if (v.on) on++; }); return { iss: iss, used: used, on: on }; }

  var vTab = 'live', vf = { pid: '', gid: '', q: '', st: 'all', lim: 12 };
  PAGES.voucher = function (r) {
    if (r.id === 'sys') return sysDetail();
    if (r.id) return progDetail(r.id);
    var list = progs(), live = list.filter(function (p) { return !p.archived; }), arch = list.filter(function (p) { return p.archived; }), sy = sysStats();
    var act = live.filter(function (p) { return pStat(p)[0] === 'Aktif'; }).length + (sy.on ? 1 : 0), free = sy.iss - sy.used, codes = sy.iss, used = sy.used;
    live.forEach(function (p) { p.groups.forEach(function (g) { g.codes.forEach(function (c) { var s = cStat(p, g, c); if (s === 'free' || s === 'part') free++; codes++; if (c.used) used++; }); }); });
    var rows = (vTab === 'live' ? [null].concat(live) : arch).map(function (p) {
      if (!p) return '<tr class="is-clickable" data-act="pvOpen" data-id="sys"><td><span class="stack pg-cell" style="--gap:2px"><span class="row" style="--gap:8px;min-width:0"><span class="t-strong ellip">' + T('Hadiah member') + '</span>' + tag('info', T('Sistem')) + '</span><span class="t-small sec ellip">' + T('Otomatis per member: saat daftar, naik tier, ulang tahun, tukar poin') + '</span></span></td>' +
        '<td class="al-right num hide-m">' + P.S.vtpl.length + '</td><td class="al-right num">' + P.num(sy.iss) + '</td><td class="al-right num hide-m">' + P.num(sy.used) + '</td><td class="hide-m">' + T('Selalu berlaku') + '</td><td>' + tag(sy.on ? 'success' : 'outline', T(sy.on ? 'Aktif' : 'Nonaktif')) + '</td></tr>';
      var st = pStat(p);
      return '<tr class="is-clickable" data-act="pvOpen" data-id="' + p.id + '"><td><span class="stack pg-cell" style="--gap:2px"><span class="t-strong ellip" title="' + esc(p.seed ? T(p.name) : p.name) + '">' + pName(p) + '</span>' + (p.desc ? '<span class="t-small sec ellip" title="' + esc(p.seed ? T(p.desc) : p.desc) + '">' + dt(p.desc, p.seed) + '</span>' : '') + '</span></td>' +
        '<td class="al-right num hide-m">' + p.groups.length + '</td><td class="al-right num">' + P.num(pCodes(p)) + '</td><td class="al-right num hide-m">' + P.num(pUses(p)) + '</td><td class="hide-m nowrap">' + range(p) + '</td><td>' + tag(st[1], T(st[0])) + '</td></tr>';
    }).join('');
    return pageHead(T('Voucher'), T('Program voucher berisi grup nilai. Setiap grup punya kode sendiri.'), btn(T('Buat program'), 'plus', 'data-act="newV"', 'primary')) + posLine() +
      '<div class="kpi-grid mt-16">' + npanel(T('Program aktif'), 'ticket', stat(P.num(act), T('program'), T('Termasuk hadiah member otomatis'))) +
      npanel(T('Kode siap dipakai'), 'discount', stat(P.num(free), T('kode'), T('Belum dipakai dan masih berlaku'))) +
      npanel(T('Tingkat pakai'), 'percentage', stat((codes ? Math.round(used / codes * 100) : 0) + '%', null, T('{a} dari {b} kode sudah dipakai', { a: P.num(used), b: P.num(codes) }))) + '</div>' +
      '<div class="npanel mt-16"><header class="npanel-head"><span class="npanel-title">' + ic('ticket', 16) + T('Program voucher') + '</span><span class="npanel-action">' + segTabs('vTab', [['live', T('Berjalan') + ' <span class="num">' + (live.length + 1) + '</span>'], ['arch', T('Diarsipkan') + ' <span class="num">' + arch.length + '</span>']], vTab) + '</span></header><div class="npanel-body pad-none">' +
      (rows ? '<div class="dtable-wrap"><table class="dtable pg-progs"><thead><tr><th>' + T('Program') + '</th><th class="al-right hide-m">' + T('Grup') + '</th><th class="al-right">' + T('Kode') + '</th><th class="al-right hide-m">' + T('Dipakai') + '</th><th class="hide-m">' + T('Berlaku') + '</th><th>' + T('Status') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<div class="pg-empty">' + ic('archive', 24) + '<span class="t-strong">' + T('Belum ada program yang diarsipkan') + '</span><span class="t-small sec">' + T('Program yang sudah dipakai tidak bisa dihapus. Arsipkan agar tidak tampil di daftar.') + '</span></div>') + '</div></div>';
  };
  ACT.vTab = function (el) { vTab = el.dataset.v; rerender(); };
  ACT.pvOpen = function (el) { location.hash = '#/voucher/' + el.dataset.id; };

  function sysDetail() {
    var tpl = P.S.vtpl, now = Date.now(), vs = P.S.vouchers.slice().sort(function (a, b) { return b.exp - a.exp; });
    var rows = tpl.map(function (v) {
      var pct = v.issued ? Math.round(v.used / v.issued * 100) : 0;
      return '<tr><td><span class="t-strong ellip" title="' + esc(T.text(v.name)) + '">' + esc(T.text(v.name)) + '</span></td><td class="hide-m">' + esc(T.text(v.trigger)) + '</td><td>' + (v.tier === 'all' ? tag('', T('Semua')) : P.tierTag(P.tierById(v.tier) || P.S.rules.tiers[0], true)) + '</td><td class="al-right num hide-m">' + P.num(v.issued) + '</td><td class="al-right num hide-m">' + P.num(v.used) + '</td><td><span class="row" style="--gap:8px;min-width:110px"><span class="pbar grow" style="height:6px"><span style="width:' + pct + '%"></span></span><span class="num t-small">' + pct + '%</span></span></td><td>' + tgl(v.on, 'data-act="vSysOn" data-id="' + v.id + '"', T(v.name)) + '</td></tr>';
    }).join('');
    var codes = vs.map(function (v) {
      var m = P.member(v.memberId), s = v.used ? 'used' : v.exp < now ? 'exp' : 'free';
      return '<tr><td class="num t-strong nowrap">' + esc(P.vcode(v.code)) + '</td><td><span class="ellip" title="' + esc(T.text(v.title)) + '">' + esc(T.text(v.title)) + '</span></td><td class="hide-m">' + (m ? '<a class="link-quiet" href="#/member/' + m.id + '">' + esc(m.name) + '</a>' : '') + '</td><td>' + tag(CST[s][1], T(CST[s][0])) + '</td><td class="hide-m nowrap">' + (v.used ? P.fdate(v.used.at) : P.fdate(v.exp)) + '</td></tr>';
    }).join('');
    return pageHead('<span class="row wrap" style="--gap:10px">' + T('Hadiah member') + tag('info', T('Sistem')) + '</span>', T('Voucher otomatis per member. Sistem membuat kodenya sendiri, jadi program ini tidak bisa dihapus. Matikan pemicu yang tidak dipakai.'), '', ['#/voucher', T('Voucher')]) + posLine() +
      '<div class="npanel mt-16"><header class="npanel-head"><span class="npanel-title">' + ic('stack-2', 16) + T('Grup voucher') + '<span class="npanel-count num">' + tpl.length + '</span></span><span class="npanel-action t-small sec">' + T('Voucher yang sudah dibagikan tetap berlaku') + '</span></header><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + T('Voucher') + '</th><th class="hide-m">' + T('Pemicu') + '</th><th>' + T('Untuk tier') + '</th><th class="al-right hide-m">' + T('Dibagikan') + '</th><th class="al-right hide-m">' + T('Dipakai') + '</th><th>' + T('Tingkat pakai') + '</th><th>' + T('Aktif') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>' +
      '<div class="npanel mt-16"><header class="npanel-head"><span class="npanel-title">' + ic('ticket', 16) + T('Kode di member contoh') + '<span class="npanel-count num">' + vs.length + '</span></span><span class="npanel-action t-small sec">' + T('Satu kode per member, dicek kasir') + '</span></header><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + T('Kode') + '</th><th>' + T('Voucher') + '</th><th class="hide-m">' + T('Member') + '</th><th>' + T('Status') + '</th><th class="hide-m">' + T('Dipakai atau berakhir') + '</th></tr></thead><tbody>' + codes + '</tbody></table></div></div></div>';
  }
  ACT.vSysOn = function (el) { var v = by(P.S.vtpl, el.dataset.id); if (!v) return; v.on = !v.on; P.save(); rerender(); P.toast(v.on ? T('Voucher diaktifkan') : T('Voucher dihentikan. Voucher yang sudah dibagikan tetap berlaku.')); };

  function groupCard(p, g) {
    var used = g.codes.filter(function (c) { return c.used; }).length, n = g.codes.length, sel = vf.gid === g.id, u = gUses(g);
    return '<div class="vg-card' + (sel ? ' is-sel' : '') + '"><div class="row between" style="--gap:8px"><span class="t-strong ellip" title="' + esc(g.name || '') + '">' + gName(g) + '</span>' + tag(g.active ? 'success' : 'outline', T(g.active ? 'Aktif' : 'Nonaktif')) + '</div>' +
      '<span class="t-h2 num">' + gValue(g) + '</span>' +
      '<ul class="vg-conds">' + gConds(g).map(function (x) { return '<li>' + ic(x[0], 14) + '<span>' + x[1] + '</span></li>'; }).join('') + '</ul>' +
      '<div class="stack" style="--gap:6px"><div class="pbar" style="height:6px"><span style="width:' + (n ? Math.min(100, used / n * 100) : 0).toFixed(1) + '%"></span></div><span class="t-small sec num">' + (g.use === 'multi' ? T('{a} pemakaian dari {b} kode', { a: P.num(u), b: P.num(n) }) : T('{a} dari {b} kode dipakai', { a: P.num(used), b: P.num(n) })) + '</span></div>' +
      '<div class="row wrap vg-actions">' + (sel ? '<span class="vg-sel t-small">' + ic('eye', 14) + T('Kode tampil di bawah') + '</span>' : btn(T('Lihat kode'), 'eye', 'data-act="pgSel" data-v="' + g.id + '"', 'ghost btn-sm')) + btn(T('Ubah'), 'pencil', 'data-act="pgEdit" data-g="' + g.id + '"', 'ghost btn-sm') +
      btn(u ? T(g.active ? 'Nonaktifkan' : 'Aktifkan') : T('Hapus'), u ? (g.active ? 'ban' : 'restore') : 'trash', 'data-act="' + (u ? 'pgOn' : 'pgDel') + '" data-g="' + g.id + '"', 'ghost btn-sm') + '</div></div>';
  }
  function codesBox(p, g) {
    if (!g) return '';
    var q = vf.q.trim().toUpperCase(), list = g.codes.map(function (c, i) { return { c: c, i: i, s: cStat(p, g, c) }; });
    var counts = { all: list.length, free: 0, used: 0, exp: 0, off: 0 };
    list.forEach(function (x) { counts[x.s === 'part' ? 'used' : x.s]++; });
    var shown = list.filter(function (x) { return (vf.st === 'all' || (vf.st === 'used' ? x.s === 'used' || x.s === 'part' : x.s === vf.st)) && (!q || x.c.c.indexOf(q) >= 0); });
    var chips = [['all', 'Semua'], ['free', 'Belum dipakai'], ['used', 'Dipakai'], ['exp', 'Kedaluwarsa'], ['off', 'Nonaktif']].map(function (o) { return '<button type="button" class="chip' + (vf.st === o[0] ? ' is-selected' : '') + '" data-act="pcSt" data-v="' + o[0] + '" aria-pressed="' + (vf.st === o[0]) + '">' + T(o[1]) + '<span class="chip-count num">' + counts[o[0]] + '</span></button>'; }).join('');
    var rows = shown.slice(0, vf.lim).map(function (x) {
      var c = x.c, st = CST[x.s];
      return '<tr><td class="nowrap"><span class="stack" style="--gap:0"><span class="num t-strong">' + esc(c.c) + '</span><span class="t-small sec num pg-only-m">' + T('Pemakaian {a} / {b}', { a: P.num(c.used || 0), b: P.num(cap(g)) }) + '</span></span></td><td>' + tag(st[1], T(st[0])) + '</td><td class="al-right num hide-m">' + P.num(c.used || 0) + ' / ' + P.num(cap(g)) + '</td><td class="hide-m nowrap">' + (c.at ? P.fdate(c.at) : '') + '</td><td class="hide-m">' + esc(c.outlet || '') + '</td>' +
        '<td class="al-right nowrap">' + (c.used ? '' : '<button type="button" class="icon-btn icon-btn-sm" data-act="pcDel" data-i="' + x.i + '" aria-label="' + esc(T.text('Hapus kode {c}', { c: c.c })) + '" title="' + esc(T.text('Hapus kode')) + '">' + ic('trash', 16) + '</button>') +
        (x.s === 'used' ? '' : '<button type="button" class="icon-btn icon-btn-sm" data-act="pcOff" data-i="' + x.i + '" aria-label="' + esc(T.text(c.off ? 'Aktifkan kode {c}' : 'Nonaktifkan kode {c}', { c: c.c })) + '" title="' + esc(T.text(c.off ? 'Aktifkan kode' : 'Nonaktifkan kode')) + '">' + ic(c.off ? 'restore' : 'ban', 16) + '</button>') + '</td></tr>';
    }).join('');
    return '<div class="filters vc-filters"><span class="input"><span class="input-icon">' + ic('search', 18) + '</span><input id="vcq" placeholder="' + esc(T.text('Cari kode')) + '" value="' + esc(vf.q) + '" autocomplete="off" aria-label="' + esc(T.text('Cari kode')) + '"></span>' + chips + '</div>' +
      '<div class="dtable-wrap mt-12"><table class="dtable pg-codes"><thead><tr><th>' + T('Kode') + '</th><th>' + T('Status') + '</th><th class="al-right hide-m">' + T('Pemakaian') + '</th><th class="hide-m">' + T('Terakhir dipakai') + '</th><th class="hide-m">' + T('Outlet') + '</th><th class="al-right"><span class="sr-only">' + T('Aksi') + '</span></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6" class="dtable-empty">' + (g.codes.length ? T('Tidak ada kode yang cocok.') : T('Grup ini belum punya kode. Buat kode atau impor dari CSV.')) + '</td></tr>') + '</tbody></table></div>' +
      '<div class="row between wrap mt-12"><span class="t-small sec num">' + T('Menampilkan {a} dari {b} kode', { a: P.num(Math.min(vf.lim, shown.length)), b: P.num(shown.length) }) + '</span>' + (shown.length > vf.lim ? btn(T('Tampilkan lebih banyak'), 'chevron-down', 'data-act="pcMore"', 'ghost') : '') + '</div>';
  }
  function progDetail(id) {
    var p = findProg(id); if (!p) return pageHead(T('Program tidak ditemukan'), T('Program ini sudah dihapus atau milik brand lain.'), '', ['#/voucher', T('Voucher')]);
    if (vf.pid !== id) vf = { pid: id, gid: p.groups[0] ? p.groups[0].id : '', q: '', st: 'all', lim: 12 };
    var g = by(p.groups, vf.gid) || p.groups[0]; if (g) vf.gid = g.id;
    var st = pStat(p), uses = pUses(p), n = pCodes(p), usedCodes = 0, free = 0;
    p.groups.forEach(function (gg) { gg.codes.forEach(function (c) { var s = cStat(p, gg, c); if (c.used) usedCodes++; if (s === 'free' || s === 'part') free++; }); });
    var danger = uses ? (p.archived ? '<p class="t-small sec">' + T('Program ini diarsipkan. Kode tidak bisa dipakai. Riwayat pemakaian tetap tersimpan.') + '</p><div class="row wrap">' + btn(T('Pulihkan dari arsip'), 'restore', 'data-act="pvUnarch"') + '</div>'
      : '<p class="t-small sec">' + T('Program ini sudah dipakai {n} kali, jadi tidak bisa dihapus. Nonaktifkan untuk menghentikan semua kode, atau arsipkan agar tidak tampil di daftar. Riwayat pemakaian tetap tersimpan.', { n: P.num(uses) }) + '</p><div class="row wrap">' + btn(T(p.active ? 'Nonaktifkan program' : 'Aktifkan program'), p.active ? 'ban' : 'restore', 'data-act="pvOn"') + btn(T('Arsipkan program'), 'archive', 'data-act="pvArch"') + '</div>')
      : '<p class="t-small sec">' + T('Program ini belum pernah dipakai, jadi masih bisa dihapus. Program, grup, dan kodenya hilang dan tidak bisa dikembalikan.') + '</p><div class="row wrap">' + btn(T('Hapus program'), 'trash', 'data-act="pvDel"', 'danger') + '</div>';
    return pageHead('<span class="row wrap" style="--gap:10px">' + pName(p) + tag(st[1], T(st[0])) + '</span>', (p.desc ? dt(p.desc, p.seed) + ' · ' : '') + range(p),
      btn(T('Ubah program'), 'pencil', 'data-act="pvEdit"') + (p.archived ? '' : btn(T('Tambah grup'), 'plus', 'data-act="pgAdd"', 'primary')), ['#/voucher', T('Voucher')]) + posLine() +
      '<div class="kpi-grid mt-16">' + npanel(T('Status'), 'circle-check', '<div class="stack" style="--gap:12px">' + trow(T(st[0]), p.archived ? T('Pulihkan dulu untuk mengaktifkan.') : p.active ? T('Kode bisa dipakai sesuai tanggal berlaku.') : T('Semua kode di program ini berhenti.'), tgl(p.active && !p.archived, 'data-act="pvOn"' + (p.archived ? ' disabled' : ''), T('Program aktif'))) + '<span class="t-small sec">' + T('Berlaku {r}', { r: range(p) }) + '</span></div>') +
      npanel(T('Kode'), 'ticket', stat(P.num(n), T('kode'), T('{n} siap dipakai', { n: P.num(free) }))) +
      npanel(T('Dipakai'), 'circle-check', stat(P.num(uses), T('kali'), T('{a} dari {b} kode sudah dipakai', { a: P.num(usedCodes), b: P.num(n) }))) + '</div>' +
      '<div class="pg-sec-head mt-24"><h2 class="t-h3">' + T('Grup voucher') + '</h2><span class="t-small sec">' + T('Setiap grup punya nilai, syarat, dan kodenya sendiri') + '</span></div>' +
      (p.groups.length ? '<div class="vg-cards">' + p.groups.map(function (x) { return groupCard(p, x); }).join('') + '</div>' : '<div class="npanel"><div class="npanel-body pad-md"><div class="pg-empty">' + ic('stack-2', 24) + '<span class="t-strong">' + T('Belum ada grup') + '</span><span class="t-small sec">' + T('Tambah grup, misalnya potongan Rp50.000 dan Rp100.000.') + '</span>' + btn(T('Tambah grup'), 'plus', 'data-act="pgAdd"', 'primary') + '</div></div></div>') +
      (g ? '<section class="npanel mt-16" id="vcPanel"><header class="npanel-head"><span class="npanel-title">' + ic('ticket', 16) + '<span class="ellip">' + T('Kode') + ' · ' + gName(g) + '</span><span class="npanel-count num">' + g.codes.length + '</span></span><span class="npanel-action row wrap" style="--gap:6px">' +
        btn(T('Buat kode'), 'plus', 'data-act="pcGen"' + (p.archived ? ' disabled' : '')) + btn(T('Impor CSV'), 'file-import', 'data-act="pcImp"' + (p.archived ? ' disabled' : '')) + btn(T('Ekspor CSV'), 'file-export', 'data-act="pcExp"') + '</span></header><div class="npanel-body pad-md">' +
        (p.groups.length > 1 ? '<div class="vc-groups">' + segTabs('pgSel', p.groups.map(function (x) { return [x.id, gName(x)]; }), g.id) + '</div>' : '') +
        '<div id="vcBox">' + codesBox(p, g) + '</div></div></section>' : '') +
      npanel(T('Hapus atau arsipkan'), 'archive', '<div class="stack" style="--gap:12px">' + danger + '</div>', null, 'mt-16');
  }
  function curProg() { var r = D.route(); return r.page === 'voucher' ? findProg(r.id) : null; }
  function curGroup(p) { return p && by(p.groups, vf.gid); }
  function redrawCodes() { var p = curProg(), g = curGroup(p), box = document.getElementById('vcBox'); if (!box || !g) return; box.innerHTML = codesBox(p, g); wireCodes(); }
  function wireCodes() { var q = document.getElementById('vcq'); if (q) q.oninput = function () { vf.q = q.value; vf.lim = 12; var pos = q.selectionStart; redrawCodes(); var n = document.getElementById('vcq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }; }
  AFTER.voucher = function () { wireCodes(); };
  ACT.pgSel = function (el) { vf.gid = el.dataset.v; vf.q = ''; vf.st = 'all'; vf.lim = 12; rerender(); var s = document.getElementById('vcPanel'); if (s && el.closest('.vg-card')) s.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  ACT.pcSt = function (el) { vf.st = el.dataset.v; vf.lim = 12; redrawCodes(); };
  ACT.pcMore = function () { vf.lim += 24; redrawCodes(); };
  ACT.pcOff = function (el) {
    var p = curProg(), g = curGroup(p), c = g && g.codes[+el.dataset.i]; if (!c) return;
    c.off = !c.off; audit(c.off ? 'Menonaktifkan kode {c}' : 'Mengaktifkan kode {c}', { c: c.c }); P.save(); redrawCodes(); P.toast(c.off ? T('Kode dinonaktifkan') : T('Kode diaktifkan'));
  };
  ACT.pcDel = function (el) {
    var p = curProg(), g = curGroup(p), i = +el.dataset.i, c = g && g.codes[i]; if (!c || c.used) return;
    confirmBox({ title: T('Hapus kode {c}?', { c: c.c }), desc: T('Kode ini belum pernah dipakai. Tindakan ini tidak bisa dikembalikan.'), go: T('Hapus kode'), icon: 'trash', ok: function () { g.codes.splice(i, 1); audit('Menghapus kode {c}', { c: c.c }); P.save(); rerender(); P.toast(T('Kode dihapus'), 'trash'); } });
  };
  ACT.pcExp = function () {
    var p = curProg(), g = curGroup(p); if (!g) return;
    var rows = [[T('Kode'), T('Status'), T('Pemakaian'), T('Batas per kode'), T('Terakhir dipakai'), T('Outlet')]].concat(g.codes.map(function (c) { return [c.c, T(CST[cStat(p, g, c)][0]), c.used || 0, cap(g), c.at ? isoDay(c.at) : '', c.outlet || '']; }));
    download((P.BRAND.prefix + '-' + (p.seed ? 'voucher' : p.name) + '-' + codeTag(g)).toLowerCase().replace(/[^a-z0-9-]+/g, '-') + '.csv', csv(rows));
    audit('Mengekspor {n} kode {g}', { n: P.num(g.codes.length), g: g.name || (g.type === 'pct' ? P.dec(g.value) + '%' : P.rp(g.value)) }); P.save();
    P.toast(T('{n} kode diekspor ke CSV. Tercatat di log audit.', { n: P.num(g.codes.length) }), 'download');
  };
  ACT.pcGen = function () {
    var p = curProg(), g = curGroup(p); if (!g) return;
    var tg0 = codeTag(g);
    function ex(tg) { return P.BRAND.prefix + '-' + (tg || tg0) + '-7KQ2M-XH4RT'; }
    var md = P.modal({ title: T('Buat kode'), desc: T('Kode unik untuk {g}. Setiap kode mengikuti syarat grup.', { g: gName(g) }), width: 460,
      body: '<div class="stack" style="--gap:14px"><div class="grid cols-2" style="--gap:12px">' + fld(T('Jumlah kode'), inH('id="gcn" type="number" min="1" max="500" step="1" inputmode="numeric"', 50), { hint: T('1 sampai 500 sekali buat'), err: 'gcnE' }) +
        fld(T('Penanda grup'), inH('id="gct" maxlength="6" autocomplete="off"', tg0), { hint: T('2 sampai 6 huruf atau angka'), err: 'gctE' }) + '</div>' +
        '<div class="info-note">' + ic('ticket', 16) + '<span>' + T('Contoh kode: {c}. Awalan {p} mengikuti brand.', { c: '<b class="num" id="gcx">' + esc(ex()) + '</b>', p: esc(P.BRAND.prefix) }) + '</span></div></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="gcGo">' + ic('plus', 18) + '<span class="btn-label">' + T('Buat kode') + '</span></button>' });
    var tIn = md.el.querySelector('#gct'); tIn.oninput = function () { tIn.value = tIn.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); md.el.querySelector('#gcx').textContent = ex(tIn.value); };
    md.el.querySelector('#gcGo').onclick = function () {
      var n = Math.round(+md.el.querySelector('#gcn').value || 0), tg = tIn.value.trim();
      showErr(md, 'gcnE', n < 1 || n > 500 ? T('Isi angka 1 sampai 500.') : ''); showErr(md, 'gctE', tg.length < 2 ? T('Minimal 2 huruf atau angka.') : '');
      if (n < 1 || n > 500 || tg.length < 2) return;
      var made = genCodes(g, n, tg); audit('Membuat {n} kode untuk {g}', { n: P.num(made), g: g.name || gValue(g) }); P.save(); md.close(); vf.st = 'all'; vf.q = ''; rerender(); P.toast(T('{n} kode dibuat', { n: P.num(made) }));
    };
  };
  function parseCodes(text) {
    var have = allCodes(), seen = {}, rows = [];
    String(text || '').split(/\r?\n/).forEach(function (line, i) {
      var cell = line.split(/[,;\t]/)[0].trim().replace(/^"+|"+$/g, '').trim().toUpperCase();
      if (!cell) return;
      if (i === 0 && /^(KODE|CODE|VOUCHER)/.test(cell)) return;
      /* at least 10 letters or digits, so a code cannot be guessed; hyphens only separate them (PRD FR-M7-07) */
      var st = !/^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(cell) || !/^.{10,24}$/.test(cell.replace(/-/g, '')) ? 'bad' : seen[cell] ? 'dup' : have[cell] ? 'exists' : 'ok';
      seen[cell] = 1; rows.push({ c: cell, st: st });
    });
    return rows;
  }
  var IMP = { ok: ['Baru', 'success'], dup: ['Ganda di file', 'warning'], exists: ['Sudah ada', 'outline'], bad: ['Format salah', 'danger'] };
  ACT.pcImp = function () {
    var p = curProg(), g = curGroup(p); if (!g) return;
    var ph = ['7KQ2M-XH4RT', '9BD3W-PC6NF', 'M4TYH-2ZK8E'].map(function (x) { return P.BRAND.prefix + '-EVT-' + x; }).join('\n');
    var md = P.modal({ title: T('Impor kode dari CSV'), desc: T('Untuk kode yang sudah dicetak atau dibagikan partner. Satu kode per baris, kolom pertama dipakai. Tiap kode minimal 10 huruf atau angka.'), width: 600,
      body: '<div class="stack" style="--gap:14px">' + fld(T('Tempel daftar kode'), '<textarea class="textarea" id="imt" rows="6" placeholder="' + esc(ph) + '" spellcheck="false"></textarea>') +
        '<div class="row wrap" style="--gap:8px"><label class="btn btn-secondary btn-sm" for="imf">' + ic('upload', 16) + '<span class="btn-label">' + T('Pilih file CSV') + '</span></label><input type="file" id="imf" class="sr-only" accept=".csv,.txt,text/csv,text/plain"><span class="t-small sec" id="imfn">' + T('Atau pilih file .csv atau .txt dari komputer.') + '</span></div>' +
        '<div id="imp"></div></div>',
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="imGo" disabled>' + ic('file-import', 18) + '<span class="btn-label">' + T('Impor kode') + '</span></button>' });
    var ta = md.el.querySelector('#imt'), go = md.el.querySelector('#imGo'), out = md.el.querySelector('#imp'), rows = [];
    function preview() {
      rows = parseCodes(ta.value);
      var c = { ok: 0, dup: 0, exists: 0, bad: 0 }; rows.forEach(function (r) { c[r.st]++; });
      go.disabled = !c.ok; go.querySelector('.btn-label').textContent = c.ok ? T('Impor {n} kode', { n: P.num(c.ok) }) : T('Impor kode');
      out.innerHTML = rows.length ? '<div class="pg-imp-stats">' + Object.keys(IMP).map(function (k) { return '<span class="pg-imp-stat"><span class="t-small sec">' + T(IMP[k][0]) + '</span><span class="t-strong num">' + P.num(c[k]) + '</span></span>'; }).join('') + '</div>' +
        '<div class="dtable-wrap mt-12"><table class="dtable"><thead><tr><th>' + T('Kode') + '</th><th>' + T('Hasil') + '</th></tr></thead><tbody>' + rows.slice(0, 8).map(function (r) { return '<tr><td class="num nowrap"><span class="ellip" style="display:block;max-width:320px" title="' + esc(r.c) + '">' + esc(r.c) + '</span></td><td>' + tag(IMP[r.st][1], T(IMP[r.st][0])) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        (rows.length > 8 ? '<p class="t-small sec mt-8">' + T('dan {n} baris lainnya', { n: P.num(rows.length - 8) }) + '</p>' : '') +
        (c.dup || c.exists || c.bad ? '<p class="t-small sec mt-8">' + T('Hanya kode baru yang diimpor. Kode ganda, yang sudah ada, dan yang formatnya salah dilewati.') + '</p>' : '')
        : '<p class="t-small sec">' + T('Pratinjau muncul di sini. Kode ganda dan kode yang sudah ada dilewati otomatis.') + '</p>';
    }
    ta.addEventListener('input', preview);
    md.el.querySelector('#imf').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      if (f.size > 1048576) { md.el.querySelector('#imfn').textContent = T('File terlalu besar. Maksimal 1 MB.'); return; }
      var rd = new FileReader(); rd.onload = function () { ta.value = String(rd.result || ''); md.el.querySelector('#imfn').textContent = f.name; preview(); }; rd.readAsText(f);
    });
    preview();
    go.onclick = function () {
      var add = rows.filter(function (r) { return r.st === 'ok'; }).map(function (r) { return { c: r.c, used: 0 }; }); if (!add.length) return;
      g.codes = g.codes.concat(add); audit('Mengimpor {n} kode untuk {g}', { n: P.num(add.length), g: g.name || gValue(g) }); P.save(); md.close(); vf.st = 'all'; vf.q = ''; rerender(); P.toast(T('{n} kode diimpor', { n: P.num(add.length) }), 'file-import');
    };
  };

  /* program modal: new (with the first group) or edit */
  ACT.newV = function () { progModal(null); };
  ACT.pvEdit = function () { var p = curProg(); if (p) progModal(p); };
  function progModal(p) {
    var isNew = !p, t = Date.now();
    var body = '<div class="stack" style="--gap:14px">' + fld(T('Nama program'), inH('id="vpn" maxlength="48" autocomplete="off" placeholder="' + esc(T.text('Contoh: Voucher Opening')) + '"', p ? (p.seed ? T(p.name) : p.name) : ''), { req: 1, err: 'vpnE' }) +
      fld(T('Keterangan'), '<textarea class="textarea" id="vpd" rows="2" maxlength="140" placeholder="' + esc(T.text('Untuk apa program ini, dan siapa yang menerima kodenya')) + '">' + esc(p ? (p.seed ? T(p.desc || '') : p.desc || '') : '') + '</textarea>') +
      '<div class="grid cols-2" style="--gap:12px">' + fld(T('Mulai'), inH('id="vps" type="date"', isoDay(p ? p.start : t))) + fld(T('Selesai'), inH('id="vpe" type="date"', isoDay(p ? p.end : t + 30 * DAY)), { err: 'vpeE' }) + '</div>' +
      (isNew ? '<div class="pg-md-sec"><span class="t-strong">' + T('Grup pertama') + '</span><span class="t-small sec">' + T('Syarat lain bisa diatur setelah program dibuat.') + '</span></div>' +
        '<div class="grid cols-3 pg-g3" style="--gap:12px">' + fld(T('Jenis'), selH('id="vgt"', [['rp', T('Potongan rupiah')], ['pct', T('Diskon persen')]], 'rp')) + fld(T('Nilai'), '<span class="input"><span class="input-suffix" id="vgp">Rp</span><input id="vgv" type="number" min="1" step="1000" inputmode="numeric" value="50000"><span class="input-suffix" id="vgs" hidden>%</span></span>', { err: 'vgvE' }) + fld(T('Jumlah kode'), inH('id="vgn" type="number" min="0" max="500" step="1" inputmode="numeric"', 50), { err: 'vgnE' }) + '</div>' : '') +
      '<div class="pg-trow-box">' + trow(T('Aktif'), T('Kode bisa dipakai di tanggal berlaku.'), tgl(p ? p.active : true, 'id="vpa"', T('Aktif'))) + '</div></div>';
    var md = P.modal({ title: isNew ? T('Buat program voucher') : T('Ubah program'), desc: isNew ? T('Contoh: Voucher Opening dengan grup Rp50.000 dan Rp100.000.') : '', width: 580, body: body,
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="vpGo">' + T(isNew ? 'Buat program' : 'Simpan') + '</button>' });
    var tg = md.el.querySelector('#vpa'); tg.onclick = function () { var on = tg.getAttribute('aria-checked') !== 'true'; tg.setAttribute('aria-checked', String(on)); tg.classList.toggle('is-on', on); };
    var ty = md.el.querySelector('#vgt'); if (ty) ty.onchange = function () { var pc = ty.value === 'pct', v = md.el.querySelector('#vgv'); v.step = pc ? '1' : '1000'; v.value = pc ? 10 : 50000; md.el.querySelector('#vgp').hidden = pc; md.el.querySelector('#vgs').hidden = !pc; };
    md.el.querySelector('#vpGo').onclick = function () {
      var q = function (s) { return md.el.querySelector(s); }, nm = q('#vpn').value.trim(), st = fromIso(q('#vps').value), en = fromIso(q('#vpe').value, true), ok = true;
      showErr(md, 'vpnE', nm ? '' : T('Beri nama program.')); if (!nm) ok = false;
      showErr(md, 'vpeE', st && en && en < st ? T('Tanggal selesai harus setelah tanggal mulai.') : ''); if (st && en && en < st) ok = false;
      var type, val, n;
      if (isNew) {
        type = q('#vgt').value; val = +q('#vgv').value || 0; n = Math.round(+q('#vgn').value || 0);
        var bad = val <= 0 || (type === 'pct' && val > 100); showErr(md, 'vgvE', bad ? (type === 'pct' ? T('Isi 1 sampai 100.') : T('Isi nilai potongan.')) : ''); if (bad) ok = false;
        showErr(md, 'vgnE', n < 0 || n > 500 ? T('Isi angka 0 sampai 500.') : ''); if (n < 0 || n > 500) ok = false;
      }
      if (!ok) return;
      var desc = q('#vpd').value.trim(), active = q('#vpa').getAttribute('aria-checked') === 'true';
      if (isNew) {
        var g = grp(P.uid('vg-'), type, val, {}); if (n) genCodes(g, n, codeTag(g));
        var np = { id: P.uid('vp-'), name: nm, desc: desc, start: st, end: en, active: active, archived: false, created: Date.now(), groups: [g] };
        progs().unshift(np); audit('Membuat program voucher {m}', { m: nm }); P.save(); md.close(); location.hash = '#/voucher/' + np.id; P.toast(T('Program dibuat dengan {n} kode', { n: P.num(g.codes.length) }));
      } else {
        if (!(p.seed && nm === T(p.name))) { p.name = nm; p.seed = 0; }
        if (!(p.seed && desc === T(p.desc || ''))) p.desc = desc;
        p.start = st; p.end = en; p.active = active; audit('Mengubah program voucher {m}', { m: nm }); P.save(); md.close(); rerender(); P.toast(T('Program disimpan'));
      }
    };
  }
  ACT.pvOn = function () { var p = curProg(); if (!p || p.archived) return; p.active = !p.active; audit(p.active ? 'Mengaktifkan program voucher {m}' : 'Menonaktifkan program voucher {m}', { m: p.seed ? T(p.name) : p.name }); P.save(); rerender(); P.toast(p.active ? T('Program diaktifkan') : T('Program dinonaktifkan. Semua kodenya berhenti.')); };
  ACT.pvArch = function () {
    var p = curProg(); if (!p) return; var nm = p.seed ? T(p.name) : p.name;
    confirmBox({ title: T('Arsipkan {n}?', { n: nm }), desc: T('Semua kode berhenti dan program pindah ke tab Diarsipkan. Riwayat pemakaian tetap tersimpan. Program bisa dipulihkan.'), go: T('Arsipkan program'), icon: 'archive', safe: 1, ok: function () { p.archived = true; p.active = false; audit('Mengarsipkan program voucher {m}', { m: nm }); P.save(); vTab = 'arch'; location.hash = '#/voucher'; P.toast(T('Program diarsipkan'), 'archive'); } });
  };
  ACT.pvUnarch = function () { var p = curProg(); if (!p) return; p.archived = false; audit('Memulihkan program voucher {m}', { m: p.seed ? T(p.name) : p.name }); P.save(); rerender(); P.toast(T('Program dipulihkan. Aktifkan bila kodenya mau dipakai lagi.'), 'restore'); };
  ACT.pvDel = function () {
    var p = curProg(); if (!p) return; var nm = p.seed ? T(p.name) : p.name;
    if (pUses(p)) { rerender(); return; }
    confirmBox({ title: T('Hapus program {n}?', { n: nm }), desc: T('{g} grup dan {c} kode ikut terhapus. Tindakan ini tidak bisa dikembalikan.', { g: p.groups.length, c: P.num(pCodes(p)) }), go: T('Hapus program'), icon: 'trash', ok: function () { var l = progs(); l.splice(l.indexOf(p), 1); audit('Menghapus program voucher {m}', { m: nm }); P.save(); location.hash = '#/voucher'; P.toast(T('Program dihapus'), 'trash'); } });
  };
  ACT.pgOn = function (el) { var p = curProg(), g = p && by(p.groups, el.dataset.g); if (!g) return; g.active = !g.active; audit(g.active ? 'Mengaktifkan grup {g} di {m}' : 'Menonaktifkan grup {g} di {m}', { g: g.name || gValue(g), m: p.seed ? T(p.name) : p.name }); P.save(); rerender(); P.toast(g.active ? T('Grup diaktifkan') : T('Grup dinonaktifkan. Kodenya berhenti.')); };
  ACT.pgDel = function (el) {
    var p = curProg(), g = p && by(p.groups, el.dataset.g); if (!g) return;
    if (gUses(g)) { ACT.pgOn(el); return; }
    confirmBox({ title: T('Hapus grup {g}?', { g: g.name || gValue(g) }), desc: T('Grup dan {c} kodenya terhapus. Tindakan ini tidak bisa dikembalikan.', { c: P.num(g.codes.length) }), go: T('Hapus grup'), icon: 'trash', ok: function () { p.groups.splice(p.groups.indexOf(g), 1); audit('Menghapus grup {g} di {m}', { g: g.name || gValue(g), m: p.seed ? T(p.name) : p.name }); P.save(); rerender(); P.toast(T('Grup dihapus'), 'trash'); } });
  };
  ACT.pgAdd = function () { var p = curProg(); if (p) groupModal(p, null); };
  ACT.pgEdit = function (el) { var p = curProg(), g = p && by(p.groups, el.dataset.g); if (g) groupModal(p, g); };
  function groupModal(p, g0) {
    var isNew = !g0, gs = g0 ? clone(g0) : grp(P.uid('vg-'), 'rp', 50000, {}), outs = outlets(), cats = P.BRAND.cats, menu = P.MENU, used = g0 ? gUses(g0) : 0;
    if (gs.outlets === 'all') gs.outlets = []; if (gs.items === 'all') gs.items = { cats: [], prods: [] };
    gs.oAll = !gs.outlets.length; gs.iAll = !gs.items.cats.length && !gs.items.prods.length; gs.addN = isNew ? 50 : 0;
    gs.days = Array.isArray(gs.days) ? gs.days.slice() : [0, 1, 2, 3, 4, 5, 6]; gs.hrsOn = !!gs.hours; gs.hFrom = gs.hours ? gs.hours.from : '14:00'; gs.hTo = gs.hours ? gs.hours.to : '17:00';
    function body() {
      var pct = gs.type === 'pct';
      return '<div class="stack" style="--gap:16px">' +
        '<div class="pg-md-sec"><span class="t-strong">' + T('Nilai') + '</span></div>' +
        '<div class="grid cols-3 pg-g3" style="--gap:12px">' + fld(T('Jenis'), selH('data-gf="type"' + (used ? ' disabled' : ''), [['rp', T('Potongan rupiah')], ['pct', T('Diskon persen')]], gs.type)) +
        fld(T('Nilai'), pct ? inH('data-gf="value" type="number" min="1" step="1" inputmode="numeric"' + (used ? ' disabled' : ''), gs.value, '', '%') : inH('data-gf="value" data-rp type="text" inputmode="numeric"' + (used ? ' disabled' : ''), P.rpFmt(gs.value), 'Rp', ''), { err: 'ggvE' }) +
        (pct ? fld(T('Maks. potongan'), inH('data-gf="maxDisc" data-rp type="text" inputmode="numeric"', P.rpFmt(gs.maxDisc), 'Rp'), { hint: T('Kosongkan bila tanpa batas') }) : fld(T('Nama grup'), inH('data-gf="name" maxlength="32" autocomplete="off" placeholder="' + esc(T.text('Otomatis dari nilai')) + '"', gs.name))) + '</div>' +
        (pct ? fld(T('Nama grup'), inH('data-gf="name" maxlength="32" autocomplete="off" placeholder="' + esc(T.text('Otomatis dari nilai')) + '"', gs.name)) : '') +
        (used ? '<p class="t-small sec">' + T('Jenis dan nilai terkunci karena kode di grup ini sudah dipakai.') + '</p>' : '') +
        '<div class="pg-md-sec"><span class="t-strong">' + T('Syarat') + '</span></div>' +
        fld(T('Minimal belanja'), inH('data-gf="minSpend" data-rp type="text" inputmode="numeric"', P.rpFmt(gs.minSpend), 'Rp'), { hint: T('Kosongkan bila tanpa minimal') }) +
        '<div class="field"><span class="field-label">' + T('Outlet') + '</span>' + chk('data-gf="oAll"', gs.oAll, T('Semua outlet')) +
        (gs.oAll ? '' : '<div class="pg-checklist">' + outs.map(function (o) { return chk('data-go="' + o.id + '"', gs.outlets.indexOf(o.id) >= 0, esc(o.name) + (o.active ? '' : ' <span class="t-small muted">· ' + T('nonaktif') + '</span>')); }).join('') + '</div>') + '<span class="field-error" id="ggoE" hidden></span></div>' +
        '<div class="field"><span class="field-label">' + T('Produk atau kategori') + '</span>' + chk('data-gf="iAll"', gs.iAll, T('Semua produk')) +
        (gs.iAll ? '' : '<div class="pg-checklist pg-prods">' + cats.map(function (c) { var on = gs.items.cats.indexOf(c[0]) >= 0; return '<div class="pg-cat">' + chk('data-gc="' + c[0] + '"', on, '<b>' + esc(T.text(c[1])) + '</b> <span class="t-small sec">· ' + T('seluruh kategori') + '</span>') + (on ? '' : '<div class="pg-cat-items">' + menu.filter(function (m) { return m.cat === c[0]; }).map(function (m) { return chk('data-gp="' + m.id + '"', gs.items.prods.indexOf(m.id) >= 0, esc(T.text(m.name))); }).join('') + '</div>') + '</div>'; }).join('') + '</div>') + '<span class="field-error" id="ggiE" hidden></span></div>' +
        '<div class="field"><span class="field-label">' + T('Hari berlaku') + '</span><div class="pg-days">' + DAYS.map(function (d, i) { return chk('data-gd="' + i + '"', gs.days.indexOf(i) >= 0, T(d)); }).join('') + '</div><span class="field-error" id="ggdE" hidden></span></div>' +
        '<div class="field"><span class="field-label">' + T('Jam berlaku') + '</span><div class="row wrap" style="--gap:12px">' + segTabs('ggHrs', [['all', T('Sepanjang hari')], ['set', T('Jam tertentu')]], gs.hrsOn ? 'set' : 'all') +
          (gs.hrsOn ? '<span class="row" style="--gap:8px">' + inH('data-gf="hFrom" type="time" step="900" aria-label="' + esc(T.text('Jam mulai')) + '"', gs.hFrom, '', '', 'pg-w120') + '<span class="sec">' + T('sampai') + '</span>' + inH('data-gf="hTo" type="time" step="900" aria-label="' + esc(T.text('Jam selesai')) + '"', gs.hTo, '', '', 'pg-w120') + '</span>' : '') + '</div>' +
          '<span class="field-hint">' + T('Contoh: voucher jam sepi, Selasa jam 14.00 sampai 17.00.') + '</span><span class="field-error" id="gghE" hidden></span></div>' +
        '<div class="pg-md-sec"><span class="t-strong">' + T('Pemakaian') + '</span></div>' +
        '<div class="grid cols-2" style="--gap:12px">' + fld(T('Batas per member'), inH('data-gf="perMember" type="number" min="0" step="1" inputmode="numeric"', gs.perMember || '', '', T('kali')), { hint: T('Kosongkan bila tanpa batas') }) +
        fld(T('Batas total pemakaian'), inH('data-gf="limit" type="number" min="0" step="1" inputmode="numeric"', gs.limit || '', '', T('kali')), { hint: T('Untuk semua kode di grup ini') }) + '</div>' +
        '<div class="field"><span class="field-label">' + T('Satu kode bisa dipakai') + '</span><div class="row wrap" style="--gap:12px">' + segTabs('ggUse', [['single', T('Sekali')], ['multi', T('Berulang')]], gs.use) +
        (gs.use === 'multi' ? inH('data-gf="usesPerCode" type="number" min="2" step="1" inputmode="numeric" aria-label="' + esc(T.text('Maksimal per kode')) + '"', gs.usesPerCode > 1 ? gs.usesPerCode : 100, '', T('kali per kode'), 'pg-w160') : '') + '</div>' +
        '<span class="field-hint">' + (gs.use === 'multi' ? T('Cocok untuk satu kode bersama, misalnya kode kantor atau kode kreator.') : T('Cocok untuk kode unik yang dibagikan satu per orang.')) + '</span></div>' +
        '<div class="pg-trow-box">' + trow(T('Bisa digabung promo lain'), T('Misalnya dengan bayar pakai poin atau voucher lain di satu transaksi.'), tgl(gs.stack, 'data-act="ggTgl" data-k="stack"', T('Bisa digabung promo lain'))) +
        trow(T('Aktif'), T('Grup nonaktif menghentikan semua kodenya.'), tgl(gs.active, 'data-act="ggTgl" data-k="active"', T('Aktif'))) + '</div>' +
        (isNew ? fld(T('Langsung buat kode'), inH('data-gf="addN" type="number" min="0" max="500" step="1" inputmode="numeric"', gs.addN, '', T('kode')), { hint: T('Bisa juga nanti, atau impor dari CSV.') }) : '') + '</div>';
    }
    var foot = '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="ggGo">' + T(isNew ? 'Tambah grup' : 'Simpan grup') + '</button>';
    var md = P.modal({ title: isNew ? T('Tambah grup voucher') : T('Ubah grup {g}', { g: gName(g0) }), desc: pName(p), width: 640, body: body(), foot: foot });
    function redraw() { var sc = md.body.scrollTop; md.set(body(), foot); md.body.scrollTop = sc; wire(); }
    md.el.addEventListener('input', function (e) { var k = e.target.dataset.gf; if (k && e.target.type !== 'checkbox' && k !== 'type') gs[k] = e.target.hasAttribute('data-rp') ? P.rpParse(e.target.value) : e.target.type === 'number' ? (e.target.value === '' ? 0 : +e.target.value) : e.target.value; });
    md.el.addEventListener('change', function (e) {
      var t = e.target, d = t.dataset;
      if (d.gf === 'type') { gs.type = t.value; gs.value = t.value === 'pct' ? 10 : 50000; redraw(); }
      else if (d.gf === 'oAll') { gs.oAll = t.checked; redraw(); }
      else if (d.gf === 'iAll') { gs.iAll = t.checked; redraw(); }
      else if (d.gd != null) { var di = +d.gd, dk = gs.days.indexOf(di); if (t.checked && dk < 0) gs.days.push(di); if (!t.checked && dk >= 0) gs.days.splice(dk, 1); }
      else if (d.go) { var i = gs.outlets.indexOf(d.go); if (t.checked && i < 0) gs.outlets.push(d.go); if (!t.checked && i >= 0) gs.outlets.splice(i, 1); }
      else if (d.gc) { var j = gs.items.cats.indexOf(d.gc); if (t.checked && j < 0) gs.items.cats.push(d.gc); if (!t.checked && j >= 0) gs.items.cats.splice(j, 1); if (t.checked) gs.items.prods = gs.items.prods.filter(function (id) { var m = menu.filter(function (x) { return x.id === id; })[0]; return !m || m.cat !== d.gc; }); redraw(); }
      else if (d.gp) { var k2 = gs.items.prods.indexOf(d.gp); if (t.checked && k2 < 0) gs.items.prods.push(d.gp); if (!t.checked && k2 >= 0) gs.items.prods.splice(k2, 1); }
    });
    md.el.addEventListener('click', function (e) {
      var hb = e.target.closest('[data-act="ggHrs"]'); if (hb) { e.stopPropagation(); gs.hrsOn = hb.dataset.v === 'set'; redraw(); return; }
      var b = e.target.closest('[data-act="ggUse"]'); if (b) { e.stopPropagation(); gs.use = b.dataset.v; if (gs.use === 'multi' && gs.usesPerCode < 2) gs.usesPerCode = 100; redraw(); return; }
      var tb = e.target.closest('[data-act="ggTgl"]'); if (tb) { e.stopPropagation(); gs[tb.dataset.k] = !gs[tb.dataset.k]; tb.classList.toggle('is-on', gs[tb.dataset.k]); tb.setAttribute('aria-checked', String(gs[tb.dataset.k])); }
    }, true);
    function wire() {
      md.el.querySelector('#ggGo').onclick = function () {
        var ok = true, pct = gs.type === 'pct', v = +gs.value || 0;
        var bad = v <= 0 || (pct && v > 100); showErr(md, 'ggvE', bad ? (pct ? T('Isi 1 sampai 100.') : T('Isi nilai potongan.')) : ''); if (bad) ok = false;
        var noO = !gs.oAll && !gs.outlets.length; showErr(md, 'ggoE', noO ? T('Pilih minimal satu outlet.') : ''); if (noO) ok = false;
        var noD = !gs.days.length; showErr(md, 'ggdE', noD ? T('Pilih minimal satu hari.') : ''); if (noD) ok = false;
        var badH = gs.hrsOn && !(gs.hFrom && gs.hTo && gs.hFrom < gs.hTo); showErr(md, 'gghE', badH ? T('Jam selesai harus setelah jam mulai.') : ''); if (badH) ok = false;
        var noI = !gs.iAll && !gs.items.cats.length && !gs.items.prods.length; showErr(md, 'ggiE', noI ? T('Pilih minimal satu kategori atau produk.') : ''); if (noI) ok = false;
        if (!ok) { var e1 = md.el.querySelector('.field-error:not([hidden])'); if (e1) e1.scrollIntoView({ block: 'center' }); return; }
        var g = g0 || { id: gs.id, codes: [] };
        g.name = String(gs.name || '').trim(); g.type = gs.type; g.value = v; g.maxDisc = pct ? Math.max(0, +gs.maxDisc || 0) : 0; g.minSpend = Math.max(0, +gs.minSpend || 0);
        g.outlets = gs.oAll ? 'all' : gs.outlets.slice(); g.items = gs.iAll ? 'all' : { cats: gs.items.cats.slice(), prods: gs.items.prods.slice() };
        g.perMember = Math.max(0, Math.round(+gs.perMember || 0)); g.limit = Math.max(0, Math.round(+gs.limit || 0)); g.use = gs.use; g.usesPerCode = gs.use === 'multi' ? Math.max(2, Math.round(+gs.usesPerCode || 100)) : 1;
        g.stack = !!gs.stack; g.active = !!gs.active; g.days = gs.days.slice().sort(); g.hours = gs.hrsOn ? { from: gs.hFrom, to: gs.hTo } : null;
        var made = 0;
        if (isNew) { p.groups.push(g); var n = Math.min(500, Math.max(0, Math.round(+gs.addN || 0))); if (n) made = genCodes(g, n, codeTag(g)); vf.gid = g.id; }
        audit(isNew ? 'Menambah grup {g} di {m}' : 'Mengubah grup {g} di {m}', { g: g.name || gValue(g), m: p.seed ? T(p.name) : p.name }); P.save(); md.close(); rerender();
        P.toast(isNew ? (made ? T('Grup ditambah dengan {n} kode', { n: P.num(made) }) : T('Grup ditambah')) : T('Grup disimpan'));
      };
    }
    wire();
  }

  /* ══════════ E. Tier dan poin ══════════ */
  var RANK = ['silver', 'gold', 'platinum', 'diamond', 't5', 't6', 't7', 't8'];
  var TPER = [['rolling', '12 bulan berjalan'], ['year', 'Tahun kalender'], ['quarter', 'Per kuartal'], ['none', 'Tanpa periode']];
  var MULTS = [1, 1.1, 1.2, 1.25, 1.3, 1.35, 1.5, 1.75, 2, 2.5, 3];
  var tD = null; /* { b, R, del: [{k, to}], base } */
  function prepTiers(R) {
    var def = P.BRAND.ben || {}, menu = P.MENU || [];
    R.basis = 'points'; /* 2 Dec 2026: tiers count points only */
    /* new settings (review 30 Nov): pay-with-points cap, birthday gift type, flexible stamp rules */
    if (R.payCap == null) R.payCap = 50; if (R.payMin == null) R.payMin = 10; if (!R.bdayType) R.bdayType = 'voucher'; if (R.bdayPts == null) R.bdayPts = 50;
    if (!R.stampBy) R.stampBy = 'item'; if (R.stampMin == null) R.stampMin = 25000; if (!R.stampScope) R.stampScope = 'all'; if (!Array.isArray(R.stampCats)) R.stampCats = [];
    if (R.stampCap == null) R.stampCap = 5; if (!R.stampRw) R.stampRw = 'item'; if (!R.stampRwItem) R.stampRwItem = ((menu.filter(function (x) { return x.cup; })[0]) || menu[0] || {}).id || ''; if (R.stampRwRp == null) R.stampRwRp = 20000; if (R.stampExp == null) R.stampExp = '0';
    R.tiers.forEach(function (t, i) {
      t._k = t.id; if (!t.period) t.period = i ? (R.period || 'none') : 'none';
      if (!Array.isArray(t.ben)) t.ben = (def[t.id] || []).slice();
      if (!t.keep) t.keep = { on: false, min: 0 }; if (t.grace == null) t.grace = i ? 30 : 0;
      if (t.pts == null) t.pts = Math.round(t.min / (R.earnPer || 10000));
      if (t.keep && t.keep.pts == null) t.keep.pts = Math.round((t.keep.min || 0) / (R.earnPer || 10000));
    });
    return R;
  }
  function tierClean(R) { var d = clone(R); delete d.preview; d.tiers.forEach(function (t) { delete t._k; }); d.period = (d.tiers[1] || d.tiers[0]).period || 'none'; return d; }
  function tierDraft() { if (!tD || tD.b !== bk()) { var R = prepTiers(clone(P.S.rules)); tD = { b: bk(), R: R, del: [], base: JSON.stringify(tierClean(R)) }; } return tD.R; }
  function thr(R, t) { return +t.pts || 0; }
  function tierSort(R) {
    R.tiers.sort(function (a, b) { return thr(R, a) - thr(R, b); });
    R.tiers.forEach(function (t, i) { t.id = RANK[i]; if (!i) { t.min = 0; t.pts = 0; t.period = 'none'; t.keep = { on: false, min: 0 }; t.grace = 0; } else t.min = t.pts * R.earnPer; if (t.keep) t.keep.min = (t.keep.pts || 0) * R.earnPer; });
  }
  function tierErrs(R) {
    var e = [], names = {};
    if (R.tiers.length < 2) e.push(T('Minimal 2 tier.')); if (R.tiers.length > 8) e.push(T('Maksimal 8 tier.'));
    R.tiers.forEach(function (t, i) {
      var n = String(t.name || '').trim().toLowerCase(); if (!n) e.push(T('Tier ke-{n} belum punya nama.', { n: i + 1 })); else if (names[n]) e.push(T('Nama {t} dipakai dua kali.', { t: t.name })); names[n] = 1;
      if (i && thr(R, t) <= thr(R, R.tiers[i - 1])) e.push(T('Syarat {t} harus lebih tinggi dari {u}.', { t: t.name, u: R.tiers[i - 1].name }));
    });
    var seen = {};
    (R.stampMs || []).forEach(function (x) { if (+x.at >= +R.stampGoal) e.push(T('Hadiah stempel ke-{n} harus sebelum kartu penuh ({g} stempel).', { n: x.at, g: R.stampGoal })); else if (seen[x.at]) e.push(T('Ada dua hadiah di stempel ke-{n}.', { n: x.at })); seen[x.at] = 1; });
    return e;
  }
  /* member count per tier: the brand's sample counts at its own thresholds, interpolated for changed or new thresholds */
  function tierCounts(R) {
    var b = P.BRAND, tc = DN().tiers || {}, tot = total(), pts = [[0, tot]], acc = [];
    for (var i = b.tiers.length - 1; i >= 1; i--) acc[i] = (acc[i + 1] || 0) + (tc[b.tiers[i].id] || 0);
    for (var j = 1; j < b.tiers.length; j++) if (acc[j] > 0) pts.push([b.tiers[j].min, acc[j]]);
    function nAt(x) {
      if (x <= 0) return tot;
      for (var k = 0; k < pts.length - 1; k++) if (x <= pts[k + 1][0]) { var a = pts[k], c = pts[k + 1], f = (x - a[0]) / (c[0] - a[0]); return Math.exp(Math.log(a[1]) + f * (Math.log(c[1]) - Math.log(a[1]))); }
      var p1 = pts[pts.length - 2] || pts[0], p2 = pts[pts.length - 1]; if (p1 === p2) return 0;
      return Math.exp(Math.log(p2[1]) + (x - p2[0]) * (Math.log(p2[1]) - Math.log(p1[1])) / (p2[0] - p1[0]));
    }
    var above = R.tiers.map(function (t, i) { return i ? Math.round(nAt(+t.min || 0)) : tot; });
    return above.map(function (n, i) { return Math.max(0, n - (above[i + 1] || 0)); });
  }
  function perText(p) { return { rolling: '12 bulan terakhir', year: 'satu tahun kalender', quarter: 'satu kuartal' }[p]; }
  function tierReq(R, t, i) {
    if (!i) return T('Mulai dari pembelian pertama');
    var pr = perText(t.period);
    return pr ? T('{n} poin dalam {p}', { n: P.num(t.pts), p: T(pr) }) : T('Total {n} poin', { n: P.num(t.pts) });
  }
  /* 2 Dec 2026 (Thomas, review 30 Nov): tiers count points only. Each card previews its point target with the equal spend,
     and what Rp100.000 earns at its multiplier. "Manfaat" is now "Deskripsi". Retention is in points too. */
  var PER = 100000;
  function keepPts(R, t) { return t.keep && t.keep.pts != null ? +t.keep.pts : Math.round(((t.keep && t.keep.min) || 0) / (R.earnPer || 10000)); }
  function tierCardH(R, t, i, cnt) {
    var def = P.BRAND.tiers.filter(function (x) { return x.id === t.id; })[0] || {}, mean = def.name === t.name && def.mean ? T(def.mean) : '', n = R.tiers.length;
    var target = i ? +t.pts || 0 : 0, earn = Math.floor(Math.floor(PER / R.earnPer) * t.mult);
    return '<div class="tier-card pt-card"><div class="row between" style="--gap:6px">' + P.tierTag(t) + '<span class="row" style="--gap:2px">' + btn(T('Ubah'), 'pencil', 'data-act="tierEdit" data-i="' + i + '"', 'ghost btn-sm') +
      (i && n > 2 ? '<button type="button" class="icon-btn icon-btn-sm" data-act="tierDel" data-i="' + i + '" aria-label="' + esc(T.text('Hapus tier {t}', { t: t.name })) + '" title="' + esc(T.text('Hapus tier')) + '">' + ic('trash', 16) + '</button>' : '') + '</span></div>' +
      (mean ? '<span class="tier-mean">' + esc(mean) + '</span>' : '') +
      '<div class="stack" style="--gap:2px"><span class="t-small sec">' + T('Syarat') + '</span><span class="t-strong">' + tierReq(R, t, i) + '</span></div>' +
      '<div class="pt-prev"><div class="pt-prev-cell"><span class="t-small sec">' + T('Target poin') + '</span><span class="t-strong num">' + T('{n} poin', { n: P.num(target) }) + '</span><span class="t-small sec num">' + T('setara belanja {rp}', { rp: P.rp(target * R.earnPer) }) + '</span></div>' +
        '<div class="pt-prev-cell"><span class="t-small sec">' + T('Belanja {rp} dapat', { rp: P.rp(PER) }) + '</span><span class="t-strong num">' + T('{n} poin', { n: P.num(earn) }) + '</span><span class="t-small sec num">' + T('pengali poin {x}', { x: P.dec(t.mult) + '×' }) + '</span></div></div>' +
      '<div class="stack pt-desc" style="--gap:4px"><span class="t-small sec">' + T('Deskripsi') + '</span>' + (t.ben.length ? '<p>' + t.ben.map(function (b) { return esc(T.text(b)); }).join('<br>') + '</p>' : '<p class="muted">' + T('Belum ada deskripsi') + '</p>') + '</div>' +
      '<div class="pt-foot">' + (i ? '<span>' + ic('shield-check', 14) + (t.keep && t.keep.on ? T('Bertahan bila dapat {n} poin dalam periode', { n: P.num(keepPts(R, t)) }) : T('Tanpa aturan bertahan')) + '</span><span>' + ic('hourglass', 14) + (t.grace ? T('Masa tenggang {n} hari', { n: t.grace }) : T('Tanpa masa tenggang')) + '</span>' : '<span>' + ic('shield-check', 14) + T('Tier dasar, member tidak turun dari sini') + '</span>') + '</div>' +
      '<div class="row between"><span class="t-small sec">' + T('Member') + '</span><span class="t-strong num" title="' + esc(T.text('Perkiraan dari data contoh')) + '">' + P.num(cnt[i] || 0) + '</span></div></div>';
  }
  /* points and stamps are set on separate tabs (Thomas, review 30 Nov) */
  var ptTab = 'points';
  function prevAmount(R) { return R.preview != null ? +R.preview : Math.round(R.earnPer * 3.4); }
  /* item 11/12: what one purchase earns. Points count per whole multiple of the rule, rounded down. */
  function ptPrevHtml(R) {
    var ex = prevAmount(R), rp1 = R.payMode === 'rp1', base = Math.floor(ex / R.earnPer), rest = ex - base * R.earnPer;
    var calc = rp1 ? '<p class="t-small sec mt-8">' + T('Cara 1 poin = Rp1: 5% belanja jadi poin.') + '</p>'
      : '<div class="pt-calc mt-12"><span class="num">' + T('{a} ÷ {b} = {c}', { a: P.rp(ex), b: P.rp(R.earnPer), c: P.dec((ex / R.earnPer).toFixed(2).replace(/\.?0+$/, '')) }) + '</span><span class="num t-strong">' + T('Dibulatkan ke bawah: {n} poin', { n: P.num(base) }) + '</span>' + (rest ? '<span class="t-small sec num">' + T('Sisa {rp} tidak jadi poin.', { rp: P.rp(rest) }) + '</span>' : '') + '</div>';
    var rows = R.tiers.map(function (t) { var pts = rp1 ? Math.round(ex * 0.05 * t.mult) : Math.min(R.capSale, Math.floor(base * t.mult)), val = rp1 ? pts : pts * R.pointValue; return '<tr><td>' + P.tierTag(t, true) + '</td><td class="al-right num">' + P.num(pts) + '</td><td class="al-right num hide-m">' + P.rp(val) + '</td><td class="al-right num">' + (ex ? P.dec((val / ex * 100).toFixed(1)) : 0) + '%</td></tr>'; }).join('');
    var payMax = Math.floor(ex * (R.payCap || 0) / 100);
    return calc + '<div class="dtable-wrap"><table class="dtable mt-12"><thead><tr><th>' + T('Tier') + '</th><th class="al-right">' + T('Poin') + '</th><th class="al-right hide-m">' + T('Nilai') + '</th><th class="al-right">' + T('Persen kembali') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="t-small sec mt-8 num">' + T('Bisa dibayar pakai poin: maksimal {rp} ({p}% belanja).', { rp: P.rp(payMax), p: R.payCap }) + '</p>';
  }
  function stItems(R) { return (P.MENU || []).filter(function (x) { return R.stampScope !== 'cats' || (R.stampCats || []).indexOf(x.cat) >= 0; }); }
  /* 5 Dec 2026 (Thomas): rewards part way through the card, e.g. stamp 5 a free topping, stamp 10 (card full) a free drink */
  function msList(R) { return Array.isArray(R.stampMs) ? R.stampMs : (R.stampMs = []); }
  function stRw(rw, item, rp) { if (rw === 'rp') return T('Potongan {rp}', { rp: P.rp(rp || 0) }); var it = (P.MENU || []).filter(function (x) { return x.id === item; })[0]; return it ? T('{p} gratis', { p: esc(T.text(it.name)) }) : T('Produk gratis'); }
  function msRows(R, items) {
    var l = msList(R), goal = +R.stampGoal || 10, max = Math.min(3, goal - 1);
    return '<div class="stack" style="--gap:10px">' + l.map(function (x, i) {
      return '<div class="st-ms"><span class="inline-input"><span class="sec">' + T('Stempel ke-') + '</span><span class="input input-sm pg-w80"><input data-ms="' + i + '" data-mk="at" type="number" min="1" max="' + (goal - 1) + '" inputmode="numeric" value="' + x.at + '" aria-label="' + esc(T.text('Hadiah di stempel ke berapa')) + '"></span></span>' +
        selH('data-ms="' + i + '" data-mk="rw" aria-label="' + esc(T.text('Jenis hadiah')) + '"', [['item', T.text('Produk gratis')], ['rp', T.text('Potongan rupiah')]], x.rw) +
        (x.rw === 'rp' ? '<span class="inline-input"><span class="sec">Rp</span><span class="input input-sm pt-rp"><input data-ms="' + i + '" data-mk="rp" data-rp type="text" inputmode="numeric" value="' + P.rpFmt(x.rp || 0) + '" aria-label="' + esc(T.text('Nilai potongan')) + '"></span></span>'
          : selH('data-ms="' + i + '" data-mk="item" aria-label="' + esc(T.text('Produk gratis')) + '"', items, x.item, 'pg-w220')) +
        '<button type="button" class="icon-btn icon-btn-sm" data-act="msDel" data-i="' + i + '" aria-label="' + esc(T.text('Hapus hadiah stempel ke-{n}', { n: x.at })) + '">' + ic('trash', 16) + '</button></div>';
    }).join('') + (l.length < max ? btn(T('Tambah hadiah'), 'plus', 'data-act="msAdd"', 'secondary btn-sm') : '') + '</div>';
  }
  ACT.msAdd = function () {
    var R = tierDraft(), l = msList(R), goal = +R.stampGoal || 10, at = Math.max(1, Math.floor(goal / 2));
    while (l.some(function (x) { return +x.at === at; }) && at < goal - 1) at++;
    l.push({ at: at, rw: 'item', item: ((P.MENU || [])[0] || {}).id || '', rp: 5000 }); rerender();
  };
  ACT.msDel = function (el) { msList(tierDraft()).splice(+el.dataset.i, 1); rerender(); };
  function stPrevHtml(R) {
    var goal = Math.max(1, +R.stampGoal || 10), have = Math.min(goal - 1, Math.max(1, Math.round(goal * 0.6))), q = Math.max(1, +R.stPrev || 3), ms = msList(R);
    var got = R.stampBy === 'sale' ? 1 : Math.min(q, R.stampCap || q), dots = '';
    for (var k = 0; k < goal; k++) { var gift = k === goal - 1 || ms.some(function (x) { return +x.at === k + 1; }); dots += '<span class="st-dot' + (k < have ? ' is-on' : k < have + got ? ' is-new' : gift ? ' is-gift' : '') + '">' + (k < have + got ? ic('check', 12) : gift ? ic('gift', 14) : '') + '</span>'; }
    var rw = stRw(R.stampRw, R.stampRwItem, R.stampRwRp);
    var line = R.stampBy === 'sale' ? T('Satu transaksi minimal {rp} = 1 stempel.', { rp: P.rp(R.stampMin || 0) }) : T('Pesanan {q} produk = {n} stempel.', { q: q, n: got }) + (R.stampCap && q > R.stampCap ? ' ' + T('Dibatasi {n} per transaksi.', { n: R.stampCap }) : '');
    return '<div class="st-card"><div class="row between"><span class="t-strong">' + esc(P.BRAND.name) + '</span><span class="t-small sec num">' + T('{a}/{b} stempel', { a: Math.min(goal, have + got), b: goal }) + '</span></div><div class="st-dots">' + dots + '</div>' + ms.slice().sort(function (a, b) { return a.at - b.at; }).map(function (x) { var t = stRw(x.rw, x.item, x.rp); return '<div class="row between t-small"><span class="sec">' + T('Stempel ke-{n}', { n: x.at }) + '</span><span class="t-strong ellip" title="' + esc(t.replace(/<[^>]+>/g, '')) + '">' + t + '</span></div>'; }).join('') +
      '<div class="row between t-small"><span class="sec">' + T('Hadiah kartu penuh') + '</span><span class="t-strong ellip" title="' + esc(rw.replace(/<[^>]+>/g, '')) + '">' + rw + '</span></div></div>' +
      '<p class="t-small sec mt-12">' + line + '</p>' + (R.stampExp && R.stampExp !== '0' ? '<p class="t-small sec">' + T('Kartu hangus {n} bulan setelah stempel pertama.', { n: R.stampExp }) + '</p>' : '');
  }
  PAGES.tier = function () {
    var R = tierDraft(), n = R.tiers.length, rp1 = R.payMode === 'rp1', errs = tierErrs(R), cnt = tierCounts(R), dirty = JSON.stringify(tierClean(R)) !== tD.base;
    function seg(id, cur, opts) { return '<div class="tabs-segmented tabs-sm">' + opts.map(function (o) { return '<button type="button" class="tab' + (cur === o[0] ? ' is-active' : '') + '" data-act="rule" data-k="' + id + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + T(o[1]) + '</button>'; }).join('') + '</div>'; }
    function num(id, val, pre, suf, w) { return '<span class="inline-input">' + (pre ? '<span class="sec">' + pre + '</span>' : '') + '<span class="input input-sm' + (w ? ' ' + w : '') + '"><input data-rule="' + id + '" type="number" value="' + val + '" min="0" inputmode="numeric" aria-label="' + esc(T.text(pre || suf || id)) + '"></span>' + (suf ? '<span class="sec">' + suf + '</span>' : '') + '</span>'; }
    function rpIn(id, val, label, suf) { return '<span class="inline-input"><span class="sec">Rp</span><span class="input input-sm pt-rp"><input data-rule="' + id + '" data-rp type="text" inputmode="numeric" value="' + P.rpFmt(val) + '" aria-label="' + esc(T.text(label)) + '"></span>' + (suf ? '<span class="sec">' + suf + '</span>' : '') + '</span>'; }
    function row(label, hint, ctrl) { return '<div class="form-row"><span class="form-row-label"><span class="t-strong">' + label + '</span>' + (hint ? '<span class="t-small sec">' + hint + '</span>' : '') + '</span><div>' + ctrl + '</div></div>'; }
    var exA = R.earnPer * 3 + Math.round(R.earnPer * 0.4);
    var multNote = '<div class="info-note">' + ic('info-circle', 16) + '<span>' + T('Poin dihitung per kelipatan, dibulatkan ke bawah. Contoh: aturan {r} = 1 poin, belanja {a} dapat {n} poin. Sisa {s} tidak jadi poin.', { r: P.rp(R.earnPer), a: P.rp(exA), n: 3, s: P.rp(exA - R.earnPer * 3) }) + '</span></div>';
    var pointsOff = R.type === 'stamps', stampsOff = R.type === 'points';
    var pointsTab = (pointsOff ? '<div class="demo-note mt-16">' + ic('info-circle', 16) + '<span>' + T('Program ini hanya memakai stempel. Pilih Poin atau Poin dan stempel di Jenis program untuk memakai poin.') + '</span></div>' : '') +
      '<div class="dash-2 mt-16">' + npanel(T('Aturan poin'), 'coins', '<div class="form-rows">' +
        row(T('Poin didapat'), T('Per kelipatan belanja. Dikali pengali tier.'), rpIn('earnPer', R.earnPer, 'Rupiah per poin', T('= 1 poin'))) +
        '<div class="pt-note">' + multNote + '</div>' +
        row(T('Batas per transaksi'), '', num('capSale', R.capSale, '', T('poin'))) +
        row(T('Batas harian per member'), T('Mencegah satu nomor dipakai banyak orang.'), num('capDay', R.capDay, '', T('poin'))) +
        /* 29 Nov 2026 (iSeller loyalty settings): expiry from the day a point is earned, or on one fixed date; reminder channel, email first */
        row(T('Masa berlaku poin'), T('Hitung sejak poin didapat, atau hangus bersama di satu tanggal.'), '<div class="stack" style="--gap:8px">' + seg('expMode', R.expMode || 'rolling', [['rolling', 'Sejak poin didapat'], ['date', 'Tanggal tetap']]) +
          ((R.expMode || 'rolling') === 'date' ? '<span class="input input-sm pg-w160"><input type="date" data-rdate="expDate" value="' + esc(R.expDate || '2026-12-31') + '" aria-label="' + esc(T.text('Tanggal poin hangus')) + '"></span>' : seg('expiry', String(R.expiry), [['6', '6 bulan'], ['12', '12 bulan'], ['24', '24 bulan']])) + '</div>') +
        row(T('Pengingat poin hangus'), T('Dikirim 14 hari sebelumnya, lewat saluran yang diizinkan member.'), seg('expCh', R.expCh || 'email', [['email', 'Email'], ['wa', 'WhatsApp'], ['both', 'Email dan WhatsApp']])) +
        row(T('Hadiah ulang tahun'), T('Diberikan di awal bulan ulang tahun member.'), '<div class="stack" style="--gap:8px">' + seg('bdayType', R.bdayType, [['voucher', 'Voucher rupiah'], ['points', 'Poin bonus']]) +
          (R.bdayType === 'points' ? num('bdayPts', R.bdayPts, '', T('poin')) : rpIn('bday', R.bday, 'Nilai voucher ulang tahun')) + '</div>') + '</div>') +
        '<div class="stack" style="--gap:16px">' + npanel(T('Bayar pakai poin'), 'coins', '<div class="radio-cards" style="grid-template-columns:minmax(0,1fr)">' +
          '<button type="button" class="radio-card' + (!rp1 ? ' is-on' : '') + '" data-act="rule" data-k="payMode" data-v="voucher"><span class="radio-dot"></span><span class="stack" style="--gap:4px"><span class="t-strong">' + T('Poin jadi potongan rupiah') + '</span><span class="t-small sec">' + T('1 poin = {rp}. Member memakai poin di kasir atau menukarnya di katalog hadiah.', { rp: P.rp(R.pointValue) }) + '</span></span></button>' +
          '<button type="button" class="radio-card' + (rp1 ? ' is-on' : '') + '" data-act="rule" data-k="payMode" data-v="rp1"><span class="radio-dot"></span><span class="stack" style="--gap:4px"><span class="t-strong">' + T('1 poin = Rp1') + '</span><span class="t-small sec">' + T('Poin dihitung dari rupiah belanja, misalnya 5% belanja jadi poin. Angka poin terasa besar dan mudah dipahami.') + '</span></span></button></div>' +
          (rp1 ? '<div class="demo-note mt-12">' + ic('info-circle', 14) + '<span>' + T('Di demo ini hanya pratinjau. Mengganti cara ini mengubah saldo semua member, jadi perlu migrasi saldo.') + '</span></div>' : '<div class="mt-12">' + rpIn('pointValue', R.pointValue, 'Nilai 1 poin', '') .replace('<span class="inline-input">', '<span class="inline-input"><span class="sec">' + T('1 poin =') + '</span>') + '</div>') +
          '<div class="pt-pay mt-16">' + fld(T('Maksimal bayar pakai poin'), num('payCap', R.payCap, '', T('% belanja'), 'pg-w120'), { div: 1, hint: T('Bagian dari total belanja.') }) + fld(T('Minimal poin dipakai'), num('payMin', R.payMin, '', T('poin'), 'pg-w120'), { div: 1 }) + '</div>') +
        npanel(T('Pratinjau hitungan'), 'arrows-exchange', '<span class="inline-input"><span class="sec">' + T('Belanja') + ' Rp</span><span class="input input-sm pt-rp"><input id="ptPrevIn" data-rp type="text" inputmode="numeric" value="' + P.rpFmt(prevAmount(R)) + '" aria-label="' + esc(T.text('Belanja')) + '"></span></span><div id="ptPrev">' + ptPrevHtml(R) + '</div>') + '</div></div>';
    var cats = (P.BRAND.cats || []).map(function (c) { return [c[0], c[1]]; });
    var items = (P.MENU || []).map(function (x) { return [x.id, T.text(x.name)]; });
    var stampTab = (stampsOff ? '<div class="demo-note mt-16">' + ic('info-circle', 16) + '<span>' + T('Program ini belum memakai stempel. Pilih Stempel atau Poin dan stempel di Jenis program.') + '</span></div>' : '') +
      '<div class="dash-2 mt-16">' + npanel(T('Aturan stempel'), 'rubber-stamp', '<div class="form-rows">' +
        row(T('Stempel didapat'), R.stampBy === 'sale' ? T('Satu stempel per transaksi yang memenuhi minimal belanja.') : T('Satu produk yang dihitung = 1 stempel.'), '<div class="stack" style="--gap:8px">' + seg('stampBy', R.stampBy, [['item', 'Per produk'], ['sale', 'Per transaksi']]) + (R.stampBy === 'sale' ? rpIn('stampMin', R.stampMin, 'Minimal belanja', T('minimal belanja')) : '') + '</div>') +
        row(T('Produk yang dihitung'), '', '<div class="stack" style="--gap:8px">' + seg('stampScope', R.stampScope, [['all', 'Semua produk'], ['cats', 'Kategori tertentu']]) +
          (R.stampScope === 'cats' ? '<div class="pg-checklist">' + cats.map(function (c) { return chk('data-stcat="' + esc(c[0]) + '"', (R.stampCats || []).indexOf(c[0]) >= 0, esc(T.text(c[1]))); }).join('') + '</div>' : '') + '</div>') +
        row(T('Maksimal per transaksi'), T('Kosongkan atau 0 bila tanpa batas.'), num('stampCap', R.stampCap, '', T('stempel'))) +
        row(T('Kartu penuh'), '', num('stampGoal', R.stampGoal, '', T('stempel'))) +
        row(T('Hadiah kartu penuh'), T('Voucher masuk ke kartu member saat kartu penuh.'), '<div class="stack" style="--gap:8px">' + seg('stampRw', R.stampRw, [['item', 'Produk gratis'], ['rp', 'Potongan rupiah']]) +
          (R.stampRw === 'rp' ? rpIn('stampRwRp', R.stampRwRp, 'Nilai potongan') : selH('data-rsel="stampRwItem" aria-label="' + esc(T.text('Produk gratis')) + '"', items, R.stampRwItem, 'pg-w220')) + '</div>') +
        row(T('Hadiah di tengah kartu'), T('Voucher masuk saat member mencapai stempel itu. Contoh: stempel ke-5 topping gratis.'), msRows(R, items)) +
        row(T('Masa berlaku kartu'), '', seg('stampExp', String(R.stampExp), [['0', 'Tanpa batas'], ['6', '6 bulan'], ['12', '12 bulan']])) + '</div>') +
        npanel(T('Pratinjau kartu stempel'), 'eye', (R.stampBy === 'sale' ? '' : '<span class="inline-input"><span class="sec">' + T('Produk di pesanan') + '</span><span class="input input-sm"><input id="stPrevIn" type="number" min="1" max="20" inputmode="numeric" value="' + Math.max(1, +R.stPrev || 3) + '" aria-label="' + esc(T.text('Produk di pesanan')) + '"></span></span>') + '<div id="stPrev" class="mt-12">' + stPrevHtml(R) + '</div>') + '</div>';
    return pageHead(T('Tier dan poin'), T('Aturan berlaku untuk transaksi berikutnya di semua outlet.'), (dirty ? tag('warning', T('Belum disimpan')) : '') + btn(T('Kembalikan contoh awal'), 'arrow-back-up', 'data-act="rulesReset"', 'ghost') + btn(T('Simpan aturan'), 'device-floppy', 'data-act="rulesSave"' + (errs.length ? ' disabled' : ''), 'primary')) +
      '<div class="pt-tools">' + btn(T('Tambah tier'), 'plus', 'data-act="tierAdd"' + (n >= 8 ? ' disabled title="' + esc(T.text('Maksimal 8 tier')) + '"' : '')) + '<span class="pt-count t-small sec num">' + T('{n} dari 8 tier', { n: n }) + '</span><span class="t-small sec">' + T('Tier naik saat poin member mencapai target.') + '</span></div>' +
      (errs.length ? '<div class="demo-note pt-errs" role="alert">' + ic('alert-triangle', 16) + '<span>' + errs.map(esc).join('<br>') + '</span></div>' : '') +
      '<div class="tier-cards pt-grid mt-16">' + R.tiers.map(function (t, i) { return tierCardH(R, t, i, cnt); }).join('') + '</div>' +
      '<p class="t-small muted mt-8">' + T('Jumlah member per tier adalah perkiraan dari data contoh. Tier diurutkan otomatis dari syarat terendah.') + '</p><hr class="pt-div">' +
      '<div class="pg-sec-head pt-sets"><h2 class="t-h3">' + T('Pengaturan poin dan stempel') + '</h2><span class="pt-type"><span class="t-small sec">' + T('Jenis program') + '</span>' + seg('type', R.type, [['points', 'Poin'], ['stamps', 'Stempel'], ['both', 'Poin dan stempel']]) + '</span></div>' +
      '<div class="tabs tabs-underline pt-tabs" role="tablist" aria-label="' + esc(T.text('Pengaturan poin dan stempel')) + '">' + [['points', 'Poin', 'coins'], ['stamps', 'Stempel', 'rubber-stamp']].map(function (x) { var on = ptTab === x[0]; return '<button type="button" class="tab' + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + on + '" data-act="ptTab" data-v="' + x[0] + '">' + ic(x[2], 16) + T(x[1]) + '</button>'; }).join('') + '</div>' +
      (ptTab === 'stamps' ? stampTab : pointsTab);
  };
  ACT.ptTab = function (el) { ptTab = el.dataset.v; rerender(); var b = document.querySelector('.pt-tabs [data-v="' + ptTab + '"]'); if (b) b.focus({ preventScroll: true }); };
  AFTER.tier = function () {
    var R = tierDraft();
    app.querySelectorAll('[data-rdate]').forEach(function (i) { i.onchange = function () { if (i.value) R[i.dataset.rdate] = i.value; rerender(); }; });
    /* the page re-renders after a change; a second change from the blur of the removed input is ignored */
    app.querySelectorAll('[data-rule]').forEach(function (i) { i.onchange = function () { if (!document.body.contains(i)) return; var k = i.dataset.rule, v = i.hasAttribute('data-rp') ? P.rpParse(i.value) : +i.value || 0; v = Math.max(k === 'earnPer' || k === 'pointValue' || k === 'stampGoal' ? 1 : 0, v); if (k === 'payCap') v = Math.min(100, v); if (k === 'stampGoal') v = Math.min(30, v); if (R[k] === v) return; R[k] = v; if (k === 'earnPer') tierSort(R); setTimeout(rerender, 0); }; });
    app.querySelectorAll('[data-rsel]').forEach(function (i) { i.onchange = function () { R[i.dataset.rsel] = i.value; rerender(); }; });
    app.querySelectorAll('[data-ms]').forEach(function (i) { i.onchange = function () {
      if (!document.body.contains(i)) return;
      var x = msList(R)[+i.dataset.ms], k = i.dataset.mk; if (!x) return;
      if (k === 'at') x.at = Math.max(1, Math.min((+R.stampGoal || 10) - 1, Math.round(+i.value) || 1)); else if (k === 'rp') x.rp = P.rpParse(i.value); else x[k] = i.value;
      setTimeout(rerender, 0);
    }; });
    app.querySelectorAll('[data-stcat]').forEach(function (i) { i.onchange = function () { var c = i.dataset.stcat, l = R.stampCats || (R.stampCats = []), k = l.indexOf(c); if (i.checked && k < 0) l.push(c); if (!i.checked && k >= 0) l.splice(k, 1); }; });
    var pv = document.getElementById('ptPrevIn'); if (pv) pv.addEventListener('input', function () { R.preview = P.rpParse(pv.value); var o = document.getElementById('ptPrev'); if (o) o.innerHTML = ptPrevHtml(R); });
    var sv = document.getElementById('stPrevIn'); if (sv) sv.addEventListener('input', function () { R.stPrev = Math.max(1, Math.min(20, +sv.value || 1)); var o = document.getElementById('stPrev'); if (o) o.innerHTML = stPrevHtml(R); });
  };
  ACT.rule = function (el) {
    var R = tierDraft(), k = el.dataset.k, v = el.dataset.v;
    R[k] = k === 'expiry' ? +v : v;
    if (k === 'stampScope' && v === 'cats' && !(R.stampCats || []).length) R.stampCats = (P.BRAND.cats || []).slice(0, 1).map(function (c) { return c[0]; });
    rerender();
  };
  ACT.rulesSave = function () {
    var R = tierDraft(), errs = tierErrs(R); if (errs.length) { P.toast(errs[0], 'alert-triangle'); return; }
    /* tier ids are ranks: when tiers move, a manual tier on a member follows its tier (or the tier below a removed one) */
    function newId(k, guard) {
      for (var i = 0; i < R.tiers.length; i++) if (R.tiers[i]._k === k) return R.tiers[i].id;
      var d = tD.del.filter(function (x) { return x.k === k; })[0];
      if (d && (guard || 0) < 9) return newId(d.to, (guard || 0) + 1);
      return k; /* unknown to this draft: leave it, core falls back to the automatic tier */
    }
    var moved = R.tiers.some(function (t) { return t._k !== t.id; }) || tD.del.length;
    if (moved) P.S.members.forEach(function (m) { if (m.override) m.override = newId(m.override); });
    var d = tierClean(R);
    if (d.payMode === 'rp1') { d.payMode = 'voucher'; P.toast(T('Disimpan. Cara "1 poin = Rp1" tetap pratinjau di demo.'), 'info-circle'); } else P.toast(T('Aturan disimpan. Berlaku untuk transaksi berikutnya.'));
    P.S.rules = d; audit('Mengubah aturan tier dan poin'); P.save(); tD = null; syncSegs(); rerender();
  };
  /* the sample tiers replace the saved ones: a saved tier keeps its identity when a sample tier has its name, otherwise
     its members (and manual tiers) go to the nearest sample tier below it */
  ACT.rulesReset = function () {
    var R = prepTiers(P.rules0()), saved = P.S.rules.tiers, base = tD && tD.b === bk() ? tD.base : JSON.stringify(tierClean(prepTiers(clone(P.S.rules)))), del = [];
    R.tiers.forEach(function (t) { var m = saved.filter(function (x) { return x.name === t.name; })[0]; t._k = m ? m.id : P.uid('new-'); });
    saved.forEach(function (x) {
      if (R.tiers.some(function (t) { return t._k === x.id; })) return;
      var below = R.tiers.filter(function (t) { return (+t.min || 0) <= (+x.min || 0); }).pop() || R.tiers[0];
      del.push({ k: x.id, to: below._k });
    });
    tD = { b: bk(), R: R, del: del, base: base }; rerender(); P.toast(T('Contoh awal dimuat. Klik Simpan aturan untuk memakainya.'), 'info-circle');
  };
  ACT.tierAdd = function () { var R = tierDraft(); if (R.tiers.length >= 8) return; tierModal(-1); };
  ACT.tierEdit = function (el) { tierModal(+el.dataset.i); };
  ACT.tierDel = function (el) {
    var R = tierDraft(), i = +el.dataset.i, t = R.tiers[i]; if (!t || !i || R.tiers.length <= 2) return;
    var below = R.tiers[i - 1];
    confirmBox({ title: T('Hapus tier {t}?', { t: t.name }), desc: T('Setelah aturan disimpan, member di {t} pindah ke {b}. Member dengan tier manual {t} juga pindah ke {b}.', { t: esc(t.name), b: esc(below.name) }), go: T('Hapus dari draf'), icon: 'trash',
      ok: function () { tD.del.push({ k: t._k, to: below._k }); R.tiers.splice(i, 1); tierSort(R); rerender(); P.toast(T('Tier dihapus dari draf. Klik Simpan aturan.'), 'info-circle'); } });
  };
  function tierModal(i) {
    var R = tierDraft(), isNew = i < 0, last = R.tiers[R.tiers.length - 1];
    var t = isNew ? { _k: P.uid('new-'), name: '', min: Math.round(last.min * 1.6 / 100000) * 100000 || 1000000, pts: 0, mult: Math.min(3, Math.round((last.mult + 0.25) * 100) / 100), period: last.period && last.period !== 'none' ? last.period : 'rolling', ben: [], keep: { on: false, min: 0, pts: 0 }, grace: 30 } : R.tiers[i];
    if (isNew) t.pts = Math.round(t.min / R.earnPer);
    var first = !isNew && i === 0, benTxt = t.ben.map(function (b) { return T(b); }).join('\n'), mults = MULTS.indexOf(+t.mult) < 0 ? MULTS.concat([+t.mult]).sort(function (a, b) { return a - b; }) : MULTS;
    var body = '<div class="stack" style="--gap:14px">' + fld(T('Nama tier'), inH('id="tn" maxlength="24" autocomplete="off"' + (isNew ? ' placeholder="' + esc(T.text('Contoh: Legenda')) + '"' : ''), t.name), { req: 1, err: 'tnE' }) +
      (first ? '<div class="info-note">' + ic('info-circle', 16) + '<span>' + T('Tier pertama mulai dari 0. Semua member baru masuk ke tier ini, dan member tidak turun dari sini.') + '</span></div>'
        : fld(T('Syarat poin'), inH('id="tm" type="number" min="1" step="1" inputmode="numeric"', t.pts, '', T('poin')), { req: 1, err: 'tmE', hint: T('Poin terkumpul, sebelum pengali tier. Aturan sekarang: {rp} = 1 poin.', { rp: P.rp(R.earnPer) }) })) +
      '<div class="grid cols-2" style="--gap:12px">' + (first ? '' : fld(T('Periode'), selH('id="tp"', TPER.map(function (o) { return [o[0], T(o[1])]; }), t.period))) + fld(T('Pengali poin'), selH('id="tx"', mults.map(function (x) { return [String(x), P.dec(x) + '×']; }), String(t.mult))) + '</div>' +
      fld(T('Deskripsi'), '<textarea class="textarea" id="tb" rows="4" maxlength="600" placeholder="' + esc(T.text('Contoh: Gratis topping setiap Jumat')) + '">' + esc(benTxt) + '</textarea>', { hint: T('Satu baris per hal. Tampil di kartu member.') }) +
      (first ? '' : '<div class="field"><span class="field-label">' + T('Aturan bertahan') + '</span>' + chk('id="tk"', t.keep && t.keep.on, T('Tetap di tier ini bila dapat minimal')) + inH('id="tkm" type="number" min="0" step="1" inputmode="numeric" aria-label="' + esc(T.text('Poin minimal untuk bertahan')) + '"', t.keep && t.keep.pts ? t.keep.pts : Math.round((t.pts || 0) * 0.6), '', T('poin'), 'pg-w220') + '<span class="field-hint">' + T('Dalam periode tier. Lebih rendah dari syarat naik, supaya member tidak langsung turun.') + '</span></div>' +
        fld(T('Masa tenggang'), inH('id="tg" type="number" min="0" max="365" step="1" inputmode="numeric"', t.grace, '', T('hari'), 'pg-w160'), { hint: T('Waktu sebelum member turun tier setelah periode berakhir.') })) + '</div>';
    var md = P.modal({ title: isNew ? T('Tambah tier') : T('Ubah tier {t}', { t: t.name }), desc: isNew ? T('Tier baru diurutkan otomatis menurut syaratnya. Maksimal 8 tier.') : '', width: 520, body: body,
      foot: '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="tgo">' + T(isNew ? 'Tambah ke draf' : 'Terapkan') + '</button>' });
    md.el.querySelector('#tgo').onclick = function () {
      var q = function (s) { return md.el.querySelector(s); }, nm = q('#tn').value.trim(), ok = true, val = first ? 0 : Math.round(+q('#tm').value || 0);
      var clash = R.tiers.filter(function (x) { return x !== t && x.name.trim().toLowerCase() === nm.toLowerCase(); })[0];
      showErr(md, 'tnE', !nm ? T('Beri nama tier.') : clash ? T('Nama ini sudah dipakai tier lain.') : ''); if (!nm || clash) ok = false;
      if (!first) {
        var same = R.tiers.filter(function (x) { return x !== t && +x.pts === val; })[0];
        showErr(md, 'tmE', val <= 0 ? T('Isi syarat lebih dari 0.') : same ? T('Syarat sama dengan {t}. Pakai angka lain.', { t: same.name }) : ''); if (val <= 0 || same) ok = false;
      }
      if (!ok) return;
      t.name = nm; t.mult = +q('#tx').value;
      if (!first) { t.pts = val; t.min = val * R.earnPer; t.period = q('#tp').value; var kp = Math.max(0, Math.round(+q('#tkm').value || 0)); t.keep = { on: q('#tk').checked, pts: kp, min: kp * R.earnPer }; t.grace = Math.min(365, Math.max(0, Math.round(+q('#tg').value || 0))); }
      var bt = q('#tb').value; if (bt !== benTxt) t.ben = bt.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8);
      if (isNew) R.tiers.push(t);
      tierSort(R); md.close(); rerender(); P.toast(T('Diterapkan ke draf. Klik Simpan aturan.'), 'info-circle');
    };
  }

  /* ══════════ H. Outlet dan staf + profil ══════════ */
  var POS_OPT = ['POS yang sudah dipakai', 'Belum ada POS'];
  var PROVS = ['DKI Jakarta', 'Banten', 'Jawa Barat', 'Jawa Tengah', 'D.I. Yogyakarta', 'Jawa Timur', 'Bali', 'Sumatera Utara', 'Sulawesi Selatan'];
  var RECEIPTS = [['member', 'Dengan QR member'], ['std', 'Standar'], ['logo', 'Dengan logo'], ['short', 'Ringkas']];
  /* sample addresses (fictional street numbers) and map points per outlet name */
  var GEO = {
    'Cempaka': ['Jl. Cempaka Putih Raya 12', 'Jakarta Pusat', 'DKI Jakarta', '10510', -6.1786, 106.8686],
    'Kelapa Gading': ['Jl. Boulevard Raya Blok QJ 3', 'Jakarta Utara', 'DKI Jakarta', '14240', -6.1588, 106.9056],
    'Menteng': ['Jl. HOS Cokroaminoto 41', 'Jakarta Pusat', 'DKI Jakarta', '10310', -6.1966, 106.8336],
    'Kemang Raya': ['Jl. Kemang Raya 18', 'Jakarta Selatan', 'DKI Jakarta', '12730', -6.2607, 106.8136],
    'Kemang': ['Jl. Kemang Raya 27', 'Jakarta Selatan', 'DKI Jakarta', '12730', -6.2621, 106.8142],
    'Tebet': ['Jl. Tebet Raya 54', 'Jakarta Selatan', 'DKI Jakarta', '12810', -6.2266, 106.8580],
    'BSD': ['Jl. Pahlawan Seribu Blok CBD 7', 'Tangerang Selatan', 'Banten', '15345', -6.3017, 106.6527],
    'Gading Serpong': ['Jl. Gading Serpong Boulevard 9', 'Tangerang', 'Banten', '15810', -6.2405, 106.6290],
    'Bintaro': ['Jl. Bintaro Utama Sektor 3A 21', 'Tangerang Selatan', 'Banten', '15224', -6.2721, 106.7350],
    'Margonda': ['Jl. Margonda Raya 330', 'Depok', 'Jawa Barat', '16424', -6.3687, 106.8320],
    'Alam Sutera': ['Jl. Alam Sutera Boulevard 25', 'Tangerang Selatan', 'Banten', '15143', -6.2240, 106.6526],
    'Cibubur': ['Jl. Alternatif Cibubur 8', 'Jakarta Timur', 'DKI Jakarta', '13720', -6.3727, 106.8955],
    'Rawamangun': ['Jl. Pemuda 66', 'Jakarta Timur', 'DKI Jakarta', '13220', -6.1953, 106.8899],
    'Pluit': ['Jl. Pluit Karang Ayu 2', 'Jakarta Utara', 'DKI Jakarta', '14450', -6.1165, 106.7900],
    'Grogol': ['Jl. Dr. Susilo Raya 15', 'Jakarta Barat', 'DKI Jakarta', '11450', -6.1667, 106.7900],
    'Cikini': ['Jl. Cikini Raya 47', 'Jakarta Pusat', 'DKI Jakarta', '10330', -6.1895, 106.8410],
    'Pondok Indah': ['Jl. Metro Pondok Indah 19', 'Jakarta Selatan', 'DKI Jakarta', '12310', -6.2655, 106.7837],
    'Sunter': ['Jl. Danau Sunter Utara 31', 'Jakarta Utara', 'DKI Jakarta', '14350', -6.1386, 106.8697],
    'Cempaka Putih': ['Jl. Letjen Suprapto 88', 'Jakarta Pusat', 'DKI Jakarta', '10510', -6.1755, 106.8720],
    'Pasar Minggu': ['Jl. Raya Pasar Minggu 72', 'Jakarta Selatan', 'DKI Jakarta', '12520', -6.2840, 106.8440],
    'Cinere': ['Jl. Cinere Raya 5', 'Depok', 'Jawa Barat', '16514', -6.3330, 106.7840]
  };
  var BOX = { n: -6.08, s: -6.42, w: 106.58, e: 106.98 };
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function oSeed(b) {
    var x = P.brandInfo(b), t = Date.now(), list = x.outlets.map(function (n, i) {
      var g = GEO[n] || ['', 'Jakarta Pusat', 'DKI Jakarta', '', -6.1754, 106.8272];
      return { id: 'o-' + b + '-' + i, name: n, addr: g[0], apt: '', phone: '021-' + (4500 + (i * 137) % 5000) + '-' + (1200 + (i * 71) % 8000), country: 'Indonesia', prov: g[2], city: g[1], zip: g[3], lat: g[4], lng: g[5],
        tax: 10, receipt: 'member', main: n === x.outlet, active: true, contact: { name: '', email: slug(n) + '@' + b + '.example', web: x.domain, social: '@' + b + '.' + slug(n).replace(/-/g, '') }, opened: t - (b === 'kamtono' ? 138 : 182 - i * 9) * DAY, pos: POS_OPT[0], tablets: 1 };
    });
    list[0].contact.name = 'Fajar Nugroho';
    /* outlets added in the older outlet page stay (Kamtono's list in S.outlets, the other brands' in S.outletsBy) */
    var old = b === 'kamtono' ? P.S.outlets : P.S.outletsBy && P.S.outletsBy[b];
    (old || []).forEach(function (o) { if (!list.some(function (l) { return l.name === o.name; })) list.push({ id: o.id || P.uid('o'), name: o.name, addr: o.addr && o.addr !== 'Alamat contoh' ? o.addr : '', apt: '', phone: '', country: 'Indonesia', prov: 'DKI Jakarta', city: '', zip: '', lat: null, lng: null, tax: 10, receipt: 'member', main: false, active: o.live !== false, contact: { name: '', email: '', web: '', social: '' }, opened: o.opened || t, pos: POS_OPT.indexOf(o.pos) >= 0 ? o.pos : POS_OPT[0], tablets: o.live ? 1 : 0 }); });
    return list;
  }
  /* 29 Nov 2026 (iSeller "User Role"): roles live per brand. Pemilik is fixed; the four default roles can get other
     permissions; owners can add their own roles. Permissions are dashboard actions only: sales happen in the brand's POS. */
  var PERMS = [['view', 'Lihat ringkasan dan laporan'], ['member', 'Lihat dan tambah member'], ['memberEdit', 'Ubah data dan izin member'], ['tierOv', 'Ubah tier manual dengan alasan'],
    ['voucher', 'Kelola voucher'], ['campaign', 'Buat segmen dan kirim campaign'], ['rules', 'Ubah aturan tier dan poin'], ['export', 'Ekspor data member'], ['staff', 'Kelola outlet, staf, dan peran']];
  function rSeed() {
    function R(id, name, kind, perms) { return { id: id, name: name, kind: kind, base: 1, perms: perms }; }
    return [R('owner', 'Pemilik', 'brand', PERMS.map(function (x) { return x[0]; })), R('manager', 'Manajer', 'info', ['view', 'member', 'memberEdit', 'tierOv', 'voucher']),
      R('cashier', 'Kasir', '', ['member']), R('marketing', 'Marketing', 'outline', ['view', 'voucher', 'campaign']), R('viewer', 'Viewer', 'outline', ['view'])];
  }
  function roles() { return perBrand('roles', rSeed); }
  function roleRec(k) { var l = roles(); return by(l, k) || by(l, 'cashier') || l[0]; }
  function roleName(r) { return r.base ? T.text(r.name) : r.name; }
  /* [id, label, tag kind]: the label is already in the active language; escape it where it is shown */
  function roleOf(k) { var r = roleRec(k); return [r.id, roleName(r), r.kind || 'outline']; }
  function sSeed(b) {
    var t = Date.now(), O = function (i) { return 'o-' + b + '-' + i; };
    function S(id, name, role, outs, last, pinD, o) { var s = { id: id, name: name, email: slug(name).replace('-', '.') + '@example.com', phone: '0813' + String(77000000 + name.length * 1231 + id.length * 97).slice(0, 8), role: role, outlets: outs, active: true, last: last ? t - last : 0 }; for (var k in o) s[k] = o[k]; return s; }
    var owner = S('s-owner', 'Sinta Wirawan', 'owner', 'all', 10 * MIN, 40);
    if (b === 'mendaya') return [owner, S('s-fajar', 'Fajar Nugroho', 'manager', [O(0), O(1)], 3 * HOUR, 30), S('s-rangga', 'Rangga Putra', 'manager', [O(2), O(3), O(4), O(5)], 5 * HOUR, 28), S('s-ayu', 'Ayu Kartika', 'cashier', [O(0)], 4 * MIN, 20), S('s-lia', 'Lia Safitri', 'cashier', [O(1)], 26 * HOUR, 19), S('s-bima', 'Bima Santika', 'cashier', [O(2)], 2 * HOUR, 12), S('s-nadia', 'Nadia Halim', 'marketing', 'all', 2 * DAY, 0), S('s-hana', 'Hana Pertiwi', 'viewer', 'all', 6 * DAY, 0), S('s-yoga', 'Yoga Prasetya', 'cashier', [O(4)], 40 * DAY, 60, { active: false })];
    if (b === 'bobs') return [owner, S('s-fajar', 'Fajar Nugroho', 'manager', [O(0), O(1), O(2)], 3 * HOUR, 30), S('s-rangga', 'Rangga Putra', 'manager', [O(3), O(4), O(5)], 5 * HOUR, 28), S('s-ayu', 'Ayu Kartika', 'cashier', [O(0)], 4 * MIN, 20), S('s-lia', 'Lia Safitri', 'cashier', [O(1)], 26 * HOUR, 19), S('s-bima', 'Bima Santika', 'cashier', [O(2)], 2 * HOUR, 12), S('s-nadia', 'Nadia Halim', 'marketing', 'all', 2 * DAY, 0), S('s-hana', 'Hana Pertiwi', 'viewer', 'all', 0, 0)];
    return [owner, S('s-fajar', 'Fajar Nugroho', 'manager', [O(0)], 3 * HOUR, 30), S('s-ayu', 'Ayu Kartika', 'cashier', [O(0)], 4 * MIN, 20), S('s-lia', 'Lia Safitri', 'cashier', [O(0)], 26 * HOUR, 19), S('s-nadia', 'Nadia Halim', 'marketing', 'all', 0, 0)];
  }
  function staff() { outlets(); return perBrand('staff2', sSeed); }
  /* the owner row shows the signed-in profile (Sinta Wirawan in the demo) */
  function sView(s) { if (s.id !== 's-owner') return s; var p = profile(), o = {}; for (var k in s) o[k] = s[k]; o.name = p.name; o.email = p.email; o.phone = p.phone; return o; }
  function sOutlets(s) { if (s.role === 'owner' || s.outlets === 'all') return T('Semua outlet'); var n = (s.outlets || []).map(oName).filter(Boolean); return n.length > 2 ? T('{a} dan {n} lainnya', { a: n.slice(0, 2).join(', '), n: n.length - 2 }) : n.join(', '); }
  function oStatus(o) { return o.active ? tag('success', '<span class="tag-dot"></span>' + T('Aktif')) : tag('outline', '<span class="tag-dot"></span>' + T('Nonaktif')); }
  function sAt(s, o) { return s.role === 'owner' || s.outlets === 'all' || (s.outlets || []).indexOf(o.id) >= 0; }
  function staffOn(o) { return staff().filter(function (s) { return s.active && sAt(s, o); }).length; }
  function sCell(s) { return '<td><span class="m-cell"><span class="avatar avatar-neutral" style="width:32px;height:32px;font-size:12px">' + (s.id === 's-owner' && photo ? '<img src="' + photo + '" alt="">' : esc(P.initials(s.name))) + '</span><span class="m-cell-text"><span class="t-strong ellip">' + esc(s.name) + '</span><span class="t-small sec ellip">' + esc(s.email) + '</span>' + (s.active ? '' : '<span class="pg-only-m">' + tag('outline', T('Nonaktif')) + '</span>') + '</span></span></td>'; }
  var oAll = false;
  PAGES.outlet = function (r) {
    if (r.id) return outletForm(r);
    oD = null;
    var list = outlets(), st = staff(), main = list.filter(function (o) { return o.main; })[0] || list[0], many = list.length > 6, shown = oAll || !many ? list : list.slice(0, 6), live = list.filter(function (o) { return o.active; }).length;
    var yes = '<span class="ic-yes" role="img" aria-label="' + esc(T.text('Ya')) + '">' + ic('check', 18) + '</span>', no = '<span class="ic-no" role="img" aria-label="' + esc(T.text('Tidak')) + '">' + ic('minus', 18) + '</span>';
    var posRow = ['cash-register', T('POS (integrasi fleksibel)'), T('Terhubung · sinkron {a}', { a: P.ago(Date.now() - 2 * P.MIN) }), 'success'];
    var mainPanel = npanel(T('Outlet utama'), 'building-store', '<div class="lv-list"><div class="lv-row"><span class="lv-label">' + T('Nama') + '</span><span class="lv-value t-strong">' + esc(main.name) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Alamat') + '</span><span class="lv-value pg-lv-wrap" title="' + esc([main.addr, main.city].filter(Boolean).join(', ')) + '">' + (main.addr ? esc([main.addr, main.city].filter(Boolean).join(', ')) : '<span class="muted">' + T('Belum diisi') + '</span>') + '</span></div>' +
      '<div class="lv-row"><span class="lv-label">' + T('Telepon') + '</span><span class="lv-value num">' + (main.phone ? esc(main.phone) : '<span class="muted">' + T('Belum diisi') + '</span>') + '</span></div><div class="lv-row"><span class="lv-label">' + T('Status') + '</span><span class="lv-value">' + oStatus(main) + '</span></div>' +
      '<div class="lv-row"><span class="lv-label">' + T('POS') + '</span><span class="lv-value">' + esc(T.text(main.pos)) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Dibuka') + '</span><span class="lv-value">' + P.fdate(main.opened) + '</span></div></div>' +
      '<div class="row wrap mt-12">' + btn(T('QR standee'), 'qrcode', 'data-act="standee"') + lbtn(T('Ubah outlet'), 'pencil', '#/outlet/' + main.id, 'ghost') + '</div>');
    var integ = npanel(T('Integrasi'), 'plug-connected', '<div>' + [posRow, ['brand-whatsapp', '<a class="link-quiet" href="#/whatsapp">WhatsApp</a>', T('Nomor Providea Loyalty · aktif'), 'success'], ['brand-apple', 'Apple Wallet', T('Aktif'), 'success'], ['wallet', 'Samsung Wallet', T('Aktif'), 'success'], ['mail', T('Email'), T('Aktif'), 'success']].map(function (x) { return '<div class="int-row"><span class="int-ic">' + ic(x[0], 18) + '</span><span class="grow t-strong">' + x[1] + '</span>' + tag(x[3], x[2]) + '</div>'; }).join('') + '</div>');
    var oRows = shown.map(function (o) {
      return '<tr class="is-clickable" data-act="poOpen" data-id="' + o.id + '"><td><span class="stack pg-cell" style="--gap:2px"><span class="row" style="--gap:8px;min-width:0"><span class="t-strong ellip">' + esc(o.name) + '</span>' + (o.main ? tag('brand', T('Utama')) : '') + '</span><span class="t-small sec ellip pg-only-m">' + esc(o.city || '') + '</span></span></td>' +
        '<td class="hide-m">' + (o.city ? esc(o.city) : '') + '</td><td class="hide-m num nowrap">' + esc(o.phone || '') + '</td><td class="al-right num hide-m">' + staffOn(o) + '</td><td>' + oStatus(o) + '</td><td class="al-right pg-chev">' + ic('chevron-right', 16) + '</td></tr>';
    }).join('');
    var sRows = st.map(function (s0) {
      var s = sView(s0), r0 = roleOf(s.role);
      return '<tr class="is-clickable' + (s.active ? '' : ' is-off') + '" data-act="psEdit" data-id="' + s.id + '">' + sCell(s) +
        '<td>' + tag(r0[2], esc(r0[1])) + '</td><td class="hide-m"><span class="ellip pg-w-out" title="' + esc(sOutlets(s)) + '">' + esc(sOutlets(s)) + '</span></td>' +
        '<td class="hide-m nowrap">' + (s.last ? P.ago(s.last) : '<span class="muted">' + T('Undangan terkirim') + '</span>') + '</td><td class="hide-m">' + (s.active ? tag('success', T('Aktif')) : tag('outline', T('Nonaktif'))) + '</td></tr>';
    }).join('');
    return pageHead(T('Outlet dan staf'), T('Outlet tidak bisa dihapus, hanya dinonaktifkan. Semua perubahan tercatat di log audit.'), btn(T('Tambah staf'), 'user-plus', 'data-act="invite"') + btn(T('Tambah outlet'), 'plus', 'data-act="addOutlet"', 'primary')) +
      '<div class="dash-2e eq-row">' + mainPanel + integ + '</div>' +
      '<div class="npanel mt-16"><header class="npanel-head"><span class="npanel-title">' + ic('building-store', 16) + T('Semua outlet') + '<span class="npanel-count num">' + list.length + '</span></span><span class="npanel-action t-small sec pg-hide-m">' + T('{a} aktif · satu kartu member untuk semua outlet', { a: live }) + '</span></header><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable pg-outs"><thead><tr><th>' + T('Outlet') + '</th><th class="hide-m">' + T('Kota') + '</th><th class="hide-m">' + T('Telepon') + '</th><th class="al-right hide-m">' + T('Staf') + '</th><th>' + T('Status') + '</th><th class="al-right"><span class="sr-only">' + T('Buka') + '</span></th></tr></thead><tbody>' + oRows + '</tbody></table></div>' +
      (many ? '<div class="pg-more">' + btn(oAll ? T('Tampilkan 6 outlet') : T('Tampilkan semua {n} outlet', { n: list.length }), oAll ? 'chevron-up' : 'chevron-down', 'data-act="oAll"', 'ghost') + '</div>' : '') + '</div></div>' +
      '<div class="npanel mt-16"><header class="npanel-head"><span class="npanel-title">' + ic('users', 16) + T('Staf') + '<span class="npanel-count num">' + st.length + '</span></span></header><div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable pg-staff"><thead><tr><th>' + T('Nama') + '</th><th>' + T('Peran') + '</th><th class="hide-m">' + T('Outlet') + '</th><th class="hide-m">' + T('Terakhir masuk') + '</th><th class="hide-m">' + T('Status') + '</th></tr></thead><tbody>' + sRows + '</tbody></table></div></div></div>' +
      '<div class="dash-2 mt-16">' + rolesPanel(st) +
        npanel(T('Log audit'), 'list-details', '<div class="timeline">' + P.S.audit.slice(0, 8).map(function (a) { return '<div class="tl-item tl-signed"><span class="tl-mark"></span><span class="tl-main"><span class="tl-title" style="font-weight:400">' + esc(T.text(a.what, av(a.v))) + '</span><span class="tl-sub">' + esc(a.who) + ' · ' + P.ago(a.at) + '</span></span></div>'; }).join('') + '</div>') + '</div>';
  };
  Object.assign(window.ICONS, { 'chevron-up': '<path d="M6 15l6 -6l6 6"/>', 'calendar-event': '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12"/><path d="M16 3l0 4"/><path d="M8 3l0 4"/><path d="M4 11l16 0"/><path d="M8 15h2v2h-2l0 -2"/>' });
  function rolesPanel(st) {
    var list = roles(), n = PERMS.length;
    var rows = list.map(function (r) {
      var cnt = st.filter(function (x) { return x.role === r.id; }).length, pc = r.id === 'owner' ? n : r.perms.length;
      return '<tr class="is-clickable" data-act="roleEdit" data-id="' + r.id + '"><td>' + tag(r.kind || 'outline', esc(roleName(r))) + '</td><td class="num nowrap">' + T('{a} dari {b}', { a: pc, b: n }) + '</td>' +
        '<td class="al-right num">' + P.num(cnt) + '</td><td class="hide-m sec">' + (r.id === 'owner' ? T('Tetap') : r.base ? T('Bawaan') : T('Buatan sendiri')) + '</td><td class="al-right pg-chev">' + ic('chevron-right', 16) + '</td></tr>';
    }).join('');
    return '<div class="npanel"><header class="npanel-head"><span class="npanel-title">' + ic('shield-lock', 16) + T('Peran') + '<span class="npanel-count num">' + list.length + '</span></span><span class="npanel-action">' + btn(T('Tambah peran'), 'plus', 'data-act="roleAdd"', 'ghost') + '</span></header><div class="npanel-body pad-none">' +
      '<div class="dtable-wrap"><table class="dtable pg-roles"><thead><tr><th>' + T('Peran') + '</th><th>' + T('Hak akses') + '</th><th class="al-right">' + T('Staf') + '</th><th class="hide-m">' + T('Jenis') + '</th><th><span class="sr-only">' + T('Buka') + '</span></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="t-small sec pg-groups-note">' + T('Klik peran untuk melihat atau mengubah hak aksesnya. Penjualan tetap di POS brand.') + '</p></div></div>';
  }
  ACT.roleAdd = function () { roleModal(null); };
  ACT.roleEdit = function (el) { var r = by(roles(), el.dataset.id); if (r) roleModal(r); };
  function roleModal(r0) {
    var isNew = !r0, lock = !!(r0 && r0.id === 'owner'), base = !!(r0 && r0.base), list = roles(), used = r0 ? staff().filter(function (x) { return x.role === r0.id; }).length : 0;
    var rs = r0 ? clone(r0) : { id: P.uid('r-'), name: '', kind: 'outline', base: 0, perms: ['view'] };
    if (lock) rs.perms = PERMS.map(function (x) { return x[0]; });
    var body = '<div class="stack" style="--gap:14px">' +
      (base ? '<div class="lv-list"><div class="lv-row"><span class="lv-label">' + T('Nama peran') + '</span><span class="lv-value t-strong">' + esc(roleName(rs)) + '</span></div></div>'
        : fld(T('Nama peran'), inH('data-rf="name" maxlength="30" autocomplete="off" placeholder="' + esc(T.text('Contoh: Kepala outlet')) + '"', rs.name), { req: 1, err: 'rnE' })) +
      '<div class="field"><span class="field-label">' + T('Hak akses') + '</span><div class="pg-checklist pg-perms">' + PERMS.map(function (x) { return chk('data-rp="' + x[0] + '"', rs.perms.indexOf(x[0]) >= 0, T(x[1]), lock); }).join('') + '</div><span class="field-error" id="rpE" hidden></span>' +
      (lock ? '<span class="field-hint">' + T('Pemilik selalu punya semua hak akses.') + '</span>' : '') + '</div>' +
      (r0 ? '<p class="t-small sec">' + T('{n} staf memakai peran ini.', { n: used }) + '</p>' : '') + '</div>';
    var del = !isNew && !base ? '<button type="button" class="btn btn-ghost" id="rdel">' + ic('trash', 16) + '<span class="btn-label">' + T('Hapus peran') + '</span></button><span class="grow"></span>' : '';
    var foot = del + '<button type="button" class="btn btn-secondary" data-close>' + T(lock ? 'Tutup' : 'Batal') + '</button>' + (lock ? '' : '<button type="button" class="btn btn-primary" id="rgo">' + T(isNew ? 'Tambah peran' : 'Simpan') + '</button>');
    var md = P.modal({ title: isNew ? T('Tambah peran') : T('Peran {r}', { r: roleName(rs) }), desc: lock ? T('Peran tetap. Tidak bisa diubah.') : T('Atur apa yang bisa dilakukan staf dengan peran ini di dashboard.'), width: 560, body: body, foot: foot });
    md.el.addEventListener('input', function (e) { if (e.target.dataset.rf === 'name') { rs.name = e.target.value; showErr(md, 'rnE', ''); } });
    md.el.addEventListener('change', function (e) { var k = e.target.dataset.rp; if (!k || lock) return; var i = rs.perms.indexOf(k); if (e.target.checked && i < 0) rs.perms.push(k); if (!e.target.checked && i >= 0) rs.perms.splice(i, 1); showErr(md, 'rpE', ''); });
    var go = md.el.querySelector('#rgo'), dl = md.el.querySelector('#rdel');
    if (go) go.onclick = function () {
      var nm = String(rs.name || '').trim(), ok = true;
      if (!base) {
        var clash = list.some(function (x) { return x.id !== rs.id && roleName(x).toLowerCase() === nm.toLowerCase(); });
        showErr(md, 'rnE', !nm ? T('Beri nama peran.') : clash ? T('Nama ini sudah dipakai peran lain.') : ''); if (!nm || clash) ok = false;
      }
      showErr(md, 'rpE', rs.perms.length ? '' : T('Pilih minimal satu hak akses.')); if (!rs.perms.length) ok = false;
      if (!ok) return;
      rs.perms = PERMS.map(function (x) { return x[0]; }).filter(function (k) { return rs.perms.indexOf(k) >= 0; });
      if (!base) rs.name = nm;
      if (isNew) list.push(rs); else list[list.indexOf(r0)] = rs;
      audit(isNew ? 'Membuat peran {r}' : 'Mengubah hak akses peran {r}', { r: roleName(rs) }); P.save(); md.close(); rerender();
      P.toast(isNew ? T('Peran ditambahkan') : T('Peran disimpan'));
    };
    if (dl) dl.onclick = function () {
      if (used) { P.toast(T('Pindahkan dulu {n} staf ke peran lain.', { n: used }), 'alert-triangle'); return; }
      md.close();
      confirmBox({ title: T('Hapus peran {r}?', { r: roleName(r0) }), desc: T('Peran yang dihapus tidak bisa dikembalikan.'), go: T('Hapus peran'), icon: 'trash', ok: function () {
        list.splice(list.indexOf(r0), 1); audit('Menghapus peran {r}', { r: roleName(r0) }); P.save(); rerender(); P.toast(T('Peran dihapus'));
      } });
    };
  }
  ACT.oAll = function () { oAll = !oAll; rerender(); };
  ACT.poOpen = function (el) { location.hash = '#/outlet/' + el.dataset.id; };
  ACT.addOutlet = function () { location.hash = '#/outlet/buat'; };
  ACT.standee = function () { P.toast(T('QR standee meja kasir diunduh sebagai PDF (demo)'), 'download'); };

  var oD = null;
  function newOutlet() { return { id: P.uid('o-'), name: '', addr: '', apt: '', phone: '', country: 'Indonesia', prov: 'DKI Jakarta', city: '', zip: '', lat: null, lng: null, tax: 10, receipt: 'member', main: false, active: true, contact: { name: '', email: '', web: '', social: '' }, opened: Date.now(), pos: P.BRAND.pos === 'kasir' ? POS_OPT[1] : POS_OPT[0], tablets: 0 }; }
  function pinPos(o) { if (o.lat == null || o.lng == null || o.lat === '' || o.lng === '') return null; var x = (+o.lng - BOX.w) / (BOX.e - BOX.w) * 100, y = (BOX.n - +o.lat) / (BOX.n - BOX.s) * 100; return [Math.max(0, Math.min(100, x)), Math.max(0, Math.min(100, y))]; }
  function outletForm(r) {
    var isNew = r.id === 'buat', key = bk() + '|' + r.id;
    if (!oD || oD.key !== key) { var ex = isNew ? null : by(outlets(), r.id); if (!isNew && !ex) return pageHead(T('Outlet tidak ditemukan'), T('Outlet ini milik brand lain.'), '', ['#/outlet', T('Outlet dan staf')]); oD = { key: key, isNew: isNew, o: ex ? clone(ex) : newOutlet(), wasMain: ex ? !!ex.main : false }; }
    var o = oD.o, pp = pinPos(o), c = o.contact || (o.contact = {});
    function inp(k, label, o2) { o2 = o2 || {}; var v = k.indexOf('contact.') === 0 ? c[k.slice(8)] : o[k]; return fld(label, inH('data-o="' + k + '" ' + (o2.attrs || 'autocomplete="off"'), v == null ? '' : v, o2.pre, o2.suf), { req: o2.req, err: o2.err, hint: o2.hint, cls: o2.cls }); }
    var provs = PROVS.indexOf(o.prov) < 0 && o.prov ? PROVS.concat([o.prov]) : PROVS;
    var general = '<div class="grid cols-2 of-grid" style="--gap:14px">' + inp('name', T('Nama outlet'), { req: 1, err: 'onE', cls: 'of-full', attrs: 'maxlength="40" autocomplete="off" placeholder="' + esc(T.text('Contoh: Kelapa Gading')) + '"' }) +
      inp('addr', T('Alamat'), { cls: 'of-full', attrs: 'maxlength="120" autocomplete="off" placeholder="' + esc(T.text('Nama jalan dan nomor')) + '"' }) +
      inp('apt', T('Unit, lantai, atau blok'), { attrs: 'maxlength="60" autocomplete="off"' }) + inp('phone', T('Telepon'), { attrs: 'maxlength="20" inputmode="tel" autocomplete="off"' }) +
      fld(T('Negara'), selH('data-o="country"', [['Indonesia', 'Indonesia']], o.country)) + fld(T('Provinsi'), selH('data-o="prov"', provs.map(function (p) { return [p, p]; }), o.prov)) +
      inp('city', T('Kota'), { attrs: 'maxlength="40" autocomplete="off"' }) + inp('zip', T('Kode pos'), { attrs: 'maxlength="5" inputmode="numeric" autocomplete="off"' }) + '</div>';
    var contact = '<div class="grid cols-2 of-grid" style="--gap:14px">' + inp('contact.name', T('Nama kontak'), { attrs: 'maxlength="40" autocomplete="off"' }) + inp('contact.email', T('Email'), { err: 'oeE', attrs: 'maxlength="60" type="email" autocomplete="off"' }) +
      inp('contact.web', T('Website'), { attrs: 'maxlength="60" autocomplete="off"' }) + inp('contact.social', T('Media sosial'), { attrs: 'maxlength="40" autocomplete="off" placeholder="@"' }) + '</div>';
    /* 2 Dec 2026 (Thomas, review 30 Nov): a real OpenStreetMap map (MapLibre GL + OpenFreeMap tiles, the same stack as Jalana).
       Click the map or drag the pin; latitude and longitude stay editable for keyboard users. */
    /* 5 Dec 2026 (Thomas): paste a Google Maps link or "lat, lng"; the OpenStreetMap pin and the fields follow */
    var map = inp('gmaps', T('Link Google Maps'), { err: 'ogE', hint: T('Tempel link atau koordinat dari Google Maps. Pin di peta ikut pindah.'), attrs: 'maxlength="2000" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://maps.google.com/..."' }) +
      '<div class="map-pick osm-wrap mt-12" id="mapPick"><div class="osm-map" id="osmMap" style="position:absolute;inset:0" role="application" aria-label="' + esc(T.text('Peta OpenStreetMap. Klik untuk menaruh pin, atau geser pin.')) + '"></div>' + (pp ? '' : '<span class="map-empty t-small sec" id="mapEmpty">' + T('Klik peta untuk menaruh pin') + '</span>') + '</div>' +
      '<div class="grid cols-2 mt-12" style="--gap:12px">' + fld(T('Lintang'), inH('data-o="lat" type="number" step="0.0001" min="-11" max="6" inputmode="decimal"', o.lat == null ? '' : o.lat)) + fld(T('Bujur'), inH('data-o="lng" type="number" step="0.0001" min="94" max="142" inputmode="decimal"', o.lng == null ? '' : o.lng)) + '</div>' +
      '<div class="row wrap mt-12" style="--gap:8px">' + btn(T('Pakai lokasi saat ini'), 'current-location', 'data-act="oGeo"') + '<span class="t-small sec">' + T('Demo: memakai titik contoh di kota outlet.') + '</span></div>';
    /* 5 Dec 2026 (Thomas): staff access in its own panel below Contact. A click opens the staff dialog; a new staff member starts with this outlet. */
    var sw = staff().filter(function (s) { return sAt(s, o); }), sOn = sw.filter(function (s) { return s.active; }).length;
    var access = '<section class="npanel"><header class="npanel-head"><span class="npanel-title">' + ic('users', 16) + T('Akses staf') + '<span class="npanel-count num">' + sOn + '</span></span>' + (isNew ? '' : '<span class="npanel-action">' + btn(T('Tambah staf'), 'user-plus', 'data-act="invite" data-oid="' + o.id + '"', 'ghost') + '</span>') + '</header>' +
      '<div class="npanel-body pad-none"><div class="dtable-wrap"><table class="dtable pg-staff"><thead><tr><th>' + T('Nama') + '</th><th>' + T('Peran') + '</th><th class="hide-m">' + T('Akses') + '</th></tr></thead><tbody>' +
      sw.map(function (s0) {
        var s = sView(s0), r0 = roleOf(s.role), all = s.role === 'owner' || s.outlets === 'all', n = all ? 0 : s.outlets.length;
        return '<tr class="is-clickable' + (s.active ? '' : ' is-off') + '" data-act="psEdit" data-id="' + s.id + '">' + sCell(s) + '<td>' + tag(r0[2], esc(r0[1])) + '</td>' +
          '<td class="hide-m nowrap">' + (!s.active ? tag('outline', T('Nonaktif')) : '<span class="sec" title="' + esc(sOutlets(s)) + '">' + (all ? T('Semua outlet') : n === 1 ? T('Outlet ini saja') : T('{n} outlet', { n: n })) + '</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div></div></section>';
    /* 5 Dec 2026 (Thomas): no tax, receipt template, POS or main-outlet settings on the outlet page; active stays */
    var settings = '<div class="stack" style="--gap:14px"><div class="pg-trow-box">' + trow(T('Aktif'), o.active ? T('Kasir bisa memakai outlet ini.') : T('Nonaktif: kasir tidak bisa memakai outlet ini. Data dan riwayat tetap tersimpan.'), tgl(o.active, 'data-act="oActive"', T('Aktif'))) + '</div>' +
      '<div class="info-note">' + ic('info-circle', 16) + '<span>' + T('Outlet tidak bisa dihapus, supaya riwayat transaksi dan poin tetap utuh. Nonaktifkan bila sudah tidak dipakai.') + '</span></div></div>';
    return pageHead(isNew ? T('Outlet baru') : '<span class="row wrap" style="--gap:10px">' + esc(o.name || T('Tanpa nama')) + (o.main ? tag('brand', T('Utama')) : '') + oStatus(o) + '</span>', isNew ? T('Isi informasi umum. Outlet langsung bisa dipakai kasir setelah disimpan.') : T('Dibuka {d}. Alamat contoh.', { d: P.fdate(o.opened) }),
      lbtn(T('Batal'), '', '#/outlet', 'ghost') + btn(T('Simpan outlet'), 'device-floppy', 'data-act="poSave"', 'primary'), ['#/outlet', T('Outlet dan staf')]) +
      '<div class="dash-2 of-layout"><div class="stack" style="--gap:16px">' + npanel(T('Informasi umum'), 'building-store', general) + npanel(T('Kontak'), 'address-book', contact) + access + '</div>' +
      '<div class="stack" style="--gap:16px">' + npanel(T('Lokasi di peta'), 'map-2', map) + npanel(T('Pengaturan'), 'settings', settings) + '</div></div>';
  }
  var ML_V = '4.7.1', mlP = null, oMap = null, oMarker = null;
  function loadML() {
    if (window.maplibregl) return Promise.resolve(window.maplibregl);
    if (mlP) return mlP;
    mlP = new Promise(function (res, rej) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://unpkg.com/maplibre-gl@' + ML_V + '/dist/maplibre-gl.css'; document.head.appendChild(l);
      var sc = document.createElement('script'); sc.src = 'https://unpkg.com/maplibre-gl@' + ML_V + '/dist/maplibre-gl.js'; sc.onload = function () { window.maplibregl ? res(window.maplibregl) : rej(); }; sc.onerror = function () { mlP = null; rej(); }; document.head.appendChild(sc);
    });
    return mlP;
  }
  function mapStyle() { return 'https://tiles.openfreemap.org/styles/' + (document.documentElement.dataset.theme === 'light' ? 'positron' : 'dark'); }
  function hasPt(o) { return !(o.lat == null || o.lng == null || o.lat === '' || o.lng === '' || isNaN(+o.lat) || isNaN(+o.lng)); }
  function placePin(fly) {
    var o = oD && oD.o; if (!o || !oMap || !oMarker || !hasPt(o)) return;
    var em = document.getElementById('mapEmpty'); if (em) em.remove();
    oMarker.setLngLat([+o.lng, +o.lat]); if (!oMarker._map) oMarker.addTo(oMap);
    if (fly) oMap.easeTo({ center: [+o.lng, +o.lat], zoom: Math.max(oMap.getZoom(), 14), duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 400 });
  }
  /* Google Maps link or "lat, lng" → {lat, lng}; null empty, false not found, 'far' outside Indonesia, 'short' a goo.gl link.
     shortcut: short links need a server to follow the redirect; add it with the backend outlet API. */
  function gmapsPt(s) {
    s = String(s || '').trim(); if (!s) return null;
    try { s = decodeURIComponent(s); } catch (e) {}
    var n = '(-?\\d{1,3}(?:\\.\\d+)?)', c = ',[\\s+]*', m = null;
    ['!3d' + n + '!4d' + n, '[?&](?:q|query|ll|destination|center)=(?:loc:)?' + n + c + n, '/(?:search|place|dir)/' + n + c + n, '@' + n + c + n, '^' + n + c + n + '$']
      .some(function (re) { return (m = s.match(new RegExp(re))); });
    if (!m) return /goo\.gl\/|maps\.app\./i.test(s) ? 'short' : false;
    var lat = +m[1], lng = +m[2];
    return lat < -11 || lat > 6 || lng < 94 || lng > 142 ? 'far' : { lat: lat, lng: lng };
  }
  function setLatLng(lat, lng, fly) { var o = oD.o; o.lat = Math.round(lat * 10000) / 10000; o.lng = Math.round(lng * 10000) / 10000; var a = app.querySelector('[data-o="lat"]'), b = app.querySelector('[data-o="lng"]'); if (a) a.value = o.lat; if (b) b.value = o.lng; placePin(fly); }
  function initMap() {
    var host = document.getElementById('osmMap'); if (!host || !oD) return;
    if (oMap) { try { oMap.remove(); } catch (e) {} oMap = null; oMarker = null; }
    loadML().then(function (ml) {
      if (!document.body.contains(host) || !oD) return;
      var o = oD.o, has = hasPt(o);
      oMap = new ml.Map({ container: host, style: mapStyle(), center: has ? [+o.lng, +o.lat] : [106.8272, -6.1754], zoom: has ? 15 : 11, attributionControl: false, dragRotate: false, pitchWithRotate: false,
        locale: { 'NavigationControl.ZoomIn': T.text('Perbesar'), 'NavigationControl.ZoomOut': T.text('Perkecil'), 'NavigationControl.ResetBearing': T.text('Arah utara'), 'Map.Title': T.text('Peta'), 'Marker.Title': T.text('Pin outlet') } });
      /* the map's own attribution text is English only, so the credit is drawn here (as Jalana does) */
      var cr = document.createElement('div'); cr.className = 'osm-credit'; cr.innerHTML = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · ' + T('© kontributor {o}', { o: P.raw('<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>') }); host.appendChild(cr);
      oMap.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
      var el = document.createElement('div'); el.className = 'osm-pin'; el.innerHTML = ic('map-pin', 34);
      oMarker = new ml.Marker({ element: el, draggable: true, anchor: 'bottom' });
      oMarker.on('dragend', function () { var p = oMarker.getLngLat(); setLatLng(p.lat, p.lng); });
      oMap.on('click', function (e) { setLatLng(e.lngLat.lat, e.lngLat.lng); });
      placePin();
    }).catch(function () { host.innerHTML = '<span class="map-empty t-small sec">' + T('Peta tidak bisa dimuat. Isi lintang dan bujur di bawah.') + '</span>'; });
  }
  AFTER.outlet = function (r) {
    if (!r.id || !oD) return;
    var root = app.querySelector('.of-layout'); if (!root) return;
    function put(el, ev) {
      var k = el.dataset.o, v = el.type === 'number' ? (el.value === '' ? null : +el.value) : el.value; if (k.indexOf('contact.') === 0) oD.o.contact[k.slice(8)] = v; else oD.o[k] = v; if (k === 'lat' || k === 'lng') placePin(true);
      if (k !== 'gmaps') return;
      var g = gmapsPt(v); if (g && g.lat != null) setLatLng(g.lat, g.lng, true);
      /* while typing, only a sure verdict shows; "not found" waits for the field to lose focus */
      showErr(null, 'ogE', g === 'short' ? T('Link pendek belum bisa dibaca. Buka link-nya, lalu salin link panjang dari address bar.') : g === 'far' ? T('Titik ini di luar Indonesia.') : g === false && ev.type === 'change' ? T('Koordinat tidak ditemukan di link ini.') : '');
    }
    root.addEventListener('input', function (e) { var el = e.target.closest('[data-o]'); if (el) put(el, e); });
    root.addEventListener('change', function (e) { var el = e.target.closest('[data-o]'); if (el) put(el, e); });
    initMap();
  };
  ACT.oGeo = function () {
    var o = oD && oD.o; if (!o) return;
    var g = GEO[o.name] || null, cityPt = null;
    if (!g) Object.keys(GEO).forEach(function (k) { if (!cityPt && GEO[k][1] === o.city) cityPt = GEO[k]; });
    var pt = g || cityPt || [0, 0, 0, 0, -6.1754, 106.8272];
    setLatLng(pt[4] + (Math.random() - 0.5) * 0.004, pt[5] + (Math.random() - 0.5) * 0.004, true);
    P.toast(T('Titik contoh dipakai. Di aplikasi asli, browser meminta izin lokasi dulu.'), 'current-location');
  };
  function setTgl(act, on) { var b = app.querySelector('[data-act="' + act + '"]'); if (b) { b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on)); } }
  ACT.oActive = function () {
    var o = oD && oD.o; if (!o) return;
    if (o.active && o.main) { P.toast(T('Outlet utama tidak bisa dinonaktifkan. Jadikan outlet lain sebagai utama dulu.'), 'info-circle'); return; }
    o.active = !o.active; rerender();
  };
  ACT.poSave = function () {
    var o = oD.o, list = outlets(), nm = String(o.name || '').trim(), ok = true;
    var clash = list.filter(function (x) { return x.id !== o.id && x.name.trim().toLowerCase() === nm.toLowerCase(); })[0];
    showErr(null, 'onE', !nm ? T('Nama outlet wajib diisi.') : clash ? T('Nama ini sudah dipakai outlet lain.') : ''); if (!nm || clash) ok = false;
    var em = String(o.contact.email || '').trim(); showErr(null, 'oeE', em && !okEmail(em) ? T('Format email belum benar.') : ''); if (em && !okEmail(em)) ok = false;
    if (!ok) { var e1 = app.querySelector('.field-error:not([hidden])'); if (e1) e1.scrollIntoView({ block: 'center' }); return; }
    o.name = nm; o.contact.email = em;
    var ex = by(list, o.id), wasActive = ex ? ex.active : true;
    if (o.main) list.forEach(function (x) { if (x.id !== o.id) x.main = false; });
    if (ex) list[list.indexOf(ex)] = o; else list.push(o);
    if (!list.some(function (x) { return x.main; })) (list.filter(function (x) { return x.active; })[0] || list[0]).main = true;
    audit(!ex ? 'Menambah outlet {m}' : wasActive && !o.active ? 'Menonaktifkan outlet {m}' : !wasActive && o.active ? 'Mengaktifkan outlet {m}' : 'Mengubah outlet {m}', { m: nm });
    if (o.main && !(ex && ex.main) && !oD.wasMain) audit('Menjadikan {m} outlet utama', { m: nm });
    P.save(); oD = null; location.hash = '#/outlet'; P.toast(ex ? T('Outlet disimpan') : T('Outlet ditambahkan'));
  };

  /* staff: add (invite) or edit, with a role summary. Staff sign in by email link only (29 Nov 2026: cashier PIN removed). */
  ACT.invite = function (el) { staffModal(null, el && el.dataset.oid); };
  ACT.psEdit = function (el) { var s = by(staff(), el.dataset.id); if (s) staffModal(s); };
  function roleSummary(role) {
    var r = roleRec(role), can = PERMS.filter(function (x) { return r.id === 'owner' || r.perms.indexOf(x[0]) >= 0; });
    return '<div class="pg-role-sum"><span class="t-small sec">' + T('Peran ini bisa:') + '</span><ul>' + can.map(function (x) { return '<li>' + ic('check', 14) + '<span>' + T(x[1]) + '</span></li>'; }).join('') + '</ul>' + (can.length === 1 && can[0][0] === 'view' ? '<span class="t-small sec">' + T('Hanya melihat. Tidak bisa mengubah apa pun.') + '</span>' : '') + '</div>';
  }
  function staffModal(s0, oid) {
    var isNew = !s0, outs = outlets(), isOwner = s0 && s0.id === 's-owner';
    var ss = s0 ? clone(sView(s0)) : { id: P.uid('s-'), name: '', email: '', phone: '', role: 'cashier', outlets: [oid || (outs.filter(function (o) { return o.main; })[0] || outs[0]).id], active: true, last: 0 };
    if (ss.outlets === 'all') { ss.oAll = true; ss.outlets = []; } else ss.oAll = false;
    function body() {
      return '<div class="stack" style="--gap:14px"><div class="grid cols-2" style="--gap:12px">' + fld(T('Nama'), inH('data-sf="name" maxlength="40" autocomplete="off"', ss.name), { req: 1, err: 'snE', cls: 'of-full' }) +
        fld(T('Email'), inH('data-sf="email" type="email" maxlength="60" autocomplete="off"', ss.email), { req: 1, err: 'seE', hint: isNew ? T('Link masuk dikirim ke email ini.') : '' }) + fld(T('Telepon'), inH('data-sf="phone" inputmode="tel" maxlength="16" autocomplete="off"', ss.phone)) + '</div>' +
        fld(T('Peran'), selH('data-sf="role"' + (isOwner ? ' disabled' : ''), roles().filter(function (r) { return isOwner || r.id !== 'owner'; }).map(function (r) { return [r.id, roleName(r)]; }), ss.role), { hint: isOwner ? T('Peran pemilik hanya bisa dipindah oleh admin Providea.') : '' }) + roleSummary(ss.role) +
        '<div class="field"><span class="field-label">' + T('Outlet') + '</span>' + (ss.role === 'owner' ? '<span class="t-small sec">' + T('Pemilik selalu punya akses ke semua outlet.') + '</span>' :
          chk('data-sf="oAll"', ss.oAll, T('Semua outlet, termasuk outlet baru')) + (ss.oAll ? '' : '<div class="pg-checklist">' + outs.map(function (o) { return chk('data-so="' + o.id + '"', ss.outlets.indexOf(o.id) >= 0, esc(o.name) + (o.active ? '' : ' <span class="t-small muted">· ' + T('nonaktif') + '</span>'), !o.active && ss.outlets.indexOf(o.id) < 0); }).join('') + '</div>')) + '<span class="field-error" id="soE" hidden></span></div>' +
        (isNew ? '' : '<div class="pg-trow-box">' + trow(T('Aktif'), isOwner ? T('Akun pemilik tidak bisa dinonaktifkan.') : T('Staf nonaktif tidak bisa masuk. Riwayatnya tetap tersimpan.'), tgl(ss.active, 'data-act="ssTgl"' + (isOwner ? ' disabled' : ''), T('Aktif'))) + '</div>') + '</div>';
    }
    var foot = '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="ssGo">' + (isNew ? ic('mail', 18) + '<span class="btn-label">' + T('Kirim undangan') + '</span>' : T('Simpan')) + '</button>';
    var md = P.modal({ title: isNew ? T('Tambah staf') : T('Ubah staf {n}', { n: ss.name }), desc: isNew ? T('Staf menerima link masuk lewat email. Tanpa kata sandi.') : esc(roleOf(ss.role)[1]) + (ss.last ? ' · ' + T('terakhir masuk {a}', { a: P.ago(ss.last) }) : ''), width: 560, body: body(), foot: foot });
    function redraw() { var sc = md.body.scrollTop; md.set(body(), foot); md.body.scrollTop = sc; wire(); }
    md.el.addEventListener('input', function (e) { var k = e.target.dataset.sf; if (k && e.target.type !== 'checkbox' && e.target.tagName !== 'SELECT') { ss[k] = e.target.value; } });
    md.el.addEventListener('change', function (e) {
      var t = e.target, d = t.dataset;
      if (d.sf === 'role') { ss.role = t.value; redraw(); }
      else if (d.sf === 'oAll') { ss.oAll = t.checked; redraw(); }
      else if (d.so) { var i = ss.outlets.indexOf(d.so); if (t.checked && i < 0) ss.outlets.push(d.so); if (!t.checked && i >= 0) ss.outlets.splice(i, 1); }
    });
    md.el.addEventListener('click', function (e) {
      var tb = e.target.closest('[data-act="ssTgl"]'); if (tb) { e.stopPropagation(); if (tb.disabled) return; ss.active = !ss.active; tb.classList.toggle('is-on', ss.active); tb.setAttribute('aria-checked', String(ss.active)); return; }
    }, true);
    function wire() {
      md.el.querySelector('#ssGo').onclick = function () {
        var ok = true, nm = String(ss.name || '').trim(), em = String(ss.email || '').trim(), list = staff();
        showErr(md, 'snE', nm ? '' : T('Nama wajib diisi.')); if (!nm) ok = false;
        var dup = list.filter(function (x) { return x.id !== ss.id && String(sView(x).email).toLowerCase() === em.toLowerCase(); })[0];
        showErr(md, 'seE', !okEmail(em) ? T('Format email belum benar.') : dup ? T('Email ini sudah dipakai staf lain.') : ''); if (!okEmail(em) || dup) ok = false;
        var noO = ss.role !== 'owner' && !ss.oAll && !ss.outlets.length; showErr(md, 'soE', noO ? T('Pilih minimal satu outlet.') : ''); if (noO) ok = false;
        if (!ok) return;
        var rec = isNew ? { id: ss.id, last: 0 } : s0;
        if (isOwner) { var pf = profile(); pf.name = nm; pf.email = em; pf.phone = String(ss.phone || '').trim(); }
        rec.name = nm; rec.email = em; rec.phone = String(ss.phone || '').trim(); rec.role = ss.role; rec.outlets = ss.role === 'owner' || ss.oAll ? 'all' : ss.outlets.slice(); rec.active = isOwner ? true : ss.active !== false;
        if (isNew) { rec.active = true; list.push(rec); audit('Mengundang {m} sebagai staf', { m: nm }); }
        else { var was = s0.active; audit(was && !rec.active ? 'Menonaktifkan staf {m}' : !was && rec.active ? 'Mengaktifkan staf {m}' : 'Mengubah data staf {m}', { m: nm }); }
        P.save(); md.close(); rerender(); P.toast(isNew ? T('Undangan terkirim ke {e}', { e: em }) : T('Data staf disimpan'), isNew ? 'mail' : 'circle-check');
      };
    }
    wire();
  }

  /* ── user profile (#/profil) ── */
  var photo = null;
  function readSession() {
    try { var raw = localStorage.getItem('pl-session'); if (!raw) return null; var s; try { s = JSON.parse(raw); } catch (e) { s = null; } return s && typeof s === 'object' ? s : { token: raw }; } catch (e) { return null; }
  }
  /* js/gate.js keeps {email, exp, token, via}; a session lasts 24 hours, so it started 24 hours before exp */
  function sessTime(s) { if (!s) return 0; var t = +(s.at || s.iat || s.signedAt || s.since) || 0; if (t && t < 1e12) t *= 1000; if (!t && +s.exp) { t = +s.exp; if (t < 1e12) t *= 1000; t -= 24 * HOUR; } return t > 0 && t <= Date.now() ? t : 0; }
  function uaName() {
    var u = navigator.userAgent, b = /Edg\//.test(u) ? 'Edge' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Browser';
    var os = /iPhone|iPad/.test(u) ? 'iOS' : /Android/.test(u) ? 'Android' : /Mac OS X/.test(u) ? 'macOS' : /Windows/.test(u) ? 'Windows' : /Linux/.test(u) ? 'Linux' : '';
    return os ? T('{b} di {o}', { b: b, o: os }) : b;
  }
  function avatarBig(name, s) { return '<span class="avatar avatar-brand pf-avatar" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.36) + 'px">' + (photo ? '<img src="' + photo + '" alt="' + esc(T.text('Foto profil')) + '">' : esc(P.initials(name || 'S'))) + '</span>'; }
  PAGES.profil = function () {
    var pf = profile(), sess = readSession(), st = sessTime(sess), last = st || Date.now() - 10 * MIN, outs = outlets(), main = outs.filter(function (o) { return o.main; })[0] || outs[0];
    var mobile = /iPhone|iPad|Android/.test(navigator.userAgent);
    var sessions = [[mobile ? 'device-mobile' : 'device-desktop', uaName(), T('Perangkat ini') + ' · ' + T('aktif sekarang'), tag('success', T('Sesi ini'))], ['device-mobile', T('{b} di {o}', { b: 'Safari', o: 'iOS' }), 'Jakarta · ' + P.ago(Date.now() - 2 * HOUR), ''], ['device-desktop', T('{b} di {o}', { b: 'Chrome', o: 'Windows' }), 'Bandung' + ' · ' + P.ago(Date.now() - 26 * HOUR), '']];
    var data = '<div class="pf-photo-row">' + avatarBig(pf.name, 72) + '<div class="stack" style="--gap:8px"><div class="row wrap" style="--gap:8px"><label class="btn btn-secondary btn-sm" for="pfFile">' + ic('photo', 16) + '<span class="btn-label">' + T('Ganti foto') + '</span></label><input type="file" id="pfFile" class="sr-only" accept="image/png,image/jpeg,image/webp">' + (photo ? btn(T('Hapus foto'), 'trash', 'data-act="pfNoPhoto"', 'ghost btn-sm') : '') + '</div><span class="t-small sec">' + T('Pratinjau di browser ini saja. Foto tidak diunggah di demo.') + '</span></div></div>' +
      '<div class="grid cols-2 mt-16" style="--gap:14px">' + fld(T('Nama'), inH('id="pfName" maxlength="40" autocomplete="name"', pf.name), { req: 1, err: 'pfNameE', cls: 'of-full' }) + fld(T('Email'), inH('id="pfEmail" type="email" maxlength="60" autocomplete="email"', pf.email), { req: 1, err: 'pfEmailE', hint: T('Link masuk dikirim ke email ini.') }) + fld(T('Telepon'), inH('id="pfPhone" inputmode="tel" maxlength="16" autocomplete="tel"', pf.phone)) + '</div>' +
      '<div class="lv-list mt-16"><div class="lv-row"><span class="lv-label">' + T('Peran') + '</span><span class="lv-value">' + tag('brand', T('Pemilik')) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Outlet') + '</span><span class="lv-value">' + T('Semua outlet ({n})', { n: outs.length }) + '</span></div><div class="lv-row"><span class="lv-label">' + T('Brand') + '</span><span class="lv-value">' + esc(P.BRAND.name) + '</span></div></div>' +
      '<div class="row wrap mt-16">' + btn(T('Simpan profil'), 'device-floppy', 'data-act="pfSave"', 'primary') + '</div>';
    var sec = '<div class="lv-list"><div class="lv-row"><span class="lv-label">' + T('Cara masuk') + '<span class="lv-hint">' + T('Berlaku 30 menit, sekali pakai') + '</span></span><span class="lv-value">' + T('Link masuk lewat email') + '</span></div>' +
      '<div class="lv-row"><span class="lv-label">' + T('Terakhir masuk') + '</span><span class="lv-value num">' + P.fdate(last) + ' · ' + P.ftime(last) + '</span></div>' +
      (sess && sess.email ? '<div class="lv-row"><span class="lv-label">' + T('Masuk sebagai') + '</span><span class="lv-value pg-lv-text" title="' + esc(sess.email) + '">' + esc(sess.email) + '</span></div>' : '') +
      '</div>';
    var sl = '<div class="pf-sessions">' + sessions.map(function (x) { return '<div class="pf-sess"><span class="int-ic">' + ic(x[0], 18) + '</span><span class="stack grow" style="--gap:2px;min-width:0"><span class="t-strong ellip">' + esc(x[1]) + '</span><span class="t-small sec ellip">' + esc(x[2]) + '</span></span>' + x[3] + '</div>'; }).join('') + '</div>' +
      '<p class="t-small muted mt-8">' + T('Dua sesi lain adalah contoh.') + '</p><div class="row wrap mt-16">' + btn(T('Keluar dari semua perangkat'), 'logout', 'data-act="pfOutAll"', 'danger') + '</div>';
    return pageHead(T('Profil saya'), T('Akun untuk masuk ke dashboard {b}.', { b: esc(P.BRAND.name) })) +
      '<div class="dash-2 pf-layout">' + npanel(T('Data diri'), 'user', data) + '<div class="stack" style="--gap:16px">' + npanel(T('Masuk dan keamanan'), 'shield-lock', sec) + npanel(T('Sesi aktif'), 'device-desktop', sl, null, '', sessions.length) + '</div></div>';
  };
  AFTER.profil = function () {
    var f = document.getElementById('pfFile'); if (!f) return;
    f.addEventListener('change', function () {
      var file = f.files && f.files[0]; if (!file) return;
      if (!/^image\//.test(file.type)) { P.toast(T('Pilih file gambar: PNG, JPG, atau WebP.'), 'alert-triangle'); return; }
      if (file.size > 5 * 1048576) { P.toast(T('Foto terlalu besar. Maksimal 5 MB.'), 'alert-triangle'); return; }
      var rd = new FileReader();
      rd.onload = function () {
        var img = new Image(); img.onload = function () { try { var s = 192, c = document.createElement('canvas'), k = Math.max(s / img.width, s / img.height), w = img.width * k, h = img.height * k; c.width = c.height = s; c.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h); photo = c.toDataURL('image/jpeg', 0.86); } catch (e) { photo = rd.result; } rerender(); P.toast(T('Foto diganti. Hanya tampil di browser ini.'), 'photo'); };
        img.onerror = function () { P.toast(T('Gambar tidak bisa dibaca.'), 'alert-triangle'); }; img.src = rd.result;
      };
      rd.readAsDataURL(file);
    });
  };
  ACT.pfNoPhoto = function () { photo = null; rerender(); };
  ACT.pfSave = function () {
    var nm = document.getElementById('pfName').value.trim(), em = document.getElementById('pfEmail').value.trim(), ph = document.getElementById('pfPhone').value.trim();
    showErr(null, 'pfNameE', nm ? '' : T('Nama wajib diisi.')); showErr(null, 'pfEmailE', okEmail(em) ? '' : T('Format email belum benar.'));
    if (!nm || !okEmail(em)) return;
    var pf = profile(); pf.name = nm; pf.email = em; pf.phone = ph; audit('Mengubah profil'); P.save(); rerender(); P.toast(T('Profil disimpan'));
  };
  ACT.pfOutAll = function () {
    confirmBox({ title: T('Keluar dari semua perangkat?'), desc: T('Semua sesi berakhir, termasuk di browser ini. Untuk masuk lagi, minta link masuk baru lewat email.'), go: T('Keluar dari semua perangkat'), icon: 'logout',
      ok: function () { audit('Keluar dari semua perangkat'); P.save(); try { if (window.PLInvite && PLInvite.signOut) PLInvite.signOut(); localStorage.removeItem('pl-session'); } catch (e) {} location.href = 'demo/masuk.html'; } });
  };
  ACT.goProfil = function () { location.hash = '#/profil'; };

  /* the sidebar user block (rendered by dashboard.js) becomes the link to the profile, with the profile name and photo */
  function decorate() {
    var u = app.querySelector('.sb-user'); if (!u) return;
    var pf = profile(), on = D.route().page === 'profil';
    if (!u.dataset.pgDec) { u.dataset.pgDec = '1'; u.setAttribute('data-act', 'goProfil'); u.setAttribute('role', 'link'); u.setAttribute('tabindex', '0'); u.classList.add('pg-user'); u.insertAdjacentHTML('beforeend', ic('chevron-right', 16, 'pg-user-chev')); }
    u.setAttribute('aria-label', T('Profil saya: {n}', { n: pf.name })); u.title = T('Profil saya');
    u.classList.toggle('is-active', on); if (on) u.setAttribute('aria-current', 'page'); else u.removeAttribute('aria-current');
    var nm = u.querySelector('.sb-user-text .t-strong'); if (nm && nm.textContent !== pf.name) nm.textContent = pf.name;
    var a = u.querySelector('.avatar'); if (a) a.innerHTML = photo ? '<img src="' + photo + '" alt="">' : esc(P.initials(pf.name || 'S'));
  }
  new MutationObserver(decorate).observe(app, { childList: true });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pg-user')) { e.preventDefault(); ACT.goProfil(); } });

  /* ── register, then render ── */
  D.TITLES.profil = 'Profil saya';
  var prevBrand = P.onBrand;
  P.onBrand = function () { tD = null; segDraft = null; oD = null; vf = { pid: '', gid: '', q: '', st: 'all', lim: 12 }; oAll = false; syncSegs(); if (prevBrand) prevBrand(); };
  syncSegs();
  D.render();
})();
