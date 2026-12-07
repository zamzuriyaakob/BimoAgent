# 🔌 BZ-Connect Firebase (`bz-connect-fb`)

Kemahiran khusus untuk mengurus, membaiki, dan menyambungkan sebarang aplikasi web (React + Vite + Tailwind) ke pangkalan data **Google Firebase** (Auth, Firestore, Storage) dengan sifar pening kepala berkaitan fail `.env` dan isu skrin tergantung (*pending/loading*).

---

## 📖 Panduan Visual HTML Rasmi (Universal)

Panduan visual interaktif lengkap (Langkah 1 hingga 7 dari sifar ke sistem hidup) boleh dibuka terus di pelayar web:
* 🌐 **[FirebaseSetupGuide.html](../../bz-connect-fb/resources/FirebaseSetupGuide.html)** — *(fail panduan dalam skill ini; sertakan juga sebagai lampiran `<deliver-assets>` supaya pengguna boleh buka terus)*

---

## 🚀 Cara Memanggil Kemahiran Ini

Pengguna boleh memanggil kemahiran ini dengan menaip arahan seperti:

* *"Gunakan bz-connect-fb untuk connect kan projek ke firebase."*
* *"Tolong setup .env firebase untuk projek [nama-projek]."*
* *"Sistem aku stuck pending bila connect firebase, tolong selesaikan guna bz-connect-fb."*
* *"Aku ada firebaseConfig ni: [tampal kod] tolong siapkan .env."*

---

## 🛠️ Apa yang Diuruskan oleh Kemahiran Ini

1. **Auto-Detect Projek:** Mengesan sebarang projek webapp di `outputPRD/[nama-projek]/app/`.
2. **Setup `.env` Pintar:** Menukar kod snippet `firebaseConfig` daripada Firebase Console menjadi fail `.env` yang sah secara automatik.
3. **Penyelesaian Isu Tergantung (*Zero-Hang*):** Membaiki kod `AuthContext.jsx` dan `firebase.js` supaya aplikasi tidak tersangkut pada skrin *loading/spinner*.
4. **Deploy Peraturan Keselamatan:** Memastikan `firestore.rules` dan `storage.rules` dipasang dengan betul.
5. **Semakan Prasyarat:** Memastikan Email/Password auth, Firestore database, dan Authorized Domains diaktifkan di Firebase Console.

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-17
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-11-26
- **Versi Ejen:** v2.1.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-17 | v1.0.0 | Kelahiran awal helper integrasi Firebase `.env` & Rules | BZAcademy |
| 2026-11-18 | v2.0.0 | Baiki teks `agent.md` & selaras ejen portable | BZAcademy |
| 2026-11-26 | v2.0.0 | Selaraskan rujukan builder ke `bz-bimo-004-fb` | bz-bimo-manage-agent |
| 2026-11-26 | v2.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
