---
name: bz-bimo-documenter
description: >-
  Gunakan kemahiran ini untuk mengurus evolusi dokumentasi projek, sistem versi Zero-Git (v1.0.0 ke vX.Y.Z), fail Master Progress (mp_001_initial-deploy.md, mp_002_<slug>.md+), penjanaan visual SystemFlow_v<versi>_<slug>.html, pengesahan SHA-256 Final Modification, serta penyelenggaraan guide.md dan senarai pending items.
  Picu: "bz-bimo-documenter", "semak versi projek", "kemas kini mp", "tutup pending item", "semak rekod perubahan", "jana SystemFlow baru".
  Jangan guna untuk menjana dokumen kelahiran awal v1.0.0 (AppFeatures.md, Branding.md dan SystemFlow.html milik bz-bimo-002-analysis; PRD.md dan guide.md asal milik builder bz-bimo-004-*; audit-report.md milik bz-bimo-005-audit).
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Documenter — Penjaga Versi Zero-Git, Master Progress (`mp_XXX`) & Evolusi Dokumen (Fasa 3)

Kemahiran ini merupakan **Fasa 3** dalam seni bina BZ-Bimo dan bertindak sebagai **pemilik tunggal (*Single Source of Truth*)** bagi jejak versi Tanpa-Git (`version.json`), fail Master Progress (`mp_001_initial-deploy.md`, `mp_002_<slug>.md`+), serta semakan SHA-256 *Final Modification*.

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

## ⚖️ Model Hibrid Pemilikan Dokumen (Sempadan Tegas)

Ejen ini **tidak** mengambil alih penjanaan dokumen kelahiran awal (`v1.0.0`) supaya konteks perniagaan, kod, dan audit tidak terputus:

| Dokumen | Pemilik Asal (`v1.0.0`) | Peranan `bz-bimo-documenter` |
| :--- | :--- | :--- |
| `AppFeatures.md`, `Branding.md`, `SystemFlow.html` | `bz-bimo-002-analysis` | Melindungi `SystemFlow.html` asal (`v1.0.0`) daripada tertimpa; menjana `SystemFlow_v<versi>_<slug>.html` bagi perubahan baharu. |
| `PRD.md` *(asal)* | Builder `bz-bimo-004-*` | Melindungi `PRD.md` asal sebagai rujukan utama kekal (disahkan melalui SHA-256 semasa `finalize`). |
| `guide.md` | Builder `bz-bimo-004-*` | Mengemas kini `guide.md` selepas modul/perubahan baharu atau apabila dipanggil untuk merapikan panduan pemasangan. Ikut `guide-standard.md` (kekalkan `[x]`, tambah step di hujung). Pemilik skrip `scripts/guide-progress.mjs` (`status` / `tick` / `untick` checklist). |
| `audit-report.md` & `.json` | `bz-bimo-005-audit` | Membaca amaran (`AMARAN` / `DILEWATI`) secara automatik untuk dimasukkan ke dalam `mp_001_initial-deploy.md`. |
| `version.json`, `mp_XXX_*.md`, `SystemFlow_v*.html` | **`bz-bimo-documenter`** | **Pemilik tunggal mutlak** (`scripts/version-track.mjs` & `references/mp-template.md`). |

---

## 🛠️ Perintah Rasmi `scripts/version-track.mjs` (Sifar Git)

Semua penjejakan versi menggunakan hash SHA-256 tulen Node.js — tiada `.git` diperlukan.

### 1. Semak Status Versi & Active MP
```powershell
node skills/bz-bimo-documenter/scripts/version-track.mjs status outputPRD/[nama-projek]
```
Digunakan oleh `bz-bimo-006-deploy` (Langkah 2) dan `bz-bimo-addmodule` untuk mengetahui versi semasa (`currentVersion`), status MP aktif (`activeMp`), dan jujukan seterusnya (`nextMpSeq`).

### 2. Rekod Deploy & Cipta `mp_001_initial-deploy.md` (`mark-deployed`)
```powershell
node skills/bz-bimo-documenter/scripts/version-track.mjs mark-deployed outputPRD/[nama-projek] --url <url-live> --pending "<item1>;<item2>"
```
- **Deploy Pertama (`v1.0.0`):** Secara automatik mencipta `version.json` (`v1.0.0`, `nextMpSeq: 2`) dan **`mp_001_initial-deploy.md`** (`Status: DEPLOYED_LIVE`) termasuk semua item pending/amaran audit.
- **Deploy Seterusnya (`v1.1.0`+):** Mengemas kini `mp_XXX_<slug>.md` terkini kepada `DEPLOYED_LIVE` berserta URL live dan cap masa.

### 3. Mulakan Jujukan Modul/UI Baharu (`init` ➔ `mp_002`+)
```powershell
# Tambah modul / ciri baharu (+0.1.0):
node skills/bz-bimo-documenter/scripts/version-track.mjs init outputPRD/[nama-projek] --type module --slug [slug-perubahan] --title "[Tajuk]"

# Perubahan UI/UX / kemasan kecil / selesai pending item (+0.0.1):
node skills/bz-bimo-documenter/scripts/version-track.mjs init outputPRD/[nama-projek] --type ui --slug [slug-perubahan] --title "[Tajuk]"
```
- Mengambil `preEditSnapshot` (SHA-256 semua fail sebelum disunting).
- Menetapkan nama fail unik `mp_002_<slug>.md` (sambung selepas `mp_001`) dan `SystemFlow_v<versi>_<slug>.html` supaya slug yang sama tidak pernah menimpa aliran versi lama.

### 4. Muktamadkan *Final Modification* (`finalize`)
```powershell
node skills/bz-bimo-documenter/scripts/version-track.mjs finalize outputPRD/[nama-projek]
```
- Membandingkan fail semasa dengan `preEditSnapshot` (penyenaraian fail `ADDED`, `MODIFIED`, `DELETED` dengan beza baris).
- Mengesahkan `PRD.md` dan `SystemFlow.html` asal **tidak diubah** (`prdUntouched: true`, `origFlowUntouched: true`) serta `SystemFlow_v<versi>_<slug>.html` wujud (`flowFileExists: true`).
- Menulis seksyen `Rekod Final Modification (Disahkan SHA-256 Tanpa Git)` terus ke dalam `mp_XXX_<slug>.md` (`AUDITED_READY`) dan mengemaskini `currentVersion`.

### 5. Jana `DEPLOY-MANUAL.md` — Arahan Deploy Salin-Tampal (`deploy-guide`)
```powershell
node skills/bz-bimo-documenter/scripts/version-track.mjs deploy-guide outputPRD/[nama-projek] [--url <url-live>]
# atau terus:
node skills/bz-bimo-documenter/scripts/deploy-guide.mjs outputPRD/[nama-projek]
```
- Menulis **`outputPRD/[nama-projek]/DEPLOY-MANUAL.md`**: arahan PowerShell lengkap (alat & akaun, D1/Hyperdrive/Firebase/clasp, skema, secret, build, deploy, verify, rollback) dengan **laluan projek penuh** supaya pengguna boleh salin-tampal dalam **terminal luar** (bukan chat AI) tanpa menunggu AI.
- Stack dikesan automatik (`cf` D1, `post` PostgreSQL `hyperdrive`/`direct`, `fb` Firebase+Pages, `gas` Apps Script) daripada fail sebenar + `Stack-Choice.md`. Nama Worker, DB dan senarai secret diambil daripada `wrangler.*` dan `.dev.vars.example`. **Tiada nilai rahsia ditulis.**
- Langkah akhir dalam fail itu ialah `version-track.mjs mark-deployed ... --url <URL>` (laluan penuh) supaya `version.json` dan `mp_XXX` tetap kemas walaupun deploy dibuat di luar chat.
- Dijana semula **automatik** oleh `finalize` dan `mark-deployed` (versi terkini + URL live). Tidak dikira dalam snapshot SHA-256.

---

## 📄 Protokol Auto-Serah `DEPLOY-MANUAL.md` (WAJIB — Jangan Tunggu Pengguna Minta Deploy)

Ramai pengguna menjalankan deploy dari terminal sendiri, bukan dari chat. Maka AI **mesti** sediakan arahan itu **lebih awal**:

1. **Bila:** sebaik sahaja projek siap dibina (builder `bz-bimo-004-*`), selepas `finalize` setiap `mp_XXX`, selepas `mark-deployed`, dan **setiap kali** skill ini dipanggil terus. Jalankan `deploy-guide` tanpa menunggu pengguna menyebut "deploy".
2. **Serah:** pautan `file:///` ke `DEPLOY-MANUAL.md` **dan** blok `<deliver-assets>`. Dalam balasan chat, **tampal sekali blok command Langkah 0 hingga deploy** (ringkas) supaya pengguna boleh salin terus tanpa membuka fail.
3. **Semak sebelum serah:** fail wujud; `Stack` dalam tajuk betul; tiada `<nama-db>` / `<nama-worker>` tertinggal (jika ada, projek belum lengkap — beritahu pengguna apa yang perlu diisi).
4. **Selepas pengguna deploy sendiri di luar chat:** minta URL live, kemudian jalankan `mark-deployed --url <URL>` sendiri (atau pengguna jalankan command terakhir dalam fail).
5. **Jangan** deploy sendiri tanpa kelulusan; fail ini hanya menyediakan arahan. Rujuk `bz-bimo-006-deploy` jika pengguna mahu AI yang deploy.

---

## 📋 Bila Dipanggil Secara Terus (`/bz-bimo-documenter` / `@bz-documenter`)

Apabila pengguna memanggil ejen ini secara langsung:
1. Jalankan `version-track.mjs status outputPRD/[nama-projek]` dan baca `mp_001_initial-deploy.md` serta semua `mp_XXX_*.md` yang wujud.
2. Paparkan ringkasan status versi (`vX.Y.Z`), senarai *pending items* yang masih terbuka (`- [ ]`), dan status terkini setiap MP.
3. Jika pengguna mahu menjana/mengemas kini `SystemFlow_v<versi>_<slug>.html` (perbandingan visual *Asal* vs *Baharu*), menutup item pending, atau menyelaraskan `guide.md` dengan kod semasa, laksanakan kemas kini tersebut berpandukan `references/mp-template.md`, kemudian jalankan `version-track.mjs finalize` jika melibatkan fail MP aktif.
4. **Auto-jana `DEPLOY-MANUAL.md`:** jalankan `version-track.mjs deploy-guide outputPRD/[nama-projek]` dan sertakannya dalam serahan (lihat Protokol Auto-Serah di atas).
5. **Serahan Fail:** Serahkan fail `mp_XXX_*.md`, `version.json`, `DEPLOY-MANUAL.md`, atau `SystemFlow_v*.html` yang berkaitan melalui pautan `file:///` **dan** blok `<deliver-assets>` (`<media src="..." caption="..." />`). *(Kalau host tidak menyokong `<deliver-assets>`, pautan `file:///` sahaja sudah memadai).*

---

## 📁 Rujukan & Skrip

| Fail | Kandungan |
| :--- | :--- |
| `references/mp-template.md` | Templat penuh `mp_001_initial-deploy.md` & `mp_002_<slug>.md`+ |
| `scripts/version-track.mjs` | Enjin Zero-Git versi, SHA-256 snapshot & *Final Modification* |
| `scripts/guide-progress.mjs` | Baca/tanda checklist progress dalam `guide.md` (`status`, `tick`, `untick`; nombor step atau `--key`) |
| `scripts/deploy-guide.mjs` | Penjana `DEPLOY-MANUAL.md` (arahan deploy salin-tampal ikut stack) |
| `tests/run-guide-tests.mjs` | Ujian regresi `guide-progress.mjs` |
| `tests/run-deploy-guide-tests.mjs` | Ujian regresi `deploy-guide.mjs` dan hook `finalize`/`mark-deployed` |

---

## 🪟 Nota Platform Windows (win32)

- Semua arahan dijalankan menggunakan PowerShell dan Node.js v18+ (`node --version`), tanpa memerlukan Git atau pakej npm luar.
- Elakkan arahan bash (`grep`, `sed`, `cat`, `/tmp/`) dalam pelaksanaan pada Windows.
