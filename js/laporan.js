/* 18 laporan. Tiap laporan menghasilkan {judul, head, rows}; dipakai layar, Excel, dan cetak */
var Laporan = (function () {
  var BLN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var URUT_PDDK = ['SD','SMP','SMA','SMK','D-I','D-II','D-III','D-IV','S1','S2','S3'];
  function tgl(s) { return s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : ''; }
  function ttl(p) { return [p.tempatLahir, tgl(p.tglLahir)].filter(Boolean).join(', '); }
  function orang(p) { return p.nama + '\n' + (p.nip || '-') + '\n' + ttl(p); }
  function namaNip(p) { return p.nama + '\n' + (p.nip || '-'); }
  var GOL_ROMAWI = { I: 1, II: 2, III: 3, IV: 4 };
  function nilaiGol(g) { var m = /^(IV|I{1,3})\/?([a-e])?/i.exec(g || ''); return m ? GOL_ROMAWI[m[1].toUpperCase()] * 10 + (m[2] ? m[2].toLowerCase().charCodeAt(0) - 96 : 0) : 0; }
  /* urutan DUK: golongan, TMT golongan, eselon, masa kerja, usia */
  function urut(a, b) { return nilaiGol(b.golongan) - nilaiGol(a.golongan) || String(a.tmtGol || '9').localeCompare(b.tmtGol || '9') || String(a.eselon || 'Z').localeCompare(b.eselon || 'Z') || String(a.tmtPertama || '9').localeCompare(b.tmtPertama || '9') || String(a.tglLahir || '9').localeCompare(b.tglLahir || '9'); }
  function konteks(d) {
    var idx = {};
    ['Keluarga','R_Pangkat','R_Jabatan','R_Pendidikan','R_Diklat','R_KGB','R_Cuti','R_Mutasi','R_Disiplin'].forEach(function (t) {
      idx[t] = {}; (d.tabel[t] || []).forEach(function (r) { (idx[t][r.idPegawai] = idx[t][r.idPegawai] || []).push(r); });
    });
    var milik = function (t, p, k) { return (idx[t][p.id] || []).slice().sort(function (a, b) { return String(a[k || 'tmt'] || '').localeCompare(String(b[k || 'tmt'] || '')); }); };
    var pddk = function (p) { return milik('R_Pendidikan', p, 'tahunLulus').sort(function (a, b) { return URUT_PDDK.indexOf(a.tingkat) - URUT_PDDK.indexOf(b.tingkat); }).pop() || {}; };
    return { d: d, milik: milik, pddk: pddk, set: d.setelan, ref: d.hariIni };
  }
  var h1 = function (list) { return [list.map(function (t) { return [t]; })]; };
  /* head bertingkat: 'A' = kolom biasa (rowspan 2), ['Grup', ['x','y']] = grup */
  function h2(list) { var a = [], b = []; list.forEach(function (c) { if (typeof c === 'string') a.push([c, 1, 2]); else { a.push([c[0], c[1].length, 1]); c[1].forEach(function (s) { b.push([s]); }); } }); return [a, b]; }
  function simpel(judul, kepala, fn) { return { judul: judul, buat: function (c, ps) { return [{ judul: judul, head: h1(['No'].concat(kepala)), rows: ps.map(function (p, i) { return [i + 1].concat(fn(p, c)); }) }]; } }; }
  function mk(o) { return [o.th, o.bl]; }
  var cutiJenis = ['Tahunan','Melahirkan','Besar','Sakit','Alasan Penting','Di Luar Tanggungan Negara'];
  var R = {};
  R.induk = simpel('Daftar Induk Pegawai', ['Nama & NIP','Status','Gol','Jabatan','Keterangan'], function (p) { return [namaNip(p), p.status, p.golongan, p.jabatan, p.aktif === 'TIDAK' ? 'Nonaktif' : p.ket]; });
  R.duk = { judul: 'Daftar Urut Kepangkatan (DUK)', buat: function (c, ps) {
    return [{ judul: this.judul, head: h2(['No','Nama & NIP',['Pangkat',['Gol','TMT']],['Jabatan',['Nama','Eselon','TMT']],['Masa Kerja',['Thn','Bln']],['Diklat Jabatan',['Nama','Mulai','Selesai','Jam']],['Pendidikan',['Tingkat','Jurusan','Sekolah/PT','Lulus']],'Usia']),
      rows: ps.slice().sort(urut).map(function (p, i) {
        var dk = c.milik('R_Diklat', p, 'mulai').filter(function (x) { return x.jenis !== 'Teknis'; }), e = c.pddk(p), m = Hitung.masaKerja(p, c.ref);
        var j = function (f) { return dk.map(f).join('\n'); };
        return [i + 1, namaNip(p), p.golongan, tgl(p.tmtGol), p.jabatan, p.eselon, tgl(p.tmtJabatan), m.th, m.bl, j(function (x) { return x.nama; }), j(function (x) { return tgl(x.mulai); }), j(function (x) { return tgl(x.selesai); }), j(function (x) { return x.jam; }), e.tingkat || '', e.jurusan || '', e.sekolah || '', e.tahunLulus || '', Hitung.usia(p, c.ref)];
      }) }];
  } };
  R.biodata = simpel('Biodata Pegawai', ['Nama / NIP / TTL','Riwayat Pangkat (Gol, TMT)','Jabatan','TMT Jabatan','Diklat','Pendidikan / Jurusan / Tahun / Sekolah','Ket'], function (p, c) {
    var rp = c.milik('R_Pangkat', p);
    return [orang(p), rp.length ? rp.map(function (x) { return x.golongan + ' — ' + tgl(x.tmt); }).join('\n') : (p.golongan ? p.golongan + ' — ' + tgl(p.tmtGol) : ''), p.jabatan, tgl(p.tmtJabatan),
      c.milik('R_Diklat', p, 'mulai').map(function (x) { return x.nama; }).join('\n'), c.milik('R_Pendidikan', p, 'tahunLulus').map(function (x) { return [x.tingkat, x.jurusan, x.tahunLulus, x.sekolah].filter(Boolean).join(' / '); }).join('\n'), p.ket];
  });
  R.struktural = { judul: 'Daftar Pejabat Struktural', buat: function (c, ps) {
    var dk = function (p, j) { return c.milik('R_Diklat', p, 'mulai').filter(function (x) { return x.jenis === j; }).map(function (x) { return x.nama + ' (' + String(x.selesai || x.mulai).slice(0, 4) + ')'; }).join('\n'); };
    return [{ judul: this.judul, head: h1(['No','Nama','NIP','Pangkat/Gol','Jabatan','Eselon','Pendidikan','Diklat Struktural','Diklat Fungsional']),
      rows: ps.filter(function (p) { return p.eselon; }).sort(function (a, b) { return String(a.eselon).localeCompare(b.eselon); }).map(function (p, i) { var e = c.pddk(p); return [i + 1, p.nama, p.nip, [p.pangkat, p.golongan].filter(Boolean).join(' '), p.jabatan, p.eselon, [e.tingkat, e.jurusan].filter(Boolean).join(' '), dk(p, 'Struktural'), dk(p, 'Fungsional')]; }) }];
  } };
  R.keluarga = simpel('Daftar Keluarga Pegawai', ['Nama / NIP','Karpeg','Pangkat/Gol','Gaji Pokok','Dasar SK','Suami/Istri','Tgl Lahir','Tgl Kawin','Anak','Tgl Lahir Anak','Ket'], function (p, c) {
    var k = c.milik('Keluarga', p, 'tglLahir'), si = k.filter(function (x) { return x.hubungan !== 'Anak'; }), an = k.filter(function (x) { return x.hubungan === 'Anak'; });
    var j = function (a, f) { return a.map(f).join('\n'); };
    return [namaNip(p), p.karpeg, [p.pangkat, p.golongan].filter(Boolean).join(' '), +p.gajiPokok || '', p.dasarSK, j(si, function (x) { return x.nama; }), j(si, function (x) { return tgl(x.tglLahir); }), j(si, function (x) { return tgl(x.tglKawin); }), j(an, function (x) { return x.nama; }), j(an, function (x) { return tgl(x.tglLahir); }), j(k, function (x) { return x.ket; }).trim()];
  });
  R.karis = simpel('Register KARIS/KARSU', ['Nama','NIP','Jabatan','No. KARIS/KARSU','Tanggal Kawin','Nama Istri/Suami','Ket'], function (p, c) {
    var si = c.milik('Keluarga', p).filter(function (x) { return x.hubungan !== 'Anak'; })[0] || {};
    return [p.nama, p.nip, p.jabatan, p.karis, tgl(si.tglKawin), si.nama || '', p.karis ? 'Lengkap' : 'Belum ada'];
  });
  R.karpeg = simpel('Register Karpeg', ['Nama','NIP','Jabatan','No. Karpeg','Ket'], function (p) { return [p.nama, p.nip, p.jabatan, p.karpeg, p.karpeg ? 'Lengkap' : 'Belum ada']; });
  R.npwp = simpel('Register NPWP', ['Nama','NIP','Jabatan','No. NPWP','Ket'], function (p) { return [p.nama, p.nip, p.jabatan, p.npwp, p.npwp ? 'Lengkap' : 'Belum ada']; });
  R.taspen = simpel('Register Taspen', ['Nama','NIP','Tempat/Tgl Lahir','No. Taspen','Tgl Kepesertaan','Ket'], function (p) { return [p.nama, p.nip, ttl(p), p.taspen, tgl(p.tglTaspen), p.taspen ? 'Lengkap' : 'Belum ada']; });
  R.diklat = { judul: 'Daftar Diklat', buat: function (c, ps) {
    var n = 0, rows = [];
    ps.forEach(function (p) { c.milik('R_Diklat', p, 'mulai').forEach(function (x) { rows.push([++n, p.nama, p.nip, p.jabatan, x.nama, x.tempat, x.penyelenggara, tgl(x.mulai), tgl(x.selesai), x.noSTTPL, x.ket]); rows[rows.length - 1].ref = ['R_Diklat', x.id]; }); });
    return [{ judul: this.judul, head: h1(['No','Nama','NIP','Jabatan','Nama Diklat','Tempat','Penyelenggara','Mulai','Selesai','No. STTPL','Ket']), rows: rows }];
  } };
  R.mutasi = { judul: 'Daftar Mutasi', buat: function (c, ps) {
    var n = 0, rows = [];
    ps.forEach(function (p) { c.milik('R_Mutasi', p).forEach(function (x) { rows.push([++n, p.nama, p.nip, p.jabatan, x.dari, x.ke, tgl(x.tmt), x.ket]); rows[rows.length - 1].ref = ['R_Mutasi', x.id]; }); });
    return [{ judul: this.judul, head: h1(['No','Nama','NIP','Jabatan','Dari','Ke','TMT','Ket']), rows: rows }];
  } };
  R.cuti = { judul: 'Kendali Cuti', tahun: true, buat: function (c, ps, th) {
    var judul = this.judul + ' Tahun ' + th;
    return [{ judul: judul, head: h2(['No','Nama / NIP / TTL','Gol','Jabatan',['Jumlah hari cuti disetujui', cutiJenis],'Sisa Tahunan','Ket']),
      rows: ps.map(function (p, i) {
        var a = c.milik('R_Cuti', p, 'mulai').filter(function (x) { return x.status === 'Disetujui' && x.mulai.slice(0, 4) === String(th); });
        var n = cutiJenis.map(function (j) { return a.filter(function (x) { return x.jenis === j; }).reduce(function (s, x) { return s + +x.hari; }, 0); });
        return [i + 1, orang(p), p.golongan, p.jabatan].concat(n, [Math.max(0, (+c.set.kuotaCuti || 12) - n[0]), '']);
      }) }];
  } };
  R.kgb = { judul: 'Kendali Kenaikan Gaji Berkala', tahun: true, buat: function (c, ps, th) {
    var rows = [];
    ps.forEach(function (p) {
      var next = Hitung.kgbBerikut(p, c.set); if (!next) return;
      var siklus = +c.set.siklusKgb || 2, t = next;
      while (+t.slice(0, 4) < th) t = Hitung.tambahBulan(t, 12 * siklus);
      if (+t.slice(0, 4) !== th) return;
      var bln = BLN.map(function (_, i) { return +t.slice(5, 7) === i + 1 ? '✓' : ''; });
      rows.push([rows.length + 1, orang(p), p.golongan, p.jabatan].concat(bln));
    });
    return [{ judul: this.judul + ' Tahun ' + th, head: h2(['No','Nama / NIP / TTL','Gol','Jabatan',['Bulan', BLN.map(function (b) { return b.slice(0, 3); })]]), rows: rows }];
  } };
  R.pangkat = { judul: 'Kendali Kenaikan Pangkat', buat: function (c, ps) {
    return [{ judul: this.judul, head: h2(['No','Nama / NIP / TTL','Gol','TMT','Jabatan','TMT Jabatan',['MK Keseluruhan',['Thn','Bln']],['MK Golongan',['Thn','Bln']],'TMT Pangkat Berikutnya','Sekolah','Lulus','Ijazah','Catatan Mutasi','Ket']),
      rows: ps.filter(function (p) { return p.status === 'PNS'; }).sort(function (a, b) { return String(Hitung.pangkatBerikut(a, c.set)).localeCompare(Hitung.pangkatBerikut(b, c.set)); }).map(function (p, i) {
        var e = c.pddk(p);
        return [i + 1, orang(p), p.golongan, tgl(p.tmtGol), p.jabatan, tgl(p.tmtJabatan)].concat(mk(Hitung.masaKerja(p, c.ref)), mk(Hitung.masaKerjaGol(p, c.ref)), [tgl(Hitung.pangkatBerikut(p, c.set)), e.sekolah || '', e.tahunLulus || '', e.tingkat || '', c.milik('R_Mutasi', p).map(function (x) { return tgl(x.tmt) + ' ' + x.ke; }).join('\n'), p.ket]);
      }) }];
  } };
  R.disiplin = { judul: 'Penjagaan Disiplin', buat: function (c, ps) {
    var n = 0, rows = [];
    ps.forEach(function (p) { c.milik('R_Disiplin', p).forEach(function (x) { rows.push([++n, orang(p), p.golongan, p.jabatan, x.pelanggaran, x.tingkat, x.noSK, tgl(x.tmt), tgl(x.berakhir), x.ket]); rows[rows.length - 1].ref = ['R_Disiplin', x.id]; }); });
    return [{ judul: this.judul, head: h1(['No','Nama / NIP / TTL','Gol','Jabatan','Pelanggaran','Tingkat Hukuman','No. SK','TMT','Berakhir','Ket']), rows: rows }];
  } };
  R.pensiun = { judul: 'Penjagaan Pensiun', buat: function (c, ps) {
    var a = ps.map(function (p) { return { p: p, x: Hitung.pensiun(p, c.d.tabel.Aturan_Pensiun) }; }).filter(function (o) { return o.x.tanggal; }).sort(function (a, b) { return a.x.tanggal.localeCompare(b.x.tanggal); });
    return [{ judul: this.judul, head: h2(['No','Nama / NIP / TTL','Gol','TMT','Jabatan','BUP',['Pensiun',['Tgl','Bulan','Tahun']],['Masa Kerja',['Thn','Bln']],'Ket']),
      rows: a.map(function (o, i) { var p = o.p, t = o.x.tanggal; return [i + 1, orang(p), p.golongan, tgl(p.tmtGol), p.jabatan, o.x.bup, +t.slice(8), BLN[t.slice(5, 7) - 1], +t.slice(0, 4)].concat(mk(Hitung.masaKerja(p, t)), [t <= c.ref ? 'Sudah melewati TMT' : '']); }) }];
  } };
  function realisasi(judul, tabel, kepala, fn) {
    return { judul: judul, buat: function (c, ps) {
      var rows = [];
      ps.forEach(function (p) { c.milik(tabel, p).forEach(function (x) { rows.push([rows.length + 1, orang(p)].concat(fn(p, x))); rows[rows.length - 1].ref = [tabel, x.id]; }); });
      return [{ judul: judul, head: h1(['No','Nama / NIP / TTL'].concat(kepala)), rows: rows }];
    } };
  }
  var pecah = function (t) { return t ? [+t.slice(8), BLN[t.slice(5, 7) - 1], +t.slice(0, 4)] : ['', '', '']; };
  R.rkgb = realisasi('Realisasi Kenaikan Gaji Berkala', 'R_KGB', ['Gol','Jabatan','Tgl','Bulan','Tahun','Gaji Lama','Gaji Baru','No. SK','Ket'], function (p, x) { return [p.golongan, p.jabatan].concat(pecah(x.tmt), [+x.gajiLama || '', +x.gajiBaru || '', x.noSK, x.ket]); });
  R.rpangkat = realisasi('Realisasi Kenaikan Pangkat', 'R_Pangkat', ['Gol','Jabatan','Tgl','Bulan','Tahun','No. SK','Tanggal SK','Ket'], function (p, x) { return [x.golongan, p.jabatan].concat(pecah(x.tmt), [x.noSK, tgl(x.tglSK), x.ket]); });

  /* 18 — rekap: empat tabel terpisah + tabel gabungan */
  function kelompok(c, ps) {
    var pddk = function (p) { return c.pddk(p).tingkat || 'Belum diisi'; };
    var gol = function (p) { return p.golongan || (p.status === 'PNS' ? 'Belum diisi' : p.status); };
    var es = function (p) { return p.eselon || 'Non-eselon'; };
    var jk = function (p) { return p.jk === 'P' ? 'Perempuan' : p.jk === 'L' ? 'Laki-laki' : 'Belum diisi'; };
    var unik = function (f, urutan) { var u = []; ps.forEach(function (p) { if (u.indexOf(f(p)) < 0) u.push(f(p)); }); return u.sort(urutan || function (a, b) { return a.localeCompare(b); }); };
    return { pddk: pddk, gol: gol, es: es, jk: jk, uPddk: unik(pddk, function (a, b) { return URUT_PDDK.indexOf(a) - URUT_PDDK.indexOf(b); }), uGol: unik(gol, function (a, b) { return nilaiGol(b) - nilaiGol(a) || a.localeCompare(b); }), uEs: unik(es), uJk: unik(jk) };
  }
  R.rekap = { judul: 'Rekapitulasi Jumlah Pegawai', buat: function (c, ps) {
    var k = kelompok(c, ps), n = function (f) { return ps.filter(f).length; };
    var satu = function (judul, list, f) { return { judul: judul, head: h1([judul.replace('Per ', ''), 'Jumlah']), rows: list.map(function (v) { return [v, n(function (p) { return f(p) === v; })]; }).concat([['Jumlah', ps.length]]) }; };
    var gab = function (judul, list, f) {
      return { judul: judul, head: h2([judul.indexOf('Eselon') > 0 ? 'Eselon' : 'Golongan', ['Pendidikan', k.uPddk], ['Jenis Kelamin', k.uJk], 'Total']),
        rows: list.map(function (v) { var a = ps.filter(function (p) { return f(p) === v; }); return [v].concat(k.uPddk.map(function (e) { return a.filter(function (p) { return k.pddk(p) === e; }).length; }), k.uJk.map(function (j) { return a.filter(function (p) { return k.jk(p) === j; }).length; }), [a.length]); })
          .concat([['Jumlah'].concat(k.uPddk.map(function (e) { return n(function (p) { return k.pddk(p) === e; }); }), k.uJk.map(function (j) { return n(function (p) { return k.jk(p) === j; }); }), [ps.length])]) };
    };
    if (!ps.length) return [{ judul: this.judul, head: h1(['Kelompok','Jumlah']), rows: [] }];
    return [satu('Per Pendidikan', k.uPddk, k.pddk), satu('Per Jenis Kelamin', k.uJk, k.jk), satu('Per Golongan/Ruang', k.uGol, k.gol), satu('Per Eselon', k.uEs, k.es),
      gab('Gabungan Golongan menurut Pendidikan dan Jenis Kelamin', k.uGol, k.gol), gab('Gabungan Eselon menurut Pendidikan dan Jenis Kelamin', k.uEs, k.es)];
  } };
  return { R: R, konteks: konteks, kelompok: kelompok, tgl: tgl, BLN: BLN, urut: urut, nilaiGol: nilaiGol };
})();
