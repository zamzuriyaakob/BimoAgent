# Rujukan 3: Form Aset Jenama & Identiti Korporat (Langkah 3)

> Fail ini menggantikan langkah prototaip UI. Objektifnya **bukan** menghasilkan mockup, tetapi **mengumpul data fungsi** yang Step 2 perlukan untuk menulis butiran korporat yang betul pada **resit, invoice, laporan/sijil, emel, dan header/footer aplikasi**.
>
> Prinsip: **identiti syarikat ialah data, bukan hiasan.** Tanpa `Branding.md`, pembina kod di Step 2 akan meneka nama syarikat, alamat, dan warna — lalu output akhir kelihatan seperti templat generik.
>
> **Skil ini adalah GENERIK** — ia melayani mana-mana industri PKS (runcit, bengkel, klinik, kedai, akademi, pembuatan, perkhidmatan). Contoh di bawah hanyalah ilustrasi; **jangan** anggap contoh mana-mana industri sebagai spesifikasi tetap.

---

## 1. Output yang Perlu Dijana

```text
outputPRD/[nama-projek]/
├── Branding.md          # [WAJIB] Profil identiti korporat
└── branding/            # [WAJIB] Aset jenama (dimuat naik pengguna)
    ├── logo.png          # Logo utama (latar dealt / transparent)
    ├── logo-light.png    # Versi untuk latar gelap (pilihan)
    ├── logo-dark.png     # Versi untuk latar cerah (pilihan)
    ├── stamp.png         # Cop syarikat untuk resit/invoice (pilihan)
    └── qr-whatsapp.png   # QR WhatsApp untuk butang hubungi (pilihan)
```

> **Nota:** Folder `branding/` mesti **wajib wujud** walaupun kosong — Step 2 akan rujuk laluan fail secara relatif. Jangan Tukar nama fail logo; guna nama tetap di atas supaya konsisten antara projek.

> **Contoh pengisian:** `../examples/sample-branding-sme.md` (kedai runcit) dan `../examples/sample-branding-lms.md` (akademi) — dua industri berbeza bagi menunjukkan form yang sama.

---

## 2. Kandungan Wajib `Branding.md`

### A. Identiti Utama

| Medan | Contoh ilustrasi | Wajib? |
| :--- | :--- | :--- |
| Nama Penuh Syarikat | Warung Seri Maju Enterprise | Ya |
| Nama Dagangan | Seri Maju | Ya |
| Tagline / Slogan | Segar setiap hari, harga berpatah | Pilihan |
| Nombor Pendaftaran (SSM) | 202301045678 (1234567-X) | Jika ada |
| Tahun Ditubuhkan | 2021 | Pilihan |
| Statute | Enterprise / Sdn Bhd / Sole Proprietor | Pilihan |

### B. Hubungi

| Medan | Contoh ilustrasi | Wajib? |
| :--- | :--- | :--- |
| Alamat Penuh (untuk resit, invoice & dokumen) | No 12, Jalan SS 22/24, Damansara Jaya, 47400 Petaling Jaya, Selangor | Ya |
| No. Telefon | 03-1234 5678 | Ya |
| No. WhatsApp (dengan kod negara) | 60123456789 | Pilihan |
| E-mel Rasmi | info@contoh.my | Ya |
| Laman Web | www.contoh.my | Pilihan |
| Waktu Operasi | Isnin-Jumaat 9am-6pm | Pilihan |

### C. Kewangan & Regulasi

| Medan | Contoh ilustrasi | Wajib? |
| :--- | :--- | :--- |
| Nama Bank & Nombor Akaun | Maybank / 1234567890 (Warung Seri Maju Enterprise) | Jika ada bayaran |
| Nombor Pendaftaran SST | W9-123456789 | Jika ada |
| Kaedah Cukai | SST 8% / KDV tidak dikenakan | Jika ada |
| Format Nombor Resit | TR2026-0001 | Ya |
| Format Nombor Invoice | INV2026-0001 | Ya |
| Prefix Kupon / Diskaun | MAJU10 | Pilihan |

> **Format nombor resit & invoice WAJIB ditetapkan di sini** kerana Step 2 akan menjana nombor ini secara automatik dalam pangkalan data dan mencetaknya. Tanpa format yang ditetapkan, setiap kod akan menggunakan format berbeza.
>
> Prefix resit `TR` (Transactional Receipt) sesuai untuk majoriti perniagaan; tukar kepada `INV`, `BILL`, `RCP`, atau apa-apa yang biasa digunakan dalam industri pengguna.

### D. Jenama Visual

| Medan | Contoh ilustrasi | Wajib? |
| :--- | :--- | :--- |
| Warna Utama | #0F766E | Ya |
| Warna Aksen | #F59E0B | Ya |
| Warna Latar | #F8FAFC | Ya |
| Warna Teks | #0F172A | Ya |
| Font / Tipografi | Plus Jakarta Sans | Pilihan |
| Logo Utama | branding/logo.png | Ya (atau tulis "Tiada Logo - Guna Monogram") |
| Logo Versi Gelap | branding/logo-dark.png | Pilihan |
| Monogram Cadangan (bila tiada logo) | SM dalam bulatan warna utama | Ya jika tiada logo |
| Cop / Stamp | branding/stamp.png | Pilihan |

> **Warna jenama ialah data, bukan arahan reka bentuk penuh.** Step 1 hanya menetapkan **warna** (hex) supaya semua output kekal satu identiti. Susun atur, tipografi komponen, animasi, dan rupa keseluruhan **dikawal sepenuhnya oleh pembina kod di Step 2**.

### E. Penggunaan & Penempatan

TANDAKAN lokasi di mana identiti syarikat **wajib** muncul (sesuaikan dengan industri projek):

- [ ] Header / Sidebar aplikasi
- [ ] Skrin log masuk
- [ ] Footer
- [ ] Template resit (thermal 58mm / 80mm)
- [ ] Template invoice / Order Form / Dokumen Jualan
- [ ] Template laporan, sijil, atau surat makluman (jika ada)
- [ ] Emel / notifikasi WhatsApp
- [ ] Halaman pengesahan awam (jika ada)

---

## 3. Cara Mengumpul Data Daripada Pengguna

### 3.0 Laluan A — Pengguna ada URL Laman Web (Paling Cepat)

Jika pengguna **sudah memberi URL laman web syarikat**, **JANGAN** mula borang manual. Guna protokol ekstraksi automatik dalam `branding-extraction.md` (fail sibling) lebih dahulu:

1. Ekstrak identiti teras (nama, tagline, e-mel, telefon, WhatsApp, SSM, warna) daripada HTML mentah.
2. Fetch halaman tambahan (`/contact`, `/about`) untuk alamat penuh & waktu operasi.
3. Muat turun logo ke `branding/logo.png`.
4. Sediakan **jadual draf + tahap keyakinan** (`Tinggi` / `Sederhana` / `Rendah`), kemudian **sahkan dengan `ask_user`** — warna dan tagline WAJIB tanya secara eksplisit.
5. Tulis hanya medan yang disahkan ke `Branding.md`, plus baris "Sumber data".

**Kelebihan utama:** pengguna isi borang sekali sahaja untuk medan yang tiada di web — bukan 15 soalan.

### 3.1 Laluan B — Tiada URL (Borang Manual)

1. **Semak dahulu `Branding.md`** — medan yang sudah terisi (contoh daripada `bz-bimo-001-start` atau jawapan awal pengguna) **tidak perlu ditanya semula**.
2. Gunakan `ask_user` untuk mengisi medan yang masih kosong: **maksimum 4 soalan setiap giliran**, soalan berstruktur (bukan teks bebas), pilihan terbaik di posisi pertama dan tandakan `recommended: true`.

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.
   - **Jika pengguna tidak beri URL** (Laluan B), tanya dalam susunan ini: nama penuh → alamat → telefon → e-mel → warna utama → status logo.
   - **Jika pengguna beri URL** (Laluan A), jangan tanya medan yang sudah diekstrak dan disahkan.
3. **Logo:** minta pengguna memuat naik fail ke `branding/logo.png`. Jika pengguna tiada logo, tulis **"Tiada Logo - Guna Monogram"** di `Branding.md` dan cadangkan monogram teks — jangan paksa.
4. **Sahkan tiada medan kritikal kosong** sebelum meneruskan: nama syarikat, alamat, telefon, e-mel, warna utama, dan status logo.
5. **Serah fail dalam dua bentuk** (pautan `file:///` + blok `<deliver-assets>`), ikut Peraturan Interaksi dalam `SKILL.md`.

---

## 4. Semakan Kualiti (WAJIB sebelum serah ke Step 2)

- [ ] `Branding.md` wujud di `outputPRD/[nama-projek]/`
- [ ] Nama penuh syarikat + nama dagangan terisi
- [ ] Alamat penuh terisi (jalan, bandar, poskod, negara)
- [ ] No. telefon & e-mel rasmi terisi
- [ ] Warna jenama (utama + aksen) ada dalam format #RRGGBB
- [ ] Status logo dinyatakan: ada fail `logo.png` **atau** "Tiada Logo - Guna Monogram"
- [ ] Format nombor resit & invoice ditetapkan
- [ ] Folder `branding/` wujud (boleh kosong hanya jika logo = monogram)
- [ ] Tiada medan kritikal kosong tertinggal
- [ ] Jika data diekstrak dari web: setiap medan haber **pengesahan pengguna**, dan baris "Sumber data" ada di akhir `Branding.md`
- [ ] Fail diserahkan dalam dua bentuk (`file:///` + `<deliver-assets>`)

---

## 5. Handoff ke Step 2

Empat skill Step 2 (`bz-bimo-004-gas`, `bz-bimo-004-fb`, `bz-bimo-004-post`, `bz-bimo-004-cf`) **WAJIB**:

1. Membaca `outputPRD/[nama-projek]/Branding.md` **sebelum** menjana sebarang kod.
2. Memakai logo & warna jenama pada header, sidebar, skrin log masuk, footer, dan **semua template dokumen** (resit, invoice, laporan/sijil, emel).
3. Memakai butiran korporat yang betul — bukan teks placeholder seperti `[Nama Syarikat]` atau `example.com`.
4. **Tidak bertanya semula** data yang sudah ada dalam `Branding.md` (Prinsip "Jangan Tanya Semula").

---

## 6. Rujukan Contoh

- `../examples/sample-branding-sme.md` — contoh `Branding.md` untuk kedai runcit.
- `../examples/sample-branding-lms.md` — contoh `Branding.md` untuk akademi (industri berlainan, form sama).
- `flow-and-features-spec.md` (fail sibling dalam folder `references/`) — untuk memastikan seksyen §9 (*Senarai Skrin & Aliran Yang Mesti Dibina*) sentiasa selaras dengan `Branding.md`.
- `branding-extraction.md` (fail sibling) — protokol ekstraksi identiti jenama daripada URL laman web (resipi regex + pengesahan pengguna).