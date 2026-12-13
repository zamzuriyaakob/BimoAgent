# Pilihan Hos (Hosting)

Setiap baris satu pilihan untuk `ask_user`. Format soalan: "Di mana aplikasi ni akan dihoskan?"

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

---

## 1. Cloudflare Workers + Static Assets (Cadangan Biasa)

- **Apa:** Satu deploy. Worker jadi API (`/api/*`) dan serve frontend React sebagai static assets.
- **Bila sesuai:** Majority projek PKS. Tak perlu dua akaun, tak perlu CORS, satu `wrangler deploy` dah cukup.
- **Kelebihan:** Percuma untuk traffic PKS, latency rendah di Malaysia/Singapura, satu projek je.
- **Kekangan:** Jangan guna untuk kerja background panjang (guna Queues), atau stream video (guna R2).
- **Builder:** `bz-bimo-004-cf` (dengan D1) atau `bz-bimo-004-post` (dengan PostgreSQL).

## 2. Cloudflare Pages

- **Apa:** Hosting static + Pages Functions untuk API ringkas.
- **Bila sesuai:** Frontend-heavy, API ringan, atau bila pengguna mahu domain yang berasingan dari Worker.
- **Kelebihan:** Sandbox preview setiap commit, mudah sambung domain sendiri.
- **Kekangan:** Pages Functions ada had runtime; kerja API serius lebih sesuai Worker.
- **Builder:** `bz-bimo-004-fb` (dengan Firestore).

## 3. Vercel

- **Apa:** Hosting frontend React (Next.js/Vite) dengan serverless functions.
- **Bila sesuai:** Keputusan dibuat pengguna, atau ada kehendak Next.js.
- **Kekuran:** Berasingan dari infra Cloudflare - dua tempat kenaurus.
- **Builder:** Tiada builder khusus. Guna `bz-bimo-004-post` atau `bz-bimo-004-cf` untuk frontend sahaja, catat dalam `Stack-Choice.md`.

## 4. Netlify

- **Apa:** Alternatif Vercel, fokus static + forms.
- **Bila sesuai:** Website marketing atau prototaip cepat.
- **Builder:** Tiada builder khusus.

## 5. Google Apps Script

- **Apa:** "Hosting" dalam bentuk Google Web App, endemic dengan Google Sheets.
- **Bila sesuai:** Sistem dalaman kecil, pengguna sudah ada Google Workspace.
- **Kelebihan:** Kos RM0, tiada server, deploy dari Google.
- **Kekangan:** Had kuota Sheets, tiada async, cold start.
- **Builder:** `bz-bimo-004-gas`.

## 6. Firebase Hosting

- **Apa:** Hosting statik terus dalam Firebase.
- **Bila sesuai:** Semua data + hosting dalam Firebase (satu akaun).
- **Builder:** `bz-bimo-004-fb` (deployment Cloudflare Pages adalah pilihan default skill itu).

---

## Tips Bertanya

- Paparkan soalan dalam **heading besar (`## ❓ SOALAN 1: Di Mana Aplikasi Ini Akan Dihoskan?`)**, pisahkan dengan `---`, tandakan cadangan utama di posisi pertama dengan **`⭐ [RECOMMENDED]`**, dan sertakan nota pintasan **`Proceed with recommendation`**.
- Soalan hos dan soalan DB **asing** - jangan gabung dalam satu `ask_user`.
- Setiap pilihan: label pendek + description yang jawab "bila saya pilih ni".
- Cadangan utama di posisi pertama dengan `recommended: true` pada widget (tetapi **jangan** tulis `(Recommended)` dalam label widget MiniMax Code).
- Jangan tunjuk pilihan yang pemetaannya tiada builder - atau tunjuk dengan nota jelas.
