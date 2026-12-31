/* =====================================================================
 * inti.js — Inti frontend (pola gas-scale-turbo2): klien API, cache SWR, batch,
 * sesi, pemuat foto privat, dan utilitas. Dipakai halaman depan dan aplikasi.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var CFG = W.CONFIG || {}, CC = W.CC = {}; CFG.VERSI = '1.4.0';
  function urlSiap() { return !!CFG.GAS_API_URL && !/GANTI|TEMPEL|XXXX/.test(CFG.GAS_API_URL); }
  function modeDemo() { return /[?&]demo=1/.test(location.search) || CFG.MODE_DEMO === true || (CFG.MODE_DEMO !== false && !urlSiap()); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function simpanLokal(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function bacaLokal(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  /* ============================ UTILITAS ============================ */
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var skrip = {};
  var U = {
    BLN: BLN, HARI: HARI, debounce: debounce, jeda: jeda, simpanLokal: simpanLokal, bacaLokal: bacaLokal,
    esc: function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    qs: function (s, r) { return (r || D).querySelector(s); }, qsa: function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); },
    ic: function (n, k) { return '<svg class="ic' + (k ? ' ' + k : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; },
    /** Semua gambar lokal lewat sini (dipetakan ke data URI pada versi demo satu berkas). */
    gambar: function (u) { return String(u || ''); },
    /** Gambar publik dari Google Drive (hanya berkas yang memang dibagikan publik). */
    /** Atribut gambar publik (halaman depan, slide): dari Drive bila ada, kalau tidak gambar bawaan. */
    fotoPublik: function (id, bawaan, w) { return id ? 'src="' + U.esc(U.gambarDrive(id, w)) + '" data-cadang="https://drive.google.com/thumbnail?id=' + U.esc(encodeURIComponent(id)) + '&amp;sz=w' + (w || 1000) + '" referrerpolicy="no-referrer"' : 'src="' + U.esc(U.gambar(bawaan)) + '"'; },
    /** Slide gambar pembuka yang dipilih admin: [[kunci setelan, gambar bawaan], …]. */
    slaidKlub: function (k) { var s = [['HERO_FOTO', 'img/hero.svg'], ['HERO_FOTO_2', 'img/hero-2.svg'], ['HERO_FOTO_3', 'img/hero-3.svg'], ['HERO_FOTO_4', 'img/hero-4.svg']], p = /^[01]{4}$/.test((k || {}).HERO_SLIDE_TAMPIL || '') ? k.HERO_SLIDE_TAMPIL : '1111', a = s.filter(function (x, i) { return p[i] === '1'; }); return a.length ? a : [s[0]]; },
    gambarDrive: function (id, w) { var m = modeDemo() && id ? (bacaLokal('ssb_demo_gambar') || {})[id] : ''; return m ? U.gambar(m) : id ? 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(id) + '=w' + (w || 1000) : ''; },
    tgl: function (t, op) { if (!t) return ''; var a = String(t).slice(0, 10).split('-'), d = new Date(Date.UTC(+a[0], a[1] - 1, +a[2])); op = op || ''; return (op.indexOf('h') > -1 ? HARI[d.getUTCDay()] + ', ' : '') + (+a[2]) + ' ' + (op.indexOf('p') > -1 ? BLN[a[1] - 1].slice(0, 3) : BLN[a[1] - 1]) + (op.indexOf('x') > -1 ? '' : ' ' + a[0]); },
    waktu: function (t) { return t ? U.tgl(t, 'p') + ' ' + String(t).slice(11, 16).replace(':', '.') : ''; },
    bulan: function (b) { return b ? BLN[+b.slice(5, 7) - 1] + ' ' + b.slice(0, 4) : ''; },
    geserHari: function (t, n) { var a = t.split('-'); return new Date(Date.UTC(+a[0], a[1] - 1, +a[2] + n)).toISOString().slice(0, 10); },
    geserBulan: function (b, n) { var a = b.split('-'); return new Date(Date.UTC(+a[0], a[1] - 1 + n, 1)).toISOString().slice(0, 7); },
    hariKe: function (t) { return new Date(t + 'T00:00:00Z').getUTCDay(); },
    hariIni: function () { return (Sesi.boot && Sesi.boot.hari_ini && Date.now() - Sesi.bootPada < 36e5 && Sesi.boot.hari_ini) || new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); },
    rupiah: function (n) { return 'Rp ' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); },
    angka: function (n) { return String(n === null || n === undefined ? '' : n).replace('.', ','); },
    hp: function (h) { h = String(h || ''); return /^62/.test(h) ? '0' + h.slice(2) : h; },
    wa: function (h, teks) { h = String(h || '').replace(/\D/g, ''); if (/^0/.test(h)) h = '62' + h.slice(1); return 'https://wa.me/' + h + (teks ? '?text=' + encodeURIComponent(teks) : ''); },
    inisial: function (n) { var a = String(n || '?').trim().split(/\s+/); return ((a[0] || '')[0] || '?').toUpperCase() + (a.length > 1 ? a[a.length - 1][0].toUpperCase() : ''); },
    unik: function (a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); },
    muatSkrip: function (src) { return skrip[src] || (skrip[src] = new Promise(function (ok, gagal) { var s = D.createElement('script'); s.src = src + (src.indexOf('?') < 0 && !/^https?:/.test(src) ? '?v=' + (CFG.VERSI || '1') : ''); s.onload = ok; s.onerror = function () { delete skrip[src]; gagal(new Error('Gagal memuat ' + src + '. Periksa koneksi.')); }; D.head.appendChild(s); })); },
    salin: function (t) { return (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).catch(function () { var a = D.createElement('textarea'); a.value = t; D.body.appendChild(a); a.select(); D.execCommand('copy'); a.remove(); }); },
    unduh: function (blob, nama) { var a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); },
    bacaBerkas: function (f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { no(new Error('Berkas tidak bisa dibaca.')); }; r.readAsDataURL(f); }); },
    /** Kecilkan foto di perangkat. Hasil: data URL JPEG. persegi:true = potong tengah. */
    kompres: function (sumber, maks, kb, persegi) {
      return new Promise(function (ok, no) {
        var im = new Image(), url = typeof sumber === 'string' ? sumber : URL.createObjectURL(sumber);
        im.onload = function () {
          var w = im.naturalWidth, h = im.naturalHeight, s = persegi ? Math.min(w, h) : 0, sk = Math.min(1, maks / (s || Math.max(w, h))), c = D.createElement('canvas'), q = 0.86, u; c.width = Math.max(1, Math.round((s || w) * sk)); c.height = Math.max(1, Math.round((s || h) * sk));
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); if (s) x.drawImage(im, (w - s) / 2, (h - s) / 2, s, s, 0, 0, c.width, c.height); else x.drawImage(im, 0, 0, c.width, c.height);
          do { u = c.toDataURL('image/jpeg', q); q -= 0.1; } while (u.length * 0.75 > kb * 1024 && q > 0.25); if (typeof sumber !== 'string') URL.revokeObjectURL(url); ok(u);
        }; im.onerror = function () { no(new Error('Foto tidak bisa dibuka. Pakai format JPG atau PNG.')); }; im.src = url;
      });
    }
  };

  /* ============================ KLIEN API ============================ */
  var BACA = {}; ('auth.boot pemain.list pemain.detail pemain.kartu coach.list ku.list lapangan.list jadwal.list presensi.coachList presensi.sesi presensi.anak materi.list kuis.list kuis.detail kuis.hasil nilai.list rapor.lihat rapor.cek turnamen.list turnamen.detail dokumen.list target.list jurnal.lihat jurnal.rekap lencana.list persetujuan.list akun.list log.list ' +
    'billing.list billing.mine billing.eligible billing.pending billing.history billing.receipt kwitansi.verify discount.list reminder.preview notif.atur notif.antrian blast.list blast.sasaran wa.perangkat crm.list crm.riwayat ai.list ai.katalog cs.atur cs.percakapan publik.data studio.data testimoni.saya pengumuman.list pengaturan.ambil rahasia.status dash.data laporan.data migrasi.periksa migrasi.foto foto.mini berkas.ambil ' +
    'kas.list kas.setelan ultah.data rating.data berkasku.data berkasku.anggota berkasku.kartu album.list album.data album.gambar lembaga.data surat.list cek.umum drill.list drill.detail kompetisi.list bugar.data skill.data matriks.data piagam.list perkembangan.anak sheet.status').split(/\s+/).forEach(function (a) { BACA[a] = 1; });
  function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; } ApiError.prototype = Object.create(Error.prototype);
  var Muat = { n: 0, mulai: function () { this.n++; var b = U.qs('#bilah'); if (b) b.className = 'jalan'; }, selesai: function () { this.n = Math.max(0, this.n - 1); var b = U.qs('#bilah'); if (!this.n && b) { b.className = 'selesai'; setTimeout(function () { if (!Muat.n) b.className = ''; }, 350); } } };
  var API = {
    token: '', demo: false, putus: false, lastMs: 0, versiServer: '',
    panggil: function (aksi, payload, o) {
      o = o || {}; var self = this, req = { action: aksi, token: this.token, payload: Object.assign({}, payload) }; if (o.sesudah) req.payload._sesudah = o.sesudah; if (!o.diam) Muat.mulai();
      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai(); if (res.tokenBaru) Sesi.gantiToken(res.tokenBaru); if (res.ms != null) self.lastMs = res.ms; if (res.v) self.versiServer = res.v; if (res.nq > 0) kuras();
        if (!res.ok) { var er = res.error || {}; if (er.code === 'AUTH_REQUIRED' && req.token && !/^auth\.(google|pin|darurat)$/.test(aksi)) Sesi.berakhir(er.message); throw new ApiError(er.code, er.message, er.fields); }
        if (!BACA[aksi] && aksi !== 'batch' && !o.tanpaBasi) Data.setelahTulis(o.sesudah, res.sesudah); return o.lengkap ? res : res.data;
      }, function (err) { if (!o.diam) Muat.selesai(); throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.'); });
    },
    _kirim: function (req, o, coba) {
      if (this.demo && W.DemoServer) return W.DemoServer.kirim(JSON.parse(JSON.stringify(req)));
      var self = this, ctrl = W.AbortController ? new AbortController() : null, batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000), bolehUlang = BACA[req.action] || req.action === 'batch';
      return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new ApiError('BUKAN_JSON', 'Server membalas halaman, bukan data. Di Apps Script pastikan deployment memakai akses "Siapa saja" dan alamatnya berakhiran /exec.'); } })
        .then(function (res) { self.putus = false; if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); }); return res; },
          function (err) { clearTimeout(batas); if (err instanceof ApiError) throw err; if (bolehUlang && coba < 2 && navigator.onLine !== false) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); }); self.putus = true; throw new ApiError('JARINGAN', navigator.onLine === false ? 'Perangkat sedang tidak terhubung ke internet.' : err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak dapat terhubung ke server. Bila baru dipasang, buka alamat /exec di browser: halaman itu menyebut berkas backend yang belum ditempel.'); });
    },
    hangatkan: function () { if (this.demo || !urlSiap()) return; try { var t = +sessionStorage.getItem('hangat') || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem('hangat', Date.now()); fetch(CFG.GAS_API_URL + '?w=1', { mode: 'no-cors' }).catch(function () { }); } catch (e) { } }
  };
  var kuras = debounce(function () { API.panggil('notif.kuras', {}, { diam: true, tanpaBasi: true }).catch(function () { }); }, 900);

  /* ============================ LAPISAN DATA ============================ */
  function hashData(d) { var s = JSON.stringify(d) || '', h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000, saatBerubah: function () { },
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl; this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
      return this._jaringan(a, p, k, !!o.diam).catch(function (er) { if (e && er.code === 'JARINGAN') return e.d; throw er; });
    },
    ada: function (a, p) { var e = this.c[this.kunci(a, p)]; return e && !e.tulis ? e.d : null; },
    _jaringan: function (a, p, k, latar) {
      var self = this, ep = this.epoch; if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, p, latar).then(function (d) {
        delete self.inflight[k]; if (ep !== self.epoch && latar) return d; var lama = self.c[k], h = hashData(d); self.c[k] = { d: d, t: Date.now(), h: h }; self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k]) self.saatBerubah(k); return d;
      }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
      this.inflight[k] = pr; return pr;
    },
    _antre: function (a, p, diam) { var self = this; return new Promise(function (ok, gagal) { if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); } self.antre.push({ a: a, p: p || {}, ok: ok, gagal: gagal, diam: diam }); }); },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) (function (paket) {
        if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); return; }
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
          paket.forEach(function (j, i) { var r = hasil[i] || {}; if (r.tokenBaru) Sesi.gantiToken(r.tokenBaru); if (r.ok) j.ok(r.data); else { if (r.error && r.error.code === 'AUTH_REQUIRED' && API.token) Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); } });
        }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(q.splice(0, 10));
    },
    setelahTulis: function (minta, hasil) { this.epoch++; var c = this.c, self = this; Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; }); (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; }); this.simpanSesi(); },
    hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { Object.keys(sessionStorage).forEach(function (k) { if (/^swr_/.test(k)) sessionStorage.removeItem(k); }); } catch (e) { } },
    prefetch: function (daftar, segera) { var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]), e = self.c[k]; if ((!e || e.tulis) && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); }; if (segera) f(); else if (W.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900); },
    /* Data halaman hanya di sessionStorage (hilang saat tab ditutup). */
    simpanSesi: debounce(function () { try { var o = {}; Object.keys(Data.c).filter(function (k) { return !/^(berkas|foto)/.test(k); }).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { } }, 900),
    pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
  };

  /* ============================ SESI ============================ */
  /* Login Siswa hanya hidup di tab ini (sessionStorage); sesi admin di localStorage tidak tersentuh. */
  var KS = 'ssb_sebagai';
  function tabBaca() { try { return JSON.parse(sessionStorage.getItem(KS) || 'null'); } catch (e) { return null; } }
  function tabSimpan(v) { try { if (v) sessionStorage.setItem(KS, JSON.stringify(v)); else sessionStorage.removeItem(KS); } catch (e) { } }
  var Sesi = {
    uid: '', me: null, boot: null, bootPada: 0, sebagai: false, saatBerakhir: function () { }, saatBoot: function () { }, saatBalik: function () { },
    masukSebagai: function (token, me) { Data.hapusSemua(); this.sebagai = true; this.boot = null; API.token = token; this.uid = me.id; this.me = me; tabSimpan({ token: token, uid: me.id }); try { sessionStorage.removeItem('ssb_anak'); } catch (e) { } },
    keluarSebagai: function () { tabSimpan(null); this.sebagai = false; this.boot = this.me = null; API.token = ''; Data.hapusSemua(); return this.muat(); },
    muat: function () { var tb = tabBaca(); if (tb && tb.token) { this.sebagai = true; API.token = tb.token; this.uid = tb.uid; if (tb.boot) { this.boot = tb.boot; this.me = tb.boot.me; } return true; } var s = bacaLokal('ssb_sesi'); if (!s || !s.token) return false; API.token = s.token; this.uid = s.uid; var b = bacaLokal('ssb_boot'); if (b && b.me && b.me.id === s.uid) { this.boot = b; this.me = b.me; } return true; },
    mulai: function (token, me) { API.token = token; this.uid = me.id; this.me = me; simpanLokal('ssb_sesi', { token: token, uid: me.id }); },
    gantiToken: function (t) { API.token = t; if (this.sebagai) return; simpanLokal('ssb_sesi', { token: t, uid: this.uid }); },
    terapkanBoot: function (b) { var beda = !this.boot || hashData(b) !== hashData(this.boot); this.boot = b; this.bootPada = Date.now(); this.me = b.me; this.uid = b.me.id; if (this.sebagai) tabSimpan({ token: API.token, uid: this.uid, boot: b }); else simpanLokal('ssb_boot', Object.assign({}, b, { menunggu: undefined })); if (beda) this.saatBoot(b); return beda; },
    hapus: function () { API.token = ''; Data.hapusSemua(); simpanLokal('ssb_sesi', null); simpanLokal('ssb_boot', null); this.boot = this.me = null; this.uid = ''; try { sessionStorage.removeItem('ssb_anak'); } catch (e) { } },
    berakhir: function (pesan) { if (!API.token) return; if (this.sebagai) { this.saatBalik('Waktu Login Siswa habis. Anda kembali sebagai admin.'); return; } this.hapus(); this.saatBerakhir(pesan); }
  };

  /* ============================ FOTO PRIVAT ============================ */
  var Foto = {
    c: {}, tunggu: {},
    ava: function (id, nama, kelas) { return '<span class="ava ' + (kelas || '') + '"' + (id ? ' data-foto="' + U.esc(id) + '"' : '') + '>' + (id && this.c[id] ? '<img src="' + this.c[id] + '" alt="">' : U.esc(U.inisial(nama))) + '</span>'; },
    pasang: function (root) {
      var self = this, perlu = []; U.qsa('[data-foto]', root).forEach(function (e) { var id = e.dataset.foto; if (self.c[id]) { if (!e.querySelector('img')) e.innerHTML = '<img src="' + self.c[id] + '" alt="">'; } else if (self.c[id] === undefined && perlu.indexOf(id) < 0 && !self.tunggu[id]) perlu.push(id); }); if (!perlu.length) return;
      perlu.forEach(function (i) { self.tunggu[i] = 1; });
      API.panggil('foto.mini', { ids: perlu.slice(0, 120) }, { diam: true }).then(function (r) { perlu.forEach(function (i) { delete self.tunggu[i]; self.c[i] = r[i] || ''; }); self.pasang(D); }, function () { perlu.forEach(function (i) { delete self.tunggu[i]; }); });
    },
    ambil: function (id) { return API.panggil('berkas.ambil', { id: id }).then(function (b) { return b; }); },
    blob: function (dataUrl) { var a = dataUrl.split(','), m = a[0].match(/:(.*?);/)[1], b = atob(a[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type: m }); }
  };

  function siapDemo() {
    if (!modeDemo()) return Promise.resolve(false); API.demo = true;
    return U.muatSkrip('demo/gas-sim.js').then(function () { return U.muatSkrip('demo/backend.js'); }).then(function () { return U.muatSkrip('js/demo.js'); }).then(function () { return W.DemoServer.siap(); }).then(function () { return true; });
  }
  W.addEventListener('error', function (e) { if (e.target && e.target.tagName === 'IMG' && e.target.dataset.cadang) { var c = e.target.dataset.cadang; delete e.target.dataset.cadang; e.target.src = c; } else if (e.target && e.target.tagName === 'IMG' && e.target.dataset.opsional) e.target.remove(); }, true);
  Object.assign(CC, { CFG: CFG, U: U, API: API, Data: Data, Sesi: Sesi, Foto: Foto, ApiError: ApiError, hashData: hashData, modeDemo: modeDemo, siapDemo: siapDemo, urlSiap: urlSiap, Q: function (a, p, o) { return Data.ambil(a, p, o); }, T: function (a, p, o) { return API.panggil(a, p, o); } });
})(window, document);
