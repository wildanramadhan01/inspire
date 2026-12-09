/* Design Update (navbar, next to User Guide): daily patch notes of the important design and flow changes.
   Newest day first. Each item: kategori ('Desain' | 'Mekanisme Flow' | 'Lainnya'), judul, menu, ket, before / after (mini mockup
   HTML, theme tokens so it follows dark mode) and go = where the CTA leads:
     { href: page, role: role to switch to first, open: [steps clicked in order], target: element scrolled to and highlighted }
   A step or target is a selector, or { sel, has } = the first match whose text contains `has`.
   Load after kit/kit.js and before app.js. Add an entry for every design or flow change. */
const DESIGN_UPDATES = (() => {
  const B = (t, color, variant) => kitBadge(t, { color, variant });
  const btn = (t, { primary = false, off = false, ring = false } = {}) => `<span class="inline-flex items-center h-7 px-2.5 rounded-lg text-[12px] whitespace-nowrap ${primary ? 'bg-accent text-white' : 'border border-line bg-field text-soft'}${off ? ' opacity-45' : ''}${ring ? ' ring-2 ring-accent/40' : ''}">${t}</span>`;
  const row = (...x) => `<div class="flex flex-wrap items-center gap-1.5">${x.join('')}</div>`;
  const note = t => `<p class="mt-2 text-[11.5px] text-mute">${t}</p>`;
  const li = (who, b) => `<li class="flex items-center justify-between gap-2"><span class="text-soft">${who}</span>${b}</li>`;
  const list = (...x) => `<ul class="space-y-1.5">${x.join('')}</ul>`;
  const card = (title, sub, badge) => `<div class="flex items-start justify-between gap-2 p-2 rounded-lg border border-line bg-card"><span class="min-w-0"><span class="block font-medium truncate">${title}</span><span class="block text-[11.5px] text-mute truncate">${sub}</span></span>${badge || ''}</div>`;
  const dot = c => `<span class="inline-block w-2.5 h-2.5 rounded-full ${c}"></span>`;
  const kontrakWait = { sel: '#rkList [data-i]', has: 'Waiting Approval' };
  return [
    { date: '2026-12-09', items: [
      { kategori: 'Mekanisme Flow', menu: 'Rancangan Kontrak', judul: 'Status kontrak per role sesuai Flow Eksepsi',
        ket: 'Setiap tahap approval punya pemilik role. Role yang sedang mendapat giliran melihat Waiting Approval; role lain melihat In Progress.',
        before: list(li('Approver', B('Waiting', 'yellow')), li('Procurement', B('In Progress', 'blue')), li('Vendor', '<span class="text-mute">tidak ada</span>')) + note('Hanya Approver yang bisa melakukan approval.'),
        after: list(li('Procurement · tahap Procurement', B('Waiting Approval', 'yellow')), li('Approver · User Reviewer – Fungsi Lain', B('Waiting Approval', 'yellow')), li('Vendor · tahap Vendor', B('Waiting Approval', 'yellow'))) + note('Di luar gilirannya, role melihat In Progress.'),
        go: { href: 'rancangan-kontrak.html', role: 'Procurement', target: kontrakWait } },
      { kategori: 'Mekanisme Flow', menu: 'Rancangan Kontrak', judul: 'Approve maju per tahap, Reject mengikuti flow',
        ket: 'Approve memindahkan kontrak ke tahap berikutnya dan baru Signed setelah Procurement (Finalisasi 2). Reject kembali ke tahap sesuai panah merah di flow.',
        before: row(btn('Approve'), '→', B('Signed', 'green')) + `<div class="mt-1.5">${row(btn('Reject'), '→', B('Draft', 'gray'))}</div>`,
        after: row(btn('Approve'), '→', '<span class="text-soft">tahap berikutnya</span>', '→', '…', B('Signed', 'green')) + `<div class="mt-1.5">${row(btn('Reject di Vendor (Finalisasi)'), '→', '<span class="text-soft">Procurement (Finalisasi 1)</span>')}</div>`,
        go: { href: 'rancangan-kontrak.html', role: 'Procurement', open: [kontrakWait, '#rkT2', '#rkLa0'], target: '#rkP2' } },
      { kategori: 'Mekanisme Flow', menu: 'Semua menu', judul: 'Role Vendor (I-Vendor)',
        ket: 'Role baru untuk vendor: menu hanya Dashboard dan Rancangan Kontrak, form hanya dibaca, dan approval di tahap Vendor (review dokumen dan Finalisasi).',
        before: row(...['Konseptor', 'Procurement', 'Approver', 'Admin'].map(r => btn(r))),
        after: row(...['Konseptor', 'Procurement', 'Approver'].map(r => btn(r)), btn('Vendor', { primary: true }), btn('Admin')),
        go: { href: 'rancangan-kontrak.html', target: '#roleSwitch [data-role="Vendor"]' } },
      { kategori: 'Desain', menu: 'Rancangan Kontrak', judul: 'Lakukan Approval di paling kanan (role Procurement)',
        ket: 'Untuk Procurement, tombol tampil saat In Progress (nonaktif) dan Waiting Approval (aktif), serta tersembunyi di Draft dan Signed.',
        before: row(btn('Lakukan Approval', { primary: true }), btn('Update Kontrak')) + note('Hanya tampil saat giliran Approver.'),
        after: row(btn('Update Kontrak'), btn('Lakukan Approval', { primary: true, off: true })) + note('Nonaktif saat In Progress, aktif saat Waiting Approval.'),
        go: { href: 'rancangan-kontrak.html', role: 'Procurement', open: [{ sel: '#rkList [data-i]', has: 'In Progress' }], target: '#rkDoApv' } },
      { kategori: 'Desain', menu: 'Pengadaan, Rancangan Kontrak', judul: 'View Document berbentuk halaman kertas',
        ket: 'Semua View Document memakai pembaca dokumen kit: halaman putih di atas latar abu-abu, dengan thumbnail halaman di kiri bila lebih dari satu halaman.',
        before: `<div class="rounded-md bg-zinc-800 p-2"><div class="h-2 w-24 rounded bg-zinc-600 mb-2"></div><div class="h-16 rounded bg-white/90"></div></div>` + note('Viewer PDF bawaan browser.'),
        after: `<div class="flex gap-2 rounded-md bg-zinc-300 dark:bg-black/60 p-2"><div class="flex flex-col gap-1"><div class="w-6 h-8 rounded-sm bg-white ring-2 ring-accent"></div><div class="w-6 h-8 rounded-sm bg-white"></div></div><div class="flex-1 h-[72px] rounded-sm bg-white shadow"></div></div>` + note('Halaman kit dengan thumbnail dan "Halaman x dari n".'),
        go: { href: 'permintaan-pemilihan.html', open: [{ sel: '#pgList [data-i]', has: 'In Progress' }, '#dtSteps [data-step="4"]'], target: { sel: '#dtView button', has: 'View Document' } } },
      { kategori: 'Mekanisme Flow', menu: 'Pengadaan', judul: 'Pengadaan yang sudah disubmit menjadi mode view',
        ket: 'Setelah Submit (In Progress dan Signed), data tidak bisa diedit atau di-update oleh role mana pun dan tampil seperti tampilan Approver.',
        before: row(btn('Use Template'), btn('Save as Draft')) + `<div class="mt-2 h-7 rounded-lg border border-line bg-field"></div>` + note('Form tetap bisa diedit.'),
        after: `<dl class="grid grid-cols-2 gap-2"><div><dt class="text-[11px] text-mute">Judul Pengadaan</dt><dd class="font-medium">Pengadaan Barang…</dd></div><div><dt class="text-[11px] text-mute">Lokasi</dt><dd class="font-medium">FT Waingapu</dd></div></dl>` + note('Data tampil sebagai teks, tanpa tombol simpan.'),
        go: { href: 'permintaan-pemilihan.html', open: [{ sel: '#pgList [data-i]', has: 'In Progress' }], target: '#dtView' } },
      { kategori: 'Desain', menu: 'Rancangan Kontrak', judul: 'Catatan di Lacak Approval dan Anggota',
        ket: 'Penjelasan badge alur approval dan ikon tab vendor kini berupa kotak Catatan vertikal dengan judul.',
        before: row(B('Serial', 'gray', 'outline'), '<span class="text-mute">…</span>', B('Paralel', 'gray', 'outline'), '<span class="text-mute">…</span>'),
        after: `<p class="mb-1.5 font-semibold text-fg">Catatan</p><ul class="space-y-1"><li class="flex items-center gap-2">${B('Serial', 'gray', 'outline')}<span class="text-mute">satu per satu sesuai urutan</span></li><li class="flex items-center gap-2">${B('Paralel antar fungsi', 'gray', 'outline')}<span class="text-mute">fungsi berjalan bersamaan</span></li></ul>`,
        go: { href: 'rancangan-kontrak.html', open: ['#rkList [data-i]', '#rkT2', '#rkLa0'], target: '[aria-label="Catatan alur approval"]' } },
      { kategori: 'Desain', menu: 'Rancangan Kontrak', judul: 'Header kontrak menampilkan nama pembuat',
        ket: 'Subjudul di header kontrak menampilkan pembuat kontrak, bukan status (status sudah ada di daftar).',
        before: card('Kontrak Barang Pompa…', '004114-PK/… · RK (Konsultan) · In Progress'),
        after: card('Kontrak Barang Pompa…', '004114-PK/… · RK (Konsultan) · Wildan Ramadhan'),
        go: { href: 'rancangan-kontrak.html', open: ['#rkList [data-i]'], target: '#rkSub' } },
      { kategori: 'Desain', menu: 'Pengadaan', judul: 'Badge Draft abu-abu',
        ket: 'Status Draft di daftar Pengadaan memakai badge abu-abu agar tidak terbaca sebagai peringatan.',
        before: row(B('Draft', 'warning'), B('In Progress', 'info'), B('Signed', 'success')),
        after: row(B('Draft', 'gray'), B('In Progress', 'info'), B('Signed', 'success')),
        go: { href: 'permintaan-pemilihan.html', target: { sel: '#pgList [data-i]', has: 'Draft' } } },
      { kategori: 'Lainnya', menu: 'Pengadaan, Rancangan Kontrak', judul: 'Tabel Anggota tanpa footer pagination',
        ket: 'Tabel di tab Anggota menampilkan semua baris tanpa footer jumlah data dan navigasi halaman.',
        before: `<div class="rounded border border-line"><div class="h-12"></div><div class="flex justify-between px-2 py-1 border-t border-line text-[11px] text-mute"><span>1–5 dari 5</span><span>‹ 1 ›</span></div></div>`,
        after: `<div class="rounded border border-line"><div class="h-12"></div></div>`,
        go: { href: 'rancangan-kontrak.html', open: ['#rkList [data-i]', '#rkT1'], target: '#rkTeam' } },
    ] },
    { date: '2026-12-08', items: [
      { kategori: 'Mekanisme Flow', menu: 'Pengadaan', judul: 'Buat Pengadaan hanya berisi Detail Pengadaan',
        ket: 'Halaman Buat hanya untuk mengisi Detail Pengadaan. Anggota, RKS, Dokumen Pendukung dan Persetujuan diisi dari daftar setelah Save as Draft.',
        before: row(...['Detail', 'Anggota', 'RKS', 'Dokumen', 'Persetujuan'].map((s, i) => btn(`${i + 1} ${s}`, { primary: !i }))),
        after: row(btn('Back'), btn('Use Template'), btn('Save as Draft', { primary: true })) + note('Hanya form Detail Pengadaan; tombol di kanan atas.'),
        go: { href: 'permintaan-pemilihan.html', target: '#newBtn' } },
      { kategori: 'Desain', menu: 'Rancangan Kontrak', judul: 'Tab folder vendor dengan ikon progres',
        ket: 'Setiap vendor punya tab folder sendiri dengan ikon progres di kanan nama: selesai, berjalan, giliran Anda, atau Draft.',
        before: row(btn('● CV Sumber Rejeki'), btn('● PT Tirta Jaya')),
        after: row(btn(`CV Sumber Rejeki ${dot('bg-emerald-500')}`), btn(`PT Tirta Jaya ${dot('bg-amber-500')}`), btn(`PT Mitra ${dot('bg-accent')}`)),
        go: { href: 'rancangan-kontrak.html', open: ['#rkList [data-i]', '#rkT1'], target: '#rkVTabs' } },
    ] },
  ];
})();
