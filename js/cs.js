/* cs.js — Widget asisten AI di kanan bawah (halaman depan & aplikasi). Jawaban dirakit di server. */
(function (W, D) {
  'use strict';
  var CC = W.CC, U = CC.U, esc = U.esc, ic = U.ic, st = { op: {}, buka: false, kirim: false, r: null };
  function sesi() { var s = ''; try { s = sessionStorage.getItem('cs_sesi'); if (!s) { s = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sessionStorage.setItem('cs_sesi', s); } } catch (e) { s = 'tamu'; } return s; }
  function riwayat() { if (!st.r) { try { st.r = JSON.parse(sessionStorage.getItem('cs_r') || '[]'); } catch (e) { st.r = []; } } return st.r; }
  function catat(d, t, wa) { riwayat().push({ d: d, t: t, wa: wa || '' }); st.r = st.r.slice(-30); try { sessionStorage.setItem('cs_r', JSON.stringify(st.r)); } catch (e) { } }
  function balon(r) { return '<div class="g ' + (r.d === 'u' ? 'u' : 'a') + '">' + esc(r.t).replace(/https:\/\/[^\s<]+[^\s<.,)]/g, function (x) { return '<a href="' + x + '" target="_blank" rel="noopener">' + x + '</a>'; }) + (r.wa ? '\n<a class="btn kecil hijau" style="margin-top:8px" target="_blank" rel="noopener" href="' + esc(U.wa(r.wa, 'Halo pengurus, saya ingin bertanya.')) + '">' + ic('whatsapp') + 'Tanya pengurus</a>' : '') + '</div>'; }
  function gambar(tunggu) {
    var el = U.qs('.cs-isi'); if (!el) return; var r = riwayat(), saran = st.op.saran || ['Bagaimana cara mendaftar?', 'Berapa iurannya?', 'Jadwal latihan kapan?', 'Anak saya masuk kelompok apa?'];
    el.innerHTML = balon({ d: 'a', t: st.op.sapaan || 'Halo! Ada yang bisa saya bantu?' }) + r.map(balon).join('') + (tunggu ? '<div class="g a"><span class="cs-tik" aria-label="Sedang mengetik"><i></i><i></i><i></i></span></div>' : '') + (!r.length ? '<div class="cs-saran">' + saran.map(function (s) { return '<button type="button">' + esc(s) + '</button>'; }).join('') + '</div>' : ''); el.scrollTop = el.scrollHeight;
  }
  function tanya(t) {
    t = String(t || '').trim(); if (!t || st.kirim) return; var lama = riwayat().slice(-6).map(function (r) { return { d: r.d, t: r.t }; }); catat('u', t); st.kirim = true; gambar(true);
    CC.T('cs.tanya', { tanya: t.slice(0, 500), sesi: sesi(), riwayat: lama }, { diam: true, tanpaBasi: true }).then(function (h) { catat('a', h.jawab, h.wa); }, function (e) { catat('a', e.message || 'Maaf, asisten belum bisa menjawab.', st.op.wa); }).then(function () { st.kirim = false; gambar(); });
  }
  function tutup() { var p = U.qs('.cs-panel'); if (p) p.remove(); st.buka = false; var b = U.qs('.cs-tombol'); if (b) { b.setAttribute('aria-expanded', 'false'); b.innerHTML = ic('forum'); b.focus(); } }
  function buka() {
    st.buka = true; var p = D.createElement('section'), o = st.op; p.className = 'cs-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', o.nama);
    p.innerHTML = '<header><span class="bulat"><img src="' + U.gambar('img/logo.webp') + '" alt=""></span><span><b>' + esc(o.nama) + '</b><small>Asisten otomatis · jawaban bisa keliru</small></span><button type="button" aria-label="Tutup">' + ic('close') + '</button></header><div class="cs-isi" aria-live="polite"></div><form><input class="inp" maxlength="500" placeholder="Tulis pertanyaan…" aria-label="Pertanyaan" autocomplete="off"><button class="btn ikon" aria-label="Kirim">' + ic('send') + '</button></form>';
    D.body.appendChild(p); gambar(st.kirim); var f = U.qs('form', p), i = U.qs('input', p); U.qs('header button', p).onclick = tutup; f.onsubmit = function (e) { e.preventDefault(); tanya(i.value); i.value = ''; }; p.addEventListener('click', function (e) { var s = e.target.closest('.cs-saran button'); if (s) tanya(s.textContent); }); p.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); }); if (W.innerWidth > 700) i.focus();
    var b = U.qs('.cs-tombol'); b.setAttribute('aria-expanded', 'true'); b.innerHTML = ic('expand_more');
  }
  CC.CS = {
    /** op: { aktif, nama, sapaan, wa, saran[] } */
    pasang: function (op) {
      st.op = op; var b = U.qs('.cs-tombol'); if (!op.aktif) { if (st.buka) tutup(); if (b) b.remove(); return; } if (b) return;
      b = D.createElement('button'); b.type = 'button'; b.className = 'cs-tombol'; b.setAttribute('aria-label', 'Buka asisten ' + op.nama); b.innerHTML = ic('forum'); b.onclick = function () { if (st.buka) tutup(); else buka(); }; D.body.appendChild(b);
    },
    hapus: function () { st.r = []; try { sessionStorage.removeItem('cs_r'); } catch (e) { } if (st.buka) tutup(); }
  };
})(window, document);
