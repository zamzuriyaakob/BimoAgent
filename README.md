# Direktori Ejen & Kemahiran (`skills/`) — Ekosistem BZ-Bimo

Dokumen ini menjadi **satu-satunya rujukan berpusat (*Single Source of Truth*) untuk semua pengguna, pelajar, pemilik perniagaan, dan AI Agent** bagi mengenal pasti cara mula, peranan, aliran serahan (*handoff*), input, serta output wajib bagi kesemua **18 kemahiran (*skill*) dan ejen** dalam **3 Fasa Utama BZ-Bimo** (Fasa 1: Meta/Pengurus Keluarga `bz-bimo-manage-agent`, Fasa 2: Pelaksanaan `001`–`006` + Sokongan/Evolusi, Fasa 3: Rekod & Versi `bz-bimo-documenter`).

## 📥 Belum Ada Pakej? Muat Turun Dahulu (Langkah demi Langkah)

*Untuk pengguna baharu yang tak pernah muat turun fail dari GitHub. **Tiada akaun GitHub diperlukan** (repo ini awam).*

**Sediakan dahulu (sekali sahaja):**
* Satu AI IDE (Claude Code, Cursor, VS Code Copilot, Antigravity, OpenCode, MiniMax Code, Hermes atau lain-lain yang disokong).
* **Node.js LTS** dari `https://nodejs.org` (klik butang **LTS**). Pemasang guna Node.
* Akaun Cloudflare: hanya diperlukan nanti semasa deploy.

### A. Muat turun dan pasang

**A1. Muat turun fail zip**
1. Buka browser biasa (Chrome, Edge atau Safari).
2. Klik ruang alamat di bahagian atas (tempat orang menaip `google.com`), padam apa yang ada, tampal pautan ini dan tekan **Enter**:
   `https://github.com/zamzuriyaakob/BimoAgent/raw/main/dist-release/BZ-Bimo-v3.5.0-20261215.zip`
3. Fail `BZ-Bimo-v3.5.0-20261215.zip` terus turun sendiri (kira-kira 400 KB). Tak perlu klik apa-apa lagi.
4. Fail masuk ke folder **Downloads** (Muat Turun). Di Chrome atau Edge, klik ikon anak panah ke bawah di bahagian atas kanan untuk nampak fail itu.

*Kalau fail tak turun sendiri:* buka `https://github.com/zamzuriyaakob/BimoAgent`, klik folder **dist-release**, klik fail `.zip`, kemudian klik ikon **Download raw file** (anak panah ke bawah) di kanan atas fail.

**A2. Nyahzip (Extract)**
* **Windows:** klik kanan fail zip → **Extract All...** → **Extract**.
* **Mac:** double-click fail zip.
* Jangan terus guna dari dalam zip. Kena nyahzip dahulu.
* Kadang-kadang ada folder dalam folder. Folder yang betul ialah folder yang ada fail **`installbimo.md`** di dalamnya (folder `BZ-Bimo`).

**A3. Buka folder itu dalam AI IDE**
Buka AI IDE, pilih **File → Open Folder...**, pilih folder `BZ-Bimo` (yang ada `installbimo.md`) dan klik **Select Folder**.

**A4. Suruh AI pasangkan**
Dalam kotak chat AI, tampal ayat ini dan tekan Enter:

> `Ikut installbimo.md dan pasangkan BZ-Bimo ke komputer saya sekarang.`

Tunggu sehingga AI melaporkan **`[BERJAYA] PEMASANGAN BZ-BIMO SELESAI!`**. Kalau AI minta kebenaran untuk menjalankan arahan, pilih **Allow / Benarkan**. Kalau AI kata Node.js tiada, pasang dahulu dari `nodejs.org`, kemudian ulang A4.

*Pengguna yang biasa dengan Git boleh guna `git clone https://github.com/zamzuriyaakob/BimoAgent`, buka folder hasil klon dalam AI IDE, dan tampal ayat A4 yang sama.*

### B. Sediakan folder projek

Selepas A4 selesai, skill dipasang secara global, jadi folder `BZ-Bimo` tak perlu dibuka lagi.
1. Buat folder kosong yang berasingan, contohnya `Documents\Projek-Saya`. Jangan guna folder `BZ-Bimo` sebagai folder projek, supaya skill dan hasil projek tak bercampur.
2. Buka folder kosong itu dalam AI IDE (**File → Open Folder...**), kemudian buka **New Chat** (wajib, kalau tak menu `/` tak memuatkan skill baharu).
3. Panggil skill pertama: **`/bz-bimo-001-start`** (OpenCode guna `@`, Codex guna `$`).
4. Hasil projek dijana dalam `outputPRD/[nama-projek]/` di dalam folder projek itu. Untuk sambung kemudian, guna **`/bz-bimo-continue`** dalam folder yang sama.

*Pengguna Claude desktop app dan ChatGPT: guna plugin, bukan pemasang (lihat `installbimo.md`, seksyen plugin).*

---

> ### 🚀 Cara Mula Pantas (3 Langkah Sahaja — Untuk Pelajar & Perniagaan)
> 0. **Sediakan dahulu (sekali sahaja):** Node.js LTS (`node --version`), akaun Cloudflare (untuk deploy) dan pakej BZ-Bimo. Repo ini **awam**, jadi tiada akaun GitHub diperlukan. Belum pernah muat turun? Ikut bahagian **📥 Belum Ada Pakej?** di atas.
> 1. **Nyahzip & Buka Folder di AI IDE:** Buka folder yang mengandungi `installbimo.md` (zip: folder `BZ-Bimo`; klon repo: folder hasil klon). Jangan buka terus dari preview zip.
> 2. **Pasang ke semua tool AI (sekali sahaja):**
>    * **Cara paling mudah (Sifar Terminal — Disyorkan untuk Bukan IT):** Buka folder ini dalam AI IDE anda dan taip: **`Ikut installbimo.md dan pasangkan semua 18 skill & ejen BZ-Bimo ke komputer saya sekarang.`**
>    * **Manual 1 baris (Windows / macOS / Linux):** `node skills/install-bz-bimo.mjs` *(dalam klon repo: `node install-bz-bimo.mjs`; semak pelan dahulu dengan `--list`; atau fallback Windows: `powershell -ExecutionPolicy Bypass -File .\skills\sync-to-all-ai.ps1`; fallback macOS/Linux: `bash ./skills/sync-to-all-ai.sh`)*.
> 3. **Mulakan di Chat AI:** Buat folder projek kosong yang berasingan (contoh `Documents\Projek-Saya`), buka folder itu dalam AI IDE, kemudian buka sesi chat **baharu** (MCode / Claude Code / Cursor / Gemini CLI / Antigravity / OpenCode / Hermes) dan terus panggil:
>    * **Projek baharu:** **`/bz-bimo-001-start`** (atau taip **`@bz-001-start`**)
>    * **Sambung projek sedia ada (`outputPRD/`):** **`/bz-bimo-continue`** (atau taip **`@bz-continue`**) — imbas projek sedia ada, semak versi `mp_XXX` terkini, serta *uphold* / *pending work*.
>    * *Tidak perlu hafal langkah seterusnya!* Ejen akan membimbing anda secara automatik dari **Pilih Idea (`001`) ➔ Analisis PRD & Identiti (`002`) ➔ Pilih Hosting & DB (`003`) ➔ Bina Kod (`004`) ➔ Audit (`005`) ➔ Deploy Live (`006` + `mp_001`) ➔ Tambah Modul Baharu (`addmodule` + `mp_002`+ via `documenter`)**. *(Kalau tak pasti apa nak jawab, balas sahaja **`Proceed with recommendation`** untuk pilihan bertanda **`⭐ [RECOMMENDED]`**!)*

---

## 🆕 Perubahan Terkini (Disember 2026)

| Perubahan | Di mana | Versi |
| :--- | :--- | :--- |
| **Semakan kemas kini.** `--check-update` baca `version.json` di GitHub, banding dengan versi pemasang, beritahu ada versi baharu beserta pautan muat turun dan cara kemas kini. Baca sahaja: tiada muat turun atau pemasangan automatik. | `install-bz-bimo.mjs`, `version.json`, `tests/run-install-tests.mjs` | pakej v3.4.0 |
| **Lapisan plugin untuk Claude desktop app dan ChatGPT / Codex.** Plugin `bimo` dijana daripada 16 skill (tiada salinan manual), dengan dua fail marketplace GitHub (`.claude-plugin/marketplace.json` untuk Claude, `.agents/plugins/marketplace.json` untuk Codex / ChatGPT). Setiap skill dalam plugin ada Nota Mod Plugin supaya laluan skrip betul walaupun workspace tiada `skills/`. | `build-plugin.mjs`, `plugins/bimo/`, `tests/run-plugin-tests.mjs` | pakej v3.3.0 |
| **Pemasang pintar.** Kesan IDE (arahan dalam PATH atau folder), pasang ke folder minimum (`~/.agents/skills` universal + Claude, Antigravity, Hermes), `--list` baca sahaja, `--ide` pilih sendiri, buang salinan BZ-Bimo lama yang berganda. Sokong 10 tool: Claude Code, Cursor, VS Code (Copilot), Antigravity, Gemini CLI, OpenCode, Codex / ChatGPT desktop, MiniMax Code, OpenBot, Hermes. | `install-bz-bimo.mjs`, `tests/run-install-tests.mjs` | pakej v3.3.0 |
| **Semakan akaun Cloudflare sebelum deploy.** Pra-flight papar akaun `wrangler whoami` semasa dan bandingkan dengan sasaran projek (`outputPRD/<projek>/deploy-target.json`). Pengguna pilih guna akaun semasa atau tukar (`logout` → `login`). Agent boleh bantu pasang Node/Wrangler. | `bz-bimo-006-deploy`, `references/account-switch.md` | 006 v3.2.1 |
| **Piawaian `guide.md` seragam** untuk builder 004: command PowerShell siap copy-paste, step berlabel ⌨️ TERMINAL / 🖱️ BROWSER, dan Checklist Progress. | `bz-bimo-004-*/references/guide-standard.md` | 004 v3.2.0 |
| **Tanda progress.** Pengguna boleh lapor "step 1 dan 2 siap" kepada AI, atau tanda `[x]` sendiri dalam `guide.md`. | `bz-bimo-documenter/scripts/guide-progress.mjs` (`status` / `tick` / `untick`) | documenter v1.2.0 |
| **Semakan `guide-format`** (AMARAN, bukan GAGAL) dalam audit: checklist, blok PowerShell, placeholder yang belum diganti. | `bz-bimo-005-audit` | 005 v3.1.1 |
| `addmodule` kekalkan `[x]` sedia ada dan tambah step baharu di hujung guide. | `bz-bimo-addmodule` | v2.1.1 |

Ujian regresi: `tests/run-install-tests.mjs` 42/42 · `tests/run-plugin-tests.mjs` 22/22 · `006-deploy/tests/run-tests.mjs` 15/15 · `documenter/tests/run-guide-tests.mjs` 12/12 · `005-audit/tests/run-tests.mjs` 14/14 (perlu `npm install` untuk `@electric-sql/pglite`).

---

## 🗺️ Gambaran Keseluruhan Aliran Kerja (3 Fasa — 18 Ejen)

```mermaid
flowchart LR
    CA["Fasa 1 (Meta): bz-bimo-manage-agent<br/>Create, Audit/Tune, Pukal & family-check.mjs"] -.->|"Lahir, Audit & Selaras Keluarga"| S0
    CONT["Sokongan (Sambung): bz-bimo-continue<br/>Imbas outputPRD/ + mp_XXX + Pending"] -.->|"Sambung Modul"| AM
    CONT -.->|"Sambung Deploy"| DEP
    CONT -.->|"Sambung Audit"| AUD
    CONT -.->|"Semak / Tutup MP"| DOC
    S0["001: bz-bimo-001-start<br/>Pemilih Idea WebApp PKS"] --> S1["002: bz-bimo-002-analysis<br/>Analisis PRD, SystemFlow & Branding"]
    S1 --> DISP["003: bz-bimo-003-dispatch<br/>Pilih Host + DB -> Stack-Choice.md"]
    DISP -->|"RM0 / Sheets"| GAS["004: bz-bimo-004-gas<br/>GAS + Google Sheets + Drive"]
    DISP -->|"Real-Time / NoSQL"| FB["004: bz-bimo-004-fb<br/>React + Firebase -> CF Pages"]
    DISP -->|"Edge + D1"| CF["004: bz-bimo-004-cf<br/>React + Workers + D1 (+ R2)"]
    DISP -->|"SQL Relational / RLS"| SB["004: bz-bimo-004-post<br/>React + Workers + PostgreSQL"]
    SB -.->|"Helper Switcher DB"| SW["bz-postgres-switcher<br/>Audit & reka modul switcher DB"]
    FB -.->|"Helper .env & Rules"| FBC["bz-connect-fb<br/>Pakar Integrasi Firebase"]
    GAS --> AUD["005: bz-bimo-005-audit<br/>Semak Output, SQL/PGlite, Build"]
    FB --> AUD
    SB --> AUD
    CF --> AUD
    AUD --> DEP["006: bz-bimo-006-deploy<br/>Auto jalankan wrangler"]
    DEP -.->|"Bayaran FPX/Kad/QR"| CHIP["bz-bimo-chipasia<br/>CHIP Collect gateway"]
    DEP -->|"Deploy v1.0.0 -> mp_001"| DOC["Fasa 3: bz-bimo-documenter<br/>version.json, mp_XXX, SHA-256 & SystemFlow_v*"]
    DEP --> AM["bz-bimo-addmodule<br/>Tambah modul - kaji semula + kunci skop"]
    AM -->|"Rekod mp_002+ & Finalize"| DOC
    AM --> AUD2["Audit semula selepas modul"]
```

---

## 📋 Jadual Ringkas Direktori Kemahiran (18 Kemahiran)

| Skill | Fasa | Peranan Utama Ejen | Stack / Fokus | Output Utama (`outputPRD/[nama-projek]/`) |
| :--- | :--- | :--- | :--- | :--- |
| **`bz-bimo-001-start`** | Fasa 2 (001) | Pemilih Idea & Pelancar Analisis | Katalog `bz-bimo-001-start/resources/senarai_sistem_webapp_sme.md` | Papar senarai 1–20 / jana idea tambahan ➔ serah ke `bz-bimo-002-analysis` |
| **`bz-bimo-002-analysis`** | Fasa 2 (002) | Senior AI Product Strategist, BA & System Flow Architect | Analisis keperluan, *blind spots*, aset jenama & cadangan stack | `AppFeatures.md`, `SystemFlow.html`, `Branding.md` + `branding/`, *(pilihan: `Research.md`)* |
| **`bz-bimo-003-dispatch`** | Fasa 2 (003) | Penasihat Hos + Pangkalan Data | Hosting (CF Workers/Pages, Vercel, Netlify, GAS) & DB (D1, PostgreSQL, Firestore, Sheets) | `Stack-Choice.md` (`Mode binding DB`, `Perlu DB switcher`) + mapping ke `004-*` |
| **`bz-bimo-004-cf`** | Fasa 2 (004) | Konsultan Bisnes & Arkitek Edge/Serverless | React + Vite + Tailwind + Cloudflare Workers (`/api/*`) + D1 (+ R2) | `PRD.md`, `schema.sql`, `app/` (`worker/index.js`, `wrangler.toml`, `.dev.vars.example`), `guide.md` (8 step ikut `guide-standard.md`) |
| **`bz-bimo-004-fb`** | Fasa 2 (004) | Konsultan Bisnes & Lead Full-Stack Developer (Firebase) | React + Vite + Tailwind + Firebase (Firestore/Auth/Storage) ➔ Cloudflare Pages | `PRD.md`, `firestore.rules` (+ `storage.rules`), `app/`, `.env.example` + `_redirects`, `guide.md` |
| **`bz-bimo-004-gas`** | Fasa 2 (004) | Konsultan Bisnes & Arkitek Apps Script | Google Apps Script + Google Sheets + Google Drive | `PRD.md`, `Code.gs`, `struktur.gs`, `index.html`, `guide.md` |
| **`bz-bimo-004-post`** | Fasa 2 (004) | Konsultan Bisnes & Arkitek SQL (PostgreSQL provider-agnostic) | React + Vite + Tailwind + Cloudflare Workers + PostgreSQL (`DATABASE_URL`) | `PRD.md`, `schema.sql` (PG + RLS GUC), `app/` + `worker/`, `.env.example`, `.dev.vars.example`, `wrangler.jsonc` + `wrangler.local.jsonc`, `guide.md` |
| **`bz-bimo-005-audit`** | Fasa 2 (005) | Penjaga Kualiti Output | Semak output wajib, SQLite/PGlite, `db-config`, placeholder/aksara rosak, rahsia, `guide-format` (AMARAN), `npm run build` | `audit-report.md` + `audit-report.json` |
| **`bz-bimo-006-deploy`** | Fasa 2 (006) | Ejekutor Produksi | Pra-flight Node/Wrangler, semak & pilih akaun CF (`deploy-target.json`), bantu pasang alat, sediakan D1/Hyperdrive, set secret, build, deploy, tanda checklist `guide.md`, panggil `bz-bimo-documenter` | `deploy-report.md` + panggil `documenter` untuk `mp_001_initial-deploy.md` + URL live |
| **`bz-bimo-addmodule`** | Fasa 2 (Evolusi) | Penambah Modul Tanpa Keluar Skop | Kaji semula baseline beku (`scope-scan.mjs`), soal jawab modul, vonis skop (`scope-check.mjs`), laksana & audit semula | Kemas kini kod/skema dalam skop + rujuk `bz-bimo-documenter` untuk `mp_002+` |
| **`bz-bimo-chipasia`** | Fasa 2 (Helper) | Integrator Payment Gateway CHIP | CHIP Collect: purchase + checkout_url, webhook purchase.paid, refund, brand readiness + 3 policy page | `CHIP-Brand-Form.md`, `chip-integration.md`, endpoint checkout + webhook |
| **`bz-bimo-continue`** | Fasa 2 (Sokongan) | Pintu Sambung Kerja & Penganalisis `mp_XXX` (*Read-Only*) | Imbas `outputPRD/`, kira versi `mp_XXX_*.md`, rumuskan MP terkini, kesan *uphold* & *pending work* | Laporan rumusan projek + handoff ke ejen sambungan |
| **`bz-connect-fb`** | Fasa 2 (Helper) | Jurutera Integrasi & Penyelesai Sambungan Firebase | Diagnosis `.env`, Firebase CLI, & *Zero-Hang Protocol* | Konfigurasi `.env` lengkap, deployment `firestore.rules`/`storage.rules`, & mod fallback |
| **`bz-postgres-switcher`** | Fasa 2 (Helper) | Arkitek Pangkalan Data & Penasihat Switcher DB | Audit setup Postgres sedia ada, reka modul switcher (local ⇄ cloud), spec borang admin, prosedur transfer | `DBSwitcher-Audit.md`, `DBSwitcher-Design.md`, `DBSwitcher-AdminForm.md`, `DBSwitcher-TransferPlan.md` |
| **`bz-bimo-documenter`** | **Fasa 3 (Dokumen)** | Penjaga Versi Zero-Git & Master Progress Ledger | Sistem versi Tanpa-Git (`version-track.mjs`), `mp_001` & `mp_002+`, *pending items*, SHA-256 *Final Modification*, `SystemFlow_v*`, kemas kini `guide.md` & checklist (`guide-progress.mjs`) | `version.json`, `mp_001_initial-deploy.md`, `mp_002_[slug].md`+, `SystemFlow_v[versi]_[slug].html` |
| **`bz-bimo-updater`** | Fasa 2 (Sokongan) | Penyemak & Pemandu Kemas Kini BZ-Bimo | Semak versi terbaharu (`--check-update`), bentang apa yang baharu, pandu `git pull`/zip baharu selepas pengguna setuju, jalankan pemasang + `--verify` |
| **`bz-bimo-ask`** | Fasa 2 (Sokongan) | Meja Pertanyaan Ekosistem BZ-Bimo (Baca Sahaja) | Jawab apa-apa soalan tentang skill BZ-Bimo (buat apa, beza, siapa nak panggil, aliran, versi/MP) dengan membaca terus fail skill yang dipasang (`catalog.mjs`); tiada salinan spesifikasi | Jawapan + rujukan `fail:baris` + cadangan ejen pemilik |
| **`bz-bimo-manage-agent`** | **Fasa 1 (Meta)** | Pengurus Keluarga, Audit/Tune & Pukal | Lahir ejen baharu, audit/tune ejen sedia ada jaga rantaian `agentbimo.md`, operasi pukal & jejak Tarikh Lahir/Kemaskini (`family-check.mjs`) | Folder skill + `agent.md` + `docs/*/README.md` (`Lifecycle`) + sync 5 platform |

---

## 📄 Dokumentasi Kemahiran & Registry Ekosistem (Untuk Manusia)

Fail dokumentasi penuh setiap kemahiran (asal `README.md`) dan rekod induk keluarga ejen (`agentbimo.md`) disimpan di dalam `skills/docs/`.

**Sebab:** Fail dalam folder skill hanya untuk model LLM. `README.md`, `CHANGELOG.md`, `INSTALLATION.md`, `QUICK_REFERENCE.md` adalah **forbidden files** oleh linter `skill-creator` - jadi ia mesti berada di luar folder skill.

| Dokumen / Skill | Dokumentasi |
| :--- | :--- |
| **Rekod Induk Keluarga (`agentbimo.md`)** | [docs/agentbimo.md](./docs/agentbimo.md) |
| `bz-bimo-001-start` | [docs/bz-bimo-001-start/README.md](./docs/bz-bimo-001-start/README.md) |
| `bz-bimo-002-analysis` | [docs/bz-bimo-002-analysis/README.md](./docs/bz-bimo-002-analysis/README.md) |
| `bz-bimo-003-dispatch` | [docs/bz-bimo-003-dispatch/README.md](./docs/bz-bimo-003-dispatch/README.md) |
| `bz-bimo-004-cf` | [docs/bz-bimo-004-cf/README.md](./docs/bz-bimo-004-cf/README.md) |
| `bz-bimo-004-fb` | [docs/bz-bimo-004-fb/README.md](./docs/bz-bimo-004-fb/README.md) |
| `bz-bimo-004-gas` | [docs/bz-bimo-004-gas/README.md](./docs/bz-bimo-004-gas/README.md) |
| `bz-bimo-004-post` | [docs/bz-bimo-004-post/README.md](./docs/bz-bimo-004-post/README.md) |
| `bz-bimo-005-audit` | [docs/bz-bimo-005-audit/README.md](./docs/bz-bimo-005-audit/README.md) |
| `bz-bimo-006-deploy` | [docs/bz-bimo-006-deploy/README.md](./docs/bz-bimo-006-deploy/README.md) |
| `bz-bimo-addmodule` | [docs/bz-bimo-addmodule/README.md](./docs/bz-bimo-addmodule/README.md) |
| `bz-bimo-chipasia` | [docs/bz-bimo-chipasia/README.md](./docs/bz-bimo-chipasia/README.md) |
| `bz-bimo-continue` | [docs/bz-bimo-continue/README.md](./docs/bz-bimo-continue/README.md) |
| `bz-bimo-documenter` | [docs/bz-bimo-documenter/README.md](./docs/bz-bimo-documenter/README.md) |
| `bz-bimo-manage-agent` | [docs/bz-bimo-manage-agent/README.md](./docs/bz-bimo-manage-agent/README.md) |
| `bz-connect-fb` | [docs/bz-connect-fb/README.md](./docs/bz-connect-fb/README.md) |
| `bz-bimo-updater` | [docs/bz-bimo-updater/README.md](./docs/bz-bimo-updater/README.md) |
| `bz-bimo-ask` | [docs/bz-bimo-ask/README.md](./docs/bz-bimo-ask/README.md) |
| `bz-postgres-switcher` | [docs/bz-postgres-switcher/README.md](./docs/bz-postgres-switcher/README.md) |

---

## 🔌 Pemasangan Ke Semua Tool AI

Format skill BZ ikut standard **Agent Skills** (fail `SKILL.md` + YAML frontmatter `name`/`description`), jadi ia boleh digunakan dalam mana-mana tool AI yang ikut standard sama.

| Tool AI | Folder skill (mod pintar) | Cara panggil | Cara kesan |
| :--- | :--- | :--- | :--- |
| Claude Code | `~/.claude/skills/` | `/bz-bimo-001-start` | `claude` dalam PATH atau `~/.claude` |
| Cursor | `~/.agents/skills/` | `/` | `cursor` atau `~/.cursor` |
| VS Code (Copilot) | `~/.agents/skills/` | `/` | `code` atau `~/.vscode` |
| Antigravity (App / IDE / CLI) | `~/.gemini/config/skills/` | `/` | `agy` atau `~/.gemini/config` |
| Gemini CLI | `~/.agents/skills/` | aktif automatik (`/skills list`) | `gemini` |
| OpenCode | `~/.agents/skills/` | `@bz-bimo-001-start` | `opencode` atau `~/.config/opencode` |
| Codex / ChatGPT desktop | `~/.agents/skills/` | Codex `$nama`; ChatGPT `@` | `codex` atau `~/.codex`; ChatGPT guna `--ide chatgpt` |
| MiniMax Code | `~/.agents/skills/` (+ ejen `@bz-*`) | `/` | `mcode` atau `~/.minimax-code` |
| OpenBot | `~/.agents/skills/` | ikut provider (Codex `$nama`) | `openbot` atau folder aplikasi OpenBot |
| Hermes | `%LOCALAPPDATA%\hermes\skills\` (Windows) / `~/.hermes/skills/` | `/` | `hermes` |

`~/.agents/skills/` ialah folder universal. Hanya folder untuk IDE yang dikesan dipasang. Mod lama (satu folder setiap IDE) masih ada dengan `--legacy-all`. ChatGPT web/mobile tidak boleh guna skill tempatan.

**Claude desktop app dan ChatGPT:** Claude desktop app tidak membaca folder skill, jadi ia guna **plugin `bimo`** melalui marketplace GitHub repo ini (Plugins → Add → Add marketplace → `zamzuriyaakob/BimoAgent`). ChatGPT desktop / Codex boleh guna pemasang (folder `~/.agents/skills`) atau plugin yang sama. ChatGPT web/mobile hanya melalui import marketplace oleh admin workspace. Langkah penuh dan status ujian: lihat `installbimo.md` bahagian "Claude desktop app & ChatGPT".

**Cara pasang / kemas kini:**
- **Universal (Windows / macOS / Linux):** `node skills/install-bz-bimo.mjs` *(dalam klon repo: `node install-bz-bimo.mjs`; atau arahkan AI ikut `installbimo.md` di root pakej; opsyen: `--list`, `--ide`, `--legacy-all`, `--verify`, `--uninstall`, `--check-update`)*. Nak tahu ada versi baharu atau tak: `node install-bz-bimo.mjs --check-update` (baca sahaja, tiada apa dipasang).
- **Skrip khusus OS:** `powershell -ExecutionPolicy Bypass -File .\skills\sync-to-all-ai.ps1` (Windows) atau `bash ./skills/sync-to-all-ai.sh` (macOS/Linux).
Skrip-skrip ini menyalin semula semua 18 skill ke setiap target (fail lama dibuang dulu supaya tiada drift) dan mempatch `defaultWorkspaceDir` hanya pada salinan `~/.minimax/agents/` — sumber `skills/agents/` kekal bersih tanpa path mesin tempatan.

Skill `bz-bimo-*` membaca `outputPRD/[nama-projek]/AppFeatures.md` dan `Branding.md` relatif kepada folder kerja (workspace). Bila guna tool AI lain, buka workspace pada **folder root yang mengandungi `skills/` dan `outputPRD/`** supaya laluan itu resolve dengan betul. Lokasi ini sengaja tidak di-hardcode — suite ini boleh dipindah ke mana-mana folder (lihat bahagian *Pindah ke Folder Baru*).

---

## 🔀 Pemetaan Tool Host

Suite ini disalin ke **5 platform AI**. Skema tool **berbeza antara host** - jangan teka nama tool, jangan tersalah hantar request ke tool yang tak wujud.

| Host | Tool soal pengguna | Cara tandakan pilihan terbaik | Skema jawapan |
| :--- | :--- | :--- | :--- |
| MiniMax Code | `ask_user` | medan `recommended: true` pada pilihan widget — **jangan** tulis "(Recommended)" dalam label widget; namun dalam paparan chat wajib tunjuk `⭐ [RECOMMENDED]` | label + description per pilihan; ada pilihan `async` |
| Claude Code | `AskUserQuestion` | tiada medan `recommended` - letak cadangan di **posisi pertama** dan nyatakan dalam `description` | label + description per pilihan |
| Cursor / Antigravity | `ask_question` | skema **positional** - hantar soalan, kemudian senarai pilihan mengikut urutan | senarai pilihan mengikut urutan |
| Gemini CLI / OpenCode | tiada tool kuestioner berstruktur | - | tulis pilihan bernombor dalam chat, **tunggu** jawapan |

**Fallback universal:** kalau tool tak wujud dalam host ini, tanya dalam chat biasa, tulis pilihan bernombor, dan **tunggu** jawapan pengguna sebelum teruskan. Jangan pilih sendiri - hos dan pangkalan data adalah keputusan pengguna, bukan agent.

### 📢 Format Paparan Soalan Besar, Tanda Recommendation & Pintasan "Proceed with recommendation"

Setiap kali mana-mana ejen atau kemahiran dalam keluarga `bz-bimo` mahu mengajukan soalan kepada pengguna (sama ada dalam chat biasa atau bersama tool berstruktur host di atas), paparan dalam chat **WAJIB** mematuhi format berikut supaya pengguna mudah nampak dan tidak perlu tercari-cari apa yang perlu dijawab:

1. **Saiz Font Besar & Jelas Dilihat:** Pisahkan blok soalan dengan garisan `---` dan tulis tajuk soalan menggunakan **heading Markdown besar (`## ❓ ...`)** (elakkan menyembunyikan soalan di tengah perenggan teks kecil).
2. **Pilihan + Tanda `⭐ [RECOMMENDED]`:** Setiap soalan wajib menyertakan pilihan bernombor dengan penerangan ringkas yang mudah difahami oleh pengguna bukan-teknikal. Letakkan pilihan terbaik di **posisi pertama** dengan tanda **`⭐ [RECOMMENDED]`** berserta sebab ringkas.
3. **Pintasan Pantas `Proceed with recommendation`:** Wajib letakkan nota pintasan ini di bawah setiap blok soalan:
   > 💡 **Tak pasti atau malas nak fikir?** Balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus pilih semua opsyen bertanda **`⭐ [RECOMMENDED]`** dan sambung ke langkah seterusnya!
4. **Auto-Lanjut Apabila Disahkan:** Apabila pengguna membalas `Proceed with recommendation` / `ikut recommendation` / `proceed`, anggap ia sebagai **pengesahan rasmi pengguna** bagi semua pilihan `⭐ [RECOMMENDED]`, nyatakan pilihan yang dikunci secara ringkas (1–2 baris), dan teruskan kerja tanpa bertanya semula.

**Contoh Paparan Wajib dalam Chat:**
```markdown
---
## ❓ SOALAN: Pangkalan Data Mana Yang Anda Mahu Guna?

1. **PostgreSQL (Cloudflare Workers + Postgres)** — **`⭐ [RECOMMENDED]`**
   *Sebab:* Sesuai untuk data berhubung (ejen, stokis, transaksi) dan mudah ubah ke mana-mana penyedia pada masa depan.
2. **D1 (SQLite Edge Cloudflare)** — Sesuai untuk sistem ringkas berskala kecil dengan kos paling minimum.
3. **Google Sheets (Apps Script)** — Data mudah dilihat terus dalam Excel/Sheets tanpa kos pelayan.

> 💡 **Tak pasti atau malas nak fikir?** Balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus pilih semua opsyen bertanda **`⭐ [RECOMMENDED]`** dan sambung ke langkah seterusnya!
```

### Serahan fail (`<deliver-assets>`)

| Host | Tindakan |
| :--- | :--- |
| MiniMax Code | Hantar **kedua-dua** bentuk: pautan `file:///` **dan** blok `<deliver-assets>` dengan `<media src="/laluan/absolut/ke/fail" caption="..." />` |
| Host lain | Hantar **kedua-dua** bentuk juga. Kalau host tidak memaparkan blok `<deliver-assets>`, **pautan `file:///` sahaja sudah memadai** - jangan cetak tag XML mentah |

Setiap skill yang menjana fail sudah ada klausa ini. `bz-bimo-003-dispatch` pun sama - dia menulis `Stack-Choice.md`, jadi dia **WAJIB** serah fail itu kepada pengguna.

> **Jadual ini ada satu kali sahaja.** Skill yang perlukannya cuma letak **satu baris penunjuk** ke seksyen ini - jangan salin jadual ke dalam fail skill, nanti serial drift.

---
## 🤖 Perincian Peranan Setiap Ejen & Kemahiran

### 1. `bz-bimo-001-start` (Pintu Masuk / Step 0)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-001-start/SKILL.md)
* **Bila Digunakan:** Apabila pengguna mahu melihat senarai idea sistem webapp PKS daripada `senarai_sistem_webapp_sme.md`, meminta senarai idea tambahan mengikut industri, atau memilih satu sistem menggunakan nombor.
* **Tanggungjawab AI:**
  1. Baca dan paparkan senarai bernombor daripada `senarai_sistem_webapp_sme.md`.
  2. Jana 5–10 idea tambahan dengan penomboran bersambung jika diminta (tanpa mengubah fail asal kecuali diminta).
  3. Sebaik pengguna memilih nombor, sahkan pilihan dan **terus sambung ke aliran `bz-bimo-002-analysis`** dalam perbualan yang sama.

---

### 2. `bz-bimo-002-analysis` (Arkitek Produk & Penasihat Stack / Step 1)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-002-analysis/SKILL.md)
* **Bila Digunakan:** Selepas jenis sistem dipilih daripada `bz-bimo-001-start` atau pengguna membawa idea sistem baharu untuk dianalisis sebelum membina kod penuh.
* **Tanggungjawab AI:**
  1. **Langkah 1:** Cadangkan 3–4 nama sistem profesional + slug folder (`outputPRD/[nama-projek]/`) dan minta pengesahan **Mod Laluan** (*Standard PKS* atau *Lengkap + Kajian Pesaing*) serta **Aset Jenama & Identiti Korporat** (*sedia ada aset jenama untuk diisi* vs *tiada — guna monogram & tema neutral*). Reka bentuk UI **tidak ditetapkan** di Step 1 — ia milik pembina kod Step 2.
  2. **Langkah 2 & 3:** Jana `AppFeatures.md` dan `SystemFlow.html` (2 tab: *Block Flow 4 Fasa* + *Mermaid Flowchart Interaktif*), jalankan sesi soal siasat 3–5 soalan strategik untuk mengesan *blind spots*, kumpul **aset jenama & identiti korporat** (`Branding.md` + folder `branding/`), dan kemas kini dokumen-dokumen ini secara serentak.
  3. **Langkah 4:** Rujuk `bz-bimo-002-analysis/references/stack-advisor-matrix.md`, cadangkan 1 stack Step 2 terbaik sebagai pilihan pertama (tandakan `recommended: true`), dan serahkan terus kepada ejen Step 2 pilihan pengguna.

---

### 3. `bz-bimo-004-gas` (Enjin Pembinaan Google Apps Script / Step 2)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-004-gas/SKILL.md)
* **Bila Digunakan:** Sistem dalaman PKS, bajet RM0, mahu melihat/mengurus data terus dalam **Google Sheets**, menyimpan aset di **Google Drive**, tanpa CLI atau setup Node.js.
* **Output Wajib (5):** `PRD.md`, `Code.gs`, `struktur.gs`, `index.html` (Tailwind CSS), dan `guide.md`.
* **`guide.md`:** ikut `references/guide-standard.md` — 7 step, kebanyakannya 🖱️ BROWSER (tiada command terminal), dengan Checklist Progress.

---

### 4. `bz-bimo-004-fb` (Enjin Pembinaan React + Firebase / Step 2)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-004-fb/SKILL.md)
* **Bila Digunakan:** Aplikasi yang memerlukan kemas kini masa nyata (*real-time listener* merentas peranti seperti POS/Dapur/Giliran), login Google mudah, dan struktur dokumen NoSQL Cloud Firestore (deploy ke Cloudflare Pages).
* **Output Wajib (5):** `PRD.md`, `firestore.rules` (& `storage.rules`), `app/` (React + Vite + Tailwind), `.env.example` + `public/_redirects`, dan `guide.md`.
* **`guide.md`:** ikut `references/guide-standard.md` — 8 step termasuk langkah **Authorized Domains** Firebase (wajib, manual, tanpanya login produksi gagal).

---

### 5. `bz-bimo-004-post` (Enjin Pembinaan React + PostgreSQL / Step 2)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-004-post/SKILL.md)
* **Bila Digunakan:** Sistem dengan hubungan jadual SQL berbilang tahap (*Relational Data* seperti Ejen/Stokis, LMS, Klinik, ERP, Sewaan) yang memerlukan PostgreSQL, RLS ketat, dan **kebebasan menukar provider** (Neon, AWS RDS, Railway, Supabase Database sahaja, atau self-hosted) tanpa menulis semula kod. Auth dibina sendiri (bcrypt + cookie httpOnly), API layer sendiri di Cloudflare Workers.
* **Output Wajib (5):** `PRD.md`, `schema.sql` (PG + RLS GUC), `app/` (frontend React + Vite + Tailwind **dan** `app/worker/` API layer), `.env.example` + `.dev.vars.example` + `wrangler.jsonc` (deploy) + `wrangler.local.jsonc` (dev, tiada Hyperdrive), dan `guide.md`.
* **`guide.md`:** ikut `references/guide-standard.md` — 8 step; step 5 hanya tulis cabang `hyperdrive` atau `direct` ikut `Stack-Choice.md`.

---

### 6. `bz-bimo-004-cf` (Enjin Pembinaan Full-Stack Cloudflare / Step 2)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-004-cf/SKILL.md)
* **Bila Digunakan:** Aplikasi web *full-stack* **100% di atas ekosistem Cloudflare** dalam satu repositori (React + Vite + Tailwind sebagai Assets, Cloudflare Workers untuk REST API `/api/*` + Auth `PBKDF2`/`HMAC-SHA256`, D1 SQLite, serta pilihan R2 untuk storan fail dan webhook *payment gateway*).
* **Output Wajib (5):** `PRD.md`, `schema.sql` (SQLite D1 + seed data), `app/` (`worker/index.js`, `wrangler.toml`, `vite.config.js`, `src/`), `app/.dev.vars.example`, dan `guide.md`.
* **`guide.md`:** ikut `references/guide-standard.md` — 8 step: alat & akaun → `npm install` → D1 → schema → `JWT_SECRET` → uji tempatan → deploy → akaun demo. Setiap command PowerShell siap copy-paste.

---

### 7. `bz-connect-fb` (Pakar Integrasi Firebase / Helper)
* **Fail Rujukan:** [SKILL.md](./bz-connect-fb/SKILL.md)
* **Bila Digunakan:** Apabila pengguna menghadapi isu menyambungkan projek `bz-bimo-004-fb` (`outputPRD/[nama-projek]/app/`) ke Firebase — seperti skrin tersekat *loading/pending*, `.env` belum lengkap, atau perlu deploy `firestore.rules` & `storage.rules` melalui Firebase CLI.
* **Tanggungjawab AI:** Mengesan projek secara automatik, menjana `.env` melalui 3 mod (tampal `firebaseConfig`, Firebase CLI automatik, atau mod fallback tempatan), mengaudit peraturan keselamatan, dan memastikan tiada *infinite spinner*.

---

### 8. `bz-postgres-switcher` (Arkitek Switcher Pangkalan Data / Helper)
* **Fail Rujukan:** [SKILL.md](./bz-postgres-switcher/SKILL.md)
* **Bila Digunakan:** Pengguna mahu bertukar antara **Postgres local** dan **Postgres cloud** (Neon, Supabase, RDS, Railway, Azure) untuk sistem yang dibina dengan `bz-bimo-004-post` — atau mahu tahu setup Postgres semasa sistem tersebut.
* **Tanggungjawab AI:**
  1. **Audit** setup sedia ada — provider, role (owner vs bukan-owner), liputan RLS, bilangan baris — gunakan `scripts/db-target-audit.mjs`.
  2. **Reka modul switcher** — registry target, pengendalian rahsia (tidak disimpan dalam DB), refactor `db.js`, dan keputusan boleh-capai local Postgres dari runtime.
  3. **Spec borang admin** — set medan cloud & local, kontrak endpoint *test connection*.
  4. **Rancang transfer** — auto atau manual, gate pra-flight, susunan FK-safe, verifikasi count, dan batasan rollback.
* **Output Wajib (4):** `DBSwitcher-Audit.md`, `DBSwitcher-Design.md`, `DBSwitcher-AdminForm.md`, `DBSwitcher-TransferPlan.md`.

---

### 9. `bz-bimo-003-dispatch` (Dispatcher Hos & Pangkalan Data)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-003-dispatch/SKILL.md)
* **Bila Digunakan:** Selepas Step 1, atau bila pengguna ada `AppFeatures.md` dari projek lama dan mahu terus bina.
* **Tanggungjawab AI:**
  1. Tanya **hos** sebagai soalan pertama (`references/hosting-options.md`).
  2. Tanya **pangkalan data** sebagai soalan kedua (`references/dispatch-cf.md`, `dispatch-d1.md`, `dispatch-postgres.md`, `dispatch-firebase.md`, `dispatch-sheets.md`).
  3. Tulis `Stack-Choice.md` - hos, DB, auth, storan, builder, prasyarat, arahan deploy.
  4. Semak prasyarat (pra-flight Wrangler untuk Cloudflare).
  5. Serah ke builder yang dipetakan dalam perbualan yang sama.
* **Prinsip:** pengguna yang pilih, agent cadang sahaja; hos dan DB berasingan; dispatcher tak menulis kod.

---

### 10. `bz-bimo-005-audit` (Penjaga Kualiti Output)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-005-audit/SKILL.md)
* **Bila Digunakan:** Sebelum serah projek kepada pelajar/client, dan sebelum deploy.
* **Tanggungjawab AI:**
  1. Jalankan `scripts/audit-project.mjs` - tulis `audit-report.md` + `audit-report.json`.
  2. Baiki isu text-level (mojibake, code fence, placeholder); tanya pengguna untuk isu logik/SQL/rahsia.
  3. Semak `guide-format` (AMARAN): ada checklist `- [ ] **Step N**`, ada blok kod `powershell`, dan tiada placeholder `[slug]`/`[ROOT]`/`[nama-db]` yang belum diganti.
  4. Serah ringkasan LULUS / GAGAL / AMARAN / DILEWATI.
* **Nota:** `npm run build` hanya menyemak bundle frontend - SQL salah, placeholder dalam dokumen, dan rahsia bocor tak akan catch. Ujian `tests/run-tests.mjs` memerlukan `npm install` (untuk `@electric-sql/pglite`), kalau tidak 3 ujian PostgreSQL dilangkau.

---

### 11. `bz-bimo-006-deploy` (Ejekutor Produksi)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-006-deploy/SKILL.md)
* **Bila Digunakan:** Selepas audit lulus, bila pengguna mahu URL live.
* **Tanggungjawab AI:**
  1. Pra-flight (`scripts/wrangler-preflight.mjs --target-file outputPRD/<projek>/deploy-target.json`) - Node, Wrangler, akaun semasa vs sasaran. Status: `NODE_MISSING`, `WRANGLER_MISSING`, `LOGIN_REQUIRED`, `NEEDS_ACCOUNT_CHOICE`, `ACCOUNT_MISMATCH`, `READY`.
  2. Bantu pasang Node/Wrangler jika tiada (selepas persetujuan pengguna). Papar akaun Cloudflare semasa dan minta pengguna putuskan: guna akaun itu atau tukar (`wrangler logout` -> `wrangler login` -> `whoami`). Keputusan disimpan dalam `outputPRD/<projek>/deploy-target.json` (emel + `accountId`, tiada token).
  3. Sediakan infra (D1 / Hyperdrive), set secret, build. Selepas setiap langkah yang berjaya, tanda checklist `guide.md` (`guide-progress.mjs tick ... --key <kunci>`).
  4. Step milik pengguna (contoh Authorized Domains Firebase) - agent tak boleh buat; minta pengguna sahkan dahulu, kemudian tanda.
  5. Minta kelulusan pengguna sebelum deploy pertama (sites jadi awam). Sebelum deploy, `whoami` diulang dan mesti sama dengan `deploy-target.json`.
  6. Verify (HTTP status, seed count, browser), tulis `deploy-report.md`.
* **Prinsip:** agent jalankan semua command yang boleh. Untuk langkah manual pengguna (contoh login browser sekali), `guide.md` beri command siap copy-paste dan checklist supaya pengguna tahu apa yang tinggal.
* **Ujian:** `node skills/bz-bimo-006-deploy/tests/run-tests.mjs` (15 ujian logik, tanpa login sebenar).

---

### 12. `bz-bimo-chipasia` (Integrator Payment Gateway CHIP)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-chipasia/SKILL.md)
* **Bila Digunakan:** Projek perlu terima bayaran online (FPX, kad, e-wallet, DuitNow QR) melalui CHIP Collect.
* **Tanggungjawab AI:**
  1. Gate jenama - semak Brand ID dan status kelulusan; kalau belum, jana 3 policy page (refund/privacy/shipping) + borang jenama lengkap untuk user submit sendiri di portal.
  2. Credential - `CHIP_SECRET_KEY`, `CHIP_PUBLIC_KEY`, `CHIP_BRAND_ID` (server-side sahaja, tiada dalam frontend).
  3. `POST /purchases/` dengan `checkout_url`, redirect pelanggan ke hosted page.
  4. Webhook `POST /api/webhooks/chip` dengan verify `X-Signature` atas raw body + idempotency guard.
  5. Refund, test script (RM 1.00), dan go-live checklist.
* **Nota:** harga dalam sen; path resource jamak dengan slash hujung; spec OpenAPI rasmi adalah sumber kebenaran - jangan ingat path.

### 13. `bz-bimo-addmodule` (Penambah Modul Kepada Projek Sedia Ada)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-addmodule/SKILL.md)
* **Bila Digunakan:** Projek **sudah siap dibina** dan pengguna mahu tambah modul atau ciri baharu (laporan, inventori, e-resit, dst).
* **Tanggungjawab AI:**
  1. **Kaji semula** - `scope-scan.mjs` dapat baseline (hos, DB, auth, storan, jadual, route, peranan, lapisan), kemudian baca `Stack-Choice.md` + `PRD.md` + `AppFeatures.md` + `SystemFlow.html` + `schema.sql` + `audit-report.md` + `app/`.
  2. **Ringkas baseline** dalam chat - pengguna kena tahu apa yang dibekukan.
  3. **Soal jawab** - 3-5 soalan setiap giliran, setiap satu ada cadangan di posisi pertama (`ask_user` + `recommended: true`).
  4. **Vonis skop** - `scope-check.mjs` beri `DALAM_SKOP` / `PERLU_TINDAKAN` / `LUAR_SKOP`.
  5. **Mulakan Versi & Master Progress (via `bz-bimo-documenter`)** - panggil `../bz-bimo-documenter/scripts/version-track.mjs init` (sambung `mp_002_<slug>.md` selepas `mp_001_initial-deploy.md`; `+0.0.1` UI / `+0.1.0` Modul).
  6. **Laksanakan** - `schema.sql` -> `SystemFlow_v[versi]_[slug].html` (preview beza *Asal* vs *Modul Baharu*; `PRD.md` & `SystemFlow.html` asal dikekalkan) -> `app/` -> `guide.md`, ikut corak lapisan sedia ada.
  7. **Audit & Final Modification (via `bz-bimo-documenter`)** - status audit tak boleh turun, dan perubahan akhir fail disahkan secara mekanikal dengan SHA-256 (tanpa Git) ke dalam `mp_XXX_[slug].md`.
* **Nota:** skill ini **menolak** permintaan luar skop dengan sebab teknikal + alternatif dalam skop. Contoh: projek atas Cloudflare -> jangan tukar ke Vercel/VPS; D1 -> jangan tukar ke PostgreSQL/Firestore. Provider DB boleh ditukar **dalam enjin sama** (Neon -> Railway), dan tukar mod binding guna `bz-postgres-switcher`.

---

### 14. `bz-bimo-documenter` (Fasa 3 — Penjaga Versi Zero-Git & Master Progress Ledger)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-documenter/SKILL.md)
* **Bila Digunakan:** Dirujuk secara rasmi oleh `bz-bimo-006-deploy` (`mp_001`) dan `bz-bimo-addmodule` (`mp_002`+), atau dipanggil terus oleh pengguna untuk menyemak versi, menutup *pending items*, menjana `SystemFlow_v*.html`, atau menyelaraskan `guide.md`.
* **Checklist `guide.md`:** `scripts/guide-progress.mjs` ialah sumber kebenaran progress.
  * `status outputPRD/<projek>` - papar `x/y` siap dan step seterusnya.
  * `tick outputPRD/<projek> 1 2` atau `tick ... --key install` - tanda step selepas pengguna lapor atau selepas agent sahkan.
  * `untick` - buang tanda.
  * Hanya baris checklist disentuh. Kekalkan `[x]` sedia ada bila kemas kini guide.
  * Ujian: `node skills/bz-bimo-documenter/tests/run-guide-tests.mjs` (12 ujian).
* **Model Hibrid:** Dokumen kelahiran (`v1.0.0`) kekal dijana oleh ejen asal (`002-analysis`, `004-*`, `005-audit`). `bz-bimo-documenter` pula memiliki sepenuhnya `version.json`, `mp_001_initial-deploy.md`, `mp_002_<slug>.md`+, `SystemFlow_v*.html`, serta semakan SHA-256 *Final Modification* (melalui `scripts/version-track.mjs`).

---

### 15. `bz-bimo-manage-agent` (Fasa 1 — Meta / Pengurus Keluarga, Audit/Tune & Operasi Pukal)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-manage-agent/SKILL.md)
* **Bila Digunakan:** Apabila pengguna mahu melahirkan ejen baharu (*user-requested* / *self-evolve*), mengaudit/menala mana-mana ejen sedia ada sambil menjaga rantaian *handoff* `agentbimo.md`, atau membuat kemas kini pukal ke atas semua ahli keluarga.
* **Tanggungjawab AI:**
  1. Membaca [docs/agentbimo.md](./docs/agentbimo.md) dan menjalankan `scripts/family-check.mjs` untuk memetakan pariti, rantaian *upstream/downstream*, dan status hayat (`ASAL` vs `DIKEMASKINI`).
  2. Menjalankan **Mod 1 (Create)**, **Mod 2 (Audit/Tune + Jadual Impak)**, atau **Mod 3 (Operasi Pukal + Auto-Stamp)** dengan wajib mengemas kini blok `Tarikh Lahir` / `Tarikh Kemaskini Terakhir` / `Log Perubahan Ejen` dalam `skills/docs/<nama-skill>/README.md`.
  3. Menyatukan perubahan ke `sync-to-all-ai.ps1`, `sync-to-global.ps1`, `skills/README.md`, serta `skills/docs/agentbimo.md`, dan mengesahkan dengan `family-check.mjs`, `lint-skill.js`, `sync-to-all-ai.ps1`, serta `run-tests.mjs`.

---

### 16. `bz-bimo-continue` (Fasa 2 — Pintu Sambung Kerja & Penganalisis `mp_XXX` Read-Only)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-continue/SKILL.md)
* **Bila Digunakan:** Apabila pengguna mahu menyambung kerja pada projek sedia ada di dalam `outputPRD/`, melihat senarai projek yang sudah wujud, mengira bilangan versi `mp_XXX_*.md`, menyemak isi kandungan progress versi terkini, atau mengesan *uphold work* dan *pending work*.
* **Tanggungjawab AI:**
  1. Menjalankan `scripts/scan-projects.mjs list outputPRD` secara **100% read-only** dan membentangkan projek sedia ada untuk dipilih pengguna.
  2. Menjalankan `scripts/scan-projects.mjs inspect outputPRD/[slug]` dan membaca fail `mp_XXX_*.md` versi terkini sepenuhnya (atau artifak projek jika `0` fail MP).
  3. Melaporkan bilangan versi `mp_XXX_*.md`, versi terkini, rumusan progress yang sudah dilaksanakan, serta senarai jelas *uphold work* & *pending work* (termasuk *carry-over pending* daripada MP terdahulu).
  4. Menawarkan tindakan sambungan terbaik dan menyerahkan konteks terus kepada ejen sasaran (`bz-bimo-addmodule`, `bz-bimo-006-deploy`, `bz-bimo-documenter`, `bz-bimo-005-audit`, dsb.).

---

### 17. `bz-bimo-updater` (Fasa 2 — Penyemak & Pemandu Kemas Kini BZ-Bimo)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-updater/SKILL.md)
* **Bila Digunakan:** Apabila pengguna mahu tahu ada versi BZ-Bimo yang lebih baharu atau tidak, apa yang baharu, atau mahu mengemas kini pemasangan sedia ada (klon Git atau pakej zip).
* **Tanggungjawab AI:**
  1. Menjalankan `install-bz-bimo.mjs --check-update` (baca sahaja) dan melaporkan hasil dengan jujur, termasuk kegagalan rangkaian.
  2. Membentangkan apa yang baharu daripada sumber sebenar (`notes`, `git log HEAD..origin/main`).
  3. Selepas pengguna setuju sahaja: `git pull --ff-only` atau panduan zip baharu (sahkan SHA-256), jalankan pemasang, kemudian `--verify`.

### 18. `bz-bimo-ask` (Fasa 2 — Meja Pertanyaan Ekosistem BZ-Bimo)
* **Fail Rujukan:** [SKILL.md](./bz-bimo-ask/SKILL.md)
* **Bila Digunakan:** Apabila pengguna bertanya tentang BZ-Bimo itu sendiri, contohnya *"$bz-bimo-ask aku nak tahu bz-bimo continue buat apa"*, beza dua skill, atau siapa perlu dipanggil.
* **Tanggungjawab AI:**
  1. Menjalankan `scripts/catalog.mjs show|find|list` (baca sahaja) untuk membaca terus skill yang dipasang.
  2. Membaca bahagian `SKILL.md` atau skrip sebenar bila soalan teknikal, dan memetik `fail:baris`.
  3. Menjawab dalam format tetap (ringkasan, bila guna, apa ia buat, hasil, jangan guna untuk, cara panggil, sumber) tanpa mengubah apa-apa fail.

---

## 📐 Peraturan Bersama Semua Ejen (Wajib Dipatuhi)

1. **Prinsip "Jangan Tanya Semula" (*Context Handoff*):**
   * Ejen Step 2 **WAJIB** membaca `outputPRD/[nama-projek]/AppFeatures.md` **dan `Branding.md`** dahulu sebelum bertanya kepada pengguna. Hanya tanya butiran teknikal khusus stack (contoh: nama sheet, kaedah auth, atau pilihan gateway/storan) yang belum diputuskan di Step 1.
2. **Empat (4) Piawaian Emas BZ-Bimo:**
   * **Penyelenggaraan Rekod Lengkap:** Semua entiti utama wajib menyokong **Add/Create, Edit/Update, Soft Delete ➔ Recycle Bin (`is_deleted`), Restore, Permanent Delete (ikut RBAC), dan Refresh**.
   * **Reka Bentuk *Mobile-First* (`360px–430px`):** *Bottom Navigation / Slide-Over Drawer* (`<768px`), *Sidebar* (`≥768px`), butang CTA di *Thumb-Zone* bawah, sasaran sentuhan `≥44px`, jadual menjadi *Card Stack List* (sifar skrol mendatar), dan dialog *Slide-Up Bottom Sheet*.
   * **Akaun & Data Demo 1-Klik:** Setiap aplikasi wajib menyediakan skrip *seed* / butang **"Muat Data Demo"** dan kredensial akaun demo di skrin log masuk untuk ujian pantas.
   * **Serahan Fail Dua Bentuk:** Untuk setiap fail utama yang dijana atau dikemas kini — berikan **(a)** pautan Markdown `file:///` dan **(b)** blok `<deliver-assets>` dengan <media src="/laluan/absolut/ke/fail" caption="..." /> supaya fail menjadi lampiran sebenar, bukan sekadar teks.
5. **Skil mesti GENERIK (domain-agnostic):** Logik, arahan, dan templat dalam `SKILL.md` serta `references/` **tidak boleh** mengikat satu industri atau satu projek. Contoh domain (LMS, kedai runcit, klinik, bengkel) hanya boleh wujud dalam folder `examples/`. Jika satu industri mula jadi lalai dalam arahan, itu tanda contoh itu tersalah layak sebagai spesifikasi — dan arahan itu perlu digenerikkan semula.
6. **Identiti Korporat dari `Branding.md`:** Setiap aplikasi **WAJIB** memamerkan nama syarikat, logo/monogram, dan butiran hubungi daripada `Branding.md` pada header, skrin log masuk, footer, serta **template resit/invoice/sijil/emel**. **Tiada** teks placeholder seperti `[Nama Syarikat]` atau `example.com`.
8. **Panduan Pengguna `guide.md` Seragam:** semua builder `004-*` ikut `references/guide-standard.md`. Setiap kerja terminal ada command PowerShell siap copy-paste; setiap step berlabel ⌨️ TERMINAL atau 🖱️ BROWSER dan bernombor; ada Checklist Progress dengan kunci stabil (`<!-- key: ... -->`). Jangan padam `[x]` yang sudah ada.
9. **Protokol Soalan Mesra Pengguna (Font Besar, `⭐ [RECOMMENDED]` & Pintasan `Proceed with recommendation`):** Setiap kali ejen bertanya kepada pengguna, soalan mesti dipisahkan dengan `---` dan ditulis dalam **heading Markdown besar (`## ❓ ...`)**, disertakan pilihan bernombor dengan penerangan ringkas mudah difahami, tanda **`⭐ [RECOMMENDED]`** pada pilihan terbaik di posisi pertama, serta nota pintasan **`Proceed with recommendation`**. Apabila pengguna membalas `Proceed with recommendation` / `ikut recommendation`, terus kunci pilihan disyorkan (ringkas 1–2 baris) dan sambung tanpa bertanya semula.
---

## 🧱 Peraturan SKILL.md (ikut skill-creator MCode)

Suite ini ikut format standard **Agent Skills** dan linter `skill-creator/scripts/lint-skill.js`. Ikut senarai ini bila tambah atau ubah skill:

1. **`description` = What + When + Near misses.** Tulis capability, keadaan pengguna sebenar, dan **senaraikan secara eksplisit request bersebelahan yang TIDAK_PATUT trigger skill ini**. Baris `Picu: "..."` wajib ada (sekurang-kurangnya 2 frasa).
2. **Body = procedure, output contract, failure handling.** Maksimum **500 baris**; lebih dari tu pecah ke `references/<topik>.md`.
3. **Jangan ulang trigger dalam body.** Bahagian "Bila Digunakan" hanya untuk maklumat sempadan (boundary), bukan senarai trigger - trigger hanya dalam `description`.
4. **`references/`** untuk bahan pukal (skema, matriks, panduan deploy). **`scripts/`** hanya untuk kerja deterministic - Node.js (`.mjs`), tanpa dependency npm luar.
5. **Skill directory tidak boleh ada:** `README.md`, `CHANGELOG.md`, `INSTALLATION*.md`, `QUICK_REFERENCE.md`, `.env`, `.gitignore`, `install.sh`. Dokumentasi manusia duduk di `skills/docs/<skill>/README.md`.
6. **Skill ada shell command mesti ada seksyen `## Windows (win32) platform notes`** - PowerShell, bukan bash. Tidak ada `/tmp/`, `python3`, atau `grep` untuk Windows.
7. **Jangan kunci model dengan ALWAYS/NEVER/MUST tanpa sebab.** Tulis kenapa perlu dan apa akibat kalau tak buat.
8. **Sebelum sync, lint mesti lulus:**
   ```powershell
   node "$env:USERPROFILE\.minimax\.builtin-skills\skill-creator\scripts\lint-skill.js" skills/<nama-skill>
   ```
9. **Selepas edit, sync ke 5 tool AI:** `powershell -ExecutionPolicy Bypass -File .\sync-to-all-ai.ps1`, kemudian verify hash padanan.
10. **Selepas edit skill, jana semula plugin:** `node build-plugin.mjs`, kemudian `node tests/run-plugin-tests.mjs`. Folder `plugins/bimo/` ialah salinan JANAAN untuk Claude desktop app dan ChatGPT / Codex; jangan sunting tangan, dan jangan lupa commit hasilnya bersama perubahan skill.

## 🤖 Ejen MiniMax Code (Callable Agents)

Setiap kemahiran di atas kini **juga** wujud sebagai ejen MiniMax Code yang boleh dipanggil terus. Ejen menyimpan arahan penuhnya dalam fail `agent.md` masing-masing, dan **WAJIB membaca `SKILL.md` yang sepadan sebagai tindakan pertama** — jadi kemahiran dan ejen sentiasa selaras (kemahiran tetap boleh dimuat sebagai skill).

| Urutan | Skill | Nama Ejen (untuk panggil) | Display Name | Workspace |
| :---: | :--- | :--- | :--- | :--- |
| Meta | `bz-bimo-manage-agent` | `bz-manage-agent` | BZ Bimo Manage Agent | `<folder-root>` |
| 001 | `bz-bimo-001-start` | `bz-001-start` | BZ Bimo 001 Start | `<folder-root>` |
| 002 | `bz-bimo-002-analysis` | `bz-002-analysis` | BZ Bimo 002 Analysis | `<folder-root>` |
| 003 | `bz-bimo-003-dispatch` | `bz-003-dispatch` | BZ Bimo 003 Dispatcher | `<folder-root>` |
| 004a | `bz-bimo-004-cf` | `bz-004-cf` | BZ Bimo 004 Cloudflare Builder | `<folder-root>` |
| 004b | `bz-bimo-004-fb` | `bz-004-fb` | BZ Bimo 004 Firebase Builder | `<folder-root>` |
| 004c | `bz-bimo-004-gas` | `bz-004-gas` | BZ Bimo 004 GAS Builder | `<folder-root>` |
| 004d | `bz-bimo-004-post` | `bz-004-post` | BZ Bimo 004 Postgres Builder | `<folder-root>` |
| 005 | `bz-bimo-005-audit` | `bz-005-audit` | BZ Bimo 005 Audit | `<folder-root>` |
| 006 | `bz-bimo-006-deploy` | `bz-006-deploy` | BZ Bimo 006 Deploy | `<folder-root>` |
| Evolusi | `bz-bimo-addmodule` | `bz-addmodule` | BZ Bimo Add Module | `<folder-root>` |
| Helper | `bz-bimo-chipasia` | `bz-chipasia` | BZ Bimo CHIP Asia | `<folder-root>` |
| Sokongan | `bz-bimo-continue` | `bz-continue` | BZ Bimo Continue | `<folder-root>` |
| Helper | `bz-connect-fb` | `bz-connect-fb` | BZ Connect Firebase | `<folder-root>` |
| Helper | `bz-postgres-switcher` | `bz-switcher` | BZ Postgres Switcher | `<folder-root>` |
| Sokongan | `bz-bimo-updater` | `bz-updater` | BZ Bimo Updater | `<folder-root>` |
| Sokongan | `bz-bimo-ask` | `bz-ask` | BZ Bimo Ask | `<folder-root>` |
| Fasa 3 | `bz-bimo-documenter` | `bz-documenter` | BZ Bimo Documenter | `<folder-root>` |

**Cara guna:**
* Taip `@bz-002-analysis` (atau nama lain) dalam chat MiniMax Code untuk buka sesi ejen tersebut terus.
* Minta Mavis dispatch: "pakai ejen `bz-004-post` untuk bina projek X" — Mavis akan hantar tugasan kepada ejen itu.
* Ejen Step 2 sentiasa baca `outputPRD/[nama-projek]/AppFeatures.md` + `Branding.md` dahulu (**Jangan Tanya Semula**), dan jana fail terus ke `outputPRD/[nama-projek]/`.
* `bz-addmodule` berbeza: ia bekerja pada projek **yang sudah siap** - ia mengaji semula PRD, flow, `app/`, DB dan lapisan dulu, tanya soalan dengan cadangan, dan **menolak** sebarang permintaan yang keluar dari skop asal (contoh: tukar hos atau tukar enjin pangkalan data).

**Nota:** arahan ejen (`agent.md`) mengandungi **Piawaian Emas 4**, protokol serahan fail dua bentuk, standard Mobile-First, dan peraturan `ask_user` berstruktur. Jika `SKILL.md` diubah, semak semula `agent.md` ejen berkenaan supaya kedua-duanya tidak terapung.

---

## 🚚 Pindah ke Folder Baru

Suite ini **tidak terikat pada satu lokasi**. Untuk mula guna dalam folder projek baharu, **hanya satu folder perlu di-copy**:

| Item | Wajib? | Keterangan |
| :--- | :--- | :--- |
| `skills/` | **YA** | Satu-satunya item wajib. Mengandungi 18 skill + `docs/` (termasuk `docs/agentbimo.md`) + `agents/` (template ejen) + skrip sync. |
| `skills/agents/` | **YA** | Template `agent.md` untuk 18 ejen MiniMax Code - **sumber kebenaran** ejen. Sync script pasang ke `~/.minimax/agents/bz-*/agent.md` secara automatik. |
| `~/.minimax/bz-bimo-root.txt` | Auto | Fail penunjuk yang mengisytiharkan folder root suite. Dihasilkan automatik oleh `sync-to-all-ai.ps1` - tak perlu copy, dijana semula bila sync dijalankan. |
| `outputPRD/` | Tidak | Boilerplate. Skill akan bina semula bila projek pertama bermula. |
| `.eval-verdicts/` | Tidak | Rekod verdict audit lama. Berguna sebagai sejarah, bukan untuk fungsi. |
| `.eval-scratch/` | Tidak | Scratch kerja sementara (semua skrip penyingkiran, jejak rename). Tak perlu dibawa. |
| `package-lock.json` | Tidak | TERSISA (vestigial) — `packages: {}`, tiada dependency. Buang sahaja. |

### Checklist selepas pindah

1. **Copy `skills/` sahaja** ke folder baharu.
2. **Jalankan sync** dari folder baharu supaya skill terkemas di 5 platform AI:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\skills\sync-to-all-ai.ps1
   ```
3. **Ejen global** (18 fail `agent.md`) - **sudah portable, jangan edit manual**:
   - **Sumber kebenaran: `skills/agents/<nama-ejen>/agent.md`** (ikut dalam folder yang di-copy).
   - Setiap `agent.md` guna blok `## PATH RESOLUTION` - `SKILL_DIR` / `SKILLS_ROOT` / `ROOT` / `OUTPUT` di-resolve dari folder kerja sesi, bukan path hardcode.
   - `sync-to-all-ai.ps1` patch automatik 3 benda: (a) fail penunjuk `~/.minimax/bz-bimo-root.txt`, (b) baris `defaultWorkspaceDir` dalam template, (c) salin template ke `~/.minimax/agents/<nama-ejen>/agent.md`.
   - Kesimpulan: **jalankan sync dari folder baharu -> skill + ejen ikut sekali**.
4. **Buka sesi MCode BARU** — senarai skill di-cache per sesi.
5. **Semak** dengan `lint-skill.js` (18/18) dan jalankan ujian: `node skills/bz-bimo-005-audit/tests/run-tests.mjs` (14/14, perlu `npm install` untuk pglite), `node skills/bz-bimo-006-deploy/tests/run-tests.mjs` (15/15), `node skills/bz-bimo-documenter/tests/run-guide-tests.mjs` (12/12).

> **Nota:** `skills/README.md` dan `skills/docs/` **tidak** disalin ke platform global — skrip sync hanya menyalin 16 folder skill. Ia tetap perlu ikut di-copy sebagai dokumentasi rujukan.
