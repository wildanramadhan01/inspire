/* Rancangan Kontrak: the split layout of Permintaan Pemilihan (card list left, the selected item right) with five tabs. Detail Kontrak = the form: Jenis Kontrak, Judul, Nomor, Eksepsi, Pejabat Berwenang (search by nopek/nama, jabatan fills itself), Keterangan,
   Dokumen Pendukung. Anggota = the member tables per role (teamProyek). Lacak Approval = contract and vendor info, then the approval route
   (lacakApproval, persetujuan.js). Pratinjau = every contract document with view / download.
   Riwayat = activity log, newest on top. Buat hides the list and the form takes the full width. Role View reads only.
   Load after kit.js, app.js, data.js, detail-pekerjaan.js (suggest) and team-proyek.js (PEKERJA). */
(() => {
  const e = K.esc, $ = id => document.getElementById(id);
  const JENIS = ['GTC_Konstruksi_Non-EPC', 'System Design', 'Konsultan', 'Blank Template', 'EPC', 'Jasa_Pemeliharaan', 'Sewa Fasilitas dan Alat', 'PO', 'Jasa_Umum', 'Tenaga Alih Daya'].map(j => `RK (${j}) New`);
  const EKSEPSI = ['Diperbolehkan', 'Tidak Diperbolehkan'];
  const TABS = ['Detail Kontrak', 'Anggota', 'Lacak Approval', 'Pratinjau', 'Riwayat'];
  // shortcut: sample vendors (made up); the vendor comes with the kontrak API
  const VENDORS = [
    { nama: 'PT PERUSAHAAN MENENGAH HAMPIR BESAR', no: 'R2106250003', npwp: '987654321234567', email: 'maruup09@outlook.com' },
    { nama: 'PT SINAR TEKNIK NUSANTARA', no: 'R2106250011', npwp: '012345678901234', email: 'admin@sinarteknik.co.id' },
    { nama: 'CV WAINGAPU MANDIRI', no: 'R2106250027', npwp: '765432109876543', email: 'cvwaingapu@gmail.com' },
    { nama: 'PT BINA KARYA ENERGI', no: 'R2106250034', npwp: '111222333444555', email: 'info@binakaryaenergi.co.id' },
    { nama: 'PT MITRA SAMUDRA LOGISTIK', no: 'R2106250041', npwp: '222333444555666', email: 'admin@samudralogistik.co.id' },
    { nama: 'PT CAHAYA MANDIRI ABADI', no: 'R2106250058', npwp: '333444555666777', email: 'cahaya.mandiri@gmail.com' },
    { nama: 'CV TIRTA JAYA SEJAHTERA', no: 'R2106250063', npwp: '444555666777888', email: 'cvtirtajaya@gmail.com' },
    { nama: 'PT ARGA NUSA TEKNIK', no: 'R2106250072', npwp: '555666777888999', email: 'tender@arganusa.co.id' },
    { nama: 'PT DUTA INDAH KONSTRUKSI', no: 'R2106250089', npwp: '666777888999000', email: 'marketing@dutaindah.co.id' },
    { nama: 'CV SUMBER REJEKI SERVIS', no: 'R2106250095', npwp: '777888999000111', email: 'sumberrejeki.servis@gmail.com' },
  ];
  const STATUS_COLOR = { Draft: 'warning', 'In Progress': 'info', Signed: 'success' };
  // Anggota and the approval route follow Eksepsi Rancangan Kontrak (flow Eksepsi): the fixed tables always show, Diperbolehkan adds
  // Vendor (review dokumen) and Procurement (review ulang) after Procurement. A group picked in Tambah Anggota (User Reviewer – Fungsi Lain)
  // gets its table right before Finalisasi 1 while it has members. No eksepsi picked yet: the Tidak Diperbolehkan route
  const RK_GROUPS = ['FPP', 'PROCUREMENT', 'FINANCE', 'LEGAL', 'HSSE', 'INSURANCE', 'PGS - HOLDING', 'TAX ADVISORY', 'DATA PROTECTION', 'GUEST'];
  const RK_FINAL = ['PROCUREMENT (FINALISASI 1)', 'VENDOR (FINALISASI)', 'PROCUREMENT (FINALISASI 2)'];
  const rkTables = ex => ['PROCUREMENT', ...(ex === 'Diperbolehkan' ? ['VENDOR (REVIEW DOKUMEN)', 'PROCUREMENT (REVIEW ULANG)'] : []), ...RK_FINAL];
  const rkRoles = ex => { const t = rkTables(ex); return [...t.slice(0, -RK_FINAL.length), ...RK_GROUPS.filter(g => !t.includes(g)), ...RK_FINAL]; };
  // shortcut: the same sample Procurement members on every contract until the kontrak API (no other group, so only the four default tables show)
  const rkTeam = () => [['Muhammad Amar', 'PROCUREMENT'], ['Ichwan Prasetya Adrianto', 'PROCUREMENT']]
    .map(([nama, g]) => ({ ...PEKERJA.find(p => p.nama === nama), roles: [g] }));
  const PJ_LABEL = p => `${p.no} - ${p.nama} (${p.jabatan})`;
  // shortcut: sample contracts built from rkRows (data.js); replace with the kontrak API
  const rows = rkRows.map((r, i) => {
    const pj = PEKERJA[(i % 2) + 4];
    return { judul: r.nama.replace(/^Pengadaan /, 'Kontrak '), nomor: r.status === 'Draft' ? '' : `${String(4100 + i * 7).padStart(6, '0')}-PK/PNG320000/2025`, jenis: JENIS[i % JENIS.length],
      eksepsi: EKSEPSI[i % 2], pejabat: PJ_LABEL(pj), jabatanPj: pj.jabatan, ket: '', docs: [], status: r.status, tanggal: r.tanggal, konseptor: r.konseptor, vendor: VENDORS[i % VENDORS.length], vendors: [{ ...VENDORS[i % VENDORS.length], team: rkTeam() }], docId: crypto.randomUUID() };
  });
  // shortcut: sample history from the status (created, submitted, signed); real entries come with the kontrak API
  const who = nama => ({ nama, jabatan: PEKERJA.find(p => p.nama === nama)?.jabatan || '-' });
  const at = (iso, days, h = 9) => { const d = new Date(`${iso}T${String(h).padStart(2, '0')}:00`); d.setDate(d.getDate() + days); return d; };
  rows.forEach(r => {
    r.log = [{ ...who(r.konseptor), status: ['Dibuat', 'gray'], at: at(r.tanggal, 0), ket: 'Rancangan kontrak dibuat sebagai draft.' }];
    if (r.status !== 'Draft') r.log.push({ ...who(r.konseptor), status: ['Diajukan', 'blue'], at: at(r.tanggal, 1), ket: 'Rancangan kontrak diajukan untuk direview.' });
    if (r.status === 'Signed') r.log.push({ ...who(r.pejabat.split(' - ')[1].replace(/ \(.*$/, '')), status: ['Disetujui', 'green'], at: at(r.tanggal, 3), ket: 'Rancangan kontrak disetujui pejabat berwenang.' });
  });

  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><path d="${d}"/></svg>`;
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute read-only:bg-raise read-only:text-mute';
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const req = '<span class="text-red-500" aria-hidden="true"> *</span>';
  const lab = (t, id, r) => `<label for="${id}" class="block mb-1.5 text-[12.5px] text-fg">${t}${r ? req : ''}</label>`;
  const err = (id, t) => `<p id="${id}Err" class="hidden mt-1 text-[12px] text-red-500" role="alert">${t}</p>`;

  document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="mx-auto max-w-[1500px] px-3 sm:px-4 lg:px-5 py-5">
  <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
    <h1 id="rkTitle" class="text-[17px] sm:text-[19px] font-medium">Rancangan Kontrak</h1>
    <div class="flex flex-wrap items-center gap-2">
      <button id="rkNew" type="button" class="${btn1}">${icon('M12 5v14M5 12h14')}Buat Rancangan Kontrak</button>
      <button id="rkBack" type="button" class="${btn2} hidden">${icon('M19 12H5M12 19l-7-7 7-7')}Back</button>
      <button id="rkDraft" type="button" disabled class="${btn1} disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed hidden">${icon('M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7')}Save as Draft</button>
    </div>
  </div>
  <div id="rkSplit" class="grid gap-4 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)] lg:h-[calc(100vh-140px)]">
    <section id="rkListBox" class="flex flex-col min-h-0 min-w-0 rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="rkH">
      <h2 id="rkH" class="px-2.5 pt-1.5 pb-2 text-[14px] font-medium">Daftar Rancangan Kontrak</h2>
      <div class="flex gap-2 px-1 pb-2">
        <label class="flex flex-1 min-w-0 items-center gap-2.5 h-9 px-3 rounded-lg border border-line bg-field text-mute focus-within:border-line3">${icon('M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3')}<input id="rkQ" type="search" placeholder="Cari" aria-label="Cari rancangan kontrak" class="w-full bg-transparent outline-none text-fg placeholder:text-mute"></label>
        <button id="rkStatus" type="button" data-placeholder="Semua status" class="ddb !min-w-0 w-[8.5rem]" aria-label="Filter status"></button>
      </div>
      <div id="rkList" class="flex-1 min-h-0 max-h-[60vh] lg:max-h-none overflow-y-auto space-y-1.5 p-px" aria-label="Daftar rancangan kontrak"></div>
      <!-- paging of the list: info and rows per page on top, page numbers below (kit's kitPageList) -->
      <div id="rkPager" class="flex flex-col gap-2 px-1 pt-2 text-[13px]">
        <div class="flex items-center justify-between gap-2"><span id="rkPagerInfo" class="text-mute tabular-nums" aria-live="polite"></span>
          <div class="flex items-center gap-2 shrink-0"><span class="text-mute">Baris per halaman:</span><button id="rkPer" type="button" class="ddb !min-w-0" aria-label="Baris per halaman"></button></div></div>
        <nav id="rkPages" aria-label="Halaman daftar" class="flex flex-wrap items-center justify-center gap-1"></nav>
      </div>
    </section>
    <section class="flex flex-col gap-3 min-h-0 min-w-0" aria-labelledby="rkFormH">
      <!-- the selected contract (or "Rancangan Kontrak Baru"), actions on the right -->
      <div id="rkHead" class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-lg border border-line bg-card">
        <div class="min-w-[12rem] flex-1"><h2 id="rkFormH" class="text-[15px] font-medium truncate"></h2><p id="rkSub" class="mt-0.5 text-[12.5px] text-mute truncate"></p></div>
        <div id="rkActs" class="flex flex-wrap items-center gap-2">
          <button id="rkReject" type="button" class="hidden inline-flex items-center gap-1.5 h-9 px-4 shrink-0 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700">${icon('M18 6 6 18M6 6l12 12')}Reject</button>
          <button id="rkApprove" type="button" class="hidden inline-flex items-center gap-1.5 h-9 px-4 shrink-0 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700">${icon('M20 6 9 17l-5-5')}Approve</button>
          <button id="rkSubmit" type="button" disabled class="${btn1} disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed">${icon('M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7')}Save</button>
        </div>
      </div>
      <div id="rkTabs" class="flex flex-col flex-1 min-h-0">
        <div id="rkTabList" role="tablist" aria-label="Rancangan Kontrak" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
          ${TABS.map((l, i) => `<button type="button" role="tab" id="rkT${i}" aria-controls="rkP${i}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}</button>`).join('')}
        </div>
        <!-- every tab but Detail Kontrak: one tab per vendor in Daftar Vendor; Tambah Anggota on the right (Anggota only) -->
        <!-- folder tabs: the picked vendor's tab joins the panel below (rkBody), whose content is that vendor's page -->
        <div id="rkVRow" class="relative hidden flex items-end justify-between gap-3">
          <!-- the panel's top edge: above the other tabs, under the picked one -->
          <span aria-hidden="true" class="absolute inset-x-0 bottom-0 h-px bg-line z-[1] pointer-events-none"></span>
          <div id="rkVTabs" aria-label="Vendor" class="flex items-end gap-9 min-w-0 pt-1 pl-4 pr-[17px] scroll-x"></div>
        </div>
      <div id="rkBody" class="flex-1 min-h-0 overflow-y-auto">
      <div role="tabpanel" id="rkP0" aria-labelledby="rkT0" tabindex="0">
      <form id="rkForm" novalidate class="rounded-lg border border-line bg-card px-5 py-4 grid gap-x-4 gap-y-3.5 sm:grid-cols-2" aria-labelledby="rkFormT">
        <h3 id="rkFormT" class="sm:col-span-2 text-[14px] font-semibold">Form Kontrak</h3>
        <div class="min-w-0">${lab('Jenis Kontrak', 'rkJenis', 1)}<button id="rkJenis" type="button" data-placeholder="Pilih jenis kontrak" class="ddb w-full !h-9 !rounded-lg"></button>${err('rkJenis', 'Pilih jenis kontrak.')}</div>
        <div class="min-w-0">${lab('Judul Kontrak', 'rkJudul', 1)}<input id="rkJudul" placeholder="Judul kontrak" aria-describedby="rkJudulErr" class="${input}">${err('rkJudul', 'Isi judul kontrak.')}</div>
        <div class="min-w-0">${lab('Nomor Kontrak', 'rkNomor')}<input id="rkNomor" placeholder="Nomor kontrak" class="${input}"></div>
        <div class="min-w-0"><span id="rkEksL" class="block mb-1.5 text-[12.5px] text-fg">Eksepsi Rancangan Kontrak${req}</span>
          <div id="rkEks" role="radiogroup" aria-labelledby="rkEksL" class="flex flex-wrap gap-2">${EKSEPSI.map(v => `<label class="rbc"><input type="radio" class="rb" name="rkEks" value="${v}"><span>${v}</span></label>`).join('')}</div>${err('rkEks', 'Pilih eksepsi rancangan kontrak.')}</div>
        <div class="min-w-0">${lab('Pejabat Berwenang', 'rkPj')}
          ${kitSuggestField('rkPj', 'Filter: Nopek/Nama')}</div>
        <div class="min-w-0">${lab('Jabatan Pejabat Berwenang', 'rkJabPj')}<input id="rkJabPj" readonly placeholder="Terisi otomatis dari Pejabat Berwenang" class="${input}"></div>
        <div class="min-w-0 sm:col-span-2">${lab('Keterangan', 'rkKet')}<textarea id="rkKet" rows="3" placeholder="Keterangan" class="${input} !h-auto py-2 resize-y"></textarea></div>
        <div class="min-w-0 sm:col-span-2"><span class="block mb-1.5 text-[12.5px] text-fg">Dokumen Pendukung</span><div id="rkDocs"></div></div>
      </form>
      <!-- same look as the Anggota tables (team-proyek.js) -->
      <section id="rkVend" class="mt-3 rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="rkVendH">
        <div class="flex items-center justify-between gap-3 px-2.5 pt-1.5 pb-2"><h3 id="rkVendH" class="text-[14px] font-medium">Daftar Vendor</h3>
          <button id="rkVendAdd" type="button" class="${btn2} shrink-0">${icon('M12 5v14M5 12h14')}Tambah Vendor</button></div>
        <div class="rounded-lg bg-card border border-line scroll-x"><table id="rkVendT" class="w-max min-w-full text-[13px]"></table></div>
      </section>
      <!-- role Approver: the same fields as read-only text -->
      <div id="rkView" class="hidden space-y-3"></div>
      </div>
      <div role="tabpanel" id="rkP1" aria-labelledby="rkT1" tabindex="0" hidden><div class="flex flex-wrap items-center justify-between gap-3 mb-4"><h3 class="text-[18px] font-semibold">Grup</h3><button id="rkAdd" type="button" class="inline-flex items-center gap-1.5 h-10 px-5 shrink-0 rounded-lg border border-line bg-field text-[14px] text-soft hover:bg-hover hidden">${icon('M12 5v14M5 12h14')}Tambah Anggota</button></div><div id="rkTeam"></div><div id="rkTeamView" class="hidden"></div></div>
      <div role="tabpanel" id="rkP2" aria-labelledby="rkT2" tabindex="0" hidden></div>
      <div role="tabpanel" id="rkP3" aria-labelledby="rkT3" tabindex="0" hidden></div>
      <div role="tabpanel" id="rkP4" aria-labelledby="rkT4" tabindex="0" hidden></div>
      </div>
      </div>
    </section>
  </div>
</div>`);

  let cur = null, creating = false, dirty = false, team = null;
  const list = $('rkList'), q = $('rkQ'), form = $('rkForm'), pj = $('rkPj');
  const viewOnly = () => CURRENT_USER.role === 'Approver';
  // read only: role Approver, or a contract already submitted (not Draft); Reject / Approve show for role Approver, same as Permintaan Pemilihan
  const locked = () => viewOnly() || (!creating && cur.status !== 'Draft');
  const canDecide = () => viewOnly() && !creating;
  const status = kitDropdown($('rkStatus'), Object.keys(STATUS_COLOR).map(s => [s, s]), { multi: true, onChange: () => { rkPage = 1; renderList(); } });
  const showErr = (id, on, el = $(id)) => { $(id + 'Err').classList.toggle('hidden', !on); el.classList.toggle('!border-red-500', on); el.setAttribute('aria-invalid', on); return on; };
  // Save / Save as Draft stay disabled until the form has a change
  const saveBtns = () => { ['rkSubmit', 'rkDraft'].forEach(id => { $(id).disabled = !dirty; }); };
  const touch = () => { dirty = true; saveBtns(); };
  const jenis = kitDropdown($('rkJenis'), JENIS.map(j => [j, j]), { onChange: () => { touch(); showErr('rkJenis', false); } });
  const docs = kitUpload($('rkDocs'), { accept: '.pdf,.docx,.xlsx,.jpg,.png', maxMB: 10, multiple: true, onChange: () => { touch(); if (team) renderTabs(); } });
  const eks = { get: () => form.querySelector('[name=rkEks]:checked')?.value || '', set: v => form.querySelectorAll('[name=rkEks]').forEach(r => { r.checked = r.value === v; }) };
  // Pejabat Berwenang: "nopek - Nama (Jabatan)", searchable; the jabatan field follows the pick
  kitSuggest(pj, $('rkPjList'), PEKERJA.map(PJ_LABEL), { html: o => { const p = PEKERJA.find(x => PJ_LABEL(x) === o); return `<span data-t class="min-w-0"><b class="font-semibold text-fg">${e(p.no)}</b> - ${e(p.nama)} <span class="text-mute">(${e(p.jabatan)})</span></span>`; } });
  pj.addEventListener('input', () => { $('rkJabPj').value = PEKERJA.find(x => PJ_LABEL(x) === pj.value)?.jabatan || ''; });
  form.addEventListener('input', ev => { touch(); if (ev.target.id === 'rkJudul') showErr('rkJudul', false); });
  form.addEventListener('change', ev => { if (ev.target.name === 'rkEks') { touch(); showErr('rkEks', false, $('rkEks')); if (team) { mountTeam(team.get()); renderTabs(); } } });

  const p2 = x => String(x).padStart(2, '0'), when = d => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  const btnS = 'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-line bg-field text-soft text-[12.5px] hover:bg-hover';
  const urls = new WeakMap(), urlOf = f => { if (!urls.has(f)) urls.set(f, URL.createObjectURL(f)); return urls.get(f); };
  const btnD = (href, name, label) => `<a href="${href}" download="${e(name)}" class="${btnS}${label ? '' : ' !px-2'}" aria-label="Download ${e(name)}" title="Download">${icon('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3')}${label ? e(label) : ''}</a>`;
  const none = t => `<p class="text-[12.5px] text-mute">${t}</p>`;
  const fileRow = (name, meta, href) => `<li class="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
      <span class="min-w-0 flex-1"><span class="block truncate font-medium" title="${e(name)}">${e(name)}</span><span class="block text-[12px] text-mute">${meta}</span></span>
      ${kitViewDocBtn({ href, name })}${btnD(href, name)}</li>`;
  // shortcut: generated documents are a small HTML page made in the browser; the real files come with the kontrak API
  const gen = new Map(), genUrl = (r, t) => { const k = r.docId + t + (r.vendor?.no || ''); if (!gen.has(k)) gen.set(k, URL.createObjectURL(new Blob([`<!doctype html><meta charset="utf-8"><title>${e(t)}</title><body style="font:14px system-ui;max-width:640px;margin:40px auto"><h1 style="font-size:20px">${e(t)}</h1><p>${e(r.judul)}<br>${e(r.nomor || '-')}<br>${e(r.jenis)}<br>${e(r.vendor?.nama || '-')}</p><p style="color:#888">Dokumen contoh.</p></body>`], { type: 'text/html' }))); return gen.get(k); };
  const genDoc = (r, t) => `<ul>${fileRow(`${t} - ${r.nomor || r.judul}.html`, 'Dokumen sistem', genUrl(r, t))}</ul>`;
  // View Document: kitPreview with the contract pages
  // shortcut: pages are sample text built from the contract fields; the real document comes with the kontrak API
  const para = t => `<p style="margin:0 0 10px;text-align:justify">${t}</p>`;
  const pasal = (n, t, body) => `<h3 style="margin:18px 0 8px;text-align:center;font-size:13px;font-weight:700">PASAL ${n}<br>${t}</h3>${body}`;
  const pagesOf = r => { const v = r.vendor || {}, pj = (r.pejabat || '').split(' - ')[1]?.replace(/ \(.*$/, '') || '-', judul = e(r.judul), vn = e(v.nama || '-');
    return [
      `<div style="padding-top:30%;text-align:center"><p style="font-size:12px;letter-spacing:.1em">${e(r.jenis)}</p><h1 style="margin:16px 0;font-size:20px;font-weight:700">RANCANGAN KONTRAK</h1><p style="font-size:14px;font-weight:600">${judul}</p><p style="margin-top:8px">Nomor: ${e(r.nomor || '-')}</p><p style="margin-top:60px">antara</p><p style="margin-top:8px;font-weight:600">PIHAK PERTAMA</p><p style="margin:8px 0">dan</p><p style="font-weight:600">${vn}</p></div>`,
      para(`Kontrak ini dibuat dan ditandatangani oleh ${e(pj)}, ${e(r.jabatanPj || '-')}, selanjutnya disebut <b>PIHAK PERTAMA</b>, dan ${vn} (Nomor Vendor ${e(v.no || '-')}, NPWP ${e(v.npwp || '-')}), selanjutnya disebut <b>PIHAK KEDUA</b>.`)
        + pasal(1, 'DEFINISI', para('Istilah dalam kontrak ini memiliki arti sebagaimana ditetapkan dalam dokumen pengadaan, kecuali ditentukan lain secara tegas di dalam kontrak.') + para('Lampiran kontrak merupakan satu kesatuan yang tidak terpisahkan dari kontrak ini.'))
        + pasal(2, 'LINGKUP PEKERJAAN', para(`PIHAK KEDUA wajib melaksanakan pekerjaan ${judul} sesuai spesifikasi teknis dan jadwal yang tercantum dalam lampiran.`)),
      pasal(3, 'JANGKA WAKTU', para('Jangka waktu pelaksanaan pekerjaan terhitung sejak tanggal kontrak ditandatangani oleh para pihak sampai dengan serah terima pekerjaan.'))
        + pasal(4, 'HARGA KONTRAK', para('Harga kontrak sudah termasuk seluruh pajak, biaya, dan keuntungan PIHAK KEDUA. Pembayaran dilakukan sesuai termin yang disepakati.') + para('Pembayaran ditransfer ke rekening PIHAK KEDUA setelah dokumen tagihan dinyatakan lengkap.')),
      pasal(5, 'EKSEPSI', para(`Eksepsi terhadap rancangan kontrak ini: <b>${e(r.eksepsi || '-')}</b>.`))
        + pasal(6, 'PENYELESAIAN PERSELISIHAN', para('Perselisihan yang timbul diselesaikan secara musyawarah. Apabila tidak tercapai kesepakatan, perselisihan diselesaikan melalui pengadilan negeri setempat.')),
      `${para('Demikian kontrak ini dibuat dalam rangkap dua bermeterai cukup dan mempunyai kekuatan hukum yang sama.')}<div style="display:flex;justify-content:space-between;margin-top:60px;text-align:center"><div><p style="font-weight:600">PIHAK PERTAMA</p><p style="margin-top:80px;text-decoration:underline">${e(pj)}</p><p>${e(r.jabatanPj || '')}</p></div><div><p style="font-weight:600">PIHAK KEDUA</p><p style="margin-top:80px;text-decoration:underline">${vn}</p></div></div>`,
    ]; };
  const openDoc = r => kitPreview({ title: 'Rancangan Kontrak Awal', sub: `${r.nomor || 'Nomor belum ada'} · ID ${r.docId}`,
    pages: pagesOf(r).map(h => `<div style="font-family:Georgia,serif">${h}</div>`),
    download: { href: genUrl(r, 'Rancangan Kontrak Awal'), name: `Rancangan Kontrak Awal - ${r.nomor || r.judul}.html` } });
  // Pratinjau: every contract document in order; each shows View / Download once it exists
  const DOCS = [
    ['Dokumen Pendukung', '', 'Dokumen pendukung dari kontrak ini', (r, fs) => fs.length ? `<ul class="divide-y divide-line">${fs.map(f => fileRow(f.name, size(f.size), urlOf(f))).join('')}</ul>` : none('Belum ada dokumen. Unggah di Detail Kontrak › Dokumen Pendukung.'),
      'Dokumen ini tidak akan dimasukkan dalam proses stamping dokumen'],
    ['Rancangan Kontrak Awal', '', 'Dokumen hasil rancangan awal dari kontrak', r => !r.docId ? none('Tersedia setelah rancangan kontrak disimpan.')
      : `<p class="flex flex-wrap items-center gap-2 mb-3 text-[12.5px] text-mute">ID Dokumen Kontrak <code class="px-1.5 py-0.5 rounded bg-raise text-fg font-mono text-[12px] break-all">${r.docId}</code></p>
        <div class="flex flex-wrap gap-2">${kitViewDocBtn({ attrs: 'data-rkdoc' })}${btnD(genUrl(r, 'Template ' + r.jenis), `Template ${r.jenis}.html`, 'Download Template')}</div>`],
    ['Rancangan Kontrak yang Akan diStamp', '', 'Dokumen yang telah melalui tahap review dan siap untuk stamp barcode.', r => r.status === 'Signed' ? genDoc(r, 'Rancangan Kontrak Stamp') : none('Tersedia setelah review selesai.')],
    ['Kontrak Final', 'Tanda Tangan Basah', 'Dokumen final yang sudah ditandatangani secara fisik oleh pihak terkait.'],
    ['Kontrak Final', 'Pertamina Sign', 'Proses tanda tangan digital melalui sistem Pertamina Sign (P-Sign).', r => r.status === 'Signed' ? genDoc(r, 'Kontrak Final P-Sign') : null],
    ['Kontrak Final', 'Upload TTE Vendor', 'Tahapan akhir pengunggahan kontrak elektronik vendor.'],
    ['Kontrak Final', 'Peruri Sign', 'Dokumen final hasil e-signing oleh Peruri dan vendor'],
    ['Kontrak Final', 'E-Meterai', 'Dokumen final yang ingin dilakukan stamp E-Meterai'],
  ];
  const pratinjauHTML = (r, fs) => `<ul class="rounded-lg border border-line bg-card divide-y divide-line">${DOCS.map(([t, sub, desc, body, note]) => `<li class="grid md:grid-cols-2 md:divide-x divide-line">
      <div class="min-w-0 px-5 py-4"><h4 class="flex items-baseline gap-2 text-[14px] font-semibold">${e(t)}${sub ? `<span class="font-normal text-[12.5px] text-mute">(${e(sub)})</span>` : ''}</h4>
        <p class="mt-1.5 text-[12.5px] text-soft">${e(desc)}</p>${note ? `<p class="mt-1 text-[12.5px] text-red-500">${e(note)}</p>` : ''}</div>
      <div class="min-w-0 px-5 py-4 max-md:pt-0">${(body && body(r, fs)) || none('Belum tersedia.')}</div></li>`).join('')}</ul>`;
  // Riwayat: newest on top
  const riwayatHTML = log => `<div class="rounded-lg bg-card border border-line scroll-x"><table class="w-full text-[13px]">
    <thead class="bg-raise/60 text-mute"><tr>${['Nama', 'Jabatan', 'Status', 'Tanggal', 'Keterangan', 'Lampiran'].map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
    <tbody>${log.length ? [...log].sort((a, b) => b.at - a.at).map(x => `<tr class="border-t border-line align-top">
      <td class="py-2 px-3 font-medium whitespace-nowrap">${e(x.nama)}</td><td class="py-2 px-3 min-w-[180px]">${e(x.jabatan)}</td>
      <td class="py-2 px-3">${kitBadge(x.status[0], { color: x.status[1] })}</td><td class="py-2 px-3 whitespace-nowrap tabular-nums">${when(x.at)}</td>
      <td class="py-2 px-3 min-w-[220px]">${e(x.ket)}</td><td class="py-2 px-3">${x.file ? e(x.file) : '<span class="text-mute">-</span>'}</td></tr>`).join('') : '<tr><td colspan="6" class="py-8 text-center text-mute">Belum ada aktivitas.</td></tr>'}</tbody>
  </table></div>`;
  // above Lacak Approval: the contract and its vendor side by side
  const row = (l, v) => `<div class="flex items-start gap-2.5"><dt class="shrink-0 text-mute">${l}</dt><dd class="min-w-0 font-medium break-words">${v || '<span class="font-normal text-mute">-</span>'}</dd></div>`;
  const col = (t, rows) => `<div class="min-w-0 px-5 py-4"><h4 class="pb-3 mb-3 border-b border-line text-[14px] font-semibold">${e(t)}</h4><dl class="space-y-2">${rows}</dl></div>`;
  const infoHTML = r => { const v = r.vendor || {};
    return `<section class="mb-3 grid sm:grid-cols-2 sm:divide-x divide-line rounded-lg border border-line bg-card" aria-label="Informasi kontrak dan vendor">
      ${col('Informasi Kontrak',
        row('Judul Kontrak', e(r.judul || '')) + row('Nomor Kontrak', e(r.nomor || '')))}
      ${col(v.nama || 'Vendor',
        row('Nomor Vendor', e(v.no || '')) + row('NPWP', e(v.npwp || ''))
        + row('Email', v.email ? `<a href="mailto:${e(v.email)}" class="text-accent hover:underline">${e(v.email)}</a>` : ''))}
    </section>`; };
  const logOf = () => creating ? [] : cur.log || [];
  const renderTabs = () => {
    const item = creating ? { status: 'Draft', tanggal: kitIso() } : cur;
    $('rkP2').innerHTML = infoHTML(item) + lacakApproval(item, team.get(), rkRoles(eks.get())).html;
    $('rkP3').innerHTML = pratinjauHTML(creating ? {} : cur, docs.get());
    $('rkP4').innerHTML = riwayatHTML(logOf());
  };
  // tabs: Detail Kontrak, Anggota, Lacak Approval, Pratinjau, Riwayat; the vendor tabs show on all but Detail Kontrak, Tambah Anggota on Anggota only
  $('rkP3').addEventListener('click', ev => { if (ev.target.closest('[data-rkdoc]')) openDoc(cur); });
  // the vendor row and its panel: on every tab but Detail Kontrak, never while creating
  // the row's bottom line is the panel's top edge; the picked tab covers it, so it opens into the panel
  const PANEL = ['rounded-b-lg', 'border', 'border-t-0', 'border-line', 'bg-card', 'p-3'];
  const vrow = on => { $('rkVRow').classList.toggle('hidden', !on); PANEL.forEach(c => $('rkBody').classList.toggle(c, on)); };
  const tabs = kitTabs($('rkTabs'), { onChange: t => { vrow(!creating && t.id !== 'rkT0'); $('rkAdd').classList.toggle('hidden', t.id !== 'rkT1' || locked()); if (team) renderTabs(); $('rkBody').scrollTop = 0; } });
  $('rkAdd').addEventListener('click', () => { if (!vSel) { kitToast('Tambah vendor terlebih dahulu'); return; } team.add(); });
  // Daftar Vendor: Nomor, Nama, Email; delete per row while editable
  let vendors = [];
  const VLABEL = v => `${v.no} – ${v.nama}`;
  const VCOLS = [['no', 'Nomor Vendor', false], ['nama', 'Nama Vendor', false], ['email', 'Email Vendor', false]];
  const trash = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
  const vendorKit = (tbl, edit) => kitTable(tbl, edit ? [...VCOLS, ['act', 'Action', false]] : VCOLS, [], { numbered: true, perPage: 10, empty: 'Belum ada vendor.',
    render: (v, k) => k === 'act' ? `<button type="button" data-vdel="${e(v.no)}" aria-label="Delete ${e(v.nama)}" title="Delete" class="grid place-items-center w-7 h-7 rounded-lg text-red-500 hover:bg-red-500/10">${trash}</button>` : e(v[k] || '-') });
  const vendTbl = vendorKit($('rkVendT'), true);
  // vendor tabs: the picked vendor is the one Lacak Approval and Pratinjau show
  // shortcut: Anggota and Riwayat are shared by all vendors of a contract until the kontrak API keeps them per vendor
  let vSel = null;
  // folder tab: a fixed-size SVG on each side for the rounded, slanted edge (same fill and line as the tab); -top-px as absolute
  // positions from inside the tab's top border. Office icon, accent on the picked tab
  const VTAB_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 shrink-0 text-mute group-aria-selected:text-accent" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18ZM6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4"/></svg>';
  const renderVTabs = () => {
    if (!vendors.includes(vSel)) { vSel = vendors[0] || null; mountTeam(vSel?.team || []); } // the picked vendor was deleted
    if (!creating && cur) cur.vendor = vSel || undefined;
    const box = $('rkVTabs');
    if (vendors.length) box.setAttribute('role', 'tablist'); else box.removeAttribute('role');
    box.innerHTML = vendors.length ? vendors.map((v, i) => `<button type="button" role="tab" data-vt="${i}" aria-selected="${v === vSel}" class="group relative shrink-0 h-10 px-3 border-t border-line bg-raise text-[13px] text-mute whitespace-nowrap hover:text-fg aria-selected:bg-card aria-selected:text-fg aria-selected:font-medium aria-selected:z-[2]">
        <svg viewBox="0 0 18 40" aria-hidden="true" class="absolute -top-px right-full -mr-px w-[18px] h-10 overflow-visible"><path d="M18 0H16Q12.4 0 11.4 4L1.4 40H18Z" class="fill-raise group-aria-selected:fill-card"/><path d="M18 .5H16Q12.4 .5 11.4 4L1.4 40" fill="none" class="stroke-line"/></svg>
        <svg viewBox="0 0 18 40" aria-hidden="true" class="absolute -top-px left-full -ml-px w-[18px] h-10 overflow-visible"><path d="M0 0H2Q5.6 0 6.6 4L16.6 40H0Z" class="fill-raise group-aria-selected:fill-card"/><path d="M0 .5H2Q5.6 .5 6.6 4L16.6 40" fill="none" class="stroke-line"/></svg>
        <span class="relative inline-flex items-center gap-2">${VTAB_ICON}${e(v.nama)}</span></button>`).join('')
      : `<div class="pb-2">${none('Belum ada vendor. Tambahkan di Detail Kontrak › Daftar Vendor.')}</div>`;
  };
  // picking a vendor: its team (Grup / Anggota) is shown; the team on screen is kept with the vendor it belongs to
  const pickVendor = v => { if (vSel && team && v !== vSel) vSel.team = team.get(); vSel = v; mountTeam(v?.team || []); renderVTabs(); renderTabs(); };
  $('rkVTabs').addEventListener('click', ev => { const b = ev.target.closest('[data-vt]'); if (!b) return; pickVendor(vendors[+b.dataset.vt]); });
  const renderVend = () => { vendTbl.setRows([...vendors]); renderVTabs(); };
  $('rkVendT').addEventListener('click', async ev => {
    const b = ev.target.closest('[data-vdel]'); if (!b) return;
    const v = vendors.find(x => x.no === b.dataset.vdel);
    if (!(await kitConfirm({ tone: 'danger', title: 'Hapus vendor?', desc: `${v.nama} dihapus dari Daftar Vendor.`, ok: 'Delete' }))) return;
    vendors = vendors.filter(x => x !== v); touch(); renderVend();
    kitToast(`${v.nama} dihapus dari Daftar Vendor`);
  });
  // Add Vendor popup, same layout as Tambah Anggota: Nomor Vendor is a search field, Nama and Email fill themselves
  document.body.insertAdjacentHTML('beforeend', `<dialog id="rkVDlg" aria-labelledby="rkVDlgH" class="w-[calc(100vw-24px)] max-w-[640px] overflow-visible p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
    <form method="dialog" class="flex flex-col" novalidate>
      <div class="flex items-center justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <h3 id="rkVDlgH" class="text-[15px] font-medium">Tambah Vendor</h3>
        <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>
      <div class="px-5 py-4 grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <div class="min-w-0 sm:col-span-2">${lab('Nomor Vendor', 'rkVNo', 1)}${kitSuggestField('rkVNo', 'Cari nomor vendor atau nama')}
          <p id="rkVNoErr" class="hidden mt-1 text-[12px] text-red-500" role="alert">Pilih vendor dari daftar.</p></div>
        ${[['nama', 'Nama Vendor'], ['email', 'Email Vendor']].map(([k, l]) => `<div class="min-w-0">${lab(l, 'rkV_' + k)}<input id="rkV_${k}" data-vk="${k}" disabled placeholder="Terisi otomatis dari Nomor Vendor" class="${input}"></div>`).join('')}
      </div>
      <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line"><button type="button" data-close class="h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover">Cancel</button><button type="button" data-save class="${btn1}">Apply</button></div>
    </form>
  </dialog>`);
  const vDlg = $('rkVDlg'), vD = kitDialog(vDlg), vNo = $('rkVNo'), vErr = $('rkVNoErr');
  const vPicked = () => VENDORS.find(v => VLABEL(v) === vNo.value);
  vNo.addEventListener('input', () => { const v = vPicked(); vDlg.querySelectorAll('[data-vk]').forEach(x => { x.value = v ? v[x.dataset.vk] : ''; }); if (v) vErr.classList.add('hidden'); });
  kitSuggest(vNo, $('rkVNoList'), VENDORS.map(VLABEL), { html: o => { const v = VENDORS.find(x => VLABEL(x) === o); return `<span data-t class="min-w-0"><b class="font-semibold text-fg">${e(v.no)}</b> – ${e(v.nama)}<span class="block text-[12px] text-mute">${e(v.email)}</span></span>`; } });
  vDlg.querySelector('[data-save]').addEventListener('click', () => {
    const v = vPicked(), dup = v && vendors.some(x => x.no === v.no);
    vErr.textContent = dup ? 'Vendor ini sudah ada di Daftar Vendor.' : 'Pilih vendor dari daftar.';
    if (!v || dup) { vErr.classList.remove('hidden'); vNo.focus(); return; }
    vendors.push({ ...v, team: [] }); touch(); renderVend(); vD.close();
    kitToast(`${v.nama} ditambahkan ke Daftar Vendor`);
  });
  $('rkVendAdd').addEventListener('click', () => {
    vDlg.querySelector('form').reset(); vNo.dispatchEvent(new Event('input')); vErr.classList.add('hidden');
    vD.open(); vNo.blur(); // showModal focuses the search field, which would open its list at once
  });
  const get = () => ({ vendors: [...vendors], jenis: jenis.get()[0] || '', judul: $('rkJudul').value.trim(), nomor: $('rkNomor').value.trim(), eksepsi: eks.get(), pejabat: pj.value.trim(), jabatanPj: $('rkJabPj').value, ket: $('rkKet').value.trim(), docs: docs.get() });
  // Anggota tables for the Eksepsi in the form; built again (members kept) when Eksepsi changes
  const mountTeam = ms => { const ex = eks.get(); team = teamProyek($('rkTeam'), ms, { roles: rkRoles(ex), groups: RK_GROUPS, hideEmpty: RK_GROUPS.filter(g => !rkTables(ex).includes(g)), onChange: () => { touch(); if (vSel) vSel.team = team.get(); renderTabs(); } }); };
  const fill = r => {
    jenis.set(r.jenis ? [r.jenis] : []); $('rkJudul').value = r.judul || ''; $('rkNomor').value = r.nomor || ''; eks.set(r.eksepsi || '');
    pj.value = r.pejabat || ''; $('rkJabPj').value = r.jabatanPj || ''; $('rkKet').value = r.ket || ''; docs.clear(); docs.set(r.docs || []); vendors = [...(r.vendors || [])];
    vSel = null; pickVendor(vendors[0] || null); // the first vendor's team opens
    ['rkJenis', 'rkJudul'].forEach(id => showErr(id, false)); showErr('rkEks', false, $('rkEks'));
    dirty = false; saveBtns();
  };
  const validate = () => { const R = KIT_ENFORCE_REQUIRED; return [showErr('rkJenis', R && !jenis.get().length), showErr('rkJudul', R && !$('rkJudul').value.trim()), showErr('rkEks', R && !eks.get(), $('rkEks'))].some(Boolean); };

  const shown = () => {
    const s = q.value.trim().toLowerCase(), st = status.get();
    return rows.filter(r => (!st.length || st.includes(r.status)) && (!s || [r.judul, r.nomor, r.jenis, r.konseptor, r.status].some(v => v.toLowerCase().includes(s))));
  };
  const card = r => `<button type="button" data-i="${rows.indexOf(r)}" aria-current="${r === cur}" class="w-full flex flex-col p-3 rounded-lg border border-line bg-card text-left hover:bg-hover aria-[current=true]:border-accent/40 aria-[current=true]:bg-accent/10">
      <span class="flex items-baseline justify-between gap-2"><span class="font-medium truncate">${e(r.judul)}</span><span class="shrink-0 text-[12px] text-mute tabular-nums">${kitDmy(r.tanggal)}</span></span>
      <span class="block mt-0.5 text-[12.5px] text-soft truncate">${e(r.nomor || 'Nomor belum ada')} · ${e(r.konseptor)}</span>
      <span class="flex flex-wrap gap-1.5 mt-2">${kitBadge(r.status, { color: STATUS_COLOR[r.status] })}${kitBadge(r.jenis, { variant: 'outline' })}</span>
    </button>`;
  // list paging: rkPer rows a page; a new search, filter or saved contract goes back to page 1
  let rkPage = 1, rkPer = 10;
  const pageBtn = 'min-w-8 h-8 px-2 rounded-lg border border-line bg-field text-soft hover:bg-hover aria-[current=page]:bg-accent aria-[current=page]:border-accent aria-[current=page]:text-white disabled:opacity-40 disabled:pointer-events-none';
  const renderList = () => {
    const s = shown(), n = Math.max(1, Math.ceil(s.length / rkPer));
    rkPage = Math.min(rkPage, n);
    const part = s.slice((rkPage - 1) * rkPer, rkPage * rkPer);
    list.innerHTML = part.length ? part.map(card).join('') : `<p class="px-2.5 py-10 text-center text-mute">${q.value.trim() || status.get().length ? 'Tidak ada rancangan kontrak yang cocok dengan pencarian atau filter.' : 'Belum ada rancangan kontrak.'}</p>`;
    if (q.value.trim()) list.querySelectorAll('[data-i]').forEach(b => kitMark(b, q.value.trim().toLowerCase()));
    $('rkPagerInfo').textContent = `Menampilkan ${part.length ? (rkPage - 1) * rkPer + 1 : 0} sampai ${(rkPage - 1) * rkPer + part.length} dari ${s.length} data`;
    $('rkPages').innerHTML = `<button type="button" data-rp="${rkPage - 1}" aria-label="Halaman sebelumnya" class="${pageBtn}" ${rkPage <= 1 ? 'disabled' : ''}>‹</button>`
      + kitPageList(rkPage, n).map(p => p === '…' ? '<span class="px-1 text-mute" aria-hidden="true">…</span>' : `<button type="button" data-rp="${p}" class="${pageBtn}" ${p === rkPage ? 'aria-current="page"' : ''}>${p}</button>`).join('')
      + `<button type="button" data-rp="${rkPage + 1}" aria-label="Halaman berikutnya" class="${pageBtn}" ${rkPage >= n ? 'disabled' : ''}>›</button>`;
  };
  $('rkPages').addEventListener('click', ev => { const b = ev.target.closest('[data-rp]'); if (!b || b.disabled) return; rkPage = +b.dataset.rp; renderList(); });
  kitDropdown($('rkPer'), [5, 10, 20].map(n => [n, String(n)]), { selected: [rkPer], onChange: v => { rkPer = v[0]; rkPage = 1; renderList(); } });
  // what the header shows and who may edit: role Approver and a submitted contract read only
  // role Approver: Detail Kontrak and Anggota as read-only text (same look as Permintaan Pemilihan for role Approver)
  const roBox = (t, body) => `<section class="rounded-lg border border-line bg-card px-5 py-4"><h4 class="mb-3 text-[14px] font-semibold">${e(t)}</h4>${body}</section>`;
  const dd = (l, v, full) => `<div class="min-w-0${full ? ' sm:col-span-2' : ''}"><dt class="text-[12px] text-mute">${l}</dt><dd class="mt-0.5 font-medium break-words whitespace-pre-line">${v ? e(v) : '<span class="font-normal text-mute">-</span>'}</dd></div>`;
  const detailView = r => roBox('Detail Kontrak', `<dl class="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">${dd('Jenis Kontrak', r.jenis) + dd('Judul Kontrak', r.judul) + dd('Nomor Kontrak', r.nomor)
      + dd('Eksepsi Rancangan Kontrak', r.eksepsi) + dd('Pejabat Berwenang', r.pejabat) + dd('Jabatan Pejabat Berwenang', r.jabatanPj) + dd('Keterangan', r.ket, 1)}</dl>`)
    + roBox('Daftar Vendor', '<div class="rounded-lg bg-card border border-line scroll-x"><table id="rkVendRO" class="w-max min-w-full text-[13px]"></table></div>')
    + roBox('Dokumen Pendukung', (r.docs || []).length ? `<ul>${r.docs.map(f => fileRow(f.name, size(f.size), urlOf(f))).join('')}</ul>` : none('Belum ada dokumen pendukung.'));
  // tables as in Anggota: the fixed tables for the Eksepsi, plus any other group while it has members (rkRoles order)
  const teamView = ms => `<div class="space-y-3">${rkRoles(eks.get()).filter(g => rkTables(eks.get()).includes(g) || ms.some(m => m.roles.includes(g))).map(g => {
    const rs = ms.filter(m => m.roles.includes(g)).sort((a, b) => (a.pos?.[g] ?? 1e9) - (b.pos?.[g] ?? 1e9));
    return roBox(TEAM_TITLE(g), rs.length ? `<div class="rounded-lg border border-line scroll-x"><table class="w-full text-[13px]"><thead class="bg-raise/60 text-mute"><tr>${['No', ...TEAM_FIELDS.map(f => f[1])].map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
      <tbody>${rs.map((m, i) => `<tr class="border-t border-line align-top"><td class="py-2 px-3 tabular-nums">${i + 1}</td>${TEAM_FIELDS.map(([k]) => `<td class="py-2 px-3${k === 'nama' ? ' font-medium whitespace-nowrap' : ''}">${e(m[k] || '-')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : none('Belum ada anggota.'));
  }).join('')}</div>`;
  const paint = () => {
    saveBtns();
    const ro = viewOnly(), lock = locked(), decide = canDecide();
    $('rkFormH').textContent = creating ? 'Rancangan Kontrak Baru' : cur.judul;
    $('rkSub').textContent = creating ? 'Disimpan dengan status Draft' : `${cur.nomor || 'Nomor belum ada'} · ${cur.jenis} · ${cur.status}`;
    renderVend(); $('rkVendAdd').classList.toggle('hidden', lock);
    [form, $('rkTeam'), $('rkVend')].forEach(x => { x.inert = lock; x.classList.toggle('kit-lock', lock); x.classList.toggle('hidden', ro); });
    ['rkView', 'rkTeamView'].forEach(id => $(id).classList.toggle('hidden', !ro));
    $('rkView').innerHTML = ro ? detailView(cur) : '';
    if (ro) vendorKit($('rkVendRO'), false).setRows([...(cur.vendors || [])]);
    $('rkTeamView').innerHTML = ro ? teamView(team.get()) : '';
    renderTabs();
    $('rkActs').classList.toggle('hidden', lock && !decide);
    $('rkSubmit').classList.toggle('hidden', lock);
    $('rkAdd').classList.toggle('hidden', lock || $('rkT1').getAttribute('aria-selected') !== 'true');
    ['rkReject', 'rkApprove'].forEach(id => $(id).classList.toggle('hidden', !decide));
    $('rkNew').classList.toggle('hidden', ro || creating);
    $('rkBack').classList.toggle('hidden', !creating);
    $('rkDraft').classList.toggle('hidden', !creating);
    $('rkHead').classList.toggle('hidden', creating); // the header box is for an existing contract only
    $('rkTabList').classList.toggle('hidden', creating); // Buat Rancangan Kontrak: the form only, no tabs
    vrow(!creating && $('rkT0').getAttribute('aria-selected') !== 'true');
  };
  const discardOk = async () => !dirty || kitConfirm({ tone: 'warning', title: 'Buang perubahan?', desc: creating ? 'Rancangan kontrak baru belum disimpan.' : `Perubahan pada ${cur.judul} belum disimpan.`, ok: 'Discard' });
  const open = r => { cur = r; creating = false; kitSaved(); fill(r); tabs.show(0); renderList(); paint(); };
  const setCreating = on => {
    creating = on;
    $('rkListBox').classList.toggle('hidden', on);
    $('rkSplit').classList.toggle('lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]', !on);
    $('rkTitle').textContent = on ? 'Buat Rancangan Kontrak' : 'Rancangan Kontrak';
  };
  // keeps the form on the item; a new one joins the top of the list as Draft and opens there
  const store = () => {
    const v = get();
    if (creating) { rkPage = 1; const r = { ...v, judul: v.judul || '(Tanpa judul)', status: 'Draft', tanggal: kitIso(), konseptor: CURRENT_USER.name, docId: crypto.randomUUID(), log: [{ ...who(CURRENT_USER.name), status: ['Dibuat', 'gray'], at: new Date(), ket: 'Rancangan kontrak dibuat sebagai draft.' }] }; rows.unshift(r); setCreating(false); open(r); }
    else { Object.assign(cur, v, { judul: v.judul || cur.judul }); dirty = false; renderList(); paint(); }
  };

  list.addEventListener('click', async ev => { const b = ev.target.closest('[data-i]'); if (!b || rows[+b.dataset.i] === cur || !(await discardOk())) return; open(rows[+b.dataset.i]); });
  q.addEventListener('input', () => { rkPage = 1; renderList(); });
  $('rkNew').addEventListener('click', async () => { if (!(await discardOk())) return; setCreating(true); kitSaved(undefined, false); fill({ team: [] }); tabs.show(0); paint(); $('rkJenis').focus(); });
  $('rkBack').addEventListener('click', async () => { if (!(await discardOk())) return; setCreating(false); open(cur || rows[0]); });
  $('rkDraft').addEventListener('click', async () => {
    if (!(await kitConfirm({ tone: 'info', title: 'Save as Draft?', desc: 'Kontrak akan menjadi draft dan tersedia di halaman utama Rancangan Kontrak yaitu di Daftar Rancangan Kontrak. Pilih kontrak untuk melanjutkan mengisi kontrak.', ok: 'Save as Draft' }))) return;
    store(); kitToast('Draft tersimpan');
  });
  $('rkSubmit').addEventListener('click', async () => {
    if (validate()) { form.querySelector('[aria-invalid=true]')?.focus(); kitToast('Lengkapi field wajib', 'error'); return; }
    if (!(await kitConfirm({ tone: 'info', title: 'Save rancangan kontrak?', desc: `${get().judul || 'Rancangan kontrak ini'} akan dikirim untuk direview dan statusnya menjadi In Progress.`, ok: 'Save' }))) return;
    store(); cur.status = 'In Progress'; cur.log.push({ ...who(CURRENT_USER.name), status: ['Diajukan', 'blue'], at: new Date(), ket: 'Rancangan kontrak diajukan untuk direview.' }); renderList(); paint();
    kitToast('Rancangan kontrak berhasil disimpan');
  });
  // Approve / Reject by role Approver: catatan and lampiran from kitDecision; Approve signs the contract, Reject returns it to Draft
  const decide = (status, msg, badge, ket, d) => {
    cur.log.push({ ...who(CURRENT_USER.name), status: badge, at: new Date(), ket: d.catatan || ket, file: d.lampiran.map(f => f.name).join(', ') });
    cur.status = status; renderList(); paint(); kitToast(msg);
  };
  $('rkApprove').addEventListener('click', async () => {
    const d = await kitDecision({ tone: 'success', title: 'Approve rancangan kontrak?', desc: `${cur.judul} akan disetujui dan statusnya menjadi Signed.`, ok: 'Approve' });
    if (d) decide('Signed', 'Rancangan kontrak disetujui', ['Disetujui', 'green'], 'Rancangan kontrak disetujui.', d);
  });
  $('rkReject').addEventListener('click', async () => {
    const d = await kitDecision({ tone: 'warning', title: 'Reject rancangan kontrak?', desc: `${cur.judul} dikembalikan ke Konseptor dengan status Draft.`, ok: 'Reject', note: 'Alasan', required: true });
    if (d) decide('Draft', 'Rancangan kontrak ditolak', ['Ditolak', 'red'], 'Rancangan kontrak ditolak.', d);
  });
  addEventListener('rolechange', () => { if (viewOnly() && creating) { setCreating(false); open(cur || rows[0]); } else paint(); });
  open(rows[0]);
})();
