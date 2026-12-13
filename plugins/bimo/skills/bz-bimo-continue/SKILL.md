---
name: bz-bimo-continue
description: >-
  Gunakan kemahiran ini apabila pengguna mahu menyambung kerja pada projek sedia ada di dalam outputPRD/, melihat senarai projek yang sudah wujud, mengira berapa versi fail mp_XXX_*.md yang ada, menyemak versi terkini beserta rumusan progress yang telah dilaksanakan, atau menyemak sebarang uphold work dan pending work berdasarkan dokumentasi mp terkini sebelum menyerahkan kepada ejen sambungan.
  Picu: "bz-bimo-continue", "bz-continue", "sambung projek", "sambung kerja", "continue project", "semak outputPRD", "semak mp terkini", "pending work projek".
  Jangan guna untuk memulakan projek baharu dari katalog idea (gunakan bz-bimo-001-start), jangan guna untuk terus membina modul atau mengubah kod aplikasi (gunakan bz-bimo-addmodule), dan jangan guna untuk menulis atau memuktamadkan fail mp_XXX atau version.json (gunakan bz-bimo-documenter).
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Continue — Penganalisis Sambungan Kerja & Master Progress (Read-Only)

Kemahiran ini bertindak sebagai **pintu masuk sambung kerja** untuk projek sedia ada dalam `outputPRD/`. Ia menganalisis projek dan fail Master Progress (`mp_XXX_*.md`) secara **baca sahaja (*read-only*)**, membentangkan rumusan terkini serta kerja tertangguh (*uphold* & *pending work*), dan menyerahkan konteks kepada ejen pelaksanaan yang tepat.

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

---

## 📢 Protokol Soalan Mesra Pengguna (WAJIB Setiap Kali Bertanya)

Setiap kali perlu mengajukan sebarang soalan atau pengesahan kepada pengguna (sama ada dalam chat atau bersama tool `ask_user` / `ask_question` / `AskUserQuestion`):
1. **Saiz Font Besar & Jelas Dilihat:** Pisahkan blok soalan dengan garisan `---` dan tulis tajuk soalan menggunakan **heading Markdown besar (`## ❓ ...`)** — jangan sorok soalan dalam perenggan teks kecil supaya pengguna tidak perlu tercari-cari apa yang perlu dijawab.
2. **Sediakan Pilihan + Tanda `⭐ [RECOMMENDED]`:** Setiap soalan wajib menyertakan pilihan bernombor berserta penerangan ringkas yang mudah difahami (mesra bukan-teknikal). Letakkan pilihan terbaik di **posisi pertama** dengan tanda **`⭐ [RECOMMENDED]`** dan sebab ringkas mengapa ia disyorkan. *(Untuk tool berstruktur ikut host — rujuk `SKILLS_ROOT/README.md` seksyen Pemetaan Tool Host: guna `recommended: true` pada MiniMax Code, prefix `(Recommended)` pada Cursor/Antigravity, dan posisi pertama + penerangan pada Claude Code).*
3. **Pintasan Pantas `Proceed with recommendation`:** Wajib sertakan baris pintasan ini di bawah setiap blok soalan:
   > 💡 **Tak pasti atau malas nak fikir?** Balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus pilih semua opsyen bertanda **`⭐ [RECOMMENDED]`** dan sambung ke langkah seterusnya!
4. **Tindakan Apabila Pengguna Balas `Proceed with recommendation`:** Anggap ia sebagai **pengesahan rasmi pengguna** bagi semua pilihan bertanda **`⭐ [RECOMMENDED]`**, nyatakan ringkas pilihan yang dikunci (1–2 baris), dan **terus sambung** tanpa bertanya semula.

---

## 🔒 Sempadan Read-Only (Wajib Dipatuhi)

- Ejen ini **HANYA membaca dan menganalisis**. Jangan tulis, sunting, atau padam sebarang fail dalam `outputPRD/[nama-projek]/` semasa fasa analisis.
- **DILARANG** memanggil `skills/bz-bimo-documenter/scripts/version-track.mjs status` semasa mengimbas kerana skrip tersebut mencipta `version.json` dan `mp_001_initial-deploy.md` secara automatik pada projek yang belum mempunyai rekod MP. Gunakan **`scripts/scan-projects.mjs`** sahaja.
- Jika pengguna memilih untuk melaksanakan perubahan selepas laporan dibentangkan, **serahkan tugas** kepada ejen pemilik yang betul (`bz-bimo-addmodule`, `bz-bimo-006-deploy`, `bz-bimo-documenter`, `bz-bimo-005-audit`, dsb.) di Langkah 5.

---

## 🔧 Aliran Kerja 5 Langkah

### Langkah 1 — Imbas `outputPRD/` (Read-Only)
Jalankan skrip pengimbas read-only pada folder `outputPRD`:
```powershell
node skills/bz-bimo-continue/scripts/scan-projects.mjs list outputPRD
```
- Jika folder `outputPRD` tiada atau `projectCount === 0`, maklumkan dengan jelas bahawa belum ada projek dalam `outputPRD/` dan cadangkan pengguna mula dengan `/bz-bimo-001-start`.
- Paparkan senarai kesemua projek yang ditemui dalam bentuk jadual ringkas (ikut `references/resume-report-format.md` Bahagian 1) merangkumi nama folder (`slug`), versi semasa (jika ada), bilangan fail `mp_XXX_*.md`, dan status/tahap semasa.

### Langkah 2 — Pilih Projek Untuk Disambung
- Jika pengguna sudah menyebut nama projek/folder secara spesifik dalam permintaan awal dan folder itu wujud dalam `outputPRD/`, sahkan pilihan itu dan teruskan ke Langkah 3.
- Jika belum dipilih, paparkan soalan dengan heading besar **`## ❓ PROJEK MANA YANG ANDA MAHU SAMBUNG?`** mengikut **Protokol Soalan Mesra Pengguna** bersama nota pintasan **`Proceed with recommendation`**, serta guna tool soal pengguna ikut host (`SKILLS_ROOT/README.md` *Pemetaan Tool Host*):
  - Jika bilangan projek `<= 4`, senaraikan projek sebagai pilihan bernombor (letakkan projek yang berstatus `IN_PROGRESS` atau paling baru dikemas kini di **posisi pertama** dengan tanda **`⭐ [RECOMMENDED]`**).
  - Jika bilangan projek `> 4`, paparkan jadual bernombor penuh dalam chat, serlahkan projek paling aktif di atas sebagai **`⭐ [RECOMMENDED]`**, dan minta pengguna menaip nombor/nama folder atau balas **`Proceed with recommendation`**. **Tunggu** jawapan pengguna sebelum meneruskan.

### Langkah 3 — Analisis Semua Versi `mp_XXX_*.md` & Baca MP Terkini
Selepas projek dipilih, jalankan pemeriksaan terperinci secara read-only:
```powershell
node skills/bz-bimo-continue/scripts/scan-projects.mjs inspect outputPRD/[nama-projek]
```
- **Jika `mpCount >= 1`:**
  1. Rekodkan jumlah sebenar fail `mp_XXX_*.md` dan susunan versinya (`mp_001` hingga `mp_NNN`).
  2. **Baca fail `mp_XXX_*.md` versi terkini (`latestMp.fullPath`) sepenuhnya** menggunakan tool baca fail supaya rumusan dibuat berdasarkan isi kandungan sebenar, bukan tekaan.
  3. Jika `carryOverPendingFromEarlierMp` tidak kosong, baca juga bahagian pending dalam fail MP terdahulu yang berkenaan (contohnya `mp_001_initial-deploy.md`).
- **Jika `mpCount === 0`:**
  1. Baca artifak utama yang wujud (`Stack-Choice.md`, `audit-report.md`, `deploy-report.md`, `AppFeatures.md`) untuk mengesahkan tahap sebenar projek tanpa mencipta `version.json` atau `mp_001`.

### Langkah 4 — Bentangkan Rumusan Progress Terkini, Uphold Work & Pending Work
Bentangkan laporan tersusun mengikut templat dalam `references/resume-report-format.md`:
1. **Bilangan & Sejarah Versi `mp_XXX_*.md`:** nyatakan berapa versi yang wujud, fail paling terkini, versi (`vX.Y.Z`), dan status semasanya (`IN_PROGRESS`, `AUDITED_READY`, `DEPLOYED_LIVE`, atau tahap fallback jika `0 MP`).
2. **Rumusan Progress Terkini (Dari MP Terkini):** ringkaskan objektif/modul yang terkandung dalam fail MP terkini, item yang sudah selesai (`- [x]`), fail ditambah/diubah (jika ada Rekod Final Modification SHA-256), serta status audit/URL live.
3. **Semakan Uphold Work & Pending Work:** nyatakan dengan jelas **ADA** atau **TIADA**, kemudian senaraikan:
   - **Uphold Work:** kerja tertangguh atau separuh jalan (contoh: status masih `IN_PROGRESS`, `AUDITED_READY` belum deploy, `SystemFlow_v*` belum wujud, `finalize` belum dijalankan, placeholder templat belum diisi, atau penanda `uphold`/`on-hold`).
   - **Pending Work:** semua senarai `- [ ]` daripada fail MP terkini, *carry-over pending* daripada MP terdahulu yang masih belum ditutup, serta langkah manual pengguna (Seksyen 9).
4. **Serahan Rujukan Fail:** sertakan pautan `file:///` ke fail MP terkini (dan fail rujukan utama jika berkaitan) **serta** blok `<deliver-assets>` dengan `<media src="..." caption="..." />`. *(Kalau host tidak menyokong `<deliver-assets>`, pautan `file:///` sahaja sudah memadai tanpa mencetak tag XML mentah).*

### Langkah 5 — Tanya Tindakan Sambungan & Handoff Ejen
Berdasarkan `recommendedNextAgents` dan `references/resume-report-format.md` Bahagian 4, paparkan soalan dengan heading besar **`## ❓ LANGKAH SAMBUNGAN: Apa Yang Anda Mahu Buat Seterusnya?`** mengikut **Protokol Soalan Mesra Pengguna** (letakkan tindakan paling sesuai di **posisi pertama** dengan tanda **`⭐ [RECOMMENDED]`** + sebab ringkas, serta nota pintasan **`Proceed with recommendation`**) bersama tool soal pengguna ikut host:
1. Terus serahkan projek ini kepada ejen sambungan yang disyorkan (**`⭐ [RECOMMENDED]`** — cth. `@bz-addmodule` untuk siapkan modul/pending item, `@bz-006-deploy` untuk deploy versi `AUDITED_READY`, `@bz-documenter` untuk kemas kini/tutup rekod MP, atau `@bz-005-audit` untuk audit semula).
2. Pilih ejen/tindakan alternatif lain atau berhenti setakat laporan status sahaja.

Apabila pengguna bersetuju *(atau membalas **`Proceed with recommendation`**)*, baca `SKILL.md` ejen sasaran dan serahkan konteks projek (`outputPRD/[nama-projek]/`, versi terkini, serta senarai *uphold*/*pending work*) terus dalam perbualan yang sama.

---

## 📁 Rujukan & Skrip

| Fail | Kandungan |
| :--- | :--- |
| `references/resume-report-format.md` | Templat jadual projek, format rumusan MP terkini, fallback 0 MP & matriks handoff |
| `scripts/scan-projects.mjs` | Pengimbas read-only folder `outputPRD/` & penghurai `mp_XXX_*.md` + `version.json` |

---

## 🪟 Nota Platform Windows (win32)

- Semua arahan dijalankan melalui PowerShell dan Node.js v18+ (`node --version`), tanpa memerlukan Git atau pakej npm luar.
- Elakkan arahan bash (`grep`, `sed`, `cat`, `/tmp/`) dalam pelaksanaan pada Windows.
