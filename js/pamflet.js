/* pamflet.js — Pengumuman bergambar (pamflet): kolom unggah, kartu, dan pop-up saat pengguna akan masuk. */
(function (W, D) {
  'use strict';
  var CC = W.CC, U = CC.U, UI = CC.UI, A = CC.App, API = CC.API, Sesi = CC.Sesi, esc = U.esc, ic = U.ic, qs = U.qs, qsa = U.qsa, P = A.Pamflet = {}, KS = 'ssb_popup', sudah = {}, buka = null;

  /** Server versi 1.4 ke atas sudah mengenal pamflet. Server lama: kolomnya tidak ditampilkan. */
  P.siap = function () { var v = String(API.versiServer || '').split('.'); return API.demo || !v[0] || +v[0] > 1 || (+v[0] === 1 && +v[1] >= 4); };
  function hari() { return new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function kunci(x) { return x.id + '|' + (x.ubah || ''); }
  /* Catatan hari ini di perangkat: id = "jangan tampilkan lagi", ms = sudah dilihat (tidak diulang setelah masuk). */
  function catatan(k) { var o = U.bacaLokal(KS); return o && o.t === hari() && Array.isArray(o[k]) ? o[k] : []; }
  function ingat(a, henti) { var b = a.map(kunci); U.simpanLokal(KS, { t: hari(), id: U.unik(catatan('id').concat(henti ? b : [])), ms: U.unik(catatan('ms').concat(b)) }); }
  function pilah(a, masuk) { var h = hari(), l = catatan('id').concat(masuk ? catatan('ms') : []); return (a || []).filter(function (x) { return !sudah[kunci(x)] && l.indexOf(kunci(x)) < 0 && (!x.sampai || x.sampai >= h); }).slice(0, 5); }
  function gbr(id, w, alt) { return '<img ' + U.fotoPublik(id, '', w) + ' alt="' + esc(alt) + '">'; }

  /* ============================ POP-UP ============================ */
  function tampil(a, op) {
    var ke = 0, x0 = null, d = UI.dialog({ judul: 'Pengumuman', polos: true, kelas: 'pamflet-d', isi: '<div class="pf-isi"></div>', kaki: '<label class="cek"><input type="checkbox" data-pf-henti><span>Jangan tampilkan lagi hari ini</span></label><button type="button" class="btn" data-tutup>' + op.tombol + '</button>', saatTutup: function () { var h = qs('[data-pf-henti]', d.el); a.forEach(function (x) { sudah[kunci(x)] = 1; }); ingat(a, h && h.checked); buka = null; } });
    qs('.dialog', d.el).insertAdjacentHTML('afterbegin', '<button type="button" class="pf-x" data-tutup aria-label="Tutup pengumuman">' + ic('close') + '</button>');
    function gambar(n) {
      ke = (n + a.length) % a.length; var x = a[ke], w = qs('.pf-isi', d.el); qs('.dialog', d.el).classList.toggle('ada-gambar', !!x.foto);
      w.innerHTML = (x.foto ? '<button type="button" class="pf-gbr" data-pf-besar aria-label="Perbesar pamflet">' + gbr(x.foto, 1200, 'Pamflet: ' + x.judul) + '</button>' : '') + '<div class="pf-teks"><small>' + ic('campaign') + 'Pengumuman · ' + U.tgl(x.tanggal, 'p') + (x.penting ? ' <span class="pil tolak">Penting</span>' : '') + '</small><h3>' + esc(x.judul) + '</h3>' + (x.isi ? '<p>' + esc(x.isi) + '</p>' : '') + tautan(x.tautan) +
        (a.length > 1 ? '<div class="pf-titik" role="group" aria-label="Pilih pengumuman"><button type="button" data-pf-ke="' + (ke - 1) + '" aria-label="Sebelumnya">' + ic('chevron_left') + '</button>' + a.map(function (y, i) { return '<button type="button" class="t" data-pf-ke="' + i + '" aria-label="Pengumuman ' + (i + 1) + ' dari ' + a.length + '"' + (i === ke ? ' aria-current="true"' : '') + '></button>'; }).join('') + '<button type="button" data-pf-ke="' + (ke + 1) + '" aria-label="Berikutnya">' + ic('chevron_right') + '</button></div>' : '') + '</div>';
      var im = qs('.pf-gbr img', w), gagal = 0; if (im) im.addEventListener('error', function () { if (++gagal < 2) return; var b = im.closest('.pf-gbr'); if (b) b.remove(); qs('.dialog', d.el).classList.remove('ada-gambar'); }); w.scrollTop = 0;
    }
    d.el.addEventListener('click', function (e) { var t = e.target.closest('[data-pf-ke]'); if (t) { gambar(+t.dataset.pfKe); var f = qs('.pf-titik .t[aria-current]', d.el); if (f) f.focus({ preventScroll: true }); } else if (e.target.closest('[data-pf-besar]')) P.besar(a[ke].foto, a[ke].judul); });
    d.el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true }); d.el.addEventListener('touchend', function (e) { if (x0 === null || a.length < 2) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) gambar(ke + (dx < 0 ? 1 : -1)); }, { passive: true });
    d.ganti = function (b) { a = b; gambar(0); }; d.daftar = function () { return a; }; gambar(0); return (buka = d);
  }
  function tautan(t) { return /^https:\/\//.test(t || '') ? '<a class="btn kuning kecil" href="' + esc(t) + '" target="_blank" rel="noopener">' + (/^https:\/\/(wa\.me|api\.whatsapp)/.test(t) ? ic('whatsapp') + 'Hubungi lewat WhatsApp' : 'Selengkapnya ' + ic('arrow_forward')) + '</a>' : ''; }
  /** Layar masuk: pengumuman untuk semua orang yang ditandai pop-up (dari publik.data). Dipanggil lagi saat data terbaru tiba. */
  P.sebelumMasuk = function (pub) {
    if (!pub || !Array.isArray(pub.popup)) return; var a = pilah(pub.popup);
    if (buka) { if (JSON.stringify(a) !== JSON.stringify(buka.daftar())) { if (a.length) buka.ganti(a); else buka.tutup(); } return; }
    if (a.length) setTimeout(function () { if (!buka && !API.token && qs('.gerbang') && !qs('.lapis')) tampil(pilah(pub.popup), { tombol: 'Lanjut masuk' }); }, 350);
  };
  /** Sudah masuk: pop-up yang ditujukan untuk peran pengguna, sekali sehari. */
  P.sesudahMasuk = function (daftar, coba) {
    if (!API.token || Sesi.sebagai || buka) return; var adm = A.peran() === 'ADMIN', a = pilah((daftar || []).filter(function (x) { return x.popup && !x.lewat && (adm ? x.sasaran === 'SEMUA' : !x.milik); }), true); if (!a.length) return;
    if (qs('.lapis')) { if ((coba || 0) < 4) setTimeout(function () { P.sesudahMasuk(daftar, (coba || 0) + 1); }, 15000); return; } tampil(a, { tombol: 'Mengerti' });
  };
  /** Pamflet ukuran penuh. */
  P.besar = function (id, judul) { var d = UI.dialog({ judul: judul || 'Pamflet', polos: true, kelas: 'pf-besar', isi: gbr(id, 1600, 'Pamflet: ' + (judul || '')), kaki: '' }); qs('.dialog', d.el).insertAdjacentHTML('afterbegin', '<button type="button" class="pf-x" data-tutup aria-label="Tutup gambar">' + ic('close') + '</button>'); qs('.isi', d.el).onclick = d.tutup; };
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pamflet]'); if (b) P.besar(b.dataset.pamflet, b.dataset.judul); });

  /* ============================ KARTU & FORMULIR ============================ */
  P.mini = function (x, w) { return x.foto ? '<button type="button" class="pf-mini" data-pamflet="' + esc(x.foto) + '" data-judul="' + esc(x.judul) + '" aria-label="Perbesar pamflet ' + esc(x.judul) + '">' + gbr(x.foto, w || 360, '').replace('<img ', '<img loading="lazy" ') + '</button>' : ''; };
  P.bidang = function (x) {
    x = x || {}; return [{ k: '_pf', tipe: 'html', html: '<div class="fld" data-pfw><span class="lbl">Pamflet (opsional)</span><div class="pf-unggah"><div class="pf-prev">' + (x.foto ? gbr(x.foto, 400, 'Pamflet sekarang') : ic('image')) + '</div><div><div class="baris"><label class="btn garis kecil">' + ic('upload_file') + '<span>' + (x.foto ? 'Ganti gambar' : 'Pilih gambar') + '</span><input type="file" accept="image/jpeg,image/png,image/webp" hidden data-pf-file></label><button type="button" class="btn polos kecil" data-pf-lepas' + (x.foto ? '' : ' hidden') + '>Lepas</button></div><small>JPG, PNG, atau WebP. Paling pas gambar tegak 1080 × 1350 piksel. Siapa saja yang punya tautannya bisa membuka gambar ini, jadi jangan memuat data pribadi anak.</small></div></div></div>' }];
  };
  P.bidangLain = [{ k: 'tautan', label: 'Tautan tombol (opsional)', penuh: true, atr: 'placeholder="https://…" maxlength="300"', bantu: 'Misalnya formulir pendaftaran atau WhatsApp pengurus.' }];
  P.saklar = { k: 'popup', label: 'Tampilkan sebagai pop-up', tipe: 'saklar', bantu: 'Untuk "Semua": muncul di layar masuk. Untuk peran atau kelompok usia: muncul setelah mereka masuk.' };
  P.pasang = function (d) {
    var w = qs('[data-pfw]', d.el); if (!w) return; var pr = qs('.pf-prev', w), l = qs('[data-pf-lepas]', w), lb = qs('label.btn span', w), nn = d.el.querySelector('[data-f=isi]'); if (nn) nn.insertAdjacentHTML('beforeend', '<small>Boleh kosong bila memakai pamflet.</small>');
    function pakai(f) { if (!f) return; if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return UI.toast('Pakai gambar JPG, PNG, atau WebP.', 'gagal'); d._pf = f; d._lepas = false; pr.innerHTML = '<img src="' + URL.createObjectURL(f) + '" alt="Pratinjau pamflet">'; l.hidden = false; lb.textContent = 'Ganti gambar'; }
    qs('[data-pf-file]', w).onchange = function () { pakai(this.files[0]); }; l.onclick = function () { d._pf = null; d._lepas = true; pr.innerHTML = ic('image'); l.hidden = true; lb.textContent = 'Pilih gambar'; qs('[data-pf-file]', w).value = ''; };
    ['dragover', 'drop'].forEach(function (n) { w.addEventListener(n, function (e) { e.preventDefault(); if (n === 'drop') pakai(e.dataTransfer.files[0]); }); });
  };
  /** Unggah pamflet bila ada yang baru, lalu lengkapi nilai formulir. */
  P.siapkan = function (v, d, x) {
    if (!v.isi && !d._pf && (d._lepas || !(x && x.foto))) return Promise.reject(new CC.ApiError('VALIDATION', 'Isi teks pengumuman atau pilih pamflet.', { isi: 'Isi teks atau pilih pamflet.' }));
    if (d._lepas) v.foto_id = ''; return d._pf ? A.unggahPublik(d._pf, 1400, false, 'pengumuman.pamflet').then(function (r) { v.foto_id = r.id; d._pf = null; return v; }) : Promise.resolve(v);
  };
})(window, document);
