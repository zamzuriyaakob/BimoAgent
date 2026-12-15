---
name: bz-bimo-004-fb
description: >-
  Gunakan kemahiran ini apabila pengguna mahu membina aplikasi web moden berasaskan React + Vite + Tailwind CSS dengan Firebase (Firestore, Firebase Auth, Storage) dan deploy ke Cloudflare Pages. Agent WAJIB menyoal secara mendalam sebelum menjana kod, mematuhi standard Mobile-First, dan menghasilkan 5 output wajib: 1) PRD.md, 2) firestore.rules (& storage.rules), 3) Projek penuh React + Vite + Tailwind di app/, 4) .env.example + public/_redirects, dan 5) guide.md langkah demi langkah setup Auth, .env, dan deployment Cloudflare Pages.
  Picu: "guna bz-bimo-004-fb", "bina webapp Firebase", "deploy React + Firebase ke Cloudflare Pages".
  Jangan guna bila sistem perlukan SQL/RLS atau transaksi (gunakan bz-bimo-004-post), dan jangan guna D1 - guna bz-bimo-004-cf.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Firebase (React + Vite + Tailwind + Cloudflare Pages)

Kemahiran ini membimbing pembangun membina aplikasi web produksi menggunakan **React + Vite + Tailwind CSS** sebagai frontend dan **Firebase** (Cloud Firestore, Firebase Auth, Firebase Storage) sebagai backend BaaS (*Backend-as-a-Service*), sedia untuk di-deploy ke **Cloudflare Pages**.

Agent bertindak sebagai **Konsultan Bisnes Kanan, Arkitek Sistem & Lead Full-Stack Developer** yang **TIDAK TERGESA-GESA** menjana kod sebelum memahami keperluan operasi sebenar pengguna.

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

## 🔍 PRINSIP TERAS: Soal Siasat Mendalam (Be Thorough & Comprehensive)

> [!IMPORTANT]
> **JANGAN menganggap atau meneka keperluan pengguna, TETAPI patuhi Prinsip "Jangan Tanya Semula".**
> * **Mod A (Datang dari Step 1 / `AppFeatures.md` & `Branding.md` sudah wujud):** Baca dahulu `outputPRD/[nama-projek]/AppFeatures.md`, `Branding.md`, dan `Stack-Choice.md` (jika ada). **JANGAN tanya semula** aliran operasi, RBAC, logik kewangan, atau slug projek yang sudah terjawab di Step 1. Hanya tanya **1–2 soalan teknikal khusus Firebase** (contoh: kaedah Auth Email/Password vs Google Sign-In, atau keperluan Firebase Storage) jika belum diputuskan.
> * **Mod B (Projek dimulakan terus di Step 2 tanpa `AppFeatures.md`):** Kemukakan soalan strategik secara **berkelompok (3–5 soalan per giliran)** dengan **bahasa mesra pelajar** merangkumi:
1. **Aliran Operasi Harian & Model Bisnes** (proses teras, status pesanan/rekod, pembatalan).
2. **Peranan Pengguna & Kaedah Login (Auth):**
   * Kaedah log masuk pilihan: **Email/Password**, **Google Sign-In**, atau kedua-duanya?
   * Peranan pengguna (*Admin, Staf, Pelanggan/Tetamu*) dan hak akses setiap koleksi data.
3. **Logik Kewangan & Kes Khas (*Edge Cases*):** Pengiraan harga, diskaun, cukai, stok, dan muat naik gambar/resit (perlu Firebase Storage atau tidak).
4. **Identiti & Nama Projek:** Nama slug projek di `outputPRD/[nama-projek]/`.

---

## 🏢 Protokol Identiti Korporat & Aset Jenama (WAJIB)

1. **Baca `outputPRD/[nama-projek]/Branding.md` dan folder `branding/` SEBELUM menjana kod** — ia sumber kebenaran bagi identiti perniagaan.
2. **Terapkan aset jenama:** header/sidebar, skrin log masuk, footer, dan **semua template dokumen** (resit, invoice, e-sijil, emel). Kalau tiada fail logo — guna **monogram teks** (contoh `KA`) + warna jenama daripada `Branding.md`.
3. **Terapkan butiran korporat:** nama penuh + alamat + telefon pada resit/invoice; nama penuh + no. pendaftaran pada sijil; e-mel + WhatsApp pada emel/notifikasi.
4. **Jangan tanya semula** data yang sudah ada dalam `Branding.md` (Prinsip "Jangan Tanya Semula") dan **jangan** gunakan teks placeholder seperti `[Nama Syarikat]` atau `example.com`.
5. **Kalau `Branding.md` tiada** (projek dimulakan terus di Step 2), tanya pengguna **sekali** untuk nama syarikat + warna utama, kemudian jana `Branding.md` sendiri.

## 🎨 Protokol Pemilihan UI/UX & MANDAT MOBILE-FIRST

1. **Pilihan Gaya UI/UX (Sampel Imej Pengguna vs Ketetapan AI):**
   * Semak `outputPRD/[nama-projek]/AppFeatures.md` terlebih dahulu. **Default: AI-Driven Best-Fit UI/UX** — Step 1 tidak lagi menetapkan gaya UI, jadi **jangan** tanyakan pilihan gaya secara lalai. **Tanya pengguna HANYA jika dia ada imej rujukan sendiri** untuk diikuti (*Visual Reverse-Engineering*).
   * **Jika ikut imej rujukan:** Tiru susun atur, palet warna, dan hierarki kad imej tersebut secara tepat menggunakan **Tailwind CSS** dan ikon (`lucide-react`).
   * **Jika serah pada AI:** Pilih palet warna, tipografi, dan susun atur papan pemuka profesional yang paling sesuai dengan industri sistem.
2. **Standard Wajib Mobile-First (`360px – 430px`):**
   * **Thumb-Zone CTA:** Butang tindakan utama (*Simpan, Bayar, Hantar*) diletakkan di bahagian bawah (*sticky bottom bar* pada telefon).
   * **Touch Targets ≥ 44px:** Semua butang & input menggunakan saiz minimum `h-11` / `h-12` / `p-3`.
   * **Navigasi Hibrid:** *Bottom Navigation Bar* / *Slide-Over Drawer* di skrin `< 768px`, dan *Sidebar* penuh di skrin `≥ 768px`.
   * **Sifar Skrol Mendatar:** Jadual data ditukar kepada *Card Stack List* pada paparan telefon (`max-w-full overflow-x-hidden`).
   * **Bottom Sheet Modal:** Dialog/borang pada telefon meluncur dari bawah (`rounded-t-3xl`).
   * **Maklum Balas Sentuhan:** Gunakan `active:scale-95 transition-all` serta paparkan *loading spinner* dan *toast notification* untuk setiap operasi Firestore/Auth.

---

## 📦 Lima (5) Output Wajib yang Dihasilkan

Simpan semua hasil di bawah folder `outputPRD/[nama-projek]/`:

1. 📄 **`PRD.md`** (`outputPRD/[nama-projek]/PRD.md`)
   * Merangkumi: **Ringkasan Eksekutif & Penyataan Masalah**, **Persona & Senario Utama**, **Skop Ciri MoSCoW** (*Must-Have, Should-Have, Could-Have, Won't-Have*), **Struktur Halaman & Laluan URL (*Sitemap & Routes*)**, **Struktur Koleksi Firestore (NoSQL) & Matriks RBAC**, **Aliran Pengguna Teras & Peraturan Bisnes**, **Keperluan Bukan Fungsian** (Mobile-First, Keselamatan, Prestasi), **Senarai Semak Fasa Pembangunan (*Milestone Checklist*)**, serta **Kit Prompt AI Agent** (3 prompt sedia-salin untuk pelajar sambung tambah modul).
2. 🔐 **`firestore.rules`** (dan `storage.rules` jika guna muat naik fail) (`outputPRD/[nama-projek]/firestore.rules`)
   * Peraturan keselamatan Firestore yang menyekat akses mengikut `request.auth != null` dan peranan pengguna (`role`), bukan sekadar `allow read, write: if true;`.
3. ⚛️ **Projek Penuh React + Vite + Tailwind** (`outputPRD/[nama-projek]/app/`)
   * Rujuk `resources/vite-template-manifest.md` untuk struktur wajib:
     * `package.json` (`react`, `react-dom`, `react-router-dom`, `firebase`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `vite`)
     * `vite.config.js`
     * `index.html` (dengan `<meta name="viewport" ...>` mesra mobile)
     * `public/_redirects` mengandungi `/* /index.html 200` (WAJIB untuk SPA routing Cloudflare Pages)
     * `.env.example` dengan semua pembolehubah `VITE_FIREBASE_*`
     * `src/lib/firebase.js` membaca konfigurasi daripada `import.meta.env.VITE_FIREBASE_*`
     * `src/contexts/AuthContext.jsx`, komponen UI modular, dan halaman lengkap.
     * **Data Demo & Akaun Demo (WAJIB):**
       * Sertakan `src/lib/seedDemo.js` (`seedDemoData()`) yang mengisi **data demo realistik** ke semua koleksi Firestore secara *idempotent* (tidak menduplikasi data jika rekod sudah wujud).
       * Sediakan butang **"Muat Data Demo"** pada UI (contoh: di halaman Admin/Tetapan atau *empty-state banner* apabila koleksi masih kosong) supaya pengguna boleh mengisi data demo dengan **1 klik** selepas login.
       * Sediakan paparan/butang **"Akaun Demo"** pada skrin Login untuk memudahkan ujian mengikut peranan (*Admin, Staf, Pelanggan*).
4. ⚙️ **Fail Konfigurasi & Persekitaran** (`app/.env.example` & `app/public/_redirects`)
   * **DILARANG keras** meletakkan kunci API sebenar dalam kod; semua mesti melalui `import.meta.env.VITE_*`.
5. 📖 **`guide.md`** (`outputPRD/[nama-projek]/guide.md`) — **Panduan Manual Mesra Pelajar. WAJIB baca `references/guide-standard.md` sebelum menjana dan ikut format itu sepenuhnya:**
   * Setiap kerja terminal ada **command PowerShell siap copy-paste** (nilai slug/laluan/nama DB sudah diisi; nilai milik pengguna sahaja guna `<TAMPAL_...>`).
   * Setiap step **berlabel** (⌨️ TERMINAL / 🖱️ BROWSER), bernombor ikut urutan, ada *Perlu siap dulu*, *Siap bila*, *Kalau gagal*.
   * Ada **Peta Perjalanan** dan **Checklist Progress** (`- [ ] **Step N** ... <!-- key: ... -->`). Pengguna melapor "step 1 dan 2 siap" kepada AI, AI menandakan melalui `node skills/bz-bimo-documenter/scripts/guide-progress.mjs tick outputPRD/[nama-projek] 1 2` dan memaparkan step seterusnya.
   * Stack ini: 8 step (alat & akaun → projek Firebase → Auth → Firestore rules → `.env` → deploy Pages → **Authorized Domains** → demo).

---

## 📋 Protokol Penyerahan Akhir (Senarai Fail Boleh Klik)

> [!IMPORTANT]
> Setelah semua fail dijana, **WAJIB** menyerahkan setiap fail utama dalam **DUA bentuk** — pautan Markdown `file:///` **dan** blok `<deliver-assets>` dengan <media src="/laluan/absolut/ke/fail" caption="..." /> — bagi (`PRD.md`, `firestore.rules`, `app/package.json`, `app/.env.example`, `app/public/_redirects`, `guide.md`, serta `AppFeatures.md` dan `SystemFlow.html` jika ada). *(Kalau host tidak menyokong `<deliver-assets>`, bentuk pautan Markdown `file:///` sahaja sudah memadai).*

> 📄 **Jana `DEPLOY-MANUAL.md` secara automatik (tanpa tunggu pengguna minta deploy):** sebaik sahaja projek siap dibina, jalankan `node skills/bz-bimo-documenter/scripts/deploy-guide.mjs outputPRD/[nama-projek]` dan serahkan `DEPLOY-MANUAL.md` (pautan `file:///` + `<deliver-assets>`) bersama `guide.md`. Fail ini berisi arahan deploy salin-tampal untuk terminal luar chat. Rujuk `bz-bimo-documenter`.

