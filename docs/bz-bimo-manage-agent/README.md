# BZ-Bimo Manage Agent (`bz-bimo-manage-agent`)

Ejen **Fasa 1 (Meta / Fleet & Lifecycle Manager)** yang bekerjasama secara langsung dengan [`agentbimo.md`](../agentbimo.md) untuk mengurus keseluruhan keluarga besar BZ-Bimo: melahirkan ejen baharu, mengaudit dan menala ejen sedia ada tanpa memutuskan rantaian *handoff*, serta menjalankan kemas kini pukal merentasi semua ahli keluarga.

## Tiga Mod Operasi Utama
1. **Mod 1 — Create / Self-Evolve:** Melahirkan skill & ejen baharu mengikut piawaian P6 lengkap dengan `SKILL.md`, `references/`, `agents/<ejen>/agent.md`, `docs/<skill>/README.md` (`Status: ASAL`), serta pendaftaran penuh ke `sync-*.ps1`, `skills/README.md`, dan `agentbimo.md`.
2. **Mod 2 — Audit, Tune & Enhance Ejen Sedia Ada:** Merujuk `agentbimo.md` dan `scripts/family-check.mjs`, memetakan rantaian *upstream/downstream*, membentangkan Jadual Impak sebelum edit, mengekalkan keselarasan *handoff*, dan merekodkan kemas kini ke dalam `skills/docs/<nama-skill>/README.md` (`Status: DIKEMASKINI`).
3. **Mod 3 — Operasi Pukal (*Fleet-Wide Update*):** Menerapkan arahan perubahan serentak kepada kesemua atau berbilang ahli keluarga Bimo (contohnya penyeragaman metadata, peraturan global, atau *Tarikh Lahir & Log Evolusi*), disusuli `family-check.mjs`, `lint-skill.js`, `sync-to-all-ai.ps1`, dan `run-tests.mjs`.

## Perintah Skrip (`scripts/family-check.mjs`)
- `node skills/bz-bimo-manage-agent/scripts/family-check.mjs skills` — Mengesahkan pariti 1:1 antara folder skill, skrip sync, ejen, dokumentasi, pautan *handoff*, dan status hayat (`ASAL` vs `DIKEMASKINI`).

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-26
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-12-13
- **Versi Ejen:** v2.2.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-26 | v1.0.0 | Kelahiran awal sebagai `bz-bimo-createagent` (`ASAL`) | bz-bimo-createagent |
| 2026-11-26 | v2.0.0 | Naik taraf & tukar nama ke `bz-bimo-manage-agent`: tambah Mod Audit/Tune, Mod Operasi Pukal, `scripts/family-check.mjs`, dan sistem jejak Tarikh Lahir/Kemaskini | bz-bimo-manage-agent |
| 2026-11-26 | v2.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna + pengesahan deterministik dalam `family-check.mjs` & `agent-blueprint.md` | bz-bimo-manage-agent |
| 2026-12-13 | v2.2.0 | Tambah panduan edaran: `references/distribute-zip.md` (bina zip pelajar, layout dua susunan folder, panduan pengguna baharu), `references/ide-targets-and-plugins.md` (lokasi skill setiap IDE, lapisan plugin), `scripts/build-dist.py`; seksyen Keselamatan Mesin Pengguna dan langkah `build-plugin.mjs` dalam pengesahan | bz-bimo-manage-agent |
