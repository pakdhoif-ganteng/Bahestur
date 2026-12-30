/* ui.js — Komponen antarmuka: toast, dialog, formulir, tabel, grafik SVG, dan unggah foto. */
(function (W, D) {
  'use strict';
  var CC = W.CC, U = CC.U, esc = U.esc, ic = U.ic, qs = U.qs, qsa = U.qsa, UI = CC.UI = {};
  UI.toast = function (pesan, jenis) {
    var w = qs('#toast'); if (!w) { w = D.createElement('div'); w.id = 'toast'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); D.body.appendChild(w); }
    var t = D.createElement('div'); t.className = 'toast ' + (jenis || ''); t.innerHTML = ic(jenis === 'gagal' ? 'error' : jenis === 'info' ? 'info' : 'check_circle') + '<span></span>'; t.lastChild.textContent = pesan; w.appendChild(t); while (w.children.length > 3) w.firstChild.remove(); setTimeout(function () { t.remove(); }, jenis === 'gagal' ? 6500 : 3200);
  };
  UI.gagal = function (er) { console.warn(er); UI.toast(er && er.message ? er.message : 'Terjadi kesalahan.', 'gagal'); };

  /* ============================ DIALOG ============================ */
  var tumpuk = [];
  /** Dialog. op: { judul, isi (HTML), kaki (HTML), lebar, kelas, tutupLuar, saatTutup } → { el, tutup } */
  UI.dialog = function (op) {
    var l = D.createElement('div'), asal = D.activeElement; l.className = 'lapis';
    l.innerHTML = '<div class="dialog ' + (op.lebar ? 'lebar ' : '') + (op.kelas || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(op.judul) + '">' + (op.polos ? '' : '<header><h3>' + esc(op.judul) + '</h3><button type="button" class="btn polos ikon kecil" data-tutup aria-label="Tutup">' + ic('close') + '</button></header>') + '<div class="isi">' + (op.isi || '') + '</div><footer>' + (op.kaki || '') + '</footer></div>';
    var d = { el: l, isi: qs('.isi', l), kaki: qs('footer', l), tutup: function () { if (!l.isConnected) return; l.remove(); tumpuk = tumpuk.filter(function (x) { return x !== d; }); if (!tumpuk.length) D.body.style.overflow = ''; if (op.saatTutup) op.saatTutup(); if (asal && asal.focus && asal.isConnected) asal.focus(); } };
    l.addEventListener('mousedown', function (e) { if (e.target === l && op.tutupLuar !== false) d.tutup(); }); l.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) d.tutup(); });
    D.body.appendChild(l); D.body.style.overflow = 'hidden'; tumpuk.push(d); CC.Foto.pasang(l); var f = qs('[autofocus], .isi input:not([type=hidden]):not([type=file]), .isi select, .isi textarea', l); if (f && W.innerWidth > 700) f.focus(); else { var b = qs('footer .btn, [data-tutup]', l); if (b) b.focus({ preventScroll: true }); } return d;
  };
  D.addEventListener('keydown', function (e) {
    var d = tumpuk[tumpuk.length - 1]; if (!d) return; if (e.key === 'Escape') { d.tutup(); return; } if (e.key !== 'Tab') return;
    var f = qsa('button, [href], input, select, textarea, [tabindex="0"]', d.el).filter(function (x) { return !x.disabled && x.offsetParent; }); if (!f.length) return; if (e.shiftKey && D.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && D.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  UI.tutupSemua = function () { tumpuk.slice().forEach(function (d) { d.tutup(); }); };
  UI.konfirmasi = function (html, op) {
    op = op || {}; return new Promise(function (ok) { var y = false, d = UI.dialog({ judul: op.judul || 'Konfirmasi', isi: '<div>' + html + '</div>', kaki: '<button type="button" class="btn garis" data-tutup>Batal</button><button type="button" class="btn ' + (op.bahaya ? 'merah' : '') + '" data-ya>' + esc(op.ok || 'Ya, lanjutkan') + '</button>', saatTutup: function () { ok(y); } }); qs('[data-ya]', d.el).onclick = function () { y = true; d.tutup(); }; });
  };
  /** Jalankan proses dengan tombol berstatus sibuk; galat ditampilkan. */
  UI.sibuk = function (btn, fn) { if (btn && btn.classList.contains('sibuk')) return Promise.resolve(); if (btn) { btn.classList.add('sibuk'); btn.setAttribute('aria-busy', 'true'); } return Promise.resolve().then(fn).catch(function (e) { UI.gagal(e); }).then(function (r) { if (btn) { btn.classList.remove('sibuk'); btn.removeAttribute('aria-busy'); } return r; }); };

  /* ============================ FORMULIR ============================ */
  var no = 0;
  /** Bidang: { k, label, tipe, opsi:[[v,l]], wajib, bantu, penuh, atr, nilai } */
  UI.bidang = function (f, v) {
    var id = 'f' + (++no) + '_' + f.k, a = ' id="' + id + '" name="' + f.k + '" ' + (f.wajib ? 'aria-required="true" ' : '') + (f.atr || ''), h; v = v === undefined || v === null ? (f.nilai === undefined ? '' : f.nilai) : v;
    if (f.tipe === 'html') return '<div class="' + (f.penuh === false ? '' : 'penuh') + '">' + f.html + '</div>';
    if (f.tipe === 'cek') return '<div class="fld ' + (f.penuh === false ? '' : 'penuh') + '" data-f="' + f.k + '"><label class="cek"><input type="checkbox"' + a + (v ? ' checked' : '') + '><span>' + (f.html || esc(f.label)) + (f.wajib ? ' <span class="wajib">*</span>' : '') + '</span></label>' + (f.bantu ? '<small>' + esc(f.bantu) + '</small>' : '') + '</div>';
    if (f.tipe === 'saklar') return '<div class="fld" data-f="' + f.k + '"><label class="saklar"><input type="checkbox"' + a + (v ? ' checked' : '') + '><i></i><span>' + esc(f.label) + '</span></label>' + (f.bantu ? '<small>' + esc(f.bantu) + '</small>' : '') + '</div>';
    if (f.tipe === 'pilih') h = '<select class="inp"' + a + '>' + (f.kosong !== undefined ? '<option value="">' + esc(f.kosong) + '</option>' : '') + f.opsi.map(function (o) { o = Array.isArray(o) ? o : [o, o]; return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    else if (f.tipe === 'banyak') h = '<div class="chips" style="flex-wrap:wrap" data-banyak="' + f.k + '">' + f.opsi.map(function (o) { o = Array.isArray(o) ? o : [o, o]; var on = (v || []).map(String).indexOf(String(o[0])) > -1; return '<button type="button" data-v="' + esc(o[0]) + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    else if (f.tipe === 'area') h = '<textarea class="inp"' + a + ' rows="' + (f.baris || 4) + '">' + esc(v) + '</textarea>';
    else if (f.tipe === 'foto') h = '<div class="baris"><span class="ava besar" data-prev' + (v && !/^data:/.test(v) ? ' data-foto="' + esc(v) + '"' : '') + '>' + ic('photo_camera') + '</span><label class="btn garis kecil">' + ic('upload_file') + 'Pilih foto<input type="file" accept="image/*" hidden data-foto-pilih="' + f.k + '"></label></div>';
    else if (f.tipe === 'berkas') h = '<input class="inp" type="file"' + a + ' accept="' + (f.terima || 'image/*,application/pdf') + '">';
    else h = '<input class="inp" type="' + (f.tipe || 'text') + '"' + a + ' value="' + esc(v) + '">';
    return '<div class="fld ' + (f.penuh ? 'penuh' : '') + '" data-f="' + f.k + '"><label for="' + id + '">' + esc(f.label) + (f.wajib ? ' <span class="wajib" aria-hidden="true">*</span>' : '') + '</label>' + h + (f.bantu ? '<small>' + (f.bantuHtml ? f.bantu : esc(f.bantu)) + '</small>' : '') + '</div>';
  };
  UI.form = function (fields, nilai) { return '<div class="kisi">' + fields.map(function (f) { return UI.bidang(f, (nilai || {})[f.k]); }).join('') + '</div>'; };
  /** Baca isian menjadi objek. Berkas dibaca sebagai data URL (foto dikecilkan dulu). */
  UI.baca = function (root, fields) {
    var o = {}, tunggu = [];
    fields.forEach(function (f) {
      if (f.tipe === 'html') return; var w = qs('[data-f="' + f.k + '"]', root), i = qs('[name="' + f.k + '"]', w); if (!w) return;
      if (f.tipe === 'cek' || f.tipe === 'saklar') o[f.k] = i.checked; else if (f.tipe === 'banyak') o[f.k] = qsa('button.on', w).map(function (b) { return b.dataset.v; });
      else if (f.tipe === 'foto') { if (w._foto) { o[f.k] = w._foto; o[f.k + '_mini'] = w._mini; } }
      else if (f.tipe === 'berkas') { var b = i.files[0]; if (b) tunggu.push((/^image\//.test(b.type) ? U.kompres(b, f.maks || 1400, 300) : b.size > 2 * 1048576 ? Promise.reject(new Error('Ukuran PDF maksimal 2 MB. Berkas ini ' + (b.size / 1048576).toFixed(1).replace('.', ',') + ' MB.')) : U.bacaBerkas(b)).then(function (u) { o[f.k] = u; })); }
      else o[f.k] = i.value.trim();
    });
    return Promise.all(tunggu).then(function () { var kurang = {}; fields.forEach(function (f) { var v = o[f.k]; if (f.wajib && f.tipe !== 'html' && (v === '' || v === undefined || v === false || (Array.isArray(v) && !v.length))) kurang[f.k] = f.tipe === 'cek' ? 'Wajib dicentang.' : 'Wajib diisi.'; }); if (Object.keys(kurang).length) throw new CC.ApiError('VALIDATION', 'Lengkapi isian yang ditandai.', kurang); return o; });
  };
  UI.galatForm = function (root, fields) { qsa('.fld.salah', root).forEach(function (w) { w.classList.remove('salah'); var g = qs('.galat', w); if (g) g.remove(); }); var a = null; Object.keys(fields || {}).forEach(function (k) { var w = qs('[data-f="' + k + '"]', root); if (!w) return; w.classList.add('salah'); w.insertAdjacentHTML('beforeend', '<span class="galat">' + esc(fields[k]) + '</span>'); a = a || w; }); if (a) { var i = qs('input,select,textarea,button', a); if (i) i.focus(); a.scrollIntoView({ block: 'center', behavior: 'smooth' }); } };
  D.addEventListener('click', function (e) { var b = e.target.closest('[data-banyak] button'); if (b) { var on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); } });
  D.addEventListener('change', function (e) { var i = e.target.closest && e.target.closest('[data-foto-pilih]'); if (!i || !i.files[0]) return; var w = i.closest('[data-f]'); U.kompres(i.files[0], 640, 260, true).then(function (u) { w._foto = u; return U.kompres(u, 72, 9, true); }).then(function (m) { w._mini = m; qs('[data-prev]', w).innerHTML = '<img src="' + w._foto + '" alt="Pratinjau foto">'; }).catch(UI.gagal); });
  /** Dialog berisi formulir. simpan(nilai) → Promise; dialog tertutup bila berhasil. */
  UI.dialogForm = function (op) {
    var d = UI.dialog({ judul: op.judul, lebar: op.lebar, tutupLuar: false, isi: (op.awal || '') + '<form novalidate>' + UI.form(op.fields, op.nilai) + '<button hidden></button></form>' + (op.akhir || ''), kaki: (op.kakiKiri || '') + '<button type="button" class="btn garis" data-tutup>Batal</button><button type="button" class="btn" data-simpan>' + esc(op.tombol || 'Simpan') + '</button>' }), fm = qs('form', d.el), bt = qs('[data-simpan]', d.el);
    function kirim(e) { if (e) e.preventDefault(); UI.galatForm(fm); if (bt.classList.contains('sibuk')) return; bt.classList.add('sibuk'); UI.baca(fm, op.fields).then(function (v) { return op.simpan(v, d); }).then(function (r) { bt.classList.remove('sibuk'); if (r !== false) d.tutup(); }).catch(function (er) { bt.classList.remove('sibuk'); if (er.fields) UI.galatForm(fm, er.fields); UI.gagal(er); }); }
    fm.onsubmit = kirim; bt.onclick = function () { kirim(); }; if (op.pasang) op.pasang(d, fm); return d;
  };

  /* ============================ TABEL ============================ */
  /** UI.tabel(el, { kolom:[{ k, l, f(r), num, utm, aksi, urut }], rows, kosong, per, klik(r) }) */
  /** Sel dua baris: judul tebal + keterangan kecil (rapi juga di kartu HP). a dan b sudah aman (di-escape). */
  UI.dua = function (a, b) { return '<span class="dua-b"><b class="tebal">' + a + '</b><small class="redup-t">' + b + '</small></span>'; };
  UI.tabel = function (el, op) {
    var st = { h: 0, u: op.urut || '', arah: op.arah || 1 }, per = op.per || 25;
    function gambar() {
      var rows = op.rows.slice(); if (st.u) { rows.sort(function (a, b) { var x = a[st.u], y = b[st.u]; x = x === undefined || x === null ? '' : x; y = y === undefined || y === null ? '' : y; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true })) * st.arah; }); }
      if (!rows.length) { el.innerHTML = UI.kosong(op.kosong || 'Belum ada data.', op.kosongIsi); return; }
      var n = Math.ceil(rows.length / per); st.h = Math.min(st.h, n - 1); var hal = rows.slice(st.h * per, (st.h + 1) * per);
      el.innerHTML = '<div class="gulung"><table class="tbl ' + (op.lebar ? '' : 'lipat') + '"><thead><tr>' + op.kolom.map(function (k) { return '<th class="' + (k.num ? 'num' : '') + '">' + (k.aksi || k.urut === false ? (k.aksi && !k.l ? '<span class="sr">Aksi</span>' : esc(k.l)) : '<button type="button" data-u="' + k.k + '" aria-label="Urutkan ' + esc(k.l) + '">' + esc(k.l) + (st.u === k.k ? ic(st.arah > 0 ? 'arrow_upward' : 'arrow_downward') : '') + '</button>') + '</th>'; }).join('') + '</tr></thead><tbody>' + hal.map(function (r, i) { return '<tr data-i="' + op.rows.indexOf(r) + '" class="' + (op.klik ? 'klik' : '') + '">' + op.kolom.map(function (k) { var v = k.f ? k.f(r) : esc(r[k.k]); return '<td data-l="' + (k.utm || k.aksi ? '' : esc(k.l)) + '" class="' + (k.num ? 'num ' : '') + (k.utm ? 'utm ' : '') + (k.aksi ? 'aksi' : '') + '">' + (v === undefined || v === null ? '' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + (n > 1 ? '<div class="hlm"><span>' + (st.h * per + 1) + '–' + Math.min(rows.length, (st.h + 1) * per) + ' dari ' + rows.length + '</span><span class="baris"><button type="button" class="btn garis ikon kecil" data-h="-1" aria-label="Halaman sebelumnya"' + (st.h ? '' : ' disabled') + '>' + ic('chevron_left') + '</button><button type="button" class="btn garis ikon kecil" data-h="1" aria-label="Halaman berikutnya"' + (st.h < n - 1 ? '' : ' disabled') + '>' + ic('chevron_right') + '</button></span></div>' : ''); CC.Foto.pasang(el);
    }
    el.onclick = function (e) { var u = e.target.closest('[data-u]'), h = e.target.closest('[data-h]'), tr = e.target.closest('tbody tr'); if (u) { if (st.u === u.dataset.u) st.arah = -st.arah; else { st.u = u.dataset.u; st.arah = 1; } gambar(); return; } if (h) { st.h += +h.dataset.h; gambar(); return; } if (!tr) return; var r = op.rows[+tr.dataset.i], a = e.target.closest('[data-a]'); if (a) { if (op.aksi) op.aksi(a.dataset.a, r, a); return; } if (op.klik && !e.target.closest('a,button,input')) op.klik(r); };
    gambar(); return { ganti: function (rows) { op.rows = rows; st.h = 0; gambar(); } };
  };
  UI.kosong = function (judul, isi) { return '<div class="kosong"><img src="' + U.gambar('img/kosong.svg') + '" alt=""><b>' + esc(judul) + '</b>' + (isi ? '<span>' + isi + '</span>' : '') + '</div>'; };
  UI.rangka = function (j) { var r = function (h, w) { return '<div class="rangka" style="height:' + h + 'px;' + (w ? 'width:' + w : '') + '"></div>'; }; return '<div class="hal" aria-busy="true"><span class="sr">Memuat…</span>' + (j === 'dash' ? '<div class="stats">' + r(104) + r(104) + r(104) + r(104) + '</div><div class="kolom2">' + r(280) + r(280) + '</div>' : r(44, 'min(420px,100%)') + r(56) + r(56) + r(56) + r(56) + r(56)) + '</div>'; };
  UI.pilKu = function (k) { if (!k) return '<span class="pil abu">Belum berkelompok</span>'; var x = ((CC.Sesi.boot && CC.Sesi.boot.ku) || []).filter(function (y) { return y.kode === k; })[0]; return '<span class="pil ku-' + ((x && x.warna) || 'biru') + '">' + esc(k) + '</span>'; };
  var PIL = { Hadir: 'hadir', Terlambat: 'terlambat', Izin: 'izin', Sakit: 'sakit', Alpa: 'alpa', Aktif: 'ok', Lunas: 'ok', Gratis: 'info', Terbit: 'ok', Draf: 'tunggu', Menunggu: 'tunggu', 'Menunggu Verifikasi': 'tunggu', 'Belum Bayar': 'abu', Disetujui: 'ok', Usulan: 'tunggu', Cadangan: 'info', Lengkap: 'ok', 'Perlu diperbaiki': 'tolak', Ditolak: 'tolak', Nonaktif: 'abu', Batal: 'tolak', Berlangsung: 'info', Terkirim: 'ok', Gagal: 'tolak', Antri: 'tunggu', Berjalan: 'info', Tampil: 'ok', Terverifikasi: 'ok', Tersimpan: 'ok', Masuk: 'ok', Keluar: 'tolak', 'Tidak check-in': 'alpa' };
  UI.pil = function (s) { return s ? '<span class="pil ' + (PIL[s] || 'abu') + '">' + esc(s) + '</span>' : ''; };
  UI.orang = function (r, sub) { return '<span class="orang">' + CC.Foto.ava(r.foto_id, r.nama, 'kecil') + '<span><b>' + esc(r.nama) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></span>'; };
  UI.prog = function (n, kelas) { return '<div class="prog ' + (kelas || '') + '" role="img" aria-label="' + n + '%"><i style="width:' + Math.max(0, Math.min(100, n)) + '%"></i></div>'; };

  /* ============================ GRAFIK SVG ============================ */
  var G = UI.grafik = {};
  /** Radar 4 sumbu. seri: [{ nilai:[4], warna, nama }] */
  G.radar = function (label, seri, op) {
    var W_ = 440, H = 300, cx = 220, cy = 150, R = 102, n = label.length, s = '', t = function (i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }, poli = function (f) { return label.map(function (x, i) { return f(i).map(function (q) { return q.toFixed(1); }).join(','); }).join(' '); };
    [25, 50, 75, 100].forEach(function (p) { s += '<polygon points="' + poli(function (i) { return t(i, R * p / 100); }) + '" fill="' + (p === 100 ? '#F5F9FE' : 'none') + '" stroke="#CBDCEF"/>'; }); s = s.replace(/^(.*)(<polygon[^>]*fill="#F5F9FE"[^>]*>)$/, '$2$1');
    label.forEach(function (l, i) { var e = t(i, R), q = t(i, R + 17); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '" stroke="#CBDCEF"/><text x="' + q[0].toFixed(1) + '" y="' + (q[1] + (i === 0 ? -2 : i * 2 === n ? 10 : 4)).toFixed(1) + '" text-anchor="' + (Math.abs(q[0] - cx) < 5 ? 'middle' : q[0] > cx ? 'start' : 'end') + '" style="font-weight:600;fill:#12304B">' + esc(l) + '</text>'; });
    seri.forEach(function (x, j) { s += '<polygon points="' + poli(function (i) { return t(i, R * (x.nilai[i] || 0) / 100); }) + '" fill="' + x.warna + '" fill-opacity="' + (j === seri.length - 1 ? 0.34 : 0.12) + '" stroke="' + x.warna + '" stroke-width="2.5" stroke-linejoin="round"' + (j === seri.length - 1 ? '' : ' stroke-dasharray="5 4"') + '/>'; if (j === seri.length - 1) label.forEach(function (l, i) { var p = t(i, R * (x.nilai[i] || 0) / 100); s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="' + x.warna + '" stroke="#fff" stroke-width="1.5"><title>' + esc(l) + ': ' + x.nilai[i] + '</title></circle>'; }); });
    return '<svg class="grafik" viewBox="0 0 ' + W_ + ' ' + H + '" role="img" aria-label="' + esc(label.map(function (l, i) { return l + ' ' + seri[seri.length - 1].nilai[i]; }).join(', ')) + '" style="max-width:' + ((op && op.lebar) || 420) + 'px;margin:auto">' + s + '</svg>' + (seri.length > 1 ? '<div class="legenda">' + seri.slice().reverse().map(function (x) { return '<span><i style="background:' + x.warna + '"></i>' + esc(x.nama) + '</span>'; }).join('') + '</div>' : '');
  };
  function sumbu(maks, H, B, K, W_) { var s = '', a = maks / 4; for (var i = 0; i <= 4; i++) { var y = B - (B - 14) * i / 4; s += '<line x1="' + K + '" y1="' + y + '" x2="' + W_ + '" y2="' + y + '" stroke="#E2EAF3"/><text x="' + (K - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + Math.round(a * i) + '</text>'; } return s; }
  function maksWajar(d, m) { if (m) return m; var x = Math.max.apply(null, d.map(function (r) { return +r.nilai || 0; }).concat([4])), p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)); x = Math.ceil(x / p) * p; return x % 4 ? Math.ceil(x / 4) * 4 : x; }
  G.batang = function (data, op) {
    op = op || {}; if (!data.length) return UI.kosong('Belum ada data grafik.'); var W_ = 620, H = 270, B = 226, K = 40, m = maksWajar(data, op.maks), lb = (W_ - K) / data.length, bw = Math.min(54, lb * 0.58), pjg = data.some(function (r) { return String(r.label).length > lb / 8; }), ak = op.sorot === undefined ? data.length - 1 : op.sorot, s = sumbu(m, H, B, K, W_);
    data.forEach(function (r, i) { var v = +r.nilai || 0, h = (B - 14) * v / m, x = K + lb * i + (lb - bw) / 2, l = String(r.label); if (l.length > 13 && pjg) l = l.slice(0, 12) + '…'; s += '<path d="M' + x.toFixed(1) + ' ' + B + 'v-' + Math.max(0, h - 6).toFixed(1) + (h > 6 ? 'q0 -6 6 -6h' + (bw - 12).toFixed(1) + 'q6 0 6 6' : 'h' + bw.toFixed(1)) + 'V' + B + 'Z" fill="' + (i === ak ? '#F4CF2C' : '#205C80') + '"><title>' + esc(r.label) + ': ' + v + '</title></path>' + (r.nilai === '' ? '' : '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (B - h - 6).toFixed(1) + '" text-anchor="middle" style="font-weight:600;fill:#12304B">' + v + '</text>') + '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (B + 18) + '" text-anchor="' + (pjg ? 'end' : 'middle') + '"' + (pjg ? ' transform="rotate(-24 ' + (x + bw / 2).toFixed(1) + ' ' + (B + 14) + ')"' : '') + '>' + esc(l) + '</text>'; });
    return '<svg class="grafik" viewBox="0 0 ' + W_ + ' ' + (pjg ? H + 26 : H) + '" role="img" aria-label="' + esc((op.judul || 'Grafik batang') + ': ' + data.map(function (r) { return r.label + ' ' + r.nilai; }).join(', ')) + '">' + s + '<line x1="' + K + '" y1="' + B + '" x2="' + W_ + '" y2="' + B + '" stroke="#94A9C0"/></svg>';
  };
  /** Titik bernilai '' = tidak ada data pada saat itu: garis diputus, bukan digambar nol. */
  G.garis = function (data, op) {
    op = op || {}; if (!data.some(function (r) { return r.nilai !== ''; })) return UI.kosong('Belum ada data grafik.'); var W_ = 620, H = 260, B = 218, K = 40, m = maksWajar(data, op.maks), lb = (W_ - K - 52) / Math.max(1, data.length - 1), s = sumbu(m, H, B, K, W_), lom = Math.ceil(data.length / 9), ruas = [], r0 = null, akhir = -1;
    var p = data.map(function (r, i) { if (r.nilai === '') { r0 = null; return null; } var q = [(K + 26 + lb * i).toFixed(1), (B - (B - 14) * (+r.nilai || 0) / m).toFixed(1)]; if (!r0) ruas.push(r0 = []); r0.push(q); akhir = i; return q; });
    ruas.forEach(function (q) { if (q.length < 2) return; s += '<path d="M' + q.map(function (x) { return x.join(' '); }).join('L') + 'L' + q[q.length - 1][0] + ' ' + B + 'L' + q[0][0] + ' ' + B + 'Z" fill="#BFE3F8" opacity=".35"/><polyline points="' + q.map(function (x) { return x.join(','); }).join(' ') + '" fill="none" stroke="#205C80" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'; });
    data.forEach(function (r, i) { if (p[i]) s += '<circle cx="' + p[i][0] + '" cy="' + p[i][1] + '" r="5" fill="' + (i === akhir ? '#F4CF2C' : '#fff') + '" stroke="#205C80" stroke-width="2.5"><title>' + esc(r.label) + ': ' + r.nilai + '</title></circle>'; if (!(i % lom)) s += '<text x="' + (K + 26 + lb * i).toFixed(1) + '" y="' + (B + 20) + '" text-anchor="middle">' + esc(r.label) + '</text>'; });
    return '<svg class="grafik" viewBox="0 0 ' + W_ + ' ' + H + '" role="img" aria-label="' + esc((op.judul || 'Grafik garis') + ': ' + data.map(function (r) { return r.label + ' ' + (r.nilai === '' ? 'tidak ada data' : r.nilai); }).join(', ')) + '">' + s + '</svg>';
  };
  UI.lihatBerkas = function (id, judul) {
    var d = UI.dialog({ judul: judul || 'Berkas', lebar: true, isi: '<div class="rangka" style="height:300px"></div>' });
    CC.Foto.ambil(id).then(function (b) { var u = URL.createObjectURL(CC.Foto.blob(b.data)); d.isi.innerHTML = /^image/.test(b.mime) ? '<img src="' + b.data + '" alt="' + esc(b.nama) + '" style="margin:auto;max-height:70dvh;border-radius:8px">' : '<iframe src="' + u + '" title="' + esc(b.nama) + '" style="width:100%;height:68dvh;border:0"></iframe>'; d.kaki.innerHTML = '<a class="btn garis" href="' + u + '" download="' + esc(b.nama) + '">' + ic('download') + 'Unduh</a>'; }).catch(function (e) { d.isi.innerHTML = '<div class="catatan gagal">' + ic('error') + esc(e.message) + '</div>'; });
  };
})(window, document);
