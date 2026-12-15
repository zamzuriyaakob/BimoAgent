# BZ-Bimo Deploy (`bz-bimo-006-deploy`)

Jalankan deploy produksi terus - pengguna tak copy-paste command ke terminal. User bagi requirement melalui chat, agent jalankan semua command.

## Aliran

```
pra-flight (node, wrangler, login, akaun semasa vs sasaran)
  -> baca Stack-Choice.md + config
  -> audit (wajib lulus dulu)
  -> pasang alat jika tiada -> pilih/sahkan akaun CF (guna semasa atau tukar: logout + login browser)
  -> infra (D1 / Hyperdrive / secrets)
  -> build
  -> deploy (gate kelulusan pengguna)
  -> verify (curl, seed count, browser)
  -> deploy-report.md
```

## Prinsip

- Akaun Cloudflare disahkan setiap projek: papar `wrangler whoami`, pengguna pilih guna atau tukar. Akaun disimpan dalam `outputPRD/<projek>/deploy-target.json`.
- Publish = awam. Minta kelulusan pengguna sebelum deploy pertama.
- Ikut config projek, jangan hard-code nama.
- Idempotent: periksa D1/Hyperdrive ada dulu sebelum create.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-17
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-12-15
- **Versi Ejen:** v3.3.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-17 | v1.0.0 | Kelahiran awal ejen auto-deploy Wrangler (`bz-minion-deploy`) | BZ-Bimo |
| 2026-11-18 | v2.0.0 | Sokong `dbBinding` bersyarat untuk PostgreSQL & ejen portable | BZ-Bimo |
| 2026-11-26 | v3.0.0 | Penomboran `bz-bimo-006-deploy`, gate finalize `SystemFlow` pra-deploy & serah `mp_001` ke `bz-bimo-documenter` | bz-bimo-manage-agent |
| 2026-11-26 | v3.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
| 2026-12-12 | v3.2.0 | Semakan akaun Cloudflare semasa vs sasaran (whoami + deploy-target.json), pilihan guna/tukar akaun (logout/login), bantu pasang Node/Wrangler, status pra-flight baharu, ujian regresi pra-flight | bz-bimo-manage-agent |
| 2026-12-12 | v3.2.1 | Langkah 4A: sinkron checklist guide.md (tanda step yang agent siapkan), minta pengguna sahih Authorized Domains Firebase; deploy-fb-pages.md guna pages project create | bz-bimo-manage-agent |
| 2026-12-15 | v3.3.0 | Langkah 2A: jana/serah DEPLOY-MANUAL.md (arahan deploy salin-tampal) tanpa tunggu pengguna minta; mark-deployed selepas deploy di luar chat | bz-bimo-manage-agent |
