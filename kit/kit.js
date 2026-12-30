/* ONE FIS kit: small components in plain JS + Tailwind classes. No data inside; pass your own. Needs tailwind.config.js before the Tailwind script runs. */
const K = {
  $: (s, r = document) => r.querySelector(s),
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
};
const KIT_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const KIT_BTN = {
  primary: 'h-9 px-4 rounded-lg bg-accent text-white font-medium hover:bg-accenthover disabled:opacity-40 disabled:pointer-events-none',
  secondary: 'h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover disabled:opacity-40 disabled:pointer-events-none',
  ghost: 'h-6 px-2.5 rounded-lg text-soft hover:bg-fg/10',
  danger: 'h-9 px-4 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700',
};
// Badge colours per variant: soft = tinted ("Default", the status badge style), solid = filled ("Secondary"), text = Outline text colour, dot = status dot.
const KIT_BADGE_COLOR = {
  gray: { solid: 'bg-fg text-bg', soft: 'bg-zinc-500/15 text-soft', text: 'text-fg', dot: 'bg-zinc-400' },
  blue: { solid: 'bg-accent text-white', soft: 'bg-accent/15 text-accent', text: 'text-accent', dot: 'bg-accent' },
  red: { solid: 'bg-red-600 text-white', soft: 'bg-red-500/15 text-red-700 dark:text-red-300', text: 'text-red-600 dark:text-red-400', dot: 'bg-red-500' },
  yellow: { solid: 'bg-amber-500 text-white', soft: 'bg-amber-400/25 text-amber-700 dark:text-amber-300', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
  green: { solid: 'bg-emerald-600 text-white', soft: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
  purple: { solid: 'bg-violet-600 text-white', soft: 'bg-violet-500/15 text-violet-700 dark:text-violet-300', text: 'text-violet-600 dark:text-violet-400', dot: 'bg-violet-500' },
  pink: { solid: 'bg-pink-600 text-white', soft: 'bg-pink-500/15 text-pink-700 dark:text-pink-300', text: 'text-pink-600 dark:text-pink-400', dot: 'bg-pink-500' },
  orange: { solid: 'bg-orange-600 text-white', soft: 'bg-orange-500/15 text-orange-700 dark:text-orange-300', text: 'text-orange-600 dark:text-orange-400', dot: 'bg-orange-500' },
};
// top of a menu/popup h px tall under the control rect r: below it, or above it when it would be cut off at the bottom of
// the screen and there is more room above (dropdowns, tag select, calendar)
// Mandatory fields (red *): false = the prototype lets every form save or submit with them empty; the * stays as a marker.
// Format checks (email, dates, TKDN ≤ 100%) still run on values that are filled. Set true to enforce them again.
const KIT_ENFORCE_REQUIRED = false;
const kitTop = (r, h, gap = 4) => Math.max(8, innerHeight - r.bottom - gap - 8 >= h || innerHeight - r.bottom >= r.top ? r.bottom + gap : r.top - h - gap);
const KIT_STATUS_COLOR = { success: 'green', warning: 'yellow', danger: 'red', info: 'blue', neutral: 'gray' }; // DESIGN.md §1 status → colour
const KIT_BADGE = Object.fromEntries(Object.entries(KIT_STATUS_COLOR).map(([k, c]) => [k, KIT_BADGE_COLOR[c].soft])); // kept for older code
// Badge: variant 'default' (soft) | 'secondary' (solid) | 'outline'; color = a KIT_BADGE_COLOR key or a status (success, warning, danger, info, neutral);
// shape 'rounded' | 'square'; size 'sm' (20px, tables) | 'md' (24px); dot adds a status dot. Returns an HTML string.
function kitBadge(text, { variant = 'default', color = 'gray', shape = 'rounded', size = 'sm', dot = false } = {}) {
  const c = KIT_BADGE_COLOR[KIT_STATUS_COLOR[color] || color] || KIT_BADGE_COLOR.gray;
  const look = variant === 'secondary' ? c.solid : variant === 'outline' ? `border border-line2 bg-transparent ${c.text}` : c.soft;
  const dim = size === 'md' ? 'h-6 px-2.5 text-[13px]' : 'h-5 px-2 text-[12px]';
  const d = dot ? `<span class="w-1.5 h-1.5 rounded-full ${variant === 'secondary' ? 'bg-current opacity-80' : c.dot}" aria-hidden="true"></span>` : '';
  return `<span class="inline-flex items-center gap-1.5 ${dim} ${shape === 'square' ? 'rounded-md' : 'rounded-full'} font-medium whitespace-nowrap ${look}">${d}${K.esc(text)}</span>`;
}

// Sidebar menu: groups = [{ label, open, items: [{ label, href, icon, badge, children: [{ label, href, badge }] }] }].
// The item whose href === active gets the brand highlight; a parent with the active child opens by itself.
// collapsible = group labels fold their items. Add class "kit-rail" on the <aside> for the icon-only mode (kit.css).
const KIT_CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0 transition-transform" data-chev aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
function kitSidebar(el, groups, active, { collapsible = false } = {}) {
  const badge = n => n ? `<span data-label class="grid place-items-center min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-medium tabular-nums">${K.esc(n)}</span>` : '';
  const link = (it, sub) => `<a href="${K.esc(it.href)}" title="${K.esc(it.label)}" ${it.href === active ? 'aria-current="page"' : ''} class="flex items-center gap-2.5 h-7 ${sub ? 'pl-[34px]' : 'pl-2.5'} pr-2.5 rounded-lg text-soft hover:bg-hover hover:text-fg aria-[current=page]:bg-accent aria-[current=page]:text-white aria-[current=page]:hover:bg-accenthover">${sub ? '' : it.icon || ''}<span data-label class="flex-1 truncate">${K.esc(it.label)}</span>${badge(it.badge)}</a>`;
  const item = it => {
    if (!it.children) return link(it);
    const open = it.open || it.children.some(c => c.href === active);
    const has = it.children.some(c => c.href === active); // in rail mode the parent stands in for its hidden active child
    return `<div><button type="button" data-parent ${has ? 'data-active-parent' : ''} aria-expanded="${open}" title="${K.esc(it.label)}" class="w-full flex items-center gap-2.5 h-7 px-2.5 rounded-lg text-soft hover:bg-hover hover:text-fg">${it.icon || ''}<span data-label class="flex-1 truncate text-left">${K.esc(it.label)}</span>${badge(it.badge)}<span data-label class="contents">${KIT_CHEV}</span></button>
      <div data-sub class="mt-0.5 space-y-0.5" ${open ? '' : 'hidden'}>${it.children.map(c => link(c, true)).join('')}</div></div>`;
  };
  el.innerHTML = `<nav aria-label="Menu utama" class="h-full overflow-y-auto p-2.5 text-[13px]">${groups.map(g => {
    const open = g.open !== false || g.items.some(it => it.href === active || it.children?.some(c => c.href === active));
    const head = collapsible
      ? `<button type="button" data-group aria-expanded="${open}" class="w-full flex items-center justify-between gap-2 px-2.5 pt-3 pb-1.5 text-[11.5px] text-mute hover:text-fg"><span data-glabel>${K.esc(g.label)}</span><span data-glabel class="contents">${KIT_CHEV}</span></button>`
      : `<p data-glabel class="px-2.5 pt-3 pb-1.5 text-[11.5px] text-mute">${K.esc(g.label)}</p>`;
    return `<div data-g>${head}<div data-gitems class="space-y-0.5" ${collapsible && !open ? 'hidden' : ''}>${g.items.map(item).join('')}</div></div>`;
  }).join('')}</nav>`;
  el.querySelectorAll('[aria-expanded=true] [data-chev]').forEach(c => c.classList.add('rotate-90'));
  if (el.dataset.kitSide) return;
  el.dataset.kitSide = '1'; // one listener per container, re-renders keep it
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-parent],[data-group]'); if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    b.querySelector('[data-chev]')?.classList.toggle('rotate-90', open);
    b.nextElementSibling.hidden = !open;
  });
}
// Popover: btn toggles panel (a "hidden fixed z-[60]" element) right under it; closes on outside click, Esc, resize or page scroll. Only one is open at a time.
function kitPopover(btn, panel, { align = 'right', onOpen = () => {} } = {}) {
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  panel.classList.add('kit-pop'); panel.dataset.origin = align;
  const isOpen = () => !panel.classList.contains('hidden');
  const close = () => { if (!isOpen()) return; panel.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); };
  const open = () => {
    document.dispatchEvent(new CustomEvent('kit:popover', { detail: panel }));
    panel.classList.remove('hidden');
    const r = btn.getBoundingClientRect(), w = panel.offsetWidth;
    Object.assign(panel.style, { top: r.bottom + 6 + 'px', left: Math.max(8, Math.min(align === 'right' ? r.right - w : r.left, innerWidth - w - 8)) + 'px' });
    btn.setAttribute('aria-expanded', 'true');
    onOpen();
  };
  btn.addEventListener('click', e => { e.stopPropagation(); isOpen() ? close() : open(); });
  document.addEventListener('click', e => { if (!panel.contains(e.target)) close(); });
  document.addEventListener('kit:popover', e => { if (e.detail !== panel) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { close(); btn.focus(); } });
  addEventListener('resize', close);
  addEventListener('scroll', e => { if (!panel.contains(e.target)) close(); }, true);
  return { open, close };
}
// Dropdown menu: opts = [[value, label]]; multi = checkbox list; onChange(values). Returns { get, set }.
function kitDropdown(btn, opts, { multi = false, search = false, selected = [], onChange = () => {} } = {}) {
  let sel = [...selected];
  btn.classList.add('ddb');
  btn.setAttribute('aria-haspopup', 'listbox');
  const label = () => (sel.length ? (multi ? `${sel.length} dipilih` : opts.find(o => o[0] === sel[0])?.[1]) : btn.dataset.placeholder || 'Pilih');
  const paint = () => { btn.title = sel.length && !multi ? label() : ''; btn.innerHTML = `<span class="truncate ${sel.length ? 'text-fg' : 'text-mute'}"${sel.length ? '' : ' data-ph'}>${K.esc(label())}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0 text-mute" aria-hidden="true"><path d="m7 15 5 5 5-5M7 9l5-5 5 5"/></svg>`; };
  const menu = document.createElement('div');
  menu.setAttribute('role', 'listbox');
  if (multi) menu.setAttribute('aria-multiselectable', 'true');
  menu.className = 'kit-menu hidden fixed z-50 min-w-[180px] max-h-64 overflow-y-auto p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]';
  const items = () => { menu.innerHTML = opts.map(([v, l], i) => { const on = sel.includes(v); return `<button type="button" role="option" aria-selected="${on}" data-i="${i}" title="${K.esc(l)}" class="w-full flex items-center gap-2 h-7 px-2 rounded-lg text-left hover:bg-hover ${on && !multi ? 'text-accent font-medium' : 'text-soft hover:text-fg'}">${multi ? `<span class="grid place-items-center shrink-0 w-3.5 h-3.5 rounded-[4px] border ${on ? 'bg-accent border-accent text-white' : 'border-line2'}">${on ? KIT_CHECK.replace('w-3.5 h-3.5', 'w-2.5 h-2.5') : ''}</span>` : ''}<span class="truncate">${K.esc(l)}</span></button>`; }).join(''); };
  if (search) {
    const input = document.createElement('input');
    input.type = 'search'; input.placeholder = 'Cari nama atau email';
    input.className = 'w-full rounded-lg border border-line bg-field px-2 h-8 mb-1';
    input.oninput = () => menu.querySelectorAll('[data-i]').forEach(b => {
      b.classList.toggle('!hidden', !b.title.toLowerCase().includes(input.value.trim().toLowerCase()));
    });
    menu.addEventListener('input', e => e.stopPropagation());
    menu.searchInput = input;
  }
  paint(); items();
  (btn.closest('dialog') || document.body).appendChild(menu); // inside a modal the menu must live in the dialog (top layer)
  const close = () => { menu.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); };
  const isOpen = () => !menu.classList.contains('hidden');
  const focusOpt = i => { const o = menu.querySelectorAll('[data-i]'); o[Math.max(0, Math.min(i, o.length - 1))]?.focus(); };
  // keyboard (APG listbox): arrows open and move, Home/End, Escape closes without closing the popup around it, Tab leaves
  btn.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) { e.preventDefault(); close(); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !isOpen()) { e.preventDefault(); btn.click(); }
  });
  menu.addEventListener('keydown', e => {
    const o = [...menu.querySelectorAll('[data-i]')], i = o.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); focusOpt(i + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); focusOpt(e.key === 'Home' ? 0 : o.length - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); btn.focus(); }
    else if (e.key === 'Tab') { close(); btn.focus(); }
  });
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (!menu.classList.contains('hidden')) { close(); return; }
    const r = btn.getBoundingClientRect();
    // the menu is as wide as the dropdown (at least 180px); longer options end in "…" and show in full on hover (title)
    Object.assign(menu.style, { width: Math.min(Math.max(r.width, 180), innerWidth - 16) + 'px' });
    document.dispatchEvent(new CustomEvent('kit:popover', { detail: menu }));
    menu.classList.remove('hidden');
    if (search) { menu.searchInput.value = ''; items(); menu.prepend(menu.searchInput); }
    const top = kitTop(r, menu.offsetHeight), left = Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8)); // up near the bottom of the screen; on screen for long options
    Object.assign(menu.style, { top: top + 'px', left: left + 'px' });
    // a transformed ancestor makes position:fixed relative to it (not the screen): move the menu by the difference so it still lands under the button
    const m = menu.getBoundingClientRect();
    if (Math.abs(m.top - top) > 1 || Math.abs(m.left - left) > 1) Object.assign(menu.style, { top: top + (top - m.top) + 'px', left: left + (left - m.left) + 'px' });
    btn.setAttribute('aria-expanded', 'true');
    if (search) menu.searchInput.focus(); else focusOpt(Math.max(0, opts.findIndex(o => o[0] === sel[0])));
  });
  menu.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('[data-i]'); if (!b) return;
    const v = opts[+b.dataset.i][0];
    if (multi) sel = sel.includes(v) ? sel.filter(x => x !== v) : [...sel, v];
    else { sel = [v]; close(); btn.focus(); }
    items(); paint(); onChange(sel);
    if (search) { menu.prepend(menu.searchInput); menu.searchInput.oninput(); menu.searchInput.focus(); }
    else if (multi) focusOpt(+b.dataset.i); // the list re-renders: keep focus on the same option
  });
  document.addEventListener('click', close);
  document.addEventListener('kit:popover', e => { if (e.detail !== menu) close(); });
  addEventListener('scroll', e => { if (!menu.contains(e.target)) close(); }, true);
  // options(list): new options (dependent dropdowns); a chosen value that is no longer offered is dropped
  return { get: () => sel, set: v => { sel = [...v]; items(); paint(); }, options: o => { opts = o; sel = sel.filter(v => o.some(x => x[0] === v)); items(); paint(); } };
}
// Toast: bottom centre, hides after 2.2s. type = 'success' | 'error' | 'info'
function kitToast(msg, type = 'success') {
  const t = document.createElement('div');
  const icon = type === 'error' ? 'bg-red-500' : type === 'info' ? 'bg-accent' : 'bg-emerald-500';
  t.setAttribute('role', 'status');
  t.className = 'fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-strong text-onstrong text-[13px] shadow-lg kit-toast';
  const hide = () => { t.classList.add('is-out'); setTimeout(() => t.remove(), 250); };
  // next tick: a form method=dialog closes its popup right after submit; an open popup (top layer) would hide a toast placed in body
  setTimeout(() => {
    (document.querySelector('dialog[open]') || document.body).appendChild(t);
    // the live region is in the page before its text, so screen readers announce it
    requestAnimationFrame(() => {
      t.innerHTML = `<span class="w-2 h-2 rounded-full ${icon}" aria-hidden="true"></span>${K.esc(msg)}`;
      // an error stays until closed (WCAG 2.2.1), others hide after 2.2s
      if (type === 'error') { t.classList.add('pr-2'); t.insertAdjacentHTML('beforeend', `<button type="button" aria-label="Tutup pesan" class="grid place-items-center w-7 h-7 rounded-lg text-onstrong/70 hover:bg-onstrong/10 hover:text-onstrong">${KIT_X}</button>`); t.lastChild.addEventListener('click', hide); }
      else setTimeout(hide, 2200);
    });
  });
}
// Download: saves blob as name, then a toast-style card at the bottom centre (file type tile, name, type · size,
// Unduh lagi, Close). Hides after 5s; hovering keeps it open. Returns nothing.
function kitDownload(blob, name) {
  const url = URL.createObjectURL(blob), save = () => Object.assign(document.createElement('a'), { href: url, download: name }).click();
  save();
  const ext = (name.split('.').pop() || 'file').toUpperCase().slice(0, 4);
  const tile = { CSV: 'bg-emerald-600', XLSX: 'bg-emerald-600', XLS: 'bg-emerald-600', PDF: 'bg-red-600', DOCX: 'bg-blue-600', DOC: 'bg-blue-600' }[ext] || 'bg-accent';
  const size = blob.size < 1024 ? `${blob.size} B` : blob.size < 1048576 ? `${(blob.size / 1024).toFixed(1).replace('.', ',')} KB` : `${(blob.size / 1048576).toFixed(1).replace('.', ',')} MB`;
  const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4" aria-hidden="true">${d}</svg>`;
  const btn = 'grid place-items-center w-7 h-7 rounded-lg text-onstrong/70 hover:bg-onstrong/10 hover:text-onstrong';
  const t = document.createElement('div');
  t.setAttribute('role', 'status');
  t.className = 'fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 w-[min(380px,calc(100vw-24px))] pl-3 pr-2 py-2.5 rounded-lg bg-strong text-onstrong text-[13px] shadow-lg kit-toast';
  t.innerHTML = `<span class="relative grid place-items-center shrink-0 w-9 h-9 rounded-lg bg-onstrong/10" aria-hidden="true">${ico('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4"/>')}<span class="absolute -bottom-1 -right-1.5 px-1 rounded ${tile} text-white text-[9px] font-semibold leading-[14px]">${K.esc(ext)}</span></span>
    <span class="min-w-0 flex-1"><span class="block font-medium truncate" title="${K.esc(name)}">${K.esc(name)}</span><span class="block text-[12px] text-onstrong/60 truncate">${K.esc(ext)} · ${size} · Tersimpan di Unduhan</span></span>
    <button type="button" data-again aria-label="Unduh lagi" title="Unduh lagi" class="${btn}">${ico('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>')}</button>
    <button type="button" data-x aria-label="Close" title="Close" class="${btn}">${ico('<path d="M18 6 6 18M6 6l12 12"/>')}</button>`;
  let timer;
  const close = () => { clearTimeout(timer); t.classList.add('is-out'); setTimeout(() => { t.remove(); URL.revokeObjectURL(url); }, 250); };
  const wait = () => { clearTimeout(timer); timer = setTimeout(close, 5000); };
  t.querySelector('[data-again]').addEventListener('click', save);
  t.querySelector('[data-x]').addEventListener('click', close);
  t.addEventListener('mouseenter', () => clearTimeout(timer));
  t.addEventListener('mouseleave', wait);
  t.addEventListener('focusin', () => clearTimeout(timer));
  t.addEventListener('focusout', e => { if (!t.contains(e.relatedTarget)) wait(); });
  document.querySelectorAll('[data-kit-dl]').forEach(x => x.remove()); // one card at a time
  t.dataset.kitDl = '';
  (document.querySelector('dialog[open]') || document.body).appendChild(t);
  wait();
}
// Step bar: labels = ['Langkah 1', …]; current = 1-based step
function kitSteps(el, labels, current) {
  el.innerHTML = labels.map((l, i) => {
    const n = i + 1, done = current > n, on = current === n;
    return `${i ? `<li aria-hidden="true" class="w-6 sm:w-10 h-0.5 rounded-full ${done || on ? 'bg-accent' : 'bg-line2'}"></li>` : ''}<li class="flex items-center gap-2 h-8 pl-1 pr-3 rounded-full border ${on ? 'border-accent/30 bg-accent/10' : 'border-line bg-card'}"${on ? ' aria-current="step"' : ''}><span class="grid place-items-center shrink-0 w-6 h-6 rounded-full text-[12px] font-medium tabular-nums ${done || on ? 'bg-accent text-white' : 'bg-raise text-mute'}">${done ? KIT_CHECK : n}</span><span class="text-[12.5px] whitespace-nowrap ${on ? 'font-medium text-accent' : `hidden sm:inline ${done ? '' : 'text-mute'}`}">${K.esc(l)}</span></li>`;
  }).join('');
}
// Table: cols = [[key, label, sortable = true, filter = false]], rows = [{...}]. Click a header to sort (none → asc → desc → none); empty values ('' or '-') always sort last.
// filter = true adds the column filter icon: a checkbox list of that column's values (with search when there are more than 6), red x clears it.
// filterOptions = { key: [values] } lists those values in the filter even when no row has them.
// Footer (as in ONE FIS Loading Order List) goes into [data-footer] inside the closest [data-table] box, created if missing:
// "Menampilkan 1 sampai 10 dari 124 data", numbered pages with ‹ › and …, and "Baris per halaman" (perOptions, default 10 / 50 / 100).
// numbered adds the "No." column (DESIGN.md §4 rule 8).
const kitPageList = (p, n) => n <= 6 ? Array.from({ length: n }, (_, i) => i + 1) : p <= 3 ? [1, 2, 3, 4, '…', n] : p >= n - 2 ? [1, '…', n - 3, n - 2, n - 1, n] : [1, '…', p - 1, p, p + 1, '…', n];
const KIT_FUNNEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3" aria-hidden="true"><path d="M22 3H2l8 9.46V19l4 2v-8.54z"/></svg>';
const KIT_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
// stickyLeft = how many data columns (plus No.) stay on the left while scrolling sideways.
// actions = row => [{ key, label, icon, danger, tone }] adds a sticky Action column on the right: one action shows its icon button,
// more than one shows a "⋯" button whose popup lists them; onAction(key, row) runs on a click.
// actionGroup: true displays action icons together, with disabled supported on grouped buttons.
const KIT_MORE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="w-3.5 h-3.5" aria-hidden="true"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>';
// toolbar = { search, date: key, start, end, maxDays } (search: all columns by default, [keys] to narrow, false to hide) puts the standard table toolbar into [data-toolbar] (created if missing):
// a search bar over those keys and a "Mulai – Sampai" date range (default today) over the date key ('yyyy-mm-dd'). [data-period] shows the period.
const KIT_COL_MIN = 40; // narrowest a resized column can get (px)
function kitTable(table, cols, rows, { perPage = 10, perOptions = [10, 50, 100], render, numbered = false, empty = 'Belum ada data.', filterLabel, filterOptions = {}, stickyLeft = 0, actions, actionGroup = false, onAction = () => {}, toolbar = null, resizable = false, footer = true } = {}) {
  // footer: false hides the info, the pages and Baris per halaman; every row shows on one page
  const st = { key: null, dir: 0, page: 1, per: footer ? perPage : Number.MAX_SAFE_INTEGER }; // not Infinity: (page - 1) * Infinity is NaN, which empties the slice
  // resizable (as ONE FIS): a small line between header cells; drag or ←/→ moves the boundary of columns i and i+1, double-click restores the content widths
  const nCells = cols.length + (numbered ? 1 : 0) + (actions ? 1 : 0);
  let cw = null; // header cell widths (px) once the user resized, kept across re-renders (sort, page, filter)
  const rs = (i, l) => resizable && i < nCells - 1 - (actions ? 1 : 0) ? `<span class="col-rs" data-col="${i}" role="separator" aria-orientation="vertical" tabindex="0" aria-label="Resize column ${K.esc(l)}" title="Geser untuk ubah lebar, klik dua kali untuk kembali ke lebar awal"></span>` : '';
  const filt = {}; // column key → selected values (as text)
  let data = rows, pop = null;
  const box = table.closest('[data-table]') || table.parentElement;
  // columns as wide as their content; when they don't fit the card the wrapper scrolls sideways with the ONE FIS scrollbar (kit.css .scroll-x)
  table.classList.remove('w-full'); table.classList.add('w-max', 'min-w-full');
  if (table.parentElement !== box) table.parentElement.classList.add('scroll-x');
  const fv = (r, k) => r[k] == null || r[k] === '' ? '-' : String(r[k]);
  const fl = (k, v) => v === '-' ? '(Kosong)' : filterLabel ? filterLabel(k, v) : v;
  const tb = { q: '', start: null, end: null, error: '' }; // toolbar state
  // like ONE FIS the search covers every column; pass search: [keys] to narrow it or search: false to hide the search bar
  const sKeys = !toolbar || toolbar.search === false ? [] : Array.isArray(toolbar.search) ? toolbar.search : cols.map(c => c[0]);
  // search matches the text shown in the cell (as ONE FIS: dates dd/mm/yyyy, "16 KL", badge labels), not the raw value
  const shownText = (r, k) => String(render ? render(r, k) ?? '' : r[k] ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').toLowerCase();
  const pass = r => Object.entries(filt).every(([k, v]) => !v.length || v.includes(fv(r, k)))
    && (!tb.q || sKeys.some(k => shownText(r, k).includes(tb.q)))
    && (!toolbar?.date || (!tb.error && r[toolbar.date] >= tb.start && r[toolbar.date] <= tb.end));
  const cmp = (a, b) => { const x = a[st.key], y = b[st.key]; if (x === '' || x === '-' || x == null) return 1; if (y === '' || y === '-' || y == null) return -1; return typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true }); };
  const heads = () => [...table.tHead.rows[0].cells];
  const stick = () => { // left offset of each sticky column = widths of the sticky columns before it
    if (!stickyLeft) return;
    let x = 0;
    heads().slice(0, stickyLeft + (numbered ? 1 : 0)).forEach((h, c) => { [h, ...[...table.tBodies[0].rows].map(tr => tr.cells[c]).filter(td => td && td.colSpan === 1)].forEach(cell => { cell.style.left = x + 'px'; }); x += h.offsetWidth; });
  };
  const applyW = () => {
    if (!cw) { table.style.tableLayout = table.style.width = ''; return; }
    heads().forEach((h, i) => { h.style.width = cw[i] + 'px'; });
    table.style.tableLayout = 'fixed';
    table.style.width = cw.reduce((a, b) => a + b, 0) + 'px';
  };
  const ui = () => {
    const shown = data.filter(pass);
    const sorted = st.dir ? [...shown].sort((a, b) => cmp(a, b) * st.dir) : shown;
    const pages = Math.max(1, Math.ceil(sorted.length / st.per)); st.page = Math.min(st.page, pages);
    const off = (st.page - 1) * st.per, slice = sorted.slice(off, off + st.per), n = cols.length + (numbered ? 1 : 0) + (actions ? 1 : 0);
    const stk = ci => ci < stickyLeft ? ` kit-stk${ci === stickyLeft - 1 ? ' kit-stk-edge' : ''}` : ''; // ci = data column index
    const stkNo = stickyLeft ? ' kit-stk' : '';
    const th = ([k, l, sortable = true, filter = false], ci) => {
      const on = filt[k]?.length;
      return `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap${stk(ci) || (resizable ? ' relative' : '')}">${rs(ci + (numbered ? 1 : 0), l)}<div class="flex items-center gap-1">${sortable ? `<button type="button" data-sort="${k}" class="inline-flex items-center gap-1 rounded hover:text-fg ${st.key === k && st.dir ? 'text-accent' : ''}">${K.esc(l)}<span aria-hidden="true" class="text-[11px]">${st.key === k && st.dir === 1 ? '↑' : st.key === k && st.dir === -1 ? '↓' : '↑↓'}</span></button>` : `<span>${K.esc(l)}</span>`}${filter ? `<button type="button" data-filter="${k}" aria-label="Filter ${K.esc(l)}${on ? ` (${on} dipilih)` : ''}" title="Filter" class="grid place-items-center w-5 h-5 rounded hover:bg-hover hover:text-fg ${on ? 'text-accent' : ''}">${KIT_FUNNEL}</button>${on ? `<button type="button" data-fclear="${k}" aria-label="Clear filter ${K.esc(l)}" title="Clear filter" class="grid place-items-center w-5 h-5 rounded text-red-500 hover:bg-red-500/10">${KIT_X}</button>` : ''}` : ''}</div></th>`;
    };
    table.innerHTML = `<thead><tr class="bg-raise text-[12.5px] text-mute">${numbered ? `<th scope="col" class="w-12 py-2 px-3 text-left font-medium${stkNo || (resizable ? ' relative' : '')}">${rs(0, 'No.')}No.</th>` : ''}${cols.map(th).join('')}${actions ? '<th scope="col" class="w-14 py-2 px-3 text-center font-medium kit-stk kit-stk-r">Action</th>' : ''}</tr></thead>
      <tbody class="divide-y divide-line">${slice.length ? slice.map((r, i) => `<tr class="hover:bg-hover">${numbered ? `<td class="py-2 px-3 tabular-nums text-mute${stkNo}">${off + i + 1}</td>` : ''}${cols.map(([k], ci) => `<td class="py-2 px-3 truncate tabular-nums${stk(ci)}">${render ? render(r, k) : K.esc(r[k])}</td>`).join('')}${actions ? `<td class="py-1.5 px-3 kit-stk kit-stk-r">${actBtn(r)}</td>` : ''}</tr>`).join('') : `<tr><td colspan="${n}" class="py-10 text-center text-mute">${K.esc(tb.error ? 'Perbaiki rentang tanggal untuk menampilkan data.' : tb.q || Object.values(filt).some(v => v.length) ? 'Tidak ada data yang cocok dengan pencarian atau filter.' : empty)}</td></tr>`}</tbody>`;
    if (tb.q) [...table.tBodies[0].rows].forEach(tr => cols.forEach(([k], ci) => { const td = tr.cells[ci + (numbered ? 1 : 0)]; if (td && td.colSpan === 1 && sKeys.includes(k)) kitMark(td, tb.q); }));
    applyW();
    stick();
    const period = box.querySelector('[data-period]');
    if (period && toolbar?.date) period.textContent = tb.error ? '' : kitPeriod(tb.start, tb.end);
    foot.querySelector('[data-info]').textContent = `Menampilkan ${shown.length ? off + 1 : 0} sampai ${Math.min(off + st.per, shown.length)} dari ${kitFmt(shown.length)} data`;
    const p = st.page, arrow = 'grid place-items-center w-9 h-9 rounded-lg border border-line bg-field text-fg hover:bg-hover disabled:border-transparent disabled:bg-raise disabled:text-mute/50 disabled:cursor-not-allowed';
    const chev = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="${d}"/></svg>`;
    foot.querySelector('[data-pages]').innerHTML = `<button type="button" data-p="${p - 1}" class="${arrow} mr-1" aria-label="Previous page" ${p === 1 ? 'disabled' : ''}>${chev('m15 18-6-6 6-6')}</button>`
      + kitPageList(p, pages).map(x => x === '…' ? '<span class="grid place-items-center w-9 h-9 text-mute" aria-hidden="true">…</span>'
        : `<button type="button" data-p="${x}" class="grid place-items-center min-w-9 h-9 px-2 rounded-lg tabular-nums ${x === p ? 'bg-hover text-fg font-medium' : 'text-soft hover:bg-hover hover:text-fg'}" ${x === p ? 'aria-current="page"' : ''} aria-label="Halaman ${x}">${x}</button>`).join('')
      + `<button type="button" data-p="${p + 1}" class="${arrow} ml-1" aria-label="Next page" ${p === pages ? 'disabled' : ''}>${chev('m9 18 6-6-6-6')}</button>`;
  };
  // tone 'red' | 'green' colours an action without the separator a danger (destructive) action gets
  const toneOf = a => a.danger || a.tone === 'red' ? 'text-red-500 hover:bg-red-500/10' : a.tone === 'green' ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10' : '';
  const btnCls = a => `grid place-items-center w-7 h-7 mx-auto rounded-lg ${toneOf(a) || 'text-mute hover:bg-hover hover:text-fg'}`;
  const actBtn = r => {
    const acts = actions(r), i = data.indexOf(r);
    if (!acts.length) return '';
    if (actionGroup) return `<div role="group" aria-label="Action" class="flex w-max mx-auto divide-x divide-line rounded-lg border border-line bg-field">${acts.map(a => `<button type="button" data-act="${K.esc(a.key)}" data-row="${i}" aria-label="${K.esc(a.label)}" data-tip="${K.esc(a.label)}" class="grid place-items-center w-8 h-8 text-mute first:rounded-l-lg last:rounded-r-lg hover:bg-hover hover:text-fg disabled:bg-raise disabled:text-mute/40 disabled:cursor-not-allowed" ${a.disabled ? 'disabled' : ''}>${a.icon || K.esc(a.label)}</button>`).join('')}</div>`;
    if (acts.length === 1) { const a = acts[0]; return `<button type="button" data-act="${K.esc(a.key)}" data-row="${i}" aria-label="${K.esc(a.label)}" title="${K.esc(a.label)}" class="${btnCls(a)}">${a.icon || K.esc(a.label)}</button>`; }
    return `<button type="button" data-actmenu="${i}" aria-haspopup="menu" aria-label="More actions" title="More actions" class="${btnCls({})}">${KIT_MORE}</button>`;
  };
  const closePop = () => { pop?.remove(); pop = null; };
  document.addEventListener('kit:popover', e => { if (e.detail !== pop) closePop(); });
  const openActions = (btn, i) => {
    closePop();
    pop = document.createElement('div');
    pop.setAttribute('role', 'menu');
    pop.className = 'fixed z-50 min-w-[160px] p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]';
    pop.innerHTML = actions(data[i]).map(a => `${a.danger ? '<div class="my-1 h-px bg-line" role="separator"></div>' : ''}<button type="button" role="menuitem" data-act="${K.esc(a.key)}" data-row="${i}" class="w-full flex items-center gap-2.5 h-8 px-2.5 rounded-lg text-left ${toneOf(a) || 'hover:bg-hover'}"><span class="${toneOf(a) ? '' : 'text-mute'}">${a.icon || ''}</span>${K.esc(a.label)}</button>`).join('');
    pop.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; closePop(); onAction(b.dataset.act, data[+b.dataset.row]); });
    (table.closest('dialog') || document.body).appendChild(pop); document.dispatchEvent(new CustomEvent('kit:popover', { detail: pop }));
    const r = btn.getBoundingClientRect();
    Object.assign(pop.style, { top: r.bottom + 4 + 'px', left: Math.max(8, Math.min(r.right - pop.offsetWidth, innerWidth - pop.offsetWidth - 8)) + 'px' });
    pop.querySelector('[role=menuitem]')?.focus();
  };
  const openFilter = (btn, k) => {
    const label = cols.find(c => c[0] === k)[1];
    // filterOptions[k]: values always listed, also when no row has them now (e.g. every Kondisi)
    const values = [...new Set([...(filterOptions[k] || []), ...data.map(r => fv(r, k))])].sort((a, b) => (a === '-') - (b === '-') || a.localeCompare(b, 'id', { numeric: true }));
    closePop();
    pop = document.createElement('div');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', `Filter ${label}`);
    pop.className = 'fixed z-50 w-60 p-1.5 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]';
    pop.innerHTML = `${values.length > 6 ? `<label class="flex items-center gap-2 h-9 px-3 mb-1 rounded-lg border border-line bg-field text-mute focus-within:border-line3"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input type="search" placeholder="Cari ${K.esc(label.toLowerCase())}" aria-label="Cari pilihan ${K.esc(label)}" class="w-full min-w-0 bg-transparent outline-none text-fg placeholder:text-mute"></label>` : ''}<div data-list class="max-h-56 overflow-y-auto"></div>`;
    const list = pop.querySelector('[data-list]'), q = pop.querySelector('input');
    const paint = () => {
      const s = (q?.value || '').trim().toLowerCase(), vis = values.filter(v => fl(k, v).toLowerCase().includes(s));
      list.innerHTML = vis.map(v => `<label class="flex items-center gap-2 h-7 px-2 rounded-lg hover:bg-hover cursor-pointer"><input type="checkbox" class="cb" value="${K.esc(v)}" ${filt[k]?.includes(v) ? 'checked' : ''}><span class="truncate">${K.esc(fl(k, v))}</span></label>`).join('') || '<p class="px-2 py-3 text-center text-mute">Tidak ada pilihan yang cocok.</p>';
      kitMark(list, s); // matching options are highlighted (DESIGN.md §4 rule 7)
    };
    paint();
    if (q) { q.addEventListener('input', paint); kitSearchClear(q); }
    list.addEventListener('change', e => { const v = e.target.value, cur = filt[k] || []; filt[k] = e.target.checked ? [...cur, v] : cur.filter(x => x !== v); st.page = 1; ui(); });
    (table.closest('dialog') || document.body).appendChild(pop); document.dispatchEvent(new CustomEvent('kit:popover', { detail: pop }));
    const r = btn.getBoundingClientRect();
    Object.assign(pop.style, { top: r.bottom + 4 + 'px', left: Math.max(8, Math.min(r.left, innerWidth - 248)) + 'px' });
    (q || list.querySelector('input'))?.focus();
  };
  table.addEventListener('click', e => {
    const am = e.target.closest('[data-actmenu]'), a1 = e.target.closest('[data-act]');
    if (am) { e.stopPropagation(); if (pop?.dataset.k === 'act' + am.dataset.actmenu) { closePop(); return; } openActions(am, +am.dataset.actmenu); pop.dataset.k = 'act' + am.dataset.actmenu; return; }
    if (a1) { if (!a1.disabled) onAction(a1.dataset.act, data[+a1.dataset.row]); return; }
    const f = e.target.closest('[data-filter]'), c = e.target.closest('[data-fclear]'), s = e.target.closest('[data-sort]');
    if (f) { e.stopPropagation(); const k = f.dataset.filter; if (pop?.dataset.k === k) { closePop(); return; } openFilter(f, k); pop.dataset.k = k; return; }
    if (c) { delete filt[c.dataset.fclear]; closePop(); st.page = 1; ui(); return; }
    if (!s) return;
    const k = s.dataset.sort;
    if (st.key !== k) { st.key = k; st.dir = 1; } else st.dir = st.dir === 1 ? -1 : st.dir === -1 ? 0 : 1;
    if (!st.dir) st.key = null;
    ui();
  });
  document.addEventListener('click', e => { if (pop && !pop.contains(e.target)) closePop(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { e.preventDefault(); closePop(); } });
  addEventListener('scroll', e => { if (pop && !pop.contains(e.target)) closePop(); }, true);
  // footer: info | pages | rows per page
  let foot = box.querySelector('[data-footer]');
  if (!foot) { foot = document.createElement('div'); foot.dataset.footer = ''; (table.closest('.scroll-x, .overflow-x-auto') || table).after(foot); }
  if (!foot.className) foot.className = 'grid sm:grid-cols-[1fr_auto_1fr] items-center gap-x-4 gap-y-2.5 px-2.5 pt-3 pb-1.5 text-[13px]';
  foot.classList.toggle('hidden', !footer);
  foot.innerHTML = `<span data-info class="text-mute tabular-nums" aria-live="polite"></span><nav data-pages aria-label="Halaman tabel" class="flex items-center gap-1"></nav><div class="flex items-center gap-2 sm:justify-end"><span class="text-mute">Baris per halaman:</span><button type="button" data-per class="ddb !min-w-0" aria-label="Baris per halaman"></button></div>`;
  const perOpts = [...new Set([perPage, ...perOptions])].sort((a, b) => a - b);
  kitDropdown(foot.querySelector('[data-per]'), perOpts.map(n => [n, String(n)]), { selected: [st.per], onChange: v => { st.per = v[0]; st.page = 1; ui(); } });
  foot.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b || b.disabled) return;
    st.page = +b.dataset.p; ui();
    foot.querySelector(`[data-p="${st.page}"][aria-current]`)?.focus(); // the re-render replaced the clicked button
  });
  if (toolbar) {
    let bar = box.querySelector('[data-toolbar]');
    if (!bar) { bar = document.createElement('div'); bar.dataset.toolbar = ''; bar.className = 'flex flex-wrap items-start gap-2 pb-2'; (table.closest('.scroll-x, .overflow-x-auto') || table).before(bar); }
    const what = toolbar.label || 'data';
    bar.innerHTML = `${toolbar.search !== false ? `<label class="flex w-full sm:w-64 items-center gap-2.5 h-9 px-3 rounded-lg border border-line bg-field text-mute focus-within:border-line3"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input type="search" data-q placeholder="Cari" aria-label="Cari ${K.esc(what)}" class="w-full bg-transparent outline-none text-fg placeholder:text-mute"></label>` : ''}${toolbar.date ? '<div data-range></div><p data-range-err role="alert" class="hidden basis-full px-1 text-[12px] text-red-500"></p>' : ''}`;
    const qIn = bar.querySelector('[data-q]');
    if (qIn) { kitSearchClear(qIn); qIn.addEventListener('input', e => { tb.q = e.target.value.trim().toLowerCase(); st.page = 1; ui(); }); }
    if (toolbar.date) {
      tb.start = toolbar.start || kitIso(); tb.end = toolbar.end || tb.start;
      kitDateRange(bar.querySelector('[data-range]'), { start: tb.start, end: tb.end, maxDays: toolbar.maxDays || 31, errorEl: bar.querySelector('[data-range-err]'), onChange: v => { Object.assign(tb, v); st.page = 1; ui(); } });
    }
  }
  if (resizable) {
    const freeze = () => [...(cw || heads().map(h => h.getBoundingClientRect().width))];
    const move = (i, w, dx) => {
      const pair = w[i] + w[i + 1], a = Math.max(KIT_COL_MIN, Math.min(pair - KIT_COL_MIN, w[i] + dx));
      cw = [...w]; cw[i] = a; cw[i + 1] = pair - a;
      applyW(); stick();
    };
    table.addEventListener('pointerdown', e => {
      const h = e.target.closest('.col-rs');
      if (!h || e.button !== 0) return;
      e.preventDefault();
      const i = +h.dataset.col, w = freeze(), x0 = e.clientX;
      try { h.setPointerCapture(e.pointerId); } catch (err) {} // pointer may already be gone
      h.classList.add('on');
      document.documentElement.classList.add('col-dragging');
      const onMove = ev => move(i, w, ev.clientX - x0);
      const onUp = () => {
        h.classList.remove('on');
        document.documentElement.classList.remove('col-dragging');
        h.removeEventListener('pointermove', onMove);
        h.removeEventListener('pointerup', onUp);
        h.removeEventListener('pointercancel', onUp);
      };
      h.addEventListener('pointermove', onMove);
      h.addEventListener('pointerup', onUp);
      h.addEventListener('pointercancel', onUp);
    });
    table.addEventListener('keydown', e => {
      const h = e.target.closest('.col-rs');
      if (!h || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      move(+h.dataset.col, freeze(), e.key === 'ArrowLeft' ? -16 : 16);
    });
    table.addEventListener('dblclick', e => { if (e.target.closest('.col-rs')) { cw = null; ui(); } });
  }
  ui();
  return { refresh: ui, setRows: r => { data = r; st.page = 1; ui(); }, filters: () => filt };
}
// Dialog helpers: <dialog> with a [data-close] button and a click on the backdrop to close
function kitDialog(dlg) {
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  return { open: () => dlg.showModal(), close: () => dlg.close() };
}
// Document preview popup (one per page, reused). pages: HTML strings, each on an A4 sheet; with more than one, thumbnails sit on the left
// and the wheel scrolls through the pages (header and thumbnail follow). body: any HTML instead (iframe, img, table). download: { href, name } or a function.
// aside: optional el => void that fills a panel on the right (e.g. review inputs); without it the panel is hidden.
// primaryAction: optional { label, onClick, disabled, leadingIcon, icon } button beside Close; subBadge is badge HTML after the subtitle.
// View Document: the one button for opening a document in the preview popup (eye icon, secondary). With href (+ name, sub) it
// wires itself: a click previews the document (kitPreviewDoc). Without href, attrs carry the page's own data-* for its own handler.
const KIT_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/></svg>';
function kitViewDocBtn({ href = '', name = '', sub = '', attrs = '', size = 'sm' } = {}) {
  const doc = href ? ` data-viewdoc="${K.esc(href)}" data-name="${K.esc(name)}" data-sub="${K.esc(sub)}"` : '';
  return `<button type="button"${doc} ${attrs} aria-haspopup="dialog"${name ? ` aria-label="View document ${K.esc(name)}"` : ''} class="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap ${size === 'md' ? 'h-9 px-4' : 'h-7 px-2.5 text-[12.5px]'} rounded-lg border border-line bg-field text-soft hover:bg-hover">${KIT_EYE}View Document</button>`;
}
// PDF per halaman: pdf.js (dimuat saat dipakai) merender tiap halaman jadi gambar, lalu jadi halaman kit (thumbnail dan "x / n" ikut).
// Gagal dimuat (mis. offline): null, pemanggil jatuh ke kitPdfFrame. Document reader baru wajib lewat kitPreview / kitPreviewDoc / kitPdfPages,
// jangan membuat iframe PDF sendiri, supaya tampilannya sama di semua halaman.
const KIT_PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';
let kitPdfJs = null;
const kitPdfLib = () => kitPdfJs ||= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = KIT_PDFJS + '/pdf.min.js';
  s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = KIT_PDFJS + '/pdf.worker.min.js'; ok(window.pdfjsLib); };
  s.onerror = () => { kitPdfJs = null; s.remove(); no(new Error('pdf.js')); };
  document.head.appendChild(s);
});
async function kitPdfPages(url, { dimensions = false } = {}) {
  try {
    const lib = await kitPdfLib(), pdf = await lib.getDocument(url).promise, pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const p = await pdf.getPage(i), v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: 1200 / v0.width });
      const c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
      await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
      const src = c.toDataURL('image/jpeg', 0.92);
      pages.push(dimensions ? { src, width: v0.width, height: v0.height } : `<img src="${src}" alt="Halaman ${i}" style="display:block;width:600px;max-width:none;margin:-56px -60px">`);
    }
    return pages;
  } catch { return null; }
}
// a PDF in a frame without the browser's toolbar and side panel (fallback when pdf.js is not available)
const kitPdfFrame = (url, name) => `<iframe src="${K.esc(url)}#toolbar=0&navpanes=0&view=FitH" title="Pratinjau ${K.esc(name)}" class="w-full h-full min-h-[60vh] rounded bg-white shadow-md"></iframe>`;
// preview a document by its URL: PDF per halaman, HTML / text as a kit page, an image as is, other types a note to use Download
async function kitPreviewDoc({ href, name = 'Dokumen', sub = '' }) {
  const ext = (name.split('.').pop() || '').toLowerCase(), src = K.esc(href);
  if (['html', 'htm', 'txt'].includes(ext)) { // a text document becomes a kit page (same look as the Rancangan Kontrak pages)
    const t = await fetch(href).then(r => r.text()).catch(() => null);
    if (t != null) return kitPreview({ title: name, sub, download: { href, name }, pages: [ext === 'txt' ? `<pre style="margin:0;white-space:pre-wrap;font:inherit">${K.esc(t)}</pre>` : new DOMParser().parseFromString(t, 'text/html').body.innerHTML] });
  }
  if (ext === 'pdf') { const pages = await kitPdfPages(href); if (pages) return kitPreview({ title: name, sub, download: { href, name }, pages }); }
  const body = ext === 'pdf' ? kitPdfFrame(href, name)
    : ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext) ? `<img src="${src}" alt="${K.esc(name)}" class="max-w-full max-h-full mx-auto rounded-lg">`
    : `<div class="py-20 text-center"><p class="text-mute">Pratinjau tidak tersedia untuk file ${K.esc(ext.toUpperCase())}. Gunakan Download untuk membukanya.</p></div>`;
  kitPreview({ title: name, sub, body, download: { href, name } });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-viewdoc]'); if (b) kitPreviewDoc({ href: b.dataset.viewdoc, name: b.dataset.name, sub: b.dataset.sub }); });
function kitPreview({ title = '', sub = '', pages = null, body = '', download = null, aside = null, primaryAction = null, subBadge = '' } = {}) {
  const $ = id => document.getElementById(id);
  const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><path d="${d}"/></svg>`;
  const sheet = (html, i, n) => `<div style="position:relative;width:600px;min-height:848px;padding:56px 60px;background:#fff;color:#111;font:12px/1.6 Inter,Arial,sans-serif">${html}${n > 1 ? `<span style="position:absolute;bottom:24px;left:0;right:0;text-align:center;font-size:10px;color:#777">${i + 1} / ${n}</span>` : ''}</div>`;
  const st = kitPreview.st ||= {};
  if (!$('kitPrev')) {
    document.body.insertAdjacentHTML('beforeend', `<dialog id="kitPrev" aria-labelledby="kitPrevH" class="w-[calc(100vw-24px)] max-w-[1100px] h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
      <div class="flex flex-col h-full">
        <div id="kitPrevHeader" class="flex items-center gap-3 px-5 pt-4 pb-3.5 border-b border-line">
          <div id="kitPrevHeading" class="min-w-0 flex-1"><h3 id="kitPrevH" class="text-[15px] font-medium [overflow-wrap:anywhere] sm:truncate"></h3><div class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1"><p id="kitPrevSub" class="min-w-0 text-[12.5px] text-mute [overflow-wrap:anywhere] sm:truncate"></p><span id="kitPrevBadge" class="hidden shrink-0"></span></div></div>
          <button type="button" id="kitPrevDl" aria-label="Download" class="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover shrink-0">${ico('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3')}<span class="hidden sm:inline">Download</span></button>
          <button type="button" id="kitPrevPrimary" class="hidden ml-auto items-center gap-1.5 h-9 px-3 sm:px-4 shrink-0 whitespace-nowrap rounded-lg border border-accent bg-accent text-white font-medium hover:bg-accenthover disabled:border-line disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed"><span id="kitPrevPrimaryLeadingIcon" class="hidden"></span><span id="kitPrevPrimaryLabel"></span><span id="kitPrevPrimaryIcon" class="hidden"></span></button>
          <button type="button" data-close aria-label="Close" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${ico('M18 6 6 18M6 6l12 12')}</button>
        </div>
        <div class="flex flex-1 min-h-0">
          <nav id="kitPrevThumbs" aria-label="Halaman dokumen" class="hidden flex-col gap-3 w-[156px] shrink-0 overflow-y-auto p-3 border-r border-line bg-raise/40"></nav>
          <div id="kitPrevMain" tabindex="0" role="region" aria-label="Isi dokumen" class="flex-1 min-w-0 overflow-auto p-4 bg-zinc-300 dark:bg-black/60"></div>
          <aside id="kitPrevAside" class="hidden flex-col w-[340px] max-w-[45%] shrink-0 min-h-0 border-l border-line bg-card"></aside>
        </div>
      </div>
    </dialog>`);
    const dlg = $('kitPrev'); kitDialog(dlg);
    dlg.addEventListener('close', () => { if (!dlg.open) $('kitPrevMain').innerHTML = ''; }); // stops a PDF viewer ('close' arrives late: skip if reopened)
    $('kitPrevDl').addEventListener('click', () => { const d = st.download; if (typeof d === 'function') d(); else if (d) Object.assign(document.createElement('a'), { href: d.href, download: d.name }).click(); });
    $('kitPrevPrimary').addEventListener('click', () => st.primaryAction?.onClick?.());
    $('kitPrevThumbs').addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (b) { $('kitPrevMain').querySelector(`[data-page="${b.dataset.pg}"]`).scrollIntoView({ block: 'start' }); st.mark(+b.dataset.pg); } });
    $('kitPrevMain').addEventListener('scroll', () => {
      if (!st.n) return;
      const m = $('kitPrevMain'), y = m.getBoundingClientRect().top + m.clientHeight / 3;
      st.mark(Math.max(0, [...m.querySelectorAll('[data-page]')].findLastIndex(p => p.getBoundingClientRect().top <= y)));
    }, { passive: true });
  }
  const n = pages ? pages.length : 0;
  Object.assign(st, { download, primaryAction, n, cur: -1, mark: i => {
    if (i === st.cur) return; st.cur = i;
    $('kitPrevSub').textContent = [sub, n > 1 && `Halaman ${i + 1} dari ${n}`].filter(Boolean).join(' · ');
    $('kitPrevThumbs').querySelectorAll('[data-pg]').forEach((b, j) => { b.setAttribute('aria-current', j === i); if (j === i) b.scrollIntoView({ block: 'nearest' }); });
  } });
  $('kitPrevH').textContent = title; $('kitPrevH').title = title; // wraps on phones; on wider screens it is cut to one line, full title on hover
  $('kitPrevSub').textContent = sub;
  $('kitPrevDl').classList.toggle('hidden', !download);
  $('kitPrevBadge').innerHTML = subBadge;
  $('kitPrevBadge').classList.toggle('hidden', !subBadge);
  $('kitPrevPrimaryLeadingIcon').innerHTML = primaryAction?.leadingIcon || '';
  $('kitPrevPrimaryLeadingIcon').classList.toggle('hidden', !primaryAction?.leadingIcon);
  $('kitPrevPrimaryLabel').textContent = primaryAction?.label || '';
  $('kitPrevPrimaryIcon').innerHTML = primaryAction?.icon || '';
  $('kitPrevPrimaryIcon').classList.toggle('hidden', !primaryAction?.icon);
  $('kitPrevPrimary').disabled = !!primaryAction?.disabled;
  $('kitPrevPrimary').classList.toggle('hidden', !primaryAction);
  $('kitPrevPrimary').classList.toggle('inline-flex', !!primaryAction);
  // A long primary label and the close button share a second header row on small screens.
  $('kitPrevHeader').classList.toggle('flex-wrap', !!primaryAction);
  $('kitPrevHeader').classList.toggle('sm:flex-nowrap', !!primaryAction);
  $('kitPrevHeading').classList.toggle('basis-full', !!primaryAction);
  $('kitPrevHeading').classList.toggle('sm:basis-auto', !!primaryAction);
  const as = $('kitPrevAside'); as.innerHTML = ''; as.classList.toggle('hidden', !aside); as.classList.toggle('flex', !!aside);
  $('kitPrev').classList.toggle('max-w-[1100px]', !aside); $('kitPrev').classList.toggle('max-w-[1360px]', !!aside);
  if (aside) aside(as);
  $('kitPrevThumbs').classList.toggle('sm:flex', n > 1);
  $('kitPrevThumbs').innerHTML = n > 1 ? pages.map((p, i) => `<button type="button" data-pg="${i}" aria-label="Halaman ${i + 1}" class="group text-center">
      <span class="block w-[120px] h-[170px] mx-auto overflow-hidden rounded border border-line bg-white group-hover:border-accent/60 group-aria-[current=true]:border-accent group-aria-[current=true]:ring-2 group-aria-[current=true]:ring-accent/30"><span class="block" style="zoom:.2">${sheet(p, i, n)}</span></span>
      <span class="block mt-1 text-[12px] text-mute group-aria-[current=true]:text-fg group-aria-[current=true]:font-medium">${i + 1}</span></button>`).join('') : '';
  $('kitPrev').showModal();
  const m = $('kitPrevMain'), fit = Math.min(1, (m.clientWidth - 32) / 600);
  m.innerHTML = n ? `<div class="flex flex-col items-center gap-4">${pages.map((p, i) => `<div data-page="${i}" class="shrink-0 shadow-md" style="zoom:${fit}">${sheet(p, i, n)}</div>`).join('')}</div>` : body;
  m.scrollTop = 0;
  if (n) st.mark(0);
}
// Dark mode: 'light' | 'dark' | 'system' stored in localStorage.theme (same as ONE FIS)
function kitTheme(mode) {
  try { localStorage.setItem('theme', mode); } catch {}
  const d = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', d);
  document.documentElement.style.colorScheme = d ? 'dark' : 'light';
}
// Toggle: <button type="button" class="tog" role="switch" aria-checked="true">; a click flips it and fires a bubbling "change" event
document.addEventListener('click', e => {
  const t = e.target.closest('button.tog');
  if (!t || t.disabled) return;
  const on = t.getAttribute('aria-checked') !== 'true';
  t.setAttribute('aria-checked', on);
  t.classList.toggle('off', !on);
  t.dispatchEvent(new Event('change', { bubbles: true }));
});
// Confirmation popup (same look as ONE FIS): resolves true on OK, false on cancel/Esc/backdrop.
// tone = 'danger' (red icon + red button) | 'warning' (red icon) | 'info' | 'success'. reason = { label, placeholder } adds a required textarea and resolves with its text.
// note = a sentence shown in an info bar under the description (same bar as the page tips), e.g. what the action means for the item.
const KIT_ICO = {
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  ok: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
};
const KIT_TONE = { danger: ['bg-red-500/10 text-red-500', KIT_ICO.trash, 'bg-red-600 hover:bg-red-700'], warning: ['bg-red-500/10 text-red-500', KIT_ICO.warn, 'bg-accent hover:bg-accenthover'], info: ['bg-accent/10 text-accent', KIT_ICO.info, 'bg-accent hover:bg-accenthover'], success: ['bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', KIT_ICO.ok, 'bg-accent hover:bg-accenthover'] };
// extra = { html, mount(dialog, check), valid(dialog), value(dialog) }: more fields under the reason; OK waits for valid(), and the
// result becomes { reason, ...value(dialog) } (e.g. Cancel PPL with "Ganti pejabat")
function kitConfirm({ title, desc = '', ok = 'Yes', cancel = 'Cancel', tone = 'info', reason = null, note = '', extra = null } = {}) {
  const t = KIT_TONE[tone];
  const d = document.createElement('dialog'), id = 'kc' + Math.random().toString(36).slice(2, 8);
  d.setAttribute('role', 'alertdialog');
  d.setAttribute('aria-labelledby', id + 'h');
  d.setAttribute('aria-describedby', id + 'p');
  d.className = 'w-[calc(100vw-24px)] max-w-[420px] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
  d.innerHTML = `<form method="dialog" class="p-5" novalidate>
    <span class="grid place-items-center w-10 h-10 rounded-full ${t[0]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5" aria-hidden="true">${t[1]}</svg></span>
    <h2 id="${id}h" class="mt-4 text-[15px] font-medium">${K.esc(title)}</h2>
    <p id="${id}p" class="mt-1 text-[13px] leading-5 text-dim">${K.esc(desc)}</p>
    ${note ? `<div role="note" class="flex items-start gap-2.5 mt-4 px-3.5 py-2.5 rounded-lg border border-accent/30 bg-accent/5 text-[13px] leading-5 text-soft"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 mt-0.5 shrink-0 text-accent" aria-hidden="true">${KIT_ICO.info}</svg><p>${K.esc(note)}</p></div>` : ''}
    ${reason ? `<label for="${id}r" class="block mt-4 mb-1.5 text-[12.5px] text-fg">${K.esc(reason.label || 'Alasan')}<span class="text-red-500" aria-hidden="true"> *</span></label><textarea id="${id}r" rows="3" required placeholder="${K.esc(reason.placeholder || 'Tulis alasan')}" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea>` : ''}
    ${extra ? `<div data-extra class="mt-4">${extra.html}</div>` : ''}
    <div class="mt-5 flex justify-end gap-2">
      ${cancel ? `<button type="button" data-no class="h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover">${K.esc(cancel)}</button>` : ''}
      <button type="submit" data-yes ${reason || extra ? 'disabled' : ''} class="h-9 px-4 rounded-lg text-white font-medium disabled:opacity-40 disabled:pointer-events-none ${t[2]}">${K.esc(ok)}</button>
    </div></form>`;
  document.body.appendChild(d);
  const r = d.querySelector('textarea'), yes = d.querySelector('[data-yes]');
  const check = () => { yes.disabled = (!!r && !r.value.trim()) || (!!extra?.valid && !extra.valid(d)); };
  r?.addEventListener('input', check);
  extra?.mount?.(d, check); check();
  return new Promise(res => {
    let settled = false;
    // resolve right on the click; the 'close' event (Esc) is only the fallback, browsers may deliver it late
    const done = v => { if (settled) return; settled = true; if (d.open) d.close(); d.remove(); res(v); };
    d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (yes.disabled) return; done(extra ? { reason: r ? r.value.trim() : '', ...(extra.value?.(d) || {}) } : reason ? r.value.trim() : true); });
    d.querySelector('[data-no]')?.addEventListener('click', () => done(false)); // cancel: '' = one button (a message)
    d.addEventListener('click', e => { if (e.target === d) done(false); });
    d.addEventListener('close', () => done(false));
    d.showModal();
    (r || d.querySelector('[data-no]') || yes).focus();
  });
}
// Approve / Reject popup: a note field and optional Lampiran on Reject. note = its label; required = OK stays disabled until it is filled
// (Reject: note 'Alasan', required). Resolves { catatan, lampiran: File[] } on OK, null on cancel.
function kitDecision({ title, desc = '', ok = 'Yes', tone = 'info', note = 'Catatan', required = false } = {}) {
  const t = KIT_TONE[tone];
  const upload = ok !== 'Approve';
  const d = document.createElement('dialog'), id = 'kd' + Math.random().toString(36).slice(2, 8);
  d.setAttribute('role', 'alertdialog');
  d.setAttribute('aria-labelledby', id + 'h');
  d.setAttribute('aria-describedby', id + 'p');
  d.className = 'w-[calc(100vw-24px)] max-w-[460px] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
  d.innerHTML = `<form method="dialog" class="p-5" novalidate>
    <span class="grid place-items-center w-10 h-10 rounded-full ${t[0]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5" aria-hidden="true">${t[1]}</svg></span>
    <h2 id="${id}h" class="mt-4 text-[15px] font-medium">${K.esc(title)}</h2>
    <p id="${id}p" class="mt-1 text-[13px] leading-5 text-dim">${K.esc(desc)}</p>
    <label for="${id}c" class="block mt-4 mb-1.5 text-[12.5px] text-fg">${K.esc(note)}${required ? '<span class="text-red-500" aria-hidden="true"> *</span>' : ''}</label>
    <textarea id="${id}c" rows="3" ${required ? 'required' : ''} placeholder="${required ? `Tulis ${K.esc(note.toLowerCase())}` : `Tulis ${K.esc(note.toLowerCase())} (opsional)`}" class="w-full px-3 py-2 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea>
    ${upload ? `<p class="mt-4 mb-1.5 text-[12.5px] text-fg">Lampiran</p><div id="${id}u"></div>` : ''}
    <div class="mt-5 flex justify-end gap-2">
      <button type="button" data-no class="h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover">Batal</button>
      <button type="submit" data-yes ${required ? 'disabled' : ''} class="h-9 px-4 rounded-lg text-white font-medium disabled:opacity-40 disabled:pointer-events-none ${t[2]}">${K.esc(ok)}</button>
    </div></form>`;
  document.body.appendChild(d);
  const up = upload ? kitUpload(d.querySelector('#' + id + 'u'), { accept: '.pdf,.docx,.xlsx,.jpg,.png', maxMB: 10, multiple: true }) : null;
  const ta = d.querySelector('textarea'), yes = d.querySelector('[data-yes]');
  if (required) ta.addEventListener('input', () => { yes.disabled = !ta.value.trim(); });
  return new Promise(res => {
    let settled = false;
    const done = v => { if (settled) return; settled = true; if (d.open) d.close(); d.remove(); res(v); };
    d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (required && !ta.value.trim()) return; done({ catatan: ta.value.trim(), lampiran: up?.get() || [] }); });
    d.querySelector('[data-no]').addEventListener('click', () => done(null));
    d.addEventListener('click', e => { if (e.target === d) done(null); });
    d.addEventListener('close', () => done(null));
    d.showModal();
    ta.focus();
  });
}
// File upload: renders a drop zone into el. accept = '.pdf,.jpg', maxMB, multiple. onChange(files) after every change; returns { get, clear }.
function kitUpload(el, { accept = '', maxMB = 5, multiple = false, hint, onChange = () => {} } = {}) {
  let files = [];
  const id = 'ku' + Math.random().toString(36).slice(2, 8);
  const exts = accept.split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  el.innerHTML = `<label for="${id}" data-zone class="relative flex flex-col items-center justify-center gap-1.5 px-4 py-5 rounded-lg border border-dashed border-line2 bg-field text-center cursor-pointer hover:bg-hover focus-within:border-accent">
      <span class="grid place-items-center w-9 h-9 rounded-full bg-accent/10 text-accent"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg></span>
      <span><span data-pick class="font-medium text-accent">Choose File</span> <span class="text-soft">atau tarik ke sini</span></span>
      <span class="text-[12px] text-mute">${K.esc(hint || [exts.map(x => x.replace('.', '').toUpperCase()).join(', '), `maks. ${maxMB} MB`].filter(Boolean).join(' · '))}</span>
      <input id="${id}" type="file" class="sr-only" ${accept ? `accept="${K.esc(accept)}"` : ''} ${multiple ? 'multiple' : ''}>
    </label>
    <p data-err class="hidden mt-1 text-[12px] text-red-500" role="alert"></p>
    <ul data-files class="mt-2 space-y-1.5 empty:hidden"></ul>`;
  const zone = el.querySelector('[data-zone]'), input = el.querySelector('input'), err = el.querySelector('[data-err]'), list = el.querySelector('[data-files]');
  const paint = () => {
    list.innerHTML = files.map((f, i) => `<li class="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-line bg-card"><span class="grid place-items-center shrink-0 w-7 h-7 rounded-lg bg-raise text-mute"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg></span><span class="min-w-0 flex-1"><span class="block truncate">${K.esc(f.name)}</span><span class="block text-[12px] text-mute">${size(f.size)}</span></span><button type="button" data-rm="${i}" aria-label="Remove ${K.esc(f.name)}" title="Remove" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></li>`).join('');
    el.querySelector('[data-pick]').textContent = !multiple && files.length ? 'Change File' : 'Choose File';
  };
  const add = picked => {
    const bad = [];
    const ok = [...picked].filter(f => {
      const ext = '.' + f.name.split('.').pop().toLowerCase();
      if (exts.length && !exts.includes(ext)) { bad.push(`${f.name}: format tidak didukung.`); return false; }
      if (f.size > maxMB * 1048576) { bad.push(`${f.name}: ukuran lebih dari ${maxMB} MB.`); return false; }
      return true;
    });
    err.textContent = bad.join(' ');
    err.classList.toggle('hidden', !bad.length);
    if (ok.length) files = multiple ? [...files, ...ok] : [ok[0]];
    input.value = '';
    paint(); onChange(files);
  };
  input.addEventListener('change', () => add(input.files));
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('!border-accent', '!bg-accent/5'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('!border-accent', '!bg-accent/5'));
  zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('!border-accent', '!bg-accent/5'); add(e.dataTransfer.files); });
  list.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; files.splice(+b.dataset.rm, 1); paint(); onChange(files); });
  return { get: () => files, set: fs => { files = [...fs]; paint(); }, clear: () => { files = []; err.classList.add('hidden'); paint(); } };
}
// Tabs: el holds [role=tablist] with [role=tab][aria-controls] buttons and the [role=tabpanel] panels. Styling comes from aria-selected:* classes.
function kitTabs(el, { onChange = () => {} } = {}) {
  const tabs = [...el.querySelectorAll('[role=tab]')];
  const show = tab => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
    onChange(tab);
  };
  el.querySelector('[role=tablist]').addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) show(t); });
  el.querySelector('[role=tablist]').addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (j == null) return;
    e.preventDefault(); const t = tabs[(j + tabs.length) % tabs.length]; show(t); t.focus();
  });
  show(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  return { show: i => show(tabs[i]) };
}
// Dashboard section helpers (Analytics Overview, Shipment Summary, Order Preparation). They return HTML strings.
const kitFmt = n => Number(n).toLocaleString('id-ID');
const kitPct = (n, t) => t ? `${(n / t * 100).toFixed(1).replace('.', ',')}%` : '0%';
// Stat tile: total = the darker "Total" card; dot = a Tailwind bg class for the status dot; href = the tile is a link (hover, focus ring)
function kitTile({ label, value, unit = '', sub = '', dot = '', total = false, href = '', info = null }) {
  const tag = href ? 'a' : 'div';
  const chev = href ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute top-1/2 right-3 -translate-y-1/2 w-4 h-4 text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>' : '';
  // clickable tiles share one size (the Total tile's): a long label is cut off with the full text on hover, never wraps
  const lab = href ? `<span class="min-w-0 truncate" title="${K.esc(label)}">${K.esc(label)}</span>` : K.esc(label);
  const infoButton = info && !href ? `<button type="button" aria-label="${K.esc(info.title)} ${K.esc(label)}" data-tip-title="${K.esc(info.title)}" data-tip="${K.esc(info.description)}" class="ml-auto shrink-0 grid place-items-center w-5 h-5 rounded text-mute hover:text-fg hover:bg-hover focus-visible:outline focus-visible:outline-accent"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="w-3.5 h-3.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg></button>` : '';
  return `<${tag}${href ? ` href="${K.esc(href)}"` : ''} class="${href ? 'group relative h-[77px] ' : ''}block rounded-lg border border-line ${total ? 'bg-active' : 'bg-card'} px-3.5 pt-3 pb-3${href ? ' pr-9 transition-colors hover:border-line3 hover:bg-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent' : ''}">${chev}
    <div class="flex items-center gap-1.5 min-w-0 text-[12.5px] ${total ? 'text-soft' : 'text-mute'}">${dot ? `<span class="w-1.5 h-1.5 rounded-full shrink-0 ${dot}"></span>` : ''}${lab}${infoButton}</div>
    <div class="mt-2.5 text-[22px] leading-none tracking-tight tabular-nums">${kitFmt(value)}${unit ? ` <span class="text-[12.5px] tracking-normal text-mute">${K.esc(unit)}</span>` : ''}</div>
    ${sub ? `<div class="mt-1.5 text-[12.5px] text-dim tabular-nums">${sub}</div>` : ''}
  </${tag}>`;
}
// Progress bar with percentage: n of total
function kitBar(n, total, cls = 'bg-accent') {
  return `<div class="mt-2.5 flex items-center gap-2"><span class="flex-1 h-1.5 rounded-full bg-hover overflow-hidden" role="presentation"><span class="block h-full rounded-full ${cls}" style="width:${total ? Math.min(100, n / total * 100) : 0}%"></span></span><span class="w-11 text-right text-[12.5px] text-dim tabular-nums">${kitPct(n, total)}</span></div>`;
}
// Stage timeline (Shipment Summary): el = <ol class="grid … gap-px bg-line">, stages = [[label, count]]. Arrows between stages show from breakpoint bp.
// An odd number of stages makes the last cell 2 columns wide below bp, so a 2- or 4-column grid has no empty gap (as in ONE FIS).
function kitTimeline(el, stages, total, { bp = 'xl', pct = true } = {}) {
  const span = stages.length % 2 ? ` last:col-span-2 ${bp}:last:col-span-1` : '';
  el.innerHTML = stages.map(([l, n], i) => `<li class="relative bg-card px-3.5 pt-3 pb-3${span}">
    ${i ? `<span class="hidden ${bp}:grid absolute z-[1] -left-[8px] top-3 place-items-center w-[15px] h-[15px] rounded-full border border-line bg-card text-mute" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-2.5 h-2.5"><path d="m9 18 6-6-6-6"/></svg></span>` : ''}
    <div class="flex items-center gap-1.5 text-[12.5px] text-mute"><span class="tabular-nums text-mute/70">${i + 1}</span>${K.esc(l)}</div>
    <div class="mt-2.5 text-[22px] leading-none tracking-tight tabular-nums">${kitFmt(n)}</div>
    ${pct ? kitBar(n, total) : ''}
  </li>`).join('');
}
// Navbar notifications: btn holds a <span data-dot hidden>; panel is a "hidden fixed z-[60]" popover box.
// items = [{ text, time, source, unread }]; onOpenItem(item) runs when one is clicked (it is marked read first). Returns { add, unread }.
function kitNotif(btn, panel, items, { onOpenItem = () => {} } = {}) {
  panel.innerHTML = `<div class="flex items-center justify-between gap-3 px-2.5 pt-1.5 pb-2"><span class="text-[14px] font-medium">Notifikasi</span><button type="button" data-all class="text-[12.5px] text-accent hover:underline disabled:text-mute disabled:no-underline">Mark All as Read</button></div><div data-list class="max-h-[60vh] overflow-y-auto"></div>`;
  const render = () => {
    const n = items.filter(x => x.unread).length;
    btn.querySelector('[data-dot]').hidden = !n;
    btn.setAttribute('aria-label', n ? `Notifikasi, ${n} belum dibaca` : 'Notifikasi');
    panel.querySelector('[data-all]').disabled = !n;
    panel.querySelector('[data-list]').innerHTML = items.length ? items.map((x, i) => `<button type="button" data-i="${i}" class="w-full flex gap-3 px-2.5 py-2.5 rounded-lg text-left hover:bg-hover"><span class="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0 ${x.unread ? 'bg-accent' : ''}" ${x.unread ? 'aria-label="Belum dibaca"' : ''}></span><span class="min-w-0"><span class="block text-[13px] leading-5 ${x.unread ? 'text-fg font-medium' : 'text-dim'}">${K.esc(x.text)}</span><span class="block mt-0.5 text-[12px] text-mute">${K.esc([x.time, x.source].filter(Boolean).join(' · '))}</span></span></button>`).join('') : '<p class="px-2.5 py-6 text-center text-mute">Belum ada notifikasi.</p>';
  };
  const pop = kitPopover(btn, panel);
  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-i]');
    if (b) { const x = items[+b.dataset.i]; x.unread = false; render(); pop.close(); onOpenItem(x); }
    if (e.target.closest('[data-all]')) { items.forEach(x => { x.unread = false; }); render(); }
  });
  render();
  return { add: x => { items.unshift({ unread: true, ...x }); render(); }, unread: () => items.filter(x => x.unread).length,
    refresh: render };
}
// Navbar app updates: btn holds a <span data-dot hidden>; panel lists versions; a click opens the release-notes popup.
// versions = [{ v, date, title, unread, items: { new: [], fix: [], ui: [] } }]
function kitUpdates(btn, panel, versions, { name = 'Aplikasi' } = {}) {
  const SEC = [['new', 'Pembaruan', 'bg-accent/15 text-accent'], ['fix', 'Perbaikan Bug', 'bg-amber-500/15 text-amber-700 dark:text-amber-300'], ['ui', 'Penyesuaian Tampilan', 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300']];
  panel.innerHTML = `<div class="flex items-center justify-between gap-3 px-2.5 pt-1.5 pb-2"><span class="text-[14px] font-medium">Update ${K.esc(name)}</span><span class="text-[12px] text-mute">Riwayat pembaruan</span></div><div data-list class="max-h-[60vh] overflow-y-auto"></div>`;
  const d = document.createElement('dialog');
  d.setAttribute('aria-label', `Update ${name}`);
  d.className = 'w-[calc(100vw-24px)] max-w-[760px] max-h-[calc(100vh-48px)] p-0 rounded-lg border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
  d.innerHTML = `<div class="flex flex-col max-h-[calc(100vh-48px)]">
    <div class="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-line"><div class="min-w-0"><p class="text-[12px] font-medium tracking-wide text-accent uppercase">Update ${K.esc(name)}</p><h2 data-h class="mt-1 text-[17px] font-medium"></h2><p data-meta class="mt-0.5 text-[12.5px] text-mute"></p></div><button type="button" data-x aria-label="Close" class="grid place-items-center w-7 h-7 -mr-1.5 rounded-lg text-mute hover:text-fg hover:bg-hover">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button></div>
    <div class="flex min-h-0 flex-1"><nav data-nav aria-label="Versi" class="hidden sm:block w-48 shrink-0 overflow-y-auto border-r border-line p-2"></nav><div data-body class="min-w-0 flex-1 overflow-y-auto px-5 py-4 space-y-5"></div></div></div>`;
  document.body.appendChild(d);
  const list = () => {
    const n = versions.filter(u => u.unread).length;
    btn.querySelector('[data-dot]').hidden = !n;
    panel.querySelector('[data-list]').innerHTML = versions.map((u, i) => `<button type="button" data-u="${i}" class="w-full flex gap-3 px-2.5 py-2.5 rounded-lg text-left hover:bg-hover"><span class="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0 ${u.unread ? 'bg-accent' : ''}" ${u.unread ? 'aria-label="Belum dibaca"' : ''}></span><span class="min-w-0"><span class="block text-[13px] leading-5 ${u.unread ? 'text-fg font-medium' : 'text-dim'}">Versi ${K.esc(u.v)} · ${K.esc(u.title)}</span><span class="block mt-0.5 text-[12px] text-mute">${K.esc(u.date)} · ${SEC.map(([k, l]) => `${(u.items[k] || []).length} ${l.toLowerCase()}`).join(', ')}</span></span></button>`).join('');
  };
  const show = i => {
    const u = versions[i]; u.unread = false; list();
    d.querySelector('[data-h]').textContent = `Versi ${u.v} · ${u.title}`;
    d.querySelector('[data-meta]').textContent = `Dirilis ${u.date}`;
    d.querySelector('[data-nav]').innerHTML = versions.map((x, j) => `<button type="button" data-v="${j}" ${j === i ? 'aria-current="true"' : ''} class="w-full px-2.5 py-2 rounded-lg text-left ${j === i ? 'bg-hover' : 'hover:bg-hover'}"><span class="block text-[13px] font-medium">Versi ${K.esc(x.v)}</span><span class="block text-[12px] text-mute">${K.esc(x.date)}</span></button>`).join('');
    d.querySelector('[data-body]').innerHTML = SEC.map(([k, l, c]) => (u.items[k] || []).length ? `<section><h3 class="flex items-center gap-2 text-[13px] font-medium"><span class="inline-flex items-center h-5 px-2 rounded-full text-[12px] ${c}">${l}</span><span class="text-mute font-normal tabular-nums">${u.items[k].length}</span></h3><ul class="mt-2 list-disc pl-5 space-y-1.5 text-[13px] leading-5 text-soft marker:text-mute">${u.items[k].map(t => `<li>${K.esc(t)}</li>`).join('')}</ul></section>` : '').join('');
    d.querySelector('[data-body]').scrollTop = 0;
    if (!d.open) d.showModal();
  };
  const pop = kitPopover(btn, panel);
  panel.addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) { pop.close(); show(+b.dataset.u); } });
  d.addEventListener('click', e => { const v = e.target.closest('[data-v]'); if (v) show(+v.dataset.v); if (e.target === d || e.target.closest('[data-x]')) d.close(); });
  list();
  return { show };
}
// Dates: values are 'yyyy-mm-dd' strings (local time); shown as dd/mm/yyyy (DESIGN.md §6).
const KIT_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const KIT_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const kitIsoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const kitIso = (days = 0) => { const d = new Date(); d.setDate(d.getDate() + days); return kitIsoOf(d); }; // today + days
const kitDmy = v => v ? v.split('-').reverse().join('/') : '';
const kitFromDmy = s => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || ''); if (!m) return null; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? kitIsoOf(d) : null; };
const KIT_CAL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/></svg>';
// one calendar popup shared by every date field (days / months / years views, like ONE FIS)
const kitCal = { el: null, f: null, view: 'days', y: 0, m: 0 };
function kitCalRender() {
  const c = kitCal, sel = c.f.get() || '', today = kitIso();
  const seg = (v, label) => `<button type="button" data-cv="${v}" aria-pressed="${c.view === v}" class="px-1.5 h-8 rounded-lg ${c.view === v ? 'bg-accent/10 text-accent' : 'hover:bg-hover'}">${label}</button>`;
  const nav = (n, d, label) => `<button type="button" data-cn="${n}" aria-label="${label}" class="grid place-items-center w-8 h-8 rounded-lg border border-line bg-field text-soft hover:bg-hover"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="${d}"/></svg></button>`;
  let body;
  if (c.view === 'days') {
    const first = new Date(c.y, c.m, 1).getDay(), len = new Date(c.y, c.m + 1, 0).getDate();
    const cells = Array.from({ length: Math.ceil((first + len) / 7) * 7 }, (_, i) => new Date(c.y, c.m, i - first + 1));
    body = `<div class="grid grid-cols-7 gap-0.5 text-center">${KIT_HARI.map(h => `<div class="h-8 leading-8 text-[12px] text-mute">${h}</div>`).join('')}${cells.map(d => {
      const v = kitIsoOf(d), on = v === sel, out = d.getMonth() !== c.m;
      return `<button type="button" data-cd="${v}" aria-pressed="${on}" aria-label="${d.getDate()} ${KIT_BULAN[d.getMonth()]} ${d.getFullYear()}" class="h-9 rounded-lg tabular-nums ${on ? 'bg-accent text-white font-medium' : out ? 'text-mute/70 hover:bg-hover' : 'hover:bg-hover'} ${v === today && !on ? 'ring-1 ring-inset ring-accent/50' : ''}">${d.getDate()}</button>`;
    }).join('')}</div>`;
  } else if (c.view === 'months') {
    body = `<div class="grid grid-cols-3 gap-1">${KIT_BULAN.map((b, i) => `<button type="button" data-cm="${i}" aria-pressed="${i === c.m}" aria-label="${b} ${c.y}" class="h-12 rounded-lg ${i === c.m ? 'bg-accent text-white font-medium' : 'hover:bg-hover'}">${b.slice(0, 3)}</button>`).join('')}</div>`;
  } else {
    const now = new Date().getFullYear();
    body = `<div data-years class="grid grid-cols-3 gap-1 overflow-y-auto pr-1" style="max-height:252px">${Array.from({ length: 41 }, (_, i) => now - 30 + i).map(y => `<button type="button" data-cy="${y}" aria-pressed="${y === c.y}" class="h-10 rounded-lg tabular-nums ${y === c.y ? 'bg-accent text-white font-medium' : 'hover:bg-hover'}">${y}</button>`).join('')}</div>`;
  }
  const unit = c.view === 'months' ? 'tahun' : 'bulan';
  c.el.innerHTML = `<div class="flex items-center justify-between gap-2 mb-2"><div class="flex items-center text-[15px] font-medium">${seg('months', KIT_BULAN[c.m])}<span class="px-0.5 text-mute">/</span>${seg('years', c.y)}</div>${c.view === 'years' ? '' : `<div class="flex gap-1.5">${nav(-1, 'm15 18-6-6 6-6', unit + ' sebelumnya')}${nav(1, 'm9 18 6-6-6-6', unit + ' berikutnya')}</div>`}</div>${body}`;
  const list = c.el.querySelector('[data-years]'), cur = list?.querySelector('[aria-pressed="true"]');
  if (cur) list.scrollTop = cur.offsetTop - list.clientHeight / 2 + cur.offsetHeight / 2;
}
function kitCalPlace() {
  const r = kitCal.f.box.getBoundingClientRect(), el = kitCal.el, w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  el.style.top = kitTop(r, h) + 'px';
}
document.addEventListener('kit:popover', e => { if (kitCal.el && e.detail !== kitCal.el) kitCalClose(); });
function kitCalClose(refocus) {
  const c = kitCal; if (!c.f) return;
  c.el.classList.add('hidden'); c.f.calBtn.setAttribute('aria-expanded', 'false');
  if (refocus) c.f.input.focus();
  c.f = null;
}
function kitCalOpen(f) {
  const c = kitCal;
  if (!c.el) {
    c.el = document.createElement('div');
    c.el.setAttribute('role', 'dialog'); c.el.setAttribute('aria-label', 'Pilih tanggal');
    c.el.className = 'kit-pop fixed z-[60] hidden w-[296px] rounded-lg border border-line bg-white dark:bg-raise text-fg p-3 shadow-lg dark:shadow-[0_16px_40px_rgba(0,0,0,0.7),0_4px_12px_rgba(0,0,0,0.5)] text-[13px]';
    c.el.dataset.origin = 'left'; // grows from the field's left corner
    c.el.addEventListener('click', e => {
      e.stopPropagation(); // a re-render detaches the target; keep the outside-click handler from closing
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.cd) { c.f.set(d.cd, true); kitCalClose(true); return; }
      if (d.cv) c.view = c.view === d.cv ? 'days' : d.cv;
      else if (d.cn) { if (c.view === 'months') c.y += +d.cn; else { const t = new Date(c.y, c.m + +d.cn, 1); c.y = t.getFullYear(); c.m = t.getMonth(); } }
      else if (d.cm) { c.m = +d.cm; c.view = 'days'; }
      else if (d.cy) { c.y = +d.cy; c.view = 'months'; }
      kitCalRender(); kitCalPlace();
    });
    c.el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); kitCalClose(true); } });
    document.addEventListener('click', () => kitCalClose(false));
    addEventListener('scroll', e => { if (c.f && !c.el.contains(e.target)) kitCalClose(false); }, true);
  }
  kitCalClose(false);
  c.f = f;
  (f.box.closest('dialog') || document.body).appendChild(c.el); // inside a modal the calendar must sit in its top layer
  const cur = f.get() || kitIso();
  Object.assign(c, { view: 'days', y: +cur.slice(0, 4), m: +cur.slice(5, 7) - 1 });
  kitCalRender();
  document.dispatchEvent(new CustomEvent('kit:popover', { detail: c.el }));
  c.el.classList.remove('hidden');
  kitCalPlace();
  f.calBtn.setAttribute('aria-expanded', 'true');
  (c.el.querySelector('[data-cd][aria-pressed="true"]') || c.el.querySelector('[data-cd]')).focus({ preventScroll: true });
}
// Date field (as ONE FIS): typed one part at a time like a native date input. Focus selects the day; digits fill day → month → year
// (day 4–9 or month 2–9 needs no second digit); Backspace/Delete clear the part, ← → or "/" move between parts, a click picks the part,
// paste takes the digits, Alt+↓ opens the calendar. x returns to def and only shows when the text differs from it.
// value: 'yyyy-mm-dd' | '' (empty) | null (invalid or half typed). onChange(value). form = full width for forms; prefix = small label inside ("Mulai").
const KIT_SEG = [[0, 2], [3, 5], [6, 10]], KIT_PH = ['dd', 'mm', 'yyyy'], KIT_LEN = [2, 2, 4];
function kitDateField(el, { label = 'Tanggal', prefix = '', value = '', def = value, placeholder = 'dd/mm/yyyy', form = false, onChange = () => {} } = {}) {
  let val = value;
  const p = value ? kitDmy(value).split('/') : ['', '', '']; // parts dd, mm, yyyy
  let seg = 0, fresh = true, extErr = false; // part being typed, whether the next digit starts it over, error set from outside (a range)
  el.innerHTML = `<label class="ddb cursor-text ${form ? 'w-full !justify-start' : ''}">${prefix ? `<span class="text-mute">${K.esc(prefix)}</span>` : ''}<input type="text" inputmode="numeric" placeholder="${K.esc(placeholder)}" maxlength="10" autocomplete="off" aria-label="${K.esc(label)} (dd/mm/yyyy)" class="${form ? 'flex-1 min-w-0' : 'w-[11ch]'} bg-transparent outline-none text-fg tabular-nums placeholder:text-mute"><button type="button" data-x class="invisible grid place-items-center w-5 h-5 shrink-0 rounded text-mute hover:text-fg" aria-label="${def ? `Kembalikan ${K.esc(label.toLowerCase())} ke default` : `Kosongkan ${K.esc(label.toLowerCase())}`}" title="${def ? 'Reset to default' : 'Kosongkan'}">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button><button type="button" data-cal class="grid place-items-center w-5 h-5 shrink-0 -mr-1 rounded text-mute hover:text-fg" aria-label="Open calendar ${K.esc(label.toLowerCase())}" aria-haspopup="dialog" aria-expanded="false">${KIT_CAL_ICON}</button></label>`;
  const box = el.querySelector('label'), input = el.querySelector('input'), x = el.querySelector('[data-x]'), calBtn = el.querySelector('[data-cal]');
  const text = () => p.every(v => !v) ? '' : p.map((v, i) => v ? v.padStart(KIT_LEN[i], '0') : KIT_PH[i]).join('/');
  const show = select => {
    input.value = text();
    x.classList.toggle('invisible', input.value === kitDmy(def));
    box.classList.toggle('!border-red-500', val === null || extErr);
    if (select && document.activeElement === input && input.value) input.setSelectionRange(...KIT_SEG[seg]);
  };
  // final = the field was left: a half-typed date becomes invalid instead of waiting for more digits
  const commit = final => {
    let v;
    if (p.every(x => !x)) v = '';
    else if (p[0] && p[1] && p[2].length === 4) v = kitFromDmy(text());
    else if (final) v = null;
    else return;
    if (v !== val) { val = v; onChange(val); }
  };
  const f = {
    box, input, calBtn,
    get: () => val,
    set: (v, fire) => { val = v; const q = v ? kitDmy(v).split('/') : ['', '', '']; q.forEach((x, i) => { p[i] = x; }); seg = 0; fresh = true; show(); if (fire) onChange(val); },
    setError: on => { extErr = !!on; box.classList.toggle('!border-red-500', val === null || extErr); },
  };
  input.addEventListener('focus', () => { seg = 0; fresh = true; show(true); });
  input.addEventListener('click', () => { seg = !input.value ? 0 : input.selectionStart <= 2 ? 0 : input.selectionStart <= 5 ? 1 : 2; fresh = true; show(true); });
  input.addEventListener('blur', () => { for (let i = 0; i < 2; i++) if (p[i]) p[i] = p[i].padStart(2, '0'); commit(true); show(); });
  input.addEventListener('keydown', e => {
    if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); kitCalOpen(f); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Enter' || e.key === 'Escape') return;
    e.preventDefault();
    if (/^\d$/.test(e.key)) {
      const v = (fresh ? '' : p[seg]) + e.key;
      p[seg] = v; fresh = false;
      if (v.length === KIT_LEN[seg] || (seg === 0 && +v > 3) || (seg === 1 && +v > 1)) { p[seg] = v.padStart(KIT_LEN[seg], '0'); if (seg < 2) seg++; fresh = true; }
      commit();
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      if (input.selectionEnd - input.selectionStart > 4) { p.fill(''); seg = 0; } // the whole text was selected
      else if (!p[seg] && e.key === 'Backspace' && seg > 0) seg--;
      else p[seg] = '';
      fresh = true; commit();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === '/') {
      seg = Math.max(0, Math.min(2, seg + (e.key === 'ArrowLeft' ? -1 : 1))); fresh = true;
    }
    show(true);
  });
  input.addEventListener('paste', e => {
    e.preventDefault();
    const d = e.clipboardData.getData('text').replace(/\D/g, '');
    [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].forEach((v, i) => { p[i] = v; });
    commit(); show(true);
  });
  // shortcut: fallback for mobile keyboards that skip keydown (re-reads all digits), as in ONE FIS; test on a real Android device
  input.addEventListener('input', () => {
    const d = input.value.replace(/\D/g, '');
    [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].forEach((v, i) => { p[i] = v; });
    commit(); show();
  });
  x.addEventListener('click', e => { e.preventDefault(); f.set(def, true); input.focus(); });
  calBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); kitCal.f === f ? kitCalClose(true) : kitCalOpen(f); });
  show();
  return f;
}
// Date range "Mulai – Sampai" (table toolbar standard, as ONE FIS). Default today – today. Error texts are the ONE FIS ones;
// they show in errorEl (e.g. a line under the whole toolbar) or under the fields. onChange({ start, end, error }). Returns { get, set }.
function kitDateRange(el, { start = kitIso(), end = start, def = [start, end], maxDays = 31, label = 'Tanggal', errorEl = null, onChange = () => {} } = {}) {
  el.innerHTML = `<div class="flex flex-wrap items-center gap-2"><span data-s></span><span data-e></span></div>${errorEl ? '' : '<p data-err class="hidden mt-1 text-[12px] text-red-500" role="alert"></p>'}`;
  const err = errorEl || el.querySelector('[data-err]');
  const check = () => {
    const s = a.get(), e = b.get();
    const n = s && e ? Math.round((new Date(e + 'T00:00') - new Date(s + 'T00:00')) / 864e5) + 1 : 0;
    const msg = s === null || e === null ? 'Tanggal tidak valid. Gunakan format dd/mm/yyyy.' : !s || !e ? 'Isi tanggal mulai dan sampai.' : s > e ? 'Tanggal sampai tidak boleh sebelum tanggal mulai.' : n > maxDays ? `Rentang maksimal ${maxDays} hari.` : '';
    err.textContent = msg; err.classList.toggle('hidden', !msg);
    a.setError(msg); b.setError(msg);
    onChange({ start: s, end: e, error: msg });
  };
  const a = kitDateField(el.querySelector('[data-s]'), { label: `${label} mulai`, prefix: 'Mulai', value: start, def: def[0], onChange: check });
  const b = kitDateField(el.querySelector('[data-e]'), { label: `${label} sampai`, prefix: 'Sampai', value: end, def: def[1], onChange: check });
  check(); // validate the starting range too, so a bad default shows right away
  return { get: () => ({ start: a.get(), end: b.get() }), set: (s, e) => { a.set(s); b.set(e); check(); } };
}
// Period text for a header meta: "Hari ini", one date, or a range.
const kitPeriod = (s, e) => s === kitIso() && e === s ? 'Hari ini' : s === e ? kitDmy(s) : `${kitDmy(s)} – ${kitDmy(e)}`;
// Multi-select with chips: each chosen item becomes a chip inside the field with a red x to remove it. Typing filters the list,
// Enter picks the first match, Backspace in an empty field removes the last chip. opts = [[value, label]]. Returns { get, set }.
function kitTagSelect(el, opts, { selected = [], placeholder = 'Pilih', label = 'Pilihan', onChange = () => {} } = {}) {
  let sel = [...selected];
  const id = 'kt' + Math.random().toString(36).slice(2, 8), name = v => opts.find(o => o[0] === v)?.[1] ?? v;
  el.innerHTML = `<div data-box class="relative flex flex-wrap items-center gap-1.5 min-h-9 w-full pl-2 pr-8 py-[5px] rounded-lg border border-line bg-field cursor-text focus-within:border-line3">
      <span data-chips class="contents"></span>
      <input data-q type="text" role="combobox" aria-expanded="false" aria-controls="${id}" aria-autocomplete="list" aria-label="${K.esc(label)}" autocomplete="off" class="flex-1 min-w-[48px] h-6 px-1 bg-transparent outline-none text-fg placeholder:text-mute">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-mute pointer-events-none" aria-hidden="true"><path d="m7 15 5 5 5-5M7 9l5-5 5 5"/></svg>
    </div>`;
  const box = el.querySelector('[data-box]'), chipsEl = el.querySelector('[data-chips]'), q = el.querySelector('[data-q]');
  const menu = document.createElement('div');
  menu.id = id; menu.setAttribute('role', 'listbox'); menu.setAttribute('aria-multiselectable', 'true');
  menu.className = 'kit-menu hidden fixed z-50 max-h-64 overflow-y-auto p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]';
  (el.closest('dialog') || document.body).appendChild(menu); // inside a modal the list must live in the dialog (top layer)
  const isOpen = () => !menu.classList.contains('hidden');
  const chips = () => {
    chipsEl.innerHTML = sel.map((v, i) => `<span class="inline-flex items-center gap-1 max-w-full h-6 pl-2 pr-0.5 rounded-lg border border-line bg-raise text-[12.5px] font-medium text-fg"><span class="truncate">${K.esc(name(v))}</span><button type="button" data-rm="${i}" aria-label="Remove ${K.esc(name(v))}" title="Remove" class="grid place-items-center shrink-0 w-5 h-5 rounded text-red-500 hover:bg-red-500/10">${KIT_X}</button></span>`).join('');
    q.placeholder = sel.length ? '' : placeholder;
  };
  const list = () => {
    const s = q.value.trim().toLowerCase(), vis = opts.filter(([, l]) => l.toLowerCase().includes(s));
    menu.innerHTML = vis.length ? vis.map(([v, l]) => { const on = sel.includes(v); return `<button type="button" role="option" aria-selected="${on}" data-v="${opts.findIndex(o => o[0] === v)}" class="w-full flex items-center gap-2 h-7 px-2 rounded-lg text-left text-soft hover:bg-hover hover:text-fg"><span class="grid place-items-center shrink-0 w-3.5 h-3.5 rounded-[4px] border ${on ? 'bg-accent border-accent text-white' : 'border-line2'}">${on ? KIT_CHECK.replace('w-3.5 h-3.5', 'w-2.5 h-2.5') : ''}</span><span class="truncate">${K.esc(l)}</span></button>`; }).join('') : '<p class="px-2 py-3 text-center text-mute">Tidak ada pilihan yang cocok.</p>';
    kitMark(menu, q.value);
  };
  const place = () => { const r = box.getBoundingClientRect(); Object.assign(menu.style, { left: r.left + 'px', width: r.width + 'px' }); menu.style.top = kitTop(r, menu.offsetHeight) + 'px'; };
  const open = () => { document.dispatchEvent(new CustomEvent('kit:popover', { detail: menu })); list(); menu.classList.remove('hidden'); place(); q.setAttribute('aria-expanded', 'true'); };
  const close = () => { menu.classList.add('hidden'); q.setAttribute('aria-expanded', 'false'); };
  const change = () => { chips(); if (isOpen()) { list(); place(); } onChange(sel); };
  const toggle = v => { sel = sel.includes(v) ? sel.filter(x => x !== v) : [...sel, v]; q.value = ''; change(); };
  box.addEventListener('click', e => {
    e.stopPropagation();
    const rm = e.target.closest('[data-rm]');
    if (rm) { sel.splice(+rm.dataset.rm, 1); change(); q.focus(); return; }
    q.focus(); if (!isOpen()) open();
  });
  q.addEventListener('input', () => { if (!isOpen()) open(); else { list(); } });
  q.addEventListener('keydown', e => {
    if (e.key === 'Backspace' && !q.value && sel.length) { sel.pop(); change(); }
    else if (e.key === 'Enter') { e.preventDefault(); const first = menu.querySelector('[data-v]'); if (isOpen() && first) toggle(opts[+first.dataset.v][0]); }
    else if (e.key === 'Escape' && isOpen()) { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (!isOpen()) open(); menu.querySelector('[data-v]')?.focus(); }
  });
  menu.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-v]'); if (b) { toggle(opts[+b.dataset.v][0]); q.focus(); } });
  menu.addEventListener('keydown', e => {
    const items = [...menu.querySelectorAll('[data-v]')], i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); (items[i + (e.key === 'ArrowDown' ? 1 : -1)] || (e.key === 'ArrowUp' ? q : items[i]))?.focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); q.focus(); }
  });
  document.addEventListener('click', e => { if (!el.contains(e.target) && !menu.contains(e.target)) close(); });
  document.addEventListener('kit:popover', e => { if (e.detail !== menu) close(); });
  addEventListener('scroll', e => { if (isOpen() && !menu.contains(e.target)) close(); }, true);
  chips();
  return { get: () => sel, set: v => { sel = [...v]; q.value = ''; change(); }, setError: on => box.classList.toggle('!border-red-500', !!on) };
}
// File field: one file in a field-sized box (button "Pilih file" + name + red x), for forms where a large drop zone is too much.
// accept = '.pdf,.jpg', maxMB. onChange(file | null). Returns { get, clear, setError }.
// Single-pick suggest field in the kit dropdown style (same menu and option look as kitDropdown):
// type to filter (matches highlighted), ↑/↓ to move, Enter to pick, Esc to close; the value stays editable text.
// Search dropdown markup for kitSuggest: field with a search icon left, chevrons right, and its option list (id + 'List').
// Pass the result to kitSuggest(input, list, opts); disabled = true locks it (grey, kit.css).
function kitSuggestField(id, placeholder = 'Cari', { disabled = false } = {}) {
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true">${d}</svg>`;
  // the X (data-sclear) shows while the field has a value (kit.css, :placeholder-shown) and empties it; kitSuggest wires it
  return `<div class="relative"><input id="${id}" role="combobox" aria-expanded="false" aria-controls="${id}List" aria-autocomplete="list" autocomplete="off" placeholder="${K.esc(placeholder)}" ${disabled ? 'disabled' : ''} class="w-full h-9 pl-9 pr-14 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute">`
    + `<button type="button" data-sclear aria-label="Clear" title="Clear" class="absolute right-7 top-1/2 -translate-y-1/2 place-items-center w-5 h-5 rounded text-mute hover:text-fg hover:bg-hover">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button>`
    + `<span class="absolute left-3 top-1/2 -translate-y-1/2 text-mute pointer-events-none">${ic('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>')}</span>`
    + `<span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-mute pointer-events-none">${ic('<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>')}</span>`
    + `<div id="${id}List" role="listbox" class="kit-menu hidden absolute z-30 left-0 right-0 top-full mt-1 max-h-64 overflow-y-auto p-1 rounded-lg border border-line bg-card text-fg shadow-lg text-[13px]"></div></div>`;
}
function kitSuggest(inp, list, opts, { html, searchText = o => o } = {}) {
  let act = -1;
  const xBtn = inp.parentElement?.querySelector('[data-sclear]');
  if (xBtn && !xBtn.dataset.wired) { // empties the field (value, and any pick it filled in), then back to the input
    xBtn.dataset.wired = '1';
    xBtn.addEventListener('click', ev => { ev.preventDefault(); inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); });
  }
  const shown = () => { const q = inp.value.trim().toLowerCase(); return opts.filter(o => searchText(o).toLowerCase().includes(q)); };
  const render = () => {
    const v = shown(), q = inp.value.trim().toLowerCase();
    act = Math.min(act, v.length - 1);
    list.innerHTML = v.length ? v.map((o, i) => `<button type="button" role="option" id="${list.id}${i}" tabindex="-1" aria-selected="${o === inp.value}" data-v="${K.esc(o)}" class="w-full flex gap-2 px-2 rounded-lg text-left hover:bg-hover ${html ? 'items-start py-1.5 leading-5' : 'items-center h-7'} ${i === act ? 'bg-hover' : ''} ${o === inp.value ? 'text-accent font-medium' : 'text-soft hover:text-fg'}">${html ? html(o) : `<span data-t class="truncate">${K.esc(o)}</span>`}</button>`).join('')
      : '<p class="px-2 py-1.5 text-mute">Tidak ada yang cocok.</p>';
    if (q) list.querySelectorAll('[data-v] [data-t]').forEach(sp => kitMark(sp, q));
    act >= 0 ? inp.setAttribute('aria-activedescendant', `${list.id}${act}`) : inp.removeAttribute('aria-activedescendant');
    list.querySelector('.bg-hover')?.scrollIntoView({ block: 'nearest' });
  };
  const open = () => { if (list.classList.contains('hidden')) document.dispatchEvent(new CustomEvent('kit:popover', { detail: list })); render(); list.classList.remove('hidden'); inp.setAttribute('aria-expanded', 'true'); };
  const close = () => { list.classList.add('hidden'); inp.setAttribute('aria-expanded', 'false'); act = -1; };
  document.addEventListener('kit:popover', e => { if (e.detail !== list) close(); });
  const pick = v => { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); close(); };
  inp.addEventListener('focus', open);
  inp.addEventListener('click', open);
  inp.addEventListener('input', () => { act = -1; if (!list.classList.contains('hidden') || document.activeElement === inp) open(); });
  inp.addEventListener('keydown', e => {
    const n = shown().length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.classList.contains('hidden')) open(); act = n ? (act + (e.key === 'ArrowDown' ? 1 : n - 1 + (act < 0 ? 1 : 0))) % n : -1; render(); }
    else if (e.key === 'Enter' && act >= 0 && !list.classList.contains('hidden')) { e.preventDefault(); pick(shown()[act]); }
    else if (e.key === 'Escape' && !list.classList.contains('hidden')) { e.preventDefault(); close(); }
  });
  inp.addEventListener('blur', close);
  list.addEventListener('mousedown', e => e.preventDefault()); // keep focus in the input while clicking an option
  list.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) pick(b.dataset.v); });
}
function kitFileField(el, { accept = '', maxMB = 5, label = 'File', placeholder = 'Belum ada file dipilih', onChange = () => {} } = {}) {
  let file = null;
  const id = 'kf' + Math.random().toString(36).slice(2, 8);
  const exts = accept.split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  el.innerHTML = `<div data-box class="relative flex items-center gap-2 h-9 pl-3 pr-1 rounded-lg border border-line bg-field focus-within:border-line3">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0 text-mute" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
      <span data-name class="flex-1 min-w-0 truncate text-mute">${K.esc(placeholder)}</span>
      <button type="button" data-rm aria-label="Remove file" title="Remove file" class="hidden grid place-items-center shrink-0 w-6 h-6 rounded-lg text-red-500 hover:bg-red-500/10">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button>
      <label for="${id}" data-choose class="shrink-0 grid place-items-center h-7 px-3 rounded-lg border border-line bg-card text-soft hover:bg-hover cursor-pointer">Choose File</label>
      <button type="button" data-view class="hidden shrink-0 items-center gap-1.5 h-7 px-3 rounded-lg border border-line bg-card text-soft hover:bg-hover"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/></svg>View Document</button>
      <input id="${id}" type="file" class="sr-only" ${accept ? `accept="${K.esc(accept)}"` : ''} aria-label="${K.esc(label)}">
    </div>
    <p data-hint class="mt-1 text-[12px] text-mute">${K.esc([exts.map(x => x.replace('.', '').toUpperCase()).join(', '), `maks. ${maxMB} MB`].filter(Boolean).join(' · '))}</p>`;
  const box = el.querySelector('[data-box]'), input = el.querySelector('input'), nameEl = el.querySelector('[data-name]'), rm = el.querySelector('[data-rm]'), hint = el.querySelector('[data-hint]');
  const hintText = hint.textContent;
  const choose = el.querySelector('[data-choose]'), viewBtn = el.querySelector('[data-view]');
  let locked = false; // setLocked: no X or Choose File, a View button opens the document in kitPreview
  const paint = (err = '') => {
    nameEl.innerHTML = file ? `<span class="text-fg">${K.esc(file.name)}</span>${file.size ? ` <span class="text-mute">· ${size(file.size)}</span>` : ''}` : K.esc(placeholder);
    nameEl.classList.toggle('text-mute', !file);
    nameEl.toggleAttribute('data-ph', !file);
    rm.classList.toggle('hidden', !file || locked); // a class, not the hidden attribute: .grid would override it
    choose.classList.toggle('hidden', locked);
    viewBtn.classList.toggle('hidden', !(locked && file)); viewBtn.classList.toggle('inline-flex', !!(locked && file));
    hint.textContent = err || hintText;
    hint.classList.toggle('text-red-500', !!err); hint.classList.toggle('text-mute', !err);
    box.classList.toggle('!border-red-500', !!err);
  };
  const pick = f => {
    if (!f || locked) return;
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    const err = exts.length && !exts.includes(ext) ? `${f.name}: format tidak didukung.` : f.size > maxMB * 1048576 ? `${f.name}: ukuran lebih dari ${maxMB} MB.` : '';
    if (!err) { file = f; onChange(file); }
    input.value = ''; paint(err);
  };
  input.addEventListener('change', () => pick(input.files[0]));
  box.addEventListener('dragover', e => { e.preventDefault(); box.classList.add('!border-accent'); });
  box.addEventListener('dragleave', () => box.classList.remove('!border-accent'));
  box.addEventListener('drop', e => { e.preventDefault(); box.classList.remove('!border-accent'); pick(e.dataTransfer.files[0]); });
  rm.addEventListener('click', () => { file = null; paint(); onChange(null); input.focus(); });
  viewBtn.addEventListener('click', async () => {
    const blob = file instanceof Blob, url = blob && URL.createObjectURL(file), download = blob ? { href: url, name: file.name } : null;
    if (file.page) return kitPreview({ title: file.name, sub: label, download, pages: [file.page] }); // sample file with its page
    if (blob && /\.pdf$/i.test(file.name)) { const pages = await kitPdfPages(url); return kitPreview({ title: file.name, sub: label, download, ...(pages ? { pages } : { body: kitPdfFrame(url, file.name) }) }); }
    // shortcut: a file saved earlier is only a name here (no file server yet), so the preview is a placeholder page
    kitPreview({ title: file.name, sub: label, download, pages: [`<h1 style="margin:0 0 12px;font-size:18px;font-weight:600">${K.esc(file.name)}</h1><p>${K.esc(label)}</p><p style="color:#777">${blob ? 'Pratinjau hanya tersedia untuk PDF. Gunakan Download untuk membuka file ini.' : 'Pratinjau isi dokumen tersedia setelah file tersimpan di server.'}</p>`] });
  });
  // set({ name }): show a file saved earlier (only its name is known)
  return { get: () => file, set: f => { file = f; paint(); }, clear: () => { file = null; paint(); }, setError: msg => paint(msg),
    setLocked: on => { locked = !!on; input.disabled = locked; box.classList.toggle('!bg-raise', locked); box.classList.toggle('cursor-not-allowed', locked); paint(); } };
}
// Search clear (x), as in ONE FIS: put after a search input; shown only while it has text (kit.css), a click empties it,
// re-runs its own filter (input event) and focuses it. Runs for every input[type=search] on the page at load; call it for search fields added later.
function kitSearchClear(input) {
  if (input.dataset.kitClear) return;
  input.dataset.kitClear = '1';
  if (!input.placeholder) input.placeholder = ' '; // the x hides via :placeholder-shown
  input.insertAdjacentHTML('afterend', `<button type="button" class="in-clear shrink-0 place-items-center w-5 h-5 -mr-1 rounded text-mute hover:text-fg hover:bg-hover" aria-label="Clear search" title="Clear">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button>`);
  input.nextElementSibling.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });
}
document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('input[type=search]').forEach(kitSearchClear));
// Search hit highlight (as ONE FIS hl()): wraps each case-insensitive match of q in the text of el (skips svg) in <mark>.
function kitMark(el, q) {
  q = (q || '').trim().toLowerCase();
  if (!q) return;
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg, mark, script') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = [];
  while (walk.nextNode()) if (walk.currentNode.nodeValue.toLowerCase().includes(q)) nodes.push(walk.currentNode);
  nodes.forEach(n => {
    const t = n.nodeValue, low = t.toLowerCase(), frag = document.createDocumentFragment();
    let i = 0, j;
    while ((j = low.indexOf(q, i)) !== -1) {
      frag.append(t.slice(i, j));
      const m = document.createElement('mark'); m.className = 'rounded-[3px] bg-accent/20 text-fg'; m.textContent = t.slice(j, j + q.length); frag.append(m);
      i = j + q.length;
    }
    frag.append(t.slice(i));
    n.replaceWith(frag);
  });
}

// Once a record is saved (kitSaved marks its area with data-saved), its disabled or locked (inert) fields with no value
// show "-" instead of their placeholder; dropdown and file placeholders ([data-ph]) do the same from kit.css. Before that
// a disabled field keeps its placeholder: it waits for another field. The original placeholder comes back when it opens.
function kitSaved(root = document.querySelector('main'), on = true) { root?.toggleAttribute('data-saved', on); }
(function kitDash() {
  const run = () => document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(i => {
    if ((i.disabled || i.closest('[inert]')) && i.closest('[data-saved]')) { if (i.placeholder !== '-') { i.dataset.phOrig = i.placeholder; i.placeholder = '-'; } }
    else if (i.placeholder === '-' && 'phOrig' in i.dataset) i.placeholder = i.dataset.phOrig; // not data-ph: kit.css hides text marked data-ph
  });
  let queued = false;
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; run(); }); } })
    .observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled', 'inert', 'class', 'data-saved'] });
  run();
})();
