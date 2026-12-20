---
name: bz-bimo-ask
description: >-
  Gunakan kemahiran ini apabila pengguna bertanya apa-apa tentang ekosistem BZ-Bimo itu sendiri: skill atau ejen mana buat apa (contoh "bz-bimo continue buat apa"), beza antara dua skill, siapa perlu dipanggil untuk sesuatu kerja, aliran keseluruhan 001 hingga 006, cara versi/MP dinamakan, skrip dan fail yang dihasilkan setiap skill. Ia membaca terus SKILL.md, skrip dan dokumen skill yang dipasang (tiada salinan spesifikasi) lalu menjawab dengan rujukan fail.
  Picu: "bz-bimo-ask", "$bz-bimo-ask", "bz-ask", "tanya bz-bimo", "bz-bimo buat apa", "skill bz-bimo mana", "nak panggil siapa", "beza bz-bimo", "apa itu bz-bimo", "senarai skill bz-bimo".
  Jangan guna untuk mengubah, menambah atau menala skill BZ-Bimo (gunakan bz-bimo-manage-agent), jangan guna untuk menyemak atau memasang versi baharu BZ-Bimo (gunakan bz-bimo-updater), dan jangan guna untuk menyambung atau mengubah projek pengguna (gunakan bz-bimo-continue atau bz-bimo-addmodule).
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Ask — Meja Pertanyaan Ekosistem BZ-Bimo (Baca Sahaja)

Ejen nipis yang menjawab soalan tentang skill BZ-Bimo dengan membaca **fail skill yang sedang dipasang**. Ia **tidak menyimpan salinan spesifikasi**, jadi jawapan sentiasa ikut versi terkini selepas setiap kemas kini.

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

---

## 📢 Protokol Soalan Mesra Pengguna (WAJIB Setiap Kali Bertanya)

Kebanyakan soalan dijawab terus tanpa bertanya semula. Jika perlu bertanya (contoh: soalan terlalu kabur atau pengguna mahu tindakan selepas jawapan):
1. **Heading besar:** pisahkan blok soalan dengan `---` dan tulis tajuk dengan **`## ❓ ...`**.
2. **Pilihan bernombor + `⭐ [RECOMMENDED]`:** pilihan terbaik di **posisi pertama** dengan sebab ringkas (untuk tool berstruktur ikut host: `recommended: true` pada MiniMax Code, prefix `(Recommended)` pada Cursor/Antigravity, posisi pertama pada Claude Code).
3. **Pintasan:** sertakan baris ini di bawah setiap soalan:
   > 💡 **Tak pasti atau malas nak fikir?** Balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus pilih semua opsyen bertanda **`⭐ [RECOMMENDED]`** dan sambung!
4. Bila pengguna balas pintasan itu, anggap sebagai pengesahan rasmi, nyatakan 1–2 baris pilihan yang dikunci, dan terus sambung.

---

## 🔒 Sempadan (Wajib)
- **Baca sahaja.** Jangan tulis, ubah atau padam fail skill, ejen, dokumen atau projek pengguna.
- **Satu-satunya skrip yang dijalankan** ialah `scripts/catalog.mjs` milik skill ini. **Jangan** jalankan skrip skill lain (contoh `version-track.mjs status` mencipta fail) — baca kod sumbernya sahaja.
- **Jangan reka.** Setiap fakta mesti datang daripada fail yang dibaca. Jika tiada dalam fail, katakan "tidak dinyatakan dalam skill" dan tunjuk di mana sudah disemak.
- Jika soalan sebenarnya **tugasan** (contoh "tambah modul bayaran"), jawab siapa yang patut dipanggil, kemudian tanya sama ada mahu diserahkan. Jangan laksanakan sendiri.

---

## 🔧 Aliran Kerja

### Langkah 1 — Kenal pasti jenis soalan
| Jenis | Contoh | Tindakan |
| :--- | :--- | :--- |
| A. Satu skill | "bz-bimo continue buat apa" | `catalog.mjs show <soalan>` |
| B. Banding | "beza 004-cf dan 004-post" | `catalog.mjs find <soalan>`, kemudian `show` setiap satu |
| C. Siapa nak panggil | "lepas deploy nak panggil siapa" | `references/question-map.md` + `find` |
| D. Aliran / keseluruhan | "flow bz-bimo dari mula" | `catalog.mjs list --md` + `SKILLS_ROOT/docs/agentbimo.md` (jika ada) |
| E. Butiran teknikal | "macam mana mp file dinamakan" | `question-map.md` ➔ baca skrip/SKILL.md berkaitan pada baris tepat |

### Langkah 2 — Jalankan katalog (baca sahaja)
```powershell
node "<SKILL_DIR>/scripts/catalog.mjs" show <soalan pengguna> --md
node "<SKILL_DIR>/scripts/catalog.mjs" find <soalan pengguna> --md
node "<SKILL_DIR>/scripts/catalog.mjs" list --md
```
- `SKILL_DIR` = folder skill ini. Katalog mencari folder skill adik-beradik secara automatik (repo, zip `skills/`, `~/.claude/skills`, `~/.agents/skills`). Jika gagal, tambah `--root <folder-skills>`.
- Buang `--md` untuk JSON penuh (termasuk `skillFile`, `outline` dengan nombor baris, `scripts`, `references`).
- Kod keluar `3` = tiada padanan: tunjuk senarai skill yang ada dan tanya pengguna maksudnya.

### Langkah 3 — Baca sumber sebenar bila perlu
- Ringkasan katalog memadai untuk soalan jenis A ringkas.
- Untuk soalan "bagaimana", baca bahagian `SKILL.md` sasaran (guna `outline` untuk nombor baris) dan, jika perlu, kod skrip berkaitan. Petik `fail:baris`.
- `docs/` dan `agents/` mungkin tiada pada pemasangan global; teruskan dengan `SKILL.md` sahaja.

### Langkah 4 — Jawab (format tetap)
1. **Satu ayat ringkasan** apa skill itu buat.
2. **Bila guna** — 2–4 bullet.
3. **Apa ia buat** — langkah ringkas bernombor.
4. **Hasil** — fail/output yang dihasilkan.
5. **Jangan guna untuk** — dan skill yang betul.
6. **Panggil:** `/nama-skill` · `@alias`.
7. **Sumber:** laluan `SKILL.md` (dan `fail:baris` untuk fakta teknikal).

Bahasa ikut pengguna (lalai Bahasa Melayu santai), ringkas, mesra bukan-teknikal. Jangan tampal keseluruhan SKILL.md.

---

## 📁 Rujukan & Skrip

| Fail | Kandungan |
| :--- | :--- |
| `scripts/catalog.mjs` | Katalog langsung: `list` / `find` / `show` skill BZ-Bimo yang dipasang (frontmatter, picu, jangan-guna, skrip, rujukan, rangka SKILL.md, versi ejen) |
| `references/question-map.md` | Peta topik soalan biasa ➔ skill pemilik ➔ fail untuk dibaca |

<deliver-assets>
Skill ini biasanya tidak menghasilkan fail. Jika pengguna minta jawapan disimpan, guna blok `<deliver-assets>` dengan `<media src="..." caption="..." />`. Kalau host tidak menyokong `<deliver-assets>`, pautan `file:///` sahaja sudah memadai tanpa mencetak tag XML mentah.
</deliver-assets>

---

## 🪟 Nota Platform Windows (win32)
- Semua arahan dijalankan melalui PowerShell dan Node.js v18+; letak tanda petikan pada laluan yang ada ruang.
- Katalog tidak memerlukan Git, rangkaian atau pakej npm.
