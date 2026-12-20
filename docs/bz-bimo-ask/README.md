# bz-bimo-ask — Meja Pertanyaan Ekosistem BZ-Bimo

**Fasa:** Fasa 2 (Sokongan) | **Panggil:** `/bz-bimo-ask` · `@bz-ask` · `$bz-bimo-ask`

## Bila guna
- Nak tahu skill BZ-Bimo tertentu buat apa (contoh: *"$bz-bimo-ask aku nak tahu bz-bimo continue buat apa"*).
- Nak banding dua skill, atau tak pasti nak panggil siapa untuk sesuatu kerja.
- Nak faham aliran 001 hingga 006, cara versi naik atau cara fail MP dinamakan.

## Apa ia buat
1. Jalankan `scripts/catalog.mjs` (baca sahaja) untuk membaca terus semua skill BZ-Bimo yang dipasang: frontmatter, picu, "jangan guna untuk", skrip, rujukan, rangka `SKILL.md` dan versi ejen.
2. Bila soalan teknikal, baca bahagian `SKILL.md` atau kod skrip sebenar dan petik `fail:baris`.
3. Jawab dalam format tetap: ringkasan, bila guna, apa ia buat, hasil, jangan guna untuk, cara panggil, sumber.

## Kenapa tiada salinan spesifikasi
Spesifikasi dibaca terus daripada skill yang dipasang setiap kali soalan ditanya, jadi jawapan tidak ketinggalan selepas `bz-bimo-updater` atau `bz-bimo-manage-agent` mengubah skill.

## Jaminan keselamatan
- 100% baca sahaja. Tiada fail ditulis, dan skrip skill lain tidak dijalankan.
- Tidak menyentuh `outputPRD/` atau projek pengguna.

## Handoff
- Upstream: pengguna (soalan bebas).
- Downstream: ejen pemilik yang dicadangkan dalam jawapan (contoh `@bz-continue`, `@bz-addmodule`, `@bz-manage-agent`), hanya selepas pengguna setuju.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-12-16
- **Status:** ASAL
- **Tarikh Kemaskini Terakhir:** -
- **Versi Ejen:** v1.0.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-12-16 | v1.0.0 | Kelahiran awal ejen `bz-bimo-ask` (meja pertanyaan baca sahaja, katalog langsung `catalog.mjs`, peta soalan) (`ASAL`) | bz-bimo-manage-agent |
