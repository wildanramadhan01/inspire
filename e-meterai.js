(() => {
  const WAITING = 'Belum di Stamp';
  const STAMPED = 'Sudah di Stamp';
  const DRAFT = 'Draft';
  const statusBadge = r => kitBadge(r.status, { color: r.status === STAMPED ? 'green' : r.status === DRAFT ? 'gray' : 'yellow', variant: 'outline' });
  const amt = 'Amendemen Kontrak Pengadaan Pengelolaan (Management) Awak Mobil Tanki (AMT) pada Kegiatan Penyaluran LPG menggunakan Mobil Tanki ke Lembaga Penyalur di Regional JBB';
  const amendemen = 'Pembubuhan E Materai pada Amendemen';
  // shortcut: 10 records visible in the reference screenshot, until the E-Meterai service supplies the full list and files.
  // Stamp timestamps are illustrative values after upload; the source screenshot does not include them.
  // Reference size values are treated as bytes because PDFs are limited to 100 MB.
  const rows = [
    ['0050', 'Kontrak Fasum Fasos Luar BK', STAMPED, '2026-12-30T10:12:19',
      '3115535_[Fully Signed] Kontrak 4650005248 (1).pdf', 11130276, 'Kontrak', '2026-12-30T10:15:42'],
    ['0049', 'Amendemen IV Perjanjian Pekerjaan Pembangunan Sarfas Penanggulangan Banjir IT Jakarta – Tanjung Priok', STAMPED, '2026-12-30T10:07:34',
      '41553_41553_[Fully Signed] Amendemen IV Perjanjian Pekerjaan Pembangunan Sarfas Penanggulangan Banjir IT Jakarta _ Tanjung Priok.pdf', 5689203, amendemen, '2026-12-30T10:10:28'],
    ['0048', amt, STAMPED, '2026-12-30T10:04:13',
      `41552_41552_${amt}_29-12-2026_09.27.pdf`, 2766540, amendemen, '2026-12-30T10:06:55'],
    ['0047', 'BA Coklit', WAITING, '2026-12-30T09:04:50',
      'BA Coklit BMP TNI AD No. 01 Januari Tahap I TA 2025. 2.342.812.953,-.pdf', 399054, 'lorem ipsum'],
    ['0046', 'Kontrak TAD Papua Barat 2027', DRAFT, '2026-12-29T18:34:18',
      'Kontrak - TAD Papua Barat dan Papua Barat Daya 2027..pdf', 3882830, 'penambahan emeterai'],
    ['0045', '[AI] Kontrak - Jalur Header Pertamax T-06 FT Tuban', WAITING, '2026-12-29T13:55:15',
      '15 [KONTRAK] AI Jalur Header Pertamax 06 FT Tuban.pdf', 12883510, 'emeterai'],
    ['0044', amt, WAITING, '2026-12-29T10:06:53',
      `${amt}_29-12-2026_09.27.pdf`, 2643225, amendemen],
    ['0043', 'Amendemen II Kontrak Pengadaan Gabungan Barang & Jasa Emergency Penyempurnaan Perbaikan Tangki Timbun No. T.208 Kap. 20.000 KL di Integrated Terminal Balongan', STAMPED, '2026-12-29T08:23:41',
      '41505_41505_[Fully Signed] Amendemen II Kontrak Pengadaan Gabungan Barang & Jasa Emergency Penyempurnaan Perbaikan Tangki Timbun No. T.208 Kap. 20.000 KL di IT Balongan_2026-12-28_11.23_signed.pdf', 1096399, amendemen, '2026-12-29T08:28:16'],
    ['0042', 'Kontrak Pengadaan Jasa Pengamanan Asset Penunjang Usaha (APU) di Region Sumbagut Tahun 2026-2027', STAMPED, '2026-12-28T14:54:41',
      'Kontrak Pengadaan Jasa Pengamanan APU di Sumbagut 2026-2027 - fully signed.pdf', 8203816, 'E-meterai Kontrak', '2026-12-28T14:59:22'],
    ['0041', 'Kontrak - Renovasi Ruang Lab di IT Manggis', STAMPED, '2026-12-28T12:04:46',
      '262108_[Fully Signed]_Kontrak Renovasi Ruang Lab di IT Manggis.pdf', 12820700, 'emeterai', '2026-12-28T12:09:31'],
  ].map(([number, nama, status, unggah, file, size, justification, stamp = '-']) => ({
    nomor: `EMET/2026/12/${number}`, nama, status, unggah, stamp, file, size, justification, meteraiUsed: status === DRAFT || status === STAMPED,
  }));
  const initialCount = rows.length;
  const initialDraftCount = rows.filter(r => r.status === DRAFT).length;
  const initialStampedCount = rows.filter(r => r.status === STAMPED).length;
  let balance = 10;
  const statusInfo = description => ({ title: 'Informasi Status', description });
  const renderSummary = () => {
    const added = rows.length - initialCount;
    const drafts = rows.filter(r => r.status === DRAFT).length - initialDraftCount;
    const stamped = rows.filter(r => r.status === STAMPED).length - initialStampedCount;
    document.getElementById('emEditorBalance').textContent = kitFmt(balance);
    document.getElementById('emSummaryTiles').innerHTML =
      kitTile({ label: 'Saldo e-Meterai', value: balance, unit: 'Keping', total: true }) +
      kitTile({ label: 'Total Dokumen', value: 1001 + added, unit: 'Dokumen' }) +
      kitTile({ label: STAMPED, value: 839 + stamped, unit: 'Dokumen', dot: 'bg-emerald-500', info: statusInfo('Dokumen sudah berhasil dibubuhi E-Meterai.') }) +
      kitTile({ label: WAITING, value: 86 + added - drafts - stamped, unit: 'Dokumen', dot: 'bg-amber-500', info: statusInfo('Dokumen sudah dibuat dan belum menggunakan saldo E-Meterai.') }) +
      kitTile({ label: DRAFT, value: 76 + drafts, unit: 'Dokumen', dot: 'bg-zinc-400', info: statusInfo('Dokumen sudah menggunakan satu keping E-Meterai dan belum diterapkan. Posisi meterai dapat sudah atau belum ditentukan.') });
  };
  renderSummary();

  const dateTime = value => {
    if (value === '-') return value;
    const hour = Number(value.slice(11, 13));
    return `${kitDmy(value.slice(0, 10))} ${String(hour % 12 || 12).padStart(2, '0')}:${value.slice(14)} ${hour >= 12 ? 'PM' : 'AM'}`;
  };
  const sizeMB = size => `${(size / 1048576).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB`;
  // shortcut: sample rows have metadata only; these illustrative pages are replaced by the source PDF when available.
  const examplePages = r => {
    const details = entries => `<dl style="margin-top:24px">${entries.map(([label, value]) =>
      `<div style="padding:10px 0;border-bottom:1px solid #ddd"><dt style="font-size:11px;color:#666">${label}</dt><dd style="margin-top:3px;overflow-wrap:anywhere">${K.esc(value)}</dd></div>`
    ).join('')}</dl>`;
    const heading = title => `<p style="font-size:10px;letter-spacing:.08em;color:#666">PRATINJAU CONTOH · E-METERAI</p><h2 style="margin-top:20px;font-size:16px;font-weight:600">${title}</h2>`;
    return [
      `<div style="padding-top:28%;text-align:center">
        <p style="font-size:11px;letter-spacing:.08em;color:#666">PRATINJAU CONTOH · E-METERAI</p>
        <h1 style="font-size:20px;font-weight:700;margin:18px 0 12px">DOKUMEN E-METERAI</h1>
        <p style="font-size:15px;font-weight:600">${K.esc(r.nama)}</p>
        <p style="margin-top:14px">Nomor Dokumen: ${K.esc(r.nomor)}</p>
        <p style="margin-top:32px;color:#666">File PDF asli belum tersedia. Halaman berikut menampilkan informasi dokumen dari prototipe.</p>
      </div>`,
      heading('Informasi Dokumen') + details([
        ['Nomor Dokumen', r.nomor], ['Nama Dokumen', r.nama], ['Nama File', r.file],
        ['Waktu Unggah', dateTime(r.unggah)], ['Size', sizeMB(r.size)],
      ]),
      heading('Informasi Pembubuhan') + details([
        ['Nomor Dokumen', r.nomor], ['Status', r.status], ['Waktu Stamp', dateTime(r.stamp)],
        ['Justifikasi Pembubuhan', r.justification],
      ]),
    ];
  };
  const stampedPreview = (pages, r) => {
    if (!r.position || r.status !== STAMPED || !r.stampPage) return pages;
    const { x, y, size = 80, page } = r.position;
    const { width, height } = r.stampPage, scale = 600 / width;
    const top = r.href ? y * scale : y / height * 848;
    const stamp = `<img src="assets/E-Meterai_10000_HD.png" alt="E-Meterai" style="position:absolute;left:${x * scale}px;top:${top}px;width:${size * scale}px;height:${size * scale}px;object-fit:contain">`;
    return pages.map((html, i) => i === page ? html + stamp : html);
  };
  let previewRequest = 0;
  const openDocument = async r => {
    const request = ++previewRequest;
    const options = {
      title: r.nama,
      sub: r.nomor,
      subBadge: statusBadge(r),
      primaryAction: {
        label: 'Bubuhkan E-Meterai',
        leadingIcon: icon('M5 22h14M5 18h14v-3a2 2 0 0 0-2-2h-3V9a3 3 0 1 0-4 0v4H7a2 2 0 0 0-2 2z'),
        disabled: r.status === STAMPED,
        icon: r.status === STAMPED ? icon('M20 6 9 17l-5-5') : '',
        onClick: () => { byId('kitPrev').close(); openEditor(r); },
      },
    };
    if (!r.href) {
      kitPreview({ ...options, sub: `${r.nomor} · Pratinjau contoh`, pages: stampedPreview(examplePages(r), r) });
      return;
    }
    const pages = await kitPdfPages(r.href);
    if (request !== previewRequest) return;
    kitPreview({ ...options, ...(pages?.length ? { pages: stampedPreview(pages, r) } : { body: kitPdfFrame(r.href, r.file) }) });
  };

  const table = kitTable(document.getElementById('emTable'), [
    ['nomor', 'Nomor Dokumen'],
    ['nama', 'Nama Dokumen'],
    ['status', 'Status', true, true],
    ['unggah', 'Waktu Unggah'],
    ['stamp', 'Waktu Stamp'],
    ['file', 'Nama Dokumen yang di upload'],
    ['size', 'Size'],
    ['justification', 'Justifikasi Pembubuhan'],
  ], rows, {
    numbered: true,
    toolbar: { search: ['nomor', 'nama', 'status', 'unggah', 'stamp', 'file', 'size', 'justification'] },
    filterOptions: { status: [WAITING, STAMPED, DRAFT] },
    empty: 'Belum ada dokumen.',
    render: (r, k) => k === 'status' ? statusBadge(r)
      : k === 'nama' || k === 'file' || k === 'justification' ? `<div class="whitespace-normal break-words min-w-[220px] max-w-[300px]">${K.esc(r[k])}</div>`
      : k === 'unggah' || k === 'stamp' ? `<span class="whitespace-nowrap">${dateTime(r[k])}</span>`
      : k === 'size' ? sizeMB(r.size)
      : `<span class="font-medium whitespace-nowrap">${K.esc(r[k])}</span>`,
    actionGroup: true,
    actions: r => [
      { key: 'view', label: 'Lihat Dokumen', icon: KIT_EYE },
      { key: 'download', label: 'Download Dokumen', disabled: r.status !== STAMPED, icon: icon('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3') },
    ],
    onAction: (key, r) => {
      if (key === 'download') {
        if (r.status === STAMPED) kitToast('File hasil stamp belum tersedia.', 'info');
        return;
      }
      openDocument(r);
    },
  });

  const byId = id => document.getElementById(id);
  const form = byId('emForm'), number = byId('emNumber'), name = byId('emName'), justification = byId('emJustification'), save = byId('emSave');
  const dialog = kitDialog(byId('emCreate'));
  let saving = false, editing = null, existingFile = null;
  let active = null, pages = [], pageIndex = 0, position = null, loading = 0;
  const canvas = byId('emCanvas'), sheets = byId('emSheets'), placed = byId('emPlacedStamp');
  const stampObject = byId('emStampObject'), resizeHandle = byId('emResizeStamp');
  const sheetAt = index => sheets.querySelector(`[data-em-page="${index}"]`);
  const stampSource = byId('emStampSource'), useStamp = byId('emUseStamp');
  let usePending = false;
  const stampSize = 80;
  const breadcrumb = document.querySelector('[aria-label="Breadcrumb"]');
  const listCrumb = breadcrumb.lastElementChild;
  const listLink = document.createElement('a');
  listLink.href = 'e-meterai.html';
  listLink.className = 'truncate hover:text-fg';
  listLink.textContent = listCrumb.textContent;
  const editorChevron = listCrumb.previousElementSibling.cloneNode(true);
  const editorCrumb = listCrumb.cloneNode(true);
  editorCrumb.textContent = 'Bubuhkan E-Meterai';
  const kb = size => `${(size / 1024).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} KB`;
  const field = (label, value, html = false) => `<div><dt class="text-mute text-[12px]">${label}</dt><dd class="mt-0.5 text-fg break-words">${html ? value : K.esc(value)}</dd></div>`;
  const dirtyPosition = () => JSON.stringify(position) !== JSON.stringify(active?.position || null);
  const sizeOnPage = (page, size = stampSize) => Math.min(size, page.width, page.height);
  const renderPosition = () => {
    const p = position, page = pages[p?.page ?? pageIndex];
    const shown = p && page && sheetAt(p.page);
    stampObject.hidden = !shown;
    const allocated = !!active?.meteraiUsed;
    useStamp.disabled = !pages.length || allocated || balance <= 0 || usePending;
    byId('emSaveDraft').disabled = !allocated;
    useStamp.classList.toggle('disabled:bg-field', allocated);
    useStamp.classList.toggle('disabled:bg-raise', !allocated);
    stampSource.classList.toggle('bg-field', allocated);
    stampSource.classList.toggle('bg-raise/40', !allocated);
    byId('emUseLabel').textContent = allocated ? 'E-Meterai Digunakan' : 'Gunakan E-Meterai';
    stampSource.disabled = !pages.length || !allocated || !!p;
    byId('emDragHint').textContent = p
      ? 'E-Meterai sudah ditambahkan. Hapus meterai untuk menambahkan kembali.'
      : allocated ? 'Seret ke halaman dokumen atau klik untuk menempatkan.'
      : balance > 0 ? 'Klik Gunakan E-Meterai untuk mengaktifkan area tarik.'
      : 'Saldo E-Meterai habis.';
    if (shown) {
      if (stampObject.parentElement !== shown) shown.append(stampObject);
      const size = sizeOnPage(page, p.size);
      Object.assign(stampObject.style, {
        left: `${100 * p.x / page.width}%`, top: `${100 * p.y / page.height}%`,
        width: `${100 * size / page.width}%`, height: `${100 * size / page.height}%`,
      });
    }
    const size = page && sizeOnPage(page, p?.size);
    byId('emStampStatus').innerHTML = [
      field('Halaman', p ? p.page + 1 : '—'),
      field('Status', kitBadge(p ? 'Sudah Ditambahkan' : 'Belum Ditambahkan', { color: p ? 'green' : 'yellow', variant: 'outline' }), true),
      field('Koordinat', p ? `x: ${p.x.toFixed(1)}, y: ${p.y.toFixed(1)}` : '—'),
      field('Ukuran Stamp', size ? `width: ${size.toFixed(1)}, height: ${size.toFixed(1)}` : '—'),
      field('Ukuran Halaman', page ? `width: ${Math.round(page.width)}px, height: ${Math.round(page.height)}px` : '—'),
    ].join('');
    byId('emResetStamp').disabled = !p;
    byId('emPositionSave').disabled = !pages.length || !allocated || !p;
    byId('emThumbs').querySelectorAll('[data-em-thumb]').forEach(b => {
      b.querySelector('[data-position]').hidden = !p || +b.dataset.emThumb !== p.page;
      b.setAttribute('aria-current', +b.dataset.emThumb === pageIndex);
    });
  };
  const renderInfo = () => {
    byId('emDocInfo').innerHTML = [
      field('Nomor', active.nomor), field('Judul', active.nama), field('Nama File', active.file),
      field('Ukuran File', kb(active.size)), field('Justifikasi', active.justification),
    ].join('');
    byId('emPreviewFile').textContent = active.file;
  };
  const pageMarkup = (page, i) => page.src
    ? `<img src="${page.src}" alt="Halaman ${i + 1}" class="w-full h-full object-fill pointer-events-none">`
    : `<div style="padding:8%;font:12px/1.6 Inter,Arial,sans-serif">${page.html}</div>`;
  const showPage = index => {
    pageIndex = index;
    const sheet = sheetAt(index);
    if (sheet) canvas.scrollTop += sheet.getBoundingClientRect().top - canvas.getBoundingClientRect().top - 16;
    renderPosition();
  };
  canvas.addEventListener('scroll', () => {
    if (!pages.length) return;
    const y = canvas.getBoundingClientRect().top + canvas.clientHeight / 3;
    const next = Math.max(0, [...sheets.children].findLastIndex(el => el.getBoundingClientRect().top <= y));
    if (next !== pageIndex) {
      pageIndex = next;
      renderPosition();
    }
  }, { passive: true });
  const loadEditorPages = async () => {
    const request = ++loading, r = active;
    pages = [];
    pageIndex = 0;
    stampObject.hidden = true;
    byId('emEditor').append(stampObject);
    sheets.innerHTML = '';
    byId('emThumbs').innerHTML = '';
    byId('emPreviewMessage').hidden = false;
    byId('emPreviewMessage').textContent = 'Memuat dokumen…';
    renderPosition();
    const result = r.href ? await kitPdfPages(r.href, { dimensions: true })
      : examplePages(r).map(html => ({ html, width: 612, height: 792 }));
    if (request !== loading) return;
    pages = result || [];
    if (position && position.page < pages.length) pageIndex = position.page;
    else if (pages.length) position = null;
    byId('emPreviewMessage').hidden = !!pages.length;
    byId('emPreviewMessage').textContent = 'PDF tidak dapat dimuat. Ubah dokumen atau buka kembali halaman ini.';
    sheets.innerHTML = pages.map((p, i) => `<div data-em-page="${i}" class="relative w-full bg-white text-zinc-900 shadow-md" aria-label="Halaman ${i + 1} dari ${pages.length}" style="max-width:${p.width}px;aspect-ratio:${p.width}/${p.height}"><div class="h-full overflow-hidden">${pageMarkup(p, i)}</div></div>`).join('');
    byId('emThumbs').innerHTML = pages.map((p, i) => `<button type="button" data-em-thumb="${i}" aria-label="Halaman ${i + 1}" class="group text-center">
      <span class="block relative w-full overflow-hidden rounded border border-line bg-white text-zinc-900 group-hover:border-accent group-aria-[current=true]:ring-2 group-aria-[current=true]:ring-accent" style="aspect-ratio:${p.width}/${p.height}">${p.src ? pageMarkup(p, i) : `<div aria-hidden="true" class="origin-top-left pointer-events-none" style="width:612px;zoom:.135">${pageMarkup(p, i)}</div>`}<span data-position hidden class="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-500" title="E-Meterai ditambahkan"></span></span><span class="block mt-1 text-[12px] text-mute">${i + 1}</span></button>`).join('');
    canvas.scrollTop = 0;
    showPage(pageIndex);
  };
  function openEditor(r) {
    active = r;
    position = r.position ? { ...r.position } : null;
    byId('emList').hidden = true;
    byId('emEditor').hidden = false;
    listCrumb.replaceWith(listLink, editorChevron, editorCrumb);
    document.title = 'Bubuhkan E-Meterai · DocGen';
    renderInfo();
    loadEditorPages();
    window.scrollTo(0, 0);
  }
  const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));
  const placeAt = (index, x, y, requestedSize = stampSize) => {
    const page = pages[index];
    if (!page) return;
    const size = sizeOnPage(page, requestedSize);
    position = { page: index, x: clamp(x, page.width - size), y: clamp(y, page.height - size), size };
    renderPosition();
  };
  const clickPlace = () => {
    const page = pages[pageIndex];
    if (!page || stampSource.disabled) return;
    const size = sizeOnPage(page);
    placeAt(pageIndex, (page.width - size) / 2, (page.height - size) / 2, size);
    placed.focus();
  };
  useStamp.addEventListener('click', async () => {
    if (useStamp.disabled || !active) return;
    const r = active;
    usePending = true;
    renderPosition();
    const confirmed = await kitConfirm({
      title: 'Gunakan E-Meterai?',
      desc: `Satu keping E-Meterai akan langsung digunakan untuk dokumen ini. Saldo akan berkurang dari ${kitFmt(balance)} menjadi ${kitFmt(balance - 1)} keping.`,
      ok: 'Ya, Gunakan', cancel: 'Batal',
    });
    usePending = false;
    if (confirmed && r === active && !r.meteraiUsed && balance > 0) {
      // shortcut: the consumed meterai stays allocated to this document until reload, pending the E-Meterai service.
      r.meteraiUsed = true;
      r.status = DRAFT;
      balance--;
      table.setRows(rows);
      renderSummary();
      kitToast('1 keping E-Meterai digunakan.');
    }
    renderPosition();
  });
  stampSource.addEventListener('click', () => { if (!suppressClick) clickPlace(); });
  byId('emThumbs').addEventListener('click', e => {
    const thumb = e.target.closest('[data-em-thumb]');
    if (thumb) showPage(+thumb.dataset.emThumb);
  });
  let drag = null, suppressClick = false;
  const ghost = document.createElement('img');
  ghost.id = 'emDragPreview';
  ghost.src = stampSource.querySelector('img').src;
  ghost.alt = '';
  ghost.hidden = true;
  ghost.style.cssText = 'position:fixed;object-fit:contain;pointer-events:none;z-index:80;background:white;outline:2px solid rgb(var(--accent))';
  document.body.append(ghost);
  const dropLocation = (clientX, clientY, current) => {
    const target = document.elementFromPoint(clientX, clientY)?.closest('[data-em-page]');
    if (!target) return null;
    const index = +target.dataset.emPage, page = pages[index], rect = target.getBoundingClientRect();
    const size = sizeOnPage(page, current.size);
    return {
      target, index, rect, page, size,
      x: clamp((clientX - rect.left) / rect.width * page.width - current.offset[0] * size, page.width - size),
      y: clamp((clientY - rect.top) / rect.height * page.height - current.offset[1] * size, page.height - size),
    };
  };
  const paintDrag = (clientX, clientY) => {
    const location = dropLocation(clientX, clientY, drag);
    const width = location ? location.size / location.page.width * location.rect.width : drag.width;
    const height = location ? location.size / location.page.height * location.rect.height : drag.height;
    const left = location ? location.rect.left + location.x / location.page.width * location.rect.width : clientX - drag.offset[0] * width;
    const top = location ? location.rect.top + location.y / location.page.height * location.rect.height : clientY - drag.offset[1] * height;
    Object.assign(ghost.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    ghost.hidden = false;
    sheets.querySelectorAll('[data-em-page]').forEach(el => el.classList.toggle('outline', el === location?.target));
    if (location) location.target.style.outlineColor = 'rgb(var(--accent))';
  };
  [stampSource, placed].forEach(el => {
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0 || el.disabled || drag || !pages[pageIndex]) return;
      const moving = el === placed;
      const rect = (moving ? placed : stampSource.querySelector('img')).getBoundingClientRect();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, moving,
        size: moving ? position.size || stampSize : stampSize,
        width: rect.width, height: rect.height,
        offset: moving ? [(e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height] : [.5, .5] };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
      drag.moved = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      if (drag.moving) stampObject.style.opacity = '0';
      paintDrag(e.clientX, e.clientY);
    });
    const endDrag = e => {
      if (!drag || drag.id !== e.pointerId) return;
      const current = drag;
      drag = null;
      ghost.hidden = true;
      stampObject.style.opacity = '';
      sheets.querySelectorAll('[data-em-page]').forEach(el => el.classList.remove('outline'));
      if (!current.moved) return;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      if (e.type !== 'pointerup') return;
      const location = dropLocation(e.clientX, e.clientY, current);
      if (!location) return;
      placeAt(location.index, location.x, location.y, location.size);
      placed.focus({ preventScroll: true });
    };
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
    el.addEventListener('lostpointercapture', endDrag);
  });
  canvas.addEventListener('scroll', () => {
    if (drag?.moved) paintDrag(drag.lastX, drag.lastY);
  }, { passive: true });
  placed.addEventListener('keydown', e => {
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!delta) return;
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    placeAt(position.page, position.x + delta[0] * step, position.y + delta[1] * step, position.size);
  });
  const resizeStamp = requestedSize => {
    if (!position) return;
    const page = pages[position.page];
    const max = Math.min(page.width - position.x, page.height - position.y);
    const min = Math.min(24, max);
    position.size = Math.max(min, clamp(requestedSize, max));
    renderPosition();
  };
  let resizing = null;
  resizeHandle.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !position) return;
    e.preventDefault();
    const rect = sheetAt(position.page).getBoundingClientRect();
    const page = pages[position.page];
    resizing = { id: e.pointerId, x: e.clientX, y: e.clientY, size: position.size || stampSize,
      scaleX: page.width / rect.width, scaleY: page.height / rect.height };
    resizeHandle.setPointerCapture(e.pointerId);
  });
  resizeHandle.addEventListener('pointermove', e => {
    if (!resizing || resizing.id !== e.pointerId) return;
    const dx = (e.clientX - resizing.x) * resizing.scaleX;
    const dy = (e.clientY - resizing.y) * resizing.scaleY;
    resizeStamp(resizing.size + (dx + dy) / 2);
  });
  const stopResize = e => {
    if (resizing?.id === e.pointerId) resizing = null;
  };
  resizeHandle.addEventListener('pointerup', stopResize);
  resizeHandle.addEventListener('pointercancel', stopResize);
  resizeHandle.addEventListener('keydown', e => {
    const delta = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!delta) return;
    e.preventDefault();
    resizeStamp((position.size || stampSize) + delta * (e.shiftKey ? 10 : 1));
  });
  const removeStamp = () => {
    position = null;
    renderPosition();
    stampSource.focus({ preventScroll: true });
  };
  byId('emResetStamp').addEventListener('click', removeStamp);
  byId('emDeleteStamp').addEventListener('click', removeStamp);
  placed.addEventListener('keydown', e => {
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeStamp(); }
  });
  const savePlacement = () => {
    // shortcut: keep position in the document row until reload, pending the E-Meterai service.
    active.position = position ? { ...position } : null;
    renderPosition();
  };
  byId('emPositionSave').addEventListener('click', async () => {
    if (!active?.meteraiUsed || !position || !pages[position.page] || active.status === STAMPED) return;
    const r = active;
    if (!(await kitConfirm({
      title: 'Terapkan E-Meterai?',
      desc: `E-Meterai akan dibubuhkan pada halaman ${position.page + 1} dokumen ini. Pastikan posisi dan ukurannya sudah sesuai.`,
      ok: 'Ya, Terapkan', cancel: 'Batal',
    }))) return;
    if (active !== r) return;
    savePlacement();
    const page = pages[position.page];
    r.stampPage = { width: page.width, height: page.height };
    const now = new Date();
    r.stamp = `${kitIsoOf(now)}T${now.toTimeString().slice(0, 8)}`;
    r.status = STAMPED;
    table.setRows(rows);
    renderSummary();
    backToList();
    kitToast('E-Meterai berhasil dibubuhkan.');
  });
  const backToList = () => {
    if (dirtyPosition() && !window.confirm('Posisi E-Meterai belum disimpan. Kembali ke daftar dokumen?')) return;
    ++loading;
    byId('emEditor').hidden = true;
    byId('emList').hidden = false;
    listLink.replaceWith(listCrumb);
    editorChevron.remove();
    editorCrumb.remove();
    document.title = 'Modul E-Meterai · DocGen';
    active = null;
  };
  byId('emBackToList').addEventListener('click', backToList);
  byId('emSaveDraft').addEventListener('click', () => {
    if (!active?.meteraiUsed) return;
    savePlacement();
    backToList();
    kitToast('Dokumen E-Meterai berhasil disimpan sebagai Draft.');
  });
  listLink.addEventListener('click', e => {
    e.preventDefault();
    backToList();
  });
  const check = () => {
    const file = upload.get()[0];
    const unchanged = editing && file === existingFile
      && name.value.trim() === editing.nama && justification.value.trim() === editing.justification;
    save.disabled = saving || !name.value.trim() || !justification.value.trim() || !file || !!unchanged;
  };
  const upload = kitUpload(byId('emUpload'), { accept: '.pdf', maxMB: 100, hint: 'Dokumen PDF maksimal 100 MB.', onChange: check });
  byId('emUpload').querySelector('input').setAttribute('aria-label', 'Upload Dokumen');
  const nextNumber = () => {
    const prefix = `EMET/${kitIso().slice(0, 7).replace('-', '/')}/`;
    const last = Math.max(0, ...rows.filter(r => r.nomor.startsWith(prefix)).map(r => Number(r.nomor.slice(prefix.length))));
    return prefix + String(last + 1).padStart(4, '0');
  };
  byId('emNew').addEventListener('click', () => {
    editing = null;
    existingFile = null;
    byId('emCreateTitle').textContent = 'Buat Dokumen E-Meterai';
    save.textContent = 'Lanjutkan Pembubuhan';
    form.reset();
    upload.clear();
    number.value = nextNumber();
    check();
    dialog.open();
  });
  byId('emEdit').addEventListener('click', () => {
    editing = active;
    existingFile = { name: active.file, size: active.size };
    form.reset();
    upload.clear();
    upload.set([existingFile]);
    number.value = active.nomor;
    name.value = active.nama;
    justification.value = active.justification;
    byId('emCreateTitle').textContent = 'Ubah Dokumen E-Meterai';
    save.textContent = 'Simpan Perubahan';
    check();
    dialog.open();
  });
  form.addEventListener('input', check);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    check();
    if (save.disabled) return;
    const file = upload.get()[0];
    saving = true;
    check();
    const header = file === existingFile ? '%PDF-' : await file.slice(0, 1024).text().catch(() => '');
    saving = false;
    check();
    if (!byId('emCreate').open || upload.get()[0] !== file || save.disabled) return;
    if (!header.includes('%PDF-')) {
      kitToast('File bukan dokumen PDF yang valid. Pilih file PDF lain.', 'error');
      check();
      return;
    }
    if (editing) {
      const replaced = file !== existingFile;
      editing.nama = name.value.trim();
      editing.justification = justification.value.trim();
      if (replaced) {
        if (editing.href) URL.revokeObjectURL(editing.href);
        Object.assign(editing, { file: file.name, size: file.size, href: URL.createObjectURL(file), position: null });
        position = null;
      }
      table.setRows(rows);
      dialog.close();
      renderInfo();
      if (replaced || !editing.href) loadEditorPages();
      kitToast('Dokumen berhasil diubah.');
      return;
    }
    const now = new Date();
    // shortcut: uploaded PDFs and new rows stay available on this page until reload, when there is no backend.
    rows.unshift({
      nomor: nextNumber(), nama: name.value.trim(), status: WAITING,
      unggah: `${kitIsoOf(now)}T${now.toTimeString().slice(0, 8)}`, stamp: '-',
      file: file.name, size: file.size, justification: justification.value.trim(),
      href: URL.createObjectURL(file),
    });
    table.setRows(rows);
    renderSummary();
    dialog.close();
    openEditor(rows[0]);
    kitToast('Dokumen E-Meterai berhasil dibuat.');
  });
})();
