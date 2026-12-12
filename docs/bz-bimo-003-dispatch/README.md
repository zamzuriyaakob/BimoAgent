# BZ-Bimo Dispatch (`bz-bimo-003-dispatch`)

Dispatcher antara Step 1 dan Step 2. Pengguna pilih **hos** dan **pangkalan data** sebagai dua pilihan berasingan, skill ini petakan ke builder yang betul dan tulis `Stack-Choice.md`.

## Aliran

```
AppFeatures.md (Step 1)
  -> pilih hos (hosting-options.md)
  -> pilih pangkalan data (dispatch-cf / dispatch-d1 / dispatch-postgres / dispatch-firebase / dispatch-sheets)
  -> tulis Stack-Choice.md
  -> serah ke builder (bz-bimo-004-cf / post / fb / gas)
```

## Routing

| Hos | DB | Builder |
| :--- | :--- | :--- |
| Cloudflare Workers | D1 | `bz-bimo-004-cf` |
| Cloudflare Workers | PostgreSQL | `bz-bimo-004-post` |
| Cloudflare Pages | Firestore | `bz-bimo-004-fb` |
| Google Apps Script | Google Sheets | `bz-bimo-004-gas` |

## Prinsip

- Pengguna yang pilih, agent cadang sahaja.
- Hos dan DB di tanya berasingan.
- Dispatcher tak tulis kod.
- Boleh bukti - nyatakan apa sudah disahkan dan apa belum.

## Kandungan `Stack-Choice.md`

- Metadata (hos, DB, auth, storan fail, builder)
- Mapping ke builder
- Prasyarat yang perlu diberi pengguna
- Arahan deploy
- **Laluan pindah keluar** - 1 baris setiap lapisan (alternatif + apa yang perlu disimpan)
- **Corak keselamatan data** - role DB, RLS session, rahsia, medan dilindungi
- Nota & keputusan

Rujukan: `references/exit-paths.md` (isi dua seksyen terakhir).

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-17
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-12-12
- **Versi Ejen:** v3.1.1

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-17 | v1.0.0 | Kelahiran awal skill (`bz-minion-dispatch`) untuk pemilihan Hos + DB | BZAcademy |
| 2026-11-18 | v2.0.0 | Tambah Langkah 3B (`dbBinding`), medan `Payment` & serahan `<deliver-assets>` | BZAcademy |
| 2026-11-26 | v3.0.0 | Penstrukturan nombor jujukan kepada `bz-bimo-003-dispatch` (`@bz-003-dispatch`) | bz-bimo-manage-agent |
| 2026-11-26 | v3.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
| 2026-12-12 | v3.1.1 | Selaras prasyarat Cloudflare dalam dispatch-cf.md dengan semakan akaun 006-deploy | bz-bimo-manage-agent |
