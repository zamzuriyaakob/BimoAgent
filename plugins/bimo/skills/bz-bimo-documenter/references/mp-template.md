TEMPLAT MASTER PROGRESS (`mp_XXX_<slug>.md`)
=============================================

Fail ini dijana dan diurus secara rasmi oleh **`bz-bimo-documenter`** (`scripts/version-track.mjs`).
Untuk perubahan modul/UI baharu, jalankan:
```powershell
node skills/bz-bimo-documenter/scripts/version-track.mjs init outputPRD/[nama-projek] --type <module|ui> --slug <slug> --title "<Tajuk>"
```
Untuk deploy pertama (`v1.0.0`), `bz-bimo-006-deploy` menjalankan `version-track.mjs mark-deployed` untuk mencipta `mp_001_initial-deploy.md` secara automatik.

---

## Templat A: `mp_001_initial-deploy.md` (Deploy Pertama `v1.0.0` — Dijana Automatik)

```markdown
# Master Progress (mp_001_initial-deploy) — Deploy Pertama & Baseline Asal (v1.0.0)

- **Projek:** [nama projek]
- **Jujukan Master Progress:** `mp_001`
- **Versi:** `v1.0.0` (Binaan Asal Step 2 / Deploy Pertama)
- **Status Semasa:** `DEPLOYED_LIVE` (<LIVE_URL> pada <tarikh>)
- **Status Audit (`audit-project.mjs`):** LULUS [n] | GAGAL [n] | AMARAN [n] | DILEWATI [n]
- **Dokumen Rujukan Utama:** `PRD.md` & `SystemFlow.html` (`v1.0.0`)
- **Jumlah Fail Baseline (SHA-256 Snapshot):** [n] fail
- **Tarikh Rekod:** [tarikh]

## 1. Ringkasan Deploy Pertama (v1.0.0)
Rekod baseline asal dan URL produksi pertama. Sebarang modul baharu selepas ini disambung pada `mp_002_<slug>.md`.

## 2. Senarai Pending Items & Amaran Semasa Deploy Pertama
- [ ] [Item amaran audit / pending item yang perlu disusuli dalam mp_002+]

## 3. Semakan Manual Produksi
- [ ] Sahkan 0 console error dalam browser pada URL live
- [ ] Sahkan log masuk akaun demo & butang "Muat Data Demo" berfungsi
- [ ] Sahkan aliran CRUD + Recycle Bin berfungsi pada skrin telefon (360px–430px)
```

---

## Templat B: `mp_002_<slug>.md`+ (Penambahan Modul `+0.1.0` atau Kemaskini UI `+0.0.1`)

**Semua bahagian WAJIB ada.** Jika sesuatu bahagian tidak berkaitan, tulis `"TIADA - [sebab]"`.

```markdown
# Master Progress (mp_XXX_[slug]) — [Nama Modul / Perubahan]

- **Projek:** [nama projek]
- **Jujukan Master Progress:** `mp_XXX`
- **Jenis Perubahan:** `+0.1.0 (Penambahan Modul Baharu)` atau `+0.0.1 (Perubahan UI/UX)`
- **Versi Sebelum:** `v[versi-lama]` ➔ **Versi Sasaran:** `v[versi-baru]`
- **Status Semasa:** `IN_PROGRESS` *(bertukar kepada `AUDITED_READY` selepas `finalize`, dan `DEPLOYED_LIVE` selepas deploy)*
- **Fail Aliran Baharu:** `SystemFlow_v[versi-baru]_[slug].html` *(`PRD.md` & `SystemFlow.html` asal dikekalkan)*
- **Tarikh Mula:** [tarikh]

---

## 1. Ringkasan Modul
[Satu perenggan: modul ini apa, siapa guna, masalah apa yang diselesaikan.]

## 2. Baseline Beku (Dari `addmodule-baseline.json`)
| Item | Nilai | Sumber |
| :--- | :--- | :--- |
| Hos | | `Stack-Choice.md` |
| Pangkalan data | | `Stack-Choice.md` + `schema.sql` |
| Mode binding DB | | `Stack-Choice.md` |
| Auth | | `Stack-Choice.md` |
| Storan fail | | `Stack-Choice.md` |
| Payment | | `Stack-Choice.md` |
| Builder asal | | `Stack-Choice.md` |

## 3. Skop Modul
- **Yang MASUK:** [senarai]
- **Yang TIDAK masuk:** [senarai + sebab + alternatif dalam skop]

## 4. Data & Skema
- Jadual sedia ada digunakan / jadual baharu + soft-delete + index + RLS (jika Postgres) + seed.

## 5. Route API & Guard Auth
- Method, path, guard auth, peranan.

## 6. Skrin & Mobile-First (`360px–430px`)
- Halaman, fail, komponen, card stack list / slide-up sheet.

## 7. Fail Yang Akan Diubah & Fail Kekal Asal
- Senarai fail diubah / ditambah vs fail asal yang tidak disentuh (`PRD.md`, `SystemFlow.html`).

## 8. Preview Aliran Baharu (`SystemFlow_v[versi-baru]_[slug].html`)
- Bandingkan nod `ASAL (v1.0.0)` (neutral) vs nod `BAHARU (v[versi-baru])` (berlencana/berwarna aksen) + ringkasan perbezaan di bahagian atas.

## 9. Verification & Audit
- `node skills/bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/[nama-projek]` (status tidak boleh turun).
- `node skills/bz-bimo-documenter/scripts/version-track.mjs finalize outputPRD/[nama-projek]`

## 10. Rekod Final Modification (Disahkan SHA-256 Tanpa Git)
*(Seksyen ini ditulis secara automatik oleh `version-track.mjs finalize` — senarai fail ADDED / MODIFIED / DELETED serta pengesahan `PRD.md` & `SystemFlow.html` asal tidak diubah.)*
```
