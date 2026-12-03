/* Master › Periode Input dan Perubahan PPL: kit table (search, sort, column filter, pages) with
   No., Kode STK, Aktivitas (Periodic / Conditional), Deskripsi, Status, Tanggal Mulai, Tanggal Selesai (day and month, no year),
   Tahun Pengadaan (Over Years or one year) and Action: a toggle (Aktif / Non-Aktif) and a ⋯ menu with Ubah and Hapus.
   Buat Periode PPL / Ubah use one popup form (kit popup-form style). Load after kit.js and app.js. */
(() => {
  const e = K.esc, $ = id => document.getElementById(id);
  // shortcut: STK list and sample rows are fixed here; replace with the master unit / satuan kerja (STK) and periode API
  const STK = ['ALL', 'PPN', 'KPI', 'PIS', 'RU II', 'RU III', 'RU IV', 'RU V', 'RU VI', 'RU VII'];
  const AKT = ['Periodic', 'Conditional'];
  const YEARS = ['2025', '2026', '2027', '2028', '2029', '2030'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const MAX_DAY = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const DESC = { Periodic: 'Input rencana pengadaan untuk periode baru', Conditional: 'Penambahan atau perubahan rencana pengadaan di tahun berjalan' };
  // dates are 'MM-DD' (no year); tahun '' = Over Years
  const dm = v => { if (!v) return '-'; const [m, d] = v.split('-'); return `${+d} ${BULAN[+m - 1]}`; };
  let rows = [
    ['ALL', 'Periodic', '10-01', '12-31', ''],
    ['ALL', 'Conditional', '01-01', '09-30', ''],
    ['RU IV', 'Periodic', '10-01', '12-31', '2027'],
    ['RU IV', 'Conditional', '01-01', '09-30', '2027'],
    ['PPN', 'Periodic', '10-01', '12-31', ''],
    ['PPN', 'Conditional', '01-01', '09-30', ''],
    ['KPI', 'Periodic', '10-01', '12-31', '2027'],
    ['KPI', 'Conditional', '01-01', '09-30', '2027'],
    ['PIS', 'Periodic', '10-15', '12-15', '2027'],
    ['PIS', 'Conditional', '02-01', '09-30', '2027', false],
    ['RU II', 'Periodic', '10-01', '12-31', '2027'],
    ['RU II', 'Conditional', '01-01', '09-30', '2027'],
    ['RU III', 'Periodic', '10-01', '12-31', '2026', false],
    ['RU III', 'Conditional', '01-01', '09-30', '2026', false],
    ['RU V', 'Periodic', '10-01', '12-31', '2027'],
    ['RU V', 'Conditional', '01-01', '09-30', '2027'],
    ['RU VI', 'Periodic', '11-01', '12-31', '2027'],
    ['RU VI', 'Conditional', '01-01', '09-30', ''],
    ['RU VII', 'Periodic', '10-01', '12-31', '2027'],
    ['RU VII', 'Conditional', '03-01', '09-30', '2027', false],
  ].map(([kode, aktivitas, mulai, selesai, tahun, aktif = true], i) => ({ id: i + 1, kode, aktivitas, deskripsi: DESC[aktivitas], aktif, mulai, selesai, tahun }));
  let nextId = rows.length + 1;

  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c} shrink-0" aria-hidden="true">${d}</svg>`;
  const X = svg('<path d="M18 6 6 18M6 6l12 12"/>', 'w-4 h-4'), PLUS = svg('<path d="M12 5v14M5 12h14"/>');
  const EDIT = svg('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
  const TRASH = svg('<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>');
  const MORE = svg('<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>', 'w-4 h-4');
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover';
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute';
  const lab = (t, f) => `<label${f ? ` for="${f}"` : ''} class="block mb-1.5 text-[12.5px] text-fg">${t}<span class="text-red-500" aria-hidden="true"> *</span></label>`;
  const err = (id, t) => `<p id="${id}Err" class="hidden mt-1 text-[12px] text-red-500" role="alert">${t}</p>`;

  document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="mx-auto max-w-[1500px] px-3 sm:px-4 lg:px-5 py-5">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h1 class="text-[17px] sm:text-[19px] font-medium">Periode Input dan Perubahan PPL</h1>
      <button id="ppAdd" type="button" class="${btn1}">${PLUS}Buat Periode PPL</button>
    </div>
    <section data-table class="min-w-0 rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="ppH">
      <h2 id="ppH" class="px-2.5 pt-1.5 pb-2 text-[14px] font-medium">Daftar Periode</h2>
      <div data-toolbar class="flex flex-wrap items-start gap-2 px-1 pb-2"></div>
      <div class="rounded-lg bg-card border border-line scroll-x"><table id="ppTable" class="w-max min-w-full text-[13px]"></table></div>
      <div data-footer></div>
    </section>
  </div>
  <div id="ppMenu" role="menu" class="fixed z-[60] hidden min-w-[150px] p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]">
    <button type="button" role="menuitem" data-do="edit" class="w-full flex items-center gap-2.5 h-8 px-2.5 rounded-lg text-left hover:bg-hover"><span class="text-mute">${EDIT}</span>Edit</button>
    <div class="my-1 h-px bg-line" role="separator"></div>
    <button type="button" role="menuitem" data-do="del" class="w-full flex items-center gap-2.5 h-8 px-2.5 rounded-lg text-left text-red-500 hover:bg-red-500/10">${TRASH}Delete</button>
  </div>
  <dialog id="ppDlg" aria-labelledby="ppDlgH" class="w-[calc(100vw-24px)] max-w-[600px] max-h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
    <form method="dialog" novalidate class="flex flex-col max-h-[calc(100vh-48px)]">
      <div class="flex items-center gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <h3 id="ppDlgH" class="min-w-0 flex-1 text-[15px] font-medium">Buat Periode PPL</h3>
        <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${X}</button>
      </div>
      <div class="px-5 py-4 overflow-y-auto grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <div>${lab('Kode STK')}<button id="fKode" type="button" data-placeholder="Pilih kode STK" aria-label="Kode STK" class="ddb w-full !h-9"></button>${err('fKode', 'Pilih kode STK.')}</div>
        <div>${lab('Aktivitas')}<div id="fAkt" role="radiogroup" aria-label="Aktivitas" aria-describedby="fAktErr" class="flex flex-wrap gap-2">${AKT.map(a => `<label class="rbc"><input type="radio" class="rb" name="fAkt" value="${a}"><span>${a}</span></label>`).join('')}</div>${err('fAkt', 'Pilih aktivitas.')}</div>
        <div class="sm:col-span-2">${lab('Deskripsi', 'fDesc')}<textarea id="fDesc" rows="2" placeholder="Contoh: Input rencana pengadaan untuk periode baru" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea>${err('fDesc', 'Isi deskripsi.')}</div>
        ${['Mulai', 'Selesai'].map(x => `<div><span class="block mb-1.5 text-[12.5px] text-fg">Tanggal ${x}<span class="text-red-500" aria-hidden="true"> *</span></span>
          <div id="f${x}" class="grid grid-cols-[5.5rem_1fr] gap-2"><button id="f${x}D" type="button" data-placeholder="Tgl" aria-label="Tanggal ${x.toLowerCase()}" class="ddb w-full !h-9 !min-w-0"></button><button id="f${x}M" type="button" data-placeholder="Pilih bulan" aria-label="Bulan ${x.toLowerCase()}" class="ddb w-full !h-9 !min-w-0"></button></div>${err('f' + x, `Pilih tanggal dan bulan ${x.toLowerCase()}.`)}</div>`).join('')}
        <div><span class="block mb-1.5 text-[12.5px] text-fg">Status</span>
          <span class="flex items-center gap-2 h-9"><button id="fAktif" type="button" class="tog" role="switch" aria-checked="true" aria-labelledby="fAktifL"></button><span id="fAktifL">Aktif</span></span></div>
        <div class="sm:col-span-2 grid gap-x-4 gap-y-3.5 sm:grid-cols-2 pt-3.5 border-t border-line">
          <div><span class="block mb-1.5 text-[12.5px] text-fg">Tahun Pengadaan</span>
            <span class="flex items-center gap-2 h-9"><button id="fOver" type="button" class="tog" role="switch" aria-checked="true" aria-labelledby="fOverL"></button><span id="fOverL">Over Years</span></span></div>
          <div id="fTahunBox" hidden>${lab('Tahun')}<button id="fTahun" type="button" data-placeholder="Pilih tahun" aria-label="Tahun pengadaan" class="ddb w-full !h-9"></button>${err('fTahun', 'Pilih tahun pengadaan.')}</div>
        </div>
      </div>
      <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line">
        <button type="button" data-close class="${btn2}">Cancel</button>
        <button type="submit" class="${btn1}">Save</button>
      </div>
    </form>
  </dialog>`);

  // a row as the table shows it: status text, dates as "1 Oktober", '' year as Over Years (sorted and filtered as shown)
  const view = r => ({ ...r, status: r.aktif ? 'Aktif' : 'Non-Aktif', mulaiT: dm(r.mulai), selesaiT: dm(r.selesai), tahunT: r.tahun || 'Over Years' });
  // table: Action = toggle (status) + ⋯ menu; Status shows the toggle's state
  const table = kitTable($('ppTable'), [
    ['kode', 'Kode STK', true, true],
    ['aktivitas', 'Aktivitas', true, true],
    ['deskripsi', 'Deskripsi', true],
    ['status', 'Status', true, true],
    ['mulaiT', 'Tanggal Mulai', true],
    ['selesaiT', 'Tanggal Selesai', true],
    ['tahunT', 'Tahun Pengadaan', true, true],
    ['act', 'Action', false],
  ], rows.map(view), {
    numbered: true, resizable: true, empty: 'Belum ada periode.', filterOptions: { status: ['Aktif', 'Non-Aktif'] },
    toolbar: { label: 'periode', search: ['kode', 'aktivitas', 'deskripsi', 'status', 'mulaiT', 'selesaiT', 'tahunT'] },
    render: (r, k) => k === 'status' ? kitBadge(r.status, { color: r.aktif ? 'success' : 'neutral' })
      : k === 'deskripsi' ? `<div class="whitespace-normal min-w-[220px] max-w-[340px]">${e(r.deskripsi)}</div>`
      : k === 'kode' ? `<span class="font-medium text-fg">${e(r.kode)}</span>`
      : k === 'act' ? `<div class="flex items-center gap-1.5"><button type="button" data-tog="${r.id}" class="tog${r.aktif ? '' : ' off'}" role="switch" aria-checked="${r.aktif}" aria-label="${r.aktif ? 'Nonaktifkan' : 'Aktifkan'} periode ${e(r.aktivitas)} ${e(r.kode)}" title="${r.aktif ? 'Nonaktifkan' : 'Aktifkan'}"></button><button type="button" data-more="${r.id}" aria-haspopup="menu" aria-label="More actions" title="More actions" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg">${MORE}</button></div>`
      : e(r[k]),
  });
  const refresh = () => table.setRows(rows.map(view));
  const byId = id => rows.find(r => r.id === +id);

  // toggle in the row: the kit flips it and fires "change"; the status follows
  $('ppTable').addEventListener('change', ev => {
    const t = ev.target.closest('[data-tog]'); if (!t) return;
    const r = byId(t.dataset.tog); r.aktif = t.getAttribute('aria-checked') === 'true';
    refresh();
    kitToast(`Periode ${r.aktivitas} ${r.kode} ${r.aktif ? 'diaktifkan' : 'dinonaktifkan'}`);
  });

  // ⋯ menu (one panel, placed under the clicked button; closes like the kit popups)
  const menu = $('ppMenu');
  let menuRow = null;
  const closeMenu = () => { menu.classList.add('hidden'); menuRow = null; };
  $('ppTable').addEventListener('click', ev => {
    const b = ev.target.closest('[data-more]'); if (!b) return;
    ev.stopPropagation();
    if (menuRow === +b.dataset.more) return closeMenu();
    document.dispatchEvent(new CustomEvent('kit:popover', { detail: menu }));
    menuRow = +b.dataset.more;
    menu.classList.remove('hidden');
    const p = b.getBoundingClientRect();
    Object.assign(menu.style, { top: p.bottom + 4 + 'px', left: Math.max(8, Math.min(p.right - menu.offsetWidth, innerWidth - menu.offsetWidth - 8)) + 'px' });
    menu.querySelector('[role=menuitem]').focus();
  });
  document.addEventListener('click', ev => { if (!menu.contains(ev.target)) closeMenu(); });
  document.addEventListener('kit:popover', ev => { if (ev.detail !== menu) closeMenu(); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape') closeMenu(); });
  addEventListener('scroll', closeMenu, true);
  menu.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-do]'); if (!b) return;
    const r = byId(menuRow); closeMenu();
    if (b.dataset.do === 'edit') return openForm(r);
    if (!(await kitConfirm({ tone: 'danger', title: 'Hapus periode?', desc: `Periode ${r.aktivitas} untuk ${r.kode} (${r.tahun || 'Over Years'}) akan dihapus.`, ok: 'Delete' }))) return;
    rows = rows.filter(x => x !== r); refresh();
    kitToast('Periode dihapus');
  });

  // Tambah / Ubah popup
  const dlg = kitDialog($('ppDlg')), form = $('ppDlg').querySelector('form');
  const kode = kitDropdown($('fKode'), STK.map(x => [x, x]), { onChange: () => show('fKode', false) });
  // Aktivitas: radio cards (a bordered option with its bullet on the left)
  const akt = { get: () => [$('fAkt').querySelector(':checked')?.value].filter(Boolean), set: v => $('fAkt').querySelectorAll('input').forEach(i => { i.checked = i.value === v[0]; }) };
  $('fAkt').addEventListener('change', () => show('fAkt', false));
  const thn = kitDropdown($('fTahun'), YEARS.map(y => [y, y]), { onChange: () => show('fTahun', false) });
  const pair = x => ({ // Tanggal + Bulan dropdowns; value 'MM-DD'
    d: kitDropdown($(`f${x}D`), Array.from({ length: 31 }, (_, i) => [String(i + 1).padStart(2, '0'), String(i + 1)]), { onChange: () => show('f' + x, false) }),
    m: kitDropdown($(`f${x}M`), BULAN.map((b, i) => [String(i + 1).padStart(2, '0'), b]), { onChange: () => show('f' + x, false) }),
  });
  const mulai = pair('Mulai'), selesai = pair('Selesai');
  const getDm = p => p.d.get()[0] && p.m.get()[0] ? `${p.m.get()[0]}-${p.d.get()[0]}` : '';
  const setDm = (p, v) => { p.m.set(v ? [v.slice(0, 2)] : []); p.d.set(v ? [v.slice(3)] : []); };
  const okDm = v => !!v && +v.slice(3) <= MAX_DAY[+v.slice(0, 2) - 1]; // 31 April and 30 Februari are not dates
  const aktif = $('fAktif'), over = $('fOver');
  aktif.addEventListener('change', () => { $('fAktifL').textContent = aktif.getAttribute('aria-checked') === 'true' ? 'Aktif' : 'Non-Aktif'; });
  // Over Years on: no year; off: pick the year
  const isOver = () => over.getAttribute('aria-checked') === 'true';
  over.addEventListener('change', () => { $('fTahunBox').hidden = isOver(); show('fTahun', false); });
  $('fDesc').addEventListener('input', () => show('fDesc', false));
  const BORDER = { fKode: 'fKode', fDesc: 'fDesc', fTahun: 'fTahun' };
  const show = (id, on) => {
    $(id + 'Err').classList.toggle('hidden', !on);
    if (BORDER[id]) $(id).classList.toggle('!border-red-500', on);
    else $(id).querySelectorAll('.ddb').forEach(b => b.classList.toggle('!border-red-500', on));
  };
  let editing = null;
  const setTog = (b, l, on, yes, no) => { b.setAttribute('aria-checked', on); b.classList.toggle('off', !on); $(l).textContent = on ? yes : no; };
  const openForm = r => {
    editing = r || null;
    $('ppDlgH').textContent = r ? 'Ubah Periode PPL' : 'Buat Periode PPL';
    kode.set(r ? [r.kode] : []); akt.set(r ? [r.aktivitas] : []); $('fDesc').value = r?.deskripsi || '';
    setDm(mulai, r?.mulai); setDm(selesai, r?.selesai);
    setTog(aktif, 'fAktifL', r ? r.aktif : true, 'Aktif', 'Non-Aktif');
    setTog(over, 'fOverL', !r?.tahun, 'Over Years', 'Over Years');
    $('fTahunBox').hidden = !!isOver(); thn.set(r?.tahun ? [r.tahun] : []);
    ['fKode', 'fAkt', 'fDesc', 'fMulai', 'fSelesai', 'fTahun'].forEach(id => show(id, false));
    dlg.open(); $('fKode').focus();
  };
  $('ppAdd').addEventListener('click', () => openForm());
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const v = { kode: kode.get()[0], aktivitas: akt.get()[0], deskripsi: $('fDesc').value.trim(), mulai: getDm(mulai), selesai: getDm(selesai), tahun: isOver() ? '' : thn.get()[0] || '', aktif: aktif.getAttribute('aria-checked') === 'true' };
    const R = KIT_ENFORCE_REQUIRED; // empty mandatory fields pass unless enforced; a filled date must still be a real date
    const bad = { fKode: R && !v.kode, fAkt: R && !v.aktivitas, fDesc: R && !v.deskripsi, fMulai: v.mulai ? !okDm(v.mulai) : R, fSelesai: v.selesai ? !okDm(v.selesai) : R, fTahun: R && !isOver() && !v.tahun };
    Object.entries(bad).forEach(([id, on]) => show(id, on));
    const first = Object.keys(bad).find(id => bad[id]);
    if (first) { ($(first).matches('.ddb, textarea') ? $(first) : $(first).querySelector('.ddb, input')).focus(); return; }
    if (editing) Object.assign(editing, v); else rows.unshift({ id: nextId++, ...v });
    refresh(); dlg.close();
    kitToast(editing ? 'Periode diperbarui' : 'Periode ditambahkan');
  });
})();
