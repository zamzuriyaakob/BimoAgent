---
name: bz-postgres-switcher
description: >-
  Gunakan kemahiran ini untuk mengaudit sistem berasaskan PostgreSQL sedia ada dan mereka bentuk modul penukar pangkalan data (database switcher) yang membolehkan pentadbir (admin) memindahkan pangkalan data aktif antara PostgreSQL tempatan (local) dan penyedia awan (Neon, Supabase, AWS RDS, Railway, Azure, atau self-hosted), merangkumi spesifikasi borang admin, ujian sambungan pra-flight, prosedur pemindahan data (transfer), verifikasi, dan pelan rollback.
  Picu: "guna bz-postgres-switcher", "switch database", "tukar database", "pindahkan ke local/cloud", "scan setup postgres", "tambah DB switcher".
  Jangan guna untuk membina sistem baharu dari awal (gunakan bz-bimo-004-post), dan jangan guna untuk query SQL tunggal atau ubah suai skema biasa.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ Postgres Switcher — Audit & Modul Penukar Pangkalan Data (Local ⇄ Cloud)

Audit sistem berasaskan PostgreSQL sedia ada, kemudian reka bentuk modul switcher yang membolehkan pentadbir memindahkan pangkalan data langsung antara instance tempatan (*local*) dan penyedia awan (*cloud*) tanpa menulis semula aplikasi.

**Kemahiran ini melengkapkan sistem yang telah dibina.** Ia mengandaikan projek dihasilkan oleh `bz-bimo-004-post` (frontend React + Vite + Tailwind, lapisan API Cloudflare Worker, PostgreSQL biasa melalui `DATABASE_URL`, auth sendiri, dan RLS melalui session GUC). Jika projek menggunakan Supabase Auth/Storage atau D1, nyatakan dengan jelas — reka bentuk switcher di bawah tidak terpakai secara terus dan skema perlu ditukar terlebih dahulu.

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

---

## 📢 Protokol Soalan Mesra Pengguna (WAJIB Setiap Kali Bertanya)

Setiap kali perlu mengajukan sebarang soalan atau pengesahan kepada pengguna (sama ada dalam chat atau bersama tool `ask_user` / `ask_question` / `AskUserQuestion`):
1. **Saiz Font Besar & Jelas Dilihat:** Pisahkan blok soalan dengan garisan `---` dan tulis tajuk soalan menggunakan **heading Markdown besar (`## ❓ ...`)** — jangan sorok soalan dalam perenggan teks kecil supaya pengguna tidak perlu tercari-cari apa yang perlu dijawab.
2. **Sediakan Pilihan + Tanda `⭐ [RECOMMENDED]`:** Setiap soalan wajib menyertakan pilihan bernombor berserta penerangan ringkas yang mudah difahami (mesra bukan-teknikal). Letakkan pilihan terbaik di **posisi pertama** dengan tanda **`⭐ [RECOMMENDED]`** dan sebab ringkas mengapa ia disyorkan. *(Untuk tool berstruktur ikut host — rujuk `SKILLS_ROOT/README.md` seksyen Pemetaan Tool Host: guna `recommended: true` pada MiniMax Code, prefix `(Recommended)` pada Cursor/Antigravity, dan posisi pertama + penerangan pada Claude Code).*
3. **Pintasan Pantas `Proceed with recommendation`:** Wajib sertakan baris pintasan ini di bawah setiap blok soalan:
   > 💡 **Tak pasti atau malas nak fikir?** Balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus pilih semua opsyen bertanda **`⭐ [RECOMMENDED]`** dan sambung ke langkah seterusnya!
4. **Tindakan Apabila Pengguna Balas `Proceed with recommendation`:** Anggap ia sebagai **pengesahan rasmi pengguna** bagi semua pilihan bertanda **`⭐ [RECOMMENDED]`**, nyatakan ringkas pilihan yang dikunci (1–2 baris), dan **terus sambung** tanpa bertanya semula.

## Input yang perlu dikumpul

- **Laluan projek** — folder `outputPRD/[slug]/` bagi sistem yang hendak ditukar.
- **Arah pertukaran** — cloud ➔ local, local ➔ cloud, atau cloud ➔ cloud. Jika belum dinyatakan, jalankan audit dahulu supaya keadaan semasa menentukan pilihan yang munasabah, kemudian sahkan dengan pengguna.
- **Lokasi runtime** — adakah Worker telah di-deploy di Cloudflare edge, atau sedang berjalan secara tempatan melalui `wrangler dev`? Ini menentukan sama ada sasaran Postgres tempatan boleh dicapai atau tidak (rujuk `references/switcher-architecture.md`).
- **Identiti pentadbir** — peranan (*role*) mana yang dibenarkan menukar sasaran dan menjalankan pemindahan data.
- **Saiz data** — anggaran bilangan baris setiap jadual. Menentukan saiz *chunk* dan sama ada endpoint pemindahan dalam aplikasi sesuai digunakan.

Jika laluan projek belum diketahui, senaraikan folder di bawah `outputPRD/` dan tanya pengguna projek mana yang hendak disasarkan.

## Prosedur Pelaksanaan

### 1. Audit setup sedia ada

Matlamat: ketahui dengan tepat apa yang wujud sebelum mencadangkan perubahan. Membina switcher atas andaian yang salah tentang ikatan DB semasa memakan kos lebih besar daripada audit itu sendiri.

- Kesan lapisan akses DB: `app/worker/src/db.js` (`getSql`, `withTx`), `app/worker/wrangler.jsonc` (binding `hyperdrive`), `app/worker/.dev.vars.example`, dan `schema.sql`.
- Jalankan skrip audit terhadap sasaran semasa:

```powershell
cd <project>/app/worker
$env:DATABASE_URL='<connection string>'
node <skill>/scripts/db-target-audit.mjs
```

  Skrip ini melaporkan cap jari provider, versi pelayan, peranan semasa, senarai jadual beserta status RLS dan kiraan baris, serta sama ada peranan yang disambungkan adalah pemilik jadual (*table owner*).

- Baca `references/audit-existing-setup.md` untuk memahami maksud setiap penemuan dan perkara yang menyekat pertukaran.
- Bentangkan hasil audit sebagai jadual: sasaran semasa, provider, peranan, liputan RLS, kiraan baris, dan penghalang (*blockers*) khusus yang ditemui. Jangan langkau audit hanya kerana pengguna "mungkin sudah tahu" — isu *owner vs non-owner* dan liputan RLS boleh membatalkan keseluruhan reka bentuk secara senyap.

### 2. Reka bentuk modul switcher

Baca `references/switcher-architecture.md` dan hasilkan:

- **Target registry** — di mana senarai sasaran DB dan penunjuk aktif (*active pointer*) disimpan, serta bagaimana `getSql` menyelesaikan sasaran aktif bukannya membaca `env.DATABASE_URL` secara terus. Registry dan penunjuk aktif mesti berada **di luar pangkalan data yang sedang ditukar** (Worker KV atau D1 control DB) — registry yang disimpan di dalam pangkalan data yang ditukar akan gagal dicapai sebaik sahaja pertukaran berlaku.
- **Konfigurasi dev tempatan sedia ada** — semak sama ada `app/worker/wrangler.local.jsonc` sudah wujud tanpa binding `hyperdrive`. Fail ini diwujudkan oleh `bz-bimo-004-post` untuk semua projek PostgreSQL. Jika wujud, laluan tempatan sudah separuh siap dan switcher hanya perlu disambungkan kepadanya. Jika tiada, minta pengguna tambah fail itu dahulu — jangan sambung switcher ke laluan yang tak wujud.
- **Pengendalian rahsia (*Secret handling*)** — di mana rentetan sambungan (*connection strings*) disimpan, dan mengapa ia tidak boleh disimpan di dalam pangkalan data.
- **Diff pemfaktoran semula (*Refactor diff*)** — perubahan konkrit pada `db.js`, `wrangler.jsonc`, dan konfigurasi `.dev.vars` / secret.
- **Keputusan kebolehcapaian sasaran tempatan** — sama ada Postgres tempatan boleh dicapai daripada runtime, dan jika tidak, laluan mana antara tiga pilihan yang disokong patut digunakan.

### 3. Hasilkan spesifikasi borang admin

Baca `references/admin-form-spec.md` dan tentukan kedua-dua set medan — sasaran awan (*cloud*) dan sasaran tempatan (*local*) — sebagai medan borang konkrit dengan jenis, nilai lalai, validasi, dan panggilan backend yang dicetuskan. Sertakan tingkah laku butang **"Uji Sambungan" (*Test connection*)** dan maklumat yang wajib dilaporkan oleh respons.

### 4. Hasilkan pelan pemindahan data (*Transfer plan*)

Baca `references/transfer-and-verify.md` dan putuskan:

- **Automatik vs manual** — cadangkan satu beserta sebab (saiz data, toleransi *downtime*, sama ada sumber boleh dicapai dari Worker).
- **Gate pra-flight** — semakan yang mesti lulus pada sasaran kedua sebelum sebarang data dipindahkan: skema telah diterapkan, peranan bukan-pemilik (*non-owner role*) telah dicipta, dan RLS diaktifkan pada setiap jadual.
- **Susunan dan kaedah pemindahan** — susunan jadual selamat-FK (*topological sort*), *chunking*, pengendalian konflik, dan penetapan semula jujukan (*sequence reset*).
- **Verifikasi** — perbandingan kiraan baris setiap jadual yang membuktikan salinan berjaya, serta semakan bacaan semula selepas pertukaran.

Jalankan pemindahan menggunakan skrip bawaan apabila pelan diluluskan:

```powershell
$env:SOURCE_DATABASE_URL='<source>'
$env:TARGET_DATABASE_URL='<target>'
node <skill>/scripts/db-transfer.mjs
```

### 5. Urutan *Cutover*

Urutan sangat penting: **pindahkan dan sahkan dahulu, tukar penunjuk aktif paling akhir.** Menukar penunjuk sebelum salinan selesai akan menghalakan sistem langsung ke pangkalan data yang kosong atau separuh siap.

- Transfer ➔ sahkan kiraan baris ➔ tukar sasaran aktif ➔ semakan kesihatan (*health check*) ➔ sahkan operasi bacaan.
- Jika pertukaran perlu di-*rollback* selepas sistem menerima operasi tulis (*writes*) baharu, data baharu tersebut berada di sasaran baharu. Mengembalikan penunjuk semata-mata akan menghilangkan data tersebut; pemindahan terbalik (*reverse transfer*) diperlukan. Nyatakan perkara ini secara eksplisit setiap kali *rollback* ditawarkan.

## Output contract

Serahkan ke dalam folder projek `outputPRD/[slug]/`:

| Fail | Kandungan |
| :--- | :--- |
| `DBSwitcher-Audit.md` | Penemuan audit + jadual penghalang (*blockers*) |
| `DBSwitcher-Design.md` | Target registry, pengendalian rahsia, refactor `db.js`, keputusan kebolehcapaian |
| `DBSwitcher-AdminForm.md` | Spesifikasi medan cloud + local, validasi, kontrak ujian sambungan |
| `DBSwitcher-TransferPlan.md` | Keputusan auto/manual, gate pra-flight, susunan jadual, verifikasi, rollback |
| `app/worker/src/db-switcher.js` | Resolver yang diimplementasikan (hanya jika pengguna meminta kod) |
| `app/worker/src/routes/admin-db.js` | Endpoint switch + transfer (hanya jika pengguna meminta kod) |

Setiap fail diserahkan dalam dua bentuk — pautan Markdown `file:///...` dan blok `<deliver-assets>` dengan `<media src="..." />` *(kalau host tidak menyokong `<deliver-assets>`, pautan Markdown sahaja sudah memadai)*.

Apabila pengguna hanya meminta pelan, berhenti selepas `DBSwitcher-TransferPlan.md` dan jangan tulis kod.

## Pengendalian Ralat (*Failure handling*)

- **Skrip audit tidak dapat mencapai DB** — laporkan ralat tepat dan bentuk rentetan sambungan yang dicuba. Jangan teka provider daripada nama host; tekaan yang salah menghasilkan target registry yang salah.
- **Peranan yang disambungkan ialah pemilik jadual (*table owner*)** — pemilik memintas RLS, jadi dasar keselamatan tidak dikuatkuasakan. Tandakan sebagai penghalang (*blocker*): cipta peranan aplikasi bukan-pemilik pada kedua-dua belah sebelum mempercayai sebarang kawalan akses.
- **RLS tidak diaktifkan pada sesetengah jadual** — jadual tersebut terbuka kepada mana-mana peranan yang boleh menyambung. Senaraikan mengikut nama dan anggap sebagai penghalang utama.
- **Sasaran kedua tidak boleh dicapai** — Postgres tempatan (`127.0.0.1`) tidak kelihatan kepada Cloudflare Worker yang telah di-deploy di edge. Laporkan tiga laluan penyelesaian dan biarkan pengguna memilih; jangan "baiki" dengan melemahkan autentikasi.
- **Pemindahan gagal di pertengahan jalan** — skrip melaporkan jadual yang gagal dan kiraan baris. Menjalankan semula adalah selamat kerana operasi *insert* menggunakan pengendalian konflik (`on conflict do nothing`); jangan suruh pengguna membuang pangkalan data sasaran melainkan skema itu sendiri salah.
- **Pengguna mahu menukar tanpa pemindahan data** — dibenarkan untuk sasaran kedua yang benar-benar kosong, tetapi maklumkan bahawa sebarang rekod pada sasaran semasa tidak akan dibawa bersama.

## Windows (win32) platform notes

- Jalankan skrip daripada folder worker projek supaya pakej `postgres` dapat dicari daripada `node_modules` projek: `cd <project>/app/worker` kemudian `node <skill>/scripts/db-target-audit.mjs`.
- Tetapkan rentetan sambungan sebagai pembolehubah persekitaran PowerShell: `$env:DATABASE_URL='postgresql://...'`.
- Skrip ditulis dalam Node.js ESM biasa tanpa langkah binaan. Ia memerlukan pakej `postgres` yang sedia diisytiharkan dalam `app/worker/package.json` oleh `bz-bimo-004-post`. Jika belum dipasang, jalankan `npm install` di dalam `app/worker` terlebih dahulu.
- Postgres tempatan pada Windows lazimnya boleh dicapai pada `127.0.0.1:5432` daripada `wrangler dev`; Worker yang telah di-deploy di Cloudflare edge tidak dapat mencapainya secara terus.
