/* Providea Loyalty demo · the outlet's own POS on a tablet, connected to Providea Loyalty (illustration, not any vendor's UI). */
(function () {
  'use strict';
  var P = PL, T = P.T, esc = P.esc, ACT = P.ACT;
  P.setView('kasir');
  var app = document.getElementById('app');

  /* 29 Nov 2026 (deck review): Providea does not sell a POS or a cashier app. The brand keeps its own POS; completed
     orders reach Providea Loyalty through the integration. This page only shows that POS flow. */
  var cart = [], posMember = null, posVoucher = null, posPoints = 0, posCat = P.BRAND.cats[0][0], posReceipt = P.S.receiptNo + 1;
  var W = window.PLWA, joinMd = null;
  var STEPS = [['pos', 'Pesanan di POS'], ['checkin', 'Check-in muncul'], ['find', 'Cari atau pindai member'], ['join', 'Member baru lewat WhatsApp'], ['voucher', 'Pakai voucher'], ['points', 'Bayar pakai poin'], ['pay', 'Pesanan selesai, poin masuk']];

  function ts() { return document.getElementById('ts'); }
  function vIcon(v) { return v.kind === 'pct' ? 'percentage' : v.kind === 'rp' ? 'discount' : 'gift'; }

  function render() {
    app.innerHTML = '<div class="kv"><div class="kv-steps" aria-label="' + T('Alur demo') + '">' + STEPS.map(function (s, i) {
      return '<button type="button" class="chip" data-act="demo" data-k="' + s[0] + '"><b class="num">' + (i + 1) + '</b>' + T(s[1]) + '</button>';
    }).join('') + '</div>' +
      '<div class="tablet dev-black"><div class="tablet-screen" id="ts"><div class="ts-app" id="tsa"></div></div></div>' +
      '<p class="t-small muted center" style="max-width:720px;padding:0 16px">' + T('POS {b} di Outlet Cempaka, terhubung ke Providea Loyalty. Tampilan POS ini ilustrasi. Brand, orang, dan angka fiktif. Data demo tersimpan di browser ini dan ikut muncul di HP member dan dashboard.', { b: P.BRAND.name }) + '</p></div>';
    renderTablet();
  }
  function renderTablet() {
    var el = document.getElementById('tsa'); if (!el) return;
    el.innerHTML = '<div class="k-bar"><span class="logo-mark">' + P.mark(22) + '</span><span class="k-bar-brand">' + P.sjLogo(28) + '<span class="k-bar-title"><span class="row k-bar-row"><span class="t-strong ellip">' + T('Kasir POS') + ' · ' + esc(P.BRAND.name) + '</span>' +
        '<span class="tag tag-success tag-sm k-path" title="' + esc(T('POS yang sudah dipakai outlet, terhubung ke Providea Loyalty')) + '">' + T('Terhubung') + '</span>' +
        '</span><span class="t-small sec ellip">' + T('Outlet Cempaka · Ayu Kartika (kasir)') + '</span></span></span>' +
      '<div class="grow"></div><span class="k-status">' + T('Online · tersinkron') + '</span></div>' + posApp();
    P.visit('pos');
  }

  /* ── Scan member QR (simulated camera) ── */
  ACT.scan = function (el, e, forPos) {
    var md = P.modal({ host: ts(), title: T('Pindai QR member'), desc: T('Kamera tablet membaca QR di HP member.'), width: 520 });
    var opts = ['m-rina', 'm-bagus', 'm-putri', 'm-new'].map(P.member).filter(Boolean);
    md.set('<div class="k-cam"><div class="cam-frame"><span class="scanline"></span></div><span style="position:absolute;bottom:12px" class="t-small">' + T('Arahkan kamera ke QR di HP member') + '</span></div><div class="t-small sec mt-12">' + T('Simulasi pindai untuk demo:') + '</div><div class="row wrap mt-8">' +
      opts.map(function (m) { return '<button type="button" class="chip" data-mid="' + m.id + '">' + ic('qrcode', 14) + esc(m.name) + '</button>'; }).join('') + '</div>');
    md.el.addEventListener('click', function (ev) { var c = ev.target.closest('[data-mid]'); if (!c) return; md.close(); posMember = c.dataset.mid; posVoucher = null; posPoints = 0; renderTablet(); P.toast(T.text('Member ditemukan: {n}', { n: P.member(c.dataset.mid).name })); });
  };

  /* ── Member baru: WhatsApp first. The tablet shows the "Daftar via WhatsApp" QR; or the cashier sends an invite. ── */
  ACT.join = function () {
    var st = { phone: '813-5550-8812', name: 'Dimas Aryo', ok: false, touched: false, sent: null }, since = Date.now() - 500, arrived = null;
    var md = P.modal({ host: ts(), title: T('Member baru'), desc: T('Pelanggan daftar lewat WhatsApp. Tanpa formulir dan tanpa kode OTP.'), width: 780, cls: 'wa-joinm', onClose: function () { joinMd = null; } });
    function valid() { return st.ok && W.phoneOk(st.phone); }
    function find() {
      var c = P.S.checkins.filter(function (x) { return x.via === 'wa' && x.at >= since && P.member(x.memberId); })[0];
      if (c) { if (!c.seen) { c.seen = true; P.save(); } arrived = P.member(c.memberId); }
    }
    function draw() {
      find();
      var left = '<section class="npanel"><header class="npanel-head"><span class="npanel-title">' + ic('qrcode', 16) + T('Pelanggan memindai QR') + '</span><span class="npanel-action t-small sec">' + T('Utama') + '</span></header><div class="npanel-body pad-md"><div class="wa-qrbox">' +
        '<span class="std-chip">' + ic('brand-whatsapp', 15) + '<span>' + T('Daftar via WhatsApp') + '</span></span>' + P.qr('wa-daftar-' + P.brand()) +
        '<p class="t-small sec">' + T('Arahkan tablet ke pelanggan. Kamera HP membuka WhatsApp dengan pesan {kw}.', { kw: '<b class="wa-kw">' + esc(W.kwJoin()) + '</b>' }) + '</p>' +
        (arrived ? '<div class="result is-ok" style="text-align:left;width:100%">' + ic('circle-check', 20) + '<div class="stack grow" style="--gap:2px"><span class="t-strong">' + T('{n} terdaftar lewat WhatsApp', { n: esc(arrived.name) }) + '</span><span class="t-small">' + T('Nomor terverifikasi otomatis, tanpa OTP') + '</span></div></div>' +
            '<button type="button" class="btn btn-primary btn-sm" data-w="open" data-id="' + arrived.id + '">' + ic('user-check', 16) + '<span class="btn-label">' + T('Buka member') + '</span></button>'
          : '<span class="wa-wait"><span class="wa-wait-dot"></span>' + T('Menunggu pesan dari pelanggan') + '</span>' +
            '<button type="button" class="chip" data-w="sim">' + ic('device-mobile', 14) + T('Simulasi: pelanggan mengirim pesan') + '</button>') +
        '</div></div></section>';
      var right = '<section class="npanel"><header class="npanel-head"><span class="npanel-title">' + ic('send', 16) + T('Kirim undangan WhatsApp') + '</span></header><div class="npanel-body pad-md">' +
        (st.sent ? '<div class="result is-ok">' + ic('brand-whatsapp', 20) + '<div class="stack" style="--gap:2px"><span class="t-strong">' + T('Undangan terkirim ke {p}', { p: '<span class="num" style="white-space:nowrap">' + esc(P.fmtPhone(st.sent.phone)) + '</span>' }) + '</span><span class="t-small">' + T('{n} bisa langsung dapat poin hari ini. Nama dan persetujuan dilengkapi pelanggan dari pesan WhatsApp.', { n: esc(st.sent.name.split(' ')[0]) }) + '</span></div></div>' +
            '<div class="row wrap"><button type="button" class="btn btn-primary btn-sm" data-w="open" data-id="' + st.sent.id + '">' + ic('user-check', 16) + '<span class="btn-label">' + T('Buka member') + '</span></button><button type="button" class="btn btn-secondary btn-sm" data-w="again">' + T('Kirim undangan lain') + '</button></div>'
          : '<p class="t-small sec">' + T('Untuk pelanggan yang tidak memindai QR. Kasir mengetik nomornya, pelanggan melengkapi data dari pesan WhatsApp.') + '</p>' +
            '<label class="field"><span class="field-label">' + T('Nomor WhatsApp') + ' <span class="field-req">*</span></span><span class="input' + (st.touched && !W.phoneOk(st.phone) ? ' is-invalid' : '') + '"><span class="input-suffix">+62</span><input data-w="phone" inputmode="tel" autocomplete="off" value="' + esc(st.phone) + '" aria-label="' + T('Nomor WhatsApp') + '"></span>' +
              '<span class="field-error"' + (st.touched && !W.phoneOk(st.phone) ? '' : ' hidden') + '>' + T('Nomor belum lengkap. Contoh: 813-5550-8812.') + '</span></label>' +
            '<label class="field"><span class="field-label">' + T('Nama panggilan (boleh dikosongkan)') + '</span><span class="input"><input data-w="name" value="' + esc(st.name) + '"></span></label>' +
            '<label class="check" style="align-items:flex-start"><input type="checkbox" data-w="ok"' + (st.ok ? ' checked' : '') + ' required aria-required="true"><span class="check-box" style="margin-top:1px">' + ic('check', 14) + '</span><span class="check-label t-small">' + T('Pelanggan setuju dihubungi lewat WhatsApp') + ' <span class="field-req">*</span></span></label>' +
            '<span class="t-small muted">' + T('Izin promo dipilih pelanggan sendiri saat melengkapi pendaftaran di HP-nya.') + '</span>' +
            '<button type="button" class="btn btn-primary btn-block" data-w="send"' + (valid() ? '' : ' disabled') + '>' + ic('brand-whatsapp', 18) + '<span class="btn-label">' + T('Kirim undangan WhatsApp') + '</span></button>' +
            '<span class="wa-cost-note" data-w="why">' + ic('info-circle', 14) + '<span>' + (valid() ? T('Pesan memakai template WhatsApp utility.') : T('Isi nomor dan centang persetujuan untuk mengirim.')) + '</span></span>') +
        '</div></section>';
      md.set('<div class="wa-join">' + left + right + '</div>',
        '<button type="button" class="btn btn-ghost wa-foot-left" data-w="otp">' + ic('message-2', 18) + '<span class="btn-label">' + T('Daftar pakai kode OTP') + '</span></button><button type="button" class="btn btn-secondary" data-close>' + T('Tutup') + '</button>');
    }
    function sync() { var b = md.el.querySelector('[data-w="send"]'), why = md.el.querySelector('[data-w="why"] span'); if (b) b.disabled = !valid(); if (why) why.textContent = valid() ? T('Pesan memakai template WhatsApp utility.') : T('Isi nomor dan centang persetujuan untuk mengirim.'); }
    md.el.addEventListener('input', function (e) { var k = e.target.getAttribute('data-w'); if (k === 'phone' || k === 'name') { st[k] = e.target.value; sync(); } });
    md.el.addEventListener('change', function (e) { var k = e.target.getAttribute('data-w'); if (k === 'ok') { st.ok = e.target.checked; sync(); } else if (k === 'phone' && !W.phoneOk(st.phone)) { st.touched = true; draw(); } });
    md.el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-w]'); if (!b || b.tagName === 'INPUT') return;
      var k = b.getAttribute('data-w');
      if (k === 'sim') { W.joinViaWa({ name: 'Nadia Putri', phone: '081312345678' }); draw(); renderTablet(); }
      else if (k === 'send') { if (!valid()) { st.touched = true; draw(); return; } var old = W.byContact(st.phone); if (old && !old.pending) { useMember(md, old); return; } var m = W.invite({ phone: st.phone, name: st.name }); st.sent = { id: m.id, name: m.name, phone: m.phone }; draw(); renderTablet(); P.toast(T('Undangan WhatsApp terkirim ke {p}', { p: P.fmtPhone(m.phone) }), 'brand-whatsapp'); }
      else if (k === 'again') { st = { phone: '', name: '', ok: false, touched: false, sent: null }; draw(); var i = md.el.querySelector('[data-w="phone"]'); if (i) i.focus(); }
      else if (k === 'open') { var id = b.getAttribute('data-id'); md.close(); posMember = id; posVoucher = null; posPoints = 0; renderTablet(); }
      else if (k === 'otp') { md.close(); ACT.joinOtp(); }
    });
    joinMd = { refresh: draw };
    draw();
  };

  /* the number or email already belongs to a member: open that member instead of creating a second one */
  function useMember(md, m) { md.close(); posMember = m.id; posVoucher = null; posPoints = 0; renderTablet(); P.toast(T(m.phone ? 'Nomor ini sudah terdaftar atas nama {n}.' : 'Email ini sudah terdaftar atas nama {n}.', { n: m.name }), 'user-check'); }

  /* ── Second option: join at the till with a code (phone or email) ── */
  ACT.joinOtp = function () {
    var st = { tab: 'phone', name: 'Dimas Aryo', phone: '081355508812', email: '', consent: false, pWa: false, pEm: false, step: 1, code: '' };
    var md = P.modal({ host: ts(), title: T('Daftarkan member baru'), desc: T('Member mendaftar di kasir dengan nomor HP atau email.'), width: 520 });
    function draw() {
      if (st.step === 1) {
        var ok = st.consent && st.name.trim() && (st.tab === 'phone' ? st.phone.replace(/\D/g, '').length >= 10 : /.+@.+\..+/.test(st.email));
        md.set('<div class="tabs-segmented tabs-sm" style="margin-bottom:12px"><button type="button" class="tab' + (st.tab === 'phone' ? ' is-active' : '') + '" data-jt="phone">' + ic('brand-whatsapp', 16) + T('Nomor HP') + '</button><button type="button" class="tab' + (st.tab === 'email' ? ' is-active' : '') + '" data-jt="email">' + ic('mail', 16) + T('Email') + '</button></div><div class="stack" style="--gap:12px">' +
          '<label class="field"><span class="field-label">' + T('Nama panggilan') + '</span><span class="input"><input data-j="name" value="' + esc(st.name) + '"></span></label>' +
          (st.tab === 'phone' ? '<label class="field"><span class="field-label">' + T('Nomor WhatsApp') + '</span><span class="input"><input data-j="phone" inputmode="tel" value="' + esc(st.phone) + '"></span></label>' : '<label class="field"><span class="field-label">' + T('Email') + '</span><span class="input"><input data-j="email" type="email" value="' + esc(st.email) + '" placeholder="' + T('nama@example.com') + '"></span></label>') +
          '<label class="check" style="align-items:flex-start"><input type="checkbox" data-j="consent"' + (st.consent ? ' checked' : '') + '><span class="check-box" style="margin-top:1px">' + ic('check', 14) + '</span><span class="check-label t-small">' + T('Member sudah membaca dan setuju syarat serta kebijakan privasi Kamtono (ditampilkan di layar pelanggan).') + '</span></label>' +
          '<fieldset class="pc-box"><legend class="t-small t-strong">' + T('Izin promo, dipilih pelanggan di layarnya') + '</legend>' +
            (st.tab === 'phone' ? '<label class="check" style="align-items:flex-start"><input type="checkbox" data-j="pWa"' + (st.pWa ? ' checked' : '') + '><span class="check-box" style="margin-top:1px">' + ic('check', 14) + '</span><span class="check-label t-small">' + T('Kirim promo ke WhatsApp saya') + '</span></label>'
              : '<label class="check" style="align-items:flex-start"><input type="checkbox" data-j="pEm"' + (st.pEm ? ' checked' : '') + '><span class="check-box" style="margin-top:1px">' + ic('check', 14) + '</span><span class="check-label t-small">' + T('Kirim promo ke email saya') + '</span></label>') +
            '<span class="t-small muted">' + T('Terpisah dari persetujuan syarat. Boleh tidak dicentang.') + '</span></fieldset></div>',
          '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="jgo"' + (ok ? '' : ' disabled') + '>' + ic(st.tab === 'phone' ? 'brand-whatsapp' : 'mail', 18) + '<span class="btn-label">' + (st.tab === 'phone' ? T('Kirim kode ke WhatsApp member') : T('Kirim kode ke email member')) + '</span></button>');
        md.el.querySelector('#jgo').onclick = function () { var old = W.byContact(st.tab === 'phone' ? st.phone : st.email); if (old) { useMember(md, old); return; } st.step = 2; draw(); };
      } else {
        md.set('<p class="sec">' + (st.tab === 'phone' ? T('Kode 6 angka terkirim ke WhatsApp {to}. Minta member membacakan kodenya.', { to: P.fmtPhone(st.phone) }) : T('Kode 6 angka terkirim ke {to}. Minta member membacakan kodenya.', { to: esc(st.email) })) + '</p>' +
          '<label class="field mt-12"><span class="field-label">' + T('Kode dari member') + '</span><span class="input input-lg"><input data-j="code" inputmode="numeric" maxlength="6" value="' + esc(st.code) + '" placeholder="······" style="font-size:20px;letter-spacing:.2em"></span><span class="field-hint">' + T('Demo: kodenya 482913.') + '</span></label>',
          '<button type="button" class="btn btn-secondary" id="jback">' + T('Kembali') + '</button><button type="button" class="btn btn-primary" id="jdo"' + (st.code.length === 6 ? '' : ' disabled') + '>' + ic('user-check', 18) + '<span class="btn-label">' + T('Daftarkan') + '</span></button>');
        md.el.querySelector('#jback').onclick = function () { st.step = 1; draw(); };
        md.el.querySelector('#jdo').onclick = function () {
          var id = 'm-k-' + Date.now().toString(36), now = Date.now();
          var nm = W.v7({ id: id, name: st.name.trim(), phone: st.tab === 'phone' ? W.digits(st.phone) : '', email: st.tab === 'email' ? st.email.trim() : '', spend: 0, points: 0, stamps: 0, visits: 0, joined: now, last: now, promoWa: false, promoEmail: false, bday: '', no: '2611-' + String(3000 + Math.floor(Math.random() * 6000)), wallet: '' }, { k: 'invite', at: now, oi: 0, by: 'Ayu Kartika' });
          P.S.members.unshift(nm);
          if (st.tab === 'phone' && st.pWa) P.consentSet(nm, 'wa', true, 'join');
          if (st.tab === 'email' && st.pEm) P.consentSet(nm, 'email', true, 'join');
          P.S.vouchers.unshift(W.welcomeVoucher(id, now));
          P.S.log.unshift({ id: P.uid('l'), kind: 'join', memberId: id, at: now, by: 'Kasir: Ayu', outlet: 'Cempaka' });
          P.save(); md.close(); posMember = id; posVoucher = null; posPoints = 0; renderTablet(); P.toast(T.text('{n} terdaftar sebagai member Silver', { n: st.name.trim() }));
        };
      }
    }
    md.el.addEventListener('click', function (e) { var t = e.target.closest('[data-jt]'); if (t) { st.tab = t.dataset.jt; draw(); } });
    md.el.addEventListener('input', function (e) { var k = e.target.dataset.j; if (!k) return; if (k === 'consent' || k === 'pWa' || k === 'pEm') return; st[k] = k === 'code' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value; var b = md.el.querySelector('#jgo') || md.el.querySelector('#jdo'); if (b) b.disabled = st.step === 1 ? !(st.consent && st.name.trim() && (st.tab === 'phone' ? st.phone.replace(/\D/g, '').length >= 10 : /.+@.+\..+/.test(st.email))) : st.code.length !== 6; });
    md.el.addEventListener('change', function (e) { var k = e.target.dataset.j; if (k === 'consent') { st.consent = e.target.checked; draw(); } else if (k === 'pWa' || k === 'pEm') st[k] = e.target.checked; });
    draw();
  };

  /* ── Check-in pop-up ── */
  function popCheckin(c) {
    var m = P.member(c.memberId), el = ts(); if (!m || !el) return;
    var old = el.querySelector('.checkin-pop'); if (old) old.remove();
    var vs = P.memberVouchers(m.id).length;
    var d = document.createElement('div'); d.className = 'checkin-pop'; d.setAttribute('role', 'alert');
    d.innerHTML = '<div class="row between">' + (c.via === 'wa' ? '<span class="tag tag-wa">' + ic('brand-whatsapp', 14) + T('Daftar via WhatsApp') + '</span>' : '<span class="tag tag-success">' + ic('map-pin', 14) + T('Check-in baru') + '</span>') + '<span class="t-small muted">' + P.ago(c.at) + '</span></div>' +
      '<div class="row" style="--gap:12px">' + P.avatar(m, 44, 'ring') + '<div class="stack grow" style="--gap:2px"><span class="t-h3">' + esc(m.name.split(' ')[0]) + ' · ' + esc(P.tierOf(m).name) + '</span><span class="t-small sec num">' + T('{n} poin', { n: P.num(m.points) }) + ' · ' + T('{n} voucher aktif', { n: vs }) + (c.isNew ? ' · ' + T('member baru') : '') + '</span></div></div>' +
      '<div class="row"><button type="button" class="btn btn-primary btn-sm grow" data-act="openCi" data-id="' + m.id + '">' + T('Buka member') + '</button><button type="button" class="btn btn-ghost btn-sm" data-act="closeCi">' + T('Nanti') + '</button></div>';
    el.appendChild(d); c.seen = true; P.save();
  }
  ACT.openCi = function (el) { var p = ts().querySelector('.checkin-pop'); if (p) p.remove(); posMember = el.dataset.id; posVoucher = null; posPoints = 0; renderTablet(); };
  ACT.closeCi = function () { var p = ts().querySelector('.checkin-pop'); if (p) p.remove(); };
  function simulateCheckin(mid) { var c = { id: P.uid('c'), memberId: mid || 'm-rina', at: Date.now(), seen: false }; P.S.checkins.unshift(c); P.save(); renderTablet(); popCheckin(c); }
  function checkUnseen() { var c = P.S.checkins.filter(function (x) { return !x.seen && Date.now() - x.at < 30 * P.MIN; })[0]; if (c) { renderTablet(); popCheckin(c); return true; } return false; }

  /* ── POS flow (generic POS, not a copy of any vendor UI) ── */
  function posApp() {
    if (!P.BRAND.cats.some(function (c) { return c[0] === posCat; })) posCat = P.BRAND.cats[0][0];
    var items = P.MENU.filter(function (x) { return x.cat === posCat; });
    var m = posMember ? P.member(posMember) : null, tot = posTotals();
    return '<div class="pos-banner">' + ic('info-circle', 16) + '<span>' + T('Contoh alur di POS yang terhubung. Tampilan POS ini ilustrasi, bukan tampilan aplikasi POS mana pun.') + '</span></div>' +
      '<div class="pos"><section class="pos-menu"><div class="tabs-segmented tabs-sm">' + P.BRAND.cats.map(function (c) { return '<button type="button" class="tab' + (posCat === c[0] ? ' is-active' : '') + '" data-act="posCat" data-v="' + c[0] + '">' + T(c[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="pos-grid">' + items.map(function (it) { return '<button type="button" class="pos-item" data-act="posAdd" data-id="' + it.id + '">' + P.prodThumb(it) + '<span class="t-strong pos-name">' + T(it.name) + '</span><span class="sec num pos-price">' + P.rp(it.price) + '</span></button>'; }).join('') + '</div></section>' +
      '<aside class="pos-order"><div class="pos-order-body"><div class="row between"><span class="t-h3">' + T('Pesanan') + ' <span class="num">C-00' + posReceipt + '</span></span><span class="t-small sec">Ayu · ' + esc(P.ol('Cempaka')) + '</span></div>' +
      (m ? '<div class="pos-member is-set">' + P.avatar(m, 36) + '<div class="stack grow" style="--gap:2px"><span class="row" style="--gap:6px"><span class="t-strong ellip">' + esc(m.name) + '</span>' + P.tierTag(P.tierOf(m), true) + '</span><span class="t-small sec num">' + T('{n} poin', { n: P.num(m.points) }) + ' · ' + T('{n} voucher', { n: P.memberVouchers(m.id).length }) + '</span><span class="t-small muted">' + T('Tier tampil sebagai tag pelanggan di POS') + '</span></div><button type="button" class="icon-btn icon-btn-sm" data-act="posUnset" aria-label="' + T('Lepas member') + '">' + ic('x', 16) + '</button></div>' +
        '<div class="row"><button type="button" class="btn btn-secondary btn-sm grow" data-act="posVoucher">' + ic('ticket', 16) + '<span class="btn-label">' + (posVoucher ? T('Voucher dipasang') : T('Voucher member')) + '</span></button><button type="button" class="btn btn-secondary btn-sm grow" data-act="posPts">' + ic('coins', 16) + '<span class="btn-label">' + (posPoints ? T('{n} poin dipakai', { n: posPoints }) : T('Pakai poin')) + '</span></button></div>'
        : '<button type="button" class="pos-member" data-act="posFind">' + ic('user-plus', 20) + '<span class="stack grow" style="--gap:2px;text-align:left"><span class="t-strong">' + T('Tambah member') + '</span><span class="t-small sec">' + T('Cari atau tambah pelanggan dengan nomor HP atau email') + '</span></span>' + ic('chevron-right', 16) + '</button>') +
      (cart.length ? cart.map(function (c) { var it = P.MENU.filter(function (x) { return x.id === c.id; })[0]; return '<div class="pos-line">' + P.prodThumb(it) + '<span class="grow stack" style="--gap:0;min-width:0"><span class="t-strong ellip">' + T(it.name) + '</span><span class="t-small sec num">' + P.rp(it.price) + '</span></span><span class="stepper"><button type="button" data-act="posQty" data-id="' + c.id + '" data-d="-1" aria-label="' + T('Kurangi') + '">' + ic('minus', 14) + '</button><span class="stepper-value num">' + c.qty + '</span><button type="button" data-act="posQty" data-id="' + c.id + '" data-d="1" aria-label="' + T('Tambah') + '">' + ic('plus', 14) + '</button></span></div>'; }).join('')
        : '<p class="t-small sec center" style="padding:24px 0">' + T('Pilih menu di kiri.') + '</p>') + '</div>' +
      '<div class="pos-foot"><div class="pos-sum t-small"><span class="sec">' + T('Subtotal') + '</span><span class="num">' + P.rp(tot.sub) + '</span></div>' +
      (tot.vcut ? '<div class="pos-sum t-small"><span class="sec">' + T('Voucher') + '</span><span class="num c-success">' + P.rp(-tot.vcut) + '</span></div>' : '') +
      (tot.pcut ? '<div class="pos-sum t-small"><span class="sec">' + T('Bayar pakai poin') + '</span><span class="num c-success">' + P.rp(-tot.pcut) + '</span></div>' : '') +
      '<div class="pos-sum"><span class="t-strong">' + T('Total') + '</span><span class="num pos-total">' + P.rp(tot.total) + '</span></div>' +
      (m ? '<div class="pos-sum t-small"><span class="sec">' + T('Poin didapat') + '</span><span class="num c-brand">' + T('{n} poin', { n: '+' + P.earnFor(tot.total, m) }) + ' · ' + T('{n} stempel', { n: '+' + tot.cups }) + '</span></div>' : '') +
      '<p class="pos-help">' + ic('info-circle', 14) + '<span>' + T('Poin dan stempel masuk otomatis setelah bayar. Voucher dicek saat bayar.') + '</span></p>' +
      '<button type="button" class="btn btn-primary btn-block" style="height:48px" data-act="posPay"' + (cart.length ? '' : ' disabled') + '>' + T('Bayar {rp}', { rp: P.rp(tot.total) }) + '</button></div></aside></div>';
  }
  function posTotals() {
    var sub = 0, cups = 0, maxFroyo = 0;
    cart.forEach(function (c) { var it = P.MENU.filter(function (x) { return x.id === c.id; })[0]; sub += it.price * c.qty; if (it.cup) { cups += c.qty; maxFroyo = Math.max(maxFroyo, it.price); } });
    var vcut = 0; if (posVoucher) { var v = P.S.vouchers.filter(function (x) { return x.id === posVoucher; })[0]; if (v) vcut = v.kind === 'pct' ? Math.round(maxFroyo * v.value / 100) : Math.min(v.value, sub); }
    var after = Math.max(0, sub - vcut);
    if (posPoints) posPoints = Math.min(posPoints, P.payLimit(P.member(posMember), after).max); /* the order can shrink after points were added */
    var pcut = posPoints * P.S.rules.pointValue;
    return { sub: sub, cups: cups, vcut: vcut, pcut: pcut, total: Math.max(0, after - pcut) };
  }
  ACT.posCat = function (el) { posCat = el.dataset.v; renderTablet(); };
  ACT.posAdd = function (el) { var c = cart.filter(function (x) { return x.id === el.dataset.id; })[0]; if (c) c.qty++; else cart.push({ id: el.dataset.id, qty: 1 }); renderTablet(); };
  ACT.posQty = function (el) { var c = cart.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!c) return; c.qty += +el.dataset.d; if (c.qty <= 0) cart = cart.filter(function (x) { return x !== c; }); renderTablet(); };
  ACT.posUnset = function () { posMember = null; posVoucher = null; posPoints = 0; renderTablet(); };
  ACT.posFind = function () {
    var md = P.modal({ host: ts(), title: T('Tambah member ke pesanan'), desc: T('Cari pelanggan dengan nomor HP atau email. Belum terdaftar? Tambahkan di sini, datanya masuk ke Providea Loyalty lewat koneksi POS.'), width: 520 }), lastQ = '', agree = false;
    function draw(qs) {
      lastQ = (qs || '').trim(); var qq = lastQ.toLowerCase().replace(/[\s-]/g, ''), qn = /^\+?62\d/.test(qq) ? W.digits(qq) : qq;
      var list = qq ? P.S.members.filter(function (m) { return (m.phone || '').indexOf(qn) >= 0 || m.name.toLowerCase().replace(/\s/g, '').indexOf(qq) >= 0 || (m.email || '').indexOf(qq) >= 0; }) : P.S.checkins.slice(0, 4).map(function (c) { return P.member(c.memberId); }).filter(Boolean);
      md.body.querySelector('#plist').innerHTML = '<div class="steps-group" style="padding-left:0">' + (qq ? T('Hasil cari') : T('Check-in terbaru')) + '</div>' + (list.length ? list.map(function (m) { return '<button type="button" class="k-row" data-mid="' + m.id + '">' + P.avatar(m, 32) + '<span class="k-row-main"><span class="row" style="--gap:6px"><span class="t-strong ellip">' + esc(m.name) + '</span>' + P.tierTag(P.tierOf(m), true) + '</span><span class="t-small sec num">' + (P.maskPhone(m.phone) || esc(m.email)) + '</span></span></button>'; }).join('') : '<p class="t-small sec">' + T('Tidak ada hasil.') + '</p>') +
        (qq && !list.length ? (W.phoneOk(lastQ) || P.emailOk(lastQ) ? '<label class="check mt-8" style="align-items:flex-start"><input type="checkbox" data-pok' + (agree ? ' checked' : '') + '><span class="check-box" style="margin-top:1px">' + ic('check', 14) + '</span><span class="check-label t-small">' + T(W.phoneOk(lastQ) ? 'Pelanggan setuju dihubungi lewat WhatsApp' : 'Pelanggan setuju dihubungi lewat email') + '</span></label><button type="button" class="btn btn-secondary btn-sm mt-8" data-padd>' + ic('user-plus', 16) + '<span class="btn-label">' + T('Tambah pelanggan baru: {q}', { q: esc(lastQ) }) + '</span></button><p class="t-small muted mt-8">' + T('Kalau setuju, undangan terkirim untuk melengkapi nama dan izin promo. Kalau tidak, pelanggan tetap tersimpan dan tidak dikirimi pesan.') + '</p>' : '<p class="t-small muted">' + T('Ketik nomor HP atau email lengkap untuk menambah pelanggan baru.') + '</p>') : '');
    }
    md.set('<div class="row"><span class="input grow"><span class="input-icon">' + ic('search', 18) + '</span><input id="pq" placeholder="' + T('Nomor HP, email, atau nama') + '" autofocus></span><button type="button" class="btn btn-secondary" id="pscan">' + ic('scan', 18) + '<span class="btn-label">' + T('Pindai') + '</span></button></div><div id="plist" class="mt-12 stack" style="--gap:2px"></div>');
    draw('');
    md.el.querySelector('#pq').oninput = function (e) { draw(e.target.value); };
    md.el.addEventListener('change', function (e) { if (e.target.matches('[data-pok]')) agree = e.target.checked; });
    md.el.querySelector('#pscan').onclick = function () { md.close(); ACT.scan(null, null, true); };
    md.el.addEventListener('click', function (e) {
      var r = e.target.closest('[data-mid]'); if (r) { posMember = r.dataset.mid; posVoucher = null; posPoints = 0; md.close(); renderTablet(); return; }
      if (!e.target.closest('[data-padd]')) return;
      var m = W.invite(W.phoneOk(lastQ) ? { phone: lastQ, ok: agree } : { email: lastQ, name: lastQ.split('@')[0], ok: agree });
      posMember = m.id; posVoucher = null; posPoints = 0; md.close(); renderTablet(); P.toast(T.text(agree ? '{n} ditambahkan, undangan terkirim' : '{n} ditambahkan dari POS', { n: m.phone ? P.fmtPhone(m.phone) : m.email }), 'user-plus');
    });
  };
  ACT.posVoucher = function () {
    var m = P.member(posMember), vs = P.memberVouchers(m.id);
    var md = P.modal({ host: ts(), title: T('Voucher member'), desc: esc(m.name), width: 480,
      body: '<div class="stack" style="--gap:8px">' + (vs.length ? vs.map(function (v) { return '<button type="button" class="vrow" data-vid="' + v.id + '" style="text-align:left' + (posVoucher === v.id ? ';border-color:var(--action-primary)' : '') + '"><span class="vchip-ic">' + ic(vIcon(v), 20) + '</span><span class="vchip-main"><span class="t-strong">' + esc(T(v.title)) + '</span><span class="t-small sec">' + T('s.d. {d}', { d: P.fdate(v.exp, true) }) + '</span></span>' + (posVoucher === v.id ? ic('circle-check', 20) : '') + '</button>'; }).join('') : '<p class="sec">' + T('Tidak ada voucher aktif.') + '</p>') + '</div><p class="field-hint mt-12">' + T('Voucher ditandai terpakai setelah pembayaran selesai.') + '</p>',
      foot: (posVoucher ? '<button type="button" class="btn btn-ghost" id="vrm">' + T('Lepas voucher') + '</button>' : '') + '<button type="button" class="btn btn-secondary" data-close>' + T('Tutup') + '</button>' });
    md.el.addEventListener('click', function (e) { var r = e.target.closest('[data-vid]'); if (r) { posVoucher = r.dataset.vid; md.close(); renderTablet(); } if (e.target.closest('#vrm')) { posVoucher = null; md.close(); renderTablet(); } });
  };
  ACT.posPts = function () {
    var m = P.member(posMember), R = P.S.rules, t0 = posTotals(), L = P.payLimit(m, t0.sub - t0.vcut), use = posPoints || Math.max(L.min, Math.min(L.max, 40));
    var md = P.modal({ host: ts(), title: T('Bayar pakai poin'), desc: esc(m.name) + ' · ' + T('{n} poin', { n: P.num(m.points) }), width: 460 });
    function draw() {
      if (!L.max) { md.set('<p class="sec">' + T('Minimal {n} poin untuk bayar, dan paling banyak {p}% dari belanja. Saldo atau pesanan ini belum cukup.', { n: L.min, p: L.cap }) + '</p>', '<button type="button" class="btn btn-secondary" data-close>' + T('Tutup') + '</button>'); return; }
      md.set('<input type="range" id="pp" min="' + L.min + '" max="' + L.max + '" value="' + use + '" style="width:100%" aria-label="' + T('Poin yang dipakai') + '"><div class="row between mt-8"><span class="t-h3 num">' + T('{n} poin', { n: use }) + '</span><span class="num c-success">' + P.rp(-use * R.pointValue) + '</span></div><p class="field-hint mt-8">' + T('1 poin = {rp}. Maksimal {n} poin untuk pesanan ini.', { rp: P.rp(R.pointValue), n: L.max }) + '</p>',
        (posPoints ? '<button type="button" class="btn btn-ghost" id="pprm">' + T('Lepas poin') + '</button>' : '') + '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="ppgo">' + T('Pakai') + '</button>');
      md.el.querySelector('#pp').oninput = function (e) { use = +e.target.value; draw(); md.el.querySelector('#pp').focus(); };
      md.el.querySelector('#ppgo').onclick = function () { posPoints = use; md.close(); renderTablet(); };
      if (posPoints) md.el.querySelector('#pprm').onclick = function () { posPoints = 0; md.close(); renderTablet(); };
    }
    draw();
  };
  ACT.posPay = function () {
    var tot = posTotals(), method = 'qris';
    var md = P.modal({ host: ts(), title: T('Bayar {rp}', { rp: P.rp(tot.total) }), width: 520 });
    function draw() {
      var pv = posVoucher ? P.S.vouchers.filter(function (x) { return x.id === posVoucher; })[0] : null, pvOk = pv && !pv.used && pv.exp > Date.now();
      md.set('<div class="radio-cards" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + [['cash', 'Tunai', 'cash'], ['qris', 'QRIS', 'qrcode'], ['card', 'Kartu debit', 'credit-card']].map(function (x) { return '<button type="button" class="radio-card' + (method === x[0] ? ' is-on' : '') + '" data-pm="' + x[0] + '"><span class="radio-dot"></span><span class="stack" style="--gap:4px">' + ic(x[2], 20) + '<span class="t-strong">' + T(x[1]) + '</span></span></button>'; }).join('') + '</div>' +
        (pv ? '<div class="result ' + (pvOk ? 'is-ok' : 'is-bad') + ' mt-12">' + ic(pvOk ? 'circle-check' : 'circle-x', 18) + '<span class="t-small">' + (pvOk ? T('Voucher {c} dicek saat bayar: sah, sekali pakai.', { c: '<span class="num">' + esc(P.vcode(pv.code)) + '</span>' }) : T('Voucher {c} tidak bisa dipakai lagi.', { c: '<span class="num">' + esc(P.vcode(pv.code)) + '</span>' })) + '</span></div>' : ''),
        '<button type="button" class="btn btn-secondary" data-close>' + T('Batal') + '</button><button type="button" class="btn btn-primary" id="paygo">' + ic('check', 18) + '<span class="btn-label">' + T('Pembayaran diterima') + '</span></button>');
      md.el.querySelector('#paygo').onclick = finish;
    }
    function finish() {
      var m = posMember ? P.member(posMember) : null, rec = 'C-00' + posReceipt, r = null, v = null;
      if (m) {
        if (posVoucher) { v = P.S.vouchers.filter(function (x) { return x.id === posVoucher; })[0]; v.used = { at: Date.now(), by: 'Ayu', outlet: 'Cempaka', ref: rec }; P.S.log.unshift({ id: P.uid('l'), kind: 'voucher', memberId: m.id, at: Date.now() - 2, title: v.title, by: 'Ayu', outlet: 'Cempaka', ref: rec, vid: v.id }); }
        if (posPoints) { m.points -= posPoints; P.S.log.unshift({ id: P.uid('l'), kind: 'pay', memberId: m.id, at: Date.now() - 1, points: -posPoints, amount: tot.pcut, by: 'Ayu', outlet: 'Cempaka', ref: rec }); }
        r = P.recordSale(m, tot.total, tot.cups, { receipt: rec, channel: 'pos', gross: tot.sub, vch: posVoucher || '', paidPoints: posPoints });
      }
      P.S.receiptNo = Math.max(P.S.receiptNo, posReceipt); P.save();
      var lines = cart.map(function (c) { var it = P.MENU.filter(function (x) { return x.id === c.id; })[0]; return '<div class="rline"><span>' + c.qty + '× ' + T(it.name) + '</span><span class="num">' + P.rp(it.price * c.qty) + '</span></div>'; }).join('');
      md.set('<div class="receipt"><div class="center"><span class="receipt-brand">' + P.sjLogo(22) + '<b>' + esc(P.BRAND.name) + '</b></span><br><span>' + T('Outlet Cempaka') + ' · ' + rec + '</span><br><span>' + P.fdate(Date.now()) + ' ' + P.ftime(Date.now()) + '</span></div><div class="rdash"></div>' + lines + '<div class="rdash"></div>' +
        '<div class="rline"><span>' + T('Subtotal') + '</span><span class="num">' + P.rp(tot.sub) + '</span></div>' + (tot.vcut ? '<div class="rline"><span>' + T('Voucher') + '</span><span class="num">' + P.rp(-tot.vcut) + '</span></div>' : '') + (tot.pcut ? '<div class="rline"><span>' + T('Poin') + '</span><span class="num">' + P.rp(-tot.pcut) + '</span></div>' : '') +
        '<div class="rline"><b>' + T('Total') + '</b><b class="num">' + P.rp(tot.total) + '</b></div>' +
        (m ? '<div class="loyal"><b>' + esc(m.name) + ' · ' + esc(P.tierOf(m).name) + '</b><span class="num">' + T('{n} poin', { n: '+' + r.points }) + ' · ' + T('saldo {n} poin', { n: P.num(m.points) }) + '</span><span class="num">' + T('Stempel {a}/{b}', { a: m.stamps, b: P.S.rules.stampGoal }) + '</span>' + (r.tierUp ? '<span>' + T('Naik ke {t}', { t: esc(r.tierUp.name) }) + '</span>' : '') + '</div>' : '') + '</div>' +
        (m ? '<p class="t-small sec center mt-12">' + T('Poin, stempel, dan voucher terkirim ke Providea Loyalty lewat koneksi POS.') + '</p>' : ''),
        '<button type="button" class="btn btn-primary" data-close>' + T('Pesanan baru') + '</button>');
      cart = []; posMember = null; posVoucher = null; posPoints = 0; posReceipt = P.S.receiptNo + 1; renderTablet();
    }
    md.el.addEventListener('click', function (e) { var b = e.target.closest('[data-pm]'); if (b) { method = b.dataset.pm; draw(); } });
    draw();
  };

  /* ── misc actions ── */
  ACT.demo = function (el) {
    var k = el.dataset.k;
    if (k === 'checkin') { simulateCheckin('m-rina'); return; }
    if (k === 'join') { ACT.join(); return; }
    if (k === 'find') { ACT.posFind(); var i = document.getElementById('pq'); if (i) { i.value = '0812-8830'; i.oninput({ target: i }); } return; }
    if (!cart.length) cart = [{ id: 'p2', qty: 1 }, { id: 't2', qty: 1 }];
    if (!posMember) posMember = 'm-rina';
    renderTablet();
    if (k === 'voucher') ACT.posVoucher(); else if (k === 'points') ACT.posPts(); else if (k === 'pay') ACT.posPay();
  };

  P.onLang = render;
  P.onBrand = function () {
    cart = []; posMember = null; posVoucher = null; posPoints = 0; posCat = P.BRAND.cats[0][0]; joinMd = null;
    document.querySelectorAll('.overlay').forEach(function (o) { o.remove(); });
    render();
  };
  P.onSync = function () { if (joinMd) { joinMd.refresh(); renderTablet(); return; } if (document.querySelector('.overlay')) return; renderTablet(); checkUnseen(); };
  render();
  setTimeout(function () {
    if (checkUnseen()) return;
    var shown = false; try { shown = sessionStorage.getItem('pl-ci-demo') === '1'; sessionStorage.setItem('pl-ci-demo', '1'); } catch (e) {}
    if (!shown) simulateCheckin('m-rina');
  }, 1400);
})();
