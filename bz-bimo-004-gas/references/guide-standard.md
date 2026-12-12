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

**Stack:** Google Apps Script + Google Sheets + Drive. Hampir semua kerja di **browser**; tiada command terminal diperlukan (blok kod hanya untuk kod yang perlu disalin). **7 step.** Piawaian checklist, label dan **Siap bila / Kalau gagal** tetap terpakai.

| Step | Kunci | Label | Tajuk |
| :---: | :--- | :---: | :--- |
| 1 | `sheet-id` | 🖱️ | Dapatkan Sheet ID daripada URL Google Sheet |
| 2 | `paste-id` | 🖱️ | Tampal ke `MANUAL_SPREADSHEET_ID` dalam `Code.gs` |
| 3 | `run-struktur` | 🖱️ | Jalankan `struktur.gs` (cipta jadual dan folder Drive) dan beri kebenaran |
| 4 | `deploy-webapp` | 🖱️ | Deploy sebagai Web App (*Execute as: Me*, *Who has access: Anyone*) |
| 5 | `connect-url` | 🖱️ | Tampal URL Web App ke `index.html` |
| 6 | `test` | 🖱️ | Uji aplikasi |
| 7 | `update-version` | 🖱️ | Bila kod diubah: *Deploy → Manage deployments → New version* |

### Blueprint

- **Step 1:** URL Sheet berbentuk `https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`. Sheet ID ialah teks antara `/d/` dan `/edit`. Tulis contoh berdasarkan URL pengguna jika diberi.
- **Step 2:** tunjukkan baris sebenar dalam `Code.gs` untuk diganti:
```javascript
const MANUAL_SPREADSHEET_ID = '<TAMPAL_SHEET_ID>';
```
- **Step 3:** pilih fungsi utama dalam `struktur.gs` (nyatakan nama fungsi sebenar) → **Run** → **Review permissions** → pilih akaun → **Allow**. Siap bila: tab dan lajur dalam Sheet dicipta.
- **Step 4–5:** nyatakan klik demi klik; tampal URL berakhir `/exec` ke tempat sebenar dalam `index.html` (nyatakan nama pemboleh ubah).
- **Container-Bound vs Standalone:** satu kotak maklumat ringkas dalam bahagian *Sebelum Mula*.
- **Selepas Semua Siap:** panggil `/bz-bimo-005-audit` kemudian `/bz-bimo-006-deploy`.
