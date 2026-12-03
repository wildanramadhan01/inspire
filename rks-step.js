/* Step 3 "RKS" of a pengadaan.
   - Template box: template dropdown (kept with the item, does not change the document) + Download menu (Template RKS / RK).
   - Dokumen box: kit tabs "Halaman RKS" / "Halaman RK", each one A4 page shown right away, filled from Detail Pengadaan.
     Highlights follow the RKS warning popup: yellow = may be revised, red = must be filled.
   - Edits are saved automatically (autosave) and enable Generate RKS/RK (Dokumen box, top right), which produces the
     final RKS/RK from the edited pages; it is disabled again until the next edit.
   - Editing: a Word-style toolbar over the page (incl. font and font size); the page is editable in place and the edited text is kept with the item.
   rksStep(el, values, { onChange, detail }) returns { get, refresh } (refresh re-reads detail() while a page is unedited). */
// shortcut: sample templates and a fixed one-page text; replace with the Template master data and the real documents
const RKS_TEMPLATES = ['Template Pengadaan Barang', 'Template Pengadaan Jasa', 'Template Jasa Konstruksi', 'Template Jasa Konsultan'];

function rksStep(el, values = {}, { onChange = () => {}, detail = () => ({}), autosave = onChange, readonly = false } = {}) {
  const e = K.esc;
  const btn2 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover shrink-0 disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c}" aria-hidden="true">${d}</svg>`;
  const box = 'rounded-lg border border-line bg-card px-5 py-4';
  const tab = 'flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium';
  const DOCS = ['RKS', 'RK'];
  const html = { ...(values.html || {}) }; // edited pages; an unedited page is rebuilt from Detail Pengadaan

  // Word-style tools: [command, label, icon path | text, value]; '|' = separator
  const T = [
    ['undo', 'Urungkan (Ctrl+Z)', '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'],
    ['redo', 'Ulangi (Ctrl+Y)', '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'], '|',
    ['style'], ['font'], ['size'], '|',
    ['bold', 'Tebal (Ctrl+B)', '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/>'],
    ['italic', 'Miring (Ctrl+I)', '<path d="M19 4h-9M14 20H5M15 4 9 20"/>'],
    ['underline', 'Garis bawah (Ctrl+U)', '<path d="M6 4v6a6 6 0 0 0 12 0V4M4 20h16"/>'],
    ['strikeThrough', 'Coret', '<path d="M16 4H9a3 3 0 0 0-2.83 4M14 12a4 4 0 0 1 0 8H6M4 12h16"/>'], '|',
    ['hiliteColor', 'Sorot kuning (boleh direvisi)', 'y', '#fde047'],
    ['hiliteColor', 'Sorot merah (wajib diisi)', 'r', '#ef4444'],
    ['hiliteColor', 'Hapus sorotan', '<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21M22 21H7M5 11l9 9"/>', 'transparent'], '|',
    ['justifyLeft', 'Rata kiri', '<path d="M15 12H3M17 18H3M21 6H3"/>'],
    ['justifyCenter', 'Rata tengah', '<path d="M17 12H7M19 18H5M21 6H3"/>'],
    ['justifyRight', 'Rata kanan', '<path d="M21 12H9M21 18H7M21 6H3"/>'],
    ['justifyFull', 'Rata kiri-kanan', '<path d="M3 12h18M3 18h18M3 6h18"/>'], '|',
    ['insertUnorderedList', 'Daftar berbutir', '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'],
    ['insertOrderedList', 'Daftar bernomor', '<path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>'],
    ['outdent', 'Kurangi indentasi', '<path d="M21 12H11M21 18H11M21 6H11M7 8l-4 4 4 4"/>'],
    ['indent', 'Tambah indentasi', '<path d="M21 12H11M21 18H11M21 6H11M3 8l4 4-4 4"/>'], '|',
    ['removeFormat', 'Hapus format', '<path d="M4 7V4h16v3M5 20h6M13 4 8 20M15 15l5 5M20 15l-5 5"/>'],
  ];
  // paragraph styles [block tag, name, size] (sizes as on the page, see app.css .doc-page), fonts (the page's own first)
  // and font sizes (px on the page, like Word's pt)
  const STYLES = [['h1', 'Judul 1', 16], ['h2', 'Judul 2', 13], ['h3', 'Judul 3', 11], ['p', 'Normal', 11], ['blockquote', 'Kutipan', 11]];
  const FONTS = ['Inter', 'Arial', 'Calibri', 'Cambria', 'Georgia', 'Tahoma', 'Times New Roman', 'Verdana', 'Courier New'];
  const SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32];
  const dd = (k, label, w) => `<button type="button" data-dd="${k}" aria-label="${label}" title="${label}" class="ddb !h-8 !px-2.5 !text-[12.5px] ${w}"></button>`;
  const tool = t => {
    if (t === '|') return '<span class="w-px h-5 mx-0.5 bg-line" aria-hidden="true"></span>';
    if (t[0] === 'style') return dd('style', 'Gaya paragraf', 'w-[9.5rem]');
    if (t[0] === 'font') return dd('font', 'Jenis font', 'w-[9rem]');
    if (t[0] === 'size') return dd('size', 'Ukuran font', 'w-[4.75rem] tabular-nums');
    const [cmd, label, ico, val] = t;
    const face = ico === 'y' ? '<span class="grid place-items-center w-4 h-4 rounded-sm bg-yellow-300 text-black text-[10px] font-bold">A</span>'
      : ico === 'r' ? '<span class="grid place-items-center w-4 h-4 rounded-sm bg-red-500 text-white text-[10px] font-bold">A</span>' : svg(ico, 'w-4 h-4');
    return `<button type="button" data-cmd="${cmd}"${val ? ` data-val="${val}"` : ''} aria-label="${label}" title="${label}" class="grid place-items-center w-8 h-8 rounded-md text-soft hover:bg-hover hover:text-fg aria-pressed:bg-accent/10 aria-pressed:text-accent disabled:opacity-40 disabled:pointer-events-none">${face}</button>`;
  };

  document.getElementById('rkDlMenu')?.remove(); // the menu lives in body (fixed panel); drop the previous item's one
  el.innerHTML = `<div class="space-y-3">
    <section class="${box}" aria-labelledby="rkTplH">
      <h3 id="rkTplH" class="mb-3 text-[14px] font-semibold">Template</h3>
      <div class="flex gap-2">
        <button id="rkTpl" type="button" data-placeholder="Pilih template" aria-label="Template" class="ddb flex-1 !h-9 min-w-0"></button>
        <button id="rkDl" type="button" class="${btn2}" aria-haspopup="menu">${svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>')}Download${svg('<path d="m6 9 6 6 6-6"/>')}</button>
      </div>
      <div id="rkDlMenu" role="menu" class="fixed z-[60] hidden min-w-[220px] p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]">
        ${DOCS.map(k => `<button type="button" role="menuitem" data-dl="${k}" class="w-full flex items-center gap-2.5 h-8 px-2.5 rounded-lg text-left hover:bg-hover"><span class="text-mute">${svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4"/>')}</span>Download Template ${k}</button>`).join('')}
      </div>
    </section>
    <section class="${box}" aria-labelledby="rkDocH">
      <div class="flex items-center justify-between gap-3 mb-2"><h3 id="rkDocH" class="text-[14px] font-semibold">Dokumen</h3>
        <div class="flex flex-col items-end gap-1 shrink-0">
        <button id="rkGen" type="button" disabled class="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed" title="Aktif setelah ada perubahan di dokumen">${svg('<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>')}Generate RKS/RK</button><span id="rkSaved" class="text-[12px] text-mute" aria-live="polite"></span></div></div>
      <div id="rkTabs">
        <div role="tablist" aria-label="Halaman dokumen" class="flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
          ${DOCS.map((k, i) => `<button type="button" role="tab" id="rkT${k}" aria-controls="rkP${k}" aria-selected="${!i}" class="${tab}">Halaman ${k}</button>`).join('')}
        </div>
        <div id="rkBar" role="toolbar" aria-label="Alat edit dokumen" class="sticky top-0 z-10 mt-3 flex flex-wrap items-center gap-0.5 p-1 rounded-lg border border-line bg-card">${T.map(tool).join('')}</div>
        ${DOCS.map((k, i) => `<div role="tabpanel" id="rkP${k}" aria-labelledby="rkT${k}" class="pt-3"${i ? ' hidden' : ''}></div>`).join('')}
      </div>
    </section>
  </div>`;
  const $ = id => el.querySelector('#' + id);
  const tpl = kitDropdown($('rkTpl'), RKS_TEMPLATES.map(t => [t, t]), { selected: values.template ? [values.template] : [], onChange });
  const menu = $('rkDlMenu'); document.body.append(menu);
  const pop = kitPopover($('rkDl'), menu, { align: 'right' });
  menu.addEventListener('click', ev => {
    const b = ev.target.closest('[data-dl]'); if (!b) return;
    pop.close();
    const t = tpl.get()[0];
    kitToast(t ? `Download Template ${b.dataset.dl} – ${t}` : `Download Template ${b.dataset.dl}`, 'info'); // shortcut: no file yet; hook up the template file download
  });
  kitTabs($('rkTabs'));

  // one A4 page: white paper in both themes; the text block (data-edit) is what the toolbar edits
  const y = t => `<mark style="background-color:#fde047" class="px-0.5 text-black">${e(t)}</mark>`, r = t => `<mark style="background-color:#ef4444" class="px-0.5 text-white">${e(t)}</mark>`;
  const text = (k, d) => {
    const v = (x, ph) => x ? e(x) : r(ph);
    return `<h2>${k === 'RKS' ? 'RENCANA KERJA DAN SYARAT-SYARAT (RKS)' : 'RANCANGAN KONTRAK (RK)'}</h2>
      <p style="text-align:center">Nomor: ${v(d.nomor, '[Nomor]')}</p><hr>` + (k === 'RKS' ? `
      <h3>BAB I – KETENTUAN UMUM</h3>
      <p><b>1. Lingkup Pekerjaan.</b> Pekerjaan ${v(d.judul, '[Judul Pengadaan]')} dilaksanakan di ${v(d.lokasi, '[Lokasi]')} sesuai spesifikasi teknis pada Lampiran RKS ini.</p>
      <p><b>2. Jangka Waktu Pelaksanaan.</b> Pekerjaan diselesaikan dalam waktu ${r('[jumlah]')} hari kalender sejak tanggal ${y('Surat Perintah Mulai Kerja (SPMK)')} diterbitkan.</p>
      <p><b>3. Jenis Kontrak.</b> ${v(d.jenisKontrak, '[Jenis Kontrak]')}.</p>
      <h3>BAB II – SYARAT PESERTA</h3>
      <p><b>4. Kualifikasi.</b> Peserta memiliki ${y('izin usaha yang masih berlaku')} serta pengalaman pekerjaan sejenis paling sedikit ${r('[jumlah]')} pekerjaan dalam ${y('5 (lima) tahun terakhir')}.</p>
      <p><b>5. Jaminan.</b> Jaminan Pelaksanaan sebesar ${y('5% (lima persen)')} dari nilai kontrak.</p>` : `
      <p>Pada hari ini ${r('[hari, tanggal]')}, yang bertanda tangan di bawah ini:</p>
      <p><b>PIHAK PERTAMA</b> – ${y('Pejabat Berwenang')}, selanjutnya disebut <b>PERUSAHAAN</b>;</p>
      <p><b>PIHAK KEDUA</b> – ${r('[Nama Penyedia]')}, selanjutnya disebut <b>PENYEDIA</b>.</p>
      <h3>PASAL 1 – OBJEK KONTRAK</h3>
      <p>PENYEDIA melaksanakan ${v(d.judul, '[Judul Pengadaan]')} di ${v(d.lokasi, '[Lokasi]')}.</p>
      <h3>PASAL 2 – NILAI KONTRAK</h3>
      <p>Nilai kontrak sebesar ${r('[nilai]')} ${y('sudah termasuk pajak')}, dengan cara pembayaran ${y('termin sesuai progres')}.</p>`);
  };
  DOCS.forEach(k => {
    $('rkP' + k).innerHTML = `<article class="mx-auto w-full max-w-[600px] aspect-[1/1.414] rounded-md border border-line bg-white text-black shadow-sm px-[7%] py-[8%] text-[11px] leading-[1.55]" aria-label="Halaman ${k}">
      <div data-edit="${k}" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Isi dokumen ${k}" class="doc-page outline-none"></div>
      <p class="mt-6 text-center text-black/50" contenteditable="false">Halaman 1</p>
    </article>`;
  });
  const area = k => el.querySelector(`[data-edit="${k}"]`);
  const fill = () => DOCS.forEach(k => { area(k).innerHTML = html[k] ?? text(k, detail()); });
  // every edit is kept at once (autosave) and enables Generate; Generate produces the final RKS/RK from the pages
  // shortcut: Generate only confirms for now; hook up the document service (PDF/DOCX) here
  const hm = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${p(d.getHours())}:${p(d.getMinutes())}`; };
  let generated = values.generated || '', pending = !!values.pending; // pending: edited since the last Generate
  const edited = k => { html[k] = area(k).innerHTML; pending = true; autosave(get()); $('rkGen').disabled = false; $('rkSaved').textContent = `Tersimpan otomatis · ${hm()}`; };
  $('rkGen').addEventListener('click', () => {
    generated = hm(); pending = false; $('rkGen').disabled = true; $('rkSaved').textContent = `Digenerate · ${generated}`;
    autosave(get()); kitToast('RKS dan RK berhasil digenerate');
  });
  $('rkGen').disabled = !pending;
  $('rkSaved').textContent = pending ? 'Tersimpan otomatis' : generated ? `Digenerate · ${generated}` : '';
  el.addEventListener('input', ev => { const a = ev.target.closest('[data-edit]'); if (a) edited(a.dataset.edit); });

  // the page is editable right away; the toolbar acts on the page in the open tab
  const bar = $('rkBar');
  const open = () => DOCS.find(k => !$('rkP' + k).hidden);
  // shortcut: document.execCommand (deprecated but still supported) keeps this a few lines; move to a real editor (e.g. TipTap) for production
  bar.addEventListener('mousedown', ev => { if (ev.target.closest('button')) ev.preventDefault(); }); // keep the text selection
  bar.addEventListener('click', ev => {
    const b = ev.target.closest('[data-cmd]'); if (!b) return;
    const a = area(open());
    if (!a.contains(document.getSelection().anchorNode)) a.focus();
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(b.dataset.cmd, false, b.dataset.val || null);
    edited(open()); state();
  });
  // style, font and size are kit dropdowns; picking one moves focus into the list, so the text selection is kept in
  // `range` and put back before the command runs
  let range = null;
  const run = (cmd, val) => {
    const a = area(open()), sel = document.getSelection();
    a.focus();
    if (range && a.contains(range.startContainer)) { sel.removeAllRanges(); sel.addRange(range); }
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(cmd, false, val);
    return a;
  };
  const save = () => { edited(open()); state(); };
  const ddStyle = kitDropdown(bar.querySelector('[data-dd="style"]'), STYLES.map(([v, l, px]) => [v, `${l} · ${px}`]), { selected: ['p'], onChange: v => save(run('formatBlock', v[0])) });
  const ddFont = kitDropdown(bar.querySelector('[data-dd="font"]'), FONTS.map(f => [f, f]), { selected: ['Inter'], onChange: v => save(run('fontName', v[0])) });
  // size: execCommand only knows sizes 1-7, so 7 is applied and then set to the chosen px
  const sizeOpts = extra => [...new Set([...SIZES, ...extra])].sort((x, y) => x - y).map(n => [String(n), String(n)]);
  const ddSize = kitDropdown(bar.querySelector('[data-dd="size"]'), sizeOpts([]), { selected: ['11'], onChange: v => {
    const a = run('fontSize', '7');
    a.querySelectorAll('font[size="7"], [style*="xxx-large"]').forEach(n => { if (n.tagName === 'FONT') n.removeAttribute('size'); n.style.fontSize = v[0] + 'px'; });
    save(a);
  } });
  // pressed state of the toggles follows the cursor, as in Word
  const TOGGLES = ['bold', 'italic', 'underline', 'strikeThrough', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull', 'insertUnorderedList', 'insertOrderedList'];
  const state = () => {
    const sel = document.getSelection();
    if (!DOCS.some(k => area(k).contains(sel.anchorNode))) return;
    if (sel.rangeCount) range = sel.getRangeAt(0).cloneRange();
    bar.querySelectorAll('[data-cmd]').forEach(b => { if (TOGGLES.includes(b.dataset.cmd)) b.setAttribute('aria-pressed', document.queryCommandState(b.dataset.cmd)); });
    const blk = document.queryCommandValue('formatBlock').toLowerCase();
    ddStyle.set([STYLES.some(([v]) => v === blk) ? blk : 'p']);
    // font and size at the cursor (a size outside the list, e.g. after pasting, joins the list)
    const n = sel.anchorNode, at = getComputedStyle(n.nodeType === 1 ? n : n.parentElement);
    ddFont.set([FONTS.find(f => at.fontFamily.replace(/["']/g, '').split(',')[0].trim() === f) || 'Inter']);
    const px = Math.round(parseFloat(at.fontSize));
    ddSize.options(sizeOpts([px])); ddSize.set([String(px)]);
  };
  document.addEventListener('selectionchange', state);

  fill();
  if (readonly) { // role Approver: read the pages only; the template shows as text, no toolbar or Generate
    $('rkTpl').outerHTML = `<p class="flex-1 min-w-0 font-medium">${e(values.template || '-')}</p>`;
    $('rkBar').remove(); $('rkGen').remove();
    DOCS.forEach(k => area(k).setAttribute('contenteditable', 'false'));
  }
  function get() { return { template: tpl.get()[0] || '', html: { ...html }, generated, pending }; }
  return {
    get,
    refresh: () => { DOCS.forEach(k => { if (html[k] == null) area(k).innerHTML = text(k, detail()); }); },
  };
}

