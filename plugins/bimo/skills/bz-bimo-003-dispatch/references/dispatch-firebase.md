# Modul Dispatcher - Pangkalan Data Firestore

Modul ini khusus untuk Firebase (Firestore + Auth + Storage).

---

## Bila Firestore Sesuai

- Data real-time: chat, notifikasi live, dashboard yang berubah tanpa refresh.
- Auth pengguna melalui Firebase Auth (email, Google, phone).
- Storan fail pengguna melalui Firebase Storage.
- Developers yang dah biasa Firebase.

## Bila Bukan

- Laporan SQL yang kompleks: Firestore bukan SQL - agregasi cross-collection perlu tulis sendiri.
- Butuh transaksi multi-dokumen yang kompleks.
- nak elak vendor lock-in sepenuhnya.

---

## Prasyarat

1. **Projek Firebase** - `firebase login`, `firebase use <project-id>`.
2. `firestore.rules` - mesti ditulis (skill `bz-bimo-004-fb` jana).
3. `storage.rules` - jika guna upload fail.
4. **.env** - `VITE_FIREBASE_*` untuk frontend. API key Firebase frontend bukan rahsia, tetapi rules yang melindungi data.
5. **Billing** - Blaze plan diperlukan untuk fungsi server-side (Functions, Cloud Scheduler).

---

## Akses API

- Frontend guna SDK Firebase terus (`firestore`, `firebase/auth`) - tak ada API key rahsia dalam frontend.
- `public/_redirects` - `/* /index.html 200` untuk SPA routing.

---

## Nota

- Emulator `firebase emulators:start` untuk test lokal - elak consume quota.
- Rules akan terus halang data sendiri - test dengan akaun sebenar, bukan admin SDK.
- Mapping builder: `bz-bimo-004-fb`.
