/* Master Data › Periode Input dan Perubahan PPL: kit table (search, sort, column filter, pages) with
   No., Kode Penyedia, Aktivitas, Status, Tanggal Mulai, Tanggal Selesai, Tahun and Action:
   a toggle (Aktif / Non-Aktif) and a ⋯ menu with Ubah and Hapus. Buat Periode PPL / Ubah use one popup form (kit popup-form style).
   Load after kit.js and app.js. */
(() => {
  const e = K.esc, $ = id => document.getElementById(id);
  const YEARS = ['2024', '2025', '2026', '2027', '2028'];
  // shortcut: sample rows; replace with the master data API
  let rows = [
    ['ALL', 'Input PPL', true, '2025-10-01', '2025-11-30', '2026'],
    ['ALL', 'Perubahan PPL', false, '2026-03-01', '2026-03-31', '2026'],
    ['PLS', 'Input PPL', true, '2025-10-01', '2025-11-30', '2026'],
    ['PLS', 'Perubahan PPL', true, '2026-06-01', '2026-06-30', '2026'],
    ['ProcRUVI', 'Input PPL', false, '2024-10-01', '2024-11-30', '2025'],
    ['ProcRUVI', 'Perubahan PPL', false, '2025-04-01', '2025-04-30', '2025'],
    ['PM', 'Input PPL', true, '2026-10-01', '2026-11-30', '2027'],
    ['PLS', 'Input PPL', true, '2025-10-01', '2025-11-30', '2026'],
    ['PLS', 'Perubahan PPL', false, '2026-09-01', '2026-09-30', '2026'],
    ['ALL', 'Input PPL', true, '2026-10-01', '2026-11-30', '2027'],
    ['PM', 'Perubahan PPL', true, '2026-07-01', '2026-07-31', '2026'],
  ].map(([kode, aktivitas, aktif, mulai, selesai, tahun], i) => ({ id: i + 1, kode, aktivitas, aktif, mulai, selesai, tahun }));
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
    <button type="button" role="menuitem" data-do="edit" class="w-full flex items-center gap-2.5 h-8 px-2.5 rounded-lg text-left hover:bg-hover"><span class="text-mute">${EDIT}</span>Ubah</button>
    <div class="my-1 h-px bg-line" role="separator"></div>
    <button type="button" role="menuitem" data-do="del" class="w-full flex items-center gap-2.5 h-8 px-2.5 rounded-lg text-left text-red-500 hover:bg-red-500/10">${TRASH}Hapus</button>
  </div>
  <dialog id="ppDlg" aria-labelledby="ppDlgH" class="w-[calc(100vw-24px)] max-w-[600px] max-h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
    <form method="dialog" novalidate class="flex flex-col max-h-[calc(100vh-48px)]">
      <div class="flex items-center gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <h3 id="ppDlgH" class="min-w-0 flex-1 text-[15px] font-medium">Buat Periode PPL</h3>
        <button type="button" data-close aria-label="Tutup" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${X}</button>
      </div>
      <div class="px-5 py-4 overflow-y-auto grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <div>${lab('Kode Penyedia', 'fKode')}<input id="fKode" placeholder="Contoh: ALL, PLS, ProcRUVI, PM" aria-describedby="fKodeErr" class="${input}">${err('fKode', 'Isi kode penyedia.')}</div>
        <div>${lab('Aktivitas', 'fAkt')}<input id="fAkt" placeholder="Contoh: Input PPL, Perubahan PPL" aria-describedby="fAktErr" class="${input}">${err('fAkt', 'Isi aktivitas.')}</div>
        <div>${lab('Tanggal Mulai')}<div id="fMulai"></div>${err('fMulai', 'Isi tanggal mulai dengan format dd/mm/yyyy.')}</div>
        <div>${lab('Tanggal Selesai')}<div id="fSelesai"></div>${err('fSelesai', 'Isi tanggal selesai, tidak boleh sebelum tanggal mulai.')}</div>
        <div>${lab('Tahun')}<button id="fTahun" type="button" data-placeholder="Pilih tahun" class="ddb w-full !h-9"></button>${err('fTahun', 'Pilih tahun.')}</div>
        <div><span class="block mb-1.5 text-[12.5px] text-fg">Status</span>
          <span class="flex items-center gap-2 h-9"><button id="fAktif" type="button" class="tog" role="switch" aria-checked="true" aria-labelledby="fAktifL"></button><span id="fAktifL">Aktif</span></span></div>
      </div>
      <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line">
        <button type="button" data-close class="${btn2}">Batal</button>
        <button type="submit" class="${btn1}">Simpan</button>
      </div>
    </form>
  </dialog>`);

  // table: Action = toggle (status) + ⋯ menu; Status shows the toggle's state
  const table = kitTable($('ppTable'), [
    ['kode', 'Kode Penyedia', true, true],
    ['aktivitas', 'Aktivitas', true, true],
    ['status', 'Status', true, true],
    ['mulai', 'Tanggal Mulai', true],
    ['selesai', 'Tanggal Selesai', true],
    ['tahun', 'Tahun', true, true],
    ['act', 'Action', false],
  ], rows.map(r => ({ ...r, status: r.aktif ? 'Aktif' : 'Non-Aktif' })), {
    numbered: true, resizable: true, empty: 'Belum ada periode.',
    toolbar: { label: 'periode', search: ['kode', 'aktivitas', 'status', 'mulai', 'selesai', 'tahun'] },
    render: (r, k) => k === 'status' ? kitBadge(r.status, { color: r.aktif ? 'success' : 'neutral' })
      : k === 'mulai' || k === 'selesai' ? kitDmy(r[k])
      : k === 'kode' ? `<span class="font-medium text-fg">${e(r.kode)}</span>`
      : k === 'act' ? `<div class="flex items-center gap-1.5"><button type="button" data-tog="${r.id}" class="tog${r.aktif ? '' : ' off'}" role="switch" aria-checked="${r.aktif}" aria-label="${r.aktif ? 'Nonaktifkan' : 'Aktifkan'} periode ${e(r.aktivitas)} ${e(r.kode)}" title="${r.aktif ? 'Nonaktifkan' : 'Aktifkan'}"></button><button type="button" data-more="${r.id}" aria-haspopup="menu" aria-label="Aksi lain" title="Aksi lain" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg">${MORE}</button></div>`
      : e(r[k]),
  });
  const refresh = () => table.setRows(rows.map(r => ({ ...r, status: r.aktif ? 'Aktif' : 'Non-Aktif' })));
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
    if (!(await kitConfirm({ tone: 'danger', title: 'Hapus periode?', desc: `Periode ${r.aktivitas} untuk ${r.kode} (${r.tahun}) akan dihapus.`, ok: 'Hapus' }))) return;
    rows = rows.filter(x => x !== r); refresh();
    kitToast('Periode dihapus');
  });

  // Tambah / Ubah popup
  const dlg = kitDialog($('ppDlg')), form = $('ppDlg').querySelector('form');
  const thn = kitDropdown($('fTahun'), YEARS.map(y => [y, y]), { onChange: () => show('fTahun', false) });
  const mulai = kitDateField($('fMulai'), { label: 'Tanggal Mulai', form: true, onChange: () => { show('fMulai', false); mulai.setError(false); } });
  const selesai = kitDateField($('fSelesai'), { label: 'Tanggal Selesai', form: true, onChange: () => { show('fSelesai', false); selesai.setError(false); } });
  const aktif = $('fAktif');
  aktif.addEventListener('change', () => { $('fAktifL').textContent = aktif.getAttribute('aria-checked') === 'true' ? 'Aktif' : 'Non-Aktif'; });
  ['fKode', 'fAkt'].forEach(id => $(id).addEventListener('input', () => show(id, false)));
  const show = (id, on) => { $(id + 'Err').classList.toggle('hidden', !on); if (id === 'fKode' || id === 'fAkt' || id === 'fTahun') $(id).classList.toggle('!border-red-500', on); };
  let editing = null;
  const setAktif = on => { aktif.setAttribute('aria-checked', on); aktif.classList.toggle('off', !on); $('fAktifL').textContent = on ? 'Aktif' : 'Non-Aktif'; };
  const openForm = r => {
    editing = r || null;
    $('ppDlgH').textContent = r ? 'Ubah Periode PPL' : 'Buat Periode PPL';
    $('fKode').value = r?.kode || ''; $('fAkt').value = r?.aktivitas || ''; thn.set(r ? [r.tahun] : []);
    mulai.set(r?.mulai || ''); selesai.set(r?.selesai || '');
    setAktif(r ? r.aktif : true);
    ['fKode', 'fAkt', 'fMulai', 'fSelesai', 'fTahun'].forEach(id => show(id, false)); mulai.setError(false); selesai.setError(false);
    dlg.open(); $('fKode').focus();
  };
  $('ppAdd').addEventListener('click', () => openForm());
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const v = { kode: $('fKode').value.trim(), aktivitas: $('fAkt').value.trim(), mulai: mulai.get(), selesai: selesai.get(), tahun: thn.get()[0], aktif: aktif.getAttribute('aria-checked') === 'true' };
    const bad = { fKode: !v.kode, fAkt: !v.aktivitas, fMulai: !v.mulai, fSelesai: !v.selesai || (!!v.mulai && v.selesai < v.mulai), fTahun: !v.tahun };
    Object.entries(bad).forEach(([id, on]) => show(id, on));
    mulai.setError(bad.fMulai); selesai.setError(bad.fSelesai);
    const first = Object.keys(bad).find(id => bad[id]);
    if (first) { ($(first).querySelector?.('input') || $(first)).focus(); return; }
    if (editing) Object.assign(editing, v); else rows.unshift({ id: nextId++, ...v });
    refresh(); dlg.close();
    kitToast(editing ? 'Periode diperbarui' : 'Periode ditambahkan');
  });
})();
