# bz-bimo-updater — Penyemak & Pemandu Kemas Kini BZ-Bimo

**Fasa:** Fasa 2 (Sokongan) | **Panggil:** `/bz-bimo-updater` · `@bz-updater`

## Bila guna
- Nak tahu ada versi BZ-Bimo yang lebih baharu atau tidak, dan apa yang baharu.
- Nak kemas kini pemasangan sedia ada (klon Git atau pakej zip) tanpa teka langkah.

## Apa ia buat
1. Kenal pasti klon Git atau pakej zip.
2. `node install-bz-bimo.mjs --check-update` (baca sahaja): bandingkan `version.json` di GitHub dengan versi pemasang.
3. Bentang apa yang baharu (output semakan, `git log HEAD..origin/main`).
4. Tanya kebenaran, kemudian `git pull --ff-only` atau pandu muat turun zip (sahkan SHA-256), jalankan pemasang, `--verify`.

## Jaminan keselamatan
- Semakan versi 100% baca sahaja. Tiada muat turun atau pemasangan tanpa kebenaran.
- Tidak menyentuh `outputPRD/` atau kod projek pengguna.
- Flag `--check-update` boleh dipakai terus oleh sesiapa tanpa ejen: `node install-bz-bimo.mjs --check-update`.

## Handoff
- Upstream: pengguna / `installbimo.md` (pemasangan kali pertama).
- Downstream: `bz-bimo-manage-agent` jika pengguna mahu ubah ejen; `bz-bimo-continue` untuk sambung projek selepas kemas kini.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-12-13
- **Status:** ASAL
- **Tarikh Kemaskini Terakhir:** -
- **Versi Ejen:** v1.0.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-12-13 | v1.0.0 | Kelahiran awal ejen `bz-bimo-updater` (semak versi + pandu kemas kini, bungkus `--check-update`) (`ASAL`) | bz-bimo-manage-agent |
