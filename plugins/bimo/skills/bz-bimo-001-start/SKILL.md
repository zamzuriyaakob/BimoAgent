---
name: bz-bimo-001-start
description: >-
  Gunakan kemahiran ini sebagai pintu masuk (Step 0) apabila pelajar atau pengguna mahu melihat senarai idea sistem webapp PKS daripada senarai_sistem_webapp_sme.md, meminta senarai idea tambahan mengikut industri, memilih satu sistem hanya dengan menaip nombor pilihan, dan terus menyambung ke fasa bz-bimo-002-analysis secara automatik.
  Picu: "guna bz-bimo-001-start", "tunjuk idea sistem webapp PKS", "senarai sistem untuk SME", "mulakan dengan bz-bimo-001-start".
  Jangan guna jika projek sudah ada AppFeatures.md - terus ke bz-bimo-002-analysis atau bz-bimo-003-dispatch.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo Start — Pemilih Idea & Pelancar Step 1 (Step 0)

**BZ-Bimo Start** ialah ejen pembuka (*launcher*) yang membantu pengguna memilih jenis aplikasi web PKS daripada katalog `senarai_sistem_webapp_sme.md` (atau menjana idea tambahan) dan terus melancarkan fasa analisis keperluan **`bz-bimo-002-analysis`** sebaik sahaja nombor pilihan diberikan.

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

## 📋 Aliran Kerja `bz-bimo-001-start`

### Langkah 1: Baca & Paparkan Senarai Sistem dari `senarai_sistem_webapp_sme.md`
1. Baca fail katalog `senarai_sistem_webapp_sme.md` dengan **urutan keutamaan** — supaya skill suite boleh disalin ke mana-mana folder baru dan terus berfungsi:
   * **Lokasi bawaan (utama):** `skills/bz-bimo-001-start/resources/senarai_sistem_webapp_sme.md`
   * **Fallback (workspace lama):** `senarai_sistem_webapp_sme.md` di root projek — guna hanya jika fail bawaan tiada.
   * **Kedua-dua tiada:** tanya pengguna sama ada dia ada senarai sendiri, atau cari fail katalog sama-named di workspace nearest sebelum memulakan.
2. Paparkan keseluruhan senarai bernombor (1 hingga N) dengan jelas dan kemas kepada pengguna.
3. Di bawah senarai tersebut, bentangkan blok soalan mengikut **Protokol Soalan Mesra Pengguna** (garisan `---` + heading besar **`## ❓ SISTEM WEBAPP MANA YANG ANDA MAHU BINA?`**) dengan pilihan yang jelas termasuk 1 cadangan permulaan terbaik bertanda **`⭐ [RECOMMENDED]`** (contoh: sistem paling popular/serbaguna daripada senarai seperti *Sistem Jualan POS & Inventori PKS* atau *Sistem Tempahan & CRM*):
   * **Taip nombor pilihan** (contoh: `4` atau `16`) — atau pilih cadangan **`⭐ [RECOMMENDED]`**, **ATAU**
   * **Minta senarai tambahan** (contoh: *"bagi 10 lagi idea untuk bisnes servis / F&B / kesihatan"*), **ATAU**
   * **Tulis idea sistem sendiri** jika tiada dalam senarai, **ATAU**
   * Balas **`Proceed with recommendation`** untuk terus memilih sistem permulaan **`⭐ [RECOMMENDED]`** dan terus melancarkan `bz-bimo-002-analysis`.

### Langkah 2: Penjanaan Senarai Tambahan (Jika Diminta)
Apabila pengguna meminta idea atau senarai tambahan:
1. Jana **5 hingga 10 idea sistem webapp PKS tambahan** yang praktikal, relevan dengan industri yang diminta (atau pelbagai industri jika tidak dinyatakan).
2. **Sambung penomboran secara berterusan** daripada nombor terakhir senarai sebelumnya (contoh: **21, 22, 23...** sehingga **30**) supaya pengguna tidak keliru dan boleh memilih terus dengan satu nombor.
3. Ulang jika pengguna masih mahu lebih banyak pilihan. *(Nota: Jangan ubah fail katalog `senarai_sistem_webapp_sme.md` — lokasi bawaan `skills/bz-bimo-001-start/resources/` — kecuali pengguna meminta untuk menyimpannya secara kekal).*

### Langkah 3: Pemilihan Nombor & Sambung Terus ke `bz-bimo-002-analysis`
Sebaik sahaja pengguna menjawab dengan **nombor pilihan** (contoh: `"16"` atau `"nombor 22"`):
1. Sahkan nama sistem yang dipilih daripada senarai tersebut.
2. **TERUSKAN serta-merta ke aliran `bz-bimo-002-analysis`** (rujuk `skills/bz-bimo-002-analysis/SKILL.md`):
   * Bawa tajuk sistem pilihan pengguna sebagai input keperluan awal kepada `bz-bimo-002-analysis`.
   * Terus jalankan **Langkah 1 `bz-bimo-002-analysis`**: cadangkan **3 hingga 5 pilihan nama sistem/aplikasi yang profesional** berserta format slug folder (contoh: `AgentFlow Pro` ➔ `agentflow-pro`) dan minta pengguna mengesahkan nama sistem sebelum menjana `AppFeatures.md` & `SystemFlow.html`.
   * **JANGAN** suruh pengguna memanggil skill `bz-bimo-002-analysis` secara manual lagi — sambung terus dalam perbualan yang sama!

---

## 📤 Output Contract

- Tiada fail baharu skill ini hasilkan - ia memaparkan senarai idea dalam chat sahaja.
- Input untuk `bz-bimo-002-analysis`: tajuk sistem yang dipilih pengguna (atau idea yang pengguna tulis sendiri).
- Katalog `senarai_sistem_webapp_sme.md` **tidak boleh diubah** kecuali pengguna minta menyimpannya secara kekal.
