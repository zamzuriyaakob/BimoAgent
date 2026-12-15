# BZ-Bimo Documenter (`bz-bimo-documenter`)

Pengurus rasmi **Fasa 3** dalam ekosistem BZ-Bimo bagi penjejakan versi Tanpa-Git (`v1.0.0` ➔ `+0.0.1` UI / `+0.1.0` Modul), rekod **Master Progress (`mp_001_initial-deploy.md`, `mp_002_<slug>.md`+)**, pengesahan SHA-256 *Final Modification*, serta penjanaan visual aliran baharu **`SystemFlow_v<versi>_<slug>.html`**.

## Peranan Dalam Model Hibrid
- **Ejen asal (`002-analysis`, `004-*`, `005-audit`):** Menjana dokumen kelahiran (`v1.0.0`) seperti `AppFeatures.md`, `Branding.md`, `SystemFlow.html`, `PRD.md`, `guide.md`, dan `audit-report.md`.
- **`bz-bimo-documenter`:** Menjaga semua rekod evolusi (`version.json`, `mp_XXX_*.md`, `SystemFlow_v*.html`, pending items, SHA-256 diff) dan dirujuk secara rasmi oleh `bz-bimo-006-deploy` serta `bz-bimo-addmodule`.

## Perintah Skrip (`scripts/version-track.mjs`)
- `status <project_root>` — Semak versi semasa & MP aktif.
- `mark-deployed <project_root> --url <live_url> --pending "<...>"` — Wujudkan `mp_001_initial-deploy.md` pada deploy pertama atau kemas kini `DEPLOYED_LIVE`.
- `init <project_root> --type <module|ui> --slug <slug> --title "<Tajuk>"` — Mulakan jujukan `mp_002`+ dan snapshot SHA-256.
- `finalize <project_root>` — Sahkan *Final Modification* & lindungi `PRD.md` + `SystemFlow.html` asal.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-26
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-12-15
- **Versi Ejen:** v1.3.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-26 | v1.0.0 | Kelahiran awal ejen Fasa 3 (pemilik `version-track.mjs`, `mp_001`/`mp_002+` & `SystemFlow_v*`) (`ASAL`) | BZ-Bimo |
| 2026-11-26 | v1.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
| 2026-12-12 | v1.2.0 | Tambah scripts/guide-progress.mjs (status/tick/untick checklist guide.md) + tests/run-guide-tests.mjs; peranan kemas kini guide ikut guide-standard.md | bz-bimo-manage-agent |
| 2026-12-15 | v1.3.0 | Tambah scripts/deploy-guide.mjs + subperintah `deploy-guide` (jana DEPLOY-MANUAL.md salin-tampal untuk terminal luar chat; auto pada finalize/mark-deployed) + Protokol Auto-Serah + tests/run-deploy-guide-tests.mjs | bz-bimo-manage-agent |
