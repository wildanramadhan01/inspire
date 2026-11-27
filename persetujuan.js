/* Step 5 "Persetujuan" of a pengadaan: four tabs.
   Detail = every Detail Pekerjaan field, read only (DP_SECTIONS). Pratinjau = files uploaded in Dokumen Pendukung; Lihat Dokumen opens
   a preview popup (PDF, image, a sample sheet's rows), Unduh saves. Lacak Approval = the serial approval route from Team Proyek: Konseptor → Reviewer(s) →
   Persetujuan DP3 → Pejabat Berwenang, each Selesai / Sedang Diproses / Menunggu. Riwayat = activity log, newest on top
   (Nama, Jabatan, Status, Tanggal, Keterangan, Lampiran).
   persetujuanStep(el, { item, detail, team, dok }) — detail/team/dok are getters of the other steps — returns { refresh }.
   Load after kit.js, detail-pekerjaan.js, team-proyek.js and dokumen-pendukung.js. */
// Detail Pekerjaan as read-only text, one box per DP_SECTIONS section (Persetujuan › Detail, and step 1 for role View)
function dpViewHTML(v) {
  const e = K.esc;
  const text = (f, v, all) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if ('exclude' in v) return v.value ? v.value + (v.exclude && v.except ? ` (kecuali ${v.except})` : '') : '';
      if ('round' in v) return v.value ? v.value + (v.round ? ` (${v.round})` : '') : '';
    }
    if (Array.isArray(v)) return v.map(x => typeof x === 'object' ? x.label || x.nama || x.name || Object.values(x).join(' – ') : x).join(', ');
    if (f.t === 'money' && v) return [all[f.cur], v].filter(Boolean).join(' ');
    return v || '';
  };
  return `<div class="space-y-3">${DP_SECTIONS.map(s => `<section class="rounded-lg border border-line bg-card px-5 py-4">
      <h4 class="mb-3 text-[14px] font-semibold">${e(s.title)}</h4>
      <dl class="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">${s.fields.map(f => { const t = text(f, v[f.k], v); return `<div class="min-w-0${f.full || f.t === 'area' || f.t === 'address' ? ' sm:col-span-2' : ''}"><dt class="text-[12px] text-mute">${e(f.l)}</dt><dd class="mt-0.5 font-medium break-words whitespace-pre-line">${t ? e(t) : '<span class="font-normal text-mute">-</span>'}</dd></div>`; }).join('')}</dl>
    </section>`).join('')}</div>`;
}

function persetujuanStep(el, { item, detail, team, dok, readonly = false }) {
  const e = K.esc;
  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c} shrink-0" aria-hidden="true">${d}</svg>`;
  const ICO = {
    eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
    down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  };
  const btn2 = 'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-line bg-field text-soft text-[12.5px] hover:bg-hover';
  const TAB = 'flex items-center gap-2 h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium';
  const n = (i, v) => `<span data-pn="${i}" class="px-2 py-0.5 rounded-lg bg-hover text-[12.5px] font-normal tabular-nums text-mute">${v ?? ''}</span>`;
  el.innerHTML = `<div id="psTabs">
    <div role="tablist" aria-label="Persetujuan" class="flex gap-1 mb-3 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
      ${['Detail', 'Pratinjau', 'Lacak Approval', 'Riwayat'].map((l, i) => `<button type="button" role="tab" id="psT${i}" aria-controls="psP${i}" aria-selected="${!i}" class="${TAB}">${l}${i ? n(i) : ''}</button>`).join('')}
    </div>
    ${[0, 1, 2, 3].map(i => `<div role="tabpanel" id="psP${i}" aria-labelledby="psT${i}" tabindex="0"${i ? ' hidden' : ''}></div>`).join('')}
  </div>`;
  const $ = id => el.querySelector('#' + id);
  // role View: Detail and Pratinjau are shown on their own steps (1 and 4), so only Lacak Approval and Riwayat stay here
  if (readonly) { $('psT0').remove(); $('psT1').remove(); $('psP0').hidden = true; $('psT2').setAttribute('aria-selected', 'true'); }
  kitTabs($('psTabs'));

  // Detail: the Detail Pekerjaan sections, values as text ('-' when empty)
  const detailHTML = dpViewHTML;

  // Pratinjau: every uploaded file (group, document, name, size); Lihat Dokumen opens it in a preview popup, Unduh saves it
  const urls = new WeakMap(), urlOf = f => { if (!urls.has(f)) urls.set(f, URL.createObjectURL(f)); return urls.get(f); };
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  let files = [];
  const preview = f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name) ? `<iframe src="${urlOf(f)}" title="Pratinjau ${e(f.name)}" class="w-full h-full min-h-[60vh] rounded-lg bg-white"></iframe>`
    : f.rows ? `<div class="scroll-x rounded-lg border border-line bg-card"><table class="w-full text-[13px]">${f.rows.map((r, i) => `<tr class="${i ? 'border-t border-line' : 'bg-raise/60 text-mute'}">${r.map(v => `<td class="py-2 px-3${typeof v === 'number' ? ' text-right tabular-nums' : ''}">${typeof v === 'number' ? kitFmt(v) : e(v)}</td>`).join('')}</tr>`).join('')}</table></div>` // a sheet whose rows are known (sample .xlsx)
    : /^image\//.test(f.type) ? `<img src="${urlOf(f)}" alt="${e(f.name)}" class="max-w-full max-h-full mx-auto rounded-lg">`
    : `<div class="py-20 text-center"><p class="text-mute">Pratinjau tidak tersedia untuk file ${e(f.name.split('.').pop().toUpperCase())}. Unduh untuk membukanya.</p></div>`;
  const pratinjauHTML = () => !files.length ? `<div class="rounded-lg border border-dashed border-line px-4 py-12 text-center text-mute">Belum ada dokumen yang diunggah.${readonly ? '' : ' Unggah dokumen di langkah Dokumen Pendukung.'}</div>`
    : `<ul class="rounded-lg border border-line bg-card divide-y divide-line">${files.map((x, i) => `<li class="flex items-center gap-2.5 px-3 py-2.5">
        <span class="grid place-items-center shrink-0 w-8 h-8 rounded-lg bg-raise text-mute">${svg(ICO.file, 'w-4 h-4')}</span>
        <span class="min-w-0 flex-1"><span class="block truncate font-medium" title="${e(x.f.name)}">${e(x.f.name)}</span><span class="block truncate text-[12px] text-mute" title="${e(x.doc)}">${e(x.doc)} · ${size(x.f.size)}</span></span>
        <button type="button" data-show="${i}" class="${btn2}" aria-label="Lihat dokumen ${e(x.f.name)}" aria-haspopup="dialog">${svg(ICO.eye)}Lihat Dokumen</button>
        <a href="${urlOf(x.f)}" download="${e(x.f.name)}" class="${btn2} !px-2" aria-label="Unduh ${e(x.f.name)}" title="Unduh">${svg(ICO.down)}</a>
      </li>`).join('')}</ul>`;
  // one preview popup for the page (each opened item builds a new step, so it is reused rather than added again)
  let dlg = document.getElementById('psDocDlg');
  if (!dlg) {
    document.body.insertAdjacentHTML('beforeend', `<dialog id="psDocDlg" aria-labelledby="psDocH" class="w-[calc(100vw-24px)] max-w-[960px] h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
      <div class="flex flex-col h-full">
        <div class="flex items-center gap-3 px-5 pt-4 pb-3.5 border-b border-line">
          <div class="min-w-0 flex-1"><h3 id="psDocH" class="text-[15px] font-medium truncate"></h3><p id="psDocSub" class="mt-0.5 text-[12.5px] text-mute truncate"></p></div>
          <a id="psDocDl" class="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover shrink-0">${svg(ICO.down)}Unduh</a>
          <button type="button" data-close aria-label="Tutup" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${svg('<path d="M18 6 6 18M6 6l12 12"/>', 'w-4 h-4')}</button>
        </div>
        <div id="psDocBody" class="flex-1 min-h-0 overflow-auto p-3 bg-bg/40"></div>
      </div>
    </dialog>`);
    dlg = document.getElementById('psDocDlg');
    kitDialog(dlg);
    dlg.addEventListener('close', () => { if (!dlg.open) dlg.querySelector('#psDocBody').innerHTML = ''; }); // stop the PDF viewer ('close' arrives late: skip if reopened)
  }
  const showDoc = ev => {
    const b = ev.target.closest('[data-show]'); if (!b) return;
    const x = files[+b.dataset.show];
    dlg.querySelector('#psDocH').textContent = x.f.name;
    dlg.querySelector('#psDocSub').textContent = `${x.doc} · ${size(x.f.size)}`;
    Object.assign(dlg.querySelector('#psDocDl'), { href: urlOf(x.f), download: x.f.name });
    dlg.querySelector('#psDocBody').innerHTML = preview(x.f);
    dlg.showModal();
  };
  el.addEventListener('click', showDoc);

  // Lacak Approval: the route in Team Proyek order. shortcut: progress follows the item status until the approval API
  // exists (Draft: Konseptor still drafting; In Progress: Konseptor and the first Reviewer done; Signed: all done)
  const ROLES = [['Konseptor', 'Konseptor'], ['Reviewer', 'Reviewer'], ['Persetujuan DP3', 'Persetujuan DP3'], ['Pejabat Berwenang', 'Pejabat Berwenang']];
  const route = members => ROLES.flatMap(([role, label]) => {
    const rs = members.filter(m => m.roles.includes(role)).sort((a, b) => (a.pos?.[role] ?? 1e9) - (b.pos?.[role] ?? 1e9));
    return rs.map((m, k) => ({ m, role, label: rs.length > 1 ? `${label} ${k + 1}` : label }));
  });
  const at = (i, h = 0) => { const d = new Date(`${item.tanggal || kitIso()}T09:00`); d.setDate(d.getDate() + i); d.setHours(d.getHours() + h); return d; };
  const p2 = x => String(x).padStart(2, '0'), when = d => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const progress = steps => {
    const done = item.done ?? (item.status === 'Signed' ? steps.length : item.status === 'In Progress' ? Math.min(2, steps.length - 1) : 0); // item.done: set on Submit
    return steps.map((s, i) => ({ ...s, state: i < done ? 'done' : i === done ? 'now' : 'wait', at: i <= done ? at(i) : null }));
  };
  const STATE = { done: ['Selesai', 'green'], now: [item.status === 'Draft' ? 'Disusun' : 'Sedang Diproses', 'yellow'], wait: ['Menunggu', 'gray'] };
  const lacakHTML = steps => {
    if (!steps.length) return '<div class="rounded-lg border border-dashed border-line px-4 py-12 text-center text-mute">Belum ada anggota di Team Proyek.</div>';
    const done = steps.filter(s => s.state === 'done').length, now = steps.find(s => s.state === 'now');
    return `<div class="rounded-lg border border-line bg-card px-5 py-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p class="text-soft">${now ? `Tahap saat ini: <span class="font-medium text-fg">${e(now.label)} · ${e(now.m.nama)}</span>` : '<span class="font-medium text-fg">Semua tahap selesai</span>'}</p>
        <p class="text-[12.5px] text-mute tabular-nums">${done} dari ${steps.length} tahap selesai</p>
      </div>
      <ol>${steps.map((s, i) => `<li class="relative flex gap-3 pb-5 last:pb-0"${s.state === 'now' ? ' aria-current="step"' : ''}>
        ${i < steps.length - 1 ? `<span class="absolute left-[13px] top-8 bottom-1 w-px ${s.state === 'done' ? 'bg-emerald-500/50' : 'bg-line'}" aria-hidden="true"></span>` : ''}
        <span class="relative grid place-items-center shrink-0 w-7 h-7 rounded-full text-[12px] font-semibold ${s.state === 'done' ? 'bg-emerald-600 text-white' : s.state === 'now' ? 'bg-accent text-white ring-4 ring-accent/15' : 'bg-raise text-mute border border-line'}">${s.state === 'done' ? svg(ICO.check) : i + 1}</span>
        <div class="min-w-0 flex-1 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div class="min-w-0"><p class="text-[12px] text-mute">${e(s.label)}</p><p class="font-medium">${e(s.m.nama)}</p><p class="text-[12.5px] text-mute">${e(s.m.jabatan || '-')}</p></div>
          <div class="text-right">${kitBadge(STATE[s.state][0], { color: STATE[s.state][1] })}<p class="mt-1 text-[12px] text-mute tabular-nums">${s.at ? when(s.at) : '-'}</p></div>
        </div>
      </li>`).join('')}</ol>
    </div>`;
  };

  // Riwayat: what each finished step did, newest on top. shortcut: lampiran names are samples (no file behind them yet)
  const LOG = { Konseptor: ['Diajukan', 'blue', 'Pengadaan diajukan untuk direview.'], Reviewer: ['Direview', 'green', 'Dokumen sudah sesuai, lanjut ke tahap berikutnya.'],
    'Persetujuan DP3': ['Disetujui', 'green', 'DP3 disetujui.'], 'Pejabat Berwenang': ['Disetujui', 'green', 'Pengadaan disetujui pejabat berwenang.'] };
  const logOf = steps => {
    const k = steps[0];
    const log = k ? [{ m: k.m, status: ['Dibuat', 'gray'], at: at(0, -2), ket: 'Pengadaan dibuat sebagai draft.', file: '' }] : [];
    steps.filter(s => s.state === 'done').forEach((s, i) => log.push({ m: s.m, status: LOG[s.role].slice(0, 2), at: s.at, ket: LOG[s.role][2], file: i ? `Catatan ${s.label}.pdf` : `${item.rks || 'RKS'}.pdf`.replace(/\//g, '-') }));
    (item.decisions || []).forEach(x => log.push(x)); // Approve / Reject by role View (pengadaan-page.js)
    return log.sort((a, b) => b.at - a.at);
  };
  const riwayatHTML = log => `<div class="rounded-lg bg-card border border-line scroll-x"><table class="w-full text-[13px]">
    <thead class="bg-raise/60 text-mute"><tr>${['Nama', 'Jabatan', 'Status', 'Tanggal', 'Keterangan', 'Lampiran'].map(h => `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
    <tbody>${log.length ? log.map(x => `<tr class="border-t border-line align-top">
      <td class="py-2 px-3 font-medium whitespace-nowrap">${e(x.m.nama)}</td><td class="py-2 px-3 min-w-[180px]">${e(x.m.jabatan || '-')}</td>
      <td class="py-2 px-3">${kitBadge(x.status[0], { color: x.status[1] })}</td><td class="py-2 px-3 whitespace-nowrap tabular-nums">${when(x.at)}</td>
      <td class="py-2 px-3 min-w-[220px]">${e(x.ket)}</td>
      <td class="py-2 px-3">${x.file ? `<button type="button" data-lamp="${e(x.file)}" class="inline-flex items-center gap-1.5 text-accent hover:underline text-left">${svg(ICO.clip)}${e(x.file)}</button>` : '<span class="text-mute">-</span>'}</td>
    </tr>`).join('') : '<tr><td colspan="6" class="py-8 text-center text-mute">Belum ada aktivitas.</td></tr>'}</tbody>
  </table></div>`;
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-lamp]'); if (b) kitToast(`Unduh lampiran ${b.dataset.lamp}`, 'info'); });

  // refresh when the step opens: the other steps may have changed
  const collect = () => {
    const d = dok();
    files = DOK_GROUPS.flatMap(([, docs]) => docs.flatMap(([k, l, acc]) => (d[k] || []).map(f => ({ f, doc: `${l}${docs.filter(x => x[1] === l).length > 1 ? ` (${acc.replace(/\./g, '').toUpperCase()})` : ''}` }))));
  };
  const refresh = () => {
    collect();
    const steps = progress(route(team())), log = logOf(steps);
    $('psP0').innerHTML = detailHTML(detail());
    $('psP1').innerHTML = pratinjauHTML();
    $('psP2').innerHTML = lacakHTML(steps);
    $('psP3').innerHTML = riwayatHTML(log);
    [, files.length, steps.length, log.length].forEach((v, i) => { const c = i && $('psTabs').querySelector(`[data-pn="${i}"]`); if (c) c.textContent = v; });
  };
  // the Pratinjau list (Lihat Dokumen / Unduh) in another element: step Dokumen Pendukung for role View
  const pratinjau = target => { collect(); target.innerHTML = pratinjauHTML(); target.onclick = showDoc; };
  return { refresh, pratinjau };
}
