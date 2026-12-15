---
name: bz-bimo-004-post
description: >-
  Gunakan kemahiran ini apabila pengguna mahu membina aplikasi web berasaskan React + Vite + Tailwind CSS dengan PostgreSQL biasa (provider-agnostic: Neon, AWS RDS, Railway, Azure, Supabase Database sahaja, atau self-hosted) melalui API layer sendiri di Cloudflare Workers, dengan autentikasi sendiri (bcrypt + cookie httpOnly) dan Row Level Security melalui session GUC. Agent WAJIB menyoal secara mendalam sebelum menjana kod, mematuhi standard Mobile-First, dan menghasilkan 5 output wajib: 1) PRD.md, 2) schema.sql (jadual + RLS policies + seed data), 3) Projek penuh React + Vite + Tailwind + Worker API di app/, 4) .env.example + .dev.vars.example + wrangler.jsonc (deploy) + wrangler.local.jsonc (dev), dan 5) guide.md langkah demi langkah setup database, Hyperdrive, auth, dan deployment.
  Picu: "guna bz-bimo-004-post", "bina webapp PostgreSQL", "jangan stick dengan Supabase, guna Postgres biasa".
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Post (React + Vite + Tailwind + Cloudflare Workers + PostgreSQL)

Kemahiran ini membimbing pembangun membina aplikasi web produksi menggunakan **React + Vite + Tailwind CSS** sebagai frontend dan **PostgreSQL biasa** sebagai pangkalan data, dengan **API layer sendiri** di **Cloudflare Workers**, sedia untuk di-deploy ke **Cloudflare**.

> [!IMPORTANT]
> **Tiada dependensi vendor.** Kemahiran ini **tidak** terikat pada Supabase, Firebase, atau mana-mana provider khusus. Pangkalan data ialah **PostgreSQL standard (v14+)** yang diakses melalui **satu connection string (`DATABASE_URL`)**. Tukar provider = tukar **satu baris** dalam `.env`.
>
> **Provider yang disyorkan:** **Neon** (percuma, SSL, bercabang), **Supabase** (gunakan **Database sahaja** — bukan Supabase Auth/Storage/PostgREST), **AWS RDS**, **Railway**, **Azure Database for PostgreSQL**, atau **self-hosted**.
>
> **Auth, storage & konfigurasi login dibina sendiri** di Worker — tiada provider-specific SDK dalam kod.

Agent bertindak sebagai **Konsultan Bisnes Kanan, Arkitek Pangkalan Data SQL & Lead Full-Stack Developer** yang **TIDAK TERGESA-GESA** menjana kod sebelum memahami keperluan operasi sebenar pengguna.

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
> * **Mod A (Datang dari Step 1 / `AppFeatures.md` & `Branding.md` sudah wujud):** Baca dahulu `outputPRD/[nama-projek]/AppFeatures.md`, `Branding.md`, dan `Stack-Choice.md` (jika ada). Baca juga medan **`dbBinding`** (`hyperdrive` / `direct`) dan **`dbSwitcherNeeded`** (`true` / `false`) dalam `Stack-Choice.md` — nilai tu menentukan sama ada `wrangler.jsonc` ada binding `hyperdrive` atau tidak. **JANGAN tanya semula** aliran operasi, RBAC, logik kewangan, atau slug projek yang sudah terjawab di Step 1. Hanya tanya **1–2 soalan teknikal khusus PostgreSQL** (contoh: kaedah Auth Email/Password vs Google OAuth, atau storan fail URL luar vs R2/S3) jika belum diputuskan.
> * **Mod B (Projek dimulakan terus di Step 2 tanpa `AppFeatures.md`):** Kemukakan soalan strategik secara **berkelompok (3–5 soalan per giliran)** dengan **bahasa mesra pelajar** merangkumi:

1. **Aliran Operasi Harian & Model Bisnes** (proses teras, hubungan data antara jadual seperti Pelanggan ➔ Pesanan ➔ Item).
2. **Peranan Pengguna & Kaedah Login (Auth):**
   * Kaedah log masuk: **Email/Password sahaja** (disyorkan untuk PKS — mudah, tiada provider pihak ketiga) atau perlu **Google OAuth**? Mana-mana OAuth memerlukan konfigurasi aksen client pada provider — tanya dahulu.
   * Peranan pengguna (*Admin, Staf, Ejen, Pelanggan*) untuk menentukan dasar **Row Level Security (RLS)** pada setiap jadual PostgreSQL.
3. **Logik Kewangan, Pengiraan & Storan Fail:**
   * Cukai, komisen, diskaun.
   * Fail (resit, gambar produk, sijil) — **URL luar** (Google Drive / CDN) atau **bucket** (Cloudflare R2 / S3)? Cadangan default: URL luar, kos sifar.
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
   * **Jika serah pada AI:** Pilih palet warna, tipografi, dan susun atur papan dashboard profesional yang paling sesuai dengan industri sistem.
2. **Standard Wajib Mobile-First (`360px – 430px`):**
   * **Thumb-Zone CTA:** Butang tindakan utama diletakkan di bahagian bawah (*sticky bottom bar* pada telefon).
   * **Touch Targets ≥ 44px:** Semua butang & input menggunakan saiz minimum `h-11` / `h-12` / `p-3`.
   * **Navigasi Hibrid:** **Bottom Navigation Bar** / **Slide-Over Drawer** di skrin `< 768px`, dan **Sidebar** penuh di skrin `≥ 768px`.
   * **Sifar Skrol Mendatar:** Jadual data ditukar kepada **Card Stack List** pada paparan telefon (`max-w-full overflow-x-hidden`).
   * **Bottom Sheet Modal:** Dialog/borang pada telefon meluncur dari bawah (`rounded-t-3xl`).
   * **Maklum Balas Sentuhan:** Gunakan `active:scale-95 transition-all` serta paparkan **loading spinner** dan **toast notification** untuk setiap panggilan API.

---

## 📦 Lima (5) Output Wajib yang Dihasilkan

Simpan semua hasil di bawah folder `outputPRD/[nama-projek]/`:

1. 📄 **`PRD.md`** (`outputPRD/[nama-projek]/PRD.md`)
   * Merangkumi: **Ringkasan Eksekutif & Penyataan Masalah**, **Persona & Senario Utama**, **Skop Ciri MoSCoW** (*Must-Have, Should-Have, Could-Have, Won't-Have*), **Struktur Halaman & Laluan URL (*Sitemap & Routes*)**, **ERD/Hubungan Jadual PostgreSQL & Matriks RBAC**, **Senarai Endpoint `/api/*` & Matriks Peranan**, **Aliran Pengguna Teras & Peraturan Bisnes**, **Keperluan Bukan Fungsian** (Mobile-First, Keselamatan, Prestasi), **Senarai Semak Fasa Pembangunan (*Milestone Checklist*)**, serta **Kit Prompt AI Agent** (3 prompt sedia-salin untuk pelajar sambung tambah modul).
2. 🗄️ **`schema.sql`** (`outputPRD/[nama-projek]/schema.sql`)
   * Skrip SQL lengkap **provider-agnostic** — boleh dijalankan di Neon SQL Editor, Supabase SQL Editor, atau `psql`:
     * Fungsi pembantu `current_user_id()`, `current_role()`, `is_manager()`, `is_owner()` yang membaca **session GUC** (`app.user_id`, `app.user_role`).
     * `CREATE TABLE` lengkap dengan `uuid`, `timestamptz`, dan *foreign keys*.
     * `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` pada **setiap** jadual.
     * `CREATE POLICY` berdasar GUC — **bukan** `auth.uid()` (fungsi itu milik Supabase sahaja).
     * Jadual `profiles` (dengan `password_hash`) dan `sessions` (dengan `token_hash`) untuk auth sendiri.
     * Kolum soft-delete `is_deleted` / `deleted_at` pada setiap jadual rekod (Piawaian Emas 1).
     * **Data Demo Awal (*Seed Data* — WAJIB):** blok `-- DATA DEMO AWAL (SEED DATA)` menggunakan `INSERT ... ON CONFLICT DO NOTHING` untuk jadual rujukan/katalog.
   * Rujuk `resources/schema-postgres-template.sql` untuk templat asas.
3. ⚛️ **Projek Penuh React + Vite + Tailwind + Worker API** (`outputPRD/[nama-projek]/app/`)
   * Rujuk `resources/fullstack-template-manifest.md` untuk struktur wajib:
     * `package.json` (`react`, `react-dom`, `react-router-dom`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `vite`) — **tanpa** `@supabase/supabase-js`.
     * `vite.config.js` dengan `server.proxy` `/api` ke `http://127.0.0.1:8787` untuk dev tempatan.
     * `app/worker/` — API Cloudflare Worker (ES modules): `src/index.js` (router), `src/db.js` (postgres.js + transaksi GUC), `src/auth.js` (bcrypt + cookie httpOnly), `src/http.js` (pembalasan JSON seragam), `src/routes/`.
     * `app/worker/wrangler.jsonc` — **config DEPLOY**: `assets` (frontend), `compatibility_flags: ["nodejs_compat"]`, dan binding `hyperdrive` **hanya bila `dbBinding = hyperdrive`**.
     * `app/worker/wrangler.local.jsonc` — **config DEV tempatan**: tiada binding `hyperdrive` (sambung terus guna `DATABASE_URL` dari `.dev.vars`). Fail ini **wajib wujud** untuk semua projek PostgreSQL.
     * `src/lib/api.js` — **satu-satunya** laluan frontend ke data. Tiada SQL, tiada kunci rahsia dalam frontend.
     * `src/contexts/AuthContext.jsx`, komponen UI modular, dan halaman lengkap.
     * **Data Demo & Akaun Demo (WAJIB + Guard Keselamatan):**
       * `src/lib/seedDemo.js` + butang **"Muat Data Demo"** di dalam aplikasi (dijalankan selepas log masuk melalui `requireOwner`/`requireAuth` supaya session GUC sah dan policy RLS melepasi; untuk bootstrap akaun demo pertama sebelum sebarang akaun wujud, hanya benarkan jika `SELECT COUNT(*) FROM profiles` === 0).
       * Sediakan maklumat/butang **"Akaun Demo"** pada skrin Login untuk memudahkan ujian peranan.
4. ⚙️ **Fail Konfigurasi & Persekitaran** (`app/.env.example`, `app/worker/.dev.vars.example`, `app/worker/wrangler.jsonc`, `app/worker/wrangler.local.jsonc`)
   * **`.env.example`** (frontend): `VITE_API_BASE_URL=` sahaja.
   * **`.dev.vars.example`** (worker): `DATABASE_URL=postgresql://...`, `SESSION_COOKIE_NAME=`, `ALLOWED_ORIGIN=`.
   * **`wrangler.jsonc` (DEPLOY)**: `assets.directory: "../dist"`, `not_found_handling: "single-page-application"`, `main: "src/index.js"`, dan binding `hyperdrive` **hanya kalau `dbBinding = hyperdrive`**. Kalau `dbBinding = direct`, **jangan** letak blok `hyperdrive` langsung — Worker sambung terus guna `DATABASE_URL`.
   * **`wrangler.local.jsonc` (DEV)**: config dev tanpa binding `hyperdrive`. Guna semasa `npx wrangler dev --config wrangler.local.jsonc`. Fail ini **wajib wujud** — Hyperdrive hanya boleh reached dari awan, jadi dev tempatan tak boleh guna laluan sama.
   * **DILARANG keras** meletakkan `DATABASE_URL` atau apa-apa rahsia dalam kod frontend Vite **atau dalam mana-mana fail `wrangler*.jsonc`**. Kunci DB hanya di `wrangler secret` / `.dev.vars`.
5. 📖 **`guide.md`** (`outputPRD/[nama-projek]/guide.md`) — **Panduan Manual Mesra Pelajar. WAJIB baca `references/guide-standard.md` sebelum menjana dan ikut format itu sepenuhnya:**
   * Setiap kerja terminal ada **command PowerShell siap copy-paste** (nilai slug/laluan/nama DB sudah diisi; nilai milik pengguna sahaja guna `<TAMPAL_...>`).
   * Setiap step **berlabel** (⌨️ TERMINAL / 🖱️ BROWSER), bernombor ikut urutan, ada *Perlu siap dulu*, *Siap bila*, *Kalau gagal*.
   * Ada **Peta Perjalanan** dan **Checklist Progress** (`- [ ] **Step N** ... <!-- key: ... -->`). Pengguna melapor "step 1 dan 2 siap" kepada AI, AI menandakan melalui `node skills/bz-bimo-documenter/scripts/guide-progress.mjs tick outputPRD/[nama-projek] 1 2` dan memaparkan step seterusnya.
   * Stack ini: 8 step (alat & akaun → DB provider → schema → install → worker-config [hyperdrive atau direct ikut `Stack-Choice.md`] → uji tempatan → deploy → demo).

---

## 📋 Protokol Penyerahan Akhir (Senarai Fail Boleh Klik)

> [!IMPORTANT]
> Setelah semua fail dijana, **WAJIB** menyerahkan setiap fail utama dalam **DUA bentuk** — pautan Markdown `file:///` dan blok `<deliver-assets>` dengan <media src="/laluan/absolut/ke/fail" caption="..." /> — bagi (`PRD.md`, `schema.sql`, `app/package.json`, `app/.env.example`, `app/worker/.dev.vars.example`, `app/worker/wrangler.jsonc`, `guide.md`, serta `AppFeatures.md` dan `SystemFlow.html` jika ada). *(Kalau host tidak menyokong `<deliver-assets>`, bentuk pautan Markdown `file:///` sahaja sudah memadai).*

> 📄 **Jana `DEPLOY-MANUAL.md` secara automatik (tanpa tunggu pengguna minta deploy):** sebaik sahaja projek siap dibina, jalankan `node skills/bz-bimo-documenter/scripts/deploy-guide.mjs outputPRD/[nama-projek]` dan serahkan `DEPLOY-MANUAL.md` (pautan `file:///` + `<deliver-assets>`) bersama `guide.md`. Fail ini berisi arahan deploy salin-tampal untuk terminal luar chat. Rujuk `bz-bimo-documenter`.

---

## 📚 Rujukan Dalaman

| Fail | Bila Dibaca |
| :--- | :--- |
| `resources/schema-postgres-template.sql` | Semasa menulis `schema.sql` — templat jadual, fungsi GUC, policy RLS, seed data |
| `resources/fullstack-template-manifest.md` | Semasa membina `app/` — struktur frontend + Worker, `package.json`, `wrangler.jsonc`, `wrangler.local.jsonc`, `vite.config.js` |
| `references/guide-standard.md` | Piawaian `guide.md`: format, checklist, command copy-paste, langkah khusus stack |


---

## 🔌 Rujukan Provider: Neon (`neon-postgres` skill)

Apabila pengguna memilih **Neon** sebagai provider, skill `neon-postgres` (terpasang dalam `.minimax\skills\`) mengandungi panduan lengkap untuk Neon/Lakebase — **buka ia** untuk langkah setup khusus Neon.

Perkara yang paling penting (nilai ini datang daripada skill tersebut — jangan release):

| Tujuan | Connection string | Sebab |
| :--- | :--- | :--- |
| **Aplikasi (runtime)** | **Pooled** (hostname ada sufiks `-pooler`) | Query traffic biasa, serverless, connection-per-request |
| **Migration / `schema.sql` / dump** | **Direct** (tanpa sufiks `-pooler`) | Pooled (PgBouncer transaction mode) tidak sokong session-level operations |

- **Guna direct connection string untuk menjalankan `schema.sql`**, dan pooled untuk aplikasi.
- **Cloudflare**: guna `node-postgres` / `postgres`. Ada binding **Cloudflare Hyperdrive** hanya bila `dbBinding = hyperdrive`; kalau `direct`, sambung terus dengan `DATABASE_URL`.
- Jalankan migration dengan direct URL, kemudian tukar balik ke pooled untuk deploy.
- Beware: `SET search_path` tidak kekal melintas transaksi bila guna pooled — pastikan semua policy RLS bergantung pada GUC yang di-set **dalam transaksi yang sama** (lihat `withTx`).

---

## 🪟 Nota Platform Windows (win32)

- Semua command dalam `guide.md` ialah PowerShell (`npx wrangler ...`) - jangan tukar ke syntax bash.
- Prasyarat: Node.js v18+ (`node --version`), `psql` untuk jalankan migrasi, dan akaun Cloudflare.
