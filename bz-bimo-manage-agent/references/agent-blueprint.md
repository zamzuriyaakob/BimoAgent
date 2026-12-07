PELAN TINDAKAN PENGURUSAN KELUARGA EJEN BZ-BIMO (`bz-bimo-manage-agent`)
=============================================================================

Gunakan panduan ini untuk **Mod 1 (Create)**, **Mod 2 (Tune/Enhance)**, dan **Mod 3 (Operasi Pukal)**:

## 1. Semakan Registry & Peta Hubungan (`agentbimo.md` + `family-check.mjs`)
1. Baca `SKILLS_ROOT/docs/agentbimo.md` dan `SKILLS_ROOT/README.md` untuk memetakan semua ahli keluarga serta hubungan *upstream/downstream*.
2. Jalankan `node skills/bz-bimo-manage-agent/scripts/family-check.mjs skills` untuk memastikan keadaan asas keluarga bersih (0 ralat pariti, 0 pautan putus).
3. Tentukan kategori bagi ejen baharu:
   - **Langkah Pipeline Teras Berurutan (Fasa 2 Core):** `bz-bimo-<NNN>-<nama>` (cth. `bz-bimo-007-<nama>`) dan ejen `@bz-<NNN>-<nama>`.
   - **Sokongan / Evolusi / Dokumentasi / Meta (Tanpa Nombor):** `bz-bimo-<nama>` atau `bz-<nama>` dan ejen `@bz-<nama>`.

## 2. Fail Wajib Bagi Setiap Ejen (`Mod 1`)
1. `skills/<nama-skill>/SKILL.md`
   - Frontmatter YAML sah: `name: <nama-skill>` (kebab-case tepat sama dengan nama folder) & `description:` mengandungi **What + When + Picu: "..." + Near misses**.
   - Panjang badan <= 500 baris; pecahkan bahan besar ke `references/<topik>.md`.
   - **Dilarang** letak `README.md`, `CHANGELOG.md`, `INSTALLATION*.md`, `QUICK_REFERENCE.md` dalam folder `skills/<nama-skill>/`.
   - Sertakan penunjuk satu baris ke `SKILLS_ROOT/README.md` seksyen *Pemetaan Tool Host*, blok `## 📢 Protokol Soalan Mesra Pengguna (WAJIB Setiap Kali Bertanya)` (soalan dalam heading besar `## ❓`, pilihan bernombor dengan tanda `⭐ [RECOMMENDED]`, serta pintasan `Proceed with recommendation`), klausa `<deliver-assets>` fallback, dan seksyen `## 🪟 Nota Platform Windows (win32)`.
2. `skills/<nama-skill>/references/*.md` *(dan `scripts/*.mjs` jika perlukan logik deterministik tanpa npm luar)*.
3. `skills/agents/<nama-ejen>/agent.md`
   - Gunakan blok `## PATH RESOLUTION` mudah alih + `## MANDATORY FIRST ACTION` (`SKILL_DIR\SKILL.md`) + `## PROTOKOL SOALAN MESRA PENGGUNA (WAJIB)` (`## ❓`, `⭐ [RECOMMENDED]`, `Proceed with recommendation`) + `## BOUNDARY YANG TAK BOLEH LALIN`.
4. `skills/docs/<nama-skill>/README.md` — dokumentasi manusia + **Blok Rekod Hayat Ejen (`Lifecycle`)** wajib seperti seksyen 3 di bawah.

## 3. Templat Wajib Rekod Hayat Ejen (`skills/docs/<nama-skill>/README.md`)
Setiap fail `skills/docs/<nama-skill>/README.md` **WAJIB** mempunyai bahagian ini di bahagian bawah supaya sejarah asal vs perubahan sentiasa boleh dijejak:

```markdown
---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** YYYY-MM-DD
- **Status:** ASAL *(atau DIKEMASKINI)*
- **Tarikh Kemaskini Terakhir:** - *(atau YYYY-MM-DD jika pernah diubah)*
- **Versi Ejen:** v1.0.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| YYYY-MM-DD | v1.0.0 | Kelahiran awal ejen (`ASAL`) | bz-bimo-manage-agent |
```

**Peraturan Auto-Stamp (`Mod 2` & `Mod 3`):**
- `Tarikh Lahir` **TIDAK PERNAH** diubah selepas kelahiran pertama.
- Setiap kali ejen diubah suai selepas tarikh lahirnya, tukar `Status:` kepada `DIKEMASKINI`, kemas kini `Tarikh Kemaskini Terakhir:`, naikkan `Versi Ejen`, dan tambah 1 baris dalam `Log Perubahan Ejen`.

## 4. Penyatuan Ke Keluarga Besar & Verifikasi (WAJIB)
1. Pastikan `<nama-skill>` ada dalam `$SkillNames` di **`skills/sync-to-all-ai.ps1`** dan **`skills/sync-to-global.ps1`**.
2. Selaraskan **`skills/README.md`** dan **`skills/docs/agentbimo.md`** (jadual, diagram, peranan, dan rekod evolusi).
3. Jalankan 4 arahan pengesahan sebelum melapor siap:
   - `node skills/bz-bimo-manage-agent/scripts/family-check.mjs skills` (0 ralat)
   - `lint-skill.js` semua skill (semua PASS)
   - `powershell -ExecutionPolicy Bypass -File .\skills\sync-to-all-ai.ps1`
   - `node .\skills\bz-bimo-005-audit\tests\run-tests.mjs`
