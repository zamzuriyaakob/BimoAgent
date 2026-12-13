# Sasaran IDE, pemasang pintar dan lapisan plugin

Rujuk bila pengguna minta tambah/semak sokongan IDE, ubah `install-bz-bimo.mjs`, atau sediakan pakej untuk aplikasi desktop (Claude, ChatGPT). Laluan di bawah datang daripada dokumentasi rasmi setiap tool; tanda (diuji) bermaksud disahkan pada mesin.

## 1. Lokasi skill global dan cara panggil

| Tool | Folder skill global | Cara panggil |
| :--- | :--- | :--- |
| Claude Code | `~/.claude/skills` (TIDAK baca `~/.agents`) | `/nama` |
| Cursor | `~/.agents/skills` dan `~/.cursor/skills` | `/` |
| VS Code (Copilot) | `~/.agents/skills`, `~/.copilot/skills`, `~/.claude/skills` | `/` |
| Antigravity (App/IDE/CLI) | `~/.gemini/config/skills` (dikongsi) | `/nama` |
| Gemini CLI | `~/.gemini/skills` atau alias `~/.agents/skills` | aktif automatik ikut deskripsi; `/skills list` |
| OpenCode | `~/.config/opencode/skills`, juga `~/.claude/skills` dan `~/.agents/skills` | `@nama` (bukan `/`) |
| Codex / ChatGPT desktop | `~/.agents/skills` (diuji: skill muncul sebagai "Personal" dalam tab Skills ChatGPT desktop) | Codex `$nama` atau `/skills`; ChatGPT taip `@` |
| MiniMax Code | `~/.agents/skills`, `~/.claude/skills`, `~/.codex/skills`. Repo rasmi tak menyenaraikan `~/.minimax/skills`; hanya CLI pihak ketiga menyebutnya | `/nama` |
| OpenBot (openbot.run) | `~/.agents/skills` dibaca untuk semua provider | ikut provider (Codex `$nama`) |
| Hermes | `<HERMES_HOME>/skills` (setiap skill jadi `/nama-skill`) | `/nama` |

`~/.agents/skills` ialah folder universal. Claude Code, Antigravity dan Hermes ada folder sendiri. ChatGPT web/mobile dan Claude desktop app tidak membaca folder skill tempatan.

## 2. Pemasang pintar (`install-bz-bimo.mjs`)

- Kesan IDE melalui arahan dalam `PATH` (hormati `PATHEXT` di Windows) **atau** folder konfigurasi. Sebahagian hanya boleh dikesan melalui folder (Codex, MiniMax `mcode` tak selalu dalam PATH). Elak mengesan Gemini CLI melalui `~/.gemini` kerana Antigravity juga mencipta folder itu.
- Pasang hanya ke folder minimum: universal + `~/.claude/skills` + `~/.gemini/config/skills` + folder Hermes, ikut IDE yang dikesan. Tiada IDE dikesan: universal + Claude. Folder per-IDE lama (`~/.cursor`, `~/.minimax`, `~/.gemini/skills`, `~/.config/opencode`) dibersihkan **hanya untuk nama skill suite** supaya tiada skill berganda dan skill lain pengguna selamat.
- Pilihan: `--list` (baca sahaja), `--ide a,b|all`, `--legacy-all` (satu folder setiap IDE), `--verify`, `--uninstall`. Pilihan tak dikenali mesti ditolak (exit != 0); jangan biar flag tak dikenali jatuh ke tindakan lalai.
- Ejen `~/.minimax/agents` dan fail penunjuk hanya ditulis bila MiniMax Code dipilih.
- Mesej akhir mesti papar cara panggil ikut IDE dipilih; docs tidak boleh tulis `/` untuk semua.

## 3. Lapisan plugin (Claude desktop app, ChatGPT / Codex)

- Claude desktop app membaca plugin sahaja. ChatGPT web/mobile hanya menerima plugin yang diimport admin workspace (Admin Console, Import marketplace; menerima `.agents/plugins/marketplace.json` atau `.claude-plugin/marketplace.json`).
- Satu folder plugin `plugins/<nama>/` dijana oleh `build-plugin.mjs` daripada skill (sumber kebenaran). Jangan sunting tangan; selepas edit skill jalankan semula dan commit hasilnya. `--check` mengesan salinan tak selari dan menjadi ujian.
- Fail: `plugins/<nama>/.claude-plugin/plugin.json` (Claude), `plugins/<nama>/plugin.json` (portable Agent Plugins, `extensions.com.openai.requires_local_executor: true`), `skills/<skill>/` (lokasi tetap `skills/` untuk portable/Codex), marketplace di root: `.claude-plugin/marketplace.json` dan `.agents/plugins/marketplace.json` (`source: ./plugins/<nama>`, `source.source: local`).
- Nama plugin pendek (`bimo`) kerana skill dinamakan `<plugin>:<skill>`; nama berulang membuat arahan panjang.
- Skill menyebut skrip sebagai `skills/<nama>/...` relatif kepada workspace. Dalam plugin folder itu tiada, jadi penjana menyisipkan satu perenggan nota selepas frontmatter yang menyatakan `skills/<nama>` = folder adik-beradik `SKILL.md` itu. Diuji: dalam workspace kosong Claude memberi laluan mutlak yang betul.
- Pasang plugin dan pemasang serentak pada aplikasi yang sama memaparkan skill dua kali. Terangkan: pilih satu.
- Zip edaran tidak membawa `plugins/`, `.claude-plugin/`, `.agents/`.

## 4. Cara uji tanpa menyentuh akaun sebenar

- Claude: `claude plugin validate <root-marketplace>` dan `claude plugin validate plugins/<nama>`; sesi sahaja: `claude --plugin-dir <laluan-mutlak> -p "senaraikan nama skill plugin"` (tidak memasang kekal). Jangan guna `claude plugin marketplace add` / `install` pada config sebenar tanpa diminta.
- Codex: binari ada dalam pemasangan ChatGPT desktop (`%LOCALAPPDATA%\OpenAI\Codex\bin\<hash>\codex.exe`), bukan dalam PATH. Sentiasa tetapkan `CODEX_HOME=<folder temp>`, kemudian `codex plugin marketplace add <root-repo>`, `codex plugin list`, `codex plugin add <plugin>@<marketplace>`; padam folder temp selepas itu.
- Hermes: `hermes plugins validate plugins/<nama>` mengesahkan format portable (amaran `security scan` pada teks dokumentasi ialah false positive; baca baris yang ditunjuk). Antigravity: `agy plugin validate <dir>`.
- Pemasang: `tests/run-install-tests.mjs` jalan dalam rumah palsu (tukar `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, `HERMES_HOME`, `PATH`; cipta fail arahan palsu dalam folder `bin` temp untuk meniru IDE dikesan) dan ada kes pengawal yang berhenti jika output mengandungi laluan rumah sebenar. Jalankan juga dari zip yang diekstrak.

## 5. Hermes

Hermes diuruskan sebagai sasaran skill, bukan plugin native: kemahiran plugin Hermes berawalan namespace dan tidak masuk indeks skill biasa. Jika masih perlu mengesahkan plugin Hermes: `plugin.yaml` + `__init__.py` dengan `register(ctx)` memanggil `ctx.register_skill(nama, SKILL.md)`; `hermes plugins install` hanya menerima `owner/repo` atau URL Git (path tempatan ditolak) dan plugin perlu `hermes plugins enable`. Dalam sesi Hermes, `HERMES_HOME` menuding ke profile aktif; menjalankan pemasang tanpa menimpanya menulis ke profile itu.
