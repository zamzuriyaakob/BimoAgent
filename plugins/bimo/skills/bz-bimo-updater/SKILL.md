---
name: bz-bimo-updater
description: >-
  Gunakan kemahiran ini apabila pengguna mahu menyemak sama ada ada versi BZ-Bimo yang lebih baharu di GitHub, melihat apa yang baharu, atau mengemas kini pemasangan BZ-Bimo sedia ada (klon Git atau pakej zip) dengan selamat: semak versi, bentang changelog, pandu langkah kemas kini, jalankan semula pemasang selepas pengguna setuju, kemudian sahkan dengan --verify.
  Picu: "bz-bimo-updater", "bz-updater", "kemas kini bz-bimo", "update bimo", "ada versi baharu", "semak update", "upgrade bz-bimo", "versi terkini bz-bimo".
  Jangan guna untuk mengubah suai atau menambah ejen BZ-Bimo (gunakan bz-bimo-manage-agent), jangan guna untuk memasang kali pertama (ikut installbimo.md), dan jangan guna untuk menyambung projek dalam outputPRD (gunakan bz-bimo-continue).
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Updater — Penyemak & Pemandu Kemas Kini Pakej

Ejen nipis yang membungkus `install-bz-bimo.mjs --check-update`. Ia **tidak** memuat turun atau memasang apa-apa tanpa kebenaran jelas pengguna, dan **tidak** menyentuh folder `outputPRD/` atau kod projek pengguna.

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

---

## 📢 Protokol Soalan Mesra Pengguna (WAJIB Setiap Kali Bertanya)

Setiap kali perlu bertanya atau meminta pengesahan:
1. **Heading besar:** pisahkan blok soalan dengan `---` dan tulis tajuk dengan **`## ❓ ...`**.
2. **Pilihan bernombor + `⭐ [RECOMMENDED]`:** pilihan terbaik di **posisi pertama** dengan sebab ringkas (untuk tool berstruktur ikut host: `recommended: true` pada MiniMax Code, prefix `(Recommended)` pada Cursor/Antigravity, posisi pertama pada Claude Code).
3. **Pintasan:** sertakan baris ini di bawah setiap soalan:
   > 💡 **Tak pasti atau malas nak fikir?** Balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus pilih semua opsyen bertanda **`⭐ [RECOMMENDED]`** dan sambung!
4. Bila pengguna balas pintasan itu, anggap sebagai pengesahan rasmi, nyatakan 1–2 baris pilihan yang dikunci, dan terus sambung.

---

## 🔧 Aliran Kerja

### Langkah 1 — Kenal pasti jenis pemasangan (baca sahaja)
- `SKILLS_ROOT` ialah folder yang ada `install-bz-bimo.mjs` (susunan zip: `<folder>/skills/`; klon repo: akar repo).
- **Klon Git** jika `SKILLS_ROOT/.git` wujud (atau `git -C SKILLS_ROOT rev-parse` berjaya). Jika tidak, anggap **pakej zip**.
- Jika `install-bz-bimo.mjs` tiada (contoh: dipasang melalui plugin Claude/Codex), rujuk `references/update-flow.md` bahagian **Mod Plugin**; jangan teka.

### Langkah 2 — Semak versi
```powershell
node "SKILLS_ROOT/install-bz-bimo.mjs" --check-update
```
- `[TERKINI]` ➔ laporkan versi dan berhenti.
- `[INFO]` (versi tempatan lebih baharu) ➔ laporkan, tiada tindakan.
- `[KEMAS KINI TERSEDIA]` ➔ ke Langkah 3.
- `[GAGAL]` (kod keluar 2) ➔ laporkan puncanya (rangkaian / 404 / JSON rosak) dengan jujur; jangan reka versi. Cadangkan cuba semula atau semak pautan repo secara manual.

### Langkah 3 — Bentang apa yang baharu
- Papar versi lama ➔ baharu, tarikh dan `notes` daripada output.
- Klon Git: `git -C SKILLS_ROOT fetch` kemudian `git -C SKILLS_ROOT log --oneline HEAD..origin/main` untuk senarai perubahan sebenar (guna kaedah credential dalam `references/update-flow.md` jika `fetch` gagal).
- Pakej zip: ringkaskan `notes` dan baris terkini dalam `docs/agentbimo.md` di GitHub jika boleh diakses. Jangan reka changelog.

### Langkah 4 — Tanya kebenaran (soalan besar `## ❓ KEMAS KINI SEKARANG?`)
Pilihan: (1) **⭐ [RECOMMENDED]** teruskan kemas kini, (2) bentang butiran lanjut dahulu, (3) tangguh. Jangan teruskan tanpa jawapan.

### Langkah 5 — Laksanakan (selepas setuju)
Ikut `references/update-flow.md`:
- **Klon Git:** semak `git status` bersih dahulu (jika ada perubahan tempatan, berhenti dan tanya). Kemudian `git pull --ff-only`.
- **Pakej zip:** beri pautan muat turun daripada output `--check-update`, minta pengguna nyahzip ke folder baharu, atau jika pengguna benarkan dan boleh, muat turun sendiri dan **sahkan SHA-256** berbanding fail `.sha256` di sebelahnya sebelum nyahzip. Jangan padam folder lama tanpa kebenaran.
- Jalankan pemasang dari folder yang dikemas kini: `node install-bz-bimo.mjs` (boleh `--list` dahulu untuk pratonton). Ingatkan: pemasang menulis ke folder tool AI lain, jadi sahkan sasaran dengan pengguna dahulu.

### Langkah 6 — Sahkan
```powershell
node "SKILLS_ROOT/install-bz-bimo.mjs" --verify
node "SKILLS_ROOT/install-bz-bimo.mjs" --check-update
```
Laporkan versi dipasang, keputusan `--verify`, dan ingatkan buka **sesi chat baharu** supaya senarai skill/ejen dimuat semula.

---

## 🔒 Sempadan
- Semak versi sentiasa baca sahaja. Tulis/pasang hanya selepas Langkah 4 disahkan.
- Jangan jalankan `--uninstall`, `--legacy-all` atau `git reset --hard`/`git clean` melainkan pengguna minta secara jelas.
- Jangan sunting skill/ejen lain. Jika pengguna mahu ubah ejen, serahkan kepada `bz-bimo-manage-agent`.

---

## 📁 Rujukan & Skrip

| Fail | Kandungan |
| :--- | :--- |
| `references/update-flow.md` | Perincian klon Git vs zip, credential Git, SHA-256, Mod Plugin, penyelesaian masalah |
| `SKILLS_ROOT/install-bz-bimo.mjs --check-update` | Enjin semakan versi (baca `version.json` di GitHub) |

<deliver-assets>
Jika ada fail untuk diserahkan (contoh: laporan kemas kini), guna blok `<deliver-assets>` dengan `<media src="..." caption="..." />`. Kalau host tidak menyokong `<deliver-assets>`, pautan `file:///` sahaja sudah memadai tanpa mencetak tag XML mentah.
</deliver-assets>

---

## 🪟 Nota Platform Windows (win32)
- Semua arahan dijalankan melalui PowerShell dan Node.js v18+; guna tanda petikan pada laluan yang ada ruang.
- Selepas kemas kini, buka sesi chat baharu.
