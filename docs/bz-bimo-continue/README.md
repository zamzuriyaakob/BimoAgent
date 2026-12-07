# BZ-Bimo Continue (`bz-bimo-continue`)

Pintu masuk **sambung kerja (*read-only analyzer*)** dalam ekosistem BZ-Bimo untuk mengimbas projek sedia ada di dalam `outputPRD/`, mengira versi fail Master Progress (`mp_XXX_*.md`), merumuskan progress terkini, serta mengenal pasti sebarang *uphold work* atau *pending work* sebelum menyambung kerja dengan ejen yang tepat.

## Bila Digunakan
- Apabila mahu melihat senarai projek yang sudah sedia ada wujud dalam `outputPRD/` dan menyambung kerja.
- Apabila mahu mengetahui berapa versi `mp_XXX_*.md` yang ada, versi mana paling terkini, apakah rumusan progress yang sudah dilaksanakan, dan apa kerja tertangguh (*uphold* / *pending work*) yang perlu diselesaikan.
- Panggil terus dengan `/bz-bimo-continue` atau `@bz-continue`.

## Jaminan Read-Only
- Tidak seperti `version-track.mjs status` yang menjana `version.json` & `mp_001` secara automatik, `bz-bimo-continue` menggunakan skrip **`scripts/scan-projects.mjs`** yang **100% baca sahaja (*read-only*)** dan tidak mengubah sebarang fail projek.
- Jika projek belum mempunyai sebarang fail `mp_XXX_*.md`, ia akan melaporkannya dengan jelas beserta tahap pipeline semasa berdasarkan artifak (`AppFeatures.md`, `Stack-Choice.md`, `PRD.md`, `audit-report.md`, `deploy-report.md`).

## Perintah Skrip (`scripts/scan-projects.mjs`)
- `node skills/bz-bimo-continue/scripts/scan-projects.mjs list outputPRD` — Imbas semua folder projek dalam `outputPRD/`.
- `node skills/bz-bimo-continue/scripts/scan-projects.mjs inspect outputPRD/[nama-projek]` — Analisis semua fail `mp_XXX_*.md`, versi terkini, *uphold signals*, *pending items*, dan cadangan ejen sambungan.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-26
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-11-26
- **Versi Ejen:** v1.1.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-26 | v1.0.0 | Kelahiran awal ejen `bz-bimo-continue` (penganalisis `outputPRD/` read-only & `mp_XXX`) (`ASAL`) | bz-bimo-createagent |
| 2026-11-26 | v1.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
