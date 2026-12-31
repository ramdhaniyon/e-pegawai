/* Klien API + penyimpanan sesi. Satu boot mengambil seluruh data sesuai peran; pindah menu = 0 panggilan. */
var Sesi = {
  baca: function (s, k) { try { return JSON.parse(window[s].getItem(k)); } catch (e) { return null; } },
  tulis: function (s, k, v) { try { window[s].setItem(k, JSON.stringify(v)); } catch (e) { } },
  token: function () { return this.baca('sessionStorage', 'ep_token') || this.baca('localStorage', 'ep_token') || ''; },
  simpanToken: function (t, ingat) {
    if (ingat === undefined) ingat = !!this.baca('localStorage', 'ep_token');
    this.tulis('sessionStorage', 'ep_token', t); if (ingat) this.tulis('localStorage', 'ep_token', t);
  },
  hapus: function () { try { sessionStorage.removeItem('ep_token'); sessionStorage.removeItem('ep_boot'); localStorage.removeItem('ep_token'); } catch (e) { } }
};
var API = (function () {
  var jalan = 0;
  function bilah(n) { jalan += n; var b = document.getElementById('progres'); if (b) b.classList.toggle('aktif', jalan > 0); }
  function jeda(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var BACA = { boot: 1, publik: 1, verifikasi: 1, log: 1, 'berkas.unduh': 1, 'dokumen.unduh': 1 };
  function kirim(badan, coba) {
    var ctrl = window.AbortController ? new AbortController() : null, batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, 90000);
    var ulang = function () { return jeda(700 * (coba + 1)).then(function () { return kirim(badan, coba + 1); }); };
    return fetch(window.CONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(badan), redirect: 'follow', signal: ctrl && ctrl.signal })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (res) { clearTimeout(batas); if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return ulang(); return res; },
        function () { clearTimeout(batas); if (BACA[badan.action] && coba < 2) return ulang(); // penulisan tidak diulang otomatis
          throw { code: 'JARINGAN', message: 'Tidak dapat terhubung ke server. Periksa internet, lalu cek apakah data sudah tersimpan sebelum mengulang.' }; });
  }
  function panggil(action, payload, o) {
    o = o || {};
    if (/GANTI|XXXX/.test(window.CONFIG.GAS_URL)) return Promise.reject({ code: 'KONFIG', message: 'Konfigurasi belum lengkap: isi URL /exec di js/config.js.' });
    if (!o.diam) bilah(1);
    var token = Sesi.token();
    return kirim({ action: action, token: token, payload: payload || {} }, 0).then(function (res) {
      if (!o.diam) bilah(-1);
      if (!res.ok) throw res.error || { message: 'Terjadi kesalahan.' };
      if (o.lengkap) return res;
      return res.data;
    }, function (e) { if (!o.diam) bilah(-1); throw e; });
  }
  return { panggil: panggil };
})();
