/* tema.js — Mode terang/gelap. Pilihan disimpan di perangkat ini; bawaannya terang. Warnanya ada di css/gelap.css. */
(function (W, D) {
  'use strict';
  var CC = W.CC, U = CC.U, K = 'ssb_tema', E = D.documentElement, HP = W.matchMedia('(prefers-color-scheme: dark)'), PRATINJAU = /[?&]pratinjau=1/.test(location.search), jam;
  var T = CC.Tema = {
    /** 'terang' | 'gelap' | 'ikut' (mengikuti setelan perangkat) */
    pilihan: function () { var t = U.bacaLokal(K); return t === 'gelap' || t === 'ikut' ? t : 'terang'; },
    gelap: function () { return E.dataset.tema === 'gelap'; },
    pilih: function (t) { U.simpanLokal(K, t === 'terang' ? null : t); E.classList.add('ganti-tema'); clearTimeout(jam); jam = setTimeout(function () { E.classList.remove('ganti-tema'); }, 320); terapkan(); },
    /** Tombol ganti tema. teks: true = memakai tulisan "Mode gelap" / "Mode terang". */
    tombol: function (kelas, teks) { var g = T.gelap(), l = g ? 'Mode terang' : 'Mode gelap'; return '<button type="button" class="' + (kelas || 'tb-tema') + '" data-tema-ganti' + (teks ? '="t"' : '') + ' title="' + l + '" aria-label="Ganti ke ' + l.toLowerCase() + '">' + isi(teks) + '</button>'; }
  };
  function isi(teks) { var g = T.gelap(); return U.ic(g ? 'light_mode' : 'dark_mode') + (teks ? '<span>' + (g ? 'Mode terang' : 'Mode gelap') + '</span>' : ''); }
  function terapkan() {
    var t = T.pilihan(), g = !PRATINJAU && (t === 'gelap' || (t === 'ikut' && HP.matches)); if (g) E.dataset.tema = 'gelap'; else delete E.dataset.tema;
    U.qsa('meta[name=theme-color]').forEach(function (m) { m.dataset.asli = m.dataset.asli || m.content; m.content = g ? '#0A1826' : m.dataset.asli; });
    U.qsa('[data-tema-ganti]').forEach(function (b) { b.innerHTML = isi(b.dataset.temaGanti === 't'); b.title = g ? 'Mode terang' : 'Mode gelap'; b.setAttribute('aria-label', 'Ganti ke ' + b.title.toLowerCase()); });
    U.qsa('[data-tema-pilih]').forEach(function (b) { var on = b.dataset.temaPilih === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tema-ganti], [data-tema-pilih]'); if (b) T.pilih(b.dataset.temaPilih || (T.gelap() ? 'terang' : 'gelap')); });
  W.addEventListener('storage', function (e) { if (e.key === K) terapkan(); }); if (HP.addEventListener) HP.addEventListener('change', terapkan); terapkan();
})(window, document);
