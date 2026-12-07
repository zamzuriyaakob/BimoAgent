BANK SOALAN FASA 3 - TAMBAH MODUL
====================================

Diguna dalam **Fasa 3** skill `bz-bimo-addmodule`.

## CARA GUNA

1. Tanya **berkelompok 3-5 soalan** satu giliran - jangan satu-satu.
2. Paparkan setiap blok soalan dengan garisan `---` dan **heading besar (`## ❓ ...`)** supaya senang dilihat pengguna.
3. Setiap soalan: **tajuk soalan besar + 2–4 pilihan bernombor** dengan penerangan mudah faham, dan tandakan pilihan terbaik di **posisi pertama** dengan **`⭐ [RECOMMENDED]`** + sebab ringkas dalam chat.
4. Untuk widget `ask_user`, guna medan `recommended: true` pada pilihan terbaik — **jangan** tulis perkataan "(Recommended)" dalam label widget MiniMax Code.
5. Wajib letakkan nota pintasan **`Proceed with recommendation`** di bawah blok soalan; jika pengguna balas `Proceed with recommendation`, terus kunci semua pilihan **`⭐ [RECOMMENDED]`** dan sambung.
6. **Maksimum 3 giliran.** Selepas itu tulis draf `mp_XXX_<slug>.md` dan minta sahkan sekali.
7. **Jangan** tanya apa yang fail sudah jawab - soalan itu worthless, baseline sudah jawab.

---

## GILIRAN 1 - IDENTITI & KEGUNAAN

### S1. Nama & kegunaan modul

> **Soalan:** "Modul ini dipanggil apa, dan apakah satu masalah utama yang ia selesaikan?"

Pilihan (contoh - sesuaikan dengan konteks projek):

| Pilihan | Label | Description |
| :--- | :--- | :--- |
| 1 | Laporan jualan | "Analisis jualan, untung, produk paling untung - untuk semakan bulanan" |
| 2 | Pengurusan inventori | "Stok masuk/keluar, amaran stok rendah, kiraan fizikal" |
| 3 | E-resit | "Resit PDF untuk setiap transaksi, boleh hantar melalui WhatsApp" |
| 4 | Laporan kewangan | "Aliran masuk keluar, bayaran tertunggak, hutang lapuk" |

### S2. Siapa guna

> **Soalan:** "Siapa yang akan guna modul ini setiap hari?"

| Pilihan | Label | Description |
| :--- | :--- | :--- |
| 1 | Admin sahaja | "Hanya owner/admin - semua data sensitif" |
| 2 | Admin + staf | "Staf guna operasi harian, admin guna laporan dan konfigurasi" |
| 3 | Semua pengguna | "Termasuk pelanggan atau ejen - modul jadi ciri awam" |

**Nota:** jawapan ini menentukan guard auth dan peranan. Kalau "Admin + staf", tanya dalam giliran
seterusnya apa yang **staf tak boleh** buat dalam modul ini.

---

## GILIRAN 2 - DATA & ALIRAN

### S3. Sumber data

> **Soalan:** "Data mana yang modul ini akan baca?"

| Pilihan | Label | Description |
| :--- | :--- | :--- |
| 1 | Guna jadual sedia ada sahaja | "Tiada jadual baru - modul ini baca data yang dah ada (disyorkan)" |
| 2 | Tambah jadual baru | "Perlukan data sendiri - contoh target jualan, catatan susulan" |
| 3 | Gabungan | "Baca jadual sedia ada + tambah satu jadual untuk metadata modul" |

**Nota teknikal:** Pilihan 2 bawa kos - jadual baru kena ada FK, soft-delete, seed data, dan (kalau
Postgres) policy RLS. Sentiasa tunjuk pilihan 1 dulu kalau data sedia ada memadai.

### S4. Aliran kerja teras

> **Soalan:** "Bila pengguna buka modul ini, apa langkah pertama yang dia buat?"

| Pilihan | Label | Description |
| :--- | :--- | :--- |
| 1 | Lihat senarai + filter | "Papar senarai dengan carian/filter/tarikh" |
| 2 | Rekod baharu | "Terus buka borang untuk tambah rekod baharu" |
| 3 | Dashboard ringkas | "KPI di atas, detail bawah - portray ringkasan status" |
| 4 | Laporan + eksport | "Papar data agregat, muat turun CSV/PDF" |

### S5. Soft delete & kelulusan

> **Soalan:** "Adakah rekod dalam modul ini perlu soft delete (boleh dipulihkan), atau perlu ada kelulusan sebelum dihapus?"

| Pilihan | Label | Description |
| :--- | :--- | :--- |
| 1 | Soft delete sahaja | "Ikut standard sistem - rekod jadi deleted tapi boleh restore (disyorkan)" |
| 2 | Soft delete + kelulusan | "Staff boleh padam, tapi admin kena sahkan sebelum hilang sepenuhnya" |
| 3 | Tiada soft delete | "Rekod kekal - audit trail je yang penting" |

---

## GILIRAN 3 - KEBOLEHAN & BENTUK OUTPUT

### S6. Eksport / integrasi

> **Soalan:** "Perlukah modul ini hantar data keluar - CSV, PDF, emel, WhatsApp?"

| Pilihan | Label | Description |
| :--- | :--- | :--- |
| 1 | Tiada | "Papar dalam aplikasi sahaja" |
| 2 | CSV sahaja | "Muat turun data mentah - paling mudah, tiada dependency" |
| 3 | PDF | "Dokumen formal - guna library standard" |
| 4 | Emel / WhatsApp | "Hantar notifikasi - perlu provider luar (kos + secret), akan tanya sebelum buat" |

### S7. Bentuk paparan

> **Soalan:** "Apa bentuk skrin yang anda perlukan?"

| Pilihan | Label | Description |
| :--- | :--- | :--- |
| 1 | Senarai + detail | "Table senarai, klik masuk detail - paling biasa" |
| 2 | Dashboard | "KPI cards + carta - untuk overview" |
| 3 | Borang-centric | "Terus borang tambah/edit, senarai ringkas" |
| 4 | Gabungan | "Dashboard + senarai + detail (lebih banyak kerja)" |

### S8. Mobile

> **Soalan:** "Adakah modul ini digunakan banyak kali dari telefon?"

| Pilihan | Label | Description |
| :--- | :--- | :--- |
| 1 | Ya, telefon utama | "Mobile-first wajib - kad, bottom nav, tiada table lebar" |
| 2 | Desktop sahaja | "Boleh ada table lebar, tapi tetap kena boleh scroll" |

---

## SOALAN IKHTIAR (hanya bila perlu)

- **"Adakah modul ini perlu data live update?"** - live update tambah kos (WebSocket / polling).
- **"Ada data dari luar sistem yang perlu import?"** - import batch perlu validasi + laporan ralat.
- **"Berapa rekod lebih kurang?"** - menentukan pagination atau tidak.
- **"Perlukah jejak audit siapa ubah apa?"** - ikut standard sistem; kalau ada, guna yang sedia ada.
- **"Nak modul ini halaman penuh atau tab dalam dashboard yang ada?"** - tab lebih murah dan lebih cepat.

---

## CARA BERI CADANGAN

Setiap pilihan **mesti** ada sebab teknikal dalam `description`. Contoh yang bagus:

> **Label:** "Guna jadual `sales_lines` sedia ada"
> **Description:** "Jadual ini sudah ada `unit_price`, `discount_pct` dan FK ke `products` - jadi laporan jualan boleh join terus. Tiada jadual baru, tiada seed data, tiada policy RLS baru untuk ditulis."

Contoh yang salah:

> **Label:** "Guna jadual sedia ada"
> **Description:** "Lebih cepat."

**Peraturan:** cadangan mesti jelas bezanya daripada pilihan lain. Kalau dua pilihan sama sah, gabung jadi satu.
