/* Procurement Plan List › Daftar PPL › Buat PPL: the PPL form in grouped boxes, with Simpan sebagai Draft and Submit at the
   top right. Draft saves without checks (New - Draft); Submit checks required fields, asks to confirm, then the PPL is
   New - Waiting. Saved PPL are passed to the PPL pages through sessionStorage ('pplNew').
   buat-ppl.html?edit=1 is Ubah PPL (action Ubah on a Draft PPL, row in sessionStorage 'pplEdit'): tabs Form PPL
   (filled from the PPL), Riwayat Perubahan Data (field, before, after; added on every save) and Riwayat Persetujuan. A PPL sent
   back by Revise (Approval PPL) stays Revise - Draft (shown in Daftar PPL) until submitted again (Revise - Waiting); changes are stored by PPC ('pplPatch').
   buat-ppl.html?edit=1&withdraw=1 is Form Withdraw (SolDes UCD-PPL-06, action on a Waiting PPL): every field can change
   (Kondisi Revise keeps PPC, Jenis Rencana Pengadaan, Tahun Periode and KBO locked); Re-Submit needs changed data and an Alasan
   Perubahan and keeps it Waiting; Withdraw ends it (or, for a revision request, brings back the Approved version).
   buat-ppl.html?edit=1&revise=1 is Revise on an Approved PPL (UCD-PPL-08): the same locks plus a Justifikasi Revisi box;
   Save as Draft gives Revise - Draft, Submit Revise - Waiting; the Approved version is kept in .approved until approved.
   A new PPL opens with a warning popup and needs the 3 pernyataan ticked before Save as Draft or Submit (BR-12).
   Fields follow the SolDes Data Dictionary (ppl-shared.js). Jenis Rencana Pengadaan comes first, its options follow the masa in
   Master Periode; Tahun Periode, KBO, PIC and organisation are filled by the system (role Pooler picks KBO and PIC). Conditional
   asks Ubah PPL Periodic (pick an Approved PPL of the KBO: it opens as a revision of that PPC) or Tambah PPL Conditional
   (section Justifikasi). Approver Manager / VP/SVP are required by value (master matrix). Fields that do not apply yet are
   shown disabled with a hint, never hidden.
   Load after kit.js, app.js and ppl-shared.js (body data-menu="daftar-ppl.html" data-crumb="Buat PPL"). */
(() => {
  const e = K.esc, $ = id => document.getElementById(id);
  const F = PPL_F, GROUPS = PPL_GROUPS; // fields and boxes: ppl-shared.js
  // Ubah PPL: the row from the list, with what was saved here since (so a reload shows the latest data)
  let EDIT = new URLSearchParams(location.search).has('edit') ? JSON.parse(sessionStorage.pplEdit || 'null') : null;
  if (EDIT) EDIT = { ...EDIT, ...JSON.parse(sessionStorage.pplPatch || '{}')[EDIT.ppc] };
  if (!pplMaker() || (EDIT && (pplReadOnly(EDIT) || EDIT.status === 'Expired'))) return pplDenied();
  const Q = new URLSearchParams(location.search);
  const WD = !!EDIT && Q.has('withdraw'); // Form Withdraw
  const RV = !!EDIT && Q.has('revise'); // Revise on an Approved PPL
  const REVLOCK = !!EDIT && (RV || EDIT.kondisi === 'Revise'), REV_KEYS = ['rencana', 'kondisional', 'refPpc', 'tahun', 'kbo', 'fungsi']; // BR-05
  const JUST = RV || (!!EDIT && !!EDIT.approved && EDIT.status === 'Draft'); // a revision draft: Justifikasi Revisi box
  const STMT_ON = !EDIT || (EDIT.status === 'Draft' && EDIT.kondisi === 'New'); // the 3 pernyataan: a PPL being made
  const STMT = PPL_STMT;
  // the Approved version a revision request goes back to (Batalkan Revisi, Withdraw, Reject)
  const SNAP = RV && !EDIT.approved ? { kondisi: EDIT.kondisi, judul: EDIT.judul, pic: EDIT.pic, pelaksana: EDIT.pelaksana, fungsi: EDIT.fungsi, jenis: EDIT.jenis, rencana: EDIT.rencana, tahun: EDIT.tahun, kbo: EDIT.kbo, approver: EDIT.approver, form: pplFormOf(EDIT) } : EDIT?.approved;
  // Approved Periodic PPL for Ubah PPL Periodic: the sample ones and those made and approved in this session
  const PATCHED = JSON.parse(sessionStorage.pplPatch || '{}');
  const PERIODIC_ALL = [...PPL_PERIODIC, ...JSON.parse(sessionStorage.pplNew || '[]').map(r => ({ ...r, ...PATCHED[r.ppc] }))
    .filter(r => r.status === 'Approved' && r.form?.rencana === 'Periodic').map(r => [r.ppc, r.judul, { tahun: r.form.tahun, kbo: r.form.kbo, fungsi: r.form.fungsi }])];
  const PERIODIC = []; // the dropdown's list: Approved PPL of the form's KBO (refilled in sync)
  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c} shrink-0" aria-hidden="true">${d}</svg>`;
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover';
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute';
  const id = k => 'pp_' + k;
  // label row; a field with a PPL_TIP gets an info icon inline after its text, the tooltip opens on hover or focus
  const label = k => {
    const [l, t, req] = F[k], tag = ['dd', 'multi', 'month', 'date', 'money', 'radio', 'toggle', 'file'].includes(t) ? 'span' : 'label';
    const text = `<${tag} ${tag === 'label' ? `for="${id(k)}" ` : ''}class="text-[12.5px] text-fg">${e(l)}${req || k === 'mgr' || k === 'vp' ? `<span data-req class="text-red-500${req ? '' : ' hidden'}" aria-hidden="true"> *</span>` : ''}</${tag}>`;
    if (!PPL_TIP[k]) return `<div class="mb-1.5">${text}</div>`;
    const tip = `<span class="relative group inline-flex ml-1"><button type="button" class="grid place-items-center w-5 h-5 rounded text-mute hover:text-fg" aria-label="Informasi ${e(l)}" aria-describedby="${id(k)}Tip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg></button><span id="${id(k)}Tip" role="tooltip" class="hidden group-hover:block group-focus-within:block absolute left-0 top-full mt-1.5 z-20 w-64 sm:w-80 kit-tip rounded-lg bg-zinc-900 p-3 text-[12.5px] font-normal leading-5 text-white/85 shadow-lg">${e(PPL_TIP[k])}</span></span>`;
    return `<div class="mb-1.5 flex items-center gap-1">${text}${tip}</div>`;
  };
  const control = k => {
    const [l, t, , x] = F[k], i = id(k);
    if (t === 'dd' || t === 'multi') return `<button id="${i}" type="button" data-placeholder="Pilih ${e(l.toLowerCase())}" aria-label="${e(l)}" class="ddb w-full !h-9"></button>`;
    if (t === 'month') return `<div class="flex gap-2"><button id="${i}M" type="button" data-placeholder="Bulan" aria-label="${e(l)}, bulan" class="ddb flex-1 min-w-0 !h-9"></button><button id="${i}Y" type="button" data-placeholder="Tahun" aria-label="${e(l)}, tahun" class="ddb w-28 shrink-0 !h-9"></button></div>`;
    if (t === 'text') return `<input id="${i}" placeholder="${e(x)}" class="${input}">`;
    if (t === 'auto') return `<input id="${i}" disabled placeholder="${e(x)}" class="${input}">`;
    if (t === 'suggest') return kitSuggestField(i, x);
    if (t === 'email') return `<input id="${i}" type="email" placeholder="${e(x)}" class="${input}">`;
    if (t === 'area') return `<textarea id="${i}" rows="4" placeholder="${e(x)}" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea>`;
    if (t === 'date') return `<div id="${i}"></div>`;
    if (t === 'radio') return `<div id="${i}" role="radiogroup" aria-label="${e(l)}" class="flex flex-wrap gap-2">${x.map(o => `<label class="rbc"><input type="radio" class="rb" name="${i}" value="${e(o)}"><span>${e(o)}</span></label>`).join('')}</div>`;
    if (t === 'money') return `<div class="flex gap-2"><button id="${i}Cur" type="button" data-placeholder="Mata uang" aria-label="Mata uang" class="ddb !h-9 !min-w-[8.5rem] shrink-0"></button><input id="${i}" inputmode="numeric" placeholder="0" aria-label="${e(l)}" class="${input} tabular-nums"></div>`;
    if (t === 'toggle') return `<span class="flex items-center gap-2 h-9"><button id="${i}" type="button" class="tog off" role="switch" aria-checked="false" aria-label="${e(l)}"></button><span data-togl class="text-soft">Tidak</span></span>`;
    if (t === 'file') return `<div id="${i}"></div>`;
    if (t === 'pct') return `<div class="relative"><input id="${i}" inputmode="decimal" placeholder="0" class="${input} pr-8 tabular-nums"><span class="absolute right-3 top-1/2 -translate-y-1/2 text-mute pointer-events-none">%</span></div>`;
  };
  const err = k => `<p data-err="${k}" class="hidden mt-1 text-[12px] text-red-500" role="alert"></p>${PPL_HINT[k] ? `<p data-off-hint class="mt-1 text-[12px] text-mute">${e(PPL_HINT[k])}</p>` : ''}`;

  document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="mx-auto max-w-[1500px] px-3 sm:px-4 lg:px-5 py-5">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h1 class="flex flex-wrap items-center gap-2 text-[17px] sm:text-[19px] font-medium">${WD ? `Withdraw PPL ${e(EDIT.ppc)}` : RV ? `Revise PPL ${e(EDIT.ppc)}` : EDIT ? `Ubah PPL ${e(EDIT.ppc)}` : 'Buat PPL'}<span id="ppPpc" class="hidden px-2 py-0.5 rounded-lg bg-accent/10 text-accent text-[12.5px] font-medium tabular-nums"></span></h1>
      <div class="flex flex-wrap items-center gap-2">
        <a href="daftar-ppl.html" class="${btn2}">${svg('<path d="M19 12H5M12 19l-7-7 7-7"/>')}Back</a>
        <span class="w-px h-6 mx-1 bg-line" role="separator" aria-orientation="vertical"></span>
        ${WD ? `<button id="ppWd" type="button" class="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-red-600 bg-red-600 text-white font-medium hover:bg-red-700">${svg('<path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M5.6 5.6l12.8 12.8"/>')}Withdraw</button>` : ''}
        <button id="ppDraft" type="button" class="${btn2}${WD ? ' !hidden' : ''}">${svg('<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7"/>')}Save as Draft</button>
        <button id="ppSend" type="button" class="${btn1}">${svg('<path d="M14.5 21.7a.5.5 0 0 0 .9-.1l6.5-19a.5.5 0 0 0-.6-.6l-19 6.5a.5.5 0 0 0-.1.9l7.9 3.2a2 2 0 0 1 1.1 1.1zM21.9 2.1l-11 11"/>')}${WD ? 'Re-Submit' : 'Submit'}</button>
      </div>
    </div>
    ${EDIT ? `<div id="ppTabs"><div role="tablist" aria-label="Ubah PPL" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
      ${['Form PPL', 'Riwayat Perubahan Data', 'Riwayat Persetujuan', 'Riwayat Status'].map((l, i) => `<button type="button" role="tab" id="ppT${i}" aria-controls="ppP${i}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}${i ? `<span data-n="${i}" class="px-2 py-0.5 rounded-lg bg-hover text-[12.5px] font-normal tabular-nums text-mute"></span>` : ''}</button>`).join('')}
    </div>` : ''}
    <div ${EDIT ? 'role="tabpanel" id="ppP0" aria-labelledby="ppT0" ' : ''}class="${EDIT ? 'lg:h-[calc(100vh-188px)]' : 'lg:h-[calc(100vh-140px)]'} overflow-y-auto">
    ${WD ? `<div role="note" class="flex items-start gap-2.5 mb-3 px-3.5 py-2.5 rounded-lg border border-accent/30 bg-accent/5 text-soft">${svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', 'w-4 h-4 mt-px text-accent')}<p>PPL ini sedang menunggu persetujuan. Ubah data lalu klik Re-Submit untuk mengajukan ulang perubahan ke approver, atau klik Withdraw untuk menghentikan pengajuan PPL ini.</p></div>` : ''}
    ${WD || JUST ? `<section data-section class="mb-3 rounded-lg border border-line bg-card px-5 py-4" aria-labelledby="ppWhyH">
      <h3 id="ppWhyH" class="mb-3 text-[14px] font-semibold">${WD ? 'Alasan Perubahan' : 'Justifikasi Revisi'}</h3>
      <div class="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <div data-field class="sm:col-span-2"><label for="ppWhy" class="block mb-1.5 text-[12.5px] text-fg">${WD ? 'Alasan Perubahan' : 'Keterangan'}<span data-req class="text-red-500" aria-hidden="true"> *</span></label>
          <textarea id="ppWhy" rows="3" placeholder="${WD ? 'Jelaskan data yang diubah dan alasannya' : 'Jelaskan alasan PPL Approved ini direvisi'}" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y">${e((JUST ? EDIT.reviseWhy : '') || '')}</textarea>
          <p id="ppWhyErr" class="hidden mt-1 text-[12px] text-red-500" role="alert"></p></div>
        ${JUST ? '<div class="sm:col-span-2"><span class="block mb-1.5 text-[12.5px] text-fg">Upload Dokumen Justifikasi</span><div id="ppWhyDoc"></div></div>' : ''}
      </div></section>` : ''}
    <form id="ppForm" novalidate class="space-y-3">${GROUPS.map(([title, keys, full = []], gi) => `<section data-g="${e(title)}" data-section class="rounded-lg border border-line bg-card px-5 py-4" aria-labelledby="ppG${gi}">
      <h3 id="ppG${gi}" class="mb-3 text-[14px] font-semibold">${e(title)}</h3>${PPL_GROUP_HINT[title] ? `<p data-off-hint class="-mt-2 mb-3 text-[12.5px] text-mute">${e(PPL_GROUP_HINT[title])}</p>` : ''}
      <div class="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">${keys.map(k => `<div data-f="${k}" data-field class="min-w-0${full.includes(k) ? ' sm:col-span-2' : ''}">${label(k)}${control(k)}${err(k)}</div>`).join('')}</div>
    </section>`).join('')}</form>
    ${STMT_ON ? `<section id="ppStmt" data-section class="mt-3 rounded-lg border border-line bg-card px-5 py-4" aria-labelledby="ppStmtH">
      <h3 id="ppStmtH" class="text-[14px] font-semibold">Pernyataan<span class="text-red-500" aria-hidden="true"> *</span></h3>
      <p class="mt-0.5 mb-3 text-[12.5px] text-mute">Centang ketiga pernyataan sebelum Save as Draft atau Submit.</p>
      <div class="space-y-2.5">${STMT.map(s => `<label class="flex items-start gap-2.5 cursor-pointer"><input type="checkbox" class="cb mt-0.5 shrink-0" data-stmt${EDIT?.pernyataan ? ' checked' : ''}><span>${e(s)}</span></label>`).join('')}</div>
      <p id="ppStmtErr" class="hidden mt-2.5 text-[12px] text-red-500" role="alert">Centang ketiga pernyataan terlebih dahulu.</p>
    </section>` : ''}
    </div>
    ${EDIT ? `<div role="tabpanel" id="ppP1" aria-labelledby="ppT1" tabindex="0" hidden></div><div role="tabpanel" id="ppP2" aria-labelledby="ppT2" tabindex="0" hidden></div><div role="tabpanel" id="ppP3" aria-labelledby="ppT3" tabindex="0" hidden></div></div>` : ''}
  </div>`);

  // controls
  const whyDoc = $('ppWhyDoc') ? kitFileField($('ppWhyDoc'), { accept: '.pdf,.docx', maxMB: 10, label: 'Dokumen Justifikasi Revisi' }) : null; // optional (BR-04)
  if (whyDoc && EDIT.reviseDoc) whyDoc.set({ name: EDIT.reviseDoc });
  $('ppWhy')?.addEventListener('input', () => { $('ppWhyErr').classList.add('hidden'); $('ppWhy').classList.remove('!border-red-500'); });
  $('ppStmt')?.addEventListener('change', () => $('ppStmtErr').classList.add('hidden'));
  const dd = {}, dates = {}, files = {}, months = {};
  const MONTH_Y = [0, 1, 2, 3, 4, 5].map(i => String(PPL_Y + i));
  const ddOpts = k => k === 'refPpc' ? PERIODIC.map(([p, j]) => [p, `${p} · ${j}`]) : k === 'metode' ? pplSetting().metode.map(m => [m[0], m[0]])
    : k === 'lokasi' ? (PPL_LOKASI[dd.pelaksana?.get()[0]] || []).map(o => [o, o]) : k === 'kbup' ? [] : F[k][3].map(o => [o, o]);
  Object.entries(F).forEach(([k, [l, t, , x]]) => {
    if (t === 'dd' || t === 'multi') dd[k] = kitDropdown($(id(k)), ddOpts(k), { multi: t === 'multi', search: k === 'picExtra', onChange: () => { clearErr(k); sync(k); } });
    if (t === 'month') months[k] = [kitDropdown($(id(k) + 'M'), PPL_BULAN.map((b, i) => [String(i + 1).padStart(2, '0'), b]), { onChange: () => { clearErr(k); sync(); } }),
      kitDropdown($(id(k) + 'Y'), MONTH_Y.map(y => [y, y]), { onChange: () => { clearErr(k); sync(); } })];
    if (t === 'file') files[k] = kitFileField($(id(k)), { accept: x, maxMB: 10, label: l, onChange: () => clearErr(k) });
    if (t === 'date') dates[k] = kitDateField($(id(k)), { label: l, form: true, onChange: () => clearErr(k) });
  });
  // search dropdowns: KBO from PPL_KBO, PIC and Approver from PEKERJA (team-proyek.js); a pick fills the disabled field
  // after it (empty when the text matches nothing)
  // a pick shows the worker's identity "nopek - Nama (Jabatan)" (as Pejabat Berwenang); the PPL keeps storing the name
  const WORKER = PPL_WORKER, worker = pplWorker, nameOf = pplWorkerName, workerHtml = pplWorkerHtml; // ppl-shared.js
  // approvers: Manager / VP/SVP from HRIS by ID POS, filtered by the PIC's Direktorat (lists refilled in place for kitSuggest)
  const APPR = { mgr: [], vp: [] };
  const AUTO = { kbo: ['fungsi', v => PPL_KBO.find(k => PPL_KBO_LABEL(k) === v)?.[2]], pic: ['picEmail', v => worker(v)?.email],
    mgr: ['mgrInfo', v => pplApprInfo(v)], vp: ['vpInfo', v => pplApprInfo(v)] };
  kitSuggest($(id('kbo')), $(id('kbo') + 'List'), PPL_KBO.map(PPL_KBO_LABEL).filter(v => !pplPooler() || pplEligible(v)));
  kitSuggest($(id('pic')), $(id('pic') + 'List'), PEKERJA.map(WORKER), { html: workerHtml, searchText: v => v + ' ' + worker(v).email });
  ['mgr', 'vp'].forEach(k => kitSuggest($(id(k)), $(id(k) + 'List'), APPR[k], { searchText: n => pplApprover(n).slice(0,3).join(' '), html: n => `<span data-t>${e(pplApprover(n).slice(0,3).join(' · '))}</span>` }));
  const fillApprovers = () => {
    const dir = $(id('direktorat')).value;
    const pic = worker($(id('pic')).value);
    const extra = dd.picExtra, count = extra.get().length;
    $(id('picExtra')).disabled = !pic;
    if (pic) {
      extra.options(PEKERJA.filter(w => w.direktorat === dir && w !== pic).map(w => [w.nama, w.nama + ' · ' + w.email]));
      if (extra.get().length < count) kitToast('PIC Tambahan yang tidak sesuai telah dihapus.', 'info');
    }
    for (const k of ['mgr','vp']) {
      APPR[k].length = 0;
      APPR[k].push(...pplOptions(pic?.nama, k).map(a => a[0]));
      $(id(k+'Email')).value = pplApprover($(id(k)).value)?.[2] || '';
    }
  };
  const fillOrg = () => { const o = pplOrg(worker($(id('pic')).value)); Object.entries(o).forEach(([k, v]) => { $(id(k)).value = v; }); fillApprovers(); };
  const fillAuto = (only = false) => { Object.entries(AUTO).forEach(([k, [to, of]]) => { if (!only || !$(id(to)).value) $(id(to)).value = of($(id(k)).value) || ''; }); fillOrg(); };
  Object.keys(AUTO).forEach(k => $(id(k)).addEventListener('input', () => fillAuto()));
  const cur = kitDropdown($(id('nilai') + 'Cur'), [['Rp', 'Rp (Rupiah)'], ['$', '$ (Dollar)']], { selected: ['Rp'], onChange: () => { clearErr('nilai'); sync(); } });
  // number fields: money with thousand dots; % takes digits and one comma, up to 100
  $(id('nilai')).addEventListener('input', ev => { const d = ev.target.value.replace(/\D/g, ''); ev.target.value = d ? kitFmt(+d) : ''; });
  $(id('tkdn')).addEventListener('input', ev => { ev.target.value = ev.target.value.replace(/[^\d,]/g, '').replace(/(,.*?),/g, '$1'); });
  $('ppForm').addEventListener('input', ev => { const f = ev.target.closest('[data-f]'); if (f) { clearErr(f.dataset.f); if (['kbo', 'nilai', 'pic'].includes(f.dataset.f)) sync(); } });

  // X inside the right of a filled field empties it (as Detail Pengadaan); dropdowns put it left of their chevrons
  const xs = svg('<path d="M18 6 6 18M6 6l12 12"/>');
  const clears = [];
  const addClear = (c, has, empty, isDd) => {
    let wrap = c.parentElement;
    if (!wrap.classList.contains('relative')) { wrap = document.createElement('div'); wrap.className = 'relative' + (c.classList.contains('shrink-0') ? ' shrink-0' : c.closest('.flex.gap-2') ? ' flex-1 min-w-0' : ''); c.replaceWith(wrap); wrap.append(c); }
    const wide = c.id === id('tkdn') || c.getAttribute('role') === 'combobox'; // the % unit and search chevrons keep their room
    c.classList.add(isDd ? 'ddb-x' : wide ? '!pr-14' : '!pr-8');
    wrap.insertAdjacentHTML('beforeend', `<button type="button" tabindex="-1" aria-label="Clear" title="Clear" class="hidden absolute ${c.tagName === 'TEXTAREA' ? 'top-2' : 'top-1/2 -translate-y-1/2'} ${isDd ? 'right-8' : wide ? 'right-7' : 'right-2'} place-items-center w-5 h-5 rounded text-mute hover:text-fg hover:bg-hover">${xs}</button>`);
    const x = wrap.lastElementChild;
    x.addEventListener('click', () => { empty(); refresh(); c.focus(); });
    clears.push(() => { const on = has() && !c.closest('[inert]'); x.classList.toggle('hidden', !on); x.classList.toggle('grid', on); }); // none on locked fields
  };
  const refresh = () => clears.forEach(f => f());
  Object.entries(F).forEach(([k, [, t]]) => {
    const c = $(id(k));
    if (t === 'dd') addClear(c, () => dd[k].get().length > 0, () => { dd[k].set([]); clearErr(k); }, true);
    if (['text', 'email', 'area', 'money', 'pct'].includes(t)) // search dropdowns have their own X (kit)
       addClear(c, () => !!c.value, () => { c.value = ''; c.dispatchEvent(new Event('input', { bubbles: true })); });
  });
  $('ppForm').addEventListener('input', refresh);
  document.addEventListener('click', () => setTimeout(refresh)); // dropdown picks
  refresh();

  // toggles say Ya / Tidak; radios and toggles re-check which fields apply
  const setTog = (k, on) => { const b = $(id(k)); b.setAttribute('aria-checked', on); b.classList.toggle('off', !on); b.nextElementSibling.textContent = on ? 'Ya' : 'Tidak'; };
  $('ppForm').addEventListener('change', ev => {
    const t = ev.target.closest('.tog'); if (t) setTog(t.id.slice(3), t.getAttribute('aria-checked') === 'true');
    const f = ev.target.closest('[data-f]'); if (f) clearErr(f.dataset.f);
    sync();
  });
  // a field that does not apply yet (PPL_WHEN) stays visible, disabled and empty; kit.css then drops its asterisk and shows
  // its hint (PPL_HINT, or the section's PPL_GROUP_HINT while no field there is enabled); Ubah PPL Periodic copies Informasi PPL from the picked PPL and locks it;
  // a revision (Kondisi Revise, or Revise on an Approved PPL) locks PPC, Jenis Rencana Pengadaan, Tahun Periode and KBO
  const setOff = (k, off) => {
    const t = F[k][1], c = $(id(k));
    if (t === 'radio') box(k).querySelectorAll('input').forEach(i => { i.disabled = off || i.dataset.masa === 'off'; if (off) i.checked = false; });
    else if (t === 'dd' || t === 'multi') { c.disabled = off; if (off && dd[k].get().length) dd[k].set([]); }
    else if (t === 'file') { if (off && files[k].get()) files[k].clear(); } // locked with the others below
    else { c.disabled = off; if (off) c.value = ''; }
  };
  // automatic values (DD): Tahun Periode from Jenis Rencana (a revision keeps the PPL's own), Lokasi options from Pelaksana,
  // KBUP options from Jenis Pembiayaan (master mapping), Pembebanan and Tahun Pembebanan from the contract months
  const setAuto = (k, v) => { if ($(id(k)).value !== v) { $(id(k)).value = v; clearErr(k); } };
  const POOL = ['kbo', 'pic']; // from login; only role Pooler picks them (BR-06)
  function sync(changed) {
    const r0 = raw('rencana');
    if (!REVLOCK && !(EDIT?.lateDraft && r0 === EDIT.rencana)) setAuto('tahun', r0 === 'Periodic' ? String(PPL_Y + 1) : r0 === 'Conditional' ? String(PPL_Y) : '');
    if (changed === 'pelaksana' || !changed) { const o = ddOpts('lokasi'); dd.lokasi.options(o); if (o.length === 1) dd.lokasi.set([o[0][0]]); }
    dd.kbup.options(pplSetting().kbup.filter(([, j]) => j.includes(raw('pembiayaan'))).map(([v]) => [v, v]));
    const [m1, m2] = [raw('mulai'), raw('berakhir')], y1 = m1.slice(0, 4), y2 = m2.slice(0, 4);
    setAuto('pembebanan', y1 && y2 ? (y1 === y2 ? 'Single Year' : 'Multi Year') : '');
    setAuto('tahunBeban', y1 && y2 ? (y1 === y2 ? y1 : `${y1} - ${y2}`) : '');
    if (changed === 'refPpc' && raw('refPpc')) return ubahPeriodic(raw('refPpc'));
    PERIODIC.length = 0; PERIODIC.push(...PERIODIC_ALL.filter(p => p[2].kbo === raw('kbo'))); dd.refPpc.options(ddOpts('refPpc'));
    const offs = {};
    Object.keys(PPL_WHEN).forEach(k => { offs[k] = !pplShown(k, rawAll()); setOff(k, offs[k]); }); // in order: kondisional first, the rules after it see it cleared
    // Approver Manager / VP/SVP required by value and method (BR-07): the asterisk follows
    const need = pplApprovalNeed({ ...rawAll(), cur: cur.get()[0] });
    ['mgr', 'vp'].forEach(k => box(k).querySelector('[data-req]').classList.toggle('hidden', !need[k]));
    Object.keys(F).forEach(k => {
      const rev = REVLOCK && REV_KEYS.includes(k), pool = POOL.includes(k) && !pplPooler(), lock = rev || pool;
      box(k).inert = lock && !files[k]; box(k).classList.toggle('kit-lock', lock); // a file field stays clickable for its View button
      files[k]?.setLocked(lock || offs[k]);
      box(k).title = rev ? 'Tidak dapat diubah saat revisi' : pool ? 'Terisi otomatis dari data login (HRIS); hanya role Pooler yang dapat memilih' : '';
    });
    refresh();
  }

  // Ubah PPL Periodic opens the picked Approved PPL as a revision on Daftar PPL (DP3 check there); the new form is dropped
  const ubahPeriodic = async ppc => {
    const ok = await kitConfirm({ tone: 'info', title: 'Ubah PPL Periodic?', desc: `PPL ${ppc} akan diubah sebagai revisi dengan PPC yang sama (Revise - Draft, lalu Revise - Waiting saat disubmit), bukan PPL baru. Form terisi dari versi Approved; PPC, Jenis Rencana Pengadaan, Tahun Periode, dan KBO terkunci.`, ok: 'Lanjutkan' });
    if (!ok) { dd.refPpc.set([]); return sync(); }
    leave(`daftar-ppl.html?ubahPeriodic=${ppc}`);
  };
  const raw = k => {
    const t = F[k][1];
    if (t === 'toggle') return $(id(k)).getAttribute('aria-checked') === 'true' ? 'Ya' : 'Tidak';
    if (t === 'file') return files[k].get()?.name || '';
    if (t === 'dd') return dd[k].get()[0] || '';
    if (t === 'multi') return dd[k].get().join('; ');
    if (t === 'month') { const [m, y] = months[k].map(x => x.get()[0]); return m && y ? `${y}-${m}` : m || y ? '?' : ''; }
    if (t === 'date') return dates[k].get();
    if (t === 'radio') return $(id(k)).querySelector(':checked')?.value || '';
    return $(id(k)).value.trim();
  };
  const rawAll = () => Object.fromEntries(Object.keys(F).map(k => [k, raw(k)]));
  // a field that does not apply (PPL_WHEN) is hidden and counts as empty
  const val = k => pplShown(k, rawAll()) && (k !== 'picExtra' || worker(raw('pic'))) ? raw(k) : '';
  const box = k => document.querySelector(`[data-f="${k}"]`);
  const showErr = (k, msg) => {
    const p = box(k).querySelector('[data-err]'); p.textContent = msg; p.classList.remove('hidden');
    if (files[k]) return files[k].setError(msg), p.classList.add('hidden'); // the file field shows its own message
    if (dates[k]) dates[k].setError(true); else if (F[k][1] !== 'radio') box(k).querySelectorAll(F[k][1] === 'month' ? '.ddb' : 'input, textarea, .ddb').forEach((n, i) => { if (!i || F[k][1] === 'month') n.classList.add('!border-red-500'); });
  };
  function clearErr(k) {
    box(k).querySelector('[data-err]').classList.add('hidden');
    if (dates[k]) dates[k].setError(false);
    if (files[k]) files[k].setError('');
    box(k).querySelectorAll('.\\!border-red-500').forEach(n => n.classList.remove('!border-red-500'));
  }
  // Submit: required fields filled, emails and dates valid, end not before start, TKDN at most 100%
  const check = () => {
    const bad = [];
    const f = rawAll();
    Object.entries(F).forEach(([k, [l, t, req]]) => {
      if (!pplShown(k, f)) return;
      const v = val(k);
      if (t === 'date' && v === null) return bad.push([k, 'Format tanggal dd/mm/yyyy.']);
      if (t === 'month' && v === '?') return bad.push([k, 'Pilih bulan dan tahun.']);
      if (KIT_ENFORCE_REQUIRED && req && !v) return bad.push([k, `${t === 'dd' || t === 'radio' ? 'Pilih' : t === 'file' ? 'Unggah' : 'Isi'} ${l.replace(/^Upload /, '').toLowerCase()}.`]);
      if (t === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) bad.push([k, 'Format email tidak valid.']);
    });
    if (f.rencana === 'Conditional' && !val('justKet')) bad.push(['justKet', 'Isi keterangan justifikasi.']);
    if (!worker(val('pic'))) bad.push(['pic','Pilih PIC dari daftar.']);
    for (const k of ['mgr','vp']) if (val(k) && !APPR[k].includes(val(k)) && val(k) !== EDIT?.form?.[k]) bad.push([k,'Pilih approver sesuai organisasi PIC.']);
    const th = val('tahun');
    ['mulai', 'berakhir'].forEach(k => { const v = val(k); if (v && v !== '?' && th && v.slice(0, 4) < th) bad.push([k, `Tahun kontrak tidak boleh sebelum Tahun Periode ${th}.`]); });
    if (val('mulai') && val('berakhir') && val('berakhir') < val('mulai')) bad.push(['berakhir', 'Waktu berakhir tidak boleh sebelum waktu mulai.']);
    const need = pplApprovalNeed({ ...f, cur: cur.get()[0] });
    if (KIT_ENFORCE_REQUIRED && need.mgr && !val('mgr')) bad.push(['mgr', 'Pilih approver Manager (Estimasi Nilai Anggaran sampai batas matriks approval).']);
    if (KIT_ENFORCE_REQUIRED && need.vp && !val('vp')) bad.push(['vp', pplMetode(val('metode'))?.[2] ? 'Pilih approver VP/SVP (metode Price Agreement).' : 'Pilih approver VP/SVP (Estimasi Nilai Anggaran di atas batas matriks approval).']);
    const p = Number(val('tkdn').replace(',', '.'));
    if (val('tkdn') && p > 100) bad.push(['tkdn', 'Nilai TKDN maksimal 100%.']);
    Object.keys(F).forEach(clearErr);
    bad.forEach(([k, m]) => showErr(k, m));
    return bad[0]?.[0];
  };

  // saved PPL go to the PPL pages (sessionStorage); a draft saved again updates the same entry. Every field is kept in
  // .form so the PPL can be opened again for fixing. shortcut: no backend, the list only lives for this browser session
  let draftNo = null;
  // Ubah PPL keeps the Kondisi; Revise on an Approved PPL makes it Revise
  const kondisiOf = () => RV ? 'Revise' : EDIT.kondisi;
  let lastStatus = EDIT?.status; // a status change of a revision is logged once (Draft saved again is not)
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  const form = () => Object.fromEntries([...Object.keys(F).map(k => [k, k === 'pic' ? nameOf(val(k)) : val(k)]), ['cur', cur.get()[0] || '']]);
  let lateDraft = false;
  const save = status => {
    if (!EDIT && !draftNo) lateDraft = !pplMasa('Conditional', val('kbo')).on;
    const fields = {
      judul: val('judul') || '-', pic: nameOf(val('pic')) || '-', pelaksana: val('pelaksana') || '-', fungsi: val('fungsi') || '-', jenis: val('jenis') || '-',
      rencana: val('rencana') || '-', tahun: val('tahun') || '-', kbo: val('kbo').split(' - ').reverse().join(' - ') || '-', // the list shows "Nama - KODE"
      // approval order Manager, then VP/SVP (BR-08); progress starts over on every submit
      approver: ['mgr', 'vp'].map(val).filter(Boolean).map(n => pplApprover(n) ? `${n} - ${pplApprover(n)[2]}` : n), apprDone: 0,
      form: form(),
      lateDraft: status === 'Draft' && val('rencana') === 'Conditional' && (EDIT?.lateDraft ?? lateDraft) && !pplMasa('Conditional', val('kbo')).on,
    };
    const why = $('ppWhy')?.value.trim() || '', doc = whyDoc?.get()?.name || '';
    if (EDIT) {
      const now = form(), previous = before, at = stamp(), sid = Date.now(); // sid groups the fields of one save
      const diff = Object.keys(now).filter(k => now[k] !== previous[k]);
      changes = [...changes, ...diff.map(k => ({ sid, at, oleh: CURRENT_USER.name, email: CURRENT_USER.email, field: k, dari: previous[k], ke: now[k] }))];
      const log = (aksi, file = '') => { events = [...events, { status, kondisi: kondisiOf(), aksi, oleh: CURRENT_USER.name, at, catatan: why, ...(file ? { file } : {}) }]; };
      // Re-Submit: stays Waiting, approval starts over. A revision request or a PPL whose history is kept on the row
      // (EDIT.history) logs its own status changes
      if (WD) log('Re-Submit dari Form Withdraw, persetujuan diulang dari awal');
      else if (status !== lastStatus && (JUST || EDIT.history)) log(JUST ? (status === 'Draft' ? 'Draft revisi PPL Approved disimpan' : 'Permintaan revisi diajukan') : 'Disubmit ulang setelah perbaikan', JUST ? doc : '');
      lastStatus = status;
      before = now; history();
      const patch = JSON.parse(sessionStorage.pplPatch || '{}');
      patch[EDIT.ppc] = { ...patch[EDIT.ppc], ...fields, status, kondisi: kondisiOf(), changes, ...(events.length ? { events } : {}),
        ...(RV ? { approved: SNAP, history: EDIT.history, revise: null } : {}), ...(JUST ? { reviseWhy: why, reviseDoc: doc } : {}),
        ...(WD ? { resubmitWhy: why, resubmitBase: previous } : {}), ...(STMT_ON ? { pernyataan: true } : {}) };
      sessionStorage.pplPatch = JSON.stringify(patch);
      return { ppc: EDIT.ppc };
    }
    const list = JSON.parse(sessionStorage.pplNew || '[]');
    const row = {
      ppc: draftNo || String(26000200 + list.length + 1), status, kondisi: 'New', oleh: CURRENT_USER.name,
      waktu: stamp(), pernyataan: true,
      ...fields,
    };
    const at = list.findIndex(r => r.ppc === row.ppc);
    at < 0 ? list.unshift(row) : (list[at] = row);
    sessionStorage.pplNew = JSON.stringify(list);
    draftNo = row.ppc;
    $('ppPpc').textContent = `PPC ${row.ppc}`; $('ppPpc').classList.remove('hidden'); // PPC is made at the first save (DD kolom sistem)
    return row;
  };
  // Ubah PPL: fill the form from the PPL (pplFormOf: all fields when saved here, else what the list row has)
  if (EDIT) {
    kitSaved(); // an existing PPL: empty locked fields read "-"
    const v = pplFormOf(EDIT);
    Object.entries(v).forEach(([k, x]) => {
      if (!x || x === '-' || !F[k]) return;
      const t = F[k][1];
      if (t === 'dd') dd[k].set([x]);
      else if (t === 'multi') dd[k].set(k === 'picExtra' ? pplExtra({picExtra:x}) : x.split('; '));
      else if (t === 'month') { const [y, m] = x.split('-'); months[k][0].set(m ? [m] : []); months[k][1].set(y ? [y] : []); }
      else if (t === 'date') dates[k].set(x);
      else if (t === 'radio') { const r = [...$(id(k)).querySelectorAll('input')].find(i => i.value === x); if (r) r.checked = true; }
      else if (t === 'toggle') setTog(k, x === 'Ya');
      else if (t === 'file') files[k].set({ name: x });
      else $(id(k)).value = x;
    });
    if (v.cur) cur.set([v.cur]);
    { const w = worker($(id('pic')).value); if (w) $(id('pic')).value = WORKER(w); } // saved as a name
    fillAuto(true); // a PPL from the list has no PIC email or fungsi yet: take them from the pick
    refresh();
  }
  // Jenis Rencana Pengadaan: an option outside its masa (Master Periode, STK of the KBO) is disabled with its dates (Tabel 10)
  if (!EDIT) {
    const masa = { Periodic: pplMasa('Periodic'), Conditional: pplMasa('Conditional') };
    box('rencana').querySelectorAll('input').forEach(i => {
      const m = masa[i.value]; if (m.on) return;
      i.disabled = true; i.dataset.masa = 'off'; i.closest('label').classList.add('opacity-60'); i.closest('label').title = `Di luar masa ${i.value}`;
      i.nextElementSibling.insertAdjacentHTML('beforeend', ` <span class="text-mute">(masa ${e(pplMasaText(m))})</span>`);
    });
    const open = Object.keys(masa).filter(k => masa[k].on);
    if (open.length === 1) box('rencana').querySelector(`input[value="${open[0]}"]`).checked = true;
    $(id('kbo')).value = PPL_LOGIN_KBO; // BR-06: from login; Pooler can pick another eligible KBO
    const me = worker(CURRENT_USER.name); if (me) $(id('pic')).value = WORKER(me);
    dd.kodeStatus.set([F.kodeStatus[3][0]]); // default, the user can change it (DD 12)
    fillAuto();
  }
  sync();
  // Ubah PPL: what the form held when opened or last saved, the change log, and the two Riwayat tabs
  let before = form(), changes = EDIT?.changes || [], events = EDIT?.events || [];
  function history() {
    if (!EDIT) return;
    const decisions = pplDecisions(EDIT.statusLog || []);
    $('ppP1').innerHTML = pplChangesHTML(changes);
    $('ppP2').innerHTML = pplDecisionsHTML(decisions);
    document.querySelector('[data-n="1"]').textContent = pplSaves(changes).length;
    document.querySelector('[data-n="2"]').textContent = decisions.length;
    const H = [...(EDIT.statusLog || [])].reverse();
    $('ppP3').innerHTML = pplStatusHTML(H);
    document.querySelector('[data-n="3"]').textContent = H.length;
  }
  if (EDIT) { kitTabs($('ppTabs')); history(); pplMarkNew(document.querySelector('[data-n="3"]'), $('ppT3'), !!EDIT.returned && EDIT.status === 'Draft'); }
  // leaving with unsaved changes (Back, a menu or breadcrumb link) asks first, the kit popup as in Pengadaan; reload or
  // closing the tab gets the browser's own prompt. Saved = what the form held when opened or last saved as draft
  let clean = JSON.stringify(form()), leaving = false;
  const dirty = () => !leaving && JSON.stringify(form()) !== clean;
  const leave = href => { leaving = true; location.href = href; };
  document.addEventListener('click', async ev => {
    const a = ev.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || ev.ctrlKey || ev.metaKey || !dirty()) return;
    ev.preventDefault();
    if (await kitConfirm({ tone: 'warning', title: 'Buang perubahan?', desc: EDIT ? `Perubahan pada PPL ${EDIT.ppc} belum disimpan.` : 'PPL baru belum disimpan.', ok: 'Discard' })) leave(a.href);
  }, true);
  addEventListener('beforeunload', ev => { if (dirty()) ev.preventDefault(); });
  addEventListener('kit:leave', () => { leaving = true; }); // Log Out (app.js) already confirmed
  // the 3 pernyataan are ticked (always enforced: BR-12); else the box shows why
  const stmtOk = () => {
    if (!STMT_ON || [...document.querySelectorAll('[data-stmt]')].every(c => c.checked)) return true;
    $('ppStmtErr').classList.remove('hidden'); $('ppStmt').scrollIntoView({ block: 'center', behavior: 'smooth' });
    kitToast('Centang ketiga pernyataan terlebih dahulu', 'error'); return false;
  };
  const apprNames = () => [val('mgr'), val('vp')].filter(Boolean).join(' lalu ') || 'approver';
  const whyErr = msg => { $('ppWhyErr').textContent = msg; $('ppWhyErr').classList.remove('hidden'); $('ppWhy').classList.add('!border-red-500'); $('ppWhy').scrollIntoView({ block: 'center', behavior: 'smooth' }); $('ppWhy').focus({ preventScroll: true }); kitToast(msg.replace(/\.$/, ''), 'error'); };
  $('ppDraft').addEventListener('click', () => { if (!stmtOk()) return; const r = save('Draft'); kitSaved(); clean = JSON.stringify(form()); kitToast(`Draft PPL ${r.ppc} berhasil disimpan di menu Draft PPL`); });
  $('ppSend').addEventListener('click', async () => {
    const request = { rencana: val('rencana'), tahun: val('tahun'), kbo: val('kbo'), approved: SNAP };
    const error = pplPeriodError(request);
    if (request.rencana && error) return pplInfo('Periksa masa ' + pplPlan(request), error);
    const first = check();
    if (first) {
      box(first).scrollIntoView({ block: 'center', behavior: 'smooth' });
      (box(first).querySelector('input, textarea, .ddb'))?.focus({ preventScroll: true });
      return kitToast(KIT_ENFORCE_REQUIRED ? 'Lengkapi field yang wajib diisi' : 'Periksa kembali field yang ditandai', 'error');
    }
    if (!stmtOk()) return;

    // Re-Submit needs changed data and an Alasan Perubahan (UCD-PPL-06); a revision needs its justification (BR-04)
    if (WD && JSON.stringify(form()) === JSON.stringify(before)) return pplInfo('Belum ada perubahan data', 'Belum ada perubahan data. Ubah data terlebih dahulu sebelum Re-Submit.');
    if (WD && !$('ppWhy').value.trim()) return whyErr('Isi alasan perubahan.');
    if (JUST && KIT_ENFORCE_REQUIRED && !$('ppWhy').value.trim()) return whyErr('Isi keterangan justifikasi revisi.');
    if (!(await kitConfirm(WD ? { tone: 'info', title: 'Re-Submit PPL?', desc: 'Yakin akan melakukan Re-Submit? Proses persetujuan akan diulang dari awal dan approver akan menerima notifikasi permintaan persetujuan baru berdasarkan perubahan yang Anda lakukan.', ok: 'Re-Submit' }
      : JUST ? { tone: 'info', title: 'Submit revisi PPL?', desc: `Permintaan revisi PPL ${EDIT.ppc} dikirim ke ${apprNames()}. Data PPL baru berubah setelah revisi disetujui.`, ok: 'Submit' }
      : { tone: 'info', title: 'Submit PPL?', desc: `PPL "${val('judul') || 'tanpa judul'}" dikirim ke ${apprNames()} untuk disetujui.`, ok: 'Submit' }))) return;
    const r = save('Waiting');
    sessionStorage.pplToast = WD ? `PPL ${r.ppc} berhasil di-Re-Submit, persetujuan diulang dari awal` : JUST ? `Permintaan revisi PPL ${r.ppc} berhasil disubmit dan menunggu persetujuan di menu Approval PPL`
      : `PPL ${r.ppc} berhasil ${EDIT ? 'disubmit ulang' : 'disubmit'} dan menunggu persetujuan di menu Approval PPL`;
    leave('daftar-ppl.html');
  });
  // Withdraw: ends the PPL, or drops a revision request (the Approved version comes back); unsaved changes are dropped
  $('ppWd')?.addEventListener('click', async () => {
    if (!(await pplAskWithdraw(EDIT))) return;
    pplWithdraw(EDIT, $('ppWhy').value.trim());
    sessionStorage.pplToast = EDIT.approved ? `Permintaan revisi PPL ${EDIT.ppc} di-withdraw, PPL kembali ke versi Approved` : `PPL ${EDIT.ppc} berhasil di-withdraw`;
    leave('daftar-ppl.html');
  });
  // a new PPL opens with the warning (BR-12); Kembali leaves
  if (!EDIT) kitConfirm({ tone: 'warning', title: 'Perhatian sebelum membuat PPL', desc: 'PPL dibuat untuk kebutuhan pengadaan baru. Amandemen, swakelola atau user purchase (contoh: jasa event organizer), dan kontrak existing yang sedang berjalan tidak dibuat sebagai PPL. Sebelum menyimpan, Anda wajib mencentang 3 pernyataan di bagian bawah form.', ok: 'Lanjutkan', cancel: 'Kembali' })
    .then(ok => { if (!ok) leave('daftar-ppl.html'); });
})();
