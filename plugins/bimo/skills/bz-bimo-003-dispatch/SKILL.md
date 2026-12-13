---
name: bz-bimo-003-dispatch
description: >-
  Gunakan kemahiran ini selepas bz-bimo-002-analysis dan sebelum builder Step 2 - menetapkan Stack-Choice untuk projek. Pengguna memilih hos (Cloudflare Workers, Cloudflare Pages, Vercel, Netlify, Google Apps Script, Firebase Hosting) dan pangkalan data (D1, PostgreSQL, Firestore, Google Sheets) sebagai dua pilihan berasingan, skill ini memetakan ke builder yang betul (bz-bimo-004-cf, bz-bimo-004-post, bz-bimo-004-fb, bz-bimo-004-gas), menyemak prasyarat deployment, dan menulis Stack-Choice.md sebelum sebarang kod ditulis.
  Picu: "guna bz-bimo-003-dispatch", "pilih hosting dan database", "D1 atau PostgreSQL", "Cloudflare Pages atau Workers", "tentukan stack projek".
  Jangan guna kalau AppFeatures.md belum ada (dahulu bz-bimo-002-analysis), dan jangan ia menulis kod - dispatch hanya menetapkan Stack-Choice.md.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Dispatch - Penetapan Hos, Pangkalan Data & Stack

Dispatcher duduk **antara Step 1 dan Step 2**. Satu sahaja tugas dia: **suruh pengguna pilih hos dan pangkalan data, kemudian halakan ke builder yang tepat.** Tiada kod ditulis di sini.

---


## ⚖️ Prinsip

1. **Pengguna yang pilih.** Jangan auto-pilih stack tanpa pengesahan. Cadangan boleh diberi (dengan tanda **`⭐ [RECOMMENDED]`**), namun keputusan tetap milik pengguna *(balasan pengguna `Proceed with recommendation` dikira sebagai pengesahan rasmi untuk pilihan **`⭐ [RECOMMENDED]`**)*.
2. **Hos dan DB di tanya berasingan** - dua soalan, bukan satu. Hosting dan pangkalan data bebas antara satu sama lain; gabungan Cloudflare + D1 berbeza dari Cloudflare + PostgreSQL.
3. **Jangan tanya semula** apa yang pengguna dah jawab dalam perbualan atau dalam `Stack-Choice.md` yang lama.
4. **Dispatcher tak menulis kod.** Dia tulis `Stack-Choice.md` sahaja, kemudian serah.
5. **Boleh bukti.** Nyatakan apa yang sudah disahkan (dengan bukti) dan apa belum - builder isi modul ikut status tu.
6. **Ikatan pangkalan data ikut keputusan pengguna.** Mode binding (`hyperdrive` / `direct`) ditulis dalam `Stack-Choice.md` supaya builder tak perlu meneka dan tak terikat pada satu cara sambungan.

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

## 🔧 Aliran Kerja

### Langkah 1 - Baca Konteks

- Baca `outputPRD/[nama-projek]/AppFeatures.md` (kalau ada) dan `Branding.md`.
- Ada `Stack-Choice.md` lama? Baca, tanya pengguna: kekal atau tukar.
- Tentukan nama projek slug untuk folder output.

### Langkah 2 - Tanya Hos (soalan pertama)

Paparkan soalan dengan heading besar **`## ❓ SOALAN 1: Di mana aplikasi ini akan dihoskan?`** mengikut **Protokol Soalan Mesra Pengguna**, sertakan pilihan bernombor dari `references/hosting-options.md` dengan cadangan utama di **posisi pertama** bertanda **`⭐ [RECOMMENDED]`** serta nota pintasan **`Proceed with recommendation`**. Jika host menyokong `ask_user`, guna juga widget berstruktur (`recommended: true` pada pilihan pertama — **jangan** tulis perkataan "(Recommended)" dalam label widget MiniMax Code).

Kalau `ask_user` tak boleh dipanggil (contoh dalam subagent atau CLI), tanya dalam chat mengikut format besar di atas dan **tunggu** jawapan pengguna sebelum tulis `Stack-Choice.md`. Jangan pilih sendiri — hos dan pangkalan data adalah keputusan pengguna, bukan agent *(kecuali pengguna membalas **`Proceed with recommendation`** / **`ikut recommendation`**, maka sahkan pilihan **`⭐ [RECOMMENDED]`** dan terus sambung)*.

### Langkah 3 - Tanya Pangkalan Data (soalan kedua)

Soalan kedua, selepas pengguna jawab hos *(atau sahkan `Proceed with recommendation` untuk hos)*. Paparkan dengan heading besar **`## ❓ SOALAN 2: Pangkalan data mana yang anda mahu guna?`** bersama pilihan bernombor, cadangan terbaik di posisi pertama bertanda **`⭐ [RECOMMENDED]`** berdasarkan keperluan dalam `AppFeatures.md` (contoh: data relasi kuat & laporan kompleks -> PostgreSQL; data ringkas & KMS -> D1), serta nota pintasan **`Proceed with recommendation`**.

Kalau `ask_user` tak tersedia, tanya dalam chat mengikut format besar di atas dan tunggu jawapan sebelum tulis `Stack-Choice.md` - jangan gabungkan dua soalan jadi satu, jangan tukar terus ke soalan yang lain.

### Langkah 3B - Tanya Mod Binding DB (hanya bila pangkalan data = PostgreSQL)

Hos dan DB dah ditetapkan. Sekarang tanya **satu soalan sahaja** — hanya relevan bila DB ialah PostgreSQL dan hos ialah Cloudflare Workers/Pages — dengan heading besar **`## ❓ SOALAN 3: Perlukan modul penukar DB (DB Switcher) pada masa depan?`** dan nota pintasan **`Proceed with recommendation`**:

> Adakah sistem ini perlu **modul DB switcher** pada masa depan (tukar antara PostgreSQL tempatan dan PostgreSQL awan dari panel admin)?

Guna `ask_user` + paparan chat **`⭐ [RECOMMENDED]`** dengan dua pilihan:

| Pilihan | Label untuk soalan | `dbBinding` | `dbSwitcherNeeded` | Sebab |
| :--- | :--- | :--- | :--- | :--- |
| Tidak | Tiada switcher, Hyperdrive cukup | `hyperdrive` | `false` | Hyperdrive paling cepat, connection pooling di edge, tak perlu ubah Worker |
| Ya | Perlu switcher local dan cloud | `direct` | `true` | Binding Hyperdrive diikat **statik** pada satu DB semasa deploy. Kalau admin tukar sasaran DB runtime, Worker tak boleh ikut — dia terus sambung DB lama |

Letakkan pilihan `hyperdrive` di **posisi pertama** dengan tanda **`⭐ [RECOMMENDED]`** dalam chat (dan `recommended: true` pada widget) — majoriti sistem dapat laluan paling mudah. **Jangan** tulis perkataan (Recommended) dalam label widget MiniMax Code.

Kalau pengguna tak pasti, tanya soalan susulan: *"Switcher ni untuk dev sahaja, atau production juga perlu tukar DB?"* — jawapan *dev sahaja* tetap `hyperdrive`; jawapan *production* → `direct`.

**Kalau pangkalan data bukan PostgreSQL** (D1 / Firestore / Sheets), **jangan tanya** soalan ni. Tulis `dbBinding: n/a` dan `dbSwitcherNeeded: false` terus. Jangan ganggu pengguna dengan soalan yang tak relevan.

### Langkah 4 - Baca Modul Dispatcher Yang Relevan

Satu modul hos + satu modul DB. Jangan campur modul lain - itu sebab modul CF dan modul D1 dipecahkan berasingan.

| Pilihan pengguna | Modul yang mesti dibaca |
| :--- | :--- |
| Cloudflare (mana-mana) | `references/dispatch-cf.md` |
| D1 | `references/dispatch-d1.md` |
| PostgreSQL | `references/dispatch-postgres.md` |
| Firestore | `references/dispatch-firebase.md` |
| Google Sheets | `references/dispatch-sheets.md` |
| Vercel / Netlify | `references/hosting-options.md` sahaja (tiada builder - guna `bz-bimo-004-post` atau `bz-bimo-004-cf` sebagai frontend sahaja) |

### Langkah 5 - Tulis `Stack-Choice.md`

Sebelum tulis, sahkan skim bila modul DB ada - supaya builder tak terima skema yang tak jalan:

- PostgreSQL: sambung ke DB sementara, cipta 1-2 jadual contoh, sahkan `create` + `select` berfungsi.
- D1: `npx wrangler d1 execute <db> --local --file=<skim>` dan semak output tiada ralat.
- Kalau tak ada DB boleh capai sekarang, tandakan status sebagai "belum disahkan" dalam `Stack-Choice.md` - jangan tulis "sah" tanpa bukti.

Ini cadangan praktikal, bukan syarat mutlak - tanpa akses DB, tulis status jujur dan teruskan.

Isi medan `Mode binding DB` dan `Perlu DB switcher` daripada keputusan Langkah 3B. Kalau pangkalan data bukan PostgreSQL, tulis `n/a` dan `false`. Jangan biarkan medan kosong — builder bergantung pada nilai ni untuk menentukan kandungan `wrangler.jsonc`.

Simpan di `outputPRD/[nama-projek]/Stack-Choice.md`. Template:

```markdown
# Stack-Choice - [nama-projek]

- Tarikh: [tarikh]
- Hos: [pilihan pengguna]
- Pangkalan data: [pilihan pengguna]
- Mode binding DB: [hyperdrive / direct / n/a]
- Perlu DB switcher: [true / false]
- Auth: [rahsia sendiri / Firebase Auth / Google Account]
- Storan fail: [R2 / Firebase Storage / Google Drive / tiada]
- Payment: [CHIP Collect / manual / tiada]
- Builder: [nama skill]

## Mapping ke builder

| Komponen | Skill | Rujukan |
| :--- | :--- | :--- |
| Bina aplikasi | bz-bimo-004-cf | resources/... |

## Prasyarat yang perlu diberi pengguna

- [ ] Akaun Cloudflare aktif
- [ ] npx wrangler sedia (free tier mencukupi untuk PKS)
- [ ] Secret: JWT_SECRET

## Arahan deploy (rujukan ringkas)

[Ringkasan urutan command - detail penuh ada dalam bz-bimo-006-deploy]

## Laluan pindah keluar

- Hos: [alternatif + berapa lama kena tukar]
- Pangkalan data: [alternatif + apa yang perlu disimpan]
- Auth: [alternatif + apa yang perlu disimpan]
- Storan fail: [alternatif + apa yang perlu disimpan]
- Bayaran: [alternatif + apa yang perlu disimpan]

## Corak keselamatan data

- [contoh: role DB bukan-owner, RLS ikut session GUC, cookie httpOnly]
- [contoh: rahsia guna `wrangler secret put`, tiada fallback rahsia dalam kod]
- [contoh: medan kritikal dilindungi server-side, ada audit trail]

## Nota & keputusan

- [Nota daripada pengguna]
```

Isi seksyen `## Laluan pindah keluar` dan `## Corak keselamatan data` dari `references/exit-paths.md` - 1-2 baris setiap lapisan, jangan tulis dokumen panjang.

Gunakan ayat Bahasa Melayu biasa, bukan Bahasa Melayu rasmi dalam dokumen ini.

### Langkah 6 - Semak Prasyarat

- Hos Cloudflare: jalankan pra-flight wrangler sebelum berangkai builder -`node skills/bz-bimo-006-deploy/scripts/wrangler-preflight.mjs`. Kalau belum login, maklumkan pengguna; deploy akan uruskan login nanti.
- Hos lain: senaraikan apa yang pengguna perlu sediakan (akaun, domain, kredensial).

### Langkah 7 - Serah kepada Builder

- Baca `SKILL.md` builder yang dipetakan.
- Sambung dalam perbualan yang sama - **jangan** suruh pengguna panggil skill builder secara manual.
- Sumber kebenaran: `AppFeatures.md` + `Branding.md` + `Stack-Choice.md`.

### Langkah 8 - Serah Fail `Stack-Choice.md`

> [!IMPORTANT]
> **Sebaik sahaja `Stack-Choice.md` selesai ditulis**, agent **WAJIB** menyerahkan fail itu kepada pengguna dalam **DUA bentuk**: **(a)** pautan boleh klik `file:///` supaya pengguna mudah klik, buka, dan baca terus tanpa perlu mencari di dalam folder; **(b)** blok `<deliver-assets>` dengan `<media src="/laluan/absolut/ke/fail" caption="..." />` supaya fail muncul sebagai lampiran sebenar dalam host yang menyokongnya. *(Kalau host tidak menyokong `<deliver-assets>`, bentuk (a) sahaja sudah memadai tanpa mencetak tag XML mentah).*

Dispatcher hanya menghasilkan **satu** fail - `Stack-Choice.md`. Kalau projek sudah ada fail lain (`AppFeatures.md`, `Branding.md`), boleh sertakan sekali dalam blok `<deliver-assets>` yang sama - satu `<media>` satu fail.

---

## 🗺️ Routing Table

| Hos | DB | Builder | Catatan |
| :--- | :--- | :--- | :--- |
| Cloudflare Workers (+ static assets) | D1 | `bz-bimo-004-cf` | Satu deploy, tanpa CORS, kos paling rendah |
| Cloudflare Workers (+ static assets) | PostgreSQL | `bz-bimo-004-post` | RLS session GUC; `dbBinding` = `hyperdrive` (default) atau `direct` (kalau perlu DB switcher) |
| Cloudflare Pages | Firestore | `bz-bimo-004-fb` | Pages untuk static, Firebase untuk data + auth |
| Google Apps Script | Google Sheets | `bz-bimo-004-gas` | Kos RM0, ada had kuota Sheets |
| Cloudflare Pages | PostgreSQL | `bz-bimo-004-post` | Frontend Pages, API Worker - ada nama domain sendiri |

**Bila Tiada Builder Padanan:** guna `bz-bimo-004-post` atau `bz-bimo-004-cf` dan tukar terus dalam `Stack-Choice.md` - jangan ciak builder baharu tanpa diminta.

---

## 📁 Rujukan

| Fail | Kandungan |
| :--- | :--- |
| `references/hosting-options.md` | Semua pilihan hos, bila sesuai, kos, builder mapping |
| `references/dispatch-cf.md` | Modul hos Cloudflare (Pages vs Workers, naming, prasyarat) |
| `references/dispatch-d1.md` | Modul DB D1 (SQLite, create, schema, seed, backup) |
| `references/dispatch-postgres.md` | Modul DB PostgreSQL (DATABASE_URL, role bukan-owner, RLS) |
| `references/dispatch-firebase.md` | Modul DB Firestore (rules, auth, storage, emulator) |
| `references/dispatch-sheets.md` | Modul DB Google Sheets (Apps Script, had kuota, setup) |
| `references/exit-paths.md` | Laluan pindah keluar setiap lapisan + corak keselamatan data untuk `Stack-Choice.md` |

---

## 🪟 Nota Platform Windows (win32)

- Semua command skill ini ialah PowerShell - jangan tukar ke syntax bash (`cp`, `cat`, `grep`, `/tmp/` tidak wujud di sini).
- Prasyarat: Node.js v18+ (`node --version`). Pra-flight Wrangler guna `node skills/bz-bimo-006-deploy/scripts/wrangler-preflight.mjs`.
