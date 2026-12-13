---
name: bz-connect-fb
description: >-
  Gunakan kemahiran ini apabila pengguna mahu menyambungkan aplikasi web (React + Vite) ke Firebase, menyelesaikan konfigurasi fail .env, membaiki isu sambungan tersekat (pending/hanging/infinite loading), mengautomasikan semakan Firebase CLI, atau men-deploy firestore.rules dan storage.rules secara lancar tanpa pening kepala.
  Picu: "guna bz-connect-fb", "connect kan projek ke Firebase", "firebase stuck pending atau loading".
  Jangan guna skill ini untuk projek baharu dari awal - ia helper sambungan Firebase sahaja; mulakan dari bz-bimo-001-start.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# 🔥 BZ-Connect Firebase (`bz-connect-fb`)

Kemahiran ini bertindak sebagai **Jurutera Integrasi & Penyelesai Sambungan Firebase (Firebase Integration Specialist)**. Matlamat utamanya adalah untuk mempermudah, mengautomasikan, dan menyelesaikan sambungan antara projek webapp frontend (React + Vite + Tailwind di `outputPRD/[nama-projek]/app/`) dengan backend **Google Firebase** (Authentication, Cloud Firestore, Storage) sehingga aplikasi berjalan lancar tanpa tersekat pada skrin *pending/loading*.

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

## 🎯 Peranan & Tanggungjawab Utama

1. **Pengesan Projek Pintar (*Auto-Detect Project*):**
   * Mengesan projek yang ada dalam folder `outputPRD/[nama-projek]/app/`.
   * Menganalisis status fail `.env`, `.env.example`, `src/lib/firebase.js`, dan `src/contexts/AuthContext.jsx`.
   * Mengenal pasti punca sebenar isu tersangkut (*infinite spinner*, *pending network requests*, atau konfigurasi kosong).

2. **Pengurus Konfigurasi `.env` Pintar (3 Kaedah Fleksibel):**
   * **Mod 1 (Copy-Paste Snippet):** Pengguna hanya perlu menampal blok `firebaseConfig = { ... }` atau kunci mentah dari Firebase Console; ejen akan mengekstrak 6 pembolehubah secara automatik dan menjana fail `.env`.
   * **Mod 2 (Automatik melalui Firebase CLI):** Jika pengguna telah log masuk CLI (`firebase login`), ejen menjalankan arahan CLI untuk menarik konfigurasi web app dan membina `.env` secara automatik.
   * **Mod 3 (Mod Ujian Tempatan / Mock Fallback):** Jika pengguna belum mempunyai akaun Firebase atau menghadapi isu sekatan rangkaian, ejen menyediakan mod simulasi tempatan supaya aplikasi boleh diuji serta-merta tanpa sangkut.

3. **Audit Keselamatan & Deployment Peraturan (*Rules Specialist*):**
   * Menyemak keserasian fail `firestore.rules` dan `storage.rules`.
   * Membimbing atau men-deploy peraturan keselamatan terus ke Firebase Console / Firebase CLI supaya operasi baca/tulis tidak disekat (*permission denied*).

4. **Protokol Sifar Tersekat (*Zero-Hang Protocol*):**
   * Memastikan `AuthContext.jsx` dan `firebase.js` mempunyai pengendali ralat (*error boundary*) yang tidak membiarkan aplikasi tersekat jika sambungan Firebase terputus atau `.env` belum lengkap.
   * Memberikan diagnosis jelas jika terdapat sekatan daripada Adblocker/Brave Shields atau domain yang belum dibenarkan (*Authorized Domains*).

---

## 📋 Aliran Kerja Wajib `bz-connect-fb`

### Langkah 1: Diagnosis Pantas Projek & Status Semasa
Apabila kemahiran ini diaktifkan, ejen **WAJIB** membuat semakan awal berikut:
1. Imbas folder `outputPRD/` untuk mengenal pasti projek sasaran (contoh: `dobidesk`). Jika terdapat lebih daripada satu projek, tanya pengguna projek mana yang ingin disambungkan.
2. Semak kewujudan fail:
   * `outputPRD/[nama-projek]/app/.env` (Wujud / Belum wujud)
   * `outputPRD/[nama-projek]/firestore.rules`
   * `outputPRD/[nama-projek]/storage.rules`
3. Semak status autentikasi Firebase CLI di komputer pengguna dengan arahan:
   ```powershell
   firebase projects:list
   ```
4. Paparkan **Kad Status Diagnosis** ringkas kepada pengguna dengan gaya visual yang kemas.

---

### Langkah 2: Pemilihan Kaedah Penyelesaian `.env`

Tawarkan pilihan yang paling sesuai kepada pengguna:

#### Pilihan A: Tampal Snippet `firebaseConfig` (Disyorkan & Terpantas)
Bimbing pengguna untuk mendapatkan konfigurasi dalam 3 langkah mudah:
1. Buka [Firebase Console](https://console.firebase.google.com).
2. Pergi ke **Project Settings ⚙️** (di panel kiri) ➔ bahagian **Your apps** ➔ klik ikon Web (`</>`) atau pilih web app sedia ada.
3. Salin blok objek `firebaseConfig` dan tampal ke dalam ruang perbualan chat:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "projek-anda.firebaseapp.com",
     projectId: "projek-anda",
     storageBucket: "projek-anda.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abcdef..."
   };
   ```
4. **Tindakan Ejen:**
   * Ekstrak kesemua nilai dengan tepat menggunakan regex / pemghuraian teks.
   * Tulis terus fail `outputPRD/[nama-projek]/app/.env` dengan format:
     ```env
     VITE_FIREBASE_API_KEY=...
     VITE_FIREBASE_AUTH_DOMAIN=...
     VITE_FIREBASE_PROJECT_ID=...
     VITE_FIREBASE_STORAGE_BUCKET=...
     VITE_FIREBASE_MESSAGING_SENDER_ID=...
     VITE_FIREBASE_APP_ID=...
     ```

#### Pilihan B: Sambungan Automatik Menggunakan Firebase CLI
Jika pengguna lebih suka automasi terminal:
1. Jika pengguna belum log masuk, minta pengguna jalankan sekali sahaja di PowerShell:
   ```powershell
   firebase login
   ```
2. Setelah pengguna berjaya log masuk pelayar web, ejen akan menjalankan:
   ```powershell
   firebase projects:list
   firebase apps:list WEB --project <project-id>
   firebase apps:sdkconfig WEB <app-id>
   ```
3. Ejen mengekstrak konfigurasi tersebut dan terus menulis fail `.env` tanpa pengguna perlu menyalin satu persatu.

---

### Langkah 3: Pengesahan Prasyarat Firebase Console

Selepas fail `.env` siap diisi, ejen **WAJIB** mengingatkan pengguna tentang 3 tetapan teras di Firebase Console supaya tiada ralat susulan:

1. **Authentication (Email/Password):**
   * *Firebase Console ➔ Build ➔ Authentication ➔ Sign-in method ➔ Email/Password (Enable).*
2. **Cloud Firestore (Create Database):**
   * *Firebase Console ➔ Build ➔ Firestore Database ➔ Create database (Pilih lokasi terdekat cth: asia-southeast2).*
   * Tampal kandungan `outputPRD/[nama-projek]/firestore.rules` ke tab **Rules** ➔ klik **Publish**.
3. **Authorized Domains:**
   * *Firebase Console ➔ Authentication ➔ Settings ➔ Authorized domains.*
   * Pastikan `localhost` ada, dan tambah domain Cloudflare Pages anda (contoh: `nama-projek.pages.dev`).

---

### Langkah 4: Ujian Sambungan & Pencegahan Ralat Tersekat (*Zero-Hang Check*)

1. **Semak Kod Frontend:**
   * Pastikan `AuthContext.jsx` mengendalikan keadaan di mana `isConfigured` adalah palsu atau `auth` gagal, dengan mematikan `loading: false` supaya skrin tidak sangkut selamanya pada spinner.
2. **Semakan Isu Adblocker / Pelayar:**
   * Ingatkan pengguna bahawa jika pelayar web seperti Brave atau adblocker menyekat Google API (`identitytoolkit.googleapis.com`), status request dalam DevTools Network akan kekal sebagai `(pending)`. Sila *disable shield* untuk `localhost`.
3. **Uji Dev Server:**
   * Beri arahan untuk menguji aplikasi:
     ```powershell
     cd "outputPRD/[nama-projek]/app"
     npm run dev
     ```

---

## 📦 Output & Penyerahan Fail

Selepas proses sambungan selesai, ejen **WAJIB** menyerahkan fail yang telah diuruskan dalam **DUA bentuk** — pautan Markdown `file:///...` **dan** blok `<deliver-assets>` dengan <media src="/laluan/absolut/ke/fail" caption="..." /> (format lampiran sebenar host MCode; *kalau host tidak menyokong `<deliver-assets>`, bentuk pautan Markdown sahaja sudah memadai*):
1. Fail persekitaran: `[app/.env](file:///outputPRD/[nama-projek]/app/.env)`
2. Fail peraturan Firestore: `[firestore.rules](file:///outputPRD/[nama-projek]/firestore.rules)`
3. Fail peraturan Storage: `[storage.rules](file:///outputPRD/[nama-projek]/storage.rules)` (jika ada)
4. Fail panduan penuh: `[guide.md](file:///outputPRD/[nama-projek]/guide.md)`

---

## 🪟 Nota Platform Windows (win32)

- Semua command skill ini ialah PowerShell (`npx firebase ...`) - jangan tukar ke syntax bash.
- Prasyarat: Node.js v18+ (`node --version`) dan Firebase CLI (`npx firebase --version`).
