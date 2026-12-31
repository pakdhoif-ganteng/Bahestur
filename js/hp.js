/* hp.js — Tampilan HP (lebar sampai 960 px): kepala bergambar slide, kisi menu, baris lingkaran, dan bilah bawah. Komputer tidak memakai berkas ini. */
(function (W, D) {
  'use strict';
  var CC = W.CC, U = CC.U, UI = CC.UI, A = CC.App, R = CC.Router, Sesi = CC.Sesi, API = CC.API, Foto = CC.Foto, esc = U.esc, ic = U.ic, qs = U.qs, qsa = U.qsa, rp = U.rupiah;
  var HP = A.HP = { d: null, uid: '' }, ke = 0, jam, jeda = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  HP.kecil = function () { return W.innerWidth <= 960; };

  /* Kisi menu beranda per peran: tujuh pilihan, lalu "Lihat semua". Nama dan ikon diambil dari daftar menu aplikasi. */
  var KISI = {
    ADMIN: ['persetujuan', 'coach', 'ku', 'jadwal', 'akademi', 'rapor', 'rating'],
    COACH: ['pemain', 'akademi', 'kompetisi', 'bugar', 'skill', 'matriks', 'rating'],
    BENDAHARA: [['#/tagihan?tab=bukti', 'Bukti bayar', 'receipt_long', '#D08A00', 'tagihan'], ['#/tagihan?tab=riwayat', 'Riwayat bayar', 'history', '#1D6FB8'], ['#/tagihan?tab=potongan', 'Potongan', 'local_offer', '#6B55C7'], ['#/tagihan?status=Terlambat&periode=semua', 'Tunggakan', 'warning', '#D2433B'], ['#/kas?jenis=Masuk', 'Kas masuk', 'trending_up', '#1E8A57'], 'pengumuman', 'cek'],
    WALI: ['jadwal', 'perkembangan', 'kompetisi', 'rating', 'berkasku', 'turnamen', 'pengumuman'],
    MURID: ['jadwal', 'perkembangan', 'kompetisi', 'rating', 'turnamen', 'pengumuman', 'cek']
  };
  function ubin(x) {
    var m = typeof x === 'string' ? A.infoMenu(x) : { l: x[1], ikon: x[2], w: x[3], n: x[4] ? A.infoMenu(x[4]).n : 0 };
    return '<a href="' + (typeof x === 'string' ? '#/' + x : x[0]) + '" style="--w:' + m.w + '"><span class="ub">' + ic(m.ikon) + (m.n ? '<i class="tg">' + m.n + ' baru</i>' : '') + '</span>' + esc(m.l) + '</a>';
  }

  /* ============================ ISI BERANDA (di lembar putih) ============================ */
  function lingkaran(d) {
    var p = A.peran(), out = [];
    if (p === 'ADMIN' || p === 'COACH') { var jm = (Sesi.boot.papan || {}).ku; out = A.opsiKu().map(function (x) { var k = Sesi.boot.ku.filter(function (y) { return y.kode === x[0]; })[0] || {}; return '<a href="#/pemain?ku=' + encodeURIComponent(x[0]) + '"><span class="bl ku-' + (k.warna || 'biru') + '">' + esc(x[0].replace(/^KU-?/i, 'U-')) + '</span>' + (jm ? (jm[x[0]] || 0) + ' atlet' : 'Lihat atlet') + '</a>'; }); }
    else if (p === 'BENDAHARA') out = (d.antre || []).slice(0, 3).map(function (g) { return '<a href="#/tagihan?tab=bukti"><span class="bl">' + esc(U.inisial(g.anak[0])) + '<i class="lk">' + ic('receipt_long') + '</i></span>' + esc(String(g.anak[0]).split(' ')[0]) + '</a>'; });
    else if (p === 'WALI') { var on = A.anak(); out = A.daftarAnak().map(function (x) { return '<button type="button" data-anak="' + x.id + '" aria-pressed="' + (x.id === on) + '" class="' + (x.id === on ? 'on' : '') + '">' + Foto.ava(x.foto_id, x.nama, 'bl') + esc(x.nama.split(' ')[0]) + '</button>'; }).concat('<a href="#/akun"><span class="bl putih">' + ic('person_add') + '</span>Tambah anak</a>'); }
    else out = (d.lencana || []).slice(0, 3).map(function (l) { var z = Sesi.boot.lencana[l.jenis] || { nama: l.jenis, ikon: 'star' }; return '<a href="#/rating"><span class="bl ku-emas">' + ic(z.ikon) + '</span>' + esc(z.nama) + '</a>'; });
    if (!out.length) out = ['berkasku', 'cek', 'akun'].map(function (id) { var m = A.infoMenu(id); return '<a href="#/' + id + '"><span class="bl">' + ic(m.ikon) + '</span>' + esc(m.l) + '</a>'; });
    if (Sesi.boot.klub.CS_AKTIF === 'Ya') out.push('<button type="button" data-hp-cs><span class="bl putih">' + ic('forum') + '</span>Asisten</button>');
    return out.join('');
  }
  HP.isi = function (d) {
    return '<section class="hp-saja hp-kartu hp-kisi" aria-label="Menu cepat">' + KISI[A.peran()].map(ubin).join('') + '<button type="button" data-lain><span class="ub">' + ic('apps') + '</span>Lihat semua</button></section><section class="hp-saja hp-kartu hp-bundar" aria-label="' + ({ WALI: 'Anak saya', MURID: 'Lencana saya', BENDAHARA: 'Menunggu diperiksa' }[A.peran()] || 'Kelompok usia') + '">' + lingkaran(d) + '</section><h2 class="hp-saja hp-judul">Untuk Anda hari ini</h2>';
  };

  /* ============================ KEPALA BERGAMBAR SLIDE ============================ */
  function sesiTeks(j, hari) { var h = !j.tanggal || j.tanggal === hari; return '<span>' + esc(j.ku ? j.ku + ' · ' : (j.jenis || 'Latihan') + ' ') + (h ? 'hari ini' : U.HARI[U.hariKe(j.tanggal)].slice(0, 3) + ' ' + U.tgl(j.tanggal, 'px')) + ', ' + esc(j.jam_mulai) + '</span>'; }
  /** Angka utama, baris pemberitahuan, dua tombol, dan deretan pil menurut peran. Sebelum data tiba memakai data boot. */
  function ringkas(d) {
    var p = A.peran(), b = Sesi.boot, pp = b.papan || {}, bd = b.badge || {}, o = { l: '', a: '–', s: '', sub: '', b: null, dua: [], pil: [] }, sj, awan = [API.putus ? 'cloud_off' : 'cloud_done', API.demo ? 'Data contoh (demo)' : API.putus ? 'Belum tersambung' : 'Cloud spreadsheet aktif'];
    if (p === 'ADMIN' || p === 'COACH') {
      var adm = p === 'ADMIN', n = pp.atlet != null ? pp.atlet : d ? d.pemain : '–'; o.l = adm ? 'Atlet aktif' : 'Atlet yang Anda ampu'; o.a = n; o.s = 'atlet';
      o.sub = adm ? (pp.coach != null ? '<b>' + pp.coach + '</b> coach · ' : '') + '<b>' + b.ku.length + '</b> kelompok usia' : (d && d.hadir_bulan !== '' ? 'Kehadiran bulan ini <b>' + d.hadir_bulan + '%</b>' : '<b>' + (b.ku_saya || []).length + '</b> kelompok usia');
      if (d) { sj = d.sesi.filter(function (j) { return j.status !== 'Selesai'; })[0]; o.b = sj ? ['#/sesi?id=' + sj.id, 'schedule', sesiTeks(sj, d.hari)] : d.dekat[0] ? ['#/sesi?id=' + d.dekat[0].id, 'schedule', sesiTeks(d.dekat[0], d.hari)] : ['#/jadwal', 'calendar_month', adm ? 'Buat jadwal latihan' : 'Belum ada jadwal']; }
      o.dua = [['#/presensi', 'fact_check', 'Presensi', pp.hadir != null ? pp.hadir + ' hadir' : ''], ['#/drill', 'timer', 'Nilai drill', pp.drill != null ? pp.drill + ' sesi' : '']];
      if (adm) { if (bd.persetujuan) o.pil.push(['#/persetujuan', 'how_to_reg', bd.persetujuan + ' pendaftar']); if (bd.tagihan) o.pil.push(['#/tagihan?tab=bukti', 'receipt_long', bd.tagihan + ' bukti bayar']); if (d && d.tagihan.jml) o.pil.push(['#/tagihan?status=Terlambat&periode=semua', 'warning', d.tagihan.jml + ' lewat tempo']); if (bd.ultah) o.pil.push(['#/ultah', 'cake', bd.ultah + ' ulang tahun']); if (bd.studio) o.pil.push(['#/studio?tab=testimoni', 'format_quote', bd.studio + ' testimoni']); if (pp.tanpa) o.pil.push(['#/pemain?ku=-', 'groups', pp.tanpa + ' tanpa KU']); }
      else if (d) { if (sj && !sj.coach_status && sj.id_coach === Sesi.me.id) o.pil.push(['#/sesi?id=' + sj.id, 'my_location', 'Check-in ' + sj.jam_mulai]); if (d.jml_belum) o.pil.push(['#/rapor', 'assignment', d.jml_belum + ' belum dinilai']); }
      o.pil.push(['', awan[0], awan[1], adm]);
    } else if (p === 'BENDAHARA') {
      o.mata = true; var tutup = U.bacaLokal('ssb_tutup_saldo'); o.l = 'Saldo kas'; o.a = d ? tutup ? 'Rp ••••••' : rp(d.saldo) : 'Rp –'; o.sub = !d ? '' : tutup ? 'Ketuk mata untuk menampilkan' : 'Masuk <b>' + rp(d.masuk) + '</b> bulan ini';
      if (d) o.b = d.jml_antre ? ['#/tagihan?tab=bukti', 'pending', d.jml_antre + ' bukti bayar menunggu'] : ['#/tagihan', 'check_circle', 'Semua bukti sudah diperiksa'];
      o.dua = [['!kasMasuk', 'add', 'Uang masuk'], ['!kasKeluar', 'arrow_upward', 'Uang keluar']];
      if (d) { if (!tutup) o.pil.push(['#/kas?jenis=Keluar', 'trending_down', 'Keluar ' + rp(d.keluar)]); if (d.tagihan.jml) o.pil.push(['#/tagihan?status=Terlambat&periode=semua', 'warning', d.tagihan.jml + ' lewat tempo']); o.pil.push(['#/tagihan', 'payments', 'Iuran ' + (d.tagihan.terbit ? Math.round(d.tagihan.lunas / d.tagihan.terbit * 100) : 0) + '% lunas']); }
    } else {
      var w = p === 'WALI', x = d && d.pemain; if (d && d.kosong || !A.daftarAnak().length) { o.l = 'Selamat datang'; o.a = esc(Sesi.me.nama.split(' ')[0]); o.b = ['#/akun', 'person_add', w ? 'Tambahkan data anak' : 'Buka akun saya']; }
      else if (x) {
        var nm = esc(x.nama.split(' ')[0]), j = d.jurnal; o.sub = [x.ku && '<b>' + esc(x.ku) + '</b>', esc(x.posisi || ''), x.no_punggung && 'No. ' + esc(x.no_punggung)].filter(Boolean).join(' · ');
        if (w) { o.l = 'Kehadiran ' + nm + ' bulan ini'; o.a = d.hadir.persen === '' ? '–' : d.hadir.persen + '%'; o.s = d.hadir.total ? d.hadir.Hadir + ' dari ' + d.hadir.total : ''; if (d.tagihan && d.tagihan.jml) o.pil.push(['#/tagihan', 'payments', d.tagihan.jml + ' tagihan ' + rp(d.tagihan.total)]); }
        else { o.l = 'Rentetan disiplin ' + nm; o.a = j.streak; o.s = 'hari'; o.pil.push(['#/hadir', 'fact_check', 'Hadir ' + (d.hadir.persen === '' ? '–' : d.hadir.persen + '%')]); }
        o.pil.push(['#/jurnal', 'task_alt', j.terisi ? 'Jurnal ' + j.skor + '%' : 'Jurnal belum diisi']); if (w && j.streak) o.pil.push(['#/jurnal', 'local_fire_department', 'Disiplin ' + j.streak + ' hari']); if (d.rapor) o.pil.push(['#/rapor', 'assignment', 'Rapor ' + U.angka(d.rapor.rata)]); if (d.progres.total) o.pil.push(['#/akademi', 'school', 'Episode ' + d.progres.selesai + '/' + d.progres.total]);
        o.b = d.berikut[0] ? ['#/jadwal', 'schedule', sesiTeks(Object.assign({}, d.berikut[0], { ku: '' }), d.hari)] : ['#/jadwal', 'calendar_month', 'Belum ada jadwal'];
      }
      o.dua = w ? [['#/tagihan', 'payments', 'Iuran', '', bd.tagihan], ['#/rapor', 'assignment', 'Raport']] : [['#/rapor', 'assignment', 'Raport'], ['#/berkasku', 'id_card', 'Kartu ID']];
    }
    return o;
  }
  function kaca(x) { var isi = ic(x[1]) + '<span>' + x[2] + (x[3] ? '<small>' + x[3] + '</small>' : '') + '</span>' + (x[4] ? '<i class="ttk"></i>' : ''); return x[0][0] === '!' ? '<button type="button" data-hp-a="' + x[0].slice(1) + '">' + isi + '</button>' : '<a href="' + x[0] + '">' + isi + '</a>'; }
  function pil(x) { var isi = ic(x[1]) + esc(x[2]); return x[0] ? '<a href="' + x[0] + '">' + isi + ic('chevron_right') + '</a>' : x[3] ? '<button type="button" data-simpan-sheet>' + isi + ic('chevron_right') + '</button>' : '<span>' + isi + '</span>'; }
  function dalam(o) {
    return '<div class="hp-inti"><div class="hp-angka"><small>' + o.l + '</small><div class="a' + (String(o.a).length > 11 ? ' pjg' : '') + (String(o.a).length > 14 ? ' pjg2' : '') + '">' + (/^Rp/.test(o.a) ? '<sup>Rp</sup>' + String(o.a).replace(/^Rp\s*/, '') : o.a) + (o.s ? ' <i>' + o.s + '</i>' : '') + (o.mata ? '<button type="button" data-hp-mata aria-label="' + (U.bacaLokal('ssb_tutup_saldo') ? 'Tampilkan saldo' : 'Sembunyikan saldo') + '">' + ic(U.bacaLokal('ssb_tutup_saldo') ? 'visibility_off' : 'visibility') + '</button>' : '') + '</div>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + (o.b ? '<a class="hp-kabar" href="' + o.b[0] + '"><span>' + ic(o.b[1]) + '</span>' + o.b[2] + ic('chevron_right') + '</a>' : '') + '</div><div class="hp-dua">' + o.dua.map(kaca).join('') + '</div></div>' + (o.pil.length ? '<div class="hp-pil">' + o.pil.map(pil).join('') + '</div>' : '');
  }
  /** Gambar slide = gambar pembuka halaman depan (diatur admin di Studio Halaman Depan). */
  HP.slaid = function (w, k) {
    var a = U.slaidKlub(k), kunci = a.map(function (s) { return s[0] + (k[s[0]] || ''); }).join('|'); if (w.dataset.k === kunci) return a.length; w.dataset.k = kunci; ke = 0;
    w.innerHTML = a.map(function (s, i) { return '<img ' + U.fotoPublik(k[s[0]], s[1], 1000) + ' alt=""' + (i ? ' decoding="async" fetchpriority="low"' : ' class="on"') + '>'; }).join(''); return a.length;
  };
  function geser(n) {
    var g = qsa('#hp-atas .hp-slaid img'); if (!g.length) return; ke = (n + g.length) % g.length; g.forEach(function (e, i) { e.classList.toggle('on', i === ke); });
    qsa('#hp-atas [data-hp-slaid]').forEach(function (e, i) { if (i === ke) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); }); var j = qs('#hp-atas [data-hp-jeda]'); if (j) { j.innerHTML = ic(jeda ? 'play_arrow' : 'pause'); j.setAttribute('aria-label', jeda ? 'Putar slide otomatis' : 'Jeda slide'); }
    clearInterval(jam); if (g.length > 1 && !jeda) jam = setInterval(function () { if (!D.hidden && R.id === 'beranda' && HP.kecil()) geser(ke + 1); }, 6000);
  }
  HP.atas = function (d) {
    var w = qs('#hp-atas'), di = R.id === 'beranda'; D.body.classList.toggle('hp-beranda', !!(w && di)); if (!w || !Sesi.boot) return; if (HP.uid !== Sesi.uid) { HP.uid = Sesi.uid; HP.d = null; w.innerHTML = ''; } if (d) HP.d = d; if (!di || !HP.kecil()) return clearInterval(jam);
    var k = Sesi.boot.klub, nm = esc(Sesi.me.nama.split(' ')[0]);
    if (!w.firstChild) {
      w.innerHTML = '<div class="hp-slaid" aria-hidden="true"></div><div class="hp-bar"><h1><span class="bingkai-logo">' + A.logo() + '</span><b>' + esc(k.NAMA_KLUB || 'SSB Bahestur') + '</b></h1><a class="hp-halo" href="#/akun">' + ic('verified_user') + '<span>Halo, ' + nm + '</span></a><button type="button" class="lonceng" data-lonceng aria-label="Pemberitahuan">' + ic('notifications') + '<span class="ttk" hidden></span></button></div><div class="hp-titik" role="group" aria-label="Slide gambar"></div><div class="hp-dalam"></div>'; A.lonceng();
      var n = HP.slaid(qs('.hp-slaid', w), k); qs('.hp-titik', w).innerHTML = n > 1 ? new Array(n + 1).join('0').split('').map(function (x, i) { return '<button type="button" data-hp-slaid="' + i + '" aria-label="Gambar ' + (i + 1) + ' dari ' + n + '"></button>'; }).join('') + '<button type="button" class="jd" data-hp-jeda></button>' : ''; geser(0);
    } else { var sl = qs('.hp-slaid', w), lama = sl.dataset.k; HP.slaid(sl, k); if (sl.dataset.k !== lama) { w.innerHTML = ''; return HP.atas(d); } geser(ke); }
    var h = dalam(ringkas(HP.d)), el = qs('.hp-dalam', w); if (el.dataset.h !== h) { el.dataset.h = h; var y = (qs('.hp-pil', el) || {}).scrollLeft || 0; el.innerHTML = h; if (y) qs('.hp-pil', el).scrollLeft = y; }
  };

  D.addEventListener('click', function (e) {
    var x = function (s) { return e.target.closest(s); }, t;
    if ((t = x('[data-hp-slaid]'))) return geser(+t.dataset.hpSlaid); if (x('[data-hp-jeda]')) { jeda = !jeda; return geser(ke); }
    if ((t = x('[data-hp-a]'))) { var f = A.H.beranda.aksi[t.dataset.hpA]; if (f) f(t.dataset, t); return; }
    if (x('[data-hp-mata]')) { U.simpanLokal('ssb_tutup_saldo', U.bacaLokal('ssb_tutup_saldo') ? null : 1); HP.atas(); return; }
    if (x('[data-hp-cs]')) { var b = qs('.cs-tombol'); if (b) b.click(); }
  });
  var x0 = null, y0; D.addEventListener('touchstart', function (e) { x0 = null; if (e.target.closest('#hp-atas') && !e.target.closest('.hp-pil')) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
  D.addEventListener('touchend', function (e) { if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.5) geser(ke + (dx < 0 ? 1 : -1)); }, { passive: true });
})(window, document);
