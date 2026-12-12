# ⚡ BZ-Bimo Post (`bz-bimo-004-post`)

Kemahiran ini membina aplikasi web penuh berasaskan **React + Vite + Tailwind CSS** dengan **PostgreSQL biasa** yang diakses melalui **API layer sendiri di Cloudflare Workers** — sedia untuk di-deploy ke **Cloudflare**.

---

## 🗄️ Tiada Kekangan Provider

| Komponen |bekalan | Boleh Ditukar? |
| :--- | :--- | :--- |
| Pangkalan Data | PostgreSQL standard (v14+) via satu `DATABASE_URL` | ✅ **Ya** — Neon, Supabase (DB sahaja), AWS RDS, Railway, Azure, self-hosted |
| API Layer | Cloudflare Worker (vanilla JS ES modules) | ✅ Ya — atau Node/Express jika Sukarel |
| Auth | **Sendiri** — bcrypt + cookie httpOnly | ✅ Ya — tiada vendor lock |
| Storan Fail | URL luar (Drive/CDN) atau R2/S3 | ✅ Ya |
| Hosting | Cloudflare Worker (assets + API satu deploy) | ✅ Ya |

**Tukar provider = tukar satu baris** dalam `.env`. Tiada SDK provider dalam kod.

---

## 📁 Fail dalam Kemahiran Ini

* `SKILL.md` — Aliran kerja & piawaian wajib ejen.
* `resources/schema-postgres-template.sql` — Templat jadual PostgreSQL, fungsi session GUC, policy RLS, dan seed data (provider-agnostic).
* `resources/fullstack-template-manifest.md` — Templat struktur projek penuh: frontend Vite + Worker API + `wrangler.jsonc` + `.dev.vars.example`.

---

## 🚀 Cara Mengaktifkan Kemahiran Ini

Taipkan arahan seperti:
* *"Gunakan bz-bimo-004-post untuk bina sistem pengurusan ejen dan komisen berdasarkan AppFeatures.md."*
* *"Bina webapp tempahan servis kereta guna React + PostgreSQL, deploy ke Cloudflare, saya guna Neon."*

---

## 🔄 Beza Daripada Versi Lama (Supabase)

| Dahulu (`bz-bimo-sb`) | Sekarang (`bz-bimo-004-post`) |
| :--- | :--- |
| Terikat Supabase | Provider-agnostic |
| Supabase Auth | Auth sendiri (bcrypt + cookie) |
| Supabase Storage | URL luar / R2 / S3 |
| Akses DB terus dari frontend | API layer sendiri di Worker |
| RLS guna `auth.uid()` | RLS guna session GUC |
| Deploy Cloudflare Pages | Deploy Cloudflare Worker (assets + API) |

**Taklimat:** `schema.sql` versi lama **tidak** serasi dengan versi ini — fungsi `auth.uid()` dan jadual `auth.users` tiada dalam Postgres biasa. Jangan campur fail skema.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-17
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-12-12
- **Versi Ejen:** v3.2.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-17 | v1.0.0 | Kelahiran awal builder Cloudflare Workers + PostgreSQL (`bz-minion-post`) | BZAcademy |
| 2026-11-18 | v2.0.0 | Dua fail config (`wrangler.jsonc` + `wrangler.local.jsonc`), `dbBinding` & RLS GUC | BZAcademy |
| 2026-11-26 | v3.0.0 | Penstrukturan kumpulan builder kepada `bz-bimo-004-post` (`@bz-004-post`) | bz-bimo-manage-agent |
| 2026-11-26 | v3.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
| 2026-12-12 | v3.1.1 | guide.md Langkah 3: whoami dahulu, logout/login jika akaun salah | bz-bimo-manage-agent |
| 2026-12-12 | v3.2.0 | Piawaian guide.md baharu: command PowerShell siap copy-paste, step berlabel (TERMINAL/BROWSER) & berurutan, Checklist Progress (tanda [x] melalui AI atau manual); rujukan references/guide-standard.md | bz-bimo-manage-agent |
