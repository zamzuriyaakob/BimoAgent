# 📋 Laporan Audit, Seni Bina & Rekod Keluarga Ejen `bz-bimo*` (`P6`)

**Tarikh Audit Asal (v1):** 17 November 2026 (12 Kemahiran `bz-minion*`)  
**Tarikh Re-Audit (v2):** 18 November 2026 (13 Kemahiran `bz-bimo*` + Portable Agents + Suite Regresi)  
**Tarikh Penstrukturan Semula (v3):** 26 November 2026 (**3 Fasa Utama, 18 Kemahiran & 18 Ejen**: Fasa 1 `bz-bimo-manage-agent`, Fasa 2 Pipeline `001`–`006` + Sokongan/Evolusi termasuk `bz-bimo-continue`, Fasa 3 `bz-bimo-documenter`)  
**Skop Terkini:** Direktori `skills/` (18 Kemahiran, `skills/agents/`, `skills/docs/agentbimo.md`, `skills/docs/*/README.md`, `skills/README.md`, `sync-*.ps1`) & `~/.minimax/agents/`  
**Tujuan:** Menjadi **rekod induk & memori arkitektur (*Family Registry*)** bagi `bz-bimo-manage-agent`, memetakan aliran kerja 3 Fasa (16 Ejen), menyemak rekod remediasi Fasa 0–8 serta pengasingan tugas Hibrid `bz-bimo-documenter`.

---

## 1. 🗺️ Pemahaman Aliran Kerja Keseluruhan Terkini (3 Fasa Utama — 18 Ejen)

Bermula v3 (26 November 2026), ekosistem **BZ-Bimo** disusun kepada **3 Fasa Tanggungjawab (*Separation of Concerns*)**:
1. **Fasa 1 (Meta / Pengurus Keluarga):** **`bz-bimo-manage-agent`** (`@bz-manage-agent`) — bekerjasama dengan `skills/docs/agentbimo.md` untuk menjaga kesihatan & pautan seluruh keluarga Bimo (`family-check.mjs`), melahirkan ejen baharu (*Mod 1*), menala/menaik taraf ejen sedia ada tanpa memutuskan rantaian (*Mod 2*), menjalankan kemas kini pukal serentak (*Mod 3*), dan menjejak *Tarikh Lahir & Log Kemaskini* dalam `skills/docs/<nama-skill>/README.md`.
2. **Fasa 2 (Pelaksanaan Kerja):** Aliran teras bernombor **`001`–`006`** (`bz-bimo-001-start` ➔ `002-analysis` ➔ `003-dispatch` ➔ `004-*` ➔ `005-audit` ➔ `006-deploy`) serta ejen sokongan/evolusi tanpa nombor (`bz-bimo-continue` untuk imbas `outputPRD/` & sambung kerja dari `mp_XXX`, `bz-bimo-addmodule`, `bz-bimo-chipasia`, `bz-connect-fb`, `bz-postgres-switcher`).
3. **Fasa 3 (Dokumentasi Evolusi & Versi Zero-Git):** **`bz-bimo-documenter`** (`@bz-documenter`) — model hibrid di mana dokumen kelahiran (`v1.0.0`) kekal diurus oleh ejen asal (`002`, `004`, `005`), manakala `documenter` memiliki sepenuhnya `version.json`, `mp_001_initial-deploy.md`, `mp_002_<slug>.md`+, `SystemFlow_v<versi>_<slug>.html`, SHA-256 *Final Modification*, serta kemas kini `guide.md` & *pending items*.

```mermaid
flowchart TD
    subgraph FASA_1_META ["Fasa 1 (Meta): Pengurus & Arkitek Keluarga Bimo"]
        CA["bz-bimo-manage-agent (@bz-manage-agent)<br/>Create, Audit/Tune Ejen, Pukal & family-check.mjs"]
    end

    subgraph FASA_2_CORE ["Fasa 2: Core Pipeline (001 - 006) & Sokongan"]
        S0["001. bz-bimo-001-start (@bz-001-start)<br/>Pemilih Idea PKS"] --> S1["002. bz-bimo-002-analysis (@bz-002-analysis)<br/>Analisis PRD, SystemFlow.html & Branding.md"]
        S1 --> DISP["003. bz-bimo-003-dispatch (@bz-003-dispatch)<br/>Pilih Hos + DB + dbBinding -> Stack-Choice.md"]
        DISP -->|"RM0 / Sheets"| GAS["004. bz-bimo-004-gas (@bz-004-gas)"]
        DISP -->|"Real-time NoSQL"| FB["004. bz-bimo-004-fb (@bz-004-fb)"]
        DISP -->|"Edge SQLite"| CF["004. bz-bimo-004-cf (@bz-004-cf)"]
        DISP -->|"Relational SQL + RLS"| POST["004. bz-bimo-004-post (@bz-004-post)"]
        FB -.-> FBC["bz-connect-fb (@bz-connect-fb)"]
        POST -.-> SW["bz-postgres-switcher (@bz-switcher)"]
        GAS & FB & CF & POST --> AUD["005. bz-bimo-005-audit (@bz-005-audit)<br/>SQLite / PGlite / db-config / Build"]
        AUD -->|"LULUS"| DEP["006. bz-bimo-006-deploy (@bz-006-deploy)<br/>Auto-Deploy Wrangler"]
        FB & CF & POST & GAS -.-> CHIP["bz-bimo-chipasia (@bz-chipasia)"]
        DEP -.->|"Tambah Modul / UI"| AM["bz-bimo-addmodule (@bz-addmodule)<br/>Scope Freeze + Bina Perubahan"]
        AM --> AUD2["Audit Semula Wajib (005)"]
        CONT["bz-bimo-continue (@bz-continue)<br/>Imbas outputPRD/ + mp_XXX + Uphold/Pending (Read-Only)"] -.->|"Sambung Modul / Deploy / Audit"| AM & DEP & AUD
    end

    subgraph FASA_3_DOC ["Fasa 3: Dokumentasi Evolusi & Versi (Model Hibrid)"]
        DOC["bz-bimo-documenter (@bz-documenter)<br/>version.json, mp_001 / mp_002+,<br/>SystemFlow_v*, SHA-256 Finalize & guide.md"]
    end

    CA -.->|"Urus & Kembangkan"| FASA_2_CORE
    CONT -.->|"Semak / Tutup Pending"| DOC
    DEP -->|"Deploy Pertama -> mp_001 (v1.0.0)"| DOC
    AM -->|"Init / Finalize mp_002+ (v1.1.0 / v1.0.1)"| DOC
```

### Bagaimana Konteks & Seni Bina Baharu Berfungsi (*Single Source of Truth*)
1. **Resolusi Laluan Mudah Alih (*Portable Path Resolution*):**
   * Kesemua **18 ejen** disimpan sebagai templat sumber kebenaran di dalam `skills/agents/bz-*/agent.md`.
   * Apabila `skills/sync-to-all-ai.ps1` dijalankan, ia menulis fail penunjuk `~/.minimax/bz-bimo-root.txt`, mempatch `defaultWorkspaceDir`, menyalin 16 ejen ke `~/.minimax/agents/` (serta membuang folder ejen usang), dan menyalin 16 kemahiran ke 5 platform AI sambil membuang `node_modules` serta folder lama.
2. **Aliran Fail Kontrak (`outputPRD/[nama-projek]/`):**
   * **`001-start`** ➔ memilih idea daripada `senarai_sistem_webapp_sme.md` dan melancarkan `002-analysis`.
   * **`002-analysis`** ➔ menjana `AppFeatures.md`, `SystemFlow.html` (`v1.0.0`), dan `Branding.md` (+ `branding/`), kemudian menyerahkan kepada `003-dispatch`.
   * **`003-dispatch`** ➔ menyoal **Hos**, **Pangkalan Data**, dan **Mod Binding DB (`hyperdrive` vs `direct`)** lalu menjana `Stack-Choice.md`.
   * **`004-*` (`gas` / `fb` / `cf` / `post`)** ➔ menggunakan **Mod A** untuk menjana 5 output wajib termasuk `PRD.md` dan `guide.md` (`v1.0.0`).
   * **`005-audit`** ➔ menjalankan `audit-project.mjs` (SQLite + `@electric-sql/pglite` WASM) menghasilkan `audit-report.md` & `audit-report.json`.
   * **`006-deploy` ➔ `bz-bimo-documenter`** ➔ menjalankan preflight, audit/finalize pra-deploy, build, deploy awam, menulis `deploy-report.md`, dan memanggil `bz-bimo-documenter` (`version-track.mjs mark-deployed`) untuk mencipta **`mp_001_initial-deploy.md` (`v1.0.0`)** termasuk *pending items*.
   * **`bz-bimo-addmodule` ➔ `bz-bimo-documenter`** ➔ membekukan skop (`scope-scan.mjs` / `scope-check.mjs`), menyambung **`mp_002_<slug>.md`**+ (`+0.0.1` UI / `+0.1.0` Modul), mengekalkan `PRD.md` & `SystemFlow.html` asal, menjana `SystemFlow_v<versi>_<slug>.html`, dan memuktamadkan *Final Modification* melalui SHA-256 (`finalize`).

---

## 2. 🔢 Urutan (*Sequence*) & Cara Penggunaan 18 Ejen / Kemahiran

| Urutan / Fasa | Nama Skill (`skills/`) | Callable Agent (`@`) | Peranan | Cara Panggil & Skrip Utama | Output Utama (`outputPRD/[nama-projek]/` atau Ekosistem) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **Fasa 1 (Meta)** | `bz-bimo-manage-agent` | `@bz-manage-agent` | Pengurus Keluarga, Audit/Tune & Pukal | `/bz-bimo-manage-agent` · `@bz-manage-agent`<br/>`family-check.mjs` | Lahirkan ejen baharu, tune ejen sedia ada jaga rantaian `agentbimo.md`, kemas kini pukal, & rekod Tarikh Lahir/Kemaskini dalam `docs/*/README.md` |
| **001 (Fasa 2)** | `bz-bimo-001-start` | `@bz-001-start` | Pintu Masuk / Pemilih Idea PKS | `/bz-bimo-001-start` · `@bz-001-start` | Papar katalog 1–20 / tambah idea ➔ auto-lancar `002-analysis` |
| **002 (Fasa 2)** | `bz-bimo-002-analysis` | `@bz-002-analysis` | Arkitek Produk, Flow & Branding | `/bz-bimo-002-analysis` · `@bz-002-analysis` | `AppFeatures.md`, `SystemFlow.html` (`v1.0.0`), `Branding.md` + `branding/` |
| **003 (Fasa 2)** | `bz-bimo-003-dispatch` | `@bz-003-dispatch` | Dispatcher Stack & Binding DB | `/bz-bimo-003-dispatch` · `@bz-003-dispatch` | `Stack-Choice.md` (`Mode binding DB`, `Perlu DB switcher`, `Payment`) |
| **004a (Fasa 2)** | `bz-bimo-004-cf` | `@bz-004-cf` | Builder Cloudflare + D1 SQLite | `/bz-bimo-004-cf` · `@bz-004-cf` | `PRD.md`, `schema.sql` (SQLite), `app/`, `.dev.vars.example`, `guide.md` |
| **004b (Fasa 2)** | `bz-bimo-004-fb` | `@bz-004-fb` | Builder React + Firebase + Pages | `/bz-bimo-004-fb` · `@bz-004-fb` | `PRD.md`, `firestore.rules`, `app/`, `.env.example` + `_redirects`, `guide.md` |
| **004c (Fasa 2)** | `bz-bimo-004-gas` | `@bz-004-gas` | Builder Apps Script + Sheets | `/bz-bimo-004-gas` · `@bz-004-gas` | `PRD.md`, `Code.gs`, `struktur.gs`, `index.html`, `guide.md` |
| **004d (Fasa 2)** | `bz-bimo-004-post` | `@bz-004-post` | Builder React + CF Workers + PG | `/bz-bimo-004-post` · `@bz-004-post` | `PRD.md`, `schema.sql` (PG + RLS GUC), `app/`, `wrangler.jsonc` + `wrangler.local.jsonc`, `guide.md` |
| **005 (Fasa 2)** | `bz-bimo-005-audit` | `@bz-005-audit` | Gate Kualiti (QA) Automatik | `/bz-bimo-005-audit` · `@bz-005-audit`<br/>`audit-project.mjs` · `tests/run-tests.mjs` | `audit-report.md` + `audit-report.json` (`LULUS` / `GAGAL` / `AMARAN` / `DILEWATI`) |
| **006 (Fasa 2)** | `bz-bimo-006-deploy` | `@bz-006-deploy` | Ejekutor Produksi Wrangler | `/bz-bimo-006-deploy` · `@bz-006-deploy`<br/>`wrangler-preflight.mjs` | `deploy-report.md` + URL live + serah ke `bz-bimo-documenter` untuk `mp_001` |
| **Evolusi (Fasa 2)** | `bz-bimo-addmodule` | `@bz-addmodule` | Penambah Modul Dengan Scope Freeze | `/bz-bimo-addmodule` · `@bz-addmodule`<br/>`scope-scan.mjs` · `scope-check.mjs` | Kemas kini kod/skema dalam skop + rujuk `bz-bimo-documenter` untuk `mp_002+` |
| **Helper (Fasa 2)** | `bz-bimo-chipasia` | `@bz-chipasia` | Integrasi Payment Gateway CHIP | `/bz-bimo-chipasia` · `@bz-chipasia`<br/>`chip-test-payment.mjs` | `CHIP-Brand-Form.md`, `chip-integration.md`, 3 halaman polisi, checkout + webhook |
| **Sokongan (Fasa 2)** | `bz-bimo-continue` | `@bz-continue` | Pintu Sambung Kerja & Penganalisis `mp_XXX` (*Read-Only*) | `/bz-bimo-continue` · `@bz-continue`<br/>`scan-projects.mjs` | Senarai projek `outputPRD/`, kiraan versi `mp_XXX`, rumusan progress terkini, *uphold*/*pending work* + handoff |
| **Helper (Fasa 2)** | `bz-connect-fb` | `@bz-connect-fb` | Helper `.env` & Rules Firebase | `/bz-connect-fb` · `@bz-connect-fb` | `app/.env` (3 mod), deploy `firestore.rules`/`storage.rules`, semakan *Zero-Hang* |
| **Helper (Fasa 2)** | `bz-postgres-switcher` | `@bz-switcher` | Helper Switcher Postgres Local⇄Cloud | `/bz-postgres-switcher` · `@bz-switcher`<br/>`db-target-audit.mjs` · `db-transfer.mjs` | `DBSwitcher-Audit.md`, `DBSwitcher-Design.md`, `DBSwitcher-AdminForm.md`, `DBSwitcher-TransferPlan.md` |
| **Sokongan (Fasa 2)** | `bz-bimo-updater` | `@bz-updater` | Penyemak & Pemandu Kemas Kini BZ-Bimo | `/bz-bimo-updater` · `@bz-updater`<br/>`install-bz-bimo.mjs --check-update` | Laporan versi + changelog; selepas setuju: `git pull --ff-only` / zip baharu, pemasang, `--verify` |
| **Sokongan (Fasa 2)** | `bz-bimo-ask` | `@bz-ask` | Meja Pertanyaan Ekosistem BZ-Bimo (Baca Sahaja) | `/bz-bimo-ask` · `@bz-ask` · `$bz-bimo-ask`<br/>`catalog.mjs` | Jawapan tentang mana-mana skill (buat apa, beza, siapa nak panggil, aliran) + rujukan `fail:baris`; tiada fail ditulis |
| **Fasa 3 (Dokumen)** | `bz-bimo-documenter` | `@bz-documenter` | Penjaga Versi Zero-Git & MP Ledger | `/bz-bimo-documenter` · `@bz-documenter`<br/>`version-track.mjs` | `version.json`, `mp_001_initial-deploy.md`, `mp_002_[slug].md`+, `SystemFlow_v[versi]_[slug].html`, SHA-256 diff, `guide.md` |

---

## 3. ✅ Pengesahan Semula Pembaikan Lalu (Fasa 0 hingga Fasa 8)

Sebelum mengaudit kekangan baharu, semua kerja pembaikan terdahulu (Fasa 0–8) telah diuji semula secara langsung pada disk hari ini (18 Nov 2026):

| Semakan Automatik | Keputusan Sebenar | Bukti |
| :--- | :---: | :--- |
| **Linter (`lint-skill.js`) pada 13 skill** | ✅ **13/13 PASS** | Semua 13 folder `bz-*` lulus tanpa ralat frontmatter atau rujukan `references/*.md` putus |
| **Padanan Hash 5 Platform (`350 fail`)** | ✅ **350/350 MATCH (`mismatch=0`)** | 70 fail × 5 platform (`MiniMax`, `Claude`, `Cursor`, `Gemini`, `OpenCode`) sepadan 100% |
| **Suite Regresi Audit (`run-tests.mjs`)** | ✅ **10/10 PASS** | `good-cf`, `bad-sqlite-schema`, `good-post`, `good-post-direct`, `bad-pg-schema` (PGlite), `bad-seed-unauth`, `good-seed-guarded`, `bad-secret-in-wrangler`, `bad-local-has-hyperdrive`, `bad-missing-local-config` |
| **Penjenamaan `bz-minion` ➔ `bz-bimo`** | ✅ **SIAP** | Tiada lagi folder `*minion*` di `P6/skills` atau di 5 lokasi global |

---

## 4. 🚨 Penemuan Re-Audit v2 (18 Nov 2026): Kekangan, Pepijat & Ketidakselarasan Baharu

Hasil pemeriksaan mendalam ke atas kemahiran baharu **`bz-bimo-addmodule`**, templat ejen mudah alih **`skills/agents/bz-*/agent.md`**, serta dokumen panduan baharu (**`Lets-START.md`**, **`MULA-PELAJAR.md`**, **`skills/README.md`**) mendapati **8 kekangan dan pepijat baharu** yang perlu diperbaiki:

---

### 🔴 Kategori 1: Pepijat Logik dalam Skrip `bz-bimo-addmodule` (`scope-scan.mjs` & `scope-check.mjs`)

#### ❌ Kekangan Baharu 1: Pepijat Pengesanan `bindingMode` PostgreSQL & *Dead Code* dalam `scope-scan.mjs`
* **Lokasi:** [scope-scan.mjs](bz-bimo-addmodule/scripts/scope-scan.mjs#L116-L118) & [scope-scan.mjs](bz-bimo-addmodule/scripts/scope-scan.mjs#L191-L193)
* **Bukti Masalah:**
  1. Pada baris 117, apabila `schema.sql` dikesan sebagai PostgreSQL, skrip menetapkan:
     ```js
     database = { value: 'PostgreSQL', evidence: ['schema.sql'], bindingMode: (stackChoice && stackChoice.dbBinding) || 'tidak disahkan' };
     ```
     Skrip **tidak memeriksa kandungan `wrangler.jsonc`** (`/"hyperdrive"\s*:/i.test(wranglerRaw)`) untuk mengesan mod binding sebenar daripada kod!
  2. Akibatnya, semakan percanggahan pada baris 191:
     ```js
     if (stackChoice && stackChoice.dbBinding && database.bindingMode !== 'n/a' && database.bindingMode !== stackChoice.dbBinding)
     ```
     menjadi **kod mati (*dead code*)** yang mustahil bernilai `true` kerana `database.bindingMode` telah diambil terus daripada `stackChoice.dbBinding`!
  3. Lebih kritikal: jika `Stack-Choice.md` belum wujud pada projek Postgres lama, `database.bindingMode` menjadi `'tidak disahkan'` walaupun `wrangler.jsonc` jelas mempunyai blok `"hyperdrive"`. Apabila `bindingMode` ialah `'tidak disahkan'`, `scope-check.mjs` (baris 96) **melangkau terus** semakan beku `Mod binding DB`!
* **Cadangan Pembaikan:**
  * Kesan `bindingMode` sebenar daripada `wrangler.jsonc` (jika ada `"hyperdrive"` ➔ `'hyperdrive'`, jika tiada ➔ `'direct'`), kemudian bandingkan dengan `stackChoice.dbBinding` pada baris 191 supaya percanggahan antara `Stack-Choice.md` dan `wrangler.jsonc` benar-benar dapat ditangkap.

#### ❌ Kekangan Baharu 2: Pepijat Pengesanan Payment Gateway CHIP dalam `scope-scan.mjs` & Ketiadaan Medan `Payment` dalam Templat `Stack-Choice.md`
* **Lokasi:** [scope-scan.mjs](bz-bimo-addmodule/scripts/scope-scan.mjs#L85) & [scope-scan.mjs](bz-bimo-addmodule/scripts/scope-scan.mjs#L148-L150) vs [bz-bimo-chipasia/SKILL.md](bz-bimo-chipasia/SKILL.md#L48-L62)
* **Bukti Masalah:**
  1. Pada baris 148 `scope-scan.mjs`, regex pengesanan CHIP ditulis:
     ```js
     if (/chip\.com|chipasia|crossborder|merchant_id/i.test(allText))
     ```
     Sedangkan `bz-bimo-chipasia` menggunakan domain rasmi **`gate.chip-in.asia`** / **`portal.chip-in.asia`**, pembolehubah **`CHIP_SECRET_KEY`**, **`CHIP_PUBLIC_KEY`**, **`CHIP_BRAND_ID`**, dan endpoint **`/api/webhooks/chip`** (bukan `chip.com` atau `merchant_id`)! Projek sebenar yang menggunakan CHIP Collect tidak akan dikesan oleh regex tersebut dan akan dilabel sebagai `payment: "tiada"`.
  2. Pada baris 85 `scope-scan.mjs` (serta `review-checklist.md` baris 34), skrip cuba membaca `pickLine('Payment')` daripada `Stack-Choice.md`, tetapi templat `Stack-Choice.md` di dalam [bz-bimo-dispatch/SKILL.md](bz-bimo-dispatch/SKILL.md#L98-L105) **tidak mempunyai medan `- Payment:` atau `- Bayaran:`**.
* **Cadangan Pembaikan:**
  * Kemas kini regex CHIP dalam `scope-scan.mjs` kepada `/chip-in\.asia|CHIP_SECRET_KEY|CHIP_BRAND_ID|\/webhooks\/chip|chipasia/i` serta baca `stackChoice.payment` jika ada.
  * Tambah baris `- Payment: [CHIP Collect / manual / tiada]` ke dalam templat `Stack-Choice.md` di `bz-bimo-dispatch/SKILL.md`.

#### ❌ Kekangan Baharu 3: Pepijat Semakan Hosting & Kiraan `DALAM_SKOP` Sentiasa `0` dalam `scope-check.mjs`
* **Lokasi:** [scope-check.mjs](bz-bimo-addmodule/scripts/scope-check.mjs#L66-L75) & [scope-check.mjs](bz-bimo-addmodule/scripts/scope-check.mjs#L195-L228)
* **Bukti Masalah:**
  1. **Salah tolak hos bukan-Cloudflare & salah lepas Workers ➔ Pages (Baris 69):**
     ```js
     const sameFamily = (req.includes('cloudflare') && base.includes('cloudflare'));
     ```
     * Jika projek asal menggunakan `Google Apps Script` atau `Firebase Hosting` dan pengguna menghantar `requestedHosting: "Google Apps Script"` (sama dengan hos asal!), `sameFamily` bernilai `false` dan skrip melaporkannya sebagai **`LUAR_SKOP`**!
     * Sebaliknya, jika projek asal ialah `Cloudflare Workers` dan pengguna meminta tukar ke `Cloudflare Pages`, `sameFamily` bernilai `true` (`DALAM_SKOP`), sedangkan [scope-guard.md](bz-bimo-addmodule/references/scope-guard.md#L24) menetapkan `Cloudflare Workers -> Cloudflare Pages (frontend sahaja)` sebagai **`LUAR_SKOP`**!
  2. **Kiraan `DALAM_SKOP` sentiasa `0` (Baris 196 & 225):**
     * Sepanjang `scope-check.mjs`, fungsi `add()` hanya dipanggil dengan status `'LUAR_SKOP'` atau `'PERLU_TINDAKAN'` — tiada satu pun panggilan `add('DALAM_SKOP', ...)`. Akibatnya, output JSON `counts.DALAM_SKOP` dan cetakan terminal `DALAM_SKOP : 0` sentiasa `0` walaupun semua lapisan patuh skop!
* **Cadangan Pembaikan:**
  * Dalam `scope-check.mjs`, semak kesamaan hos secara tepat (`req === base` atau padanan khusus `workers` vs `pages`), dan rekodkan `add('DALAM_SKOP', ...)` bagi setiap lapisan yang disahkan kekal dalam skop (atau apabila tiada pelanggaran skop) supaya kiraan `DALAM_SKOP` mencerminkan fakta sebenar.

---

### 🟠 Kategori 2: Kekangan pada Ejen Mudah Alih (`skills/agents/bz-*/agent.md`) & Kontrak `Stack-Choice.md`

#### ❌ Kekangan Baharu 4: Placeholder `<nama-skill>` yang Tidak Spesifik & Drift Arahan Fasa 4 dalam `skills/agents/bz-*/agent.md`
* **Lokasi:** Kesemua 13 fail di dalam `skills/agents/bz-*/agent.md` (dan salinannya di `~/.minimax/agents/bz-*/agent.md`).
* **Bukti Masalah:**
  1. **Placeholder `<nama-skill>` yang kabur (Baris 24 & 38):**
     Semua 13 fail `agent.md` menulis:
     `SKILL_DIR = SKILLS_ROOT\<nama-skill>\` dan `Read your authoritative instructions FULLY: SKILL_DIR\SKILL.md`.
     Namun nama ejen (`bz-start`, `bz-step1`, `bz-gas`, `bz-fb`, `bz-cf`, `bz-post`, `bz-switcher`, `bz-addmodule`) **tidak sama** dengan nama folder skill (`bz-bimo-start`, `bz-bimo-step1`, `bz-bimo-gas`, `bz-bimo-fb`, `bz-bimo-cf`, `bz-bimo-post`, `bz-postgres-switcher`, `bz-bimo-addmodule`)! Dalam `bz-fb/agent.md`, `bz-cf/agent.md`, `bz-gas/agent.md`, dan `bz-post/agent.md`, nama folder `bz-bimo-*` tidak dinyatakan pada baris `SKILL_DIR`, menyebabkan risiko ejen mencari `skills/bz-fb/SKILL.md` yang tidak wujud.
  2. **Drift Kontrak Fasa 4 dalam `bz-post/agent.md` & `bz-dispatch/agent.md`:**
     * [skills/agents/bz-post/agent.md](agents/bz-post/agent.md#L45-L63) masih menggunakan teks sebelum Fasa 4: ia **tidak menyebut `app/worker/wrangler.local.jsonc`**, tidak menyebut semakan `dbBinding` (`hyperdrive` vs `direct`), masih mewajibkan `binding hyperdrive` secara mutlak (baris 56), dan belum mempunyai pemisahan **Mod A / Mod B** pada Langkah 1 (masih menyuruh soal 3–5 soalan tanpa syarat).
     * [skills/agents/bz-dispatch/agent.md](agents/bz-dispatch/agent.md#L41-L47) pula tidak menyebut **Langkah 3B** (soalan `dbBinding` / DB switcher untuk PostgreSQL) dan **Langkah 8** (serahan `Stack-Choice.md` dalam 2 bentuk).
     * Begitu juga `bz-gas/agent.md`, `bz-fb/agent.md`, dan `bz-cf/agent.md` (baris 45–46) yang masih menyuruh soal 3–5 soalan pada Langkah 1 sebelum membaca `AppFeatures.md` pada Langkah 2.
* **Cadangan Pembaikan:**
  * Gantikan `<nama-skill>` pada baris 24 dan 38 dalam setiap `skills/agents/bz-*/agent.md` dengan nama folder skill yang tepat (cth: `SKILL_DIR = SKILLS_ROOT\bz-bimo-post\`).
  * Kemas kini `bz-post/agent.md`, `bz-dispatch/agent.md`, `bz-gas/agent.md`, `bz-fb/agent.md`, dan `bz-cf/agent.md` supaya 100% selari dengan `SKILL.md` terkini.

#### ❌ Kekangan Baharu 5: Ketidakselarasan Nilai `Perlu DB switcher` (`ya / tidak` vs `true / false`)
* **Lokasi:** [bz-bimo-dispatch/SKILL.md](bz-bimo-dispatch/SKILL.md#L59-L102) vs [review-checklist.md](bz-bimo-addmodule/references/review-checklist.md#L31)
* **Bukti Masalah:**
  * Dalam `bz-bimo-dispatch/SKILL.md`, jadual Langkah 3B (baris 59–60) menetapkan nilai `false` / `true`, tetapi baris 91 dan templat `Stack-Choice.md` (baris 102) menulis `- Perlu DB switcher: [ya / tidak]`. Manakala `bz-bimo-post/SKILL.md` (baris 27) dan `review-checklist.md` (baris 31) mengharapkan `true` / `false`.
* **Cadangan Pembaikan:**
  * Seragamkan templat `Stack-Choice.md` kepada `- Perlu DB switcher: [true / false]` (atau terima kedua-duanya secara konsisten).

---

### 🟡 Kategori 3: Ketidakselarasan Dokumentasi (`12` vs `13` Kemahiran) & Artefak Teks Baharu

#### ❌ Kekangan Baharu 6: Jadual & Kiraan dalam `skills/README.md`, `Lets-START.md`, dan `MULA-PELAJAR.md` Masih Tertinggal pada Angka `12`
* **Bukti Masalah:**
  1. Dalam [skills/README.md](README.md):
     * **Jadual Ringkas Direktori Kemahiran (baris 33–46):** Hanya menyenaraikan **12 skill** — `bz-bimo-addmodule` **tiada** dalam jadual utama ini!
     * **Jadual Dokumentasi Kemahiran (baris 56–69):** Hanya menyenaraikan **12 skill** — pautan `[docs/bz-bimo-addmodule/README.md](./docs/bz-bimo-addmodule/README.md)` **tiada**!
     * **Baris 89, 334, 342:** Masih tertulis `"semua 12 skill"`, `"12 fail agent.md"`, dan `"12 folder skill"` (sepatutnya **13**).
  2. Dalam [skills/Lets-START.md](Lets-START.md):
     * Jadual *"Apa yang anda dapat"* (baris 10–19) dan *"Aliran perniagaan"* (baris 93–102) tidak menyertakan **Step 5 (`bz-bimo-addmodule`)**, manakala baris 259 menyebut *"13 kemahiran · 4 fasa"*.
     * Baris 71 masih menulis `Expected result: 12 SALIN, 12 EJEN, 1 PENUNUK` (sepatutnya **13 `SALIN`, 13 `EJEN`**).
  3. Dalam [skills/MULA-PELAJAR.md](MULA-PELAJAR.md):
     * Baris 62, 63, dan 65 masih menulis `× 12 — ejen MCode di-install`, `× 12 — skill di-install`, dan `Expected result: 12 SALIN, 12 EJEN` (sepatutnya **13**).

#### ❌ Kekangan Baharu 7: Baris Berulang (*Duplicate Lines*), Jadual Markdown Patah & Artefak Teks Baharu dalam Fail Fasa 8
* **Bukti Masalah:**
  1. **Baris Berulang (*Duplicate Lines*) dalam [bz-bimo-addmodule/SKILL.md](bz-bimo-addmodule/SKILL.md):**
     * **Baris 81 & 82** tercetak dua kali berturut-turut: `Sebelum tanya soalan, beritahu pengguna **apa yang dibekukan**...`
     * **Baris 201 & 202** tercetak dua kali berturut-turut: `9. **Verification** - check audit yang akan dijalankan...`
  2. **Jadual Markdown Patah (Tiada Baris Pemisah Header `| :--- | :--- |`):**
     * Dalam [Lets-START.md](Lets-START.md#L48-L51) (baris 49–51) dan [MULA-PELAJAR.md](MULA-PELAJAR.md#L55-L58) (baris 56–58), blok `- Buat | Jangan buat |` ditulis tanpa sintaks jadual Markdown yang sah.
  3. **Artefak Teks Rosak / Perkataan Bercantum dalam Fail Baharu (`bz-bimo-addmodule` & Panduan):**
     * `bz-bimo-addmodule/SKILL.md`: baris 13 (`pengurusan pem gegar, notifikasi, modul penara`), baris 144 (`Aliran & crafted`), baris 216 (`Fasa 6 - Laksakan`), baris 227 (`laps kod yang betul`).
     * `bz-bimo-addmodule/references/scope-guard.md`: baris 37 (`PANGGALAN DATA`), baris 39 (`dialahkan`), baris 72 (`collectioniew`), baris 83 (`Hyperdrive tidak EJ`), baris 84 (`jangan ganzi pengguna` — juga di `bz-bimo-dispatch/SKILL.md:66`), baris 97 (`Butuh_secret store`), baris 106 (`infraestructura baru`), baris 161 (`dokumen gnsti`), baris 176 (`tudinganpointer`), baris 201 (`keputusan itumoji`).
     * `bz-bimo-addmodule/references/review-checklist.md`: baris 1 (`PROjek`), baris 5 (`TIDAK DISAHANKAN`).
     * `bz-bimo-addmodule/references/intake-questions.md`: baris 27 (`untukquirer review bulanan`).
     * `bz-bimo-addmodule/references/module-plan-template.md`: baris 67 (`dalam skop asaline\`.`), baris 139 (`proofreadreader(user)`).
     * `docs/bz-bimo-addmodule/README.md`: baris 3 (`skopELINE asalnya`), baris 14 (`laksakan`).
     * `bz-bimo-addmodule/scripts/scope-check.mjs`: baris 112 (`perlu strategist`), baris 124 (`")._bucket`).
     * `skills/agents/bz-connect-fb/agent.md`: baris 48 (`**tidak**erkung`).
     * `skills/README.md`: baris 209 (`nyanyi frontend`), baris 320 (`yang/isarkan`).
     * `skills/Lets-START.md` & `MULA-PELAJAR.md`: `sebelum alluring pelanggan` (baris 212), `—Ia mengandungi` (baris 231), `tak/install` (baris 242 & 113), `takjana` (baris 112), `<-_FAIL PROJEK KAU_` (baris 94).

#### ❌ Kekangan Baharu 8: Tiada Suite Ujian Regresi Automatik untuk `scope-scan.mjs` & `scope-check.mjs`
* **Bukti Masalah:**
  * `bz-bimo-audit` sudah mempunyai `skills/bz-bimo-audit/tests/run-tests.mjs` yang menguji 10 fixture secara automatik, tetapi `bz-bimo-addmodule` belum mempunyai ujian automatik untuk mengesahkan `scope-scan.mjs` dan `scope-check.mjs` (sebab itu Kekangan Baharu 1, 2, dan 3 di atas boleh terlepas tanpa dikesan).
* **Cadangan Pembaikan:**
  * Tambah ujian regresi untuk `scope-scan.mjs` dan `scope-check.mjs` di dalam `run-tests.mjs` (atau `skills/bz-bimo-addmodule/tests/`) supaya sebarang perubahan masa depan pada skrip penentu skop sentiasa diuji secara automatik.

---

## 5. ✅ Rekod Remediasi Bersepadu (v1 + v2)

| # | Kekangan / Cadangan | Fail Terlibat | Status | Tarikh | Cara Pengesahan |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | **[v1]** `bz-bimo-step1` melangkau `bz-bimo-dispatch` | `bz-bimo-step1/SKILL.md`, `stack-advisor-matrix.md` | ✅ SIAP | 17 Nov 2026 | Handoff rasmi ke `bz-bimo-dispatch` ada di Langkah 4 |
| 2 | **[v1]** Soalan siasat berulang antara Step 1 ➔ Step 2 | 4 builder `SKILL.md` (`gas`/`fb`/`cf`/`post`) | ✅ SIAP | 17 Nov 2026 | Mod A / Mod B wujud dalam keempat-empat builder |
| 3 | **[v1]** *Catch-22* `/api/seed` vs `unauth-demo-route` | `bz-bimo-cf`, `bz-bimo-post`, `audit-project.mjs` | ✅ SIAP | 17 Nov 2026 | Fixture `bad-seed-unauth` = GAGAL, `good-seed-guarded` = LULUS |
| 4 | **[v1]** Pepijat laluan Postgres & SQLite dalam `audit-project.mjs` | `audit-project.mjs`, `checklist.md` | ✅ SIAP | 17 Nov 2026 | Fixture `bad-sqlite-schema` = GAGAL, `good-cf` & `good-post` = LULUS |
| 5 | **[v1]** Ralat laluan CLI + salinan `index.html` di root | `bz-postgres-switcher`, `dispatch`, `chipasia`, `gas` | ✅ SIAP | 18 Nov 2026 | Scan laluan rosak = 0 hit; tiada `index.html` di root `P6` |
| 6 | **[v1]** Konflik Hyperdrive vs DB switcher + `wrangler.local.jsonc` | `bz-bimo-dispatch`, `bz-bimo-post`, `audit-project.mjs` | ✅ SIAP | 18 Nov 2026 | Medan `dbBinding` + `wrangler.local.jsonc` diuji oleh 5 fixture Postgres |
| 7 | **[v1]** Pengesahan `schema.sql` PostgreSQL sebenar (PGlite WASM) | `bz-bimo-audit/scripts/audit-project.mjs`, `tests/` | ✅ SIAP | 18 Nov 2026 | `node skills/bz-bimo-audit/tests/run-tests.mjs` ➔ **10/10 PASS** |
| 8 | **[v1]** Rename `bz-minion-*` ➔ `bz-bimo-*` & Portable Agents | `skills/`, `skills/agents/`, `sync-*.ps1` | ✅ SIAP | 18 Nov 2026 | 13 skill & 13 ejen terpasang, 0 folder `*minion*` |
| 9 | **[v2]** Pepijat `bindingMode` Postgres & *dead code* dalam `scope-scan.mjs` | `skills/bz-bimo-addmodule/scripts/scope-scan.mjs` | ✅ **SIAP** | 18 Nov 2026 | Kesan `hyperdrive` vs `direct` daripada `wrangler.jsonc` + bandingkan dengan `Stack-Choice.md` |
| 10 | **[v2]** Pepijat regex CHIP dalam `scope-scan.mjs` & medan `Payment` dalam `Stack-Choice.md` | `scope-scan.mjs`, `bz-bimo-dispatch/SKILL.md` | ✅ **SIAP** | 18 Nov 2026 | Kesan `gate.chip-in.asia` / `CHIP_SECRET_KEY` / `CHIP_BRAND_ID` (diuji dalam `run-tests.mjs`) |
| 11 | **[v2]** Pepijat semakan Hosting (`sameFamily`) & kiraan `DALAM_SKOP` sentiasa `0` dalam `scope-check.mjs` | `skills/bz-bimo-addmodule/scripts/scope-check.mjs` | ✅ **SIAP** | 18 Nov 2026 | Sokong hos bukan-CF yang sama, tolak Workers ➔ Pages, dan kira `DALAM_SKOP` dengan betul |
| 12 | **[v2]** Placeholder `<nama-skill>` & drift Fasa 4 dalam `skills/agents/bz-*/agent.md` | `skills/agents/bz-*/agent.md` (13 fail) | ✅ **SIAP** | 18 Nov 2026 | Tulis nama folder skill sebenar dalam `SKILL_DIR` & selaraskan `bz-post`/`bz-dispatch`/builders |
| 13 | **[v2]** Ketidakselarasan jadual 12 vs 13 skill & penghapusan fail panduan bertindih (`Lets-START.md` & `MULA-PELAJAR.md` digabung ke `skills/README.md`) | `skills/README.md`, `bz-bimo-addmodule/*` | ✅ **SIAP** | 18 Nov 2026 | `skills/README.md` jadi satu-satunya dokumen induk (3 langkah setup ➔ `/bz-bimo-start`); `Lets-START.md` & `MULA-PELAJAR.md` dipadam |
| 14 | **[v2]** Suite ujian regresi untuk `scope-scan.mjs` & `scope-check.mjs` | `skills/bz-bimo-audit/tests/run-tests.mjs` | ✅ **SIAP** | 18 Nov 2026 | `node skills/bz-bimo-audit/tests/run-tests.mjs` ➔ **12/12 ujian lulus (GAGAL 0)** |
| 15 | **[v2]** Sistem Versi Zero-Git (`v1.0.0` ➔ `+0.0.1` UI / `+0.1.0` Modul), Master Progress (`mp_001` Deploy Pertama ➔ `mp_002+` Add Module), `SystemFlow_v<versi>_<slug>.html` & SHA-256 *Final Modification* | `version-track.mjs`, `scope-scan.mjs`, `bz-bimo-addmodule/*`, `bz-bimo-006-deploy/*` | ✅ **SIAP** | 26 Nov 2026 | Diuji end-to-end dalam `run-tests.mjs` (`version-track`: `mp_001` `v1.0.0` ➔ `mp_002` `v1.1.0` ➔ `mp_003` `v1.1.1` + SHA-256 diff) |
| 16 | **[v3]** Penstrukturan Semula **3 Fasa (15 Ejen)**: Penambahan `bz-bimo-createagent` (Fasa 1), ekstrak `bz-bimo-documenter` (Fasa 3 Hibrid, pemilik `version-track.mjs`), pemindahan rekod induk ke `skills/docs/agentbimo.md`, serta penomboran teras `bz-bimo-001`–`006` | `skills/`, `skills/agents/`, `skills/docs/agentbimo.md`, `sync-*.ps1`, `skills/README.md` | ✅ **SIAP** | 26 Nov 2026 | `lint-skill.js` **15/15 PASS**, `sync-to-all-ai.ps1` (15 skill × 5 platform + buang folder lama), `run-tests.mjs` **12/12 PASS** |
| 17 | **[v3+]** Kelahiran **`bz-bimo-continue` (`@bz-continue`)** melalui `bz-bimo-createagent`: Penganalisis `outputPRD/` *read-only*, semakan versi `mp_XXX_*.md` terkini, pengesanan *uphold work* & *pending work*, serta handoff ke ejen sambungan | `skills/bz-bimo-continue/*`, `skills/agents/bz-continue/agent.md`, `skills/docs/bz-bimo-continue/README.md`, `sync-*.ps1`, `skills/README.md`, `skills/docs/agentbimo.md`, `run-tests.mjs` | ✅ **SIAP** | 26 Nov 2026 | `lint-skill.js` **16/16 PASS**, `sync-to-all-ai.ps1` (16 skill × 5 platform + 16 ejen), `run-tests.mjs` **13/13 PASS** |
| 18 | **[v3++]** Naik taraf `bz-bimo-createagent` ➔ **`bz-bimo-manage-agent`** (`@bz-manage-agent`), tambah `scripts/family-check.mjs` (pariti + pautan + audit hayat), serta operasi pukal #1 (**Tarikh Lahir, Status `ASAL`/`DIKEMASKINI` & Log Perubahan**) dalam semua **16** `skills/docs/*/README.md` | `skills/bz-bimo-manage-agent/*`, `skills/agents/bz-manage-agent/agent.md`, `skills/docs/*/README.md` (16 fail), `sync-*.ps1`, `skills/README.md`, `skills/docs/agentbimo.md` | ✅ **SIAP** | 26 Nov 2026 | `family-check.mjs` **16/16 sihat** (`ASAL: 2`, `DIKEMASKINI: 14`), `lint-skill.js` **16/16 PASS**, `sync-to-all-ai.ps1`, `run-tests.mjs` **13/13 PASS** |
| 19 | **[v3+++]** Operasi Pukal #2 (**Protokol Soalan Mesra Pengguna**): soalan dalam **heading font besar (`## ❓ ...`)**, setiap soalan ada pilihan bernombor + tanda **`⭐ [RECOMMENDED]`**, nota pintasan **`Proceed with recommendation`** (auto-kunci pilihan disyorkan bila dibalas), serta pengesahan deterministik dalam `family-check.mjs` | `skills/bz-*/SKILL.md` (16 fail), `skills/agents/bz-*/agent.md` (16 fail), `references/*.md` (5 fail), `skills/README.md`, `agent-blueprint.md`, `family-check.mjs`, `skills/docs/*/README.md` (16 fail), `skills/docs/agentbimo.md` | ✅ **SIAP** | 26 Nov 2026 | `family-check.mjs` **16/16 sihat** (`DIKEMASKINI: 16`), `lint-skill.js` **16/16 PASS**, `sync-to-all-ai.ps1`, `run-tests.mjs` **13/13 PASS** |
| 20 | **[v3++++]** Pakej Pengedaran ZIP Mesra Bukan-IT (Sifar `.bat`): fail tunggal `installbimo.md` (`v3.1.0`, auto-install AI bebas-`cwd`, *clean flush* ejen lama, beza jelas 16 skill vs 16 ejen MiniMax Code), pemasang universal `skills/install-bz-bimo.mjs` (`--only-detected`, `--verify`, `--uninstall`, tanpa kotorkan `skills/agents/`), fallback `skills/sync-to-all-ai.sh`, serta pembungkus release `build-release-zip.ps1` (3 gate kualiti + sanitasi `~` + atribut Unix `0755`) | `installbimo.md`, `skills/install-bz-bimo.mjs`, `skills/sync-to-all-ai.ps1`, `skills/sync-to-all-ai.sh`, `skills/agents/*/agent.md`, `build-release-zip.ps1`, `skills/README.md`, `skills/docs/agentbimo.md` | ✅ **SIAP** | 26 Nov 2026 | `node skills/install-bz-bimo.mjs` + `--verify` (`[BERJAYA]`), `build-release-zip.ps1` (3 gate lulus + ZIP Unix `0755` disahkan) |
| 21 | **[v3+++++]** Semakan akaun Cloudflare sebelum deploy: `wrangler-preflight.mjs` kini membandingkan akaun `wrangler whoami` dengan sasaran projek (`deploy-target.json`) dan memulangkan `status` (`NODE_MISSING`/`WRANGLER_MISSING`/`LOGIN_REQUIRED`/`NEEDS_ACCOUNT_CHOICE`/`ACCOUNT_MISMATCH`/`READY`); pengguna memutuskan guna akaun semasa atau tukar (`logout` + `login`); agent membantu pasang Node/Wrangler | `bz-bimo-006-deploy/*` (SKILL, `account-switch.md`, `wrangler-preflight.mjs`, `tests/`), `agents/bz-006-deploy`, `bz-bimo-003-dispatch/references/dispatch-cf.md`, `bz-bimo-004-cf`, `bz-bimo-004-post`, `README.md`, `docs/*/README.md` (4 fail) | ✅ **SIAP** | 12 Dis 2026 | `tests/run-tests.mjs` 15/15 PASS, `family-check.mjs` sihat |
| 22 | **[v3++++++]** Piawaian `guide.md` seragam untuk builder `004-*`: command PowerShell siap copy-paste (nilai slug/laluan/nama DB diisi), step berlabel ⌨️ TERMINAL / 🖱️ BROWSER dan berurutan, Peta Perjalanan + Checklist Progress dengan kunci stabil; pengguna melapor "step X siap" kepada AI yang menanda `[x]` melalui `bz-bimo-documenter/scripts/guide-progress.mjs` (atau tanda sendiri); `006-deploy` menanda step yang ia siapkan dan meminta pengguna sahkan step manual (Authorized Domains Firebase); `005-audit` semakan `guide-format` (AMARAN) | `bz-bimo-004-{cf,post,fb,gas}/references/guide-standard.md` (baharu) + `SKILL.md`, `agents/bz-004-*`, `bz-bimo-documenter/*`, `bz-bimo-addmodule/SKILL.md`, `bz-bimo-006-deploy/*`, `bz-bimo-005-audit/*`, `docs/*/README.md` (8 fail) | ✅ **SIAP** | 12 Dis 2026 | `run-guide-tests.mjs` 12/12, `run-tests.mjs` (005) 14/14 (dengan `npm install` pglite), `006-deploy/tests` 15/15, `family-check.mjs` sihat |
| 23 | **[v3+++++++]** Pemasang pintar `install-bz-bimo.mjs` (pakej v3.3.0): kesan IDE melalui arahan dalam PATH atau folder konfigurasi, pasang ke folder minimum (`~/.agents/skills` universal untuk Cursor, VS Code, OpenCode, Codex/ChatGPT desktop, MiniMax Code, OpenBot, Gemini CLI; `~/.claude/skills`; `~/.gemini/config/skills` untuk Antigravity; folder Hermes), `--list` baca sahaja, `--ide`, `--legacy-all`, pilihan tidak dikenali ditolak, salinan BZ-Bimo lama yang berganda dibuang; cara panggil `/`, `@`, `$` ikut IDE | `install-bz-bimo.mjs`, `tests/run-install-tests.mjs` (baharu), `installbimo.md`, `README.md`, `sync-to-all-ai.ps1`, `sync-to-all-ai.sh` | ✅ **SIAP** | 13 Dis 2026 | `run-install-tests.mjs` 42/42 (rumah palsu) |
| 24 | **[v3++++++++]** Lapisan plugin: `build-plugin.mjs` menjana plugin `bimo` (16 skill + Nota Mod Plugin) di `plugins/bimo/` dengan manifest Claude (`.claude-plugin/plugin.json`) dan portable Agent Plugins (`plugin.json`, com.openai), serta marketplace GitHub untuk Claude (`.claude-plugin/marketplace.json`) dan Codex / ChatGPT (`.agents/plugins/marketplace.json`); `--check` mengesan salinan tak selari | `build-plugin.mjs`, `plugins/bimo/**`, `.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`, `tests/run-plugin-tests.mjs` (baharu), `installbimo.md`, `README.md` | ✅ **SIAP** | 13 Dis 2026 | `run-plugin-tests.mjs` 22/22; `claude plugin validate` lulus; 16 skill dimuatkan dalam sesi Claude sebenar; `codex plugin marketplace add` + `plugin add` lulus (CODEX_HOME sementara); `hermes plugins validate` lulus |
| 25 | **[v3+++++++++]** Panduan muat turun langkah demi langkah untuk pengguna baharu (A1-A4 muat turun, nyahzip, buka folder, pasang; B folder projek berasingan) dalam `README.md`; pembetulan kenyataan "repo private" (repo kini awam); `installbimo.md` menerima dua susunan folder (zip: `skills/install-bz-bimo.mjs`; klon repo GitHub: `install-bz-bimo.mjs` di akar) melalui `INSTALLER_DIR`; ujian baharu menjaga pautan muat turun supaya sentiasa menuding ke zip semasa | `README.md`, `installbimo.md`, `install-bz-bimo.mjs` (mesej langkah akhir ikut susunan folder), `tests/run-install-tests.mjs`, `docs/agentbimo.md`, `dist-release/*.zip` (dibina semula, versi kekal v3.3.0) | ✅ **SIAP** | 13 Dis 2026 | `run-install-tests.mjs` 48/48 (termasuk 6 semakan dokumentasi); pasang dari klon bersih dalam rumah palsu lulus; pautan muat turun GitHub dah diuji 200 OK |
| 26 | **[v3++++++++++]** `bz-bimo-manage-agent` v2.2.0: bawa masuk panduan edaran ke dalam repo (sebelum ini hanya ada pada salinan tempatan): `references/distribute-zip.md` (bina zip, dua susunan folder, panduan pengguna baharu), `references/ide-targets-and-plugins.md` (lokasi skill setiap IDE, plugin), `scripts/build-dist.py` (pembina zip yang menggagalkan binaan jika laluan peribadi atau jenama lama tertinggal), seksyen Keselamatan Mesin Pengguna, dan langkah `build-plugin.mjs` dalam pengesahan wajib. Nota khusus mesin pengguna tidak dimasukkan | `bz-bimo-manage-agent/**`, `plugins/bimo/skills/bz-bimo-manage-agent/**` (dijana), `docs/bz-bimo-manage-agent/README.md` (stamp v2.2.0), `docs/agentbimo.md`, `dist-release/*.zip` | ✅ **SIAP** | 13 Dis 2026 | `family-check` 16 skill 0 ralat; `run-plugin-tests` dan `run-install-tests` lulus; zip dibina dengan `build-dist.py` dalam repo, diuji dari dalam zip; imbasan laluan peribadi dan rahsia bersih |
| 27 | **[v3+++++++++++]** Semakan kemas kini: `install-bz-bimo.mjs --check-update` baca `version.json` di GitHub, banding dengan `SUITE_VERSION`, papar versi baharu + pautan zip + langkah kemas kini (baca sahaja; kod keluar 2 jika rangkaian/JSON gagal; `BZ_BIMO_UPDATE_URL` untuk ujian). Pakej naik v3.4.0. Auto muat turun/pasang sengaja tidak dibuat (risiko keselamatan/antivirus) | `install-bz-bimo.mjs`, `version.json` (baharu), `tests/run-install-tests.mjs`, `README.md`, `installbimo.md`, `dist-release/*.zip` | ✅ **SIAP** | 13 Dis 2026 | `run-install-tests.mjs` 55/55 |
| 28 | **[v3++++++++++++]** Kelahiran **`bz-bimo-updater` (`@bz-updater`)** melalui `bz-bimo-manage-agent` Mod 1: ejen nipis yang bungkus `--check-update`, bentang changelog, pandu kemas kini (klon Git / zip) selepas kebenaran dan sahkan `--verify`. Didaftar dalam `sync-to-all-ai.ps1`, `sync-to-global.ps1`, `README.md`; bilangan keluarga 16 ➔ 17 | `bz-bimo-updater/` (baharu), `agents/bz-updater/agent.md` (baharu), `docs/bz-bimo-updater/README.md` (baharu), `sync-to-*.ps1`, `README.md`, `docs/agentbimo.md`, `tests/run-install-tests.mjs` | ✅ **SIAP** | 13 Dis 2026 | `family-check.mjs`, `run-install-tests.mjs` |
| 29 | **[v3+++++++++++++]** Kelahiran **`bz-bimo-ask` (`@bz-ask`)** melalui `bz-bimo-manage-agent` Mod 1: meja pertanyaan baca sahaja yang membaca terus skill yang dipasang melalui `scripts/catalog.mjs` (`list`/`find`/`show`, frontmatter, picu, jangan-guna, skrip, rujukan, rangka `SKILL.md`, versi ejen) tanpa menyimpan salinan spesifikasi; `references/question-map.md` untuk soalan "siapa nak panggil". Didaftar dalam `sync-to-*.ps1`, `README.md`, `installbimo.md`; bilangan keluarga 17 ➔ 18 | `bz-bimo-ask/` (baharu), `agents/bz-ask/agent.md` (baharu), `docs/bz-bimo-ask/README.md` (baharu), `sync-to-*.ps1`, `README.md`, `installbimo.md`, `docs/agentbimo.md`, `build-plugin.mjs`, `tests/run-install-tests.mjs` | ✅ **SIAP** | 16 Dis 2026 | `bz-bimo-ask/tests/run-tests.mjs` (14/14), `run-install-tests.mjs`, `run-plugin-tests.mjs` |
| 30 | **[v3++++++++++++++]** Tala **`bz-bimo-002-analysis` (`@bz-002-analysis`)** melalui `bz-bimo-manage-agent` Mod 2: Langkah 1 kini beritahu lokasi folder projek dan minta persetujuan sebelum cipta `outputPRD/[slug]/` (A folder projek / B bukan folder projek; sedia ada tak ditanya; tiada laluan hardcode) | `bz-bimo-002-analysis/SKILL.md`, `agents/bz-002-analysis/agent.md`, `docs/bz-bimo-002-analysis/README.md`, `docs/agentbimo.md`, `plugins/bimo/` | ✅ **SIAP** | 26 Dis 2026 | `family-check.mjs`, `build-plugin.mjs --check`, `run-plugin-tests.mjs` |

---

## 6. 🧪 Cara Pengesahan (Boleh Diulang)

Semua arahan di bawah boleh dijalankan berulang kali pada mana-mana mesin selepas `skills/` disalin:

### 6.1 Linter — 16 Skill
```powershell
$lint = "$env:USERPROFILE\.minimax\.builtin-skills\skill-creator\scripts\lint-skill.js"
Get-ChildItem .\skills -Directory | Where-Object { $_.Name -like 'bz-*' } | ForEach-Object {
  & node $lint $_.FullName *> $null
  if ($LASTEXITCODE -ne 0) { "FAIL  $($_.Name)" } else { "PASS  $($_.Name)" }
}
```

### 6.2 Padanan Hash — 5 Platform AI
```powershell
$src = (Resolve-Path '.\skills').Path
$targets = @("$env:USERPROFILE\.minimax\skills", "$env:USERPROFILE\.claude\skills",
              "$env:USERPROFILE\.cursor\skills", "$env:USERPROFILE\.gemini\skills",
              "$env:USERPROFILE\.config\opencode\skills")
$mismatch = 0; $total = 0
foreach ($t in $targets) {
  Get-ChildItem $src -Directory | Where-Object { $_.Name -like 'bz-*' } | ForEach-Object {
    Get-ChildItem $_.FullName -Recurse -File | Where-Object { $_.FullName -notmatch 'node_modules' } | ForEach-Object {
      $rel = $_.FullName.Substring($src.Length + 1)
      $target = Join-Path $t $rel
      $total++
      if (-not (Test-Path $target)) { $mismatch++ }
      elseif ((Get-FileHash $_.FullName).Hash -ne (Get-FileHash $target).Hash) { $mismatch++ }
    }
  }
}
"total=$total mismatch=$mismatch"
```

### 6.3 Suite Ujian Regresi Audit (`13/13`)
```powershell
node .\skills\bz-bimo-005-audit\tests\run-tests.mjs
```

### 6.4 Skrip Tambah Modul, Documenter, Continue & Manage Agent
```powershell
node .\skills\bz-bimo-manage-agent\scripts\family-check.mjs .\skills
node .\skills\bz-bimo-continue\scripts\scan-projects.mjs list .\outputPRD
node .\skills\bz-bimo-addmodule\scripts\scope-scan.mjs .\outputPRD\homestay-hub --json .\outputPRD\homestay-hub\addmodule-baseline.json
node .\skills\bz-bimo-documenter\scripts\version-track.mjs status .\outputPRD\homestay-hub
```

### 6.5 Sync Keseluruhan (18 Skill + 18 Ejen + Fail Penunjuk)
```powershell
powershell -ExecutionPolicy Bypass -File .\skills\sync-to-all-ai.ps1
```
