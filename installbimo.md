# 🚀 Panduan Mula Pantas & Pemasangan Automatik BZ-Bimo

**Versi Pakej:** `v3.1.0` | **Tarikh Keluaran:** `2026-11-26`

Selamat datang ke ekosistem **BZ-Bimo** — kit pembinaan aplikasi web perniagaan untuk **7 AI IDE** (**MiniMax Code**, **Claude Code**, **Cursor**, **Gemini CLI**, **Antigravity**, **OpenCode**, dan **Hermes**).

* **16 Kemahiran (`/bz-bimo-*`, `/bz-connect-fb`, `/bz-postgres-switcher`):** Dipasang ke kesemua **5 AI IDE**.
* **16 Ejen Bebas (`@bz-*`):** Dipasang khusus ke `~/.minimax/agents/` untuk pengguna **MiniMax Code** *(IDE lain seperti Claude Code, Cursor, Gemini CLI, Antigravity, OpenCode, dan Hermes menggunakan 16 kemahiran `/bz-*` secara terus)*.

Fail ini direka supaya anda **tidak perlu menaip arahan terminal secara manual** dan **tiada fail `.bat` / skrip berisiko** yang menyebabkan amaran antivirus atau sekatan Gmail.

> 🧹 **Jaminan Kemas Kini Bersih (*Clean Flush & Replace*):**
> Setiap kali pemasangan dijalankan melalui `installbimo.md`, skrip akan **memadam sepenuhnya (*flush*)** semua kemahiran dan ejen lama keluarga `bz-*` (termasuk nama lama seperti `bz-minion-*`, `bz-bimo-start`, `bz-bimo-step1`, atau `bz-bimo-createagent`) di dalam ke-5 lokasi AI IDE serta `~/.minimax/agents/`, lalu menggantikannya dengan versi terbaharu. Kemahiran lain milik anda yang **bukan** `bz-*` tidak akan disentuh.

---

## 👋 Untuk Pengguna Kali Pertama (3 Langkah Sahaja)

### Langkah 1 — Nyahzip & Buka Folder dalam AI IDE
1. Pastikan fail `.zip` sudah di-**Extract / Unzip** ke dalam satu folder (contoh: `Documents\BZ-Bimo`). *(Jangan buka terus dari dalam preview `.zip` Windows Explorer.)*
2. Buka folder tersebut menggunakan AI IDE pilihan anda (**MiniMax Code**, **Claude Code**, **Cursor**, **Gemini CLI**, **Antigravity**, **OpenCode**, atau **Hermes**).

### Langkah 2 — Minta AI Pasangkan Secara Automatik
Salin dan tampal ayat di bawah ke dalam ruang chat AI IDE anda:

> **`Ikut installbimo.md dan pasangkan BZ-Bimo ke komputer saya sekarang.`**

Tunggu sehingga AI menjalankan pemasang dan melaporkan **`[BERJAYA] PEMASANGAN BZ-BIMO SELESAI!`** berserta keputusan semakan automatik (`✅`).

### Langkah 3 — Buka *New Chat* & Mula Membina!
1. **Wajib buka sesi chat baharu (*New Chat*)** supaya cache lama dikosongkan dan menu `/` atau `@` memuatkan versi terbaharu.
2. Pilih cara mula:
   * **Mulakan projek baharu:** taip **`/bz-bimo-001-start`** *(atau **`@bz-001-start`** di MiniMax Code)*
   * **Sambung projek sedia ada (`outputPRD/`):** taip **`/bz-bimo-continue`** *(atau **`@bz-continue`** di MiniMax Code)*

> 💡 **Tip Pintas (`Proceed with recommendation`):**
> Setiap kali AI bertanya soalan sepanjang proses pembinaan projek, soalan akan dipaparkan dalam tulisan besar (`## ❓ ...`) bersama pilihan bernombor dan tanda **`⭐ [RECOMMENDED]`** pada cadangan terbaik.
> Jika anda kurang pasti atau malas nak fikir, balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus guna pilihan disyorkan dan menyambung kerja anda!

> ⚠️ **Amaran Penting Struktur Folder:**
> Kekalkan fail **`installbimo.md`** ini di folder utama (luar folder `skills/`). **Jangan** pindahkan fail ini ke dalam folder `skills/` atau `skills/bz-*/` kerana folder dalaman `skills/` dikhaskan untuk fail kemahiran AI sahaja.

---

## 🤖 Arahan Automatik Untuk AI Agent *(Baca & Laksanakan Bila Diminta Pasang)*

Apabila pengguna meminta anda mengikuti `installbimo.md` atau memasang/menyemak/menyahpasang ekosistem BZ-Bimo:

1. **Resolve Laluan Tanpa Bergantung pada `cwd`:**
   * Tetapkan **`SUITE_ROOT`** sebagai **folder yang mengandungi fail `installbimo.md` ini** (bukan andaian `cwd` semasa — kerana pengguna mungkin membuka IDE pada folder induk atau subfolder seperti `skills/`).
   * Sahkan `"<SUITE_ROOT>/skills/install-bz-bimo.mjs"` wujud sebelum menjalankan arahan.

2. **Jalankan Pemasang Universal (Windows, macOS & Linux):**
   ```powershell
   node "<SUITE_ROOT>/skills/install-bz-bimo.mjs"
   ```
   * Skrip ini menjalankan pemasangan bersih (*clean flush & replace*), tidak mengubah fail sumber `skills/agents/*/agent.md`, dan **terus menjalankan semakan pasca-pasang (SHA-256 + fail penunjuk + path ejen)** secara automatik.
   * **Opsyen tambahan (jika pengguna meminta):**
     * `--only-detected` — pasang hanya ke AI IDE yang folder induknya sudah wujud pada komputer pengguna.
     * `--verify` — jalankan semakan kesihatan pemasangan sahaja tanpa menyalin semula fail.
     * `--uninstall` — buang bersih semua kemahiran `bz-*`, ejen `~/.minimax/agents/bz-*`, dan `~/.minimax/bz-bimo-root.txt` (tanpa menyentuh kemahiran bukan-`bz-*`).

3. **Fallback jika `node` belum dipasang pada mesin pengguna:**
   * **Windows:** `powershell -NoProfile -ExecutionPolicy Bypass -File "<SUITE_ROOT>\skills\sync-to-all-ai.ps1"`
   * **macOS / Linux:** `bash "<SUITE_ROOT>/skills/sync-to-all-ai.sh"`
   * Maklumkan kepada pengguna bahawa **Node.js LTS (`https://nodejs.org`)** disyorkan dipasang untuk menggunakan alat audit (`bz-bimo-005-audit`), pengimbas sambungan (`bz-bimo-continue`), dan penjejak versi (`bz-bimo-documenter`).

4. **Sahkan & Laporkan Kepada Pengguna:**
   * Pastikan skrip keluar dengan kod `0` (`[BERJAYA]`).
   * Nyatakan secara ringkas kepada pengguna:
     * Versi dipasang (**`v3.1.0` — `2026-11-26`**), senarai IDE yang dikesan, pengesahan versi lama `bz-*` telah di-flush, keputusan semakan pasca-pasang (`16 skill` ke 5 IDE + `16 ejen` ke `~/.minimax/agents/`), serta hash SHA-256 ringkasan jika dipaparkan.
     * Peringatan wajib untuk membuka **sesi chat baharu (*New Chat*)** dan mula dengan **`/bz-bimo-001-start`** (atau **`@bz-001-start`** di MiniMax Code).

---

## 📋 Lampiran Ringkas: Lokasi Yang Ditulis & Cara Nyahpasang

* **Lokasi 16 Kemahiran (`bz-*`):**
  * MiniMax Code: `~/.minimax/skills/`
  * Claude Code: `~/.claude/skills/`
  * Cursor: `~/.cursor/skills/`
  * Gemini CLI: `~/.gemini/skills/`
  * Antigravity (App / IDE / CLI): `~/.gemini/config/skills/`
  * OpenCode: `~/.config/opencode/skills/`
  * Hermes: `%LOCALAPPDATA%\hermes\skills\` (Windows) atau `~/.hermes/skills/` (macOS/Linux); boleh ditukar dengan pembolehubah `HERMES_HOME`
* **Cara Panggil:** taip `/bz-bimo-001-start` (projek baharu) atau `/bz-bimo-continue` (sambung projek). Ada IDE guna `/`, ada yang guna `@` untuk pilih skill. Skill dikesan selepas anda buka sesi chat baharu.
* **Lokasi 16 Ejen Bebas (`@bz-*`, khusus MiniMax Code):** `~/.minimax/agents/bz-*/agent.md`
* **Fail Penunjuk Root:** `~/.minimax/bz-bimo-root.txt`
* **Semak Pemasangan:** `node "<SUITE_ROOT>/skills/install-bz-bimo.mjs" --verify`
* **Nyahpasang Penuh:** `node "<SUITE_ROOT>/skills/install-bz-bimo.mjs" --uninstall` *(atau minta AI: `"Ikut installbimo.md dan nyahpasang BZ-Bimo"`)*

---

## 🆘 Bantuan Pantas (Troubleshooting)

* **Saya sudah pasang, tapi `/bz-bimo-001-start` tak muncul atau masih keluar versi lama di menu?**
  Tutup chat lama dan buka **New Chat** (sesi chat baharu). Kebanyakan AI IDE hanya memuat semula senarai skill dan ejen apabila sesi baharu dibuka.
* **Macam mana nak pasang manual dalam 1 baris (pilihan)?**
  Buka terminal di dalam folder ini dan jalankan: `node skills/install-bz-bimo.mjs`.
