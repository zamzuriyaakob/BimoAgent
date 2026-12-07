# Rujukan 1: Kajian Latar, Analisis Pesaing & Bank Soalan Temubual

Baca fail ini apabila menjalankan **Fasa Kajian Latar (`Research.md`)** atau semasa merangka **Soalan Temubual Mendalam (Langkah 3)**.

---

## 1. Dimensi Kajian Latar & Pesaing (Apabila Laluan Lengkap Dipilih)

Gunakan `web_search` untuk mengesahkan nilai produk dan mencari penanda aras sebenar sebelum membina spesifikasi:

1. **Penilaian Kewajaran Keperluan (*Requirement Reasonableness*):**
   * Adakah sistem ini menyelesaikan masalah operasi/bisnes sebenar atau sekadar ciri kosmetik?
   * Siapakah pengguna sasaran utama (Admin, Staf Operasi, Ejen, Pelanggan Akhir) dan apakah *Job-To-Be-Done (JTBD)* mereka?
2. **Senario Penggunaan Tipikal (*Core Usage Scenarios*):**
   * Dalam situasi apakah pengguna membuka sistem ini (di kaunter sibuk guna telefon, di tapak kerja, atau di meja pejabat)?
   * Berapakah kekerapan penggunaan (setiap minit, harian, bulanan) dan tahap kesegeraan?
3. **Analisis Pesaing & Penyelesaian Sedia Ada:**
   * Bandingkan 2–4 penyelesaian/aplikasi sedia ada di pasaran (kelebihan, kelemahan, dan jurang masalah bagi PKS tempatan).
4. **Cadangan Pengoptimuman & Kelainan (*Differentiation*):**
   * Cadangkan 2–3 kelebihan unik (contoh: aliran 3-klik di telefon, automasi WhatsApp/resit, atau kiraan komisen masa nyata) serta risiko pelaksanaan.

### Format Output `outputPRD/[nama-projek]/Research.md`
```markdown
# Laporan Kajian Latar & Analisis Pasaran: [Nama Sistem]

## 1. Penilaian Kewajaran & Masalah Teras
[Rumusan masalah sebenar yang diselesaikan, kumpulan sasaran, dan nilai bisnes]

## 2. Senario Penggunaan Utama
- **Senario 1 ([Nama Senario])**: [Konteks, pencetus, tindakan pengguna, dan hasil]
- **Senario 2 ([Nama Senario])**: [Konteks, pencetus, tindakan pengguna, dan hasil]

## 3. Perbandingan Penyelesaian Sedia Ada / Pesaing
| Penyelesaian / Pesaing | Kelebihan | Kelemahan / Pain Points PKS | Peluang Kita |
| :--- | :--- | :--- | :--- |
| ... | ... | ... | ... |

## 4. Cadangan Pengoptimuman & Strategi Produk
1. [Cadangan 1]
2. [Cadangan 2]
```

---

## 2. Pengesanan Titik Buta Mengikut Kategori Sistem PKS (*Blind Spot Radar*)

Semasa mengesan ciri dalam `AppFeatures.md`, pastikan modul kritikal yang sering dilupakan pengguna turut dimasukkan:

* **Jualan / POS / Tempahan / Servis:** Buka/tutup syif tunai, resit *thermal* 58mm/80mm, pembatalan/pemulangan (*void/refund*) dengan sebab & kelulusan Admin, harga kombo/diskaun, sejarah pelanggan.
* **Ejen / Stokis / Dropship:** Hierarki tahap (*tier*) harga berbeza, pengesahan resit bayaran/topup modal, lejar komisen & *payout*, penjejakan nombor *tracking* kurier.
* **Inventori / Gudang / Sewaan:** Amaran stok rendah (*low-stock alert*), pelarasan stok rosak/hilang (*stock adjustment*), tarikh luput/batch, kiraan denda lewat pulang (untuk sewaan).
* **LMS / Latihan / Akademi:** Penjejakan kemajuan `%` tontonan, had ulangan kuiz, penjanaan e-sijil PDF dengan kod QR pengesahan.
* **Klinik / Janji Temu / Operasi Staf:** Giliran masa nyata, penjadualan slot tanpa bertindih (*double-booking prevention*), log audit siapa kemas kini rekod.

---

## 3. Bank Soalan Temubual Mendalam (3–5 Soalan Setiap Pusingan)

Jangan tanya soalan yang jawapannya sudah diberikan pengguna. **Wajib patuhi Protokol Soalan Mesra Pengguna:**
- Pisahkan setiap sesi soalan dengan `---` dan guna **heading besar (`## ❓ ...`)** supaya pengguna mudah nampak.
- Bagi setiap soalan, sertakan **2–4 pilihan bernombor** dengan penerangan mudah difahami dan tandakan pilihan terbaik di posisi pertama dengan **`⭐ [RECOMMENDED]`** + sebab ringkas.
- Sertakan nota pintasan **`Proceed with recommendation`** di bawah blok soalan supaya pengguna boleh terus membalas `Proceed with recommendation` jika tidak pasti atau malas memikirkan jawapan.

Pilih soalan paling kritikal mengikut konteks:

1. **Aliran Teras (*Happy Path*) & Titik Nilai (*Aha Moment*):** Apakah langkah paling ringkas daripada pengguna mula membuka aplikasi sehingga transaksi utama selesai?
2. **Peranan & Kebenaran (*RBAC*):** Siapakah peranan dalam sistem ini (contoh: *Superadmin, Pengurus, Juruwang/Staf, Ejen, Pelanggan*), dan rekod apa yang **dilarang** dilihat atau dipadam oleh staf biasa?
3. **Logik Kewangan & Peraturan Bisnes:** Bagaimana harga, diskaun, SST/cukai, komisen, kos modal (HPP), atau baki hutang dikira dan disahkan?
4. **Penyelenggaraan Rekod & *Recycle Bin*:** Selain *Add, Edit, Delete (Soft Delete ke Recycle Bin) & Refresh*, siapakah yang mempunyai kuasa **Restore** dan **Padam Kekal (*Permanent Delete*)**?
5. **Integrasi Perkakasan & Notifikasi:** Adakah operasi memerlukan cetakan resit *thermal* (58mm/80mm), *dot matrix* (Invois/DO), *cash drawer* RJ11, imbasan *barcode/QR*, atau pemberitahuan WhatsApp/Emel?
6. **Kes Luar Jangka (*Edge Cases*) & Skop MoSCoW:** Apa berlaku jika bayaran gagal, pelanggan batal saat akhir, atau stok habis? Ciri manakah wajib masuk **MVP (Must-Have)** dan mana ditangguh ke **Fasa 2 (Should/Won't-Have)**?
