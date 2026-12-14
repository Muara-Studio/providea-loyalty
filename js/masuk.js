/* Providea Loyalty · two sign-in pages since 12 Dec 2026 (Thomas), same addresses as the new app (apps/web):
   masuk.html       = real brand accounts. They need the Loyalty API, which is not online yet, so the page says so (accountStep).
   demo/masuk.html  = the demo, by email link (no password):
   1. Email + consent → "Kirim link masuk" → "Cek email kamu" (resend after 60 s, change email). The flow itself is
      PLInvite.flow (js/gate.js); in preview mode (js/config.js INVITE_API empty) it also shows the email it would send.
   2. demo/masuk.html?t=… (the link in the email): check it once (Worker or local preview token), keep the session in
      localStorage for 7 days, strip t from the URL, open the demo dashboard. Expired and broken links get their own message.
   3. "Minta akses" for your own brand stays: PLAsk.access() (composes an email, no backend). */
(function () {
  'use strict';
  var P = PL, T = P.T, esc = P.esc, I = window.PLInvite;
  P.setView('site');
  var app = document.getElementById('app');

  var q = new URLSearchParams(location.search);
  var tok = q.get('t'), next = I.NEXT_OK.indexOf(q.get('next')) >= 0 ? q.get('next') : '', ql = q.get('lang');
  if (tok && (ql === 'id' || ql === 'en') && ql !== P.lang()) P.ACT.lang();  /* open the page in the email's language */
  if (tok || q.has('lang') || q.has('next')) history.replaceState(null, '', location.pathname + location.hash);

  var ACCOUNT = !document.querySelector('base');  /* only the pages in demo/ have a <base> */
  var mode = ACCOUNT ? 'account' : tok ? 'checking' : 'mail';  /* account · mail (form or sent) · checking · error */
  var linkErr = null, flow = null;

  /* signed in: straight to the demo dashboard (or the screen whose gate sent the visitor here). The demo bar switches screens. */
  function enter(first) {
    var page = next && next !== 'dashboard.html' ? next : 'demo/dashboard.html';
    location.replace(page + (first ? '?tur=1' : '') + (next === 'anggota.html' ? '#/home' : ''));
  }
  var ERR = {
    expired: ['clock', 'Link sudah kedaluwarsa', 'Link masuk berlaku 7 hari. Minta link baru di bawah.'],
    invalid: ['link-off', 'Link tidak valid', 'Link ini rusak atau tidak lengkap. Minta link baru di bawah.'],
    network: ['alert-circle', 'Link belum bisa diperiksa', 'Koneksi ke server gagal. Coba lagi sebentar lagi.']
  };

  function feed() {
    var rows = P.S.log.filter(function (l) { return l.kind === 'sale' && !l.void && P.member(l.memberId); }).sort(function (a, b) { return b.at - a.at; }).slice(0, 4);
    return '<div class="ms-feed"><div class="ms-feed-head"><span>' + T('Penjualan member terakhir') + '</span><span class="tag tag-warning tag-sm">' + T('Angka contoh') + '</span></div>' +
      rows.map(function (l) {
        var m = P.member(l.memberId);
        return '<div class="ms-feed-row">' + P.avatar(m, 32) + '<span class="ms-feed-main"><span class="row" style="--gap:6px"><span class="t-strong ellip">' + esc(m.name) + '</span>' + P.tierTag(P.tierOf(m), true) + '</span>' +
          '<span class="t-small sec">' + P.ago(l.at) + ' · ' + T('Outlet Cempaka') + '</span></span>' +
          '<span class="ms-feed-side"><b class="num">' + P.rp(l.amount) + '</b><span class="t-small sec num">' + T('{n} poin', { n: '+' + l.points }) + '</span></span></div>';
      }).join('') + '</div>';
  }
  function aside() {
    return '<aside class="ms-aside" aria-label="' + T('Tentang akun demo') + '"><div class="ms-aside-top">' + P.sjLogo(28) + '<span>' + T('Kamtono · Outlet Cempaka') + '</span></div>' +
      '<div class="ms-aside-mid"><h2 class="ms-aside-title">' + T('Satu akun demo, tiga layar.') + '</h2>' +
      '<p class="ms-aside-sub">' + T('Pemilik membuka dashboard, kasir memakai tablet, pelanggan memakai HP. Data contoh yang sama muncul di ketiganya.') + '</p>' + feed() + '</div>' +
      '<p class="ms-aside-foot">' + T('Brand Kamtono, orang, dan angka di demo ini fiktif.') + '</p></aside>';
  }

  function headHtml(back, title, sub, icon) {
    return '<div class="ms-step ms-head" id="msHead">' + back + (icon ? '<span class="ms-err-ic" aria-hidden="true">' + ic(icon, 22) + '</span>' : '') +
      '<h1 class="ms-title" tabindex="-1">' + title + '</h1><p class="ms-sub">' + sub + '</p></div>';
  }
  var BACK = '<a class="back-link" href="index.html">' + ic('chevron-left', 16) + T('Kembali ke beranda') + '</a>';
  function accessCard() {
    return '<div class="ms-or ms-step">' + T('atau') + '</div>' +
      '<section class="npanel ms-card ms-step" aria-labelledby="msAccT"><div class="npanel-head"><span class="npanel-title" id="msAccT">' + ic('key', 16) + T('Minta akses untuk brand kamu') + '</span></div>' +
      '<div class="npanel-body"><p class="sec">' + T('Untuk brand dengan 1 sampai 20 outlet. Isi nama, email, dan jumlah outlet. Tim kami membalas lewat email.') + '</p>' +
      '<button type="button" class="btn btn-secondary btn-block" data-act="access" data-feature="masuk-minta-akses">' + ic('mail', 18) + '<span class="btn-label">' + T('Minta akses') + '</span></button></div></section>';
  }
  function mailCard() {
    return '<section class="npanel ms-card ms-step" id="akun-demo" aria-labelledby="msMailT"><div class="npanel-head"><span class="npanel-title" id="msMailT">' + ic('mail', 16) + '<span id="msMailTt">' + T('Masuk dengan link email') + '</span></span></div>' +
      '<div class="npanel-body" id="msFlow"></div></section>';
  }

  /* the head and the card title follow the flow: form or sent */
  function onFlow(st, p) {
    var h = document.getElementById('msHead'); if (!h || mode !== 'mail' && mode !== 'error') return;
    var tt = document.getElementById('msMailTt');
    if (st === 'sent') {
      mode = 'mail'; linkErr = null;
      h.outerHTML = headHtml(BACK, T('Cek email kamu'), T('Kami mengirim link masuk ke {e}.', { e: '<b class="ms-addr">' + esc(p.email) + '</b>' }));
      if (tt) tt.textContent = T('Link masuk');
      var acc = document.getElementById('msAcc'); if (acc) acc.hidden = true;
      var le = document.querySelector('.ms-linkerr'); if (le) le.remove();
    } else {
      if (mode === 'error' && linkErr) { var E = ERR[linkErr.code] || ERR.invalid; h.outerHTML = headHtml(BACK, T(E[1]), T(E[2]), E[0]); }
      else h.outerHTML = headHtml(BACK, T('Masuk ke demo'), T('Isi email kamu. Kami kirim link untuk membuka demo.'));
      if (tt) tt.textContent = T('Masuk dengan link email');
      var acc2 = document.getElementById('msAcc'); if (acc2) acc2.hidden = false;
    }
  }

  function mailStep() {
    var E = mode === 'error' && linkErr ? ERR[linkErr.code] || ERR.invalid : null;
    return headHtml(BACK, E ? T(E[1]) : T('Masuk ke demo'), E ? T(E[2]) : T('Isi email kamu. Kami kirim link untuk membuka demo.'), E ? E[0] : '') +
      (E && linkErr.code === 'network' ? '<p class="ms-linkerr ms-step"><button type="button" class="btn btn-secondary" data-ms="retry">' + ic('refresh', 16) + '<span class="btn-label">' + T('Periksa link lagi') + '</span></button></p>' : '') +
      mailCard() + '<div class="ms-acc" id="msAcc">' + accessCard() + '</div>';
  }
  function accountStep() {
    return headHtml(BACK, T('Masuk'), T('Untuk brand yang sudah punya akun Providea Loyalty.')) +
      '<section class="npanel ms-card ms-step" aria-labelledby="msAcnT"><div class="npanel-head"><span class="npanel-title" id="msAcnT">' + ic('building-store', 16) + T('Akun brand') + '</span></div>' +
      '<div class="npanel-body"><p class="sec">' + T('Login akun brand belum dibuka. Kami kirim undangan lewat email begitu akun kamu siap.') + '</p>' +
      '<a class="btn btn-primary btn-block" href="demo/masuk.html">' + ic('player-play', 18) + '<span class="btn-label">' + T('Coba demo') + '</span></a></div></section>' +
      '<div class="ms-acc">' + accessCard() + '</div>';
  }
  function checkingStep() {
    return headHtml('', T('Memeriksa link…'), T('Sebentar, link masuk sedang diperiksa.')) +
      '<div class="npanel ms-card ms-step"><div class="npanel-body ms-checking"><span class="ms-spin" aria-hidden="true"></span><span class="sec">' + T('Memeriksa link…') + '</span></div></div>';
  }
  function main(focus) {
    var el = document.getElementById('msMain');
    el.innerHTML = mode === 'account' ? accountStep() : mode === 'checking' ? checkingStep() : mailStep();
    flow = null;
    var host = document.getElementById('msFlow');
    if (host) flow = I.flow(host, { id: 'ms', next: next, onState: onFlow });
    if (focus) { var h = document.querySelector('.ms-title'); if (h) h.focus({ preventScroll: true }); }
  }
  function render() {
    document.title = T(ACCOUNT ? 'Masuk' : 'Masuk ke demo') + ' · Providea Loyalty';
    app.innerHTML = '<div class="ms"><div class="ms-main" id="msMain"></div>' + aside() + '</div>' + P.footer();
    main();
  }
  function check(t) {
    mode = 'checking'; main();
    var t0 = Date.now();
    I.verify(t).then(function (r) {
      setTimeout(function () {
        if (r && r.ok) {
          I.setSession({ email: r.email, exp: r.exp, token: r.session, via: I.preview ? 'preview' : 'link' });
          I.setPending(null); enter(true); return;
        } else {
          linkErr = { code: ERR[r && r.code] ? r.code : 'invalid', t: t };
          if (r && r.email && !I.draft.email) I.draft.email = r.email;
          mode = 'error';
        }
        main(true); scrollTo({ top: 0 });
      }, Math.max(0, (matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 450) - (Date.now() - t0)));
    });
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ms]'); if (!b) return;
    if (b.dataset.ms === 'retry' && linkErr && linkErr.t) check(linkErr.t);
  });

  if (!ACCOUNT && !tok && I.session()) { enter(); return; }
  P.onLang = render;
  render();
  if (tok) check(tok);
  else if (!ACCOUNT) setTimeout(function () { if (mode === 'mail' && flow) flow.focus(); }, 60);
})();
