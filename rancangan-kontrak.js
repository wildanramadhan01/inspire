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
    { nama: 'PT Perusahaan Menengah Hampir Besar', no: 'R2106250003', npwp: '987654321234567', email: 'maruup09@outlook.com' },
    { nama: 'PT Sinar Teknik Nusantara', no: 'R2106250011', npwp: '012345678901234', email: 'admin@sinarteknik.co.id' },
    { nama: 'CV Waingapu Mandiri', no: 'R2106250027', npwp: '765432109876543', email: 'cvwaingapu@gmail.com' },
  ];
  const STATUS_COLOR = { Draft: 'warning', 'In Progress': 'info', Signed: 'success' };
  // Anggota: one table per review group; a group picked in Tambah Anggota that is not listed here gets its table while it has members
  const RK_TABLES = ['PROCUREMENT', 'FINANCE', 'HSSE', 'PROCUREMENT (FINALISASI 1)', 'VENDOR (FINALISASI)', 'PROCUREMENT (FINALISASI 2)'];
  const RK_GROUPS = ['FPP', 'PROCUREMENT', 'FINANCE', 'LEGAL', 'HSSE', 'INSURANCE', 'PGS - HOLDING', 'TAX ADVISORY', 'DATA PROTECTION', 'GUEST'];
  const RK_ROLES = [...RK_TABLES, ...RK_GROUPS.filter(g => !RK_TABLES.includes(g))];
  // shortcut: the same sample reviewers on every contract until the kontrak API
  const rkTeam = () => [['Muhammad Amar', 'PROCUREMENT'], ['Ichwan Prasetya Adrianto', 'PROCUREMENT'], ['Andrianti Pramudia Dewi', 'FINANCE'], ['Endah Rini Mayasari', 'HSSE']]
    .map(([nama, g]) => ({ ...PEKERJA.find(p => p.nama === nama), roles: [g] }));
  const PJ_LABEL = p => `${p.no} - ${p.nama} (${p.jabatan})`;
  // shortcut: sample contracts built from rkRows (data.js); replace with the kontrak API
  const rows = rkRows.map((r, i) => {
    const pj = PEKERJA[(i % 2) + 4];
    return { judul: r.nama.replace(/^Pengadaan /, 'Kontrak '), nomor: r.status === 'Draft' ? '' : `${String(4100 + i * 7).padStart(6, '0')}-PK/PNG320000/2025`, jenis: JENIS[i % JENIS.length],
      eksepsi: EKSEPSI[i % 2], pejabat: PJ_LABEL(pj), jabatanPj: pj.jabatan, ket: '', docs: [], status: r.status, tanggal: r.tanggal, konseptor: r.konseptor, team: rkTeam(), vendor: VENDORS[i % VENDORS.length], docId: crypto.randomUUID() };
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
    <button id="rkNew" type="button" class="${btn1}">${icon('M12 5v14M5 12h14')}Buat Rancangan Kontrak</button>
    <button id="rkBack" type="button" class="${btn2} hidden">${icon('M19 12H5M12 19l-7-7 7-7')}Back</button>
  </div>
  <div id="rkSplit" class="grid gap-4 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)] lg:h-[calc(100vh-140px)]">
    <section id="rkListBox" class="flex flex-col min-h-0 min-w-0 rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="rkH">
      <h2 id="rkH" class="px-2.5 pt-1.5 pb-2 text-[14px] font-medium">Daftar Rancangan Kontrak</h2>
      <div class="flex gap-2 px-1 pb-2">
        <label class="flex flex-1 min-w-0 items-center gap-2.5 h-9 px-3 rounded-lg border border-line bg-field text-mute focus-within:border-line3">${icon('M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3')}<input id="rkQ" type="search" placeholder="Cari" aria-label="Cari rancangan kontrak" class="w-full bg-transparent outline-none text-fg placeholder:text-mute"></label>
        <button id="rkStatus" type="button" data-placeholder="Semua status" class="ddb !min-w-0 w-[8.5rem]" aria-label="Filter status"></button>
      </div>
      <div id="rkList" class="flex-1 min-h-0 max-h-[60vh] lg:max-h-none overflow-y-auto space-y-1.5 p-px" aria-label="Daftar rancangan kontrak"></div>
    </section>
    <section class="flex flex-col gap-3 min-h-0 min-w-0" aria-labelledby="rkFormH">
      <!-- the selected contract (or "Rancangan Kontrak Baru"), actions on the right -->
      <div id="rkHead" class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-lg border border-line bg-card">
        <div class="min-w-[12rem] flex-1"><h2 id="rkFormH" class="text-[15px] font-medium truncate"></h2><p id="rkSub" class="mt-0.5 text-[12.5px] text-mute truncate"></p></div>
        <div id="rkActs" class="flex flex-wrap items-center gap-2">
          <button id="rkReject" type="button" class="hidden inline-flex items-center gap-1.5 h-9 px-4 shrink-0 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700">${icon('M18 6 6 18M6 6l12 12')}Reject</button>
          <button id="rkApprove" type="button" class="hidden inline-flex items-center gap-1.5 h-9 px-4 shrink-0 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700">${icon('M20 6 9 17l-5-5')}Approve</button>
          <button id="rkAdd" type="button" class="${btn2} hidden">${icon('M12 5v14M5 12h14')}Tambah Anggota</button>
          <button id="rkSave" type="button" class="${btn2}">${icon('M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7')}Save as Draft</button>
          <button id="rkSubmit" type="button" class="${btn1} disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed">${icon('M22 2 11 13M22 2l-7 20-4-9-9-4z')}Submit</button>
        </div>
      </div>
      <div id="rkTabs" class="flex flex-col flex-1 min-h-0">
        <div role="tablist" aria-label="Rancangan Kontrak" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
          ${TABS.map((l, i) => `<button type="button" role="tab" id="rkT${i}" aria-controls="rkP${i}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}</button>`).join('')}
        </div>
      <div id="rkBody" class="flex-1 min-h-0 overflow-y-auto">
      <div role="tabpanel" id="rkP0" aria-labelledby="rkT0" tabindex="0">
      <form id="rkForm" novalidate class="rounded-lg border border-line bg-card px-5 py-4 grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <div class="min-w-0">${lab('Jenis Kontrak', 'rkJenis', 1)}<button id="rkJenis" type="button" data-placeholder="Pilih jenis kontrak" class="ddb w-full !h-9 !rounded-lg"></button>${err('rkJenis', 'Pilih jenis kontrak.')}</div>
        <div class="min-w-0">${lab('Judul Kontrak', 'rkJudul', 1)}<input id="rkJudul" placeholder="Judul kontrak" aria-describedby="rkJudulErr" class="${input}">${err('rkJudul', 'Isi judul kontrak.')}</div>
        <div class="min-w-0">${lab('Nomor Kontrak', 'rkNomor')}<input id="rkNomor" placeholder="Nomor kontrak" class="${input}"></div>
        <div class="min-w-0"><span id="rkEksL" class="block mb-1.5 text-[12.5px] text-fg">Eksepsi Rancangan Kontrak${req}</span>
          <div id="rkEks" role="radiogroup" aria-labelledby="rkEksL" class="flex flex-wrap gap-2">${EKSEPSI.map(v => `<label class="rbc"><input type="radio" class="rb" name="rkEks" value="${v}"><span>${v}</span></label>`).join('')}</div>${err('rkEks', 'Pilih eksepsi rancangan kontrak.')}</div>
        <div class="min-w-0">${lab('Pejabat Berwenang', 'rkPj')}
          <div class="relative"><input id="rkPj" role="combobox" aria-expanded="false" aria-controls="rkPjList" aria-autocomplete="list" autocomplete="off" placeholder="Filter: Nopek/Nama" class="${input} !pl-9 pr-8">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-mute pointer-events-none">${icon('M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3')}</span>
            <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-mute pointer-events-none">${icon('m7 15 5 5 5-5M7 9l5-5 5 5')}</span>
            <div id="rkPjList" role="listbox" class="hidden absolute z-30 left-0 right-0 top-full mt-1 max-h-64 overflow-y-auto p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]"></div></div></div>
        <div class="min-w-0">${lab('Jabatan Pejabat Berwenang', 'rkJabPj')}<input id="rkJabPj" readonly placeholder="Terisi otomatis dari Pejabat Berwenang" class="${input}"></div>
        <div class="min-w-0 sm:col-span-2">${lab('Keterangan', 'rkKet')}<textarea id="rkKet" rows="3" placeholder="Keterangan" class="${input} !h-auto py-2 resize-y"></textarea></div>
        <div class="min-w-0 sm:col-span-2"><span class="block mb-1.5 text-[12.5px] text-fg">Dokumen Pendukung</span><div id="rkDocs"></div></div>
      </form>
      <!-- role View: the same fields as read-only text -->
      <div id="rkView" class="hidden space-y-3"></div>
      </div>
      <div role="tabpanel" id="rkP1" aria-labelledby="rkT1" tabindex="0" hidden><div id="rkTeam"></div><div id="rkTeamView" class="hidden"></div></div>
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
  const viewOnly = () => CURRENT_USER.role === 'View';
  // read only: role View, or a contract already submitted (not Draft); Reject / Approve show for role View, same as Permintaan Pemilihan
  const locked = () => viewOnly() || (!creating && cur.status !== 'Draft');
  const canDecide = () => viewOnly() && !creating;
  const status = kitDropdown($('rkStatus'), Object.keys(STATUS_COLOR).map(s => [s, s]), { multi: true, onChange: () => renderList() });
  const showErr = (id, on, el = $(id)) => { $(id + 'Err').classList.toggle('hidden', !on); el.classList.toggle('!border-red-500', on); el.setAttribute('aria-invalid', on); return on; };
  const touch = () => { dirty = true; };
  const jenis = kitDropdown($('rkJenis'), JENIS.map(j => [j, j]), { onChange: () => { touch(); showErr('rkJenis', false); } });
  const docs = kitUpload($('rkDocs'), { accept: '.pdf,.docx,.xlsx,.jpg,.png', maxMB: 10, multiple: true, onChange: () => { touch(); if (team) renderTabs(); } });
  const eks = { get: () => form.querySelector('[name=rkEks]:checked')?.value || '', set: v => form.querySelectorAll('[name=rkEks]').forEach(r => { r.checked = r.value === v; }) };
  // Pejabat Berwenang: "nopek - Nama (Jabatan)", searchable; the jabatan field follows the pick
  suggest(pj, $('rkPjList'), PEKERJA.map(PJ_LABEL), { html: o => { const p = PEKERJA.find(x => PJ_LABEL(x) === o); return `<span data-t class="min-w-0"><b class="font-semibold text-fg">${e(p.no)}</b> - ${e(p.nama)} <span class="text-mute">(${e(p.jabatan)})</span></span>`; } });
  pj.addEventListener('input', () => { $('rkJabPj').value = PEKERJA.find(x => PJ_LABEL(x) === pj.value)?.jabatan || ''; });
  form.addEventListener('input', ev => { touch(); if (ev.target.id === 'rkJudul') showErr('rkJudul', false); });
  form.addEventListener('change', ev => { if (ev.target.name === 'rkEks') { touch(); showErr('rkEks', false, $('rkEks')); } });

  const p2 = x => String(x).padStart(2, '0'), when = d => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  const btnS = 'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-line bg-field text-soft text-[12.5px] hover:bg-hover';
  const urls = new WeakMap(), urlOf = f => { if (!urls.has(f)) urls.set(f, URL.createObjectURL(f)); return urls.get(f); };
  const btnV = (href, label, aria) => `<a href="${href}" target="_blank" rel="noopener" class="${btnS}" aria-label="${e(aria)}">${icon('M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z')}${e(label)}</a>`;
  const btnD = (href, name, label) => `<a href="${href}" download="${e(name)}" class="${btnS}${label ? '' : ' !px-2'}" aria-label="Download ${e(name)}" title="Download">${icon('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3')}${label ? e(label) : ''}</a>`;
  const none = t => `<p class="text-[12.5px] text-mute">${t}</p>`;
  const fileRow = (name, meta, href) => `<li class="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
      <span class="min-w-0 flex-1"><span class="block truncate font-medium" title="${e(name)}">${e(name)}</span><span class="block text-[12px] text-mute">${meta}</span></span>
      ${btnV(href, 'View', 'View document ' + name)}${btnD(href, name)}</li>`;
  // shortcut: generated documents are a small HTML page made in the browser; the real files come with the kontrak API
  const gen = new Map(), genUrl = (r, t) => { const k = r.docId + t; if (!gen.has(k)) gen.set(k, URL.createObjectURL(new Blob([`<!doctype html><meta charset="utf-8"><title>${e(t)}</title><body style="font:14px system-ui;max-width:640px;margin:40px auto"><h1 style="font-size:20px">${e(t)}</h1><p>${e(r.judul)}<br>${e(r.nomor || '-')}<br>${e(r.jenis)}<br>${e(r.vendor?.nama || '-')}</p><p style="color:#888">Dokumen contoh.</p></body>`], { type: 'text/html' }))); return gen.get(k); };
  const genDoc = (r, t) => `<ul>${fileRow(`${t} - ${r.nomor || r.judul}.html`, 'Dokumen sistem', genUrl(r, t))}</ul>`;
  // Tampilkan Dokumen: kitPreview with the contract pages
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
        <div class="flex flex-wrap gap-2"><button type="button" data-rkdoc class="${btnS}" aria-haspopup="dialog">${icon('M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z')}Tampilkan Dokumen</button>${btnD(genUrl(r, 'Template ' + r.jenis), `Template ${r.jenis}.html`, 'Download Template')}</div>`],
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
    $('rkP2').innerHTML = infoHTML(item) + lacakApproval(item, team.get(), RK_ROLES).html;
    $('rkP3').innerHTML = pratinjauHTML(creating ? {} : cur, docs.get());
    $('rkP4').innerHTML = riwayatHTML(logOf());
  };
  // tabs: Detail Kontrak, Anggota, Lacak Approval, Pratinjau, Riwayat; Tambah Anggota shows on Anggota only
  $('rkP3').addEventListener('click', ev => { if (ev.target.closest('[data-rkdoc]')) openDoc(cur); });
  const tabs = kitTabs($('rkTabs'), { onChange: t => { $('rkAdd').classList.toggle('hidden', t.id !== 'rkT1' || locked()); if (team) renderTabs(); $('rkBody').scrollTop = 0; } });
  $('rkAdd').addEventListener('click', () => team.add());
  const get = () => ({ jenis: jenis.get()[0] || '', judul: $('rkJudul').value.trim(), nomor: $('rkNomor').value.trim(), eksepsi: eks.get(), pejabat: pj.value.trim(), jabatanPj: $('rkJabPj').value, ket: $('rkKet').value.trim(), docs: docs.get(), team: team.get() });
  const fill = r => {
    jenis.set(r.jenis ? [r.jenis] : []); $('rkJudul').value = r.judul || ''; $('rkNomor').value = r.nomor || ''; eks.set(r.eksepsi || '');
    pj.value = r.pejabat || ''; $('rkJabPj').value = r.jabatanPj || ''; $('rkKet').value = r.ket || ''; docs.clear(); docs.set(r.docs || []);
    team = teamProyek($('rkTeam'), r.team || [], { roles: RK_ROLES, groups: RK_GROUPS, hideEmpty: RK_GROUPS.filter(g => !RK_TABLES.includes(g)), onChange: () => { touch(); renderTabs(); } });
    ['rkJenis', 'rkJudul'].forEach(id => showErr(id, false)); showErr('rkEks', false, $('rkEks'));
    dirty = false;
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
  const renderList = () => {
    const s = shown();
    list.innerHTML = s.length ? s.map(card).join('') : `<p class="px-2.5 py-10 text-center text-mute">${q.value.trim() || status.get().length ? 'Tidak ada rancangan kontrak yang cocok dengan pencarian atau filter.' : 'Belum ada rancangan kontrak.'}</p>`;
    if (q.value.trim()) list.querySelectorAll('[data-i]').forEach(b => kitMark(b, q.value.trim().toLowerCase()));
  };
  // what the header shows and who may edit: role View and a submitted contract read only
  // role View: Detail Kontrak and Anggota as read-only text (same look as Permintaan Pemilihan for role View)
  const roBox = (t, body) => `<section class="rounded-lg border border-line bg-card px-5 py-4"><h4 class="mb-3 text-[14px] font-semibold">${e(t)}</h4>${body}</section>`;
  const dd = (l, v, full) => `<div class="min-w-0${full ? ' sm:col-span-2' : ''}"><dt class="text-[12px] text-mute">${l}</dt><dd class="mt-0.5 font-medium break-words whitespace-pre-line">${v ? e(v) : '<span class="font-normal text-mute">-</span>'}</dd></div>`;
  const detailView = r => roBox('Detail Kontrak', `<dl class="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">${dd('Jenis Kontrak', r.jenis) + dd('Judul Kontrak', r.judul) + dd('Nomor Kontrak', r.nomor)
      + dd('Eksepsi Rancangan Kontrak', r.eksepsi) + dd('Pejabat Berwenang', r.pejabat) + dd('Jabatan Pejabat Berwenang', r.jabatanPj) + dd('Keterangan', r.ket, 1)}</dl>`)
    + roBox('Dokumen Pendukung', (r.docs || []).length ? `<ul>${r.docs.map(f => fileRow(f.name, size(f.size), urlOf(f))).join('')}</ul>` : none('Belum ada dokumen pendukung.'));
  // tables as in Anggota: the fixed RK_TABLES, plus any other group while it has members
  const teamView = ms => `<div class="space-y-3">${RK_ROLES.filter(g => RK_TABLES.includes(g) || ms.some(m => m.roles.includes(g))).map(g => {
    const rs = ms.filter(m => m.roles.includes(g)).sort((a, b) => (a.pos?.[g] ?? 1e9) - (b.pos?.[g] ?? 1e9));
    return roBox(g, rs.length ? `<div class="rounded-lg border border-line scroll-x"><table class="w-full text-[13px]"><thead class="bg-raise/60 text-mute"><tr>${['No', ...TEAM_FIELDS.map(f => f[1])].map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
      <tbody>${rs.map((m, i) => `<tr class="border-t border-line align-top"><td class="py-2 px-3 tabular-nums">${i + 1}</td>${TEAM_FIELDS.map(([k]) => `<td class="py-2 px-3${k === 'nama' ? ' font-medium whitespace-nowrap' : ''}">${e(m[k] || '-')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : none('Belum ada anggota.'));
  }).join('')}</div>`;
  const paint = () => {
    const ro = viewOnly(), lock = locked(), decide = canDecide();
    $('rkFormH').textContent = creating ? 'Rancangan Kontrak Baru' : cur.judul;
    $('rkSub').textContent = creating ? 'Disimpan dengan status Draft' : `${cur.nomor || 'Nomor belum ada'} · ${cur.jenis} · ${cur.status}`;
    [form, $('rkTeam')].forEach(x => { x.inert = lock; x.classList.toggle('opacity-70', lock); x.classList.toggle('hidden', ro); });
    ['rkView', 'rkTeamView'].forEach(id => $(id).classList.toggle('hidden', !ro));
    $('rkView').innerHTML = ro ? detailView(cur) : '';
    $('rkTeamView').innerHTML = ro ? teamView(team.get()) : '';
    renderTabs();
    $('rkActs').classList.toggle('hidden', lock && !decide);
    ['rkSave', 'rkSubmit'].forEach(id => $(id).classList.toggle('hidden', lock));
    $('rkAdd').classList.toggle('hidden', lock || $('rkT1').getAttribute('aria-selected') !== 'true');
    ['rkReject', 'rkApprove'].forEach(id => $(id).classList.toggle('hidden', !decide));
    $('rkNew').classList.toggle('hidden', ro || creating);
    $('rkBack').classList.toggle('hidden', !creating);
  };
  const discardOk = async () => !dirty || kitConfirm({ tone: 'warning', title: 'Buang perubahan?', desc: creating ? 'Rancangan kontrak baru belum disimpan.' : `Perubahan pada ${cur.judul} belum disimpan.`, ok: 'Discard' });
  const open = r => { cur = r; creating = false; fill(r); tabs.show(0); renderList(); paint(); };
  const setCreating = on => {
    creating = on;
    $('rkListBox').classList.toggle('hidden', on);
    $('rkSplit').classList.toggle('lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]', !on);
    $('rkTitle').textContent = on ? 'Buat Rancangan Kontrak' : 'Rancangan Kontrak';
  };
  // keeps the form on the item; a new one joins the top of the list as Draft and opens there
  const store = () => {
    const v = get();
    if (creating) { const r = { ...v, judul: v.judul || '(Tanpa judul)', status: 'Draft', tanggal: kitIso(), konseptor: CURRENT_USER.name, docId: crypto.randomUUID(), log: [{ ...who(CURRENT_USER.name), status: ['Dibuat', 'gray'], at: new Date(), ket: 'Rancangan kontrak dibuat sebagai draft.' }] }; rows.unshift(r); setCreating(false); open(r); }
    else { Object.assign(cur, v, { judul: v.judul || cur.judul }); dirty = false; renderList(); paint(); }
  };

  list.addEventListener('click', async ev => { const b = ev.target.closest('[data-i]'); if (!b || rows[+b.dataset.i] === cur || !(await discardOk())) return; open(rows[+b.dataset.i]); });
  q.addEventListener('input', renderList);
  $('rkNew').addEventListener('click', async () => { if (!(await discardOk())) return; setCreating(true); fill({ team: [] }); tabs.show(0); paint(); $('rkJenis').focus(); });
  $('rkBack').addEventListener('click', async () => { if (!(await discardOk())) return; setCreating(false); open(cur || rows[0]); });
  $('rkSave').addEventListener('click', () => { store(); kitToast('Draft tersimpan'); });
  $('rkSubmit').addEventListener('click', async () => {
    if (validate()) { form.querySelector('[aria-invalid=true]')?.focus(); kitToast('Lengkapi field wajib', 'error'); return; }
    if (!(await kitConfirm({ tone: 'info', title: 'Submit rancangan kontrak?', desc: `${get().judul || 'Rancangan kontrak ini'} akan dikirim untuk direview dan statusnya menjadi In Progress.`, ok: 'Submit' }))) return;
    store(); cur.status = 'In Progress'; cur.log.push({ ...who(CURRENT_USER.name), status: ['Diajukan', 'blue'], at: new Date(), ket: 'Rancangan kontrak diajukan untuk direview.' }); renderList(); paint();
    kitToast('Rancangan kontrak berhasil disubmit');
  });
  // Approve / Reject by role View: catatan and lampiran from kitDecision; Approve signs the contract, Reject returns it to Draft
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
