/* Procurement Plan List › Daftar PPL, Draft PPL (<body data-view="draft">), Approval PPL (data-view="approval") and
   Kategorisasi PPL (data-view="kategori": tabs PPL Belum di Kategorisasi, Master Kategorisasi). Pages follow the PPL Module flow:
   Draft PPL = New - Draft, Approval = Waiting, Daftar = Waiting, Approved, Rejected, Withdraw and Revise - Draft, Kategorisasi = Approved
   without a Kategorisasi yet.
   Flow (Kondisi - Status): New - Draft → Submit → New - Waiting → Approve: New - Approved, or Reject: New - Rejected;
   a Rejected PPL is fixed with Ubah (action, or on Lihat Detail; opens Buat PPL ?edit=1) → Revise - Draft or Revise - Waiting.
   Kit table (search, sort, column filter, pages) with a row checkbox (+ select all; not on Daftar PPL), No., PPC, Judul Pengadaan,
   Kondisi PPL, Status PPL, Status DP3, Kategorisasi (empty: -), Nama KBO, Tanggal Buat PPL, PIC Penanggung Jawab, Pelaksana,
   Approver PPL (one or more), Nama Fungsi, Jenis Pengadaan, Dibuat Oleh, Tahun Periode and Aksi
   (Lihat Detail: popup with tabs Form PPL, Riwayat Perubahan Data, Riwayat Penolakan, Status History; Ubah for Draft and Rejected).
   Daftar PPL: Withdraw on a Waiting PPL (Konseptor, Admin): the action opens Buat PPL ?edit=1&withdraw=1, Lihat Detail withdraws at once.
   Cancel on an Approved PPL (Konseptor, Admin, with a reason) → Cancel - Waiting on Approval PPL (Approver: Approve or Reject only)
   → Approve: Canceled, Reject: Approved again; the Kondisi goes back to the one it had (ppl-shared.js pplCanCancel).
   Download Template (next to Export) gives the Import template (.csv). Load after kit.js, app.js and ppl-shared.js. */
(() => {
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
  // two sample PPL fixed after a Reject, with their full form and Riwayat Perubahan Data (times match the status history:
  // rejected 26 h after creation, fixed and saved as draft by 28 h, submitted again at 30 h)
  const YN = ['Yohanes Ndapa', 'yohanes.ndapa@pertamina.com'], WR = ['Wildan Ramadhan', 'mk.wildan.ramadhan@mitrakerja.pertamina.com'];
  const log = (sid, at, [oleh, email], list) => list.map(([field, dari, ke]) => ({ sid, at, oleh, email, field, dari, ke }));
  // Jenis Rencana Pengadaan: Periodic unless set here (26000101 Tambah PPL Conditional, 26000104 Ubah PPL Periodic of 26000105)
  const SAMPLE = {
    26000101: { rencana: 'Conditional', kondisional: 'Tambah PPL Conditional', justDoc: 'Justifikasi Tambahan Crude Supply 2027.pdf',
      justKet: 'Tambahan kebutuhan pengangkutan crude dari lapangan baru yang mulai berproduksi pada triwulan II 2027, belum masuk PPL Periodic.' },
    26000104: { rencana: 'Conditional', kondisional: 'Ubah PPL Periodic', refPpc: '26000105' },
    // Approved PPL already given a Kategorisasi (from Master Kategorisasi)
    26000119: { kategori: 'Jasa Laboratorium dan Pengujian' },
    26000121: { kategori: 'Perangkat dan Layanan Teknologi Informasi' },
    26000123: { kategori: 'Material dan Perlengkapan Dermaga' },
    26000130: { withdrawWhy: 'Kegiatan sponsor dibatalkan panitia daerah sehingga anggaran tidak lagi diperlukan.' },
    26000131: { withdrawWhy: 'Kapasitas tangki darat sudah mencukupi setelah revitalisasi, sewa floating storage tidak diperlukan.' },
    26000132: { catatan: 'Ruang lingkup penilaian risiko belum mencakup fasilitas di luar kantor pusat dan nilai anggaran perlu dirinci per lokasi.' },
    // Revise - Withdraw: fixed after a Reject, submitted again, then withdrawn by its maker
    26000112: { withdrawWhy: 'Kebutuhan dialihkan ke kontrak payung Security Physical yang sudah berjalan.' },
    // Revise - Waiting: rejected, fixed in two saves, then submitted again with a new title
    26000103: {
      catatan: 'Estimasi nilai anggaran, ruang lingkup, dan rencana waktu pelaksanaan belum diisi.',
      form: { rencana: 'Periodic', tahun: '2027', kbo: 'KPI72300 - Programmer Application 01', fungsi: 'Programmer Application', pic: 'Yohanes Ndapa', picEmail: 'yohanes.ndapa@pertamina.com',
        approver: 'Krisna Bayu Segara', approverEmail: 'krisna.segara@pertamina.com', judul: 'Pengembangan Aplikasi Monitoring Pengadaan Berbasis Web', jenis: 'Pengadaan Jasa',
        sifat: 'Rutin', pelaksana: 'Procurement Pusat', lokasi: 'Kantor Pusat', kodeStatus: 'Baru', metode: 'Tender', publikasi: 'Ya', cur: 'Rp', nilai: '1.250.000.000', kimap: 'SM-72031',
        ruangLingkup: 'Analisis kebutuhan, desain, pengembangan, dan uji aplikasi monitoring pengadaan.\nPelatihan pengguna dan dukungan operasional 6 bulan setelah go-live.',
        pembiayaan: 'Operasional (termasuk ABO khusus)', pembebanan: 'Single Year', tahunBeban: '2027-01-01', mulai: '2027-02-01', berakhir: '2027-12-31',
        tkdn: '' },
      changes: [
        ...log(1, '2026-11-23T13:10', YN, [['nilai', '', '1.250.000.000'], ['ruangLingkup', '', 'Analisis kebutuhan, desain, pengembangan, dan uji aplikasi monitoring pengadaan.'], ['kimap', '', 'SM-72031']]),
        ...log(2, '2026-11-23T14:05', YN, [['metode', '', 'Tender'], ['mulai', '', '2027-02-01'], ['berakhir', '', '2027-12-31'], ['ruangLingkup', 'Analisis kebutuhan, desain, pengembangan, dan uji aplikasi monitoring pengadaan.', 'Analisis kebutuhan, desain, pengembangan, dan uji aplikasi monitoring pengadaan.\nPelatihan pengguna dan dukungan operasional 6 bulan setelah go-live.']]),
        ...log(3, '2026-11-23T16:05', YN, [['judul', 'Pengembangan Aplikasi Monitoring Pengadaan', 'Pengembangan Aplikasi Monitoring Pengadaan Berbasis Web']]),
      ],
    },
    // Revise - Draft: rejected, fixed and saved as draft, not submitted yet
    26000107: {
      catatan: 'Pekerjaan termasuk pemasangan, jenis pengadaan harus Gabungan Barang & Jasa. Lengkapi juga kategori dan nilai TKDN.',
      form: { rencana: 'Periodic', tahun: '2026', kbo: 'KPI53200 - Port Management & Marine Regulation', fungsi: 'Port Management & Marine Regulation', pic: 'Wildan Ramadhan', picEmail: 'mk.wildan.ramadhan@mitrakerja.pertamina.com',
        approver: 'Pandu Setiadi', approverEmail: 'pandu.setiadi@pertamina.com', judul: 'Pengadaan Fender dan Perlengkapan Dermaga', jenis: 'Pengadaan Gabungan Barang & Jasa',
        sifat: 'Non Rutin', pelaksana: 'Procurement Region', lokasi: 'Regional 3 - Jatimbalinus', kodeStatus: 'Baru', metode: 'Tender', publikasi: 'Tidak', cur: 'Rp', nilai: '3.400.000.000', kimap: '',
        ruangLingkup: 'Pengadaan dan pemasangan fender karet tipe cone beserta perlengkapan dermaga di Terminal Tanjung Perak.',
        pembiayaan: 'Investasi', pembebanan: 'Single Year', tahunBeban: '2026-01-01', mulai: '2026-12-01', berakhir: '2027-05-31',
        tkdn: '42,5' },
      changes: log(1, '2026-11-19T15:15', WR, [['jenis', 'Pengadaan Barang', 'Pengadaan Gabungan Barang & Jasa'], ['tkdn', '', '42,5'], ['berakhir', '2027-03-31', '2027-05-31']]),
    },
  };
  let rows = [
    ['26000101', 'Waiting', 'New', 'Wildan Ramadhan', '2026-11-24T09:12', '2027', 'Crude Supply - PHI51210', ['Indra Yudha Praditya - indra.praditya@pertamina.com']],
    ['26000102', 'Draft', 'New', 'Siti Rahmawati', '2026-11-23T14:40', '2027', 'Security Physical - KPI11500', ['Dedi Sugiri - dedi.sugiri@pertamina.com']],
    ['26000103', 'Waiting', 'Revise', 'Yohanes Ndapa', '2026-11-22T10:05', '2027', 'Programmer Application 01 - KPI72300', ['Krisna Bayu Segara - krisna.segara@pertamina.com']],
    ['26000104', 'Rejected', 'New', 'Wildan Ramadhan', '2026-11-21T16:22', '2026', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000105', 'Approved', 'Revise', 'Siti Rahmawati', '2026-11-20T08:47', '2026', 'HSSE RU II - KPI45500', ['Irwan E Hutagalung - irwan.hutagalung@pertamina.com']],
    ['26000106', 'Waiting', 'New', 'Yohanes Ndapa', '2026-11-19T13:30', '2027', 'Port Management & Marine Regulation - KPI53200', ['Pandu Setiadi - pandu.setiadi@pertamina.com', 'Wildan Ramadhan - mk.wildan.ramadhan@mitrakerja.pertamina.com']],
    ['26000107', 'Draft', 'Revise', 'Wildan Ramadhan', '2026-11-18T11:15', '2026', 'Port Management & Marine Regulation - KPI53200', ['Pandu Setiadi - pandu.setiadi@pertamina.com', 'Rina Marlina - rina.marlina@pertamina.com']],
    ['26000108', 'Approved', 'New', 'Siti Rahmawati', '2026-11-17T15:58', '2027', 'CSR & SMEPP Management - KPI61100', ['Edward Manaor Siahaan - edward.siahaan@pertamina.com']],
    ['26000109', 'Rejected', 'New', 'Yohanes Ndapa', '2026-11-16T09:40', '2027', 'Crude Supply - PHI51210', ['Indra Yudha Praditya - indra.praditya@pertamina.com', 'Dedi Sugiri - dedi.sugiri@pertamina.com']],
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
  ].map(([ppc, status, kondisi, oleh, waktu, tahun, kbo, approver], i) => ({ id: i + 1, ppc, status, kondisi, dp3: '-', kategori: '-', oleh, waktu, tahun, kbo, approver, rencana: 'Periodic', ...DETAIL[i], ...SAMPLE[ppc] }));
  // PPL saved on Buat PPL this session come first (buat-ppl.js); shortcut: sessionStorage until there is a backend
  rows = [...JSON.parse(sessionStorage.pplNew || '[]').map((r, i) => ({ dp3: '-', kategori: '-', judul: '-', pic: '-', pelaksana: '-', fungsi: '-', jenis: '-', rencana: '-', ...r, id: 1000 + i })), ...rows];
  // one script, three pages (<body data-view>): Daftar PPL (Approved, Rejected), Draft PPL (Draft), Approval PPL (Waiting).
  // Each has its own rows, which rows can be ticked, info text and selection buttons (acts: [key, label, color])
  const VIEW = {
    // Daftar PPL: sent PPL (Waiting, Approved, Rejected, Withdraw) and Rejected PPL being fixed (Revise - Draft, flow step 10); no selection
    '': { title: 'Daftar PPL', rows: r => r.status !== 'Draft' || r.kondisi === 'Revise', ok: () => false, acts: [], tip: '' },
    draft: { title: 'Draft PPL', rows: r => r.status === 'Draft' && r.kondisi === 'New', ok: () => true, acts: [['submit', 'Submit', '']],
      tip: 'Pilih PPL dengan cara centang pada checkbox lalu klik tombol Submit untuk mengirim PPL ke approver. Hanya PPL berstatus Draft yang tampil di sini.' },
    approval: { title: 'Approval PPL', rows: r => r.status === 'Waiting', ok: () => true, acts: [['revise', 'Revise', 'black'], ['reject', 'Reject', 'red'], ['approve', 'Approve', 'green']], noCreate: true,
      tip: 'Pilih PPL dengan cara centang pada checkbox lalu klik Approve untuk menyetujui, Revise untuk mengembalikan PPL ke pembuat sebagai Draft agar diperbaiki, atau Reject untuk menolak PPL (selesai, tidak bisa diubah lagi). Hanya PPL berstatus Waiting yang tampil di sini.' },
    // Kategorisasi PPL (flow steps 15-17, Procurement Support): tab PPL Belum di Kategorisasi (Approved, Kategorisasi '-');
    // tab 2 Master Kategorisasi (No., Nama Kategorisasi, Usulan Sentralisasi, Strategi Pemenuhan PPL, Jumlah PPL)
    kategori: { title: 'Kategorisasi PPL', rows: r => r.status === 'Approved' && (!r.kategori || r.kategori === '-'), ok: () => true, acts: [['kat', 'Kategorisasi PPL', '']], noCreate: true,
      tip: 'Pilih PPL dengan cara centang pada checkbox lalu klik tombol Kategorisasi PPL untuk menentukan kategorisasi PPL. Hanya PPL berstatus Approved yang belum dikategorisasi yang tampil di sini.' },
  }[document.body.dataset.view || ''];
  const SELECT = VIEW.acts.length > 0, KAT = document.body.dataset.view === 'kategori';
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
  const ALL = rows.map(r => { r = { ...r, ...PATCH[r.ppc] }; return { ...r, kondisi: OLD[r.kondisi] || r.kondisi }; });
  rows = ALL.filter(VIEW.rows);
  // the page a PPL is on now (a notification link may point at the page it was on before)
  const pageOf = r => r.status === 'Waiting' ? 'approval-ppl.html' : r.status === 'Draft' && r.kondisi === 'New' ? 'ppl-belum-dikirim.html' : 'daftar-ppl.html';
  const TIP = VIEW.tip;
  const sel = new Set(); // selected row ids

  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c} shrink-0" aria-hidden="true">${d}</svg>`;
  const STATUS_COLOR = { Draft: 'gray', Waiting: 'yellow', Approved: 'green', Rejected: 'red', Withdraw: 'gray', Canceled: 'red' }, KONDISI_COLOR = { New: 'blue', Revise: 'yellow', Cancel: 'red' };
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const solid = c => `inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border font-medium text-white ${c} disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed`;
  const ACT_CLS = { '': btn2, black: 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-fg bg-fg text-bg font-medium hover:opacity-90 disabled:bg-raise disabled:border-line disabled:text-mute disabled:opacity-100 disabled:cursor-not-allowed', green: solid('border-emerald-600 bg-emerald-600 hover:bg-emerald-700'), red: solid('border-red-600 bg-red-600 hover:bg-red-700') };
  // Draft shows solid (dark gray, like the Revise button that sends a PPL back to Draft); Withdraw stays soft gray
  const statusBadge = r => kitBadge(r.status, { color: STATUS_COLOR[r.status], variant: r.status === 'Draft' || r.status === 'Canceled' ? 'secondary' : 'default' });
  const WD_ICON = '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>';
  const ACT_ICON = { kat: '<path d="M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', submit: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', approve: '<path d="M20 6 9 17l-5-5"/>', reject: '<path d="M18 6 6 18M6 6l12 12"/>', revise: '<path d="M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13"/>' };
  // status history of a PPL (oldest first). shortcut: built from the current status, kondisi and creation time until
  // the API gives the real log; a row may carry its own .history
  const now = () => plus(new Date(), 0);
  const plus = (v, h) => { const d = new Date(v); d.setHours(d.getHours() + h); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  // Kondisi: a PPL is New until it is fixed after a Reject, then Revise
  const who = r => (r.approver[0] || 'Approver').split(' - ')[0];
  // shortcut: sample Rejected rows have no reason of their own
  const reason = r => r.catatan || 'Lengkapi rincian estimasi nilai anggaran dan ruang lingkup pekerjaan.';
  // every Reject of a PPL (Riwayat Penolakan): kept on the row once Approval PPL rejects it, else read from the history
  const rejections = r => r.rejections || history(r).filter(h => h.status === 'Rejected').map(({ at, oleh, catatan }) => ({ at, oleh, catatan }));
  // Ubah: only a Draft (not sent yet, or sent back by Revise) can be changed; Rejected is final. Opens on Buat PPL (?edit=1)
  const editable = r => r.status === 'Draft';
  // Approval (Revise, Reject, Approve) is for the Approver role only
  const APPROVE_KEYS = ['revise', 'reject', 'approve'], canApprove = () => CURRENT_USER.role === 'Approver';
  // a row's own actions follow its status, on every page it shows on (Reject last)
  const rowActs = r => r.status === 'Draft' ? [['submit', 'Submit', '']]
    : r.status === 'Waiting' && canApprove() ? [...(r.kondisi === 'Cancel' ? [] : [['revise', 'Revise', 'black']]), ['approve', 'Approve', 'green'], ['reject', 'Reject', 'red']]
    : r.status === 'Approved' && (!r.kategori || r.kategori === '-') ? [['kat', 'Kategorisasi PPL', '']] : [];
  const ubah = r => { sessionStorage.pplEdit = JSON.stringify({ ...r, rejections: rejections(r) }); location.href = 'buat-ppl.html?edit=1'; };
  const history = r => {
    if (r.history) return r.history;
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
    if (r.status === 'Approved') h.push({ status: 'Approved', kondisi: r.kondisi, aksi: 'PPL disetujui', oleh: who(r), at: end });
    if (r.status === 'Rejected') h.push({ status: 'Rejected', kondisi: r.kondisi, aksi: 'PPL ditolak', oleh: who(r), at: end, catatan: why });
    // changes kept on the row (Withdraw, approver changed); a sample Withdraw row has none, so its Withdraw is made here
    const ev = r.events || (r.status === 'Withdraw' ? [{ status: 'Withdraw', kondisi: r.kondisi, aksi: 'PPL di-withdraw oleh pembuat', oleh: r.oleh, at: plus(r.waktu, rev ? 52 : 4), catatan: r.withdrawWhy }] : []);
    return [...h, ...ev].sort((a, b) => a.at < b.at ? -1 : 1);
  };
  const waktu = v => `${kitDmy(v.slice(0, 10))} ${v.slice(11, 16)}`;
  // shown as "Nama (email)", one line each, the email muted; without a stored name, the name is taken from the email
  const nameOf = m => m.split('@')[0].replace(/\d+$/, '').split(/[._-]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
  const approver = a => { const [n, m] = a.includes(' - ') ? a.split(' - ') : [nameOf(a), a]; return `<div class="leading-5"><span class="text-fg">${e(n)}</span> <span class="text-mute">(${e(m)})</span></div>`; };

  document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="mx-auto max-w-[1500px] px-3 sm:px-4 lg:px-5 py-5">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h1 class="text-[17px] sm:text-[19px] font-medium">${VIEW.title}</h1>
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
    ${!SELECT ? '' : `<div role="note" class="flex items-start gap-2.5 mb-3 px-3.5 py-2.5 rounded-lg border border-accent/30 bg-accent/5 text-soft">${svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', 'w-4 h-4 mt-px text-accent')}<p>${TIP}</p></div>`}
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
        ${['Form PPL', 'Riwayat Perubahan Data', 'Riwayat Penolakan', 'Status History'].map((l, i) => `<button type="button" role="tab" id="plDT${i}" aria-controls="plDP${i}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}${i ? `<span data-dn="${i}" class="px-2 py-0.5 rounded-lg bg-hover text-[12.5px] font-normal tabular-nums text-mute"></span>` : ''}</button>`).join('')}
      </div>
      ${[0, 1, 2, 3].map(i => `<div role="tabpanel" id="plDP${i}" aria-labelledby="plDT${i}" tabindex="0" class="flex-1 min-h-0 overflow-y-auto px-5 py-4 bg-bg/40"${i ? ' hidden' : ''}></div>`).join('')}
    </div>
    <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line"><button type="button" data-close class="h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover">Close</button><button type="button" id="plWd" class="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-red-600 bg-red-600 text-white font-medium hover:bg-red-700">${svg(WD_ICON)}Withdraw</button><button type="button" id="plCancel" class="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-red-600 bg-red-600 text-white font-medium hover:bg-red-700">${svg(WD_ICON)}Cancel</button><button type="button" id="plSend" class="${btn1}">${svg(ACT_ICON.submit)}Submit</button>${[['revise', 'Revise', 'black'], ['reject', 'Reject', 'red'], ['approve', 'Approve', 'green']].map(([k, l, c]) => `<button type="button" data-decide="${k}" class="${ACT_CLS[c]}">${svg(ACT_ICON[k])}${l}</button>`).join('')}<button type="button" id="plEdit" class="${btn1}">${svg('<path d="M21.17 6.81a1 1 0 0 0-3.99-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4"/>')}Edit</button></div>
    </div>
  </dialog>`);

  const table = kitTable($('plTable'), [
    ['ppc', 'PPC', true],
    ['judul', 'Judul Pengadaan', true],
    ['rencana', 'Jenis PPL', true, true],
    ['kondisi', 'Kondisi PPL', true, true],
    ['status', 'Status PPL', true, true],
    ['dp3', 'Status DP3', true, true],
    ['kategori', 'Kategorisasi', true, true],
    ['kbo', 'Nama KBO', true, true],
    ['waktu', 'Tanggal Buat PPL', true],
    ['pic', 'PIC Penanggung Jawab', true, true],
    ['pelaksana', 'Pelaksana', true, true],
    ['approver', 'Approver PPL', false],
    ['fungsi', 'Nama Fungsi', true, true],
    ['jenis', 'Jenis Pengadaan', true, true],
    ['oleh', 'Dibuat Oleh', true, true],
    ['tahun', 'Tahun Periode', true, true],
  ], rows, {
    numbered: true, empty: 'Belum ada PPL.', // columns with a fixed set of values list all of them in their filter, also when no PPL has one now (kit standard)
    filterOptions: { kondisi: Object.keys(KONDISI_COLOR), status: Object.keys(STATUS_COLOR), rencana: PPL_F.rencana[3], jenis: PPL_F.jenis[3] },
    toolbar: { label: 'PPL', search: ['ppc', 'judul', 'rencana', 'status', 'kondisi', 'dp3', 'kategori', 'waktu', 'pic', 'pelaksana', 'approver', 'fungsi', 'jenis', 'oleh', 'tahun', 'kbo'] },
    render: (r, k) => k === 'ppc' ? `<span data-id="${r.id}" class="font-medium text-fg">${e(r.ppc)}</span>`
      : k === 'status' ? statusBadge(r)
      : k === 'kondisi' ? kitBadge(r.kondisi, { color: KONDISI_COLOR[r.kondisi], variant: 'outline' })
      : k === 'waktu' ? waktu(r.waktu)
      : k === 'kbo' || k === 'judul' || k === 'fungsi' ? `<div class="whitespace-normal min-w-[180px] max-w-[260px]">${e(r[k])}</div>`
      : k === 'approver' ? `<div class="whitespace-normal min-w-[240px]">${(r.kondisi === 'Cancel' && r.cancelApprover ? [r.cancelApprover] : r.approver).map(approver).join('')}</div>` // a cancel request waits on its own approver
      : e(r[k]),
    actions: r => [
      { key: 'detail', label: 'View Detail', icon: svg('<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>') },
      ...(pplCanWithdraw(r) ? [{ key: 'withdraw', label: 'Withdraw', icon: svg(WD_ICON) }] : []),
      ...(pplCanCancel(r) ? [{ key: 'cancel', label: 'Cancel', icon: svg(WD_ICON) }] : []),
      ...(editable(r) ? [{ key: 'ubah', label: 'Edit', icon: svg('<path d="M21.17 6.81a1 1 0 0 0-3.99-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4"/>') }] : []),
      ...rowActs(r).map(([key, label, c]) => ({ key, label, icon: svg(ACT_ICON[key]), tone: c })),
    ],
    onAction: rowAction,
  });
  // row Action menu; also opened from a notification link (?ppc=…)
  function rowAction(key, r) {
    if (key === 'ubah') return ubah(r);
    if (key === 'cancel') return askCancel(r);
    if (key === 'withdraw') { sessionStorage.pplEdit = JSON.stringify({ ...r, rejections: rejections(r) }); location.href = 'buat-ppl.html?edit=1&withdraw=1'; return; }
    if (['submit', 'kat', ...APPROVE_KEYS].includes(key)) return act(key, [r]);
    if (key === 'detail') {
      // Form PPL tab: status first, then every field in the boxes of the form (ppl-shared.js), read only
      const f = pplFormOf(r), changes = r.changes || [], rej = rejections(r);
      const kv = (l, v, wide) => `<div class="min-w-0${wide ? ' sm:col-span-2' : ''}"><dt class="text-[12px] text-mute">${l}</dt><dd class="mt-0.5 font-medium break-words">${v}</dd></div>`;
      const box = (title, body) => `<section class="rounded-lg border border-line bg-card px-5 py-4"><h4 class="mb-3 text-[14px] font-semibold">${title}</h4><dl class="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">${body}</dl></section>`;
      const ref = PPL_PERIODIC.find(p => p[0] === f.refPpc);
      // a Waiting PPL its maker can withdraw: Penanggung Jawab & Approver can change here, as on the Withdraw page (Submit below)
      const ed = pplCanWithdraw(r);
      const edBox = (title, keys) => `<section data-section class="rounded-lg border border-line bg-card px-5 py-4"><h4 class="mb-3 text-[14px] font-semibold">${e(title)}</h4><div class="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">${keys.map(k => {
        const [l, t, req, ph] = PPL_F[k];
        return `<div data-field class="min-w-0"><label for="plE_${k}" class="block mb-1.5 text-[12.5px] text-fg">${e(l)}${req ? '<span data-req class="text-red-500" aria-hidden="true"> *</span>' : ''}</label>${t === 'suggest' ? kitSuggestField('plE_' + k, ph) : `<input id="plE_${k}" disabled placeholder="${e(ph || '')}" class="w-full h-9 px-3 rounded-lg border border-line bg-field outline-none placeholder:text-mute">`}</div>`;
      }).join('')}</div></section>`;
      const value = k => k === 'refPpc' && ref ? `${e(ref[0])} · ${e(ref[1])}` : k === 'justKet' && f[k] ? `<span class="font-normal whitespace-pre-line">${e(f[k])}</span>`
        : k === 'nilai' && f.nilai && f.cur ? `${e(f.cur)} ${e(f.nilai)}` : k === 'ruangLingkup' && f[k] ? `<span class="font-normal whitespace-pre-line">${e(f[k])}</span>` : pplShow(k, f[k] === '-' ? '' : f[k]);
      $('plDlgSub').textContent = `PPC ${r.ppc} · ${r.judul}`;
      $('plDP0').innerHTML = `<div class="space-y-3">${box('Status PPL', kv('PPC', e(r.ppc)) + kv('Kondisi PPL', kitBadge(r.kondisi, { color: KONDISI_COLOR[r.kondisi], variant: 'outline' })) + kv('Status PPL', statusBadge(r))
        + kv('Status DP3', e(r.dp3)) + kv('Kategorisasi', e(r.kategori)) + kv('Dibuat Oleh', e(r.oleh)) + kv('Tanggal Buat PPL', waktu(r.waktu))
        + (r.status === 'Rejected' ? kv('Alasan Reject', `<span class="font-normal text-soft">${e(reason(r))}</span>`, true) : '')
        + (r.kondisi === 'Revise' ? kv('Alasan Revise', `<span class="font-normal text-soft">${e(r.revise ? r.revise.catatan : reason(r))}</span>`, true) : '')
        + (r.status === 'Withdraw' && r.withdrawWhy ? kv('Alasan Withdraw', `<span class="font-normal text-soft">${e(r.withdrawWhy)}</span>`, true) : '')
        + (r.cancelWhy ? kv('Alasan Cancel', `<span class="font-normal text-soft">${e(r.cancelWhy)}</span>`, true) : '')
        + (r.cancelApprover ? kv('Approver Pengajuan Cancel', approver(r.cancelApprover), true) : '')
        + (r.gantiWhy ? kv('Alasan Ganti Pejabat', `<span class="font-normal text-soft">${e(r.gantiWhy)}</span>`, true) : '')
        + (r.cancelReject ? kv('Alasan Penolakan Cancel', `<span class="font-normal text-soft">${e(r.cancelReject)}</span>`, true) : ''))}
        ${PPL_GROUPS.map(([title, keys, full = []]) => [title, keys.filter(k => pplShown(k, f)), full]).filter(g => g[1].length) // fields that do not apply are left out
          .map(([title, keys, full]) => ed && title === 'Penanggung Jawab & Approver' ? edBox(title, keys) : box(e(title), keys.map(k => kv(e(PPL_F[k][0]), value(k), full.includes(k))).join(''))).join('')}</div>`;
      if (ed) { // fill it: a worker shows as "nopek - Nama (Jabatan)", the emails follow the pick
        const fillMail = (k, to) => { $(to).value = pplWorker($(k).value)?.email || ''; };
        [['plE_pic', 'plE_picEmail', f.pic, f.picEmail], ['plE_approver', 'plE_approverEmail', f.approver, f.approverEmail]].forEach(([k, to, name, mail]) => {
          const w = name && name !== '-' && pplWorker(name);
          $(k).value = w ? PPL_WORKER(w) : name && name !== '-' ? name : ''; $(to).value = mail || w?.email || '';
          kitSuggest($(k), $(k + 'List'), PEKERJA.map(PPL_WORKER), { html: pplWorkerHtml });
          $(k).addEventListener('input', () => fillMail(k, to));
        });
      }
      const edVals = () => ({ pic: pplWorkerName($('plE_pic').value.trim()), picEmail: $('plE_picEmail').value, approver: pplWorkerName($('plE_approver').value.trim()), approverEmail: $('plE_approverEmail').value });
      const edInit = ed ? edVals() : null;
      $('plDP1').innerHTML = pplChangesHTML(changes);
      $('plDP2').innerHTML = pplRejectionsHTML(rej);
      $('plDlg').querySelector('[data-dn="1"]').textContent = pplSaves(changes).length;
      $('plDlg').querySelector('[data-dn="2"]').textContent = rej.length;
      // Status History tab (was its own row action): every status change, newest first, as a timeline
      // points are checks; the newest one is primary. Status and Kondisi as the same badges as the table columns
      const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
      const H = history(r).reverse();
      $('plDP3').innerHTML = `<ol class="rounded-lg border border-line bg-card px-5 py-4">${H.map((h, i) => `<li class="relative pl-9 pb-5 last:pb-0"${i ? '' : ' aria-current="step"'}>
          ${i < H.length - 1 ? '<span class="absolute left-[11px] top-6 bottom-0 w-px bg-line" aria-hidden="true"></span>' : ''}
          <span class="absolute left-0 top-0 grid place-items-center w-6 h-6 rounded-full ${i ? 'bg-raise text-mute border border-line' : 'bg-accent text-white'}">${CHECK}</span>
          <p class="font-medium leading-6">${e(h.aksi)}</p>
          <p class="mt-1 flex flex-wrap items-center gap-1.5 text-[12.5px] text-mute">Status ${statusBadge(h)}<span aria-hidden="true">·</span>Kondisi ${kitBadge(h.kondisi, { color: KONDISI_COLOR[h.kondisi], variant: 'outline' })}</p>
          <p class="mt-0.5 text-[12.5px] text-mute">${e(h.oleh)} · ${waktu(h.at)}</p>${h.catatan ? `<p class="mt-1.5 px-3 py-2 rounded-lg bg-raise/60 text-[12.5px] text-soft">${e(h.catatan)}</p>` : ''}
      </li>`).join('')}</ol>`;
      $('plDlg').querySelector('[data-dn="3"]').textContent = H.length;
      detailTabs.show(0);
      $('plEdit').classList.toggle('!hidden', !editable(r));
      $('plEdit').onclick = () => ubah(r);
      // Revise, Reject, Approve on a Waiting PPL for the Approver role, the same as the row actions; the popup closes once one is done
      const decide = r.status === 'Waiting' && canApprove();
      $('plDlg').querySelectorAll('[data-decide]').forEach(b => { b.classList.toggle('!hidden', !decide || (b.dataset.decide === 'revise' && r.kondisi === 'Cancel')); b.onclick = async () => { if (await act(b.dataset.decide, [r])) kitDialog($('plDlg')).close(); }; });
      $('plWd').classList.toggle('!hidden', !pplCanWithdraw(r));
      $('plCancel').classList.toggle('!hidden', !pplCanCancel(r));
      $('plSend').classList.toggle('!hidden', !ed);
      $('plSend').onclick = async () => {
        const v = edVals();
        if (!(await kitConfirm({ tone: 'info', title: 'Simpan perubahan approver?', desc: `PPL ${r.ppc} tetap menunggu persetujuan, sekarang oleh ${v.approver || 'approver'}.`, ok: 'Submit' }))) return;
        const p = pplApproverPatch(r, edInit, v);
        kitDialog($('plDlg')).close();
        if (!p) return kitToast('Tidak ada perubahan penanggung jawab & approver');
        PATCH[r.ppc] = { ...PATCH[r.ppc], ...p }; sessionStorage.pplPatch = JSON.stringify(PATCH);
        rows = rows.map(x => x.ppc === r.ppc ? { ...x, ...p } : x); table.setRows(rows);
        kitToast(`Perubahan penanggung jawab & approver PPL ${r.ppc} tersimpan`);
      };
      $('plCancel').onclick = async () => { if (await askCancel(r)) kitDialog($('plDlg')).close(); };
      $('plWd').onclick = async () => {
        const why = await pplAskWithdraw(r); if (!why) return;
        const p = pplWithdraw(r, why); PATCH[r.ppc] = p;
        rows = rows.map(x => x.ppc === r.ppc ? { ...x, ...p } : x); table.setRows(rows);
        kitDialog($('plDlg')).close(); kitToast(`PPL ${r.ppc} berhasil di-withdraw`);
      };
      return kitDialog($('plDlg')).open();
    }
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
  const ok = id => VIEW.ok(rows.find(r => r.id === id));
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
  let katOpen = null, mtable = null; // Kategorisasi popup (every page); Master Kategorisasi table (Kategorisasi PPL only)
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
    let picked = [];
    katOpen = list => {
      picked = list;
      $('plKatSub').textContent = `${list.length} PPL: ${list.map(r => r.ppc).join(', ')}`;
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
      m.jumlah += picked.length;
      sessionStorage.pplMaster = JSON.stringify(MASTER);
      dlg.close();
      done(picked, { kategori: m.nama }, `${picked.length} PPL berhasil dikategorisasi ke ${m.nama}`);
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
    rows = rows.map(r => ids.has(r.id) ? { ...r, ...PATCH[r.ppc] } : r).filter(VIEW.rows); ids.forEach(id => sel.delete(id)); counter(); table.setRows(rows);
    kitToast(msg);
  };
  // the maker asks to cancel an Approved PPL (reason required); it waits on Approval PPL as Cancel - Waiting
  const askCancel = async r => {
    const res = await pplAskCancel(r); if (!res) return false;
    done([r], pplCancelPatch(r, res), `Pengajuan cancel PPL ${r.ppc} dikirim ke ${res.approver || 'approver'}`);
    return true;
  };
  // a cancel request decided (approve: Canceled, reject: Approved again); the Kondisi goes back to the one it had
  const cancelDone = (r, ok, why) => ({ status: ok ? 'Canceled' : 'Approved', kondisi: r.cancelFrom, ...(ok ? {} : { cancelReject: why }),
    events: [...(r.events || []), { status: ok ? 'Canceled' : 'Approved', kondisi: r.cancelFrom, aksi: ok ? 'Pengajuan cancel disetujui' : 'Pengajuan cancel ditolak, PPL tetap Approved', oleh: CURRENT_USER.name, at: now(), catatan: ok ? '' : why }] });
  // a page action on the ticked rows (selection buttons) or on one row (Action menu)
  const act = async (k, picked) => {
    const n = picked.length, ppc = picked.map(r => r.ppc).join(', ');
    // returns true when the action went ahead (the Detail popup then closes)
    if (APPROVE_KEYS.includes(k) && !canApprove()) { kitToast('Approval hanya bisa dilakukan oleh role Approver', 'error'); return false; }
    if (k === 'kat') return katOpen(picked);
    // cancel requests (Kondisi Cancel) are only approved or rejected; a ticked mix is decided per row
    const isCx = r => r.kondisi === 'Cancel', cx = picked.every(isCx);
    if (k === 'revise' && picked.some(isCx)) { kitToast('Pengajuan cancel hanya bisa di-Approve atau di-Reject', 'error'); return false; }
    if (k === 'submit') {
      if (!(await kitConfirm({ tone: 'info', title: `Submit ${n} PPL?`, desc: `PPL ${ppc} akan dikirim ke approver untuk disetujui dan statusnya menjadi Waiting.`, ok: 'Submit' }))) return false;
      done(picked, { status: 'Waiting' }, `${n} PPL berhasil disubmit untuk persetujuan`);
    } else if (k === 'approve') {
      if (!(await kitConfirm(cx ? { tone: 'success', title: `Setujui pengajuan cancel ${n} PPL?`, desc: `PPL ${ppc} dibatalkan dan statusnya menjadi Canceled.`, ok: 'Approve', cancel: 'Kembali' }
        : { tone: 'success', title: `Approve ${n} PPL?`, desc: `PPL ${ppc} akan disetujui dan statusnya menjadi Approved${picked.some(isCx) ? ' (pengajuan cancel: Canceled)' : ''}.`, ok: 'Approve' }))) return false;
      done(picked, r => isCx(r) ? cancelDone(r, true) : { status: 'Approved' }, cx ? `Pengajuan cancel ${n} PPL disetujui` : `${n} PPL berhasil di-approve`);
    } else if (k === 'revise') { // back to the maker as Draft (Kondisi Revise) to be fixed and submitted again
      const why = await kitConfirm({ tone: 'warning', title: `Revise ${n} PPL?`, desc: `PPL ${ppc} akan dikembalikan ke pembuat dengan status Draft untuk diperbaiki, lalu bisa disubmit ulang.`, ok: 'Revise', reason: { label: 'Alasan Revise', placeholder: 'Tulis bagian yang perlu diperbaiki' } });
      if (!why) return false;
      done(picked, { status: 'Draft', kondisi: 'Revise', revise: { at: now(), oleh: CURRENT_USER.name, catatan: why } }, `${n} PPL dikembalikan ke pembuat untuk direvisi`);
    } else { // Reject is final: the PPL cannot be changed or submitted again
      const why = await kitConfirm(cx ? { tone: 'danger', title: `Tolak pengajuan cancel ${n} PPL?`, desc: `PPL ${ppc} tidak jadi dibatalkan dan tetap Approved.`, ok: 'Reject', cancel: 'Kembali', reason: { label: 'Alasan Penolakan', placeholder: 'Tulis alasan pengajuan cancel ditolak' } }
        : { tone: 'danger', title: `Reject ${n} PPL?`, desc: `PPL ${ppc} akan ditolak dan statusnya menjadi Rejected.`, note: 'PPL yang di-Reject langsung selesai dan tidak bisa diubah atau disubmit ulang. Jika PPL masih bisa diperbaiki, gunakan Revise.', ok: 'Reject', reason: { label: 'Alasan Reject', placeholder: 'Tulis alasan PPL ditolak' } });
      if (!why) return false;
      done(picked, r => isCx(r) ? cancelDone(r, false, why) : { status: 'Rejected', catatan: why, rejections: [...rejections(r), { at: now(), oleh: CURRENT_USER.name, catatan: why }] }, cx ? `Pengajuan cancel ${n} PPL ditolak, PPL tetap Approved` : `${n} PPL berhasil di-reject`);
    }
    return true;
  };
  $('plKatWrap').addEventListener('click', ev => { const k = ev.target.closest('[data-act]')?.dataset.act; if (k) act(k, rows.filter(r => sel.has(r.id))); });
  // Export: the page's rows as .csv (Excel opens it; the BOM keeps Indonesian characters)
  const csv = list => new Blob(['\ufeff' + list.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
  const stamp = () => new Date().toISOString().slice(0, 10);
  $('plExport').addEventListener('click', () => kitDownload(csv([
    ['PPC', 'Judul Pengadaan', 'Kondisi PPL', 'Status PPL', 'Status DP3', 'Kategorisasi', 'Nama KBO', 'Tanggal Buat PPL', 'PIC Penanggung Jawab', 'Pelaksana', 'Approver PPL', 'Nama Fungsi', 'Jenis Pengadaan', 'Dibuat Oleh', 'Tahun Periode'],
    ...rows.map(r => [r.ppc, r.judul, r.kondisi, r.status, r.dp3, r.kategori, r.kbo, r.waktu.replace('T', ' '), r.pic, r.pelaksana, (r.approver || []).join('; '), r.fungsi, r.jenis, r.oleh, r.tahun]),
  ]), `${VIEW.title} ${stamp()}.csv`));
  // Import: the button opens the file picker at once (.xlsx/.xls/.csv, up to 10 MB); the template is on Download Template
  const pick = Object.assign(document.createElement('input'), { type: 'file', accept: '.xlsx,.xls,.csv', hidden: true });
  document.body.append(pick);
  $('plImport').addEventListener('click', () => { pick.value = ''; pick.click(); });
  pick.addEventListener('change', () => {
    const f = pick.files[0]; if (!f) return;
    if (!/\.(xlsx|xls|csv)$/i.test(f.name)) return kitToast('Format file harus .xlsx, .xls, atau .csv', 'error');
    if (f.size > 10 * 1024 * 1024) return kitToast('Ukuran file maksimal 10 MB', 'error');
    kitToast(`File ${f.name} berhasil diunggah untuk diimpor`);
  });
  // Download Template: one header row with every form field (upload fields left out), in the order of the form.
  // shortcut: .csv made here; swap for the official .xlsx template when there is one
  const template = () => {
    const cols = PPL_GROUPS.flatMap(g => g[1]).filter(k => PPL_F[k][1] !== 'file').flatMap(k => k === 'nilai' ? ['Mata Uang', PPL_F[k][0]] : k === 'justKet' ? ['Keterangan Justifikasi'] : [PPL_F[k][0]]);
    kitDownload(csv([cols]), 'Template Import PPL.csv');
  };
  $('plDlTpl').addEventListener('click', template);
  const gateToolbar = () => $('plKatWrap').classList.toggle('!hidden', document.body.dataset.view === 'approval' && !canApprove());
  gateToolbar();
  addEventListener('rolechange', () => { table.setRows(rows); gateToolbar(); }); // Withdraw and Approval depend on the role
  $('plNew').addEventListener('click', () => { location.href = 'buat-ppl.html'; });
  // ?ppc=… (notification): open that PPL's Lihat Detail; if it moved to another page since, go there first
  // (window.history: history() in this file is the PPL status log)
  const want = new URLSearchParams(location.search).get('ppc');
  if (want) {
    const r = ALL.find(x => x.ppc === want), here = location.pathname.split('/').pop() || 'daftar-ppl.html';
    if (r && !KAT && pageOf(r) !== here) location.replace(`${pageOf(r)}?ppc=${want}`);
    else { window.history.replaceState(null, '', location.pathname); if (r) rowAction('detail', r); else kitToast(`PPL ${want} tidak ditemukan`, 'error'); }
  }
  if (sessionStorage.pplToast) { kitToast(sessionStorage.pplToast); sessionStorage.removeItem('pplToast'); }
})();
