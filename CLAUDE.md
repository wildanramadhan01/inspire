# CLAUDE.md — panduan untuk AI di prototipe INSPIRE (docgen)

Dokumen ini dibaca AI sebelum bekerja di repo ini. Isinya aturan yang sudah dipakai di kode. Kalau ada yang bertentangan dengan permintaan user, tanyakan dulu.

## 1. Sumber acuan

- **SolDes INSPIRE Fase 1 – Modul PPL (Draft v0.3)** adalah acuan untuk layar dan alur PPL. Teks dan gambar ada di `refrences/soldes-ppl/` (folder ini di-ignore git, hanya lokal).
- Kalau teks dan diagram SolDes berbeda, teks (BR-xx, Tabel 9 Kondisi – Status) yang dipakai. Tanya user sebelum mengikuti diagram.
- Item yang masih terbuka di SolDes (mis. O16 mapping KBUP, O17 matriks approval, H1–H3 Holding) jangan diisi asumsi. Tanya PGC atau user.

## 2. Wajib setiap perubahan desain atau flow

1. **Catat di `design-updates.js`** (popup Design Update di navbar). Setiap perubahan desain, alur, atau mekanisme dicatat.
   - Entri ditaruh di tanggal hari itu. Tanggal terbaru di atas, dan setiap entri punya field `date`, `items`.
   - Isi entri: `kategori` (`Desain` | `Mekanisme Flow` | `Lainnya`), `menu`, `judul`, `ket`, `before` dan `after` (mini mockup HTML memakai token tema agar ikut dark mode), dan `go`.
   - `go` = `{ href, role?, open: [langkah klik], target }`. Cek bahwa tautannya benar-benar membuka halaman dan menyorot target.
   - Perubahan kecil yang tidak terlihat user (refactor, perbaikan internal) tidak dicatat.
   - Perubahan pada fitur Design Update itu sendiri (popup, tombol, badge) tidak dicatat.
2. **Pakai skill UI** untuk setiap tugas UI, sesuai preferensi pemilik proyek: `/better-interface` dan `/transitions-dev`.
3. **Jangan commit** kecuali user meminta.

## 3. Verifikasi

- Cek sintaks setiap file JS yang diubah: `node --check <file>.js`.
- Untuk perubahan yang terlihat di browser, jalankan server (`.claude/launch.json`, nama `docgen-static`, port 5173) dan cek di browser.
- **Cache browser:** file JS sering tersimpan di cache. Setelah edit, muat ulang dengan `fetch(url, {cache:'reload'})` lalu `location.reload()`, atau tambahkan `?v=n` di URL. Kalau yang tampil masih versi lama, cek isi file dengan `fetch(..., {cache:'no-store'})`.
- Untuk CTA Design Update, uji alurnya (klik `open`, cek `target`) sebelum melapor selesai. Kalau belum diuji, tulis itu di laporan.

## 4. Peran (role) dan akses

- Role yang ada: **Konseptor, Pooler, Procurement, Approver, Vendor, Admin**.
- Menu disembunyikan lewat `ROLE_HIDE` di [app.js](app.js). Tambahkan role dan nama menu di sana.
- Halaman yang hanya untuk satu role juga harus dijaga di halaman itu sendiri, tidak cukup menyembunyikan menu. Contoh: [master-ppl.js](master-ppl.js) menampilkan pemberitahuan untuk role selain Admin dan mendengarkan event `rolechange`.
- **Master Pendukung PPL hanya untuk Admin** (SolDes fitur 24).

## 5. Data master dan pengaturan PPL

- Pengaturan master PPL didefinisikan di `PPL_SETTING_DEF` ([ppl-shared.js](ppl-shared.js)): batas nilai IDR/USD, metode (flag terbuka dan Price Agreement), mapping KBUP per Jenis Pembiayaan, dan parameter reminder.
- Nilai dibaca lewat `pplSetting()`. Simpan disimpan ke `sessionStorage.pplSetting`. Ini shortcut sementara sampai ada API master; catat di komentar kode.
- Dropdown KBUP di form: multi-select, tidak wajib, aktif setelah Jenis Pembiayaan dipilih, opsinya difilter ABI/ABO.
- Import/export KBUP memakai satu kolom dengan pemisah `;`, divalidasi terhadap Jenis Pembiayaan.

## 6. Komponen dan kode yang sudah ada (pakai ulang)

- `kit/kit.js`: `kitDropdown` (multi dan single, `options()` membuang pilihan yang tidak lagi ada), `kitTable`, `kitToast`, `kitConfirm`, `kitTabs`, `kitBadge`, `kitFmt`, `K.esc`.
- `app.js`: helper `icon(d)` untuk ikon SVG 14px.
- Ikon dan teks yang sudah dipakai:
  - Simpan: ikon disket (`Save as Draft`, Save di Master).
  - Reset: ikon putar balik.
  - Hapus: ikon tempat sampah merah, dalam tombol `w-7 h-7`, `aria-label="Delete <nama>"`, `title="Delete"`.
- Kolom **Action** di tabel memakai ikon, bukan teks "Hapus". Kolom diberi judul `Action`.
- Status vendor (Draft, In Progress, Waiting Approval, Signed) dan ikonnya ada di `vstLegend(id)` di [rancangan-kontrak.js](rancangan-kontrak.js). Pakai helper ini untuk legenda baru.
- Penanda "baru" dengan titik merah ada di `pplMarkNew` ([ppl-shared.js](ppl-shared.js)). Dipakai untuk Revise - Draft yang dikembalikan approver.

## 7. Pola form dan simpan

- Tombol Simpan dinonaktifkan sampai ada perubahan. Pola di [master-ppl.js](master-ppl.js): simpan `saved = cur()` setelah load, Simpan, dan Reset; `dirty()` dipanggil dari event `input` dan `change`.
- Label tombol di halaman Master Pendukung PPL: **Reset to Default** dan **Save**. Teks lain di sana masih Bahasa Indonesia (dialog konfirmasi, toast). Ikuti yang user minta, jangan menyamaratakan.

## 8. Gaya teks dan bahasa

- Teks UI memakai Bahasa Indonesia, kecuali label yang user minta dalam Bahasa Inggris.
- Hindari kalimat generik dan kata sifat berlebihan. Keterangan singkat dan langsung ke aksi.

## 9. Hal yang masih terbuka

- `kit/README.md` menunjuk ke `../DESIGN.md`, tapi file itu tidak ada. Tautan itu rusak.
- Notifikasi email reminder (Path 6) belum terhubung. Parameter reminder hanya disimpan.
- Dropdown KBUP belum punya kolom pencarian. Keputusan user: tidak perlu.
- Data mapping KBUP dan matriks approval menunggu PGC (O16, O17).
