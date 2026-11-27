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
// Rancangan Kontrak: shortcut sample rows, one draft contract for every other pengadaan; replace with the kontrak API
const rkRows = pgRows.filter((_, i) => i % 2).map((r, i) => ({ ...r, status: ['Draft', 'In Progress', 'Signed'][i % 3], tanggal: kitIso(-(i * 3 + 1)) }));
