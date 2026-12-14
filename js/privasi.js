/* Providea Loyalty demo · privacy notice for the email sign-in and the access request (privasi.html). Plain and short: what is stored, why,
   how long, where, and how to ask for deletion. Keep it in step with providea/workers/loyalty-invite (what the Worker stores). */
(function () {
  'use strict';
  var P = PL, T = P.T;
  P.setView('site');
  var app = document.getElementById('app');
  var MAIL = 'hello@providea.com.au';
  var preview = !(window.PL_CONFIG && window.PL_CONFIG.INVITE_API);
  var SECTIONS = [
    ['database', 'Yang kami simpan', ['Email yang kamu isi.', 'Kalau kamu meminta akses untuk brand: nama, nama brand, jumlah outlet, POS yang dipakai, dan pesanmu.', 'Waktu kamu mengirim form dan halaman tempat form itu diisi.', 'Persetujuanmu: centang dan kalimat persetujuan yang kamu lihat.', 'Bahasa halaman yang kamu pakai.']],
    ['target-arrow', 'Untuk apa', ['Mengirim link masuk ke demo, atau tanda terima permintaan akses.', 'Mengirim salinan permintaanmu ke tim kami di hello@providea.com.au.', 'Menghubungi kamu soal Providea Loyalty, misalnya untuk menjawab pertanyaan atau menawarkan demo bersama tim.', 'Kami tidak menjual email kamu dan tidak membagikannya ke pihak lain untuk promosi.']],
    ['eye-off', 'Yang tidak kami simpan', ['Alamat IP hanya dipakai untuk membatasi jumlah permintaan. Hitungannya memakai hash alamat itu, yang tidak bisa dibaca kembali, dan hilang setelah 1 menit.', 'Klik di demo (member, penjualan, voucher) hanya tersimpan di browser kamu dan tidak dikirim ke kami.', 'Sesi masuk tersimpan di browser ini paling lama 7 hari, atau sampai kamu keluar.']],
    ['clock', 'Berapa lama', ['Link masuk dan akses demo berlaku 7 hari.', 'Setelah kamu masuk, kami menyimpan kode acak dari emailmu selama 7 hari supaya kamu bisa masuk lagi tanpa link baru. Kode itu tidak bisa dibaca kembali menjadi email.', 'Data permintaan kami simpan selama demo ini berjalan, kecuali kamu meminta penghapusan lebih dulu.']],
    ['world', 'Di mana datanya', ['Data permintaan tersimpan sebagai email di kotak email hello@providea.com.au di Hostinger.', 'Email dikirim atas nama hello@providea.com.au lewat Resend, layanan pengiriman email. Resend menyimpan isi email yang dikirim selama 30 hari, lalu menghapusnya.', 'Cloudflare Workers meneruskan form ke Resend dan tidak menyimpan isinya.']]
  ];
  if (!window.ICONS['target-arrow']) window.ICONS['target-arrow'] = '<path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M12 7a5 5 0 1 0 5 5"/><path d="M13 3.055a9 9 0 1 0 7.941 7.945"/><path d="M15 6v3h3l3 -3h-3v-3l-3 3"/><path d="M15 9l-3 3"/>';
  if (!window.ICONS['eye-off']) window.ICONS['eye-off'] = '<path d="M10.585 10.587a2 2 0 0 0 2.829 2.828"/><path d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87"/><path d="M3 3l18 18"/>';

  function render() {
    document.title = T('Privasi') + ' · Providea Loyalty';
    var del = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(T('Hapus data demo')) + '&body=' + encodeURIComponent(T('Tolong hapus data demo Providea Loyalty untuk alamat email ini.'));
    app.innerHTML = '<article class="pv">' +
      '<a class="back-link" href="demo/masuk.html">' + ic('chevron-left', 16) + T('Kembali ke halaman masuk') + '</a>' +
      '<h1 class="pv-title">' + T('Privasi di demo Providea Loyalty') + '</h1>' +
      '<p class="pv-lead">' + T('Halaman ini menjelaskan data yang kami simpan saat kamu masuk ke demo lewat link email atau meminta akses untuk brand kamu, dan cara memintanya dihapus.') + '</p>' +
      '<p class="t-small sec">' + T('Diperbarui 6 Desember 2026') + '</p>' +
      (preview ? '<p class="demo-note">' + ic('info-circle', 16) + '<span>' + T('Saat ini demo berjalan dalam mode pratinjau: email belum benar-benar dikirim dan tidak ada data yang keluar dari browser kamu.') + '</span></p>' : '') +
      '<div class="pv-grid">' + SECTIONS.map(function (s) {
        return '<section class="npanel pv-sec"><div class="npanel-head"><h2 class="npanel-title">' + ic(s[0], 16) + T(s[1]) + '</h2></div><div class="npanel-body"><ul class="pv-list">' +
          s[2].map(function (x) { return '<li>' + T(x) + '</li>'; }).join('') + '</ul></div></section>';
      }).join('') +
      '<section class="npanel pv-sec pv-del" id="hapus"><div class="npanel-head"><h2 class="npanel-title">' + ic('trash', 16) + T('Minta data dihapus') + '</h2></div><div class="npanel-body">' +
        '<p class="sec">' + T('Tulis ke {m} dari alamat email yang sama, dengan subjek "Hapus data demo". Kami menghapus datanya dan mengabari kamu lewat email.', { m: '<a href="mailto:' + MAIL + '">' + MAIL + '</a>' }) + '</p>' +
        '<a class="btn btn-secondary" href="' + del + '">' + ic('mail', 18) + '<span class="btn-label">' + T('Tulis email penghapusan') + '</span></a></div></section>' +
      '</div></article>' + P.footer();
  }
  P.onLang = render;
  render();
})();
