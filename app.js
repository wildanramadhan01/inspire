/* DocGen app shell (ONE FIS style): sidebar, navbar, hide/show sidebar, theme, notifications, profile.
   Every page has <main class="lg:pl-[232px]">…</main>; load after kit/kit.js. The active menu follows the page's file name. */
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><path d="${d}"/></svg>`;
const item = (label, d, href = '#') => ({ label, href, icon: icon(d) });
// signed-in account (shortcut: fixed until login exists); used by the profile menu and as "Dibuat Oleh" on new items
// Dashboard tile links (index.html → Permintaan Pemilihan / Rancangan Kontrak): ?status=… preselects the list's status filter,
// ?from=…&to=… limits the list to the Dashboard period, shown as a chip in el that clears it. Returns inPer(iso date) for the list filter
const DASH_Q = new URLSearchParams(location.search);
function dashPeriod(el, onClear) {
  const f = DASH_Q.get('from'), t = DASH_Q.get('to');
  let on = /^\d{4}-\d{2}-\d{2}$/.test(f) && /^\d{4}-\d{2}-\d{2}$/.test(t);
  const paint = () => {
    el.classList.toggle('hidden', !on);
    el.innerHTML = on ? `<span class="inline-flex items-center gap-1.5 h-7 pl-2.5 pr-1 rounded-full border border-line bg-raise text-[12.5px] text-soft">Periode ${kitDmy(f)} – ${kitDmy(t)}<button type="button" aria-label="Hapus filter periode" title="Hapus filter periode" class="grid place-items-center w-5 h-5 rounded-full text-mute hover:bg-hover hover:text-fg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="w-3 h-3" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></span>` : '';
  };
  el.addEventListener('click', ev => { if (!ev.target.closest('button')) return; on = false; paint(); DASH_Q.delete('from'); DASH_Q.delete('to'); history.replaceState(null, '', `${location.pathname}${DASH_Q.size ? `?${DASH_Q}` : ''}`); onClear(); });
  paint();
  return iso => !on || (iso >= f && iso <= t);
}
const CURRENT_USER = { name: 'Wildan Ramadhan', email: 'mk.wildan.ramadhan@mitrakerja.pertamina.com', role: 'Admin', initials: 'WR' };
// role switch (sidebar bottom). shortcut: demo switch, nothing is gated yet; pages read <html data-role> or listen for 'rolechange'
// shortcut: demo I-Vendor identity (one vendor company) for role Vendor, until the I-Vendor login carries it
const VENDOR_USER = { nama: 'PT BINA KARYA ENERGI', no: 'R2106250034', email: 'info@binakaryaenergi.co.id', initials: 'BK' };
const ROLES = ['Konseptor', 'Pooler', 'Procurement', 'Approver', 'Vendor', 'Admin']; // Pooler: inputs PPL for an eligible PIC/KBO (SolDes fitur 10)
// Vendor (I-Vendor) only reviews contracts: Rancangan Kontrak is its one menu besides the Dashboard
const PPL_MASTER_MENU = ['Periode Input dan Perubahan PPL', 'Master Pendukung PPL', 'Kategorisasi PPL'];
const ROLE_HIDE = { Konseptor: [...PPL_MASTER_MENU, 'Approval PPL', 'Rancangan Kontrak', 'E-Meterai'], Pooler: [...PPL_MASTER_MENU, 'Rancangan Kontrak', 'E-Meterai'],
  Vendor: ['Procurement Plan List', 'Master', 'Permintaan Pemilihan Penyedia Barang & Jasa', 'E-Meterai'],
  Approver: [...PPL_MASTER_MENU, 'Daftar PPL', 'Draft PPL', 'E-Meterai'],
  Admin: ['E-Meterai'] };
const loginUser = { ...CURRENT_USER };
const applyIdentity = role => {
  const selected = role === 'Approver' && JSON.parse(sessionStorage.pplActor || 'null');
  Object.assign(CURRENT_USER, loginUser, selected || { }, { role });
};
try { if (localStorage.role === 'View') localStorage.role = 'Approver'; if (ROLES.includes(localStorage.role)) CURRENT_USER.role = localStorage.role; } catch (e) {} // View was renamed Approver
document.documentElement.dataset.role = CURRENT_USER.role.toLowerCase();
// WhatsApp help (floating button, bottom right). shortcut: no help-desk number yet, so wa.me opens WhatsApp to pick a contact;
// set it as country code + number without '+', e.g. '62812…'
const HELP_WA = '';
const MENU = [
  { label: 'Home', items: [
    item('Dashboard', 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z', 'index.html'),
  ] },
  { label: 'Procurement Plan List', items: [
    item('Daftar PPL', 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 12h6M9 16h6', 'daftar-ppl.html'),
    item('Draft PPL', 'M22 2 11 13M22 2l-7 20-4-9-9-4z', 'ppl-belum-dikirim.html'),
    item('Approval PPL', 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11', 'approval-ppl.html'),
    item('Kategorisasi PPL', 'M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5', 'kategorisasi-ppl.html'),
  ] },
  { label: 'Permintaan Pengadaan', items: [
    item('Permintaan Pemilihan Penyedia Barang & Jasa', 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M9 15l2 2 4-4', 'permintaan-pemilihan.html'),
    item('Rancangan Kontrak', 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h5', 'rancangan-kontrak.html'),
  ] },
  { label: 'Master', items: [
    item('Periode Input dan Perubahan PPL', 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01', 'periode-ppl.html'),
    item('Master Pendukung PPL', 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6', 'master-ppl.html'),
    item('Dokumen Pendukung', 'M8 2h11a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM4 6v15a1 1 0 0 0 1 1h11M11 7h5M11 11h5M11 15h3'),
    item('User', 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'),
    item('Role Access', 'M2 18v3h4l7.6-7.6A5 5 0 1 0 10.6 10.4zM16.5 7.5h.01'),
    item('Template', 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M4 9h4M4 15h4'),
    item('Lokasi', 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'),
    item('Kategori Bidang', 'M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h6'),
    item('Kategori Sub Bidang', 'M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'),
    item('Data Dropdown', 'M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5'),
    item('Data Text Label', 'M3 6h18M3 12h12M3 18h16'),
    item('Persyaratan', 'M3 17 7 5l4 12M4.5 13h5M13 15l3 3 6-7'),
    item('Document Management', 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h8M8 9h2'),
  ] },
  { label: 'E-Meterai', items: [
    item('Modul E-Meterai', 'M5 22h14M5 18h14v-3a2 2 0 0 0-2-2h-3V9a3 3 0 1 0-4 0v4H7a2 2 0 0 0-2 2z', 'e-meterai.html'),
  ] },
  { label: 'Smart Apps', items: [
    item('SMART GEP', 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z'),
    item('Docgen Buyer', 'M3 3h18v5H3zM5 8v13h14V8M10 12h4'),
  ] },
];

(() => {
  // a sub page (e.g. Buat PPL) names its menu item with <body data-menu="daftar-ppl.html" data-crumb="Buat PPL">
  const here = document.body.dataset.menu || location.pathname.split('/').pop() || 'index.html', crumb = document.body.dataset.crumb;
  const group = MENU.find(g => g.items.some(it => it.href === here));
  const page = group?.items.find(it => it.href === here);
  const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0 text-fg" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  const box = 'grid place-items-center w-7 h-7 rounded-lg border border-line bg-field text-fg hover:bg-hover';
  const pop = 'fixed z-[60] hidden rounded-lg border border-line bg-white dark:bg-raise text-fg shadow-lg max-w-[calc(100vw-16px)] p-1.5';

  // logo: a plain <img> (also works from file://); in dark mode invert + hue-rotate turns the dark text light and keeps the blue bluish
  document.body.insertAdjacentHTML('afterbegin', `<div id="scrim" class="hidden fixed inset-0 z-40 bg-black/60 lg:hidden"></div>
<aside id="side" class="fixed inset-y-0 left-0 z-50 w-[232px] flex flex-col bg-side -translate-x-full lg:translate-x-0">
  <div id="sideHead" class="flex items-center justify-between gap-2 h-12 pl-4 pr-2.5">
    <a data-hide-rail href="index.html" class="min-w-0 overflow-hidden"><img src="assets/LogoInspire.svg" alt="INSPIRE" class="h-4 w-auto dark:invert dark:hue-rotate-180"></a>
    <button id="sideToggle" type="button" aria-controls="side" class="shrink-0 grid place-items-center w-8 h-8 rounded-lg text-mute hover:bg-hover hover:text-fg"></button>
  </div>
  <div class="px-2.5 pt-1">
    <label id="sideSearch" class="w-full flex items-center gap-2.5 h-9 pl-2 pr-1.5 rounded-lg bg-field border border-line text-mute focus-within:border-line3 overflow-hidden">
      <span class="shrink-0 w-5 h-5 grid place-items-center">${icon('M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3')}</span>
      <input id="sideQ" type="search" placeholder="Cari" aria-label="Cari menu" class="w-0 flex-1 bg-transparent outline-none text-fg placeholder:text-mute">
    </label>
  </div>
  <div id="sideNav" class="flex-1 min-h-0"></div>
  <div data-hide-rail class="shrink-0 px-2.5 py-2.5 border-t border-line">
    <p class="px-1 pb-1.5 text-[11.5px] text-mute">Role</p>
    <div id="roleSwitch" role="radiogroup" aria-label="Ganti role" class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-field border border-line">${ROLES.map(r => `<button type="button" role="radio" data-role="${r}" class="h-7 rounded-md last:odd:col-span-2 text-[12px] text-mute hover:text-fg aria-checked:bg-accent aria-checked:text-white">${r}</button>`).join('')}</div>
  </div>
</aside>`);

  const waText = encodeURIComponent(`Halo, saya butuh bantuan di INSPIRE (${document.title.split(' · ')[0]}).`);
  document.body.insertAdjacentHTML('beforeend', `<a href="https://wa.me/${HELP_WA}?text=${waText}" target="_blank" rel="noopener" aria-label="Hubungi bantuan lewat WhatsApp" class="group fixed bottom-5 right-5 z-40 flex items-center h-12 px-3 rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#1ebe5b] focus-visible:outline-offset-4">
    <svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 shrink-0" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.29A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.31-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.16-3.49-8.41"/></svg>
    <span class="max-w-0 overflow-hidden whitespace-nowrap text-[13px] font-medium transition-[max-width,margin] duration-200 ease-out group-hover:max-w-[120px] group-hover:ml-2 group-focus-visible:max-w-[120px] group-focus-visible:ml-2">Butuh bantuan?</span>
  </a>`);
  document.querySelector('main').insertAdjacentHTML('afterbegin', `<header class="sticky top-0 z-30 flex items-center justify-between gap-3 h-12 px-3 sm:px-4 lg:px-5 bg-side">
  <div class="flex items-center gap-2 min-w-0">
    <button id="navToggle" type="button" aria-controls="side" class="lg:hidden grid place-items-center w-7 h-7 -ml-1 rounded-lg text-fg hover:bg-hover"></button>
    <nav aria-label="Breadcrumb" class="flex items-center gap-1.5 text-[13px] text-mute min-w-0"><span class="truncate">${K.esc(group?.label || '')}</span>${chev}${crumb ? `<a href="${K.esc(here)}" class="truncate hover:text-fg">${K.esc(page?.label || '')}</a>${chev}<span class="truncate text-fg" aria-current="page">${K.esc(crumb)}</span>` : `<span class="truncate text-fg" aria-current="page">${K.esc(page?.label || '')}</span>`}</nav>
  </div>
  <div class="flex items-center gap-2">
    <button id="duBtn" type="button" aria-haspopup="dialog" class="shrink-0 whitespace-nowrap relative inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-line bg-field text-[12.5px] text-fg hover:bg-hover">${icon('M12 3l1.9 5.8 5.8 1.9-5.8 1.9L12 18.4l-1.9-5.8-5.8-1.9 5.8-1.9zM19 3v4M21 5h-4')}<span class="hidden sm:inline">Design Update</span><span data-du-dot hidden class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-field"></span></button>
    <button id="guideBtn" type="button" aria-haspopup="dialog" class="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-line bg-field text-[12.5px] text-fg hover:bg-hover">${icon('M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z')}<span class="hidden sm:inline">User Guide</span></button>
    <button id="themeBtn" type="button" class="${box}" aria-label="Ganti tema" title="Ganti tema"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 hidden dark:block" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-14.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 block dark:hidden" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></button>
    <button id="notifBtn" type="button" class="relative ${box}" aria-label="Notifikasi">${icon('M10.27 21a2 2 0 0 0 3.46 0M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33')}<span data-dot hidden class="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-field"></span></button>
    <button id="profBtn" type="button" class="ml-0.5 grid place-items-center w-7 h-7 rounded-full bg-accent text-white text-[11px] font-semibold ring-2 ring-line hover:ring-line3" aria-label="Profil: ${K.esc(CURRENT_USER.name)}"></button>
  </div>
</header>
<div id="notifPanel" role="dialog" aria-label="Notifikasi" class="${pop} w-[340px]"></div>
<div id="profPanel" role="dialog" aria-label="Profil" class="${pop} w-[360px]">
  <div class="flex items-center gap-3 px-2.5 py-2">
    <span id="profAv" class="grid place-items-center w-9 h-9 rounded-full bg-accent text-white text-[12.5px] font-semibold shrink-0"></span>
    <span class="min-w-0"><span id="profName" class="block text-[13.5px] font-medium truncate"></span><span id="profMail" class="block text-[12px] text-mute truncate"></span><span id="profRole" class="mt-1 inline-flex">${kitBadge(CURRENT_USER.role, { color: 'info' })}</span></span>
  </div>
  <div class="my-1 h-px bg-line"></div>
  <button type="button" data-logout class="w-full flex items-center gap-2.5 h-8 px-2.5 rounded-lg text-left text-red-500 hover:bg-hover">${icon('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9')}Log Out</button>
</div>`);

  // Sidebar + menu search (same filtering as the kit's sidebar example)
  const nav = document.getElementById('sideNav'), q = document.getElementById('sideQ');
  const renderNav = () => {
    const s = q.value.trim().toLowerCase();
    const hide = ROLE_HIDE[CURRENT_USER.role] || [];
    const menu = MENU.filter(g => !hide.includes(g.label)).map(g => ({ ...g, items: g.items.filter(it => !hide.includes(it.label)) })).filter(g => g.items.length);
    const groups = s ? menu.map(g => ({ ...g, items: g.items.filter(it => it.label.toLowerCase().includes(s)) })).filter(g => g.items.length) : menu;
    kitSidebar(nav, groups, here);
    nav.querySelectorAll('nav [title]').forEach(a => {
      a.dataset.tip = a.title;
      a.setAttribute('aria-label', a.title);
      a.removeAttribute('title');
    });
    if (!groups.length) nav.innerHTML = '<p class="px-5 py-3 text-mute">Menu tidak ditemukan</p>';
  };
  const roleSw = document.getElementById('roleSwitch');
  const setRole = (r, save) => {
    applyIdentity(r); html.dataset.role = r.toLowerCase();
    roleSw.querySelectorAll('[data-role]').forEach(b => b.setAttribute('aria-checked', b.dataset.role === r));
    document.getElementById('profRole').innerHTML = kitBadge(r, { color: 'info' });
    // role Vendor is one vendor company (VENDOR_USER); the other roles are the signed-in person
    const me = r === 'Vendor' ? { name: VENDOR_USER.nama, email: VENDOR_USER.email, initials: VENDOR_USER.initials } : CURRENT_USER, pb = document.getElementById('profBtn');
    pb.textContent = document.getElementById('profAv').textContent = me.initials; pb.setAttribute('aria-label', 'Profil: ' + me.name);
    document.getElementById('profName').textContent = me.name; const pm = document.getElementById('profMail'); pm.textContent = pm.title = me.email;
    renderNav();
    if (!save) return;
    try { localStorage.role = r; } catch (e) {}
    dispatchEvent(new CustomEvent('rolechange', { detail: r }));
    kitToast(`Role diganti ke ${r}`, 'info');
  };
  roleSw.addEventListener('click', async e => {
    const role = e.target.closest('[data-role]')?.dataset.role;
    if (!role) return;
    if (role === 'Approver') {
      if (typeof PPL_APPROVERS === 'undefined') {
        sessionStorage.pickApprover = '1';
        location.href = 'approval-ppl.html';
        return;
      }
      const choice = await kitConfirm({ title: 'Pilih Approver', desc: 'Pilih pengguna untuk melihat antrean persetujuannya.', ok: 'Gunakan', cancel: 'Kembali',
        extra: { html: '<div data-users></div>', mount(d, check) {
          const host = d.querySelector('[data-users]');
          for (const level of ['Manager', 'VP/SVP']) {
            host.insertAdjacentHTML('beforeend', '<p class="mt-3 mb-1 font-medium">' + level + '</p>');
            PPL_APPROVERS.forEach(([name, job, mail, group], i) => {
              if (level === group) host.insertAdjacentHTML('beforeend', '<label class="flex gap-2 items-center py-1 cursor-pointer"><input type="radio" name="actor" value="'+i+'"><span>'+K.esc(name)+' <span class="text-mute"> · '+K.esc(job)+'</span></span></label>');
            });
          }
          host.onchange = check;
        }, valid: d => !!d.querySelector('[name=actor]:checked'), value: d => ({ index: d.querySelector('[name=actor]:checked').value }) } });
      if (!choice) return;
      const [name, job, email] = PPL_APPROVERS[choice.index];
      sessionStorage.pplActor = JSON.stringify({ name, job, email, initials: name.split(' ').map(n => n[0]).slice(0,2).join('') });
    } else if (role === CURRENT_USER.role) return;
    setRole(role, true);
    if (role === 'Approver') location.href = 'approval-ppl.html';
    else if (location.pathname.endsWith('ppl.html') || location.pathname.endsWith('ppl-belum-dikirim.html'))
      location.href = role === 'Vendor' ? 'index.html' : 'daftar-ppl.html';
  });
  if (sessionStorage.pickApprover) {
    delete sessionStorage.pickApprover;
    addEventListener('load', () => roleSw.querySelector('[data-role=Approver]').click());
  }
  q.addEventListener('input', renderNav);
  renderNav();

  // Sidebar collapse. Desktop: the button in the logo row narrows the sidebar to icons only (kit-rail) and remembers it;
  // hovering an icon shows the menu name in a popup. Below 1024px the navbar button opens the sidebar as a drawer.
  const PANEL = { // assets/icons/Panel Open.svg and Panel Close.svg from ONE FIS
    open: '<svg viewBox="0 0 16 16" fill="none" class="w-4 h-4" aria-hidden="true"><path d="M6 2V14M9.33333 6L11.3333 8L9.33333 10M3.33333 2H12.6667C13.403 2 14 2.59695 14 3.33333V12.6667C14 13.403 13.403 14 12.6667 14H3.33333C2.59695 14 2 13.403 2 12.6667V3.33333C2 2.59695 2.59695 2 3.33333 2Z" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 16 16" fill="none" class="w-4 h-4" aria-hidden="true"><path d="M6 2V14M10.6667 10L8.66667 8L10.6667 6M3.33333 2H12.6667C13.403 2 14 2.59695 14 3.33333V12.6667C14 13.403 13.403 14 12.6667 14H3.33333C2.59695 14 2 13.403 2 12.6667V3.33333C2 2.59695 2.59695 2 3.33333 2Z" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const html = document.documentElement, side = document.getElementById('side'), scrim = document.getElementById('scrim');
  const toggle = document.getElementById('navToggle'), sideToggle = document.getElementById('sideToggle');
  const lg = matchMedia('(min-width: 1024px)');
  let drawerOpen = false;
  const rail = () => lg.matches && html.classList.contains('nav-collapsed');
  const paint = () => {
    side.classList.toggle('kit-rail', rail());
    const sq = document.getElementById('sideSearch'); rail() ? sq.dataset.tip = 'Cari menu' : delete sq.dataset.tip;
    const s = rail() ? 'Lebarkan sidebar' : 'Ringkas sidebar';
    sideToggle.innerHTML = rail() ? PANEL.open : PANEL.close;
    sideToggle.setAttribute('aria-expanded', !rail()); sideToggle.setAttribute('aria-label', s); sideToggle.dataset.tip = lg.matches ? s + ' (Ctrl \\)' : 'Close menu';
    toggle.innerHTML = drawerOpen ? PANEL.close : PANEL.open;
    toggle.setAttribute('aria-expanded', drawerOpen); toggle.setAttribute('aria-label', drawerOpen ? 'Close menu' : 'Open menu');
    toggle.dataset.tip = toggle.getAttribute('aria-label');
  };
  const drawer = open => { drawerOpen = open; side.classList.toggle('-translate-x-full', !open); scrim.classList.toggle('hidden', !open); paint(); };
  const collapse = on => { html.classList.toggle('nav-collapsed', on); try { localStorage.navCollapsed = on ? '1' : '0'; } catch (e) {} tipHide(); paint(); };
  toggle.addEventListener('click', () => drawer(!drawerOpen));
  sideToggle.addEventListener('click', () => lg.matches ? collapse(!html.classList.contains('nav-collapsed')) : drawer(false));
  scrim.addEventListener('click', () => drawer(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawerOpen) drawer(false);
    if ((e.ctrlKey || e.metaKey) && e.key === '\\' && lg.matches) { e.preventDefault(); collapse(!html.classList.contains('nav-collapsed')); }
  });
  lg.addEventListener('change', () => drawer(false));
  // Hover and keyboard-focus tooltips share one popup outside the scrolling sidebar and table.
  document.body.insertAdjacentHTML('beforeend', '<div id="railTip" role="tooltip" aria-hidden="true" data-show="false" class="ui-tip"></div>');
  const tip = document.getElementById('railTip');
  const trigger = target => target?.closest?.('#side [data-tip], #navToggle[data-tip], table .kit-stk-r [data-tip], [data-tip][data-tip-title]');
  let tipAnchor = null;
  const tipHide = () => {
    tip.dataset.show = 'false';
    tip.setAttribute('aria-hidden', 'true');
    if (tipAnchor?.dataset.tipTitle) tipAnchor.removeAttribute('aria-describedby');
    tipAnchor = null;
  };
  const tipShow = a => {
    if (!a || !a.dataset.tip) return;
    if (tipAnchor && tipAnchor !== a && tipAnchor.dataset.tipTitle) tipAnchor.removeAttribute('aria-describedby');
    tipAnchor = a;
    const title = a.dataset.tipTitle;
    tip.style.width = title ? 'min(260px, calc(100vw - 16px))' : '';
    tip.textContent = a.dataset.tip;
    if (title) {
      const heading = document.createElement('strong');
      heading.className = 'block mb-1 font-medium text-fg';
      heading.textContent = title;
      tip.prepend(heading);
      a.setAttribute('aria-describedby', tip.id);
    }
    const r = a.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    const isSide = !!a.closest('#side');
    const x = isSide ? r.right + 8 : r.left + (r.width - w) / 2;
    const y = isSide ? r.top + (r.height - h) / 2 : r.top - h - 8;
    Object.assign(tip.style, {
      left: Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px',
      top: Math.max(8, Math.min(innerHeight - h - 8, y < 8 && !isSide ? r.bottom + 8 : y)) + 'px',
      transformOrigin: isSide ? 'left center' : 'center bottom',
    });
    tip.dataset.show = 'true';
    tip.setAttribute('aria-hidden', 'false');
  };
  // collapsed: the search box stays (same menu positions) as a search button; clicking it widens the sidebar and focuses it
  document.getElementById('sideSearch').addEventListener('mousedown', ev => { if (!rail()) return; ev.preventDefault(); collapse(false); setTimeout(() => q.focus(), 200); });
  document.addEventListener('pointerover', e => {
    const a = trigger(e.target);
    if (a && a !== tipAnchor && e.pointerType !== 'touch') tipShow(a);
  });
  document.addEventListener('pointerout', e => {
    if (tipAnchor && trigger(e.target) === tipAnchor && trigger(e.relatedTarget) !== tipAnchor) tipHide();
  });
  document.addEventListener('focusin', e => { const a = trigger(e.target); if (a) tipShow(a); });
  document.addEventListener('focusout', e => { if (trigger(e.target) === tipAnchor) tipHide(); });
  document.addEventListener('click', e => {
    const a = trigger(e.target);
    if (a?.dataset.tipTitle) tipShow(a);
    else tipHide();
  }, true);
  document.addEventListener('scroll', tipHide, true);
  addEventListener('resize', tipHide);
  addEventListener('keydown', e => { if (e.key === 'Escape') tipHide(); });
  addEventListener('rolechange', tipHide);
  q.addEventListener('input', tipHide);
  paint();
  const previewGo = JSON.parse(sessionStorage.duGo || 'null');
  if (previewGo?.role) localStorage.role = CURRENT_USER.role = previewGo.role;
  setRole(CURRENT_USER.role);

  // Navbar: theme, notifications, profile
  // User Guide (navbar): a popup listing the user guides; each one opens in a preview popup or downloads.
  // shortcut: the guides are fixed text here and download as .html; point `file` at the official PDF when there is one
  const mark = (c, t) => `<mark style="background-color:${c};color:${c === '#ef4444' ? '#fff' : '#000'};padding:0 4px;border-radius:4px">${t}</mark>`;
  const sec = (h, body) => `<section><h4>${h}</h4>${body}</section>`;
  const GUIDES = [
    { title: 'Panduan RKS', desc: 'Cara mengisi Rencana Kerja dan Syarat-syarat (RKS)', body: [
      sec('1. Siapkan data', '<p>Lengkapi <b>Detail Pengadaan</b> terlebih dahulu. Halaman RKS terisi otomatis dari data tersebut (nomor, judul, lokasi, jenis kontrak).</p>'),
      sec('2. Pilih template', '<p>Di step <b>RKS</b>, pilih template sesuai jenis pengadaan. Template RKS kosong bisa diunduh lewat tombol <b>Download</b>.</p>'),
      sec('3. Baca dan edit dokumen', `<p>Buka tab <b>Halaman RKS</b>, baca dari awal sampai akhir, lalu edit langsung di halaman:</p><ul><li>Bagian ${mark('#ef4444', 'merah')} <b>wajib</b> diisi.</li><li>Bagian ${mark('#fde047', 'kuning')} boleh direvisi (opsional).</li><li>Toolbar menyediakan gaya paragraf, jenis dan ukuran font, tebal/miring/garis bawah, sorotan, perataan, dan daftar.</li></ul>`),
      sec('4. Simpan dan generate', '<p>Setiap perubahan <b>tersimpan otomatis</b>. Setelah selesai, klik <b>Generate RKS/RK</b> untuk membuat dokumen final; tombol ini aktif setiap kali ada perubahan baru.</p>'),
      sec('5. Ajukan persetujuan', '<p>Lengkapi Dokumen Pendukung, lalu di step <b>Persetujuan</b> periksa tab Detail dan Pratinjau, kemudian klik <b>Submit</b>.</p>'),
    ].join('') },
    { title: 'Panduan RK', desc: 'Cara mengisi Rancangan Kontrak (RK)', body: [
      sec('1. Siapkan data', '<p>Pastikan <b>Detail Pengadaan</b> sudah lengkap. Halaman RK mengambil judul, lokasi, dan nomor pengadaan dari data tersebut.</p>'),
      sec('2. Buka Halaman RK', '<p>Di step <b>RKS</b>, buka tab <b>Halaman RK</b>. Template RK kosong bisa diunduh lewat tombol <b>Download</b> › Download Template RK.</p>'),
      sec('3. Lengkapi para pihak dan pasal', `<p>Isi identitas PIHAK PERTAMA dan PIHAK KEDUA, objek kontrak, dan nilai kontrak:</p><ul><li>Bagian ${mark('#ef4444', 'merah')} <b>wajib</b> diisi, misalnya nama penyedia dan nilai kontrak.</li><li>Bagian ${mark('#fde047', 'kuning')} boleh disesuaikan, misalnya cara pembayaran.</li></ul>`),
      sec('4. Simpan dan generate', '<p>Perubahan <b>tersimpan otomatis</b>. Klik <b>Generate RKS/RK</b> untuk membuat RK final bersama RKS.</p>'),
      sec('5. Ajukan persetujuan', '<p>Setelah RKS dan RK digenerate, lanjutkan ke Dokumen Pendukung dan <b>Persetujuan</b>, lalu klik <b>Submit</b>.</p>'),
    ].join('') },
  ];
  // the guide as a page: white paper in both themes (the same text is the downloaded file)
  const PAGE_CSS = 'font:13px/1.6 Inter,Arial,sans-serif;color:#1f2937';
  const pageHtml = g => `<article style="${PAGE_CSS}"><h1 style="font-size:18px;margin:0 0 2px">${g.title}</h1><p style="margin:0 0 16px;color:#6b7280">${g.desc}</p><div class="guide-doc">${g.body}</div></article>`;
  const fileOf = g => URL.createObjectURL(new Blob([`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>${g.title}</title><style>body{max-width:720px;margin:40px auto;padding:0 24px}.guide-doc h4{margin:16px 0 4px;font-size:14px}.guide-doc ul{margin:6px 0;padding-left:20px}.guide-doc p{margin:0}</style></head><body>${pageHtml(g)}</body></html>`], { type: 'text/html' }));
  const fname = g => g.title + '.html';
  const gb2 = 'inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap h-7 px-2.5 rounded-lg border border-line bg-field text-soft text-[12.5px] hover:bg-hover';
  const dlIco = icon('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3'), xIco = icon('M18 6 6 18M6 6l12 12');
  const dlgCls = 'w-[calc(100vw-24px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
  document.body.insertAdjacentHTML('beforeend', `<style>.guide-doc h4{margin:16px 0 4px;font-size:14px;font-weight:600}.guide-doc ul{margin:6px 0;padding-left:20px;list-style:disc}.guide-doc li+li{margin-top:4px}</style>
  <dialog id="guideDlg" aria-labelledby="guideH" class="${dlgCls} max-w-[560px]">
    <div class="flex items-center gap-3 px-5 pt-4 pb-3.5 border-b border-line">
      <div class="min-w-0 flex-1"><h3 id="guideH" class="text-[15px] font-medium">User Guide</h3><p class="mt-0.5 text-[12.5px] text-mute">Dokumen panduan penggunaan aplikasi Inspire</p></div>
      <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${xIco}</button>
    </div>
    <ul class="m-5 rounded-lg border border-line bg-card divide-y divide-line">${GUIDES.map((g, i) => `<li class="flex items-center gap-2.5 px-3 py-2.5">
      <span class="grid place-items-center shrink-0 w-8 h-8 rounded-lg bg-raise text-mute">${icon('M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4')}</span>
      <span class="min-w-0 flex-1"><span class="block truncate font-medium">${g.title}</span><span class="block truncate text-[12px] text-mute">${g.desc}</span></span>
      <button type="button" data-guide="${i}" aria-haspopup="dialog" class="${gb2}" aria-label="View ${g.title}">${icon('M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z')}<span class="hidden sm:inline">View Document</span></button>
      <button type="button" data-guide-dl="${i}" class="${gb2} !px-2" aria-label="Download ${g.title}" title="Download">${dlIco}</button>
    </li>`).join('')}</ul>
  </dialog>`);
  const guide = kitDialog(document.getElementById('guideDlg'));
  const download = g => { const a = Object.assign(document.createElement('a'), { href: fileOf(g), download: fname(g) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  document.getElementById('guideBtn').addEventListener('click', guide.open);
  document.getElementById('guideDlg').addEventListener('click', ev => {
    const v = ev.target.closest('[data-guide]'), d = ev.target.closest('[data-guide-dl]');
    if (d) download(GUIDES[+d.dataset.guideDl]);
    if (!v) return;
    const g = GUIDES[+v.dataset.guide];
    kitPreview({ title: g.title, sub: g.desc, pages: [pageHtml(g)], download: () => download(g) });
  });
  // Design Update (navbar): daily patch notes (design-updates.js) with before / after; the CTA opens the page, clicks its way to
  // the changed spot (go.open), scrolls to it and highlights it. Across pages the step list waits in sessionStorage.duGo
  const DU = typeof DESIGN_UPDATES !== 'undefined' ? DESIGN_UPDATES : [];
  const DU_KAT = { Desain: 'info', 'Mekanisme Flow': 'warning', Lainnya: 'gray' };
  const duDate = d => new Date(d + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  let duKat = 'Semua', duDay = DU[0]?.date; // the picked day (left bar) and category
  const duItem = (it, key) => `<li class="rounded-lg border border-line bg-card p-4">
      <div class="flex flex-wrap items-center gap-1.5">${kitBadge(it.kategori, { color: DU_KAT[it.kategori] || 'gray', variant: 'outline' })}<span class="text-[12px] text-mute">${K.esc(it.menu)}</span></div>
      <h4 class="mt-1.5 text-[14px] font-medium">${K.esc(it.judul)}</h4>
      <p class="mt-0.5 text-[12.5px] text-soft">${K.esc(it.ket)}</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-[12px]">${[['Sebelum', it.before], ['Sesudah', it.after]].map(([l, h], j) => `<div class="min-w-0 rounded-lg border ${j ? 'border-accent/40 bg-accent/5' : 'border-line bg-raise/40'} p-3"><p class="mb-2 text-[11px] font-semibold uppercase tracking-wide ${j ? 'text-accent' : 'text-mute'}">${l}</p>${h}</div>`).join('')}</div>
      ${it.go ? `<div class="mt-3 flex justify-end"><button type="button" data-du-go="${key}" class="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap h-7 px-2.5 rounded-lg border border-accent bg-accent text-white text-[12.5px] font-medium hover:bg-accenthover">Lihat perubahan${icon('M5 12h14M12 5l7 7-7 7')}</button></div>` : ''}
    </li>`;
  document.body.insertAdjacentHTML('beforeend', `<style>.du-hl{outline:2px solid rgb(var(--accent));outline-offset:3px;animation:duPulse 1.1s ease-out 3}@keyframes duPulse{0%{box-shadow:0 0 0 0 rgb(var(--accent)/.45)}100%{box-shadow:0 0 0 14px rgb(var(--accent)/0)}}@media (prefers-reduced-motion:reduce){.du-hl{animation:none}}</style>
  <dialog id="duDlg" aria-labelledby="duH" class="${dlgCls} max-w-[1100px] h-[calc(100vh-48px)]">
    <div class="flex flex-col h-full">
      <div class="flex items-center gap-3 px-5 pt-4 pb-3.5 border-b border-line">
        <div class="min-w-0 flex-1"><h3 id="duH" class="text-[15px] font-medium">Design Update</h3><p class="mt-0.5 text-[12.5px] text-mute">Catatan perubahan desain, alur, dan lainnya per hari</p></div>
        <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${xIco}</button>
      </div>
      <div class="flex flex-col sm:flex-row flex-1 min-h-0">
        <!-- left bar: one button per day (newest first); the picked day's changes show on the right -->
        <nav id="duDays" aria-label="Tanggal update" class="flex sm:flex-col gap-1 shrink-0 sm:w-[176px] p-3 border-b sm:border-b-0 sm:border-r border-line bg-raise/40 overflow-x-auto sm:overflow-y-auto"></nav>
        <div class="flex flex-col flex-1 min-w-0 min-h-0">
          <div role="group" aria-label="Filter kategori" class="flex flex-wrap gap-1.5 px-5 pt-3">${['Semua', ...Object.keys(DU_KAT)].map(k => `<button type="button" data-du-kat="${k}" aria-pressed="${k === 'Semua'}" class="h-7 px-3 rounded-full border border-line text-[12.5px] text-soft hover:bg-hover aria-pressed:bg-accent aria-pressed:border-accent aria-pressed:text-white">${k}</button>`).join('')}</div>
          <div id="duList" class="flex-1 min-h-0 overflow-y-auto px-5 pb-5"></div>
        </div>
      </div>
    </div>
  </dialog>`);
  const duList = document.getElementById('duList'), duDays = document.getElementById('duDays'), duDot = document.querySelector('[data-du-dot]');
  const duOf = d => d.items.map((it, ii) => [it, `${DU.indexOf(d)}-${ii}`]).filter(([it]) => duKat === 'Semua' || it.kategori === duKat);
  const duRender = () => {
    duDays.innerHTML = DU.map(d => `<button type="button" data-du-day="${d.date}" aria-current="${d.date === duDay}" class="shrink-0 w-full text-left px-3 py-2 rounded-lg text-[12.5px] text-soft hover:bg-hover aria-[current=true]:bg-accent/10 aria-[current=true]:text-accent">
        <span class="block font-medium whitespace-nowrap">${duDate(d.date)}</span><span class="block text-[11.5px] text-mute whitespace-nowrap">${duOf(d).length} perubahan</span></button>`).join('');
    const d = DU.find(x => x.date === duDay), list = d ? duOf(d) : [];
    duList.innerHTML = `<h3 class="sticky top-0 z-10 py-2.5 bg-card text-[12.5px] font-semibold text-fg">${d ? duDate(d.date) : ''} <span class="font-normal text-mute">· ${list.length} perubahan</span></h3>`
      + (list.length ? `<ul class="space-y-3">${list.map(([it, key]) => duItem(it, key)).join('')}</ul>` : '<p class="py-12 text-center text-mute">Belum ada perubahan untuk kategori ini di tanggal ini.</p>');
  };
  duDot.hidden = !(DU[0] && DU[0].date > (localStorage.duSeen || '')); // a red dot until the newest day was seen
  const du = kitDialog(document.getElementById('duDlg'));
  document.getElementById('duBtn').addEventListener('click', () => {
    duRender(); du.open(); duList.scrollTop = 0;
    if (DU[0]) { try { localStorage.duSeen = DU[0].date; } catch (e) {} duDot.hidden = true; }
  });
  // a step or target: a selector, or { sel, has } = the first match whose text contains has; waits until it is visible (max 3 s)
  const duFind = s => typeof s === 'string' ? document.querySelector(s) : [...document.querySelectorAll(s.sel)].find(el => el.textContent.includes(s.has)) || null;
  const duWait = s => new Promise(res => { const t0 = Date.now(); const tick = () => { const el = duFind(s); if (el && el.getClientRects().length) return res(el); if (Date.now() - t0 > 3000) return res(null); setTimeout(tick, 100); }; tick(); });
  const duRun = async go => {
    if (go.role && go.role !== CURRENT_USER.role) { setRole(go.role, true); await new Promise(r => setTimeout(r, 300)); }
    for (const s of go.open || []) { const el = await duWait(s); if (!el) break; el.click(); await new Promise(r => setTimeout(r, 300)); }
    if (!go.target) return;
    const t = await duWait(go.target);
    if (!t) return kitToast('Lokasi perubahan tidak ditemukan', 'error');
    t.scrollIntoView({ block: 'center', behavior: 'smooth' });
    t.classList.remove('du-hl'); void t.offsetWidth; t.classList.add('du-hl');
    setTimeout(() => t.classList.remove('du-hl'), 3400);
  };
  document.getElementById('duDlg').addEventListener('click', ev => {
    const k = ev.target.closest('[data-du-kat]'), g = ev.target.closest('[data-du-go]'), day = ev.target.closest('[data-du-day]');
    if (day) { duDay = day.dataset.duDay; duRender(); duList.scrollTop = 0; }
    if (k) { duKat = k.dataset.duKat; document.querySelectorAll('[data-du-kat]').forEach(b => b.setAttribute('aria-pressed', b === k)); duRender(); duList.scrollTop = 0; }
    if (!g) return;
    const [di, ii] = g.dataset.duGo.split('-').map(Number), go = DU[di].items[ii].go;
    du.close();
    if (go.role === 'Approver') {
      const cancel = go.href.includes('26000138');
      sessionStorage.pplActor = JSON.stringify(cancel ?
        {name:'Dedi Sugiri',job:'Manager Security',email:'dedi.sugiri@pertamina.com',initials:'DS'} :
        {name:'Krisna Bayu Segara',job:'VP Procurement',email:'krisna.segara@pertamina.com',initials:'KB'});
    }
    if (go.href && (go.role !== CURRENT_USER.role || go.role === 'Approver' || !location.pathname.endsWith('/' + go.href))) { sessionStorage.duGo = JSON.stringify(go); location.href = go.href; return; }
    duRun(go);
  });
  try { const go = sessionStorage.duGo && JSON.parse(sessionStorage.duGo); if (go) { delete sessionStorage.duGo; addEventListener('load', () => setTimeout(() => duRun(go), 200)); } } catch (e) {}
  document.getElementById('themeBtn').addEventListener('click', () => kitTheme(html.classList.contains('dark') ? 'light' : 'dark'));
  // Notifications: approval updates by others on the user's PPL, and PPL assigned to the user (approver, PIC). A click opens
  // the PPL's Lihat Detail on its page (?ppc=). Read state lasts for the session. shortcut: fixed list matching the sample
  // PPL in daftar-ppl.js; replace with the notification API
  const read = new Set(JSON.parse(sessionStorage.notifRead || '[]'));
  const patches = JSON.parse(sessionStorage.pplPatch || '{}');
  const assigned = new Map(JSON.parse(sessionStorage.pplNew || '[]').map(r => [r.ppc, r]));
  Object.entries(patches).forEach(([ppc, patch]) => assigned.set(ppc, { ...assigned.get(ppc), ...patch, ppc }));
  const extraNotifications = () => [...assigned.values()].filter(r => !r.deleted &&
    (r.form?.picExtra ?? r.picExtra ?? '').split(/[;,]/).map(n => n.trim()).includes(CURRENT_USER.name))
    .map(r => {
      const last = r.events?.at(-1), change = r.changes?.at(-1);
      const at = last?.at || change?.at || r.waktu || '';
      const status = r.status || 'Draft';
      return ['extra-'+r.ppc+'-'+status+'-'+at, 'PPL '+r.ppc+' · '+(r.judul || 'PPL')+' berstatus '+status+'. Anda ditunjuk sebagai PIC Tambahan.',
        at.replace('T', ', '), 'PIC Tambahan', 'daftar-ppl.html?ppc='+r.ppc];
    });
  const userNotifications = () => [
    ...extraNotifications(),
    ['n6', 'PPL 26000103 telah direvisi. Anda menerima pemberitahuan sebagai PIC Tambahan.', '23/11/2026, 16:05', 'PIC Tambahan', 'daftar-ppl.html?ppc=26000103'],
    ['n5', 'Siti Rahmawati menunjuk Anda sebagai PIC Penanggung Jawab PPL 26000102 · Jasa Pengamanan Fisik Kantor Pusat 2027', '23/11/2026, 14:40', 'Ditugaskan ke Anda', 'ppl-belum-dikirim.html?ppc=26000102'],
    ['n4', 'Irwan E Hutagalung mengembalikan PPL 26000104 · Pengadaan APD dan Peralatan HSSE RU II untuk direvisi. Periksa alasannya lalu perbaiki.', '22/11/2026, 18:22', 'Update approval', 'daftar-ppl.html?ppc=26000104'],
    ['n3', 'Yohanes Ndapa mengirim PPL 26000106 untuk Anda setujui · Jasa Pemanduan dan Penundaan Kapal', '19/11/2026, 15:30', 'Ditugaskan ke Anda', 'approval-ppl.html?ppc=26000106'],
    ['n2', 'Pandu Setiadi menolak PPL 26000107 · Pengadaan Fender dan Perlengkapan Dermaga', '19/11/2026, 13:15', 'Update approval', 'daftar-ppl.html?ppc=26000107'],
    ['n1', 'Dedi Sugiri menyetujui PPL 26000110 · Pengadaan CCTV dan Access Control', '17/11/2026, 12:20', 'Update approval', 'daftar-ppl.html?ppc=26000110'],
    ].filter(([id]) => CURRENT_USER.role !== 'Vendor' && (CURRENT_USER.role === 'Approver' ? id === 'n3' && CURRENT_USER.name === 'Hendra Gunawan' : id !== 'n3'))
    .map(([id, text, time, source, href]) => ({ id, text, time, source, href, unread: !read.has(id) && (id.startsWith('extra-') || id >= 'n3') }));
  const NOTIF = userNotifications();
  const saveRead = () => { NOTIF.filter(x => !x.unread).forEach(x => read.add(x.id)); sessionStorage.notifRead = JSON.stringify([...read]); };
  const notifications = kitNotif(document.getElementById('notifBtn'), document.getElementById('notifPanel'), NOTIF, { onOpenItem: x => { saveRead(); location.href = x.href; } });
  addEventListener('rolechange', () => { NOTIF.splice(0, NOTIF.length, ...userNotifications()); notifications.refresh(); });
  document.getElementById('notifPanel').addEventListener('click', e => { if (e.target.closest('[data-all]')) saveRead(); });
  const profPanel = document.getElementById('profPanel'), prof = kitPopover(document.getElementById('profBtn'), profPanel);
  profPanel.querySelector('[data-logout]').addEventListener('click', async () => {
    prof.close();
    if (await kitConfirm({ tone: 'warning', title: 'Keluar dari aplikasi?', desc: 'Anda perlu masuk lagi untuk membuka DocGen.', ok: 'Log Out' })) { dispatchEvent(new Event('kit:leave')); location.href = 'login.html'; } // kit:leave: a page with unsaved changes skips its own prompt, Log Out already asked
  });
})();

// Scroll reveal (styles in app.css): a <section> in main that starts below the screen fades up once when it scrolls in.
// Sections already on screen when they appear are left alone (the page-in animation covers them), so re-rendered
// content does not flicker. New sections from later renders are picked up by the MutationObserver.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const main = document.querySelector('main');
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    io.unobserve(en.target);
  }), { rootMargin: '0px 0px -40px 0px' });
  const watch = el => {
    if (el.dataset.rv || el.parentElement.closest('.rv')) return; // once, and not inside a section that reveals itself
    el.dataset.rv = '1';
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('rv');
    io.observe(el);
  };
  const scan = n => { if (n.nodeType !== 1) return; if (n.matches('section')) watch(n); n.querySelectorAll('section').forEach(watch); };
  scan(main);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(main, { childList: true, subtree: true });
})();
