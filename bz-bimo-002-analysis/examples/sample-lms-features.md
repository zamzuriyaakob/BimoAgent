# Contoh Pelaksanaan `BimoAppsFeatures`: Sistem Pengurusan Pembelajaran (LMS)

Contoh ini menunjukkan kualiti sasaran bagi `outputPRD/[nama-projek]/AppFeatures.md` yang menggabungkan pemodelan produk (*Success Metrics*, *UX Nodes*, *MoSCoW*) dengan piawaian kejuruteraan BZAcademy (*CRUD + Recycle Bin + Refresh*, *Mobile-First*, & *Dwi-Format Aliran Sistem*).

---

## 🎯 1. Latar Belakang, Objektif & Metrik Kejayaan (Success Metrics)

* **Penyataan Masalah:** Pusat latihan PKS sukar mengurus pendaftaran kursus, menjejak kemajuan video pelajar, dan mengeluarkan sijil secara manual melalui WhatsApp.
* **Matlamat Produk:** Menyediakan platform pembelajaran kendiri mesra telefon pintar dengan pengesahan pembayaran, kuiz automatik, dan penjanaan e-sijil berverifikasi QR.

| Metrik Kejayaan | Definisi / Cara Ukur | Sasaran Awal |
| :--- | :--- | :--- |
| **Masa Pendaftaran (Onboarding)** | Masa dari pilih kursus hingga akses video pertama dibuka | `< 60 saat` |
| **Kadar Penyelesaian Kursus** | Peratus pelajar yang menamatkan `100%` modul & lulus kuiz | `≥ 75%` |
| **Masa Pengeluaran Sijil** | Masa penjanaan e-sijil PDF selepas lulus kuiz akhir | `Serta-merta (< 3 saat)` |

---

## 🌟 2. Titik Pengalaman Utama (Key Experience Nodes) & Laluan Interaksi

* **Onboarding (Pengalaman Kali Pertama):** Pelajar boleh terus log masuk menggunakan Google atau menekan butang **"Akaun Demo / Muat Data Demo"** untuk melihat katalog kursus contoh tanpa borang panjang.
* **Aha Moment (Titik Nilai Teras):** Detik pelajar menjawab kuiz akhir, mendapat markah lulus serta-merta, dan memuat turun e-sijil PDF rasmi lengkap dengan kod QR pengesahan.
* **Retention (Pendorong Ulang Guna):** Bar kemajuan visual (`% selesai`), sambung semula video pada saat terakhir ditonton (*auto-resume*), dan lencana pencapaian.
* **Laluan Cabang / Kes Luar Jangka (*Edge Cases*):**
  * *Bayaran Gagal / Tertangguh:* Simpan status pesanan sebagai `Pending Payment` dan benarkan cubaan semula atau muat naik resit manual.
  * *Markah Kuiz < 80%:* Paparkan ulasan topik yang salah dan benarkan ulangan kuiz mengikut had yang ditetapkan pengajar.

---

## 🧩 3. Matriks Modul, Ciri & Kawalan Rekod (CRUD + Recycle Bin + Refresh)

| Modul / Entiti | Peranan Terlibat | Ciri-Ciri Utama | Kawalan Rekod (CRUD + Recycle Bin + Refresh) |
| :--- | :--- | :--- | :--- |
| **Autentikasi & Profil** | Pelajar, Pengajar, Admin | Log masuk, kemas kini profil, akaun demo 1-klik. | Add, Edit, Soft Delete (Recycle Bin), Restore (Admin), Refresh |
| **Katalog & Kursus** | Pengajar, Admin, Pelajar | Senarai kursus, harga, silibus, status terbitan. | Add, Edit, Soft Delete (Recycle Bin), Restore & Padam Kekal (Admin), Refresh |
| **Pendaftaran & Transaksi** | Pelajar, Admin | Pembayaran yuran (FPX/Resit), pengesahan enrolmen. | Add, Edit Status, Soft Delete (Recycle Bin), Restore (Admin), Refresh |
| **Bilik Pembelajaran & Kuiz** | Pelajar, Pengajar | Pemain video, muat turun nota PDF, kuiz bermasa, semakan markah automatik. | Add, Edit Soalan/Modul, Soft Delete (Recycle Bin), Restore, Refresh |
| **E-Sijil Digital** | Pelajar, Sistem, Admin | Jana e-sijil PDF automatik + kod QR semakan ketulenan. | Create, Re-issue/Update, Revoke ke Recycle Bin, Restore (Admin), Refresh |

---

## 📌 4. Penentuan Prioriti Skop (MoSCoW) & Sempadan Sistem

* **Must-Have (Wajib MVP - Fasa 1):** Autentikasi mengikut peranan, Katalog & Pendaftaran Kursus, Pemain Video + Penjejak Kemajuan `%`, Kuiz Automatik, Penjanaan E-Sijil QR, serta operasi penuh **Add/Edit/Delete (Recycle Bin)/Restore/Refresh** dan butang **Muat Data Demo**.
* **Should-Have (Penting - Fasa 2):** Ruangan soal jawab (Q&A) di bawah setiap modul video dan laporan analitik kutipan yuran bulanan.
* **Could-Have (Nilai Tambah - Fasa 3):** Sistem kupon diskaun kombo dan papan pendahulu (*leaderboard*) pelajar.
* **Won't-Have (Secara Eksplisit Tidak Dibuat Sekarang & Sebab):**
  * *Penstriman Video Langsung (Live Streaming Terbina Dalam):* Ditangguhkan kerana kos lebar jalur tinggi; pengajar boleh menyematkan pautan Zoom/YouTube Live jika perlu.
  * *Aplikasi Natif iOS/Android Berasingan:* Digantikan dengan aplikasi web responsif **Mobile-First (`360px–430px`)** yang boleh diakses terus dari pelayar telefon.

---

## 📊 5. Format 1: Mermaid Diagram (Aliran Keseluruhan LMS)

```mermaid
flowchart TD
    Start(["Mula: Pengguna Layari Platform LMS"]) --> RoleCheck{"Pilih Tindakan / Peranan"}

    RoleCheck -->|"Pelajar"| Browse["1. Teroka Katalog Kursus"]
    Browse --> Payment["2. Bayar Yuran / Pengesahan Pendaftaran"]
    Payment --> PaymentSuccess{"Bayaran Sah?"}
    PaymentSuccess -->|"Gagal"| RetryPayment["Simpan Status Pending & Cuba Semula"]
    RetryPayment --> Payment
    PaymentSuccess -->|"Berjaya"| Learn["3. Tonton Video & Kemas Kini Kemajuan (%)"]

    Learn --> QuizCheck{"Semua Modul Selesai?"}
    QuizCheck -->|"Belum"| Learn
    QuizCheck -->|"Ya"| TakeQuiz["4. Jawab Kuiz Akhir"]

    TakeQuiz --> ScoreCheck{"Skor >= 80%?"}
    ScoreCheck -->|"Gagal"| Retake["Ulang Kuiz & Semak Nota"]
    Retake --> TakeQuiz
    ScoreCheck -->|"Lulus"| GenCert["5. Jana E-Sijil PDF + QR Pengesahan"]

    RoleCheck -->|"Pengajar / Admin"| ManageCourse["Urus Kursus, Kuiz & Rekod (CRUD + Recycle Bin + Refresh)"]
    ManageCourse --> Browse
```

---

## 📦 6. Format 2: Box Flow Chart (Seni Bina 4 Fasa)

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. INPUT & PENCETUS (Pelajar / Pengajar / Admin)                            │
│  ├─ Pelajar: Pilih kursus, bayar yuran, tonton modul, hantar jawapan kuiz   │
│  └─ Admin/Pengajar: Tambah/Edit kursus, urus Recycle Bin, klik Refresh      │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2. PEMPROSESAN & LOGIK BISNES                                               │
│  ├─ Semakan RBAC (Pelajar vs Pengajar vs Admin)                             │
│  ├─ Pengiraan % kemajuan modul & pemarkahan automatik kuiz (Lulus >= 80%)   │
│  └─ Penjanaan kod unik verifikasi QR untuk E-Sijil                          │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3. PANGKALAN DATA & STORAN                                                  │
│  ├─ Jadual/Koleksi: users, courses, lessons, enrollments, quiz_attempts     │
│  └─ Sokongan Soft Delete (is_deleted / Recycle Bin) & Seed Data Demo        │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 4. OUTPUT & PAPARAN (Mobile-First 360px–430px)                              │
│  ├─ Antaramuka Bilik Belajar (Bottom Nav, Card Stack, Bottom Sheet Modal)   │
│  └─ Muat turun E-Sijil PDF rasmi & Papan Pemuka Analitik Admin              │
└─────────────────────────────────────────────────────────────────────────────┘
```
