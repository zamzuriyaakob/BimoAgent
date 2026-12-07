# BZ-Postgres Switcher (`bz-postgres-switcher`)

Kemahiran ini **mengaudit** setup PostgreSQL sedia ada bagi satu sistem, kemudian **mereka** modul switcher supaya admin boleh bertukar antara **Postgres local** dan **Postgres cloud** (Neon, Supabase, AWS RDS, Railway, Azure, self-hosted) tanpa menulis semula kod.

---

## 📁 Fail dalam Kemahiran Ini

* `SKILL.md` — Aliran kerja 5 fasa (audit → reka → spec borang → rancangan transfer → cutover).
* `references/audit-existing-setup.md` — Fail yang mesti dibaca semasa audit, provider fingerprint, halangan *owner-bypass RLS*, config dev lokal.
* `references/switcher-architecture.md` — Titik suntikan `getSql(env)`, registry di luar DB, corak suntikan `ctx.env`, keselamatan & SSRF, jangkauan local Postgres.
* `references/admin-form-spec.md` — Set medan borang Cloud & Local, kontrak endpoint *Test Connection*, aliran UI, 8 endpoint admin.
* `references/transfer-and-verify.md` — Auto vs manual, pre-flight gate, susunan FK, chunking, verifikasi, cutover, rollback, audit trail.
* `scripts/db-target-audit.mjs` — Audit target DB → laporan JSON (provider, RLS, policies, row counts, warnings BLOCKER).
* `scripts/db-transfer.mjs` — Transfer rekod DB (susunan FK-topological, chunk 5000, reset sequence kondisional, verifikasi count).

---

## 🔍 Bila Digunakan

Pengguna mahu bertukar antara **Postgres local** dan **Postgres cloud** untuk sistem yang dibina dengan `bz-bimo-004-post` — atau sekadar mahu tahu setup Postgres semasa sistem tersebut (local atau cloud, RLS on/off, berapa baris data).

**Jangan** gunakan skill ini untuk membina sistem baharu dari kosong ( guna `bz-bimo-004-post`), atau untuk satu query SQL / satu edit schema.

---

## 🛠️ Cara Mengaktifkan Kemahiran Ini

Taipkan arahan seperti:
* *"Guna bz-postgres-switcher untuk scan setup postgres sistem aku."*
* *"Tukar database sistem aku dari Neon ke local Postgres."*
* *"Nak tambah modul switcher DB dalam backend worker aku, design je dulu."*

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-17
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-11-26
- **Versi Ejen:** v2.1.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-17 | v1.0.0 | Kelahiran awal arkitek DB switcher PostgreSQL local/cloud | BZAcademy |
| 2026-11-18 | v2.0.0 | Pembersihan 2 laluan CLI & 27 serpihan teks + integrasi `wrangler.local.jsonc` | BZAcademy |
| 2026-11-26 | v2.0.0 | Selaraskan rujukan builder ke `bz-bimo-004-post` | bz-bimo-manage-agent |
| 2026-11-26 | v2.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
