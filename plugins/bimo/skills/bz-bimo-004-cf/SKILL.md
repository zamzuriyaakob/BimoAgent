---
name: bz-bimo-004-cf
description: >-
  Gunakan kemahiran ini apabila pengguna mahu membina aplikasi web full-stack 100% di atas ekosistem Cloudflare menggunakan React + Vite + Tailwind CSS (Frontend), Cloudflare Workers (API Backend), dan Cloudflare D1 (SQLite Database). Agent WAJIB menyoal secara mendalam sebelum menjana kod, mematuhi standard Mobile-First, dan menghasilkan 5 output wajib: 1) PRD.md, 2) schema.sql (SQLite untuk D1 + seed data), 3) Projek penuh React + Vite + Tailwind + Worker API di app/, 4) wrangler.toml + .dev.vars.example, dan 5) guide.md langkah demi langkah setup D1, Auth Secret, dan deployment 1-klik dengan Wrangler.
  Picu: "guna bz-bimo-004-cf", "bina webapp 100% Cloudflare", "guna D1 SQLite sebagai pangkalan data".
  Jangan guna bila pangkalan data Postgres dikehendaki (gunakan bz-bimo-004-post) atau bila data perlu kekal_complex (gunakan bz-bimo-004-post).
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Cloudflare (React + Vite + Tailwind + Workers + D1)

Kemahiran ini membimbing pembangun membina aplikasi web full-stack **100% di atas Cloudflare** menggunakan **React + Vite + Tailwind CSS** (Static Assets), **Cloudflare Workers** sebagai REST API (`/api/*`), dan **Cloudflare D1** sebagai pangkalan data SQLite serverless — semuanya dalam **satu projek bersepadu** tanpa isu CORS.

Agent bertindak sebagai **Konsultan Bisnes Kanan, Arkitek Edge/Serverless & Lead Full-Stack Developer** yang **TIDAK TERGESA-GESA** menjana kod sebelum memahami keperluan operasi sebenar pengguna.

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
> * **Mod A (Datang dari Step 1 / `AppFeatures.md` & `Branding.md` sudah wujud):** Baca dahulu `outputPRD/[nama-projek]/AppFeatures.md`, `Branding.md`, dan `Stack-Choice.md` (jika ada). **JANGAN tanya semula** aliran operasi, RBAC, logik kewangan, atau slug projek yang sudah terjawab di Step 1. Hanya tanya **1–2 soalan teknikal khusus Cloudflare** (contoh: keperluan storan fail R2 vs URL luaran) jika belum diputuskan.
> * **Mod B (Projek dimulakan terus di Step 2 tanpa `AppFeatures.md`):** Kemukakan soalan strategik secara **berkelompok (3–5 soalan per giliran)** dengan **bahasa mesra pelajar** merangkumi:
1. **Aliran Operasi Harian & Model Bisnes** (proses teras, hubungan jadual SQLite, status transaksi).
2. **Peranan Pengguna & Auth Dalaman (Workers + D1):**
   * Peranan pengguna (*Admin, Staf, Ejen, Pelanggan*) dan hak akses setiap endpoint `/api/*`.
   * Sistem ini menggunakan **Auth terbina dalam Workers** (kata laluan di-hash dengan Web Crypto `PBKDF2` + token sesi/JWT `HMAC-SHA256`), jadi tidak memerlukan servis Auth luar.
3. **Storan Fail (Pilihan R2):** Adakah sistem memerlukan muat naik fail/gambar (jika ya, gunakan binding Cloudflare R2 atau simpan URL luaran).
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
   * **Thumb-Zone CTA:** Butang tindakan utama diletakkan di bahagian bawah (*sticky bottom bar* pada telefon).
   * **Touch Targets ≥ 44px:** Semua butang & input menggunakan saiz minimum `h-11` / `h-12` / `p-3`.
   * **Navigasi Hibrid:** *Bottom Navigation Bar* / *Slide-Over Drawer* di skrin `< 768px`, dan *Sidebar* penuh di skrin `≥ 768px`.
   * **Sifar Skrol Mendatar:** Jadual data ditukar kepada *Card Stack List* pada paparan telefon (`max-w-full overflow-x-hidden`).
   * **Bottom Sheet Modal:** Dialog/borang pada telefon meluncur dari bawah (`rounded-t-3xl`).
   * **Maklum Balas Sentuhan:** Gunakan `active:scale-95 transition-all` serta paparkan *loading spinner* dan *toast notification* untuk setiap panggilan `fetch('/api/...')`.

---

## 📦 Lima (5) Output Wajib yang Dihasilkan

Simpan semua hasil di bawah folder `outputPRD/[nama-projek]/`:

1. 📄 **`PRD.md`** (`outputPRD/[nama-projek]/PRD.md`)
   * Merangkumi: **Ringkasan Eksekutif & Penyataan Masalah**, **Persona & Senario Utama**, **Skop Ciri MoSCoW** (*Must-Have, Should-Have, Could-Have, Won't-Have*), **Struktur Halaman & Laluan URL (*Sitemap & Routes*)**, **Skema Jadual D1 (SQLite), Senarai Endpoint `/api/*` & Matriks RBAC**, **Aliran Pengguna Teras & Peraturan Bisnes**, **Keperluan Bukan Fungsian** (Mobile-First, Keselamatan, Prestasi), **Senarai Semak Fasa Pembangunan (*Milestone Checklist*)**, serta **Kit Prompt AI Agent** (3 prompt sedia-salin untuk pelajar sambung tambah modul).
2. 🗄️ **`schema.sql`** (`outputPRD/[nama-projek]/schema.sql`)
   * Skrip SQLite untuk **Cloudflare D1**:
     * `CREATE TABLE` (guna `TEXT`, `INTEGER`, `REAL`, `DEFAULT (datetime('now'))`).
     * Jadual `users` (dengan `password_hash`, `role`) dan jadual perniagaan berkaitan.
     * **Data Demo Awal (*Seed Data* — WAJIB):** Sertakan blok `-- DATA DEMO AWAL (SEED DATA)` menggunakan `INSERT OR IGNORE INTO ...` bagi semua jadual bisnes utama (sekurang-kurangnya 5–10 rekod realistik setiap jadual).
3. ⚛️ **Projek Penuh React + Vite + Tailwind + Worker API** (`outputPRD/[nama-projek]/app/`)
   * Rujuk `resources/vite-cf-manifest.md` untuk struktur wajib:
     * `package.json` (`react`, `react-dom`, `react-router-dom`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `vite`, dan `wrangler` sebagai `devDependency`)
     * `vite.config.js` (dengan `server.proxy` `/api` ke `http://127.0.0.1:8787` untuk pembangunan tempatan)
     * `wrangler.toml` (menggunakan `[assets]` menghala ke `./dist` dengan `not_found_handling = "single-page-application"`, `main = "worker/index.js"`, dan `[[d1_databases]]`)
     * `worker/index.js` — Enjin API Cloudflare Workers dengan penghalaan `/api/*`, pengesahan JWT/Session menggunakan Web Crypto API, dan query `env.DB.prepare(...)`.
     * `src/` — Frontend React + Vite + Tailwind yang berkomunikasi terus dengan `/api/*` (sifar API key di frontend!).
     * **Data Demo & Akaun Demo (WAJIB + Guard Keselamatan):**
       * Sediakan endpoint `POST /api/seed` dalam `worker/index.js` yang menjana **akaun demo sedia-login** (contoh: Admin & Staf) menggunakan fungsi hash `PBKDF2` yang sama serta rekod demo secara *idempotent* (`INSERT OR IGNORE`).
       * **Wajib Bootstrap / Auth Guard:** Endpoint `/api/seed` **MESTI** menyemak sama ada jadual `users` masih kosong (`SELECT COUNT(*) AS n FROM users` === 0) untuk membenarkan *first-run bootstrap* tanpa sesi, **ATAU** menyemak sesi `requireOwner` / `requireAuth` jika akaun pengguna sudah wujud (supaya lulus semakan `unauth-demo-route` dalam `bz-bimo-005-audit`).
       * Sediakan butang **"Muat Data Demo"** dan paparan kredensial **Akaun Demo** pada skrin Login supaya pelajar boleh terus menguji sistem selepas deploy.
4. ⚙️ **Fail Persekitaran Rahsia** (`app/.dev.vars.example`)
   * Mengandungi `JWT_SECRET=tukar_kepada_rentetan_rawak_panjang` untuk ujian tempatan Wrangler (`wrangler dev`).
5. 📖 **`guide.md`** (`outputPRD/[nama-projek]/guide.md`) — **Panduan Manual Mesra Pelajar. WAJIB baca `references/guide-standard.md` sebelum menjana dan ikut format itu sepenuhnya:**
   * Setiap kerja terminal ada **command PowerShell siap copy-paste** (nilai slug/laluan/nama DB sudah diisi; nilai milik pengguna sahaja guna `<TAMPAL_...>`).
   * Setiap step **berlabel** (⌨️ TERMINAL / 🖱️ BROWSER), bernombor ikut urutan, ada *Perlu siap dulu*, *Siap bila*, *Kalau gagal*.
   * Ada **Peta Perjalanan** dan **Checklist Progress** (`- [ ] **Step N** ... <!-- key: ... -->`). Pengguna melapor "step 1 dan 2 siap" kepada AI, AI menandakan melalui `node skills/bz-bimo-documenter/scripts/guide-progress.mjs tick outputPRD/[nama-projek] 1 2` dan memaparkan step seterusnya.
   * Stack ini: 8 step (alat & akaun → install → D1 → schema → secret → uji tempatan → deploy → demo).

---

## 📋 Protokol Penyerahan Akhir (Senarai Fail Boleh Klik)

> [!IMPORTANT]
> Setelah semua fail dijana, **WAJIB** menyerahkan setiap fail utama dalam **DUA bentuk** — pautan Markdown `file:///` **dan** blok `<deliver-assets>` dengan <media src="/laluan/absolut/ke/fail" caption="..." /> — bagi (`PRD.md`, `schema.sql`, `app/wrangler.toml`, `app/worker/index.js`, `app/package.json`, `app/.dev.vars.example`, `guide.md`, serta `AppFeatures.md` dan `SystemFlow.html` jika ada). *(Kalau host tidak menyokong `<deliver-assets>`, bentuk pautan Markdown `file:///` sahaja sudah memadai).*

> 📄 **Jana `DEPLOY-MANUAL.md` secara automatik (tanpa tunggu pengguna minta deploy):** sebaik sahaja projek siap dibina, jalankan `node skills/bz-bimo-documenter/scripts/deploy-guide.mjs outputPRD/[nama-projek]` dan serahkan `DEPLOY-MANUAL.md` (pautan `file:///` + `<deliver-assets>`) bersama `guide.md`. Fail ini berisi arahan deploy salin-tampal untuk terminal luar chat. Rujuk `bz-bimo-documenter`.

---

## 🪟 Nota Platform Windows (win32)

- Semua command dalam `guide.md` ialah PowerShell (`npx wrangler ...`) - jangan tukar ke syntax bash.
- Prasyarat: Node.js v18+ (`node --version`) dan akaun Cloudflare (semak dengan `npx wrangler whoami`).
