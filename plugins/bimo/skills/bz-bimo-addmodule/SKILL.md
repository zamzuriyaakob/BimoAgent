---
name: bz-bimo-addmodule
description: >-
  Gunakan kemahiran ini apabila pengguna mahu menambah modul atau ciri baharu ke dalam projek web yang SUDAH dibina dalam outputPRD/[nama-projek]/. Skill ini mengaji semula keseluruhan PRD asal, carta aliran (SystemFlow.html), folder aplikasi, struktur pangkalan data dan susunan lapisan projek, kemudian menjalankan fasa soal jawab dengan cadangan terbaik untuk modul baharu itu, mengunci modul itu di dalam skop pembinaan asal (hos, enjin pangkalan data, kaedah auth, storan fail, corak lapisan), lalu terus meneruskan perjalanan pelaksanaan modul tersebut.
  Picu: "tambah modul baru", "add module", "nak tambah feature dalam projek sedia ada", "perlu modul inventori baru", "tambah laporan jualan".
  Jangan guna untuk projek yang belum dibina (gunakan bz-bimo-002-analysis lalu bz-bimo-003-dispatch), jangan ia menukar hos atau enjin pangkalan data sedia ada (itu projek baharu, bukan tambah modul), dan jangan ia menggantikan audit (itu bz-bimo-005-audit).
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Add Module - Tambah Modul Tanpa Keluar dari Skop Asal

Skill ini untuk **projek yang sudah siap dibina**. Tugasnya satu: tambah modul baharu **tanpa membuka semula keputusan yang sudah dibekukan** semasa projek asal dibina.

Modul yang boleh ditambah: inventori, laporan jualan, e-resit, jadual harga, pengurusan pelanggan, notifikasi, modul tempahan - yang guna data yang memang sudah ada dalam sistem sedia ada.

---

## ⚖️ Prinsip

1. **Beku skop asal mengikat modul baharu.** Hos, enjin pangkalan data, kaedah auth, storan fail dan corak lapisan dibekukan dalam `Stack-Choice.md`. Modul baharu mesti muat dalam beku itu - bukan menukar beku itu.
2. **Kaji semula dahulu, tanya kemudian.** Jangan tanya pengguna apa yang sudah ada dalam PRD, `schema.sql` atau kod. Baca dulu, tanya hanya yang tidak boleh dijawab daripada fail.
3. **Soalan sentiasa ada cadangan.** Setiap soalan tunjuk pilihan; letak cadangan terbaik di posisi pertama. Pengguna sahkan, bukan menaakul dari kosong.
4. **Tolak dengan sebab + alternatif.** Setiap keputusan luar skop mesti ada sebab teknikal yang jelas **dan** ada jalan keluar yang kekal dalam skop.
5. **Jangan ubah fail yang tidak berkaitan.** Modul baharu cuma boleh tambah atau ubah fail yang memang kena. Fail lain jangan sentuh.
6. **Nombor fail dalam laporan.** Setiap perubahan mesti boleh dijejak ke fail tertentu - supaya pengguna boleh semak dan audit boleh banding.
7. **Audit semula selepas siap.** Tambah modul bermakna kod baharu, jadi risiko baharu.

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

## 🔧 Fasa 1 - Kaji Semula Projek Sedia Ada

Lengkapkan fasa ini **sepenuhnya** sebelum tanya soalan pertama. Skrip scan beri fakta; fail beri sejarah.

### Langkah 1 - Scan mekanikal (WAJIB)

```powershell
node skills/bz-bimo-addmodule/scripts/scope-scan.mjs outputPRD/[nama-projek] --json outputPRD/[nama-projek]/addmodule-baseline.json
```

Skrip mengesan dan menulis baseline: hosting, enjin pangkalan data, kaedah auth, storan fail, payment, senarai jadual, senarai route API, peranan yang wujud, dan lapisan fail yang dijumpai. Tiada dependency luar.

**Kalau skrip gagal**, jangan teka - baca fail secara manual mengikut `references/review-checklist.md` dan catat apa yang tak jumpa sebagai "tidak disahkan".

### Langkah 2 - Baca dokumen asal

Baca dalam turutan ini. Setiap satu ada soalan yang dijawabnya:

| Fail | Apa yang kamu dapat |
| :--- | :--- |
| `Stack-Choice.md` | **Beku rasmi** - hos, DB, mod binding, auth, storan, payment, builder |
| `PRD.md` | Skop MoSCoW asal, senarai endpoint, matriks RBAC, peraturan perniagaan |
| `AppFeatures.md` | Aliran operasi harian, hubungan data, skrin yang dijangka |
| `SystemFlow.html` | Carta aliran sebenar - fasa, aliran data, titik interaksi |
| `schema.sql` | Jadual sebenar, hubungan FK, kolum soft-delete, policy RLS, seed |
| `audit-report.md` | Isu yang masih belum dibaiki - jangan tambah modul atas isu terbuka |

### Langkah 3 - Kaji folder aplikasi

Kenal pasti corak lapisan fail, jangan meneka. Modul baharu mesti ikut corak yang sama - nama fail, cara route didaftar, cara guard auth dipanggil, cara transaksi DB dibuka.

| Lapisan | Fail tipikal (CF) | Fail tipikal (Postgres) |
| :--- | :--- | :--- |
| UI | `app/src/pages/`, `app/src/components/` | sama |
| Klien API | `app/src/lib/api.js` | `app/src/lib/api.js` |
| Worker / router | `app/worker/index.js` | `app/worker/src/index.js` |
| Lapisan route | dalam `worker/index.js` | `app/worker/src/routes/` |
| Auth | dalam `worker/index.js` | `app/worker/src/auth.js` |
| Akses data | `env.DB.prepare()` | `app/worker/src/db.js` (`withTx` + session GUC) |
| Kontrak data | `schema.sql` | `schema.sql` + policy RLS |

**Kenal pasti corak, jangan meneka.** Modul baharu mesti ikut corak yang sama - nama fail, cara route didaftar, cara guard auth dipanggil, cara transaksi DB dibuka.

### Langkah 4 - Baca `audit-report.md` dan `guide.md`

- Isu `GAGAL` yang masih ada = penghalang yang belum dibaiki. Nyatakan dulu; jangan tambah modul atas fondasi retak.
- `guide.md` menunjukkan langkah manual yang pengguna sudah ikut (contoh CI/CD manual, Hyperdrive ID). Baca checklistnya: `node skills/bz-bimo-documenter/scripts/guide-progress.mjs status outputPRD/[nama-projek]` (step `[x]` = sudah dibuat pengguna). Modul baharu mungkin perlu kemas kini guide.

### Langkah 5 - Ringkas baseline dalam chat (WAJIB)

Sebelum tanya soalan, beritahu pengguna **apa yang dibekukan** supaya dia tahu had constraints. Ringkasan pendek dalam bentuk ini:
> **Baseline projek ini (beku):**
> - Versi Semasa: `v1.0.0` (`mp_001_initial-deploy.md` | Giliran seterusnya: `mp_002` ➔ `v1.0.1` untuk UI/UX atau `v1.1.0` untuk Modul Baharu)
> - Hos: Cloudflare Workers
> - DB: D1 (SQLite)
> - Auth: session JWT sendiri (PBKDF2 + HMAC-SHA256)
> - Storan: tiada bucket - URL luar
> - Jadual: 8 | Route API: 14 | Peranan: admin, staf, pelanggan
> - Modul ini mesti guna semua ini. Saya akan tanya soalan di bawah, kemudian semak modul itu terhadap baseline ini.

---

## 🔒 Fasa 2 - Beku Skop (Source of Truth)

Baseline ialah **batas**, bukan cadangan. Baca `references/scope-guard.md` untuk senarai penuh peraturan beku.

### Ringkas peraturan beku

| Lapisan | Beku | Contoh |
| :--- | :--- | :--- |
| Hosting | Hos tidak berubah | Cloudflare → Vercel / VPS / Netlify = **LUAR SKOP** |
| DB engine | Enjin tidak berubah | D1 → PostgreSQL / Firestore = **LUAR SKOP** |
| DB provider | Boleh tukar **dalam** enjin sama | Postgres Neon → Railway: **DALAM SKOP** |
| DB mod binding | Ikut `dbBinding` sedia ada | Hyperdrive → direct: **LUAR SKOP** (ikut `bz-postgres-switcher`) |
| Auth | Kaedah login tidak berubah | Email/password → Google OAuth = **LUAR SKOP** |
| Storan | Bucket tidak berubah | R2 → Firebase Storage = **LUAR SKOP** |
| Payment | Gateway tidak ditukar | Tiada → CHIP: **PERLU TINDAKAN** ( guna `bz-bimo-chipasia`) |
| Lapisan | Corak fail tidak berubah | Tambah route dalam worker, bukan service baru = **DALAM SKOP** |
| Peranan | Peranan sedia ada sahaja | Tambah peranan "jururawat" = **PERLU TINDAKAN** |
| RLS / soft-delete | IKUT standard asal | Jadual Postgres tanpa policy RLS = **PERLU TINDAKAN** |

### Peranan percanggahan

Bila permintaan pengguna mengandungi komponen yang **keluar** dari beku, jangan terus tolak. Pisahkan:

- **Bahagian dalam skop** - proceed.
- **Bahagian luar skop** - jelaskan sebab teknikal, tunjuk alternatif dalam skop.

Contoh: pengguna minta "tambah modul laporan jualan dan tukar ke Vercel supaya cepat".
- Laporan jualan → **DALAM SKOP**, guna D1 sedia ada.
- Cloudflare → Vercel → **LUAR SKOP**: `wrangler.toml`, `worker/index.js`, Hyperdrive/binding DB, sesi cookie, dan semua deploy automation diasaskan pada Cloudflare. Menukar hos = bina semula projek, bukan tambah modul.
- Alternatif dalam skop: tambah indeks D1 pada kolum yang kerap disaring, tambah pagination, atau cache response di Worker.

---

## 💬 Fasa 3 - Soal Jawab Modul

### Prinsip soalan

1. Tanya **berkelompok 3-5 soalan** satu giliran, bukan satu-satu.
2. Paparkan setiap soalan dalam **heading besar (`## ❓ ...`)** yang dipisahkan dengan `---`, disertakan pilihan bernombor dengan penerangan ringkas, tanda **`⭐ [RECOMMENDED]`** + sebab teknikal di posisi pertama, serta nota pintasan **`Proceed with recommendation`** di bawah blok soalan.
3. Untuk widget `ask_user` (jika disokong host), guna medan `recommended: true` pada pilihan terbaik — **jangan** tulis perkataan "(Recommended)" dalam label widget MiniMax Code.
4. **Jangan** tanya apa yang fail sudah jawab. Contoh: soalan "adakah anda guna PostgreSQL?" - baseline sudah jawab.
5. Maximum 3 giliran soalan *(atau terus kunci pilihan `⭐ [RECOMMENDED]` jika pengguna balas `Proceed with recommendation`)*. Selepas itu, tulis draf dan sahkan sekali.

### Soalan yang bernilai tanya

Rujuk `references/intake-questions.md` untuk bank soalan penuh. Ringkas:

| Giliran | Fokus | Contoh soalan |
| :--- | :--- | :--- |
| 1 | Identiti modul | "Modul ini dipanggil apa, dan siapa guna sehari-hari?" |
| 2 | Data | "Data mana yang module ini baca? Ada data baru atau guna jadual sedia ada?" |
| 3 | Aliran & kawalan | "Aliran kerja utama modul ini? Ada alert / approval / soft delete?" |
| 4 | Kebolehan & integrasi | "Sesiapa boleh guna? Perlu export PDF / hantar emel / integrasi luar?" |
| 5 | Bentuk output | "Paparan apa yang perlu - senarai, detail, carta, borang? Mobile-first, semua skrin." |

### Rekomendasi wajib ada

Setiap pilihan **mesti ada cadangan dengan sebab teknikal**, bukan tekaan. Contoh:

> **Cadangan:** Guna jadual `sales_lines` yang sudah ada (produk foreign key) - bukan jadual baru. Sebab: jadual ini sudah ada `unit_price` dan `discount_pct`, jadi laporan jualan tak perlu data duplikasi.

---

## ⚖️ Fasa 4 - Vonis Skop

Selepas jawapan diterima, jalankan penentu skop deterministik:

```powershell
node skills/bz-bimo-addmodule/scripts/scope-check.mjs outputPRD/[nama-projek]/addmodule-baseline.json outputPRD/[nama-projek]/addmodule-spec.json
```

Skrip beri tiga status:

| Status | Maksud | Tindakan |
| :--- | :--- | :--- |
| `DALAM_SKOP` | Semua sesuai dengan beku | Teruskan |
| `PERLU_TINDAKAN` | Boleh, tapi ada syarat yang belum dipenuhi | Tunjuk syarat + cara penuhi |
| `LUAR_SKOP` | Melanggar beku | Jelaskan sebab + alternatif |

**Skrip ialah lantai, bukan siling.** Kamu WAJIB semak sendiri `references/scope-guard.md` selepas skrip - supaya syarat yang tiada dalam skrip pun tak lolos.

### Cara laporkan

Untuk setiap keputusan luar skop, guna format ini (contoh):

> **LUAR SKOP: pemindahan hos ke Vercel**
> - *Sebab:* Projek ini berjalan pada Cloudflare Workers. `wrangler.toml`, `worker/index.js`, Hyperdrive binding, sesi cookie dan deploy automatik semua diasaskan pada Cloudflare. Menukar hos bermakna menulis semula lapisan deploy dan auth - itu bina semula projek, bukan tambah modul.
> - *Alternatif dalam skop:* (1) tambah indeks D1 pada kolum yang kerap disaring, (2) tambah pagination pada senarai besar, (3) cache response di Worker dengan TTL pendek.
> - *Kalau pengguna mahu tetap:* itu keputusan dia - memerlukan `bz-bimo-003-dispatch` semula sebagai projek baharu, bukan skill ini.

---

## 📝 Fasa 5 - Mulakan Sistem Versi & Tulis Fail Master Progress (`mp_XXX_<slug>.md`)

Sebaik sahaja vonis skop disahkan dan sebelum sebarang kod diubah, jalankan skrip penjejak versi **tanpa Git** (`version-track.mjs init`):

```powershell
# Jika penambahan modul / ciri baharu (+0.1.0):
node skills/bz-bimo-documenter/scripts/version-track.mjs init outputPRD/[nama-projek] --type module --slug [slug-perubahan] --title "[Tajuk Perubahan]"

# Jika perubahan UI/UX / kemasan kecil sahaja (+0.0.1):
node skills/bz-bimo-documenter/scripts/version-track.mjs init outputPRD/[nama-projek] --type ui --slug [slug-perubahan] --title "[Tajuk Perubahan]"
```

### Bagaimana Sistem Versi & Penamaan Unik Berfungsi (Sifar Git, Sifar Timpa):
1. **Deploy Pertama (`mp_001_initial-deploy.md` / `v1.0.0`):**
   * Semasa deploy pertama oleh `bz-bimo-006-deploy` (atau automatik jika `version.json` belum wujud), **`mp_001_initial-deploy.md`** dan **`version.json`** (`v1.0.0`, `nextMpSeq: 2`) diwujudkan untuk menyimpan baseline SHA-256 serta sebarang **pending items / amaran** yang masih ada semasa deploy pertama dijalankan.
2. **Kiraan Naik Versi Automatik (`mp_002` dan seterusnya):**
   * **`--type ui` (Perubahan UI/UX / kemasan kecil / selesai pending item):** Naik **PATCH `+0.0.1`** (contoh: `1.0.0` ➔ `1.0.1`, atau `1.1.0` ➔ `1.1.1`).
   * **`--type module` (Penambahan modul / ciri baharu):** Naik **MINOR `+0.1.0`** (contoh: `1.0.0` ➔ `1.1.0`, atau `1.1.1` ➔ `1.2.0`).
3. **Fail Master Progress (`mp_002_<slug>.md`, `mp_003_<slug>.md`, ...):**
   * Oleh sebab `mp_001_initial-deploy.md` mewakili deploy/binaan pertama (`v1.0.0`), panggilan pertama `bz-bimo-addmodule` akan terus menyambung pada **`mp_002_[slug-perubahan].md`**, diikuti **`mp_003_[slug-perubahan].md`**, dan seterusnya (bermula dengan `Status Semasa: IN_PROGRESS`).
4. **Penyelesaian Slug Flow Bertindih (`SystemFlow_v[versi]_[slug].html`):**
   * Fail aliran baharu dinamakan mengikut versi sasaran + slug: **`SystemFlow_v1.1.0_[slug].html`** (contoh: `SystemFlow_v1.1.0_laporan-jualan.html`).
   * Jika modul dengan slug yang sama diubah suai lagi pada panggilan seterusnya, ia menjadi **`SystemFlow_v1.1.1_laporan-jualan.html`** — jadi **tiada fail aliran yang akan tertimpa** dan `SystemFlow.html` asal (`v1.0.0`) kekal utuh!

Lengkapkan kandungan **`outputPRD/[nama-projek]/mp_XXX_[slug].md`** (rujuk `references/module-plan-template.md`). WAJIB ada:

1. **Ringkasan modul / perubahan** - satu perenggan.
2. **Baseline beku** - salin dari `addmodule-baseline.json` (jangan tulis dari kepala).
3. **Skop modul** - apa masuk, apa **tidak** masuk (senaraikan yang ditolak dan sebab).
4. **Data** - jadual sedia ada yang digunakan, jadual baru (jika ada) + kolum + policy RLS/soft-delete.
5. **Route API** - senarai endpoint, method, guard auth, peranan.
6. **Skrin** - senarai halaman + komponen Mobile-First (`360px–430px`).
7. **Preview Aliran Baharu (`SystemFlow_v[versi]_[slug].html`)** - `PRD.md` & `SystemFlow.html` asal **dikekalkan** sebagai rujukan utama.
8. **Fail yang dirancang untuk diubah** - senarai tepat.
9. **Langkah manual pengguna & Verification** - semakan audit dan maksud "selesai".

### Bila database perlu diubah

Peraturan pemindahan DB:

- **Enjin sama** (D1 → D1, Postgres → Postgres) = **DALAM SKOP**. Tambah jadual/kolom dengan migration.
- **Postgres** - wajib: kolum soft-delete (`is_deleted` / `deleted_at`), RLS `ENABLE ROW LEVEL SECURITY`, policy ikut session GUC, dan semua jadual baru kena dalam senarai semakan skill `bz-bimo-005-audit`.
- **D1 (SQLite)** - wajib: foreign key, `CREATE TABLE` + seed data, dan index pada kolum yang kerap disaring.
- **Firestore** - guna `collection` + `document`; jangan tulis SQL.
- **Google Sheets** - tiada jadual. Modul yang perlukan relational tables = **LUAR SKOP** untuk stack ini; alternatif: tambah sheet/tab atau guna Cloudflare D1 (tapi itu tukar enjin = luar skop).
- **Tukar instance provider dalam enjin sama** (Neon → Railway) = **DALAM SKOP**, tapi kemas kini `guide.md` + `.env.example` dan pastikan connection string direct untuk migration.

---

## 🔨 Fasa 6 - Laksanakan

Urutan betul - jangan langkau:

1. **Kemas kini `schema.sql` dulu** (kalau ada perubahan data), migration yang boleh dijalankan semula.
2. **Kekalkan `PRD.md` dan `SystemFlow.html` asal sebagai rujukan utama** — **JANGAN** ubah atau timpa kedua-dua fail asal ini. Semua spesifikasi dan kemajuan direkodkan dalam `mp_XXX_[slug].md`.
3. **Wujudkan `SystemFlow_v[versi]_[slug].html` baharu** (mengikut nama `flowFile` yang dijana oleh `version-track.mjs init`, contoh: `SystemFlow_v1.1.0_laporan-jualan.html`) — fail HTML kendiri (*Tailwind CDN + Mermaid.js CDN*, 2 Tab: *Block Flow 4 Fasa* + *Mermaid Interaktif* dengan butang *Zoom In / Zoom Out / Reset View / Salin Kod*) yang mempunyai **preview pembezaan visual (*Asal* vs *Modul Baharu*)**:
   * Paparkan **legend & penanda warna/lencana yang jelas** (contoh: nod asal kekal neutral/kelabu dengan label `ASAL (v1.0.0)`, manakala nod dan sambungan baharu diserlahkan dengan warna aksen + lencana `BAHARU (v1.1.0)` / `DIKEMASKINI`).
   * Sediakan ringkasan/tab atau kad perbandingan ringkas di bahagian atas supaya pengguna dapat terus membezakan aliran asal (`SystemFlow.html`) dengan aliran versi baharu ini.
4. **Kemas kini `app/`** - ikut corak lapisan yang dijumpai di Fasa 1 (frontend → route → auth → data).
5. **Kemas kini `guide.md`** - kalau ada langkah manual baharu. Ikut `bz-bimo-004-*/references/guide-standard.md` bahagian 7: **kekalkan semua `[x]` dan kunci sedia ada**, lekatkan step baharu di hujung checklist (nombor seterusnya, `[ ]`, kunci baharu, label ⌨️/🖱️, command PowerShell siap copy-paste), dan kemas kini Peta Perjalanan. Jangan jana semula guide dari kosong. Kalau `guide.md` masih format lama (tiada checklist), tawarkan menukarnya ke format baharu dahulu.
6. **Kemas kini `Stack-Choice.md`** - **hanya** kalau ada keputusan dalam skop yang berubah (contoh: provider DB ditukar dalam enjin sama). Jangan sentuh beku.

Setiap langkah: ikut lapisan kod yang betul, nama fail + apa yang berubah. Jangan tulis fail penuh yang belum diarah oleh plan.

---

## ✅ Fasa 7 - Audit, Muktamadkan *Final Modification* & Serah

1. **Audit semula** (WAJIB):
   ```powershell
   node skills/bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/[nama-projek]
   ```
   Bandingkan dengan audit sebelum - modul baharu tak boleh turunkan status.
2. **Muktamadkan *Final Modification* Tanpa Git (`version-track.mjs finalize` — WAJIB):**
   ```powershell
   node skills/bz-bimo-documenter/scripts/version-track.mjs finalize outputPRD/[nama-projek]
   ```
   Skrip ini secara mekanikal:
   * Membandingkan cap jari SHA-256 & kiraan baris semua fail projek sebelum vs selepas edit (tanpa memerlukan Git).
   * Mengesahkan bahawa `PRD.md` dan `SystemFlow.html` asal **100% tidak disentuh**.
   * Menulis seksyen **`## 10. Rekod Final Modification (Disahkan SHA-256 Tanpa Git)`** (senarai fail baharu, fail diubah dengan beza baris, dan bilangan fail kekal asal) terus ke dalam `mp_XXX_[slug].md`.
   * Menukar status `mp_XXX_[slug].md` kepada **`AUDITED_READY`** dan menaikkan `currentVersion` dalam `version.json`. *(Apabila pengguna menjalankan `bz-bimo-006-deploy` kemudian, statusnya akan dikemas kini kepada `DEPLOYED_LIVE`.)*
3. **Baca fail kod yang diubah sendiri** - skrip audit hanya lantai, bukan siling.
4. **Serah fail** - `mp_XXX_[slug].md`, `version.json`, `SystemFlow_v[versi]_[slug].html`, `schema.sql` (jika berubah), dan fail kod yang diubah: pautan `file:///` **dan** blok `<deliver-assets>` dengan `<media src="..." caption="..." />`. *(Kalau host tidak menyokong `<deliver-assets>`, pautan `file:///` sahaja sudah memadai tanpa mencetak tag XML mentah).*
5. **Ringkas dalam chat**: versi baharu (`vX.Y.Z`), fail Master Progress (`mp_XXX_[slug].md`), apa yang ditambah/ditolak, status audit, dan langkah manual pengguna.

---

## 📁 Rujukan

| Fail | Kandungan |
| :--- | :--- |
| `references/scope-guard.md` | Peraturan beku penuh + senarai dalam skop / luar skop / perlu tindakan |
| `references/review-checklist.md` | Apa nak kaji semula dalam setiap fail + mapping lapisan |
| `references/intake-questions.md` | Bank soalan fasa 3 + cara beri cadangan |
| `references/module-plan-template.md` | Templat Master Progress `mp_XXX_<slug>.md` |
| `scripts/scope-scan.mjs` | Scan projek - baseline JSON + status versi semasa |
| `scripts/scope-check.mjs` | Penentu skop deterministik |
| `../bz-bimo-documenter/scripts/version-track.mjs` | **(Fasa 3 — `bz-bimo-documenter` / `@bz-documenter`)** Pengurus `version.json`, `mp_XXX_<slug>.md` & pengesan *Final Modification* SHA-256 (tanpa Git) |

---

## 🪟 Nota Platform Windows (win32)

- Semua command skill ini ialah PowerShell - jangan tukar ke syntax bash (`cp`, `cat`, `grep`, `/tmp/` tidak wujud di sini).
- Jalankan skrip dari folder projek yang sedang dibina: `node skills/bz-bimo-addmodule/scripts/scope-scan.mjs outputPRD/[nama-projek]`.
- Skrip hanya guna modul bawaan Node.js - tiada `npm install` diperlukan.
- Prasyarat: Node.js v18+ (`node --version`).
