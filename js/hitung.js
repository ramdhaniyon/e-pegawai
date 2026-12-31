/* Aturan hitung kepegawaian. Satu sumber: dipakai peramban (js/hitung.js) dan server (Hitung.gs). */
var Hitung = (function () {
  function dt(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3])) : null; }
  function iso(d) { return d ? d.toISOString().slice(0, 10) : ''; }
  function tambahBulan(s, n) {
    var d = dt(s); if (!d) return '';
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + n, akhir = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return iso(new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), akhir))));
  }
  function selisihBulan(a, b) {
    var x = dt(a), y = dt(b); if (!x || !y) return 0;
    var n = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth();
    if (y.getUTCDate() < x.getUTCDate()) n--;
    return Math.max(0, n);
  }
  function selisihHari(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); }
  function tahunBulan(n) { return { th: Math.floor(n / 12), bl: n % 12 }; }
  function usia(p, ref) { return p.tglLahir ? Math.floor(selisihBulan(p.tglLahir, ref) / 12) : ''; }
  function masaKerja(p, ref) {
    if (!p.tmtPertama) return { th: '', bl: '' };
    return tahunBulan(Math.max(0, selisihBulan(p.tmtPertama, ref) + (+p.koreksiMkTahun || 0) * 12 + (+p.koreksiMkBulan || 0)));
  }
  function masaKerjaGol(p, ref) {
    if (!p.tmtGol) return { th: '', bl: '' };
    return tahunBulan((+p.mkGolTahun || 0) * 12 + (+p.mkGolBulan || 0) + selisihBulan(p.tmtGol, ref));
  }
  function kgbBerikut(p, set) { return p.status !== 'Honorer' && p.tmtKGB ? tambahBulan(p.tmtKGB, 12 * (+set.siklusKgb || 2)) : ''; }
  function pangkatBerikut(p, set) {
    if (p.status !== 'PNS') return '';
    return p.tmtPangkatBerikut || (p.tmtGol ? tambahBulan(p.tmtGol, 12 * (+set.siklusPangkat || 4)) : '');
  }
  function aturanPensiun(p, aturan) {
    var list = (aturan || []).slice().sort(function (a, b) { return (+a.urutan || 99) - (+b.urutan || 99); });
    var es = String(p.eselon || '').split('.')[0].toUpperCase(), jab = String(p.jabatan || '').toLowerCase();
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.status && r.status !== p.status) continue;
      if (r.tmtDari && (!p.tmtPertama || p.tmtPertama < r.tmtDari)) continue;
      if (r.tmtSampai && (!p.tmtPertama || p.tmtPertama > r.tmtSampai)) continue;
      if (r.kataJabatan && jab.indexOf(String(r.kataJabatan).toLowerCase()) < 0) continue;
      if (r.eselon && es !== String(r.eselon).toUpperCase()) continue;
      return r;
    }
    return null;
  }
  /* TMT pensiun = tanggal 1 bulan berikutnya setelah mencapai batas usia (PNS saja) */
  function pensiun(p, aturan) {
    if (p.status !== 'PNS' || !p.tglLahir) return { tanggal: '', bup: '' };
    var r = aturanPensiun(p, aturan), bup = r ? +r.batasUsia : 58;
    var d = dt(tambahBulan(p.tglLahir, bup * 12));
    return { tanggal: iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))), bup: bup };
  }
  /* Semua jadwal yang sudah lewat atau jatuh dalam n hari */
  function pengingat(pegawai, aturan, set, ref, hari) {
    var out = [];
    pegawai.forEach(function (p) {
      if (String(p.aktif) === 'TIDAK') return;
      [['KGB', kgbBerikut(p, set)], ['Kenaikan Pangkat', pangkatBerikut(p, set)], ['Pensiun', pensiun(p, aturan).tanggal], ['Akhir Kontrak', p.status !== 'PNS' ? p.akhirKontrak : '']]
        .forEach(function (x) { if (!x[1]) return; var s = selisihHari(ref, x[1]); if (s <= hari) out.push({ idPegawai: p.id, nama: p.nama, jenis: x[0], tanggal: x[1], sisa: s }); });
    });
    return out.sort(function (a, b) { return a.sisa - b.sisa; });
  }
  /* Cuti tahunan dihitung hari kerja (Sabtu & Minggu tidak dihitung); jenis lain hari kalender */
  function hariCuti(jenis, mulai, selesai) {
    var a = dt(mulai), b = dt(selesai); if (!a || !b || b < a) return 0;
    if (jenis !== 'Tahunan') return Math.round((b - a) / 864e5) + 1;
    var n = 0; for (var t = a.getTime(); t <= b.getTime(); t += 864e5) { var h = new Date(t).getUTCDay(); if (h !== 0 && h !== 6) n++; }
    return n;
  }
  return { tambahBulan: tambahBulan, selisihHari: selisihHari, selisihBulan: selisihBulan, usia: usia, masaKerja: masaKerja, masaKerjaGol: masaKerjaGol,
    kgbBerikut: kgbBerikut, pangkatBerikut: pangkatBerikut, pensiun: pensiun, pengingat: pengingat, hariCuti: hariCuti };
})();
