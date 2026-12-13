---
name: bz-bimo-005-audit
description: >-
  Gunakan kemahiran ini apabila pembina perlu menyemak projek web yang sudah dibina sebelum serah kepada pelajar, client atau publisher - audit kelengkapan 5 output wajib, kesahihan SQL, kod bocor placeholder/aksara rosak, rahsia yang tidak patut bocor dalam workspace, dan status build sebenar. Skill ini menghasilkan audit-report.md + audit-report.json dengan status LULUS, GAGAL, AMARAN dan DILEWATI.
  Picu: "guna bz-bimo-005-audit", "audit projek", "semak output siap", "check ada bug tersembunyi", "audit-report".
  Jangan guna untuk publish aplikasi (itu bz-bimo-006-deploy), dan jangan ia menggantikan build - audit hanya melaporkan status.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Audit — Penjaga Kualiti Output Projek

Audit automatik untuk mana-mana projek dalam `outputPRD/[nama-projek]/`. Tujuannya satu sahaja: **tangkap masalah yang agent claim sudah selesai, sebelum pengguna jumpa sendiri.**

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


## 🔧 Cara Guna

### Langkah 1 — Jalankan skrip audit (WAJIB)

```powershell
node skills/bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/[nama-projek]
```

Skrip akan wrote dua fail dalam folder projek:

- `audit-report.md` — report untuk manusia.
- `audit-report.json` — report untuk mesin / session seterusnya.

Tambah `--no-build` kalau tak mahu jalankan `npm run build` (lebih cepat, tapi kehilangan check paling penting).

### Langkah 2 — Baca report, ikut status

| Status | Maksud | Tindakan |
| :--- | :--- | :--- |
| **LULUS** | Semakan tiada jumpa masalah | Teruskan |
| **GAGAL** | Masalah sebenar ada | **WAJIB** baiki atau report kepada pengguna |
| **AMARAN** | Risiko / ketidaklengkapan | Report; tanya pengguna jika perlu keputusan |
| **DILEWATI** | Semakan tak boleh dijalankan (contoh `node_modules` belum ada) | Cuba pasang dependency dahulu, atau accept |

Rujuk `references/checklist.md` untuk senarai penuh semakan dan apa yang setiap satu tangkap.

**Pengesahan sintaks PostgreSQL (sangat disyorkan):** semakan `pg-schema-syntax` guna enjin PostgreSQL sebenar melalui **PGlite** (Postgres dalam WASM - offline, tiada server, tiada Docker). Tanpa PGlite, semakan tu berstatus **DILEWATI** - audit tak akan pretend skema dah disahkan.

```powershell
npm install --prefix skills/bz-bimo-005-audit
```

Dependency tu **optional**. Audit tetap jalan tanpa dia - cuma semakan sintaks PostgreSQL jadi DILEWATI. Skrip `sync-to-*.ps1` sudah tidak salin `node_modules` ke platform lain.

### Langkah 1b - Ujian regression skrip audit (untuk pembangun skill)

```powershell
node skills/bz-bimo-005-audit/tests/run-tests.mjs
```

10 fixture, setiap satu projek penuh yang dijana atas demand ke folder sementara. Setiap fixture dibandingkan dengan status check yang dijangka (`outputs`, `sql`, `pg-schema-syntax`, `db-config`, `unauth-demo-route`). Keluar code 0 = semua lulus. Jalankan selepas ubah skrip audit.

### Langkah 2b — Baca Kod (WAJIB: skrip hanya lantai, bukan siling)

Skrip audit hanya tangkap apa yang boleh dikesan secara mekanikal. Eval sebenar (17 Nov 2026) menunjukkan **baseline tanpa skill jumpa 8 isu** yang skrip tak jumpa - dua daripadanya tahap TINGGI. Jadi selepas skrip, **wajib baca fail kod utama** (contoh `app/worker/index.js`, `app/src/lib/api.js`) dan semak sendiri:

1. **Guard pengesahan setiap route mutasi.** Route yang tulis data (POST, PUT, DELETE) mesti ada semakan sesi sebelum berfungsi. Cari `requireOwner`, `requireAuth`, `verifyToken`, atau session check. Route `/api/seed` atau `/api/demo` yang **cipta akaun tanpa guard sesi atau bootstrap guard (`COUNT(*) === 0` apabila jadual pengguna masih kosong)** = GAGAL.
2. **Fallback secret.** Cari `env.X || 'literal'` atau `process.env.X || "literal"`. Kalau env tak di-set, session boleh dipalsukan.
3. **Credential dalam kod.** Password atau token yang ditulis terus dalam fail kod.
4. **Error ditelan.** `catch` yang senyap, atau `catch` yang hanya `console.log`, yang menyebabkan UI mati tanpa sebab.
5. **Konsistensi harga.** Bandingkan anggaran frontend dengan harga server (quote). Kalau frontend guna harga base tapi server tambah surcharge, angka tak sama.
6. **Route yang pulangkan data sensitif.** Response yang pulangkan password, token, atau hash.

Tulis apa yang kamu jumpa dalam report - bukan hanya status skrip.

### Langkah 3 — Baiki apa yang selamat, tanya yang berkod

**Boleh dibaiki terus (text-level, tiada risiko logik):**
- Aksara rosak (mojibake) dalam fail teks.
- Code fence tidak genap dalam markdown.
- Placeholder bocor (`[Nama Syarikat]`, `PLACEHOLDER`, `example.com`, `TODO`).

**MUSTAHIL dibaiki tanpa keputusan pengguna (stop & tanya):**
- SQL tidak sah atau skema salah.
- Endpoint hilang, route tidak padan, logik perniagaan salah.
- Rahsia yang bocor ke dalam fail yang akan diedarkan.
- Output wajib yang tiada altogether.

Guna `ask_user` dengan satu soalan per isu, letak cadangan pembaikan di posisi pertama.

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

### Langkah 4 — Serah keputusan kepada pengguna

Report `audit-report.md` sebagai fail (pautan `file:///` **dan** blok `<deliver-assets>`; *kalau host tidak menyokong `<deliver-assets>`, pautan Markdown sahaja sudah memadai*), dan ringkaskan dalam perbualan:

- Berapa fail diperiksa, berapa check dijalankan.
- Senarai **GAGAL** dengan fail + baris.
- Apa yang sudah dibaiki, apa yang masih tinggal.

---

## 🚨 Semakan Khas Yang Skip Cuma Build

`npm run build` hanya menyemak bundle frontend. Ia **tidak** catch:

- SQL salah sintaks (contoh: `syntax error at or near "OR"` yang build tidak kesan).
- Placeholder `Â§` dalam dokumen.
- Aksara CJK/rosak dalam fail `.md`.
- Rahsia (`.dev.vars`) yang tinggal dalam workspace.
- Output wajib yang hilang.
- Config DB bercampur — `wrangler.local.jsonc` (dev) ada binding `hyperdrive`, atau connection string dengan password tertinggal dalam fail `wrangler*.jsonc`.
- Skema PostgreSQL salah sintaks (`CREATE POLICY ... for selec`, jenis hilang, FK salah) — enjin SQLite **tak boleh** tangkap, PGlite boleh.

Sebab tu audit **wajib** baca fail dokumen + SQL, bukan cuma jalankan build.

---

## 📁 Rujukan

| Fail | Kandungan |
| :--- | :--- |
| `references/checklist.md` | Semua semakan, ID, apa yang setiap satu tangkap, cara baiki |
| `references/report-format.md` | Format `audit-report.md` dan `audit-report.json` |
| `scripts/audit-project.mjs` | Skrip runner (Node, tiada dependency wajib) |
| `tests/run-tests.mjs` + `tests/fixtures.mjs` | Ujian regression - 10 fixture dijana atas demand |
| `package.json` | Dependency optional (`@electric-sql/pglite`) untuk pengesahan sintaks PostgreSQL |

---

## 🪟 Nota Platform Windows (win32)

- Semua command skill ini ialah PowerShell - jangan tukar ke syntax bash (`cp`, `cat`, `grep`, `/tmp/` tidak wujud di sini).
- Prasyarat: Node.js v18+ (`node --version`). Audit guna `node`, bukan `python3`.
- `npm run build` di dalam `app/` boleh ambil beberapa minit pada kali pertama - tunggu, jangan ulang.
