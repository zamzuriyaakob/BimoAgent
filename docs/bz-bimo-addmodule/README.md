# BZ-Bimo Add Module (`bz-bimo-addmodule`)

Tambah modul baharu ke projek yang **sudah dibina** - tanpa keluar dari skop asalnya.

## Aliran

```
Stack-Choice.md + PRD.md + AppFeatures.md + SystemFlow.html + schema.sql + app/
  -> scope-scan.mjs      = baseline beku + status versi (JSON)
  -> ringkasan baseline dalam chat
  -> soal jawab (3 giliran, 3-5 soalan, cadangan di posisi pertama)
  -> scope-check.mjs     = vonis skop (DALAM_SKOP / PERLU_TINDAKAN / LUAR_SKOP)
  -> version-track.mjs init = baca mp_001_initial-deploy.md (v1.0.0) & sambung mp_002_<slug>.md (+0.0.1 UI / +0.1.0 Modul)
  -> laksanakan (schema.sql -> SystemFlow_v<versi>_<slug>.html [preview beza asal vs baru] -> app/ -> guide.md; PRD.md & SystemFlow.html asal dikekalkan)
  -> audit-project.mjs   = status tak boleh turun
  -> version-track.mjs finalize = rekod Final Modification (SHA-256 diff tanpa Git) dalam mp_002_<slug>.md
  -> serah fail
```

## Prinsip

- **Beku skop asal mengikat modul baharu.** Hos, enjin DB, auth, storan, corak lapisan.
- **Kaji semula dahulu, tanya kemudian** - jangan tanya apa yang fail sudah jawab.
- **Soalan sentiasa ada cadangan** dengan sebab teknikal.
- **Tolak dengan sebab + alternatif dalam skop**, bukan sekadar "tak boleh".
- **Jangan ubah fail yang tidak berkaitan.**
- **Audit semula selepas siap.**

## Status skop

| Status | Maksud |
| :--- | :--- |
| `DALAM_SKOP` | Semua sesuai dengan beku - teruskan |
| `PERLU_TINDAKAN` | Boleh, tapi ada syarat belum dipenuhi - tunjuk syarat + cara penuhi |
| `LUAR_SKOP` | Melanggar beku - jelaskan sebab + alternatif |

## Contoh luar skop

| Permintaan | Status | Alternatif |
| :--- | :--- | :--- |
| Cloudflare -> Vercel / VPS | `LUAR_SKOP` | Index DB, pagination, cache Worker |
| D1 -> PostgreSQL / Firestore | `LUAR_SKOP` | Guna enjin sedia ada (JOIN / view) |
| Postgres provider ganti (Neon -> Railway) | `DALAM_SKOP` | Kemas kini `.env.example` + `guide.md` |
| Hyperdrive -> direct | `LUAR_SKOP` | Guna `bz-postgres-switcher` |
| Email/password -> Google OAuth | `LUAR_SKOP` | Tambah peranan/capability dalam session sedia ada |
| R2 -> Firebase Storage | `LUAR_SKOP` | Guna bucket sedia ada |
| Tiada payment -> CHIP | `PERLU_TINDAKAN` | Guna `bz-bimo-chipasia` |
| Tambah jadual (enjin sama) | `PERLU_TINDAKAN` | FK + soft delete + seed + index (+ RLS kalau Postgres) |

## Kandungan

- `references/scope-guard.md` - peraturan beku penuh
- `references/review-checklist.md` - apa nak kaji semula dalam setiap fail
- `references/intake-questions.md` - bank soalan fasa 3
- `references/module-plan-template.md` - templat Master Progress `mp_XXX_<slug>.md`
- `scripts/scope-scan.mjs` - baseline JSON + pengesanan versi
- `scripts/scope-check.mjs` - penentu skop (exit 0/1/2)
- `../bz-bimo-documenter/scripts/version-track.mjs` - pengurus `version.json`, `mp_XXX_<slug>.md` & *Final Modification* SHA-256 tanpa Git (diurus oleh `bz-bimo-documenter`)

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-18
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-12-12
- **Versi Ejen:** v2.1.1

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-18 | v1.0.0 | Kelahiran awal penambah modul dengan `Scope Freeze` (`scope-scan.mjs` + `scope-check.mjs`) | BZAcademy |
| 2026-11-26 | v2.0.0 | Tambah `SystemFlow_v*` visual diff & asingkan `version-track.mjs` ke `bz-bimo-documenter` (`mp_002+`) | bz-bimo-manage-agent |
| 2026-11-26 | v2.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
| 2026-12-12 | v2.1.1 | Kemas kini guide.md ikut guide-standard.md: kekalkan [x] dan kunci, tambah step di hujung; baca progress melalui guide-progress.mjs | bz-bimo-manage-agent |
