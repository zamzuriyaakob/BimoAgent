# Peta Soalan BZ-Bimo ➔ Skill Pemilik ➔ Fail Untuk Dibaca

Gunakan jadual ini untuk soalan jenis C (siapa nak panggil) dan E (butiran teknikal). Ia **penunjuk sahaja**: sentiasa sahkan jawapan dengan membaca fail yang disenaraikan, kerana fail itu sumber kebenaran.

## Aliran utama (urutan biasa)

```
001-start ➔ 002-analysis ➔ 003-dispatch ➔ 004-(cf|fb|gas|post) ➔ 005-audit ➔ 006-deploy
                                                                         │
              continue (baca sahaja) ➔ addmodule ➔ 005-audit ➔ 006-deploy ┘   (perubahan seterusnya)
documenter = penjaga version.json, mp_XXX, SystemFlow_v*, DEPLOY-MANUAL.md, guide.md
```

## Topik ➔ pemilik

| Topik soalan | Skill pemilik | Fail untuk dibaca |
| :--- | :--- | :--- |
| Mula projek baharu / pilih idea | `bz-bimo-001-start` | `SKILL.md` |
| PRD, AppFeatures, Branding, SystemFlow asal (v1.0.0) | `bz-bimo-002-analysis` | `SKILL.md`, `references/` |
| Pilih hos + pangkalan data | `bz-bimo-003-dispatch` | `SKILL.md` |
| Bina aplikasi (Cloudflare D1 / Firebase / Apps Script / Postgres) | `bz-bimo-004-cf` / `-fb` / `-gas` / `-post` | `SKILL.md` setiap satu (banding dengan `show`) |
| Audit kualiti sebelum deploy | `bz-bimo-005-audit` | `SKILL.md`, `scripts/audit-project.mjs` |
| Deploy, akaun Wrangler, login Cloudflare | `bz-bimo-006-deploy` | `SKILL.md`, `scripts/wrangler-preflight.mjs`, `references/deploy-*.md` |
| Arahan deploy salin-tampal (`DEPLOY-MANUAL.md`) | `bz-bimo-documenter` | `scripts/deploy-guide.mjs` |
| Versi projek, `version.json`, fail `mp_XXX` | `bz-bimo-documenter` | `scripts/version-track.mjs` (`init`, `finalize`, `mark-deployed`, `status`) |
| Bila versi naik | `bz-bimo-documenter` | `version-track.mjs`: `init` kira sasaran sahaja; versi naik semasa `finalize` (dipanggil oleh `006-deploy` Langkah 2); `mark-deployed` tidak menaikkan versi |
| Nama fail MP | `bz-bimo-documenter` | `version-track.mjs` (`mp_<NNN>_<slug>.md`, `sanitizeSlug`, `nextMpSeq`) |
| Tambah modul / ubah UI projek siap | `bz-bimo-addmodule` | `SKILL.md` (scope freeze, `init` versi) |
| Sambung projek, lihat pending, versi terkini | `bz-bimo-continue` | `SKILL.md`, `scripts/scan-projects.mjs` (baca sahaja) |
| Payment gateway CHIP | `bz-bimo-chipasia` | `SKILL.md` |
| `.env` dan rules Firebase | `bz-connect-fb` | `SKILL.md` |
| Tukar Postgres tempatan ⇄ awan | `bz-postgres-switcher` | `SKILL.md`, `scripts/` |
| Semak / pasang versi BZ-Bimo terbaharu | `bz-bimo-updater` | `SKILL.md`, `SKILLS_ROOT/install-bz-bimo.mjs --check-update` |
| Pasang BZ-Bimo kali pertama | (tiada skill) | `SKILLS_ROOT/installbimo.md`, `SKILLS_ROOT/install-bz-bimo.mjs` |
| Cipta / ubah / audit skill BZ-Bimo, bina zip | `bz-bimo-manage-agent` | `SKILL.md`, `references/agent-blueprint.md`, `scripts/build-dist.py` |
| Soalan tentang skill BZ-Bimo sendiri | `bz-bimo-ask` | `scripts/catalog.mjs` |

## Nota
- Jika skill pemilik tiada dalam pemasangan (katalog tidak menjumpainya), beritahu pengguna dan cadangkan `bz-bimo-updater` atau `installbimo.md`.
- `docs/agentbimo.md` (jika ada dalam repo/zip) ialah peta rantaian rasmi; utamakan ia berbanding jadual ini jika bercanggah.
