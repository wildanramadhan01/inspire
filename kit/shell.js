/* Kit docs shell: sidebar menu, page header, theme switch, "Lihat kode" under every [data-demo], and running the <script type="text/kit"> examples.
   Only for these docs pages; your own site needs tokens.css, kit.css, tailwind.config.js and kit.js. Load after kit.js. */
const KIT_ICON = inner => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true">${inner}</svg>`;
const KIT_MENU = [
  { label: 'Mulai', items: [['Pengantar', 'index.html', '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>']] },
  { label: 'Komponen', items: [
    ['Button', 'button.html', '<rect x="3" y="7" width="18" height="10" rx="3"/>'],
    ['Field', 'field.html', '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10v4"/>'],
    ['Date Picker', 'datepicker.html', '<path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/>'],
    ['Dropdown', 'dropdown.html', '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>'],
    ['Checkbox', 'checkbox.html', '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>'],
    ['Radio', 'radio.html', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>'],
    ['Toggle', 'toggle.html', '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="2"/>'],
    ['Badge', 'badge.html', '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1"/>'],
    ['Card', 'card.html', '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18"/>'],
    ['Table', 'table.html', '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>'],
    ['Step Bar', 'step-bar.html', '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 12h10"/>'],
    ['Tab', 'tab.html', '<path d="M3 7h6l2-3h10v16H3z"/>'],
    ['Upload File', 'upload.html', '<path d="M12 3v12M7 8l5-5 5 5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>'],
    ['Toast', 'toast.html', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'],
    ['Info Bar', 'info-bar.html', '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'],
    ['Menu', 'menu.html', '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'],
    ['Accordion', 'accordion.html', '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/>'],
    ['Timeline Riwayat', 'timeline.html', '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10M11 5h9M11 19h9"/>'],
    ['Rich Text Editor', 'editor.html', '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>'],
  ] },
  { label: 'Layout', items: [
    ['Navbar', 'navbar.html', '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>'],
    ['Sidebar', 'sidebar.html', '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>'],
    ['Section Dashboard', 'section.html', '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>'],
    ['Daftar dan Detail', 'list-detail.html', '<rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="18" rx="1"/>'],
  ] },
  { label: 'Popup', items: [
    ['Popup Konfirmasi', 'popup-konfirmasi.html', '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'],
    ['Popup Keputusan', 'popup-keputusan.html', '<path d="M20 6 9 17l-5-5"/>'],
    ['Popup Form', 'popup-form.html', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h6"/>'],
    ['Popup Detail', 'popup-detail.html', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>'],
  ] },
];
(() => {
  const here = location.pathname.split('/').pop() || 'index.html';
  const page = document.getElementById('page'), body = document.body;
  // demo markup is captured before the examples render into it, so "Lihat kode" shows the markup you write
  const demos = [...document.querySelectorAll('[data-demo]')].map(el => [el, el.innerHTML]);
  body.insertAdjacentHTML('afterbegin', `<div id="scrim" class="hidden fixed inset-0 z-30 bg-black/40 lg:hidden"></div>
    <aside id="side" class="fixed inset-y-0 left-0 z-40 w-[232px] flex flex-col bg-side border-r border-line -translate-x-full lg:translate-x-0 transition-transform duration-200">
      <a href="index.html" class="flex items-center gap-2 h-12 px-4 border-b border-line"><span class="grid place-items-center w-6 h-6 rounded-lg bg-accent text-white text-[10.5px] font-semibold">OF</span><span class="text-[14px] font-medium">ONE FIS Kit</span></a>
      <div id="sideNav" class="flex-1 min-h-0"></div>
    </aside>`);
  kitSidebar(document.getElementById('sideNav'), KIT_MENU.map(g => ({ label: g.label, items: g.items.map(([label, href, ic]) => ({ label, href, icon: KIT_ICON(ic) })) })), here);
  const btn2 = 'h-9 px-4 rounded-lg border border-line bg-field text-soft hover:bg-hover';
  const main = document.createElement('main');
  main.className = 'lg:pl-[232px]';
  main.innerHTML = `<header class="lg:hidden sticky top-0 z-20 flex items-center gap-2 h-12 px-3 border-b border-line bg-side">
      <button id="menuBtn" type="button" aria-label="Buka menu" aria-controls="side" aria-expanded="false" class="grid place-items-center w-8 h-8 rounded-lg text-soft hover:bg-hover">${KIT_ICON('<path d="M4 6h16M4 12h16M4 18h16"/>')}</button>
      <span class="text-[14px] font-medium">ONE FIS Kit</span></header>
    <div class="mx-auto max-w-[1100px] px-3 sm:px-4 lg:px-5 py-5">
      <div class="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div class="min-w-0"><h1 class="text-[17px] sm:text-[19px] font-medium">${K.esc(body.dataset.title)}</h1><p class="mt-1 text-[13px] text-mute max-w-[680px]">${K.esc(body.dataset.desc || '')}</p></div>
        <div class="flex gap-1.5" role="group" aria-label="Tema"><button type="button" data-theme-btn="light" class="${btn2}">Terang</button><button type="button" data-theme-btn="dark" class="${btn2}">Gelap</button></div>
      </div>
    </div>`;
  body.appendChild(main);
  main.lastElementChild.appendChild(page);
  // mobile drawer
  const side = document.getElementById('side'), scrim = document.getElementById('scrim'), menuBtn = document.getElementById('menuBtn');
  const drawer = open => { side.classList.toggle('-translate-x-full', !open); scrim.classList.toggle('hidden', !open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => drawer(true));
  scrim.addEventListener('click', () => drawer(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') drawer(false); });
  document.querySelectorAll('[data-theme-btn]').forEach(b => b.addEventListener('click', () => kitTheme(b.dataset.themeBtn)));
  // "Lihat kode": the demo's HTML, plus its <script type="text/kit" id="…"> when data-js names one
  const dedent = s => { const ls = s.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n'); const pad = Math.min(...ls.filter(l => l.trim()).map(l => l.match(/^ */)[0].length)); return ls.map(l => l.slice(pad)).join('\n'); };
  demos.forEach(([el, html]) => {
    const js = el.dataset.js && document.getElementById(el.dataset.js)?.textContent;
    const d = document.createElement('details');
    d.className = 'mt-3';
    d.innerHTML = `<summary class="inline-flex items-center gap-1 text-[12.5px] text-mute hover:text-fg cursor-pointer select-none">Lihat kode</summary>
      <div class="relative mt-2"><button type="button" data-copy class="absolute top-2 right-2 h-6 px-2 rounded-lg border border-line bg-card text-[12px] text-soft hover:bg-hover">Salin</button><pre class="rounded-lg border border-line bg-raise p-3 pr-16 overflow-x-auto text-[12px] leading-relaxed"><code></code></pre></div>`;
    d.querySelector('code').textContent = dedent(html) + (js ? `\n\n<script>\n${dedent(js)}\n</script>` : '');
    el.after(d);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    navigator.clipboard?.writeText(b.nextElementSibling.textContent).then(() => kitToast('Kode disalin'), () => kitToast('Gagal menyalin kode', 'error'));
  });
  // run the examples: the code you see under "Lihat kode" is the code that runs
  document.querySelectorAll('script[type="text/kit"]').forEach(s => { try { new Function(s.textContent)(); } catch (err) { console.error(`Contoh ${s.id} gagal:`, err); } });
})();
