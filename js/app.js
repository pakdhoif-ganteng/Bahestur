/* app.js — Kerangka aplikasi: router instan, menu per peran, masuk/daftar, akun saya, dan PWA. */
(function (W, D) {
  'use strict';
  var CC = W.CC, U = CC.U, UI = CC.UI, API = CC.API, Data = CC.Data, Sesi = CC.Sesi, Foto = CC.Foto, Q = CC.Q, T = CC.T, esc = U.esc, ic = U.ic, qs = U.qs, qsa = U.qsa;
  var A = CC.App = {}, H = A.H = {}, HST = {}, PERAN = { ADMIN: 'Admin', COACH: 'Coach', BENDAHARA: 'Bendahara', WALI: 'Orang Tua/Wali', MURID: 'Murid' };
  A.PERAN = PERAN; A.peran = function () { return Sesi.me ? Sesi.me.peran : ''; };

  /* ============================ MENU ============================ */
  var M = { beranda: ['Beranda', 'home'], persetujuan: ['Pendaftaran', 'how_to_reg'], pemain: ['Data Pemain', 'groups'], coach: ['Coach & Akun', 'sports'], ku: ['Kelompok Umur', 'category'], jadwal: ['Jadwal', 'calendar_month'], scan: ['Scan QR', 'qr_code_scanner'], presensi: ['Presensi', 'fact_check'], akademi: ['Akademi', 'school'], rapor: ['Rapor', 'assignment'], turnamen: ['Turnamen', 'emoji_events'], jurnal: ['Jurnal Disiplin', 'task_alt'], tagihan: ['Tagihan', 'receipt_long'], laporan: ['Laporan', 'bar_chart'], notif: ['Notifikasi & CRM', 'chat'], pengumuman: ['Pengumuman', 'campaign'], studio: ['Studio Halaman Depan', 'web'], asisten: ['Asisten AI', 'smart_toy'], atur: ['Pengaturan', 'settings'], hadir: ['Kehadiran & Kartu QR', 'qr_code_2'], testimoni: ['Testimoni', 'format_quote'], akun: ['Akun Saya', 'account_circle'], ultah: ['Ulang Tahun', 'cake'], kas: ['Buku Kas', 'account_balance_wallet'], lembaga: ['Profil Lembaga', 'corporate_fare'], berkasku: ['Berkasku', 'folder_shared'], rating: ['TOP Rating Atlet', 'leaderboard'], album: ['Album Turnamen', 'photo_library'], cek: ['Cek Keaslian', 'verified'] };
  var MENU = {
    ADMIN: [['', ['beranda', 'persetujuan']], ['Pembinaan', ['pemain', 'ku', 'jadwal', 'presensi', 'akademi', 'rapor', 'rating', 'turnamen', 'album', 'jurnal']], ['Keuangan & laporan', ['tagihan', 'kas', 'laporan']], ['Komunikasi', ['ultah', 'notif', 'pengumuman', 'studio', 'asisten']], ['Lembaga & sistem', ['lembaga', 'berkasku', 'cek', 'coach', 'atur']]],
    COACH: [['', ['beranda', 'jadwal', 'scan', 'presensi']], ['Pembinaan', ['pemain', 'akademi', 'rapor', 'rating', 'turnamen', 'jurnal']], ['Lainnya', ['laporan', 'berkasku', 'pengumuman', 'cek']]],
    BENDAHARA: [['', ['beranda', 'tagihan', 'kas']], ['Lainnya', ['berkasku', 'pengumuman', 'cek']]],
    WALI: [['', ['beranda', 'akademi', 'jurnal', 'rapor', 'rating', 'hadir', 'jadwal']], ['Administrasi', ['berkasku', 'tagihan', 'turnamen', 'pengumuman', 'testimoni', 'cek']]],
    MURID: [['', ['beranda', 'akademi', 'jurnal', 'rapor', 'rating', 'hadir', 'jadwal']], ['Lainnya', ['berkasku', 'turnamen', 'pengumuman', 'cek']]]
  };
  var BAWAH = { ADMIN: ['beranda', 'presensi', 'pemain', 'laporan'], COACH: ['beranda', 'jadwal', 'scan', 'rapor'], BENDAHARA: ['beranda', 'tagihan', 'kas', 'berkasku'], WALI: ['beranda', 'akademi', 'jurnal', 'rapor'], MURID: ['beranda', 'akademi', 'jurnal', 'rapor'] };
  var LBL = { WALI: { turnamen: 'Turnamen & Berkas', akademi: 'Akademi' }, MURID: { turnamen: 'Turnamen', testimoni: '' } }, LBL_B = { akademi: 'Belajar', jurnal: 'Jurnal', pemain: 'Pemain', scan: 'Scan' };
  function labelM(id) { return (LBL[A.peran()] && LBL[A.peran()][id]) || M[id][0]; }
  function menuKu() { return (MENU[A.peran()] || []).reduce(function (a, g) { return a.concat(g[1]); }, []).concat(['akun']); }
  function badge(id) { var b = (Sesi.boot && Sesi.boot.badge) || {}; return { persetujuan: b.persetujuan, tagihan: b.tagihan, studio: b.studio, ultah: b.ultah }[id] || 0; }

  /* ============================ ANAK TERPILIH (wali/murid) ============================ */
  A.daftarAnak = function () { return (Sesi.boot && Sesi.boot.anak) || []; };
  A.anakPilih = function () { var id = ''; try { id = sessionStorage.getItem('ssb_anak') || ''; } catch (e) { } var a = A.daftarAnak(); return a.length && a[0].id !== id && a.some(function (x) { return x.id === id; }) ? id : ''; };
  A.anak = function () { var a = A.daftarAnak(); return A.anakPilih() || (a[0] && a[0].id) || ''; };
  A.pilihAnak = function () { var a = A.daftarAnak(), k = A.anak(); return a.length < 2 ? '' : '<div class="chips" role="group" aria-label="Pilih anak">' + a.map(function (x) { return '<button type="button" data-anak="' + x.id + '" class="' + (x.id === k ? 'on' : '') + '" aria-pressed="' + (x.id === k) + '">' + esc(x.nama) + ' · ' + esc(x.ku || '-') + '</button>'; }).join('') + '</div>'; };
  A.tanpaAnak = function () { var t = (Sesi.boot && Sesi.boot.menunggu) || []; return '<div class="kartu">' + UI.kosong(t.length ? 'Menunggu persetujuan pengurus' : 'Belum ada data anak', t.length ? 'Data ' + esc(t.map(function (x) { return x.nama; }).join(', ')) + ' sedang diperiksa. Kami kabari lewat WhatsApp atau email.' : 'Tambahkan data anak atau masukkan kode klaim di menu <a href="#/akun">Akun Saya</a>.') + '</div>'; };

  /* ============================ ROUTER ============================ */
  var R = CC.Router = { seq: 0, id: '', q: {}, tujuan: '' };
  R.daftar = function (id, d) { d.id = id; H[id] = d; };
  R.urai = function () { var h = location.hash.replace(/^#\/?/, ''), i = h.indexOf('?'), q = {}; (i < 0 ? '' : h.slice(i + 1)).split('&').forEach(function (p) { if (!p) return; var j = p.indexOf('='); q[decodeURIComponent(p.slice(0, j))] = decodeURIComponent(p.slice(j + 1)); }); return { id: (i < 0 ? h : h.slice(0, i)) || 'beranda', q: q }; };
  R.alamat = function (id, q) { var s = Object.keys(q || {}).filter(function (k) { return q[k] !== '' && q[k] !== undefined && q[k] !== null; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&'); return '#/' + id + (s ? '?' + s : ''); };
  R.ke = function (id, q, ganti) { var u = R.alamat(id, q); if (location.hash === u) return R.tampilkan(); if (ganti) { history.replaceState(null, '', u); R.tampilkan(); } else location.hash = u; };
  R.set = function (ub) { R.ke(R.id, Object.assign({}, R.q, ub), true); };
  R.muat = function (id, q) { var d = H[id || R.id]; return d && d.muat ? d.muat(q || R.q, A.hst(id || R.id)) || [] : []; };
  A.hst = function (id) { return HST[id || R.id] || (HST[id || R.id] = {}); };
  function boleh(id) { return id === 'akun' || menuKu().indexOf(id) > -1 || (H[id] && H[id].induk && menuKu().indexOf(H[id].induk) > -1); }
  R.tampilkan = function (op) {
    op = op || {}; var u = R.urai(); if (/^cek-/.test(u.id)) return A.cekPublik(u); if (u.id === 'cek' && !API.token) return A.cekTerbuka(u); if (!API.token) return A.gerbang(u); if (!Sesi.boot) return A.muatBoot();
    if (u.id === 'masuk') { history.replaceState(null, '', '#/beranda'); u = R.urai(); } if (!H[u.id] || !boleh(u.id)) { u = { id: 'beranda', q: {} }; history.replaceState(null, '', '#/beranda'); }
    var d = H[u.id], isi = kerangka(), seq = ++R.seq, pindah = R.id !== u.id || op.baru, h = A.hst(u.id), gulir = W.scrollY; if (R.id && R.id !== u.id && H[R.id].tinggal) H[R.id].tinggal(); if (R.id !== u.id) UI.tutupSemua(); R.id = u.id; R.q = u.q; if (pindah) Data.dipakai = {};
    tandaMenu(); var judul = typeof d.judul === 'function' ? d.judul(u.q) : d.judul || labelM(u.id); qs('#judul').textContent = judul; D.title = judul + ' · ' + (Sesi.boot.klub.NAMA_KLUB || 'SIM-SSB'); qs('.topbar .kembali').hidden = !(d.induk || d.kembali && d.kembali(u.q));
    var t = setTimeout(function () { if (seq !== R.seq) return; if (pindah) isi.innerHTML = UI.rangka(d.rangka); else isi.classList.add('redup'); }, 90);
    return Promise.all(R.muat(u.id, u.q).map(function (x) { return Q(x[0], x[1], op.paksa ? { paksa: true } : null); })).then(function (data) {
      clearTimeout(t); if (seq !== R.seq) return; gambar(d, data, u.q, h, pindah && !op.diam); if (pindah && !op.diam) W.scrollTo(0, 0); else W.scrollTo(0, gulir);
    }).catch(function (e) { clearTimeout(t); if (seq !== R.seq || !API.token) return; console.warn(e); isi.classList.remove('redup'); isi.innerHTML = '<div class="hal"><div class="kartu"><div class="kosong">' + ic(e.code === 'JARINGAN' ? 'wifi_off' : 'error') + '<b>' + (e.code === 'JARINGAN' ? 'Belum tersambung' : 'Halaman gagal dimuat') + '</b><span>' + esc(e.message) + '</span><button type="button" class="btn" data-ulang>Coba lagi</button></div></div></div>'; });
  };
  function gambar(d, data, q, h, anim) {
    var isi = qs('#isi'), el = D.createElement('div'); el.className = 'hal'; if (!anim) el.style.animation = 'none'; el.innerHTML = d.render(data, q, h); isi.classList.remove('redup'); isi.replaceChildren(el); R.data = data; if (d.pasang) d.pasang(el, data, q, h); Foto.pasang(el);
  }
  /** Gambar ulang dari data yang sudah ada (filter lokal, tab lokal). */
  R.ulang = function () { if (R.id && R.data) { var y = W.scrollY; gambar(H[R.id], R.data, R.q, A.hst(), false); W.scrollTo(0, y); } };
  var diam = U.debounce(function () { if (!R.id || !API.token) return; var a = D.activeElement, d = H[R.id]; if (qs('.lapis') || (d.tahan && d.tahan(A.hst())) || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest('#isi'))) { diam(); return; } R.tampilkan({ diam: true }); }, 140);
  Data.saatBerubah = function (k) { if (k.indexOf('auth.boot|') === 0) return; var ada = R.muat().some(function (x) { return Data.kunci(x[0], x[1]) === k; }); if (ada) diam(); };
  /** Tulis + data halaman ini diperbarui dalam satu panggilan. */
  A.tulis = function (aksi, payload, pesan, op) {
    op = op || {}; var muat = (op.muat || R.muat()).slice(0, 5); if (op.boot) muat = muat.concat([['auth.boot', {}]]); var asal = R.id;
    return T(aksi, payload, { sesudah: muat }).then(function (d) { if (op.boot) { var b = Data.ada('auth.boot', {}); if (b) Sesi.terapkanBoot(b); } if (pesan) UI.toast(typeof pesan === 'function' ? pesan(d) : pesan); if (asal === R.id && !op.tanpaGambar) return R.tampilkan({ diam: true }).then(function () { return d; }); return d; });
  };
  A.sibuk = UI.sibuk;

  /* ============================ KERANGKA ============================ */
  A.logo = function () { var k = Sesi.boot && Sesi.boot.klub; return k && k.LOGO_URL ? '<img src="' + esc(U.gambarDrive(k.LOGO_URL, 200)) + '" alt="Logo klub" referrerpolicy="no-referrer">' : '<img src="' + U.gambar('img/logo.webp') + '" alt="Logo klub">'; };
  function kerangka() {
    var isi = qs('#isi'); if (isi && qs('.rangka-app').dataset.uid === Sesi.uid) return isi; var me = Sesi.me;
    qs('#app').innerHTML = '<div class="rangka-app" data-uid="' + esc(Sesi.uid) + '"><aside class="sisi"><a class="lg" href="#/beranda" style="text-decoration:none"><span>' + A.logo() + '</span><div><b>SIM-SSB</b><small>' + esc((Sesi.boot.klub.NAMA_KLUB || 'Bahestur').replace(/^SSB\s+/i, '').toUpperCase()) + ' FC</small></div></a><nav class="menu" aria-label="Menu aplikasi"></nav><div class="keluar"><button type="button" data-keluar>' + ic('logout') + 'Keluar</button></div></aside>' +
      '<div class="utama"><header class="topbar"><button type="button" class="kembali" data-kembali aria-label="Kembali" hidden>' + ic('arrow_back') + '</button><h1 id="judul"></h1><button type="button" class="lonceng" data-lonceng aria-label="Pemberitahuan">' + ic('notifications') + '<span class="ttk" hidden></span></button><button type="button" class="saya" data-ke="akun" aria-label="Akun saya">' + Foto.ava(me.foto_id, me.nama) + '<span><b>' + esc(me.nama) + '</b><small>' + esc(PERAN[me.peran]) + '</small></span></button></header>' + (API.demo ? '<div class="pita-demo">Mode demo: data contoh di browser ini. <button type="button" data-reset-demo>Atur ulang</button></div>' : '') + '<main id="isi" tabindex="-1"></main></div><nav class="bawah" aria-label="Menu cepat"></nav></div>';
    gambarMenu(); pasangCs(); setTimeout(cekPengumuman, 1500); return qs('#isi');
  }
  function gambarMenu() {
    var m = qs('.menu'); if (!m) return; m.innerHTML = MENU[A.peran()].map(function (g) { return (g[0] ? '<div class="gr">' + g[0] + '</div>' : '') + g[1].map(function (id) { var n = badge(id); return '<a href="#/' + id + '" data-m="' + id + '">' + ic(M[id][1]) + '<span>' + esc(labelM(id)) + '</span>' + (n ? '<span class="n">' + n + '</span>' : '') + '</a>'; }).join(''); }).join('');
    qs('.bawah').innerHTML = BAWAH[A.peran()].map(function (id) { return '<a href="#/' + id + '" data-m="' + id + '"><span class="w">' + ic(M[id][1]) + '</span>' + esc(LBL_B[id] || labelM(id)) + '</a>'; }).join('') + '<button type="button" data-lain><span class="w">' + ic('apps') + '</span>Lainnya' + (menuKu().some(function (id) { return BAWAH[A.peran()].indexOf(id) < 0 && badge(id); }) ? '<span class="ttk"></span>' : '') + '</button>'; tandaMenu(); lonceng(); Foto.pasang(qs('.topbar'));
  }
  function tandaMenu() { var id = R.id && H[R.id] && H[R.id].induk || R.id; qsa('[data-m]').forEach(function (a) { var on = a.dataset.m === id; a.classList.toggle('aktif', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); var ak = qs('.menu a.aktif'), mn = qs('.menu'); if (ak && mn && (ak.offsetTop < mn.scrollTop || ak.offsetTop + ak.offsetHeight > mn.scrollTop + mn.clientHeight)) mn.scrollTop = ak.offsetTop - mn.clientHeight / 2; var l = qs('[data-lain]'); if (l) l.classList.toggle('aktif', !!id && BAWAH[A.peran()].indexOf(id) < 0); }
  function pasangCs() { var k = Sesi.boot.klub, s = { ADMIN: ['Cara menerbitkan rapor?', 'Bagaimana cara daftar?', 'Jadwal latihan kapan?'], COACH: ['Cara check-in coach?', 'Cara scan QR tanpa sinyal?', 'Cara mengisi rapor?'], BENDAHARA: ['Cara mencatat uang kas?', 'Cara memeriksa bukti bayar?'], WALI: ['Cara membayar iuran?', 'Cara mengisi jurnal?', 'Cara melihat rapor?', 'Jadwal latihan kapan?'], MURID: ['Cara belajar dan kuis?', 'Cara mengisi jurnal?', 'Kartu QR saya di mana?'] }; CC.CS.pasang({ aktif: k.CS_AKTIF === 'Ya', nama: k.CS_NAMA, sapaan: k.CS_SAPAAN, wa: k.WA_ADMIN, saran: s[A.peran()] }); }
  Sesi.saatBoot = function () { if (qs('.rangka-app')) { gambarMenu(); pasangCs(); } };

  /* ============================ PEMBERITAHUAN ============================ */
  function kunciBaca() { return 'ssb_baca_' + Sesi.uid; }
  function pgBaru() { var p = Data.ada('pengumuman.list', {}) || [], b = U.bacaLokal(kunciBaca()) || []; return p.filter(function (x) { return !x.lewat && b.indexOf(x.id) < 0; }); }
  function lonceng() { var t = qs('.lonceng .ttk'); if (t) t.hidden = !(pgBaru().length || menuKu().some(badge)); }
  function cekPengumuman() { if (API.token && qs('.rangka-app')) Q('pengumuman.list', {}, { diam: true }).then(lonceng).catch(function () { }); }
  function bukaLonceng() {
    Q('pengumuman.list', {}).then(function (p) {
      var b = [['persetujuan', 'pendaftaran menunggu persetujuan'], ['tagihan', A.peran() !== 'WALI' ? 'bukti bayar menunggu verifikasi' : 'tagihan belum dibayar'], ['ultah', 'orang berulang tahun hari ini'], ['studio', 'testimoni menunggu persetujuan']].filter(function (x) { return badge(x[0]) && boleh(x[0]); });
      p = p.filter(function (x) { return !x.lewat; }); U.simpanLokal(kunciBaca(), p.map(function (x) { return x.id; })); lonceng();
      var d = UI.dialog({ judul: 'Pemberitahuan', isi: b.map(function (x) { return '<a class="sesi" href="#/' + x[0] + '" data-tutup><span class="kotak ku-emas">' + badge(x[0]) + '</span><span class="tumbuh"><b>' + badge(x[0]) + ' ' + x[1] + '</b></span>' + ic('chevron_right') + '</a>'; }).join('') + p.slice(0, 12).map(A.pengumuman).join('') + (!b.length && !p.length ? UI.kosong('Tidak ada pemberitahuan') : ''), kaki: '<a class="btn garis" href="#/pengumuman" data-tutup>Semua pengumuman</a>' }); d.el.addEventListener('click', function () { });
    }).catch(UI.gagal);
  }
  A.pengumuman = function (x) { return '<div class="peng ' + (x.penting ? 'penting' : '') + '"><div class="baris antara"><b>' + esc(x.judul) + '</b><span class="redup-t">' + U.tgl(x.tanggal, 'p') + '</span></div><p>' + esc(x.isi) + '</p></div>'; };

  /* ============================ KOMPONEN HALAMAN ============================ */
  A.kartu = function (judul, isi, op) { op = op || {}; return '<section class="kartu ' + (op.kelas || '') + '">' + (judul ? '<header><h2>' + (op.ikon ? ic(op.ikon) : '') + esc(judul) + '</h2>' + (op.kanan || '') + '</header>' : '') + (op.polos ? isi : '<div class="dlm">' + isi + '</div>') + '</section>'; };
  A.stat = function (l, v, k, ikon, op) { op = op || {}; return '<' + (op.href ? 'a href="' + op.href + '"' : 'div') + ' class="kartu st"><div><div class="l">' + l + '</div><div class="v' + (/^Rp/.test(String(v)) ? ' panjang' : '') + '">' + v + '</div><div class="k ' + (op.awas ? 'awas' : '') + '">' + (k || '&nbsp;') + '</div></div><span class="kt ' + (op.emas ? 'emas' : '') + '">' + ic(ikon) + '</span></' + (op.href ? 'a' : 'div') + '>'; };
  A.opsiKu = function (semua) { var k = Sesi.boot.ku; if (A.peran() === 'COACH' && !semua) k = k.filter(function (x) { return Sesi.boot.ku_saya.indexOf(x.kode) > -1; }); return k.map(function (x) { return [x.kode, x.nama]; }); };
  A.saringKu = function (nilai, op) { op = op || {}; return '<select class="inp" data-q="' + (op.q || 'ku') + '" aria-label="Kelompok umur">' + (op.wajib ? '' : '<option value="">Semua KU</option>') + A.opsiKu().map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === nilai ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
  A.pilih = function (nama, nilai, opsi, label, atr) { return '<select class="inp" ' + (atr || 'data-q="' + nama + '"') + ' aria-label="' + esc(label) + '">' + opsi.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(nilai) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
  A.cari = function (h, teks) { return '<label class="cari">' + ic('search') + '<input class="inp" type="search" data-cari placeholder="' + esc(teks || 'Cari nama…') + '" value="' + esc(h.cari || '') + '" aria-label="' + esc(teks || 'Cari') + '"></label>'; };
  A.tabs = function (daftar, on, q) { return '<div class="tabs" role="tablist">' + daftar.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === on) + '" class="' + (t[0] === on ? 'on' : '') + '" data-qv="' + (q || 'tab') + '=' + t[0] + '">' + esc(t[1]) + (t[2] ? ' <span class="pil tunggu">' + t[2] + '</span>' : '') + '</button>'; }).join('') + '</div>'; };
  A.segmen = function (daftar, on, q, lokal) { return '<div class="segmen">' + daftar.map(function (t) { return '<button type="button" class="' + (String(t[0]) === String(on) ? 'on' : '') + '" data-' + (lokal ? 'hs' : 'qv') + '="' + q + '=' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>'; };
  /** Tabel dengan kotak cari: isi [data-tbl] di halaman, saring di perangkat. */
  A.tabel = function (el, h, op) {
    var w = qs(op.di || '[data-tbl]', el), c = qs('[data-cari]', el), saring = function () { var s = (h.cari || '').toLowerCase().trim(); return !s ? op.rows : op.rows.filter(function (r) { return (op.cari || ['nama']).some(function (k) { return String(r[k] || '').toLowerCase().indexOf(s) > -1; }); }); }, semua = op.rows, t = UI.tabel(w, Object.assign({}, op, { rows: saring() }));
    if (c) c.oninput = U.debounce(function () { h.cari = c.value; op.rows = semua; t.ganti(saring()); }, 120); return t;
  };
  A.sesi = function (j, op) {
    op = op || {}; var k = (Sesi.boot.ku.filter(function (x) { return x.kode === j.ku; })[0] || {}).warna || 'biru';
    return '<' + (op.href ? 'a href="' + op.href + '"' : 'div') + ' class="sesi ' + (j.status === 'Batal' ? 'batal' : '') + '"><span class="kotak ku-' + k + '">' + (op.tgl ? esc(U.tgl(j.tanggal, 'px').split(' ')[0]) + '<small>' + esc(U.tgl(j.tanggal, 'px').split(' ')[1]) + '</small>' : esc(j.ku)) + '</span><span class="tumbuh"><b>' + esc(j.judul || j.jenis) + (op.tgl ? ' · ' + esc(j.ku) : '') + '</b><span class="inf"><span>' + ic('schedule') + (op.hari ? U.HARI[U.hariKe(j.tanggal)] + ', ' : '') + esc(j.jam_mulai) + '–' + esc(j.jam_selesai) + '</span>' + (j.lapangan ? '<span>' + ic('location_on') + esc(j.lapangan) + '</span>' : '') + (j.coach ? '<span>' + ic('person') + esc(j.coach) + '</span>' : '') + '</span>' + (j.catatan ? '<small class="redup-t">' + esc(j.catatan) + '</small>' : '') + '</span>' + (op.kanan || '') + '</' + (op.href ? 'a' : 'div') + '>';
  };
  A.bagikan = function (hp, teks) { W.open(U.wa(hp, teks), '_blank', 'noopener'); };
  A.appUrl = function () { var u = (Sesi.boot && Sesi.boot.klub.APP_URL) || location.href.split('#')[0].replace(/[?].*$/, '').replace(/app\.html$/, ''); return u.replace(/\/?$/, '/'); };

  /* ============================ PERISTIWA GLOBAL ============================ */
  D.addEventListener('click', function (e) {
    var x = function (s) { return e.target.closest(s); }, t;
    if ((t = x('[data-anak]'))) { try { sessionStorage.setItem('ssb_anak', t.dataset.anak); } catch (er) { } R.tampilkan(); return; }
    if ((t = x('[data-qv]'))) { var a = t.dataset.qv.split('='), u = {}; u[a[0]] = a.slice(1).join('='); R.set(u); return; }
    if ((t = x('[data-hs]'))) { var b = t.dataset.hs.split('='); A.hst()[b[0]] = b.slice(1).join('='); R.ulang(); return; }
    if ((t = x('[data-ke]'))) { R.ke(t.dataset.ke); return; } if (x('[data-ulang]')) { R.tampilkan({ paksa: true, baru: true }); return; } if (x('[data-kembali]')) { if (H[R.id].induk) R.ke(H[R.id].induk); else R.ke(R.id); return; }
    if (x('[data-lonceng]')) { bukaLonceng(); return; } if (x('[data-lain]')) { menuLain(); return; } if (x('[data-keluar]')) { keluar(); return; } if (x('[data-reset-demo]')) { UI.konfirmasi('Semua perubahan di demo ini akan kembali ke data contoh awal.', { judul: 'Atur ulang demo?', ok: 'Atur ulang' }).then(function (y) { if (y) W.DemoServer.reset(); }); return; }
    if ((t = x('#isi [data-a]')) && !t.closest('[data-tbl], .tbl')) { var d = H[R.id], f = d.aksi && d.aksi[t.dataset.a]; if (f) f(t.dataset, t, R.data, A.hst()); }
  });
  D.addEventListener('change', function (e) { var t = e.target.closest('#isi [data-q]'); if (t) { var u = {}; u[t.dataset.q] = t.value; R.set(u); } });
  function menuLain() { var b = BAWAH[A.peran()], l = menuKu().filter(function (id) { return b.indexOf(id) < 0; }); UI.dialog({ judul: 'Menu lainnya', isi: '<div class="menu-lain">' + l.map(function (id) { return '<a href="#/' + id + '" data-tutup>' + ic(M[id][1]) + esc(labelM(id)) + (badge(id) ? '<span class="n">' + badge(id) + '</span>' : '') + '</a>'; }).join('') + '<button type="button" data-tutup data-keluar>' + ic('logout') + 'Keluar</button></div>' }); }
  function keluar() { UI.konfirmasi('Anda perlu masuk lagi untuk membuka aplikasi di perangkat ini.', { judul: 'Keluar dari aplikasi?', ok: 'Keluar' }).then(function (y) { if (y) akhiri(); }); }
  function akhiri(pesan) { if (H[R.id] && H[R.id].tinggal) H[R.id].tinggal(); Sesi.hapus(); HST = {}; R.id = ''; R.seq++; Foto.c = {}; UI.tutupSemua(); CC.CS.hapus(); location.hash = '#/masuk'; A.gerbang({ id: 'masuk', q: {} }); if (pesan) UI.toast(pesan, 'info'); }
  Sesi.saatBerakhir = function (p) { akhiri(p || 'Sesi berakhir. Silakan masuk lagi.'); };
  W.addEventListener('hashchange', function () { R.tampilkan(); });
  /* Ambil lebih dulu saat kursor/jari mendekati menu. */
  var niat = {}; ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) { D.addEventListener(ev, function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !API.token || !Sesi.boot) return; var h = a.getAttribute('href').slice(2), i = h.indexOf('?'), id = i < 0 ? h : h.slice(0, i); if (!H[id] || !boleh(id) || id === R.id || Date.now() - (niat[h] || 0) < 30000) return; niat[h] = Date.now(); var q = {}; if (i > -1) h.slice(i + 1).split('&').forEach(function (p) { var b = p.split('='); q[b[0]] = decodeURIComponent(b[1] || ''); }); try { Data.prefetch(R.muat(id, q), true); } catch (x) { } }, { passive: true }); });
  /* Pemeriksaan ringan: 60 dtk saat aktif, 180 dtk saat diam, hanya bila tab terlihat. */
  var gerak = Date.now(), cekT = 0; ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) { W.addEventListener(ev, function () { gerak = Date.now(); }, { passive: true }); });
  setInterval(function () { if (D.hidden || !API.token || !Sesi.boot || API.putus && navigator.onLine === false) return; var j = Date.now() - gerak > 120000 ? 180000 : 60000; if (Date.now() - cekT < j) return; cekT = Date.now(); segarkanBoot(); }, 15000);
  function segarkanBoot() { return Data._jaringan('auth.boot', {}, Data.kunci('auth.boot', {}), true).then(function (b) { if (b && API.token) { Sesi.terapkanBoot(b); lonceng(); } }); }

  /* ============================ MASUK & DAFTAR ============================ */
  function tujuanMuat() { var u = R.urai(), id = H[u.id] ? u.id : 'beranda'; if (id === 'akun' || /anak|WALI/.test(String(H[id].perluAnak || ''))) id = 'beranda'; return id === 'beranda' ? [['dash.data', {}]] : []; }
  A.masuk = function (aksi, payload) {
    Data.hapusSemua(); var muat = tujuanMuat();
    return T(aksi, payload, { lengkap: true, sesudah: [['auth.boot', {}]].concat(muat), tanpaBasi: true }).then(function (res) {
      var d = res.data; if (d.status !== 'Aktif') return d; Sesi.mulai(d.token, d.me); var s = res.sesudah || []; Data.setelahTulis([['auth.boot', {}]].concat(muat), s);
      if (s[0] && s[0].ok) Sesi.terapkanBoot(s[0].data); if (R.urai().id === 'masuk') history.replaceState(null, '', '#/beranda'); return R.tampilkan({ baru: true }).then(function () { setTimeout(prefetchAwal, 700); return d; });
    });
  };
  function prefetchAwal() { if (!Sesi.boot) return; Data.prefetch(BAWAH[A.peran()].slice(1).reduce(function (a, id) { try { return a.concat(H[id] ? R.muat(id, {}) : []); } catch (e) { return a; } }, []).slice(0, 8)); }
  A.muatBoot = function () { qs('#app').innerHTML = '<div class="publik"><div class="kosong"><img src="' + U.gambar('img/logo.webp') + '" alt="" style="width:110px"><b>Memuat aplikasi…</b></div></div>'; return Q('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); R.tampilkan({ baru: true }); prefetchAwal(); }).catch(function (e) { if (!API.token) return; qs('#app').innerHTML = '<div class="publik"><div class="kartu">' + ic('wifi_off') + '<h2>Belum tersambung</h2><p>' + esc(e.message) + '</p><button type="button" class="btn" onclick="location.reload()">Coba lagi</button></div></div>'; }); };

  var G = { tab: 'masuk', tiket: null, darurat: false, publik: null };
  var POSISI = ['Kiper', 'Bek', 'Gelandang', 'Penyerang'];
  A.fieldAnak = function (awal) { return [{ k: 'nama_anak', label: 'Nama lengkap anak', wajib: true, atr: 'maxlength="80"' }, { k: 'tgl_lahir', label: 'Tanggal lahir', tipe: 'date', wajib: true, bantu: 'Menentukan kelompok umur.' }, { k: 'posisi', label: 'Posisi bermain', tipe: 'pilih', kosong: 'Belum tahu', opsi: POSISI }, { k: 'foto', label: 'Foto anak (opsional)', tipe: 'foto' }, { k: 'hubungan', label: 'Hubungan dengan anak', tipe: 'pilih', opsi: ['Ayah', 'Ibu', 'Wali'] }].concat(awal || []); };
  A.fieldSetuju = [{ k: 'setuju', tipe: 'cek', wajib: true, label: 'Saya setuju data dan foto anak dikelola SSB untuk keperluan pembinaan.' }];
  A.payloadAnak = function (v, klaim) { return klaim ? { kode_klaim: v.kode_klaim, hubungan: v.hubungan, setuju: v.setuju } : { anak: { nama: v.nama_anak, tgl_lahir: v.tgl_lahir, posisi: v.posisi }, foto: v.foto, foto_mini: v.foto_mini, hubungan: v.hubungan, setuju: v.setuju, setuju_publikasi: v.setuju_publikasi }; };
  A.fieldKlaim = [{ k: 'kode_klaim', label: 'Kode klaim pemain', wajib: true, penuh: true, atr: 'maxlength="16" autocapitalize="characters" autocomplete="off"', bantu: 'Kode dari pengurus SSB untuk anak yang datanya sudah tercatat.' }, { k: 'hubungan', label: 'Hubungan dengan anak', tipe: 'pilih', opsi: ['Ayah', 'Ibu', 'Wali'] }];
  A.fieldPublikasi = { k: 'setuju_publikasi', tipe: 'cek', label: 'Foto anak boleh tampil di halaman publik SSB (opsional).' };
  A.gerbang = function (u) {
    if (u && u.q.tab && /^(masuk|daftar|klaim)$/.test(u.q.tab) && !G.tiket) G.tab = u.q.tab; CC.CS.pasang({ aktif: false });
    var k = (G.publik && G.publik.klub) || { NAMA_KLUB: 'SSB Bahestur', TAGLINE: 'Football Club' }, isi;
    if (G.hasil) isi = '<div class="tengah" style="display:grid;gap:14px;justify-items:center"><span class="cap" style="width:78px;height:78px;border-radius:50%;background:#FEF9C3;color:#854D0E;display:grid;place-items:center">' + ic('pending') + '</span><h2>Menunggu persetujuan</h2><p>Terima kasih, ' + esc(G.hasil) + '. Pengurus sedang memeriksa pendaftaran Anda. Kami kabari lewat WhatsApp atau email setelah disetujui.</p><button type="button" class="btn garis" data-g="ulang">Kembali ke halaman masuk</button></div>';
    else {
      isi = '<div class="segmen" role="tablist">' + [['masuk', 'Masuk'], ['daftar', 'Daftar Baru'], ['klaim', 'Klaim Pemain Lama']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (G.tab === t[0]) + '" class="' + (G.tab === t[0] ? 'on' : '') + '" data-g-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
      if (G.tab === 'masuk') isi += G.darurat ? '<form data-f="darurat" novalidate style="display:grid;gap:14px"><div class="catatan">' + ic('key') + 'Akses darurat hanya untuk pengurus. Terkunci 15 menit setelah 5 kali salah.</div>' + UI.form([{ k: 'username', label: 'Nama pengguna', wajib: true, penuh: true, nilai: 'darurat', atr: 'autocomplete="username"' }, { k: 'password', label: 'Kata sandi', tipe: 'password', wajib: true, penuh: true, atr: 'autocomplete="current-password"' }]) + '<button class="btn lebar">Masuk</button><button type="button" class="btn polos" data-g="biasa">Kembali</button></form>'
        : '<div id="gsi"></div><div class="atau">atau dengan email dan PIN</div><form data-f="pin" novalidate style="display:grid;gap:14px">' + UI.form([{ k: 'email', label: 'Email', tipe: 'email', wajib: true, penuh: true, atr: 'autocomplete="username" inputmode="email"' }, { k: 'pin', label: 'PIN 6 angka', tipe: 'password', wajib: true, penuh: true, atr: 'inputmode="numeric" maxlength="6" autocomplete="current-password"' }]) + '<button class="btn lebar">Masuk</button></form>' + (API.demo ? '<div class="catatan peringatan" style="display:grid"><b>Coba sebagai:</b><div class="chips" style="flex-wrap:wrap">' + Object.keys(W.DemoServer.akun).map(function (a) { return '<button type="button" data-demo="' + a + '">' + esc(W.DemoServer.akun[a].label) + '</button>'; }).join('') + '</div></div>' : '') + '<p class="redup-t tengah">Belum membuat PIN? Masuk dengan Google dulu, lalu buat PIN di Akun Saya. <button type="button" class="btn polos kecil" data-g="darurat">Akses darurat</button></p>';
      else if (!G.tiket) isi += '<div><h3>' + (G.tab === 'klaim' ? 'Anak sudah terdaftar di SSB?' : 'Daftarkan anak Anda') + '</h3><p style="margin-top:4px">' + (G.tab === 'klaim' ? 'Masuk dengan akun Google Anda, lalu masukkan kode klaim dari pengurus.' : 'Langkah 1 dari 2: pastikan email Anda lewat Google. Setelah itu isi data wali dan anak.') + '</p></div><div id="gsi"></div><div class="catatan">' + ic('info') + 'Akun dibuat atas nama orang tua atau wali. Satu akun bisa untuk beberapa anak.</div>';
      else {
        var f = G.tab === 'klaim' ? A.fieldKlaim.concat(A.fieldSetuju) : A.fieldAnak().concat(A.fieldSetuju, [A.fieldPublikasi]); G.f = [{ k: 'nama', label: 'Nama wali', wajib: true, nilai: G.tiket.nama, atr: 'maxlength="80" autocomplete="name"' }, { k: 'no_wa', label: 'Nomor WhatsApp', tipe: 'tel', wajib: true, atr: 'placeholder="08…" inputmode="tel" autocomplete="tel"' }]; G.f2 = f;
        isi += (G.tiket.alasan ? '<div class="catatan gagal">' + ic('info') + 'Pendaftaran sebelumnya ditolak: ' + esc(G.tiket.alasan) + '</div>' : '') + '<div class="catatan berhasil">' + ic('check_circle') + 'Email terverifikasi: ' + esc(G.tiket.email) + '</div><form data-f="daftar" novalidate style="display:grid;gap:16px"><div class="bagian-f">' + ic('person') + 'Data wali</div>' + UI.form(G.f) + '<div class="bagian-f">' + ic('sports_soccer') + (G.tab === 'klaim' ? 'Data klaim' : 'Data anak') + '</div>' + UI.form(f) + '<button class="btn kuning lebar">Kirim Pendaftaran ' + ic('arrow_forward') + '</button></form><div class="catatan">' + ic('schedule') + 'Setelah dikirim, status akun Menunggu sampai disetujui pengurus.</div>';
      }
    }
    qs('#app').innerHTML = '<div class="gerbang"><section class="kiri"><a class="merek" href="index.html"><span><img src="' + U.gambar('img/logo.webp') + '" alt="Logo"></span><div><b>' + esc(k.NAMA_KLUB) + '</b><small>' + esc(k.TAGLINE || 'Football Club') + '</small></div></a><h1>Satu aplikasi untuk pemain, orang tua, dan pelatih</h1><ul>' + [['qr_code_scanner', 'Kehadiran tercatat', 'Coach check-in di lapangan, pemain cukup menunjukkan kartu QR.'], ['radar', 'Rapor empat pilar', 'Teknik, fisik, taktik, dan mental dalam satu grafik.'], ['play_circle', 'Akademi digital', 'Video, materi, dan kuis sesuai kelompok umur.'], ['task_alt', 'Jurnal disiplin', 'Kebiasaan baik harian yang diparaf orang tua.']].map(function (x) { return '<li><span>' + ic(x[0]) + '</span><div><b>' + x[1] + '</b><p>' + x[2] + '</p></div></li>'; }).join('') + '</ul></section><section class="kn"><div class="kartu kotak">' + isi + '</div><p style="margin-top:16px"><a href="index.html">← Kembali ke halaman depan</a></p></section></div>'; D.title = 'Masuk · ' + k.NAMA_KLUB; tombolGoogle();
  };
  function tombolGoogle() {
    var w = qs('#gsi'); if (!w) return;
    if (API.demo) { w.innerHTML = '<button type="button" class="tgoogle" data-g="demo-google"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.8-6.8C35.7 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.7 24c0-1.6.3-3.1.8-4.6l-7.9-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>Masuk dengan Google (demo)</button>'; w.style.display = 'block'; return; }
    var pub = G.publik; if (!pub) { w.innerHTML = '<div class="rangka" style="height:44px;width:280px;border-radius:99px"></div>'; return; }
    if (!pub.google_client_id) { w.innerHTML = '<div class="catatan peringatan">' + ic('info') + 'Login Google belum diatur pengurus. ' + (G.tab === 'masuk' ? 'Pakai email dan PIN.' : 'Pendaftaran lewat aplikasi belum bisa dipakai.') + '</div>'; return; }
    U.muatSkrip('https://accounts.google.com/gsi/client').then(function () { if (!qs('#gsi')) return; W.google.accounts.id.initialize({ client_id: pub.google_client_id, callback: function (r) { google(r.credential); } }); w.innerHTML = ''; W.google.accounts.id.renderButton(w, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: G.tab === 'masuk' ? 'signin_with' : 'continue_with', width: Math.min(360, w.clientWidth || 320), locale: 'id' }); }).catch(function () { w.innerHTML = '<div class="catatan gagal">' + ic('wifi_off') + 'Tombol Google gagal dimuat. Periksa koneksi, lalu muat ulang halaman.</div>'; });
  }
  function google(cred, btn) { return UI.sibuk(btn || qs('#gsi .btn'), function () { var k = qs('.gerbang .kotak'); if (k) k.style.opacity = '.55'; return A.masuk('auth.google', { credential: cred }).then(function (d) { if (d.status === 'Aktif') return; if (d.status === 'Menunggu') G.hasil = d.nama; else { G.tiket = d; if (G.tab === 'masuk') { G.tab = 'daftar'; UI.toast('Email ini belum terdaftar. Lengkapi pendaftaran.', 'info'); } } A.gerbang(); }).catch(function (e) { if (k) k.style.opacity = ''; throw e; }); }); }
  D.addEventListener('click', function (e) {
    var t = e.target.closest('[data-g-tab]'), g = e.target.closest('[data-g]'), d = e.target.closest('[data-demo]');
    if (t) { G.tab = t.dataset.gTab; G.darurat = false; A.gerbang(); return; }
    if (d) { var a = W.DemoServer.akun[d.dataset.demo], f = qs('[data-f=pin]'); qs('[name=email]', f).value = a.email; qs('[name=pin]', f).value = a.pin; qs('button.lebar', f).click(); return; }
    if (!g) return; var x = g.dataset.g; if (x === 'darurat') { G.darurat = true; A.gerbang(); } else if (x === 'biasa') { G.darurat = false; A.gerbang(); } else if (x === 'ulang') { G.hasil = G.tiket = null; G.tab = 'masuk'; A.gerbang(); }
    else if (x === 'demo-google') UI.dialogForm({ judul: 'Google (tiruan untuk demo)', awal: '<p class="redup-t">Di versi asli, jendela Google yang muncul. Di demo, tulis alamat Gmail contoh. Alamat yang belum terdaftar akan masuk ke formulir pendaftaran.</p>', fields: [{ k: 'email', label: 'Email', tipe: 'email', wajib: true, penuh: true, nilai: G.tab === 'masuk' ? 'wali@demo.id' : 'ortu.baru@gmail.com' }], tombol: 'Lanjut', simpan: function (v) { setTimeout(function () { google('demo:' + v.email.toLowerCase()); }, 10); } });
  });
  D.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault(); var b = qs('button.lebar', f), j = f.dataset.f; UI.galatForm(f);
    var fields = j === 'pin' ? [{ k: 'email', wajib: true }, { k: 'pin', wajib: true }] : j === 'darurat' ? [{ k: 'username', wajib: true }, { k: 'password', wajib: true }] : G.f.concat(G.f2);
    UI.sibuk(b, function () {
      return UI.baca(f, fields).then(function (v) {
        if (j === 'pin') return A.masuk('auth.pin', v).then(function (d) { if (d.status === 'Menunggu') { G.hasil = d.nama; A.gerbang(); } }); if (j === 'darurat') return A.masuk('auth.darurat', v);
        return T('daftar.kirim', Object.assign({ tiket: G.tiket.tiket, nama: v.nama, no_wa: v.no_wa }, A.payloadAnak(v, G.tab === 'klaim')), { tanpaBasi: true }).then(function (d) { G.hasil = d.nama; G.tiket = null; A.gerbang(); W.scrollTo(0, 0); });
      }).catch(function (er) { if (er.fields) { if (er.fields.nama && j === 'daftar') er.fields.nama_anak = er.fields.nama; UI.galatForm(f, er.fields); } throw er; });
    });
  });

  /* ============================ VERIFIKASI PUBLIK (QR rapor & kwitansi) ============================ */
  A.cekPublik = function (u) {
    var rapor = u.id === 'cek-rapor', app = qs('#app'); app.innerHTML = '<div class="publik"><div class="kartu"><div class="rangka" style="height:180px;width:100%"></div><p>Memeriksa keaslian…</p></div></div>'; D.title = 'Cek keaslian ' + (rapor ? 'rapor' : 'kwitansi');
    T(rapor ? 'rapor.cek' : 'kwitansi.verify', { kode: u.q.k || '' }).then(function (d) {
      var ok = !!d.asli, l = ok ? Object.keys(d).filter(function (k) { return k !== 'asli' && d[k] !== '' && d[k] !== null; }) : [], N = { no: 'Nomor', nama: 'Nama', periode: 'Periode', jumlah: 'Jumlah', tanggal: 'Tanggal', tgl_bayar: 'Tanggal bayar', untuk: 'Untuk', ku: 'Kelompok umur', rata: 'Rata-rata', terbit: 'Diterbitkan', no_kwitansi: 'Nomor kwitansi', klub: 'Klub', label: 'Periode', tagihan: 'Untuk pembayaran', coach: 'Penilai', status: 'Status', metode: 'Metode' };
      app.innerHTML = '<div class="publik"><div class="kartu"><img src="' + U.gambar('img/logo.webp') + '" alt="" width="72"><span class="cap" style="background:' + (ok ? '#DCFCE7;color:#166534' : '#FEE2E2;color:#991B1B') + '">' + ic(ok ? 'verified' : 'cancel') + '</span><h2>' + (ok ? 'Dokumen asli' : 'Dokumen tidak dikenali') + '</h2><p>' + (ok ? 'Dokumen ini tercatat di sistem ' + esc(d.klub || 'SSB Bahestur') + '.' : esc(d.pesan || 'Kode pada dokumen ini tidak cocok dengan catatan kami.')) + '</p>' + (ok ? '<dl class="dl">' + l.filter(function (k) { return k !== 'klub'; }).map(function (k) { return '<dt>' + esc(N[k] || k.replace(/_/g, ' ')) + '</dt><dd>' + esc(k === 'jumlah' ? U.rupiah(d[k]) : Array.isArray(d[k]) ? d[k].join(', ') : k === 'rata' ? U.angka(d[k]) : /^\d{4}-\d\d-\d\d/.test(d[k]) ? U.tgl(d[k]) : d[k]) + '</dd>'; }).join('') + '</dl>' : '') + '<a class="btn garis" href="index.html">Ke halaman depan</a></div></div>';
    }).catch(function (e) { app.innerHTML = '<div class="publik"><div class="kartu"><span class="cap" style="background:#FEE2E2;color:#991B1B">' + ic('cancel') + '</span><h2>' + (e.code === 'JARINGAN' ? 'Belum bisa diperiksa' : 'Dokumen tidak dikenali') + '</h2><p>' + esc(e.message) + '</p><a class="btn garis" href="index.html">Ke halaman depan</a></div></div>'; });
  };

  /** Cek keaslian tanpa login (app.html#/cek?k=SERIAL) dan sebagai menu di dalam aplikasi. */
  A.cekTerbuka = function (u) {
    D.title = 'Cek keaslian'; qs('#app').innerHTML = '<div class="publik"><div class="kartu" style="width:min(720px,100%);justify-items:stretch;text-align:left"><div class="tengah" style="display:grid;justify-items:center;gap:6px"><img src="' + U.gambar('img/logo.webp') + '" alt="" width="72"><h2>Cek Keaslian</h2><p>Nama atlet, Kartu ID, rapor, kwitansi, laporan, dan surat.</p></div>' + CC.Cek.html() + '<div class="baris" style="justify-content:center"><a class="btn garis kecil" href="index.html">Halaman depan</a><a class="btn polos kecil" href="#/masuk">Masuk aplikasi</a></div></div></div>'; CC.Cek.pasang(qs('#app'), u.q.k);
  };
  var cekAktif = null;
  R.daftar('cek', { muat: function () { return []; }, render: function () { return '<div class="kolom-2-1">' + A.kartu('Periksa dokumen atau nama', CC.Cek.html(), { ikon: 'verified' }) + A.kartu('Yang bisa diperiksa', '<ul class="daftar-cek">' + ['Nama lengkap atlet, untuk memastikan ia terdaftar', 'Kartu ID: serial KTA atau QR di kartu', 'Rapor dan kwitansi: serial atau QR di pojok kiri bawah', 'Laporan, album, dan surat: serial LAP, ALB, dan SRT'].map(function (x) { return '<li>' + ic('check_circle') + '<span>' + x + '</span></li>'; }).join('') + '</ul><p class="redup-t">Pengunjung umum memakai fitur yang sama di halaman depan, bagian Cek Keaslian, tanpa perlu masuk.</p><button type="button" class="btn garis" data-a="tautan">' + ic('content_copy') + 'Salin tautan halaman cek</button>', { ikon: 'info' }) + '</div>'; }, pasang: function (el, d, q) { cekAktif = CC.Cek.pasang(el, q.k); }, tinggal: function () { if (cekAktif) cekAktif.tutup(); }, aksi: { tautan: function () { U.salin(A.appUrl() + 'app.html#/cek').then(function () { UI.toast('Tautan disalin.'); }); } } });

  /* ============================ AKUN SAYA ============================ */
  var pasangPwa = null; W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pasangPwa = e; if (R.id === 'akun') R.ulang(); });
  R.daftar('akun', {
    judul: 'Akun Saya', muat: function () { return []; },
    render: function () {
      var me = Sesi.me, a = A.daftarAnak(), t = (Sesi.boot.menunggu || []), wali = me.peran === 'WALI';
      return '<div class="kolom-2-1"><div style="display:grid;gap:20px">' + A.kartu('Profil', '<div class="baris"><span class="ava besar"' + (me.foto_id ? ' data-foto="' + me.foto_id + '"' : '') + '>' + esc(U.inisial(me.nama)) + '</span><div class="tumbuh"><h3>' + esc(me.nama) + '</h3><p>' + esc(PERAN[me.peran]) + (me.jabatan ? ' · ' + esc(me.jabatan) : '') + '</p><p class="redup-t">' + esc(me.email) + (me.no_wa ? '<br>' + esc(U.hp(me.no_wa)) : '') + '</p></div></div>', { ikon: 'account_circle', kanan: me.id === 'DARURAT' ? '' : '<button type="button" class="btn garis kecil" data-a="profil">' + ic('edit') + 'Ubah</button>' }) +
        (wali ? A.kartu('Anak saya', a.map(function (x) { return '<div class="baris antara">' + UI.orang(x, esc(x.ku || 'Belum berkelompok') + (x.posisi ? ' · ' + esc(x.posisi) : '')) + '<button type="button" class="btn garis kecil" data-a="murid" data-id="' + x.id + '" data-nama="' + esc(x.nama) + '">Buat akun murid 13+</button></div>'; }).join('') + t.map(function (x) { return '<div class="baris antara"><span class="tebal">' + esc(x.nama) + '</span>' + UI.pil('Menunggu') + '</div>'; }).join('') + (!a.length && !t.length ? '<p>Belum ada data anak.</p>' : '') + '<div class="baris"><button type="button" class="btn kecil" data-a="anak">' + ic('person_add') + 'Tambah anak</button><button type="button" class="btn garis kecil" data-a="klaim">Punya kode klaim</button></div>', { ikon: 'family_restroom' }) : '') + '</div><div style="display:grid;gap:20px">' +
        (me.id === 'DARURAT' ? '<div class="catatan peringatan">' + ic('key') + 'Anda masuk lewat akses darurat. Buat akun admin di menu Coach &amp; Akun, lalu masuk dengan akun itu.</div>' : A.kartu('Keamanan', '<p>' + (me.punya_pin ? 'PIN aktif. Anda bisa masuk dengan email dan PIN.' : 'Buat PIN agar bisa masuk tanpa Google' + (wali ? ' dan memaraf jurnal anak' : '') + '.') + '</p><button type="button" class="btn ' + (me.punya_pin ? 'garis' : '') + '" data-a="pin">' + ic('lock') + (me.punya_pin ? 'Ganti PIN' : 'Buat PIN') + '</button><button type="button" class="btn garis" data-a="semua">' + ic('logout') + 'Keluar dari semua perangkat</button>', { ikon: 'shield' })) +
        A.kartu('Aplikasi', (pasangPwa ? '<button type="button" class="btn kuning" data-a="pwa">' + ic('download') + 'Pasang di perangkat ini</button>' : '<p>Pasang di HP: Android buka menu ⋮ lalu <b>Instal aplikasi</b>. iPhone buka di Safari, tekan Bagikan, lalu <b>Tambahkan ke Layar Utama</b>.</p>') + '<p class="redup-t">Versi ' + esc(CC.CFG.VERSI) + (API.versiServer ? ' · server ' + esc(API.versiServer) : '') + '</p><button type="button" class="btn garis" data-keluar>' + ic('logout') + 'Keluar</button>', { ikon: 'install_mobile' }) + '</div></div>';
    },
    aksi: {
      profil: function () { UI.dialogForm({ judul: 'Ubah profil', nilai: { nama: Sesi.me.nama, no_wa: U.hp(Sesi.me.no_wa), foto: Sesi.me.foto_id }, fields: [{ k: 'foto', label: 'Foto', tipe: 'foto', penuh: true }, { k: 'nama', label: 'Nama', wajib: true }, { k: 'no_wa', label: 'Nomor WhatsApp', tipe: 'tel' }], simpan: function (v) { return A.tulis('profil.simpan', v, 'Profil disimpan.', { boot: true }); } }); },
      pin: function () { var ada = Sesi.me.punya_pin; UI.dialogForm({ judul: ada ? 'Ganti PIN' : 'Buat PIN', fields: (ada ? [{ k: 'pinLama', label: 'PIN lama', tipe: 'password', wajib: true, penuh: true, atr: 'inputmode="numeric" maxlength="6" autocomplete="current-password"' }] : []).concat([{ k: 'pinBaru', label: 'PIN baru (6 angka)', tipe: 'password', wajib: true, atr: 'inputmode="numeric" maxlength="6" autocomplete="new-password"' }, { k: 'ulang', label: 'Ulangi PIN baru', tipe: 'password', wajib: true, atr: 'inputmode="numeric" maxlength="6" autocomplete="new-password"' }]), simpan: function (v) { if (v.pinBaru !== v.ulang) throw new CC.ApiError('VALIDATION', 'PIN baru dan ulangannya berbeda.', { ulang: 'Tidak sama.' }); return A.tulis('auth.pinAtur', { pinBaru: v.pinBaru, pinLama: v.pinLama }, 'PIN disimpan.', { boot: true }); } }); },
      semua: function (d, b) { UI.konfirmasi('Semua perangkat yang memakai akun ini, termasuk yang sekarang, harus masuk lagi.', { judul: 'Keluar dari semua perangkat?', ok: 'Keluar semua', bahaya: true }).then(function (y) { if (y) UI.sibuk(b, function () { return T('auth.keluarSemua', {}).then(function () { akhiri('Semua perangkat sudah dikeluarkan.'); }); }); }); },
      anak: function () { UI.dialogForm({ judul: 'Tambah anak', lebar: true, fields: A.fieldAnak().concat(A.fieldSetuju, [A.fieldPublikasi]), tombol: 'Kirim', simpan: function (v) { return A.tulis('anak.tambah', A.payloadAnak(v), 'Terkirim. Menunggu persetujuan pengurus.', { boot: true }); } }); },
      klaim: function () { UI.dialogForm({ judul: 'Klaim pemain lama', fields: A.fieldKlaim.concat(A.fieldSetuju), tombol: 'Kirim', simpan: function (v) { return A.tulis('anak.tambah', A.payloadAnak(v, true), 'Terkirim. Menunggu persetujuan pengurus.', { boot: true }); } }); },
      murid: function (d) { UI.dialogForm({ judul: 'Akun untuk ' + d.nama, awal: '<div class="catatan">' + ic('info') + 'Hanya untuk murid usia 13 tahun ke atas. Anak masuk dengan akun Google-nya setelah disetujui pengurus.</div>', fields: [{ k: 'email', label: 'Email Google anak', tipe: 'email', wajib: true, penuh: true }], tombol: 'Ajukan', simpan: function (v) { return A.tulis('anak.akunMurid', { id_pemain: d.id, email: v.email }, 'Diajukan ke pengurus.', { boot: true }); } }); },
      pwa: function () { if (pasangPwa) { pasangPwa.prompt(); pasangPwa = null; } }
    }
  });

  /* ============================ MULAI ============================ */
  A.mulai = function () {
    var u = R.urai(), punya = Sesi.muat();
    if (punya && Sesi.boot && !CC.modeDemo()) { Data.pulihkanSesi(); R.tampilkan({ baru: true }); segarkanBoot().then(function () { setTimeout(prefetchAwal, 600); }); }
    else CC.siapDemo().then(function () {
      if (punya && Sesi.boot) { Data.pulihkanSesi(); R.tampilkan({ baru: true }); segarkanBoot().then(function () { setTimeout(prefetchAwal, 600); }); return; }
      R.tampilkan(); if (punya) return; API.hangatkan(); G.publik = U.bacaLokal('ssb_publik'); if (/^cek(-|$)/.test(u.id)) return;
      if (!API.demo && !CC.urlSiap()) return; return T('publik.data', {}, { diam: true }).then(function (p) { U.simpanLokal('ssb_publik', p); var lama = G.publik; G.publik = p; if (!API.token && qs('#gsi') && (!lama || lama.google_client_id !== p.google_client_id || !qs('#gsi').children.length || qs('#gsi .rangka'))) tombolGoogle(); });
    }).catch(function (e) { console.warn(e); if (!API.token) { G.publik = G.publik || { google_client_id: '', klub: { NAMA_KLUB: 'SSB Bahestur' } }; UI.toast(e.message, 'gagal'); } });
    if (!API.token && !CC.modeDemo()) { G.publik = U.bacaLokal('ssb_publik'); if (!/^cek(-|$)/.test(u.id)) A.gerbang(u); }
    if ('serviceWorker' in navigator && /^https:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () { });
  };
})(window, document);
