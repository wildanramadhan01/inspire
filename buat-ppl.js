/* Procurement Plan List › Daftar PPL › Buat PPL: the PPL form in grouped boxes, with Simpan sebagai Draft and Submit at the
   top right. Draft saves without checks (New - Draft); Submit checks required fields, asks to confirm, then the PPL is
   New - Waiting. Saved PPL are passed to the PPL pages through sessionStorage ('pplNew').
   buat-ppl.html?edit=1 is Ubah PPL (action Ubah on a Draft PPL, row in sessionStorage 'pplEdit'): tabs Form PPL
   (filled from the PPL), Riwayat Perubahan Data (field, before, after; added on every save) and Riwayat Penolakan. A PPL sent
   back by Revise (Approval PPL) stays Revise - Draft (shown in Daftar PPL) until submitted again (Revise - Waiting); changes are stored by PPC ('pplPatch').
   buat-ppl.html?edit=1&withdraw=1 is Withdraw (action on a Waiting PPL): only Penanggung Jawab & Approver can change; Submit
   keeps it Waiting, Withdraw (with a reason) makes it Withdraw. Jenis Rencana Pengadaan comes first: Conditional asks
   Ubah PPL Periodic (pick an approved Periodic PPL, Informasi PPL is copied and locked) or Tambah PPL Conditional
   (section Justifikasi PPL Conditional, enabled once a Jenis PPL Conditional is picked; that choice is enabled by Conditional).
   Publikasi Tender is enabled by a Tender method. Fields that do not apply yet are shown disabled with a hint, never hidden.
   Load after kit.js, app.js and ppl-shared.js (body data-menu="daftar-ppl.html" data-crumb="Buat PPL"). */
(() => {
  const e = K.esc, $ = id => document.getElementById(id);
  const F = PPL_F, GROUPS = PPL_GROUPS; // fields and boxes: ppl-shared.js
  // Ubah PPL: the row from the list, with what was saved here since (so a reload shows the latest data)
  let EDIT = new URLSearchParams(location.search).has('edit') ? JSON.parse(sessionStorage.pplEdit || 'null') : null;
  if (EDIT) EDIT = { ...EDIT, ...JSON.parse(sessionStorage.pplPatch || '{}')[EDIT.ppc] };
  const WD = !!EDIT && new URLSearchParams(location.search).has('withdraw'); // Withdraw mode
  const APPROVER_KEYS = PPL_GROUPS.find(g => g[0] === 'Penanggung Jawab & Approver')[1];
  const INFO_KEYS = PPL_GROUPS.find(g => g[0] === 'Informasi PPL')[1];
  // Approved Periodic PPL for Ubah PPL Periodic: the sample ones and those made and approved in this session
  const PATCHED = JSON.parse(sessionStorage.pplPatch || '{}');
  const PERIODIC = [...PPL_PERIODIC, ...JSON.parse(sessionStorage.pplNew || '[]').map(r => ({ ...r, ...PATCHED[r.ppc] }))
    .filter(r => r.status === 'Approved' && r.form?.rencana === 'Periodic').map(r => [r.ppc, r.judul, { tahun: r.form.tahun, kbo: r.form.kbo, fungsi: r.form.fungsi }])];
  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c} shrink-0" aria-hidden="true">${d}</svg>`;
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover';
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute';
  const id = k => 'pp_' + k;
  // label row; a field with a PPL_TIP gets an info icon inline after its text, the tooltip opens on hover or focus
  const label = k => {
    const [l, t, req] = F[k], tag = ['dd', 'date', 'money', 'radio', 'toggle', 'file'].includes(t) ? 'span' : 'label';
    const text = `<${tag} ${tag === 'label' ? `for="${id(k)}" ` : ''}class="text-[12.5px] text-fg">${e(l)}${req ? '<span data-req class="text-red-500" aria-hidden="true"> *</span>' : ''}</${tag}>`;
    if (!PPL_TIP[k]) return `<div class="mb-1.5">${text}</div>`;
    const tip = `<span class="relative group inline-flex ml-1"><button type="button" class="grid place-items-center w-5 h-5 rounded text-mute hover:text-fg" aria-label="Informasi ${e(l)}" aria-describedby="${id(k)}Tip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg></button><span id="${id(k)}Tip" role="tooltip" class="hidden group-hover:block group-focus-within:block absolute left-0 top-full mt-1.5 z-20 w-64 sm:w-80 kit-tip rounded-lg bg-zinc-900 p-3 text-[12.5px] font-normal leading-5 text-white/85 shadow-lg">${e(PPL_TIP[k])}</span></span>`;
    return `<div class="mb-1.5 flex items-center gap-1">${text}${tip}</div>`;
  };
  const control = k => {
    const [l, t, , x] = F[k], i = id(k);
    if (t === 'dd') return `<button id="${i}" type="button" data-placeholder="Pilih ${e(l.toLowerCase())}" aria-label="${e(l)}" class="ddb w-full !h-9"></button>`;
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
      <h1 class="text-[17px] sm:text-[19px] font-medium">${WD ? `Withdraw PPL ${e(EDIT.ppc)}` : EDIT ? `Ubah PPL ${e(EDIT.ppc)}` : 'Buat PPL'}</h1>
      <div class="flex flex-wrap items-center gap-2">
        <a href="daftar-ppl.html" class="${btn2}">${svg('<path d="M19 12H5M12 19l-7-7 7-7"/>')}Back</a>
        <span class="w-px h-6 mx-1 bg-line" role="separator" aria-orientation="vertical"></span>
        ${WD ? `<button id="ppWd" type="button" class="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-red-600 bg-red-600 text-white font-medium hover:bg-red-700">${svg('<path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M5.6 5.6l12.8 12.8"/>')}Cancel</button>` : ''}
        <button id="ppDraft" type="button" class="${btn2}${WD ? ' !hidden' : ''}">${svg('<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7"/>')}Save as Draft</button>
        <button id="ppSend" type="button" class="${btn1}">${svg('<path d="M14.5 21.7a.5.5 0 0 0 .9-.1l6.5-19a.5.5 0 0 0-.6-.6l-19 6.5a.5.5 0 0 0-.1.9l7.9 3.2a2 2 0 0 1 1.1 1.1zM21.9 2.1l-11 11"/>')}Submit</button>
      </div>
    </div>
    ${EDIT ? `<div id="ppTabs"><div role="tablist" aria-label="Ubah PPL" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
      ${['Form PPL', 'Riwayat Perubahan Data', 'Riwayat Penolakan'].map((l, i) => `<button type="button" role="tab" id="ppT${i}" aria-controls="ppP${i}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}${i ? `<span data-n="${i}" class="px-2 py-0.5 rounded-lg bg-hover text-[12.5px] font-normal tabular-nums text-mute"></span>` : ''}</button>`).join('')}
    </div>` : ''}
    <div ${EDIT ? 'role="tabpanel" id="ppP0" aria-labelledby="ppT0" ' : ''}class="${EDIT ? 'lg:h-[calc(100vh-188px)]' : 'lg:h-[calc(100vh-140px)]'} overflow-y-auto">
    ${WD ? `<div role="note" class="flex items-start gap-2.5 mb-3 px-3.5 py-2.5 rounded-lg border border-accent/30 bg-accent/5 text-soft">${svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', 'w-4 h-4 mt-px text-accent')}<p>PPL ini sedang menunggu persetujuan. Hanya section Penanggung Jawab &amp; Approver yang bisa diubah. Klik Submit untuk menyimpan perubahan, atau Withdraw untuk membatalkan PPL.</p></div>` : ''}
    <form id="ppForm" novalidate class="space-y-3">${GROUPS.map(([title, keys, full = []], gi) => `<section data-g="${e(title)}" data-section class="rounded-lg border border-line bg-card px-5 py-4" aria-labelledby="ppG${gi}">
      <h3 id="ppG${gi}" class="mb-3 text-[14px] font-semibold">${e(title)}</h3>${PPL_GROUP_HINT[title] ? `<p data-off-hint class="-mt-2 mb-3 text-[12.5px] text-mute">${e(PPL_GROUP_HINT[title])}</p>` : ''}
      <div class="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">${keys.map(k => `<div data-f="${k}" data-field class="min-w-0${full.includes(k) ? ' sm:col-span-2' : ''}">${label(k)}${control(k)}${err(k)}</div>`).join('')}</div>
    </section>`).join('')}</form>
    </div>
    ${EDIT ? `<div role="tabpanel" id="ppP1" aria-labelledby="ppT1" tabindex="0" hidden></div><div role="tabpanel" id="ppP2" aria-labelledby="ppT2" tabindex="0" hidden></div></div>` : ''}
  </div>`);

  // controls
  const dd = {}, dates = {}, files = {};
  Object.entries(F).forEach(([k, [l, t, , x]]) => {
    if (t === 'dd') dd[k] = kitDropdown($(id(k)), (k === 'refPpc' ? PERIODIC.map(([p, j]) => [p, `${p} · ${j}`]) : x.map(o => [o, o])), { onChange: () => { clearErr(k); sync(); } });
    if (t === 'file') files[k] = kitFileField($(id(k)), { accept: x, maxMB: 10, label: l, onChange: () => clearErr(k) });
    if (t === 'date') dates[k] = kitDateField($(id(k)), { label: l, form: true, onChange: () => clearErr(k) });
  });
  // search dropdowns: KBO from PPL_KBO, PIC and Approver from PEKERJA (team-proyek.js); a pick fills the disabled field
  // after it (empty when the text matches nothing)
  // a pick shows the worker's identity "nopek - Nama (Jabatan)" (as Pejabat Berwenang); the PPL keeps storing the name
  const WORKER = PPL_WORKER, worker = pplWorker, nameOf = pplWorkerName, workerHtml = pplWorkerHtml; // ppl-shared.js
  const AUTO = { kbo: ['fungsi', v => PPL_KBO.find(k => PPL_KBO_LABEL(k) === v)?.[2]], pic: ['picEmail', v => worker(v)?.email], approver: ['approverEmail', v => worker(v)?.email] };
  kitSuggest($(id('kbo')), $(id('kbo') + 'List'), PPL_KBO.map(PPL_KBO_LABEL));
  ['pic', 'approver'].forEach(k => kitSuggest($(id(k)), $(id(k) + 'List'), PEKERJA.map(WORKER), { html: workerHtml }));
  const fillAuto = (only = false) => Object.entries(AUTO).forEach(([k, [to, of]]) => { if (!only || !$(id(to)).value) $(id(to)).value = of($(id(k)).value) || ''; });
  Object.keys(AUTO).forEach(k => $(id(k)).addEventListener('input', () => fillAuto()));
  const cur = kitDropdown($(id('nilai') + 'Cur'), [['Rp', 'Rp (Rupiah)'], ['$', '$ (Dollar)']], { selected: ['Rp'], onChange: () => clearErr('nilai') });
  // number fields: money with thousand dots; % takes digits and one comma, up to 100
  $(id('nilai')).addEventListener('input', ev => { const d = ev.target.value.replace(/\D/g, ''); ev.target.value = d ? kitFmt(+d) : ''; });
  $(id('tkdn')).addEventListener('input', ev => { ev.target.value = ev.target.value.replace(/[^\d,]/g, '').replace(/(,.*?),/g, '$1'); });
  $('ppForm').addEventListener('input', ev => { const f = ev.target.closest('[data-f]'); if (f) clearErr(f.dataset.f); });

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
  // Withdraw mode locks every box but Penanggung Jawab & Approver
  const setOff = (k, off) => {
    const t = F[k][1], c = $(id(k));
    if (t === 'radio') box(k).querySelectorAll('input').forEach(i => { i.disabled = off; if (off) i.checked = false; });
    else if (t === 'dd') { c.disabled = off; if (off && dd[k].get().length) dd[k].set([]); }
    else if (t === 'file') { if (off && files[k].get()) files[k].clear(); } // locked with the others below
    else { c.disabled = off; if (off) c.value = ''; }
  };
  let copied = null;
  function sync() {
    const offs = {};
    Object.keys(PPL_WHEN).forEach(k => { offs[k] = !pplShown(k, rawAll()); setOff(k, offs[k]); }); // in order: kondisional first, the rules after it see it cleared
    const f = rawAll();
    const ref = pplShown('refPpc', f) && f.kondisional === 'Ubah PPL Periodic' && PERIODIC.find(p => p[0] === f.refPpc);
    if (ref && copied !== ref[0]) Object.entries(ref[2]).forEach(([k, x]) => { if (dd[k]) dd[k].set([x]); else $(id(k)).value = x; clearErr(k); });
    copied = ref ? ref[0] : null;
    Object.keys(F).forEach(k => {
      const lock = WD ? !APPROVER_KEYS.includes(k) : INFO_KEYS.includes(k) && !!ref;
      box(k).inert = lock && !files[k]; box(k).classList.toggle('kit-lock', lock); // a file field stays clickable for its View button
      files[k]?.setLocked(lock || offs[k]);
      box(k).title = lock && !WD ? `Terisi otomatis dari PPL ${ref[0]}` : '';
    });
    refresh();
  }

  const raw = k => {
    const t = F[k][1];
    if (t === 'toggle') return $(id(k)).getAttribute('aria-checked') === 'true' ? 'Ya' : 'Tidak';
    if (t === 'file') return files[k].get()?.name || '';
    if (t === 'dd') return dd[k].get()[0] || '';
    if (t === 'date') return dates[k].get();
    if (t === 'radio') return $(id(k)).querySelector(':checked')?.value || '';
    return $(id(k)).value.trim();
  };
  const rawAll = () => Object.fromEntries(Object.keys(F).map(k => [k, raw(k)]));
  // a field that does not apply (PPL_WHEN) is hidden and counts as empty
  const val = k => pplShown(k, rawAll()) ? raw(k) : '';
  const box = k => document.querySelector(`[data-f="${k}"]`);
  const showErr = (k, msg) => {
    const p = box(k).querySelector('[data-err]'); p.textContent = msg; p.classList.remove('hidden');
    if (files[k]) return files[k].setError(msg), p.classList.add('hidden'); // the file field shows its own message
    if (dates[k]) dates[k].setError(true); else if (F[k][1] !== 'radio') box(k).querySelector('input, textarea, .ddb')?.classList.add('!border-red-500');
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
      if (!pplShown(k, f) || (WD && !APPROVER_KEYS.includes(k))) return;
      const v = val(k);
      if (t === 'date' && v === null) return bad.push([k, 'Format tanggal dd/mm/yyyy.']);
      if (KIT_ENFORCE_REQUIRED && req && !v) return bad.push([k, `${t === 'dd' || t === 'radio' ? 'Pilih' : t === 'file' ? 'Unggah' : 'Isi'} ${l.replace(/^Upload /, '').toLowerCase()}.`]);
      if (t === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) bad.push([k, 'Format email tidak valid.']);
    });
    if (!WD && val('mulai') && val('berakhir') && val('berakhir') < val('mulai')) bad.push(['berakhir', 'Waktu berakhir tidak boleh sebelum waktu mulai.']);
    const p = Number(val('tkdn').replace(',', '.'));
    if (!WD && val('tkdn') && p > 100) bad.push(['tkdn', 'Nilai TKDN maksimal 100%.']);
    Object.keys(F).forEach(clearErr);
    bad.forEach(([k, m]) => showErr(k, m));
    return bad[0]?.[0];
  };

  // saved PPL go to the PPL pages (sessionStorage); a draft saved again updates the same entry. Every field is kept in
  // .form so the PPL can be opened again for fixing. shortcut: no backend, the list only lives for this browser session
  let draftNo = null;
  // Ubah PPL: a Rejected PPL that is fixed becomes Revise (its draft then shows in Daftar PPL); a Draft keeps its Kondisi
  const kondisiOf = () => EDIT.status === 'Rejected' ? 'Revise' : EDIT.kondisi;
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  const form = () => Object.fromEntries([...Object.keys(F).map(k => [k, k === 'pic' || k === 'approver' ? nameOf(val(k)) : val(k)]), ['cur', cur.get()[0] || '']]);
  const save = status => {
    const fields = {
      judul: val('judul') || '-', pic: nameOf(val('pic')) || '-', pelaksana: val('pelaksana') || '-', fungsi: val('fungsi') || '-', jenis: val('jenis') || '-',
      rencana: val('rencana') || '-', tahun: val('tahun') || '-', kbo: val('kbo').split(' - ').reverse().join(' - ') || '-', // the list shows "Nama - KODE"
      approver: val('approver') ? [val('approverEmail') ? `${nameOf(val('approver'))} - ${val('approverEmail')}` : nameOf(val('approver'))] : [],
      form: form(),
    };
    if (EDIT) { // a Rejected PPL that is fixed becomes Revise; a Draft keeps its Kondisi
      const now = form(), at = stamp(), sid = Date.now(); // sid groups the fields of one save
      const diff = Object.keys(now).filter(k => now[k] !== before[k]);
      changes = [...changes, ...diff.map(k => ({ sid, at, oleh: CURRENT_USER.name, email: CURRENT_USER.email, field: k, dari: before[k], ke: now[k] }))];
      // Withdraw mode Submit: the PPL stays Waiting; the change goes to Log History Status PPL
      if (WD && diff.length) events = [...events, { status: 'Waiting', kondisi: kondisiOf(), aksi: 'Penanggung jawab & approver diubah', oleh: CURRENT_USER.name, at, catatan: diff.map(pplFieldName).join(', ') }];
      before = now; history();
      const patch = JSON.parse(sessionStorage.pplPatch || '{}');
      patch[EDIT.ppc] = { ...patch[EDIT.ppc], ...fields, status, kondisi: kondisiOf(), changes, ...(events.length ? { events } : {}) };
      sessionStorage.pplPatch = JSON.stringify(patch);
      return { ppc: EDIT.ppc };
    }
    const list = JSON.parse(sessionStorage.pplNew || '[]');
    const row = {
      ppc: draftNo || String(26000200 + list.length + 1), status, kondisi: 'New', oleh: CURRENT_USER.name,
      waktu: stamp(),
      ...fields,
    };
    const at = list.findIndex(r => r.ppc === row.ppc);
    at < 0 ? list.unshift(row) : (list[at] = row);
    sessionStorage.pplNew = JSON.stringify(list);
    draftNo = row.ppc;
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
      else if (t === 'date') dates[k].set(x);
      else if (t === 'radio') { const r = [...$(id(k)).querySelectorAll('input')].find(i => i.value === x); if (r) r.checked = true; }
      else if (t === 'toggle') setTog(k, x === 'Ya');
      else if (t === 'file') files[k].set({ name: x });
      else $(id(k)).value = x;
    });
    if (v.cur) cur.set([v.cur]);
    ['pic', 'approver'].forEach(k => { const w = worker($(id(k)).value); if (w) $(id(k)).value = WORKER(w); }); // saved as a name
    fillAuto(true); // a PPL from the list has no PIC email or fungsi yet: take them from the pick
    refresh();
  }
  sync();
  // Ubah PPL: what the form held when opened or last saved, the change log, and the two Riwayat tabs
  let before = form(), changes = EDIT?.changes || [], events = EDIT?.events || [];
  function history() {
    if (!EDIT) return;
    const rej = EDIT.rejections || [];
    $('ppP1').innerHTML = pplChangesHTML(changes);
    $('ppP2').innerHTML = pplRejectionsHTML(rej);
    document.querySelector('[data-n="1"]').textContent = pplSaves(changes).length;
    document.querySelector('[data-n="2"]').textContent = rej.length;
  }
  if (EDIT) { kitTabs($('ppTabs')); history(); }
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
  $('ppDraft').addEventListener('click', () => { const r = save('Draft'); kitSaved(); clean = JSON.stringify(form()); kitToast(`Draft PPL ${r.ppc} tersimpan di ${EDIT && kondisiOf() === 'Revise' ? 'Daftar PPL' : 'menu Draft PPL'}`); });
  $('ppSend').addEventListener('click', async () => {
    const first = check();
    if (first) {
      box(first).scrollIntoView({ block: 'center', behavior: 'smooth' });
      (box(first).querySelector('input, textarea, .ddb'))?.focus({ preventScroll: true });
      return kitToast(KIT_ENFORCE_REQUIRED ? 'Lengkapi field yang wajib diisi' : 'Periksa kembali field yang ditandai', 'error');
    }
    if (!(await kitConfirm(WD ? { tone: 'info', title: 'Simpan perubahan approver?', desc: `PPL ${EDIT.ppc} tetap menunggu persetujuan, sekarang oleh ${nameOf(val('approver'))}.`, ok: 'Submit' }
      : { tone: 'info', title: 'Submit PPL?', desc: `PPL "${val('judul') || 'tanpa judul'}" dikirim ke ${nameOf(val('approver')) || 'approver'} untuk disetujui.`, ok: 'Submit' }))) return;
    const r = save('Waiting');
    sessionStorage.pplToast = WD ? `Perubahan penanggung jawab & approver PPL ${r.ppc} tersimpan` : `PPL ${r.ppc} ${EDIT ? 'disubmit ulang' : 'disubmit'} dan menunggu persetujuan di menu Approval PPL`;
    leave('daftar-ppl.html');
  });
  // Withdraw mode: cancel the PPL (reason required); unsaved approver changes are dropped
  $('ppWd')?.addEventListener('click', async () => {
    const why = await pplAskWithdraw(EDIT); if (!why) return;
    pplWithdraw(EDIT, why);
    sessionStorage.pplToast = `PPL ${EDIT.ppc} berhasil di-withdraw`;
    leave('daftar-ppl.html');
  });
})();
