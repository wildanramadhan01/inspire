# ONE FIS Design Kit

Komponen HTML + Tailwind dari prototype ONE FIS, tanpa data dummy. Aturan lengkapnya ada di [../DESIGN.md](../DESIGN.md).

Buka [index.html](index.html) di browser. Setiap komponen punya halaman sendiri di menu samping. Isi halamannya:

- **Jenis:** semua varian komponen.
- **Contoh implementasi:** komponen dipakai bersama komponen lain seperti di halaman aplikasi.
- **Lihat kode:** markup dan JS setiap contoh, dengan tombol Salin.

| Halaman | Isi |
|---|---|
| `index.html` | Pengantar: cara pakai, daftar komponen, warna, tipografi |
| `button.html` | Primary, secondary, ghost, danger, dengan ikon, ikon saja, disabled, ukuran dialog |
| `datepicker.html` | Tanggal di form, default hari ini, rentang Mulai – Sampai, error |
| `field.html` | Teks, wajib diisi, pencarian, error, prefix/suffix, tanggal, read only, disabled, textarea, upload file (field dan area unggah), pilih banyak menjadi chip |
| `dropdown.html` | Pilih satu, pilih banyak, nilai awal, disabled |
| `checkbox.html` | Belum/sudah dicentang, indeterminate, disabled, dengan deskripsi |
| `radio.html` | Radio, radio card, dipilih, disabled, error |
| `toggle.html` | Aktif, nonaktif, dengan label, disabled |
| `badge.html` | Default (soft), Secondary (solid), Outline × 8 warna, Rounded dan Square, ukuran sm/md, dengan titik, status, matriks semua kombinasi |
| `card.html` | Card dasar, dengan header, KPI naik/turun, section card |
| `table.html` | Toolbar standar (searchbar + date picker), tabel HTML, sort dan pagination, filter kolom, kolom sticky + Action (satu ikon atau menu ⋯), empty state, baris bisa diurutkan (drag) |
| `step-bar.html` | Langkah pertama, tengah, semua selesai |
| `tab.html` | Garis bawah, dengan jumlah, segmented |
| `upload.html` | Satu file, banyak file, dengan judul field, batas ukuran |
| `toast.html` | Sukses, gagal, info, unduhan (kitDownload) |
| `info-bar.html` | Bar informasi di atas form dan di dalam popup konfirmasi |
| `menu.html` | Item, aksi berbahaya, tombol ⋯ dan tombol dengan panah (kitPopover) |
| `accordion.html` | Item tertutup/terbuka, tanda Terbaru, riwayat perubahan data |
| `timeline.html` | Riwayat kejadian vertikal: satu kejadian, dengan catatan, Status History |
| `editor.html` | Toolbar, halaman dokumen, editor RKS dengan sorotan |
| `navbar.html` | Tombol ikon, breadcrumb, popup notifikasi, popup update aplikasi, popup profil |
| `sidebar.html` | Header brand, pencarian, label grup, item, item aktif, badge, sub-menu, grup dilipat, mode ringkas, footer |
| `section.html` | Header section, tile statistik, tile progress, tile Active/Inactive, timeline; contoh Analytics Overview, Shipment Summary, Order Preparation, Alert, Tren Pengiriman |
| `list-detail.html` | Daftar kartu di kiri, detail item terpilih di kanan |
| `popup-konfirmasi.html` | Hapus, setujui, tolak dengan alasan, buang perubahan, simpan |
| `popup-keputusan.html` | Approve dan Reject dengan catatan/alasan dan lampiran (kitDecision) |
| `popup-form.html` | Form sederhana, dengan section, dengan upload file, dengan tab |
| `popup-detail.html` | Detail sederhana, detail dengan section, preview dokumen |

## File

| File | Fungsi | Perlu disalin ke proyek lain? |
|---|---|---|
| `tokens.css` | Warna sebagai variabel `:root` dan dark mode (`.dark` pada `<html>`) | Ya |
| `tailwind.config.js` | Warna Tailwind (`bg-card`, `text-mute`, `bg-accent`, `bg-accenthover`, …) dari token | Ya |
| `kit.css` | Checkbox `.cb`, radio `.rb` dan radio card `.rbc`, toggle `.tog`, dropdown `.ddb`, focus ring | Ya |
| `kit.js` | `kitBadge`, `kitSidebar`, `kitPopover`, `kitNotif`, `kitUpdates`, `kitDropdown`, `kitTagSelect`, `kitFileField`, `kitDateField`, `kitDateRange`, `kitTable`, `kitTile`, `kitBar`, `kitTimeline`, `kitSteps`, `kitTabs`, `kitUpload`, `kitConfirm`, `kitDecision`, `kitToast`, `kitDownload`, `kitDialog`, `kitPreview`, `kitTheme`, dan perilaku toggle | Ya |
| `shell.js` | Kerangka halaman dokumentasi ini (menu, judul, Lihat kode) | Tidak |
| `*.html` | Halaman dokumentasi | Tidak |

## Ukuran

- Semua field dan tombol: tinggi **36px** (`h-9`), radius `rounded-lg` (8px). Ini mencakup field form, dropdown `.ddb`, tanggal, upload file, chip, pencarian dan rentang tanggal di toolbar tabel, pencarian di popup filter dan sidebar, Baris per halaman, serta tombol pagination.
- Pengecualian **28px** (`h-7`): tombol ikon di baris tabel dan navbar, tombol di dalam field (Pilih file), dan baris item di menu/dropdown.

- **Radius: satu ukuran, 8px (`rounded-lg`)** untuk semua komponen: section, card, tile, tombol, field, dropdown `.ddb`, tabel, popup, item menu sidebar. Pengecualian: bentuk pill/lingkaran (`rounded-full`: badge Rounded, avatar, toggle, titik status), badge Square (`rounded-md`), checkbox (4px), dan tombol ikon 20px (`rounded`).

## Pakai di website lain

1. Salin `tokens.css`, `kit.css`, `tailwind.config.js`, dan `kit.js`.
2. Di `<head>`:

```html
<link rel="stylesheet" href="kit/tokens.css">
<link rel="stylesheet" href="kit/kit.css">
<script src="https://cdn.tailwindcss.com/3.4.17"></script>
<script src="kit/tailwind.config.js"></script>
```

3. Sebelum `</body>`, tambahkan `<script src="kit/kit.js"></script>`, lalu salin markup dan JS dari "Lihat kode" di halaman komponen.

## API kit.js

| Fungsi | Pemakaian |
|---|---|
| `kitSearchClear(input)`, `kitMark(el, q)` | Tombol x di searchbar (otomatis untuk setiap `input[type=search]` saat halaman dimuat; panggil manual untuk searchbar yang dibuat belakangan) dan highlight kata yang dicari, sama seperti ONE FIS. |
| `kitBadge(teks, { variant, color, shape, size, dot })` | `variant = 'default' \| 'secondary' \| 'outline'`, `color = gray \| blue \| red \| yellow \| green \| purple \| pink \| orange` atau nama status (`success`, `warning`, `danger`, `info`, `neutral`), `shape = 'rounded' \| 'square'`, `size = 'sm' \| 'md'`. Mengembalikan HTML. Tanpa `variant` = Default (soft), gaya standar status di tabel; `secondary` = solid. |
| `kitSidebar(el, groups, active, { collapsible })` | `groups = [{ label, open, items: [{ label, href, icon, badge, children }] }]`. Item dengan `href === active` diberi warna brand; parent dari item aktif terbuka sendiri. `collapsible: true` membuat grup bisa dilipat. Kelas `kit-rail` pada `<aside>` = mode ringkas (ikon saja). |
| `kitPopover(btn, panel, { align, onOpen })` | Popup di bawah tombol (panel: `fixed z-[60] hidden …`). Tertutup saat klik di luar, Esc, resize, atau scroll. Hanya satu terbuka. Mengembalikan `{ open, close }`. |
| `kitNotif(btn, panel, items, { onOpenItem })` | Popup notifikasi navbar. `items = [{ text, time, source, unread }]`; tombol berisi `<span data-dot hidden>`. Mengembalikan `{ add, unread }`. |
| `kitUpdates(btn, panel, versions, { name })` | Popup update aplikasi + popup catatan rilis. `versions = [{ v, date, title, unread, items: { new, fix, ui } }]`. |
| `kitTile({ label, value, unit, sub, dot, total })`, `kitBar(n, total, cls)`, `kitTimeline(ol, stages, total, { bp, pct })` | Bahan section dashboard. `kitTile`/`kitBar` mengembalikan HTML; `kitTimeline` mengisi `<ol>`. `kitFmt`/`kitPct` memformat angka dan persen. |
| `kitDropdown(btn, opts, { multi, selected, onChange })` | `opts = [[value, label]]`. Mengembalikan `{ get, set }`. Di dalam popup, menu otomatis ditaruh di dalam `<dialog>`. |
| `kitTagSelect(el, opts, { selected, placeholder, label, onChange })` | Pilih banyak; item terpilih tampil sebagai chip di dalam field dengan x merah untuk menghapus. Ketik untuk mencari, Enter memilih hasil pertama, Backspace menghapus chip terakhir. Mengembalikan `{ get, set, setError }`. |
| `kitFileField(el, { accept, maxMB, label, placeholder, onChange })` | Upload satu file seukuran field: tombol Pilih file, nama + ukuran, x merah untuk menghapus, tarik-lepas, cek format dan ukuran. `onChange(file \| null)`. Mengembalikan `{ get, clear, setError }`. |
| `kitDateField(el, { label, prefix, value, def, form, onChange })` | Tanggal dd/mm/yyyy dengan mekanisme ONE FIS: diketik per bagian (hari → bulan → tahun, Backspace/←/→/"/", klik memilih bagian, tempel, Alt+↓ kalender) atau dipilih dari kalender (hari, bulan, tahun). Nilai `'yyyy-mm-dd'`, `''` (kosong), atau `null` (format salah). x mengembalikan ke `def`. Mengembalikan `{ get, set, setError }`. |
| `kitDateRange(el, { start, end, def, maxDays, label, errorEl, onChange })` | Rentang Mulai – Sampai, default hari ini. Validasi dan teks error sama dengan ONE FIS (format, kosong, sampai sebelum mulai, `maxDays`); `errorEl` menaruh pesan di elemen lain (kitTable: baris di bawah toolbar). `onChange({ start, end, error })`. `kitIso(n)`, `kitDmy(v)`, dan `kitPeriod(s, e)` membantu format tanggal. |
| `kitTable(table, cols, rows, { perPage, perOptions, render, numbered, empty, filterLabel, stickyLeft, actions, onAction, toolbar, resizable })` | `resizable: true` menambah garis kecil di antara judul kolom (seperti ONE FIS): geser atau ←/→ untuk mengubah lebar dua kolom yang bersebelahan, klik dua kali untuk kembali ke lebar awal; lebar tetap tersimpan saat sort, filter, dan pindah halaman. `cols = [[key, label, sortable, filter]]`. `filter = true` menambahkan ikon filter kolom (daftar checkbox, pencarian bila lebih dari 6 pilihan, x merah untuk menghapus). Pakai untuk kolom berisi data pasti (status, kapasitas, nama, kota), bukan nilai unik seperti kode. Kolom selalu selebar isinya; jika total kolom melebihi frame tabel, pembungkus tabel mendapat kelas `.scroll-x` dan muncul scrollbar horizontal tipis seperti ONE FIS (gaya scrollbar ada di `kit.css`). `stickyLeft: n` membuat No. dan n kolom pertama tetap terlihat saat digeser. `actions: row => [{ key, label, icon, danger, tone }]` menambah kolom Action sticky di kanan (`danger` = merah dengan garis pemisah di atasnya, untuk aksi hapus; `tone: 'red' | 'green'` = warna saja tanpa garis): satu aksi = ikon langsung, lebih dari satu = tombol ⋯ dengan popup; `onAction(key, row)` dipanggil saat diklik. **Standar:** setiap tabel data memakai `toolbar: { date: key, label, maxDays, search }` (search: semua kolom secara default, `[keys]` untuk membatasi, `false` untuk menyembunyikan), yang menampilkan searchbar dan rentang tanggal di `[data-toolbar]`, serta periode di `[data-period]`. Seperti ONE FIS, pencarian mencocokkan teks yang tampil di sel, kata yang cocok di-highlight, dan ada tombol x untuk mengosongkan. **Footer** (seperti Loading Order List) dirender otomatis di `[data-footer]`: "Menampilkan 1 sampai 10 dari 124 data", nomor halaman dengan ‹ › dan …, serta "Baris per halaman" (`perOptions`, default 10 / 50 / 100; `perPage` default 10). Mengembalikan `{ refresh, setRows, filters }`. |
| `kitSteps(el, labels, current)` | `current` mulai dari 1. Isi `labels.length + 1` untuk menandai semua selesai. |
| `kitToast(pesan, jenis)` | `jenis = 'success' \| 'error' \| 'info'`. |
| `kitTabs(el, { onChange })` | `el` berisi `[role=tablist]` dengan tombol `[role=tab][aria-controls]` dan panel `[role=tabpanel]`. Panah kiri/kanan berpindah tab. Mengembalikan `{ show(i) }`. |
| `kitUpload(el, { accept, maxMB, multiple, hint, onChange })` | Area unggah dengan klik atau tarik-lepas; format dan ukuran dicek. Mengembalikan `{ get, set, clear }` (`set(files)` menampilkan file yang sudah ada). |
| `kitConfirm({ title, desc, ok, cancel, tone, reason })` | Popup konfirmasi. `tone = 'danger' \| 'warning' \| 'info' \| 'success'`. Hasilnya `true`/`false`; dengan `reason`, hasilnya teks alasan. |
| `kitDialog(dialogEl)` | Menutup lewat `[data-close]` atau klik latar. Mengembalikan `{ open, close }`. |
| `kitPreview({ title, sub, pages, body, download })` | **Standar popup preview dokumen.** `pages = [html]`: tiap halaman tampil di kertas A4 putih di atas latar abu-abu gelap; lebih dari satu halaman menampilkan thumbnail di kiri, scroll (wheel) berpindah halaman dan judul ikut menampilkan "Halaman X dari Y", klik thumbnail melompat ke halaman itu. `body = html`: isi bebas tanpa kertas (iframe PDF, gambar, tabel). `download = { href, name }` atau fungsi; tanpa `download` tombol Download disembunyikan. |
| `kitTheme(mode)` | `'light' \| 'dark' \| 'system'`, disimpan di `localStorage.theme`. |
| Toggle | `<button class="tog" role="switch" aria-checked="true">`. Klik membalik status dan memicu event `change`. |

## Produksi

Tailwind CDN hanya untuk prototype. Untuk produksi:

```bash
npx tailwindcss -c kit/tailwind.config.js -i input.css -o dist.css --minify
```

Di `input.css`, tambahkan `@tailwind base; @tailwind components; @tailwind utilities;`. Tambahkan juga `content` di `tailwind.config.js` agar memindai file HTML dan JS proyek Anda, termasuk `kit.js` karena kelasnya ditulis di dalam JS.

Ikon memakai SVG inline, jadi tidak bergantung pada CDN ikon.

## Catatan

- Font Inter dimuat dari Google Fonts. Di produksi, sebaiknya di-host sendiri.
- Lisensi template Kestrel yang disebut di DESIGN.md perlu dicek sebelum kit dipakai di proyek lain.
