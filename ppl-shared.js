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
  // suggest = search dropdown (kitSuggest); auto = disabled, filled by the pick in the field before it (PPL_AUTO)
  kbo: ['Nama KBO', 'suggest', 1, 'Cari kode atau nama KBO'], // value "KODE - Nama"
  fungsi: ['Nama Fungsi Penanggung Jawab PPL', 'auto', 0, 'Terisi otomatis dari Nama KBO'],
  approver: ['Approver PPL', 'suggest', 1, 'Cari nama approver'],
  approverEmail: ['Email Approver PPL', 'auto', 0, 'Terisi otomatis dari Approver PPL'],
  pic: ['PIC Penanggung Jawab PPL', 'suggest', 1, 'Cari nama PIC'],
  picEmail: ['Email PIC Penanggung Jawab PPL', 'auto', 0, 'Terisi otomatis dari PIC'],
  judul: ['Judul Pengadaan', 'text', 1, 'Contoh: Pengadaan Pompa Transfer BBM di FT Waingapu'],
  jenis: ['Jenis Pengadaan', 'dd', 1, ['Pengadaan Barang', 'Pengadaan Jasa', 'Pengadaan Gabungan Barang & Jasa']],
  sifat: ['Sifat Kebutuhan', 'dd', 0, ['Rutin', 'Non Rutin', 'Mendesak']],
  pelaksana: ['Pelaksana Pemilihan Penyedia', 'dd', 1, ['Procurement Pusat', 'Procurement Region', 'Fungsi Pengguna (FPP)']],
  kodeStatus: ['Kode Status', 'dd', 1, ['Baru', 'Lanjutan', 'Carry Over']],
  lokasi: ['Lokasi Pelaksana Pemilihan Penyedia', 'dd', 1, ['Kantor Pusat', 'Regional 1 - Sumatra', 'Regional 2 - Jawa Bagian Barat', 'Regional 3 - Jatimbalinus', 'Regional 4 - Kalimantan', 'Regional 5 - Sulawesi & Papua']],
  ruangLingkup: ['Rencana Ruang Lingkup Pengadaan', 'area', 1, 'Uraikan ruang lingkup pekerjaan yang direncanakan'],
  metode: ['Usulan Metode Pemenuhan Kebutuhan', 'dd', 0, ['Tender', 'Pengadaan Langsung', 'Sinergi Pertamina Group', 'Penunjukan Langsung']],
  publikasi: ['Publikasi Tender', 'radio', 1, ['Tidak', 'Ya']],
  nilai: ['Estimasi Nilai Anggaran', 'money', 1],
  kimap: ['Service Master / KIMAP', 'text', 0, 'Kode service master atau KIMAP'],
  pembiayaan: ['Jenis Pembiayaan', 'radio', 0, ['Operasional (termasuk ABO khusus)', 'Investasi']],
  pembebanan: ['Pembebanan Anggaran', 'radio', 0, ['Single Year', 'Multi Year']],
  tahunBeban: ['Tahun Pembebanan', 'date', 1],
  mulai: ['Waktu Mulai', 'date', 1],
  berakhir: ['Waktu Berakhir', 'date', 1],
  tkdn: ['Estimasi Nilai TKDN Barang yang Dipersyaratkan', 'pct', 0],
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
// groups: [title, fields, full-width fields]
const PPL_GROUPS = [
  ['Jenis Rencana Pengadaan', ['rencana', 'kondisional']],
  ['Justifikasi PPL Conditional', ['refPpc', 'justDoc', 'justKet'], ['justKet']], // refPpc and the upload side by side
  ['Informasi PPL', ['tahun', 'kbo', 'fungsi']],
  ['Penanggung Jawab & Approver', ['pic', 'picEmail', 'approver', 'approverEmail']],
  ['Detail Pengadaan', ['judul', 'jenis', 'sifat', 'pelaksana', 'lokasi', 'kodeStatus', 'metode', 'publikasi', 'ruangLingkup'], ['ruangLingkup']], // pairs: Judul | Jenis … Usulan Metode | Publikasi Tender
  ['Anggaran', ['nilai', 'kimap', 'tahunBeban', 'pembiayaan', 'pembebanan']], // radios last, as in Detail Pengadaan
  ['Rencana Waktu Pemanfaatan Kontrak oleh FPP', ['mulai', 'berakhir']],
  ['Kualifikasi Penyedia & TKDN', ['tkdn']],
];
// fields that apply only for some answers; f = the form's values. The form shows them disabled (and empty) until their rule
// holds, with PPL_HINT / PPL_GROUP_HINT saying what enables them; Lihat Detail leaves them out
const PPL_WHEN = {
  kondisional: f => f.rencana === 'Conditional',
  refPpc: f => f.rencana === 'Conditional' && !!f.kondisional, // both types; only Ubah PPL Periodic copies its Informasi PPL
  justKet: f => f.rencana === 'Conditional' && !!f.kondisional, // section Justifikasi PPL Conditional: either Jenis PPL Conditional
  justDoc: f => f.rencana === 'Conditional' && !!f.kondisional,
  publikasi: f => /tender/i.test(f.metode || ''), // open methods only; Penunjukan Langsung and Sinergi are closed
};
const pplShown = (k, f) => !PPL_WHEN[k] || PPL_WHEN[k](f);
const PPL_HINT = { // under a field while it is disabled
  kondisional: 'Field ini aktif jika memilih Conditional pada Jenis Rencana Pengadaan.',
  publikasi: 'Field ini aktif jika memilih Tender pada Usulan Metode Pemenuhan Kebutuhan.',
};
const PPL_TIP = { // info icon beside the label, with a tooltip
  publikasi: 'Untuk metode pengadaan terbuka akan dilakukan publikasi di website Pertamina.',
};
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

// Withdraw (PPL Module flow 18.1 / 18.2): the maker cancels a Waiting PPL; Konseptor and Admin only
const pplCanWithdraw = r => r.status === 'Waiting' && r.kondisi !== 'Cancel' && ['Konseptor', 'Admin'].includes(CURRENT_USER.role);
// Cancel: the maker asks to cancel an Approved PPL (with a reason). While role Approver decides it is Cancel - Waiting
// (Kondisi Cancel, Status Waiting; the Kondisi it had is kept in cancelFrom). Approve: Canceled, Reject: Approved again;
// either way the Kondisi goes back to cancelFrom
const pplCanCancel = r => r.status === 'Approved' && ['Konseptor', 'Admin'].includes(CURRENT_USER.role);
// The cancel request goes to the PPL's approver ("Disetujui oleh"); "Ganti pejabat" sends it to another worker instead (e.g. the
// approver moved or is on leave), with a reason. Resolves { reason, approver, approverEmail, gantiFrom?, gantiWhy? } or false
const pplAskCancel = r => {
  const [name = '', mail = ''] = (r.approver?.[0] || '').split(' - '), w = pplWorker(name);
  const card = `<div class="rounded-lg border border-line bg-raise/40 px-3 py-2 text-[13px]"><span class="font-medium">${K.esc(w ? PPL_WORKER(w) : name || '-')}</span><span class="block text-[12.5px] text-mute">${K.esc(mail || w?.email || '-')}</span></div>`;
  const id = 'pcNew' + Math.random().toString(36).slice(2, 6);
  return kitConfirm({ tone: 'danger', title: 'Cancel PPL?', desc: `PPL ${r.ppc} akan dibatalkan total dan tidak bisa diubah lagi. Pengajuan ini perlu persetujuan; selama diproses statusnya Cancel - Waiting. Jika disetujui PPL menjadi Canceled, jika ditolak tetap Approved.`,
    ok: 'Ajukan Cancel', cancel: 'Kembali', reason: { label: 'Alasan Cancel', placeholder: 'Tulis alasan PPL dibatalkan' },
    extra: {
      html: `<p class="mb-1.5 text-[12.5px] text-fg">Disetujui oleh</p><div data-cur>${card}</div>
        <label class="mt-3 inline-flex items-center gap-2 text-[13px] cursor-pointer"><input type="checkbox" class="cb" data-ganti>Ganti pejabat</label>
        <div data-new class="hidden mt-3 space-y-3">
          <div data-field><label for="${id}" class="block mb-1.5 text-[12.5px] text-fg">Pejabat baru<span data-req class="text-red-500" aria-hidden="true"> *</span></label>${kitSuggestField(id, 'Cari nopek atau nama pejabat')}<p data-mail class="mt-1 text-[12px] text-mute"></p></div>
          <div><label for="${id}W" class="block mb-1.5 text-[12.5px] text-fg">Alasan ganti pejabat<span class="text-red-500" aria-hidden="true"> *</span></label><textarea id="${id}W" rows="2" placeholder="Contoh: pejabat sebelumnya mutasi atau cuti" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea></div>
        </div>`,
      mount: (d, check) => {
        const box = d.querySelector('[data-new]'), cb = d.querySelector('[data-ganti]'), inp = d.querySelector('#' + id), why = d.querySelector('#' + id + 'W'), mailEl = d.querySelector('[data-mail]');
        // the current approver is not offered again
        kitSuggest(inp, d.querySelector('#' + id + 'List'), PEKERJA.filter(p => p.nama !== name).map(PPL_WORKER), { html: pplWorkerHtml });
        cb.addEventListener('change', () => { box.classList.toggle('hidden', !cb.checked); d.querySelector('[data-cur]').classList.toggle('opacity-50', cb.checked); if (cb.checked) inp.focus(); check(); });
        inp.addEventListener('input', () => { mailEl.textContent = pplWorker(inp.value)?.email || ''; check(); });
        why.addEventListener('input', check);
      },
      valid: d => { if (!d.querySelector('[data-ganti]').checked) return true; const p = pplWorker(d.querySelector('#' + id).value); return !!p && p.nama !== name && !!d.querySelector('#' + id + 'W').value.trim(); },
      value: d => {
        if (!d.querySelector('[data-ganti]').checked) return { approver: name, approverEmail: mail || w?.email || '' };
        const p = pplWorker(d.querySelector('#' + id).value);
        return { approver: p.nama, approverEmail: p.email, gantiFrom: name, gantiWhy: d.querySelector('#' + id + 'W').value.trim() };
      },
    } });
};
// res = pplAskCancel's result. The PPL keeps its approver; the request's own approver is cancelApprover
const pplCancelPatch = (r, res) => ({ status: 'Waiting', kondisi: 'Cancel', cancelFrom: r.kondisi, cancelWhy: res.reason,
  cancelApprover: res.approverEmail ? `${res.approver} - ${res.approverEmail}` : res.approver, gantiWhy: res.gantiWhy || '',
  events: [...(r.events || []), { status: 'Waiting', kondisi: 'Cancel', aksi: res.gantiFrom ? `Pengajuan cancel oleh pembuat, approver diganti dari ${res.gantiFrom} ke ${res.approver}` : 'Pengajuan cancel oleh pembuat',
    oleh: CURRENT_USER.name, at: pplStamp(), catatan: res.gantiWhy ? `${res.reason}\nAlasan ganti pejabat: ${res.gantiWhy}` : res.reason }] });
const pplStamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const pplAskWithdraw = r => kitConfirm({ tone: 'danger', title: 'Withdraw PPL?', desc: `PPL ${r.ppc} dibatalkan dan statusnya menjadi Withdraw. PPL yang di-withdraw tidak bisa diubah atau disubmit lagi.`, ok: 'Withdraw', reason: { label: 'Alasan Withdraw', placeholder: 'Tulis alasan PPL dibatalkan' } });
// stores the Withdraw (status, reason, a Log History entry) by PPC like the other status changes; returns the patch
const pplWithdraw = (r, why) => {
  const all = JSON.parse(sessionStorage.pplPatch || '{}'), p = all[r.ppc] || {};
  all[r.ppc] = { ...p, status: 'Withdraw', withdrawWhy: why, events: [...(p.events || r.events || []), { status: 'Withdraw', kondisi: r.kondisi, aksi: 'PPL di-withdraw oleh pembuat', oleh: CURRENT_USER.name, at: pplStamp(), catatan: why }] };
  sessionStorage.pplPatch = JSON.stringify(all);
  return all[r.ppc];
};

// PIC and Approver are workers (PEKERJA, team-proyek.js): fields show "nopek - Nama (Jabatan)", a PPL stores the name
const PPL_WORKER = p => `${p.no} - ${p.nama} (${p.jabatan})`;
const pplWorker = v => PEKERJA.find(p => PPL_WORKER(p) === v || p.nama === v);
const pplWorkerName = v => pplWorker(v)?.nama || v;
const pplWorkerHtml = o => { const p = pplWorker(o); return `<span data-t class="min-w-0"><b class="font-semibold text-fg">${K.esc(p.no)}</b> - ${K.esc(p.nama)} <span class="text-mute">(${K.esc(p.jabatan)})</span></span>`; };
// a Waiting PPL whose Penanggung Jawab & Approver change (Withdraw page and Lihat Detail): it stays Waiting, the change goes to
// Riwayat Perubahan Data and Log History. before / v = { pic, picEmail, approver, approverEmail }; null when nothing changed
const pplApproverPatch = (r, before, v) => {
  const diff = Object.keys(v).filter(k => (before[k] || '') !== (v[k] || ''));
  if (!diff.length) return null;
  const at = pplStamp(), sid = Date.now();
  return { pic: v.pic || '-', approver: v.approver ? [v.approverEmail ? `${v.approver} - ${v.approverEmail}` : v.approver] : [], form: { ...pplFormOf(r), ...v },
    changes: [...(r.changes || []), ...diff.map(k => ({ sid, at, oleh: CURRENT_USER.name, email: CURRENT_USER.email, field: k, dari: before[k] || '', ke: v[k] || '' }))],
    events: [...(r.events || []), { status: 'Waiting', kondisi: r.kondisi, aksi: 'Penanggung jawab & approver diubah', oleh: CURRENT_USER.name, at, catatan: diff.map(pplFieldName).join(', ') }] };
};
const pplFieldName = k => k === 'cur' ? 'Mata Uang' : PPL_F[k]?.[0] || k; // older saves may name a field that was merged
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
  const [namaKbo, kode = ''] = (r.kbo || '').split(' - '); // the list shows "Nama - KODE"; the form field is "KODE - Nama"
  const [approver, approverEmail = ''] = (r.approver[0] || '').split(' - ');
  return { rencana: r.rencana, kondisional: r.kondisional, refPpc: r.refPpc, justKet: r.justKet, justDoc: r.justDoc, judul: r.judul, pic: r.pic, pelaksana: r.pelaksana, fungsi: r.fungsi, jenis: r.jenis, tahun: r.tahun, kbo: kode ? `${kode} - ${namaKbo}` : namaKbo, approver, approverEmail };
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
