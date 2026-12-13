# 🩺 Panduan Diagnosis & Penyelesaian Isu Firebase Tersekat (Pending / Hang)

Dokumen rujukan ini merangkumi punca lazim mengapa aplikasi web React + Vite tersekat pada status *Pending*, memuatkan tanpa henti (*infinite spinner*), atau gagal berhubung dengan Firebase.

---

## 1. Isu: Skrin Tersangkut "Memuatkan..." (Infinite Spinner)
* **Punca:**
  * Fail `.env` belum wujud atau nilai `VITE_FIREBASE_API_KEY` kosong.
  * `AuthContext.jsx` menunggu `onAuthStateChanged` yang tidak pernah memulangkan maklum balas kerana SDK tidak dapat memulakan sesi dengan kunci yang tidak sah.
* **Penyelesaian:**
  * Pastikan kod mengesahkan `isConfigured` terlebih dahulu. Jika tidak dikonfigurasi, segera hentikan mod `loading` (`setLoading(false)`).
  * Lengkapkan fail `.env` dengan 6 pembolehubah persekitaran yang sah.

---

## 2. Isu: Permintaan Network Kekal Status `(pending)`
* **Punca:**
  * Pelayar web (khususnya pelayar dengan perlindungan privasi ketat seperti **Brave Browser** atau pelanjutan adblocker seperti **uBlock Origin**, **AdBlock Plus**) mengesan domain Google Identity (`identitytoolkit.googleapis.com`) atau Firestore sebagai penjejak pihak ketiga lalu menyekatnya (*blocked / pending*).
* **Penyelesaian:**
  * Matikan *Shield* atau *Adblocker* untuk alamat pembangunan tempatan (`http://localhost:5173`).
  * Buka permohonan dalam tab *Incognito / Private Window* tanpa sebarang pelanjutan browser pihak ketiga.

---

## 3. Isu: Ralat `FirebaseError: [code=permission-denied]: Missing or insufficient permissions`
* **Punca:**
  * Pangkalan data Firestore dicipta dalam *Production Mode* dengan peraturan lalai `allow read, write: if false;`.
  * Pengguna belum menerbitkan fail `firestore.rules` projek.
* **Penyelesaian:**
  * Buka **Firebase Console ➔ Firestore Database ➔ tab Rules**.
  * Salin dan tampal kandungan daripada `outputPRD/[nama-projek]/firestore.rules`.
  * Klik butang **Publish**.

---

## 4. Isu: Ralat `auth/operation-not-allowed`
* **Punca:**
  * Pembekal log masuk emel dan kata laluan (*Email/Password provider*) belum dihidupkan di Firebase Console.
* **Penyelesaian:**
  * Buka **Firebase Console ➔ Authentication ➔ tab Sign-in method**.
  * Klik **Email/Password** ➔ Aktifkan toggle **Enable** ➔ Klik **Save**.

---

## 5. Isu: Ralat `auth/unauthorized-domain`
* **Punca:**
  * Domain aplikasi (contohnya domain Cloudflare Pages seperti `projek-anda.pages.dev`) belum didaftarkan dalam senarai domain yang sah.
* **Penyelesaian:**
  * Buka **Firebase Console ➔ Authentication ➔ tab Settings ➔ Authorized domains**.
  * Klik butang **Add domain** dan masukkan nama domain aplikasi anda.

