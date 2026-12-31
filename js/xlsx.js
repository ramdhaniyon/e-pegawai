/* Penulis .xlsx mini (tanpa pustaka luar): sel teks/angka, judul tebal, sel gabung */
var XLSXMini = (function () {
  var CRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
  function crc(a) { var c = 0xffffffff; for (var i = 0; i < a.length; i++) c = CRC[(c ^ a[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), out = [], pusat = [], pos = 0;
    var le = function (v, n) { var a = []; for (var i = 0; i < n; i++) a.push((v >>> (8 * i)) & 255); return a; };
    files.forEach(function (f) {
      var nama = enc.encode(f[0]), isi = enc.encode(f[1]), meta = [].concat(le(20, 2), le(0x800, 2), le(0, 2), le(0, 2), le(33, 2), le(crc(isi), 4), le(isi.length, 4), le(isi.length, 4), le(nama.length, 2), le(0, 2));
      var lokal = new Uint8Array([80, 75, 3, 4].concat(meta));
      out.push(lokal, nama, isi);
      pusat.push(new Uint8Array([80, 75, 1, 2, 20, 0].concat(meta, le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(pos, 4))), nama);
      pos += lokal.length + nama.length + isi.length;
    });
    var besar = pusat.reduce(function (a, b) { return a + b.length; }, 0);
    var akhir = new Uint8Array([80, 75, 5, 6].concat(le(0, 4), le(files.length, 2), le(files.length, 2), le(besar, 4), le(pos, 4), le(0, 2)));
    return new Blob(out.concat(pusat, [akhir]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function x(s) { return String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function kolom(i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - 1 - m) / 26; } return s; }
  /* bagian: [{judul, head:[[[teks,colspan,rowspan]]], rows:[[..]]}] ditumpuk dalam satu lembar */
  function buat(bagian, kop) {
    var baris = [], gabung = [], lebar = [], y = 0, maks = 1;
    var isi = function (r, c, v, s) { (baris[r] = baris[r] || [])[c] = [v, s]; var t = String(v).split('\n').reduce(function (a, b) { return Math.max(a, b.length); }, 0); if (s) lebar[c] = Math.min(45, Math.max(lebar[c] || 6, t + 2)); maks = Math.max(maks, c + 1); };
    kop.forEach(function (t) { isi(y++, 0, t, 0); });
    bagian.forEach(function (b) {
      y++; isi(y++, 0, b.judul, 0);
      var pakai = {};
      b.head.forEach(function (hr, i) {
        var c = 0;
        hr.forEach(function (h) {
          var t = h[0], cs = h[1] || 1, rs = h[2] || 1;
          while (pakai[i + ',' + c]) c++;
          for (var a = 0; a < rs; a++) for (var d = 0; d < cs; d++) { pakai[(i + a) + ',' + (c + d)] = 1; isi(y + i + a, c + d, a || d ? '' : t, 1); }
          if (cs > 1 || rs > 1) gabung.push(kolom(c) + (y + i + 1) + ':' + kolom(c + cs - 1) + (y + i + rs));
          c += cs;
        });
      });
      y += b.head.length;
      b.rows.forEach(function (r) { r.forEach(function (v, c) { isi(y, c, v === null || v === undefined ? '' : v, 2); }); y++; });
    });
    var xml = '';
    for (var r = 0; r < baris.length; r++) {
      if (!baris[r]) continue;
      xml += '<row r="' + (r + 1) + '">';
      for (var c = 0; c < maks; c++) {
        var s = baris[r][c]; if (!s) continue;
        var ref = kolom(c) + (r + 1);
        xml += typeof s[0] === 'number' ? '<c r="' + ref + '" s="' + s[1] + '"><v>' + s[0] + '</v></c>' : '<c r="' + ref + '" s="' + s[1] + '" t="inlineStr"><is><t xml:space="preserve">' + x(s[0]) + '</t></is></c>';
      }
      xml += '</row>';
    }
    var cols = ''; for (var i = 0; i < maks; i++) cols += '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (lebar[i] || 8) + '" customWidth="1"/>';
    var H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', M = NS + 'spreadsheetml/2006/main', R = NS + 'officeDocument/2006/relationships';
    var B = '<border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>';
    return zip([
      ['[Content_Types].xml', H + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', H + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', H + '<workbook xmlns="' + M + '" xmlns:r="' + R + '"><sheets><sheet name="Laporan" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', H + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + R + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', H + '<styleSheet xmlns="' + M + '"><fonts count="2"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="10"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' + B + '</borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf xfId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
      ['xl/worksheets/sheet1.xml', H + '<worksheet xmlns="' + M + '"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><cols>' + cols + '</cols><sheetData>' + xml + '</sheetData>' + (gabung.length ? '<mergeCells count="' + gabung.length + '">' + gabung.map(function (g) { return '<mergeCell ref="' + g + '"/>'; }).join('') + '</mergeCells>' : '') + '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="14" orientation="landscape" fitToHeight="0"/></worksheet>']
    ]);
  }
  return { buat: buat };
})();
