/* Providea Loyalty demo · demo access by email link.
   1. window.PLInvite: the email flow shared by masuk.html and the gate (form, "check your email", resend timer,
      preview of the email, link check, session in sessionStorage 'pl-session' {email, exp, token, via}).
   2. The soft gate on anggota.html, kasir.html and dashboard.html: without a valid session a full-page card covers the
      view (the view under it is inert) until the visitor opens a sign-in link. Landing, kisah, harga and privasi stay open.
   Backend: the invite Worker in providea/workers/loyalty-invite, URL in js/config.js (INVITE_API).
   With INVITE_API empty the page runs in preview mode: nothing is sent, the page shows the email it would send, and the
   link in it carries a local token (not secret, this browser only, same layout as the Worker's token with "preview" as signature).
   Turning the gate off for automated tests: add ?nogate to the URL, or set sessionStorage 'pl-gate-off' to '1'.
   Browsers driven by automation (navigator.webdriver, e.g. Playwright) skip the gate too, like the loading screen does;
   add ?gate to the URL to see the gate there. Load order: after core.js and config.js, before the view's own script. */
(function () {
  'use strict';
  var P = window.PL; if (!P) return;
  var T = P.T, esc = P.esc;
  var CFG = window.PL_CONFIG || {};
  var API = String(CFG.INVITE_API || '').replace(/\/+$/, '');
  var PREVIEW = !API;
  var SKEY = 'pl-session', IKEY = 'pl-invite', LKEY = 'pl-links';
  var NEXT_OK = ['anggota.html', 'kasir.html', 'dashboard.html'];
  var WAIT = 60, LINK_MIN = 30;
  var reduceMq = matchMedia('(prefers-reduced-motion: reduce)'), fineMq = matchMedia('(hover: hover) and (pointer: fine)');

  Object.assign(window.ICONS, {
    'mail-forward': '<path d="M12 18h-7a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v7.5"/><path d="M3 6l9 6l9 -6"/><path d="M15 18h6"/><path d="M18 15l3 3l-3 3"/>',
    'mail-opened': '<path d="M3 9l9 6l9 -6l-9 -6l-9 6"/><path d="M21 9v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10"/><path d="M3 19l6 -6"/><path d="M15 13l6 6"/>',
    'link': '<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>',
    'link-off': '<path d="M9 15l3 -3m2 -2l1 -1"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M3 3l18 18"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>',
    'alert-circle': '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    'mail-check': '<path d="M11 19h-6a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v6"/><path d="M3 7l9 6l9 -6"/><path d="M15 19l2 2l4 -4"/>'
  });

  /* ── storage ── */
  function store(area, k, v) {
    try {
      var s = window[area];
      if (v === undefined) return JSON.parse(s.getItem(k) || 'null');
      if (v === null) s.removeItem(k); else s.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
    return v;
  }
  function session() { var s = store('sessionStorage', SKEY); return s && s.email && s.exp > Date.now() ? s : null; }
  function setSession(s) { store('sessionStorage', SKEY, s); }
  function signOut() { store('sessionStorage', SKEY, null); store('sessionStorage', IKEY, null); }
  /* the last request in this tab: {email, at, link?} (link only in preview mode) */
  function pending() { var p = store('sessionStorage', IKEY); return p && p.email && p.at > Date.now() - LINK_MIN * 60000 ? p : null; }
  function setPending(p) { store('sessionStorage', IKEY, p); }

  /* ── email check: the same rule as the Worker (src/validate.js) ── */
  var EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
  function normEmail(v) {
    var e = String(v == null ? '' : v).trim().toLowerCase();
    if (e.length < 6 || e.length > 254 || !EMAIL_RE.test(e)) return null;
    var p = e.split('@');
    if (p[0].length > 64 || p[0][0] === '.' || p[0].slice(-1) === '.' || p[0].indexOf('..') >= 0 || !/\.[a-z]{2,}$/.test(p[1])) return null;
    return e;
  }

  /* ── tokens (preview mode only; the Worker signs real ones) ── */
  function b64u(str) { var b = new TextEncoder().encode(str), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(str) {
    if (!/^[A-Za-z0-9_-]+$/.test(str)) throw new Error('b64');
    var bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)), b = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(b);
  }
  function nonce() { var a = new Uint8Array(16), s = ''; crypto.getRandomValues(a); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function readToken(t) {
    var p = String(t || '').split('.'); if (p.length !== 2 || !p[0] || !p[1]) return null;
    try { var f = unb64u(p[0]).split('|'); if (f.length !== 3 || f[0].indexOf('@') < 1 || !/^\d+$/.test(f[1])) return null; return { email: f[0], exp: +f[1], nonce: f[2], sig: p[1] }; } catch (e) { return null; }
  }
  function previewToken(email) {
    var n = nonce(), exp = Math.floor(Date.now() / 1000) + LINK_MIN * 60, links = store('localStorage', LKEY) || {}, now = Date.now() / 1000;
    Object.keys(links).forEach(function (k) { if (links[k] < now) delete links[k]; });
    links[n] = exp; store('localStorage', LKEY, links);
    return b64u(email + '|' + exp + '|' + n) + '.preview';
  }
  function verifyPreview(t) {
    var r = readToken(t);
    if (!r || r.sig !== 'preview') return { ok: false, code: 'invalid' };
    if (r.exp * 1000 <= Date.now()) return { ok: false, code: 'expired', email: r.email };
    var links = store('localStorage', LKEY) || {};
    if (!links[r.nonce]) return { ok: false, code: 'used', email: r.email };
    delete links[r.nonce]; store('localStorage', LKEY, links);
    return { ok: true, email: r.email, exp: Date.now() + 24 * 3600000, session: 'preview' };
  }
  function linkFor(token, lang, next) {
    var base = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
    return base + 'masuk.html?t=' + encodeURIComponent(token) + '&lang=' + lang + (next ? '&next=' + next : '');
  }

  /* ── calls ── */
  function send(o) {
    var lang = P.lang() === 'id' ? 'id' : 'en';
    if (PREVIEW) return new Promise(function (res) { setTimeout(function () { res({ ok: true, link: linkFor(previewToken(o.email), lang, o.next) }); }, reduceMq.matches ? 150 : 650); });
    return fetch(API + '/invite', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: o.email, consent: true, lang: lang, next: o.next || '', consentText: o.consentText || '', turnstileToken: o.turnstileToken || undefined })
    }).then(function (r) { return r.json().catch(function () { return { ok: false, code: 'error' }; }); }, function () { return { ok: false, code: 'network' }; });
  }
  function verify(t) {
    var r = readToken(t);
    if (PREVIEW) return Promise.resolve(verifyPreview(t));
    return fetch(API + '/verify?t=' + encodeURIComponent(t)).then(function (res) { return res.json(); }, function () { return { ok: false, code: 'network' }; })
      .then(function (d) { d = d || { ok: false, code: 'error' }; if (!d.ok && r && !d.email) d.email = r.email; return d; }, function () { return { ok: false, code: 'error' }; });
  }

  /* ── Turnstile (only with a site key and the Worker) ── */
  var ts = { id: null, loading: false };
  function turnstileOn() { return !PREVIEW && !!CFG.TURNSTILE_SITEKEY; }
  function mountTurnstile(el) {
    if (!turnstileOn() || !el) return;
    function go() { try { ts.id = window.turnstile.render(el, { sitekey: CFG.TURNSTILE_SITEKEY, language: P.lang(), theme: 'auto', size: 'flexible' }); } catch (e) {} }
    if (window.turnstile) { go(); return; }
    if (ts.loading) { ts.q = go; return; }
    ts.loading = true; ts.q = go;
    var s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
    s.onload = function () { if (ts.q) ts.q(); };
    document.head.appendChild(s);
  }
  function turnstileToken() { try { return ts.id != null && window.turnstile ? window.turnstile.getResponse(ts.id) : ''; } catch (e) { return ''; } }

  /* ── the flow (form → sent), rendered into a host element ── */
  var draft = { email: '', consent: false };
  var CONSENT = 'Saya setuju Providea menyimpan email ini untuk akses demo dan menghubungi saya soal Providea Loyalty.';

  function formHtml(id, o) {
    return '<form class="pi-form" id="' + id + '-form" novalidate>' +
      '<div class="field" data-f="email"><label class="field-label" for="' + id + '-email">' + T('Email') + '</label>' +
      '<div class="input input-lg">' + ic('mail', 18, 'input-icon') + '<input id="' + id + '-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" placeholder="' + T('nama@brandkamu.com') + '" value="' + esc(draft.email) + '" aria-describedby="' + id + '-email-err"></div>' +
      '<p class="field-error" id="' + id + '-email-err" hidden></p></div>' +
      '<div class="pi-consent" data-f="consent"><label class="check"><input type="checkbox" name="consent" id="' + id + '-consent"' + (draft.consent ? ' checked' : '') + ' aria-describedby="' + id + '-consent-err"><span class="check-box">' + ic('check', 14) + '</span>' +
      '<span class="check-label">' + T(CONSENT) + '</span></label>' +
      '<a class="pi-privacy" href="privasi.html"' + (o.newTab ? ' target="_blank" rel="noopener"' : '') + '>' + ic('shield-check', 14) + T('Baca kebijakan privasi') + '</a>' +
      '<p class="field-error" id="' + id + '-consent-err" hidden></p></div>' +
      (turnstileOn() ? '<div class="pi-ts" id="' + id + '-ts"></div>' : '') +
      '<p class="pi-alert" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn-primary btn-block pi-go">' + ic('mail-forward', 18) + '<span class="btn-label">' + T('Kirim link masuk') + '</span></button>' +
      '<p class="pi-note">' + ic('clock', 16) + '<span>' + T('Link berlaku 30 menit dan hanya bisa dipakai sekali.') + '</span></p></form>';
  }

  function mailPreview(email, link) {
    var L = esc(link);
    return '<section class="pi-preview" aria-label="' + T('Pratinjau email (mode demo: email belum benar-benar dikirim)') + '">' +
      '<div class="pi-preview-head"><span class="pi-preview-title">' + ic('eye', 16) + T('Pratinjau email') + '</span><span class="tag tag-warning tag-sm">' + T('Mode demo') + '</span></div>' +
      '<p class="pi-preview-note">' + ic('info-circle', 16) + '<span>' + T('Mode demo: email belum benar-benar dikirim. Tombol di bawah membuka link yang sama seperti di email, hanya di browser ini.') + '</span></p>' +
      '<div class="pi-mail"><dl class="pi-mail-meta">' +
      '<div><dt>' + T('Dari') + '</dt><dd>Providea &lt;hello@providea.com.au&gt;</dd></div>' +
      '<div><dt>' + T('Kepada') + '</dt><dd class="ellip" title="' + esc(email) + '">' + esc(email) + '</dd></div>' +
      '<div><dt>' + T('Subjek') + '</dt><dd>' + T('Link masuk demo Providea Loyalty') + '</dd></div></dl>' +
      '<div class="pi-mail-body"><p class="pi-mail-brand">Providea Loyalty</p><p>' + T('Halo,') + '</p>' +
      '<p>' + T('Klik tombol di bawah untuk membuka demo Providea Loyalty. Link ini berlaku 30 menit dan hanya bisa dipakai sekali.') + '</p>' +
      '<p><a class="btn btn-primary pi-mail-btn" href="' + L + '">' + T('Masuk ke demo') + '</a></p>' +
      '<p class="pi-mail-small">' + T('Atau salin link ini ke browser:') + '</p><p class="pi-mail-raw"><a href="' + L + '">' + L + '</a></p></div>' +
      '<div class="pi-mail-foot"><p>' + T('Kamu menerima email ini karena alamat ini diisi di loyalty.providea.com.au. Kalau bukan kamu, abaikan saja email ini.') + '</p><p>Providea · hello@providea.com.au</p></div></div></section>';
  }

  function sentHtml(id, p) {
    var left = Math.max(0, WAIT - Math.floor((Date.now() - p.at) / 1000));
    return '<div class="pi-sent">' +
      '<div class="pi-sent-row"><span class="pi-sent-ic">' + ic('mail-opened', 20) + '</span><span class="pi-sent-main"><span class="t-small sec">' + T('Link masuk dikirim ke') + '</span><b class="pi-addr ellip" title="' + esc(p.email) + '">' + esc(p.email) + '</b></span></div>' +
      '<ol class="pi-steps"><li>' + T('Buka email dari Providea (hello@providea.com.au).') + '</li><li>' + T('Klik Masuk ke demo. Link berlaku 30 menit dan hanya bisa dipakai sekali.') + '</li></ol>' +
      '<p class="pi-note">' + ic('inbox', 16) + '<span>' + T('Tidak ada di kotak masuk? Cek folder Spam atau Promosi.') + '</span></p>' +
      '<p class="pi-alert" role="alert" hidden></p>' +
      '<div class="pi-actions"><button type="button" class="btn btn-secondary" data-pi="resend"' + (left ? ' disabled' : '') + '>' + ic('refresh', 16) + '<span class="btn-label num">' + resendLabel(left) + '</span></button>' +
      '<button type="button" class="btn btn-ghost" data-pi="change">' + ic('pencil', 16) + '<span class="btn-label">' + T('Ganti email') + '</span></button></div>' +
      (p.link ? mailPreview(p.email, p.link) : '') + '</div>';
  }
  function resendLabel(left) { return left ? T('Kirim ulang dalam {s} detik', { s: left }) : T('Kirim ulang'); }

  function errText(d) {
    if (d.code === 'rate_limited') return T('Terlalu banyak permintaan. Coba lagi dalam {n} menit.', { n: Math.max(1, Math.ceil((d.retryAfter || 3600) / 60)) });
    if (d.code === 'turnstile_failed') return T('Verifikasi keamanan gagal. Muat ulang halaman, lalu coba lagi.');
    return T('Email belum bisa dikirim. Coba lagi, atau tulis ke hello@providea.com.au.');
  }

  /* flow(host, {id, next, onState(state, pending), newTab}) → {render()} */
  function flow(host, o) {
    var id = o.id || 'pi', timer = 0, busy = false;
    function state() { return pending() ? 'sent' : 'form'; }
    function render(focus) {
      clearInterval(timer);
      var p = pending();
      host.innerHTML = p ? sentHtml(id, p) : formHtml(id, o);
      if (p) tick(); else mountTurnstile(host.querySelector('.pi-ts'));
      if (o.onState) o.onState(p ? 'sent' : 'form', p);
      if (focus === 'email') { var i = host.querySelector('input[name=email]'); if (i) i.focus(); }
      else if (focus === 'sent') { var b = host.querySelector('[data-pi=change]'); if (b) b.focus({ preventScroll: true }); }
    }
    function tick() {
      var p = pending(), b = host.querySelector('[data-pi=resend]'); if (!p || !b) return;
      var upd = function () {
        var left = Math.max(0, WAIT - Math.floor((Date.now() - p.at) / 1000));
        b.disabled = !!left || busy; b.querySelector('.btn-label').textContent = resendLabel(left);
        if (!left) clearInterval(timer);
      };
      upd(); timer = setInterval(upd, 1000);
    }
    function err(name, msg) {
      var f = host.querySelector('[data-f="' + name + '"]'); if (!f) return;
      var e = f.querySelector('.field-error'), inp = f.querySelector('.input');
      e.textContent = msg || ''; e.hidden = !msg;
      if (inp) inp.classList.toggle('is-invalid', !!msg);
      var input = f.querySelector('input'); if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function alertMsg(msg) { var a = host.querySelector('.pi-alert'); if (!a) return; a.innerHTML = msg ? ic('alert-circle', 16) + '<span>' + esc(msg) + '</span>' : ''; a.hidden = !msg; }
    function setBusy(btn, on, label) {
      busy = on; if (!btn) return;
      btn.setAttribute('aria-busy', on ? 'true' : 'false'); btn.disabled = on;
      if (on) btn.innerHTML = '<span class="ms-spin" aria-hidden="true"></span><span class="btn-label">' + label + '</span>';
    }
    function request(email, btn, isResend) {
      setBusy(btn, true, T('Mengirim…'));
      return send({ email: email, next: o.next, consentText: T(CONSENT), turnstileToken: turnstileToken() }).then(function (d) {
        busy = false;
        if (d && d.ok) {
          setPending({ email: email, at: Date.now(), link: d.link || null });
          render(isResend ? 'sent' : 'sent');
          if (isResend) P.toast(T('Link baru sudah dikirim.'), 'mail-forward');
          return;
        }
        d = d || {};
        if (isResend) { render(); alertMsg(errText(d)); return; }
        btn.disabled = false; btn.setAttribute('aria-busy', 'false');
        btn.innerHTML = ic('mail-forward', 18) + '<span class="btn-label">' + T('Kirim link masuk') + '</span>';
        if (d.code === 'invalid_email') err('email', T('Format email belum benar. Contoh: nama@brandkamu.com'));
        else if (d.code === 'consent_required') err('consent', T('Centang persetujuan dulu.'));
        else alertMsg(errText(d));
        try { if (ts.id != null && window.turnstile) window.turnstile.reset(ts.id); } catch (e) {}
      });
    }
    host.addEventListener('input', function (e) {
      if (e.target.name === 'email') { draft.email = e.target.value; err('email', ''); }
      if (e.target.name === 'consent') { draft.consent = e.target.checked; err('consent', ''); }
      alertMsg('');
    });
    host.addEventListener('change', function (e) { if (e.target.name === 'consent') { draft.consent = e.target.checked; err('consent', ''); } });
    host.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var form = e.target, raw = form.elements.email.value, email = normEmail(raw), ok = true;
      alertMsg('');
      if (!raw.trim()) { err('email', T('Isi email dulu.')); ok = false; }
      else if (!email) { err('email', T('Format email belum benar. Contoh: nama@brandkamu.com')); ok = false; }
      if (!form.elements.consent.checked) { err('consent', T('Centang persetujuan dulu.')); ok = false; }
      if (!ok) { (email ? form.elements.consent : form.elements.email).focus(); return; }
      if (turnstileOn() && !turnstileToken()) { alertMsg(T('Tunggu verifikasi keamanan selesai, lalu kirim lagi.')); return; }
      draft.email = email;
      request(email, form.querySelector('.pi-go'), false);
    });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pi]'); if (!b || busy) return;
      if (b.dataset.pi === 'change') { var p = pending(); if (p) draft.email = p.email; draft.consent = false; setPending(null); render('email'); }
      else if (b.dataset.pi === 'resend') { var q = pending(); if (q && !b.disabled) request(q.email, b, true); }
    });
    render();
    return { render: render, state: state, focus: function () { var i = host.querySelector('input[name=email]'); if (i) { i.focus({ preventScroll: true }); return true; } return false; } };
  }

  window.PLInvite = {
    preview: PREVIEW, api: API, session: session, setSession: setSession, signOut: signOut, pending: pending, setPending: setPending,
    normEmail: normEmail, readToken: readToken, verify: verify, send: send, flow: flow, mailPreview: mailPreview, draft: draft, NEXT_OK: NEXT_OK
  };

  /* ════════════════ the gate (demo views only) ════════════════ */
  var VIEW = ['member', 'kasir', 'dash'].filter(function (k) { return document.body.classList.contains(k); })[0];
  if (!VIEW) return;
  function gateOff() {
    var q = location.search;
    if (/[?&]gate\b/.test(q)) return false;
    if (/[?&]nogate\b/.test(q)) return true;
    try { if (sessionStorage.getItem('pl-gate-off') === '1') return true; } catch (e) {}
    return !!navigator.webdriver;
  }
  if (session() || gateOff()) return;

  var PAGE = { member: 'anggota.html', kasir: 'kasir.html', dash: 'dashboard.html' }[VIEW];
  var VNAME = { member: ['device-mobile', 'Kartu member di HP'], kasir: ['device-tablet', 'Kasir POS'], dash: ['layout-dashboard', 'Dashboard pemilik'] }[VIEW];
  var root = document.createElement('div');
  root.className = 'plg'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'plgT');
  var gf = null;

  function theme() { var t = document.documentElement.dataset.theme; return t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  function langSeg() {
    return '<span class="lang-seg" role="group" aria-label="' + T('Bahasa') + '">' + [['id', 'ID', 'Bahasa Indonesia'], ['en', 'EN', 'English']].map(function (l) {
      return '<button type="button" data-act="setLang" data-v="' + l[0] + '" aria-pressed="' + (P.lang() === l[0]) + '" lang="' + l[0] + '" title="' + l[2] + '"><span aria-hidden="true">' + l[1] + '</span><span class="sr-only">' + l[2] + '</span></button>';
    }).join('') + '</span>';
  }
  function head(st, p) {
    root.querySelector('.plg-title').textContent = st === 'sent' ? T('Cek email kamu') : T('Masuk dulu untuk membuka demo');
    root.querySelector('.plg-sub').innerHTML = st === 'sent' ? T('Klik link di email itu untuk membuka demo. Tab ini boleh ditutup.') : T('Demo ini terbuka lewat link email. Isi email kamu, lalu klik link yang kami kirim.');
  }
  function renderGate() {
    root.innerHTML = '<div class="plg-scroll"><div class="plg-card">' +
      '<div class="plg-top"><a class="logo" href="index.html" aria-label="Providea Loyalty"><span class="logo-mark">' + P.mark(22) + '</span><span class="logo-word">Providea Loyalty</span></a>' +
      '<span class="plg-tools">' + langSeg() + '<button type="button" class="icon-btn" data-act="theme" aria-label="' + T('Ganti tema') + '" title="' + T('Ganti tema') + '">' + ic(theme() === 'dark' ? 'sun' : 'moon', 18) + '</button></span></div>' +
      '<p class="plg-view">' + ic(VNAME[0], 16) + '<span>' + T(VNAME[1]) + '</span><span class="tag tag-warning tag-sm">' + T('Demo · data contoh') + '</span></p>' +
      '<h1 class="plg-title" id="plgT" tabindex="-1"></h1><p class="plg-sub"></p>' +
      '<div class="plg-flow"></div>' +
      '<div class="plg-foot"><a href="masuk.html">' + ic('login-2', 16) + T('Buka halaman masuk') + '</a><a href="index.html">' + ic('chevron-left', 16) + T('Kembali ke beranda') + '</a></div>' +
      '</div></div>';
    gf = flow(root.querySelector('.plg-flow'), { id: 'plg', next: PAGE, onState: head, newTab: true });
  }
  function inert(el) { if (el && el.nodeType === 1 && el !== root && el.tagName !== 'SCRIPT' && !el.classList.contains('pvl')) el.inert = true; }

  document.documentElement.classList.add('plg-on');
  Array.prototype.forEach.call(document.body.children, inert);
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(inert); }); }).observe(document.body, { childList: true });
  renderGate();
  document.body.appendChild(root);
  window.PLGate = { render: function () { renderGate(); }, view: VIEW };  /* for the i18n checker and the lead's tests */
  requestAnimationFrame(function () { root.classList.add('is-in'); });
  setTimeout(function () { if (!(fineMq.matches && gf && !pending() && gf.focus())) { var h = root.querySelector('.plg-title'); if (h) h.focus({ preventScroll: true }); } }, 60);

  /* the gate has its own language and theme switch (the demo bar under it is inert) */
  var langOrig = P.ACT.lang, themeOrig = P.ACT.theme;
  P.ACT.lang = function (el, e) { langOrig(el, e); if (root.isConnected) renderGate(); };
  P.ACT.theme = function (el, e) { themeOrig(el, e); var b = root.querySelector('[data-act=theme]'); if (b) b.innerHTML = ic(theme() === 'dark' ? 'sun' : 'moon', 18); };
})();
