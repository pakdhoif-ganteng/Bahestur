/* cek.js — Cek keaslian untuk umum: nama atlet, NIA, serial kartu, rapor, kwitansi, laporan, dan surat. Tanpa login. */
(function (W, D) {
  'use strict';
  var CC = W.CC, U = CC.U, esc = U.esc, ic = U.ic, qs = U.qs, Cek = CC.Cek = {};
  Cek.html = function (nilai) {
    return '<div class="cek-k" data-cek><form novalidate><label class="sr" for="cek-kode">Nama lengkap, NIA, atau serial dokumen</label><input class="inp" id="cek-kode" name="kode" value="' + esc(nilai || '') + '" placeholder="Nama lengkap, NIA, atau serial dokumen" maxlength="160" autocomplete="off" spellcheck="false"><button class="btn">' + ic('search') + 'Periksa</button><button type="button" class="btn garis" data-pindai>' + ic('qr_code_scanner') + 'Pindai QR</button></form>' +
      '<div data-kamera hidden></div><p class="redup-t">Contoh serial: KTA-7K3M-9QXP (kartu), SRT-… (surat), LAP-… (laporan), KW-2026-000001.… (kwitansi), atau kode 12 karakter di rapor.</p><div data-hasil aria-live="polite"></div></div>';
  };
  Cek.hasil = function (d) {
    if (!d.asli) return '<div class="hasil-cek palsu"><div class="kpl">' + ic('cancel') + '<span><b>Tidak ditemukan</b><small>' + esc(d.pesan) + '</small></span></div></div>';
    return '<div class="hasil-cek asli"><div class="kpl">' + ic('verified') + '<span><b>Asli dan terdaftar</b><small>' + esc(d.jenis) + '</small></span></div><dl>' + d.isi.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>' + (d.peringatan ? '<div class="catatan peringatan">' + ic('warning') + esc(d.peringatan) + '</div>' : '') + (d.catatan ? '<p class="redup-t">' + esc(d.catatan) + '</p>' : '') + '</div>';
  };
  function henti(k) { k.hidden = true; if (k._alir) { k._alir.getTracks().forEach(function (t) { t.stop(); }); k._alir = null; } k.innerHTML = ''; }
  function baca(sumber, w, h) { var s = Math.min(1, 900 / w), c = D.createElement('canvas'), x; c.width = Math.round(w * s); c.height = Math.round(h * s); x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(sumber, 0, 0, c.width, c.height); var g = x.getImageData(0, 0, c.width, c.height), r = W.jsQR(g.data, c.width, c.height); return r && r.data; }
  /** Pasang perilaku pada elemen yang berisi Cek.html(). awal = kode yang langsung diperiksa. */
  Cek.pasang = function (root, awal) {
    var w = qs('[data-cek]', root), f = qs('form', w), i = qs('input', f), b = qs('button.btn', f), hs = qs('[data-hasil]', w), km = qs('[data-kamera]', w), seq = 0;
    function periksa(kode) {
      kode = String(kode || '').trim(); if (kode) i.value = kode; if (kode.length < 3) { hs.innerHTML = '<div class="catatan peringatan">' + ic('info') + 'Tulis nama lengkap, NIA, atau serial dokumen.</div>'; i.focus(); return Promise.resolve(); }
      var n = ++seq; b.classList.add('sibuk'); hs.innerHTML = '<p class="redup-t">Memeriksa…</p>';
      return CC.siapDemo().then(function (demo) { if (!demo && !CC.urlSiap()) throw new Error('Alamat server belum diisi.'); return CC.API.panggil('cek.umum', { kode: kode }, { diam: true }); }).then(function (d) { if (n === seq) hs.innerHTML = Cek.hasil(d); }, function (e) { if (n === seq) hs.innerHTML = '<div class="catatan gagal">' + ic('error') + esc(e.message) + '</div>'; }).then(function () { if (n === seq) b.classList.remove('sibuk'); });
    }
    f.onsubmit = function (e) { e.preventDefault(); henti(km); periksa(i.value); };
    qs('[data-pindai]', w).onclick = function () {
      if (!km.hidden) return henti(km); km.hidden = false; km.innerHTML = '<p class="redup-t">Menyiapkan kamera…</p>';
      var berkas = function (pesan) { km.innerHTML = '<div class="catatan">' + ic('photo_camera') + '<span>' + pesan + '<br><label class="btn garis kecil" style="margin-top:8px">Pilih foto QR<input type="file" accept="image/*" hidden></label></span></div>'; qs('input', km).onchange = function () { var g = this.files[0], im = new Image(); if (!g) return; im.onload = function () { var k = baca(im, im.naturalWidth, im.naturalHeight); URL.revokeObjectURL(im.src); if (k) { henti(km); periksa(k); } else hs.innerHTML = '<div class="catatan peringatan">' + ic('info') + 'QR tidak terbaca di foto itu. Ambil lebih dekat dan terang, atau ketik serialnya.</div>'; }; im.src = URL.createObjectURL(g); }; };
      U.muatSkrip('vendor/jsqr.js').then(function () {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return berkas('Kamera tidak tersedia di peramban ini.');
        return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }).then(function (s) {
          if (km.hidden || !km.isConnected) { s.getTracks().forEach(function (t) { t.stop(); }); return; } km._alir = s; km.innerHTML = '<div class="kamera-cek"><video playsinline muted autoplay></video><button type="button" class="btn kecil">' + ic('close') + 'Tutup kamera</button></div>'; var v = qs('video', km); v.srcObject = s; qs('button', km).onclick = function () { henti(km); };
          (function pindai() { if (!km._alir) return; if (!v.isConnected) return henti(km); if (v.readyState >= 2) { var k = baca(v, v.videoWidth, v.videoHeight); if (k) { henti(km); periksa(k); return; } } setTimeout(pindai, 200); })();
        }, function () { berkas('Izin kamera belum diberikan.'); });
      }).catch(function (e) { berkas(esc(e.message)); });
    };
    if (awal) periksa(awal); return { periksa: periksa, tutup: function () { henti(km); } };
  };
})(window, document);
