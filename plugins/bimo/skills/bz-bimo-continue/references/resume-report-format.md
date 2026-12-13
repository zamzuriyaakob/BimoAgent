FORMAT LAPORAN SAMBUNG KERJA (`bz-bimo-continue`)
================================================

Gunakan rujukan ini untuk membentangkan hasil imbasan `outputPRD/` (Langkah 1) dan rumusan Master Progress projek (Langkah 4) secara konsisten.

---

## 1. Jadual Senarai Projek (`outputPRD/`) — Langkah 1

Paparkan jadual ringkas hasil `scan-projects.mjs list outputPRD`:

```markdown
| # | Projek (`slug`) | Versi Semasa | Bil. Fail `mp_XXX` | Fail MP Terkini / Tahap | Status |
| :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | `contoh-projek` | `v1.1.0` | 2 | `mp_002_laporan.md` | `IN_PROGRESS` |
| 2 | `projek-lama` | `-` | 0 | `AUDITED_READY_FOR_DEPLOY` | Belum ada `mp_001` |
```

> Paparkan soalan dalam **heading besar (`## ❓ PROJEK MANA YANG ANDA MAHU SAMBUNG?`)** bersama nota **`Proceed with recommendation`**. Jika jumlah projek <= 4, masukkan ke pilihan `ask_user` (atau tool soal pengguna ikut host) dengan projek paling aktif (`IN_PROGRESS` atau terbaru dikemas kini) di posisi pertama bertanda **`⭐ [RECOMMENDED]`**. Jika > 4, papar jadual penuh, tanda projek paling aktif dengan **`⭐ [RECOMMENDED]`**, dan tunggu pilihan pengguna (atau balas `Proceed with recommendation`).

---

## 2. Templat Laporan Untuk Projek Ada `mp_XXX_*.md` (`mpCount >= 1`) — Langkah 4

### 1. Bilangan & Sejarah Versi `mp_XXX_*.md`
- **Jumlah Versi MP:** `[N]` fail (`mp_001` hingga `mp_XXX`)
- **Versi Terkini:** `[latestMp.file]` — **`v[versi]`** (`Status: [latestMp.status]`)

| Jujukan | Fail | Versi | Status | Ringkasan / Tajuk |
| :---: | :--- | :---: | :--- | :--- |
| `mp_001` | `mp_001_initial-deploy.md` | `v1.0.0` | `DEPLOYED_LIVE` | Deploy Pertama & Baseline Asal |
| `mp_002` | `mp_002_<slug>.md` | `v1.1.0` | `IN_PROGRESS` | ... |

### 2. Rumusan Progress Terkini (`[latestMp.file]`)
- **Tajuk & Objektif:** Ringkasan 2–3 ayat daripada kandungan MP terkini (Seksyen 1 & Seksyen 3).
- **Status Semasa & Tarikh:** `[statusRaw]` (`[date]`)
- **Audit & Aliran Sistem:** `[auditSummary]` | Fail aliran: `[flowFile]` (Wujud / Belum wujud)
- **Rekod Perubahan Fail (SHA-256):** `[addedCount]` fail baharu, `[modifiedCount]` fail diubah (atau *"Belum dimuktamadkan — `finalize` belum dijalankan"*).
- **Item Sudah Siap (`- [x]`):** senaraikan ringkas (atau nyatakan jika tiada tanda `[x]`).

### 3. Semakan Uphold Work & Pending Work
Nyatakan status secara tegas: **ADA** atau **TIADA**.
- **Uphold Work (Kerja Tertangguh / Separuh Jalan):**
  - Senaraikan semua `upholdSignals` yang dikesan (contoh: status `IN_PROGRESS`, status `AUDITED_READY` belum deploy, `SystemFlow_v*` belum wujud, `finalize` belum dibuat, placeholder belum diisi, atau penanda `uphold`/`on-hold`).
- **Pending Work (`- [ ]`) Dalam MP Terkini:**
  - Senaraikan setiap item `- [ ]` mengikut seksyen dalam `[latestMp.file]`.
- **Carry-Over Pending Daripada MP Terdahulu (`mp_001`..`mp_N-1`):**
  - Jika masih ada kotak `- [ ]` yang belum bertukar kepada `- [x]` dalam `mp_001_initial-deploy.md` atau MP sebelumnya, wajib senaraikan di sini.
- **Langkah Manual Pengguna (Jika Ada):**
  - Senaraikan kandungan Seksyen 9 (*Langkah Manual Pengguna*) jika bukan `TIADA`.

### 4. Cadangan Langkah Sambungan
- Terangkan 1–2 langkah seterusnya yang paling logik berdasarkan `recommendedNextAgents`, kemudian paparkan soalan dalam **heading besar (`## ❓ LANGKAH SAMBUNGAN: Apa Yang Anda Mahu Buat Seterusnya?`)** dengan tindakan terbaik di posisi pertama bertanda **`⭐ [RECOMMENDED]`** serta nota pintasan **`Proceed with recommendation`** dan tunggu keputusan pengguna di Langkah 5.

---

## 3. Templat Fallback Untuk Projek Tiada `mp_XXX_*.md` (`mpCount === 0`)

Gunakan format ini apabila projek wujud dalam `outputPRD/` tetapi belum mempunyai `version.json` atau sebarang fail `mp_XXX_*.md`:

```markdown
### Status Projek `[slug]` (0 Fail `mp_XXX_*.md`)
- **Bilangan Fail `mp_XXX_*.md`:** `0` (rekod Master Progress belum diwujudkan — tiada fail dicipta oleh imbasan ini).
- **Tahap Semasa Dikesan:** `[legacyAnalysis.stage]`
- **Artifak Sedia Ada:** `AppFeatures.md` ([Ada/Tiada]), `Branding.md` ([Ada/Tiada]), `Stack-Choice.md` ([Ada/Tiada]), `PRD.md` ([Ada/Tiada]), `app/` ([Ada/Tiada]), `audit-report.md` ([Ada/Tiada]), `deploy-report.md` ([Ada/Tiada]).
- **Keputusan Audit Terkini (Jika Ada):** LULUS `[n]` | GAGAL `[n]` | AMARAN `[n]` | DILEWATI `[n]`
- **Uphold / Pending Work:** [Terangkan bahagian pipeline yang belum selesai, contoh: sudah audit tetapi belum deploy untuk mencipta `mp_001_initial-deploy.md`, atau ada amaran audit].
- **Cadangan Ejen Sambungan:** `[recommendedNextAgents]`.
```

---

## 4. Matriks Pemetaan Status ➔ Ejen Handoff

| Status / Tahap Dikesan | Ejen Utama Disyorkan | Ejen Alternatif | Tujuan Sambungan |
| :--- | :--- | :--- | :--- |
| `IN_PROGRESS` | `bz-bimo-addmodule` (`@bz-addmodule`) | `bz-bimo-documenter` (`@bz-documenter`) | Teruskan binaan modul tertangguh, kemas kini `SystemFlow_v*`, audit & `finalize`. |
| `AUDITED_READY` / `BASELINE_READY` | `bz-bimo-006-deploy` (`@bz-006-deploy`) | `bz-bimo-addmodule` (`@bz-addmodule`) | Deploy versi sedia ada ke produksi (`mark-deployed`) atau tambah modul lagi. |
| `DEPLOYED_LIVE` + ada pending `- [ ]` | `bz-bimo-addmodule` (`@bz-addmodule`) | `bz-bimo-documenter` (`@bz-documenter`) | Buat `mp_XXX` baharu untuk selesaikan pending items atau tutup item yang sudah siap. |
| `DEPLOYED_LIVE` (tiada pending) | `bz-bimo-addmodule` (`@bz-addmodule`) | `bz-bimo-documenter` (`@bz-documenter`) | Tambah ciri/modul baharu (`mp_002`+) atau semak dokumen/versi. |
| `0 MP` — `DEPLOYED_NO_MP` | `bz-bimo-documenter` (`@bz-documenter`) | `bz-bimo-addmodule` (`@bz-addmodule`) | Wujudkan `mp_001_initial-deploy.md` (`v1.0.0`) atau terus tambah modul baharu. |
| `0 MP` — `AUDITED_READY_FOR_DEPLOY` | `bz-bimo-006-deploy` (`@bz-006-deploy`) | `bz-bimo-addmodule` (`@bz-addmodule`) | Deploy pertama untuk hasilkan `mp_001_initial-deploy.md` + URL live. |
| `0 MP` — `AUDIT_FAILED` / `BUILT_UNAUDITED` | `bz-bimo-005-audit` (`@bz-005-audit`) | Builder `004-*` berkaitan | Jalankan/baiki audit kualiti sebelum deploy. |
| `0 MP` — `DISPATCHED_NOT_BUILT` | Builder `bz-bimo-004-*` ikut `Stack-Choice.md` | `bz-bimo-003-dispatch` | Lengkapkan pembinaan `PRD.md`, `schema.sql` & `app/`. |
| `0 MP` — `ANALYZED_NOT_DISPATCHED` | `bz-bimo-003-dispatch` (`@bz-003-dispatch`) | `bz-bimo-002-analysis` | Pilih hos & pangkalan data untuk menjana `Stack-Choice.md`. |
| `0 MP` — `DRAFT_OR_EMPTY` | `bz-bimo-002-analysis` (`@bz-002-analysis`) | `bz-bimo-001-start` | Lengkapkan analisis keperluan, `SystemFlow.html` & `Branding.md`. |
