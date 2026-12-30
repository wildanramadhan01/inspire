/* Shared list page for Permintaan Pemilihan Penyedia Barang & Jasa, Rancangan Kontrak and Duplicated:
   title + "Buat …" button, then either the kit table (resizable) with a detail popup, or (split: true) a card list on the left
   and the selected item's 5-step detail on the right (like P-Office). Load after kit.js, app.js, data.js (and, for split, detail-pekerjaan.js, team-proyek.js, rks-step.js, dokumen-pendukung.js, persetujuan.js). */
function pengadaanPage({ title, noun, rows, split = false }) {
  const e = K.esc, lower = noun.toLowerCase();
  const x = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute';
  const lab = (t, forId) => `<${forId ? `label for="${forId}"` : 'span'} class="block mb-1.5 text-[12.5px] text-fg">${t}<span class="text-red-500" aria-hidden="true"> *</span></${forId ? 'label' : 'span'}>`;
  const err = (id, t) => `<p id="${id}Err" class="hidden mt-1 text-[12px] text-red-500" role="alert">${t}</p>`;
  const ddField = (id, t, ph) => `<div>${lab(t)}<button id="${id}" type="button" data-placeholder="${ph}" class="ddb w-full !h-9 !rounded-lg"></button>${err(id, ph + '.')}</div>`;
  const btn2 = 'h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover disabled:bg-raise disabled:border-line disabled:text-mute disabled:cursor-not-allowed'; // disabled: outline kept, dark like a disabled field
  const dlg = 'w-[calc(100vw-24px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
  const ICON = {
    detail: icon('M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'),
    rk: icon('M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h5'),
    link: icon('M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'),
  };

  const tableHtml = `<section data-table class="min-w-0 rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="pgH">
    <h2 id="pgH" class="px-2.5 pt-1.5 pb-2 text-[14px] font-medium">Daftar ${e(noun)}</h2>
    <div data-toolbar class="flex flex-wrap items-start gap-2 px-1 pb-2"></div>
    <div class="rounded-lg bg-card border border-line scroll-x"><table id="pgTable" class="w-max min-w-full text-[13px]"></table></div>
    <div data-footer></div>
  </section>
  <dialog id="pgDlg" aria-labelledby="pgDlgH" class="${dlg} max-w-[560px]">
    <div class="flex items-center justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-line">
      <div class="min-w-0"><h3 id="pgDlgH" class="text-[15px] font-medium">Detail ${e(noun)}</h3><p id="pgDlgSub" class="mt-0.5 text-[12.5px] text-mute"></p></div>
      <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg">${x}</button>
    </div>
    <dl id="pgDlgBody" class="grid grid-cols-2 gap-x-6 gap-y-3.5 px-5 py-4"></dl>
    <div class="flex justify-end px-5 py-3.5 border-t border-line"><button type="button" data-close class="${btn2}">Close</button></div>
  </dialog>`;
  // list (left) + detail (right); on desktop both fill the window height and scroll on their own
  const splitHtml = `<div id="pgSplit" class="grid gap-4 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)] lg:h-[calc(100vh-140px)]">
    <section id="pgListBox" class="flex flex-col min-h-0 min-w-0 rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="pgH">
      <div id="pgListHead" class="flex items-center justify-between gap-2 px-1 pb-2"><h2 id="pgH" class="px-1.5 text-[14px] font-medium">Daftar ${e(noun)}</h2></div>
      <div class="flex gap-2 px-1 pb-2">
        <label class="flex flex-1 min-w-0 items-center gap-2.5 h-9 px-3 rounded-lg border border-line bg-field text-mute focus-within:border-line3">${icon('M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3')}<input id="pgQ" type="search" placeholder="Cari" aria-label="Cari ${e(lower)}" class="w-full bg-transparent outline-none text-fg placeholder:text-mute"></label>
        <button id="pgStatus" type="button" data-placeholder="Semua status" class="ddb !min-w-0 w-[8.5rem]" aria-label="Filter status"></button>
      </div>
      <div id="pgPer" class="hidden px-1 pb-2"></div>
      <div id="pgList" class="flex-1 min-h-0 max-h-[60vh] lg:max-h-none overflow-y-auto space-y-1.5 p-px" aria-label="Daftar ${e(lower)}"></div>
    </section>
    <section class="flex flex-col gap-3 min-h-0 min-w-0" aria-labelledby="dtH">
      <!-- step bar outside the boxes, on the left; Sebelumnya / Selanjutnya on the right of the same row -->
      <div id="dtStepBar" class="flex items-center gap-3">
        <div class="flex-1 min-w-0 overflow-x-auto"><ol id="dtSteps" class="flex items-center gap-1.5 w-max" aria-label="Tahapan"></ol></div>
        <div class="flex shrink-0 items-center gap-2">
          <button id="dtPrev" type="button" class="${btn2} inline-flex items-center gap-1.5 !pl-3">${icon('m15 18-6-6 6-6')}Previous</button>
          <button id="dtNext" type="button" class="${btn2} inline-flex items-center gap-1.5 !pr-3">Next${icon('m9 18 6-6-6-6')}</button>
        </div>
      </div>
      <!-- each form section is its own box (detail-pekerjaan.js) -->
      <div id="dtBody" class="flex-1 min-h-0 overflow-y-auto">
        <!-- the selected item (name, number · KBO · konseptor) with the step actions: Use Template (Detail Pengadaan) or Tambah Anggota
             (Anggota), Save as Draft, Submit (Persetujuan); role Approver: Reject / Approve; Copy Link. Hidden on Buat -->
        <div id="dtHead" class="mb-3 flex flex-wrap items-center gap-3 px-5 pt-4 pb-3.5 rounded-lg border border-line bg-card">
          <div class="min-w-[12rem] flex-1"><h2 id="dtH" class="text-[15px] font-medium truncate"></h2><p id="dtSub" class="mt-0.5 text-[12.5px] text-mute truncate"></p></div>
          <button id="dtTemplate" type="button" class="${btn2} inline-flex items-center gap-1.5 shrink-0 hidden">${icon('M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M4 9h4M4 15h4')}Use Template</button>
          <button id="dtStepAdd" type="button" class="${btn2} inline-flex items-center gap-1.5 shrink-0 hidden">${icon('M12 5v14M5 12h14')}Tambah Anggota</button>
          <button id="dtSave" type="button" class="${btn2} inline-flex items-center gap-1.5 shrink-0">${icon('M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7')}Save as Draft</button>
          <button id="dtSubmit" type="button" class="${btn1} hidden">${icon('M22 2 11 13M22 2l-7 20-4-9-9-4z')}Submit</button>
          <!-- role Approver approves: Reject / Approve, only while In Progress (app.js role switch) -->
          <button id="dtReject" type="button" class="hidden inline-flex items-center gap-1.5 h-9 px-4 shrink-0 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700">${icon('M18 6 6 18M6 6l12 12')}Reject</button>
          <button id="dtApprove" type="button" class="hidden inline-flex items-center gap-1.5 h-9 px-4 shrink-0 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700">${icon('M20 6 9 17l-5-5')}Approve</button>
          <button id="dtLink" type="button" aria-label="Copy Link" title="Copy Link" class="grid place-items-center w-9 h-9 shrink-0 rounded-lg border border-line bg-field text-soft hover:bg-hover">${ICON.link}</button>
        </div>
        <div id="dtForm" class="space-y-3"></div>
        <div id="dtTeam" class="hidden"></div>
        <div id="dtRks" class="hidden"></div>
        <div id="dtDok" class="hidden"></div>
        <div id="dtPst" class="hidden"></div>
        <div id="dtView" class="hidden"></div>
        <p id="dtEmpty" class="hidden py-16 text-center text-mute rounded-lg border border-line bg-card"></p>
      </div>
    </section>
  </div>`;

  document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="mx-auto max-w-[1500px] px-3 sm:px-4 lg:px-5 py-5">
  <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
    <h1 id="pgTitle" class="text-[17px] sm:text-[19px] font-medium">${e(title)}</h1>
    <button id="newBtn" type="button" class="${btn1}">${plus}Buat ${e(noun)}</button>
    <!-- Buat mode (split, same as Buat Rancangan Kontrak): Back, Use Template, Save as Draft (primary, enabled after a change) -->
    <div id="pgCreateBar" class="hidden flex flex-wrap items-center gap-2">
      <button id="dtBack" type="button" class="${btn2} inline-flex items-center gap-1.5">${icon('M19 12H5M12 19l-7-7 7-7')}Back</button>
      <button id="dtNewTpl" type="button" class="${btn2} inline-flex items-center gap-1.5">${icon('M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M4 9h4M4 15h4')}Use Template</button>
      <button id="dtNewSave" type="button" disabled class="${btn1}">${icon('M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7')}Save as Draft</button>
    </div>
  </div>
  ${split ? splitHtml : tableHtml}
  <dialog id="newDlg" aria-labelledby="newDlgH" class="${dlg} max-h-[calc(100vh-48px)] max-w-[640px]">
    <form method="dialog" novalidate class="flex flex-col max-h-[calc(100vh-48px)]">
      <div class="flex items-start gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <span class="grid place-items-center shrink-0 w-9 h-9 rounded-full bg-accent/10 text-accent" aria-hidden="true">${plus}</span>
        <div class="min-w-0 flex-1"><h3 id="newDlgH" class="text-[15px] font-medium">Buat ${e(noun)}</h3><p class="mt-0.5 text-[12.5px] text-mute truncate">${e(noun)} baru disimpan dengan status Draft</p></div>
        <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${x}</button>
      </div>
      <div class="px-5 py-4 overflow-y-auto grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <div class="sm:col-span-2">${lab('Nama Pengadaan', 'fNama')}<input id="fNama" data-req placeholder="Contoh: Pengadaan Barang Fire Truck di FT Waingapu" aria-describedby="fNamaErr" class="${input}">${err('fNama', 'Isi nama pengadaan.')}</div>
        <div><label for="fRks" class="block mb-1.5 text-[12.5px] text-fg">No. RKS</label><input id="fRks" readonly class="w-full h-9 px-3 rounded-lg border border-line bg-raise text-mute outline-none"><p class="mt-1 text-[12px] text-mute">Dibuat otomatis</p></div>
        <div>${lab('KBO', 'fKbo')}<input id="fKbo" data-req placeholder="Contoh: PND850000" aria-describedby="fKboErr" class="${input}">${err('fKbo', 'Isi KBO.')}</div>
        ${ddField('fJenis', 'Jenis Pengadaan', 'Pilih jenis pengadaan')}
        ${ddField('fLokasi', 'Lokasi', 'Pilih lokasi')}
        <div>${lab('Tanggal')}<div id="fTanggal"></div>${err('fTanggal', 'Isi tanggal dengan format dd/mm/yyyy.')}</div>
        ${ddField('fKonseptor', 'Konseptor', 'Pilih konseptor')}
      </div>
      <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line">
        <button type="button" data-close class="${btn2}">Cancel</button>
        <button type="submit" class="${btn1}" disabled>Save</button>
      </div>
    </form>
  </dialog>
</div>`);

  const $ = id => document.getElementById(id);
  const STATUS_COLOR = { Draft: 'gray', 'In Progress': 'info', Signed: 'success' };
  const openRk = r => kitToast(`Membuka Dokumen RK ${r.rks}`, 'info'); // shortcut: no document viewer yet
  const copyLink = r => {
    const url = `${location.origin}/dokumen-pekerjaan/${encodeURIComponent(r.rks)}`; // shortcut: placeholder link format until the real route exists
    // fallback when the Clipboard API is missing or refused (page opened from file://, no permission): a hidden textarea + copy
    const legacy = () => { const t = Object.assign(document.createElement('textarea'), { value: url }); t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; };
    const done = ok => kitToast(ok ? 'Link dokumen pekerjaan disalin' : 'Gagal menyalin link', ok ? undefined : 'error');
    (navigator.clipboard ? navigator.clipboard.writeText(url).then(() => true, legacy) : Promise.resolve(legacy())).then(done);
  };

  const tableView = () => {
    const detail = kitDialog($('pgDlg'));
    const kv = (l, v, wide) => `<div${wide ? ' class="col-span-2"' : ''}><dt class="text-[12px] text-mute">${l}</dt><dd class="mt-0.5 font-medium">${v}</dd></div>`;
    const table = kitTable($('pgTable'), [
      ['nama', 'Nama Pengadaan', true],
      ['rks', 'No. RKS', true],
      ['kbo', 'KBO', true, true],
      ['status', 'Status', true, true],
      ['lokasi', 'Lokasi', true, true],
      ['jenis', 'Jenis Pengadaan', true, true],
      ['tanggal', 'Tanggal', true],
      ['konseptor', 'Konseptor', true, true],
    ], rows, {
      numbered: true, stickyLeft: 1, resizable: true, empty: `Belum ada ${lower} di rentang tanggal ini.`, filterOptions: { status: Object.keys(STATUS_COLOR) },
      toolbar: { date: 'tanggal', label: lower, maxDays: 31, start: kitIso(-30), end: kitIso() },
      render: (r, k) => k === 'tanggal' ? kitDmy(r.tanggal)
        : k === 'status' ? kitBadge(r.status, { color: STATUS_COLOR[r.status] })
        : k === 'rks' ? `<span class="font-medium text-fg">${e(r.rks)}</span>`
        : e(r[k]),
      actions: () => [
        { key: 'detail', label: 'View Detail', icon: ICON.detail },
        { key: 'rk', label: 'Dokumen RK', icon: ICON.rk },
        { key: 'link', label: 'Copy Link', icon: ICON.link },
      ],
      onAction: (key, r) => {
        if (key === 'detail') {
          $('pgDlgSub').textContent = `${r.rks} · ${kitDmy(r.tanggal)}`;
          $('pgDlgBody').innerHTML = kv('Nama Pengadaan', e(r.nama), true) + kv('No. RKS', e(r.rks)) + kv('KBO', e(r.kbo))
            + kv('Status', kitBadge(r.status, { color: STATUS_COLOR[r.status] })) + kv('Lokasi', e(r.lokasi)) + kv('Jenis Pengadaan', e(r.jenis))
            + kv('Tanggal', kitDmy(r.tanggal)) + kv('Konseptor', e(r.konseptor));
          detail.open();
        } else if (key === 'rk') openRk(r);
        else copyLink(r);
      },
    });
    return { added: () => table.setRows(rows) };
  };

  const splitView = () => {
    const STEPS = ['Detail Pengadaan', 'Anggota', 'RKS', 'Dokumen Pendukung', 'Persetujuan'];
    let cur = null, step = 1, form = null, team = null, rks = null, dok = null, pst = null, dirty = false, creating = false;
    const list = $('pgList'), q = $('pgQ'), save = $('dtSave');
    // role Approver (app.js role switch) only reads: steps 1, 2 and 4 show their data as text (dtView), RKS opens read-only,
    // no Buat / Simpan / Submit; Approve and Reject in the item header
    const viewOnly = () => CURRENT_USER.role === 'Approver';
    // a submitted item (not Draft) is read-only for every role: same view as the Approver
    const locked = () => viewOnly() || (!creating && !!cur && cur.status !== 'Draft');
    const roBox = (t, body) => `<section class="rounded-lg border border-line bg-card px-5 py-4"><h4 class="mb-3 text-[14px] font-semibold">${e(t)}</h4>${body}</section>`;
    const none = '<p class="text-mute">-</p>';
    const teamView = members => `<div class="space-y-3">${TEAM_ROLES.map(role => { const ms = members.filter(m => m.roles.includes(role)).sort((a, b) => (a.pos?.[role] ?? 1e9) - (b.pos?.[role] ?? 1e9));
      return roBox(role, ms.length ? `<div class="rounded-lg border border-line scroll-x"><table class="w-full text-[13px]"><thead class="bg-raise/60 text-mute"><tr>${['No', ...TEAM_FIELDS.map(f => f[1])].map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
        <tbody>${ms.map((m, i) => `<tr class="border-t border-line align-top"><td class="py-2 px-3 tabular-nums">${i + 1}</td>${TEAM_FIELDS.map(([k]) => `<td class="py-2 px-3${k === 'nama' ? ' font-medium whitespace-nowrap' : ''}">${e(m[k] || '-')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : none); }).join('')}</div>`;
    // a Dashboard tile (index.html) opens the list filtered: ?status=… preselects the status, ?from=…&to=… limits the period (chip)
    const linkSt = DASH_Q.get('status'), status = kitDropdown($('pgStatus'), Object.keys(STATUS_COLOR).map(s => [s, s]), { multi: true, selected: linkSt in STATUS_COLOR ? [linkSt] : [], onChange: () => renderList() });
    const inPer = dashPeriod($('pgPer'), () => { renderList(); open(shown()[0] || rows[0]); });
    const initials = n => n.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    const shown = () => {
      const s = q.value.trim().toLowerCase(), st = status.get();
      return rows.filter(r => inPer(r.tanggal) && (!st.length || st.includes(r.status)) && (!s || [r.rks, r.nama, r.konseptor, r.lokasi, r.jenis, r.status].some(v => v.toLowerCase().includes(s))));
    };
    const card = r => `<button type="button" data-i="${rows.indexOf(r)}" aria-current="${r === cur}" class="w-full flex gap-3 p-3 rounded-lg border border-line bg-card text-left hover:bg-hover aria-[current=true]:border-accent/40 aria-[current=true]:bg-accent/10">
        <span class="grid place-items-center shrink-0 w-8 h-8 rounded-full bg-raise text-soft text-[11px] font-semibold" aria-hidden="true">${e(initials(r.konseptor))}</span>
        <span class="min-w-0 flex-1">
          <span class="flex items-baseline justify-between gap-2"><span class="font-medium truncate">${e(r.rks)}</span><span class="shrink-0 text-[12px] text-mute tabular-nums">${kitDmy(r.tanggal)}</span></span>
          <span class="block mt-0.5 text-[12.5px] text-soft truncate">${e(r.konseptor)} · ${e(r.lokasi)}</span>
          <span class="block mt-0.5 text-mute truncate">${e(r.nama)}</span>
          <span class="flex flex-wrap gap-1.5 mt-2">${kitBadge(r.status, { color: STATUS_COLOR[r.status] })}${kitBadge(r.jenis, { variant: 'outline' })}</span>
        </span>
      </button>`;
    const renderList = () => {
      const s = shown();
      list.innerHTML = s.length ? s.map(card).join('') : `<p class="px-2.5 py-10 text-center text-mute">${q.value.trim() || status.get().length ? `Tidak ada ${lower} yang cocok dengan pencarian atau filter.` : `Belum ada ${lower}.`}</p>`;
      if (q.value.trim()) list.querySelectorAll('[data-i]').forEach(b => kitMark(b, q.value.trim().toLowerCase()));
    };
    // step bar from the kit (kitSteps); every step can be opened by click or Enter/Space
    const renderSteps = () => {
      kitSteps($('dtSteps'), STEPS, step);
      $('dtSteps').querySelectorAll('li[aria-hidden]').forEach(c => c.remove()); // no connector lines between steps
      [...$('dtSteps').children].filter(li => !li.hasAttribute('aria-hidden')).forEach((li, i) => {
        Object.assign(li, { tabIndex: 0, role: 'button' });
        li.dataset.step = i + 1;
        li.lastElementChild.classList.remove('hidden', 'sm:inline'); // every step shows its name
        li.firstElementChild.textContent = i + 1; // the number stays, also on a step already passed (kit shows a check)
        li.classList.add('cursor-pointer', 'hover:border-line3');
      });
      const ro = locked(), roStep = ro && [1, 2, 4].includes(step);
      $('dtForm').classList.toggle('hidden', step !== 1 || ro);
      $('dtTeam').classList.toggle('hidden', step !== 2 || ro);
      $('dtRks').classList.toggle('hidden', step !== 3);
      $('dtDok').classList.toggle('hidden', step !== 4 || ro);
      $('dtView').classList.toggle('hidden', !roStep);
      $('dtView').innerHTML = !roStep ? '' : step === 1 ? dpViewHTML(form.get()) : step === 2 ? teamView(team.get()) : '';
      if (roStep && step === 4) pst.pratinjau($('dtView'));
      $('dtPst').classList.toggle('hidden', step !== 5);
      if (step === 3) rks.refresh(); // the preview shows the current Detail Pengadaan
      if (step === 5) pst.refresh(); // Persetujuan shows what the other steps hold now
      $('dtStepAdd').classList.toggle('hidden', step !== 2 || ro);
      $('dtTemplate').classList.toggle('hidden', step !== 1 || ro);
      save.classList.toggle('hidden', ro);
      $('newBtn').classList.toggle('hidden', viewOnly() || creating);
      const sub = $('dtSubmit'), sent = !creating && cur?.status !== 'Draft';
      sub.classList.toggle('hidden', step !== 5 || ro);
      sub.disabled = sent; sub.title = sent ? `Sudah disubmit (${cur.status})` : '';
      $('dtEmpty').classList.add('hidden'); // every step has content
      $('dtEmpty').textContent = `Belum ada data ${STEPS[step - 1]}.`;
      $('dtPrev').disabled = step === 1;
      $('dtNext').disabled = step === STEPS.length;
      renderApproval();
      $('dtBody').scrollTop = 0;
    };
    // entering RKS (step 3): reading/editing rules for RKS/RK, in the kit confirmation-popup style with one button
    const rksWarning = () => {
      const d = document.createElement('dialog');
      d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-labelledby', 'rksWarnH'); d.setAttribute('aria-describedby', 'rksWarnP');
      d.className = 'w-[calc(100vw-24px)] max-w-[480px] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
      d.innerHTML = `<form method="dialog" class="p-5" novalidate>
        <span class="grid place-items-center w-10 h-10 rounded-full bg-red-500/10 text-red-500"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5" aria-hidden="true">${KIT_ICO.warn}</svg></span>
        <h2 id="rksWarnH" class="mt-4 text-[15px] font-medium">Peringatan: Baca dan Edit Dokumen</h2>
        <div id="rksWarnP" class="mt-1 text-[13px] leading-5 text-dim">
          <p>Sebelum melanjutkan untuk edit RKS atau RK, pastikan Anda telah melakukan hal berikut:</p>
          <ol class="mt-2 list-decimal pl-5 space-y-1">
            <li>Membaca dokumen dari awal sampai akhir.</li>
            <li>Mengedit bagian yang dihighlight dengan warna merah dan kuning, sesuai dengan catatan berikut:
              <ul class="mt-1 list-disc pl-5 space-y-1">
                <li>Bagian berwarna <mark class="px-1 rounded bg-yellow-300 text-black">kuning</mark> dapat dilakukan revisi (opsional).</li>
                <li>Bagian berwarna <mark class="px-1 rounded bg-red-500 text-white">merah</mark> wajib dilakukan pengisian.</li>
              </ul></li>
          </ol>
          <p class="mt-3">Terima kasih atas perhatian dan kerja samanya!</p>
        </div>
        <div class="mt-5 flex justify-end"><button type="submit" class="h-9 px-4 rounded-lg bg-accent text-white font-medium hover:bg-accenthover">Got It</button></div>
      </form>`;
      document.body.appendChild(d);
      d.addEventListener('close', () => d.remove());
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
      d.showModal();
      d.querySelector('[type=submit]').focus();
    };
    const go = n => {
      // shortcut: steps can be opened with mandatory fields still empty (prototype); restore the form.validate() check here when needed
      if (n === 3 && step !== 3 && !locked()) rksWarning(); // every time RKS is entered
      step = n; renderSteps();
    };
    // Save as Draft of an item stays clickable (dirty only drives the "buang perubahan" prompt); on Buat it is enabled by the first change
    const onChange = () => { dirty = true; $('dtNewSave').disabled = false; };
    // Buat (same as Buat Rancangan Kontrak): the list, the step bar and the item header are hidden, only the Detail Pengadaan form shows;
    // the other steps are filled from the list after Save as Draft
    const setCreating = on => {
      creating = on;
      $('pgListBox').classList.toggle('hidden', on);
      $('pgSplit').classList.toggle('lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]', !on);
      $('newBtn').classList.toggle('hidden', on);
      $('pgCreateBar').classList.toggle('hidden', !on);
      $('pgTitle').textContent = on ? `Buat ${noun}` : title;
      ['dtStepBar', 'dtHead'].forEach(id => $(id).classList.toggle('hidden', on));
    };
    const discardOk = async () => !dirty || kitConfirm({ tone: 'warning', title: 'Buang perubahan?', desc: creating ? `${noun} baru belum disimpan.` : `Perubahan pada ${cur.rks} belum disimpan.`, ok: 'Discard' });
    const create = async () => {
      if (!(await discardOk())) return;
      setCreating(true);
      step = 1; dirty = false; $('dtNewSave').disabled = true; kitSaved(undefined, false); // not saved yet: disabled fields keep their placeholder
      $('dtH').textContent = `Buat ${noun}`;
      $('dtSub').textContent = `${noun} baru disimpan dengan status Draft`;
      form = detailPekerjaan($('dtForm'), { createBy: CURRENT_USER.name }, { onChange });
      // the maker (Dibuat Oleh) starts as the first Konseptor; drag & drop order only in Reviewer
      const me = PEKERJA.find(p => p.nama === CURRENT_USER.name);
      team = teamProyek($('dtTeam'), me ? [{ ...me, roles: ['Konseptor'] }] : [], { onChange, creator: CURRENT_USER.name, sortable: ['Reviewer'] });
      rks = rksStep($('dtRks'), {}, { onChange, detail: () => form.get() }); // new item: no item to autosave into yet, edits mark it unsaved
      dok = dokumenPendukung($('dtDok'), {}, { onChange });
      pst = persetujuanStep($('dtPst'), { item: { status: 'Draft', tanggal: kitIso() }, detail: () => form.get(), team: () => team.get(), dok: () => dok.get() });
      renderSteps();
      $('dtForm').querySelector('input:not([readonly])')?.focus();
    };
    const back = async () => {
      if (!(await discardOk())) return;
      setCreating(false);
      open(cur || rows[0]);
    };
    const open = r => {
      pgFill(r); // sample data for every step (sample-pengadaan.js)
      cur = r; step = 1; dirty = false; kitSaved(); // a saved item (also right after its first save)
      renderList();
      $('dtH').textContent = r.nama;
      $('dtSub').textContent = `${r.rks} · KBO ${r.kbo} · ${r.konseptor}`;
      form = detailPekerjaan($('dtForm'), r.detail || { nomor: r.rks, createBy: r.konseptor, fungsi: r.kbo, jenis: r.jenis, lokasi: r.lokasi, judul: r.nama }, { onChange });
      team = teamProyek($('dtTeam'), r.team || sampleTeam(r.konseptor), { onChange, creator: r.konseptor, sortable: ['Reviewer'], locked: r.status === 'Signed' }); // until saved, a sample team (team-proyek.js)
      rks = rksStep($('dtRks'), r.rksDoc || {}, { readonly: locked(), onChange, detail: () => form.get(), autosave: v => { r.rksDoc = v; } }); // RKS/RK edits save themselves
      dok = dokumenPendukung($('dtDok'), r.dok || {}, { onChange });
      pst = persetujuanStep($('dtPst'), { readonly: locked(), item: r, detail: () => form.get(), team: () => team.get(), dok: () => dok.get() });
      renderSteps();
    };
    // switching item with unsaved changes asks first (kit popup "buang perubahan")
    const pick = async r => {
      if (r === cur) return;
      if (!(await discardOk())) return;
      open(r);
    };
    list.addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) pick(rows[+b.dataset.i]); });
    q.addEventListener('input', renderList);
    $('dtSteps').addEventListener('click', ev => { const li = ev.target.closest('[data-step]'); if (li) go(+li.dataset.step); });
    $('dtSteps').addEventListener('keydown', ev => { const li = ev.target.closest('[data-step]'); if (li && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); go(+li.dataset.step); } });
    $('dtStepAdd').addEventListener('click', () => team.add());
    $('dtPrev').addEventListener('click', () => go(step - 1));
    $('dtNext').addEventListener('click', () => go(step + 1));
    // keeps every step's data on the item (a new item joins the list as Draft and opens there)
    const store = () => {
      const v = form.get();
      if (creating) { // the new item joins the list as Draft and opens there
        const no = v.nomor || nextRks(), r = { nama: v.judul || '(Tanpa judul)', rks: no, kbo: (v.fungsi || '-').split(' – ')[0], jenis: v.jenis || '-', lokasi: v.lokasi || '-', konseptor: v.createBy || '-', tanggal: kitIso(), status: 'Draft', detail: { ...v, nomor: no }, team: team.get(), rksDoc: rks.get(), dok: dok.get() };
        rows.unshift(r);
        setCreating(false);
        open(r);
      } else { cur.detail = v; cur.team = team.get(); cur.rksDoc = rks.get(); cur.dok = dok.get(); dirty = false; }
    };
    save.addEventListener('click', () => { store(); kitToast(`Draft ${lower} berhasil disimpan.`); });
    $('dtNewSave').addEventListener('click', async () => {
      if (!(await kitConfirm({ tone: 'info', title: 'Save as Draft?', desc: `${noun} akan menjadi draft dan tersedia di halaman utama ${title}. Pilih ${lower} di Daftar ${noun} untuk melanjutkan mengisi Anggota, RKS, Dokumen Pendukung, dan Persetujuan.`, ok: 'Save as Draft' }))) return;
      store(); kitToast(`${noun} berhasil dibuat sebagai Draft.`);
    });
    // Submit (step Persetujuan): required Detail Pengadaan fields filled, confirm, then the Draft goes to the first Reviewer
    // (In Progress; Lacak Approval: Konseptor done)
    $('dtSubmit').addEventListener('click', async () => {
      if (form.validate()) { kitToast('Lengkapi field wajib di Detail Pengadaan', 'error'); go(1); return; }
      const judul = form.get().judul || 'Pengadaan ini';
      if (!(await kitConfirm({ tone: 'info', title: 'Submit pengadaan?', desc: `${judul} akan dikirim ke Reviewer untuk direview dan statusnya menjadi In Progress.`, ok: 'Submit' }))) return;
      store();
      Object.assign(cur, { status: 'In Progress', done: 1 });
      open(cur); step = 5; renderSteps(); // reopened read-only (RKS and Persetujuan rebuilt locked)
      kitToast('Pengadaan berhasil disubmit');
    });
    $('dtBack').addEventListener('click', back);
    // Approval by role Approver. shortcut: Approve signs the whole route and Reject returns it to Draft; per-approver steps come with the approval API
    const renderApproval = () => {
      ['dtApprove', 'dtReject'].forEach(id => $(id).classList.toggle('hidden', creating || !viewOnly()));
    };
    addEventListener('rolechange', () => { if (creating) renderSteps(); else { const s = step; open(cur); step = s; renderSteps(); } });
    // d = kitDecision result: Catatan (optional, else the default text) and Lampiran (file names shown in Riwayat)
    const decide = (status, msg, badge, ket, d) => {
      (cur.decisions ||= []).push({ m: { nama: CURRENT_USER.name, jabatan: CURRENT_USER.role }, status: badge, at: new Date(), ket: d.catatan || ket, file: d.lampiran.map(f => f.name).join(', ') });
      Object.assign(cur, { status, done: undefined }); renderList(); renderSteps(); kitToast(msg);
    };
    $('dtApprove').addEventListener('click', async () => {
      const d = await kitDecision({ tone: 'success', title: 'Approve pengadaan?', desc: `${cur.nama} akan disetujui dan statusnya menjadi Signed.`, ok: 'Approve' });
      if (d) decide('Signed', 'Pengadaan disetujui', ['Disetujui', 'green'], 'Pengadaan disetujui.', d);
    });
    $('dtReject').addEventListener('click', async () => {
      const d = await kitDecision({ tone: 'warning', title: 'Reject pengadaan?', desc: `${cur.nama} dikembalikan ke Konseptor dengan status Draft.`, ok: 'Reject', note: 'Alasan', required: true });
      if (d) decide('Draft', 'Pengadaan ditolak', ['Ditolak', 'red'], 'Pengadaan ditolak.', d);
    });
    $('dtLink').addEventListener('click', () => copyLink(cur)); // same link as Salin Link Dokumen Pekerjaan in the table view
    open(shown()[0] || rows[0]);
    return { create };
  };

  const view = split ? splitView() : tableView();

  // Buat form (kit popup-form). Simpan stays disabled until something is filled in (DESIGN: final form button)
  const newDlg = kitDialog($('newDlg')), form = $('newDlg').querySelector('form'), save = form.querySelector('[type=submit]');
  const all = [...pgRows, ...rkRows]; // options and RKS numbers come from both lists
  const uniq = k => [...new Set(all.map(r => r[k]))].sort().map(v => [v, v]);
  // shortcut: next RKS number from the sample rows; the server should assign it
  const nextRks = () => `RKS-${String(Math.max(...[...pgRows, ...rkRows].map(r => +r.rks.slice(4, 8))) + 1).padStart(4, '0')}/PNG320000/${new Date().getFullYear()}`;
  const showErr = (id, on, el = $(id)) => { $(id + 'Err').classList.toggle('hidden', !on); el?.classList.toggle('!border-red-500', on); el?.setAttribute('aria-invalid', on); return on; };
  // a change enables Simpan and clears that field's error
  const touched = id => () => { save.disabled = false; if (id === 'fTanggal') { showErr(id, false, null); tgl.setError(false); } else showErr(id, false); };
  const dd = {
    jenis: kitDropdown($('fJenis'), [['Pengadaan Barang', 'Pengadaan Barang'], ['Pengadaan Jasa', 'Pengadaan Jasa']], { onChange: touched('fJenis') }),
    lokasi: kitDropdown($('fLokasi'), uniq('lokasi'), { onChange: touched('fLokasi') }),
    konseptor: kitDropdown($('fKonseptor'), uniq('konseptor'), { onChange: touched('fKonseptor') }),
  };
  const tgl = kitDateField($('fTanggal'), { label: 'Tanggal', value: kitIso(), form: true, onChange: touched('fTanggal') });
  form.querySelectorAll('[data-req]').forEach(i => i.addEventListener('input', touched(i.id)));
  $('newBtn').addEventListener('click', () => {
    if (view.create) return view.create();
    form.reset();
    Object.values(dd).forEach(d => d.set([]));
    tgl.set(kitIso()); tgl.setError(false);
    ['fNama', 'fKbo', 'fJenis', 'fLokasi', 'fKonseptor'].forEach(id => showErr(id, false));
    showErr('fTanggal', false, null);
    $('fRks').value = nextRks();
    save.disabled = true;
    newDlg.open();
    $('fNama').focus();
  });
  form.addEventListener('submit', ev => {
    const v = { nama: $('fNama').value.trim(), kbo: $('fKbo').value.trim(), jenis: dd.jenis.get()[0], lokasi: dd.lokasi.get()[0], tanggal: tgl.get(), konseptor: dd.konseptor.get()[0] };
    const R = KIT_ENFORCE_REQUIRED; // mandatory fields (red *) are only checked when enforced
    const bad = [
      showErr('fNama', R && !v.nama), showErr('fKbo', R && !v.kbo),
      showErr('fJenis', R && !v.jenis), showErr('fLokasi', R && !v.lokasi), showErr('fKonseptor', R && !v.konseptor),
      showErr('fTanggal', R && !v.tanggal, null),
    ];
    tgl.setError(R && !v.tanggal);
    if (bad.some(Boolean)) { ev.preventDefault(); form.querySelector('[aria-invalid=true]')?.focus(); return; }
    const r = { ...v, nama: v.nama || '(Tanpa nama)', rks: $('fRks').value, status: 'Draft' };
    rows.unshift(r);
    view.added(r);
    kitToast(`${noun} berhasil dibuat sebagai Draft.`);
  });
}
