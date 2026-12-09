/* Full sample data for the Permintaan Pemilihan list (pgRows): every Detail Pengadaan field, the RKS template and one
   sample document per Dokumen Pendukung slot (real PDF / XLSX files, so Persetujuan › Pratinjau can show and download them).
   pgFill(r) fills an item once, when it is opened. shortcut: generated sample data; replace with the pengadaan API.
   Load after detail-pekerjaan.js and dokumen-pendukung.js. */

// --- files -----------------------------------------------------------------------------------------------------------
// one-page A4 PDF (Helvetica): a title and lines of text. Non-ASCII characters become '-' (no font embedding)
function samplePdf(name, title, lines) {
  const esc = s => String(s).replace(/[^\x20-\x7e]/g, '-').replace(/[\\()]/g, m => '\\' + m);
  const body = [`BT /F1 15 Tf 56 780 Td (${esc(title)}) Tj ET`, 'BT /F1 10 Tf 14 TL 56 750 Td', ...lines.map(l => `(${esc(l)}) Tj T*`), 'ET'].join('\n');
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${body.length} >>\nstream\n${body}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  let pdf = '%PDF-1.4\n';
  const at = objs.map((o, i) => { const p = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; });
  const x = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map(p => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  const f = new File([pdf], name, { type: 'application/pdf' });
  f.page = `<h1 style="margin:0 0 16px;font-size:16px;font-weight:700">${K.esc(title)}</h1>${lines.map(l => `<p style="margin:0 0 4px">${K.esc(l) || '&nbsp;'}</p>`).join('')}`; // View Document shows it as a kit page
  return f;
}
// zip without compression (stored), enough for a small .xlsx
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = b => { let c = 0xFFFFFFFF; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function storedZip(files) {
  const enc = new TextEncoder(), parts = [], central = [];
  let off = 0;
  const u16 = n => [n & 255, (n >> 8) & 255], u32 = n => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
  files.forEach(([path, text]) => {
    const name = enc.encode(path), data = enc.encode(text), crc = crc32(data);
    const head = [...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)];
    parts.push(new Uint8Array([...u32(0x04034b50), ...head]), name, data);
    central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...head, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), name);
    off += 30 + name.length + data.length;
  });
  const size = central.reduce((s, p) => s + p.length, 0);
  return [...parts, ...central, new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(size), ...u32(off), ...u16(0)])];
}
// .xlsx with one sheet; rows = arrays of text/number cells. f.rows keeps them for the Pratinjau table
function sampleXlsx(name, rows) {
  const x = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
  const col = i => String.fromCharCode(65 + i), NS = 'http://schemas.openxmlformats.org';
  const cell = (v, ri, ci) => typeof v === 'number' ? `<c r="${col(ci)}${ri + 1}"><v>${v}</v></c>` : `<c r="${col(ci)}${ri + 1}" t="inlineStr"><is><t>${x(v)}</t></is></c>`;
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${NS}/spreadsheetml/2006/main"><sheetData>${rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => cell(v, ri, ci)).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const f = new File(storedZip([
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', sheet],
  ]), name, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  f.rows = rows;
  const td = 'padding:4px 6px;border:1px solid rgba(0,0,0,.2)';
  f.page = `<p style="margin:0 0 12px;font-size:13px;font-weight:700;text-align:center">${K.esc(name.replace(/\.xlsx$/i, ''))}</p><table style="width:100%;border-collapse:collapse;font-size:10.5px">${rows.map((r, i) => `<tr${i ? '' : ' style="background:rgba(0,0,0,.05);font-weight:600"'}>${r.map(v => `<td style="${td}${typeof v === 'number' ? ';text-align:right' : ''}">${typeof v === 'number' ? kitFmt(v) : K.esc(v)}</td>`).join('')}</tr>`).join('')}</table>`;
  return f;
}

// --- one pengadaan ---------------------------------------------------------------------------------------------------
function pgFill(r) {
  if (r.detail) return;
  const i = pgRows.indexOf(r), barang = r.jenis === 'Pengadaan Barang', fmt = n => kitFmt(n);
  const jenis = r.nama.replace(/^Pengadaan (Barang|Jasa) /, '').replace(/ di .*$/, '');
  const prime = [1250, 3400, 850, 2100, 475, 1680, 920, 2950, 610, 380, 735, 290][i % 12] * 1e6;
  const total = Math.round(prime * 1.1 + 5e6), rounded = Math.round(total / 1e6) * 1e6;
  const kbupKey = barang ? '(P) PENGADAAN BARANG' : '(R) JASA LAINNYA';
  r.detail = {
    nomor: r.rks, createBy: r.konseptor, judul: r.nama, fungsi: PURCHASING_GROUPS[0], kondisi: i % 4 === 3 ? 'Emergency' : 'Normal',
    kategori: r.jenis, jenis, lokasi: r.lokasi,
    prioritas: ['Normal', 'Prioritas', 'Strategis'][i % 3], sece: ['Non SECE', 'SECE Normal', 'SECE Emergency'][i % 3],
    pembiayaan: barang ? 'Investasi' : 'Operasional (termasuk ABO khusus)', pr: String(1000452100 + i * 37), rutinitas: barang ? 'Non Rutin' : 'Rutin',
    gtc: barang ? 'Tanpa Menggunakan OCLC' : /Kebersihan/.test(jenis) ? 'Jasa Umum' : 'Jasa Pemeliharaan',
    statusPeserta: 'Tunggal & Konsorsium', jenisKontrak: barang ? 'Harga Satuan' : 'Harga Lumpsum', pemenang: 'Single Winner',
    csms: barang ? 'Low Risk' : 'Medium Risk', metode: 'Tender', mekanismePemilihan: 'Buyer Purchase', kualifikasi: 'Diperlukan Kualifikasi Umum dan Khusus',
    kualifikasiKhusus: 'Ya', mekanismeKualifikasi: 'Pra-kualifikasi', penyampaian: '1 Tahap 2 Sampul', negosiasi: 'Negosiasi harga secara total',
    opsi: 'Tanpa Opsi', eksepsi: 'Tidak Diperbolehkan', peringkat: barang ? 'Komersial Terbaik' : 'Score terbaik kombinasi teknis dan komersial',
    evalTeknis: 'Scoring', passingGrade: '75', bobotTeknis: '70', bobotHarga: '30', evalHsse: 'Dipersyaratkan', passingHsse: '80',
    evalTkdn: barang ? 'Dipersyaratkan TKDN dan Diperhitungkan Preferensi' : 'Dipersyaratkan TKDN dan namun tidak Diperhitungkan Preferensi', minTkdn: barang ? '40' : '25',
    evalKomersial: 'Dievaluasi secara Total',
    jPelaksanaan: 'Dipersyaratkan', jUangMuka: 'Dipersyaratkan', jPemeliharaan: barang ? 'Dipersyaratkan' : 'Tidak Dipersyaratkan', jTkdn: barang ? 'Dipersyaratkan' : 'Tidak Dipersyaratkan',
    mataUang: 'Rp (Rupiah)', pagu: fmt(Math.round(prime * 1.2 / 1e6) * 1e6), primeCost: fmt(prime), keuntungan: '10', atCost: fmt(5e6), total: { value: fmt(rounded), round: '1000000' },
    syaratKbup: kbupKey, kategoriHps: prime >= 1e9 ? 'Di atas Rp 1 Miliar' : 'Rp 200 Juta s.d. Rp 1 Miliar',
    kbup: KBUP_TREE[kbupKey][barang ? 1 : 0][1].slice(barang ? 3 : 0, barang ? 5 : 2),
    kbli: 'Dipersyaratkan',
    kbliDetail: barang ? ['46599 PERDAGANGAN BESAR MESIN, PERALATAN DAN PERLENGKAPAN LAINNYA', '46100 PERDAGANGAN BESAR ATAS DASAR BALAS JASA (FEE) ATAU KONTRAK']
      : /Kebersihan/.test(jenis) ? ['81210 AKTIVITAS KEBERSIHAN UMUM BANGUNAN', '81290 AKTIVITAS KEBERSIHAN BANGUNAN DAN INDUSTRI LAINNYA'] : ['33121 REPARASI MESIN UNTUK KEPERLUAN UMUM', '33200 INSTALASI/PEMASANGAN MESIN DAN PERALATAN INDUSTRI'],
    golongan: { value: prime >= 2e9 ? 'Besar (B)' : 'Menengah (M)', exclude: false, except: '' },
    ppc: PPC_LIST[i % PPC_LIST.length].label,
    alamat: (ALAMAT_LIST.find(a => a.alamat.includes('Denpasar')) || ALAMAT_LIST[0]).alamat,
    persyaratan: ['Nomor Induk Berusaha (NIB)', 'NPWP', 'Akta Pendirian dan Perubahan', 'Laporan Keuangan', 'Sertifikat CSMS', 'Pakta Integritas', 'Pengalaman Pekerjaan Sejenis'],
    direksi: 'Fuel Terminal Manager Waingapu',
    gambaran: `PT Pertamina Patra Niaga mengundang penyedia untuk ${r.nama.charAt(0).toLowerCase() + r.nama.slice(1)}. Lingkup meliputi ${barang ? 'penyediaan, pengiriman, dan uji fungsi' : 'pelaksanaan pekerjaan, penyediaan tenaga kerja, dan pelaporan'} ${jenis.toLowerCase()} sesuai spesifikasi teknis, dengan jangka waktu pelaksanaan ${barang ? '120' : '365'} hari kalender.`,
  };
  r.rksDoc = { template: barang ? 'Template Pengadaan Barang' : 'Template Pengadaan Jasa' };
  // one file per Dokumen Pendukung slot: .xlsx slots get a BOQ / HPS sheet, the others a one-page PDF
  const boq = [['No.', 'Uraian Pekerjaan', 'Satuan', 'Volume', 'Harga Satuan (Rp)', 'Jumlah (Rp)'],
    [1, jenis, barang ? 'unit' : 'ls', barang ? 2 : 1, prime / (barang ? 2 : 1), prime], [2, 'Mobilisasi dan demobilisasi', 'ls', 1, 5e6, 5e6], ['', 'Jumlah', '', '', '', prime + 5e6]];
  const slug = jenis.replace(/[^\w ]/g, '').trim();
  r.dok = Object.fromEntries(DOK_GROUPS.flatMap(([group, docs]) => docs.map(([k, l, acc]) => {
    const x = acc === '.xlsx';
    return [k, [x ? sampleXlsx(`${l.split(' (')[0]} - ${slug}.xlsx`, boq)
      : samplePdf(`${l.replace(/[\\/:*?"<>|]/g, '-').slice(0, 60)} - ${slug}.pdf`, l, [r.nama, `${r.rks} | KBO ${r.kbo} | ${r.lokasi}`, `Kelompok: ${group}`, '', `Konseptor: ${r.konseptor}`, `Nilai Prime Cost: Rp ${fmt(prime)}`, '', 'Dokumen contoh untuk prototype DocGen.'])]];
  })));
}
