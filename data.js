/* Pengadaan data shared by the dashboard tiles and the Permintaan Pemilihan table.
   shortcut: sample rows in the shape of the existing app (RKS-…/PNG…, FT Waingapu); replace with the pengadaan API */
const PG = [
  ['Pengadaan Barang Testing Baru di FT Waingapu', 'Draft'],
  ['Pengadaan Barang Fire Truck di FT Waingapu', 'In Progress'],
  ['Pengadaan Jasa Perawatan Tangki Timbun di FT Waingapu', 'Signed'],
  ['Pengadaan Barang Pompa Transfer BBM di FT Waingapu', 'In Progress'],
  ['Pengadaan Jasa Kalibrasi Flowmeter di FT Waingapu', 'Draft'],
  ['Pengadaan Barang APAR dan Hydrant di FT Waingapu', 'Signed'],
  ['Pengadaan Jasa Pengecatan Dermaga di FT Waingapu', 'Draft'],
  ['Pengadaan Barang Genset 500 kVA di FT Waingapu', 'In Progress'],
  ['Pengadaan Jasa Kebersihan Area Terminal di FT Waingapu', 'Signed'],
  ['Pengadaan Barang Selang Bongkar Muat di FT Waingapu', 'Draft'],
  ['Pengadaan Jasa Pemeliharaan CCTV di FT Waingapu', 'In Progress'],
  ['Pengadaan Barang Seragam K3 di FT Waingapu', 'Signed'],
  ['Pengadaan Jasa Inspeksi Tangki Timbun di FT Waingapu', 'In Progress'],
  ['Pengadaan Barang Flowmeter Digital di FT Waingapu', 'Draft'],
  ['Pengadaan Jasa Pemeliharaan Genset di FT Waingapu', 'Signed'],
  ['Pengadaan Barang Spill Kit di FT Waingapu', 'In Progress'],
  ['Pengadaan Jasa Pengamanan Terminal di FT Waingapu', 'Signed'],
  ['Pengadaan Barang Radio Komunikasi HT di FT Waingapu', 'Draft'],
  ['Pengadaan Jasa Perbaikan Jalan Internal di FT Waingapu', 'In Progress'],
  ['Pengadaan Barang Lampu Penerangan LED di FT Waingapu', 'Signed'],
];
const pgRows = PG.map(([nama, status], i) => ({
  nama, status,
  rks: `RKS-${String(15 + i * 2).padStart(4, '0')}/PNG320000/2025`,
  kbo: 'PND850000',
  lokasi: 'FT Waingapu',
  jenis: nama.startsWith('Pengadaan Jasa') ? 'Pengadaan Jasa' : 'Pengadaan Barang',
  tanggal: kitIso(-i * 2),
  konseptor: ['Wildan Ramadhan', 'Siti Rahmawati', 'Yohanes Ndapa'][i % 3],
}));
// Rancangan Kontrak: shortcut sample rows; replace with the kontrak API
// one contract per pengadaan, never ahead of it: Draft pengadaan → Draft, In Progress → Draft or In Progress, Signed → In Progress or Signed
const rkRows = pgRows.map((r, i) => ({ ...r, status: { Draft: 'Draft', 'In Progress': i % 2 ? 'In Progress' : 'Draft', Signed: i % 3 ? 'Signed' : 'In Progress' }[r.status], tanggal: kitIso(-(i * 2 + 1)) }));
