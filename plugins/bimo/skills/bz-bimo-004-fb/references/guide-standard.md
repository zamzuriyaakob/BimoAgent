# Piawaian `guide.md` (BZ-Bimo) — WAJIB diikut

Fail `outputPRD/[slug]/guide.md` ialah panduan **kerja manual** untuk pengguna bukan-IT. Ia mesti: (1) ada **command siap copy-paste** untuk setiap kerja terminal, (2) **berlabel dan berurutan** supaya pengguna tak keliru, (3) ada **checklist** yang boleh ditanda.

> Fail ini sama (bahagian 1–7) dalam semua builder `bz-bimo-004-*`. Hanya bahagian 8 (langkah stack) yang berbeza. Jangan ubah satu salinan sahaja.

---

## 1. Struktur Fail (urutan tetap)

````markdown
# 📖 Panduan Setup: [nama-projek]

> Ikut step ikut urutan. ⌨️ **TERMINAL** = tampal dalam PowerShell. 🖱️ **BROWSER** = buat di laman web.

## 📍 Peta Perjalanan
Step 1 ⌨️ ➔ Step 2 ⌨️ ➔ Step 3 🖱️ ➔ ...  (satu baris, label setiap step)

## ✅ Checklist Progress
<!-- bz-guide-checklist:start -->
- [ ] **Step 1** ⌨️ [Tajuk ringkas] <!-- key: [kunci] -->
- [ ] **Step 2** 🖱️ [Tajuk ringkas] <!-- key: [kunci] -->
<!-- bz-guide-checklist:end -->

> **Dah siap?** Beritahu AI, contoh: **"step 1 dan 2 dah siap"**. AI tandakan `[x]` dan bawa kau ke step seterusnya.
> Boleh juga tanda sendiri: tukar `- [ ]` kepada `- [x]` dalam fail ini.
> **Tersesat?** Tanya AI: **"mana progress aku?"**

## 🧰 Sebelum Mula
(Buka PowerShell. Satu baris tentang apa yang perlu ada. Command semak `node --version` jika perlu.)

---

## Step 1 ⌨️ TERMINAL — [Tajuk]
**Perlu siap dulu:** — &nbsp;|&nbsp; **Anggaran masa:** 2 minit

[Satu dua ayat: apa dan kenapa.]

```powershell
cd "[ROOT]\outputPRD\[slug]\app"
[command]
```

**✔️ Siap bila:** [tanda yang boleh dilihat: output atau paparan tertentu]
**⚠️ Kalau gagal:** [punca paling biasa dan cara betulkan]

---
(ulang untuk setiap step)

## 🎉 Selepas Semua Siap
(Apa yang user boleh buat seterusnya: contohnya panggil `/bz-bimo-005-audit` kemudian `/bz-bimo-006-deploy`, dan URL/akaun demo.)
````

## 2. Peraturan Setiap Step

1. Tajuk: `## Step N <label> <JENIS> — Tajuk`. Label: `⌨️ TERMINAL`, `🖱️ BROWSER`, atau `⌨️🖱️ CAMPURAN` (nyatakan bahagian mana terminal dan mana browser).
2. Medan wajib: **Perlu siap dulu** (nombor step, atau `—`), **Anggaran masa**, **✔️ Siap bila**, **⚠️ Kalau gagal**.
3. Nombor step berjalan 1, 2, 3 … tanpa langkau. Step yang bersyarat (contoh `dbBinding`) hanya ditulis untuk cabang yang dipilih; nyatakan cabang yang dipilih dan sebabnya dalam satu ayat.
4. Satu step = satu tujuan. Pecahkan step yang melebihi kira-kira 5 command.
5. Step yang AI boleh jalankan sendiri melalui `bz-bimo-006-deploy` ditanda nota: `💡 Boleh minta AI: /bz-bimo-006-deploy`.

## 3. Peraturan Command (Copy-Paste Terus)

1. Semua command dalam blok ` ```powershell `. **Tiada syntax bash** (`cp`, `cat`, `export`, `&&`).
2. **Blok pertama setiap step terminal bermula dengan `cd "<laluan mutlak>"`** supaya ia berfungsi walau terminal dibuka di mana-mana. Builder mengisi laluan sebenar (`ROOT` daripada Path Resolution), bukan placeholder.
3. **Isi semua nilai yang builder sudah tahu**: slug projek, nama database, nama Pages project, laluan. Selepas dijana, **tiada `[slug]`, `[ROOT]`, `[nama-db]` atau `[...]` yang tinggal** dalam `guide.md`.
4. Nilai yang **hanya pengguna ada** (connection string, kunci Firebase) ditulis sebagai `<TAMPAL_NAMA_NILAI>` dan diterangkan dalam ayat di atas blok kod dari mana nak dapatkannya. Hanya format `<TAMPAL_...>` dibenarkan untuk ini.
5. Jangan tulis rahsia sebenar dalam `guide.md`. Rahsia dihantar melalui stdin: `"<TAMPAL_NILAI>" | npx wrangler secret put NAMA`, atau jana rawak (lihat bahagian 8).
6. Command yang berjalan lama atau perlu terminal kekal (`npm run dev`, `npx wrangler dev`) mesti ada nota **"biarkan terminal ini terbuka; buka terminal baharu untuk step seterusnya"**.
7. Pisahkan command yang memberi output yang pengguna perlu salin (contoh `database_id`) dalam blok sendiri, kemudian arahan salin dalam ayat selepas blok.
8. Tiada `example.com`, `{{ }}` atau teks placeholder lain (audit akan menangkapnya).

## 4. Checklist & Kunci

- Setiap step ada satu baris dalam checklist, di antara penanda `<!-- bz-guide-checklist:start -->` dan `<!-- bz-guide-checklist:end -->`.
- Format baris tetap: `- [ ] **Step N** <label> <tajuk> <!-- key: <kunci> -->`.
- `<kunci>` ialah pengecam stabil (huruf kecil dan sengkang) supaya `bz-bimo-006-deploy` boleh tandakan step yang ia siapkan walaupun nombor step berubah. Kunci piawai ada dalam bahagian 8.
- Jangan padam atau tukar nama kunci yang sudah wujud.

## 5. Alat Deterministik: `guide-progress.mjs`

Skrip `bz-bimo-documenter/scripts/guide-progress.mjs` membaca dan mengemas kini checklist (tidak menyentuh bahagian lain `guide.md`):

```powershell
node skills/bz-bimo-documenter/scripts/guide-progress.mjs status outputPRD/[slug]
node skills/bz-bimo-documenter/scripts/guide-progress.mjs tick   outputPRD/[slug] 1 2
node skills/bz-bimo-documenter/scripts/guide-progress.mjs tick   outputPRD/[slug] --key db-create
node skills/bz-bimo-documenter/scripts/guide-progress.mjs untick outputPRD/[slug] 3
```

Output JSON: `done`, `total`, `percent`, `next` (step seterusnya yang belum siap), `steps[]`.

## 6. Tingkah Laku AI

1. **Selepas menjana guide:** serahkan fail dan beritahu: *"Ikut Step 1 dahulu. Bila siap, beritahu aku: 'step 1 siap'."* Paparkan Step 1 sahaja dalam chat (tajuk, command, tanda siap), bukan keseluruhan guide.
2. **Bila pengguna lapor** ("step 1 dan 2 siap", "dah buat step 3"): jalankan `guide-progress.mjs tick` untuk nombor itu, jalankan `status`, paparkan `x/y siap`, kemudian paparkan **step seterusnya** (`next`) dengan command-nya. Jika step yang dilapor ada prasyarat yang belum ditanda, nyatakan dan tanya sama ada mahu teruskan.
3. **Bila pengguna tanya progress** ("mana aku sekarang?"): jalankan `status`, tunjuk senarai ringkas (`[x]`/`[ ]`) dan step seterusnya.
4. **Bila pengguna tanda sendiri dalam fail:** `status` ialah sumber kebenaran; baca semula fail, jangan berpandukan ingatan sembang.
5. **Jangan tandakan step siap tanpa laporan pengguna atau bukti** (output command atau semakan `Siap bila`). Pengecualian: step yang AI sendiri jalankan dan sahkan (contoh melalui `bz-bimo-006-deploy`).
6. Semua soalan kepada pengguna ikut **Protokol Soalan Mesra Pengguna**.

## 7. Bila `guide.md` Dikemas Kini (`addmodule` / `documenter`)

- **Kekalkan** semua `[x]` yang sudah ada dan kunci sedia ada.
- Step baharu dilekat di **hujung** senarai (nombor seterusnya) dengan kunci baharu, dan `[ ]`.
- Step yang tak lagi relevan: jangan padam; tambah `~~tajuk~~ (digantikan oleh Step N)` dan biarkan `[x]` / `[ ]` asal.
- Kemas kini Peta Perjalanan.

---

## 8. Langkah Khusus Stack

**Stack:** React + Vite + Firebase (Auth, Firestore) + Cloudflare Pages. **8 step.** Gantikan `[ROOT]`, `[slug]`. `[slug]` juga nama Pages project.

| Step | Kunci | Label | Tajuk |
| :---: | :--- | :---: | :--- |
| 1 | `tools-account` | ⌨️ | Semak Node, pasang Wrangler, pilih akaun Cloudflare |
| 2 | `firebase-project` | 🖱️ | Cipta projek Firebase dan daftar Web App (6 nilai config) |
| 3 | `firebase-auth` | 🖱️ | Hidupkan Authentication |
| 4 | `firestore-rules` | 🖱️ | Cipta Firestore dan tampal `firestore.rules` |
| 5 | `env` | ⌨️🖱️ | Isi `.env`, pasang dependency, uji tempatan |
| 6 | `deploy` | ⌨️ | Build dan deploy ke Cloudflare Pages |
| 7 | `authorized-domains` | 🖱️ | Masukkan domain `*.pages.dev` ke Firebase Authorized Domains |
| 8 | `demo` | 🖱️ | Akaun demo dan butang Muat Data Demo |

### Blueprint command

**Step 1 — `tools-account`**: sama seperti `bz-bimo-004-cf` Step 1.

**Step 2–4 (browser)**: dapatkan 6 nilai `firebaseConfig` (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) di *Project settings → Your apps → Web*. Aktifkan provider di *Authentication → Sign-in method*. Cipta Firestore, buka tab *Rules*, tampal kandungan `firestore.rules`, tekan **Publish**. Setiap step ada **Siap bila** yang boleh dilihat dalam konsol.

**Step 5 — `env`**
```powershell
cd "[ROOT]\outputPRD\[slug]\app"
Copy-Item .env.example .env
npm install
```
Buka `.env` dan isi 6 nilai `VITE_FIREBASE_*` daripada Step 2. Kemudian uji (biarkan terminal terbuka):
```powershell
npm run dev
```
Siap bila: halaman Login dibuka di alamat yang dipaparkan.

**Step 6 — `deploy`** 💡 Boleh minta AI: `/bz-bimo-006-deploy`. Nilai `VITE_FIREBASE_*` dibaca daripada `.env` **semasa build**, jadi pastikan Step 5 siap.
```powershell
cd "[ROOT]\outputPRD\[slug]\app"
npm run build
npx wrangler pages project create [slug] --production-branch=main
npx wrangler pages deploy dist --project-name=[slug]
```
Command `pages project create` hanya perlu sekali; jika projek sudah wujud, langkau baris itu. Siap bila: URL `https://[slug].pages.dev` dipaparkan. *(Jika projek disambung ke Git dan di-build oleh Cloudflare, masukkan 6 pemboleh ubah `VITE_FIREBASE_*` di Cloudflare Pages → Settings → Environment variables, Production dan Preview.)*

**Step 7 — `authorized-domains`** ⚠️ **Wajib, tanpa ini login produksi gagal.** Firebase Console → Authentication → Settings → **Authorized domains** → Add domain → tampal `[slug].pages.dev`. Siap bila: domain itu ada dalam senarai, dan login berjaya di URL produksi.

**Step 8 — `demo`** (browser): daftar akaun pertama atau guna akaun demo, tekan **Muat Data Demo**.

**Selepas Semua Siap:** panggil `/bz-bimo-005-audit` kemudian `/bz-bimo-006-deploy`.
