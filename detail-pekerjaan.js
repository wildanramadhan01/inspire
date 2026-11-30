/* Step 1 "Detail Pengadaan" of a pengadaan: 58 fields grouped in sections, built from the DP_SECTIONS spec.
   detailPekerjaan(el, values, { onChange }) renders into el and returns { get, validate }.
   shortcut: dropdown options, tooltip texts and KBUP / Procurement Plan codes are placeholders until the master data (menu Master) is wired */
const YA_TIDAK = ['Ya', 'Tidak'];
const SYARAT = ['Dipersyaratkan', 'Tidak Dipersyaratkan'];
// shortcut: sample Purchasing Groups for the Buat suggestions; replace with the master data
const PURCHASING_GROUPS = ['PND850000 – Procurement Region Jatimbalinus', 'PND320000 – Procurement Pusat', 'PND110000 – Procurement Region Sumbagut', 'PND200000 – Procurement Region JBB', 'PIS630000 – Procurement Shipping'];
// Kategori Prioritas tooltip: criteria table [Keterangan / Parameter, Klasifikasi Pengadaan Prioritas, Klasifikasi Pekerjaan Strategis]
const PRIORITAS_TIP = {
  head: ['No', 'Keterangan / Parameter', 'Klasifikasi Pengadaan Prioritas', 'Klasifikasi Pekerjaan Strategis'],
  rows: [
    ['Nilai', '-', 'a. = 100 M (untuk KP)\nb. Diatas otorisasi EGM (untuk Region)'],
    ['KPI Dirut / Direksi', 'KPI Dirut (untuk KP)', 'a. KPI Direksi (untuk KP)\nb. KPI EGM (untuk Region)'],
    ['Kebutuhan Stakeholder', 'Adanya permintaan / penugasan khusus dari pemerintah / BUMN / Migas', 'Kontrak Payung'],
    ['Kebutuhan yang berdampak terhadap aspek safety / kebutuhan operasional Perusahaan', 'a. Kriteria darurat (emergency), yaitu (1) keadaan kahar (2) operasional Perusahaan berhenti mendadak (3) asset integrity di level kritis\nb. Kriteria mendesak (urgent), sesuai TKO BCA FPP', '-'],
    ['Compliance Issue', 'Memenuhi peraturan perundangan / tindak lanjut adanya temuan eksternal terkait dengan safety / regulasi', '-'],
  ],
};
// shortcut: the first 10 of the 136 correspondence addresses (from the existing app's list); replace with the master data
const ALAMAT_LIST = [
  ['Aceh', 'MOR I Medan Jl. Yos Sudarso 8-10, Kelurahan Silasas Kecamatan Medan Barat Medan Sumatera Utara 20114 T (061) 4552422 Ext: 4173/4555 F 061 - 4556659 www.pertamina.com'],
  ['Aceh', 'MOR I PT Pertamina Patra Niaga FT Simeulue Regional Sumbagut Jl. Tengku Di Ujung Desa Suka Jaya Kec.Simueulue Timur,Aceh T +62 - 650 21211 F +62 - 650 21340 www.pertamina.com'],
  ['Aceh', 'PT Pertamina Patra Niaga - Sales Area Retail Aceh Jl.Tgk.Daud Beureueh No.29 Laksana Kec.Kuta Alam Kota Banda Aceh 24415 T.+62-651-33404 F.+62-651-21133 www.pertamina.com'],
  ['Aceh', 'PT. Pertamina Patra Niaga-Fuel Terminal Krueng Raya Jl. Laksamana Malahayati Km. 32 Desa Meunasah Mon Kec. Mesjid Raya Kab. Aceh Besar 23382 Telp. (0651) 24979 Fax. (0651) 32714 www.pertamina.com'],
  ['Aceh Barat', 'Fuel Terminal Meulaboh Jalan Makam Pahlawan No. 02 Kec. Johan Pahlawan Meulaboh, Aceh Barat 23600 Telp: (0655) 755 1221, 755 1220, 755 1219 Fax : (0655) 755 1218 www.pertamina.com'],
  ['Ambon', 'PT Pertamina Patra Niaga SH C&T DPPU Pattimura Jalan Dr. J. Leimena, Negeri Laha, Kecamatan Teluk Ambon Kota Ambon, Provinsi maluku Telephone : 0911-3681949 Fax: - Kode Pos : 97236'],
  ['Ambon', 'PT. Pertamina Patra Niaga SH C&T - FT Wayame Jl. Putuhena Wayame, Ambon Telephone: 0911 - 310087, 322648,314411 Fax: - Kode Pos: 97234'],
  ['Ambon', 'PT. Pertamina Patra Niaga SH C&T - Kantor Cabang Ambon JL. DR. Siwabessy No. 1 Gudang Arang - Ambon Telephone: - Fax: - Kode Pos: 97117'],
  ['Bali', 'MOR V Surabaya Kantor Cabang Denpasar - Bali: Jl. Sugianyar No.10 T (0361) 228-922 / 231-349 F - www.pertamina.com'],
  ['Bali', 'PT Pertamina Patra Niaga Integrated Terminal Manggis Jl. Raya Ulakan Kec. Manggis - Kabupaten Karangasem Prov. Bali Telepone : - Fax : -'],
].map(([nama, alamat]) => ({ nama, alamat }));
// Kategori Sub Bidang per Syarat KBUP: [[group, [sub bidang]]]
// shortcut: only (P) PENGADAAN BARANG is filled (from the existing app); add Q/R/S from the master data
const KBUP_TREE = {
  '(P) PENGADAAN BARANG': [
    ['P-01 Eksplorasi, Produksi dan Pengolah Lanjutan', [
      'P-01-01 Peralatan/Suku Cadang Pemboran, Eksplorasi dan Produksi',
      'P-01-02 Selubung Sumur, Pipa Produksi dan Kelengkapannya',
      'P-01-03 Peralatan/Bahan Lumpur/Kimia Pemboran dan Penyemenan',
      'P-01-04 Peralatan/Suku Cadang Boiler, Mesin, Turbi, Pembangkit Listrik, Pompa dan Kompresor',
      'P-01-05 Peralatan/Suku Cadang Pengolah dan Pemurni Minyak/Gas/Kimia']],
    ['P-02 Konstruksi, Mekanikal dan Elektrikal', [
      'P-02-01 Peralatan/Suku Cadang Pengemas, Pengangkat dan Pengangkut',
      'P-02-02 Peralatan/Suku Cadang Bangunan, Jalan dan Konstruksi',
      'P-02-03 Peralatan/Suku Cadang Instrumentasi dan Kelengkapan Mesin',
      'P-02-04 Peralatan/Suku Cadang Mekanikal Serta Elektrikal',
      'P-02-05 Pipa, Selang, Katup dan Penyambung',
      'P-02-06 Peralatan/Suku Cadang Telekomunikasi, Navigasi dan Komputer',
      'P-02-07 Peralatan/Suku Cadang Alat Ukur, Survai dan Laboratorium',
      'P-02-08 Alat-alat Kerja dan Peralatan Bengkel',
      'P-02-09 Peralatan/Suku Cadang Keselamatan Kerja, Pemadam Kebakaran dan Lindungan Lingkungan',
      'P-02-10 Peralatan/Bahan Bangunan/Tangki, Bahan Metal/Bukan Metal, Tali Baja, Rantai, Bahan Kemasan, Bahan Pengikat dan Kelengkapannya']],
    ['P-03 Bahan Kimia Dan Bahan Peledak', [
      'P-03-01 Bahan Kimia, Bahan Bakar, Pelumas dan Cat',
      'P-03-02 Peralatan/Suku Cadang/Bahan Peledak, Senjata Api dan Amunisi']],
    ['P-04 Kantor, Pergudangan, Kesehatan dan Rumah Tangga', [
      'P-04-01 Peralatan/Perlengkapan Tulis, Barang Cetakan, Kantor, Pendidikan, Peragaan/Visualisasi, Olah Raga, Kesenian, Pergudangan dan Perlengkapan Pegawai',
      'P-04-02 Peralatan/Suku Cadang/Bahan Pertanian, Perkebunan, Peternakan, Perikanan dan Kehutanan',
      'P-04-03 Peralatan/Suku Cadang Kesehatan, Farmasi dan Obat-obatan',
      'P-04-04 Peralatan, Perlengkapan, Perabotan dan Bahan-bahan Kebutuhan Rumah Tangga']],
  ],
  // shortcut: sample sub bidang for Jasa Lainnya until the KBUP master data is wired
  '(R) JASA LAINNYA': [
    ['R-01 Jasa Pemeliharaan dan Perawatan', [
      'R-01-01 Jasa Pemeliharaan/Perawatan Peralatan Mekanikal dan Elektrikal',
      'R-01-02 Jasa Pemeliharaan/Perawatan Bangunan, Tangki dan Fasilitas',
      'R-01-03 Jasa Kalibrasi dan Pengujian Peralatan']],
    ['R-02 Jasa Umum', [
      'R-02-01 Jasa Kebersihan dan Pertamanan',
      'R-02-02 Jasa Keamanan dan Pengamanan',
      'R-02-03 Jasa Pengecatan dan Pelapisan']],
  ],
};
// Procurement Plan Code: [code, name, year]; all "Tersedia" for now
// shortcut: sample codes from the existing app; replace with the Procurement Plan master data and its real status
const PPC_LIST = [
  ['25000724', 'Modifikasi Jalur Suction Pompa Produk LPG di IT Cilacap', 2025],
  ['25000450', 'Pemasangan fire Sprinkler dan Foam di Filling Shed', 2024],
  ['25000421', 'Pemasangan overfill protection pada Filling Shed', 2024],
  ['25000400', 'Pemasangan Overfill System', 2024],
  ['27000129', 'Pembangunan Dermaga (TUKS) Kap. 7.000 DWT Fuel Terminal Natuna Group Selat Lampa', 2026],
  ['27000135', 'Pembangunan Turap Beton di FT Tembilahan', 2026],
  ['25000418', 'Penambahan Flame Arrester 8 Unit', 2024],
  ['25000398', 'Penambahan LPS 1 unit di FT Kijang', 2024],
  ['26002295', 'PENGADAAN MATERIAL AVIASI REFUELING HOSE COS SULAWESI', 2025],
  ['24009932', 'Peremajaan Safety Sign di Rumah Pompa, Filling Shed, Area Tangki', 2024],
  ['25001619', "'Pekerjaan Pemeliharaan Tangki Timbun No. 07 dan Sistem Pipa & Support PMK di FT Cepu serta Jaringan Pipa Produk di FT Boyolali", 2025],
].map(([code, name, year]) => ({ code, name, year, label: `${code} - ${name} (${year})` }));
// fields filled by the system (Nomor on Buat, Judul, Mekanisme Negosiasi) share this placeholder
const AUTO_PH = 'Dibuat otomatis setelah disimpan';
// KBLI tree (kategori > golongan pokok > golongan > kelompok)
// shortcut: only the part shown in the existing app; branches it showed folded are leaves here. Replace with the master data
const KBLI_TREE = (function tree(xs) { return xs.map(x => typeof x === 'string' ? { t: x } : { t: x[0], c: tree(x[1]) }); })([
  ['PERTANIAN TANAMAN, PETERNAKAN, PERBURUAN DAN KEGIATAN YBDI', [
    'PERTANIAN TANAMAN SEMUSIM', 'PERTANIAN TANAMAN TAHUNAN', 'PERTANIAN TANAMAN HIAS DAN PENGEMBANGBIAKAN TANAMAN',
    ['PETERNAKAN', ['0141 PETERNAKAN SAPI DAN KERBAU', '0142 PETERNAKAN KUDA DAN SEJENISNYA', '0143 PETERNAKAN UNTA DAN SEJENISNYA', '0144 PETERNAKAN DOMBA DAN KAMBING', '0145 PETERNAKAN BABI', '0146 PETERNAKAN UNGGAS', '0149 PETERNAKAN LAINNYA']],
    'JASA PENUNJANG PERTANIAN DAN PASCA PANEN', 'PERBURUAN, PENANGKAPAN DAN PENANGKARAN TUMBUHAN/ SATWA LIAR']],
  ['PENGELOLAAN KEHUTANAN DAN PENEBANGAN', [
    ['PENGELOLAAN HUTAN', [
      ['0211 PEMANFAATAN HUTAN TANAMAN', ['02111 PEMANFAATAN KAYU HUTAN TANAMAN PADA HUTAN PRODUKSI', '02112 PEMANFAATAN KAYU HUTAN TANAMAN HASIL REHABILITASI PADA HUTAN PRODUKSI', '02113 PEMANFAATAN KAYU HUTAN TANAMAN RAKYAT', '02119 PEMANFAATAN KAYU HUTAN TANAMAN LAINNYA']],
      '0212 PEMANFAATAN HUTAN ALAM', '0213 PEMANFAATAN HASIL HUTAN BUKAN KAYU', '0214 PENGUSAHAAN PERBENIHAN TANAMAN KEHUTANAN']],
    'PEMANENAN DAN PEMUNGUTAN KAYU', 'PEMUNGUTAN HASIL HUTAN BUKAN KAYU', 'JASA PENUNJANG KEHUTANAN']],
  ['PERIKANAN', [
    ['PERIKANAN TANGKAP', ['0311 PENANGKAPAN IKAN DI LAUT', '0312 PENANGKAPAN IKAN DI PERAIRAN DARAT', '0313 JASA PENANGKAPAN IKAN DI LAUT', '0314 JASA PENANGKAPAN IKAN DI PERAIRAN DARAT', '0315 PENANGKAPAN/PENGAMBILAN JENIS IKAN YANG DILINDUNGI DAN/ATAU TERMASUK DALAM APPENDIKS CITES']]]],
  // shortcut: a few KBLI 2020 classes for the sample pengadaan (sample-pengadaan.js), until the KBLI master data is wired
  ['PERDAGANGAN BESAR DAN ECERAN; REPARASI DAN PERAWATAN MOBIL DAN SEPEDA MOTOR', [
    ['PERDAGANGAN BESAR, BUKAN MOBIL DAN SEPEDA MOTOR', ['46100 PERDAGANGAN BESAR ATAS DASAR BALAS JASA (FEE) ATAU KONTRAK', '46599 PERDAGANGAN BESAR MESIN, PERALATAN DAN PERLENGKAPAN LAINNYA']]]],
  ['INDUSTRI PENGOLAHAN', [
    ['REPARASI DAN PEMASANGAN MESIN DAN PERALATAN', ['33121 REPARASI MESIN UNTUK KEPERLUAN UMUM', '33200 INSTALASI/PEMASANGAN MESIN DAN PERALATAN INDUSTRI']]]],
  ['AKTIVITAS PENYEWAAN, KETENAGAKERJAAN, AGEN PERJALANAN DAN PENUNJANG USAHA LAINNYA', [
    ['AKTIVITAS PENYEDIA JASA UNTUK GEDUNG DAN PERTAMANAN', ['81210 AKTIVITAS KEBERSIHAN UMUM BANGUNAN', '81290 AKTIVITAS KEBERSIHAN BANGUNAN DAN INDUSTRI LAINNYA']]]],
]);
const DP_SECTIONS = [
  { title: 'Informasi Umum', fields: [
    { k: 'nomor', l: 'Nomor', t: 'text', req: 1, dis: 1, ph: AUTO_PH },
    { k: 'createBy', l: 'Dibuat Oleh', t: 'text', req: 1, dis: 1 },
    { k: 'judul', l: 'Judul Pengadaan', t: 'text', req: 1, dis: 1, ph: AUTO_PH },
    { k: 'fungsi', l: 'Fungsi Pengadaan yang dituju (Purchasing Group)', t: 'text', req: 1, suggest: PURCHASING_GROUPS, ph: 'Cari fungsi pengadaan yang dituju' },
    { k: 'kondisi', l: 'Kondisi Pengadaan', t: 'dd', req: 1, o: ['Normal', 'Emergency'], tip: 'Emergency (Keadaan Darurat) adalah keadaan yang apabila tidak diambil tindakan dapat mengakibatkan kerugian yang lebih besar bagi PT Pertamina Patra Niaga, mengganggu kelangsungan operasi PT Pertamina Patra Niaga, serta membahayakan keselamatan jiwa manusia atau kelestarian lingkungan hidup.' },
    { k: 'kategori', l: 'Kategori', t: 'dd', req: 1, o: ['Pengadaan Gabungan Barang & Jasa', 'Pengadaan Jasa', 'Pengadaan Barang'] },
    { k: 'jenis', l: 'Jenis', t: 'text', req: 1, tip: 'Merupakan komoditi barang/jasa yang akan dibeli. Contoh: Pompa Pemadam, Pengangkutan BBM, Tenaga Administrasi Fungsi Procurement.' },
    { k: 'lokasi', l: 'Lokasi', t: 'text', req: 1 },
  ] },
  { title: 'Klasifikasi & Pembiayaan', fields: [
    { k: 'prioritas', l: 'Kategori Prioritas', t: 'dd', o: ['Normal', 'Prioritas', 'Strategis'], tipTable: PRIORITAS_TIP },
    { k: 'sece', l: 'Sub Kategori SECE', t: 'dd', o: ['Non SECE', 'SECE Emergency', 'SECE Normal'] },
    { k: 'pembiayaan', l: 'Jenis Pembiayaan', t: 'dd', req: 1, o: ['Operasional (termasuk ABO khusus)', 'Investasi'] },
    { k: 'pr', l: 'Purchase Requisition', t: 'text', req: 1, tip: 'Sesuai kondisi tertentu dapat digantikan dengan persetujuan FID dan justifikasi dari pejabat.' },
    { k: 'rutinitas', l: 'Rutinitas Pengadaan', t: 'dd', req: 1, o: ['Rutin', 'Non Rutin'] },
    { k: 'gtc', l: 'General Term & Condition GTC / OCLC', t: 'dd', req: 1, o: ['Jasa EPC', 'Jasa Konstruksi Non EPC', 'Jasa Konsultan', 'Jasa Pembuatan Sistem-Design-Software dan Aplikasi', 'Jasa Pemeliharaan', 'Jasa Sewa Fasilitas dan Alat', 'Jasa Tenaga Alih Daya', 'Jasa Umum', 'Tanpa Menggunakan OCLC'] },
  ] },
  { title: 'Ketentuan Pemilihan Penyedia', fields: [
    { k: 'statusPeserta', l: 'Syarat Status Peserta Pemilihan', t: 'dd', req: 1, o: ['Tunggal', 'Konsorsium', 'Tunggal & Konsorsium'], tip: 'Jika dipilih hanya tunggal saja atau hanya konsorsium saja, silahkan menuliskan keterangan alasan pemilihan.' },
    { k: 'jenisKontrak', l: 'Jenis Kontrak', t: 'dd', req: 1, o: ['Gabungan Harga Satuan dan Lumpsum', 'Harga Lumpsum', 'Harga Satuan', 'Harga Satuan (setiap item tidak saling terkait)', 'Harga Satuan (setiap item tidak saling terkait, untuk kebutuhan security of supply)'] },
    { k: 'pemenang', l: 'Jumlah Pemenang', t: 'dd', req: 1, o: ['Single Winner', 'Multi Winner'] },
    { k: 'csms', l: 'CSMS', t: 'dd', req: 1, o: ['Tidak Mensyaratkan CSMS', 'Low Risk', 'Medium Risk', 'High Risk'] },
    { k: 'metode', l: 'Metode Pengadaan', t: 'dd', req: 1, o: ['Sinergi Pertamina Group', 'Tender', 'Pengadaan Langsung'] },
    { k: 'mekanismePemilihan', l: 'Mekanisme Pemilihan Penyedia', t: 'dd', req: 1, o: ['Buyer Purchase'] },
    { k: 'kualifikasi', l: 'Penilaian Kualifikasi', t: 'dd', req: 1, o: ['Diperlukan Kualifikasi Umum dan Khusus', 'Tidak Diperlukan Kualifikasi Khusus dan Umum', 'Diperlukan Kualifikasi Umum Saja', 'Diperlukan Kualifikasi Khusus Saja'] },
    { k: 'kualifikasiKhusus', l: 'Evaluasi Penilaian Kualifikasi Khusus', t: 'dd', o: YA_TIDAK },
    { k: 'mekanismeKualifikasi', l: 'Mekanisme Penilaian Kualifikasi', t: 'dd', req: 1, o: ['Pra-kualifikasi', 'Mid-Kualifikasi', 'Pra-kualifikasi & Mid-Kualifikasi'] },
    { k: 'penyampaian', l: 'Ketentuan Penyampaian Dokumen Penawaran', t: 'dd', req: 1, o: ['1 Tahap 1 Sampul', '1 Tahap 2 Sampul', '2 Tahap 2 Sampul'] },
    { k: 'negosiasi', l: 'Mekanisme Negosiasi', t: 'text', req: 1, dis: 1, ph: AUTO_PH },
    { k: 'opsi', l: 'Mekanisme Opsi', t: 'dd', o: ['Tanpa Opsi', 'Dengan Opsi'] },
    { k: 'eksepsi', l: 'Eksepsi Rancangan Kontrak', t: 'dd', req: 1, o: ['Diperbolehkan', 'Tidak Diperbolehkan'] },
    { k: 'peringkat', l: 'Ketentuan Peringkat Peserta', t: 'dd', req: 1, o: ['Komersial Terbaik', 'HEA Terbaik', 'Score terbaik kombinasi teknis dan komersial', 'Score TCO (Total Cost Ownership)/LCC (Life Cycle Costing) Terbaik', 'Score terbaik kombinasi teknis dan HEA', 'Teknis Terbaik'] },
  ] },
  { title: 'Evaluasi', fields: [
    { k: 'evalTeknis', l: 'Evaluasi Teknis', t: 'dd', link: 1, req: 1, o: ['Scoring', 'Non Scoring'], tip: 'Isi scoring mulai dari 0 - 100.' },
    { k: 'passingGrade', l: 'Passing Grade', t: 'num', ph: '0', tip: 'Minimal pengisian scoring yaitu 75 dari 100.' },
    { k: 'bobotTeknis', l: 'Bobot Teknis (%)', t: 'num', dis: 1, tip: 'Bobot Teknis + Bobot Harga = 100 %.', tipList: ['Bobot penawaran teknis: Isi angka. minimal ditetapkan 60%.', 'Bobot penawaran harga: Isi angka. minimal ditetapkan 40%.'] },
    { k: 'bobotHarga', l: 'Bobot Harga (%)', t: 'num', dis: 1 },
    { k: 'evalHsse', l: 'Evaluasi HSSE Plan', t: 'dd', link: 1, req: 1, o: ['Tidak Dipersyaratkan', 'Dipersyaratkan'] },
    { k: 'passingHsse', l: 'Passing Grade Evaluasi HSSE Plan', t: 'num', dis: 1, tip: 'Minimal 80 dari 100 (Dipersyaratkan).' },
    { k: 'evalTkdn', l: 'Evaluasi TKDN', t: 'dd', o: ['Dipersyaratkan TKDN dan Diperhitungkan Preferensi', 'Dipersyaratkan TKDN dan namun tidak Diperhitungkan Preferensi', 'Tidak Dipersyaratkan'] },
    { k: 'minTkdn', l: 'Syarat Minimal TKDN', t: 'num', dis: 1, tip: 'Persentase Tingkat Komponen Dalam Negeri minimal.' },
    { k: 'evalKomersial', l: 'Tata Cara Evaluasi Komersial', t: 'dd', req: 1, o: ['Item harga satuan dan item harga lumpsum dievaluasi secara Total', 'Dievaluasi secara Total', 'Dievaluasi secara Itemize'] },
  ] },
  { title: 'Jaminan', fields: [
    { k: 'jPelaksanaan', l: 'Jaminan Pelaksanaan', t: 'dd', req: 1, o: SYARAT },
    { k: 'jUangMuka', l: 'Jaminan Uang Muka', t: 'dd', req: 1, o: SYARAT },
    { k: 'jPemeliharaan', l: 'Jaminan Pemeliharaan', t: 'dd', req: 1, o: SYARAT },
    { k: 'jTkdn', l: 'Jaminan TKDN', t: 'dd', req: 1, o: SYARAT },
  ] },
  { title: 'Nilai Pengadaan', fields: [
    { k: 'mataUang', l: 'Mata Uang', t: 'dd', link: 1, req: 1, o: ['Rp (Rupiah)', '$ (Dollar)'] },
    { k: 'pagu', l: 'Nilai Pagu', t: 'money', cur: 'mataUang' },
    { k: 'primeCost', l: 'Nilai Prime Cost', t: 'num', ph: '0', req: 1, tipWide: 1,
      tip: 'Pada prinsipnya HPS/OE bersifat terbuka dan disampaikan saat Pengumuman/Undangan Pemilihan Penyedia kepada Peserta sehingga dapat diketahui oleh Peserta yang memenuhi persyaratan. Hal ini dikecualikan untuk beberapa kondisi yang tidak dimungkinkan dilakukan mekanisme sebagaimana tersebut di atas, antara lain:',
      tipList: [
        ['Pengadaan dengan mekanisme penyampaian penawaran 2 tahap', 'Pada saat penyampaian Undangan/Pengumuman hanya akan diinformasikan nilai pagu anggaran (estimasi nilai pengadaan). Sedangkan nilai HPS/OE akan diinformasikan pada saat pengumuman hasil evaluasi sampul I atau dicantumkan pada dokumen IKPP tahap II. Informasi HPS/OE hanya disampaikan kepada Peserta yang lulus evaluasi tahap I.'],
        ['Pengadaan Kontrak Payung dengan skema TOA/TFC', 'Informasi HPS/OE disampaikan sebelum Pelaksana Kontrak menyampaikan penawaran komersial, yaitu saat penerbitan Release Order (RO) atau mekanisme lain sebagaimana diatur di Kontrak Payung.'],
        'Pelaksanaan Kontrak Payung dimana pada Kontrak belum diatur ketentuan harga sehingga informasi HPS/OE disampaikan saat penerbitan Release Order (RO) atau mekanisme lain sebagaimana diatur di Kontrak Payung.',
        ['Pelaksanaan Pemilihan Barang/Jasa dengan metode Penunjukan Langsung kepada sole source', 'Tidak perlu diumumkan HPS/OE karena Peserta akan menyampaikan factory quotation price.'],
        'Pengadaan e-Purchasing melalui e-marketplace.',
        'Pengadaan Direct Purchase (User Purchase dan Buyer Purchase).',
        'Pengadaan Swakelola (dilaksanakan sendiri atau dilaksanakan oleh Pelaksana Kontrak Swakelola).',
        'Pengadaan dalam kondisi darurat (emergency).',
      ] },
    { k: 'keuntungan', l: 'Keuntungan dan Resiko (%)', t: 'num', ph: '0' },
    { k: 'atCost', l: 'Biaya At Cost Lain (Tanpa Keuntungan Risiko)', t: 'num' },
    { k: 'total', l: 'Pembulatan', t: 'sum', tip: 'Prime Cost + Keuntungan dan Resiko (%) + Biaya At Cost lain' },
  ] },
  { title: 'Kualifikasi Usaha', fields: [
    { k: 'syaratKbup', l: 'Syarat Kode Bidang Usaha Pertamina (KBUP)', t: 'dd', link: 1, req: 1, o: ['(P) PENGADAAN BARANG', '(Q) JASA KONSULTASI PERENCANAAN / PENGAWASAN KONSTRUKSI', '(Q) JASA PELAKSANA KONSTRUKSI', '(R) JASA LAINNYA', '(S) JASA KONSULTANSI NON-KONSTRUKSI'] },
    { k: 'kategoriHps', l: 'Kategori Nilai HPS/OE', t: 'text', dis: 1, ph: AUTO_PH },
    { k: 'kbup', l: 'Detail Kode Bidang Usaha Pertamina (KBUP)', t: 'tree', req: 1, full: 1, dep: 'syaratKbup', btn: 'Pilih Sub Bidang', none: 'Belum ada sub bidang dipilih',
      tree: s => ({ title: 'Pilih Sub Bidang', sub: s, nodes: (KBUP_TREE[s] || []).map(([t, c]) => ({ t, c: c.map(t => ({ t })) })) }) },
    { k: 'kbli', l: 'Klasifikasi Baku Lapangan Usaha Indonesia (KBLI)', t: 'dd', link: 1, dep: 'syaratKbup', o: SYARAT },
    { k: 'kbliDetail', l: 'Detail Klasifikasi Baku Lapangan Usaha Indonesia (KBLI)', t: 'tree', full: 1, dep: 'syaratKbup', btn: 'Pilih KBLI', none: 'Belum ada KBLI dipilih',
      tree: () => ({ title: 'Pilih KBLI', sub: 'Klasifikasi Baku Lapangan Usaha Indonesia', nodes: KBLI_TREE, open: 1 }) },
    { k: 'golongan', l: 'Golongan Usaha', t: 'ddcheck', req: 1, full: 1, o: ['Besar (B)', 'Kecil (K)', 'Menengah (M)', 'Perseorangan', 'Tanpa Batasan'] },
    { k: 'ppc', l: 'Procurement Plan Code', t: 'lookup', req: 1, full: 1, o: PPC_LIST.map(p => p.label), tip: 'Kode rencana pengadaan dari Procurement Plan tahun berjalan.' },
  ] },
  { title: 'Persyaratan & Korespondensi', fields: [
    { k: 'alamat', l: 'Alamat Korespondensi', t: 'address', req: 1, full: 1 },
    { k: 'persyaratan', l: 'Persyaratan Penyedia Barang/Jasa', t: 'checks', req: 1, full: 1, o: ['Nomor Induk Berusaha (NIB)', 'NPWP', 'Akta Pendirian dan Perubahan', 'Laporan Keuangan', 'Sertifikat CSMS', 'Pakta Integritas', 'Pengalaman Pekerjaan Sejenis'], tip: 'Dokumen yang wajib dilampirkan penyedia saat pendaftaran.' },
    { k: 'direksi', l: 'Direksi Pekerjaan (Jabatan)', t: 'text', full: 1 },
    { k: 'gambaran', l: 'Redaksional Gambaran Umum Terkait Rencana Pengadaan yang akan disampaikan dalam undangan/ pengumuman kepada Peserta Pemilihan', t: 'area', req: 1, full: 1, rows: 4, tip: 'Untuk disampaikan dalam pengumuman tender terbuka atau tender terbatas dengan tahapan penilaian kualifikasi khusus' },
  ] },
];

// Same fields for Buat and an existing item: Nomor is assigned on save, Purchasing Group is a search field (suggest)
function detailPekerjaan(el, values = {}, { onChange = () => {} } = {}) {
  const e = K.esc, id = k => 'dp_' + k;
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-line bg-field text-soft hover:bg-hover shrink-0 disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const info = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
  const pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  const xs = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  // kit tooltip (section.html): info icon, text on hover/focus
  // tooltip body: text, or a table (wider tooltip) for tipTable
  const tipBody = f => f.tipTable ? `<table class="w-full table-fixed text-[12px] leading-[18px]"><colgroup><col class="w-9"><col class="w-[26%]"><col><col></colgroup><thead><tr class="text-mute">${f.tipTable.head.map(h => `<th class="px-2 pb-1.5 text-left align-bottom font-medium">${e(h)}</th>`).join('')}</tr></thead><tbody class="divide-y divide-line">${f.tipTable.rows.map((r, n) => `<tr><td class="px-2 py-1.5 align-top tabular-nums">${n + 1}</td>${r.map(c => `<td class="px-2 py-1.5 align-top whitespace-pre-line text-fg">${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : e(f.tip) + (f.tipList ? `<ul class="mt-1 list-disc pl-4 space-y-0.5">${f.tipList.map(x => Array.isArray(x) ? `<li><span class="text-fg">${e(x[0])}</span><span class="block">${e(x[1])}</span></li>` : `<li>${e(x)}</li>`).join('')}</ul>` : '');
  const tip = f => f.tip || f.tipTable ? `<span class="relative group inline-flex"><button type="button" class="grid place-items-center w-5 h-5 rounded text-mute hover:text-fg" aria-label="Informasi ${e(f.l)}" aria-describedby="${id(f.k)}Tip">${info}</button><span id="${id(f.k)}Tip" role="tooltip" class="hidden group-hover:block group-focus-within:block absolute left-0 top-full mt-1.5 z-20 ${f.tipTable ? 'w-[min(680px,calc(100vw-2rem))]' : f.tipWide ? 'w-[min(480px,calc(100vw-2rem))] max-h-[60vh] overflow-y-auto' : 'w-64 sm:w-80'} kit-tip rounded-lg bg-zinc-900 p-3 text-[12.5px] font-normal leading-5 text-white/85 shadow-lg"><span class="block mb-1 font-medium text-fg">Informasi</span>${tipBody(f)}</span></span>` : '';
  // a dropdown with only 2 options is shown as radio buttons; link: the field right after it depends on it
  const onCreate = f => { return f.t === 'dd' && f.o.length === 2 ? { ...f, t: 'radio' } : f; };
  // radios go last in their section, except a linked one, which stays next to the field it controls
  const order = s => { const fs = s.fields.map(onCreate), last = f => f.t === 'radio' && !f.link; return [...fs.filter(f => !last(f)), ...fs.filter(last)]; };
  // fields nobody can fill (disabled, read-only, Nomor on Buat) are not mandatory for the user, so no asterisk
  const locked = f => f.dis;
  const label = (f, forId) => `<div class="flex items-center gap-1 mb-1.5 text-[12.5px] text-fg"><${forId ? `label for="${forId}"` : 'span'}>${e(f.l)}${f.req && !locked(f) ? '<span data-req class="text-red-500" aria-hidden="true"> *</span>' : ''}</${forId ? 'label' : 'span'}>${tip(f)}</div>`;
  const dd = (f, extra = '') => `<button id="${id(f.k)}" type="button" data-placeholder="${f.dis ? '-' : 'Pilih ' + e(f.l.toLowerCase())}" class="ddb w-full !h-9 min-w-0 ${extra}" ${f.dis ? 'disabled' : ''}></button>`;
  // search field with a suggestion list (suggest()): search icon left, chevrons right
  const combo = (i, ph) => `<div class="relative"><input id="${i}" role="combobox" aria-expanded="false" aria-controls="${i}List" aria-autocomplete="list" autocomplete="off" placeholder="${ph}" class="${input} !pl-9 pr-8"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-mute pointer-events-none" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-mute pointer-events-none" aria-hidden="true"><path d="m7 15 5 5 5-5M7 9l5-5 5 5"/></svg><div id="${i}List" role="listbox" class="hidden absolute z-30 left-0 right-0 top-full mt-1 max-h-64 overflow-y-auto p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]"></div></div>`;
  const control = f => {
    const i = id(f.k), dis = f.dis ? 'disabled' : '';
    switch (f.t) {
      case 'text':
        if (f.suggest) return combo(i, e(f.ph));
        return `<input id="${i}" ${f.ph ? `placeholder="${e(f.ph)}"` : ''} ${dis} class="${input}">`;
      case 'num': return `<input id="${i}" inputmode="decimal" ${f.ph ? `placeholder="${e(f.ph)}"` : ''} ${dis} class="${input} tabular-nums">`;
      // money: amount in the currency picked in f.cur; disabled until one is picked
      case 'money': return `<div class="relative"><span id="${i}Cur" class="absolute left-3 top-1/2 -translate-y-1/2 text-mute pointer-events-none"></span><input id="${i}" inputmode="numeric" placeholder="0" class="${input} !pl-10 tabular-nums"></div>`;
      // address: free text, or picked from the address list (popup table)
      case 'address': return `<div class="flex gap-2 items-start"><button id="${i}Pick" type="button" class="${btn2}">${pin}Pilih Alamat</button><textarea id="${i}" rows="3" placeholder="Ketik alamat atau pilih dari daftar" class="flex-1 min-w-0 w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea></div>`;
      case 'area': return `<textarea id="${i}" rows="${f.rows || 2}" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea>`;
      case 'dd': return dd(f);
      case 'sum': return `<div class="flex flex-wrap gap-2"><button id="${i}Round" type="button" data-placeholder="Pembulatan" class="ddb !h-9 !min-w-[8rem]" aria-label="Pembulatan"></button><input id="${i}" disabled class="${input} !w-auto flex-1 min-w-[7rem] tabular-nums" aria-label="Hasil pembulatan"></div>`;
      // tree: chosen items as chips; the button opens the tree popup (treePicker) built from f.tree(value of f.dep)
      case 'tree': return `<div class="flex gap-2 items-start"><button id="${i}Pick" type="button" class="${btn2}">${plus}${e(f.btn)}</button><div id="${i}" data-box class="flex-1 min-w-0 flex flex-wrap items-center gap-1.5 min-h-9 px-2 py-1.5 rounded-lg border border-line bg-field"></div></div>`;
      case 'tags': return `<div class="flex gap-2 items-start"><div id="${i}" class="flex-1 min-w-0"></div><button id="${i}Add" type="button" class="${btn2}">${plus}Tambah</button></div>`;
      // ddcheck: the dropdown in the left column; the Mengecualikan toggle and the excluded-value dropdown in the right one
      case 'ddcheck': return `<div class="grid gap-x-4 gap-y-2 sm:grid-cols-2">${dd(f)}<div class="flex flex-wrap items-center gap-x-3 gap-y-2"><span class="flex items-center gap-2 shrink-0"><button id="${i}Ex" type="button" class="tog off" role="switch" aria-checked="false" aria-labelledby="${i}ExL"></button><label id="${i}ExL" for="${i}Ex" class="cursor-pointer">Mengecualikan</label></span><button id="${i}Kec" type="button" data-placeholder="Pilih yang dikecualikan" aria-label="${e(f.l)} yang dikecualikan" class="ddb flex-1 basis-32 !h-9 min-w-0" disabled></button></div></div>`;
      case 'lookup': return combo(i, 'Cari kode atau nama rencana pengadaan') + `<p id="${i}Ok" role="status" class="hidden mt-1.5 flex items-center gap-1.5 text-[12.5px] text-emerald-600 dark:text-emerald-400"><svg viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4 shrink-0" aria-hidden="true"><path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.7 7.7a1 1 0 0 0-1.4-1.4L11 12.6l-2.3-2.3a1 1 0 0 0-1.4 1.4l3 3a1 1 0 0 0 1.4 0l5-5Z" clip-rule="evenodd"/></svg><span>Plan Code <b class="font-semibold"></b> tersedia dan siap digunakan.</span></p>`;
      case 'radio': return `<div id="${i}" role="radiogroup" aria-label="${e(f.l)}" class="flex flex-wrap items-center gap-x-5 gap-y-1.5 min-h-9">${f.o.map(o => `<label class="inline-flex items-start gap-2 min-w-0 ${f.dis ? 'text-mute cursor-not-allowed' : 'cursor-pointer'}"><input type="radio" class="rb mt-[3px]" name="${i}" value="${e(o)}" ${dis}><span class="min-w-0">${e(o)}</span></label>`).join('')}</div>`;
      case 'checks': return `<div id="${i}" role="group" aria-label="${e(f.l)}" class="grid gap-2 sm:grid-cols-2">${f.o.map(o => `<label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" class="cb" value="${e(o)}">${e(o)}</label>`).join('')}</div>`;
    }
  };
  const forId = f => ['text', 'num', 'area', 'address', 'lookup'].includes(f.t) ? id(f.k) : null;
  el.innerHTML = DP_SECTIONS.map((s, si) => `<section class="rounded-lg border border-line bg-card px-5 py-4" aria-labelledby="dpS${si}">
      <h3 id="dpS${si}" class="mb-3 text-[14px] font-semibold">${e(s.title)}</h3>
      <div class="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">${order(s).map(f => `<div data-f="${f.k}" class="min-w-0${f.full ? ' sm:col-span-2' : ''}">${label(f, forId(f))}${control(f)}<p data-err class="hidden mt-1 text-[12px] text-red-500" role="alert">${f.t === 'dd' || f.t === 'radio' || f.t === 'lookup' || f.t === 'ddcheck' ? 'Pilih' : 'Isi'} ${e(f.l.toLowerCase())}.</p></div>`).join('')}</div>
    </section>`).join('');

  const $ = k => document.getElementById(id(k));
  const fields = DP_SECTIONS.flatMap(order);
  const ctl = {}; // key → { get, set? } for the non-native controls
  let refreshX = () => {};
  const changed = () => { onChange(); refreshX(); };
  const num = v => Number(String(v || '').replace(/\./g, '').replace(',', '.')) || 0;

  fields.forEach(f => {
    const v = values[f.k];
    if (f.t === 'text' || f.t === 'num' || f.t === 'area' || f.t === 'money' || f.t === 'address') { const i = $(f.k); i.value = v ?? ''; i.addEventListener('input', changed); }
    // number fields take digits only, plus one comma for decimals (7,5 %)
    if (f.t === 'num') $(f.k).addEventListener('input', ev => { const i = ev.target, c = i.value.replace(/[^\d,]/g, '').replace(/(,.*?),/g, '$1'); if (c !== i.value) i.value = c; }, true);
    if (f.t === 'dd' || f.t === 'ddcheck') {
      const sel = f.t === 'ddcheck' ? v?.value : v;
      ctl[f.k] = kitDropdown($(f.k), f.o.map(o => [o, o]), { selected: sel ? [sel] : [], onChange: () => { hooks[f.k]?.(); changed(); } });
    }
    if (f.t === 'radio') {
      const rs = [...$(f.k).querySelectorAll('input')];
      ctl[f.k] = { get: () => rs.filter(r => r.checked).map(r => r.value), set: v => rs.forEach(r => { r.checked = v.includes(r.value); }) };
      ctl[f.k].set(v ? [v] : []);
      $(f.k).addEventListener('change', () => { hooks[f.k]?.(); changed(); });
    }
    if (f.t === 'ddcheck') { // kit toggle (.tog): on enables the second dropdown (what is excluded); off empties it
      const t = $(f.k + 'Ex'), kec = $(f.k + 'Kec');
      ctl[f.k + 'Kec'] = kitDropdown(kec, f.o.map(o => [o, o]), { selected: v?.except ? [v.except] : [], onChange: changed });
      const sync = () => { const on = t.getAttribute('aria-checked') === 'true'; kec.disabled = !on; if (!on) ctl[f.k + 'Kec'].set([]); };
      t.setAttribute('aria-checked', !!v?.exclude); t.classList.toggle('off', !v?.exclude); sync();
      t.addEventListener('change', () => { sync(); changed(); });
    }
    if (f.t === 'lookup') { // Procurement Plan Code: search list with status badges; a picked code shows the green "tersedia" note
      const i = $(f.k), ok = $(f.k + 'Ok');
      const note = () => { const p = PPC_LIST.find(x => x.label === i.value); ok.classList.toggle('hidden', !p); if (p) ok.querySelector('b').textContent = p.code; };
      i.value = v ?? '';
      i.addEventListener('input', () => { note(); changed(); });
      note();
      suggest(i, $(f.k + 'List'), f.o, { html: o => { const p = PPC_LIST.find(x => x.label === o); return `${kitBadge('TERSEDIA', { color: 'success', variant: 'secondary', shape: 'square' })}<span data-t class="min-w-0"><b class="font-semibold text-fg">${e(p.code)}</b> - ${e(p.name)} (${p.year})</span>`; } });
    }
    if (f.t === 'tags') {
      ctl[f.k] = kitTagSelect($(f.k), f.o.map(o => [o, o]), { selected: v || [], placeholder: 'Pilih KBUP', label: f.l, onChange: changed });
      $(f.k + 'Add').addEventListener('click', () => $(f.k).querySelector('[data-q]').focus()); // opens the list to add one more
    }
    if (f.t === 'tree') {
      let sel = [...(v || [])];
      const box = $(f.k);
      const paint = () => {
        const off = $(f.k + 'Pick').disabled;
        box.innerHTML = sel.length ? (off ? '' : `<button type="button" data-clear class="self-start grid place-items-center shrink-0 w-5 h-6 rounded text-fg hover:bg-hover" aria-label="Hapus semua pilihan ${e(f.l)}" title="Hapus semua">${xs.replace('w-3 h-3', 'w-3.5 h-3.5')}</button>`) + '<div class="flex flex-1 min-w-0 flex-wrap gap-1.5">' + sel.map((x, n) => `<span class="inline-flex items-center gap-1 max-w-full h-6 pl-2 pr-1 rounded-md border border-line2 text-[12.5px] text-fg" title="${e(x)}"><span class="truncate">${e(x)}</span>${off ? '' : `<button type="button" data-rm="${n}" class="grid place-items-center shrink-0 w-4 h-4 rounded text-red-500 hover:bg-red-500/10" aria-label="Hapus ${e(x)}">${xs}</button>`}</span>`).join('') + '</div>'
          : `<span class="px-1 text-mute">${off ? 'Pilih syarat KBUP terlebih dahulu' : e(f.none)}</span>`;
      };
      ctl[f.k] = { get: () => sel, set: x => { sel = [...x]; paint(); }, paint };
      box.addEventListener('click', ev => {
        const b = ev.target.closest('[data-rm]');
        if (b) { sel.splice(+b.dataset.rm, 1); paint(); changed(); }
        if (ev.target.closest('[data-clear]')) { sel = []; paint(); changed(); }
      });
      $(f.k + 'Pick').addEventListener('click', () => treePicker(f.tree(ctl[f.dep].get()[0]), sel, x => { sel = x; paint(); changed(); validateOne(box.closest('[data-f]')); }));
    }
    if (f.t === 'address') $(f.k + 'Pick').addEventListener('click', () => alamatPicker(a => { const i = $(f.k); i.value = a; i.dispatchEvent(new Event('input', { bubbles: true })); i.focus(); }));
    if (f.t === 'checks') {
      $(f.k).querySelectorAll('input').forEach(c => { c.checked = (v || []).includes(c.value); });
      $(f.k).addEventListener('change', changed);
    }
  });

  // Prime Cost + Keuntungan dan Resiko (%) + Biaya At Cost Lain, then rounding
  const ROUND = ['0', '1000', '10000', '100000', '1000000'].map(v => [v, (+v).toLocaleString('en-US')]);
  const round = kitDropdown($('total' + 'Round'), ROUND, { selected: [values.total?.round || '0'], onChange: () => { sum(); changed(); } });
  const sum = () => {
    const raw = num($('primeCost').value) * (1 + num($('keuntungan').value) / 100) + num($('atCost').value), step = +round.get()[0];
    $('total').value = raw ? kitFmt(step ? Math.round(raw / step) * step : Math.round(raw)) : '';
  };
  ['primeCost', 'keuntungan', 'atCost'].forEach(k => $(k).addEventListener('input', sum));
  sum();
  // Non Scoring has no passing grade
  function passing() { const i = $('passingGrade'), off = ctl.evalTeknis.get()[0] === 'Non Scoring'; i.disabled = off; if (off) i.value = ''; }
  passing();
  // Judul Pengadaan = Kategori + Jenis + "di" Lokasi, e.g. "Pengadaan Barang Testing Baru di FT Waingapu"
  const judul = () => { const l = $('lokasi').value.trim(); $('judul').value = [ctl.kategori.get()[0], $('jenis').value.trim(), l && `di ${l}`].filter(Boolean).join(' '); };
  ['jenis', 'lokasi'].forEach(k => $(k).addEventListener('input', judul));
  if (!values.judul) judul(); // an existing item keeps its saved title until one of the parts changes
  // money fields: symbol from their currency dropdown ("Rp (Rupiah)" → Rp), thousands dots while typing
  // shortcut: whole numbers only, add decimals if USD amounts need cents
  const money = fields.filter(f => f.t === 'money');
  const currency = () => money.forEach(f => { const c = ctl[f.cur].get()[0], i = $(f.k); $(f.k + 'Cur').textContent = c ? c.split(' ')[0] : ''; i.disabled = !c; i.placeholder = c ? '0' : 'Pilih mata uang terlebih dahulu'; i.classList.toggle('!pl-10', !!c); });
  money.forEach(f => $(f.k).addEventListener('input', ev => { const d = ev.target.value.replace(/\D/g, ''); ev.target.value = d ? kitFmt(+d) : ''; }));
  currency();
  // fields that depend on another (dep): disabled, without asterisk, until that one has a value
  const depFields = fields.filter(f => f.dep);
  const deps = () => depFields.forEach(f => {
    const off = !ctl[f.dep].get()[0], box = el.querySelector(`[data-f="${f.k}"]`);
    box.querySelectorAll('input, button').forEach(n => { if (!n.closest('.group')) n.disabled = off; }); // .group = tooltip icon, stays usable
    box.querySelector('[data-req]')?.classList.toggle('hidden', off);
    if (f.t === 'radio') box.querySelectorAll('label').forEach(l => { l.classList.toggle('text-mute', off); l.classList.toggle('cursor-not-allowed', off); l.classList.toggle('cursor-pointer', !off); });
    if (f.t === 'tree') { $(f.k).classList.toggle('!bg-raise', off); ctl[f.k].paint(); }
    if (off) box.querySelector('[data-err]').classList.add('hidden');
  });
  deps();
  // another Syarat KBUP has other sub bidang, so the chosen ones are cleared
  const syaratKbup = () => { ctl.kbup.set([]); deps(); };
  const hooks = { evalTeknis: passing, kategori: judul, syaratKbup, ...Object.fromEntries(money.map(f => [f.cur, currency])) };

  // X inside the right of every filled field that can be edited: empties it (a text field or a dropdown).
  // Shown only while there is a value and the field is enabled; dropdowns and search fields put it left of their chevrons.
  const clears = [];
  fields.forEach(f => {
    const c = $(f.k), dd = f.t === 'dd' || f.t === 'ddcheck', area = c?.tagName === 'TEXTAREA';
    if (!c || f.dis || !(dd || ['text', 'num', 'money', 'area', 'address', 'lookup'].includes(f.t))) return;
    let box = c.parentElement;
    if (!box.classList.contains('relative')) { // wrap the control so the X can sit inside it
      box = document.createElement('div');
      box.className = 'relative' + (c.classList.contains('flex-1') ? ' flex-1 min-w-[10rem]' : ''); // min width: in a wrapping row it would shrink to nothing
      c.replaceWith(box); box.append(c);
    }
    const chev = dd || c.getAttribute('role') === 'combobox';
    c.classList.add(dd ? 'ddb-x' : chev ? '!pr-14' : '!pr-8'); // ddb-x (kit.css): room for the X left of the dropdown chevron
    box.insertAdjacentHTML('beforeend', `<button type="button" aria-label="Hapus isi ${e(f.l)}" title="Hapus isian" class="hidden absolute ${area ? 'top-2' : 'top-1/2 -translate-y-1/2'} ${chev ? 'right-8' : 'right-2'} place-items-center w-5 h-5 rounded text-mute hover:text-fg hover:bg-hover">${xs.replace('w-3 h-3', 'w-3.5 h-3.5')}</button>`);
    const x = box.lastElementChild;
    const has = () => dd ? ctl[f.k].get().length > 0 : !!c.value;
    x.addEventListener('click', () => {
      if (dd) { ctl[f.k].set([]); hooks[f.k]?.(); changed(); } else { c.value = ''; c.dispatchEvent(new Event('input', { bubbles: true })); }
      c.focus();
    });
    clears.push(() => { const on = has() && !c.disabled && !c.readOnly; x.classList.toggle('hidden', !on); x.classList.toggle('grid', on); });
  });
  refreshX = () => clears.forEach(r => r());
  refreshX();

  const get = () => Object.fromEntries(fields.map(f => {
    const i = $(f.k);
    switch (f.t) {
      case 'text': case 'num': case 'area': case 'money': case 'address': case 'lookup': return [f.k, i.value.trim()];
      case 'dd': case 'radio': return [f.k, ctl[f.k].get()[0] || ''];
      case 'ddcheck': return [f.k, { value: ctl[f.k].get()[0] || '', exclude: $(f.k + 'Ex').getAttribute('aria-checked') === 'true', except: ctl[f.k + 'Kec'].get()[0] || '' }];
      case 'tags': case 'tree': return [f.k, ctl[f.k].get()];
      case 'checks': return [f.k, [...i.querySelectorAll('input:checked')].map(x => x.value)];
      case 'sum': return [f.k, { value: i.value, round: round.get()[0] }];
    }
  }));
  const empty = (f, v) => f.t === 'lookup' ? !f.o.includes(v) : f.t === 'ddcheck' ? !v.value || (v.exclude && !v.except) : f.t === 'sum' ? !v.value : Array.isArray(v) ? !v.length : !v;
  // required fields that can be edited must be filled; marks each field and returns the first invalid one (or null)
  const validate = () => {
    const v = get();
    let first = null;
    fields.forEach(f => {
      const c = $(f.k), locked = f.dis || c?.disabled || (c?.readOnly && c.tagName === 'INPUT') || (f.dep && !ctl[f.dep].get()[0]); // fields nobody can fill are not checked
      const bad = !!(f.req && !locked && empty(f, v[f.k]));
      const box = el.querySelector(`[data-f="${f.k}"]`);
      box.querySelector('[data-err]').classList.toggle('hidden', !bad);
      const target = f.t === 'tags' || f.t === 'tree' ? box.querySelector('[data-box]') : f.t === 'checks' || f.t === 'radio' ? null : $(f.k);
      target?.classList.toggle('!border-red-500', bad);
      if (bad && !first) first = box;
    });
    return first;
  };
  // tooltips: keep inside the screen (fields in the right column would spill off the edge); flip above when there's more room there
  const placeTip = ev => {
    const g = ev.target.closest?.('.group'), t = g?.querySelector('[role=tooltip]'); if (!t) return;
    const r = g.getBoundingClientRect(), below = innerHeight - r.bottom - 14, above = r.top - 14, up = t.offsetHeight > below && above > below;
    Object.assign(t.style, { position: 'fixed', margin: 0, maxHeight: Math.max(up ? above : below, 120) + 'px', overflowY: 'auto', left: Math.max(8, Math.min(r.left, innerWidth - t.offsetWidth - 8)) + 'px' });
    t.style.top = (up ? r.top - 6 - t.offsetHeight : r.bottom + 6) + 'px';
  };
  el.addEventListener('mouseover', placeTip);
  el.addEventListener('focusin', placeTip);
  // fixing a field clears its error
  el.addEventListener('input', ev => ev.target.closest('[data-f]')?.querySelector('[data-err]:not(.hidden)') && validateOne(ev.target.closest('[data-f]')));
  el.addEventListener('click', ev => setTimeout(() => { const b = ev.target.closest('[data-f]'); if (b?.querySelector('[data-err]:not(.hidden)')) validateOne(b); }));
  const validateOne = box => {
    const f = fields.find(x => x.k === box.dataset.f), v = get()[f.k];
    if (empty(f, v)) return;
    box.querySelector('[data-err]').classList.add('hidden');
    box.querySelectorAll('.\\!border-red-500').forEach(n => n.classList.remove('!border-red-500'));
  };
  fields.filter(f => f.suggest).forEach(f => suggest($(f.k), $(f.k + 'List'), f.suggest));
  return { get, validate };
}

// Single-pick suggest field in the kit dropdown style (same menu and option look as kitDropdown):
// type to filter (matches highlighted), ↑/↓ to move, Enter to pick, Esc to close; the value stays editable text.
function suggest(inp, list, opts, { html } = {}) {
  let act = -1;
  const shown = () => { const q = inp.value.trim().toLowerCase(); return opts.filter(o => o.toLowerCase().includes(q)); };
  const render = () => {
    const v = shown(), q = inp.value.trim().toLowerCase();
    act = Math.min(act, v.length - 1);
    list.innerHTML = v.length ? v.map((o, i) => `<button type="button" role="option" id="${list.id}${i}" tabindex="-1" aria-selected="${o === inp.value}" data-v="${K.esc(o)}" class="w-full flex gap-2 px-2 rounded-lg text-left hover:bg-hover ${html ? 'items-start py-1.5 leading-5' : 'items-center h-7'} ${i === act ? 'bg-hover' : ''} ${o === inp.value ? 'text-accent font-medium' : 'text-soft hover:text-fg'}">${html ? html(o) : `<span data-t class="truncate">${K.esc(o)}</span>`}</button>`).join('')
      : '<p class="px-2 py-1.5 text-mute">Tidak ada yang cocok.</p>';
    if (q) list.querySelectorAll('[data-v] [data-t]').forEach(sp => kitMark(sp, q));
    act >= 0 ? inp.setAttribute('aria-activedescendant', `${list.id}${act}`) : inp.removeAttribute('aria-activedescendant');
    list.querySelector('.bg-hover')?.scrollIntoView({ block: 'nearest' });
  };
  const open = () => { if (list.classList.contains('hidden')) document.dispatchEvent(new CustomEvent('kit:popover', { detail: list })); render(); list.classList.remove('hidden'); inp.setAttribute('aria-expanded', 'true'); };
  const close = () => { list.classList.add('hidden'); inp.setAttribute('aria-expanded', 'false'); act = -1; };
  document.addEventListener('kit:popover', e => { if (e.detail !== list) close(); });
  const pick = v => { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); close(); };
  inp.addEventListener('focus', open);
  inp.addEventListener('click', open);
  inp.addEventListener('input', () => { act = -1; if (!list.classList.contains('hidden') || document.activeElement === inp) open(); });
  inp.addEventListener('keydown', e => {
    const n = shown().length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.classList.contains('hidden')) open(); act = n ? (act + (e.key === 'ArrowDown' ? 1 : n - 1 + (act < 0 ? 1 : 0))) % n : -1; render(); }
    else if (e.key === 'Enter' && act >= 0 && !list.classList.contains('hidden')) { e.preventDefault(); pick(shown()[act]); }
    else if (e.key === 'Escape' && !list.classList.contains('hidden')) { e.preventDefault(); close(); }
  });
  inp.addEventListener('blur', close);
  list.addEventListener('mousedown', e => e.preventDefault()); // keep focus in the input while clicking an option
  list.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) pick(b.dataset.v); });
}

// Popup "Pilih Alamat Korespondensi": kit table of ALAMAT_LIST (search, sort, pages); Pilih calls onPick(alamat). Built once, reused.
let alamatDlg;
function alamatPicker(onPick) {
  if (!alamatDlg) {
    const x = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    document.body.insertAdjacentHTML('beforeend', `<dialog id="alamatDlg" aria-labelledby="alamatDlgH" class="w-[calc(100vw-24px)] max-w-[960px] max-h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
      <div class="flex items-center justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <h3 id="alamatDlgH" class="text-[15px] font-medium">Pilih Alamat Korespondensi</h3>
        <button type="button" data-close aria-label="Tutup" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg">${x}</button>
      </div>
      <div class="p-3 sm:p-4"><div data-table class="rounded-lg border border-line bg-card/60 p-1.5 sm:p-2">
        <div data-toolbar class="flex flex-wrap items-start gap-2 px-1 pb-2"></div>
        <div class="rounded-lg bg-card border border-line scroll-x"><table id="alamatTable" class="w-max min-w-full text-[13px]"></table></div>
        <div data-footer></div>
      </div></div>
    </dialog>`);
    const el = document.getElementById('alamatDlg');
    alamatDlg = kitDialog(el);
    kitTable(document.getElementById('alamatTable'), [['nama', 'Nama', true, true], ['alamat', 'Alamat', true], ['pick', 'Action', false]], ALAMAT_LIST, {
      toolbar: { label: 'alamat', search: ['nama', 'alamat'] },
      render: (r, k) => k === 'alamat' ? `<div class="whitespace-normal min-w-[320px] max-w-[620px] leading-5">${K.esc(r.alamat)}</div>`
        : k === 'pick' ? `<button type="button" data-pick="${ALAMAT_LIST.indexOf(r)}" class="h-7 px-2.5 rounded-lg text-accent font-medium hover:bg-accent/10">Pilih</button>`
        : K.esc(r[k]),
    });
    el.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { alamatDlg.close(); alamatDlg.onPick(ALAMAT_LIST[+b.dataset.pick].alamat); } });
  }
  alamatDlg.onPick = onPick;
  alamatDlg.open();
}

// Tree popup (multiple choice), used for Sub Bidang KBUP and KBLI. nodes = [{ t, c?: [nodes] }], any depth; only leaves
// are chosen. A branch has a checkbox for all leaves under it (indeterminate when partly chosen), folds open/closed and
// counts chosen/total. Search filters and highlights (a match keeps its whole branch). Simpan calls onSave(leaves in tree
// order); Batal/Esc discard. open = how many levels start unfolded (default all).
function treePicker({ title, sub, nodes, open = Infinity }, selected, onSave) {
  const e = K.esc, sel = new Set(selected);
  const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 transition-transform" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  const x = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  const btn2 = 'h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover';
  const btn1 = 'h-9 px-4 rounded-lg bg-accent text-white font-medium hover:bg-accenthover';
  const node = (n, d) => n.c?.length
    ? `<li data-g><div class="flex items-start gap-1 rounded-lg hover:bg-hover">
        <button type="button" data-tog aria-expanded="${d < open}" aria-label="Buka/tutup ${e(n.t)}" class="grid place-items-center shrink-0 w-7 h-8 text-mute hover:text-fg">${chev.replace('transition-transform', `transition-transform${d < open ? ' rotate-90' : ''}`)}</button>
        <label class="flex flex-1 min-w-0 items-start gap-2.5 py-[7px] pr-2 cursor-pointer"><input type="checkbox" class="cb mt-[2px]" data-all><span class="flex-1 min-w-0 ${d ? '' : 'font-medium'}" data-txt>${e(n.t)}</span><span data-n class="shrink-0 text-[12px] text-mute tabular-nums"></span></label>
      </div><ul data-items class="ml-[14px] border-l border-line pl-2${d < open ? '' : ' hidden'}">${n.c.map(c => node(c, d + 1)).join('')}</ul></li>`
    : `<li><label class="flex items-start gap-2.5 py-1.5 pl-[30px] pr-2 rounded-lg cursor-pointer hover:bg-hover"><input type="checkbox" class="cb mt-[2px]" data-leaf value="${e(n.t)}" ${sel.has(n.t) ? 'checked' : ''}><span class="flex-1 min-w-0 text-soft" data-txt>${e(n.t)}</span></label></li>`;
  document.getElementById('treeDlg')?.remove(); // a closed one left over
  document.body.insertAdjacentHTML('beforeend', `<dialog id="treeDlg" aria-labelledby="treeDlgH" class="w-[calc(100vw-24px)] max-w-[760px] max-h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
    <div class="flex flex-col max-h-[calc(100vh-48px)]">
      <div class="flex items-start justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <div class="min-w-0"><h3 id="treeDlgH" class="text-[15px] font-medium">${e(title)}</h3><p class="mt-0.5 text-[12.5px] text-mute">${e(sub || '')}</p></div>
        <button type="button" data-close aria-label="Tutup" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg">${x}</button>
      </div>
      ${nodes.length ? `<div class="flex flex-wrap items-center gap-2 px-5 pt-3">
        <label class="flex flex-1 min-w-[200px] items-center gap-2.5 h-9 px-3 rounded-lg border border-line bg-field text-mute focus-within:border-line3"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input type="search" data-q placeholder="Cari kode atau nama" aria-label="Cari ${e(title.replace('Pilih ', ''))}" class="w-full bg-transparent outline-none text-fg placeholder:text-mute"></label>
        <button type="button" data-fold class="h-9 px-3 rounded-lg text-soft hover:bg-hover hover:text-fg">${open === Infinity ? 'Tutup semua' : 'Buka semua'}</button>
      </div>` : ''}
      <div data-tree class="flex-1 min-h-0 overflow-y-auto px-3 py-2 text-[13px]">${nodes.length ? `<ul>${nodes.map(n => node(n, 0)).join('')}</ul><p data-none class="hidden py-10 text-center text-mute">Tidak ada yang cocok.</p>`
        : '<p class="py-10 text-center text-mute">Belum ada data untuk kategori ini.</p>'}</div>
      <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-line">
        <div class="flex items-center gap-3 text-[12.5px]"><span data-count class="text-mute"></span><button type="button" data-clear class="text-accent hover:underline">Hapus pilihan</button></div>
        <div class="flex gap-2"><button type="button" data-close class="${btn2}">Batal</button><button type="button" data-save class="${btn1}">Simpan</button></div>
      </div>
    </div>
  </dialog>`);
  const dlg = document.getElementById('treeDlg'), d = kitDialog(dlg), tree = dlg.querySelector('[data-tree]'), q = dlg.querySelector('[data-q]');
  const leaves = g => [...g.querySelectorAll('[data-leaf]')];
  const branches = () => [...dlg.querySelectorAll('[data-g]')].reverse(); // deepest first
  const sync = () => {
    branches().forEach(g => {
      const ls = leaves(g), n = ls.filter(c => c.checked).length, all = g.querySelector('[data-all]');
      all.checked = n === ls.length; all.indeterminate = n > 0 && n < ls.length;
      g.querySelector('[data-n]').textContent = `${n}/${ls.length}`;
    });
    const n = dlg.querySelectorAll('[data-leaf]:checked').length;
    dlg.querySelector('[data-count]').textContent = `${n} dipilih`;
    dlg.querySelector('[data-clear]').classList.toggle('hidden', !n);
  };
  const fold = (g, on) => { const t = g.querySelector('[data-tog]'); t.setAttribute('aria-expanded', on); t.firstElementChild.classList.toggle('rotate-90', on); g.querySelector('[data-items]').classList.toggle('hidden', !on); };
  tree.addEventListener('change', ev => {
    const a = ev.target.closest('[data-all]');
    if (a) leaves(a.closest('[data-g]')).filter(c => !c.closest('li').hidden).forEach(c => { c.checked = a.checked; }); // with a search, only the shown ones
    sync();
  });
  tree.addEventListener('click', ev => { const t = ev.target.closest('[data-tog]'); if (t) fold(t.closest('[data-g]'), t.getAttribute('aria-expanded') !== 'true'); });
  dlg.querySelector('[data-fold]')?.addEventListener('click', ev => {
    const on = ev.currentTarget.textContent === 'Buka semua';
    dlg.querySelectorAll('[data-g]').forEach(g => fold(g, on));
    ev.currentTarget.textContent = on ? 'Tutup semua' : 'Buka semua';
  });
  q?.addEventListener('input', () => {
    const s = q.value.trim().toLowerCase();
    // a node shows when it, a parent or a child matches; branches with a match below open up
    const walk = (li, up) => {
      const own = li.querySelector('[data-txt]').textContent.toLowerCase().includes(s), kids = li.matches('[data-g]') ? [...li.querySelector('[data-items]').children] : [];
      const below = kids.map(k => walk(k, up || own)).some(Boolean);
      const show = !s || up || own || below;
      li.hidden = !show;
      if (s && below) fold(li, true);
      return own || below;
    };
    const any = [...tree.querySelector('ul').children].map(li => walk(li, false)).some(Boolean);
    tree.querySelectorAll('[data-txt]').forEach(t => { t.textContent = t.textContent; kitMark(t, s); }); // reset old marks, then highlight
    dlg.querySelector('[data-none]').classList.toggle('hidden', any || !s);
  });
  dlg.querySelector('[data-clear]').addEventListener('click', () => { dlg.querySelectorAll('[data-leaf]').forEach(c => { c.checked = false; }); sync(); });
  dlg.querySelector('[data-save]').addEventListener('click', () => { onSave([...dlg.querySelectorAll('[data-leaf]:checked')].map(c => c.value)); d.close(); });
  dlg.addEventListener('close', () => dlg.remove());
  sync();
  d.open();
  q?.focus();
}
