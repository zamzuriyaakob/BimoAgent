# Modul Dispatcher - Pangkalan Data Google Sheets

Modul ini khusus untuk Google Apps Script + Google Sheets + Google Drive.

---

## Bila Sheets Sesuai

- Sistem dalaman kecil untuk 1-5 pengguna.
- Pengguna sudah selesa dengan spreadsheet.
- Kos paling sifar - tiada hosting, tiada server, tiada pangkalan data.
- Tak perlu autentikasi kompleks (Google Account jadi login).

## Bila Bukan

- Banyak pengguna serentak (ada had kuota Sheets).
- Data besar atau relasi kompleks.
- Perlu audit trail atau versioning.
- Perlu offline sync.

---

## Prasyarat

1. **Google Account** - spreadsheet dikongsi dalam drive yang betul.
2. **Spreadsheet ID** - bahagian panjang dalam URL. Format: `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`.
3. **Folder Drive** - untuk storan fail. `DriveApp.getFolderById(folderId)`.
4. **Deploy sebagai Web App** - `Deploy > New deployment > Web app`, jalankan sebagai "Anyone with the link" (atau domain Organization jika ada).

---

## Had Kuota (Ingat)

- Setiap skrip baca/tulis Google Sheets ada had harian.
- Apps Script ada had masa eksekusi.
- Jangan letak data besar dalam sel tunggal - satu cell had 50,000 aksara.

Petua: bina `struktur.gs` yang sediakan header + sample rows, dan `Code.gs` yang hanya baca/tulis range tertentu.

---

## Mapping Builder

`bz-bimo-004-gas` - output: `PRD.md`, `Code.gs`, `struktur.gs`, `index.html`, `guide.md`.

## Nota

- Skill `bz-bimo-004-gas` ada wizard yang tanya nama spreadsheet dan folder, dengan pilihan auto-create atau guna sheet yang sedia ada.
- Jangan letak rahsia dalam `Code.gs` - semua orang dengan akses script boleh baca.
