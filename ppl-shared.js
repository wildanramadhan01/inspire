/* PPL fields and the two Riwayat views, shared by Buat/Ubah PPL (buat-ppl.js) and Lihat Detail (daftar-ppl.js).
   Load after kit.js. */
// shortcut: option lists are placeholders until the master data (menu Master Data) is connected
const PPL_Y = new Date().getFullYear(); // tahun berjalan
// Pelaksana Pemilihan Penyedia → its Lokasi options (DD 13-14); Purchasing Group from mySAP (DD 15, SolDes O14)
const PPL_LOKASI = { 'Procurement Pusat': ['Kantor Pusat'], 'Procurement Region': ['Regional 1 - Sumatra', 'Regional 2 - Jawa Bagian Barat', 'Regional 3 - Jatimbalinus', 'Regional 4 - Kalimantan', 'Regional 5 - Sulawesi & Papua'], 'Fungsi Pengguna (FPP)': ['Kantor Pusat', 'Regional 3 - Jatimbalinus'] };
const PPL_PG = ['[N11] Project Purchasing', '[N16] Operational Purchasing', '[N21] IT Purchasing', '[N31] Marine Purchasing'];
const PPL_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
// Master pendukung PPL (master-ppl.html, SolDes fitur 24): matriks approval, metode (flag terbuka / Price Agreement), mapping
// KBUP per Jenis Pembiayaan, parameter reminder. shortcut: kept in sessionStorage 'pplSetting' until there is a master API
const PPL_SETTING_DEF = {
  limitIdr: 30000000000, limitUsd: 3000000, remindApproval: 3, remindDp3: 30, INTERVAL_SYNC_HRIS: 24,
  metode: [['Tender Terbuka', true, false], ['Tender Terbatas', false, false], ['Pengadaan Langsung', false, false], ['Penunjukan Langsung', false, false], ['Sinergi Pertamina > Penunjukan Langsung', false, false], ['Price Agreement', false, true]], // [nama, terbuka, Price Agreement]
  kbup: [['P.01.04 - Pipeline & Figging Flowline', ['ABI']], ['P.02.01 - Konstruksi Bangunan dan Fasilitas', ['ABI']], ['P.03.02 - Peralatan Keselamatan Kerja', ['ABO']], ['P.05.01 - Jasa Teknologi Informasi', ['ABI', 'ABO']], ['P.06.03 - Jasa Pengamanan', ['ABO']], ['P.07.01 - Jasa Angkutan Laut', ['ABO']], ['P.08.02 - Jasa Laboratorium dan Pengujian', ['ABO']]],
};
const pplSetting = () => ({ ...PPL_SETTING_DEF, ...JSON.parse(sessionStorage.pplSetting || '{}') });
const pplMetode = v => pplSetting().metode.find(m => m[0] === v);
const PPL_F = { // [key, label, type, required, options | extra]
  rencana: ['Jenis Rencana Pengadaan', 'radio', 1, ['Periodic', 'Conditional']],
  kondisional: ['Jenis PPL Conditional', 'radio', 1, ['Ubah PPL Periodic', 'Tambah PPL Conditional']],
  refPpc: ['PPL Periodic yang Diubah', 'dd', 1, []], // options: PPL_PERIODIC
  justKet: ['Keterangan', 'area', 1, 'Jelaskan alasan PPL Conditional ini dibutuhkan'],
  justDoc: ['Upload Dokumen Justifikasi', 'file', 0, '.pdf,.docx'],
  // auto = disabled, filled by the system (rules in buat-ppl.js); suggest = search dropdown (kitSuggest)
  tahun: ['Tahun Periode', 'auto', 1, 'Terisi otomatis dari Jenis Rencana Pengadaan'],
  kbo: ['KBO', 'suggest', 1, 'Cari kode atau nama KBO'], // value "KODE - Nama"; from login, Pooler picks
  fungsi: ['Nama Fungsi Penanggung Jawab PPL', 'auto', 1, 'Terisi otomatis dari KBO'],
  judul: ['Judul Pengadaan', 'text', 1, 'Contoh: Pengadaan Pompa Transfer BBM di FT Waingapu'],
  jenis: ['Jenis Pengadaan', 'dd', 1, ['Pengadaan Barang', 'Pengadaan Jasa', 'Pengadaan Gabungan Barang & Jasa']],
  sifat: ['Sifat Kebutuhan', 'dd', 1, ['Rutin', 'Non-Rutin']],
  kodeStatus: ['Kode Status', 'dd', 1, ['Pemilihan penyedia belum dilaksanakan', 'Sedang dilaksanakan (on-going sourcing)', 'Kontrak yang sedang berjalan (active contract)']],
  pelaksana: ['Pelaksana Pemilihan Penyedia', 'dd', 1, Object.keys(PPL_LOKASI)],
  lokasi: ['Lokasi Pelaksana Pemilihan Penyedia', 'dd', 1, []], // options: PPL_LOKASI[pelaksana]
  purchGroup: ['Purchasing Group', 'dd', 1, PPL_PG],
  metode: ['Usulan Metode Pemenuhan Kebutuhan', 'dd', 1, []], // options: master (pplSetting().metode)
  publikasi: ['Publikasi', 'radio', 1, ['Ya', 'Tidak']], // no default (DD 17)
  tkdn: ['Estimasi % Nilai TKDN Barang yang Dipersyaratkan', 'pct', 0],
  kbup: ['KBUP (Kode Bidang Usaha Pertamina)', 'multi', 0, []], // options: master mapping per Jenis Pembiayaan; stored "a; b"
  ruangLingkup: ['Rencana Ruang Lingkup Pengadaan', 'area', 1, 'Uraikan ruang lingkup pekerjaan yang direncanakan'],
  nilai: ['Estimasi Nilai Anggaran', 'money', 1],
  kimap: ['Service Master / KIMAP', 'text', 0, 'Kode service master atau KIMAP'],
  pembiayaan: ['Jenis Pembiayaan', 'dd', 1, ['ABI', 'ABO']],
  mulai: ['Waktu Mulai Kontrak', 'month', 1], // "YYYY-MM"
  berakhir: ['Waktu Berakhir Kontrak', 'month', 1],
  pembebanan: ['Pembebanan Anggaran', 'auto', 1, 'Terisi otomatis dari waktu kontrak'],
  tahunBeban: ['Tahun Pembebanan', 'auto', 1, 'Terisi otomatis dari waktu kontrak'],
  pic: ['PIC Penanggung Jawab PPL', 'suggest', 1, 'Cari nama atau email PIC'], // from login, Pooler picks
  picExtra: ['PIC Tambahan', 'multi', 0, []],
  picEmail: ['Email PIC Penanggung Jawab PPL', 'auto', 1, 'Terisi otomatis dari PIC'],
  direktorat: ['Direktorat', 'auto', 1, 'Terisi otomatis dari HRIS'],
  fungsiOrg: ['Fungsi', 'auto', 1, 'Terisi otomatis dari HRIS'],
  divisi: ['Divisi', 'auto', 1, 'Terisi otomatis dari HRIS'],
  mgr: ['Approver Manager', 'suggest', 0, 'Cari nama, jabatan atau email approver'], // required by value (pplApprovalNeed)
  mgrEmail: ['Email Approver Manager', 'auto', 0, 'Terisi otomatis dari approver'],
  mgrInfo: ['Jabatan Approver Manager', 'auto', 0, 'Terisi otomatis dari approver'],
  vp: ['Approver VP/SVP', 'suggest', 0, 'Cari nama, jabatan atau email approver'],
  vpEmail: ['Email Approver VP/SVP', 'auto', 0, 'Terisi otomatis dari approver'],
  vpInfo: ['Jabatan Approver VP/SVP', 'auto', 0, 'Terisi otomatis dari approver'],
};
// shortcut: KBO master data ([kode, nama, fungsi]) until the master data API is connected
const PPL_KBO = [
  ['KPI11500', 'Security Physical', 'Security Physical'],
  ['KPI45500', 'HSSE RU II', 'HSSE RU II'],
  ['KPI53200', 'Port Management & Marine Regulation', 'Port Management & Marine Regulation'],
  ['KPI61100', 'CSR & SMEPP Management', 'CSR & SMEPP Management'],
  ['KPI72300', 'Programmer Application 01', 'Programmer Application'],
  ['PHI51210', 'Crude Supply', 'Crude Supply'],
];
const PPL_KBO_LABEL = k => `${k[0]} - ${k[1]}`;
// shortcut: the login user's KBO from HRIS/STK (BR-06) until IdAMan/HRIS is connected; role Pooler picks an eligible KBO and
// PIC instead (eligible list = every KBO until the pooler mapping exists, SolDes O11). Drafter visibility: daftar-ppl.js (seen)
const PPL_LOGIN_KBO = 'KPI11500 - Security Physical';
const pplPooler = () => CURRENT_USER.role === 'Pooler';
// Direktorat / Fungsi / Divisi of a worker (HRIS). shortcut: PEKERJA has no divisi yet, Divisi = Fungsi
const pplOrg = w => w ? { direktorat: w.direktorat, fungsiOrg: w.fungsi, divisi: w.divisi || w.fungsi } : { direktorat: '', fungsiOrg: '', divisi: '' };
// approvers from HRIS by ID POS: [nama, jabatan, email, level, direktorat]. shortcut: fixed list, filtered by Direktorat of the
// PIC as the ID POS filter until HRIS is connected (SolDes Tahap 2, TBC Holding H2)
const PPL_APPROVERS = [
  ['Indra Yudha Praditya', 'Manager Procurement Region Jatimbalinus', 'indra.praditya@pertamina.com', 'Manager', 'Regional 3 - Jatimbalinus'],
  ['Pandu Setiadi', 'Manager Marine Region Jatimbalinus', 'pandu.setiadi@pertamina.com', 'Manager', 'Regional 3 - Jatimbalinus'],
  ['Rina Marlina', 'VP Operation Region Jatimbalinus', 'rina.marlina@pertamina.com', 'VP/SVP', 'Regional 3 - Jatimbalinus'],
  ['Hendra Gunawan', 'SVP Region Jatimbalinus', 'hendra.gunawan@pertamina.com', 'VP/SVP', 'Regional 3 - Jatimbalinus'],
  ['Dedi Sugiri', 'Manager Security', 'dedi.sugiri@pertamina.com', 'Manager', 'Kantor Pusat'],
  ['Irwan E Hutagalung', 'Manager HSSE', 'irwan.hutagalung@pertamina.com', 'Manager', 'Kantor Pusat'],
  ['Edward Manaor Siahaan', 'Manager CSR & SMEPP', 'edward.siahaan@pertamina.com', 'Manager', 'Kantor Pusat'],
  ['Krisna Bayu Segara', 'VP Procurement', 'krisna.segara@pertamina.com', 'VP/SVP', 'Kantor Pusat'],
  ['Fajar Nugroho', 'Manager Supply Chain Region Sumatra', 'fajar.nugroho@pertamina.com', 'Manager', 'Regional 1 - Sumatra'],
  ['Bambang Sutrisno', 'VP Operation Region Sumatra', 'bambang.sutrisno@pertamina.com', 'VP/SVP', 'Regional 1 - Sumatra'],
];
const pplApprover = n => PPL_APPROVERS.find(a => a[0] === n);
const pplLevel = (n, i = 0) => pplApprover(n)?.[3] || (i ? 'VP/SVP' : 'Manager');
// BR-07: <= IDR 30 M / USD 3 juta (master) Manager wajib; above it VP/SVP wajib; a Price Agreement method needs VP/SVP at any value
const pplApprovalNeed = f => {
  const m = pplSetting(), n = +String(f.nilai || '').replace(/\D/g, ''), big = n > (f.cur === '$' ? m.limitUsd : m.limitIdr);
  return { mgr: !big, vp: big || !!pplMetode(f.metode)?.[2] };
};
// groups: [title, fields, full-width fields] (DD order, SolDes 5 Des 2026)
const PPL_GROUPS = [
  ['Jenis Rencana Pengadaan', ['rencana', 'kondisional']],
  ['Justifikasi PPL Conditional', ['refPpc', 'justDoc', 'justKet'], ['justKet']], // refPpc and the upload side by side
  ['Informasi PPL', ['tahun', 'kbo', 'fungsi']],
  ['Detail Pengadaan', ['judul', 'jenis', 'sifat', 'kodeStatus', 'pelaksana', 'lokasi', 'purchGroup', 'metode', 'publikasi', 'ruangLingkup', 'kbup', 'tkdn'], ['kbup', 'ruangLingkup']],
  ['Anggaran', ['nilai', 'kimap', 'pembiayaan', 'mulai', 'berakhir', 'pembebanan', 'tahunBeban'], ['pembiayaan']],
  ['Penanggung Jawab & Approver', ['pic', 'picEmail', 'picExtra', 'direktorat', 'fungsiOrg', 'divisi', 'mgr', 'mgrInfo', 'mgrEmail', 'vp', 'vpInfo', 'vpEmail'], ['picExtra', 'mgr', 'vp']],
];
// fields that apply only for some answers; f = the form's values. The form shows them disabled (and empty) until their rule
// holds, with PPL_HINT / PPL_GROUP_HINT saying what enables them; Lihat Detail leaves them out
const PPL_WHEN = {
  kondisional: f => f.rencana === 'Conditional',
  refPpc: f => f.rencana === 'Conditional' && f.kondisional === 'Ubah PPL Periodic', // picking one opens it as a revision
  justKet: f => f.rencana === 'Conditional' && !!f.kondisional, // section Justifikasi PPL Conditional: either Jenis PPL Conditional
  justDoc: f => f.rencana === 'Conditional' && !!f.kondisional,
  lokasi: f => !!f.pelaksana,
  publikasi: f => !!pplMetode(f.metode)?.[1], // methods the master marks terbuka
  kbup: f => !!f.pembiayaan,
};
const pplShown = (k, f) => !PPL_WHEN[k] || PPL_WHEN[k](f);
const PPL_HINT = { // under a field while it is disabled
  kondisional: 'Field ini aktif jika memilih Conditional pada Jenis Rencana Pengadaan.',
  refPpc: 'Field ini aktif jika memilih Ubah PPL Periodic.',
  lokasi: 'Field ini aktif setelah Pelaksana Pemilihan Penyedia dipilih.',
  publikasi: 'Field ini aktif jika Usulan Metode berjenis terbuka.',
  kbup: 'Field ini aktif setelah Jenis Pembiayaan dipilih.',
};
const PPL_TIP = { // info icon beside the label, with a tooltip
  publikasi: 'Untuk metode pengadaan terbuka akan dilakukan publikasi di website Pertamina. Hanya tagging, proses publikasi di luar sistem.',
  mgr: 'Wajib bila Estimasi Nilai Anggaran sampai IDR 30 M / USD 3 juta. Bila Manager dan VP/SVP sama-sama diisi, approval berurutan Manager lalu VP/SVP.',
  vp: 'Wajib bila Estimasi Nilai Anggaran di atas IDR 30 M / USD 3 juta, atau metode Price Agreement (walau anggaran 0).',
};
// Master Periode Input & Perubahan PPL (periode-ppl.js) per STK: [kode, aktivitas, mulai MM-DD, selesai MM-DD, tahun ('' = Over
// Years), aktif]. During masa Periodic, Conditional for this year stays open (SolDes Tabel 10). shortcut: sessionStorage 'pplPeriode'
const PPL_PERIODE_DEF = [
  ['ALL', 'Periodic', '10-01', '12-31', ''], ['ALL', 'Conditional', '01-01', '12-31', ''],
  ['RU IV', 'Periodic', '10-01', '12-31', String(PPL_Y + 1)], ['RU IV', 'Conditional', '01-01', '09-30', String(PPL_Y)],
  ['PPN', 'Periodic', '10-01', '12-31', ''], ['PPN', 'Conditional', '01-01', '12-31', ''],
  ['KPI', 'Periodic', '10-01', '12-31', String(PPL_Y + 1)], ['KPI', 'Conditional', '01-01', '12-31', ''],
  ['PIS', 'Periodic', '10-15', '12-15', String(PPL_Y + 1)], ['PIS', 'Conditional', '02-01', '09-30', String(PPL_Y), false],
  ['RU II', 'Periodic', '10-01', '12-31', String(PPL_Y + 1)], ['RU II', 'Conditional', '01-01', '12-31', ''],
  ['RU III', 'Periodic', '10-01', '12-31', String(PPL_Y), false], ['RU III', 'Conditional', '01-01', '09-30', String(PPL_Y), false],
  ['RU V', 'Periodic', '10-01', '12-31', String(PPL_Y + 1)], ['RU V', 'Conditional', '01-01', '09-30', String(PPL_Y)],
  ['RU VI', 'Periodic', '11-01', '12-31', String(PPL_Y + 1)], ['RU VI', 'Conditional', '01-01', '12-31', ''],
  ['RU VII', 'Periodic', '10-01', '12-31', String(PPL_Y + 1)], ['RU VII', 'Conditional', '03-01', '09-30', String(PPL_Y), false],
];
const pplPeriode = () => JSON.parse(sessionStorage.pplPeriode || 'null') || PPL_PERIODE_DEF.map(([kode, aktivitas, mulai, selesai, tahun, aktif = true], i) => ({ id: i + 1, kode, aktivitas, mulai, selesai, tahun, aktif }));
// STK of a KBO ("KODE - Nama" or "Nama - KODE"): its letter prefix when the master has it, else ALL
const pplStk = kbo => { const p = (String(kbo).match(/\b([A-Z]{3})\d+/) || [])[1]; return pplPeriode().some(r => r.kode === p) ? p : 'ALL'; };
const pplDm = v => { const [m, d] = v.split('-'); return `${+d} ${PPL_BULAN[+m - 1]}`; };
// masa of an aktivitas for a KBO today: { on, row } (row: the STK's period for this year, to show its dates)
const pplMasa = (akt, kbo = PPL_LOGIN_KBO, today = new Date()) => {
  const stk = pplStk(kbo), yr = String(today.getFullYear() + (akt === 'Periodic' ? 1 : 0)), md = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const list = pplPeriode().filter(r => r.kode === stk && r.aktivitas === akt && (!r.tahun || r.tahun === yr));
  const on = list.find(r => r.aktif && r.mulai <= md && md <= r.selesai);
  return { on: !!on, row: on || list.find(r => r.aktif) || list[0] || null };
};
const pplMasaText = m => m.row ? `${pplDm(m.row.mulai)} - ${pplDm(m.row.selesai)}` : 'belum diatur';
// a month field "YYYY-MM" as shown: Juni 2027
const pplMonth = v => { const [y, m] = String(v || '').split('-'); return y && m ? `${PPL_BULAN[+m - 1]} ${y}` : ''; };
const PPL_GROUP_HINT = { // under a section title while all its fields are disabled
  'Justifikasi PPL Conditional': 'Section ini aktif jika memilih Jenis PPL Conditional (Ubah PPL Periodic atau Tambah PPL Conditional).',
};
// Approved Periodic PPL that a Conditional "Ubah PPL Periodic" can change: [ppc, judul, Informasi PPL values].
// shortcut: the approved sample rows of Daftar PPL (daftar-ppl.js), kept in step by hand until there is a PPL API
const PPL_PERIODIC = [
  ['26000105', 'Jasa Inspeksi Peralatan Pemadam Kebakaran', { tahun: '2026', kbo: 'KPI45500 - HSSE RU II', fungsi: 'HSSE RU II' }],
  ['26000108', 'Program Pelatihan UMKM Binaan 2027', { tahun: '2027', kbo: 'KPI61100 - CSR & SMEPP Management', fungsi: 'CSR & SMEPP Management' }],
  ['26000110', 'Pengadaan CCTV dan Access Control', { tahun: '2026', kbo: 'KPI11500 - Security Physical', fungsi: 'Security Physical' }],
  ['26000119', 'Jasa Analisa Laboratorium Sampel Crude', { tahun: '2026', kbo: 'PHI51210 - Crude Supply', fungsi: 'Crude Supply' }],
  ['26000120', 'Pengadaan Metal Detector dan X-Ray Bagasi', { tahun: '2027', kbo: 'KPI11500 - Security Physical', fungsi: 'Security Physical' }],
  ['26000121', 'Pengadaan Server dan Storage Data Center', { tahun: '2027', kbo: 'KPI72300 - Programmer Application 01', fungsi: 'Programmer Application' }],
  ['26000122', 'Jasa Medical Check Up Pekerja RU II', { tahun: '2027', kbo: 'KPI45500 - HSSE RU II', fungsi: 'HSSE RU II' }],
  ['26000123', 'Pengadaan Bollard dan Mooring Line', { tahun: '2026', kbo: 'KPI53200 - Port Management & Marine Regulation', fungsi: 'Port Management & Marine Regulation' }],
  ['26000124', 'Jasa Pendampingan Sertifikasi Halal UMKM', { tahun: '2027', kbo: 'KPI61100 - CSR & SMEPP Management', fungsi: 'CSR & SMEPP Management' }],
  ['26000125', 'Pengadaan Sampling Kit dan Botol Sampel Minyak', { tahun: '2027', kbo: 'PHI51210 - Crude Supply', fungsi: 'Crude Supply' }],
  ['26000126', 'Jasa Pemeliharaan Pagar dan Pos Jaga', { tahun: '2027', kbo: 'KPI11500 - Security Physical', fungsi: 'Security Physical' }],
];

// maker actions (Withdraw, Revise, Cancel, Batalkan Revisi, Hapus) are for Konseptor and Admin
const pplMaker = () => ['Konseptor', 'Pooler', 'Admin'].includes(CURRENT_USER.role);
// masa Periodic / Conditional of a PPL's STK (Master Periode): a Periodic PPL is for next year and needs masa Periodic open
const pplMasaPeriodic = r => r.tahun === String(PPL_Y + 1) && pplMasa('Periodic', r.kbo).on;
const pplMasaConditional = r => pplMasa('Conditional', r.kbo).on;
// the 3 pernyataan (BR-12): ticked before Save as Draft / Submit in the form, and in the Submit popup of Draft PPL
const PPL_STMT = ['PPL ini bukan merupakan amandemen.', 'PPL ini bukan merupakan swakelola atau user purchase (contoh: Jasa event organizer, dll.)', 'PPL ini bukan merupakan kontrak existing yang sedang berjalan.'];
const pplStmtExtra = () => ({
  html: `<p class="mb-2 text-[12.5px] text-fg">Pernyataan<span class="text-red-500" aria-hidden="true"> *</span></p><div class="space-y-2.5 text-[13px]">${PPL_STMT.map(s => `<label class="flex items-start gap-2.5 cursor-pointer"><input type="checkbox" class="cb mt-0.5 shrink-0" data-stmt><span>${K.esc(s)}</span></label>`).join('')}</div>`,
  mount: (d, check) => d.querySelectorAll('[data-stmt]').forEach(c => c.addEventListener('change', check)),
  valid: d => [...d.querySelectorAll('[data-stmt]')].every(c => c.checked),
});
const PPL_COND_MSG = 'Masa Conditional sudah berakhir. PPL tidak dapat di-submit, tetapi masih dapat disimpan sebagai Draft.';
const pplPlan = r => r.approved ? 'Conditional' : r.rencana;
function pplPeriodError(r) {
  const plan = pplPlan(r);
  if (!pplMasa(plan, r.kbo).on) return plan === 'Conditional' ? PPL_COND_MSG : PPL_MASA_MSG;
  if (!r.approved && r.tahun !== String(new Date().getFullYear() + (plan === 'Periodic' ? 1 : 0))) return 'Tahun Periode tidak sesuai. Buat PPL baru.';
  return '';
}
const pplMasterAccess = () => ['Procurement','Admin'].includes(CURRENT_USER.role);
function pplDenied() {
  document.querySelector('main').innerHTML = '<div class="m-6 rounded-lg border border-line bg-card p-6">Anda tidak memiliki akses ke halaman ini.</div>';
}
const pplExtra = r => (r.form?.picExtra ?? r.picExtra ?? '').split(/[;,]/).map(n => n.trim()).filter(Boolean);
const pplMyFungsi = () => PPL_KBO.find(k => PPL_KBO_LABEL(k) === PPL_LOGIN_KBO)?.[2];
const pplReadOnly = r => ['Konseptor', 'Pooler'].includes(CURRENT_USER.role) &&
  r.oleh !== CURRENT_USER.name && r.pic !== CURRENT_USER.name &&
  !(pplPooler() ? pplEligible(r.kbo) : r.fungsi === pplMyFungsi()) &&
  pplExtra(r).includes(CURRENT_USER.name);
// shortcut: contoh penugasan Pooler sampai tersedia mapping KBO.
const pplEligible = kbo => ['KPI11500','KPI45500','KPI72300'].some(code => (kbo || '').includes(code));
// Contoh penempatan approver menurut direktorat, fungsi dan divisi PIC.
const pplTeams = [
  ['Procurement'], ['Operation'], ['Operation'], ['Procurement'],
  ['Supply Chain Management'], ['HSSE'], ['Finance'], ['Procurement','HSSE','Finance','Supply Chain Management'],
  ['Supply Chain Management'], ['Supply Chain Management']
];
function pplOptions(pic, key) {
  const org = pplOrg(pplWorker(pic));
  return PPL_APPROVERS.filter((a,i) => a[3] === (key === 'mgr' ? 'Manager' : 'VP/SVP') &&
    a[4] === org.direktorat && pplTeams[i].includes(org.fungsiOrg) && org.divisi === org.fungsiOrg);
}
const PPL_MASA_MSG = 'PPL Periodic hanya bisa disubmit selama masa Periodic. Jika kebutuhan ini masih diperlukan, silakan buat PPL Conditional baru.';
const pplHasDp3 = r => !!r.dp3No; // nomor DP3, synced from the DP3 module (SolDes O15)
// a popup with one button (eligibility messages)
const pplInfo = (title, desc) => kitConfirm({ tone: 'warning', title, desc, ok: 'Close', cancel: '' });
// Withdraw (SolDes UCD-PPL-06): Form Withdraw on a Waiting PPL; Batalkan Revisi / Withdraw on a Revise - Draft (UCD-PPL-04)
const pplCanWithdraw = r => r.status === 'Waiting' && r.kondisi !== 'Cancel' && pplMaker() && !pplReadOnly(r);
const pplCanDiscard = r => r.status === 'Draft' && r.kondisi === 'Revise' && pplMaker() && !pplReadOnly(r);
const pplCanDelete = r => r.status === 'Draft' && r.kondisi === 'New' && pplMaker() && !pplReadOnly(r); // New - Draft was never submitted
const pplCanRevise = r => r.status === 'Approved' && pplMaker() && !pplReadOnly(r);
// pernah_approved: a revision request (Revise on an Approved PPL) keeps the Approved version in .approved until it is
// approved; Batalkan Revisi, Withdraw and Reject drop the request and bring that version back (BR-14, BR-13)
const pplDiscard = (r, aksi, catatan = '') => ({ ...r.approved, status: 'Approved', approved: null, revise: null,
  events: [...(r.events || []), { status: 'Approved', kondisi: r.approved.kondisi, aksi, oleh: CURRENT_USER.name, at: pplStamp(), catatan }] });
// Cancel: the maker asks to cancel an Approved PPL (reason and evidence). While role Approver decides it is Cancel - Waiting
// (Kondisi Cancel, Status Waiting; the Kondisi it had is kept in cancelFrom). Approve: Canceled, Reject: Approved again;
// either way the Kondisi goes back to cancelFrom. Only in masa Conditional and without DP3 (BR-17); else a popup says why
const pplCanCancel = r => r.status === 'Approved' && pplMaker() && !pplReadOnly(r);
const pplCancelBlock = r => pplHasDp3(r) ? 'PPL ini sudah memiliki DP3 sehingga tidak dapat di-Cancel. Penyesuaian dilakukan di modul DP3.'
    : !pplMasaConditional(r) ? 'Cancel PPL hanya bisa diajukan pada masa Conditional.' : '';
// The cancel request goes to the PPL's approver ("Disetujui oleh"). Resolves { reason, evidence, approver, approverEmail } or false
const pplAskCancel = r => {
  const [name = '', mail = ''] = (r.approver?.[0] || '').split(' - '), w = pplWorker(name);
  const card = `<div class="rounded-lg border border-line bg-raise/40 px-3 py-2 text-[13px]"><span class="font-medium">${K.esc(w ? PPL_WORKER(w) : name || '-')}</span><span class="block text-[12.5px] text-mute">${K.esc(mail || w?.email || '-')}</span></div>`;
  return kitConfirm({ tone: 'danger', title: 'Cancel PPL?', desc: `PPL ${r.ppc} akan batal total setelah pengajuan ini disetujui (status ${r.kondisi} - Canceled). Selama diproses statusnya Cancel - Waiting; jika ditolak PPL tetap ${r.kondisi} - Approved.`,
    ok: 'Ajukan Cancel', cancel: 'Kembali', reason: { label: 'Alasan Cancel', placeholder: 'Tulis alasan PPL dibatalkan' },
    extra: {
      html: `<p class="mb-1.5 text-[12.5px] text-fg">Dokumen Evidence<span class="text-red-500" aria-hidden="true"> *</span></p><div data-ev class="mb-4"></div>
        <p class="mb-1.5 text-[12.5px] text-fg">Disetujui oleh</p>${card}`,
      mount: (d, check) => { d.ev = kitFileField(d.querySelector('[data-ev]'), { label: 'Dokumen Evidence', maxMB: 10, onChange: check }); }, // any file type (SolDes)
      valid: d => !!d.ev?.get(),
      value: d => ({ evidence: d.ev.get().name, evidenceFile: d.ev.get(), approver: name, approverEmail: mail || w?.email || '' }),
    } });
};
// shortcut: keep uploaded evidence in this browser until a file API stores it on the server.
const pplEvidenceDb = () => new Promise((resolve, reject) => {
  const request = indexedDB.open('pplEvidence', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('files');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const pplEvidencePut = async file => {
  const db = await pplEvidenceDb(), id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put(file, id);
    tx.oncomplete = () => { db.close(); resolve(id); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
};
const pplEvidenceGet = async id => {
  const db = await pplEvidenceDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction('files').objectStore('files').get(id);
    request.onsuccess = () => { db.close(); resolve(request.result || null); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
};
// res = pplAskCancel's result. The PPL keeps its approver; the request's own approver is cancelApprover
const pplCancelPatch = (r, res) => ({ status: 'Waiting', kondisi: 'Cancel', cancelFrom: r.kondisi, cancelWhy: res.reason, cancelDoc: res.evidence,
  cancelDocId: res.evidenceId,
  cancelApprover: res.approverEmail ? `${res.approver} - ${res.approverEmail}` : res.approver,
  events: [...(r.events || []), { status: 'Waiting', kondisi: 'Cancel', aksi: 'Pengajuan cancel oleh pembuat', oleh: CURRENT_USER.name, at: pplStamp(), catatan: res.reason, file: res.evidence, fileId: res.evidenceId }] });
const pplStamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
// popup before Withdraw or Batalkan Revisi (SolDes texts; buttons name the action instead of Ya / Tidak); resolves true or false
const pplAskWithdraw = r => kitConfirm({ tone: 'danger', ok: 'Withdraw', cancel: 'Cancel', ...(r.approved && r.status === 'Draft'
  ? { title: 'Batalkan Revisi?', ok: 'Batalkan Revisi', desc: 'Perubahan pada draft revisi ini akan dibuang dan PPL kembali ke versi Approved sebelumnya.' }
  : r.approved ? { title: 'Withdraw PPL?', desc: 'Yakin akan melakukan Withdraw? Permintaan revisi ini akan dihentikan dan PPL kembali ke versi Approved sebelumnya. Perubahan yang Anda ajukan tidak akan diterapkan.' }
  : { title: 'Withdraw PPL?', desc: 'Yakin akan melakukan Withdraw? Pengajuan PPL ini akan dihentikan dan PPL tidak dapat dilanjutkan maupun diedit kembali. Silakan buat PPL baru jika masih diperlukan.' }) });
// stores the Withdraw by PPC like the other status changes and returns the patch: Withdraw (final), or for a revision
// request the Approved version back. why = the Alasan Perubahan typed on Form Withdraw, if any
const pplWithdraw = (r, why = '') => {
  const all = JSON.parse(sessionStorage.pplPatch || '{}'), p = { ...r, ...all[r.ppc] };
  all[r.ppc] = { ...all[r.ppc], ...(p.approved ? pplDiscard(p, p.status === 'Draft' ? 'Revisi dibatalkan, PPL kembali ke versi Approved' : 'Permintaan revisi di-withdraw, PPL kembali ke versi Approved', why)
    : { status: 'Withdraw', withdrawWhy: why, events: [...(p.events || []), { status: 'Withdraw', kondisi: p.kondisi, aksi: 'PPL di-withdraw oleh pembuat', oleh: CURRENT_USER.name, at: pplStamp(), catatan: why }] }) };
  sessionStorage.pplPatch = JSON.stringify(all);
  return all[r.ppc];
};

// PIC and Approver are workers (PEKERJA, team-proyek.js): fields show "nopek - Nama (Jabatan)", a PPL stores the name
const PPL_WORKER = p => `${p.no} - ${p.nama} (${p.jabatan})`;
const pplWorker = v => PEKERJA.find(p => PPL_WORKER(p) === v || p.nama === v);
const pplWorkerName = v => pplWorker(v)?.nama || v;
const pplWorkerHtml = o => { const p = pplWorker(o); return `<span data-t class="min-w-0"><b class="font-semibold text-fg">${K.esc(p.no)}</b> - ${K.esc(p.nama)} <span class="text-mute">(${K.esc(p.jabatan)})</span></span>`; };
const pplFieldName = k => k === 'cur' ? 'Mata Uang' : PPL_F[k]?.[0] || k; // older saves may name a field that was merged
// a field value as shown: '-' when empty, dates dd/mm/yyyy, % on TKDN
const pplShow = (k, v) => !v ? '<span class="text-mute">-</span>' : PPL_F[k]?.[1] === 'date' ? kitDmy(v) : PPL_F[k]?.[1] === 'month' ? K.esc(pplMonth(v) || v) : PPL_F[k]?.[1] === 'pct' ? `${K.esc(v)}%` : K.esc(v);
const pplAt = v => `${kitDmy(v.slice(0, 10))} ${v.slice(11, 16)}`;
const pplGrid = (heads, body, empty) => `<div class="rounded-lg bg-card border border-line scroll-x"><table class="w-full text-[13px]">
  <thead class="bg-raise/60 text-mute"><tr>${heads.map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
  <tbody>${body.length ? body.map(c => `<tr class="border-t border-line align-top">${c.map(x => `<td class="py-2 px-3">${x}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${heads.length}" class="py-8 text-center text-mute">${empty}</td></tr>`}</tbody>
</table></div>`;
// every field of a PPL as the form holds it: the saved form, or (sample rows, saved before .form) what the list row has.
// Approvers: r.approver lists "Nama - email" in approval order (Manager, then VP/SVP); jabatan, email and organisation are looked up
const pplApprInfo = n => { const a = pplApprover(n); return a ? a[1] : ''; };
const pplFormOf = r => {
  const ap = (r.approver || []).map(a => a.split(' - ')[0]), lv = ap.map((n, i) => [pplLevel(n, i), n]);
  const mgr = lv.find(x => x[0] === 'Manager')?.[1] || '', vp = lv.find(x => x[0] === 'VP/SVP')?.[1] || '';
  const [namaKbo, kode = ''] = (r.kbo || '').split(' - '); // the list shows "Nama - KODE"; the form field is "KODE - Nama"
  const base = { mgr, vp, picExtra: r.picExtra || '', ...pplOrg(pplWorker(r.pic)), ...r.form };
  for (const key of ['mgr','vp']) {
    const a = pplApprover(base[key]);
    const [job, mail] = (base[key+'Info'] || '').split(' · ');
    base[key+'Info'] = job || a?.[1] || '';
    base[key+'Email'] ||= mail || a?.[2] || '';
  }
  if (r.form) return base;
  return { ...base, rencana: r.rencana, kondisional: r.kondisional, refPpc: r.refPpc, justKet: r.justKet, justDoc: r.justDoc, judul: r.judul, pic: r.pic, picEmail: pplWorker(r.pic)?.email || '', pelaksana: r.pelaksana, fungsi: r.fungsi, jenis: r.jenis, tahun: r.tahun, kbo: kode ? `${kode} - ${namaKbo}` : namaKbo };
};
// the change log grouped by save (sid), newest first
const pplSaves = changes => Object.values(changes.reduce((g, c) => { (g[c.sid ?? c.at + c.oleh] ||= []).push(c); return g; }, {})).reverse();
// Net change across saves: keep the first before and the last after for each field.
const pplNetChanges = changes => Object.values(changes.reduce((fields, c) => {
  if (!fields[c.field]) fields[c.field] = { field: c.field, dari: c.dari, ke: c.ke };
  else fields[c.field].ke = c.ke;
  return fields;
}, {})).filter(c => (c.dari || '') !== (c.ke || ''));
const pplDiffHTML = changes => pplGrid(['Data', 'Sebelum', 'Sesudah'], changes.map(c => [
  K.esc(pplFieldName(c.field)), pplShow(c.field, c.dari), pplShow(c.field, c.ke)
]), 'Tidak ada perubahan data.');
// Riwayat Perubahan Data: one card per save (who, when, how many fields), newest open; each field before → after
const pplChangesHTML = changes => { // older saves fold and open with a click (details/summary)
  const saves = pplSaves(changes);
  const ini = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const cell = (c, v, after) => v ? `<span class="${after ? 'px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium' : 'text-mute line-through decoration-mute/60'} break-words">${pplShow(c.field, v)}</span>` : '<span class="italic text-mute">Kosong</span>';
  return saves.length ? `<ol class="space-y-2.5">${saves.map((g, i) => `<li><details class="group rounded-lg border border-line bg-card"${i ? '' : ' open'}>
    <summary class="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-lg hover:bg-hover/60">
      <span class="grid place-items-center w-8 h-8 rounded-full bg-accent/10 text-accent text-[11.5px] font-semibold shrink-0" aria-hidden="true">${K.esc(ini(g[0].oleh))}</span>
      <span class="min-w-0 flex-1"><span class="block font-medium truncate">${K.esc(g[0].oleh)}${i ? '' : ' <span class="ml-1 align-middle px-1.5 py-0.5 rounded-md bg-accent/10 text-accent text-[11.5px] font-medium">Terbaru</span>'}</span>${g[0].email ? `<span class="block text-[12px] text-mute truncate">${K.esc(g[0].email)}</span>` : ''}</span>
      <span class="text-[12.5px] text-soft tabular-nums">${pplAt(g[0].at)}</span>
      <span class="px-2 py-0.5 rounded-lg bg-hover text-[12px] text-soft">${g.length} data diubah</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-mute transition-transform group-open:rotate-180" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </summary>
    <dl class="border-t border-line divide-y divide-line">${g.map(c => `<div class="grid gap-1 sm:grid-cols-[minmax(160px,240px)_1fr] sm:gap-4 px-4 py-2.5">
      <dt class="text-[12.5px] text-soft">${K.esc(pplFieldName(c.field))}</dt>
      <dd class="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">${cell(c, c.dari)}<span class="text-mute" aria-label="menjadi">→</span>${cell(c, c.ke, true)}</dd>
    </div>`).join('')}</dl>
  </details></li>`).join('')}</ol>` : `<div class="rounded-lg border border-dashed border-line px-4 py-10 text-center text-mute">Belum ada perubahan data. Setiap kali PPL disimpan, data yang berubah tampil di sini.</div>`;
};
// jabatan of the user who did an action (SolDes: "jabatan saat aksi"). shortcut: read from PEKERJA now, until the log stores it
const pplJabatan = n => pplApprover(n)?.[1] || pplWorker(n)?.jabatan || '';
// Riwayat Status (Detail PPL and Ubah PPL): every status change, newest first, as a timeline; the newest point is primary
// every status its own colour; Draft is the only solid one
const PPL_STATUS_COLOR = { Draft: 'gray', Waiting: 'yellow', Approved: 'green', Rejected: 'red', Withdraw: 'orange', Canceled: 'pink', Expired: 'purple' }, PPL_KONDISI_COLOR = { New: 'blue', Revise: 'yellow', Cancel: 'red' };
// Draft shows solid (dark gray, like the Revise button that sends a PPL back to Draft); Withdraw stays soft gray
const pplStatusBadge = (r, text = r.status) => kitBadge(text, { color: PPL_STATUS_COLOR[r.status], variant: r.status === 'Draft' ? 'secondary' : 'default' });
const pplStatusHTML = H => {
  const e = K.esc, CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const doc = n => `<span class="inline-flex items-center gap-1.5 font-normal text-soft"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0 text-mute" aria-hidden="true"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>${e(n)}</span>`;
  return `<ol class="rounded-lg border border-line bg-card px-5 py-4">${H.map((h, i) => `<li class="relative pl-9 pb-5 last:pb-0"${i ? '' : ' aria-current="step"'}>
      ${i < H.length - 1 ? '<span class="absolute left-[11px] top-6 bottom-0 w-px bg-line" aria-hidden="true"></span>' : ''}
      <span class="absolute left-0 top-0 grid place-items-center w-6 h-6 rounded-full ${i ? 'bg-raise text-mute border border-line' : 'bg-accent text-white'}">${CHECK}</span>
      <p class="font-medium leading-6">${e(h.aksi)}</p>
      <p class="mt-1 flex flex-wrap items-center gap-1.5 text-[12.5px] text-mute">Status ${pplStatusBadge(h)}<span aria-hidden="true">·</span>Kondisi ${kitBadge(h.kondisi, { color: PPL_KONDISI_COLOR[h.kondisi], variant: 'outline' })}</p>
      <p class="mt-0.5 text-[12.5px] text-mute">${e(h.oleh)}${pplJabatan(h.oleh) ? ` (${e(pplJabatan(h.oleh))})` : ''} · ${pplAt(h.at)}</p>${h.catatan ? `<p class="mt-1.5 px-3 py-2 rounded-lg bg-raise/60 text-[12.5px] text-soft whitespace-pre-line">${e(h.catatan)}</p>` : ''}${h.file ? `<p class="mt-1.5 text-[12.5px]">${doc(h.file)}</p>` : ''}
    </li>`).join('')}</ol>`;
};
// a Revise - Draft sent back by the approver: a red dot on the Riwayat Status count (new update, like Design Update) until that tab is opened (UCD-PPL-07);
// the dot is a pseudo-element so it survives the count's text being re-set
const PPL_NEW_DOT = ['after:absolute', 'after:-top-0.5', 'after:-right-0.5', 'after:w-2', 'after:h-2', 'after:rounded-full', 'after:bg-red-500', 'after:ring-2', 'after:ring-card', "after:content-['']"];
const pplMarkNew = (count, tab, on) => { count.classList.add('relative'); const mark = v => PPL_NEW_DOT.forEach(c => count.classList.toggle(c, v)); mark(on); tab.onclick = () => mark(false); };
// Old session records and sample rows predate the explicit decision field.
const pplDecisions = history => history.filter(h => h.decision || /^(Disetujui |Dikembalikan ke pembuat|(?:PPL|Permintaan revisi|Pengajuan cancel) (?:disetujui|ditolak))/.test(h.aksi));
const pplDecisionsHTML = decisions => pplGrid(['No.', 'Waktu', 'Aksi', 'Dilakukan Oleh', 'Catatan Persetujuan'],
  [...decisions].reverse().map((h, i) => [
    decisions.length - i, `<span class="whitespace-nowrap">${pplAt(h.at)}</span>`,
    /pengajuan cancel/i.test(h.aksi) || h.decision === 'cancel' ? 'Cancel' : h.decision === 'revise' || /^Dikembalikan/.test(h.aksi) ? 'Revise' : h.decision === 'reject' || /ditolak/i.test(h.aksi) ? 'Reject' : 'Approve',
    `${K.esc(h.oleh)}<span class="block text-[12px] text-mute">${K.esc(h.jabatan || pplJabatan(h.oleh))}</span>`, `<span class="whitespace-pre-line break-words">${K.esc(h.catatan || '-')}</span>`
  ]), 'Belum ada keputusan persetujuan.');
