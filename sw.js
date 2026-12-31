/* sw.js — Cache aset saja agar aplikasi terbuka cepat dan tetap bisa dibuka saat sinyal hilang.
 * Data dari server (script.google.com) TIDAK pernah disimpan di sini.
 * Setiap kali mengunggah versi baru, naikkan angka VERSI. */
var VERSI = 'ssb-1.4.0';
var INTI = ['./', 'index.html', 'app.html', 'manifest.json',
  'css/gaya.css', 'css/app.css', 'css/hp.css', 'css/landing.css', 'css/tambahan.css', 'css/gelap.css',
  'js/config.js', 'js/ikon.js', 'js/inti.js', 'js/tema.js', 'js/ui.js', 'js/cs.js', 'js/cek.js', 'js/landing.js', 'js/dokumen.js', 'js/app.js', 'js/hp.js', 'js/pamflet.js',
  'js/hal-beranda.js', 'js/hal-data.js', 'js/hal-jadwal.js', 'js/hal-akademi.js', 'js/hal-rapor.js', 'js/hal-jurnal.js',
  'js/hal-tagihan.js', 'js/hal-kas.js', 'js/hal-atlet.js', 'js/hal-berkasku.js', 'js/hal-lembaga.js', 'js/hal-pembinaan.js', 'js/hal-laporan.js', 'js/hal-notif.js', 'js/hal-studio.js', 'js/hal-atur.js', 'js/ai-setup.js',
  'font/caladea-400.woff2', 'font/caladea-700.woff2', 'font/caladea-400i.woff2',
  'img/logo.webp', 'img/favicon.png', 'img/hero.svg', 'img/hero-2.svg', 'img/hero-3.svg', 'img/hero-4.svg', 'img/tentang.svg', 'vendor/jsqr.js'];

self.addEventListener('install', function (e) {
  /* allSettled: satu berkas gagal tidak membatalkan pemasangan */
  e.waitUntil(caches.open(VERSI).then(function (c) { return Promise.allSettled(INTI.map(function (u) { return c.add(new Request(u, { cache: 'reload' })); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { return n !== VERSI && n.indexOf('ssb-') === 0 ? caches.delete(n) : null; })); }).then(function () { return self.clients.claim(); }));
});
function simpan(req, res) { if (res && res.ok && res.type === 'basic') { var s = res.clone(); caches.open(VERSI).then(function (c) { c.put(req, s); }); } return res; }
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;            // API GAS, Google, dan Drive langsung ke jaringan
  if (r.mode === 'navigate' || /\/js\/config\.js$/.test(u.pathname)) {        // halaman & alamat server: jaringan dulu
    e.respondWith(fetch(r).then(function (x) { return simpan(r, x); }).catch(function () { return caches.match(r, { ignoreSearch: true }).then(function (x) { return x || caches.match(/app\.html/.test(u.pathname) ? 'app.html' : 'index.html'); }); }));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (ada) {  // aset: cache dulu, segarkan di latar
    var net = fetch(r).then(function (x) { return simpan(r, x); }); if (ada) { net.catch(function () { }); return ada; } return net;
  }));
});
