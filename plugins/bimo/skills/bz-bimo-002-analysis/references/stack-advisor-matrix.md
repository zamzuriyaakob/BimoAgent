# Rujukan 4: Matriks Penasihat Pemilihan Stack Step 2 (`bz-bimo-*`)

Baca fail ini pada **Langkah 4 (Pengesahan Akhir & Pemilihan Stack Step 2)** untuk menganalisis keperluan yang telah dipersetujui dalam `AppFeatures.md` dan mencadangkan **1 stack paling sesuai (pilihan pertama, ditandai `recommended: true`)** berserta 3 pilihan lain kepada pengguna.

---

## 1. Perbandingan 4 Enjin Pembinaan Step 2 (`bz-bimo-*`)

| Kriteria / Keperluan Sistem | `bz-bimo-004-gas` (Google Apps Script + Sheets) | `bz-bimo-004-fb` (React + Vite + Firebase) | `bz-bimo-004-post` (React + Vite + Workers + PostgreSQL) | `bz-bimo-004-cf` (React + Workers + D1) |
| :--- | :--- | :--- | :--- | :--- |
| **Pangkalan Data** | Google Sheets (Jadual Hamparan Visual) | Cloud Firestore (NoSQL Dokumen Masa Nyata) | PostgreSQL biasa — provider-agnostic (Neon / RDS / Railway / Supabase DB) | Cloudflare D1 (SQLite Serverless di Edge) |
| **Storan Fail / Imej** | Google Drive Folder automatik | Firebase Storage (`storage.rules`) | URL luar (Drive/CDN) atau R2 / S3 | Cloudflare R2 / URL Luaran |
| **Sistem Login (Auth)** | Akaun dalam tab `Users` Sheets | Firebase Auth (Email/Password, Google Sign-In) | Auth sendiri (bcrypt + cookie httpOnly) di Worker | Auth Terbina Dalam Workers (`PBKDF2` + JWT `HMAC`) |
| **Hosting / Deployment** | Google Web App URL (`script.google.com`) | Cloudflare Pages (`*.pages.dev`) | Cloudflare Worker (`*.workers.dev`, assets + API satu deploy) | Cloudflare Workers & Assets (`npx wrangler deploy`) |
| **Tahap Kemahiran Setup** | Sangat Mudah (Salin & Tampal di pelayar, tiada CLI) | Sederhana (Setup Firebase Console + `.env` + boleh dibantu `bz-connect-fb`) | Sederhana–Maju (Cipta DB Postgres + Hyperdrive + `wrangler`) | Sederhana–Maju (Guna terminal `npx wrangler` 1-klik) |
| **Kes Penggunaan Terbaik** | Sistem dalaman PKS, bajet RM0, mahu lihat/eksport data terus di Google Sheets, < 5,000 baris data. | Aplikasi yang perlukan *real-time sync* pantas (POS/Dapur/Giliran), login Google mudah, struktur dokumen fleksibel. | Aplikasi dengan hubungan jadual kompleks (Ejen/Stokis, LMS, Klinik, ERP, Sewaan), laporan SQL & keselamatan RLS ketat — dan pengguna mahu **PostgreSQL yang boleh plug ke mana-mana provider**. | Aplikasi web full-stack pantas dalam 1 ekosistem Cloudflare tanpa isu CORS dan tanpa kunci API di frontend. |

---

## 2. Peraturan Cadangan Pintar (*Smart Recommendation Logic*)

Sebelum memanggil `ask_user` di Langkah 4, tentukan **pilihan pertama** (tandakan `recommended: true`; **jangan** tulis perkataan "Recommended" dalam label) mengikut profil projek pengguna:

1. **Cadangkan `bz-bimo-004-gas` sebagai pilihan pertama (`recommended: true`) jika:**
   * Pengguna ialah pemilik PKS/pelajar yang mahu sistem dalaman paling mudah tanpa memasang Node.js/CLI, ATAU
   * Pengguna mahu menyemak, menapis, dan mencetak rekod terus di dalam **Google Sheets** serta menyimpan resit/gambar di **Google Drive**.
2. **Cadangkan `bz-bimo-004-post` sebagai pilihan pertama (`recommended: true`) jika:**
   * Sistem mempunyai **hubungan jadual berbilang tahap (*Relational Data*)** seperti Sistem Ejen/Stokis (Komisen & Hierarki), LMS (Kursus ➔ Modul ➔ Kuiz ➔ Sijil), Klinik, HR, atau Inventori multi-cawangan yang memerlukan SQL & *Row Level Security (RLS)*, **dan/atau** pengguna mahu bebas menukar provider pangkalan data nanti (Neon, RDS, Railway, Supabase DB) tanpa menulis semula kod.
3. **Cadangkan `bz-bimo-004-fb` sebagai pilihan pertama (`recommended: true`) jika:**
   * Sistem memerlukan **kemas kini masa nyata (*Real-Time Listener*)** merentas peranti (contoh: Pesanan Meja/Kaunter ➔ Skrin Dapur, Sistem Giliran), atau pengguna mahu ekosistem Google Firebase dengan bantuan automasi sambungan `bz-connect-fb`.
4. **Cadangkan `bz-bimo-004-cf` sebagai pilihan pertama (`recommended: true`) jika:**
   * Pengguna mahu seni bina **100% Cloudflare (Frontend + Backend API `/api/*` + Database SQLite D1)** dalam satu repositori, prestasi *edge* pantas, dan sifar pendedahan kunci API pada pelayar.

---

## 3. Format Persembahan Pilihan Stack kepada Pengguna

Pada akhir Langkah 4:
1. Bentangkan jadual/ringkasan cadangan mengapa stack #1 paling sesuai dengan ciri dalam `AppFeatures.md` mereka.
2. Paparkan soalan dalam chat dengan **heading besar (`## ❓ PILIH STACK PEMBINAAN STEP 2`)**, senaraikan pilihan bernombor dengan tanda **`⭐ [RECOMMENDED]`** di posisi pertama, serta nota pintasan **`Proceed with recommendation`**. Gunakan juga `ask_user` dengan meletakkan stack paling sesuai di tempat pertama (`recommended: true` pada widget).

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.
3. Sebaik sahaja pengguna memilih, **penuhi kontrak `bz-bimo-003-dispatch` (`skills/bz-bimo-003-dispatch/SKILL.md`)** untuk menjana `outputPRD/[nama-projek]/Stack-Choice.md`, kemudian **terus baca `SKILL.md` bagi skill `bz-bimo-*` yang dipilih** dan mulakan pembinaan Step 2 dengan merujuk `AppFeatures.md`, `Branding.md`, dan `Stack-Choice.md` (jangan tanya semula soalan yang sudah dijawab di Step 1!).
