/* Procurement Plan List › Daftar PPL, Draft PPL (<body data-view="draft">), Approval PPL (data-view="approval") and
   Kategorisasi PPL (data-view="kategori": tabs PPL Belum di Kategorisasi, Master Kategorisasi). Pages follow the PPL Module flow:
   Draft PPL = New - Draft, Approval = Waiting, Daftar = Waiting, Approved, Rejected, Withdraw and Revise - Draft, Kategorisasi = Approved
   without a Kategorisasi yet.
   Flow (Kondisi - Status): New - Draft → Submit → New - Waiting → Approve: New - Approved, or Reject: New - Rejected;
   a Rejected PPL is fixed with Ubah (action, or on Lihat Detail; opens Buat PPL ?edit=1) → Revise - Draft or Revise - Waiting.
   Kit table (search, sort, column filter, pages) with a row checkbox (+ select all; not on Daftar PPL), No., PPC, Judul Pengadaan,
   Jenis PPL, Kondisi PPL, Status PPL, Nomor DP3, Status DP3, Kategorisasi (empty: -), Nama KBO, Tanggal Buat PPL, PIC Penanggung
   Jawab, Pelaksana, Approver PPL (Manager then VP/SVP, with approval progress), Nama Fungsi, Jenis Pengadaan, Dibuat Oleh, Tahun Periode and Aksi
   (Lihat Detail: popup with tabs Form PPL, Riwayat Perubahan Data, Riwayat Persetujuan, Riwayat Status; Ubah for Draft and Rejected).
   Daftar PPL: Withdraw on a Waiting PPL (Konseptor, Admin): the action opens Buat PPL ?edit=1&withdraw=1, Lihat Detail withdraws at once.
   Cancel on an Approved PPL (Konseptor, Admin, with a reason) → Cancel - Waiting on Approval PPL (Approver: Approve or Reject only)
   → Approve: Canceled, Reject: Approved again; the Kondisi goes back to the one it had (ppl-shared.js pplCanCancel).
   Download Template (next to Export) gives the Import template (.xlsx). Load after kit.js, app.js and ppl-shared.js. */
(() => {
  const view = document.body.dataset.view || '';
  if (view === 'approval' && CURRENT_USER.role === 'Approver' && !sessionStorage.pplActor)
    addEventListener('load', () => document.querySelector('#roleSwitch [data-role=Approver]').click());
  if (CURRENT_USER.role === 'Vendor' || (view === 'kategori' && !pplMasterAccess()) ||
      (CURRENT_USER.role === 'Approver' && view !== 'approval') ||
      (CURRENT_USER.role === 'Konseptor' && view === 'approval')) return pplDenied();
  const e = K.esc, $ = id => document.getElementById(id);
  // shortcut: sample rows (KBO and approvers from the existing app); replace with the PPL API
  // [judul, pic, pelaksana, fungsi, jenis] of each sample row, in the same order
  const DETAIL = [
    ['Pengadaan Pompa Transfer BBM di FT Waingapu', 'Wildan Ramadhan', 'Procurement Pusat', 'Crude Supply', 'Pengadaan Barang'],
    ['Jasa Pengamanan Fisik Kantor Pusat 2027', 'Wildan Ramadhan', 'Procurement Region', 'Security Physical', 'Pengadaan Jasa'],
    ['Pengembangan Aplikasi Monitoring Pengadaan Berbasis Web', 'Yohanes Ndapa', 'Procurement Pusat', 'Programmer Application', 'Pengadaan Jasa'],
    ['Pengadaan APD dan Peralatan HSSE RU II', 'Wildan Ramadhan', 'Fungsi Pengguna (FPP)', 'HSSE RU II', 'Pengadaan Barang'],
    ['Jasa Inspeksi Peralatan Pemadam Kebakaran', 'Siti Rahmawati', 'Procurement Region', 'HSSE RU II', 'Pengadaan Jasa'],
    ['Jasa Pemanduan dan Penundaan Kapal', 'Yohanes Ndapa', 'Procurement Pusat', 'Port Management & Marine Regulation', 'Pengadaan Jasa'],
    ['Pengadaan Fender dan Perlengkapan Dermaga', 'Wildan Ramadhan', 'Procurement Region', 'Port Management & Marine Regulation', 'Pengadaan Gabungan Barang & Jasa'],
    ['Program Pelatihan UMKM Binaan 2027', 'Siti Rahmawati', 'Fungsi Pengguna (FPP)', 'CSR & SMEPP Management', 'Pengadaan Jasa'],
    ['Jasa Survei Kualitas Minyak Mentah', 'Yohanes Ndapa', 'Procurement Pusat', 'Crude Supply', 'Pengadaan Jasa'],
    ['Pengadaan CCTV dan Access Control', 'Wildan Ramadhan', 'Procurement Region', 'Security Physical', 'Pengadaan Gabungan Barang & Jasa'],
    ['Lisensi Perangkat Lunak Pengembangan Aplikasi', 'Siti Rahmawati', 'Procurement Pusat', 'Programmer Application', 'Pengadaan Barang'],
    ['Jasa Pemeliharaan Sistem Alarm Kebakaran Gedung', 'Siti Rahmawati', 'Procurement Region', 'Security Physical', 'Pengadaan Jasa'],
    ['Jasa Pengangkutan Crude Oil via Kapal Tanker', 'Wildan Ramadhan', 'Procurement Pusat', 'Crude Supply', 'Pengadaan Jasa'],
    ['Pengadaan Kendaraan Patroli Keamanan', 'Siti Rahmawati', 'Procurement Region', 'Security Physical', 'Pengadaan Barang'],
    ['Jasa Migrasi Data Sistem Pengadaan ke Cloud', 'Yohanes Ndapa', 'Procurement Pusat', 'Programmer Application', 'Pengadaan Jasa'],
    ['Pengadaan Gas Detector Portabel RU II', 'Wildan Ramadhan', 'Fungsi Pengguna (FPP)', 'HSSE RU II', 'Pengadaan Barang'],
    ['Jasa Pengerukan Alur Pelayaran Dermaga', 'Siti Rahmawati', 'Procurement Region', 'Port Management & Marine Regulation', 'Pengadaan Jasa'],
    ['Program Bantuan Air Bersih Desa Binaan', 'Yohanes Ndapa', 'Fungsi Pengguna (FPP)', 'CSR & SMEPP Management', 'Pengadaan Jasa'],
    ['Jasa Analisa Laboratorium Sampel Crude', 'Wildan Ramadhan', 'Procurement Pusat', 'Crude Supply', 'Pengadaan Jasa'],
    ['Pengadaan Metal Detector dan X-Ray Bagasi', 'Siti Rahmawati', 'Procurement Region', 'Security Physical', 'Pengadaan Barang'],
    ['Pengadaan Server dan Storage Data Center', 'Yohanes Ndapa', 'Procurement Pusat', 'Programmer Application', 'Pengadaan Barang'],
    ['Jasa Medical Check Up Pekerja RU II', 'Wildan Ramadhan', 'Fungsi Pengguna (FPP)', 'HSSE RU II', 'Pengadaan Jasa'],
    ['Pengadaan Bollard dan Mooring Line', 'Siti Rahmawati', 'Procurement Region', 'Port Management & Marine Regulation', 'Pengadaan Barang'],
    ['Jasa Pendampingan Sertifikasi Halal UMKM', 'Yohanes Ndapa', 'Fungsi Pengguna (FPP)', 'CSR & SMEPP Management', 'Pengadaan Jasa'],
    ['Pengadaan Sampling Kit dan Botol Sampel Minyak', 'Wildan Ramadhan', 'Procurement Pusat', 'Crude Supply', 'Pengadaan Barang'],
    ['Jasa Pemeliharaan Pagar dan Pos Jaga', 'Siti Rahmawati', 'Procurement Region', 'Security Physical', 'Pengadaan Jasa'],
    ['Pengadaan Laptop Pengembang Aplikasi', 'Yohanes Ndapa', 'Procurement Pusat', 'Programmer Application', 'Pengadaan Barang'],
    ['Jasa Pelatihan Pemadam Kebakaran Tingkat Lanjut', 'Wildan Ramadhan', 'Procurement Region', 'HSSE RU II', 'Pengadaan Jasa'],
    ['Pengadaan Pelampung Suar Alur Pelayaran', 'Siti Rahmawati', 'Procurement Region', 'Port Management & Marine Regulation', 'Pengadaan Gabungan Barang & Jasa'],
    ['Sponsor Festival Budaya Daerah Operasi', 'Yohanes Ndapa', 'Fungsi Pengguna (FPP)', 'CSR & SMEPP Management', 'Pengadaan Jasa'],
    ['Jasa Sewa Floating Storage Crude', 'Wildan Ramadhan', 'Procurement Pusat', 'Crude Supply', 'Pengadaan Jasa'],
    ['Jasa Konsultan Penilaian Risiko Keamanan', 'Siti Rahmawati', 'Procurement Pusat', 'Security Physical', 'Pengadaan Jasa'],
    ['Langganan Layanan Cloud Hosting Aplikasi', 'Yohanes Ndapa', 'Procurement Pusat', 'Programmer Application', 'Pengadaan Jasa'],
    ['Pengadaan Spill Kit Penanganan Tumpahan Minyak', 'Wildan Ramadhan', 'Fungsi Pengguna (FPP)', 'HSSE RU II', 'Pengadaan Barang'],
    ['Program Beasiswa Pendidikan Vokasi 2027', 'Siti Rahmawati', 'Fungsi Pengguna (FPP)', 'CSR & SMEPP Management', 'Pengadaan Jasa'],
  ].map(([judul, pic, pelaksana, fungsi, jenis]) => ({ judul, pic, pelaksana, fungsi, jenis }));
  // sample PPL returned by an approver, then fixed and submitted again (times match the status history:
  // returned 26 h after creation, fixed and saved as draft by 28 h, submitted again at 30 h)
  const YN = ['Yohanes Ndapa', 'yohanes.ndapa@pertamina.com'], WR = ['Wildan Ramadhan', 'mk.wildan.ramadhan@mitrakerja.pertamina.com'];
  const log = (sid, at, [oleh, email], list) => list.map(([field, dari, ke]) => ({ sid, at, oleh, email, field, dari, ke }));
  // Jenis Rencana Pengadaan: Periodic unless set here (26000101 Tambah PPL Conditional, 26000104 Ubah PPL Periodic of 26000105)
  const SAMPLE = {
    26000101: { tahun: String(PPL_Y), rencana: 'Conditional', kondisional: 'Tambah PPL Conditional', justDoc: 'Justifikasi Tambahan Crude Supply 2027.pdf',
      justKet: 'Tambahan kebutuhan pengangkutan crude dari lapangan baru yang mulai berproduksi pada triwulan II 2027, belum masuk PPL Periodic.' },
    26000104: { rencana: 'Conditional', kondisional: 'Ubah PPL Periodic', refPpc: '26000105' },
    // Approved PPL already given a Kategorisasi (from Master Kategorisasi)
    // Approved PPL already used by a DP3: Revise and Cancel show the "sudah ada DP3" popup (BR-16)
    // nomor DP3 and its status are synced from the DP3 module (SolDes O15)
    26000119: { kategori: 'Jasa Laboratorium dan Pengujian', dp3: 'In Progress', dp3No: 'DP3-2026-00412' },
    26000121: { kategori: 'Perangkat dan Layanan Teknologi Informasi', dp3: 'Approved', dp3No: 'DP3-2026-00388' },
    26000126: { dp3: 'In Progress', dp3No: 'DP3-2026-00457' },
    26000123: { kategori: 'Material dan Perlengkapan Dermaga' },
    // Revise - Canceled: a cancel request that was approved
    26000137: { judul: 'Pengadaan Peralatan Tanggap Darurat HSSE', pic: 'Wildan Ramadhan', pelaksana: 'Fungsi Pengguna (FPP)', fungsi: 'HSSE RU II', jenis: 'Pengadaan Barang',
      cancelFrom: 'Revise', cancelWhy: 'Kegiatan dipindahkan ke anggaran Holding sehingga PPL ini tidak diperlukan.', cancelDoc: 'Memo Pengalihan Anggaran HSSE.pdf', cancelDocHref: 'assets/ppl-info/Memo Pengalihan Anggaran HSSE.pdf', cancelApprover: 'Irwan E Hutagalung - irwan.hutagalung@pertamina.com',
      events: [{ status: 'Waiting', kondisi: 'Cancel', aksi: 'Pengajuan cancel oleh pembuat', oleh: 'Wildan Ramadhan', at: '2026-11-20T09:00', catatan: 'Kegiatan dipindahkan ke anggaran Holding sehingga PPL ini tidak diperlukan.', file: 'Memo Pengalihan Anggaran HSSE.pdf' },
        { status: 'Canceled', kondisi: 'Revise', aksi: 'Pengajuan cancel disetujui', oleh: 'Irwan E Hutagalung', at: '2026-11-21T14:20' }] },
    // Cancel - Waiting: a cancel request at the approver
    26000138: { judul: 'Jasa Pengamanan Area Tangki', pic: 'Siti Rahmawati', pelaksana: 'Procurement Region', fungsi: 'Security Physical', jenis: 'Pengadaan Jasa',
      cancelFrom: 'New', cancelWhy: 'Pengamanan area tangki digabung ke kontrak pengamanan terpadu wilayah.', cancelDoc: 'Nota Dinas Penggabungan Kontrak.pdf', cancelDocHref: 'assets/ppl-info/Nota Dinas Penggabungan Kontrak.pdf', cancelApprover: 'Dedi Sugiri - dedi.sugiri@pertamina.com',
      events: [{ status: 'Waiting', kondisi: 'Cancel', aksi: 'Pengajuan cancel oleh pembuat', oleh: 'Siti Rahmawati', at: '2026-12-02T10:45', catatan: 'Pengamanan area tangki digabung ke kontrak pengamanan terpadu wilayah.', file: 'Nota Dinas Penggabungan Kontrak.pdf' }] },
    26000130: { withdrawWhy: 'Kegiatan sponsor dibatalkan panitia daerah sehingga anggaran tidak lagi diperlukan.' },
    26000131: { withdrawWhy: 'Kapasitas tangki darat sudah mencukupi setelah revitalisasi, sewa floating storage tidak diperlukan.' },
    26000132: { catatan: 'Ruang lingkup penilaian risiko belum mencakup fasilitas di luar kantor pusat dan nilai anggaran perlu dirinci per lokasi.' },
    // Revise - Withdraw: fixed after a Reject, submitted again, then withdrawn by its maker
    26000112: { withdrawWhy: 'Kebutuhan dialihkan ke kontrak payung Security Physical yang sudah berjalan.' },
    // Revise - Waiting: returned by approver, fixed in three saves, then submitted again with a new title
    26000103: { picExtra: 'Wildan Ramadhan',
      reviseWhy: 'Penambahan kebutuhan yang baru diketahui saat WO terbit, termasuk penetapan metode pemilihan dan jadwal pemanfaatan kontrak.',
      reviseDoc: 'Justifikasi_Ubah_2026-11-23.pdf',
      catatan: 'Estimasi nilai anggaran, ruang lingkup, dan rencana waktu pelaksanaan belum diisi.',
      form: { rencana: 'Periodic', tahun: '2027', kbo: 'KPI72300 - Programmer Application 01', fungsi: 'Programmer Application', pic: 'Yohanes Ndapa', picEmail: 'yohanes.ndapa@pertamina.com',
        vp: 'Krisna Bayu Segara', vpInfo: 'VP Procurement · krisna.segara@pertamina.com', direktorat: 'Regional 3 - Jatimbalinus', fungsiOrg: 'Operation', divisi: 'Operation',
        judul: 'Pengembangan Aplikasi Monitoring Pengadaan Berbasis Web', jenis: 'Pengadaan Jasa', purchGroup: '[N21] IT Purchasing',
        sifat: 'Rutin', pelaksana: 'Procurement Pusat', lokasi: 'Kantor Pusat', kodeStatus: 'Pemilihan penyedia belum dilaksanakan', metode: 'Tender Terbuka', publikasi: 'Ya', cur: 'Rp', nilai: '1.250.000.000', kimap: 'SM-72031',
        ruangLingkup: 'Analisis kebutuhan, desain, pengembangan, dan uji aplikasi monitoring pengadaan.\nPelatihan pengguna dan dukungan operasional 6 bulan setelah go-live.',
        pembiayaan: 'ABO', kbup: 'P.05.01 - Jasa Teknologi Informasi', pembebanan: 'Single Year', tahunBeban: '2027', mulai: '2027-02', berakhir: '2027-12',
        tkdn: '' },
      changes: [
        ...log(1, '2026-11-23T13:10', YN, [['nilai', '', '1.250.000.000'], ['ruangLingkup', '', 'Analisis kebutuhan, desain, pengembangan, dan uji aplikasi monitoring pengadaan.'], ['kimap', '', 'SM-72031']]),
        ...log(2, '2026-11-23T14:05', YN, [['metode', '', 'Tender Terbuka'], ['mulai', '', '2027-02'], ['berakhir', '', '2027-12'], ['ruangLingkup', 'Analisis kebutuhan, desain, pengembangan, dan uji aplikasi monitoring pengadaan.', 'Analisis kebutuhan, desain, pengembangan, dan uji aplikasi monitoring pengadaan.\nPelatihan pengguna dan dukungan operasional 6 bulan setelah go-live.']]),
        ...log(3, '2026-11-23T16:05', YN, [['judul', 'Pengembangan Aplikasi Monitoring Pengadaan', 'Pengembangan Aplikasi Monitoring Pengadaan Berbasis Web']]),
      ],
    },
    26000115: { picExtra: 'Indra Yudha Praditya',
      catatan: 'Jenis Pengadaan harus Jasa dan tujuan migrasi data perlu disebutkan dalam judul.',
      form: { rencana: 'Periodic', tahun: '2027', kbo: 'KPI72300 - Programmer Application 01', fungsi: 'Programmer Application', pic: 'Yohanes Ndapa', picEmail: 'yohanes.ndapa@pertamina.com',
        vp: 'Krisna Bayu Segara', vpInfo: 'VP Procurement · krisna.segara@pertamina.com', direktorat: 'Regional 3 - Jatimbalinus', fungsiOrg: 'Operation', divisi: 'Operation',
        judul: 'Jasa Migrasi Data Sistem Pengadaan ke Cloud', jenis: 'Pengadaan Jasa', purchGroup: '[N21] IT Purchasing',
        sifat: 'Non-Rutin', pelaksana: 'Procurement Pusat', lokasi: 'Kantor Pusat', kodeStatus: 'Pemilihan penyedia belum dilaksanakan', metode: 'Tender Terbuka', publikasi: 'Ya', cur: 'Rp', nilai: '850.000.000', kimap: '',
        ruangLingkup: 'Migrasi basis data dan dokumen pengadaan ke lingkungan cloud, termasuk uji integritas data dan pendampingan setelah migrasi.',
        pembiayaan: 'ABO', kbup: 'P.05.01 - Jasa Teknologi Informasi', pembebanan: 'Single Year', tahunBeban: '2027', mulai: '2027-01', berakhir: '2027-06', tkdn: '' },
      changes: log(1, '2026-11-11T14:40', YN, [
        ['jenis', 'Pengadaan Barang', 'Pengadaan Jasa'],
        ['judul', 'Jasa Migrasi Data Sistem Pengadaan', 'Jasa Migrasi Data Sistem Pengadaan ke Cloud'],
      ]),
    },
    // Revise - Draft: rejected, fixed and saved as draft, not submitted yet
    26000107: {
      catatan: 'Pekerjaan termasuk pemasangan, jenis pengadaan harus Gabungan Barang & Jasa. Lengkapi juga kategori dan nilai TKDN.',
      form: { rencana: 'Periodic', tahun: '2026', kbo: 'KPI53200 - Port Management & Marine Regulation', fungsi: 'Port Management & Marine Regulation', pic: 'Wildan Ramadhan', picEmail: 'mk.wildan.ramadhan@mitrakerja.pertamina.com',
        mgr: 'Pandu Setiadi', mgrInfo: 'Manager Marine Region Jatimbalinus · pandu.setiadi@pertamina.com', vp: 'Rina Marlina', vpInfo: 'VP Operation Region Jatimbalinus · rina.marlina@pertamina.com',
        direktorat: 'Regional 3 - Jatimbalinus', fungsiOrg: 'Procurement', divisi: 'Procurement',
        judul: 'Pengadaan Fender dan Perlengkapan Dermaga', jenis: 'Pengadaan Gabungan Barang & Jasa', purchGroup: '[N31] Marine Purchasing',
        sifat: 'Non-Rutin', pelaksana: 'Procurement Region', lokasi: 'Regional 3 - Jatimbalinus', kodeStatus: 'Pemilihan penyedia belum dilaksanakan', metode: 'Tender Terbuka', publikasi: 'Tidak', cur: 'Rp', nilai: '3.400.000.000', kimap: '',
        ruangLingkup: 'Pengadaan dan pemasangan fender karet tipe cone beserta perlengkapan dermaga di Terminal Tanjung Perak.',
        pembiayaan: 'ABI', kbup: 'P.02.01 - Konstruksi Bangunan dan Fasilitas', pembebanan: 'Multi Year', tahunBeban: '2026 - 2027', mulai: '2026-12', berakhir: '2027-05',
        tkdn: '42,5' },
      changes: log(1, '2026-11-19T15:15', WR, [['jenis', 'Pengadaan Barang', 'Pengadaan Gabungan Barang & Jasa'], ['tkdn', '', '42,5'], ['berakhir', '2027-03', '2027-05']]),
    },
  };
  SAMPLE[26000136] = { judul: 'Jasa Inspeksi Dermaga', pic: 'Yohanes Ndapa', jenis: 'Pengadaan Jasa', fungsi: 'Port Management & Marine Regulation', pelaksana: 'Procurement Region' };
  SAMPLE[26000139] = { judul: 'Inspeksi Peralatan HSSE', pic: 'Wildan Ramadhan', jenis: 'Pengadaan Jasa', fungsi: 'HSSE RU II', pelaksana: 'Procurement Region', rencana: 'Conditional', kondisional: 'Tambah PPL Conditional',
    history: [{status:'Draft', kondisi:'New', aksi:'PPL dibuat', oleh:'Wildan Ramadhan', at:'2025-09-10T09:00'}, {status:'Expired', kondisi:'New', aksi:'Masa Conditional berakhir', oleh:'Sistem', at:'2026-01-01T00:00'}] };
  let rows = [
    ['26000101', 'Waiting', 'New', 'Wildan Ramadhan', '2026-11-24T09:12', '2027', 'Crude Supply - PHI51210', ['Indra Yudha Praditya - indra.praditya@pertamina.com']],
    ['26000102', 'Draft', 'New', 'Siti Rahmawati', '2026-11-23T14:40', '2027', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000103', 'Waiting', 'Revise', 'Yohanes Ndapa', '2026-11-22T10:05', '2027', 'Programmer Application 01 - KPI72300', ['Krisna Bayu Segara - krisna.segara@pertamina.com']],
    ['26000104', 'Rejected', 'New', 'Wildan Ramadhan', '2026-11-21T16:22', '2026', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000105', 'Approved', 'Revise', 'Siti Rahmawati', '2026-11-20T08:47', '2026', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000106', 'Waiting', 'New', 'Yohanes Ndapa', '2026-11-19T13:30', '2027', 'Port Management & Marine Regulation - KPI53200', ['Pandu Setiadi - pandu.setiadi@pertamina.com', 'Hendra Gunawan - hendra.gunawan@pertamina.com'], 1],
    ['26000107', 'Draft', 'Revise', 'Wildan Ramadhan', '2026-11-18T11:15', '2026', 'Port Management & Marine Regulation - KPI53200', ['Pandu Setiadi - pandu.setiadi@pertamina.com', 'Rina Marlina - rina.marlina@pertamina.com']],
    ['26000108', 'Approved', 'New', 'Siti Rahmawati', '2026-11-17T15:58', '2027', 'CSR & SMEPP Management - KPI61100', ['Edward Manaor Siahaan - edward.siahaan@pertamina.com']],
    ['26000109', 'Rejected', 'New', 'Yohanes Ndapa', '2026-11-16T09:40', '2027', 'Crude Supply - PHI51210', ['Indra Yudha Praditya - indra.praditya@pertamina.com', 'Krisna Bayu Segara - krisna.segara@pertamina.com']],
    ['26000110', 'Approved', 'Revise', 'Wildan Ramadhan', '2026-11-15T10:20', '2026', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000111', 'Draft', 'New', 'Siti Rahmawati', '2026-11-14T14:05', '2027', 'Programmer Application 01 - KPI72300', ['Krisna Bayu Segara - krisna.segara@pertamina.com']],
    ['26000112', 'Withdraw', 'Revise', 'Siti Rahmawati', '2026-11-13T10:30', '2027', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000113', 'Waiting', 'New', 'Wildan Ramadhan', '2026-11-12T09:30', '2027', 'Crude Supply - PHI51210', ['Indra Yudha Praditya - indra.praditya@pertamina.com']],
    ['26000114', 'Waiting', 'New', 'Siti Rahmawati', '2026-11-11T14:15', '2027', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000115', 'Waiting', 'Revise', 'Yohanes Ndapa', '2026-11-10T10:40', '2027', 'Programmer Application 01 - KPI72300', ['Krisna Bayu Segara - krisna.segara@pertamina.com']],
    ['26000116', 'Waiting', 'New', 'Wildan Ramadhan', '2026-11-09T16:05', '2027', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000117', 'Waiting', 'New', 'Siti Rahmawati', '2026-11-08T08:50', '2027', 'Port Management & Marine Regulation - KPI53200', ['Pandu Setiadi - pandu.setiadi@pertamina.com']],
    ['26000118', 'Waiting', 'New', 'Yohanes Ndapa', '2026-11-07T13:20', '2027', 'CSR & SMEPP Management - KPI61100', ['Edward Manaor Siahaan - edward.siahaan@pertamina.com']],
    ['26000119', 'Approved', 'New', 'Wildan Ramadhan', '2026-11-06T09:10', '2026', 'Crude Supply - PHI51210', ['Indra Yudha Praditya - indra.praditya@pertamina.com']],
    ['26000120', 'Approved', 'New', 'Siti Rahmawati', '2026-11-05T11:35', '2027', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000121', 'Approved', 'Revise', 'Yohanes Ndapa', '2026-11-04T15:00', '2027', 'Programmer Application 01 - KPI72300', ['Krisna Bayu Segara - krisna.segara@pertamina.com']],
    ['26000122', 'Approved', 'New', 'Wildan Ramadhan', '2026-11-03T10:25', '2027', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000123', 'Approved', 'New', 'Siti Rahmawati', '2026-11-02T14:45', '2026', 'Port Management & Marine Regulation - KPI53200', ['Pandu Setiadi - pandu.setiadi@pertamina.com']],
    ['26000124', 'Approved', 'New', 'Yohanes Ndapa', '2026-11-01T09:05', '2027', 'CSR & SMEPP Management - KPI61100', ['Edward Manaor Siahaan - edward.siahaan@pertamina.com']],
    ['26000125', 'Approved', 'New', 'Wildan Ramadhan', '2026-10-31T13:40', '2027', 'Crude Supply - PHI51210', ['Indra Yudha Praditya - indra.praditya@pertamina.com']],
    ['26000126', 'Approved', 'New', 'Siti Rahmawati', '2026-10-30T10:15', '2027', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000127', 'Rejected', 'New', 'Yohanes Ndapa', '2026-10-29T16:30', '2027', 'Programmer Application 01 - KPI72300', ['Krisna Bayu Segara - krisna.segara@pertamina.com']],
    ['26000128', 'Rejected', 'New', 'Wildan Ramadhan', '2026-10-28T09:55', '2026', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000129', 'Rejected', 'New', 'Siti Rahmawati', '2026-10-27T11:20', '2027', 'Port Management & Marine Regulation - KPI53200', ['Pandu Setiadi - pandu.setiadi@pertamina.com']],
    ['26000130', 'Withdraw', 'New', 'Yohanes Ndapa', '2026-10-26T14:10', '2027', 'CSR & SMEPP Management - KPI61100', ['Edward Manaor Siahaan - edward.siahaan@pertamina.com']],
    ['26000131', 'Withdraw', 'New', 'Wildan Ramadhan', '2026-10-25T08:40', '2027', 'Crude Supply - PHI51210', ['Indra Yudha Praditya - indra.praditya@pertamina.com']],
    ['26000132', 'Draft', 'Revise', 'Siti Rahmawati', '2026-10-24T15:25', '2027', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000133', 'Draft', 'New', 'Yohanes Ndapa', '2026-11-25T10:00', '2027', 'Programmer Application 01 - KPI72300', ['Krisna Bayu Segara - krisna.segara@pertamina.com']],
    ['26000134', 'Draft', 'New', 'Wildan Ramadhan', '2026-11-26T09:20', '2027', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000135', 'Draft', 'New', 'Siti Rahmawati', '2026-11-27T13:45', '2027', 'CSR & SMEPP Management - KPI61100', ['Edward Manaor Siahaan - edward.siahaan@pertamina.com']],
    ['26000136', 'Expired', 'New', 'Yohanes Ndapa', '2026-10-22T09:15', '2026', 'Port Management & Marine Regulation - KPI53200', ['Pandu Setiadi - pandu.setiadi@pertamina.com']],
    ['26000137', 'Canceled', 'Revise', 'Wildan Ramadhan', '2026-10-20T10:30', '2027', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000138', 'Waiting', 'Cancel', 'Siti Rahmawati', '2026-10-18T13:10', '2027', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000139', 'Expired', 'New', 'Wildan Ramadhan', '2025-09-10T09:00', '2025', 'HSSE RU II - KPI45500', []],
  ].map(([ppc, status, kondisi, oleh, waktu, tahun, kbo, approver, apprDone = 0], i) => ({ id: i + 1, ppc, status, kondisi, dp3: '-', dp3No: '', kategori: '-', oleh, waktu, tahun, kbo, approver, apprDone, rencana: 'Periodic', ...DETAIL[i], ...SAMPLE[ppc] }));
  // PPL saved on Buat PPL this session come first (buat-ppl.js); shortcut: sessionStorage until there is a backend
  rows = [...JSON.parse(sessionStorage.pplNew || '[]').map((r, i) => ({ dp3: '-', kategori: '-', judul: '-', pic: '-', pelaksana: '-', fungsi: '-', jenis: '-', rencana: '-', ...r, id: 1000 + i })), ...rows];
  // one script, three pages (<body data-view>): Daftar PPL (Approved, Rejected), Draft PPL (Draft), Approval PPL (Waiting).
  // Each has its own rows, which rows can be ticked, info text and selection buttons (acts: [key, label, color])
  const VIEW = {
    // Daftar PPL: sent PPL (Waiting, Approved, Rejected, Withdraw) and Rejected PPL being fixed (Revise - Draft, flow step 10); no selection
    '': { title: 'Daftar PPL', rows: r => r.status !== 'Draft' || r.kondisi === 'Revise', ok: () => false, acts: [] },
    // Draft PPL: New - Draft and Revise - Draft (SolDes UCD-PPL-04)
    draft: { title: 'Draft PPL', rows: r => r.status === 'Draft', ok: () => true, acts: [['submit', 'Submit', '']],
      guideTitle: 'Mengirim Draft PPL untuk Persetujuan', singleAction: '<b>Submit</b>',
      steps: [
        ['Centang semua PPL yang ingin dikirim. Anda bisa memilih draft baru atau draft revisi.', 'pilih'],
        ['Klik <b>Submit</b> untuk mengirim PPL ke approver.', 'aksi'],
        ['Baca dan centang ketiga pernyataan jika sesuai, lalu klik <b>Submit</b> untuk mengonfirmasi. Status PPL menjadi <b>Waiting</b>.'],
      ] },
    approval: { title: 'Approval PPL', rows: r => r.status === 'Waiting', ok: () => true, acts: [['revise', 'Revise', 'black'], ['reject', 'Reject', 'red'], ['approve', 'Approve', 'green']], noCreate: true,
      guideTitle: 'Meninjau dan Memutuskan Pengajuan PPL', singleAction: '<b>Revise</b>, <b>Reject</b>, atau <b>Approve</b>',
      steps: [
        ['Sebagai Approver, centang semua PPL berstatus <b>Waiting</b> dengan keputusan yang sama.', 'pilih'],
        ['Klik salah satu tombol sesuai keputusan Anda.', 'aksi'],
        ['<b>Revise</b> mengembalikan PPL ke Draft untuk diperbaiki. <b>Reject</b> menolak pengajuan. <b>Approve</b> menyetujuinya. Untuk pengajuan pembatalan, pilih Reject atau Approve.'],
        ['Isi alasan untuk Revise atau Reject. Untuk Approve, catatan bersifat opsional. Klik tombol keputusan di popup untuk mengonfirmasi.'],
      ] },
    // Kategorisasi PPL (flow steps 15-17, Procurement Support): tab PPL Belum di Kategorisasi (Approved, Kategorisasi '-');
    // tab 2 Master Kategorisasi (No., Nama Kategorisasi, Usulan Sentralisasi, Strategi Pemenuhan PPL, Jumlah PPL)
    kategori: { title: 'Kategorisasi PPL', rows: r => r.status === 'Approved' && (!r.kategori || r.kategori === '-'), ok: () => true, acts: [['kat', 'Kategorisasi PPL', '']], noCreate: true,
      guideTitle: 'Menentukan Kategori PPL', singleAction: '<b>Kategorisasi PPL</b>',
      steps: [
        ['Di tab <b>PPL Belum di Kategorisasi</b>, centang PPL berstatus <b>Approved</b> yang akan masuk ke kategori yang sama.', 'pilih'],
        ['Klik <b>Kategorisasi PPL</b>.', 'aksi'],
        ['Pilih <b>Usulan Sentralisasi</b>, lalu <b>Nama Kategorisasi</b>. Periksa strategi yang terisi otomatis.', 'form'],
        ['Klik <b>Save</b> untuk menyimpan kategori.', 'save'],
      ] },
  }[document.body.dataset.view || ''];
  const SELECT = VIEW.acts.length > 0 && (view === 'approval' ? CURRENT_USER.role === 'Approver' : view === 'draft' ? pplMaker() : true), KAT = document.body.dataset.view === 'kategori';
  // Master Kategorisasi (tab 2 of Kategorisasi PPL); the Kategorisasi popup picks from it and adds to its Jumlah PPL.
  // shortcut: sample rows from the reference screen, kept in sessionStorage ('pplMaster') once changed; replace with the master API
  const MASTER = JSON.parse(sessionStorage.pplMaster || 'null') || [
    ['Jasa Laboratorium dan Pengujian', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 1],
    ['Perangkat dan Layanan Teknologi Informasi', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 1],
    ['Material dan Perlengkapan Dermaga', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 1],
    ['Jasa Pengamanan dan Keamanan Fisik', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 0],
    ['Peralatan HSSE dan Proteksi Kebakaran', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Jasa Angkutan Laut dan Marine', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Kendaraan Operasional', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 0],
    ['Jasa Pemeliharaan Gedung dan Fasilitas', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Program TJSL dan Pemberdayaan UMKM', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 0],
    ['Jasa Konsultansi dan Kajian', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Jasa Pelatihan dan Sertifikasi', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Jasa Kesehatan Kerja', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 0],
    ['Lisensi Perangkat Lunak', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 0],
    ['Jasa Kebersihan dan Pengelolaan Limbah', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Peralatan Komunikasi', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 0],
    ['Material Pipa dan Valve', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Jasa Inspeksi dan Kalibrasi', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Alat Tulis dan Perlengkapan Kantor', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 0],
    ['Jasa Sewa Alat Berat', 'US0001 - Level 1 - Region / Kantor Pusat', 'ST0002 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Non-Sinergi Pertamina Incorporated', 0],
    ['Bahan Kimia dan Aditif', 'US0002 - Level 2 - Strategic Procurement Downstream', 'ST0001 - Pengadaan Sentralisasi - Penyedia dipilih melalui metode Sinergi Pertamina Incorporated', 0],
  ].map(([nama, usulan, strategi, jumlah], i) => ({ id: i + 1, nama, usulan, strategi, jumlah }));
  // status changes made on these pages (Submit, Approve, Reject) and on Ubah PPL (buat-ppl.html?edit=1), by PPC. shortcut: sessionStorage until there is a backend
  const PATCH = JSON.parse(sessionStorage.pplPatch || '{}');
  const OLD = { Baru: 'New', Revisi: 'Revise' }; // names saved in this session before the rename
  // Apply period transitions before filtering the queue, including direct detail links.
  function expire(r) {
    if (!['Draft','Waiting'].includes(r.status) || r.kondisi === 'Cancel' || (!r.approved && r.kondisi !== 'New')) return r;
    const plan = pplPlan(r), masa = pplMasa(plan, r.kbo);
    const year = new Date().getFullYear() + (plan === 'Periodic' ? 1 : 0);
    const stale = !r.approved && Number(r.tahun) < year;
    const ended = masa.row && masa.row.selesai < pplStamp().slice(5,10);
    let patch;
    if (r.lateDraft && r.status === 'Draft') {
      if (!masa.on || stale) return r;
      patch = { lateDraft: false };
    } else if (stale || (!masa.on && ended)) {
      const aksi = 'Masa ' + plan + ' berakhir';
      patch = r.approved ? pplDiscard(r, aksi + ', kembali ke versi Approved') :
        { status: 'Expired', history: r.history || [{status:'Draft', kondisi:'New', aksi:'PPL dibuat', oleh:r.oleh, at:r.waktu},
          ...(r.status === 'Waiting' ? [{status:'Waiting', kondisi:'New', aksi:'Disubmit untuk persetujuan', oleh:r.oleh, at:r.waktu}] : [])],
          events: [...(r.events || []), {status:'Expired', kondisi:'New', aksi, at:pplStamp()}] };
      patch.events.at(-1).oleh = 'Sistem';
    } else return r;
    PATCH[r.ppc] = { ...PATCH[r.ppc], ...patch };
    sessionStorage.pplPatch = JSON.stringify(PATCH);
    return { ...r, ...patch };
  }
  const ALL = rows.map(r => { r = { ...r, ...PATCH[r.ppc] }; return expire({ ...r, kondisi: OLD[r.kondisi] || r.kondisi, picExtra: pplExtra(r).join(', ') }); }).filter(r => !r.deleted); // Hapus Draft
  // Drafter (role Konseptor) sees only the PPL they made, PPL where they are the PIC, and PPL of their own fungsi (SolDes fitur 10);
  // other roles see every PPL. shortcut: fungsi = the login KBO's fungsi (PPL_LOGIN_KBO) until HRIS is connected
  const seen = r => {
    const user = CURRENT_USER.name;
    if (CURRENT_USER.role === 'Approver') {
      const next = r.kondisi === 'Cancel' ? r.cancelApprover : r.approver[r.apprDone || 0];
      return r.status === 'Waiting' && next?.split(' - ')[0] === user;
    }
    if (pplPooler()) return r.oleh === user || pplEligible(r.kbo) || pplExtra(r).includes(user);
    return pplMasterAccess() || r.oleh === user || r.pic === user || r.fungsi === pplMyFungsi() || pplExtra(r).includes(user);
  };
  rows = ALL.filter(VIEW.rows).filter(seen);
  // the page a PPL is on now (a notification link may point at the page it was on before)
  const pageOf = r => r.status === 'Waiting' ? 'approval-ppl.html' : r.status === 'Draft' ? 'ppl-belum-dikirim.html' : 'daftar-ppl.html';
  const TIP = VIEW.steps?.[0][0].replace(/<\/?b>/g, '') || '';
  const sel = new Set(); // selected row ids

  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c} shrink-0" aria-hidden="true">${d}</svg>`;
  const STATUS_COLOR = PPL_STATUS_COLOR, KONDISI_COLOR = PPL_KONDISI_COLOR;
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const solid = c => `inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border font-medium text-white ${c} disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed`;
  const ACT_CLS = { '': btn2, black: 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-fg bg-fg text-bg font-medium hover:opacity-90 disabled:bg-raise disabled:border-line disabled:text-mute disabled:opacity-100 disabled:cursor-not-allowed', green: solid('border-emerald-600 bg-emerald-600 hover:bg-emerald-700'), red: solid('border-red-600 bg-red-600 hover:bg-red-700') };
  const statusBadge = pplStatusBadge;
  const WD_ICON = '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>', DEL_ICON = '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>';
  const ACT_ICON = { kat: '<path d="M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', reassign: '<path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>', takeout: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>', submit: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', approve: '<path d="M20 6 9 17l-5-5"/>', reject: '<path d="M18 6 6 18M6 6l12 12"/>', revise: '<path d="M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13"/>' };
  // status history of a PPL (oldest first). shortcut: built from the current status, kondisi and creation time until
  // the API gives the real log; a row may carry its own .history
  const now = () => plus(new Date(), 0);
  const plus = (v, h) => { const d = new Date(v); d.setHours(d.getHours() + h); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  // Kondisi: a PPL is New until it is fixed after a Reject, then Revise
  const who = r => (r.approver[r.approver.length - 1] || 'Approver').split(' - ')[0];
  // approval progress (BR-08): approvers in order Manager, then VP/SVP; r.apprDone = levels approved so far
  const lvOf = (r, i) => pplLevel(r.approver[i].split(' - ')[0], i);
  const stepOf = (r, i) => r.status === 'Approved' || (r.status === 'Waiting' && i < (r.apprDone || 0)) ? 'done' : r.status === 'Waiting' && r.kondisi !== 'Cancel' && i === (r.apprDone || 0) ? 'now' : '';
  const STEP = { done: ['Approved', 'green'], now: ['Menunggu', 'yellow'] };
  // shortcut: sample Rejected rows have no reason of their own
  const reason = r => r.catatan || 'Lengkapi rincian estimasi nilai anggaran dan ruang lingkup pekerjaan.';
  // Ubah: only a Draft (not sent yet, or sent back by Revise) can be changed; Rejected is final. Opens on Buat PPL (?edit=1)
  const editable = r => pplMaker() && !pplReadOnly(r) && r.status === 'Draft';
  // Approval (Revise, Reject, Approve) is for the Approver role only
  const APPROVE_KEYS = ['revise', 'reject', 'approve'], canApprove = () => CURRENT_USER.role === 'Approver';
  // a row's own actions follow its status, on every page it shows on (Reject last)
  const rowActs = r => (view === 'approval' && !canApprove()) || pplReadOnly(r) ? [] : editable(r) ? [['submit', 'Submit', '']]
    : r.status === 'Waiting' && canApprove() ? [...(r.kondisi === 'Cancel' ? [] : [['revise', 'Revise', 'black']]), ['approve', 'Approve', 'green'], ['reject', 'Reject', 'red']]
    : !pplMasterAccess() ? [] : r.status === 'Approved' && (!r.kategori || r.kategori === '-') ? [['kat', 'Kategorisasi PPL', '']]
    // already categorized (UCD-PPL-13): move it to another label, or take it out (back to PPL Belum di Kategorisasi)
    : r.status === 'Approved' ? [['reassign', 'Re-assign Kategorisasi', ''], ['takeout', 'Take-out Kategorisasi', 'red']] : [];
  // the approver's last return to the maker (pinned on Detail PPL and Ubah PPL); "Returned for Revision" marks a Revise - Draft
  // that came from it, not a draft revision the maker started on an Approved PPL
  const lastReturn = r => [...history(r)].reverse().find(h => h.aksi.startsWith('Dikembalikan'));
  const returned = r => r.status === 'Draft' && r.kondisi === 'Revise' && (!r.approved || !!r.revise);
  const ubah = r => { sessionStorage.pplEdit = JSON.stringify({ ...r, returned: returned(r) ? lastReturn(r) : null, statusLog: history(r) }); location.href = 'buat-ppl.html?edit=1'; };
  // Revise on an Approved PPL by its maker (not the approver's "Returned for Revision"): only in masa Conditional and while
  // the PPC has no DP3; a PPL still in its masa Periodic gets a pop-up instead of the form. Else Buat PPL ?revise=1.
  // The history so far is kept on the row from here (r.history), later steps go to r.events
  // also reached from Buat PPL › Conditional › Ubah PPL Periodic (?ubahPeriodic=)
  const revisi = async r => {
    if (pplHasDp3(r)) return pplInfo('PPL tidak dapat direvisi', `PPL ini sudah memiliki nomor DP3 (${r.dp3No}) sehingga tidak dapat diubah kembali. Penyesuaian dilakukan di modul DP3.`);
    if (pplMasaPeriodic(r) || !pplMasaConditional(r)) return pplInfo('PPL tidak dapat direvisi', `PPL yang sudah di-approve hanya bisa direvisi pada masa Conditional.${pplMasaPeriodic(r) ? ` PPL ${r.ppc} masih dalam masa Periodic.` : ''}`);
    sessionStorage.pplEdit = JSON.stringify({ ...r, history: r.history || history(r), events: r.history ? r.events || [] : [], statusLog: history(r) });
    location.href = 'buat-ppl.html?edit=1&revise=1';
  };
  const history = r => {
    if (r.history) return [...r.history, ...(r.events || [])];
    if (r.cancelFrom) r = { ...r, status: 'Approved', kondisi: r.cancelFrom }; // it was Approved before the cancel request; the rest is in r.events
    const rev = r.kondisi === 'Revise', end = plus(r.waktu, rev ? 50 : 26), why = reason(r);
    const h = [{ status: 'Draft', kondisi: 'New', aksi: 'PPL dibuat', oleh: r.oleh, at: r.waktu }];
    if (r.status === 'Draft' && !rev) return h;
    h.push({ status: 'Waiting', kondisi: 'New', aksi: 'Disubmit untuk persetujuan', oleh: r.oleh, at: plus(r.waktu, 2), catatan: r.approver.length ? `Menunggu persetujuan ${r.approver.map(a => a.split(' - ')[0]).join(', ')}` : '' });
    if (rev) { // sent back by Revise (r.revise when done on Approval PPL, else a sample one), then fixed and sent again
      const rv = r.revise || { oleh: who(r), at: plus(r.waktu, 26), catatan: why };
      h.push({ status: 'Draft', kondisi: 'Revise', aksi: 'Dikembalikan ke pembuat untuk direvisi', oleh: rv.oleh, at: rv.at, catatan: rv.catatan });
      if (r.status !== 'Draft') h.push({ status: 'Waiting', kondisi: 'Revise', aksi: 'Disubmit ulang setelah perbaikan', oleh: r.oleh, at: plus(rv.at, 4) });
    }
    // two approvers: the Manager approved first, then the VP/SVP (sample rows without their own events)
    const lv1 = r.approver.length > 1 && !(r.events || []).some(x => x.aksi.startsWith('Disetujui '));
    if (lv1 && (r.status === 'Approved' || r.apprDone)) h.push({ status: 'Waiting', kondisi: r.kondisi, aksi: `Disetujui ${lvOf(r, 0)}, menunggu ${lvOf(r, 1)}`, oleh: r.approver[0].split(' - ')[0], at: plus(end, -3) });
    if (r.status === 'Approved') h.push({ status: 'Approved', kondisi: r.kondisi, aksi: 'PPL disetujui', oleh: who(r), at: end, catatan: r.approveNote || '' });
    if (r.status === 'Rejected') h.push({ status: 'Rejected', kondisi: r.kondisi, aksi: 'PPL ditolak', oleh: who(r), at: end, catatan: why });
    // still Waiting when the masa Periodic ended: final (UCD-PPL-16)
    if (r.status === 'Expired') h.push({ status: 'Expired', kondisi: r.kondisi, aksi: 'Masa ' + r.rencana + ' berakhir', oleh: 'Sistem', at: end });
    // changes kept on the row (Withdraw, approver changed); a sample Withdraw row has none, so its Withdraw is made here
    const ev = r.events || (r.status === 'Withdraw' ? [{ status: 'Withdraw', kondisi: r.kondisi, aksi: 'PPL di-withdraw oleh pembuat', oleh: r.oleh, at: plus(r.waktu, rev ? 52 : 4), catatan: r.withdrawWhy }] : []);
    return [...h, ...ev].sort((a, b) => a.at < b.at ? -1 : 1);
  };
  const waktu = v => `${kitDmy(v.slice(0, 10))} ${v.slice(11, 16)}`;
  // shown as "Nama (email)", one line each, the email muted; without a stored name, the name is taken from the email
  const nameOf = m => m.split('@')[0].replace(/\d+$/, '').split(/[._-]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
  const approver = (a, r, i) => { const [n, m] = a.includes(' - ') ? a.split(' - ') : [nameOf(a), a], st = r && STEP[stepOf(r, i)];
    return `<div class="leading-5">${r ? `<span class="text-[12px] text-mute">${e(lvOf(r, i))}:</span> ` : ''}<span class="text-fg">${e(n)}</span> <span class="text-mute">(${e(m)})</span>${st ? ` ${kitBadge(st[0], { color: st[1], variant: 'outline' })}` : ''}</div>`; };

  document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="mx-auto max-w-[1500px] px-3 sm:px-4 lg:px-5 py-5">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h1 class="flex items-center gap-1.5 text-[17px] sm:text-[19px] font-medium">${VIEW.title}${TIP ? `<button id="plInfo" type="button" aria-label="Informasi ${VIEW.title}" aria-haspopup="dialog" title="Informasi ${VIEW.title}" class="grid place-items-center w-6 h-6 rounded-full text-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent">${svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', 'w-4 h-4')}</button>` : ''}</h1>
      <div class="flex flex-wrap items-center gap-2">
        <span id="plKatWrap" class="inline-flex gap-2" title="${TIP}">${VIEW.acts.map(([k, l, c]) => `<button type="button" data-act="${k}" class="${ACT_CLS[c]}" aria-describedby="plKatTip" disabled>${svg(ACT_ICON[k])}${l} <span data-n class="tabular-nums">(0)</span></button>`).join('')}<span id="plKatTip" class="sr-only">${TIP}</span></span>
        <button id="plDlTpl" type="button" class="${btn2}${VIEW.noCreate ? ' !hidden' : ''}">${svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M12 18v-6M9 15l3 3 3-3"/>')}Download Template</button>
        <button id="plExport" type="button" class="${btn2}">${svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>')}Export</button>
        <button id="plImport" type="button" class="${btn2}${VIEW.noCreate ? ' !hidden' : ''}">${svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>')}Import</button>
        <button id="plNew" type="button" class="${btn1}${VIEW.noCreate ? ' !hidden' : ''}">${svg('<path d="M12 5v14M5 12h14"/>')}Buat PPL</button>
      </div>
    </div>
    ${KAT ? `<div id="plKTabs"><div role="tablist" aria-label="Kategorisasi PPL" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
      ${['PPL Belum di Kategorisasi', 'Master Kategorisasi'].map((l, i) => `<button type="button" role="tab" id="plKT${i}" aria-controls="plKP${i}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}<span class="px-2 py-0.5 rounded-lg bg-hover text-[12.5px] font-normal tabular-nums text-mute" data-kn="${i}">${i ? MASTER.length : rows.length}</span></button>`).join('')}
    </div><div role="tabpanel" id="plKP0" aria-labelledby="plKT0">` : ''}
    <section data-table class="min-w-0 rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="plH">
      <h2 id="plH" class="px-2.5 pt-1.5 pb-2 text-[14px] font-medium">Daftar Procurement Plan</h2>
      <div data-toolbar class="flex flex-wrap items-start gap-2 px-1 pb-2"></div>
      <div class="rounded-lg bg-card border border-line scroll-x"><table id="plTable" class="w-max min-w-full text-[13px]"></table></div>
      <div data-footer></div>
    </section>
    ${KAT ? `</div><div role="tabpanel" id="plKP1" aria-labelledby="plKT1" tabindex="0" hidden>
      <section data-table class="min-w-0 rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="plMH">
        <h2 id="plMH" class="px-2.5 pt-1.5 pb-2 text-[14px] font-medium">Master Kategorisasi</h2>
        <div data-toolbar class="flex flex-wrap items-start gap-2 px-1 pb-2"></div>
        <div class="rounded-lg bg-card border border-line scroll-x"><table id="plMaster" class="w-full text-[13px]"></table></div>
        <div data-footer></div>
      </section>
    </div></div>` : ''}
  </div>
  <dialog id="plDlg" aria-labelledby="plDlgH" class="w-[calc(100vw-24px)] max-w-[880px] h-[calc(100vh-48px)] max-h-[860px] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
    <div class="flex flex-col h-full">
    <div class="flex items-center justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-line">
      <div class="min-w-0"><h3 id="plDlgH" class="text-[15px] font-medium">Detail PPL</h3><p id="plDlgSub" class="mt-0.5 text-[12.5px] text-mute"></p></div>
      <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg">${svg('<path d="M18 6 6 18M6 6l12 12"/>', 'w-4 h-4')}</button>
    </div>
    <div id="plDlgTabs" class="flex-1 min-h-0 flex flex-col">
      <div role="tablist" aria-label="Detail PPL" class="flex gap-1 px-5 pt-2 overflow-x-auto shrink-0 shadow-[inset_0_-1px_0_rgb(var(--line))]">
        ${['Form PPL', 'Riwayat Perubahan Data', 'Riwayat Persetujuan', 'Riwayat Status'].map((l, i) => `<button type="button" role="tab" id="plDT${i}" aria-controls="plDP${i}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}${i ? `<span data-dn="${i}" class="px-2 py-0.5 rounded-lg bg-hover text-[12.5px] font-normal tabular-nums text-mute"></span>` : ''}</button>`).join('')}
      </div>
      ${[0, 1, 2, 3].map(i => `<div role="tabpanel" id="plDP${i}" aria-labelledby="plDT${i}" tabindex="0" class="flex-1 min-h-0 overflow-y-auto px-5 py-4 bg-bg/40"${i ? ' hidden' : ''}></div>`).join('')}
    </div>
    <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line"><button type="button" data-close class="h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover">Close</button><button type="button" id="plHapus" class="${ACT_CLS.red}">${svg(DEL_ICON)}Hapus</button><button type="button" id="plDiscard" class="${ACT_CLS.red}">${svg(WD_ICON)}<span>Withdraw</span></button><button type="button" id="plWd" class="${ACT_CLS.red}">${svg(WD_ICON)}Withdraw</button><button type="button" id="plCancel" class="${ACT_CLS.red}">${svg(WD_ICON)}Cancel</button><button type="button" id="plRevisi" class="${ACT_CLS.black}">${svg(ACT_ICON.revise)}Revise</button>${[['revise', 'Revise', 'black'], ['reject', 'Reject', 'red'], ['approve', 'Approve', 'green']].map(([k, l, c]) => `<button type="button" data-decide="${k}" class="${ACT_CLS[c]}">${svg(ACT_ICON[k])}${l}</button>`).join('')}<button type="button" id="plEdit" class="${btn1}">${svg('<path d="M21.17 6.81a1 1 0 0 0-3.99-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4"/>')}Edit</button></div>
    </div>
  </dialog>`);

  if (VIEW.steps) {
    document.body.insertAdjacentHTML('beforeend', `<dialog id="plGuide" aria-labelledby="plGuideTitle" class="w-[calc(100vw-24px)] max-w-[510px] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
      <div class="flex flex-col max-h-[85dvh]">
        <h2 id="plGuideTitle" class="px-5 py-4 border-b border-line text-[15px] font-medium">${VIEW.guideTitle}</h2>
        <div id="plGuideBody" class="overflow-y-auto px-5 py-4 text-[13px] leading-5 text-soft">
          <h3 class="font-semibold text-fg">Satu PPL</h3>
          <p class="mt-1">Klik tombol tiga titik (…) di kolom <b>Action</b> pada baris PPL, lalu pilih ${VIEW.singleAction}. Lanjutkan ke langkah 3.</p>
          <h3 class="mt-4 font-semibold text-fg">Beberapa PPL sekaligus (bulk)</h3>
          <ol class="list-decimal pl-5 mt-2 space-y-4 marker:font-semibold marker:text-accent">
            ${VIEW.steps.map(([label, shot]) => `<li class="pl-1">${label}${shot ? `<img class="mt-2 max-w-full rounded-lg border border-line" src="assets/ppl-info/${document.body.dataset.view}-${shot}.png" alt="">` : ''}</li>`).join('')}
          </ol>
        </div>
        <div class="flex justify-end border-t border-line px-5 py-3"><button type="button" data-close class="${btn1}">Tutup</button></div>
      </div>
    </dialog>`);
    const guide = kitDialog($('plGuide'));
    $('plInfo').onclick = () => {
      guide.open();
      $('plGuideBody').scrollTop = 0;
    };
  }
  const table = kitTable($('plTable'), [
    ['ppc', 'PPC', true],
    ['judul', 'Judul Pengadaan', true],
    ['rencana', 'Jenis PPL', true, true],
    ['kondisi', 'Kondisi PPL', true, true],
    ['status', 'Status PPL', true, true],
    ['dp3No', 'Nomor DP3', true],
    ['dp3', 'Status DP3', true, true],
    ['kategori', 'Kategorisasi', true, true],
    ['kbo', 'Nama KBO', true, true],
    ['waktu', 'Tanggal Buat PPL', true],
    ['pic', 'PIC Penanggung Jawab', true, true],
    ['picExtra', 'PIC Tambahan', false],
    ['pelaksana', 'Pelaksana', true, true],
    ['approver', 'Approver PPL', false],
    ['fungsi', 'Nama Fungsi', true, true],
    ['jenis', 'Jenis Pengadaan', true, true],
    ['oleh', 'Dibuat Oleh', true, true],
    ['tahun', 'Tahun Periode', true, true],
  ], rows, {
    numbered: true, empty: 'Belum ada PPL.', // columns with a fixed set of values list all of them in their filter, also when no PPL has one now (kit standard)
    filterOptions: { kondisi: Object.keys(KONDISI_COLOR), status: Object.keys(STATUS_COLOR), rencana: PPL_F.rencana[3], jenis: PPL_F.jenis[3] },
    toolbar: { label: 'PPL', search: ['ppc', 'judul', 'rencana', 'status', 'kondisi', 'dp3No', 'dp3', 'kategori', 'waktu', 'pic', 'picExtra', 'pelaksana', 'approver', 'fungsi', 'jenis', 'oleh', 'tahun', 'kbo'] },
    render: (r, k) => k === 'ppc' ? `<span data-id="${r.id}" class="font-medium text-fg">${e(r.ppc)}</span>`
      : k === 'status' ? statusBadge(r)
      : k === 'kondisi' ? kitBadge(r.kondisi, { color: KONDISI_COLOR[r.kondisi], variant: 'outline' })
      : k === 'waktu' ? waktu(r.waktu)
      : k === 'dp3No' ? (r.dp3No ? `<span class="tabular-nums">${e(r.dp3No)}</span>` : '<span class="text-mute">-</span>')
      : k === 'kbo' || k === 'judul' || k === 'fungsi' ? `<div class="whitespace-normal min-w-[180px] max-w-[260px]">${e(r[k])}</div>`
      : k === 'approver' ? `<div class="whitespace-normal min-w-[280px] space-y-0.5">${r.kondisi === 'Cancel' && r.cancelApprover ? approver(r.cancelApprover) : r.approver.map((a, i) => approver(a, r, i)).join('')}</div>` // a cancel request waits on its own approver
      : e(r[k]),
    actions: r => [
      { key: 'detail', label: 'View Detail', icon: svg('<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>') },
      ...(view !== 'approval' && pplCanWithdraw(r) ? [{ key: 'withdraw', label: 'Withdraw', icon: svg(WD_ICON) }] : []),
      ...(pplCanRevise(r) ? [{ key: 'revisi', label: 'Revise', icon: svg(ACT_ICON.revise) }] : []),
      ...(pplCanCancel(r) ? [{ key: 'cancel', label: 'Cancel', icon: svg(WD_ICON) }] : []),
      ...(editable(r) ? [{ key: 'ubah', label: 'Edit', icon: svg('<path d="M21.17 6.81a1 1 0 0 0-3.99-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4"/>') }] : []),
      ...(pplCanDiscard(r) ? [{ key: 'discard', label: r.approved ? 'Batalkan Revisi' : 'Withdraw', icon: svg(WD_ICON) }] : []),
      ...(pplCanDelete(r) ? [{ key: 'hapus', label: 'Hapus', icon: svg(DEL_ICON), tone: 'red' }] : []),
      ...rowActs(r).map(([key, label, c]) => ({ key, label, icon: svg(ACT_ICON[key]), tone: c })),
    ],
    onAction: rowAction,
  });
  const previewCancel = async r => {
    if (r.cancelDocHref) return kitPreviewDoc({ href: r.cancelDocHref, name: r.cancelDoc, sub: 'Dokumen Evidence Cancel' });
    try {
      const file = r.cancelDocId && await pplEvidenceGet(r.cancelDocId);
      if (!file) return kitToast('Isi dokumen evidence belum tersedia.', 'error');
      const href = URL.createObjectURL(file);
      await kitPreviewDoc({ href, name: r.cancelDoc, sub: 'Dokumen Evidence Cancel' });
      $('kitPrev').addEventListener('close', () => URL.revokeObjectURL(href), { once: true });
    } catch { kitToast('Dokumen evidence gagal dibuka.', 'error'); }
  };
  // row Action menu; also opened from a notification link (?ppc=…)
  function rowAction(key, r) {
    if (!seen(r) || (key !== 'detail' && pplReadOnly(r))) return;
    if (key === 'ubah') return ubah(r);
    if (key === 'cancel') return askCancel(r);
    if (key === 'revisi') return revisi(r);
    if (key === 'discard') return discard(r);
    if (key === 'hapus') return hapus(r);
    if (key === 'withdraw') { sessionStorage.pplEdit = JSON.stringify({ ...r, statusLog: history(r) }); location.href = 'buat-ppl.html?edit=1&withdraw=1'; return; }
    if (['submit', 'kat', 'reassign', 'takeout', ...APPROVE_KEYS].includes(key)) return act(key, [r]);
    if (key === 'detail') {
      // Form PPL tab: status first, then every field in the boxes of the form (ppl-shared.js), read only
      const f = pplFormOf(r), changes = r.changes || [], H = history(r), decisions = pplDecisions(H);
      const kv = (l, v, wide) => `<div class="min-w-0${wide ? ' sm:col-span-2' : ''}"><dt class="text-[12px] text-mute">${l}</dt><dd class="mt-0.5 font-medium break-words">${v}</dd></div>`;
      const box = (title, body) => `<section class="rounded-lg border border-line bg-card px-5 py-4"><h4 class="mb-3 text-[14px] font-semibold">${title}</h4><dl class="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">${body}</dl></section>`;
      const ref = PPL_PERIODIC.find(p => p[0] === f.refPpc);
      const txt = v => `<span class="font-normal text-soft whitespace-pre-line">${e(v)}</span>`;
      const doc = n => `<span class="inline-flex items-center gap-1.5 font-normal text-soft">${svg('<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>', 'w-3.5 h-3.5 text-mute')}${e(n)}</span>`;
      const evidence = n => `<span class="inline-flex flex-wrap items-center gap-2">${doc(n)}${kitViewDocBtn({ name: n, attrs: 'data-cancel-doc' })}</span>`;
      const rt = returned(r) && lastReturn(r);
      const rv = r.kondisi === 'Revise' && !rt && lastReturn(r);
      const value = k => k === 'refPpc' && ref ? `${e(ref[0])} · ${e(ref[1])}` : k === 'justKet' && f[k] ? `<span class="font-normal whitespace-pre-line">${e(f[k])}</span>`
        : k === 'nilai' && f.nilai && f.cur ? `${e(f.cur)} ${e(f.nilai)}` : k === 'ruangLingkup' && f[k] ? `<span class="font-normal whitespace-pre-line">${e(f[k])}</span>` : pplShow(k, f[k] === '-' ? '' : f[k]);
      $('plDlgSub').textContent = `PPC ${r.ppc} · ${r.judul}`;
      $('plDP0').innerHTML = `<div class="space-y-3">${review(r, f, changes, doc, evidence)}${box('Status PPL', kv('PPC', e(r.ppc)) + kv('Kondisi PPL', kitBadge(r.kondisi, { color: KONDISI_COLOR[r.kondisi], variant: 'outline' })) + kv('Status PPL', statusBadge(r))
        + kv('Status DP3', e(r.dp3)) + kv('Kategorisasi', e(r.kategori)) + kv('Dibuat Oleh', e(r.oleh)) + kv('Tanggal Buat PPL', waktu(r.waktu))
        + (r.status === 'Rejected' ? kv('Alasan Reject', txt(reason(r)), true) : '')
        + (rv?.catatan ? kv('Alasan Revise', txt(rv.catatan), true) : '')
        + (r.approved && r.reviseWhy ? kv('Justifikasi Revisi', txt(r.reviseWhy), true) : '') + (r.approved && r.reviseDoc ? kv('Dokumen Justifikasi Revisi', doc(r.reviseDoc), true) : '')
        + (r.status === 'Waiting' && r.resubmitWhy ? kv('Alasan Perubahan (Re-Submit)', txt(r.resubmitWhy), true) : '')
        + (r.status === 'Withdraw' && r.withdrawWhy ? kv('Alasan Withdraw', txt(r.withdrawWhy), true) : '')
        + (r.cancelWhy ? kv('Alasan Cancel', txt(r.cancelWhy), true) : '') + (r.cancelDoc ? kv('Dokumen Evidence Cancel', evidence(r.cancelDoc), true) : '')
        + (r.cancelApprover ? kv('Approver Pengajuan Cancel', approver(r.cancelApprover), true) : '')
        + (r.cancelReject ? kv('Alasan Penolakan Cancel', `<span class="font-normal text-soft">${e(r.cancelReject)}</span>`, true) : '')
        + kv('Nomor DP3', r.dp3No ? e(r.dp3No) : '<span class="text-mute">-</span>')
        + (r.approver.length && r.kondisi !== 'Cancel' ? kv('Progres Approval', `<div class="space-y-1 font-normal">${r.approver.map((a, i) => approver(a, r, i)).join('')}</div>`, true) : ''))}
        ${PPL_GROUPS.map(([title, keys, full = []]) => [title, keys.filter(k => pplShown(k, f)), full]).filter(g => g[1].length) // fields that do not apply are left out
          .map(([title, keys, full]) => box(e(title), keys.map(k => kv(e(PPL_F[k][0]), value(k), full.includes(k))).join(''))).join('')}</div>`;
      $('plDP0').querySelectorAll('[data-cancel-doc]').forEach(b => b.onclick = () => previewCancel(r));
      $('plDP1').innerHTML = pplChangesHTML(changes);
      $('plDP2').innerHTML = pplDecisionsHTML(decisions);
      $('plDlg').querySelector('[data-dn="1"]').textContent = pplSaves(changes).length;
      $('plDlg').querySelector('[data-dn="2"]').textContent = decisions.length;
      $('plDP3').innerHTML = pplStatusHTML(H.reverse());
      $('plDlg').querySelector('[data-dn="3"]').textContent = H.length;
      detailTabs.show(0);
      $('plDP0').scrollTop = 0;
      $('plSeeChanges')?.addEventListener('click', () => { detailTabs.show(1); $('plDP1').scrollTop = 0; $('plDT1').focus(); });
      pplMarkNew($('plDlg').querySelector('[data-dn="3"]'), $('plDT3'), returned(r));
      $('plEdit').classList.toggle('!hidden', !editable(r));
      $('plEdit').onclick = () => ubah(r);
      // Revise, Reject, Approve on a Waiting PPL for the Approver role, the same as the row actions; the popup closes once one is done
      const decide = r.status === 'Waiting' && canApprove();
      $('plDlg').querySelectorAll('[data-decide]').forEach(b => { b.classList.toggle('!hidden', !decide || (b.dataset.decide === 'revise' && r.kondisi === 'Cancel')); b.onclick = async () => { if (await act(b.dataset.decide, [r])) kitDialog($('plDlg')).close(); }; });
      // maker buttons follow Kondisi - Status (SolDes Tabel 9): Withdraw opens Form Withdraw, Revise, Cancel, Batalkan Revisi / Withdraw, Hapus
      $('plWd').classList.toggle('!hidden', view === 'approval' || !pplCanWithdraw(r));
      $('plWd').onclick = () => rowAction('withdraw', r);
      $('plRevisi').classList.toggle('!hidden', !pplCanRevise(r));
      $('plRevisi').onclick = () => revisi(r);
      $('plCancel').classList.toggle('!hidden', !pplCanCancel(r));
      $('plCancel').onclick = async () => { if (await askCancel(r)) kitDialog($('plDlg')).close(); };
      $('plDiscard').classList.toggle('!hidden', !pplCanDiscard(r));
      $('plDiscard').lastChild.textContent = r.approved ? 'Batalkan Revisi' : 'Withdraw';
      $('plDiscard').onclick = async () => { if (await discard(r)) kitDialog($('plDlg')).close(); };
      $('plHapus').classList.toggle('!hidden', !pplCanDelete(r));
      $('plHapus').onclick = async () => { if (await hapus(r)) kitDialog($('plDlg')).close(); };
      return kitDialog($('plDlg')).open();
    }
  }

  function review(r, f, changes, doc, evidence) {
    if (r.status !== 'Waiting') return '';
    const cancel = r.kondisi === 'Cancel';
    const returnEvent = lastReturn(r);
    const resubmitEvent = [...history(r)].reverse().find(h => h.aksi.startsWith('Re-Submit dari Form Withdraw'));
    const resubmit = !cancel && !!r.resubmitWhy && !!resubmitEvent && (!returnEvent || resubmitEvent.at > returnEvent.at);
    const returned = !cancel && !resubmit && r.kondisi === 'Revise' && (!!r.revise || !r.approved);
    if (!cancel && !resubmit && !returned && !r.approved && r.rencana !== 'Conditional') return '';
    const reason = cancel ? r.cancelWhy : resubmit ? r.resubmitWhy : returned ? returnEvent?.catatan || r.revise?.catatan || r.catatan
      : r.approved ? r.reviseWhy : f.justKet;
    const file = cancel ? r.cancelDoc : returned || resubmit ? '' : r.approved ? r.reviseDoc : f.justDoc;
    const sample = r.ppc === '26000103' && !Object.hasOwn(PATCH[r.ppc] || {}, 'reviseDoc') && !returned && !resubmit && !cancel;
    let fields = [];
    if (!cancel && (r.approved || returned || resubmit)) {
      if (r.approved) {
        const old = pplFormOf(r.approved);
        fields = Object.keys(PPL_F).filter(k => (old[k] || '') !== (f[k] || '')).map(field => ({ field, dari: old[field], ke: f[field] }));
      } else if (resubmit && r.resubmitBase) {
        fields = Object.keys(PPL_F).filter(k => (r.resubmitBase[k] || '') !== (f[k] || '')).map(field => ({ field, dari: r.resubmitBase[field], ke: f[field] }));
      } else fields = pplNetChanges(returnEvent ? changes.filter(c => c.at >= returnEvent.at) : changes);
    }
    const attachment = 'mt-3 inline-flex max-w-full items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-[13px] [overflow-wrap:anywhere]';
    const title = canApprove() ? 'Perlu ditinjau sebelum menyetujui' : 'Ringkasan pengajuan';
    return `<section class="rounded-lg border border-line bg-gradient-to-b from-blue-100/50 to-blue-50/30 dark:from-blue-950/50 dark:to-blue-900/10" aria-labelledby="plRvH">
      <h4 id="plRvH" class="px-4 pt-4 text-black dark:text-fg font-semibold text-[15px]">${title}</h4>
      <div class="p-4 space-y-3">
        ${reason || file ? `<div class="rounded-lg border ${cancel ? 'border-red-500/30 bg-red-500/10' : returned ? 'border-amber-500/30 bg-amber-100 dark:bg-amber-950' : !fields.length ? 'border-amber-500/30 bg-amber-500/10' : 'border-line bg-card/80'} px-4 py-3 break-words">
          <h5 class="text-[14px] font-medium text-fg">${cancel ? 'Alasan Pembatalan' : resubmit ? 'Alasan Perubahan' : returned ? 'Catatan Approver' : r.approved ? 'Justifikasi Perubahan' : 'Justifikasi Pengajuan'}</h5>
          ${reason ? `<p class="mt-1 whitespace-pre-line">${e(reason)}</p>` : ''}
          ${sample ? `<a class="${attachment} hover:bg-hover" href="assets/ppl-info/Justifikasi_Ubah_2026-11-23.pdf" download aria-label="Unduh ${e(file)}">${doc(file)}${svg('<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>','w-4 h-4')}</a>`
            : file ? `<div class="${attachment}">${cancel ? evidence(file) : doc(file)}</div>` : ''}
        </div>` : ''}
        ${fields.length ? `<h5 class="text-[14px] font-medium text-fg">${r.approved && !resubmit ? 'Perubahan dari versi Approved' : 'Perubahan Data'}</h5>${pplDiffHTML(fields)}` : r.approved && !resubmit ? '<p>Tidak ada perubahan dari versi Approved.</p>' : ''}
        ${!cancel && changes.length ? '<button id="plSeeChanges" type="button" class="font-medium text-accent hover:underline">Lihat seluruh riwayat perubahan ›</button>' : ''}
      </div>
    </section>`;
  }
  const detailTabs = kitTabs($('plDlgTabs'));
  // Kategorisasi PPL sits in the table toolbar, on the right of the search bar (the kit fills the toolbar once, at creation).
  // The tooltip (title) is on a wrapper because a disabled button gets no hover in some browsers
  $('plKatWrap').classList.add('ml-auto'); document.querySelector('[data-table] [data-toolbar]').append($('plKatWrap'));
  // Export and Import sit in the table toolbar (top right, before the selection buttons) instead of the page header
  $('plKatWrap').classList.remove('ml-auto'); (VIEW.noCreate ? $('plExport') : $('plDlTpl')).classList.add('ml-auto'); $('plKatWrap').before($('plDlTpl'), $('plImport'), $('plExport')); // ml-auto: the first visible one


  // checkbox column before No.: the kit table has none, so a cell is added to every row after each render
  const t = $('plTable');
  // the selection count shows on the selection buttons (disabled with nothing ticked)
  const counter = () => $('plKatWrap').querySelectorAll('[data-act]').forEach(b => { b.querySelector('[data-n]').textContent = `(${sel.size})`; b.disabled = !sel.size; });
  const ok = id => { const r = rows.find(r => r.id === id); return r && !pplReadOnly(r) && VIEW.ok(r); };
  const visibleIds = () => [...t.querySelectorAll('tbody [data-id]')].map(x => +x.dataset.id).filter(ok);
  const syncAll = () => { const all = t.querySelector('[data-selall]'), ids = visibleIds(), n = ids.filter(id => sel.has(id)).length; if (all) { all.checked = !!ids.length && n === ids.length; all.indeterminate = n > 0 && n < ids.length; all.disabled = !ids.length; } };
  const addBoxes = () => {
    const head = t.querySelector('thead tr');
    if (head && !head.querySelector('[data-selcell]')) head.insertAdjacentHTML('afterbegin', '<th scope="col" data-selcell class="w-10 py-2 pl-3 pr-0 text-left"><input type="checkbox" class="cb align-middle" data-selall aria-label="Pilih semua PPL di halaman ini"></th>');
    t.querySelectorAll('tbody tr').forEach(tr => {
      if (tr.querySelector('[data-selcell]')) return;
      const id = tr.querySelector('[data-id]')?.dataset.id;
      if (!id) { const td = tr.querySelector('td[colspan]'); if (td) { td.colSpan += 1; td.setAttribute('data-selcell', ''); } return; } // empty state row
      tr.insertAdjacentHTML('afterbegin', `<td data-selcell class="py-2 pl-3 pr-0"${ok(+id) ? '' : ' title="Hanya PPL berstatus Approved yang bisa dipilih"'}><input type="checkbox" class="cb align-middle" data-sel="${id}" aria-label="Pilih PPL ${e(rows.find(r => r.id === +id).ppc)}" ${sel.has(+id) ? 'checked' : ''} ${ok(+id) ? '' : 'disabled'}></td>`);
      tr.classList.toggle('!bg-accent/5', sel.has(+id));
    });
    syncAll();
  };
  if (SELECT) { new MutationObserver(addBoxes).observe(t, { childList: true, subtree: true }); addBoxes(); } // Daftar PPL: no checkboxes
  let katOpen = null, mtable = null;
  // Jumlah PPL in Master Kategorisasi follows every assign, re-assign and take-out (to: the new master row, or null)
  const katMove = (list, to) => {
    list.forEach(r => { const m = MASTER.find(x => x.nama === r.kategori); if (m) m.jumlah = Math.max(0, m.jumlah - 1); });
    if (to) to.jumlah += list.length;
    sessionStorage.pplMaster = JSON.stringify(MASTER);
  }; // Kategorisasi popup (every page); Master Kategorisasi table (Kategorisasi PPL only)
  if (KAT) {
    kitTabs($('plKTabs'));
    const wrap = (v, w) => `<div class="whitespace-normal min-w-[200px] ${w}">${e(v)}</div>`; // long text wraps instead of widening the table
    mtable = kitTable($('plMaster'), [['nama', 'Nama Kategorisasi', true, true], ['usulan', 'Usulan Sentralisasi', true, true], ['strategi', 'Strategi Pemenuhan PPL', true, true], ['jumlah', 'Jumlah PPL', true]], MASTER, {
      numbered: true, empty: 'Belum ada kategorisasi.', toolbar: { label: 'kategorisasi' },
      render: (r, k) => k === 'jumlah' ? `<span class="tabular-nums">${r.jumlah}</span>` : k === 'nama' ? `<span class="font-medium text-fg">${e(r.nama)}</span>` : wrap(r[k], k === 'strategi' ? 'max-w-[460px]' : 'max-w-[300px]'),
    });
    const exp = $('plExport').cloneNode(true); exp.id = 'plMExport'; exp.classList.add('ml-auto');
    $('plMaster').closest('[data-table]').querySelector('[data-toolbar]').append(exp);
    exp.addEventListener('click', () => kitDownload(csv([['No.', 'Nama Kategorisasi', 'Usulan Sentralisasi', 'Strategi Pemenuhan PPL', 'Jumlah PPL'], ...MASTER.map((m, i) => [i + 1, m.nama, m.usulan, m.strategi, m.jumlah])]), `Master Kategorisasi ${stamp()}.csv`));
  }
  {

    // Kategorisasi popup (bulk button or one row's Action). The three fields are linked through Master Kategorisasi:
    // Usulan Sentralisasi (those in the master) → Nama Kategorisasi (master rows with that usulan) → Strategi Pemenuhan PPL
    // (that row's). Saving adds the PPL to that row's Jumlah PPL
    const lab = txt => `<span class="block mb-1.5 text-[12.5px] text-fg">${txt}<span class="text-red-500" aria-hidden="true"> *</span></span>`;
    const err = id => `<p id="${id}Err" class="hidden mt-1 text-[12px] text-red-500" role="alert"></p>`;
    const field = (id, l) => `<div>${lab(l)}<button id="${id}" type="button" aria-label="${l}" aria-describedby="${id}Err" class="ddb w-full !h-9 disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed"></button>${err(id)}</div>`;
    document.body.insertAdjacentHTML('beforeend', `<dialog id="plKatDlg" aria-labelledby="plKatH" class="w-[calc(100vw-24px)] max-w-[600px] max-h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
      <form method="dialog" novalidate class="flex flex-col max-h-[calc(100vh-48px)]">
        <div class="flex items-center gap-3 px-5 pt-4 pb-3.5 border-b border-line">
          <div class="min-w-0 flex-1"><h3 id="plKatH" class="text-[15px] font-medium">Kategorisasi PPL</h3><p id="plKatSub" class="mt-0.5 text-[12.5px] text-mute truncate"></p></div>
          <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${svg('<path d="M18 6 6 18M6 6l12 12"/>', 'w-4 h-4')}</button>
        </div>
        <div class="px-5 py-4 overflow-y-auto space-y-3.5">
          ${field('kUsulan', 'Usulan Sentralisasi')}${field('kNama', 'Nama Kategorisasi')}${field('kStrategi', 'Strategi Pemenuhan PPL')}
        </div>
        <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line">
          <button type="button" data-close class="h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover">Cancel</button>
          <button type="submit" class="${btn1}">Save</button>
        </div>
      </form>
    </dialog>`);
    const dlg = kitDialog($('plKatDlg'));
    const showErr = (id, msg) => { const p = $(id + 'Err'); p.textContent = msg || ''; p.classList.toggle('hidden', !msg); $(id).classList.toggle('!border-red-500', !!msg); };
    const lock = (id, on, ph) => { $(id).disabled = on; $(id).dataset.placeholder = ph; };
    const row = () => MASTER.find(m => String(m.id) === nama.get()[0]);
    // lock first: the dropdown shows its placeholder when it repaints
    const fillStrategi = () => { const m = row(); lock('kStrategi', !m, m ? '' : 'Pilih nama kategorisasi dulu'); strategi.options(m ? [[m.strategi, m.strategi]] : []); strategi.set(m ? [m.strategi] : []); };
    const fillNama = () => {
      const u = usulan.get()[0];
      lock('kNama', !u, u ? 'Pilih nama kategorisasi' : 'Pilih usulan sentralisasi dulu');
      nama.options(MASTER.filter(m => m.usulan === u).map(m => [String(m.id), m.nama])); nama.set([]); fillStrategi();
    };
    const usulan = kitDropdown($('kUsulan'), [], { onChange: () => { showErr('kUsulan'); fillNama(); } });
    const nama = kitDropdown($('kNama'), [], { onChange: () => { showErr('kNama'); fillStrategi(); } });
    const strategi = kitDropdown($('kStrategi'), [], { onChange: () => showErr('kStrategi') });
    let picked = [], re = false;
    katOpen = (list, reassign = false) => {
      picked = list; re = reassign;
      $('plKatH').textContent = re ? 'Re-assign Kategorisasi' : 'Kategorisasi PPL';
      $('plKatSub').textContent = `${list.length} PPL: ${list.map(r => r.ppc).join(', ')}${re ? ` · saat ini: ${[...new Set(list.map(r => r.kategori))].join(', ')}` : ''}`;
      lock('kUsulan', !MASTER.length, MASTER.length ? 'Pilih usulan sentralisasi' : 'Master Kategorisasi masih kosong');
      usulan.options([...new Set(MASTER.map(m => m.usulan))].map(u => [u, u])); usulan.set([]);
      fillNama(); ['kUsulan', 'kNama', 'kStrategi'].forEach(id => showErr(id));
      dlg.open();
    };
    $('plKatDlg').querySelector('form').addEventListener('submit', ev => {
      ev.preventDefault();
      const m = row();
      showErr('kUsulan', usulan.get()[0] ? '' : 'Pilih usulan sentralisasi.');
      showErr('kNama', m ? '' : 'Pilih nama kategorisasi.');
      showErr('kStrategi', strategi.get()[0] ? '' : 'Pilih strategi pemenuhan PPL.');
      if (!m) return;
      if (re && picked.every(r => r.kategori === m.nama)) return showErr('kNama', 'Pilih kategorisasi lain dari kategorisasi saat ini.');
      katMove(picked, m);
      dlg.close();
      done(picked, { kategori: m.nama }, re ? `${picked.length} PPL berhasil di-re-assign ke ${m.nama}` : `${picked.length} PPL berhasil dikategorisasi ke ${m.nama}`);
      if (KAT) { mtable.setRows(MASTER); document.querySelector('[data-kn="0"]').textContent = rows.length; }
    });
  }
  t.addEventListener('change', ev => {
    const one = ev.target.closest('[data-sel]'), all = ev.target.closest('[data-selall]');
    if (one) { const id = +one.dataset.sel; one.checked ? sel.add(id) : sel.delete(id); one.closest('tr').classList.toggle('!bg-accent/5', one.checked); }
    if (all) visibleIds().forEach(id => { all.checked ? sel.add(id) : sel.delete(id); const c = t.querySelector(`[data-sel="${id}"]`); c.checked = all.checked; c.closest('tr').classList.toggle('!bg-accent/5', all.checked); });
    syncAll(); counter();
  });

  // shortcut: header actions have no backend yet; they confirm what they would do
  // sent / approved / rejected PPL leave this page; the change is kept for the session (PATCH). Reject keeps Kondisi; it becomes Revise when the PPL is fixed (Buat PPL)
  const done = (picked, patch, msg) => { // patch: an object, or a function of the row
    picked.forEach(r => { PATCH[r.ppc] = { ...PATCH[r.ppc], ...(typeof patch === 'function' ? patch(r) : patch) }; });
    sessionStorage.pplPatch = JSON.stringify(PATCH);
    const ids = new Set(picked.map(r => r.id));
    rows = rows.map(r => ids.has(r.id) ? { ...r, ...PATCH[r.ppc] } : r).filter(VIEW.rows).filter(seen); ids.forEach(id => sel.delete(id)); counter(); table.setRows(rows);
    kitToast(msg);
  };
  // the maker asks to cancel an Approved PPL (reason required); it waits on Approval PPL as Cancel - Waiting
  const askCancel = async r => {
    const block = pplCancelBlock(r); if (block) { await pplInfo('PPL tidak eligible untuk Cancel', block); return false; }
    const res = await pplAskCancel(r); if (!res) return false;
    try { res.evidenceId = await pplEvidencePut(res.evidenceFile); }
    catch { kitToast('Dokumen evidence gagal disimpan. Coba ajukan kembali.', 'error'); return false; }
    done([r], pplCancelPatch(r, res), `Pengajuan cancel PPL ${r.ppc} dikirim ke ${res.approver || 'approver'}`);
    return true;
  };
  // Revise - Draft: Batalkan Revisi (back to the Approved version) or Withdraw (Revise - Withdraw, final), Ya / Tidak first
  const discard = async r => {
    if (!(await pplAskWithdraw(r))) return false;
    const p = pplWithdraw(r); PATCH[r.ppc] = p;
    done([r], p, r.approved ? `Revisi PPL ${r.ppc} dibatalkan, PPL kembali ke versi Approved` : `PPL ${r.ppc} berhasil di-withdraw`);
    return true;
  };
  // Hapus: a New - Draft never submitted is deleted (hard delete; its PPC is not used again)
  const hapus = async r => {
    if (!(await kitConfirm({ tone: 'danger', title: 'Hapus draft PPL?', desc: `Draft PPL ${r.ppc} akan dihapus permanen dan nomor PPC-nya tidak dipakai ulang.`, ok: 'Hapus' }))) return false;
    done([r], { deleted: true }, `Draft PPL ${r.ppc} dihapus`);
    rows = rows.filter(x => x.ppc !== r.ppc); table.setRows(rows);
    return true;
  };
  // Freeze the sample history before the first real decision so later submissions retain each note.
  const logged = (r, p, aksi, catatan = '') => ({
    ...p, history: r.history || history(r),
    events: [...(r.history ? r.events || [] : []), { status: p.status, kondisi: p.kondisi || r.kondisi, aksi,
      oleh: CURRENT_USER.name, at: now(), catatan }]
  });
  // a cancel request decided (approve: Canceled, reject: Approved again); the Kondisi goes back to the one it had
  const cancelDone = (r, ok, why) => ({ status: ok ? 'Canceled' : 'Approved', kondisi: r.cancelFrom, ...(ok ? {} : { cancelReject: why }),
    events: [...(r.events || []), { status: ok ? 'Canceled' : 'Approved', kondisi: r.cancelFrom, aksi: ok ? 'Pengajuan cancel disetujui' : 'Pengajuan cancel ditolak, PPL tetap Approved', oleh: CURRENT_USER.name, at: now(), catatan: why || '' }] });
  // a page action on the ticked rows (selection buttons) or on one row (Action menu)
  const act = async (k, picked) => {
    if (!picked.length || picked.some(r => !seen(r) || pplReadOnly(r))) return false;
    if (picked.some(r => expire(r).status !== r.status)) { location.reload(); return false; }
    if (['kat','takeout','reassign'].includes(k) && !pplMasterAccess()) return false;
    const n = picked.length, ppc = picked.map(r => r.ppc).join(', ');
    // returns true when the action went ahead (the Detail popup then closes)
    if (APPROVE_KEYS.includes(k) && !canApprove()) { kitToast('Approval hanya bisa dilakukan oleh role Approver', 'error'); return false; }
    if (k === 'kat' || k === 'reassign') return katOpen(picked, k === 'reassign');
    if (k === 'takeout') {
      const from = [...new Set(picked.map(r => r.kategori))].join(', ');
      if (!(await kitConfirm({ tone: 'warning', title: `Take-out ${n} PPL dari kategorisasi?`, desc: `PPL ${ppc} dikeluarkan dari ${from} dan kembali ke PPL Belum di Kategorisasi.`, ok: 'Take-out' }))) return false;
      katMove(picked, null);
      done(picked, { kategori: '-' }, `${n} PPL berhasil di-take-out dari ${from}`);
      return true;
    }
    // cancel requests (Kondisi Cancel) are only approved or rejected; a ticked mix is decided per row
    const decide = (patch, message) => done(picked, r => {
      const result = patch(r);
      Object.assign(result.events.at(-1), { decision: r.kondisi === 'Cancel' ? 'cancel' : k, jabatan: CURRENT_USER.job || pplJabatan(CURRENT_USER.name) });
      return result;
    }, message);
    const isCx = r => r.kondisi === 'Cancel', cx = picked.every(isCx);
    if (k === 'revise' && picked.some(isCx)) { kitToast('Pengajuan cancel hanya bisa di-Approve atau di-Reject', 'error'); return false; }
    if (k === 'submit') {
      const late = picked.find(pplPeriodError);
      if (late) return pplInfo('Periksa masa ' + pplPlan(late), pplPeriodError(late)).then(() => false);
      const missing = picked.find(r => r.rencana === 'Conditional' && !pplFormOf(r).justKet?.trim());
      if (missing) { kitToast('Lengkapi justifikasi PPL ' + missing.ppc, 'error'); return false; }
      const incomplete = picked.find(r => r.imported && !r.approved && importErrors(pplFormOf(r), true, false).length);
      if (incomplete) { kitToast('Lengkapi PPL ' + incomplete.ppc + ' sebelum Submit.', 'error'); return false; }
      if (!(await kitConfirm({ tone: 'info', title: `Submit ${n} PPL?`, desc: `PPL ${ppc} akan dikirim ke approver untuk disetujui dan statusnya menjadi Waiting.`, ok: 'Submit', extra: pplStmtExtra() }))) return false;
      done(picked, r => logged(r, { status: 'Waiting', apprDone: 0 }, r.approved ? 'Permintaan revisi diajukan' : 'Disubmit untuk persetujuan'), `${n} PPL berhasil disubmit untuk persetujuan`);
    } else if (k === 'approve') {
      // the approver's note is optional on Approve (BR-13); it goes to Riwayat Status
      const res = await kitDecision(cx ? { tone: 'success', title: `Setujui pengajuan cancel ${n} PPL?`, desc: `PPL ${ppc} dibatalkan dan statusnya menjadi Canceled.`, ok: 'Approve', note: 'Catatan Persetujuan (opsional)' }
        : { tone: 'success', title: `Approve ${n} PPL?`, desc: `PPL ${ppc} akan disetujui dan statusnya menjadi Approved${picked.some(isCx) ? ' (pengajuan cancel: Canceled)' : ''}.`, ok: 'Approve', note: 'Catatan Persetujuan (opsional)' });
      if (!res) return false;
      const note = res.catatan;
      // a revision request approved: its data becomes the PPL (Revise - Approved)
      // sequential (BR-08): with Manager and VP/SVP, the Manager's Approve keeps it Waiting for the VP/SVP
      const more = r => !isCx(r) && (r.apprDone || 0) + 1 < r.approver.length;
      const step = r => ({ apprDone: (r.apprDone || 0) + 1, events: [...(r.events || []), { status: 'Waiting', kondisi: r.kondisi, aksi: `Disetujui ${lvOf(r, r.apprDone || 0)}, menunggu ${lvOf(r, (r.apprDone || 0) + 1)}`, oleh: CURRENT_USER.name, at: now(), catatan: note }] });
      const waiting = picked.filter(more).length;
      decide(r => isCx(r) ? cancelDone(r, true, note) : more(r) ? step(r) : logged(r, { status: 'Approved', approved: null, approveNote: note, apprDone: r.approver.length }, r.approved ? 'Permintaan revisi disetujui' : 'PPL disetujui', note),
        cx ? `Pengajuan cancel ${n} PPL disetujui` : waiting ? `${n} PPL di-approve; ${waiting} PPL menunggu approval VP/SVP` : `${n} PPL berhasil di-approve`);
    } else if (k === 'revise') { // back to the maker as Draft (Kondisi Revise) to be fixed and submitted again
      const why = await kitConfirm({ tone: 'warning', title: `Revise ${n} PPL?`, desc: `PPL ${ppc} akan dikembalikan ke pembuat dengan status Draft untuk diperbaiki, lalu bisa disubmit ulang.`, ok: 'Revise', reason: { label: 'Catatan Perbaikan', placeholder: 'Tulis bagian yang perlu diperbaiki' } });
      if (!why) return false;
      decide(r => logged(r, { status: 'Draft', kondisi: 'Revise', revise: { at: now(), oleh: CURRENT_USER.name, catatan: why } }, 'Dikembalikan ke pembuat untuk direvisi', why), `${n} PPL dikembalikan ke pembuat untuk direvisi`);
    } else { // Reject is final: the PPL cannot be changed or submitted again
      const why = await kitConfirm(cx ? { tone: 'danger', title: `Tolak pengajuan cancel ${n} PPL?`, desc: `PPL ${ppc} tidak jadi dibatalkan dan tetap Approved.`, ok: 'Reject', cancel: 'Kembali', reason: { label: 'Alasan Penolakan', placeholder: 'Tulis alasan pengajuan cancel ditolak' } }
        : { tone: 'danger', title: `Reject ${n} PPL?`, desc: `PPL ${ppc} akan ditolak dan statusnya menjadi Rejected.`, note: 'PPL yang di-Reject langsung selesai dan tidak bisa diubah atau disubmit ulang. Jika PPL masih bisa diperbaiki, gunakan Revise.', ok: 'Reject', reason: { label: 'Alasan Penolakan', placeholder: 'Tulis alasan PPL ditolak' } });
      if (!why) return false;
      // Reject is final only for a PPL never approved; a revision request is dropped and the Approved version comes back (BR-13)
      decide(r => isCx(r) ? cancelDone(r, false, why) : r.approved ? pplDiscard(r, 'Permintaan revisi ditolak, PPL kembali ke versi Approved', why)
        : logged(r, { status: 'Rejected', catatan: why }, 'PPL ditolak', why), cx ?`Pengajuan cancel ${n} PPL ditolak, PPL tetap Approved` : `${n} PPL berhasil di-reject`);
    }
    return true;
  };
  $('plKatWrap').addEventListener('click', ev => { const k = ev.target.closest('[data-act]')?.dataset.act; if (k) act(k, rows.filter(r => sel.has(r.id))); });
  // Export: the page's rows as .csv (Excel opens it; the BOM keeps Indonesian characters)
  const csv = list => new Blob(['\ufeff' + list.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
  const stamp = () => new Date().toISOString().slice(0, 10);
  $('plExport').addEventListener('click', () => kitDownload(csv([
    ['PPC', 'Judul Pengadaan', 'Jenis PPL', 'Kondisi PPL', 'Status PPL', 'Nomor DP3', 'Status DP3', 'Kategorisasi', 'Nama KBO', 'Tanggal Buat PPL', 'PIC Penanggung Jawab', 'Pelaksana', 'Approver PPL', 'Nama Fungsi', 'Jenis Pengadaan', 'Dibuat Oleh', 'Tahun Periode'],
    ...rows.map(r => [r.ppc, r.judul, r.rencana, r.kondisi, r.status, r.dp3No || '-', r.dp3, r.kategori, r.kbo, r.waktu.replace('T', ' '), r.pic, r.pelaksana, (r.approver || []).join('; '), r.fungsi, r.jenis, r.oleh, r.tahun]),
  ]), `${VIEW.title} ${stamp()}.csv`));
  if (!VIEW.noCreate && pplMaker()) {
    const pick = Object.assign(document.createElement('input'), { type:'file', accept:'.xlsx', hidden:true });
    document.body.append(pick);
    $('plImport').onclick = () => { pick.value = ''; pick.click(); };
    pick.onchange = () => pplReadExcel(pick.files[0]);
    $('plDlTpl').onclick = () => pplWorkbook();
  }
  const gateToolbar = () => $('plKatWrap').classList.toggle('!hidden', document.body.dataset.view === 'approval' && !canApprove());
  gateToolbar();
  if (!SELECT) $('plKatWrap').classList.add('!hidden');
  if (!pplMaker()) ['plNew','plImport','plDlTpl'].forEach(id => $(id).classList.add('!hidden'));
  addEventListener('rolechange', () => { // Withdraw, Approval and which PPL show depend on the role
    rows = ALL.map(r => ({ ...r, ...PATCH[r.ppc] })).filter(r => !r.deleted).filter(VIEW.rows).filter(seen);
    sel.clear(); counter(); table.setRows(rows); gateToolbar();
    const kn = document.querySelector('[data-kn="0"]'); if (kn) kn.textContent = rows.length;
  });
  $('plNew').addEventListener('click', () => { location.href = 'buat-ppl.html'; });
  // no masa Periodic or Conditional open for the user's STK (Tabel 10): Buat PPL is disabled with the next masa
  { const m = [pplMasa('Periodic'), pplMasa('Conditional')];
    if (!m.some(x => x.on)) { $('plNew').disabled = true; $('plNew').classList.add('disabled:bg-raise', 'disabled:border-line', 'disabled:text-mute', 'disabled:cursor-not-allowed');
      const tip = `Belum ada masa input PPL yang aktif. Masa Periodic: ${pplMasaText(m[0])}; masa Conditional: ${pplMasaText(m[1])}.`;
      $('plNew').title = tip; $('plNew').insertAdjacentHTML('afterend', `<span class="sr-only">${e(tip)}</span>`); } }
  // ?ubahPeriodic=… (Buat PPL › Conditional › Ubah PPL Periodic): open that Approved PPL as a revision
  const uP = new URLSearchParams(location.search).get('ubahPeriodic');
  if (uP) { window.history.replaceState(null, '', location.pathname); const r = ALL.find(x => x.ppc === uP); if (r && seen(r) && pplCanRevise(r)) revisi(r); }
  // ?ppc=… (notification): open that PPL's Lihat Detail; if it moved to another page since, go there first
  // (window.history: history() in this file is the PPL status log)
  const want = new URLSearchParams(location.search).get('ppc');
  if (want) {
    const r = ALL.find(x => x.ppc === want && seen(x)), here = location.pathname.split('/').pop() || 'daftar-ppl.html';
    if (r && !KAT && !VIEW.rows(r) && pageOf(r) !== here) location.replace(`${pageOf(r)}?ppc=${want}`);
    else { window.history.replaceState(null, '', location.pathname); if (r) rowAction('detail', r); else kitToast(`PPL ${want} tidak ditemukan`, 'error'); }
  }
  if (sessionStorage.pplToast) { kitToast(sessionStorage.pplToast); sessionStorage.removeItem('pplToast'); }
})();
