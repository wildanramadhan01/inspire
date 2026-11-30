/* Step 2 "Anggota" of a pengadaan: one kit table per role (Konseptor, Reviewer, Persetujuan DP3, Pejabat Berwenang)
   and a "Tambah Anggota" popup. In the popup, No. Pekerja is a search field (suggest() from detail-pekerjaan.js); picking
   a worker fills Nama … Company Code, then "Assign User Sebagai" picks the roles. A worker added again only gains roles.
   teamProyek(el, members, { onChange, roles, groups, hideEmpty }) renders into el and returns { get → [{ no, nama, …, roles: [] }], add (opens the popup) }.
   roles: the tables (default TEAM_ROLES). groups: with it, the popup picks one Group from this list instead of the role
   checkboxes, and there is no Co-Author. hideEmpty: tables shown only while they have members. */
// shortcut: sample workers (the first from the existing app); replace with the employee master data / HR lookup
const PEKERJA = [
  { no: '19053596', nama: 'Abdul Havidz Rasiono', jabatan: 'Jr Officer W&D Ramba/Bentayan', fungsi: 'Supply Chain Management', direktorat: 'Regional 1 - Sumatra', email: 'abdul.rasiono@pertamina.com', kbo: 'PHR17600', company: '2021' },
  { no: '19061122', nama: 'Wildan Ramadhan', jabatan: 'Officer Procurement', fungsi: 'Procurement', direktorat: 'Regional 3 - Jatimbalinus', email: 'mk.wildan.ramadhan@mitrakerja.pertamina.com', kbo: 'PND850000', company: '1000' },
  { no: '19072215', nama: 'Siti Rahmawati', jabatan: 'Sr Officer Contract Management', fungsi: 'Supply Chain Management', direktorat: 'Kantor Pusat', email: 'siti.rahmawati@pertamina.com', kbo: 'PND320000', company: '1000' },
  { no: '19084430', nama: 'Yohanes Ndapa', jabatan: 'Supervisor Fuel Terminal Waingapu', fungsi: 'Operation', direktorat: 'Regional 3 - Jatimbalinus', email: 'yohanes.ndapa@pertamina.com', kbo: 'PND850000', company: '1000' },
  { no: '19045518', nama: 'Indra Yudha Praditya', jabatan: 'Manager Procurement Region Jatimbalinus', fungsi: 'Procurement', direktorat: 'Regional 3 - Jatimbalinus', email: 'indra.praditya@pertamina.com', kbo: 'PND850000', company: '1000' },
  { no: '19038807', nama: 'Krisna Bayu Segara', jabatan: 'VP Procurement', fungsi: 'Procurement', direktorat: 'Kantor Pusat', email: 'krisna.segara@pertamina.com', kbo: 'PND320000', company: '1000' },
  { no: '19090311', nama: 'Muhammad Amar', jabatan: 'Analyst II Business App. Solution', fungsi: 'Procurement', direktorat: 'Kantor Pusat', email: 'mk.muhammad.maruf@pertamina.com', kbo: 'PND320000', company: '1000' },
  { no: '19090412', nama: 'Ichwan Prasetya Adrianto', jabatan: 'Analyst I Governance', fungsi: 'Procurement', direktorat: 'Kantor Pusat', email: 'ichwan.adrianto@pertamina.com', kbo: 'PND320000', company: '1000' },
  { no: '19090513', nama: 'Andrianti Pramudia Dewi', jabatan: 'Sr Analyst III BP Corporate Function & Support', fungsi: 'Finance', direktorat: 'Kantor Pusat', email: 'andrianti.dewi@pertamina.com', kbo: 'PND320000', company: '1000' },
  { no: '19090614', nama: 'Endah Rini Mayasari', jabatan: 'Sr Analyst I BP Commercial, Distribution & Shipping', fungsi: 'HSSE', direktorat: 'Kantor Pusat', email: 'endah.mayasari@pertamina.com', kbo: 'PND320000', company: '1000' },
];
// shortcut: Anggota of a sample pengadaan not saved yet: its konseptor, two staff as Reviewer, the manager as Persetujuan
// DP3 and the VP as Pejabat Berwenang (so Persetujuan › Lacak Approval has a route to show)
const sampleTeam = konseptor => {
  const staff = PEKERJA.slice(0, 4).filter(p => p.nama !== konseptor), role = (p, r) => ({ ...p, roles: [r] });
  return [...PEKERJA.filter(p => p.nama === konseptor).map(p => role(p, 'Konseptor')), role(staff[0], 'Reviewer'), role(staff[1], 'Reviewer'), role(PEKERJA[4], 'Persetujuan DP3'), role(PEKERJA[5], 'Pejabat Berwenang')];
};
const PEKERJA_LABEL = p => `${p.no} – ${p.nama}`;
const TEAM_ROLES = ['Konseptor', 'Reviewer', 'Persetujuan DP3', 'Pejabat Berwenang'];
const TEAM_FIELDS = [['nama', 'Nama'], ['jabatan', 'Jabatan'], ['fungsi', 'Fungsi'], ['direktorat', 'Direktorat'], ['email', 'Email'], ['kbo', 'KBO'], ['company', 'Company Code']];

function teamProyek(el, members = [], { onChange = () => {}, roles = TEAM_ROLES, groups = null, hideEmpty = [] } = {}) {
  const e = K.esc;
  let team = members.map(m => ({ ...m, roles: [...(m.roles || [])] }));
  const input = 'w-full h-9 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed';
  const btn1 = 'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-accent text-white font-medium hover:bg-accenthover';
  const btn2 = 'h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover';
  const svg = (d, c = 'w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c}" aria-hidden="true">${d}</svg>`;
  const trash = svg('<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>');

  // one table per role (kit table, same columns); the step header with Tambah Anggota is pengadaan-page.js's (add())
  el.innerHTML = `<div class="space-y-3">
    ${roles.map((r, i) => `<section data-table class="rounded-lg border border-line bg-card/60 p-1.5 sm:p-2" aria-labelledby="tpH${i}">
      <div class="flex items-center justify-between gap-3 px-2.5 pt-1.5 pb-2"><h3 id="tpH${i}" class="text-[14px] font-medium">${e(r)}</h3>${i || groups ? '' : `<button type="button" data-co class="${btn2} inline-flex items-center gap-1.5 shrink-0">${svg('<path d="M12 5v14M5 12h14"/>')}Tambah Co-Author</button>`}</div>
      <div class="rounded-lg bg-card border border-line scroll-x"><table data-role-table="${i}" class="w-max min-w-full text-[13px]"></table></div>
    </section>`).join('')}
  </div>`;
  const grip = svg('<circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/>', 'w-4 h-4');
  // order per role: m.pos[role]; a new member/role goes last (stable sort), then positions are renumbered
  const rowsOf = role => team.filter(m => m.roles.includes(role)).sort((a, b) => (a.pos?.[role] ?? 1e9) - (b.pos?.[role] ?? 1e9));
  const renumber = () => roles.forEach(role => rowsOf(role).forEach((m, k) => { m.pos = { ...m.pos, [role]: k }; }));
  const moveTo = (role, no, to) => {
    const rs = rowsOf(role), from = rs.findIndex(m => m.no === no);
    if (from < 0 || to < 0 || to >= rs.length || to === from) return false;
    rs.splice(to, 0, rs.splice(from, 1)[0]);
    rs.forEach((m, k) => { m.pos = { ...m.pos, [role]: k }; });
    paint(); onChange(); return true;
  };
  // Action: order handle (only with 2+ rows; drag, or ↑/↓ on the keyboard) and delete; manual order, so no column sorting
  const tables = roles.map((role, i) => kitTable(el.querySelector(`[data-role-table="${i}"]`), [['nama', 'Nama', false], ['jabatan', 'Jabatan', false], ['fungsi', 'Fungsi', false], ['direktorat', 'Direktorat', false], ['act', 'Action', false]], [], {
    numbered: true, perPage: 10, empty: `Belum ada ${role}.`,
    render: (m, k) => k === 'act'
      ? `<div class="flex items-center gap-1">${rowsOf(role).length > 1 ? `<button type="button" data-grip="${e(m.no)}" draggable="true" aria-label="Reorder ${e(m.nama)}: seret, atau tekan panah atas/bawah" title="Seret untuk mengubah urutan" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg cursor-grab active:cursor-grabbing">${grip}</button>` : ''}<button type="button" data-del="${e(m.no)}" aria-label="Delete ${e(m.nama)}" title="Delete" class="grid place-items-center w-7 h-7 rounded-lg text-red-500 hover:bg-red-500/10">${trash}</button></div>`
      : e(m[k]) + (i === 0 && k === 'nama' && m.coAuthor ? ` ${kitBadge('Co-Author', { color: 'info' })}` : ''),
  }));
  roles.forEach((role, i) => {
    const tbl = el.querySelector(`[data-role-table="${i}"]`);
    tbl.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-del]'); if (!b) return;
      const m = team.find(x => x.no === b.dataset.del);
      if (!(await kitConfirm({ tone: 'danger', title: `Hapus ${role}?`, desc: `${m.nama} dihapus dari ${role}. Peran lain miliknya tetap.`, ok: 'Delete' }))) return;
      m.roles = m.roles.filter(r => r !== role);
      if (role === 'Konseptor') delete m.coAuthor;
      team = team.filter(x => x.roles.length);
      paint(); onChange();
      kitToast(`${m.nama} dihapus dari ${role}`);
    });
    tbl.addEventListener('keydown', ev => {
      const g = ev.target.closest('[data-grip]'); if (!g || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return;
      ev.preventDefault();
      const no = g.dataset.grip, at = rowsOf(role).findIndex(m => m.no === no);
      if (moveTo(role, no, at + (ev.key === 'ArrowUp' ? -1 : 1))) tbl.querySelector(`[data-grip="${CSS.escape(no)}"]`)?.focus(); // the table re-rendered
    });
    // drag the handle onto another row: the dragged row takes that row's place (accent line shows where)
    let drag = null;
    const rowNo = tr => tr?.querySelector('[data-grip]')?.dataset.grip;
    const mark = tr => tbl.querySelectorAll('tbody tr').forEach(r => r.classList.toggle('shadow-[inset_0_2px_0_rgb(var(--accent))]', r === tr));
    tbl.addEventListener('dragstart', ev => { const g = ev.target.closest('[data-grip]'); if (!g) return; drag = g.dataset.grip; ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', drag); g.closest('tr').classList.add('opacity-50'); });
    tbl.addEventListener('dragover', ev => { const tr = ev.target.closest('tbody tr'); if (!drag || !rowNo(tr)) return; ev.preventDefault(); mark(tr); });
    tbl.addEventListener('drop', ev => { const tr = ev.target.closest('tbody tr'), to = rowNo(tr); if (!drag || !to) return; ev.preventDefault(); moveTo(role, drag, rowsOf(role).findIndex(m => m.no === to)); drag = null; });
    tbl.addEventListener('dragend', () => { drag = null; mark(null); tbl.querySelectorAll('tbody tr').forEach(r => r.classList.remove('opacity-50')); });
  });
  const paint = () => { renumber(); tables.forEach((t, i) => t.setRows(rowsOf(roles[i]))); el.querySelectorAll('[data-table]').forEach((s, i) => s.classList.toggle('hidden', hideEmpty.includes(roles[i]) && !rowsOf(roles[i]).length)); };
  paint();

  // popup form (built for this panel; an old one from the previous item is dropped)
  document.getElementById('tpDlg')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<dialog id="tpDlg" aria-labelledby="tpDlgH" class="w-[calc(100vw-24px)] max-w-[640px] max-h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
    <form method="dialog" class="flex flex-col max-h-[calc(100vh-48px)]" novalidate>
      <div class="flex items-center justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <h3 id="tpDlgH" class="text-[15px] font-medium">Tambah Anggota</h3>
        <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg">${svg('<path d="M18 6 6 18M6 6l12 12"/>', 'w-4 h-4')}</button>
      </div>
      <div class="flex-1 min-h-0 overflow-y-auto px-5 py-4 grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <div class="min-w-0 sm:col-span-2"><label for="tpNo" class="block mb-1.5 text-[12.5px] text-fg">No. Pekerja<span class="text-red-500" aria-hidden="true"> *</span></label>
          <div class="relative"><input id="tpNo" role="combobox" aria-expanded="false" aria-controls="tpList" aria-autocomplete="list" autocomplete="off" placeholder="Cari no. pekerja atau nama" class="${input} !pl-9 pr-8">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-mute pointer-events-none">${svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>')}</span>
            <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-mute pointer-events-none">${svg('<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>')}</span>
            <div id="tpList" role="listbox" class="hidden absolute z-30 left-0 right-0 top-full mt-1 max-h-64 overflow-y-auto p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]"></div></div>
          <p id="tpNoErr" class="hidden mt-1 text-[12px] text-red-500" role="alert">Pilih pekerja dari daftar.</p></div>
        ${TEAM_FIELDS.map(([k, l]) => `<div class="min-w-0"><label for="tp_${k}" class="block mb-1.5 text-[12.5px] text-fg">${l}</label><input id="tp_${k}" data-k="${k}" disabled placeholder="Terisi otomatis dari No. Pekerja" class="${input}"></div>`).join('')}
        ${groups ? `<div class="min-w-0"><span id="tpGroupL" class="block mb-1.5 text-[12.5px] text-fg">Group<span class="text-red-500" aria-hidden="true"> *</span></span><button id="tpGroup" type="button" data-placeholder="Pilih group" aria-labelledby="tpGroupL" class="ddb w-full"></button>
          <p id="tpRoleErr" class="hidden mt-1 text-[12px] text-red-500" role="alert">Pilih group.</p></div>` : ''}
        <fieldset class="sm:col-span-2 min-w-0${groups ? ' hidden' : ''}"><legend class="mb-1.5 text-[12.5px] text-fg">Assign User Sebagai<span class="text-red-500" aria-hidden="true"> *</span></legend>
          <div class="flex flex-wrap gap-x-5 gap-y-2">${roles.map(r => `<label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" class="cb" data-role value="${e(r)}">${e(r)}</label>`).join('')}</div>
          ${groups ? '' : '<p id="tpRoleErr" class="hidden mt-1 text-[12px] text-red-500" role="alert">Pilih minimal satu peran.</p>'}</fieldset>
      </div>
      <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line"><button type="button" data-close class="${btn2}">Cancel</button><button type="button" data-save class="${btn1}">Add</button></div>
    </form>
  </dialog>`);
  const dlg = document.getElementById('tpDlg'), d = kitDialog(dlg), no = dlg.querySelector('#tpNo');
  const pekerja = () => PEKERJA.find(p => PEKERJA_LABEL(p) === no.value);
  const group = groups && kitDropdown(dlg.querySelector('#tpGroup'), groups.map(g => [g, g]), { onChange: () => dlg.querySelector('#tpRoleErr').classList.add('hidden') });
  const picked = () => group ? group.get() : [...dlg.querySelectorAll('[data-role]:checked')].map(c => c.value);
  // the rest of the form follows No. Pekerja; a worker already in the team shows the roles they have
  no.addEventListener('input', () => {
    const p = pekerja(), have = p && team.find(m => m.no === p.no);
    dlg.querySelectorAll('[data-k]').forEach(x => { x.value = p ? p[x.dataset.k] : ''; });
    dlg.querySelectorAll('[data-role]').forEach(c => { c.checked = !!have?.roles.includes(c.value); });
    if (p) dlg.querySelector('#tpNoErr').classList.add('hidden');
  });
  dlg.addEventListener('change', ev => { if (ev.target.matches('[data-role]') && picked().length) dlg.querySelector('#tpRoleErr').classList.add('hidden'); });
  suggest(no, dlg.querySelector('#tpList'), PEKERJA.map(PEKERJA_LABEL), { html: o => { const p = PEKERJA.find(x => PEKERJA_LABEL(x) === o); return `<span data-t class="min-w-0"><b class="font-semibold text-fg">${e(p.no)}</b> – ${e(p.nama)}<span class="block text-[12px] text-mute">${e(p.jabatan)}</span></span>`; } });
  let co = false; // popup opened from Tambah Co-Author: no role checkboxes, the worker joins Konseptor as co-author
  const noErr = dlg.querySelector('#tpNoErr');
  dlg.querySelector('[data-save]').addEventListener('click', () => {
    const p = pekerja(), have = p && team.find(m => m.no === p.no);
    if (co) {
      noErr.textContent = !p ? 'Pilih pekerja dari daftar.' : 'Pekerja ini sudah ada di Konseptor.';
      if (!p || have?.roles.includes('Konseptor')) { noErr.classList.remove('hidden'); no.focus(); return; }
      if (have) { have.roles.push('Konseptor'); have.coAuthor = true; } else team.push({ ...p, roles: ['Konseptor'], coAuthor: true });
      paint(); onChange(); d.close();
      kitToast(`${p.nama} ditambahkan sebagai Co-Author`);
      return;
    }
    noErr.textContent = 'Pilih pekerja dari daftar.';
    const rs = group ? [...new Set([...(have?.roles || []), ...picked()])] : picked(); // a Group adds to the groups a worker already has
    dlg.querySelector('#tpNoErr').classList.toggle('hidden', !!p);
    dlg.querySelector('#tpRoleErr').classList.toggle('hidden', !!rs.length);
    if (!p) { no.focus(); return; }
    if (!picked().length) return;
    if (have) { have.roles = rs; if (!rs.includes('Konseptor')) delete have.coAuthor; } else team.push({ ...p, roles: rs });
    paint(); onChange(); d.close();
    kitToast(`${p.nama} ditambahkan ${group ? 'ke group' : 'sebagai'} ${picked().join(', ')}`);
  });
  const add = (asCo = false) => {
    co = asCo;
    dlg.querySelector('#tpDlgH').textContent = co ? 'Tambah Co-Author' : 'Tambah Anggota';
    dlg.querySelector('fieldset').classList.toggle('hidden', co || !!groups);
    dlg.querySelector('form').reset(); group?.set([]); no.dispatchEvent(new Event('input'));
    dlg.querySelectorAll('[role=alert]').forEach(x => x.classList.add('hidden'));
    d.open(); no.blur(); // showModal focuses the first field, which would open the No. Pekerja list at once
  };
  el.querySelector('[data-co]')?.addEventListener('click', () => add(true));
  return { get: () => team.map(m => ({ ...m, roles: [...m.roles] })), add: () => add() };
}
