/* Step 5 "Persetujuan" of a pengadaan: two tabs (every role).
   pratinjau(target) still lists the Dokumen Pendukung files (Lihat Dokumen opens a preview popup, Unduh saves) for role Approver's step 4.
   Lacak Approval = the serial approval route from Anggota: Konseptor → Reviewer(s) →
   Persetujuan DP3 → Pejabat Berwenang, each Selesai / Sedang Diproses / Menunggu. Riwayat = activity log, newest on top
   (Nama, Jabatan, Status, Tanggal, Keterangan, Lampiran).
   persetujuanStep(el, { item, detail, team, dok }) — detail/team/dok are getters of the other steps — returns { refresh }.
   Load after kit.js, detail-pekerjaan.js, team-proyek.js and dokumen-pendukung.js. */
// Detail Pengadaan as read-only text, one box per DP_SECTIONS section (Persetujuan › Detail, and step 1 for role Approver)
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

// Lacak Approval (Persetujuan and Rancangan Kontrak): the serial route Konseptor → Reviewer(s) → Persetujuan DP3 → Pejabat Berwenang
// from the item's members. Returns { steps, html }; steps carry state 'done' | 'now' | 'wait' and when it happened.
const psAt = (item, i, h = 0) => { const d = new Date(`${item.tanggal || kitIso()}T09:00`); d.setDate(d.getDate() + i); d.setHours(d.getHours() + h); return d; };
const psWhen = d => { const p2 = x => String(x).padStart(2, '0'); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
function lacakApproval(item, members, roles, { paralel = [], lanes = [] } = {}) {
  // the route in Anggota order. shortcut: progress follows the item status until the approval API
  // exists (Draft: Konseptor still drafting; In Progress: Konseptor and the first Reviewer done; Signed: all done)
  const ROLES = (roles || ['Konseptor', 'Reviewer', 'Persetujuan DP3', 'Pejabat Berwenang']).map(r => [r, r]); // roles: another route (Rancangan Kontrak groups)
  // stages: one per person (serial), except
  // - a role in paralel with 2+ people: one stage for all of them, done once any one approves
  // - the roles in lanes (Rancangan Kontrak: User Reviewer – Fungsi Lain): one stage, the functions side by side (paralel), each one serial (lane = its order)
  const rsOf = role => members.filter(m => m.roles.includes(role)).sort((a, b) => (a.pos?.[role] ?? 1e9) - (b.pos?.[role] ?? 1e9));
  const route = () => {
    const laneStage = lanes.flatMap(role => { const rs = rsOf(role); return rs.map((m, k) => ({ m, role, label: rs.length > 1 ? `${role} ${k + 1}` : role, lane: k })); });
    let placed = false;
    return ROLES.flatMap(([role, label]) => {
      if (lanes.includes(role)) { if (placed || !laneStage.length) return []; placed = true; return [laneStage]; }
      const rs = rsOf(role);
      if (paralel.includes(role) && rs.length > 1) return [rs.map(m => ({ m, role, label: `${label} (paralel)`, any: true }))];
      return rs.map((m, k) => [{ m, role, label: rs.length > 1 ? `${label} ${k + 1}` : label }]);
    });
  };
  const at = (i, h) => psAt(item, i, h), when = psWhen, e = K.esc;
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true">${d}</svg>`;
  // progress counts stages; in a finished paralel stage the first person approved and the others were not needed (skip);
  // in the lanes stage while it runs, the first reviewer of every function is at work and the next ones wait their turn
  const progress = stages => {
    const done = item.done ?? (item.status === 'Signed' ? stages.length : item.status === 'In Progress' ? Math.min(2, stages.length - 1) : 0); // item.done: set on Submit
    return stages.flatMap((g, i) => g.map((s, k) => {
      const state = i < done ? (s.any && k ? 'skip' : 'done') : i === done ? (s.lane ? 'wait' : 'now') : 'wait';
      return { ...s, stage: i, state, at: state === 'done' || state === 'now' ? at(i) : null }; // stage: index of the stage (group)
    }));
  };
  const STATE = { done: ['Selesai', 'green'], now: [item.status === 'Draft' ? 'Disusun' : 'Sedang Diproses', 'yellow'], wait: ['Menunggu', 'gray'], skip: ['Tidak diperlukan', 'gray'] };
  const lacakHTML = steps => {
    if (!steps.length) return '<div class="rounded-lg border border-dashed border-line px-4 py-12 text-center text-mute">Belum ada anggota.</div>';
    const done = steps.filter(s => s.state === 'done' || s.state === 'skip').length, nows = steps.filter(s => s.state === 'now'), now = nows[0];
    return `<div class="rounded-lg border border-line bg-card px-5 py-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p class="text-soft">${now ? `Tahap saat ini: <span class="font-medium text-fg">${nows.every(s => s.label === now.label) ? `${e(now.label)} · ${nows.map(s => e(s.m.nama)).join(' / ')}` : nows.map(s => `${e(s.label)} · ${e(s.m.nama)}`).join(', ')}</span>` : '<span class="font-medium text-fg">Semua tahap selesai</span>'}</p>
        <p class="text-[12.5px] text-mute tabular-nums">${done} dari ${steps.length} tahap selesai</p>
      </div>
      <ol>${steps.map((s, i) => `<li class="relative flex gap-3 pb-5 last:pb-0"${s.state === 'now' ? ' aria-current="step"' : ''}>
        ${i < steps.length - 1 ? `<span class="absolute left-[13px] top-8 bottom-1 w-px ${s.state === 'done' ? 'bg-emerald-500/50' : 'bg-line'}" aria-hidden="true"></span>` : ''}
        <span class="relative grid place-items-center shrink-0 w-7 h-7 rounded-full text-[12px] font-semibold ${s.state === 'done' ? 'bg-emerald-600 text-white' : s.state === 'now' ? 'bg-accent text-white ring-4 ring-accent/15' : 'bg-raise text-mute border border-line'}">${s.state === 'done' ? svg('<path d="M20 6 9 17l-5-5"/>') : i + 1}</span>
        <div class="min-w-0 flex-1 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div class="min-w-0"><p class="text-[12px] text-mute">${e(s.label)}</p><p class="font-medium">${e(s.m.nama)}</p><p class="text-[12.5px] text-mute">${e(s.m.jabatan || '-')}</p></div>
          <div class="text-right">${kitBadge(STATE[s.state][0], { color: STATE[s.state][1] })}<p class="mt-1 text-[12px] text-mute tabular-nums">${s.at ? when(s.at) : '-'}</p></div>
        </div>
      </li>`).join('')}</ol>
    </div>`;
  };
  const stages = route(), steps = progress(stages);
  return { steps, stages: stages.length, html: lacakHTML(steps) };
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
      ${['Lacak Approval', 'Riwayat'].map((l, i) => `<button type="button" role="tab" id="psT${i}" aria-controls="psP${i}" aria-selected="${!i}" class="${TAB}">${l}${n(i)}</button>`).join('')}
    </div>
    ${[0, 1].map(i => `<div role="tabpanel" id="psP${i}" aria-labelledby="psT${i}" tabindex="0"${i ? ' hidden' : ''}></div>`).join('')}
  </div>`;
  const $ = id => el.querySelector('#' + id);
  kitTabs($('psTabs'));

  // Pratinjau: every uploaded file (group, document, name, size); Lihat Dokumen opens it in a preview popup, Unduh saves it
  const urls = new WeakMap(), urlOf = f => { if (!urls.has(f)) urls.set(f, URL.createObjectURL(f)); return urls.get(f); };
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  let files = [];
  const isPdf = f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
  const preview = f => isPdf(f) ? kitPdfFrame(urlOf(f), f.name)
    : f.rows ? `<div class="scroll-x rounded-lg border border-line bg-card"><table class="w-full text-[13px]">${f.rows.map((r, i) => `<tr class="${i ? 'border-t border-line' : 'bg-raise/60 text-mute'}">${r.map(v => `<td class="py-2 px-3${typeof v === 'number' ? ' text-right tabular-nums' : ''}">${typeof v === 'number' ? kitFmt(v) : e(v)}</td>`).join('')}</tr>`).join('')}</table></div>` // a sheet whose rows are known (sample .xlsx)
    : /^image\//.test(f.type) ? `<img src="${urlOf(f)}" alt="${e(f.name)}" class="max-w-full max-h-full mx-auto rounded-lg">`
    : `<div class="py-20 text-center"><p class="text-mute">Pratinjau tidak tersedia untuk file ${e(f.name.split('.').pop().toUpperCase())}. Unduh untuk membukanya.</p></div>`;
  const pratinjauHTML = () => !files.length ? `<div class="rounded-lg border border-dashed border-line px-4 py-12 text-center text-mute">Belum ada dokumen yang diunggah.${readonly ? '' : ' Unggah dokumen di langkah Dokumen Pendukung.'}</div>`
    : `<ul class="rounded-lg border border-line bg-card divide-y divide-line">${files.map((x, i) => `<li class="flex items-center gap-2.5 px-3 py-2.5">
        <span class="grid place-items-center shrink-0 w-8 h-8 rounded-lg bg-raise text-mute">${svg(ICO.file, 'w-4 h-4')}</span>
        <span class="min-w-0 flex-1"><span class="block truncate font-medium" title="${e(x.f.name)}">${e(x.f.name)}</span><span class="block truncate text-[12px] text-mute" title="${e(x.doc)}">${e(x.doc)} · ${size(x.f.size)}</span></span>
        ${kitViewDocBtn({ name: x.f.name, attrs: `data-show="${i}"` })}
        <a href="${urlOf(x.f)}" download="${e(x.f.name)}" class="${btn2} !px-2" aria-label="Download ${e(x.f.name)}" title="Download">${svg(ICO.down)}</a>
      </li>`).join('')}</ul>`;
  const showDoc = async ev => {
    const b = ev.target.closest('[data-show]'); if (!b) return;
    const x = files[+b.dataset.show], f = x.f, pages = f.page ? [f.page] : isPdf(f) ? await kitPdfPages(urlOf(f)) : null;
    kitPreview({ title: f.name, sub: `${x.doc} · ${size(f.size)}`, ...(pages ? { pages } : { body: preview(f) }), download: { href: urlOf(f), name: f.name } });
  };
  el.addEventListener('click', showDoc);

  const at = (i, h) => psAt(item, i, h), when = psWhen;
  // Riwayat: what each finished step did, newest on top. shortcut: lampiran names are samples (no file behind them yet)
  const LOG = { Konseptor: ['Diajukan', 'blue', 'Pengadaan diajukan untuk direview.'], Reviewer: ['Direview', 'green', 'Dokumen sudah sesuai, lanjut ke tahap berikutnya.'],
    'Persetujuan DP3': ['Disetujui', 'green', 'DP3 disetujui.'], 'Pejabat Berwenang': ['Disetujui', 'green', 'Pengadaan disetujui pejabat berwenang.'] };
  const logOf = steps => {
    const k = steps[0];
    const log = k ? [{ m: k.m, status: ['Dibuat', 'gray'], at: at(0, -2), ket: 'Pengadaan dibuat sebagai draft.', file: '' }] : [];
    steps.filter(s => s.state === 'done').forEach((s, i) => log.push({ m: s.m, status: LOG[s.role].slice(0, 2), at: s.at, ket: LOG[s.role][2], file: i ? `Catatan ${s.label}.pdf` : `${item.rks || 'RKS'}.pdf`.replace(/\//g, '-') }));
    (item.decisions || []).forEach(x => log.push(x)); // Approve / Reject by role Approver (pengadaan-page.js)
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
    const la = lacakApproval(item, team()), steps = la.steps, log = logOf(steps);
    $('psP0').innerHTML = la.html;
    $('psP1').innerHTML = riwayatHTML(log);
    [steps.length, log.length].forEach((v, i) => { $('psTabs').querySelector(`[data-pn="${i}"]`).textContent = v; });
  };
  // the Pratinjau list (Lihat Dokumen / Unduh) in another element: step Dokumen Pendukung for role Approver
  const pratinjau = target => { collect(); target.innerHTML = pratinjauHTML(); target.onclick = showDoc; };
  return { refresh, pratinjau };
}
