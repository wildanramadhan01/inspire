/* Procurement Plan List › Daftar PPL › Buat PPL: the PPL form in grouped boxes, with Simpan sebagai Draft and Submit at the
   top right. Draft saves without checks (New - Draft); Submit checks required fields, asks to confirm, then the PPL is
   New - Waiting. Saved PPL are passed to the PPL pages through sessionStorage ('pplNew').
   buat-ppl.html?edit=1 is Ubah PPL (action Ubah on a Draft or Rejected PPL, row in sessionStorage 'pplEdit'): tabs Form PPL
   (filled from the PPL), Riwayat Perubahan Data (field, before, after; added on every save) and Riwayat Penolakan. Saving a
   Rejected PPL gives Revise - Draft (shown in Daftar PPL) or Revise - Waiting; changes are stored by PPC ('pplPatch').
   Load after kit.js, app.js and ppl-shared.js (body data-menu="daftar-ppl.html" data-crumb="Buat PPL"). */
(() => {
  const e = K.esc, $ = id => document.getElementById(id);
  const F = PPL_F, GROUPS = PPL_GROUPS; // fields and boxes: ppl-shared.js
  // Ubah PPL: the row from the list, with what was saved here since (so a reload shows the latest data)
  let EDIT = new URLSearchParams(location.search).has('edit') ? JSON.parse(sessionStorage.pplEdit || 'null') : null;
  if (EDIT) EDIT = { ...EDIT, ...JSON.parse(sessionStorage.pplPatch || '{}')[EDIT.ppc] };
  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c} shrink-0" aria-hidden="true">${d}</svg>`;
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover';
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute';
  const id = k => 'pp_' + k;
  const label = k => { const [l, t, req] = F[k]; const lab = ['dd', 'date', 'money', 'radio'].includes(t) ? 'span' : `label for="${id(k)}"`; return `<${lab} class="block mb-1.5 text-[12.5px] text-fg">${e(l)}${req ? '<span class="text-red-500" aria-hidden="true"> *</span>' : ''}</${lab.split(' ')[0]}>`; };
  const control = k => {
    const [l, t, , x] = F[k], i = id(k);
    if (t === 'dd') return `<button id="${i}" type="button" data-placeholder="Pilih ${e(l.toLowerCase())}" aria-label="${e(l)}" class="ddb w-full !h-9"></button>`;
    if (t === 'text') return `<input id="${i}" placeholder="${e(x)}" class="${input}">`;
    if (t === 'email') return `<input id="${i}" type="email" placeholder="${e(x)}" class="${input}">`;
    if (t === 'area') return `<textarea id="${i}" rows="4" placeholder="${e(x)}" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea>`;
    if (t === 'date') return `<div id="${i}"></div>`;
    if (t === 'radio') return `<div id="${i}" role="radiogroup" aria-label="${e(l)}" class="flex flex-wrap items-center gap-x-5 gap-y-1.5 min-h-9">${x.map(o => `<label class="inline-flex items-start gap-2 min-w-0 cursor-pointer"><input type="radio" class="rb mt-[3px]" name="${i}" value="${e(o)}"><span class="min-w-0">${e(o)}</span></label>`).join('')}</div>`;
    if (t === 'money') return `<div class="flex gap-2"><button id="${i}Cur" type="button" data-placeholder="Mata uang" aria-label="Mata uang" class="ddb !h-9 !min-w-[8.5rem] shrink-0"></button><input id="${i}" inputmode="numeric" placeholder="0" aria-label="${e(l)}" class="${input} tabular-nums"></div>`;
    if (t === 'pct') return `<div class="relative"><input id="${i}" inputmode="decimal" placeholder="0" class="${input} pr-8 tabular-nums"><span class="absolute right-3 top-1/2 -translate-y-1/2 text-mute pointer-events-none">%</span></div>`;
  };
  const err = k => `<p data-err="${k}" class="hidden mt-1 text-[12px] text-red-500" role="alert"></p>`;

  document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="mx-auto max-w-[1500px] px-3 sm:px-4 lg:px-5 py-5">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h1 class="text-[17px] sm:text-[19px] font-medium">${EDIT ? `Ubah PPL ${e(EDIT.ppc)}` : 'Buat PPL'}</h1>
      <div class="flex flex-wrap items-center gap-2">
        <a href="daftar-ppl.html" class="${btn2}">${svg('<path d="M19 12H5M12 19l-7-7 7-7"/>')}Kembali</a>
        <span class="w-px h-6 mx-1 bg-line" role="separator" aria-orientation="vertical"></span>
        <button id="ppDraft" type="button" class="${btn2}">${svg('<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7"/>')}Simpan sebagai Draft</button>
        <button id="ppSend" type="button" class="${btn1}">${svg('<path d="M14.5 21.7a.5.5 0 0 0 .9-.1l6.5-19a.5.5 0 0 0-.6-.6l-19 6.5a.5.5 0 0 0-.1.9l7.9 3.2a2 2 0 0 1 1.1 1.1zM21.9 2.1l-11 11"/>')}Submit</button>
      </div>
    </div>
    ${EDIT ? `<div id="ppTabs"><div role="tablist" aria-label="Ubah PPL" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
      ${['Form PPL', 'Riwayat Perubahan Data', 'Riwayat Penolakan'].map((l, i) => `<button type="button" role="tab" id="ppT${i}" aria-controls="ppP${i}" aria-selected="${!i}" class="flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">${l}${i ? `<span data-n="${i}" class="px-2 py-0.5 rounded-lg bg-hover text-[12.5px] font-normal tabular-nums text-mute"></span>` : ''}</button>`).join('')}
    </div>` : ''}
    <div ${EDIT ? 'role="tabpanel" id="ppP0" aria-labelledby="ppT0" ' : ''}class="${EDIT ? 'lg:h-[calc(100vh-188px)]' : 'lg:h-[calc(100vh-140px)]'} overflow-y-auto">
    <form id="ppForm" novalidate class="space-y-3">${GROUPS.map(([title, keys, full = []], gi) => `<section class="rounded-lg border border-line bg-card px-5 py-4" aria-labelledby="ppG${gi}">
      <h3 id="ppG${gi}" class="mb-3 text-[14px] font-semibold">${e(title)}</h3>
      <div class="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">${keys.map(k => `<div data-f="${k}" class="min-w-0${full.includes(k) ? ' sm:col-span-2' : ''}">${label(k)}${control(k)}${err(k)}</div>`).join('')}</div>
    </section>`).join('')}</form>
    </div>
    ${EDIT ? `<div role="tabpanel" id="ppP1" aria-labelledby="ppT1" tabindex="0" hidden></div><div role="tabpanel" id="ppP2" aria-labelledby="ppT2" tabindex="0" hidden></div></div>` : ''}
  </div>`);

  // controls
  const dd = {}, dates = {};
  Object.entries(F).forEach(([k, [l, t, , x]]) => {
    if (t === 'dd') dd[k] = kitDropdown($(id(k)), x.map(o => [o, o]), { onChange: () => clearErr(k) });
    if (t === 'date') dates[k] = kitDateField($(id(k)), { label: l, form: true, onChange: () => clearErr(k) });
  });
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
    c.classList.add(isDd ? 'ddb-x' : c.id === id('tkdn') ? '!pr-14' : '!pr-8'); // the % field keeps room for its unit
    wrap.insertAdjacentHTML('beforeend', `<button type="button" tabindex="-1" aria-label="Hapus isian" title="Hapus isian" class="hidden absolute ${c.tagName === 'TEXTAREA' ? 'top-2' : 'top-1/2 -translate-y-1/2'} ${isDd ? 'right-8' : c.id === id('tkdn') ? 'right-7' : 'right-2'} place-items-center w-5 h-5 rounded text-mute hover:text-fg hover:bg-hover">${xs}</button>`);
    const x = wrap.lastElementChild;
    x.addEventListener('click', () => { empty(); refresh(); c.focus(); });
    clears.push(() => { const on = has(); x.classList.toggle('hidden', !on); x.classList.toggle('grid', on); });
  };
  const refresh = () => clears.forEach(f => f());
  Object.entries(F).forEach(([k, [, t]]) => {
    const c = $(id(k));
    if (t === 'dd') addClear(c, () => dd[k].get().length > 0, () => { dd[k].set([]); clearErr(k); }, true);
    if (['text', 'email', 'area', 'money', 'pct'].includes(t)) addClear(c, () => !!c.value, () => { c.value = ''; c.dispatchEvent(new Event('input', { bubbles: true })); });
  });
  $('ppForm').addEventListener('input', refresh);
  document.addEventListener('click', () => setTimeout(refresh)); // dropdown picks
  refresh();

  const val = k => {
    const t = F[k][1];
    if (t === 'dd') return dd[k].get()[0] || '';
    if (t === 'date') return dates[k].get();
    if (t === 'radio') return $(id(k)).querySelector(':checked')?.value || '';
    return $(id(k)).value.trim();
  };
  const box = k => document.querySelector(`[data-f="${k}"]`);
  const showErr = (k, msg) => {
    const p = box(k).querySelector('[data-err]'); p.textContent = msg; p.classList.remove('hidden');
    if (dates[k]) dates[k].setError(true); else if (F[k][1] !== 'radio') box(k).querySelector('input, textarea, .ddb')?.classList.add('!border-red-500');
  };
  function clearErr(k) {
    box(k).querySelector('[data-err]').classList.add('hidden');
    if (dates[k]) dates[k].setError(false);
    box(k).querySelectorAll('.\\!border-red-500').forEach(n => n.classList.remove('!border-red-500'));
  }
  // Submit: required fields filled, emails and dates valid, end not before start, TKDN at most 100%
  const check = () => {
    const bad = [];
    Object.entries(F).forEach(([k, [l, t, req]]) => {
      const v = val(k);
      if (t === 'date' && v === null) return bad.push([k, 'Format tanggal dd/mm/yyyy.']);
      if (req && !v) return bad.push([k, `${t === 'dd' ? 'Pilih' : 'Isi'} ${l.toLowerCase()}.`]);
      if (t === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) bad.push([k, 'Format email tidak valid.']);
    });
    if (val('mulai') && val('berakhir') && val('berakhir') < val('mulai')) bad.push(['berakhir', 'Waktu berakhir tidak boleh sebelum waktu mulai.']);
    const p = Number(val('tkdn').replace(',', '.'));
    if (val('tkdn') && p > 100) bad.push(['tkdn', 'Nilai TKDN maksimal 100%.']);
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
  const form = () => Object.fromEntries([...Object.keys(F).map(k => [k, val(k)]), ['cur', cur.get()[0] || '']]);
  const save = status => {
    const fields = {
      judul: val('judul') || '-', pic: val('pic') || '-', pelaksana: val('pelaksana') || '-', fungsi: val('fungsi') || '-', jenis: val('jenis') || '-',
      tahun: val('tahun') || '-', kbo: [val('namaKbo'), val('kbo')].filter(Boolean).join(' - ') || '-',
      approver: val('approver') ? [val('approverEmail') ? `${val('approver')} - ${val('approverEmail')}` : val('approver')] : [],
      form: form(),
    };
    if (EDIT) { // a Rejected PPL that is fixed becomes Revise; a Draft keeps its Kondisi
      const now = form(), at = stamp(), sid = Date.now(); // sid groups the fields of one save
      changes = [...changes, ...Object.keys(now).filter(k => now[k] !== before[k]).map(k => ({ sid, at, oleh: CURRENT_USER.name, email: CURRENT_USER.email, field: k, dari: before[k], ke: now[k] }))];
      before = now; history();
      const patch = JSON.parse(sessionStorage.pplPatch || '{}');
      patch[EDIT.ppc] = { ...patch[EDIT.ppc], ...fields, status, kondisi: kondisiOf(), changes };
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
    const v = pplFormOf(EDIT);
    Object.entries(v).forEach(([k, x]) => {
      if (!x || x === '-' || !F[k]) return;
      const t = F[k][1];
      if (t === 'dd') dd[k].set([x]);
      else if (t === 'date') dates[k].set(x);
      else if (t === 'radio') { const r = [...$(id(k)).querySelectorAll('input')].find(i => i.value === x); if (r) r.checked = true; }
      else $(id(k)).value = x;
    });
    if (v.cur) cur.set([v.cur]);
    refresh();
  }
  // Ubah PPL: what the form held when opened or last saved, the change log, and the two Riwayat tabs
  let before = form(), changes = EDIT?.changes || [];
  function history() {
    if (!EDIT) return;
    const rej = EDIT.rejections || [];
    $('ppP1').innerHTML = pplChangesHTML(changes);
    $('ppP2').innerHTML = pplRejectionsHTML(rej);
    document.querySelector('[data-n="1"]').textContent = pplSaves(changes).length;
    document.querySelector('[data-n="2"]').textContent = rej.length;
  }
  if (EDIT) { kitTabs($('ppTabs')); history(); }
  $('ppDraft').addEventListener('click', () => { const r = save('Draft'); kitToast(`Draft PPL ${r.ppc} tersimpan di ${EDIT && kondisiOf() === 'Revise' ? 'Daftar PPL' : 'menu Draft PPL'}`); });
  $('ppSend').addEventListener('click', async () => {
    const first = check();
    if (first) {
      box(first).scrollIntoView({ block: 'center', behavior: 'smooth' });
      (box(first).querySelector('input, textarea, .ddb'))?.focus({ preventScroll: true });
      return kitToast('Lengkapi field yang wajib diisi', 'error');
    }
    if (!(await kitConfirm({ tone: 'info', title: 'Submit PPL?', desc: `PPL "${val('judul')}" dikirim ke ${val('approver')} untuk disetujui.`, ok: 'Submit' }))) return;
    const r = save('Waiting');
    sessionStorage.pplToast = `PPL ${r.ppc} ${EDIT ? 'disubmit ulang' : 'disubmit'} dan menunggu persetujuan di menu Approval PPL`;
    location.href = 'daftar-ppl.html';
  });
})();
