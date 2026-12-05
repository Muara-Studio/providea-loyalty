/* Providea Loyalty · backend switch (pilot, 3 Dec 2026). OFF unless js/config.js sets API_URL, API_KEY and DATA: 'api'.
   The live site keeps DATA off, so the public demo runs on its browser data until Thomas approves the switch.
   backend/local/serve.mjs switches it on for local runs (with a dev sign-in token); for Supabase see backend/README.md.
   ON:
   - dashboard: members, sales, reward codes, consent history, staff and audit log of the active brand come from the
     API (row-level security shows only the signed-in staff member's brands); a small bar uploads an order CSV;
   - dashboard: add a member, change a tier and switch a promo channel off are saved (LoyaltyApi below);
   - member page: the sign-up form writes the member and their consent (join_member).
   Campaigns, voucher programs, segments drafts and the summary board's sample totals stay demo data.
   Load order: after core.js and config.js, before gate.js and the view's own script. */
(function () {
  'use strict';
  var C = window.PL_CONFIG || {}, P = window.PL;
  function say(id, en) { return P.lang() === 'id' ? id : en; }
  function ms(s) { return s ? Date.parse(s) : 0; }
  /* messages from the SQL functions that people on the Indonesian pages can meet */
  var WHY = { 'too many requests': 'terlalu banyak percobaan, coba lagi nanti', 'not allowed': 'peran kamu tidak boleh melakukan ini', 'already a member': 'nomor atau email ini sudah terdaftar' };
  function why(m) { for (var k in WHY) if (m.indexOf(k) >= 0) return say(WHY[k], m); return m; }

  /* Every API call goes through this class. A page calls a method (PLAPI.setTier), the method calls the SQL function
     that already holds the rule (set_tier). New action = one method here, no rule copied into a page. */
  class LoyaltyApi {
    constructor(c) { this.url = c.API_URL; this.key = c.API_KEY; this.on = !!(c.API_URL && c.API_KEY && c.DATA === 'api' && P); this.reload = null; }
    async call(path, body) {
      var t = await token(), h = { apikey: this.key, 'content-type': 'application/json' };
      if (t) h.authorization = 'Bearer ' + t;
      var r = await fetch(this.url + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined });
      var j = await r.json().catch(function () { return null; });
      if (!r.ok) throw new Error((j && (j.message || j.msg || j.error_description)) || 'HTTP ' + r.status);
      return j;
    }
    get(q) { return this.call('/rest/v1/' + q); }
    /* save: call the SQL function, say what happened, re-read the page's data. Gives null when nothing was saved. */
    async save(fn, args, text, icon) {
      try {
        var r = await this.call('/rest/v1/rpc/' + fn, args);
        P.toast(text ? text(r) : say('Tersimpan di database', 'Saved to the database'), icon);
        if (this.reload) await this.reload();
        return r || true;
      } catch (e) { P.toast(say('Gagal menyimpan: ', 'Not saved: ') + why(e.message), 'alert-triangle'); return null; }
    }
    async join(d, tab) {
      var ph = tab === 'phone', phone = (ph ? d.phone : d.ophone) || '', mail = ((ph ? d.oemail : d.email) || '').trim();
      var r = await this.save('join_member', { p_brand: P.brand(), p_name: (d.name || '').trim() || 'Member', p_phone: phone || null, p_email: mail || null,
        p_birth_date: d.bday || null, p_terms: !!d.consent, p_age: !!d.age, p_promo_wa: !!(d.pWa && phone), p_promo_email: !!(d.pEm && mail), p_source: 'web' },
        function (x) { return x.existing ? say('Nomor atau email ini sudah terdaftar', 'This number or email is already a member') : say('Tersimpan di database · kode ', 'Saved to the database · code ') + x.code; });
      return r && !r.existing ? r : null;
    }
    addMember(m) {
      return this.save('add_member', { p_brand: P.brand(), p_name: m.name, p_phone: m.phone || null, p_email: m.email || null, p_tags: m.tags, p_birth_date: m.dob || null,
        p_gender: m.gender === 'f' || m.gender === 'm' ? m.gender : null, p_external_id: m.cid || null, p_address: m.addr });
    }
    setTier(m, tier, reason) { return this.save('set_tier', { p_member: m.id, p_tier: tier || null, p_reason: reason }); }
    promoOff(m, ch, reason) { return this.save('revoke_consent', { p_member: m.id, p_purpose: ch === 'wa' ? 'whatsapp' : 'email', p_reason: reason }); }
    importOrders(rows) {
      return this.save('import_orders', { p_brand: P.brand(), p_rows: rows }, function (r) {
        if (r.errors.length && window.console) console.warn('CSV rows not recorded', r.errors);
        return say('Order masuk: {a} · tanpa member: {b} · ganda: {c} · batal: {d} · gagal: {e}', 'Orders in: {a} · no member: {b} · duplicates: {c} · cancelled: {d} · failed: {e}')
          .replace('{a}', r.recorded).replace('{b}', r.unmatched).replace('{c}', r.duplicate).replace('{d}', r.cancelled).replace('{e}', r.errors.length);
      }, 'file-import');
    }
  }
  var api = window.PLAPI = new LoyaltyApi(C);
  if (!api.on) return;
  var SKEY = 'pl-api-session', DASH = /dashboard/.test(location.pathname);

  /* staff sign-in: the Supabase email link lands with #access_token=...; take it before the dashboard router reads the hash */
  function session() { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } }
  function keep(s) { try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) {} }
  if (/access_token=/.test(location.hash)) {
    var q = new URLSearchParams(location.hash.slice(1));
    keep({ token: q.get('access_token'), refresh: q.get('refresh_token'), exp: Date.now() + (+q.get('expires_in') || 3600) * 1000 });
    history.replaceState(null, '', location.pathname + location.search);
  }
  async function token() {
    if (C.DEV_TOKEN) return C.DEV_TOKEN;
    var s = session();
    if (s && s.exp - Date.now() < 60000) {
      var r = await fetch(C.API_URL + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: C.API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh }) });
      var j = r.ok ? await r.json() : null;
      s = j ? { token: j.access_token, refresh: j.refresh_token, exp: Date.now() + j.expires_in * 1000 } : null;
      keep(s);
    }
    return s && s.token;
  }
  function email(t) { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''; } catch (e) { return ''; } }

  if (!DASH) return;

  /* ── dashboard: read the active brand and map it to the demo's data shape (core.js seed) ── */
  try { sessionStorage.setItem('pl-gate-off', '1'); } catch (e) {} // the demo gate is for the public demo; API mode has its own sign-in
  var S = P.S, ROLE = { owner: 'owner', manager: 'lead', marketing: 'lead', cashier: 'cashier' };
  ['members', 'log', 'vouchers', 'staff', 'audit', 'checkins', 'inbox'].forEach(function (k) { S[k] = []; });
  var AUDIT = {
    'orders.import': function (d) { return ['Mengimpor {n} order dari CSV', { n: P.num((d.recorded || 0) + (d.unmatched || 0)) }]; },
    'consent.revoke': function (d) { return ['Mematikan promo {c} untuk {m} (alasan: {why})', { c: d.channel === 'whatsapp' ? 'WhatsApp' : 'Email', m: d.member, why: d.why }]; },
    'tier.set': function (d) { return ['Mengubah tier {m} ke {t} (alasan: {why})', { m: d.member, t: d.tier, why: d.why }]; },
    'member.add': function (d) { return ['Menambah member {m} secara manual', { m: d.member }]; },
    'redemption.void': function (d) { return ['Membatalkan voucher {c} (alasan: {why})', { c: d.code, why: d.why }]; },
    'members.import': function (d) { return ['Mengimpor saldo awal {n} member dari {f}', { n: P.num(d.n || 0), f: d.file || '' }]; }
  };

  async function load() {
    var slug = P.brand();
    bar(say('Memuat data API…', 'Loading API data…'));
    try {
      var bs = await api.get('brands?slug=eq.' + encodeURIComponent(slug) + '&select=id,name,programs(*),tiers(*),outlets(*)');
      if (!bs.length) { show(slug, null); bar(say('Akun ini tidak punya akses ke ', 'This account has no access to ') + P.brandInfo(slug).name); return; }
      var b = bs[0], f = 'brand_id=eq.' + b.id;
      var res = await Promise.all([
        api.get('member_stats?' + f + '&order=joined_at.desc&limit=2000'),
        api.get('orders?' + f + '&member_id=not.is.null&order=completed_at.desc&limit=2000&select=*,outlets(name)'),
        api.get('redemptions?' + f + '&status=neq.void&order=issued_at.desc&limit=2000&select=*,rewards(title,kind,value),outlets(name)'),
        api.get('consents?' + f + '&purpose=in.(whatsapp,email)&order=at.asc&limit=10000'),
        api.get('staff?' + f + '&active=is.true&select=*,outlets(name)'),
        api.get('audit_log?' + f + '&order=at.desc&limit=200')
      ]);
      show(slug, b, res);
      bar();
    } catch (e) { bar(say('API gagal: ', 'API error: ') + e.message); }
  }

  function show(slug, b, res) {
    var info = P.brandInfo(slug), outs = info.outlets || [];
    /* totals come only from API rows: no sample numbers on top */
    info.dash = { total0: 0, owed0: 0, seg: { 'new': 0, active: 0, risk: 0, lapsed: 0, top: 0, gold: 0 }, avg: { 'new': 0, active: 0, risk: 0, lapsed: 0, top: 0 }, tiers: { gold: 0, platinum: 0, diamond: 0 } };
    ['members', 'log', 'vouchers', 'staff', 'audit'].forEach(function (k) { S[k] = []; });
    if (b) {
      var pr = Array.isArray(b.programs) ? b.programs[0] : b.programs, stats = res[0], clog = {}, names = {};
      res[3].forEach(function (c) {
        if (!c.granted && (c.source === 'join' || c.source === 'import')) return; // "no" at sign-up is not a change
        (clog[c.member_id] = clog[c.member_id] || []).push({ ch: c.purpose === 'whatsapp' ? 'wa' : 'email', on: c.granted, at: ms(c.at), how: c.source, by: c.actor || undefined });
      });
      res[4].forEach(function (s) { names[s.email] = s.name; });
      S.R[slug] = Object.assign({}, S.R[slug], { earnPer: pr.earn_rp, capSale: pr.cap_per_order, capDay: pr.cap_per_day, expiry: pr.expiry_months, stampGoal: pr.stamp_goal,
        basis: pr.tier_basis, period: pr.tier_period_months ? 'rolling' : 'none',
        tiers: b.tiers.sort(function (x, y) { return x.rank - y.rank; }).map(function (t) { return { id: t.code, name: t.name, min: t.min_value * pr.earn_rp, pts: t.min_value, mult: +t.multiplier, period: 'none' }; }) });
      S.members = stats.map(function (s) {
        return { id: s.member_id, guid: s.member_id, no: s.code, cid: s.external_id || '', name: s.name, phone: s.phone ? '0' + s.phone.slice(2) : '', email: s.email || '',
          spend: +s.spend, points: s.points, stamps: s.stamps, visits: s.orders, joined: ms(s.joined_at), last: ms(s.last_order_at) || ms(s.joined_at),
          promoWa: s.wa_opt_in, promoEmail: s.email_opt_in, gender: s.gender || '', dob: s.birth_date || '', bday: s.birth_date ? P.fdate(ms(s.birth_date), true) : '',
          tags: s.tags || [], src: { k: s.source === 'import' ? 'manual' : s.source, at: ms(s.joined_at), oi: 0, code: s.source_code || '' },
          clog: clog[s.member_id] || [], creq: {}, wev: [], wallet: '', addr: s.address, migr: null,
          apiTier: s.tier_code, apiTierPts: pr.tier_basis === 'points' ? +s.tier_value : Math.floor(s.tier_value / pr.earn_rp), override: s.tier_override_reason ? s.tier_code : undefined, overrideWhy: s.tier_override_reason || undefined };
      });
      S.log = res[1].map(function (o) {
        var name = o.outlets && o.outlets.name, oi = outs.indexOf(name);
        return { id: 'o-' + o.id, kind: 'sale', memberId: o.member_id, at: ms(o.completed_at), amount: +o.amount, gross: +o.amount, points: o.points_earned, stamps: 1,
          receipt: o.pos_ref, by: o.source === 'csv' ? 'CSV' : 'POS', outlet: name, oi: oi >= 0 ? oi : undefined, channel: 'pos', paidPoints: 0,
          void: o.status === 'cancelled', voidWhy: o.cancel_reason || '', voidAt: ms(o.cancelled_at), voidBy: '' };
      });
      S.vouchers = res[2].map(function (r) {
        var w = r.rewards || {};
        return { id: r.id, memberId: r.member_id, title: w.title, src: say('Tukar ', 'Redeemed ') + r.points + say(' poin', ' points'), code: r.code, at: ms(r.issued_at), exp: ms(r.expires_at),
          kind: w.kind === 'cut' ? 'rp' : w.kind, value: w.value,
          used: r.status === 'used' ? { at: ms(r.used_at), by: names[r.actor] || r.actor || '', outlet: (r.outlets && r.outlets.name) || '', ref: r.used_order_ref || '' } : undefined };
      });
      S.staff = res[4].map(function (s) { return { id: s.id, name: s.name, role: ROLE[s.role], outlet: s.outlets ? s.outlets.name : 'Semua outlet', last: ms(s.created_at), joins: null }; });
      S.audit = res[5].map(function (a) { var m = (AUDIT[a.action] || function () { return [a.action, {}]; })(a.detail || {}); return { at: ms(a.at), who: names[a.actor] || a.actor, what: m[0], v: m[1] }; });
    }
    var f = P.onBrand || P.onSync; if (f) f();
  }

  /* ── the API bar: who is signed in, CSV upload, sign-in by email link (Supabase) ── */
  var barEl;
  async function bar(note) {
    if (!barEl) {
      barEl = document.createElement('div'); barEl.id = 'pl-api-bar'; barEl.setAttribute('role', 'region'); barEl.setAttribute('aria-label', 'API');
      barEl.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:60;display:flex;flex-wrap:wrap;align-items:center;gap:8px;max-width:calc(100vw - 32px);padding:8px 12px;border-radius:12px;background:#fff;color:#1a1a1a;border:1px solid rgba(0,0,0,.14);font-size:13px';
      document.body.appendChild(barEl);
    }
    var t = await token(), who = t ? email(t) : '';
    barEl.innerHTML = '<span class="t-strong">API</span><span class="sec">' + P.esc(note || (who ? who + ' · ' + P.brandInfo(P.brand()).name : say('Belum masuk', 'Not signed in'))) + '</span>' +
      (who ? '<label class="btn btn-secondary btn-sm" style="cursor:pointer">' + say('Impor order CSV', 'Import order CSV') + '<input type="file" accept=".csv,text/csv" hidden data-api="csv"></label>' +
        (C.DEV_TOKEN ? '' : '<button type="button" class="btn btn-secondary btn-sm" data-api="out">' + say('Keluar', 'Sign out') + '</button>')
        : C.DEV_TOKEN ? '' : '<input type="email" class="input" style="height:32px;width:200px;padding:0 8px" placeholder="' + say('email staf', 'staff email') + '" aria-label="' + say('Email staf', 'Staff email') + '" data-api="email">' +
          '<button type="button" class="btn btn-primary btn-sm" data-api="link">' + say('Kirim tautan masuk', 'Send sign-in link') + '</button>');
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-api]'); if (!b) return;
    if (b.dataset.api === 'out') { keep(null); load(); }
    if (b.dataset.api === 'link') {
      var em = barEl.querySelector('[data-api="email"]').value.trim(); if (!em) return;
      var r = await fetch(C.API_URL + '/auth/v1/otp?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { method: 'POST',
        headers: { apikey: C.API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ email: em, create_user: false }) });
      P.toast(r.ok ? say('Cek email untuk tautan masuk', 'Check your email for the sign-in link') : say('Email ini belum terdaftar sebagai staf', 'This email is not registered as staff'));
    }
  });
  document.addEventListener('change', function (e) {
    if (!e.target.matches || !e.target.matches('[data-api="csv"]') || !e.target.files[0]) return;
    var file = e.target.files[0];
    file.text().then(function (txt) { api.importOrders(parseCsv(txt)); });
    e.target.value = '';
  });

  /* CSV: header row ref,outlet,amount,completed_at,member_code,phone,email,status,reason; comma or semicolon; amounts like 46.000 */
  function parseCsv(text) {
    var rows = text.replace(/^﻿/, '').split(/\r?\n/).filter(function (l) { return l.trim(); }).map(cells);
    var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
    return rows.map(function (r) {
      var o = {}; head.forEach(function (h, i) { o[h] = (r[i] || '').trim(); });
      o.amount = String(P.rpParse(o.amount));
      if (/^\d{4}-\d{2}-\d{2}$/.test(o.completed_at)) o.completed_at += 'T12:00:00';
      if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(o.completed_at)) o.completed_at = o.completed_at.replace(' ', 'T') + '+07:00'; // POS times are Jakarta time
      return o;
    });
  }
  function cells(l) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < l.length; i++) {
      var c = l[i];
      if (q) { if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true;
      else if (c === ',' || c === ';') { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur); return out;
  }

  /* brand switch: re-read that brand */
  api.reload = load;
  var setBrand0 = P.setBrand;
  P.setBrand = function (k) { setBrand0(k); load(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
