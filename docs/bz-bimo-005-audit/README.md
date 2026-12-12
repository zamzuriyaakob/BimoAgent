# BZ-Bimo Audit (`bz-bimo-005-audit`)

Penjaga kualiti output projek. Jalankan audit automatik pada mana-mana projek dalam `outputPRD/[nama-projek]/` sebelum serah kepada pelajar, client atau publisher.

## Guna

```powershell
node skills/bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/[nama-projek]
```

Output: `audit-report.md` + `audit-report.json` dalam folder projek.

## Apa yang dia check

- Kelengkapan 5 output wajib ikut builder yang dikesan (gas / fb / post / cf).
- Code fence genap, tiada aksara CJK, tiada placeholder bocor, tiada mojibake.
- Kesahihan SQL asas (kurungan, petik, statement).
- Rahsia dalam `.dev.vars` / `.env` (nama kunci je, nilai tak dipapar).
- `.gitignore` cover `node_modules`, `.wrangler`, `.dev.vars`, `.env`.
- `npm run build` exit 0.

## Status

- **LULUS** — tiada masalah.
- **GAGAL** — masalah sebenar, wajib baiki atau report.
- **AMARAN** — risiko / ketidaklengkapan.
- **DILEWATI** — semakan tak boleh dijalankan (contoh `node_modules` belum ada).

## Nota

`npm run build` hanya nyanyi frontend. SQL salah, placeholder dalam dokumen, dan rahsia yang bocor tak akan catch — sebab tu audit kena baca fail dokumen + SQL, bukan cuma build.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-17
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-12-12
- **Versi Ejen:** v3.1.1

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-17 | v1.0.0 | Kelahiran awal enjin QA & `audit-project.mjs` (`bz-minion-audit`) | BZAcademy |
| 2026-11-18 | v2.0.0 | Tambah PGlite WASM, semakan `db-config` & suite regresi `run-tests.mjs` | BZAcademy |
| 2026-11-26 | v3.0.0 | Penstrukturan nombor kepada `bz-bimo-005-audit` & ujian `version-track` + `continue` (13/13) | bz-bimo-manage-agent |
| 2026-11-26 | v3.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
| 2026-12-12 | v3.1.1 | Semakan baharu guide-format (AMARAN): checklist, blok powershell, placeholder builder; fixture good/old-format-guide | bz-bimo-manage-agent |
