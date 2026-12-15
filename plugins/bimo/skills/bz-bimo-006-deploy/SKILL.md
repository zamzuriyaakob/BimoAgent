---
name: bz-bimo-006-deploy
description: >-
  Gunakan kemahiran ini selepas projek web siap dan audit lulus - menjalankan deploy produksi terus tanpa pengguna copy-paste command ke terminal. Skill ini semak prasyarat Node dan Wrangler, minta pengguna sahkan akaun Cloudflare yang betul (semak akaun semasa, tukar jika perlu; login melalui browser), sediakan D1 atau Hyperdrive, tetapkan secret, build, deploy, sahkan URL hidup, dan tulis deploy-report.md. Sesuai untuk Cloudflare Workers plus D1, Cloudflare Pages plus Firebase, Cloudflare Workers plus PostgreSQL, dan Google Apps Script.
  Picu: "guna bz-bimo-006-deploy", "deploy projek ini", "deploy ke Cloudflare", "publish aplikasi", "nak URL live".
  Jangan guna untuk projek yang belum diaudit (audit dulu dengan bz-bimo-005-audit), dan jangan guna untuk perancangan atau reka bentuk.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Deploy - Deploy Produksi Tanpa Copy-Paste

Skill ini mengautomasikan semua langkah yang pernah jadi "tugas manual" dalam `guide.md`. Pengguna tak perlu buka terminal dan copy-paste satu pun command.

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

## ⚖️ Prinsip

1. **Agent jalankan semua command.** Pengguna bagi requirement melalui perbualan sahaja.
2. **Akaun Cloudflare mesti disahkan, bukan diandaikan.** Login sedia ada pada PC mungkin akaun lain (contoh: login `aa@gmail.com` tapi projek mahu ke `bb@gmail.com`). Agent **mesti papar akaun semasa** (`wrangler whoami`) dan pengguna yang putuskan: guna akaun ini atau tukar. Agent **tidak pernah** `logout`/`login` tanpa persetujuan pengguna. Langkah manual pengguna hanya melengkapkan login di browser.
3. **Alat yang tiada dibantu pasang** - Node.js dan Wrangler. Agent terangkan, minta persetujuan, kemudian pasang (rujuk `references/account-switch.md`). Pilihan lalai: `npm install -g wrangler`.
4. **Deploy = websites awam.** Minta kelulusan pengguna **sebelum** deploy pertama, dengan butiran tepat (nama app, akaun, URL).
5. **Ikut apa yang dah dibina.** Baca `Stack-Choice.md`, `wrangler.toml` / `wrangler.jsonc`, `package.json`. Jangan hard-code nama database atau Worker.
6. **Idempotent.** Jangan cipta semula database yang sudah ada. Periksa dulu.

---

## 🔧 Aliran Kerja

### Langkah 0 - Pra-flight (WAJIB, kali pertama)

```powershell
node skills/bz-bimo-006-deploy/scripts/wrangler-preflight.mjs outputPRD/[nama-projek]/app --target-file outputPRD/[nama-projek]/deploy-target.json
```

*(Fail `deploy-target.json` belum wujud pada deploy pertama - tak mengapa, skrip akan abaikan.)*

Skrip laporkan: versi Node, versi Wrangler, status login, **emel + senarai akaun Cloudflare semasa**, akaun sasaran, dan `status` keseluruhan. Skrip ini **tidak pernah** login/logout sendiri.

| `status` | Tindakan |
| :--- | :--- |
| `NODE_MISSING` | Langkah 0A - bantu pasang Node, kemudian ulang pra-flight |
| `WRANGLER_MISSING` | Langkah 0A - bantu pasang Wrangler, kemudian ulang pra-flight |
| `LOGIN_REQUIRED` | Langkah 3 - login (browser) |
| `NEEDS_ACCOUNT_CHOICE` | Langkah 3 - papar akaun semasa dan tanya pengguna (tiada sasaran lagi, atau login ada banyak akaun) |
| `ACCOUNT_MISMATCH` | Langkah 3 - akaun semasa tak sama dengan sasaran projek; tanya pengguna |
| `READY` | Terus ke Langkah 1 |

Kalau `warnings` menyebut `CLOUDFLARE_API_TOKEN`, beritahu pengguna: token itu mengatasi login, jadi `wrangler logout` tak menukar akaun.

### Langkah 0A - Bantu Pasang Alat (hanya bila `NODE_MISSING` / `WRANGLER_MISSING`)

Guna **Protokol Soalan Mesra Pengguna**, tunggu persetujuan, kemudian jalankan. Butiran arahan dan alternatif ada dalam `references/account-switch.md` seksyen *Pasang Alat*.

1. **Node.js tiada:** tawar `winget install OpenJS.NodeJS.LTS`. Selepas siap, minta pengguna buka sesi terminal/AI baharu (PATH baharu), kemudian ulang pra-flight.
2. **Wrangler tiada:** pilihan #1 `⭐ [RECOMMENDED]` ialah `npm install -g wrangler`. Alternatif: `devDependency` projek, atau `npx` sahaja. Sahkan dengan `wrangler --version`.

### Langkah 1 - Baca Target

Baca `outputPRD/[nama-projek]/Stack-Choice.md`, `wrangler.toml` atau `wrangler.jsonc`, `package.json`, `.dev.vars.example`. Tentukan:

- Target: Cloudflare Workers / Pages / Apps Script.
- Nama Worker atau Pages project.
- Nama database (D1) atau URL Postgres.
- Secret yang perlu (`JWT_SECRET`, `DATABASE_URL`).

### Langkah 2 - Audit & Finalize Perubahan `SystemFlow` / `mp_XXX` Dulu (WAJIB Sebelum Deploy)

1. **Jalankan `bz-bimo-005-audit` pada projek:**
   ```powershell
   node skills/bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/[nama-projek]
   ```
   **Jangan deploy kalau ada status GAGAL.** Rujuk `references/deploy-cf-d1.md` untuk urutan penuh.

2. **Finalize Perubahan `SystemFlow` & Master Progress (`mp_XXX_<slug>.md`) SEBELUM Proceed Deploy (rujuk `bz-bimo-documenter` / `@bz-documenter`):**
   * Semak status versi projek:
     ```powershell
     node skills/bz-bimo-documenter/scripts/version-track.mjs status outputPRD/[nama-projek]
     ```
   * **Jika ada perubahan modul/UI (`activeMp` masih berstatus `IN_PROGRESS` atau belum dimuktamadkan):**
     * Pastikan fail aliran baharu **`SystemFlow_v<targetVersion>_<slug>.html`** sudah diwujudkan dan dikemas kini dengan semua perubahan akhir (memaparkan preview pembezaan visual *Asal* vs *Modul Baharu*, sementara `PRD.md` dan `SystemFlow.html` asal kekal tidak disentuh).
     * Jalankan arahan finalize **sebelum** meneruskan ke langkah build/deploy:
       ```powershell
       node skills/bz-bimo-documenter/scripts/version-track.mjs finalize outputPRD/[nama-projek]
       ```
     * Pastikan output `finalize` mengembalikan `"ok": true` (`flowFileExists: true`, `prdUntouched: true`, `origFlowUntouched: true`) dan fail `mp_XXX_<slug>.md` sudah bertukar kepada status `AUDITED_READY`.
   * **Jika ini deploy pertama projek asal (`v1.0.0`):**
     * Sahkan `SystemFlow.html` asal wujud dan selaras dengan kod akhir dalam `app/` serta `schema.sql`.

### Langkah 2A - Pastikan `DEPLOY-MANUAL.md` Wujud (Untuk Pengguna Yang Deploy Dari Terminal Luar)

Sebahagian pengguna deploy sendiri dari terminal, bukan dari chat. Jana (atau segarkan) fail arahan salin-tampal **sekarang**, tanpa menunggu pengguna minta:

```powershell
node skills/bz-bimo-documenter/scripts/version-track.mjs deploy-guide outputPRD/[nama-projek]
```

Serahkan `DEPLOY-MANUAL.md` (pautan `file:///` + `<deliver-assets>`) dan beritahu satu ayat: *"Kalau kau nak deploy sendiri dari terminal, ikut fail ini; kalau mahu aku yang deploy, teruskan di sini."* Selepas deploy sendiri oleh pengguna, jalankan `mark-deployed` (Langkah 8) dengan URL yang pengguna berikan.

### Langkah 3 - Pilih & Sahkan Akaun Cloudflare

Dijalankan bila `status` ialah `LOGIN_REQUIRED`, `NEEDS_ACCOUNT_CHOICE` atau `ACCOUNT_MISMATCH`. Aliran penuh (termasuk multi-akaun dan token env) ada dalam `references/account-switch.md`.

**A. Belum login (`LOGIN_REQUIRED`):**
1. Terangkan: *"Aku perlukan kau login Cloudflare - browser akan terbuka, login, dan aku sambung sendiri."*
2. Jalankan `wrangler login` melalui tool, tunggu siap, sahkan dengan `wrangler whoami`.
3. Papar emel hasil `whoami` kepada pengguna dan simpan ke `deploy-target.json` (langkah C).
4. Kalau pengguna tak boleh login (contoh mesin server), minta dia jalankan sendiri `wrangler login` dan beritahu bila siap.

**B. Sudah login (`NEEDS_ACCOUNT_CHOICE` / `ACCOUNT_MISMATCH`)** - **JANGAN terus guna akaun semasa.** Paparkan dalam heading besar `## ❓ AKAUN CLOUDFLARE: Deploy ke akaun mana?`:
- Akaun semasa: `<emel dari whoami>` (+ nama akaun / jumlah akaun).
- Akaun sasaran projek (kalau ada): `<emel>` - tanda **tak sama** jika `ACCOUNT_MISMATCH`.
- Pilihan: (1) guna akaun semasa; (2) tukar ke akaun lain. Letak pilihan yang paling sesuai di posisi pertama dengan `⭐ [RECOMMENDED]` (akaun sasaran sedia ada = kekalkan jika sudah padan; selain itu tanya).

Jika pengguna pilih **tukar akaun**:
1. `wrangler logout` (minta persetujuan dahulu).
2. `wrangler login` - browser terbuka; **ingatkan pengguna pilih akaun Cloudflare yang betul** (guna tetingkap incognito atau log keluar dari dashboard Cloudflare dahulu jika browser auto-login akaun lama).
3. `wrangler whoami` - **sahkan emel sudah berubah**. Kalau masih sama, ulang atau semak `references/account-switch.md` (mungkin `CLOUDFLARE_API_TOKEN` dalam env).

Jika login ada **banyak akaun Cloudflare**, tanya akaun mana, kemudian guna `CLOUDFLARE_ACCOUNT_ID=<id>` pada setiap arahan wrangler (PowerShell: `$env:CLOUDFLARE_ACCOUNT_ID = "<id>"`).

**C. Simpan keputusan** dalam `outputPRD/[nama-projek]/deploy-target.json` (hanya emel dan `accountId`, tiada token/rahsia):
```json
{ "email": "bb@gmail.com", "accountId": "<id pilihan>", "confirmedAt": "YYYY-MM-DD" }
```
Pada deploy seterusnya projek ini, pra-flight membandingkan login semasa dengan fail ini secara automatik.

**Jangan** ulang login kalau `whoami` sudah padan dengan sasaran.

### Langkah 4 - Sediakan Infrastruktur

Ikut rujukan mengikut target:

| Target | Rujukan |
| :--- | :--- |
| Cloudflare Workers + D1 | `references/deploy-cf-d1.md` |
| Cloudflare Pages + Firebase | `references/deploy-fb-pages.md` |
| Cloudflare Workers + PostgreSQL | `references/deploy-postgres.md` |
| Google Apps Script | `references/deploy-gas.md` |

Ringkas: cipta D1 (kalau belum), apply schema, set secret, cipta Hyperdrive (kalau Postgres).

### Langkah 4A - Sinkron Checklist `guide.md` (selepas setiap langkah yang agent siapkan)

`guide.md` (dijana `bz-bimo-004-*`) mempunyai checklist progress. Bila agent sendiri menyiapkan sesuatu yang ada dalam guide, tandakan supaya pengguna tak diminta buat dua kali:

```powershell
node skills/bz-bimo-documenter/scripts/guide-progress.mjs status outputPRD/[nama-projek]
node skills/bz-bimo-documenter/scripts/guide-progress.mjs tick outputPRD/[nama-projek] --key <kunci>
```

| Selepas agent berjaya... | Kunci |
| :--- | :--- |
| pasang alat dan sahkan akaun (Langkah 0 dan 3) | `tools-account` |
| `npm install` | `install` |
| cipta D1 | `db-create` |
| jalankan `schema.sql` ke D1 | `schema` |
| set secret (`JWT_SECRET` / `DATABASE_URL`) dan Hyperdrive | `secret` (cf) / `worker-config` (post) |
| deploy dan verify (Langkah 7) | `deploy` |

- Hanya tandakan selepas **bukti** (output command lulus atau Langkah 7 verify).
- Step yang agent **tak boleh** siapkan (contoh `authorized-domains` Firebase, `firebase-project`, `demo`): **minta pengguna sahkan** dengan Protokol Soalan Mesra Pengguna, dan tandakan hanya selepas pengguna mengesahkan. Untuk projek `004-fb`, Langkah 7 verify **belum lengkap** sebelum `authorized-domains` ditanda.
- Kalau `guide.md` format lama (skrip lapor "Tiada checklist"), langkau langkah ini dan beritahu pengguna sekali sahaja.

### Langkah 5 - Build

```powershell
cd outputPRD/[nama-projek]/app
npm install
npm run build
```

Kalau `npm install` gagal (network/registry), beritahu pengguna - jangan proceed ke deploy dengan build separuh.

### Langkah 6 - Deploy (Gate Kelulusan)

**Sebelum command deploy pertama**, paparkan pengesahan dalam heading besar **`## ❓ PENGESAHAN DEPLOY: Teruskan Terbitkan Aplikasi ke URL Awam?`** mengikut **Protokol Soalan Mesra Pengguna** (pilihan #1 `"Teruskan deploy ke URL awam"` bertanda **`⭐ [RECOMMENDED]`** dan `recommended: true` pada widget, berserta nota pintasan **`Proceed with recommendation`**). Guna `ask_user` dengan butiran tepat:

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

- Nama aplikasi yang akan jadi awam.
- Akaun Cloudflare yang digunakan (emel dari `wrangler whoami` **yang dijalankan semula sekarang**; mesti sama dengan `deploy-target.json`. Kalau berbeza, kembali ke Langkah 3 dan jangan deploy).
- URL yang akan dibina.
- Apa yang akan jadi awam (data seed demo, akaun demo, dan sebab).

Letakkan pilihan "teruskan deploy" di posisi pertama dengan **`⭐ [RECOMMENDED]`** (dan `recommended: true` pada widget). Publikasi adalah tindakan yang tidak boleh dibatalkan sepenuhnya - pengguna kena sedar *(jika pengguna membalas **`Proceed with recommendation`**, terus teruskan deploy)*.

### Langkah 7 - Sahkan (Verify)

Jangan terus lapor siap tanpa pengesahan selepas deploy. Sahkan sendiri:

- `npx wrangler deployments list` atau output deploy menunjukkan status success.
- `curl -I <url>` balas 200.
- Kalau ada endpoint health (`/api/health` atau `/api/ping`), semak balasannya.
- Semak `/api/seed` atau data demo: sahkan baris demo masuk (D1: `npx wrangler d1 execute <db> --remote --command "SELECT COUNT(*) FROM users"`).
- Buka URL dalam browser dan sahkan halaman bukan skrin kosong.
- **Projek Firebase (`004-fb`):** URL `*.pages.dev` mesti ada dalam *Firebase Console → Authentication → Settings → Authorized domains*, kalau tidak login produksi gagal. Agent tak boleh buat ini; minta pengguna sahkan (rujuk Langkah 4A).

### Langkah 8 - Tulis deploy-report.md & Wujudkan/Kemas Kini Master Progress (`mp_001` / `mark-deployed` via `bz-bimo-documenter`)

**WAJIB dijalankan pada SETIAP deploy (termasuk deploy pertama):**

```powershell
node skills/bz-bimo-documenter/scripts/version-track.mjs mark-deployed outputPRD/[nama-projek] --url <url-live> --pending "<senarai item pending atau amaran yang masih ada semasa deploy, jika ada>"
```

- **Pada Deploy Pertama (`v1.0.0`):** Skrip ini secara automatik mewujudkan **`version.json` (`v1.0.0`, `nextMpSeq: 2`)** dan fail **`mp_001_initial-deploy.md`** (`Status: DEPLOYED_LIVE`) yang merekodkan URL live, ringkasan audit, serta semua **pending items / amaran** yang masih berbaki semasa deploy dijalankan. Apabila `bz-bimo-addmodule` dipanggil kemudian, ia akan terus menyambung pada **`mp_002_<slug>.md`**.
- **Pada Deploy Selepas `bz-bimo-addmodule` (`v1.1.0`, `v1.1.1`, dst.):** Skrip ini mengemas kini fail `mp_002_<slug>.md` (atau `mp_XXX` terkini) kepada `DEPLOYED_LIVE` berserta URL live dan masa deploy.

Dalam `outputPRD/[nama-projek]/deploy-report.md`:

- Tarikh, commit/version kalau ada.
- URL live.
- Akaun Cloudflare yang digunakan.
- Resource yang dicipta (nama D1, database_id, Pages project, Hyperdrive).
- Secret yang ditetapkan (nama sahaja, nilai tidak pernah tulis).
- Hasil verify (status setiap semakan).
- Arahan rollback (nama Worker/Pages untuk rollback, cara export backup D1).

Serah report kepada pengguna (pautan `file:///` + blok `<deliver-assets>`; *kalau host tidak menyokong `<deliver-assets>`, pautan Markdown sahaja sudah memadai*).

---

## 📁 Rujukan

| Fail | Kandungan |
| :--- | :--- |
| `references/deploy-cf-d1.md` | Cloudflare Workers + D1: create, schema, secret, deploy, verify |
| `references/deploy-fb-pages.md` | Cloudflare Pages + Firebase: env, rules, build, deploy |
| `references/deploy-postgres.md` | Cloudflare Workers + PostgreSQL: Hyperdrive, secret, migrate |
| `references/deploy-gas.md` | Google Apps Script: deploy web app, set folder, share |
| `references/account-switch.md` | Semak/tukar akaun Cloudflare, multi-akaun, token env, pasang Node & Wrangler |
| `scripts/wrangler-preflight.mjs` | Semak Node, Wrangler, login, akaun semasa vs sasaran (`status`) |
| `tests/run-tests.mjs` | Ujian regresi logik pra-flight (tanpa login sebenar) |

---

## 🪟 Nota Platform Windows (win32)

- Semua command skill ini ialah PowerShell - jangan tukar ke syntax bash (`cp`, `cat`, `grep`, `/tmp/` tidak wujud di sini).
- Prasyarat: Node.js v18+ (`node --version`) dan akaun Cloudflare (semak dengan `wrangler whoami`).
- Selepas memasang Node/Wrangler, PATH baharu hanya dikenali dalam terminal/sesi baharu.
- `npx wrangler` (jika pilih tanpa pasang) perlu turun pakej kali pertama - tunggu sehingga siap.
- Secret dihantar melalui stdin PowerShell: `"nilai" | npx wrangler secret put NAMA_SECRET`.
