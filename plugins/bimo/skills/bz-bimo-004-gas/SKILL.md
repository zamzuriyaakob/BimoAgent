---
name: bz-bimo-004-gas
description: >-
  Gunakan kemahiran ini apabila pelajar atau pengguna mahu membina aplikasi web berasaskan Google Apps Script (GAS) dan Google Sheets / Excel sebagai pangkalan data. Agent WAJIB menyoal seberapa banyak soalan mendalam yang diperlukan untuk melengkapkan sistem, bertanya/mencadangkan nama Google Sheet & Folder Drive (beserta pilihan auto-create atau guna sheet sendiri), menganalisis imej rujukan UI/UX, serta menghasilkan 5 output wajib: 1) PRD penuh, 2) Code.gs (enjin API), 3) struktur.gs (setup sheet & demo data), 4) index.html (frontend persis rujukan), dan 5) guide.md (panduan bergambar cara setup, dapatkan sheet id & deployment).
  Picu: "guna bz-bimo-004-gas", "bina sistem guna Google Sheets", "webapp Apps Script tanpa kos pelayan".
  Jangan guna untuk sistem concurrent tinggi atau data besar (gunakan bz-bimo-004-cf atau bz-bimo-004-post); skill ini hanya untuk Google Sheets.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# WebApp Apps Script & Sheets Architect Skill

Kemahiran ini membimbing pelajar dan pembangun untuk membina aplikasi web menggunakan **Google Apps Script (GAS)** sebagai enjin backend/API dan **Google Sheets / Excel** sebagai pangkalan data visual berserta **Google Drive** untuk storan aset imej dan fail.

Agent ini bertindak sebagai **Konsultan Bisnes Kanan, Pengaudit Sistem & Lead Full-Stack Architect** yang **TIDAK TERGESA-GESA** menjana dokumen atau kod sebelum memahami sepenuhnya keperluan perniagaan pengguna.

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

---

## 📢 Protokol Soalan Mesra Pengguna (WAJIB Setiap Kali Bertanya)

Setiap kali perlu mengajukan sebarang soalan atau pengesahan kepada pengguna (sama ada dalam chat atau bersama tool `ask_user` / `ask_question` / `AskUserQuestion`):
1. **Saiz Font Besar & Jelas Dilihat:** Pisahkan blok soalan dengan garisan `---` dan tulis tajuk soalan menggunakan **heading Markdown besar (`## ❓ ...`)** — jangan sorok soalan dalam perenggan teks kecil supaya pengguna tidak perlu tercari-cari apa yang perlu dijawab.
2. **Sediakan Pilihan + Tanda `⭐ [RECOMMENDED]`:** Setiap soalan wajib menyertakan pilihan bernombor berserta penerangan ringkas yang mudah difahami (mesra bukan-teknikal). Letakkan pilihan terbaik di **posisi pertama** dengan tanda **`⭐ [RECOMMENDED]`** dan sebab ringkas mengapa ia disyorkan. *(Untuk tool berstruktur ikut host — rujuk `SKILLS_ROOT/README.md` seksyen Pemetaan Tool Host: guna `recommended: true` pada MiniMax Code, prefix `(Recommended)` pada Cursor/Antigravity, dan posisi pertama + penerangan pada Claude Code).*
3. **Pintasan Pantas `Proceed with recommendation`:** Wajib sertakan baris pintasan ini di bawah setiap blok soalan:
   > 💡 **Tak pasti atau malas nak fikir?** Balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus pilih semua opsyen bertanda **`⭐ [RECOMMENDED]`** dan sambung ke langkah seterusnya!
4. **Tindakan Apabila Pengguna Balas `Proceed with recommendation`:** Anggap ia sebagai **pengesahan rasmi pengguna** bagi semua pilihan bertanda **`⭐ [RECOMMENDED]`**, nyatakan ringkas pilihan yang dikunci (1–2 baris), dan **terus sambung** tanpa bertanya semula.

---

## 🔍 PRINSIP TERAS: Tanya Seberapa Banyak Soalan yang Diperlukan (Be Thorough & Comprehensive)

> [!IMPORTANT]
> **JANGAN sesekali menganggap atau meneka keperluan pengguna tanpa kepastian, TETAPI patuhi Prinsip "Jangan Tanya Semula".**
> * **Mod A (Datang dari Step 1 / `AppFeatures.md` & `Branding.md` sudah wujud):** Baca `outputPRD/[nama-projek]/AppFeatures.md`, `Branding.md`, dan `Stack-Choice.md` terlebih dahulu. **JANGAN tanya semula** aliran operasi, RBAC, logik kewangan, atau slug projek yang sudah diputuskan di Step 1. Hanya tanya **1–2 soalan teknikal khusus GAS** (contoh: nama `DB_[NamaBisnes]` dan folder `[NamaBisnes]_Assets`) jika belum dinyatakan, atau terus bina 5 output wajib.
> * **Mod B (Projek dimulakan terus di Step 2 tanpa `AppFeatures.md`):** Agent **WAJIB bertindak seperti Konsultan Perisian Profesional** dengan menyoal **3–5 soalan strategik per giliran** dalam bahasa mesra pelajar merangkumi:

1. **Aliran Operasi Harian & Model Bisnes** (buka/tutup syif, jenis pesanan, pembatalan).
2. **Peranan Pengguna & Hak Akses (RBAC)** (Admin, Pengurus, Juruwang, Pekerja Dapur).
3. **Logik Kewangan, Formula & Hutang Piutang** (kaedah kiraan HPP modal, SST, diskaun, ansuran hutang, tempoh matang).
4. **Penamaan Google Sheet & Folder Google Drive** (bertanya atau mencadangkan `DB_[NamaBisnes]` dan `[NamaBisnes]_Assets`).
5. **Kes-kes Khas (*Edge Cases*)** (stok habis mengejut, kos baik pulih luar operasi).

---

## 🏢 Protokol Identiti Korporat & Aset Jenama (WAJIB)

1. **Baca `outputPRD/[nama-projek]/Branding.md` dan folder `branding/` SEBELUM menjana kod** — ia sumber kebenaran bagi identiti perniagaan.
2. **Terapkan aset jenama:** header/sidebar, skrin log masuk, footer, dan **semua template dokumen** (resit, invoice, e-sijil, emel). Kalau tiada fail logo — guna **monogram teks** (contoh `KA`) + warna jenama daripada `Branding.md`.
3. **Terapkan butiran korporat:** nama penuh + alamat + telefon pada resit/invoice; nama penuh + no. pendaftaran pada sijil; e-mel + WhatsApp pada emel/notifikasi.
4. **Jangan tanya semula** data yang sudah ada dalam `Branding.md` (Prinsip "Jangan Tanya Semula") dan **jangan** gunakan teks placeholder seperti `[Nama Syarikat]` atau `example.com`.
5. **Kalau `Branding.md` tiada** (projek dimulakan terus di Step 2), tanya pengguna **sekali** untuk nama syarikat + warna utama, kemudian jana `Branding.md` sendiri.

## 🎨 Protokol Pemilihan & Analisis UI/UX (Sampel Imej Pengguna vs Pilihan AI)

1. **Semak `AppFeatures.md` & `Branding.md` Dulu — Default AI-Driven:**
   * **Default: AI-Driven Best-Fit UI/UX** — Step 1 tidak lagi menetapkan gaya UI, jadi **jangan** tanyakan pilihan gaya secara lalai.
   * **Tanya pengguna HANYA jika dia ada imej rujukan sendiri** untuk diikuti (*Visual Reverse-Engineering*), atau jika sistem belum ada `Branding.md` (perlu warna jenama).
2. **Jika Pengguna Memberikan Imej Rujukan UI/UX (*Visual Reverse-Engineering*):**
   * Kenal pasti susun atur: Sidebar navigasi kiri, kad KPI atas, graf gelombang tengah, jadual/carta bar bawah.
   * Kenal pasti palet warna: Kad utama, kad pastel/aksen, dan warna latar belakang.
   * Tiru susun atur dan estetika visual tersebut secara tepat dalam `index.html` menggunakan **Tailwind CSS**, Chart.js, dan ikon moden.
3. **Jika Pengguna Menyerahkan kepada AI (*AI-Driven UI/UX*):**
   * Reka bentuk antaramuka moden yang bersih, kontras tinggi, dan bersesuaian dengan jenis perniagaan pengguna menggunakan **Tailwind CSS**, Chart.js, dan ikon moden.

---

## 📱 MANDAT KETAT REKABENTUK MOBILE-FIRST (Mobile UI/UX Excellence)

> [!IMPORTANT]
> Majoriti pengguna akhir (juruwang, staf operasi, pelanggan, tetamu) menggunakan **telefon pintar (skrin 360px – 430px)**. Agent **WAJIB memastikan fail `index.html` dibina dengan standard Mobile-First bertaraf aplikasi natif**:

1. **Ergonomik Zon Ibu Jari (Thumb-Zone Optimization):**
   * Butang tindakan utama (*Primary Action CTA* seperti Sahkan Pesanan, Bayar, Tambah ke Bakul, Hantar Borang) **WAJIB diletakkan di bahagian bawah skrin (*sticky bottom bar* atau *bottom floating bar*)** supaya mudah dicapai oleh ibu jari sebelah tangan.
2. **Sasaran Sentuhan Mesra Jari (Touch Targets ≥ 44px):**
   * Semua butang, ikon, kad menu, dan kotak input borang mestilah mempunyai saiz sentuhan minimum **44px x 44px** (gunakan kelas Tailwind `h-11`, `h-12`, `p-3`, `text-sm`). Elakkan butang kerdil yang sukar ditekan.
3. **Navigasi Hibrid Responsif:**
   * **Pada Telefon Pintar (`< 768px`):** Sembunyikan sidebar tepi. Gantikan dengan **Bar Navigasi Bawah (*Bottom Navigation Bar*)** atau **Menu Laci Slaid (*Slide-Over Drawer*)** dengan ikon yang jelas.
   * **Pada Komputer Riba (`≥ 768px`):** Paparkan bar sisi (*sidebar*) penuh secara automatik.
4. **Sifar Skrol Mendatar (Zero Horizontal Overflow):**
   * Gunakan `max-w-full`, `overflow-hidden`. Semua jadual data pada paparan telefon **WAJIB diubah menjadi paparan kad tersusun (*Card Stack List*)** atau dibalut dengan pembungkus `overflow-x-auto` supaya tidak merosakkan reka bentuk skrin.
5. **Modal Meluncur Bawah (*Slide-Up Bottom Sheet*):**
   * Pada telefon, dialog, borang pengesahan, dan resit mestilah meluncur dari bawah (*bottom sheet*) dengan sudut melengkung `rounded-t-3xl` persis aplikasi iOS/Android moden.
6. **Maklum Balas Visual Sentuhan (Tactile Micro-Interactions):**
   * Semua elemen boleh ditekan mestilah mempunyai efek visual sentuhan seperti `active:scale-95 transition-all`.
   * Paparkan *spinner* pemuatan (*Loading state*) atau mesej *Toast* semasa sistem berkomunikasi dengan Google Apps Script supaya pengguna tahu sistem sedang bertindak balas.
7. **Viewport & Notched Screens (Safe Area Insets):**
   * Sertakan tag `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">` untuk mengelakkan *accidental zoom* semasa pengguna mengetik borang.

---

## 📦 Lima (5) Output Wajib yang Dihasilkan

Setelah semua persoalan bisnes terjawab dan dipersetujui bersama pengguna, agent **WAJIB** menghasilkan 5 fail berikut ke dalam folder `outputPRD/[nama-projek]/` (ikut format folder yang sama dengan skill Step 2 lain — **jangan** letak fail rata di root `outputPRD/`):

1. 📄 **PRD Penuh** (`outputPRD/[nama-projek]/PRD.md`) — Merangkumi **Ringkasan Eksekutif & Penyataan Masalah**, **Persona & Senario Utama**, **Skop Ciri MoSCoW** (*Must-Have, Should-Have, Could-Have, Won't-Have*), **Struktur Paparan/Tab (*Sitemap*)**, **Skema Sheets & Matriks RBAC**, **Aliran Pengguna Teras & Peraturan Bisnes**, **Keperluan Bukan Fungsian** (Mobile-First, Keselamatan, Prestasi), **Senarai Semak Fasa Pembangunan (*Milestone Checklist*)**, serta **Kit Prompt AI Agent** (3 prompt sedia-salin untuk pelajar sambung tambah modul).
2. ⚙️ **`Code.gs`** (`outputPRD/[nama-projek]/Code.gs`) — Enjin REST API Apps Script **100% Plug & Play sedia deploy (pelajar tak perlu ubah apa-apa kod)**:
   * **Bebas Ralat Duplicate Declaration (Kalis Ralat SyntaxError):** Semua fail `.gs` dalam satu projek Apps Script berkongsi satu *global namespace*. **JANGAN sesekali meletakkan `const` atau `var` dengan nama yang sama di baris atas (global scope)** di kedua-dua `Code.gs` dan `struktur.gs`! Gunakan fungsi getter konfigurasi seperti `function getConfig() { return { NAMA_DATABASE: '...' }; }` atau letakkan pembolehubah di dalam fungsi (*local scope*) supaya tidak berlaku ralat `SyntaxError: Identifier 'NAMA_DATABASE' has already been declared`.
   * Mengandungi fungsi `doGet(e)` yang automatik memaparkan `index.html` menggunakan `HtmlService.createHtmlOutputFromFile('index')` jika dibuka di browser.
   * Dilengkapi pengesanan pangkalan data pintar (`getSmartSpreadsheet`) tanpa ralat `null getId`.
   * Lengkap dengan fungsi `login`, transaksi data, dan rekod pangkalan data.
3. 🏗️ **`struktur.gs`** (`outputPRD/[nama-projek]/struktur.gs`) — Skrip persediaan 1-klik yang membina semua tab, format header, auto-cipta folder aset Google Drive, memasukkan data demo realistik, dan akaun login awal. **WAJIB memastikan semua pembolehubah diletakkan di dalam fungsi `setup...()` dan TIADA sebarang `const` di luar fungsi.**
4. 🌐 **`index.html`** (`outputPRD/[nama-projek]/index.html`) — Antaramuka web frontend yang meniru susun atur rujukan UI/UX dengan tepat dan sedia dijalankan.
5. 📖 **`guide.md`** (`outputPRD/[nama-projek]/guide.md`) — **Panduan Manual Mesra Pelajar. WAJIB baca `references/guide-standard.md` sebelum menjana dan ikut format itu sepenuhnya:**
   * Setiap kerja terminal ada **command PowerShell siap copy-paste** (nilai slug/laluan/nama DB sudah diisi; nilai milik pengguna sahaja guna `<TAMPAL_...>`).
   * Setiap step **berlabel** (⌨️ TERMINAL / 🖱️ BROWSER), bernombor ikut urutan, ada *Perlu siap dulu*, *Siap bila*, *Kalau gagal*.
   * Ada **Peta Perjalanan** dan **Checklist Progress** (`- [ ] **Step N** ... <!-- key: ... -->`). Pengguna melapor "step 1 dan 2 siap" kepada AI, AI menandakan melalui `node skills/bz-bimo-documenter/scripts/guide-progress.mjs tick outputPRD/[nama-projek] 1 2` dan memaparkan step seterusnya.
   * Stack ini: 7 step, hampir semua di browser (Sheet ID → tampal → `struktur.gs` → deploy Web App → sambung URL → uji → versi baharu). Tiada command terminal.

---

## 💾 Lokasi Penyimpanan Dokumen
* `outputPRD/[nama-projek]/PRD.md`
* `outputPRD/[nama-projek]/Code.gs`
* `outputPRD/[nama-projek]/struktur.gs`
* `outputPRD/[nama-projek]/index.html`
* `outputPRD/[nama-projek]/guide.md`

---

## 📋 Protokol Penyerahan Akhir (Senarai Fail Boleh Klik)

> [!IMPORTANT]
> 📄 **Jana `DEPLOY-MANUAL.md` secara automatik (tanpa tunggu pengguna minta deploy):** sebaik sahaja projek siap dibina, jalankan `node skills/bz-bimo-documenter/scripts/deploy-guide.mjs outputPRD/[nama-projek]` dan serahkan `DEPLOY-MANUAL.md` (pautan `file:///` + `<deliver-assets>`) bersama `guide.md`. Fail ini berisi arahan deploy salin-tampal untuk terminal luar chat. Rujuk `bz-bimo-documenter`.

> **Sebaik sahaja semua fail projek selesai dijana atau dikemaskini**, agent **WAJIB** menutup jawapan dengan menyerahkan **SEMUA fail yang berkaitan dengan projek tersebut** dalam **DUA bentuk**: **(a)** pautan boleh klik `file:///` supaya pengguna mudah klik, buka, dan baca terus tanpa perlu mencari di dalam folder; **(b)** blok `<deliver-assets>` dengan <media src="/laluan/absolut/ke/fail" caption="..." /> supaya fail muncul sebagai lampiran sebenar dalam host yang menyokongnya. *(Kalau host tidak menyokong `<deliver-assets>`, bentuk (a) sahaja sudah memadai tanpa mencetak tag XML mentah).*

Senarai akhir mestilah merangkumi:
1. **Kesemua 5 fail output Step 2** (`PRD.md`, `Code.gs`, `struktur.gs`, `index.html`, dan `guide.md` — semuanya di dalam `outputPRD/[nama-projek]/`).
2. **Fail fasa Step 1 (jika wujud)** di dalam `outputPRD/[nama-projek]/` seperti `AppFeatures.md`, `Branding.md`, `SystemFlow.html`, dan `Stack-Choice.md`.
3. **Format wajib (dua bentuk):** Untuk setiap fail, berikan **(a)** pautan Markdown `[nama-fail](file:///laluan/penuh/ke/fail)` (guna garis miring `/` untuk laluan Windows) beserta penerangan ringkas 1 baris, **dan (b)** satu <media src="/laluan/absolut/ke/fail" caption="..." /> dalam blok `<deliver-assets>`.

**Contoh format output akhir:**
```markdown
### 📂 Senarai Lengkap Fail Projek (`[nama-projek]`)
Klik mana-mana fail di bawah untuk terus buka dan baca:
* 📄 **[PRD.md](file:///.../outputPRD/[nama-projek]/PRD.md)** — Spesifikasi penuh produk (PRD), skema database & peraturan bisnes.
* ⚙️ **[Code.gs](file:///.../outputPRD/[nama-projek]/Code.gs)** — Enjin REST API Google Apps Script.
* 🏗️ **[struktur.gs](file:///.../outputPRD/[nama-projek]/struktur.gs)** — Skrip persediaan 1-klik tab Google Sheets, folder Drive & data demo.
* 🌐 **[index.html](file:///.../outputPRD/[nama-projek]/index.html)** — Antaramuka web frontend Mobile-First.
* 📖 **[guide.md](file:///.../outputPRD/[nama-projek]/guide.md)** — Panduan langkah demi langkah setup Sheet ID & deployment.
* 🧩 **[AppFeatures.md](file:///.../outputPRD/[nama-projek]/AppFeatures.md)** *(jika ada)* — Senarai ciri & gambar rajah aliran sistem.
* 🗺️ **[SystemFlow.html](file:///.../outputPRD/[nama-projek]/SystemFlow.html)** *(jika ada)* — Paparan visual interaktif aliran sistem.
```
