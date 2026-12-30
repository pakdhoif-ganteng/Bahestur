/* =====================================================================
 * js/demo.js — MODE DEMO: backend asli (demo/backend.js) dijalankan di peramban
 * di atas simulator GAS (demo/gas-sim.js). Data contoh dibuat SEKALI lewat aksi API
 * yang asli, lalu disimpan di localStorage browser pengunjung.
 * Dimuat HANYA bila mode demo aktif. Semua nama, nomor, dan nilai di sini rekaan.
 * ===================================================================== */
(function (W) {
  'use strict';
  var KUNCI = 'ssb_demo_db_v1', CID = '000000000000-demo.apps.googleusercontent.com';
  var AKUN = { admin: { email: 'admin@demo.id', pin: '246810', label: 'Admin' }, coach: { email: 'coach@demo.id', pin: '135790', label: 'Coach' }, wali: { email: 'wali@demo.id', pin: '112244', label: 'Orang tua' }, murid: { email: 'murid@demo.id', pin: '445577', label: 'Murid' } };

  var RealDate = W.Date, geser = 0;
  function DemoDate(a, b, c, d, e, f, g) {
    var n = arguments.length; if (!(this instanceof DemoDate)) return new RealDate(RealDate.now() + geser).toString();
    return n === 0 ? new RealDate(RealDate.now() + geser) : n === 1 ? new RealDate(a) : new RealDate(a, b, c || 1, d || 0, e || 0, f || 0, g || 0);
  }
  DemoDate.prototype = RealDate.prototype; DemoDate.now = function () { return RealDate.now() + geser; }; DemoDate.UTC = RealDate.UTC; DemoDate.parse = RealDate.parse;

  var env, inst, simpanT = null;
  function simpan() { clearTimeout(simpanT); simpanT = setTimeout(function () { try { localStorage.setItem(KUNCI, JSON.stringify(env.S)); } catch (e) { console.warn('Demo: penyimpanan penuh', e); } }, 400); }
  function post(req) { env.jam.geser = geser; inst.reset(); return JSON.parse(inst.doPost({ postData: { contents: JSON.stringify(req) } }).getContent()); }
  function api(token, action, payload) { var r = post({ action: action, token: token, payload: payload || {} }); if (!r.ok) throw new Error('Demo ' + action + ': ' + r.error.message); return r.data; }
  function google(email) { return api('', 'auth.google', { credential: 'demo:' + email }); }
  /* Acak berbenih: data contoh selalu sama di setiap browser. */
  var bibit = 20240817; function rnd() { bibit = (bibit * 1103515245 + 12345) & 0x7fffffff; return bibit / 0x7fffffff; }
  function acak(a) { return a[Math.floor(rnd() * a.length)]; }
  function antara(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function ymd(t) { return new RealDate(t + 7 * 36e5).toISOString().slice(0, 10); }
  function geserKe(tgl, jam) { geser = RealDate.parse(tgl + 'T' + jam + ':00+07:00') - RealDate.now(); }
  var SELFIE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  var LAT = -6.2146, LNG = 106.8451;

  function benih() {
    var kini = RealDate.now(), hari = ymd(kini), H = function (n) { return ymd(kini + n * 864e5); }, th = Number(hari.slice(0, 4));
    env.S.props.ADMIN_EMAIL = AKUN.admin.email; env.S.props.GOOGLE_CLIENT_ID = CID;
    inst.reset(); inst.setupAppEnvironment();
    var A = google(AKUN.admin.email).token; api(A, 'auth.pinAtur', { pinBaru: AKUN.admin.pin });
    api(A, 'profil.simpan', { nama: 'Rahmat Hidayat', no_wa: '081200000001' });
    api(A, 'studio.simpan', { klub: { ALAMAT: 'Lapangan Bahestur, Jl. Contoh No. 24', TELEPON: '0812-0000-0001', EMAIL: 'info@contoh.id', WA_ADMIN: '081200000001', INSTAGRAM: 'https://instagram.com/', FACEBOOK: 'https://facebook.com/', YOUTUBE: 'https://youtube.com/', TIKTOK: 'https://tiktok.com/' } });
    api(A, 'pengaturan.simpan', { IURAN_BULANAN: '150000', REKENING: 'Bank Contoh 1234567890 a.n. SSB Bahestur', CATATAN_BAYAR: 'Cantumkan nama anak pada berita transfer.', PEJABAT_NAMA: 'Rahmat Hidayat', PEJABAT_JABATAN: 'Ketua SSB', APP_URL: 'https://contoh.id/' });

    /* Coach, kelompok umur, lapangan */
    var coach = [['Bima Prakoso', AKUN.coach.email, 'Kepala pelatih KU-10', 'Lisensi D Nasional'], ['Yusuf Maulana', 'yusuf@demo.id', 'Pelatih KU-8', 'Lisensi D Nasional'], ['Andre Wijaya', 'andre@demo.id', 'Pelatih KU-12', 'Lisensi C AFC'], ['Teguh Santoso', 'teguh@demo.id', 'Pelatih KU-15', 'Lisensi C AFC']].map(function (c, i) { return api(A, 'akun.simpan', { nama: c[0], email: c[1], peran: 'COACH', jabatan: c[2], lisensi: c[3], no_wa: '08120000001' + i }).id; });
    var C = google(AKUN.coach.email).token; api(C, 'auth.pinAtur', { pinBaru: AKUN.coach.pin });
    var peg = { 'KU-10': coach[0], 'KU-8': coach[1], 'KU-12': coach[2], 'KU-15': coach[3] };
    api(A, 'ku.list').daftar.forEach(function (k) { api(A, 'ku.simpan', { id: k.id, kode: k.kode, nama: k.nama, usia_maks: k.usia_maks, warna: k.warna, id_coach: peg[k.kode], asisten: k.kode === 'KU-12' ? [coach[0]] : [], iuran: '' }); });
    var lap = api(A, 'lapangan.simpan', { nama: 'Lapangan Bahestur', alamat: 'Jl. Contoh No. 24', latitude: LAT, longitude: LNG, radius_m: 100 })[0].id;
    api(A, 'lapangan.simpan', { nama: 'Lapangan Mini Selatan', alamat: 'Jl. Contoh No. 80', latitude: LAT - 0.01, longitude: LNG + 0.01, radius_m: 75 });

    /* 44 pemain lewat import */
    var dp = ['Arga', 'Dimas', 'Rafa', 'Fajar', 'Galih', 'Ilham', 'Kevin', 'Naufal', 'Raka', 'Satria', 'Zidan', 'Bagas', 'Daffa', 'Evan', 'Farel', 'Hafiz', 'Iqbal', 'Jordan', 'Lutfi', 'Mahesa', 'Nanda', 'Reno'], bl = ['Pratama', 'Saputra', 'Ramadhan', 'Nugroho', 'Wibowo', 'Kurniawan', 'Setiawan', 'Firmansyah', 'Hakim', 'Maulana', 'Putra'];
    var kub = [['KU-8', 8, 7], ['KU-10', 10, 9], ['KU-12', 12, 11], ['KU-15', 15, 13]], baris = [], pos = ['Kiper', 'Bek', 'Gelandang', 'Penyerang', 'Bek', 'Gelandang', 'Penyerang', 'Bek', 'Gelandang', 'Penyerang', 'Bek'];
    kub.forEach(function (k, g) { for (var i = 0; i < 11; i++) { var nama = dp[(g * 11 + i) % 22] + ' ' + bl[(g * 3 + i * 5 + (g > 1 ? 4 : 0)) % 11]; baris.push({ nama: nama, tgl_lahir: (th - antara(k[2], k[1])) + '-' + ('0' + antara(1, 12)).slice(-2) + '-' + ('0' + antara(1, 28)).slice(-2), posisi: pos[i], no_punggung: String(i + 1), nama_wali: acak(['Bapak', 'Ibu']) + ' ' + nama.split(' ')[1], wa_wali: '0813' + ('00000000' + (g * 11 + i + 1)).slice(-8) }); } });
    api(A, 'pemain.impor', { baris: baris });
    var semua = api(A, 'pemain.list', {}), per = {}; semua.forEach(function (x) { (per[x.ku] = per[x.ku] || []).push(x); });

    /* Akun wali demo (dua anak: KU-10 dan KU-15) lewat klaim, plus dua wali lain */
    var anak1 = per['KU-10'][2], anak2 = per['KU-15'][4], idS = {};
    function daftarWali(email, nama, wa, kode, setuju) { var g = google(email); api('', 'daftar.kirim', { tiket: g.tiket, nama: nama, no_wa: wa, kode_klaim: kode, setuju: true, hubungan: 'Orang tua' }); if (setuju) { var q = api(A, 'persetujuan.list').filter(function (x) { return x.email === email; })[0]; api(A, 'persetujuan.putus', { tipe: 'relasi', id: q.id, setuju: true }); return google(email).token; } }
    var Wt = daftarWali(AKUN.wali.email, 'Siti Nurhaliza Putri', '081300000101', anak1.kode_klaim, true); api(Wt, 'auth.pinAtur', { pinBaru: AKUN.wali.pin });
    api(Wt, 'anak.tambah', { kode_klaim: anak2.kode_klaim, setuju: true }); var q2 = api(A, 'persetujuan.list')[0]; api(A, 'persetujuan.putus', { tipe: 'relasi', id: q2.id, setuju: true });
    api(Wt, 'anak.akunMurid', { id_pemain: anak2.id, email: AKUN.murid.email }); q2 = api(A, 'persetujuan.list')[0]; api(A, 'persetujuan.putus', { tipe: 'murid', id: q2.id, setuju: true });
    var M = google(AKUN.murid.email).token; api(M, 'auth.pinAtur', { pinBaru: AKUN.murid.pin });
    var W2 = daftarWali('hendra@demo.id', 'Hendra Gunawan', '081300000102', per['KU-8'][0].kode_klaim, true), W3 = daftarWali('lestari@demo.id', 'Dewi Lestari', '081300000103', per['KU-12'][1].kode_klaim, true);
    [['Agus Salim', 'agus@demo.id', 'Rizky Aditya', th - 9, 'Gelandang'], ['Ratna Sari', 'ratna@demo.id', 'Bintang Mahardika', th - 7, 'Penyerang']].forEach(function (d) { api('', 'daftar.kirim', { tiket: google(d[1]).tiket, nama: d[0], no_wa: '08130000020' + d[3] % 10, setuju: true, setuju_publikasi: true, anak: { nama: d[2], tgl_lahir: d[3] + '-05-14', posisi: d[4] } }); });

    /* Jadwal berulang + riwayat presensi 5 minggu */
    [['KU-8', [6, 0], '07:30', '09:00'], ['KU-10', [2, 4, 6], '15:30', '17:00'], ['KU-12', [1, 3, 5], '15:30', '17:00'], ['KU-15', [2, 4, 0], '16:00', '17:45']].forEach(function (j) { api(A, 'jadwal.berulang', { kode_ku: j[0], hari: j[1], jam_mulai: j[2], jam_selesai: j[3], id_lapangan: lap, jenis: 'Latihan', dari: H(-34), sampai: H(42) }); });
    if (!api(C, 'jadwal.list', { dari: hari, sampai: hari }).length) api(A, 'jadwal.simpan', { tanggal: hari, kode_ku: 'KU-10', jam_mulai: '15:30', jam_selesai: '17:00', id_lapangan: lap, jenis: 'Latihan', judul: 'Latihan tambahan' });
    var qr = {}; semua.forEach(function (x) { qr[x.id] = 1; });
    var tk = {}; tk[coach[0]] = C; ['yusuf@demo.id', 'andre@demo.id', 'teguh@demo.id'].forEach(function (e, i) { tk[coach[i + 1]] = google(e).token; });
    var lampau = api(A, 'jadwal.list', { dari: H(-34), sampai: H(-1) });
    lampau.forEach(function (j) {
      geserKe(j.tanggal, j.jam_mulai); geser += antara(-15, 18) * 6e4; var T = tk[j.id_coach];
      if (rnd() > 0.06) api(T, 'presensi.checkin', { id_jadwal: j.id, lat: LAT + rnd() * 0.0004, lng: LNG, akurasi: antara(6, 25), selfie: SELFIE });
      geserKe(j.tanggal, j.jam_mulai); geser += 20 * 6e4; var s = api(T, 'presensi.sesi', { id_jadwal: j.id }), hadir = [], lain = [];
      s.murid.forEach(function (m) { var r = rnd(); if (r < 0.84 || (m.id === anak1.id && r < 0.95)) hadir.push({ qr: 'SSB:' + m.qr }); else if (r < 0.95) lain.push({ id_pemain: m.id, status: r < 0.9 ? 'Izin' : 'Sakit' }); });
      if (lain.length) api(T, 'presensi.isi', { id_jadwal: j.id, daftar: lain }); api(T, 'presensi.scan', { id_jadwal: j.id, daftar: hadir }); api(T, 'presensi.tutup', { id_jadwal: j.id });
    }); geser = 0;

    /* Akademi */
    var ep = [['Passing Dasar', 'Teknik operan kaki bagian dalam, posisi badan, dan arah bola.', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ'], ['First Touch', 'Mengontrol bola agar siap dimainkan pada sentuhan berikutnya.', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ'], ['Dribbling Ruang Sempit', 'Menggiring bola dengan sentuhan pendek dan kepala tegak.', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ'], ['Membaca Ruang Kosong', 'Bergerak tanpa bola untuk membuka jalur operan.', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ']];
    var soal = [['Bagian kaki mana yang paling akurat untuk operan pendek?', 'Bagian dalam', 'Ujung kaki', 'Tumit', 'Bagian luar', 'A'], ['Apa yang dilakukan sebelum menerima bola?', 'Diam di tempat', 'Melihat sekeliling', 'Menunduk', 'Berteriak', 'B'], ['Ke mana kontrol pertama sebaiknya diarahkan?', 'Ke arah lawan', 'Tepat di bawah kaki', 'Ke ruang kosong', 'Ke luar lapangan', 'C'], ['Apa tujuan bergerak tanpa bola?', 'Menghemat tenaga', 'Membuka jalur operan', 'Mengganggu wasit', 'Menunggu bola', 'B'], ['Saat kehilangan bola, apa yang dilakukan pertama kali?', 'Protes', 'Berhenti', 'Berusaha merebut kembali', 'Keluar lapangan', 'C']];
    ['KU-10', 'KU-15'].forEach(function (ku) { var T = ku === 'KU-10' ? C : tk[coach[3]], k = api(T, 'kuis.simpan', { judul: 'Kuis Taktik Dasar ' + ku, kode_ku: ku, topik: 'Taktik', durasi_menit: 10, nilai_min: 60, maks_coba: 3, acak: false, soal: soal.map(function (s) { return { pertanyaan: s[0], opsi_a: s[1], opsi_b: s[2], opsi_c: s[3], opsi_d: s[4], kunci: s[5] }; }) }).id; ep.forEach(function (e, i) { api(T, 'materi.simpan', { kode_ku: ku, episode: i + 1, judul: e[0], ringkasan: e[1], jenis: 'Video', url: e[2], id_kuis: i === 1 ? k : '' }); }); });
    geser = -9 * 864e5; [[Wt, anak1.id], [M, anak2.id]].forEach(function (x) { var e = api(x[0], 'materi.list', { id_pemain: x[1] }).episode; api(x[0], 'materi.selesai', { id_pemain: x[1], id_materi: e[0].id }); var k = api(x[0], 'kuis.mulai', { id_pemain: x[1], id_kuis: e[1].kuis.id }), jw = {}; k.soal.forEach(function (s, i) { jw[s.id] = i === 4 && x[0] === Wt ? 'A' : soal[i][5]; }); api(x[0], 'kuis.kirim', { id: k.id, jawaban: jw }); }); geser = 0; api(M, 'materi.selesai', { id_pemain: anak2.id, id_materi: api(M, 'materi.list', { id_pemain: anak2.id }).episode[1].id });

    /* Rapor: periode lalu terbit, periode ini sebagian terisi */
    var b = api(A, 'auth.boot'), pil = b.pilar, kd = b.periode, jml = 12 / 3, ix = Number(kd.slice(0, 4)) * jml + Number(kd.slice(6)) - 2, lalu = Math.floor(ix / jml) + '-P' + (ix % jml + 1);
    function isiNilai(T, x, perode, dasar) { var r = {}; pil.forEach(function (p) { r[p.id] = {}; p.aspek.concat(x.posisi === 'Kiper' ? p.kiper || [] : []).forEach(function (a) { r[p.id][a] = Math.min(96, dasar + antara(-8, 10)); }); }); api(T, 'nilai.simpan', { id_pemain: x.id, periode: perode, rincian: r, catatan: acak(['Perkembangan operan sangat baik. Lanjutkan latihan kontrol bola dengan kaki lemah.', 'Disiplin dan semangat tinggi. Perlu ditingkatkan pengambilan keputusan saat ditekan lawan.', 'Fisik meningkat. Fokus berikutnya adalah komunikasi dengan rekan satu tim.']) }); }
    geser = -40 * 864e5; ['KU-8', 'KU-10', 'KU-12', 'KU-15'].forEach(function (ku) { per[ku].slice(0, 8).forEach(function (x) { isiNilai(tk[peg[ku]], x, lalu, 66); }); }); api(A, 'nilai.terbit', { periode: lalu, ids: semua.map(function (x) { return x.id; }) }); geser = 0;
    per['KU-10'].slice(0, 6).concat(per['KU-15'].slice(0, 7)).forEach(function (x) { isiNilai(tk[peg[x.ku]], x, kd, 74); }); api(A, 'nilai.terbit', { periode: kd, ids: [anak2.id] });

    /* Turnamen + skuad */
    var t1 = api(A, 'turnamen.simpan', { nama: 'Piala Pelajar Usia Dini', penyelenggara: 'Asosiasi Contoh', lokasi: 'Stadion Contoh', tanggal: H(24), sampai: H(26), kode_ku: 'KU-10', lahir_paling_awal: (th - 10) + '-01-01', lahir_paling_akhir: (th - 9) + '-12-31', maks_pemain: 16, syarat: ['Akta kelahiran', 'Pas foto'] }).id;
    api(C, 'skuad.simpan', { id_turnamen: t1, daftar: per['KU-10'].slice(0, 9).map(function (x, i) { return { id_pemain: x.id, posisi: x.posisi, no_punggung: String(i + 1) }; }) });
    var d = api(A, 'turnamen.detail', { id: t1 }).pemain.filter(function (x) { return x.skuad; }); api(A, 'skuad.simpan', { id_turnamen: t1, daftar: d.map(function (x) { return { id_pemain: x.id, posisi: x.skuad.posisi, no_punggung: x.skuad.no_punggung }; }) });

    /* Jurnal disiplin 24 hari untuk anak yang walinya punya akun */
    [[Wt, anak1.id, Wt, AKUN.wali.pin], [M, anak2.id, Wt, ''], [W2, per['KU-8'][0].id, null], [W3, per['KU-12'][1].id, null]].forEach(function (x, n) { var tg = api(x[0], 'jurnal.lihat', { id_pemain: x[1] }).target; for (var i = 23; i >= (n === 0 ? 1 : 0); i--) { if (n > 1 && rnd() < 0.25) continue; geser = -i * 864e5; var isi = {}; tg.forEach(function (t) { if (rnd() < (n === 0 ? 0.86 : 0.72)) isi[t.id] = 1; }); api(x[0], 'jurnal.isi', { id_pemain: x[1], tanggal: ymd(kini + geser), isian: isi, catatan: '' }); if (x[2] && i > (n === 0 ? 1 : 0)) api(x[2], 'jurnal.paraf', { id_pemain: x[1], tanggal: [ymd(kini + geser)], pin: x[3] }); } geser = 0; });

    /* Iuran 3 bulan, potongan, pembayaran */
    api(A, 'discount.save', { id_pemain: per['KU-12'][3].id, tipe: 'Persen', nilai: 50, berlaku: 'Bulanan', alasan: 'Beasiswa prestasi' });
    [-2, -1, 0].forEach(function (g) { var bln = hari.slice(0, 7), a = bln.split('-'), y = new RealDate(RealDate.UTC(+a[0], +a[1] - 1 + g, 1)).toISOString().slice(0, 7); geser = g * 30 * 864e5; api(A, 'billing.terbit', { jenis: 'Bulanan', bulan: [y] }); api(A, 'billing.list', { periode: y }).rows.forEach(function (t, i) { if (t.status === 'Gratis' || t.id_pemain === anak1.id && g > -2) return; if (rnd() < [0.5, 0.78, 0.96][-g]) api(A, 'billing.catatBayar', { ids: [t.id], metode: i % 3 ? 'Transfer' : 'Tunai', tgl_bayar: ymd(kini + geser) }); }); geser = 0; });
    var tm = api(Wt, 'billing.mine').tagihan.filter(function (t) { return t.status === 'Belum Bayar' || t.status === 'Terlambat'; }); if (tm.length > 1) api(Wt, 'billing.submitProof', { ids: [tm[0].id], jumlah: tm[0].jumlah, metode: 'Transfer', tgl_bayar: hari, no_referensi: 'TRX-DEMO-01', bukti: SELFIE });
    api(A, 'billing.terbit', { jenis: 'Sekali', nama: 'Seragam latihan', kode: 'SERAGAM', jumlah: 275000, jatuh_tempo: H(14), ku: 'KU-10' });

    /* Pengumuman, testimoni, pengetahuan CS, CRM, lencana */
    [['Latihan bersama akhir pekan', 'Semua kelompok umur berlatih bersama hari Minggu pukul 07.30. Bawa kartu QR dan botol minum.', 'SEMUA', true], ['Rapor periode lalu sudah terbit', 'Orang tua bisa melihat dan mengunduh rapor di menu Rapor.', 'WALI', false], ['Evaluasi coach', 'Mohon lengkapi penilaian pemain sebelum akhir periode.', 'COACH', false]].forEach(function (x) { api(A, 'pengumuman.simpan', { judul: x[0], isi: x[1], sasaran: x[2], penting: x[3], sampai: H(30) }); });
    [[Wt, 'Siti N.', 'Anak saya jadi lebih disiplin dan percaya diri. Perkembangannya bisa saya lihat sendiri di rapor digital.'], [W2, 'Hendra G.', 'Pelatihnya sabar dan komunikatif. Jadwal dan kehadiran jelas, jadi saya tidak perlu bertanya-tanya lagi.'], [W3, 'Dewi L.', 'Suka sekali dengan jurnal hariannya. Anak saya sekarang rutin tidur tepat waktu dan makan sayur.']].forEach(function (x, i) { api(x[0], 'testimoni.kirim', { nama_tampil: x[1], isi: x[2], bintang: 5, setuju: true }); if (i < 3) { var t = api(A, 'studio.data').testimoni.filter(function (y) { return y.status === 'Menunggu'; })[0]; api(A, 'testimoni.simpan', { id: t.id, hanyaStatus: true, status: 'Tampil' }); } });
    [['Perlengkapan yang dibawa', 'Pemain membawa sepatu bola, pelindung tulang kering, botol minum, handuk kecil, dan kartu QR. Bola disediakan klub.', 'perlengkapan bawa sepatu seragam bola'], ['Latihan percobaan', 'Calon pemain boleh ikut latihan percobaan satu kali tanpa biaya. Hubungi pengurus untuk memilih hari.', 'coba percobaan trial gratis']].forEach(function (x) { api(A, 'cs.simpan', { judul: x[0], isi: x[1], kata_kunci: x[2], sasaran: 'SEMUA' }); });
    api(A, 'konten.simpan', { bagian: 'prestasi', judul: 'Juara 2 Festival KU-10', keterangan: 'Contoh prestasi', ikon: 'emoji_events' }); api(A, 'konten.simpan', { bagian: 'prestasi', judul: 'Tim Fair Play', keterangan: 'Contoh prestasi', ikon: 'handshake' });
    coach.forEach(function (x, i) { api(A, 'konten.simpan', { bagian: 'pelatih', judul: ['Bima Prakoso', 'Yusuf Maulana', 'Andre Wijaya', 'Teguh Santoso'][i], keterangan: ['Kepala pelatih KU-10', 'Pelatih KU-8', 'Pelatih KU-12', 'Pelatih KU-15'][i], isi: i < 2 ? 'Lisensi D Nasional' : 'Lisensi C AFC' }); });
    api(A, 'lencana.beri', { id_pemain: anak2.id, jenis: 'POTM', keterangan: 'Tampil konsisten di setiap latihan' }); api(A, 'lencana.beri', { id_pemain: anak1.id, jenis: 'HADIR', keterangan: 'Hadir di semua sesi' }); api(A, 'crm.sync');
    api(A, 'pengaturan.simpan', { APP_URL: '' });
    geser = 0; env.log.length = 0; inst.reset(); if (inst.pemicuMenit) env.S.props.ANTRIAN_ADA = '0';
  }
  /* Layanan luar dimatikan; hanya pemeriksaan token Google yang ditiru untuk akun demo. */
  function mockUrl(url) {
    var m = String(url).match(/tokeninfo\?id_token=(.*)$/), c = m ? decodeURIComponent(m[1]) : '';
    if (c.indexOf('demo:') === 0) { var e = c.slice(5); return { code: 200, body: JSON.stringify({ aud: CID, iss: 'https://accounts.google.com', email: e, email_verified: 'true', name: e.split('@')[0], exp: String(Math.floor(DemoDate.now() / 1000) + 3600) }) }; }
    return { code: 503, body: '{"error":{"message":"Mode demo: layanan luar tidak tersambung"}}' };
  }

  W.DemoServer = {
    akun: AKUN, posisi: { lat: LAT, lng: LNG },
    siap: function () {
      return new Promise(function (ok) {
        var keadaan = null; try { keadaan = JSON.parse(localStorage.getItem(KUNCI) || 'null'); } catch (e) { }
        env = W.GasSim.buatLingkungan({ keadaan: keadaan || undefined, urlFetch: mockUrl });
        inst = W.DemoBackend(Object.assign({}, env.G, { Date: DemoDate, global: {} }));
        if (!keadaan) { var t0 = RealDate.now(); benih(); simpan(); console.info('Demo dibuat dalam', RealDate.now() - t0, 'ms'); }
        ok();
      });
    },
    kirim: function (req) {
      return new Promise(function (ok) {
        setTimeout(function () { var r; try { r = post(req); } catch (e) { r = { ok: false, error: { code: 'SERVER', message: e.message } }; } simpan(); ok(r); }, 80 + Math.random() * 60);
      });
    },
    reset: function () { try { localStorage.removeItem(KUNCI); sessionStorage.clear(); localStorage.removeItem('ssb_sesi'); } catch (e) { } location.reload(); },
    _uji: function () { return { env: env, inst: inst, post: post, api: api, google: google, geser: function (n) { geser = n; } }; }
  };
})(window);
