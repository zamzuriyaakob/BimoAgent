# 🚀 Panduan Mula Pantas & Pemasangan Automatik BZ-Bimo

**Versi Pakej:** `v3.5.0` | **Tarikh Keluaran:** `2026-12-15`

Selamat datang ke ekosistem **BZ-Bimo** — kit pembinaan aplikasi web perniagaan untuk **AI IDE dan ejen AI di pasaran** (**Claude Code**, **Cursor**, **VS Code (Copilot)**, **Antigravity**, **Gemini CLI**, **OpenCode**, **Codex / ChatGPT desktop**, **MiniMax Code**, **OpenBot**, dan **Hermes**).

* **16 Kemahiran (`/bz-bimo-*`, `/bz-connect-fb`, `/bz-postgres-switcher`):** Dipasang secara **pintar** ke IDE yang dikesan pada komputer anda (lihat Lampiran).
* **18 Ejen Bebas (`@bz-*`):** Dipasang khusus ke `~/.minimax/agents/` untuk pengguna **MiniMax Code** *(IDE lain menggunakan 18 kemahiran secara terus)*.

Fail ini direka supaya anda **tidak perlu menaip arahan terminal secara manual** dan **tiada fail `.bat` / skrip berisiko** yang menyebabkan amaran antivirus atau sekatan Gmail.

> 🧹 **Jaminan Kemas Kini Bersih (*Clean Flush & Replace*):**
> Setiap kali pemasangan dijalankan melalui `installbimo.md`, skrip akan **memadam sepenuhnya (*flush*)** semua kemahiran dan ejen lama keluarga `bz-*` (termasuk nama lama seperti `bz-minion-*`, `bz-bimo-start`, `bz-bimo-step1`, atau `bz-bimo-createagent`) di dalam ke-5 lokasi AI IDE serta `~/.minimax/agents/`, lalu menggantikannya dengan versi terbaharu. Kemahiran lain milik anda yang **bukan** `bz-*` tidak akan disentuh.

---

## 👋 Untuk Pengguna Kali Pertama (3 Langkah Sahaja)

> 📥 **Belum ada zip?** Muat turun dari `https://github.com/zamzuriyaakob/BimoAgent/raw/main/dist-release/BZ-Bimo-v3.5.0-20261215.zip` (tampal dalam browser, fail terus turun). Langkah penuh untuk pengguna baharu ada dalam `README.md` (bahagian **📥 Belum Ada Pakej?**), atau guna `git clone https://github.com/zamzuriyaakob/BimoAgent`.

### Langkah 1 — Nyahzip & Buka Folder dalam AI IDE
1. Pastikan fail `.zip` sudah di-**Extract / Unzip** ke dalam satu folder (contoh: `Documents\BZ-Bimo`). *(Jangan buka terus dari dalam preview `.zip` Windows Explorer.)*
2. Buka folder tersebut menggunakan AI IDE pilihan anda (**MiniMax Code**, **Claude Code**, **Cursor**, **Gemini CLI**, **Antigravity**, **OpenCode**, atau **Hermes**).
3. Kadang-kadang selepas nyahzip ada folder dalam folder. Buka folder yang ada fail **`installbimo.md`** di dalamnya (folder `BZ-Bimo`).

### Langkah 2 — Minta AI Pasangkan Secara Automatik
Salin dan tampal ayat di bawah ke dalam ruang chat AI IDE anda:

> **`Ikut installbimo.md dan pasangkan BZ-Bimo ke komputer saya sekarang.`**

Tunggu sehingga AI menjalankan pemasang dan melaporkan **`[BERJAYA] PEMASANGAN BZ-BIMO SELESAI!`** berserta keputusan semakan automatik (`✅`).

### Langkah 3 — Buka *New Chat* & Mula Membina!
1. **Buat folder projek kosong yang berasingan** (contoh `Documents\Projek-Saya`) dan buka folder itu dalam AI IDE. Jangan guna folder `BZ-Bimo` sebagai folder projek: skill sudah dipasang secara global, jadi folder `BZ-Bimo` tak perlu dibuka lagi. Hasil projek dijana dalam `outputPRD/[nama-projek]/` di dalam folder projek itu.
2. **Wajib buka sesi chat baharu (*New Chat*)** supaya cache lama dikosongkan dan menu `/` atau `@` memuatkan versi terbaharu.
3. Pilih cara mula:
   * **Mulakan projek baharu:** panggil skill **`bz-bimo-001-start`** — `/` (Claude Code, Cursor, VS Code, Antigravity, MiniMax Code, Hermes), `@` (OpenCode, ChatGPT desktop) atau `$` (Codex). Pemasang memaparkan cara tepat untuk IDE anda di hujung. *(MiniMax Code juga ada ejen **`@bz-001-start`**)*
   * **Sambung projek sedia ada (`outputPRD/`):** panggil skill **`bz-bimo-continue`** dengan awalan yang sama seperti di atas. *(MiniMax Code juga ada ejen **`@bz-continue`**)*
   * **Semak / kemas kini BZ-Bimo:** panggil skill **`bz-bimo-updater`** *(MiniMax Code: ejen **`@bz-updater`**)*, atau terus jalankan `node install-bz-bimo.mjs --check-update`.
   * **Tanya apa-apa tentang BZ-Bimo:** panggil skill **`bz-bimo-ask`** *(MiniMax Code: ejen **`@bz-ask`**)*, contoh: `$bz-bimo-ask aku nak tahu bz-bimo continue buat apa`.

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
   * Tetapkan **`INSTALLER_DIR`** (folder yang mengandungi `install-bz-bimo.mjs`): jika `"<SUITE_ROOT>/skills/install-bz-bimo.mjs"` wujud (pakej zip), `INSTALLER_DIR` = `<SUITE_ROOT>/skills`. Jika tidak, tetapi `"<SUITE_ROOT>/install-bz-bimo.mjs"` wujud (klon repo GitHub), `INSTALLER_DIR` = `<SUITE_ROOT>`. Jika kedua-duanya tiada, berhenti dan beritahu pengguna bahawa folder yang dibuka bukan pakej BZ-Bimo.

2. **Jalankan Pemasang Universal (Windows, macOS & Linux):**
   ```powershell
   node "<INSTALLER_DIR>/install-bz-bimo.mjs"
   ```
   * Skrip ini menjalankan pemasangan bersih (*clean flush & replace*), tidak mengubah fail sumber `skills/agents/*/agent.md`, dan **terus menjalankan semakan pasca-pasang (SHA-256 + fail penunjuk + path ejen)** secara automatik.
   * **Mod lalai (pintar):** pemasang mengesan IDE yang ada (arahan dalam `PATH` atau folder konfigurasi) dan memasang ke **folder minimum** yang IDE itu baca, tanpa salinan berganda. **Jalankan `--list` dahulu, ringkaskan pelannya kepada pengguna, kemudian teruskan pemasangan melainkan pengguna menolak.**
   * **Opsyen tambahan (jika pengguna meminta):**
     * `--list` — papar IDE yang dikesan dan pelan pemasangan, **tanpa menulis apa-apa**.
     * `--ide claude,cursor` — pilih IDE sendiri (atau `--ide all`). Nilai sah: `claude`, `cursor`, `vscode`, `antigravity`, `gemini`, `opencode`, `codex`, `chatgpt`, `minimax`, `openbot`, `hermes`.
     * `--legacy-all` — mod lama: satu folder untuk setiap IDE (lebih banyak salinan).
     * `--verify` — jalankan semakan kesihatan pemasangan sahaja tanpa menyalin semula fail.
     * `--check-update` — semak sama ada ada versi BZ-Bimo yang lebih baharu di GitHub (baca sahaja; tiada apa dimuat turun atau dipasang).
     * `--uninstall` — buang bersih semua kemahiran `bz-*`, ejen `~/.minimax/agents/bz-*`, dan `~/.minimax/bz-bimo-root.txt` (tanpa menyentuh kemahiran bukan-`bz-*`).

3. **Fallback jika `node` belum dipasang pada mesin pengguna:**
   * **Windows:** `powershell -NoProfile -ExecutionPolicy Bypass -File "<INSTALLER_DIR>\sync-to-all-ai.ps1"`
   * **macOS / Linux:** `bash "<INSTALLER_DIR>/sync-to-all-ai.sh"`
   * Maklumkan kepada pengguna bahawa **Node.js LTS (`https://nodejs.org`)** disyorkan dipasang untuk menggunakan alat audit (`bz-bimo-005-audit`), pengimbas sambungan (`bz-bimo-continue`), dan penjejak versi (`bz-bimo-documenter`).

4. **Sahkan & Laporkan Kepada Pengguna:**
   * Pastikan skrip keluar dengan kod `0` (`[BERJAYA]`).
   * Nyatakan secara ringkas kepada pengguna:
     * Versi dipasang (**`v3.5.0` — `2026-12-15`**), senarai IDE yang dikesan, pengesahan versi lama `bz-*` telah di-flush, keputusan semakan pasca-pasang (`16 skill` ke folder yang dipilih; `16 ejen` ke `~/.minimax/agents/` jika MiniMax Code dikesan), serta hash SHA-256 ringkasan jika dipaparkan.
     * Peringatan wajib untuk membuka **sesi chat baharu (*New Chat*)** dan mula dengan cara panggil yang dipaparkan pemasang untuk IDE pengguna.

---

## 🧩 Claude desktop app & ChatGPT: Pasang Sebagai Plugin

Pemasang di atas menulis ke folder skill, yang dibaca oleh **Claude Code**, **ChatGPT desktop / Codex**, Cursor dan lain-lain. **Claude desktop app** (Chat / Cowork) **tidak** membaca folder itu; ia guna *plugin*. Untuk kes itu repo ini menyediakan plugin **`bimo`** melalui marketplace GitHub `zamzuriyaakob/BimoAgent`.

| Aplikasi | Cara pasang plugin | Status ujian |
| :--- | :--- | :--- |
| **Claude desktop app** | Plugins → **Add** → **Add marketplace** → `zamzuriyaakob/BimoAgent` → pasang **bimo** | Ikut dokumentasi Claude; menu app belum diuji |
| **Claude Code** | `/plugin marketplace add zamzuriyaakob/BimoAgent` kemudian `/plugin install bimo@bz-bimo` | 18 skill dimuatkan dalam sesi sebenar |
| **Codex / ChatGPT desktop** | `codex plugin marketplace add zamzuriyaakob/BimoAgent` kemudian `codex plugin add bimo@bz-bimo` | Diuji (folder sementara) |
| **ChatGPT web / mobile** | Hanya melalui admin workspace: Admin Console → Plugins → Add → Import marketplace, URL `https://github.com/zamzuriyaakob/BimoAgent` | Ikut dokumentasi OpenAI; belum diuji |

* **Cara panggil dalam mod plugin:** nama skill diawali nama plugin, contohnya `/bimo:bz-bimo-001-start` di Claude. Pilih daripada menu `/` atau `@`/`$`.
* **Pilih SATU cara bagi setiap aplikasi: plugin ATAU pemasang.** Jika kedua-duanya dipasang, skill muncul dua kali (contoh Claude Code: `/bz-bimo-001-start` dan `/bimo:bz-bimo-001-start`).
* **Skrip dalam mod plugin:** setiap skill dalam plugin ada *Nota Mod Plugin* yang memberitahu AI bahawa `skills/<nama>` bermaksud folder adik-beradik skill itu. Dalam ujian dengan workspace kosong (tiada `skills/`), Claude memberi laluan mutlak yang betul ke skrip audit dalam plugin. `outputPRD/` tetap dibuat dalam workspace pengguna.
* **Untuk penyelenggara:** folder `plugins/bimo/` dan dua fail marketplace (`.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`) **dijana** daripada skill. Jangan sunting tangan; selepas sunting skill jalankan `node build-plugin.mjs`, dan `node tests/run-plugin-tests.mjs` mengesahkan ia selari.

---

## 📋 Lampiran Ringkas: Lokasi Yang Ditulis & Cara Nyahpasang

* **Lokasi 16 Kemahiran (`bz-*`) — mod pintar (lalai):**

| Folder | Dibaca oleh |
| :--- | :--- |
| `~/.agents/skills/` (universal) | Cursor, VS Code (Copilot), OpenCode, Codex / ChatGPT desktop, MiniMax Code, OpenBot, Gemini CLI |
| `~/.claude/skills/` | Claude Code |
| `~/.gemini/config/skills/` | Antigravity (App / IDE / CLI) |
| `%LOCALAPPDATA%\hermes\skills\` (Windows) atau `~/.hermes/skills/`; tukar dengan `HERMES_HOME` | Hermes |

  Folder dipasang hanya jika IDE berkaitan dikesan. Salinan BZ-Bimo lama di `~/.cursor/skills`, `~/.minimax/skills`, `~/.gemini/skills` dan `~/.config/opencode/skills` dibuang (skill lain anda tidak disentuh) supaya tiada skill berganda. Mod `--legacy-all` memasang semula ke folder lama itu.
* **Cara Panggil ikut IDE:**

| IDE | Projek baharu | Sambung projek |
| :--- | :--- | :--- |
| Claude Code, Cursor, VS Code (Copilot), Antigravity, MiniMax Code, Hermes | `/bz-bimo-001-start` | `/bz-bimo-continue` |
| OpenCode | `@bz-bimo-001-start` | `@bz-bimo-continue` |
| ChatGPT desktop | taip `@`, pilih `bz-bimo-001-start` | taip `@`, pilih `bz-bimo-continue` |
| Codex (OpenBot dengan provider Codex) | `$bz-bimo-001-start` (atau `/skills`) | `$bz-bimo-continue` |
| Gemini CLI | aktif automatik ikut deskripsi; semak dengan `/skills list` | sama |

  ChatGPT web dan mobile **tidak** boleh guna skill tempatan (hanya ChatGPT desktop dan Codex). Skill dikesan selepas anda buka sesi chat baharu.
* **Lokasi 18 Ejen Bebas (`@bz-*`, khusus MiniMax Code):** `~/.minimax/agents/bz-*/agent.md`
* **Fail Penunjuk Root:** `~/.minimax/bz-bimo-root.txt`
* **Semak Pemasangan:** `node "<INSTALLER_DIR>/install-bz-bimo.mjs" --verify`
* **Nyahpasang Penuh:** `node "<INSTALLER_DIR>/install-bz-bimo.mjs" --uninstall` *(atau minta AI: `"Ikut installbimo.md dan nyahpasang BZ-Bimo"`)*

---

## 🆘 Bantuan Pantas (Troubleshooting)

* **Saya sudah pasang, tapi `/bz-bimo-001-start` tak muncul atau masih keluar versi lama di menu?**
  Tutup chat lama dan buka **New Chat** (sesi chat baharu). Kebanyakan AI IDE hanya memuat semula senarai skill dan ejen apabila sesi baharu dibuka.
* **Macam mana nak pasang manual dalam 1 baris (pilihan)?**
  Buka terminal di dalam folder ini dan jalankan: `node skills/install-bz-bimo.mjs` (dalam klon repo GitHub: `node install-bz-bimo.mjs`).
