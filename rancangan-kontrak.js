/* Rancangan Kontrak: the split layout of Permintaan Pemilihan (card list left, the selected item right) with Detail Kontrak and a folder tab per vendor. Detail Kontrak = the form: Jenis Kontrak, Judul, Nomor, Eksepsi, Pejabat Berwenang (search by nopek/nama, jabatan fills itself), Keterangan,
   Dokumen Pendukung. Anggota = the member tables per role (teamProyek). Lacak Approval = the flow chart per Eksepsi, then each approver
   (lacakApproval, persetujuan.js). Pratinjau = every contract document with view / download.
   Riwayat = activity log, newest on top. Buat hides the list and the form takes the full width. Role View reads only.
   Load after kit.js, app.js, data.js, detail-pekerjaan.js (suggest) and team-proyek.js (PEKERJA). */
(() => {
  // vendor status icons + legend (Anggota and Lacak Approval): check = Signed, clock = In Progress, alert = Waiting Approval, dashed = Draft
  const VST_ICON = { Signed: ['text-emerald-600', '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>'], 'In Progress': ['text-accent', '<circle cx="12" cy="12" r="10"/><path d="M12 7v5l3 2"/>'],
    'Waiting Approval': ['text-amber-500', '<circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5v.5"/>'], Draft: ['text-mute', '<circle cx="12" cy="12" r="10" stroke-dasharray="4 3"/>'] };
  const vstSvg = (s, sz = 'w-4 h-4') => { const [c, d] = VST_ICON[s] || VST_ICON.Draft; return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${sz} shrink-0 ${c}" aria-hidden="true">${d}</svg>`; };
  const vstLegend = id => `<section class="rounded-lg border border-line bg-card px-5 py-4 text-[12px] text-mute" aria-labelledby="${id}">
    <p id="${id}" class="mb-2 text-[12.5px] font-semibold text-fg">Status Approval Vendor</p>
    <ul class="flex flex-col gap-1.5">${[['Draft', 'vendor belum diajukan, atau dikembalikan ke Konseptor setelah Reject'], ['In Progress', 'rancangan kontrak vendor sedang dalam proses approval'],
      ['Waiting Approval', 'giliran Anda melakukan approval untuk vendor ini (Procurement di tahap Procurement, Approver di tahap User Reviewer – Fungsi Lain, Vendor di tahap Vendor)'], ['Signed', 'semua tahap approval vendor sudah selesai']]
      .map(([s, t]) => `<li class="flex items-start gap-2">${vstSvg(s)}<span><span class="font-medium text-fg">${s}</span>: ${t}</span></li>`).join('')}</ul></section>`;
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
  const STATUS_COLOR = { Draft: 'gray', 'In Progress': 'blue', 'Waiting Approval': 'yellow', Signed: 'green' }; // Waiting Approval: same yellow as PPL
  // Anggota and the approval route follow Eksepsi Rancangan Kontrak (flow Eksepsi): the fixed tables always show, Diperbolehkan adds
  // Vendor (review dokumen) and Procurement (review ulang) after Procurement. A group picked in Tambah Anggota (User Reviewer – Fungsi Lain)
  // gets its table right before Finalisasi 1 while it has members. No eksepsi picked yet: the Tidak Diperbolehkan route
  const RK_GROUPS = ['FPP', 'PROCUREMENT', 'FINANCE', 'LEGAL', 'HSSE', 'INSURANCE', 'PGS - HOLDING', 'TAX ADVISORY', 'DATA PROTECTION', 'GUEST'];
  const RK_FINAL = ['PROCUREMENT (FINALISASI 1)', 'VENDOR (FINALISASI)', 'PROCUREMENT (FINALISASI 2)'];
  const rkTables = ex => ['PROCUREMENT', ...(ex === 'Diperbolehkan' ? ['VENDOR (REVIEW DOKUMEN)', 'PROCUREMENT (REVIEW ULANG)'] : []), ...RK_FINAL];
  const rkRoles = ex => { const t = rkTables(ex); return [...t.slice(0, -RK_FINAL.length), ...RK_GROUPS.filter(g => !t.includes(g)), ...RK_FINAL]; };
  // shortcut: the same sample members on every contract until the kontrak API: the same two people in Procurement, Finalisasi 1 and
  // Finalisasi 2, plus an example User Reviewer – Fungsi Lain (FPP with two reviewers in series, Legal, Finance)
  const RK_PROC = ['PROCUREMENT', 'PROCUREMENT (FINALISASI 1)', 'PROCUREMENT (FINALISASI 2)'];
  const rkTeam = () => [['Muhammad Amar', RK_PROC], ['Ichwan Prasetya Adrianto', RK_PROC], ['Yohanes Ndapa', ['FPP']], ['Siti Rahmawati', ['FPP']],
    ['Andrianti Pramudia Dewi', ['LEGAL']], ['Endah Rini Mayasari', ['FINANCE']]]
    .map(([nama, roles]) => ({ ...PEKERJA.find(p => p.nama === nama), roles: [...roles] }));
  // approval rule: Procurement (awal) and each function run serial; Finalisasi 1 and 2 run paralel, done once any one person approves
  const RK_ANY = ['PROCUREMENT (FINALISASI 1)', 'PROCUREMENT (FINALISASI 2)'];
  const RK_REVIEW = 'PROCUREMENT (REVIEW ULANG)';
  const PJ_LABEL = p => `${p.no} - ${p.nama} (${p.jabatan})`;
  // shortcut: sample contracts built from rkRows (data.js); replace with the kontrak API
  const rkRef = i => `CNT-${String(67 + i).padStart(6, '0')}/KONTRAK/${new Date().getFullYear()}`; // shortcut: sample numbering until the kontrak API
  const who = nama => ({ nama, jabatan: PEKERJA.find(p => p.nama === nama)?.jabatan || '-' });
  // who does it now: role Vendor acts as its vendor company (VENDOR_USER), named like the Vendor rows of Anggota and Lacak Approval
  const actor = () => CURRENT_USER.role === 'Vendor' ? { nama: VENDOR_USER.nama, jabatan: 'Vendor' } : who(CURRENT_USER.name);
  const at = (iso, days, h = 9) => { const d = new Date(`${iso}T${String(h).padStart(2, '0')}:00`); d.setDate(d.getDate() + days); return d; };
  // every vendor of a contract has its own approval progress (status, turn, done = stages finished) and Riwayat (log);
  // the contract shows the least finished vendor: one Draft vendor makes it Draft, Signed only when every vendor is Signed
  const ST_ORDER = ['Draft', 'In Progress', 'Signed'];
  const sync = r => { if (!r.vendors?.length) return; r.status = ST_ORDER[Math.min(...r.vendors.map(v => ST_ORDER.indexOf(v.status)))]; r.turn = r.vendors.some(v => v.status === 'In Progress' && v.turn); };
  // shortcut: sample cases until the kontrak API: 1 to 3 vendors per contract; Draft contracts, every other one with a vendor rejected
  // back to Draft while the others run; In Progress contracts mixing In Progress (at and past the Approver's stage) and Signed vendors;
  // Signed contracts with every vendor Signed. turn: every other In Progress vendor sits at the Approver's stage
  let nIP = 0, nDraft = 0;
  const rows = rkRows.map((r, i) => {
    const pj = PEKERJA[(i % 2) + 4], pjNama = pj.nama, rejected = r.status === 'Draft' && nDraft++ % 2 === 1;
    const vendors = Array.from({ length: 1 + (i % 3) }, (_, k) => {
      const st = r.status === 'Signed' ? 'Signed' : r.status === 'Draft' ? (rejected && k ? 'In Progress' : 'Draft') : k % 2 ? 'Signed' : 'In Progress';
      const log = [{ ...who(r.konseptor), status: ['Dibuat', 'gray'], at: at(r.tanggal, 0), ket: 'Rancangan kontrak dibuat sebagai draft.' }];
      if (st !== 'Draft' || rejected) log.push({ ...who(r.konseptor), status: ['Diajukan', 'blue'], at: at(r.tanggal, 1), ket: 'Rancangan kontrak diajukan untuk direview.' });
      if (rejected && !k) log.push({ ...who(pjNama), status: ['Ditolak', 'red'], at: at(r.tanggal, 2), ket: 'Pasal jangka waktu pelaksanaan perlu direvisi sebelum diajukan kembali.' });
      if (st === 'Signed') log.push({ ...who(pjNama), status: ['Disetujui', 'green'], at: at(r.tanggal, 3), ket: 'Rancangan kontrak disetujui pejabat berwenang.' });
      return { ...VENDORS[(i * 3 + k) % VENDORS.length], team: rkTeam(), status: st, log, turn: st === 'In Progress' && nIP++ % 2 === 0, done: st === 'In Progress' ? 1 + ((i + k) % 5) : undefined }; // stages 1-5: Procurement, User Reviewer and Vendor stages all occur
    });
    const row = { ref: rkRef(i), judul: r.nama.replace(/^Pengadaan /, 'Kontrak '), nomor: r.status === 'Draft' && !rejected ? '' : `${String(4100 + i * 7).padStart(6, '0')}-PK/PNG320000/2025`, jenis: JENIS[i % JENIS.length],
      eksepsi: EKSEPSI[i % 2], pejabat: PJ_LABEL(pj), jabatanPj: pj.jabatan, ket: '', docs: [], tanggal: r.tanggal, konseptor: r.konseptor, vendor: vendors[0], vendors, docId: crypto.randomUUID() };
    sync(row);
    return row;
  });
  // shortcut: sample case, the I-Vendor company of role Vendor (VENDOR_USER) sits at its Vendor stage in one contract (stage 2 of the
  // Eksepsi Diperbolehkan route), so role Vendor has one contract to approve
  { const v = rows.filter(r => r.eksepsi === EKSEPSI[0]).flatMap(r => r.vendors).find(v => v.no === VENDOR_USER.no && v.status === 'In Progress'); if (v) v.done = 2; }

  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><path d="${d}"/></svg>`;
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute read-only:bg-raise read-only:text-mute';
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const req = '<span class="text-red-500" aria-hidden="true"> *</span>';
  const lab = (t, id, r) => `<label for="${id}" class="block mb-1.5 text-[12.5px] text-fg">${t}${r ? req : ''}</label>`;
  const err = (id, t) => `<p id="${id}Err" class="hidden mt-1 text-[12px] text-red-500" role="alert">${t}</p>`;

  // read only, no Draft in the list: role Approver and role Vendor (I-Vendor); both decide only at their own stage (stageRole)
  // shortcut: role Vendor sees every vendor's contracts; with login it sees only its own company's (vendor.no)
  const viewOnly = () => ['Approver', 'Vendor'].includes(CURRENT_USER.role);
  // role Approver sees Waiting Approval (its own turn), In Progress (another stage) and Signed; role Procurement also Draft (it drafts
  // contracts); other roles see Draft, In Progress and Signed
  const stOpts = () => (viewOnly() ? ['Waiting Approval', 'In Progress', 'Signed'] : CURRENT_USER.role === 'Procurement' ? ['Draft', 'Waiting Approval', 'In Progress', 'Signed'] : ['Draft', 'In Progress', 'Signed']).map(s => [s, s]);
  // Status per role (Flow Eksepsi Rancangan Kontrak): each stage of the route belongs to a role. PROCUREMENT groups (urutan pertama,
  // review ulang, Finalisasi 1 and 2): role Procurement; User Reviewer – Fungsi Lain: role Approver; VENDOR groups: role Vendor (I-Vendor).
  // The role whose stage it is sees Waiting Approval and decides (Lakukan Approval); others see In Progress
  const laFor = (item, ms, ex) => lacakApproval(item, ms, rkRoles(ex), { paralel: RK_ANY, lanes: RK_GROUPS.filter(g => !rkTables(ex).includes(g)) });
  const stageRole = g => g.startsWith('PROCUREMENT') ? 'Procurement' : g.startsWith('VENDOR') ? 'Vendor' : 'Approver';
  // the Vendor tables list the vendor of the open tab (from Daftar Vendor), read only; members() leaves them out of the saved team
  const vRows = v => v ? [{ no: 'V-' + v.no, nama: v.nama, jabatan: 'Vendor', fungsi: v.no, direktorat: '-', email: v.email, roles: ['VENDOR (REVIEW DOKUMEN)', 'VENDOR (FINALISASI)'], vendor: true }] : [];
  // the route of a vendor (or of a contract without vendors) from its saved Anggota and Eksepsi; the page swaps in the live form for the open one
  const routeBase = (v, r) => laFor({ ...r, status: v.status, done: v.done }, v === r ? r.team || [] : [...(v.team || []), ...vRows(v)], r.eksepsi);
  let routeOf = routeBase;
  const myTurn = (v, r = cur) => v.status === 'In Progress' && stageRole(routeOf(v, r).steps.find(s => s.state === 'now')?.role || '') === CURRENT_USER.role;
  // role Vendor is one vendor company (VENDOR_USER, app.js): it sees only its own vendor of a contract, and the contract takes that
  // vendor's status; the other roles see every vendor
  const isVendor = () => CURRENT_USER.role === 'Vendor';
  const vOf = r => isVendor() ? (r.vendors || []).filter(v => v.no === VENDOR_USER.no) : r.vendors || [];
  // r: a contract (judul) or one of the open contract's vendors; a contract waits for the role when any of its vendors does
  const stOf = r => { if (isVendor() && 'judul' in r) { const v = vOf(r)[0]; return v ? (myTurn(v, r) ? 'Waiting Approval' : v.status) : r.status; }
    const c = 'judul' in r, turn = c && r.vendors?.length ? r.status === 'In Progress' && r.vendors.some(v => myTurn(v, r)) : myTurn(r, c ? r : cur);
    return turn ? 'Waiting Approval' : r.status; };
  const listed = r => isVendor() ? (vOf(r)[0]?.status || 'Draft') !== 'Draft' : !(viewOnly() && r.status === 'Draft');
  // Dashboard (index.html) counts the same contracts with the same status per role, without the page
  if (window.RK_DATA_ONLY) { window.RK_DATA = { rows, stOf, stOpts, listed }; return; }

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
      <div id="rkPer" class="hidden px-1 pb-2"></div>
      <div id="rkList" class="flex-1 min-h-0 max-h-[60vh] lg:max-h-none overflow-y-auto space-y-1.5 p-px" aria-label="Daftar rancangan kontrak"></div>
    </section>
    <section class="flex flex-col gap-3 min-h-0 min-w-0" aria-labelledby="rkFormH">
      <!-- the selected contract (or "Rancangan Kontrak Baru"), actions on the right -->
      <div id="rkHead" class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-lg border border-line bg-card">
        <div class="min-w-[12rem] flex-1"><h2 id="rkFormH" class="text-[15px] font-medium truncate"></h2><p id="rkSub" class="mt-0.5 text-[12.5px] text-mute truncate"></p></div>
        <div id="rkActs" class="flex flex-wrap items-center gap-2">
          <button id="rkDraft2" type="button" disabled class="inline-flex items-center gap-1.5 h-9 px-4 shrink-0 rounded-lg border border-line bg-field text-soft hover:bg-hover disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed">${icon('M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7')}Save as Draft</button>
          <button id="rkUpdate" type="button" disabled class="${btn1} shrink-0 hidden disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed">${icon('M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7')}Update Kontrak</button>
          <button id="rkSubmit" type="button" class="${btn1} shrink-0">${icon('M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11zM21.854 2.147l-10.94 10.939')}Submit Kontrak</button>
          <button id="rkDoApv" type="button" aria-haspopup="dialog" class="${btn1} shrink-0 hidden disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed">${icon('M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11')}Lakukan Approval</button>
        </div>
      </div>
      <div id="rkTabs" class="flex flex-col flex-1 min-h-0">
        <div id="rkVRow" class="relative flex items-end justify-between gap-3 bg-[linear-gradient(rgb(var(--line)),rgb(var(--line)))] bg-no-repeat bg-bottom bg-[length:100%_1px]">
          <!-- the panel's top-right corner: the line turns down into the rounded right edge (same colour as the panel border) -->
          <span aria-hidden="true" class="absolute right-0 top-full -mt-px w-2 h-2 rounded-tr-lg border-t border-r border-line pointer-events-none"></span>
          <div id="rkVTabs" role="tablist" aria-label="Rancangan Kontrak" class="flex items-end gap-9 min-w-0 pt-1 pb-px pl-4 pr-[17px] scroll-x"></div>
        </div>
      <div id="rkBody" class="flex-1 min-h-0 overflow-y-auto">
      <div role="tabpanel" id="rkP0" aria-labelledby="rkT0" tabindex="0">
      <form id="rkForm" novalidate class="rounded-lg border border-line bg-card px-5 py-4 grid gap-x-4 gap-y-3.5 sm:grid-cols-2" aria-labelledby="rkFormT">
        <div class="sm:col-span-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><h3 id="rkFormT" class="text-[14px] font-semibold">Form Kontrak</h3><p class="text-[12.5px] text-mute">Nomor Referensi: <span id="rkRef" class="font-medium text-fg tabular-nums"></span></p></div>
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
          <button id="rkVendAdd" type="button" class="${btn2} shrink-0 disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed">${icon('M12 5v14M5 12h14')}Tambah Vendor</button></div>
        <div class="rounded-lg bg-card border border-line scroll-x"><table id="rkVendT" class="w-max min-w-full text-[13px]"></table></div>
      </section>
      <!-- role Approver: the same fields as read-only text -->
      <div id="rkView" class="hidden space-y-3"></div>
      </div>
      <div id="rkVendorPanel" role="tabpanel" hidden>
        <div id="rkTabList" role="tablist" aria-label="Detail vendor" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
          ${TABS.slice(1).map((l, i) => `<button type="button" role="tab" id="rkT${i + 1}" aria-controls="rkP${i + 1}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}</button>`).join('')}
        </div>
      <div role="tabpanel" id="rkP1" aria-labelledby="rkT1" tabindex="0" hidden><div class="flex flex-wrap items-center gap-3 mb-4"><button id="rkAdd" type="button" class="inline-flex items-center gap-1.5 h-10 px-5 shrink-0 rounded-lg border border-line bg-field text-[14px] text-soft hover:bg-hover hidden">${icon('M12 5v14M5 12h14')}Tambah Anggota</button></div><div id="rkTeam"></div><div id="rkTeamView" class="hidden"></div><div id="rkVLegend" class="mt-3"></div></div>
      <div role="tabpanel" id="rkP2" aria-labelledby="rkT2" tabindex="0" hidden></div>
      <div role="tabpanel" id="rkP3" aria-labelledby="rkT3" tabindex="0" hidden></div>
      <div role="tabpanel" id="rkP4" aria-labelledby="rkT4" tabindex="0" hidden></div>
      </div>
      </div>
      </div>
    </section>
  </div>
</div>`);

  let cur = null, creating = false, dirty = false, team = null, laTab = 0;
  const list = $('rkList'), q = $('rkQ'), form = $('rkForm'), pj = $('rkPj');
  // read only: role Approver, or a contract already submitted (not Draft); Reject / Approve show for role Approver, same as Permintaan Pemilihan
  const locked = () => viewOnly() || (!creating && cur.status !== 'Draft');
  // the open vendor tab carries its own progress (Lakukan Approval, Lacak Approval, Pratinjau, Riwayat); a contract without vendors keeps its own
  const vs = () => !creating && vSel?.status ? vSel : cur;
  const canDecide = () => !creating && stOf(vs()) === 'Waiting Approval';
  // In Progress (not role Approver): the form and Anggota stay editable, saved with Update Kontrak; vendors stay as submitted
  const inProg = () => !viewOnly() && !creating && cur?.status === 'In Progress';
  const teamLocked = () => locked() && !inProg();
  // a Dashboard tile (index.html) opens the list filtered: ?status=… preselects the status, ?from=…&to=… limits the period (chip)
  const linkSt = DASH_Q.get('status'), status = kitDropdown($('rkStatus'), stOpts(), { multi: true, selected: stOpts().some(o => o[0] === linkSt) ? [linkSt] : [], onChange: () => { renderList(); } });
  const inPer = dashPeriod($('rkPer'), () => { renderList(); open(shown()[0] || rows[0]); });
  const showErr = (id, on, el = $(id)) => { $(id + 'Err').classList.toggle('hidden', !on); el.classList.toggle('!border-red-500', on); el.setAttribute('aria-invalid', on); return on; };
  // Save / Save as Draft stay disabled until the form has a change
  // the open vendor's route uses the live Anggota and Eksepsi of the form
  routeOf = (v, r = cur) => !creating && r === cur && v === vs() && team ? laFor({ ...r, status: v.status, done: v.done }, team.get(), eks.get()) : routeBase(v, r);
  const saveBtns = () => { ['rkDraft2', 'rkDraft', 'rkUpdate'].forEach(id => { $(id).disabled = !dirty; }); };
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
  const openDoc = (r, aside = null) => kitPreview({ aside, title: 'Rancangan Kontrak Awal', sub: `${r.nomor || 'Nomor belum ada'} · ID ${r.docId}`,
    pages: pagesOf(r).map(h => `<div style="font-family:Georgia,serif">${h}</div>`),
    download: { href: genUrl(r, 'Rancangan Kontrak Awal'), name: `Rancangan Kontrak Awal - ${r.nomor || r.judul}.html` } });
  // Pratinjau: every contract document in order; each shows View / Download once it exists
  const DOCS = [
    ['Dokumen Pendukung', '', 'Dokumen pendukung dari kontrak ini', (r, fs) => fs.length ? `<ul class="divide-y divide-line">${fs.map(f => fileRow(f.name, size(f.size), urlOf(f))).join('')}</ul>` : none('Belum ada dokumen. Unggah di Detail Kontrak › Dokumen Pendukung.'),
    ],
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
  const pratinjauHTML = (r, fs) => `<ul class="rounded-lg border border-line bg-card divide-y divide-line">${DOCS.map(([t, sub, desc, body]) => `<li class="grid md:grid-cols-2 md:divide-x divide-line">
      <div class="min-w-0 px-5 py-4"><h4 class="flex items-baseline gap-2 text-[14px] font-semibold">${e(t)}${sub ? `<span class="font-normal text-[12.5px] text-mute">(${e(sub)})</span>` : ''}</h4>
        <p class="mt-1.5 text-[12.5px] text-soft">${e(desc)}</p></div>
      <div class="min-w-0 px-5 py-4 max-md:pt-0">${(body && body(r, fs)) || none('Belum tersedia.')}</div></li>`).join('')}</ul>
    <div class="mt-3">${vstLegend('rkPrVLegendH')}</div>`;
  // Riwayat: newest on top
  const riwayatHTML = log => `<div class="rounded-lg bg-card border border-line scroll-x"><table class="w-full text-[13px]">
    <thead class="bg-raise/60 text-mute"><tr>${['Nama', 'Jabatan', 'Status', 'Tanggal', 'Keterangan', 'Lampiran'].map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
    <tbody>${log.length ? [...log].sort((a, b) => b.at - a.at).map(x => `<tr class="border-t border-line align-top">
      <td class="py-2 px-3 font-medium whitespace-nowrap">${e(x.nama)}</td><td class="py-2 px-3 min-w-[180px]">${e(x.jabatan)}</td>
      <td class="py-2 px-3">${kitBadge(x.status[0], { color: x.status[1] })}</td><td class="py-2 px-3 whitespace-nowrap tabular-nums">${when(x.at)}</td>
      <td class="py-2 px-3 min-w-[220px]">${e(x.ket)}</td><td class="py-2 px-3">${x.file ? e(x.file) : '<span class="text-mute">-</span>'}</td></tr>`).join('') : '<tr><td colspan="6" class="py-8 text-center text-mute">Belum ada aktivitas.</td></tr>'}</tbody>
  </table></div>
    <div class="mt-3">${vstLegend('rkRwVLegendH')}</div>`;
  // Lacak Approval chart (reference flow per Eksepsi): numbered stages; Fungsi Lain = parallel between functions, serial inside one;
  // back = a Hasil Review after the stage, Reject returns to that stage (as the arrows in the reference flow)
  const RK_FLOW = ex => {
    const dp = ex === 'Diperbolehkan';
    return [
      { title: 'Procurement', note: 'Urutan pertama', groups: ['PROCUREMENT'] },
      ...(dp ? [{ title: 'Vendor', note: 'Review dokumen', groups: ['VENDOR (REVIEW DOKUMEN)'] }, { title: 'Procurement', note: 'Review ulang', groups: ['PROCUREMENT (REVIEW ULANG)'] }] : []),
      { title: 'User Reviewer – Fungsi Lain', groups: RK_GROUPS.filter(g => !rkTables(ex).includes(g)), parallel: true },
      { title: 'Procurement (Finalisasi 1)', groups: ['PROCUREMENT (FINALISASI 1)'], back: dp ? 'Procurement (Finalisasi 1)' : '' },
      { title: 'Vendor (Finalisasi)', groups: ['VENDOR (FINALISASI)'], back: dp ? 'Vendor (Finalisasi)' : 'Procurement (Finalisasi 1)' },
      { title: 'Procurement (Finalisasi 2)', groups: ['PROCUREMENT (FINALISASI 2)'] },
    ];
  };
  const ICO_USERS = 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75';
  // connector from one stage number to the next: solid green once the stage is done, dashed while it is running or waiting
  const FLOW_LINE = { done: 'border-solid border-emerald-500 text-emerald-500', now: 'border-dashed border-accent text-accent', wait: 'border-dashed border-line3 text-line3' };
  // a stage is done when all its people are (skip: not needed in a paralel stage), in progress while one of them is
  const flowSt = ss => ss.some(s => s.state === 'now') ? 'now' : ss.length && ss.every(s => s.state === 'done' || s.state === 'skip') ? 'done' : 'wait';
  const FLOW_NUM = { done: 'bg-emerald-600 text-white', now: 'bg-accent text-white ring-4 ring-accent/15', wait: 'bg-raise text-mute border border-line' };
  const FLOW_BOX = { done: 'border-emerald-500/40 bg-emerald-500/5', now: 'border-accent bg-accent/5', wait: 'border-line bg-card' };
  const FLOW_DOT = { done: 'bg-emerald-500', now: 'bg-accent', wait: 'bg-line2', skip: 'bg-line2' };
  const flowHTML = (steps, ex, item) => {
    const lab = { done: ['Selesai', 'green'], now: [item.status === 'Draft' ? 'Disusun' : 'Sedang Diproses', 'yellow'], wait: ['Menunggu', 'gray'] };
    const badge = st => kitBadge(lab[st][0], { color: lab[st][1] });
    // one approver: avatar (initials, a check when done) with the order number when serial, name, jabatan and state; serial people
    // are joined by a line that turns green once the one above has approved. compact (narrow lane): state under the jabatan
    const ini = n => n.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
    const AV = { done: 'bg-emerald-600 text-white', now: 'bg-accent text-white ring-4 ring-accent/15', wait: 'bg-raise text-mute border border-line', skip: 'bg-raise text-mute border border-dashed border-line2' };
    const TXT = { done: ['Selesai', 'text-emerald-600'], now: ['Sedang direview', 'text-accent font-medium'], wait: ['Menunggu giliran', 'text-mute'], skip: ['Tidak diperlukan', 'text-mute'] };
    const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    const person = (s, k, serial, last, compact) => {
      const [t, c] = TXT[s.state], when = s.at && s.state !== 'wait' ? psWhen(s.at) : '';
      const state = `<span class="${c}">${t}</span>${when ? `<span class="${compact ? 'block ' : ''}text-mute tabular-nums">${when}</span>` : ''}`;
      return `<li class="relative flex items-start gap-2.5${last ? '' : ' pb-3'}">
        ${serial && !last ? `<span class="absolute left-[15px] top-9 bottom-1 w-px ${s.state === 'done' ? 'bg-emerald-500/60' : 'bg-line'}" aria-hidden="true"></span>` : ''}
        <span class="relative grid place-items-center shrink-0 w-8 h-8 rounded-full text-[11px] font-semibold ${AV[s.state]}">${s.state === 'done' ? CHECK : e(ini(s.m.nama))}${serial ? `<span class="absolute -top-1 -right-1.5 grid place-items-center min-w-4 h-4 px-0.5 rounded-full bg-card border border-line text-[9.5px] font-semibold text-soft">${k + 1}</span>` : ''}</span>
        <span class="min-w-0 flex-1"><span class="block text-[12.5px] font-medium truncate${s.state === 'skip' ? ' text-mute line-through' : ''}" title="${e(s.m.nama)}">${e(s.m.nama)}</span>
          <span class="block text-[11.5px] text-mute truncate" title="${e(s.m.jabatan || '')}">${e(s.m.jabatan || '-')}</span>${compact ? `<span class="block text-[11.5px] leading-snug">${state}</span>` : ''}</span>
        ${compact ? '' : `<span class="shrink-0 text-right text-[11.5px] leading-snug flex flex-col items-end">${state}</span>`}
      </li>`;
    };
    const people = (ss, compact) => `<ol class="mt-2.5">${ss.map((s, k) => person(s, k, ss.length > 1 && !s.any, k === ss.length - 1, compact)).join('')}</ol>`;
    const names = ss => !ss.length ? '<p class="mt-1.5 text-[12.5px] text-mute">Belum ada anggota</p>' : people(ss);
    const fungsi = groups => {
      const cols = groups.map(g => [g, steps.filter(s => s.role === g)]).filter(([, ss]) => ss.length);
      if (!cols.length) return '<p class="mt-3 rounded-lg border border-dashed border-line px-3 py-3 text-center text-[12.5px] text-mute">Belum ada fungsi lain, tahap dilewati.</p>';
      return `<div class="mt-3 grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">${cols.map(([g, ss]) => `<div class="min-w-0 rounded-lg border border-line bg-card p-2.5">
        <div class="flex items-center justify-between gap-2"><p class="text-[12.5px] font-semibold truncate">${e(TEAM_TITLE(g))}</p>${ss.length > 1 ? kitBadge('Serial', { variant: 'outline' }) : ''}</div>
        ${people(ss, true)}</div>`).join('')}</div>`;
    };
    const flow = RK_FLOW(ex);
    const li = flow.map((f, i) => {
      const ss = steps.filter(s => f.groups.includes(s.role)), st = flowSt(ss);
      const head = `<div class="flex flex-wrap items-start justify-between gap-2"><div class="min-w-0 flex items-center gap-2">
          <p class="min-w-0"><span class="font-semibold">${e(f.title)}</span>${f.note ? ` <span class="text-[12.5px] text-mute">(${e(f.note)})</span>` : ''}</p></div>
          <div class="flex items-center gap-1.5">${f.parallel ? kitBadge('Paralel antar fungsi', { variant: 'outline' }) : ss.some(s => s.any) ? kitBadge('Paralel · salah satu cukup', { variant: 'outline' }) : ss.length > 1 ? kitBadge('Serial', { variant: 'outline' }) : ''}${badge(st)}</div></div>`;
      const body = f.parallel ? fungsi(f.groups) : names(ss);
      const decide = f.back ? `<div class="flex flex-wrap items-center gap-x-2 gap-y-1 py-1 text-[12px] text-mute">
          <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rotate-45 border border-amber-500 bg-amber-400/30" aria-hidden="true"></span>Hasil Review?</span>
          ${kitBadge('Approve', { color: 'green' })}<span>lanjut</span><span aria-hidden="true">·</span>${kitBadge('Reject', { color: 'red' })}<span>↩ kembali ke ${e(f.back)}</span></div>` : '';
      const last = i === flow.length - 1;
      const next = last ? '' : `<div class="flex gap-3"><div class="w-7 shrink-0"></div><div class="min-w-0 flex-1 min-h-7 py-1">${decide}</div></div>`;
      const line = last ? '' : `<span class="absolute left-[13px] top-9 -bottom-2 border-l-2 ${FLOW_LINE[st]}" aria-hidden="true">
          <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute -left-[7px] -bottom-px w-3 h-2"><path d="M1 1l5 5 5-5"/></svg></span>`;
      return `<li class="relative"${st === 'now' ? ' aria-current="step"' : ''}>${line}<div class="flex gap-3">
          <span class="grid place-items-center shrink-0 w-7 h-7 mt-2 rounded-full text-[12px] font-semibold ${FLOW_NUM[st]}">${i + 1}</span>
          <div class="min-w-0 flex-1 rounded-lg border ${FLOW_BOX[st]} px-3 py-2.5">${head}${body}</div></div>${next}</li>`;
    }).join('');
    return `<section class="rounded-lg border border-line bg-card px-5 py-4" aria-label="Alur approval">
      <div class="flex flex-wrap items-baseline justify-between gap-2 mb-4"><h4 class="text-[14px] font-semibold">Tahap approval</h4>
        <p class="text-[12.5px] text-mute">${flow.length} tahap</p></div>
      <ol>${li}</ol>
    </section>
    <section class="mt-3 rounded-lg border border-line bg-card px-5 py-4 text-[12px] text-mute" aria-label="Catatan alur approval">
      <p class="mb-2 text-[12.5px] font-semibold text-fg">Catatan</p>
      <ul class="flex flex-col gap-1.5">${[['Paralel antar fungsi', 'review antar fungsi dilakukan bersamaan'], ['Serial', 'dalam satu fungsi (lebih dari satu reviewer) bergantian sesuai urutan'],
        ['Paralel · salah satu cukup', 'Procurement (finalisasi 1 dan 2) diterima semua anggota, selesai saat satu orang approve']]
        .map(([b, t]) => `<li class="flex items-start gap-2">${kitBadge(b, { variant: 'outline' })}<span class="pt-px">${t}</span></li>`).join('')}</ul>
    </section>
    <div class="mt-3">${vstLegend('rkLaVLegendH')}</div>`;
  };
  const logOf = () => creating ? [] : vs().log || [];
  const renderTabs = () => {
    const item = creating ? { status: 'Draft', tanggal: kitIso() } : { ...cur, status: vs().status, done: vs().done };
    const la = lacakApproval(item, team.get(), rkRoles(eks.get()), { paralel: RK_ANY, lanes: RK_GROUPS.filter(g => !rkTables(eks.get()).includes(g)) });
    // two sub tabs; the open one is kept in laTab across re-renders
    const sub = [['Alur Approval', flowHTML(la.steps, eks.get(), item)], ['Detail per Approver', la.html]];
    $('rkP2').innerHTML = `<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3"><div role="tablist" aria-label="Lacak Approval" class="inline-flex gap-1 p-1 rounded-lg bg-raise border border-line">${sub.map(([l], i) => `<button type="button" role="tab" id="rkLa${i}" data-la="${i}" aria-controls="rkLaP${i}" aria-selected="${i === laTab}" tabindex="${i === laTab ? 0 : -1}" class="h-8 px-3.5 rounded-md text-[13px] text-mute hover:text-fg aria-selected:bg-card aria-selected:text-fg aria-selected:font-medium aria-selected:shadow-sm">${l}</button>`).join('')}</div>
      <p class="text-[12.5px] text-mute">Eksepsi Rancangan Kontrak: <span class="font-medium text-fg">${e(eks.get() || '-')}</span></p></div>`
      + sub.map(([, h], i) => `<div role="tabpanel" id="rkLaP${i}" aria-labelledby="rkLa${i}"${i === laTab ? '' : ' hidden'}>${h}</div>`).join('');
    $('rkP3').innerHTML = pratinjauHTML(creating ? {} : { ...cur, status: vs().status }, docs.get());
    $('rkP4').innerHTML = riwayatHTML(logOf());
  };
  // Vendor contents: the existing four tabs are shared by the selected vendor.
  $('rkP3').addEventListener('click', ev => { if (ev.target.closest('[data-rkdoc]')) openDoc(cur); });
  // Lacak Approval sub tabs: click, or arrow keys between the two
  $('rkP2').addEventListener('click', ev => { const b = ev.target.closest('[data-la]'); if (b) { laTab = +b.dataset.la; renderTabs(); $('rkLa' + laTab).focus(); } });
  $('rkP2').addEventListener('keydown', ev => { if (!ev.target.closest('[data-la]') || !['ArrowLeft', 'ArrowRight'].includes(ev.key)) return; laTab = 1 - laTab; renderTabs(); $('rkLa' + laTab).focus(); });
  const PANEL = ['rounded-tr-lg', 'rounded-b-lg', 'border', 'border-t-0', 'border-line', 'bg-card', 'p-3'];
  let vendorMode = false;
  const tabs = kitTabs($('rkVendorPanel'), { onChange: t => { if (!team) return; $('rkAdd').classList.toggle('hidden', t.id !== 'rkT1' || teamLocked()); renderTabs(); $('rkBody').scrollTop = 0; } });
  const showDetail = () => { vendorMode = false; renderVTabs(); $('rkBody').scrollTop = 0; };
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
  // positions from inside the tab's top border. Right of the name: the vendor's progress (check = Signed, clock = running,
  // alert = the role's turn, dashed circle = Draft); the status as text for screen readers and on hover
  const vstIcon = v => { const s = stOf(v); return `<span class="inline-flex" title="${s}">${vstSvg(s)}<span class="sr-only">${s}</span></span>`; };
  // Anggota: what the icons on the vendor tabs mean
  $('rkVLegend').innerHTML = vstLegend('rkVLegendH');
  const renderVTabs = () => {
    if (!vendors.includes(vSel)) { vSel = vendors[0] || null; mountTeam(vSel?.team || []); } // the picked vendor was deleted
    if (!creating && cur) cur.vendor = vSel || undefined;
    if (!vSel) vendorMode = false;
    $('rkVRow').classList.toggle('hidden', creating);
    PANEL.forEach(c => $('rkBody').classList.toggle(c, !creating));
    $('rkP0').hidden = vendorMode;
    $('rkVendorPanel').hidden = !vendorMode;
    const box = $('rkVTabs');
    box.innerHTML = [null, ...vendors].map((v, j) => {
      const i = j - 1, selected = v ? vendorMode && v === vSel : !vendorMode;
      const id = v ? `rkVendorT${i}` : 'rkT0';
      if (selected && v) $('rkVendorPanel').setAttribute('aria-labelledby', id);
      return `<button type="button" role="tab" id="${id}" data-vt="${i}" aria-controls="${v ? 'rkVendorPanel' : 'rkP0'}" aria-selected="${selected}" tabindex="${selected ? 0 : -1}" class="group relative shrink-0 aria-selected:-mb-px h-10 px-3 border-t border-line bg-raise text-[13px] text-mute whitespace-nowrap hover:text-fg aria-selected:bg-card aria-selected:text-fg aria-selected:font-medium aria-selected:z-[2]">
        <svg viewBox="0 0 18 40" aria-hidden="true" class="absolute -top-px right-full -mr-px w-[18px] h-10 overflow-visible"><path d="M18 0H16Q12.4 0 11.4 4L1.4 40H18Z" class="fill-raise group-aria-selected:fill-card"/><path d="M18 .5H16Q12.4 .5 11.4 4L1.4 40" fill="none" class="stroke-line"/></svg>
        <svg viewBox="0 0 18 40" aria-hidden="true" class="absolute -top-px left-full -ml-px w-[18px] h-10 overflow-visible"><path d="M0 0H2Q5.6 0 6.6 4L16.6 40H0Z" class="fill-raise group-aria-selected:fill-card"/><path d="M0 .5H2Q5.6 .5 6.6 4L16.6 40" fill="none" class="stroke-line"/></svg>
        <span class="relative inline-flex items-center gap-2">${v ? e(v.nama) : 'Detail Kontrak'}${v?.status ? vstIcon(v) : ''}</span></button>`;
    }).join('');
  };
  // picking a vendor: its team (Grup / Anggota) is shown; the team on screen is kept with the vendor it belongs to
  const pickVendor = v => { if (vSel && team && v !== vSel) vSel.team = members(); vSel = v; mountTeam(v?.team || []); renderVTabs(); renderTabs(); };
  const selectFolder = i => {
    if (i < 0) showDetail();
    else { vendorMode = true; pickVendor(vendors[i]); tabs.show(0); paint(); }
    $('rkVTabs').querySelector(`[data-vt="${i}"]`)?.focus();
  };
  $('rkVTabs').addEventListener('click', ev => { const b = ev.target.closest('[data-vt]'); if (b) selectFolder(+b.dataset.vt); });
  $('rkVTabs').addEventListener('keydown', ev => {
    const b = ev.target.closest('[data-vt]'); if (!b) return;
    const i = +b.dataset.vt + 1, n = vendors.length + 1;
    const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[ev.key];
    if (next == null) return;
    ev.preventDefault(); selectFolder(next - 1);
  });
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
    vendors.push({ ...v, team: [], status: 'Draft', log: [{ ...who(CURRENT_USER.name), status: ['Dibuat', 'gray'], at: new Date(), ket: `${v.nama} ditambahkan ke rancangan kontrak.` }] }); touch(); renderVend(); vD.close();
    kitToast(`${v.nama} ditambahkan ke Daftar Vendor`);
  });
  $('rkVendAdd').addEventListener('click', () => {
    vDlg.querySelector('form').reset(); vNo.dispatchEvent(new Event('input')); vErr.classList.add('hidden');
    vD.open(); vNo.blur(); // showModal focuses the search field, which would open its list at once
  });
  const get = () => ({ vendors: [...vendors], jenis: jenis.get()[0] || '', judul: $('rkJudul').value.trim(), nomor: $('rkNomor').value.trim(), eksepsi: eks.get(), pejabat: pj.value.trim(), jabatanPj: $('rkJabPj').value, ket: $('rkKet').value.trim(), docs: docs.get() });
  // Anggota tables for the Eksepsi in the form; built again (members kept) when Eksepsi changes
  const members = () => team.get().filter(m => !m.vendor);
  // Procurement (review ulang) always holds the people of Procurement (awal): when Procurement changes, the table is built again
  const mirrorReview = ms => ms.map(m => { const roles = m.roles.filter(r => r !== RK_REVIEW); if (!m.roles.includes('PROCUREMENT')) return { ...m, roles };
    return { ...m, roles: [...roles, RK_REVIEW], pos: { ...m.pos, [RK_REVIEW]: m.pos?.PROCUREMENT } }; });
  const mountTeam = ms => { const ex = eks.get(), fixed = mirrorReview(ms.filter(m => !m.vendor)); team = teamProyek($('rkTeam'), [...fixed, ...vRows(vSel)], { roles: rkRoles(ex), locked: vs()?.status === 'Signed', groups: RK_GROUPS, hideEmpty: RK_GROUPS.filter(g => !rkTables(ex).includes(g)), onChange: () => {
    touch(); const ms2 = members(), fixed2 = mirrorReview(ms2); if (JSON.stringify(fixed2) !== JSON.stringify(ms2)) { mountTeam(fixed2); } if (vSel) vSel.team = members(); renderTabs(); } }); };
  const fill = r => {
    $('rkRef').textContent = r.ref || 'Terbit setelah disimpan';
    jenis.set(r.jenis ? [r.jenis] : []); $('rkJudul').value = r.judul || ''; $('rkNomor').value = r.nomor || ''; eks.set(r.eksepsi || '');
    pj.value = r.pejabat || ''; $('rkJabPj').value = r.jabatanPj || ''; $('rkKet').value = r.ket || ''; docs.clear(); docs.set(r.docs || []); vendors = [...vOf(r)];
    vSel = null; pickVendor(vendors.find(v => stOf(v) === 'Waiting Approval') || vendors[0] || null); // the vendor at the role's stage; else the first vendor
    ['rkJenis', 'rkJudul'].forEach(id => showErr(id, false)); showErr('rkEks', false, $('rkEks'));
    dirty = false; saveBtns();
  };
  const validate = () => { const R = KIT_ENFORCE_REQUIRED; return [showErr('rkJenis', R && !jenis.get().length), showErr('rkJudul', R && !$('rkJudul').value.trim()), showErr('rkEks', R && !eks.get(), $('rkEks'))].some(Boolean); };

  const shown = () => {
    const s = q.value.trim().toLowerCase(), st = status.get();
    return rows.filter(r => listed(r) && inPer(r.tanggal) && (!st.length || st.includes(stOf(r))) && (!s || [r.judul, r.nomor, r.jenis, r.konseptor, stOf(r)].some(v => v.toLowerCase().includes(s))));
  };
  const card = r => `<button type="button" data-i="${rows.indexOf(r)}" aria-current="${r === cur}" class="w-full flex flex-col p-3 rounded-lg border border-line bg-card text-left hover:bg-hover aria-[current=true]:border-accent/40 aria-[current=true]:bg-accent/10">
      <span class="flex items-baseline justify-between gap-2"><span class="font-medium truncate">${e(r.judul)}</span><span class="shrink-0 text-[12px] text-mute tabular-nums">${kitDmy(r.tanggal)}</span></span>
      <span class="block mt-0.5 text-[12.5px] text-soft truncate">${e(r.nomor || 'Nomor belum ada')} · ${e(r.konseptor)}</span>
      ${vOf(r).length ? `<span class="flex flex-wrap gap-1.5 mt-2">${vOf(r).map(v => vBadge(v, r)).join('')}</span>` : ''}
      <span class="flex flex-wrap gap-1.5 mt-2">${kitBadge(stOf(r), { color: STATUS_COLOR[stOf(r)] })}</span>
    </button>`;
  // relative: keeps the sr-only status inside the scrolling list (else it stretches the page)
  // a vendor of the card's contract: outline badge (kit outline look) with the same status icon as its vendor tab; status from the
  // contract's saved route, so it also holds for contracts not open
  const vBadge = (v, r) => { const st = myTurn(v, r) ? 'Waiting Approval' : v.status;
    return `<span class="relative inline-flex items-center gap-1.5 max-w-full h-5 pl-2 pr-1 rounded-full border border-line2 text-[12px] font-medium text-soft whitespace-nowrap" title="${e(v.nama)} · ${st}"><span class="truncate">${e(v.nama)}</span>${vstSvg(st, 'w-3.5 h-3.5')}<span class="sr-only">${st}</span></span>`; };
  const renderList = () => {
    const s = shown();
    list.innerHTML = s.length ? s.map(card).join('') : `<p class="px-2.5 py-10 text-center text-mute">${q.value.trim() || status.get().length ? 'Tidak ada rancangan kontrak yang cocok dengan pencarian atau filter.' : 'Belum ada rancangan kontrak.'}</p>`;
    if (q.value.trim()) list.querySelectorAll('[data-i]').forEach(b => kitMark(b, q.value.trim().toLowerCase()));
  };
  // what the header shows and who may edit: role Approver and a submitted contract read only
  // role Approver: Detail Kontrak and Anggota as read-only text (same look as Permintaan Pemilihan for role Approver)
  const roBox = (t, body) => `<section class="rounded-lg border border-line bg-card px-5 py-4"><h4 class="mb-3 text-[14px] font-semibold">${e(t)}</h4>${body}</section>`;
  const dd = (l, v, full) => `<div class="min-w-0${full ? ' sm:col-span-2' : ''}"><dt class="text-[12px] text-mute">${l}</dt><dd class="mt-0.5 font-medium break-words whitespace-pre-line">${v ? e(v) : '<span class="font-normal text-mute">-</span>'}</dd></div>`;
  const detailView = r => roBox('Detail Kontrak', `<dl class="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">${dd('Nomor Referensi', r.ref) + dd('Jenis Kontrak', r.jenis) + dd('Judul Kontrak', r.judul) + dd('Nomor Kontrak', r.nomor)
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
    const ro = viewOnly(), lock = locked(), decide = canDecide(), prog = inProg();
    const proc = !creating && CURRENT_USER.role === 'Procurement' && !['Draft', 'Signed'].includes(vs().status); // role Procurement: Lakukan Approval shown for In Progress and Waiting Approval, enabled only at Waiting Approval
    $('rkFormH').textContent = creating ? 'Rancangan Kontrak Baru' : cur.judul;
    $('rkSub').textContent = creating ? 'Disimpan dengan status Draft' : `${cur.nomor || 'Nomor belum ada'} · ${cur.jenis} · ${cur.konseptor}`;
    renderVend(); $('rkVendAdd').classList.toggle('hidden', lock && !prog); $('rkVendAdd').disabled = prog;
    [form, $('rkTeam'), $('rkVend')].forEach(x => { x.classList.toggle('hidden', ro); });
    // In Progress: every field stays editable, saved with Update Kontrak (vendors stay as submitted)
    [...form.children].forEach(c => { const l = lock && !prog; c.inert = l; c.classList.toggle('kit-lock', l); });
    [[$('rkTeam'), teamLocked()], [$('rkVend'), lock && !prog]].forEach(([x, l]) => { x.inert = l; x.classList.toggle('kit-lock', l); });
    $('rkVendT').inert = prog; // vendors cannot be removed either
    ['rkView', 'rkTeamView'].forEach(id => $(id).classList.toggle('hidden', !ro));
    $('rkView').innerHTML = ro ? detailView(cur) : '';
    if (ro) vendorKit($('rkVendRO'), false).setRows([...vOf(cur)]);
    $('rkTeamView').innerHTML = ro ? teamView(team.get()) : '';
    renderTabs();
    $('rkActs').classList.toggle('hidden', lock && !decide && !prog && !proc);
    $('rkUpdate').classList.toggle('hidden', !prog);
    ['rkSubmit', 'rkDraft2'].forEach(id => $(id).classList.toggle('hidden', lock)); // after Submit: no Save as Draft, no Tambah Vendor
    $('rkAdd').classList.toggle('hidden', teamLocked() || $('rkT1').getAttribute('aria-selected') !== 'true');
    $('rkDoApv').classList.toggle('hidden', !decide && !proc);
    $('rkDoApv').disabled = !decide; $('rkDoApv').title = decide ? '' : `Tersedia saat status Waiting Approval (sekarang ${stOf(vs())})`;
    $('rkNew').classList.toggle('hidden', ro || creating);
    $('rkBack').classList.toggle('hidden', !creating);
    $('rkDraft').classList.toggle('hidden', !creating);
    $('rkHead').classList.toggle('hidden', creating); // the header box is for an existing contract only
  };
  const discardOk = async () => !dirty || kitConfirm({ tone: 'warning', title: 'Buang perubahan?', desc: creating ? 'Rancangan kontrak baru belum disimpan.' : `Perubahan pada ${cur.judul} belum disimpan.`, ok: 'Discard' });
  const open = r => { cur = r; creating = false; kitSaved(); vendorMode = false; fill(r); showDetail(); renderList(); paint(); };
  const setCreating = on => {
    creating = on;
    $('rkListBox').classList.toggle('hidden', on);
    $('rkSplit').classList.toggle('lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]', !on);
    $('rkTitle').textContent = on ? 'Buat Rancangan Kontrak' : 'Rancangan Kontrak';
  };
  // keeps the form on the item; a new one joins the top of the list as Draft and opens there
  const store = () => {
    const v = get();
    if (creating) { const r = { ...v, ref: rkRef(rows.length), judul: v.judul || '(Tanpa judul)', status: 'Draft', tanggal: kitIso(), konseptor: CURRENT_USER.name, docId: crypto.randomUUID(), log: [{ ...who(CURRENT_USER.name), status: ['Dibuat', 'gray'], at: new Date(), ket: 'Rancangan kontrak dibuat sebagai draft.' }] }; rows.unshift(r); setCreating(false); open(r); }
    else { Object.assign(cur, v, { judul: v.judul || cur.judul }); dirty = false; renderList(); paint(); }
  };

  list.addEventListener('click', async ev => { const b = ev.target.closest('[data-i]'); if (!b || rows[+b.dataset.i] === cur || !(await discardOk())) return; open(rows[+b.dataset.i]); });
  q.addEventListener('input', () => { renderList(); });
  $('rkNew').addEventListener('click', async () => { if (!(await discardOk())) return; setCreating(true); kitSaved(undefined, false); vendorMode = false; fill({ team: [] }); showDetail(); paint(); $('rkJenis').focus(); });
  $('rkBack').addEventListener('click', async () => { if (!(await discardOk())) return; setCreating(false); open(cur || rows[0]); });
  const saveDraft = async () => {
    const desc = creating ? 'Kontrak akan menjadi draft dan tersedia di halaman utama Rancangan Kontrak. Pilih kontrak di Daftar Rancangan Kontrak untuk melanjutkan mengisi kontrak.' : `Perubahan pada ${cur.judul} disimpan dan statusnya tetap Draft.`;
    if (!(await kitConfirm({ tone: 'info', title: 'Save as Draft?', desc, ok: 'Save as Draft' }))) return;
    const wasCreating = creating;
    store();
    kitToast(wasCreating ? 'Rancangan kontrak berhasil dibuat sebagai Draft.' : 'Draft rancangan kontrak berhasil disimpan.');
  };
  ['rkDraft', 'rkDraft2'].forEach(id => $(id).addEventListener('click', saveDraft));
  $('rkSubmit').addEventListener('click', async () => {
    if (validate()) { showDetail(); form.querySelector('[aria-invalid=true]')?.focus(); kitToast('Lengkapi field wajib', 'error'); return; }
    if (!(await kitConfirm({ tone: 'info', title: 'Submit rancangan kontrak?', desc: `${get().judul || 'Rancangan kontrak ini'} akan dikirim untuk direview dan statusnya menjadi In Progress. Setelah disubmit, Save as Draft tidak tersedia lagi dan vendor tidak bisa ditambah.`, ok: 'Submit Kontrak' }))) return;
    store();
    // every vendor still in Draft (new, or returned by a Reject) goes for review; vendors already further keep their progress
    const sent = { ...who(CURRENT_USER.name), status: ['Diajukan', 'blue'], at: new Date(), ket: 'Rancangan kontrak diajukan untuk direview.' };
    if (cur.vendors?.length) { cur.vendors.filter(v => v.status === 'Draft').forEach(v => { v.status = 'In Progress'; v.done = 0; v.log.push({ ...sent }); }); sync(cur); } // starts at Procurement (urutan pertama)
    else { cur.status = 'In Progress'; cur.done = 0; cur.log.push(sent); }
    renderList(); paint();
    kitToast('Rancangan kontrak berhasil disubmit');
  });
  $('rkUpdate').addEventListener('click', async () => {
    if (validate()) { showDetail(); form.querySelector('[aria-invalid=true]')?.focus(); kitToast('Lengkapi field wajib', 'error'); return; }
    if (!(await kitConfirm({ tone: 'info', title: 'Update kontrak?', desc: `Perubahan pada ${get().judul || cur.judul} akan disimpan. Status tetap In Progress.`, ok: 'Update Kontrak' }))) return;
    const upd = { ...who(CURRENT_USER.name), status: ['Diperbarui', 'blue'], at: new Date(), ket: 'Rancangan kontrak diperbarui.' };
    (cur.vendors?.length ? cur.vendors.map(v => v.log) : [cur.log]).forEach(l => l.push({ ...upd })); // the form belongs to every vendor
    store(); kitToast('Kontrak berhasil diupdate');
  });
  // Approve / Reject by the role whose stage it is (Flow Eksepsi): catatan and optional lampiran from Review.
  // Approve moves to the next stage, Signed after the last one (Procurement Finalisasi 2). Reject goes back to the stage the flow
  // names (RK_FLOW back: Finalisasi 1 / Vendor Finalisasi), anywhere else back to Draft (Konseptor)
  const decide = (status, msg, badge, ket, d) => {
    const v = vs(), la = routeOf(v), now = la.steps.find(s => s.state === 'now'), i = now?.stage ?? 0; // the open vendor; the contract follows its vendors
    v.log.push({ ...actor(), status: badge, at: new Date(), ket: d.catatan || ket, file: d.lampiran.map(f => f.name).join(', ') });
    const back = status === 'Draft' && RK_FLOW(eks.get()).find(f => f.groups.includes(now?.role))?.back, to = back ? la.steps.find(s => s.role === back.toUpperCase())?.stage : undefined;
    if (status === 'Signed' && i + 1 < la.stages) { v.done = i + 1; msg = 'Disetujui, lanjut ke tahap berikutnya'; }
    else if (to !== undefined) { v.done = to; msg = `Ditolak, kembali ke ${back}`; }
    else { v.status = status; v.done = undefined; }
    v.turn = false; sync(cur); kitToast(v === cur ? msg : `${msg} untuk ${v.nama}`);
    if (cur.status === 'Draft') open(shown()[0]); else { renderList(); paint(); } // a returned contract leaves the Approver's list
  };
  // Lakukan Approval: popup with the documents to approve (cards, room for more than one), then Approve / Reject the contract
  // shortcut: only Rancangan Kontrak Awal needs approval now; add rows to APV_DOCS when other documents join the flow
  const APV_DOCS = [['Rancangan Kontrak Awal', 'Dokumen hasil rancangan awal dari kontrak', r => openDoc(r, reviewAside)]];
  document.body.insertAdjacentHTML('beforeend', `<dialog id="rkADlg" aria-labelledby="rkADlgH" class="w-[calc(100vw-24px)] max-w-[960px] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
    <div class="flex flex-col">
      <div class="flex items-start justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <div class="min-w-0"><h3 id="rkADlgH" class="text-[15px] font-medium">Lakukan Approval</h3><p id="rkADlgS" class="mt-0.5 text-[12.5px] text-mute truncate"></p></div>
        <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 shrink-0 rounded-lg text-mute hover:bg-hover hover:text-fg">${icon('M18 6 6 18M6 6l12 12')}</button>
      </div>
      <div class="px-5 py-4"><p class="mb-3 text-[12.5px] text-soft">Periksa dokumen berikut sebelum memberikan keputusan.</p><ul id="rkADocs" class="grid gap-2.5"></ul></div>
      <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line">
        <button type="button" data-close class="h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover">Cancel</button>
      </div>
    </div>
  </dialog>`);
  const aDlg = $('rkADlg'), aD = kitDialog(aDlg);
  // View Document from Lakukan Approval: panel on the right of the preview with Review (decision, note, lampiran on Reject) and History (cur.log)
  const RV = [['approve', 'Approve', 'Setujui rancangan kontrak', 'text-emerald-600', 'has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-500/10', 'M20 6 9 17l-5-5'],
    ['reject', 'Reject', 'Kembalikan ke Konseptor', 'text-red-500', 'has-[:checked]:border-red-500 has-[:checked]:bg-red-500/10', 'M18 6 6 18M6 6l12 12']];
  const historyHTML = log => log.length ? `<ol class="space-y-2.5">${[...log].sort((a, b) => b.at - a.at).map(x => `<li class="p-3 rounded-lg border border-line">
      <div class="flex items-start justify-between gap-2"><span class="min-w-0"><span class="block font-medium truncate">${e(x.nama)}</span><span class="block text-[12px] text-mute truncate">${e(x.jabatan)}</span></span>${kitBadge(x.status[0], { color: x.status[1] })}</div>
      ${x.ket ? `<p class="mt-1.5 text-[12.5px] text-soft">${e(x.ket)}</p>` : ''}${x.file ? `<p class="mt-1 text-[12px] text-mute break-words">Lampiran: ${e(x.file)}</p>` : ''}
      <p class="mt-1 text-[12px] text-mute tabular-nums">${when(x.at)}</p></li>`).join('')}</ol>` : none('Belum ada aktivitas.');
  const reviewAside = el => {
    el.innerHTML = `<div role="tablist" aria-label="Review dokumen" class="flex gap-1 px-4 pt-2 border-b border-line">${['Review', 'History'].map((l, i) => `<button type="button" role="tab" id="rkRvT${i}" aria-controls="rkRvP${i}" class="h-10 px-3 -mb-px border-b-2 border-transparent text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}</button>`).join('')}</div>
      <form id="rkRvP0" role="tabpanel" aria-labelledby="rkRvT0" novalidate class="flex-1 min-h-0 flex flex-col [&[hidden]]:hidden">
        <div class="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          <fieldset><legend class="mb-1.5 text-[12.5px]">Keputusan<span class="text-red-500" aria-hidden="true"> *</span></legend>
            <div class="flex flex-col gap-2">${RV.map(([v, l, d, c, on, ic]) => `<label class="flex flex-col gap-1 p-3 rounded-lg border border-line bg-field cursor-pointer hover:bg-hover has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/40 ${on}">
              <input type="radio" name="rkRv" value="${v}" class="sr-only"><span class="flex items-center gap-1.5 font-medium ${c}">${icon(ic)}${l}</span><span class="text-[12px] text-mute">${d}</span></label>`).join('')}</div></fieldset>
          <div><label for="rkRvNote" class="block mb-1.5 text-[12.5px]">Catatan<span class="text-red-500" aria-hidden="true"> *</span></label>
            <textarea id="rkRvNote" rows="4" required placeholder="Tulis catatan" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea></div>
          <div id="rkRvUpload"><p class="mb-1.5 text-[12.5px]">Lampiran</p><div id="rkRvUp"></div></div>
        </div>
        <div class="px-4 py-3 border-t border-line"><button type="submit" disabled class="${btn1} w-full justify-center disabled:opacity-40 disabled:pointer-events-none">Submit</button></div>
      </form>
      <div id="rkRvP1" role="tabpanel" aria-labelledby="rkRvT1" class="flex-1 min-h-0 overflow-y-auto p-4">${historyHTML(logOf())}</div>`;
    kitTabs(el);
    const f = $('rkRvP0'), note = $('rkRvNote'), btn = f.querySelector('[type=submit]');
    const up = kitUpload($('rkRvUp'), { accept: '.pdf,.docx,.xlsx,.jpg,.jpeg,.png', maxMB: 10, multiple: true });
    const pick = () => f.querySelector('[name=rkRv]:checked')?.value;
    const check = () => { $('rkRvUpload').hidden = pick() !== 'reject'; btn.disabled = !pick() || !note.value.trim(); };
    check();
    f.addEventListener('input', check); f.addEventListener('change', check);
    f.addEventListener('submit', async ev => {
      ev.preventDefault(); check(); if (btn.disabled) return;
      const ok = pick() === 'approve', d = { catatan: note.value.trim(), lampiran: ok ? [] : up.get() };
      const la = routeOf(vs()), now = la.steps.find(s => s.state === 'now'), nxt = la.steps.find(s => s.stage === (now?.stage ?? 0) + 1);
      const back = RK_FLOW(eks.get()).find(f => f.groups.includes(now?.role))?.back; // what happens next, per the flow
      const then = ok ? (nxt ? `akan disetujui dan lanjut ke tahap ${nxt.label}.` : 'akan disetujui dan statusnya menjadi Signed.') : back ? `akan ditolak dan kembali ke tahap ${back}.` : 'dikembalikan ke Konseptor dengan status Draft.';
      if (!(await kitConfirm({ tone: ok ? 'info' : 'warning', title: ok ? 'Approve rancangan kontrak?' : 'Reject rancangan kontrak?', desc: `${cur.judul}${vSel ? ` untuk ${vSel.nama}` : ''} ${then}`, ok: ok ? 'Approve' : 'Reject' }))) return;
      $('kitPrev').close(); aD.close();
      if (ok) decide('Signed', 'Rancangan kontrak disetujui', ['Disetujui', 'green'], 'Rancangan kontrak disetujui.', d);
      else decide('Draft', 'Rancangan kontrak ditolak', ['Ditolak', 'red'], 'Rancangan kontrak ditolak.', d);
    });
  };
  $('rkDoApv').addEventListener('click', () => {
    $('rkADlgS').textContent = [cur.judul, vSel?.nama, cur.ref || cur.nomor].filter(Boolean).join(' · ');
    $('rkADocs').innerHTML = APV_DOCS.map(([t, desc], i) => `<li class="flex items-center gap-3 p-3 rounded-lg border border-line bg-raise/40">
        <span class="grid place-items-center w-10 h-10 shrink-0 rounded-lg bg-accent/10 text-accent">${icon('M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v4a2 2 0 0 0 2 2h4M10 13h4M10 17h4')}</span>
        <span class="min-w-0 flex-1"><span class="block font-medium truncate">${e(t)}</span><span class="block text-[12px] text-mute truncate">${e(desc)}</span>
          <span class="block text-[12px] text-mute truncate">${e(cur.nomor || 'Nomor belum ada')} · ID ${e(cur.docId || '-')}</span></span>
        ${kitViewDocBtn({ attrs: `data-apvdoc="${i}"` })}</li>`).join('');
    aD.open();
  });
  aDlg.addEventListener('click', async ev => {
    const v = ev.target.closest('[data-apvdoc]'); if (v) APV_DOCS[v.dataset.apvdoc][2](cur);
  });
  addEventListener('rolechange', () => { status.options(stOpts()); if (viewOnly() && (creating || !cur || !listed(cur))) { setCreating(false); open(shown()[0]); } else if (!creating && cur) open(cur); else { renderList(); paint(); } }); // open(cur): the vendor tabs follow the role (role Vendor: its own vendor only)
  open(shown()[0] || rows[0]);
})();
