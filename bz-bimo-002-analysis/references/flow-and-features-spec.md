# Rujukan 2: Spesifikasi `AppFeatures.md` & `SystemFlow.html`

Baca fail ini semasa menjana atau mengemas kini **`outputPRD/[nama-projek]/AppFeatures.md`** dan **`outputPRD/[nama-projek]/SystemFlow.html`** supaya 100% serasi dengan semua skill Step 2 (`bz-bimo-*`).

---

## 1. Struktur Wajib `outputPRD/[nama-projek]/AppFeatures.md`

Pastikan dokumen padat, bebas ayat meleret (*no verbosity*), dan setiap ciri boleh dijejak kepada senario sebenar:

````markdown
# [Nama Sistem] — Spesifikasi Keperluan Ciri & Aliran Sistem (AppFeatures)

## 1. Latar Belakang, Objektif & Metrik Kejayaan
### 1.1 Penyataan Masalah & Objektif
- **Masalah Utama:** [Masalah operasi sebenar yang ingin diselesaikan]
- **Matlamat Bisnes & Pengguna:** [Nilai pantas yang diperoleh pemilik bisnes & pengguna akhir]

### 1.2 Metrik Kejayaan (Success Metrics)
| Metrik | Definisi / Cara Ukur | Sasaran Awal |
| :--- | :--- | :--- |
| [Contoh: Masa Proses Pesanan] | [Masa dari pilih item hingga resit keluar] | [< 30 saat] |

## 2. Peranan Pengguna (RBAC) & Senario Penggunaan Utama
### 2.1 Matriks Peranan & Hak Akses
| Peranan | Akses Modul Utama | Kuasa Recycle Bin (Restore / Padam Kekal) |
| :--- | :--- | :--- |
| ... | ... | ... |

### 2.2 Senario Penggunaan Teras
- **Senario 1 ([Tajuk]):** **Pelakon:** [...] | **Pencetus:** [...] | **Aliran Ringkas:** [...] | **Hasil:** [...]

## 3. Pemodelan Pengalaman & Aliran Interaksi Pengguna
### 3.1 Titik Pengalaman Utama (Key Experience Nodes)
- **Onboarding (Pengalaman Kali Pertama):** [Cara pengguna/staf mula guna sistem tanpa keliru, termasuk butang Muat Data Demo]
- **Aha Moment (Titik Nilai Teras):** [Detik pengguna merasai kerja mereka jauh lebih mudah/pantas]
- **Retention & Kekerapan Guna:** [Ciri yang memastikan rekod sentiasa dikemas kini setiap hari]

### 3.2 Laluan Utama (Happy Path) & Laluan Cabang (Branch / Exception Paths)
- **Laluan Utama:** [Langkah 1 ➔ Langkah 2 ➔ Langkah 3 ➔ Selesai]
- **Laluan Cabang / Kes Luar Jangka (Edge Cases):**
  - *Cabang A (Contoh: Bayaran Gagal / Batal):* [Tindakan sistem]
  - *Cabang B (Contoh: Stok Habis / Konflik Slot):* [Tindakan sistem]

## 4. Matriks Modul, Ciri & Piawaian Penyelenggaraan Rekod (CRUD + Recycle Bin + Refresh)
> Setiap entiti utama WAJIB menyokong: **Add/Create**, **Edit/Update**, **Delete ➔ Recycle Bin (Soft Delete)**, **Restore**, **Permanent Delete (ikut RBAC)**, dan **Refresh**.

| Modul / Entiti | Peranan | Ciri & Logik Operasi | Kawalan Rekod (CRUD + Recycle Bin + Refresh) |
| :--- | :--- | :--- | :--- |
| ... | ... | ... | Add, Edit, Soft Delete (Recycle Bin), Restore, Refresh |

## 5. Penentuan Prioriti Skop (MoSCoW) & Sempadan Sistem
- **Must-Have (Wajib MVP - Fasa 1):** [Senarai ciri teras P0]
- **Should-Have (Penting - Fasa 2):** [Senarai ciri P1]
- **Could-Have (Nilai Tambah - Fasa 3):** [Senarai ciri P2]
- **Won't-Have (Secara Eksplisit Tidak Dibuat Sekarang & Sebab):**
  - [Ciri X]: [Sebab ditangguhkan bagi mengelakkan scope creep]

## 6. Keperluan Jenama, Mobile-First (`360px–430px`) & Perkakasan
- **Identiti & Sumber Reka Bentuk UI:** Step 1 **tidak menetapkan** susun atur, tipografi, atau palet warna — itu hak milik pembina kod di Step 2. Yang diperlukan di sini ialah **data jenama**: rujuk **`Branding.md`** untuk nama syarikat, warna jenama (hex), dan logo yang perlu dipakai pada header, skrin log masuk, footer, resit, invoice, sijil, dan emel.
- **Mandat Mobile-First:** *Bottom Navigation / Slide-Over Drawer* (`<768px`), *Sidebar* (`≥768px`), butang CTA utama di *Thumb-Zone* bawah, sasaran sentuhan `≥44px`, jadual menjadi *Card Stack List* (sifar skrol mendatar), dan dialog *Slide-Up Bottom Sheet*.
- **Integrasi Perkakasan / Peranti (Jika Berkaitan):** [Nyatakan keperluan resit thermal 58mm/80mm, dot matrix Invoice/DO, cash drawer RJ11, barcode/QR scanner, atau tiada].

## 7. Gambar Rajah Aliran Sistem (Dwi-Format)
### 7.1 Format 1: Mermaid Flowchart
```mermaid
flowchart TD
    %% Gunakan tanda petik pada semua label nod yang ada kurungan/aksara khas
    A["1. Input / Pencetus"] --> B{"2. Semakan & Pemprosesan"}
    B -->|"Sah"| C[("3. Pangkalan Data")]
    C --> D["4. Output & Paparan"]
```

### 7.2 Format 2: Box Flow Chart (4 Fasa Seni Bina)
```text
┌──────────────────────────────────────────────────────────────────────┐
│ 1. INPUT & PENCETUS  ➔  2. PEMPROSESAN  ➔  3. DATABASE  ➔  4. OUTPUT │
└──────────────────────────────────────────────────────────────────────┘
[Lukis aliran berkotak Unicode yang jelas mengikut 4 fasa di atas]
```

## 8. Soalan Penambahbaikan Interaktif (Discovery Questions)
> Seksi pilihan *Keputusan Terkunci* boleh disisip sebelum ini; penomboran seksyen berikutnya mengikut.
1. [Soalan 1]
2. [Soalan 2]
3. [Soalan 3]

## 9. Senarai Skrin & Aliran Yang Mesti Dibina
> Inventori **fungsi** untuk pembina kod — bukan arahan reka bentuk. Nyatakan skrin apa yang perlu wujud, siapa guna, dan **kandungan wajib** skrin itu (termasuk kawalan CRUD + Recycle Bin). Gaya visual pula entrusted kepada skill Step 2.

| Skrin | Peranan | Kandungan Wajib (Fungsi & CRUD) | Aliran |
| :--- | :--- | :--- | :--- |
| [Log Masuk] | [Semua] | [Auth, Muat Data Demo 1-klik, Akaun Demo] | [→ Katalog] |
| [...] | [...] | [...] | [...] |

**Aliran Utama:**
- **[Aliran 1]:** [Skrin A ➔ Skrin B ➔ Skrin C]
- **[Aliran 2]:** [Skrin X ➔ Skrin Y]

**Komponen Kunci Yang Mesti Ada:** [Carta, baki KPI, jadual, modal Recycle Bin, dll]
````

---

## 2. Spesifikasi `outputPRD/[nama-projek]/SystemFlow.html`

Fail HTML kendiri (*standalone*) yang boleh terus dibuka di pelayar web:
1. **Teknologi:** HTML5 + Tailwind CSS CDN + Mermaid.js CDN (tiada langkah *build* diperlukan).
2. **Pengepala (*Header*):** Memaparkan **Nama Sistem**, slug projek, ringkasan objektif, dan lencana status (*Step 1: System Architecture & Flow*).
3. **Navigasi 2 Tab Interaktif Wajib:**
   * **Tab 1: Block Flow Diagram (4 Fasa Berkod Warna):**
     Susun kad visual secara responsif mengikut 4 lajur/fasa wajib:
     1. **Input & Pencetus** (Biru/Indigo) — Tindakan pengguna, borang, imbasan QR/barcode.
     2. **Pemprosesan & Logik Bisnes** (Amber/Ungu) — Pengesahan RBAC, kiraan harga/komisen, semakan stok.
     3. **Pangkalan Data & Storan** (Zamrud/Hijau) — Operasi CRUD, *Soft Delete (`is_deleted` / Recycle Bin)*, audit log.
     4. **Output & Paparan** (Rose/Sian) — Paparan UI *Mobile-First*, cetakan resit/PDF, notifikasi.
   * **Tab 2: Mermaid Flowchart Interaktif:**
     Merender rajah `mermaid` secara langsung berserta butang kawalan **Zoom In (+)**, **Zoom Out (-)**, **Reset View**, dan **Salin Kod Mermaid**.
4. **Bahagian Ringkasan Skop & *Key Experience Nodes*:** Paparkan kad ringkas *Onboarding*, *Aha Moment*, *Retention*, dan ringkasan *MoSCoW* di bahagian bawah halaman.
