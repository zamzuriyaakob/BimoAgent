# 🎯 BimoAppsFeatures (`bz-bimo-002-analysis`) — Ejen Strategi Produk, Aliran Sistem & Penasihat Stack

**BimoAppsFeatures** ialah ejen pakar **Step 1** dalam ekosistem **BZ-Bimo** yang menggabungkan keupayaan analisis produk mendalam (*PRD Assistant*) dengan piawaian kejuruteraan aplikasi PKS (*Mobile-First*, *CRUD + Recycle Bin + Refresh*, *Hardware Integration*, dan *Visualisasi Dwi-Format*) sebelum menyerahkan projek kepada enjin pembinaan **Step 2 (`bz-bimo-*`)** yang paling sesuai.

---

## 🚀 Keupayaan Utama (Versi Dipertingkatkan):

1. **Pengumpulan Input Pintar & Cadangan Identiti Projek:**
   * Mengesan maklumat yang sudah diberikan (atau dibawa daripada `bz-bimo-001-start`) tanpa menyoal semula perkara yang sudah jelas.
   * Mencadangkan 3–4 nama sistem profesional berserta slug folder (`outputPRD/[nama-projek]/`).
2. **Dua (2) Pilihan Mod Laluan (beza hanya pada kajian pesaing):**
   * **Laluan Standard PKS (Disyorkan):** `AppFeatures.md` + `SystemFlow.html` + Sesi Soal Jawab Mendalam.
   * **Laluan Lengkap:** Kajian Latar & Pesaing (`Research.md`) + `AppFeatures.md` + `SystemFlow.html` + `Branding.md` + `branding/`.
   * **Laluan Standard PKS:** `AppFeatures.md` + `SystemFlow.html` + `Branding.md` + `branding/`.
3. **4 Piawaian Emas BZ-Bimo:**
   * **Penyelenggaraan Rekod Lengkap:** *Add/Create, Edit/Update, Delete ➔ Recycle Bin (Soft Delete), Restore, Permanent Delete (ikut RBAC), & Refresh*.
   * **Mandat Mobile-First (`360px–430px`):** *Thumb-Zone CTA*, *Touch Target ≥ 44px*, *Bottom Nav*, *Card Stack List*, dan *Slide-Up Bottom Sheet*.
   * **Pemodelan Pengalaman Produk:** *Success Metrics*, *Key Experience Nodes* (*Onboarding, Aha Moment, Retention*), *Happy Path*, *Branch/Edge Cases*, dan *MoSCoW + Explicitly Not Doing*.
   * **Integrasi Perkakasan Fizikal:** Mengesan keperluan pencetak resit *thermal* 58mm/80mm, *dot matrix* (Invois/DO), *cash drawer* RJ11, dan pengimbas *barcode/QR*.
4. **Pengumpulan Aset Jenama & Identiti Korporat:**
   * Mengumpul profil identiti perniagaan ke `outputPRD/[nama-projek]/Branding.md` dan folder `branding/` (logo, logo light/dark, cop syarikat, QR WhatsApp) — **data fungsi** untuk resit, invoice, sijil, emel, dan header/footer.
   * Reka bentuk UI **tidak** ditetapkan di Step 1; ia diserahkan sepenuhnya kepada pembina kod Step 2.
   * **Ekstraksi Jenama Automatik Daripada URL:** bila pengguna beri URL laman web syarikat, ejen ekstrak nama, tagline, alamat, telefon, e-mel, warna hex & logo secara automatik — kemudian **sahkan dengan pengguna** sebelum menulis ke `Branding.md` (warna & tagline wajib tanya eksplisit).
   * Rujukan: `references/branding-extraction.md` (resipi regex, halaman `/contact` & `/about`, muat turun logo, jadual draf + tahap keyakinan).
5. **Penasihat Pemilihan Stack Pintar (*Smart Stack Advisor*):**
   * Menganalisis kompleksiti data dan operasi dalam `AppFeatures.md` untuk mencadangkan pilihan terbaik antara `bz-bimo-004-gas`, `bz-bimo-004-fb`, `bz-bimo-004-post`, dan `bz-bimo-004-cf`.

---

## 📁 Struktur Fail Kemahiran Ini:
* `SKILL.md` — Arahan utama aliran kerja Step 1 (< 200 baris, pantas & padat).
* `references/research-and-discovery.md` — Panduan kajian pasaran, radar titik buta PKS & bank soalan temubual.
* `references/flow-and-features-spec.md` — Templat penuh `AppFeatures.md` dan spesifikasi 2-tab `SystemFlow.html`.
* `references/branding-spec.md` — Form Aset Jenama & Identiti Korporat (kandungan wajib `Branding.md` + senarai aset folder `branding/`).
* `references/branding-extraction.md` — Protokol ekstraksi identiti jenama daripada **URL laman web pengguna** (resipi regex untuk `og:site_name`/telefon/e-mel/warna hex, halaman `/contact` & `/about`, muat turun logo ke `branding/logo.png`, jadual draf + pengesahan pengguna).
* `references/stack-advisor-matrix.md` — Matriks perbandingan dan logik cadangan pintar untuk memilih `bz-bimo-*`.
* `examples/sample-lms-features.md` — Contoh pelaksanaan `AppFeatures.md` untuk industri **akademi/LMS** (contoh domain sahaja — logik skill adalah generik).
* `examples/sample-branding-sme.md` — Contoh `Branding.md` untuk kedai runcit.
* `examples/sample-branding-lms.md` — Contoh `Branding.md` untuk industri akademi.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-17
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-12-26
- **Versi Ejen:** v3.2.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-17 | v1.0.0 | Kelahiran awal skill (`bz-minion-step1`) untuk analisis PRD, SystemFlow & Branding | BZ-Bimo |
| 2026-11-18 | v2.0.0 | Penjenamaan ke `bz-bimo-step1` & handoff wajib ke dispatcher | BZ-Bimo |
| 2026-11-26 | v3.0.0 | Penstrukturan nama kepada `bz-bimo-002-analysis` (`@bz-002-analysis`) sebagai pemilik dokumen asal v1.0.0 | bz-bimo-manage-agent |
| 2026-11-26 | v3.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
| 2026-12-26 | v3.2.0 | Langkah 1: soalan lokasi folder projek (Keadaan A folder projek / B bukan folder projek, `outputPRD/[slug]/` sedia ada tak ditanya, tiada laluan hardcode, folder ikut slug bukan nama branding) | bz-bimo-manage-agent |
