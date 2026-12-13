---
name: bz-bimo-manage-agent
description: >-
  Gunakan kemahiran meta Fasa 1 ini apabila pengguna mahu mengurus keseluruhan ekosistem ejen BZ-Bimo: (1) melahirkan skill dan ejen baharu termasuk cadangan self-evolve, (2) mengaudit, menala (tune), atau menaik taraf mana-mana ejen sedia ada sambil menjaga rantaian handoff dalam agentbimo.md supaya tidak terputus, atau (3) menjalankan kemas kini pukal serentak ke atas semua ejen serta menjejak Tarikh Lahir dan Log Kemaskini dalam docs/[nama-skill]/README.md.
  Picu: "bz-bimo-manage-agent", "bz-manage-agent", "cipta ejen baru", "manage agent", "audit ejen bimo", "tune ejen", "kemaskini semua ejen", "self evolve agent".
  Jangan guna untuk membina aplikasi web pelajar (gunakan bz-bimo-001-start hingga bz-bimo-006-deploy), jangan guna untuk menambah modul kod projek outputPRD (gunakan bz-bimo-addmodule), dan jangan guna untuk menyemak status projek outputPRD (gunakan bz-bimo-continue).
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Manage Agent — Pengurus Keluarga, Arkitek & Penyelaras Ekosistem (Fasa 1)

Kemahiran ini merupakan **Fasa 1 (Meta / Fleet & Lifecycle Manager)** dalam ekosistem BZ-Bimo. Ia bekerjasama secara langsung dengan **[agentbimo.md](../docs/agentbimo.md)** untuk memastikan kesemua ahli keluarga BZ-Bimo sentiasa berhubung (*in sync*), rantaian *handoff* tidak pernah terputus apabila mana-mana ejen diubah suai, setiap kelahiran baharu mengikut piawaian P6, dan jejak hayat setiap ejen (*Tarikh Lahir* vs *Tarikh Kemaskini*) direkodkan dalam `skills/docs/<nama-skill>/README.md`.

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

## 🔍 Langkah Wajib Sebelum Sebarang Tindakan (Fasa Kesihatan Keluarga)

Sebelum melahirkan ejen baharu, menala ejen sedia ada, atau membuat kemas kini pukal:
1. Baca **`SKILLS_ROOT/docs/agentbimo.md`** dan **`SKILLS_ROOT/README.md`** untuk memahami seni bina 3 Fasa, senarai penuh ahli keluarga, dan kontrak *upstream/downstream*.
2. Jalankan pengimbas kesihatan deterministik keluarga:
   ```powershell
   node skills/bz-bimo-manage-agent/scripts/family-check.mjs skills
   ```
   Skrip ini mengesahkan pariti folder `skills/bz-*`, `sync-to-all-ai.ps1`, `sync-to-global.ps1`, `skills/agents/bz-*/agent.md`, `skills/docs/<skill>/README.md`, pautan *handoff* antara ejen, serta status hayat (`ASAL` vs `DIKEMASKINI`).

---

## 🛠️ Mod 1 — Melahirkan Ejen & Skill Baharu (*Create / Self-Evolve*)

1. **Semak Pertindihan:** Pastikan fungsi yang diminta belum dipegang oleh mana-mana ahli dalam `agentbimo.md`. Jika fungsi kecil sahaja yang kurang, cadangkan **Mod 2** (*tune* ejen sedia ada). Jika *self-evolve*, bentangkan sebab jurang berulang dan dapatkan pengesahan pengguna dahulu.
2. **Soal Jawab Reka Bentuk:** Guna `ask_user` (ikut skema host) untuk sahkan kategori (`bz-bimo-NNN-<nama>` bagi pipeline teras, atau `bz-bimo-<nama>` tanpa nombor bagi sokongan/evolusi/meta), panggilan `@bz-*`, serta titik *handoff*.
3. **Lahirkan Struktur Piawai** ikut `references/agent-blueprint.md`:
   - `skills/<nama-skill>/SKILL.md` (body <= 500 baris, tiada `README.md` di dalam folder skill, ada penunjuk `SKILLS_ROOT/README.md`, blok `## 📢 Protokol Soalan Mesra Pengguna`, klausa `<deliver-assets>` fallback, dan `## 🪟 Nota Platform Windows (win32)`).
   - `skills/<nama-skill>/references/*.md` (dan `scripts/*.mjs` jika perlu semakan deterministik).
   - `skills/agents/<nama-ejen>/agent.md` (blok `PATH RESOLUTION` mudah alih + `MANDATORY FIRST ACTION` + `## PROTOKOL SOALAN MESRA PENGGUNA (WAJIB)`).
   - `skills/docs/<nama-skill>/README.md` — **WAJIB** sertakan blok `## 🪪 Rekod Hayat Ejen (Lifecycle)` dengan `Tarikh Lahir: <YYYY-MM-DD>`, `Status: ASAL`, dan `Tarikh Kemaskini Terakhir: -`.
4. **Satukan Dalam Keluarga:** Daftar dalam `sync-to-all-ai.ps1`, `sync-to-global.ps1`, `skills/README.md`, dan `skills/docs/agentbimo.md`.

---

## 🛠️ Mod 2 — Audit, Tune & Enhance Ejen Sedia Ada (Jaga Rantaian Keluarga)

Gunakan mod ini apabila pengguna meminta menyemak, membaiki, atau menambah baik mana-mana ejen sedia ada:
1. **Peta Hubungan Keluarga (`agentbimo.md` + `family-check.mjs`):**
   - Kenal pasti **ejen hulu (*upstream*)** yang menyerah kerja kepadanya, **ejen hilir (*downstream*)** yang menerima serahan daripadanya, serta sebarang **skrip kongsi** atau fail kontrak (`AppFeatures.md`, `Stack-Choice.md`, `PRD.md`, `mp_XXX_*.md`, `version.json`).
2. **Bentangkan Jadual Impak (*Impact Matrix*) Sebelum Edit:**
   - Nyatakan dengan jelas fail mana yang akan disunting dalam ejen sasaran dan ejen jiran mana yang mesti kekal selari (supaya tiada link atau *handoff* yang terputus). Dapatkan pengesahan ringkas pengguna jika melibatkan perubahan kontrak antara ejen.
3. **Laksanakan Penalaan & Kemas Kini Berangkai:**
   - Sunting `SKILL.md` / `references/` / `scripts/` ejen sasaran dan pastikan `skills/agents/<ejen>/agent.md` serta mana-mana ejen jiran yang berkaitan kekal konsisten.
4. **Auto-Stamp Rekod Hayat (`skills/docs/<nama-skill>/README.md` — WAJIB):**
   - Kekalkan `Tarikh Lahir` asal.
   - Tukar `Status:` kepada **`DIKEMASKINI`**.
   - Tetapkan `Tarikh Kemaskini Terakhir:` kepada tarikh hari ini (`YYYY-MM-DD`).
   - Tambah 1 baris baharu dalam jadual `### Log Perubahan Ejen` (Tarikh, Versi Ejen, Ringkasan Perubahan, Diubah Oleh).
   - Kemas kini `skills/docs/agentbimo.md` jika perubahan melibatkan aliran kerja atau kontrak keluarga.

---

## 🛠️ Mod 3 — Operasi Pukal Seragam (*Fleet-Wide Update*)

Gunakan mod ini apabila pengguna memberi arahan yang terpakai kepada semua atau kumpulan besar ahli keluarga BZ-Bimo (contoh: tambah piawaian baharu, tukar konvensyen global, atau selaraskan metadata seluruh keluarga):
1. **Bentangkan Skop & Jadual Impak Pukal:**
   - Senaraikan kesemua ejen/fail yang terlibat daripada hasil `family-check.mjs`, nyatakan perubahan tepat yang akan diterapkan secara seragam, dan sahkan sekiranya ada pengecualian.
2. **Laksanakan Perubahan Seragam + Auto-Stamp:**
   - Terapkan perubahan kepada semua fail sasaran.
   - Untuk setiap ejen yang disunting kandungan skill/ejennya (atau dokumentasinya mengikut arahan), pastikan blok `## 🪪 Rekod Hayat Ejen (Lifecycle)` dalam `skills/docs/<nama-skill>/README.md` lengkap dan tepat (`ASAL` jika belum pernah berubah daripada kelahiran asal, `DIKEMASKINI` + tarikh + baris log jika mengalami perubahan).
3. **Kemas Kini Dokumen Induk:**
   - Rekodkan operasi pukal tersebut dalam `skills/docs/agentbimo.md` (Seksyen 5) dan selaraskan `skills/README.md` jika berkaitan.

---

## ✅ Pengesahan Wajib Selepas Mod 1, 2, atau 3

Jalankan kesemua semakan ini sebelum melaporkan siap:
```powershell
node skills/bz-bimo-manage-agent/scripts/family-check.mjs skills
$lint = "$env:USERPROFILE\.minimax\.builtin-skills\skill-creator\scripts\lint-skill.js"
Get-ChildItem .\skills -Directory | Where-Object { $_.Name -like 'bz-*' } | ForEach-Object { & node $lint $_.FullName }
powershell -ExecutionPolicy Bypass -File .\skills\sync-to-all-ai.ps1
node .\skills\bz-bimo-005-audit\tests\run-tests.mjs
```
Jika repo ada lapisan plugin: selepas sunting skill jalankan `node build-plugin.mjs` (salinan `plugins/` ialah janaan; jangan sunting tangan), kemudian `node tests/run-plugin-tests.mjs` dan `node tests/run-install-tests.mjs`.

Serahkan senarai fail yang lahir atau diubah melalui pautan `file:///` **dan** blok `<deliver-assets>` dengan `<media src="..." caption="..." />`. *(Kalau host tidak menyokong `<deliver-assets>`, pautan `file:///` sahaja sudah memadai tanpa mencetak tag XML mentah).*

---

## 🛡️ Keselamatan Mesin Pengguna (Sentiasa)

- **Pemasang dan skrip sync menulis ke folder tool AI lain.** Dalam sesi Hermes `HERMES_HOME` menuding ke profile aktif, jadi pemasang biasa turut menulis ke profile. Jalankan hanya dalam rumah palsu (tukar `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, `HERMES_HOME`, `PATH`) melainkan pengguna minta pemasangan sebenar. Dalam terminal yang berterusan, eksport pembolehubah itu hanya di dalam subshell `( export HOME=...; cd ...; node ... )`; `export` biasa bocor ke arahan seterusnya dan menuding semua alat ke rumah palsu (jika terlanjur, pulihkan semuanya dan semak nilai dengan `echo`).
- **Jangan rantai arahan yang menulis ke mesin selepas langkah yang mungkin gagal** (tulis skrip lalu jalankan dengan flag baharu). Sahkan dahulu skrip baharu benar-benar ada di tempatnya (grep penanda), kerana skrip lama yang tak kenal flag (contoh `--list`) menjalankan tindakan lalai.
- **Skrip imbasan atau ujian tidak boleh mengandungi literal terlarang** (nama jenama lama, laluan peribadi): regex itu terpadan dengan dirinya sendiri dan membocorkan nama dalam repo awam. Bina corak daripada serpihan (`'Brand' + 'Name'`).

---

## 📁 Rujukan & Skrip

| Fail | Kandungan |
| :--- | :--- |
| `references/agent-blueprint.md` | Pelan tindakan penciptaan, templat blok Lifecycle & senarai semak penalaan/pukal |
| `scripts/family-check.mjs` | Pengimbas kesihatan keluarga: pariti 1:1, pautan handoff & audit Tarikh Lahir/Kemaskini |
| `references/ide-targets-and-plugins.md` | Lokasi skill + cara panggil (`/`, `@`, `$`) bagi setiap IDE, mod pintar pemasang, lapisan plugin (Claude desktop app, ChatGPT/Codex), cara uji selamat |
| `references/distribute-zip.md` | Bina zip edaran pelajar (layout `BZ-Bimo/skills/`), scan laluan peribadi & rahsia, SHA-256, panduan pengguna baru |
| `scripts/build-dist.py` | Bina `dist-release/BZ-Bimo-<versi>.zip` + `.sha256`; gagal jika laluan peribadi tertinggal |

---

## 🪟 Nota Platform Windows (win32)

- Semua skrip (`family-check.mjs`, `lint-skill.js`, `sync-to-all-ai.ps1`, `run-tests.mjs`) dijalankan melalui PowerShell dan Node.js v18+.
- Ingatkan pengguna membuka **sesi chat baharu** selepas `sync-to-all-ai.ps1` jika nama atau senarai ejen berubah.
