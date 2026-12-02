/* PPL fields and the two Riwayat views, shared by Buat/Ubah PPL (buat-ppl.js) and Lihat Detail (daftar-ppl.js).
   Load after kit.js. */
// shortcut: option lists are placeholders until the master data (menu Master Data) is connected
const YEARS = ['2025', '2026', '2027', '2028'];
const PPL_F = { // [key, label, type, required, options | extra]
  rencana: ['Jenis Rencana Pengadaan', 'radio', 1, ['Periodic', 'Conditional']],
  kondisional: ['Jenis PPL Conditional', 'radio', 1, ['Ubah PPL Periodic', 'Tambah PPL Conditional']],
  refPpc: ['PPL Periodic yang Diubah', 'dd', 1, []], // options: PPL_PERIODIC
  justKet: ['Keterangan', 'area', 1, 'Jelaskan alasan PPL Conditional ini dibutuhkan'],
  justDoc: ['Upload Dokumen Justifikasi', 'file', 1, '.pdf,.docx'],
  tahun: ['Tahun Periode', 'dd', 1, YEARS],
  kbo: ['KBO', 'text', 1, 'Contoh: KPI45500'],
  namaKbo: ['Nama KBO', 'text', 1, 'Contoh: HSSE RU II'],
  fungsi: ['Nama Fungsi Penanggung Jawab PPL', 'text', 1, 'Contoh: Supply Chain Management'],
  approver: ['Approver PPL', 'text', 1, 'Nama approver'],
  approverEmail: ['Email Approver PPL', 'email', 0, 'nama@pertamina.com'],
  pic: ['PIC Penanggung Jawab PPL', 'text', 1, 'Nama PIC'],
  picEmail: ['Email PIC Penanggung Jawab PPL', 'email', 0, 'nama@pertamina.com'],
  judul: ['Judul Pengadaan', 'text', 1, 'Contoh: Pengadaan Pompa Transfer BBM di FT Waingapu'],
  jenis: ['Jenis Pengadaan', 'dd', 1, ['Pengadaan Barang', 'Pengadaan Jasa', 'Pengadaan Gabungan Barang & Jasa']],
  sifat: ['Sifat Kebutuhan', 'dd', 0, ['Rutin', 'Non Rutin', 'Mendesak']],
  pelaksana: ['Pelaksana Pemilihan Penyedia', 'dd', 1, ['Procurement Pusat', 'Procurement Region', 'Fungsi Pengguna (FPP)']],
  kodeStatus: ['Kode Status', 'dd', 1, ['Baru', 'Lanjutan', 'Carry Over']],
  lokasi: ['Lokasi Pelaksana Pemilihan Penyedia', 'dd', 1, ['Kantor Pusat', 'Regional 1 - Sumatra', 'Regional 2 - Jawa Bagian Barat', 'Regional 3 - Jatimbalinus', 'Regional 4 - Kalimantan', 'Regional 5 - Sulawesi & Papua']],
  ruangLingkup: ['Rencana Ruang Lingkup Pengadaan', 'area', 1, 'Uraikan ruang lingkup pekerjaan yang direncanakan'],
  metode: ['Usulan Metode Pemenuhan Kebutuhan', 'dd', 0, ['Tender', 'Pengadaan Langsung', 'Sinergi Pertamina Group', 'Penunjukan Langsung']],
  publikasi: ['Publikasi', 'toggle', 0],
  nilai: ['Estimasi Nilai Anggaran', 'money', 1],
  kimap: ['Service Master / KIMAP', 'text', 0, 'Kode service master atau KIMAP'],
  pembiayaan: ['Jenis Pembiayaan', 'radio', 0, ['Operasional (termasuk ABO khusus)', 'Investasi']],
  pembebanan: ['Pembebanan Anggaran', 'radio', 0, ['Single Year', 'Multi Year']],
  tahunBeban: ['Tahun Pembebanan', 'date', 1],
  mulai: ['Waktu Mulai', 'date', 1],
  berakhir: ['Waktu Berakhir', 'date', 1],
  kbup: ['Kode Bidang Usaha Pertamina (KBUP)', 'dd', 0, ['(P) PENGADAAN BARANG', '(Q) JASA KONSULTASI PERENCANAAN / PENGAWASAN KONSTRUKSI', '(Q) JASA PELAKSANA KONSTRUKSI', '(R) JASA LAINNYA', '(S) JASA KONSULTANSI NON-KONSTRUKSI']],
  golongan: ['Kualifikasi Golongan Usaha', 'dd', 0, ['Besar (B)', 'Kecil (K)', 'Menengah (M)', 'Perseorangan', 'Tanpa Batasan']],
  tkdnKat: ['Kategori barang berdasarkan nilai TKDN', 'dd', 0, ['TKDN + BMP ≥ 40%', 'TKDN < 40% (ada produk dalam negeri)', 'Belum ada produk dalam negeri']],
  tkdn: ['Nilai TKDN Barang yang dipersyaratkan', 'pct', 0],
};
// groups: [title, fields, full-width fields]
const PPL_GROUPS = [
  ['Jenis Rencana Pengadaan', ['rencana', 'kondisional', 'refPpc']],
  ['PPL Conditional Justifikasi', ['justKet', 'justDoc'], ['justKet']],
  ['Informasi PPL', ['tahun', 'kbo', 'namaKbo', 'fungsi']],
  ['Penanggung Jawab & Approver', ['pic', 'picEmail', 'approver', 'approverEmail']],
  ['Detail Pengadaan', ['judul', 'jenis', 'sifat', 'pelaksana', 'lokasi', 'kodeStatus', 'metode', 'publikasi', 'ruangLingkup'], ['judul', 'ruangLingkup']],
  ['Anggaran', ['nilai', 'kimap', 'tahunBeban', 'pembiayaan', 'pembebanan']], // radios last, as in Detail Pengadaan
  ['Rencana Waktu Pemanfaatan Kontrak oleh FPP', ['mulai', 'berakhir']],
  ['Kualifikasi Penyedia & TKDN', ['kbup', 'golongan', 'tkdnKat', 'tkdn']],
];
// fields shown only for some answers (form and Lihat Detail); f = the form's values
const PPL_WHEN = {
  kondisional: f => f.rencana === 'Conditional',
  refPpc: f => f.rencana === 'Conditional' && f.kondisional === 'Ubah PPL Periodic',
  justKet: f => f.rencana === 'Conditional' && f.kondisional === 'Tambah PPL Conditional',
  justDoc: f => f.rencana === 'Conditional' && f.kondisional === 'Tambah PPL Conditional',
  publikasi: f => /tender/i.test(f.metode || ''), // open methods only; Penunjukan Langsung and Sinergi are closed
};
const pplShown = (k, f) => !PPL_WHEN[k] || PPL_WHEN[k](f);
// Approved Periodic PPL that a Conditional "Ubah PPL Periodic" can change: [ppc, judul, Informasi PPL values].
// shortcut: the approved sample rows of Daftar PPL (daftar-ppl.js), kept in step by hand until there is a PPL API
const PPL_PERIODIC = [
  ['26000105', 'Jasa Inspeksi Peralatan Pemadam Kebakaran', { tahun: '2026', kbo: 'KPI45500', namaKbo: 'HSSE RU II', fungsi: 'HSSE RU II' }],
  ['26000108', 'Program Pelatihan UMKM Binaan 2027', { tahun: '2027', kbo: 'KPI61100', namaKbo: 'CSR & SMEPP Management', fungsi: 'CSR & SMEPP Management' }],
  ['26000110', 'Pengadaan CCTV dan Access Control', { tahun: '2026', kbo: 'KPI11500', namaKbo: 'Security Physical', fungsi: 'Security Physical' }],
  ['26000119', 'Jasa Analisa Laboratorium Sampel Crude', { tahun: '2026', kbo: 'PHI51210', namaKbo: 'Crude Supply', fungsi: 'Crude Supply' }],
  ['26000120', 'Pengadaan Metal Detector dan X-Ray Bagasi', { tahun: '2027', kbo: 'KPI11500', namaKbo: 'Security Physical', fungsi: 'Security Physical' }],
  ['26000121', 'Pengadaan Server dan Storage Data Center', { tahun: '2027', kbo: 'KPI72300', namaKbo: 'Programmer Application 01', fungsi: 'Programmer Application' }],
  ['26000122', 'Jasa Medical Check Up Pekerja RU II', { tahun: '2027', kbo: 'KPI45500', namaKbo: 'HSSE RU II', fungsi: 'HSSE RU II' }],
  ['26000123', 'Pengadaan Bollard dan Mooring Line', { tahun: '2026', kbo: 'KPI53200', namaKbo: 'Port Management & Marine Regulation', fungsi: 'Port Management & Marine Regulation' }],
  ['26000124', 'Jasa Pendampingan Sertifikasi Halal UMKM', { tahun: '2027', kbo: 'KPI61100', namaKbo: 'CSR & SMEPP Management', fungsi: 'CSR & SMEPP Management' }],
  ['26000125', 'Pengadaan Sampling Kit dan Botol Sampel Minyak', { tahun: '2027', kbo: 'PHI51210', namaKbo: 'Crude Supply', fungsi: 'Crude Supply' }],
  ['26000126', 'Jasa Pemeliharaan Pagar dan Pos Jaga', { tahun: '2027', kbo: 'KPI11500', namaKbo: 'Security Physical', fungsi: 'Security Physical' }],
];

// Withdraw (PPL Module flow 18.1 / 18.2): the maker cancels a Waiting PPL; Konseptor and Admin only
const pplCanWithdraw = r => r.status === 'Waiting' && ['Konseptor', 'Admin'].includes(CURRENT_USER.role);
const pplStamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const pplAskWithdraw = r => kitConfirm({ tone: 'danger', title: 'Withdraw PPL?', desc: `PPL ${r.ppc} dibatalkan dan statusnya menjadi Withdraw. PPL yang di-withdraw tidak bisa diubah atau disubmit lagi.`, ok: 'Withdraw', reason: { label: 'Alasan Withdraw', placeholder: 'Tulis alasan PPL dibatalkan' } });
// stores the Withdraw (status, reason, a Log History entry) by PPC like the other status changes; returns the patch
const pplWithdraw = (r, why) => {
  const all = JSON.parse(sessionStorage.pplPatch || '{}'), p = all[r.ppc] || {};
  all[r.ppc] = { ...p, status: 'Withdraw', withdrawWhy: why, events: [...(p.events || r.events || []), { status: 'Withdraw', kondisi: r.kondisi, aksi: 'PPL di-withdraw oleh pembuat', oleh: CURRENT_USER.name, at: pplStamp(), catatan: why }] };
  sessionStorage.pplPatch = JSON.stringify(all);
  return all[r.ppc];
};

const pplFieldName = k => k === 'cur' ? 'Mata Uang' : PPL_F[k][0];
// a field value as shown: '-' when empty, dates dd/mm/yyyy, % on TKDN
const pplShow = (k, v) => !v ? '<span class="text-mute">-</span>' : PPL_F[k]?.[1] === 'date' ? kitDmy(v) : PPL_F[k]?.[1] === 'pct' ? `${K.esc(v)}%` : K.esc(v);
const pplAt = v => `${kitDmy(v.slice(0, 10))} ${v.slice(11, 16)}`;
const pplGrid = (heads, body, empty) => `<div class="rounded-lg bg-card border border-line scroll-x"><table class="w-full text-[13px]">
  <thead class="bg-raise/60 text-mute"><tr>${heads.map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
  <tbody>${body.length ? body.map(c => `<tr class="border-t border-line align-top">${c.map(x => `<td class="py-2 px-3">${x}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${heads.length}" class="py-8 text-center text-mute">${empty}</td></tr>`}</tbody>
</table></div>`;
// every field of a PPL as the form holds it: the saved form, or (sample rows, saved before .form) what the list row has
const pplFormOf = r => {
  if (r.form) return r.form;
  const [namaKbo, kbo = ''] = (r.kbo || '').split(' - ');
  const [approver, approverEmail = ''] = (r.approver[0] || '').split(' - ');
  return { rencana: r.rencana, kondisional: r.kondisional, refPpc: r.refPpc, justKet: r.justKet, justDoc: r.justDoc, judul: r.judul, pic: r.pic, pelaksana: r.pelaksana, fungsi: r.fungsi, jenis: r.jenis, tahun: r.tahun, namaKbo, kbo, approver, approverEmail };
};
// the change log grouped by save (sid), newest first
const pplSaves = changes => Object.values(changes.reduce((g, c) => { (g[c.sid ?? c.at + c.oleh] ||= []).push(c); return g; }, {})).reverse();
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
// Riwayat Penolakan: every Reject, newest first
const pplRejectionsHTML = rej => pplGrid(['No.', 'Waktu', 'Ditolak Oleh', 'Alasan Penolakan'],
    [...rej].reverse().map((r, i) => [rej.length - i, `<span class="whitespace-nowrap">${pplAt(r.at)}</span>`, K.esc(r.oleh), `<span class="whitespace-pre-line">${K.esc(r.catatan || '-')}</span>`]), 'PPL ini belum pernah ditolak.');
