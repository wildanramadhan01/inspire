/* Step 4 "Dokumen Pendukung" of a pengadaan: one kit upload area (kitUpload) per document, grouped in three boxes.
   Each area takes several files; the uploaded files are listed under it with name, size and a delete x.
   dokumenPendukung(el, values, { onChange }) returns { get } → { [key]: [File] }. */
// [key, label, accept, required, tooltip, example] — example: a DOK_EXAMPLES key, shows a "Lihat contoh dokumen" link
// shortcut: tooltip texts are placeholders until the real wording is given; max size 100 MB per file
const DOK_GROUPS = [
  ['Dokumen Utama', [
    ['boqPdf', 'Bill of Quantity (BOQ)', '.pdf', 1, '', 'boq'],
    ['boqXlsx', 'Bill of Quantity (BOQ)', '.xlsx', 1, '', 'boq'],
    ['hpsPdf', 'HPS/OE', '.pdf', 1],
    ['hpsXlsx', 'HPS/OE', '.xlsx', 1],
    ['eksepsi', 'Dokumen Eksepsi Lampiran A', '.pdf'],
    ['tkdn', 'Dokumen Persyaratan Evaluasi TKDN', '.pdf'],
    ['ijin', 'Ijin Prinsip', '.pdf,.zip,.rar', 0, 'Unggah dokumen Ijin Prinsip yang sudah disetujui pejabat berwenang.'],
    ['teknis', 'Dokumen Teknis', '.pdf,.zip,.rar'],
  ]],
  ['Dokumen DP3 Type 2', [
    ['dp3Checklist', 'Check List Permintaan Ijin Prinsip Pengadaan Barang/Jasa', '.pdf'],
    ['dp3RiskKerja', 'Risk Assesment Pekerjaan', '.pdf'],
    ['dp3RiskCsms', 'Risk Assesment CSMS', '.pdf'],
    ['dp3Pr', 'PR', '.pdf'],
    ['dp3TenagaAlih', 'Form Checklist Tenaga Alih Daya (khusus Pekerjaan Tenaga Alih Daya)', '.pdf'],
    ['dp3A1', 'Form A1 TKDN', '.pdf'],
    ['dp3A2', 'Form A2 TKDN', '.pdf'],
    ['dp3B1', 'Form B1 TKDN', '.pdf'],
    ['dp3Pakta', 'Pakta Integritas', '.pdf'],
  ]],
  ['Dokumen Lainnya', [
    ['kualifikasi', 'Dokumen Pendukung Penilaian Kualifikasi', '.pdf,.doc,.docx,.xls,.xlsx', 0, 'Dokumen pendukung yang dipakai dalam penilaian kualifikasi peserta.'],
    ['tender', 'Dokumen Pendukung Tender', '.pdf,.doc,.docx,.xls,.xlsx', 0, 'Dokumen pendukung yang disertakan dalam proses tender.'],
    ['lain', 'Dokumen Lain Lain', '.pdf'],
  ]],
];

function dokumenPendukung(el, values = {}, { onChange = () => {} } = {}) {
  const e = K.esc;
  const info = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
  // same tooltip look as Detail Pekerjaan (info icon, "Informasi" title)
  const tip = (k, l, t) => t ? `<span class="relative group inline-flex"><button type="button" class="grid place-items-center w-5 h-5 rounded text-mute hover:text-fg" aria-label="Informasi ${e(l)}" aria-describedby="dok_${k}Tip">${info}</button><span id="dok_${k}Tip" role="tooltip" class="hidden group-hover:block group-focus-within:block absolute left-0 top-full mt-1.5 z-20 w-64 kit-tip rounded-lg bg-zinc-900 p-3 text-[12.5px] font-normal leading-5 text-white/85 shadow-lg"><span class="block mb-1 font-medium text-fg">Informasi</span>${e(t)}</span></span>` : '';
  const svg = (d, c = 'w-4 h-4') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c}" aria-hidden="true">${d}</svg>`;
  const ICO_DOC = svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M10 13h4M10 17h4"/>');
  const ICO_OK = svg('<path d="M20 6 9 17l-5-5"/>');
  const chips = a => a.split(',').map(x => `<span class="inline-flex items-center h-5 px-1.5 rounded-md bg-raise text-[11px] font-medium text-soft tracking-wide">${e(x.replace('.', '').toUpperCase())}</span>`).join('') + '<span class="text-[11.5px] text-mute">maks. 100 MB</span>';
  // one row per document: left = icon, name, formats and a compact upload button; right = the uploaded files
  el.innerHTML = `<div class="space-y-3">${DOK_GROUPS.map(([g, docs], gi) => `<section data-group="${gi}" class="rounded-lg border border-line bg-card" aria-labelledby="dokG${gi}">
      <div class="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-line">
        <h3 id="dokG${gi}" class="text-[14px] font-semibold">${e(g)}</h3>
        <span data-count class="inline-flex items-center h-6 px-2.5 rounded-full bg-raise text-[12px] font-medium text-soft tabular-nums"></span>
      </div>
      <div class="divide-y divide-line">${docs.map(([k, l, a, req, t, ex]) => `<div data-row="${k}" class="grid gap-3 px-5 py-4 xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)] xl:gap-5">
        <div class="flex items-start gap-3 min-w-0">
          <span data-ico class="grid place-items-center shrink-0 w-9 h-9 rounded-lg bg-raise text-mute transition-colors">${ICO_DOC}</span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 text-[13px] font-medium text-fg"><span>${e(l)}</span>${req ? '<span class="inline-flex items-center h-5 px-1.5 rounded-md bg-red-500/10 text-red-500 text-[11px] font-medium">Wajib</span>' : ''}${tip(k, l, t)}</div>
            <div class="mt-1 flex flex-wrap items-center gap-1">${chips(a)}</div>
            ${ex ? `<button type="button" data-ex="${ex}" class="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent hover:underline">${svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>', 'w-3.5 h-3.5')}Lihat contoh dokumen</button>` : ''}
            <div data-up="${k}" class="mt-2.5"></div>
          </div>
        </div>
        <div data-slot class="min-w-0 xl:pl-5 xl:border-l xl:border-line">
          <p data-none class="flex items-center justify-center h-full min-h-9 px-3 rounded-lg border border-dashed border-line text-center text-[12.5px] text-mute">Belum ada file diunggah</p>
        </div>
      </div>`).join('')}</div>
    </section>`).join('')}</div>`;
  const ups = {};
  const state = () => DOK_GROUPS.forEach(([, docs], gi) => {
    let n = 0;
    docs.forEach(([k]) => {
      const row = el.querySelector(`[data-row="${k}"]`), has = ups[k].get().length > 0;
      n += has;
      row.querySelector('[data-none]').classList.toggle('hidden', has);
      const ico = row.querySelector('[data-ico]');
      ico.innerHTML = has ? ICO_OK : ICO_DOC;
      ico.className = `grid place-items-center shrink-0 w-9 h-9 rounded-lg transition-colors ${has ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-raise text-mute'}`;
    });
    const c = el.querySelector(`[data-group="${gi}"] [data-count]`);
    c.textContent = `${n}/${docs.length} terunggah`;
    c.className = `inline-flex items-center h-6 px-2.5 rounded-full text-[12px] font-medium tabular-nums ${n === docs.length ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-raise text-soft'}`;
  });
  DOK_GROUPS.flatMap(([, d]) => d).forEach(([k, l, a]) => {
    const host = el.querySelector(`[data-up="${k}"]`);
    ups[k] = kitUpload(host, { accept: a, maxMB: 100, multiple: true, onChange: () => { state(); onChange(); } });
    // kit upload, compact: a dashed button instead of the big drop area (still click or drop), its file list on the right
    const zone = host.querySelector('[data-zone]');
    zone.className = 'inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-lg border border-dashed border-line2 bg-field text-[12.5px] cursor-pointer hover:bg-hover hover:border-accent focus-within:border-accent transition-colors';
    zone.children[0].className = 'grid place-items-center w-6 h-6 rounded-md bg-accent/10 text-accent';
    zone.children[2].classList.add('hidden'); // formats and size are shown as chips above
    const list = host.querySelector('[data-files]');
    list.className = 'space-y-1.5';
    el.querySelector(`[data-row="${k}"] [data-slot]`).append(list);
    if (values[k]?.length) ups[k].set(values[k]);
  });
  state();
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-ex]'); if (b) dokExample(b.dataset.ex); });
  return { get: () => Object.fromEntries(Object.entries(ups).map(([k, u]) => [k, [...u.get()]])) };
}

// Example documents shown from "Lihat contoh dokumen": a kit popup with a sample table (white page, like the RKS preview)
// shortcut: sample BOQ rows; replace with the real example file (link or preview) when there is one
const DOK_EXAMPLES = {
  boq: {
    title: 'Bill of Quantity (BOQ)',
    head: ['No.', 'Uraian Pekerjaan', 'Satuan', 'Volume', 'Harga Satuan (Rp)', 'Jumlah (Rp)'],
    rows: [
      ['A', 'PEKERJAAN PERSIAPAN'],
      ['1', 'Mobilisasi dan demobilisasi', 'ls', '1', '15.000.000', '15.000.000'],
      ['2', 'Pembuatan direksi keet', 'm²', '24', '850.000', '20.400.000'],
      ['B', 'PEKERJAAN UTAMA'],
      ['1', 'Pemasangan pipa carbon steel 4"', 'm', '120', '1.250.000', '150.000.000'],
      ['2', 'Pemasangan katup gate valve 4"', 'unit', '6', '7.500.000', '45.000.000'],
      ['3', 'Pengecatan pipa (primer + finish)', 'm²', '180', '95.000', '17.100.000'],
    ],
    total: ['Jumlah', '247.500.000'],
  },
};
function dokExample(key) {
  const x = DOK_EXAMPLES[key], e = K.esc;
  document.getElementById('dokExDlg')?.remove();
  const cell = 'px-2 py-1.5 border border-black/20';
  document.body.insertAdjacentHTML('beforeend', `<dialog id="dokExDlg" aria-labelledby="dokExH" class="w-[calc(100vw-24px)] max-w-[760px] max-h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
    <div class="flex flex-col max-h-[calc(100vh-48px)]">
      <div class="flex items-start justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <div class="min-w-0"><h3 id="dokExH" class="text-[15px] font-medium">Contoh Dokumen</h3><p class="mt-0.5 text-[12.5px] text-mute">${e(x.title)}</p></div>
        <button type="button" data-close aria-label="Tutup" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="w-4 h-4" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>
      <div class="flex-1 min-h-0 overflow-auto p-5 bg-raise">
        <article class="mx-auto min-w-[560px] max-w-[680px] rounded-md border border-line bg-white text-black shadow-sm p-8 text-[11.5px]">
          <p class="text-center text-[13px] font-bold">BILL OF QUANTITY (BOQ)</p>
          <p class="text-center text-black/60">Contoh format pengisian</p>
          <table class="mt-4 w-full border-collapse">
            <thead><tr class="bg-black/5">${x.head.map((h, i) => `<th class="${cell} font-semibold ${i > 2 ? 'text-right' : 'text-left'}">${e(h)}</th>`).join('')}</tr></thead>
            <tbody>${x.rows.map(r => r.length === 2 ? `<tr class="font-semibold"><td class="${cell}">${e(r[0])}</td><td class="${cell}" colspan="5">${e(r[1])}</td></tr>`
              : `<tr>${r.map((c, i) => `<td class="${cell} ${i > 2 ? 'text-right tabular-nums' : ''}">${e(c)}</td>`).join('')}</tr>`).join('')}</tbody>
            <tfoot><tr class="font-bold"><td class="${cell} text-right" colspan="5">${e(x.total[0])}</td><td class="${cell} text-right tabular-nums">${e(x.total[1])}</td></tr></tfoot>
          </table>
        </article>
      </div>
      <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line">
        <button type="button" data-close class="h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover">Tutup</button>
      </div>
    </div>
  </dialog>`);
  const dlg = document.getElementById('dokExDlg');
  kitDialog(dlg).open();
  dlg.addEventListener('close', () => dlg.remove());
}
