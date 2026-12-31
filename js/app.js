/* E-PEGAWAI — SPA (router hash, halaman, formulir) */
(function () {
'use strict';
var D = null, PUB = Sesi.baca('localStorage', 'ep_publik') || { nama: 'E-PEGAWAI', kop1: 'PEMERINTAH KABUPATEN GARUT', kop2: 'KECAMATAN SUKARESMI' };
var ST = {};   // filter & tab per halaman (tetap saat pindah menu)
var app = document.getElementById('app');
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var tgl = Laporan.tgl;
var IKON = {
  dash: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M17 4a4 4 0 0 1 0 8M22 21v-1a6 6 0 0 0-4-5"/>',
  kartu: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c1-2 5-2 6 0M14 10h5M14 14h4"/>',
  topi: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>',
  kalender: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  naik: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', grafik: '<path d="M4 3v18h17M8 17v-6M13 17V7M18 17v-9"/>',
  berkas: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h6"/>',
  atur: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  lonceng: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>', cari: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',
  tambah: '<path d="M12 5v14M5 12h14"/>', unduh: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>', cetak: '<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', ok: '<path d="M5 12l5 5 9-10"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', mata: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  kembali: '<path d="M19 12H5M11 6l-6 6 6 6"/>', keluar: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>', awas: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>', jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', perisai: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4"/>'
};
function ik(n) { return '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">' + IKON[n] + '</svg>'; }
function logo() { return '<img alt="Lambang instansi" src="' + esc(PUB.logo || 'img/lambang.png') + '">'; }
function inisial(n) { return esc(String(n || '?').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()); }
var MENU = [['dashboard', 'Dashboard', 'dash'], ['pegawai', 'Data Pegawai', 'users'], ['register', 'Register', 'kartu'], ['diklat', 'Diklat & Mutasi', 'topi'], ['cuti', 'Cuti & Disiplin', 'kalender'], ['jadwal', 'KGB/Pangkat/Pensiun', 'naik'], ['rekap', 'Rekap Jumlah', 'grafik'], ['dokumen', 'Dokumen', 'berkas'], ['pengaturan', 'Pengaturan', 'atur']];
function admin() { return D.me.peran === 'admin'; }
function pimpinan() { return D.me.peran === 'pimpinan'; }
function pegawaiAktif() { return D.tabel.Pegawai.filter(function (p) { return p.aktif !== 'TIDAK'; }); }
function cariPegawai(id) { return D.tabel.Pegawai.filter(function (p) { return p.id === id; })[0]; }
function namaPegawai(id) { var p = cariPegawai(id); return p ? p.nama : '(tidak ditemukan)'; }
function ctx() { return Laporan.konteks(D); }

/* ---------- umpan balik ---------- */
function toast(pesan, jenis) {
  var w = $('#toast'); var d = document.createElement('div'); d.className = 'toast ' + (jenis || 'ok'); d.textContent = pesan; w.appendChild(d);
  setTimeout(function () { d.remove(); }, jenis === 'gagal' ? 6000 : 3000);
}
function galat(e) {
  if (e && e.code === 'AUTH_REQUIRED') { keluar(); }
  toast((e && e.message) || 'Terjadi kesalahan.', 'gagal');
}
function dialog(judul, isi, tombol, kelas) {
  var o = document.createElement('div'); o.className = 'tirai ' + (kelas || '');
  o.innerHTML = '<div class="kotak" role="dialog" aria-modal="true" aria-label="' + esc(judul) + '"><div class="kotak-h"><h3>' + esc(judul) + '</h3><button type="button" class="btn ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><form novalidate><div class="kotak-b">' + isi + '<p class="salah" role="alert"></p></div><div class="kotak-f">' + (tombol ? '<button type="submit" class="btn utama">' + esc(tombol) + '</button>' : '') + '<button type="button" class="btn" data-tutup>' + (tombol ? 'Batal' : 'Tutup') + '</button></div></form></div>';
  var lama = document.activeElement;
  o.tutup = function () { o.remove(); document.removeEventListener('keydown', esc_); if (lama && lama.focus) lama.focus(); };
  function esc_(ev) { if (ev.key === 'Escape') o.tutup(); }
  o.addEventListener('click', function (ev) { if (ev.target.closest('[data-tutup]')) o.tutup(); });
  document.addEventListener('keydown', esc_);
  document.body.appendChild(o);
  var f = $('input,select,textarea,button[type=submit]', o); if (f) f.focus();
  return o;
}
/* Kirim dengan status "Menyimpan…"; layar berubah setelah server mengonfirmasi */
function simpan(btn, aksi, data) {
  var asli = btn.innerHTML; btn.disabled = true; btn.textContent = 'Menyimpan…';
  return API.panggil(aksi, data).then(function (r) { terapkan(r); btn.disabled = false; btn.innerHTML = asli; return r; }, function (e) { btn.disabled = false; btn.innerHTML = asli; throw e; });
}
function terapkan(r) {
  if (!D || !r) return;
  Object.keys(r.ubah || {}).forEach(function (t) {
    var a = D.tabel[t] = D.tabel[t] || [];
    r.ubah[t].forEach(function (b) { var i = a.findIndex(function (x) { return x.id === b.id; }); if (i < 0) a.push(b); else a[i] = b; });
  });
  Object.keys(r.hapus || {}).forEach(function (t) { D.tabel[t] = D.tabel[t].filter(function (x) { return r.hapus[t].indexOf(x.id) < 0; }); });
  if (r.setelan) D.setelan = r.setelan;
  if (r.integrasi) D.integrasi = r.integrasi;
  if (r.punyaPin) D.me.punyaPin = true;
  if (r.token) Sesi.simpanToken(r.token);
  if (r.ubah || r.hapus || r.setelan) D.versi = ''; // penyegaran berikutnya mengambil ulang agar perubahan pengguna lain ikut masuk
  Sesi.tulis('sessionStorage', 'ep_boot', D);
}
function yakin(judul, teks, tombol, aksi) {
  var o = dialog(judul, '<p>' + esc(teks) + '</p>', tombol);
  $('form', o).onsubmit = function (e) { e.preventDefault(); var b = $('[type=submit]', o); b.disabled = true; b.textContent = 'Menyimpan…'; aksi().then(o.tutup, function (er) { b.disabled = false; b.textContent = tombol; $('.salah', o).textContent = er.message; }); };
}

/* ---------- formulir ---------- */
function medan(f, v) {
  v = v === undefined || v === null || v === '' ? (f.d || '') : v;
  var a = ' name="' + f.k + '"' + (f.w ? ' required' : ''), h;
  if (f.t === 'select' || f.t === 'pegawai') {
    var ops = f.t === 'pegawai' ? pegawaiAktif().map(function (p) { return [p.id, p.nama]; }) : f.o.map(function (x) { return Array.isArray(x) ? x : [x, x || '—']; });
    if (v && !ops.some(function (o) { return o[0] === v; })) ops.push([v, v]);
    h = '<select' + a + '>' + (f.t === 'pegawai' ? '<option value="">Pilih pegawai…</option>' : '') + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  } else if (f.t === 'textarea') h = '<textarea rows="3"' + a + '>' + esc(v) + '</textarea>';
  else h = '<input type="' + (f.t || 'text') + '"' + a + ' value="' + esc(v) + '"' + (f.t === 'password' ? ' autocomplete="new-password"' : '') + (f.im ? ' inputmode="' + f.im + '"' : '') + '>';
  return '<label class="medan' + (f.lebar ? ' lebar' : '') + '"><span>' + esc(f.l) + (f.w ? ' <i>*</i>' : '') + '</span>' + h + '</label>';
}
function nilaiForm(o) { var d = {}; $$('[name]', o).forEach(function (e) { d[e.name] = e.value.trim(); }); return d; }
function formulir(judul, fields, nilai, kirim, tombol, laci) {
  var o = dialog(judul, '<div class="kisi">' + fields.map(function (f) { return medan(f, nilai[f.k]); }).join('') + '</div>', tombol || 'Simpan', laci === false ? '' : 'laci');
  $('form', o).onsubmit = function (e) {
    e.preventDefault(); var d = nilaiForm(o), err = $('.salah', o), kurang = fields.filter(function (f) { return f.w && !d[f.k]; })[0];
    if (kurang) { err.textContent = 'Isian "' + kurang.l + '" wajib diisi.'; $('[name=' + kurang.k + ']', o).focus(); return; }
    err.textContent = ''; var b = $('[type=submit]', o), asli = b.textContent; b.disabled = true; b.textContent = 'Menyimpan…';
    kirim(d).then(function (r) { o.tutup(); if (r !== false) { toast('Tersimpan.'); gambar(); } }, function (er) { b.disabled = false; b.textContent = asli; err.textContent = er.message; });
  };
  return o;
}
var GOL = ['', 'I/a','I/b','I/c','I/d','II/a','II/b','II/c','II/d','III/a','III/b','III/c','III/d','IV/a','IV/b','IV/c','IV/d','IV/e','IX','VII','V'];
var ESELON = ['', 'II.a','II.b','III.a','III.b','IV.a','IV.b'];
var F = {
  Pegawai: [{ k: 'nama', l: 'Nama lengkap & gelar', w: 1, lebar: 1 }, { k: 'status', l: 'Status', t: 'select', o: ['PNS','PPPK','Honorer'], w: 1 }, { k: 'nip', l: 'NIP (18 digit)', im: 'numeric' }, { k: 'jk', l: 'Jenis kelamin', t: 'select', o: [['','—'],['L','Laki-laki'],['P','Perempuan']], w: 1 },
    { k: 'tempatLahir', l: 'Tempat lahir' }, { k: 'tglLahir', l: 'Tanggal lahir', t: 'date' }, { k: 'tmtPertama', l: 'TMT pengangkatan pertama', t: 'date' }, { k: 'koreksiMkTahun', l: 'Koreksi masa kerja (tahun)', t: 'number' }, { k: 'koreksiMkBulan', l: 'Koreksi masa kerja (bulan)', t: 'number' },
    { k: 'pangkat', l: 'Pangkat' }, { k: 'golongan', l: 'Golongan/ruang', t: 'select', o: GOL }, { k: 'tmtGol', l: 'TMT golongan', t: 'date' }, { k: 'mkGolTahun', l: 'MK golongan saat TMT (thn)', t: 'number' }, { k: 'mkGolBulan', l: 'MK golongan saat TMT (bln)', t: 'number' }, { k: 'tmtPangkatBerikut', l: 'Ganti TMT pangkat berikutnya', t: 'date' },
    { k: 'jabatan', l: 'Jabatan', lebar: 1 }, { k: 'eselon', l: 'Eselon', t: 'select', o: ESELON }, { k: 'tmtJabatan', l: 'TMT jabatan', t: 'date' }, { k: 'gajiPokok', l: 'Gaji pokok (Rp)', t: 'number' }, { k: 'dasarSK', l: 'Dasar SK' }, { k: 'tmtKGB', l: 'TMT KGB terakhir', t: 'date' }, { k: 'akhirKontrak', l: 'Akhir kontrak (PPPK/honorer)', t: 'date' },
    { k: 'karpeg', l: 'No. Karpeg' }, { k: 'karis', l: 'No. KARIS/KARSU' }, { k: 'npwp', l: 'NPWP' }, { k: 'taspen', l: 'No. Taspen' }, { k: 'tglTaspen', l: 'Tanggal kepesertaan Taspen', t: 'date' },
    { k: 'noHp', l: 'No. HP/WhatsApp', t: 'tel' }, { k: 'email', l: 'Email', t: 'email' }, { k: 'optOut', l: 'Menerima pengumuman', t: 'select', o: [['','Ya'],['YA','Tidak']] }, { k: 'aktif', l: 'Aktif', t: 'select', o: [['YA','Aktif'],['TIDAK','Nonaktif']] }, { k: 'ket', l: 'Keterangan', t: 'textarea', lebar: 1 }],
  Keluarga: [{ k: 'hubungan', l: 'Hubungan', t: 'select', o: ['Suami','Istri','Anak'], w: 1 }, { k: 'nama', l: 'Nama', w: 1 }, { k: 'tglLahir', l: 'Tanggal lahir', t: 'date' }, { k: 'tglKawin', l: 'Tanggal kawin', t: 'date' }, { k: 'ket', l: 'Keterangan' }],
  R_Pangkat: [{ k: 'golongan', l: 'Golongan', t: 'select', o: GOL, w: 1 }, { k: 'pangkat', l: 'Pangkat' }, { k: 'tmt', l: 'TMT', t: 'date', w: 1 }, { k: 'mkTahun', l: 'Masa kerja gol. (thn)', t: 'number' }, { k: 'mkBulan', l: 'Masa kerja gol. (bln)', t: 'number' }, { k: 'noSK', l: 'No. SK' }, { k: 'tglSK', l: 'Tanggal SK', t: 'date' }, { k: 'ket', l: 'Keterangan' }],
  R_Jabatan: [{ k: 'jabatan', l: 'Jabatan', w: 1 }, { k: 'eselon', l: 'Eselon', t: 'select', o: ESELON }, { k: 'tmt', l: 'TMT', t: 'date', w: 1 }, { k: 'noSK', l: 'No. SK' }, { k: 'ket', l: 'Keterangan' }],
  R_Pendidikan: [{ k: 'tingkat', l: 'Tingkat', t: 'select', o: ['SD','SMP','SMA','SMK','D-I','D-II','D-III','D-IV','S1','S2','S3'], w: 1, d: 'S1' }, { k: 'jurusan', l: 'Jurusan' }, { k: 'sekolah', l: 'Sekolah/PT' }, { k: 'tahunLulus', l: 'Tahun lulus', t: 'number' }],
  R_Diklat: [{ k: 'nama', l: 'Nama diklat', w: 1, lebar: 1 }, { k: 'jenis', l: 'Jenis', t: 'select', o: ['Struktural','Fungsional','Teknis'], w: 1 }, { k: 'jam', l: 'Jumlah jam', t: 'number' }, { k: 'tempat', l: 'Tempat' }, { k: 'penyelenggara', l: 'Penyelenggara' }, { k: 'mulai', l: 'Mulai', t: 'date' }, { k: 'selesai', l: 'Selesai', t: 'date' }, { k: 'noSTTPL', l: 'No. STTPL' }, { k: 'ket', l: 'Keterangan' }],
  R_KGB: [{ k: 'tmt', l: 'TMT KGB', t: 'date', w: 1 }, { k: 'gajiLama', l: 'Gaji lama (Rp)', t: 'number' }, { k: 'gajiBaru', l: 'Gaji baru (Rp)', t: 'number' }, { k: 'noSK', l: 'No. SK' }, { k: 'tglSK', l: 'Tanggal SK', t: 'date' }, { k: 'tglRealisasi', l: 'Tanggal realisasi', t: 'date' }, { k: 'ket', l: 'Keterangan' }],
  R_Mutasi: [{ k: 'dari', l: 'Dari' }, { k: 'ke', l: 'Ke', w: 1 }, { k: 'tmt', l: 'TMT', t: 'date', w: 1 }, { k: 'noSK', l: 'No. SK' }, { k: 'ket', l: 'Keterangan' }],
  R_Disiplin: [{ k: 'pelanggaran', l: 'Pelanggaran', t: 'textarea', w: 1, lebar: 1 }, { k: 'tingkat', l: 'Tingkat hukuman', t: 'select', o: ['Ringan','Sedang','Berat'] }, { k: 'noSK', l: 'No. SK' }, { k: 'tmt', l: 'TMT', t: 'date', w: 1 }, { k: 'berakhir', l: 'Tanggal berakhir', t: 'date' }, { k: 'ket', l: 'Keterangan' }],
  Aturan_Pensiun: [{ k: 'urutan', l: 'Urutan (kecil diperiksa dulu)', t: 'number', w: 1 }, { k: 'batasUsia', l: 'Batas usia pensiun', t: 'number', w: 1 }, { k: 'status', l: 'Status', t: 'select', o: [['','Semua'],['PNS','PNS']] }, { k: 'eselon', l: 'Eselon', t: 'select', o: ['','II','III','IV'] }, { k: 'kataJabatan', l: 'Jabatan mengandung kata' }, { k: 'tmtDari', l: 'TMT pertama dari', t: 'date' }, { k: 'tmtSampai', l: 'TMT pertama sampai', t: 'date' }]
};
var NAMA_TABEL = { Pegawai: 'Pegawai', Keluarga: 'Keluarga', R_Pangkat: 'Riwayat Pangkat', R_Jabatan: 'Riwayat Jabatan', R_Pendidikan: 'Pendidikan', R_Diklat: 'Diklat', R_KGB: 'Realisasi KGB', R_Mutasi: 'Mutasi', R_Disiplin: 'Disiplin', Aturan_Pensiun: 'Aturan Pensiun' };
function ubahData(tabel, baris, tetap) {
  var fields = F[tabel];
  if (tabel !== 'Pegawai' && tabel !== 'Aturan_Pensiun' && !(tetap && tetap.idPegawai) && !baris.id) fields = [{ k: 'idPegawai', l: 'Pegawai', t: 'pegawai', w: 1, lebar: 1 }].concat(fields);
  formulir((baris.id ? 'Ubah ' : 'Tambah ') + NAMA_TABEL[tabel], fields, baris, function (d) {
    if (baris.id) d.id = baris.id;
    Object.keys(tetap || {}).forEach(function (k) { d[k] = tetap[k]; });
    if (baris.idPegawai) d.idPegawai = baris.idPegawai;
    return API.panggil('data.simpan', { tabel: tabel, baris: d }).then(terapkan);
  });
}
function hapusData(tabel, id) { yakin('Hapus data', 'Data ' + NAMA_TABEL[tabel] + ' ini akan dihapus permanen.', 'Hapus', function () { return API.panggil('data.hapus', { tabel: tabel, id: id }).then(function (r) { terapkan(r); toast('Dihapus.'); gambar(); }); }); }

/* ---------- tabel & laporan ---------- */
function htmlTabel(b, o) {
  o = o || {};
  var head = b.head.map(function (r, i) { return '<tr>' + r.map(function (c) { return '<th scope="col" colspan="' + (c[1] || 1) + '" rowspan="' + (c[2] || 1) + '">' + esc(c[0]) + '</th>'; }).join('') + (i === 0 && o.aksi ? '<th rowspan="' + b.head.length + '">Aksi</th>' : '') + '</tr>'; }).join('');
  var body = b.rows.map(function (r) {
    return '<tr' + (r[0] === 'Jumlah' ? ' class="total"' : '') + '>' + r.map(function (v, i) {
      var s = esc(v).replace(/\n/g, '<br>');
      if (typeof v === 'number' && b.head[0][i] && /Gaji/.test(b.head[0][i][0])) s = v.toLocaleString('id-ID');
      if (o.tautan && i === o.kolomNama && r.id) s = '<a href="#/detail/' + esc(r.id) + '">' + s + '</a>';
      return '<td' + (i === o.lengket ? ' class="lengket"' : typeof v === 'number' ? ' class="angka"' : '') + '>' + s + '</td>';
    }).join('') + (o.aksi ? '<td class="aksi">' + o.aksi(r) + '</td>' : '') + '</tr>';
  }).join('');
  if (!b.rows.length) body = '<tr><td colspan="40" class="kosong">' + ik('berkas') + '<b>Belum ada data</b><span>' + (o.kosong || 'Data yang sesuai akan muncul di sini.') + '</span></td></tr>';
  return '<div class="gulir"><table><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
}
function tombolEkspor() { return '<button type="button" class="btn" data-a="excel">' + ik('unduh') + 'Unduh Excel</button><button type="button" class="btn" data-a="cetak">' + ik('cetak') + 'Unduh PDF</button>'; }
var EKSPOR = null; // bagian laporan yang sedang tampil
function unduhBlob(nama, blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
function unduhExcel() {
  var st = D.setelan;
  unduhBlob(EKSPOR[0].judul.replace(/[^\w ]+/g, '-') + ' ' + D.hariIni + '.xlsx', XLSXMini.buat(EKSPOR, [st.kop1, st.kop2]));
}
function cetak() {
  var st = D.setelan, t = D.hariIni, c = $('#cetak');
  c.innerHTML = '<div class="kop">' + logo() + '<div><div>' + esc(st.kop1) + '</div><b>' + esc(st.kop2) + '</b><small>' + esc(st.kop3) + '</small><small>' + esc(st.kop4) + '</small></div></div>' +
    EKSPOR.map(function (b) { return '<h2>' + esc(b.judul) + '</h2>' + htmlTabel(b); }).join('') +
    '<div class="ttd"><div>Sukaresmi, ' + +t.slice(8) + ' ' + Laporan.BLN[t.slice(5, 7) - 1] + ' ' + t.slice(0, 4) + '<br>' + esc(st.ttdJabatan) + ',<br><br><br><br><b><u>' + esc(st.ttdNama || '................................') + '</u></b><br>NIP. ' + esc(st.ttdNip) + '</div></div>';
  setTimeout(function () { window.print(); }, 60);
}
function saring(ps) {
  var s = ST.saring || (ST.saring = { q: '', status: '', gol: '' }), q = s.q.toLowerCase();
  return ps.filter(function (p) {
    return (!q || (p.nama + ' ' + p.nip + ' ' + p.jabatan).toLowerCase().indexOf(q) > -1) && (!s.status || p.status === s.status) && (!s.gol || String(p.golongan).split('/')[0] === s.gol);
  });
}
function barSaring(total) {
  var s = ST.saring || (ST.saring = { q: '', status: '', gol: '' });
  var op = function (a, v) { return a.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); };
  return '<div class="saring kartu"><label class="cari">' + ik('cari') + '<input type="search" id="q" placeholder="Cari nama, NIP, atau jabatan…" aria-label="Cari pegawai" value="' + esc(s.q) + '"></label><select id="fs" aria-label="Status">' + op([['','Semua status'],['PNS','PNS'],['PPPK','PPPK'],['Honorer','Honorer']], s.status) + '</select><select id="fg" aria-label="Golongan">' + op([['','Semua golongan'],['IV','Golongan IV'],['III','Golongan III'],['II','Golongan II'],['I','Golongan I']], s.gol) + '</select><span class="redup" id="jumlah">' + total + ' pegawai</span></div>';
}
function tabs(list, aktif, dasar) { return '<div class="tabs" role="tablist">' + list.map(function (t) { return '<a role="tab" aria-selected="' + (t[0] === aktif) + '" href="#/' + dasar + '/' + t[0] + '">' + esc(t[1]) + '</a>'; }).join('') + '</div>'; }
/* Halaman tabel laporan: hanya area tabel yang digambar ulang saat mencari */
function halamanLaporan(el, kunci, opsi) {
  var def = Laporan.R[kunci], c = ctx(), tahun = ST.tahun || +D.hariIni.slice(0, 4);
  var ps = saring(pegawaiAktif()).sort(Laporan.urut);
  var bagian = def.buat(c, ps, tahun); EKSPOR = bagian;
  var o = Object.assign({ lengket: 1 }, opsi || {});
  if (kunci === 'induk') bagian[0].rows.forEach(function (r, i) { r.id = ps[i].id; });
  var j = $('#jumlah', el); if (j) j.textContent = ps.length + ' pegawai';
  $('#isiTabel', el).innerHTML = bagian.map(function (b) {
    var aksi = o.tabelUbah && admin() ? function (r) { return r.ref ? '<button class="btn kecil" data-a="ubah" data-t="' + r.ref[0] + '" data-id="' + esc(r.ref[1]) + '">Ubah</button><button class="btn kecil bahaya" data-a="hapus" data-t="' + r.ref[0] + '" data-id="' + esc(r.ref[1]) + '">Hapus</button>' : ''; } : null;
    return '<div class="kartu pas"><h2 class="kartu-j">' + esc(b.judul) + '</h2>' + htmlTabel(b, { lengket: o.lengket, aksi: aksi, tautan: kunci === 'induk', kolomNama: 1, kosong: 'Ubah pencarian atau tambahkan data.' }) + '</div>';
  }).join('');
}
function kerangkaLaporan(el, kunci, opsi) {
  opsi = opsi || {};
  var tahun = ST.tahun || +D.hariIni.slice(0, 4);
  var th = Laporan.R[kunci].tahun ? '<label class="tahun">Tahun <select id="th">' + [-2,-1,0,1,2].map(function (d) { var y = +D.hariIni.slice(0, 4) + d; return '<option' + (y === tahun ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></label>' : '';
  el.innerHTML = (opsi.atas || '') + '<div class="alat"><div>' + (opsi.tabs || '') + '</div><div class="baris">' + th + tombolEkspor() + (opsi.tambah && admin() ? '<button type="button" class="btn utama" data-a="tambah" data-t="' + opsi.tambah + '">' + ik('tambah') + 'Tambah ' + NAMA_TABEL[opsi.tambah] + '</button>' : '') + '</div></div>' + barSaring(0) + '<div id="isiTabel" class="tumpuk"></div>';
  var lukis = function () { halamanLaporan(el, kunci, opsi); };
  $('#q', el).oninput = function () { ST.saring.q = this.value; lukis(); };
  $('#fs', el).onchange = function () { ST.saring.status = this.value; lukis(); };
  $('#fg', el).onchange = function () { ST.saring.gol = this.value; lukis(); };
  if ($('#th', el)) $('#th', el).onchange = function () { ST.tahun = +this.value; lukis(); };
  lukis();
}

/* ---------- halaman ---------- */
var HAL = {};
function bar(nama, n, total, warna) { return '<div class="bar"><div><span>' + esc(nama) + '</span><b>' + n + '</b></div><div class="rel"><i class="' + (warna || '') + '" style="width:' + (total ? Math.round(n / total * 100) : 0) + '%"></i></div></div>'; }
var STATUS_CUTI = { Diajukan: ['kuning', 'jam'], Diperiksa: ['biru', 'jam'], Disetujui: ['hijau', 'ok'], Ditolak: ['merah', 'x'], Dibatalkan: ['abu', 'x'] };
function lencana(teks, warna, ikon) { return '<span class="lencana ' + warna + '">' + (ikon ? ik(ikon) : '') + esc(teks) + '</span>'; }
function daftarPengingat(hari) { return Hitung.pengingat(D.tabel.Pegawai, D.tabel.Aturan_Pensiun, D.setelan, D.hariIni, hari || +D.setelan.hariPengingat || 90); }

HAL.dashboard = { judul: 'Dashboard Kepegawaian', sub: 'Ringkasan komposisi pegawai, jadwal kenaikan, dan persetujuan cuti', gambar: function (el) {
  var ps = pegawaiAktif(), c = ctx(), k = Laporan.kelompok(c, ps), ing = daftarPengingat();
  var j = function (f) { return ps.filter(f).length; };
  var jenis = function (n) { return ing.filter(function (x) { return x.jenis === n; }); };
  var pensiun = daftarPengingat(366).filter(function (x) { return x.jenis === 'Pensiun'; });
  var L = j(function (p) { return p.jk === 'L'; }), W = j(function (p) { return p.jk === 'P'; }), pl = L + W ? Math.round(L / (L + W) * 100) : 0;
  var kartu = function (judul, angka, ket, ikon, warna, ke) { return '<a class="kartu stat" href="#/' + ke + '"><div><span class="bulat ' + warna + '">' + ik(ikon) + '</span><small>' + judul + '</small></div><strong>' + angka + '</strong><p>' + esc(ket) + '</p></a>'; };
  var lewat = function (a) { var n = a.filter(function (x) { return x.sisa < 0; }).length; return n ? n + ' melewati batas' : 'Tidak ada yang terlewat'; };
  var grup = function (judul, u, f) { return '<div><h3>' + judul + '</h3>' + u.map(function (v) { return bar(v, j(function (p) { return f(p) === v; }), ps.length); }).join('') + '</div>'; };
  var cuti = D.tabel.R_Cuti.slice().sort(function (a, b) { return String(b.diajukanPada).localeCompare(a.diajukanPada); }).slice(0, 5);
  el.innerHTML = '<div class="stats">' +
    kartu('Total Pegawai', ps.length, 'Pegawai aktif', 'users', 'biru', 'pegawai') +
    kartu('PNS · PPPK · Honorer', [j(function (p) { return p.status === 'PNS'; }), j(function (p) { return p.status === 'PPPK'; }), j(function (p) { return p.status === 'Honorer'; })].join(' / '), 'Status kepegawaian', 'perisai', 'biru', 'rekap') +
    kartu('KGB Jatuh Tempo', jenis('KGB').length, lewat(jenis('KGB')), 'jam', 'kuning', 'jadwal/kgb') +
    kartu('Pangkat Jatuh Tempo', jenis('Kenaikan Pangkat').length, lewat(jenis('Kenaikan Pangkat')), 'naik', 'biru', 'jadwal/pangkat') +
    kartu('Pensiun 12 Bulan', pensiun.length, !pensiun.length ? 'Belum ada' : pensiun[0].sisa < 0 ? lewat(pensiun) : 'Terdekat ' + tgl(pensiun[0].tanggal), 'awas', 'merah', 'jadwal/pensiun') + '</div>' +
    '<div class="dua delapan"><section class="kartu"><h2>Komposisi Pegawai</h2><div class="tiga">' + grup('Pendidikan', k.uPddk, k.pddk) + grup('Golongan / Ruang', k.uGol, k.gol) + grup('Eselon', k.uEs, k.es) + '</div></section>' +
    '<section class="kartu"><h2>Jenis Kelamin</h2><div class="donat"><svg viewBox="0 0 36 36" role="img" aria-label="Laki-laki ' + L + ', Perempuan ' + W + '"><circle cx="18" cy="18" r="14" stroke="' + (L + W ? '#1DB36B' : '#162136') + '"/><circle cx="18" cy="18" r="14" stroke="#2491D0" stroke-dasharray="' + (pl * .8796) + ' 87.96"/></svg><div><b>' + pl + '%</b><small>Laki-laki</small></div></div><p><i class="titik biru"></i>Laki-laki: ' + L + '</p><p><i class="titik hijau"></i>Perempuan: ' + W + '</p>' + (ps.length - L - W ? '<p class="redup">Belum diisi: ' + (ps.length - L - W) + '</p>' : '') + '</section></div>' +
    '<div class="dua"><section class="kartu pas"><h2 class="kartu-j">Pengingat (' + esc(D.setelan.hariPengingat) + ' hari)</h2>' + htmlTabel({ head: [[['Pegawai'], ['Jenis'], ['Jatuh Tempo'], ['Status']]], rows: ing.slice(0, 7).map(function (x) { return [x.nama, x.jenis, tgl(x.tanggal), x.sisa]; }) }, { kosong: 'Tidak ada jadwal mendesak.' }).replace(/<td class="angka">(-?\d+)<\/td>/g, function (m, n) { return '<td>' + (+n < 0 ? lencana('Terlewat', 'merah', 'awas') : lencana(n + ' hari', +n <= 30 ? 'kuning' : 'biru', 'jam')) + '</td>'; }) + '</section>' +
    '<section class="kartu pas"><h2 class="kartu-j">Pengajuan Cuti Terbaru <a href="#/cuti">Buka antrean</a></h2><div class="gulir"><table><thead><tr><th>Pegawai</th><th>Jenis</th><th>Lama</th><th>Status</th></tr></thead><tbody>' + (cuti.length ? cuti.map(function (x) { var s = STATUS_CUTI[x.status] || ['abu']; return '<tr><td>' + esc(namaPegawai(x.idPegawai)) + '</td><td>' + esc(x.jenis) + '</td><td>' + esc(x.hari) + ' hari</td><td>' + lencana(x.status, s[0], s[1]) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="kosong"><b>Belum ada pengajuan</b></td></tr>') + '</tbody></table></div></section></div>';
} };

HAL.pegawai = { judul: 'Data Pegawai', sub: 'Daftar induk, DUK, biodata, pejabat struktural, dan keluarga', gambar: function (el, a) {
  var t = a[0] || 'induk';
  kerangkaLaporan(el, t, { tabs: tabs([['induk','Daftar Induk'],['duk','DUK'],['biodata','Biodata'],['struktural','Pejabat Struktural'],['keluarga','Keluarga']], t, 'pegawai'), tambah: t === 'induk' ? 'Pegawai' : '' });
} };
HAL.register = { judul: 'Register Kartu & Identitas', sub: 'KARIS/KARSU, Karpeg, NPWP, dan Taspen', gambar: function (el, a) {
  var t = a[0] || 'karis';
  kerangkaLaporan(el, t, { tabs: tabs([['karis','KARIS/KARSU'],['karpeg','Karpeg'],['npwp','NPWP'],['taspen','Taspen']], t, 'register') });
} };
HAL.diklat = { judul: 'Diklat & Mutasi', sub: 'Riwayat pendidikan pelatihan dan mutasi pegawai', gambar: function (el, a) {
  var t = a[0] || 'diklat';
  kerangkaLaporan(el, t, { tabs: tabs([['diklat','Diklat'],['mutasi','Mutasi']], t, 'diklat'), tambah: t === 'mutasi' ? 'R_Mutasi' : 'R_Diklat', tabelUbah: true });
} };
HAL.jadwal = { judul: 'KGB, Kenaikan Pangkat & Pensiun', sub: 'Jadwal dihitung otomatis dari data pegawai dan aturan yang berlaku', gambar: function (el, a) {
  var t = a[0] || 'kgb';
  kerangkaLaporan(el, t, { tabs: tabs([['kgb','Kendali KGB'],['pangkat','Kendali Pangkat'],['pensiun','Penjagaan Pensiun'],['rkgb','Realisasi KGB'],['rpangkat','Realisasi Pangkat']], t, 'jadwal'), tambah: t === 'rkgb' ? 'R_KGB' : t === 'rpangkat' ? 'R_Pangkat' : '', tabelUbah: t === 'rkgb' || t === 'rpangkat' });
} };
HAL.rekap = { judul: 'Rekap Jumlah Pegawai', sub: 'Tabel terpisah dan gabungan menurut pendidikan, jenis kelamin, golongan, dan eselon', gambar: function (el) {
  EKSPOR = Laporan.R.rekap.buat(ctx(), pegawaiAktif());
  el.innerHTML = '<div class="alat"><div class="redup">Total pegawai aktif: <b>' + pegawaiAktif().length + '</b></div><div class="baris">' + tombolEkspor() + '</div></div><div class="kisi-rekap">' + EKSPOR.map(function (b) { return '<div class="kartu pas' + (b.judul.indexOf('Gabungan') === 0 ? ' penuh' : '') + '"><h2 class="kartu-j">' + esc(b.judul) + '</h2>' + htmlTabel(b) + '</div>'; }).join('') + '</div>';
} };

HAL.cuti = { judul: 'Cuti & Penjagaan Disiplin', sub: 'Pengajuan, persetujuan Camat/Sekcam, kendali cuti, dan catatan disiplin', gambar: function (el, a) {
  var t = a[0] || 'cuti', tb = tabs([['cuti','Cuti'],['disiplin','Disiplin']], t, 'cuti');
  if (t === 'disiplin') return kerangkaLaporan(el, 'disiplin', { tabs: tb, tambah: 'R_Disiplin', tabelUbah: true });
  var antre = D.tabel.R_Cuti.filter(function (c) { return c.status === 'Diajukan' || c.status === 'Diperiksa'; });
  var tombol = function (c) {
    var b = '';
    if (admin() && c.status === 'Diajukan') b += '<button class="btn utama" data-a="cuti" data-x="periksa" data-id="' + c.id + '">' + ik('ok') + 'Sudah diperiksa</button>';
    if (pimpinan() && c.status === 'Diperiksa' && c.idPegawai !== D.me.idPegawai) b += '<button class="btn utama" data-a="cuti" data-x="setuju" data-id="' + c.id + '">' + ik('ok') + 'Setujui</button><button class="btn bahaya" data-a="cuti" data-x="tolak" data-id="' + c.id + '">' + ik('x') + 'Tolak</button>';
    if (admin() || c.idPegawai === D.me.idPegawai) b += '<button class="btn" data-a="cuti" data-x="batal" data-id="' + c.id + '">Batalkan</button>';
    return b;
  };
  var riwayat = D.tabel.R_Cuti.slice().sort(function (x, y) { return String(y.mulai).localeCompare(x.mulai); });
  var bisa = admin() || D.me.idPegawai;
  var form = bisa ? '<section class="kartu"><h2>Ajukan Cuti</h2><form id="fCuti" class="kisi" novalidate>' + (admin() ? medan({ k: 'idPegawai', l: 'Pegawai', t: 'pegawai', lebar: 1, w: 1 }, '') : '') + medan({ k: 'jenis', l: 'Jenis cuti', t: 'select', o: ['Tahunan','Melahirkan','Besar','Sakit','Alasan Penting','Di Luar Tanggungan Negara'], lebar: 1 }) + medan({ k: 'mulai', l: 'Tanggal mulai', t: 'date', w: 1 }) + medan({ k: 'selesai', l: 'Tanggal selesai', t: 'date', w: 1 }) + medan({ k: 'alasan', l: 'Alasan', t: 'textarea', lebar: 1, w: 1 }) + '<p class="redup lebar" id="lama"></p><p class="salah lebar" role="alert"></p><button class="btn utama lebar" type="submit">Kirim Pengajuan</button></form></section>' : '<section class="kartu"><p class="redup">Akun ini belum terhubung ke data pegawai.</p></section>';
  el.innerHTML = '<div class="alat"><div>' + tb + '</div></div><div class="dua lima">' + form + '<section class="kartu"><h2>Antrean Persetujuan ' + (antre.length ? lencana(antre.length + ' menunggu', 'kuning') : '') + '</h2><div class="antre">' + (antre.length ? antre.map(function (c) { var s = STATUS_CUTI[c.status]; return '<article><header><b>' + esc(namaPegawai(c.idPegawai)) + '</b>' + lencana(c.status === 'Diajukan' ? 'Menunggu admin' : 'Menunggu pimpinan', s[0], s[1]) + '</header><p class="redup">' + esc(c.jenis) + ' · ' + esc(c.hari) + ' hari (' + tgl(c.mulai) + ' – ' + tgl(c.selesai) + ')</p><p>' + esc(c.alasan) + '</p><footer>' + tombol(c) + '</footer></article>'; }).join('') : '<div class="kosong">' + ik('ok') + '<b>Tidak ada pengajuan menunggu</b></div>') + '</div></section></div>' +
    '<section class="kartu pas"><h2 class="kartu-j">Riwayat Pengajuan</h2>' + htmlTabel({ head: [[['Pegawai'], ['Jenis'], ['Tanggal'], ['Hari'], ['Status'], ['Diputus oleh'], ['Catatan']]], rows: riwayat.map(function (c) { return [namaPegawai(c.idPegawai), c.jenis, tgl(c.mulai) + ' – ' + tgl(c.selesai), c.hari, c.status, c.diputusOleh, c.catatan]; }) }, { lengket: 0 }) + '</section><div id="kendali"></div>';
  var f = $('#fCuti', el);
  if (f) {
    f.oninput = function () { var v = nilaiForm(f); $('#lama', f).textContent = v.mulai && v.selesai ? 'Lama cuti: ' + Hitung.hariCuti(v.jenis, v.mulai, v.selesai) + ' hari' + (v.jenis === 'Tahunan' ? ' kerja' : '') : ''; };
    f.onsubmit = function (e) {
      e.preventDefault(); var v = nilaiForm(f), err = $('.salah', f);
      if (!v.mulai || !v.selesai || !v.alasan || (admin() && !v.idPegawai)) { err.textContent = 'Lengkapi semua isian bertanda *.'; return; }
      err.textContent = ''; simpan($('[type=submit]', f), 'cuti.ajukan', v).then(function () { toast('Pengajuan cuti terkirim.'); gambar(); }, function (er) { err.textContent = er.message; });
    };
  }
  var k = $('#kendali', el); kerangkaLaporan(k, 'cuti');
} };

HAL.detail = { judul: 'Profil Pegawai', sub: 'Riwayat lengkap dan berkas digital', menu: 'pegawai', gambar: function (el, a) {
  var p = cariPegawai(a[0]), t = a[1] || 'biodata';
  if (!p) { el.innerHTML = '<div class="kartu kosong"><b>Pegawai tidak ditemukan</b><a class="btn" href="#/pegawai">Kembali</a></div>'; return; }
  var m = Hitung.masaKerja(p, D.hariIni), next = Hitung.kgbBerikut(p, D.setelan), pen = Hitung.pensiun(p, D.tabel.Aturan_Pensiun);
  var info = function (l, v) { return '<div><small>' + l + '</small><span>' + (esc(v) || '—') + '</span></div>'; };
  var tb = tabs([['biodata','Biodata'],['Keluarga','Keluarga'],['R_Pangkat','Pangkat'],['R_Jabatan','Jabatan'],['R_Pendidikan','Pendidikan'],['R_Diklat','Diklat'],['R_KGB','KGB'],['berkas','Berkas']], t, 'detail/' + p.id);
  var isi;
  if (t === 'biodata') isi = '<section class="kartu info">' + info('Tempat, tanggal lahir', [p.tempatLahir, tgl(p.tglLahir)].filter(Boolean).join(', ')) + info('Jenis kelamin', p.jk === 'P' ? 'Perempuan' : p.jk === 'L' ? 'Laki-laki' : '') + info('Usia', p.tglLahir ? Hitung.usia(p, D.hariIni) + ' tahun' : '') + info('TMT pengangkatan pertama', tgl(p.tmtPertama)) + info('Golongan / TMT', [p.golongan, tgl(p.tmtGol)].filter(Boolean).join(' · ')) + info('Jabatan / TMT', [p.jabatan, tgl(p.tmtJabatan)].filter(Boolean).join(' · ')) + info('Gaji pokok', p.gajiPokok ? 'Rp ' + (+p.gajiPokok).toLocaleString('id-ID') : '') + info('TMT pangkat berikutnya', tgl(Hitung.pangkatBerikut(p, D.setelan))) + info('Pensiun', pen.tanggal ? tgl(pen.tanggal) + ' (BUP ' + pen.bup + ')' : '') + info('Karpeg / KARIS-KARSU', [p.karpeg, p.karis].filter(Boolean).join(' / ')) + info('NPWP / Taspen', [p.npwp, p.taspen].filter(Boolean).join(' / ')) + info('HP / Email', [p.noHp, p.email].filter(Boolean).join(' / ')) + '</section>';
  else if (t === 'berkas') {
    var bk = D.tabel.Berkas.filter(function (b) { return b.idPegawai === p.id; });
    isi = '<section class="kartu"><h2>Berkas Digital ' + (admin() ? '<button class="btn utama" data-a="unggah" data-id="' + p.id + '">' + ik('tambah') + 'Unggah</button>' : '') + '</h2>' + (bk.length ? '<ul class="daftar">' + bk.map(function (b) { return '<li><div><b>' + esc(b.nama) + '</b><small>' + esc(b.jenis) + ' · ' + Math.ceil(b.ukuran / 1024) + ' KB · ' + tgl(b.diunggahPada) + '</small></div><div class="baris"><button class="btn kecil" data-a="unduhBerkas" data-id="' + b.id + '">Unduh</button>' + (admin() ? '<button class="btn kecil bahaya" data-a="hapusBerkas" data-id="' + b.id + '">Hapus</button>' : '') + '</div></li>'; }).join('') + '</ul>' : '<div class="kosong">' + ik('berkas') + '<b>Belum ada berkas</b><span>SK, ijazah, sertifikat, atau foto (PDF/JPG/PNG, maks. 5 MB).</span></div>') + '</section>';
  } else {
    var kol = F[t].slice(0, 6), rows = D.tabel[t].filter(function (r) { return r.idPegawai === p.id; });
    var b = { head: [kol.map(function (f) { return [f.l]; })], rows: rows.map(function (r) { var x = kol.map(function (f) { return f.t === 'date' ? tgl(r[f.k]) : r[f.k]; }); x.ref = r.id; return x; }) };
    isi = '<section class="kartu pas"><h2 class="kartu-j">' + NAMA_TABEL[t] + (admin() ? ' <button class="btn utama" data-a="tambah" data-t="' + t + '" data-peg="' + p.id + '">' + ik('tambah') + 'Tambah</button>' : '') + '</h2>' + htmlTabel(b, { lengket: 0, aksi: admin() ? function (r) { return '<button class="btn kecil" data-a="ubah" data-t="' + t + '" data-id="' + r.ref + '">Ubah</button><button class="btn kecil bahaya" data-a="hapus" data-t="' + t + '" data-id="' + r.ref + '">Hapus</button>'; } : null }) + '</section>';
  }
  el.innerHTML = '<section class="kartu profil"><div class="baris"><a class="btn ikon" href="#/pegawai" aria-label="Kembali">' + ik('kembali') + '</a><span class="avatar besar">' + inisial(p.nama) + '</span><div><h2>' + esc(p.nama) + ' ' + lencana(p.status + (p.aktif === 'TIDAK' ? ' nonaktif' : ' aktif'), p.aktif === 'TIDAK' ? 'abu' : 'hijau') + '</h2><p class="redup">NIP. ' + esc(p.nip || '-') + ' · ' + esc([p.pangkat, p.golongan].filter(Boolean).join(' ')) + '</p><p>' + esc(p.jabatan) + (p.eselon ? ' (Eselon ' + esc(p.eselon) + ')' : '') + '</p></div></div><div class="baris"><div><small>KGB berikutnya</small><b>' + (tgl(next) || '—') + '</b></div><div><small>Masa kerja</small><b>' + (m.th === '' ? '—' : m.th + ' th ' + m.bl + ' bln') + '</b></div>' + (admin() ? '<button class="btn utama" data-a="ubah" data-t="Pegawai" data-id="' + p.id + '">Ubah Biodata</button>' + (p.aktif !== 'TIDAK' ? '<button class="btn bahaya" data-a="nonaktif" data-id="' + p.id + '">Nonaktifkan</button>' : '') : '') + '</div></section>' + tb + isi;
} };

HAL.dokumen = { judul: 'Dokumen Resmi', sub: 'Terbit dari templat Google Docs, ditandatangani dengan PIN, dapat diverifikasi lewat QR', gambar: function (el, a) {
  var t = a[0] || 'dokumen', T = D.tabel.DE_Template;
  var tpl = function (id) { return T.filter(function (x) { return x.id === id; })[0] || {}; };
  var tb = admin() ? tabs([['dokumen','Dokumen'],['templat','Templat']], t, 'dokumen') : '';
  if (t === 'templat' && admin()) {
    el.innerHTML = '<div class="alat"><div>' + tb + '</div><button class="btn utama" data-a="templat">' + ik('tambah') + 'Daftarkan Templat</button></div><section class="kartu"><p class="redup">Buat templat di Google Docs dengan penanda seperti <code>{{NAMA_PEGAWAI}}</code>, <code>{{NIP}}</code>, <code>{{NOMOR}}</code>, <code>{{TANGGAL}}</code>, <code>{{QR}}</code>. Penanda lain otomatis menjadi isian formulir. Pengubah: <code>|rupiah</code>, <code>|terbilang</code>, <code>|kapital</code>.</p><ul class="daftar">' + T.map(function (x) { return '<li><div><b>' + esc(x.kode + ' — ' + x.nama) + '</b><small>Versi ' + esc(x.versi) + ' · isian: ' + esc(x.bidang.map(function (b) { return b.k; }).join(', ') || 'tidak ada') + (x.aktif === 'TIDAK' ? ' · nonaktif' : '') + '</small></div><button class="btn kecil" data-a="templat" data-id="' + x.id + '">Pindai ulang / ubah</button></li>'; }).join('') + '</ul></section>'; return;
  }
  var list = D.tabel.DE_Dokumen.slice().sort(function (x, y) { return String(y.dibuat).localeCompare(x.dibuat); });
  var warna = { DRAF: 'abu', MENUNGGU_TTD: 'kuning', TERBIT: 'hijau', DITARIK: 'merah' };
  el.innerHTML = '<div class="alat"><div>' + tb + '</div>' + (admin() ? '<button class="btn utama" data-a="dokumenBaru">' + ik('tambah') + 'Buat Dokumen</button>' : '') + '</div>' + (pimpinan() && !D.me.punyaPin ? '<div class="kartu peringatan">' + ik('awas') + 'Buat PIN tanda tangan di menu profil sebelum menyetujui dokumen.</div>' : '') +
    '<section class="kartu">' + (list.length ? '<ul class="daftar">' + list.map(function (d) {
      var b = '';
      if (d.status === 'TERBIT') b += '<button class="btn kecil" data-a="unduhDok" data-id="' + d.id + '">Unduh PDF</button><a class="btn kecil" href="#/verifikasi/' + esc(d.kode) + '">Verifikasi</a>' + (admin() ? '<button class="btn kecil bahaya" data-a="tarik" data-id="' + d.id + '">Tarik</button>' : '');
      if (d.status === 'MENUNGGU_TTD' && pimpinan()) b += '<button class="btn kecil utama" data-a="ttd" data-id="' + d.id + '">Tanda tangani</button><button class="btn kecil" data-a="tolakDok" data-id="' + d.id + '">Tolak</button>';
      if ((d.status === 'MENUNGGU_TTD' || d.status === 'DRAF') && admin()) b += '<button class="btn kecil bahaya" data-a="hapusDok" data-id="' + d.id + '">Hapus</button>';
      return '<li><div><b>' + esc(tpl(d.templateId).nama || 'Dokumen') + ' — ' + esc(namaPegawai(d.idPegawai)) + '</b><small>' + lencana(d.status.replace(/_/g, ' '), warna[d.status] || 'abu') + ' ' + esc(d.nomor || ('dibuat ' + tgl(d.dibuat))) + (d.catatan ? ' · ' + esc(d.catatan) : '') + '</small><small>' + esc(Object.keys(d.isian).map(function (k) { return k + ': ' + d.isian[k]; }).join(' · ')) + '</small></div><div class="baris">' + b + '</div></li>';
    }).join('') + '</ul>' : '<div class="kosong">' + ik('berkas') + '<b>Belum ada dokumen</b></div>') + '</section>';
} };

HAL.pengaturan = { judul: 'Pengaturan', sub: 'Akun, aturan hitung, identitas instansi, dan integrasi', gambar: function (el, a) {
  var akunku = '<section class="kartu"><h2>Akun Saya</h2><p><b>' + esc(D.me.nama) + '</b> <span class="redup">(' + esc(D.me.username) + ' · ' + esc(D.me.peran) + ')</span></p><div class="baris"><button class="btn" data-a="sandi">Ganti kata sandi</button>' + (D.me.peran !== 'pegawai' ? '<button class="btn" data-a="pin">' + (D.me.punyaPin ? 'Ganti' : 'Buat') + ' PIN tanda tangan</button>' : '') + '<button class="btn bahaya" data-a="keluar">' + ik('keluar') + 'Keluar</button></div></section>';
  if (!admin()) { el.innerHTML = akunku; return; }
  var t = a[0] || 'akun', s = D.setelan;
  var tb = tabs([['akun','Akun'],['aturan','Aturan Hitung'],['instansi','Instansi & Tampilan'],['notifikasi','Notifikasi'],['migrasi','Impor Data'],['log','Log']], t, 'pengaturan');
  var fs = function (id, list) { return '<form id="' + id + '" class="kisi" data-setelan novalidate>' + list.map(function (f) { return medan(f, s[f.k]); }).join('') + '<p class="salah lebar" role="alert"></p><button type="submit" class="btn utama">Simpan</button></form>'; };
  var yt = [['TIDAK','Mati'],['YA','Aktif']], isi = '';
  if (t === 'akun') isi = akunku + '<section class="kartu pas"><h2 class="kartu-j">Akun Pengguna <span class="baris"><button class="btn" data-a="akunMassal">Buat akun semua pegawai</button><button class="btn utama" data-a="akun">' + ik('tambah') + 'Tambah Akun</button></span></h2>' + htmlTabel({ head: [[['Nama'], ['Nama pengguna'], ['Peran'], ['Status']]], rows: D.tabel.Pengguna.map(function (u) { var r = [u.nama, u.username, u.peran, u.aktif === 'TIDAK' ? 'Nonaktif' : 'Aktif']; r.ref = u.id; return r; }) }, { lengket: 0, aksi: function (r) { return '<button class="btn kecil" data-a="akun" data-id="' + r.ref + '">Ubah</button><button class="btn kecil" data-a="reset" data-id="' + r.ref + '">Reset sandi</button>'; } }) + '</section>';
  if (t === 'aturan') isi = '<section class="kartu"><h2>Siklus & Pengingat</h2>' + fs('f1', [{ k: 'siklusKgb', l: 'Siklus KGB (tahun)', t: 'number' }, { k: 'siklusPangkat', l: 'Siklus pangkat (tahun)', t: 'number' }, { k: 'hariPengingat', l: 'Pengingat (hari sebelumnya)', t: 'number' }, { k: 'kuotaCuti', l: 'Kuota cuti tahunan (hari)', t: 'number' }]) + '</section><section class="kartu pas"><h2 class="kartu-j">Batas Usia Pensiun <button class="btn utama" data-a="tambah" data-t="Aturan_Pensiun">' + ik('tambah') + 'Tambah aturan</button></h2>' + htmlTabel({ head: [[['Urutan'], ['Status'], ['Eselon'], ['Kata jabatan'], ['TMT dari'], ['TMT sampai'], ['BUP']]], rows: D.tabel.Aturan_Pensiun.slice().sort(function (x, y) { return x.urutan - y.urutan; }).map(function (r) { var x = [r.urutan, r.status || 'Semua', r.eselon || 'Semua', r.kataJabatan || 'Semua', tgl(r.tmtDari), tgl(r.tmtSampai), r.batasUsia]; x.ref = r.id; return x; }) }, { aksi: function (r) { return '<button class="btn kecil" data-a="ubah" data-t="Aturan_Pensiun" data-id="' + r.ref + '">Ubah</button><button class="btn kecil bahaya" data-a="hapus" data-t="Aturan_Pensiun" data-id="' + r.ref + '">Hapus</button>'; } }) + '<p class="redup bantal">Konfirmasikan aturan ke BKD sebelum dipakai.</p></section>';
  if (t === 'instansi') isi = '<section class="kartu"><h2>Logo & Latar Login</h2><div class="dua"><div class="gbr"><div class="pratinjau">' + logo() + '</div><label class="btn">Ganti logo<input type="file" class="sr" data-gbr="logo" accept="image/png,image/jpeg,image/webp"></label><button class="btn" data-a="gbrAwal" data-x="logo">Default</button></div><div class="gbr"><div class="pratinjau lebar">' + (PUB.latar ? '<img alt="Latar login" src="' + esc(PUB.latar) + '">' : '<span class="redup">Gradasi bawaan</span>') + '</div><label class="btn">Ganti foto kantor<input type="file" class="sr" data-gbr="latar" accept="image/png,image/jpeg,image/webp"></label><button class="btn" data-a="gbrAwal" data-x="latar">Default</button></div></div></section><section class="kartu"><h2>Kop Surat, Penanda Tangan & Alamat Aplikasi</h2>' + fs('f2', [{ k: 'kop1', l: 'Kop baris 1', lebar: 1 }, { k: 'kop2', l: 'Kop baris 2', lebar: 1 }, { k: 'kop3', l: 'Alamat kantor', lebar: 1 }, { k: 'kop4', l: 'Website & email', lebar: 1 }, { k: 'ttdNama', l: 'Nama penanda tangan laporan' }, { k: 'ttdNip', l: 'NIP penanda tangan' }, { k: 'ttdJabatan', l: 'Jabatan penanda tangan' }, { k: 'formatNomor', l: 'Format nomor dokumen' }, { k: 'urlAplikasi', l: 'Alamat aplikasi (https://…) untuk QR', lebar: 1 }]) + '</section>';
  if (t === 'notifikasi') isi = '<section class="kartu"><h2>Saluran Notifikasi</h2>' + fs('f3', [{ k: 'notifWa', l: 'WhatsApp (Fonnte)', t: 'select', o: yt }, { k: 'notifEmail', l: 'Email', t: 'select', o: yt }]) + '</section><section class="kartu"><h2>Token Fonnte</h2><p class="redup">Disimpan di Script Properties, hanya ditampilkan tersamar. Status: ' + (D.integrasi && D.integrasi.tokenAda ? 'terisi (' + esc(D.integrasi.token) + ')' : 'belum diisi') + '</p><form id="fToken" class="baris"><input type="password" name="nilai" autocomplete="off" placeholder="Tempel token baru" aria-label="Token Fonnte"><button class="btn utama" type="submit">Simpan token</button><button class="btn bahaya" type="button" data-a="hapusToken">Hapus</button></form></section><section class="kartu"><h2>Pengumuman ke Pegawai</h2><form id="fUmum" class="kisi" novalidate>' + medan({ k: 'judul', l: 'Judul', w: 1, lebar: 1 }) + medan({ k: 'isi', l: 'Isi pesan', t: 'textarea', w: 1, lebar: 1 }) + '<p class="salah lebar" role="alert"></p><button class="btn utama" type="submit">Kirim</button></form></section>';
  if (t === 'migrasi') isi = '<section class="kartu"><h2>Impor Pegawai dari Spreadsheet Lama</h2><p class="redup">Spreadsheet lama hanya dibaca. Baris pertama harus judul kolom, minimal <b>NIP</b> dan <b>Nama</b>. Pegawai dengan NIP sama diperbarui, bukan digandakan. Tekan <b>Pindai</b> dulu untuk melihat hasilnya.</p><form id="fMig" class="kisi" novalidate>' + medan({ k: 'sumber', l: 'Tautan spreadsheet lama', w: 1, lebar: 1 }) + medan({ k: 'tab', l: 'Nama tab (kosong = tab pertama)' }) + '<p class="salah lebar" role="alert"></p><div class="baris lebar"><button class="btn" type="button" data-a="migrasi" data-x="pindai">Pindai</button><button class="btn utama" type="button" data-a="migrasi" data-x="impor">Impor</button></div><div id="hasil" class="lebar"></div></form></section>';
  if (t === 'log') isi = '<section class="kartu pas" id="boxLog"><h2 class="kartu-j">Log Perubahan</h2><p class="bantal redup">Memuat…</p></section>';
  el.innerHTML = tb + isi;
  if (t === 'log') API.panggil('log').then(function (r) { var b = $('#boxLog', el); if (b) b.innerHTML = '<h2 class="kartu-j">Log Perubahan (200 terakhir)</h2>' + htmlTabel({ head: [[['Waktu'], ['Pengguna'], ['Aksi'], ['Entitas'], ['Rincian']]], rows: r.log.map(function (l) { return [l.waktu, l.pengguna, l.aksi, l.entitas, l.rincian]; }) }); }, galat);
  $$('form[data-setelan]', el).forEach(function (f) { f.onsubmit = function (e) { e.preventDefault(); simpan($('[type=submit]', f), 'setelan.simpan', { isi: nilaiForm(f) }).then(function () { toast('Tersimpan.'); }, function (er) { $('.salah', f).textContent = er.message; }); }; });
  var ft = $('#fToken', el); if (ft) ft.onsubmit = function (e) { e.preventDefault(); simpan($('[type=submit]', ft), 'rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: ft.nilai.value }).then(function () { toast('Token tersimpan.'); gambar(); }, galat); };
  var fu = $('#fUmum', el); if (fu) fu.onsubmit = function (e) { e.preventDefault(); simpan($('[type=submit]', fu), 'pengumuman', nilaiForm(fu)).then(function (r) { fu.reset(); toast(r.jumlah ? r.jumlah + ' pesan masuk antrean.' : 'Tidak ada pesan: periksa saluran aktif dan nomor/email pegawai.', r.jumlah ? 'ok' : 'gagal'); }, function (er) { $('.salah', fu).textContent = er.message; }); };
  $$('[data-gbr]', el).forEach(function (inp) { inp.onchange = function () { unggahGambar(inp.dataset.gbr, inp.files[0]); }; });
} };

/* Gambar dikecilkan di peramban sebelum dikirim */
function unggahGambar(jenis, file) {
  if (!file) return;
  if (file.size > 8 * 1048576) return toast('Gambar maksimal 8 MB.', 'gagal');
  var img = new Image();
  img.onload = function () {
    var maks = jenis === 'logo' ? 256 : 1600, k = Math.min(1, maks / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    var data = jenis === 'logo' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .72);
    URL.revokeObjectURL(img.src);
    API.panggil('gambar.simpan', { jenis: jenis, data: data }).then(function () { PUB[jenis] = data; Sesi.tulis('localStorage', 'ep_publik', PUB); toast('Gambar disimpan.'); gambarShell(); }, galat);
  };
  img.onerror = function () { toast('Berkas bukan gambar yang bisa dibaca.', 'gagal'); };
  img.src = URL.createObjectURL(file);
}
function unduhBase64(r) { var s = atob(r.base64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); unduhBlob(r.nama, new Blob([a], { type: r.mime })); }
function tampilSandi(judul, daftar) {
  var o = dialog(judul, '<p class="redup">Catat sekarang. Kata sandi hanya tampil sekali.</p>' + htmlTabel({ head: [[['Nama'], ['Nama pengguna'], ['Kata sandi']]], rows: daftar.map(function (d) { return [d.nama || '', d.username, d.sandi]; }) }) + '<button type="button" class="btn" id="salin">Salin semua</button>');
  $('#salin', o).onclick = function () { navigator.clipboard.writeText(daftar.map(function (d) { return [d.nama, d.username, d.sandi].join('\t'); }).join('\n')).then(function () { toast('Tersalin.'); }, function () { toast('Salin manual dari tabel.', 'gagal'); }); };
}

/* ---------- satu penangan untuk semua tombol ---------- */
var AKSI = {
  excel: unduhExcel, cetak: cetak,
  tambah: function (b) { ubahData(b.dataset.t, {}, b.dataset.peg ? { idPegawai: b.dataset.peg } : null); },
  ubah: function (b) { var r = D.tabel[b.dataset.t].filter(function (x) { return x.id === b.dataset.id; })[0]; if (r) ubahData(b.dataset.t, r); },
  hapus: function (b) { hapusData(b.dataset.t, b.dataset.id); },
  nonaktif: function (b) { yakin('Nonaktifkan pegawai', 'Pegawai tidak dihapus, tetapi keluar dari laporan aktif dan akunnya dimatikan.', 'Nonaktifkan', function () { return API.panggil('data.hapus', { tabel: 'Pegawai', id: b.dataset.id }).then(function (r) { terapkan(r); gambar(); }); }); },
  cuti: function (b) {
    var x = b.dataset.x, id = b.dataset.id, kirim = function (cat) { return API.panggil('cuti.aksi', { id: id, aksi: x, catatan: cat }).then(function (r) { terapkan(r); toast('Status cuti diperbarui.'); gambar(); }); };
    if (x === 'periksa') return simpan(b, 'cuti.aksi', { id: id, aksi: x }).then(function () { gambar(); }, galat);
    if (x === 'tolak') return formulir('Tolak pengajuan cuti', [{ k: 'catatan', l: 'Alasan penolakan', t: 'textarea', w: 1, lebar: 1 }], {}, function (d) { return kirim(d.catatan); }, 'Tolak', false);
    yakin(x === 'setuju' ? 'Setujui cuti' : 'Batalkan pengajuan', x === 'setuju' ? 'Pengajuan akan tercatat pada kendali cuti.' : 'Pengajuan ini akan dibatalkan.', x === 'setuju' ? 'Setujui' : 'Batalkan', function () { return kirim(''); });
  },
  unggah: function (b) {
    var o = dialog('Unggah Berkas', '<div class="kisi">' + medan({ k: 'jenis', l: 'Jenis', t: 'select', o: ['SK','Ijazah','Sertifikat','Foto','Lainnya'], lebar: 1 }) + '<label class="medan lebar"><span>Berkas (PDF/JPG/PNG, maks. 5 MB)</span><input type="file" id="fb" accept="application/pdf,image/jpeg,image/png"></label></div>', 'Unggah');
    $('form', o).onsubmit = function (e) {
      e.preventDefault(); var f = $('#fb', o).files[0], err = $('.salah', o);
      if (!f) return err.textContent = 'Pilih berkas dulu.'; if (f.size > 5 * 1048576) return err.textContent = 'Ukuran berkas maksimal 5 MB.';
      var rd = new FileReader(); rd.onload = function () { simpan($('[type=submit]', o), 'berkas.unggah', { idPegawai: b.dataset.id, jenis: $('[name=jenis]', o).value, nama: f.name, data: rd.result }).then(function () { o.tutup(); toast('Berkas diunggah.'); gambar(); }, function (er) { err.textContent = er.message; }); }; rd.readAsDataURL(f);
    };
  },
  unduhBerkas: function (b) { toast('Menyiapkan berkas…'); API.panggil('berkas.unduh', { id: b.dataset.id }).then(unduhBase64, galat); },
  hapusBerkas: function (b) { yakin('Hapus berkas', 'Berkas dipindahkan ke Sampah Drive.', 'Hapus', function () { return API.panggil('berkas.hapus', { id: b.dataset.id }).then(function (r) { terapkan(r); gambar(); }); }); },
  templat: function (b) {
    var x = b.dataset.id ? D.tabel.DE_Template.filter(function (t) { return t.id === b.dataset.id; })[0] : {};
    formulir(x.id ? 'Ubah Templat' : 'Daftarkan Templat', [{ k: 'kode', l: 'Kode singkat (mis. SPT)', w: 1 }, { k: 'nama', l: 'Nama templat', w: 1 }, { k: 'url', l: x.id ? 'Tautan baru (kosong = pindai ulang yang lama)' : 'Tautan Google Docs', w: x.id ? 0 : 1, lebar: 1 }, { k: 'aktif', l: 'Status', t: 'select', o: [['YA','Aktif'],['TIDAK','Nonaktif']] }], x, function (d) { d.id = x.id; return API.panggil('template.simpan', d).then(terapkan); });
  },
  dokumenBaru: function () {
    var T = D.tabel.DE_Template.filter(function (t) { return t.aktif !== 'TIDAK'; });
    if (!T.length) return toast('Belum ada templat aktif.', 'gagal');
    var o = formulir('Pilih templat & pegawai', [{ k: 'templateId', l: 'Templat', t: 'select', o: T.map(function (t) { return [t.id, t.kode + ' — ' + t.nama]; }), w: 1, lebar: 1 }, { k: 'idPegawai', l: 'Pegawai', t: 'pegawai', w: 1, lebar: 1 }], {}, function (d) {
      var t = T.filter(function (x) { return x.id === d.templateId; })[0];
      var kirim = function (isi) { return API.panggil('dokumen.buat', { templateId: d.templateId, idPegawai: d.idPegawai, isian: isi }).then(terapkan); };
      if (!t.bidang.length) return kirim({});
      setTimeout(function () { formulir('Isian: ' + t.nama, t.bidang.map(function (f) { return { k: f.k, l: f.k.replace(/_/g, ' '), t: f.tipe, w: 1, lebar: 1 }; }), {}, kirim, 'Kirim untuk ditandatangani'); }, 0);
      return Promise.resolve(false);
    }, 'Lanjut');
    return o;
  },
  ttd: function (b) { if (!D.me.punyaPin) return toast('Buat PIN di menu Pengaturan dulu.', 'gagal'); formulir('Tanda tangan dokumen', [{ k: 'pin', l: 'PIN 6 angka', t: 'password', im: 'numeric', w: 1, lebar: 1 }], {}, function (d) { return API.panggil('dokumen.ttd', { id: b.dataset.id, pin: d.pin }).then(terapkan); }, 'Terbitkan', false); },
  tolakDok: function (b) { formulir('Tolak dokumen', [{ k: 'alasan', l: 'Alasan', t: 'textarea', w: 1, lebar: 1 }], {}, function (d) { return API.panggil('dokumen.status', { id: b.dataset.id, aksi: 'tolak', alasan: d.alasan }).then(terapkan); }, 'Tolak', false); },
  tarik: function (b) { formulir('Tarik dokumen terbit', [{ k: 'alasan', l: 'Alasan penarikan', t: 'textarea', w: 1, lebar: 1 }], {}, function (d) { return API.panggil('dokumen.status', { id: b.dataset.id, aksi: 'tarik', alasan: d.alasan }).then(terapkan); }, 'Tarik', false); },
  hapusDok: function (b) { yakin('Hapus draf', 'Draf dokumen ini dihapus.', 'Hapus', function () { return API.panggil('dokumen.status', { id: b.dataset.id, aksi: 'hapus' }).then(function (r) { terapkan(r); gambar(); }); }); },
  unduhDok: function (b) { toast('Menyiapkan PDF…'); API.panggil('dokumen.unduh', { id: b.dataset.id }).then(unduhBase64, galat); },
  akun: function (b) {
    var u = D.tabel.Pengguna.filter(function (x) { return x.id === b.dataset.id; })[0] || {};
    formulir(u.id ? 'Ubah Akun' : 'Tambah Akun', [{ k: 'nama', l: 'Nama', w: 1, lebar: 1 }, { k: 'username', l: 'Nama pengguna (NIP)', w: 1 }, { k: 'peran', l: 'Peran', t: 'select', o: [['pegawai','Pegawai'],['admin','Admin Kepegawaian'],['pimpinan','Camat / Sekcam']], w: 1 }, { k: 'idPegawai', l: 'Terhubung ke pegawai', t: 'select', o: [['','—']].concat(pegawaiAktif().map(function (p) { return [p.id, p.nama]; })), lebar: 1 }, { k: 'aktif', l: 'Status', t: 'select', o: [['YA','Aktif'],['TIDAK','Nonaktif']] }], u, function (d) {
      d.id = u.id; return API.panggil('akun.simpan', d).then(function (r) { terapkan(r); if (r.sandi) setTimeout(function () { tampilSandi('Akun dibuat', [{ nama: d.nama, username: d.username, sandi: r.sandi }]); }, 0); });
    });
  },
  reset: function (b) { yakin('Reset kata sandi', 'Kata sandi lama tidak bisa dipakai lagi.', 'Reset', function () { return API.panggil('akun.reset', { id: b.dataset.id }).then(function (r) { setTimeout(function () { tampilSandi('Kata sandi baru', [r]); }, 0); }); }); },
  akunMassal: function () { yakin('Buat akun pegawai', 'Membuat akun untuk pegawai aktif yang belum punya (maks. 40 sekali jalan). Nama pengguna = NIP.', 'Buat', function () { return API.panggil('akun.massal').then(function (r) { terapkan(r); gambar(); setTimeout(function () { r.daftar.length ? tampilSandi('Akun baru', r.daftar) : toast('Semua pegawai sudah punya akun.'); }, 0); }); }); },
  sandi: function () { formulir('Ganti kata sandi', [{ k: 'lama', l: 'Kata sandi lama', t: 'password', w: 1, lebar: 1 }, { k: 'baru', l: 'Kata sandi baru (min. 8, huruf & angka)', t: 'password', w: 1, lebar: 1 }, { k: 'ulang', l: 'Ulangi kata sandi baru', t: 'password', w: 1, lebar: 1 }], {}, function (d) { if (d.baru !== d.ulang) return Promise.reject({ message: 'Ulangan kata sandi tidak sama.' }); return API.panggil('auth.sandi', d).then(terapkan); }, 'Simpan', false); },
  pin: function () { formulir('PIN tanda tangan', [{ k: 'password', l: 'Kata sandi Anda', t: 'password', w: 1, lebar: 1 }, { k: 'pin', l: 'PIN baru (6 angka)', t: 'password', im: 'numeric', w: 1, lebar: 1 }], {}, function (d) { return API.panggil('auth.pin', d).then(terapkan); }, 'Simpan', false); },
  hapusToken: function () { yakin('Hapus token', 'Notifikasi WhatsApp berhenti sampai token diisi lagi.', 'Hapus', function () { return API.panggil('rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: '__HAPUS__' }).then(function (r) { terapkan(r); gambar(); }); }); },
  gbrAwal: function (b) { API.panggil('gambar.simpan', { jenis: b.dataset.x, data: '' }).then(function () { delete PUB[b.dataset.x]; Sesi.tulis('localStorage', 'ep_publik', PUB); toast('Kembali ke bawaan.'); gambarShell(); }, galat); },
  migrasi: function (b) {
    var f = $('#fMig'), v = nilaiForm(f), err = $('.salah', f); err.textContent = '';
    if (!v.sumber) return err.textContent = 'Tempel tautan spreadsheet lama.';
    v.pindai = b.dataset.x === 'pindai';
    var jalan = function () { return simpan(b, 'migrasi', v).then(function (r) { var h = r.hasil; $('#hasil', f).innerHTML = '<p>' + (v.pindai ? 'Hasil pindai (belum ditulis)' : 'Impor selesai') + ': <b>' + h.tambah + '</b> ditambah, <b>' + h.ubah + '</b> diperbarui, <b>' + h.lewati + '</b> dilewati.</p><p class="redup">Kolom dikenali: ' + esc(h.kolom.join(', ')) + '</p><ul>' + h.alasan.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'; }, function (er) { err.textContent = er.message; }); };
    jalan();
  },
  keluar: function () { keluar(); },
  menu: function () { document.body.classList.toggle('menu-buka'); },
  notif: function () {
    var ing = daftarPengingat(), o = dialog('Pengingat', ing.length ? '<ul class="daftar">' + ing.slice(0, 40).map(function (x) { return '<li><div><b>' + esc(x.nama) + '</b><small>' + esc(x.jenis) + ' · ' + tgl(x.tanggal) + '</small></div>' + (x.sisa < 0 ? lencana('Terlewat', 'merah', 'awas') : lencana(x.sisa + ' hari', 'kuning', 'jam')) + '</li>'; }).join('') + '</ul>' : '<p class="redup">Tidak ada pengingat.</p>');
    return o;
  }
};
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-a]'); if (b && AKSI[b.dataset.a]) { e.preventDefault(); AKSI[b.dataset.a](b); return; }
  if (e.target.closest('.sisi a, .tirai-menu')) document.body.classList.remove('menu-buka');
});

/* ---------- masuk, verifikasi, kerangka, router ---------- */
function latar() { return PUB.latar ? ' style="background-image:linear-gradient(rgba(11,18,32,.85),rgba(11,18,32,.85)),url(' + esc(PUB.latar) + ')"' : ''; }
function halamanMasuk(pesan) {
  document.title = 'Masuk — E-PEGAWAI';
  app.innerHTML = '<main class="masuk"' + latar() + '><div><div class="merek"><span class="kotak-logo">' + logo() + '</span><h1>E-PEGAWAI</h1><p>' + esc(PUB.kop1) + ' · ' + esc(PUB.kop2) + '</p></div><section class="kartu"><h2>Masuk ke Sistem</h2><p class="redup">Gunakan NIP atau nama pengguna Anda.</p><form id="fm" novalidate><p class="salah" role="alert">' + esc(pesan || '') + '</p><label class="medan"><span>NIP / Nama pengguna</span><input name="username" autocomplete="username" autocapitalize="off" spellcheck="false"></label><label class="medan"><span>Kata sandi</span><span class="sandi"><input name="password" type="password" autocomplete="current-password"><button type="button" class="btn ikon" id="lihat" aria-label="Tampilkan kata sandi" aria-pressed="false">' + ik('mata') + '</button></span></label><label class="cek"><input type="checkbox" name="ingat"> Ingat sesi perangkat ini</label><button class="btn utama" type="submit">' + ik('keluar') + 'Masuk</button><p class="redup">Lupa sandi? Hubungi Admin Kepegawaian untuk reset.</p></form></section><p class="catatan">Akses terbatas untuk pegawai. Data pribadi dikelola sesuai UU No. 27/2022.</p></div></main>';
  var f = $('#fm');
  $('#lihat').onclick = function () { var i = f.password, t = i.type === 'password'; i.type = t ? 'text' : 'password'; this.setAttribute('aria-pressed', t); };
  f.onsubmit = function (e) {
    e.preventDefault(); var err = $('.salah', f), btn = $('[type=submit]', f);
    var u = f.username.value.trim(), p = f.password.value;
    if (!u || !p) { err.textContent = 'Isi nama pengguna dan kata sandi.'; return; }
    err.textContent = ''; btn.disabled = true; btn.textContent = 'Memeriksa…';
    API.panggil('auth.login', { username: u, password: p, _sesudah: [['boot', {}]] }, { lengkap: true }).then(function (res) {
      Sesi.hapus(); Sesi.simpanToken(res.data.token, f.ingat.checked);
      var b = res.sesudah && res.sesudah[0];
      if (b && b.ok) pakaiBoot(b.data); else return API.panggil('boot').then(pakaiBoot);
    }).catch(function (er) { btn.disabled = false; btn.innerHTML = ik('keluar') + 'Masuk'; err.textContent = er.message || 'Gagal masuk.'; });
  };
  f.username.focus();
}
function halamanVerifikasi(kode) {
  app.innerHTML = '<main class="masuk"><div><div class="merek"><span class="kotak-logo">' + logo() + '</span><h1>Verifikasi Dokumen</h1><p>' + esc(PUB.kop2) + '</p></div><section class="kartu" id="hv"><p class="redup">Memeriksa keaslian…</p></section><p class="catatan"><a href="#/dashboard">Kembali ke aplikasi</a></p></div></main>';
  API.panggil('verifikasi', { kode: kode }).then(function (v) {
    var el = $('#hv'); if (!el) return;
    if (!v.ditemukan) { el.innerHTML = lencana('Tidak ditemukan', 'merah', 'x') + '<p>Kode ini tidak terdaftar. Dokumen tidak dapat dipastikan keasliannya.</p>'; return; }
    var r = function (l, x) { return '<div><small>' + l + '</small><span>' + esc(x) + '</span></div>'; };
    el.innerHTML = (v.sah ? lencana('Dokumen sah', 'hijau', 'ok') : lencana('Dokumen sudah ditarik', 'merah', 'x')) + '<div class="info">' + r('Jenis', v.jenis) + r('Nomor', v.nomor) + r('Atas nama', v.pemegang) + r('Tanggal terbit', tgl(v.terbit)) + r('Penanda tangan', v.penandatangan) + r('Jabatan', v.jabatan) + r('Instansi', v.instansi) + '</div><label class="medan"><span>Cocokkan berkas PDF (opsional, diperiksa di perangkat ini)</span><input type="file" id="pdf" accept="application/pdf"></label><p id="cocok" role="status"></p>';
    $('#pdf').onchange = function () {
      var f = this.files[0]; if (!f) return;
      f.arrayBuffer().then(function (b) { return crypto.subtle.digest('SHA-256', b); }).then(function (h) {
        var hex = Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
        $('#cocok').innerHTML = hex === v.hash ? lencana('Berkas sama persis dengan yang diterbitkan', 'hijau', 'ok') : lencana('Berkas berbeda dari yang diterbitkan', 'merah', 'x');
      });
    };
  }, function (e) { var el = $('#hv'); if (el) el.innerHTML = '<p class="salah">' + esc(e.message) + '</p>'; });
}
function rute() { var a = location.hash.replace(/^#\/?/, '').split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return ''; } }); return { hal: a[0] || 'dashboard', arg: a.slice(1) }; }
function gambarShell() {
  app.innerHTML = '<a class="lompat" href="#isi" onclick="event.preventDefault();document.getElementById(\'isi\').focus()">Lompat ke isi</a><nav class="sisi" aria-label="Navigasi utama"><div class="merek-kecil">' + logo() + '<div><b>E-PEGAWAI</b><small>Kec. Sukaresmi</small></div></div>' + MENU.map(function (m) { return '<a href="#/' + m[0] + '" data-m="' + m[0] + '">' + ik(m[2]) + '<span>' + esc(m[1]) + '</span></a>'; }).join('') + '<p class="status" id="status">' + ik('ok') + 'Data tersinkron</p></nav><div class="tirai-menu"></div><div class="utama-kol"><header class="atas"><button class="btn ikon hanya-hp" data-a="menu" aria-label="Buka menu">' + ik('menu') + '</button><div class="judul"><h1 id="judul"></h1><p id="subjudul"></p></div><span class="jam" id="jam"></span><button class="btn ikon lonceng" data-a="notif" aria-label="Pengingat">' + ik('lonceng') + '<b id="nNotif"></b></button><a class="btn profil-btn" href="#/pengaturan"><span class="avatar">' + inisial(D.me.nama) + '</span><span class="nama">' + esc(D.me.nama) + '</span></a></header><main id="isi" tabindex="-1"></main></div>';
  detak(); gambar();
}
function gambar() {
  if (!D || !$('#isi')) return;
  var r = rute(), h = HAL[r.hal] || HAL.dashboard, el = document.createElement('div');
  el.className = 'halaman';
  var gulir = window.scrollY, sama = $('#isi').dataset.rute === location.hash;
  $('#isi').innerHTML = ''; $('#isi').appendChild(el); EKSPOR = null;
  h.gambar(el, r.arg);
  $('#isi').dataset.rute = location.hash;
  $('#judul').textContent = h.judul; $('#subjudul').textContent = h.sub; document.title = h.judul + ' — E-PEGAWAI';
  $$('.sisi a').forEach(function (a) { var on = a.dataset.m === (h.menu || (HAL[r.hal] ? r.hal : 'dashboard')); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  var n = daftarPengingat().length; $('#nNotif').textContent = n || '';
  window.scrollTo(0, sama ? gulir : 0);
}
function detak() { var j = $('#jam'); if (j) j.textContent = new Date().toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
function pakaiBoot(b) {
  D = b; Sesi.tulis('sessionStorage', 'ep_boot', D);
  if (/^#\/verifikasi/.test(location.hash)) return;
  if (!location.hash) location.hash = '#/dashboard';
  gambarShell();
}
function keluar() { Sesi.hapus(); D = null; ST = {}; $$('.tirai').forEach(function (x) { x.remove(); }); document.body.classList.remove('menu-buka'); location.hash = ''; halamanMasuk(); }
var segarAkhir = Date.now(), sedang = false;
/* Penyegaran diam: server membalas "sama" bila tidak ada perubahan */
function segarkan(paksa) {
  if (!D || sedang || document.visibilityState !== 'visible' || (!paksa && Date.now() - segarAkhir < 60000)) return;
  sedang = true; segarAkhir = Date.now();
  var token = Sesi.token();
  API.panggil('boot', { versi: D.versi }, { diam: true }).then(function (b) {
    sedang = false; if (!D || token !== Sesi.token()) return;
    var st = $('#status'); if (st) st.classList.remove('putus');
    if (b.sama) return;
    D = b; Sesi.tulis('sessionStorage', 'ep_boot', D);
    var sibuk = $('.tirai') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
    if (!sibuk) gambar(); // jangan mengganggu isian yang sedang diketik
  }, function (e) { sedang = false; if (e.code === 'AUTH_REQUIRED') { keluar(); toast(e.message, 'gagal'); } else { var st = $('#status'); if (st) st.classList.add('putus'); } });
}
window.addEventListener('hashchange', function () {
  var r = rute();
  if (r.hal === 'verifikasi') return halamanVerifikasi(r.arg[0]);
  if (!D) return halamanMasuk();
  $$('.tirai').forEach(function (x) { x.remove(); });
  if (!$('#isi')) gambarShell(); else gambar();
  segarkan();
});
document.addEventListener('visibilitychange', function () { segarkan(); });
setInterval(function () { detak(); segarkan(); }, 30000);

(function mulai() {
  var r = rute();
  var muatPublik = function () {
    API.panggil('publik', {}, { diam: true }).then(function (p) {
      var beda = JSON.stringify(p) !== JSON.stringify(PUB); PUB = p; Sesi.tulis('localStorage', 'ep_publik', p);
      var m = $('.masuk .kotak-logo'); if (beda && m) { m.innerHTML = logo(); if (PUB.latar) $('.masuk').setAttribute('style', latar().slice(8, -1)); }
    }).catch(function () { });
  };
  if (r.hal === 'verifikasi') halamanVerifikasi(r.arg[0]);
  else if (Sesi.token()) {
    var lama = Sesi.baca('sessionStorage', 'ep_boot');
    if (lama) { D = lama; gambarShell(); segarkan(true); } // F5: tampil tanpa menunggu server
    else { app.innerHTML = '<div class="muat"><i></i><i></i><i></i><p>Memuat data…</p></div>'; API.panggil('boot').then(pakaiBoot, function (e) { Sesi.hapus(); halamanMasuk(e.message); }); }
  } else halamanMasuk();
  muatPublik();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(function () { });
})();
})();
