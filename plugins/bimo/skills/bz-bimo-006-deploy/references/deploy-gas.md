# Deploy - Google Apps Script + Google Sheets

Deploy GAS tak guna wrangler. Kaedah berbeza.

---

## 1. Sahkan structure

- `Code.gs` - enjin API.
- `struktur.gs` - setup sheet + demo data.
- `index.html` - frontend.

## 2. Upload ke Apps Script

Pilihan:

- **clasp** (npm `@google/clasp`): `npx clasp login` sekali, `npx clasp push`.
- **Manual**: buka script.google.com, create project baru, salin `Code.gs` dan `struktur.gs`, paste.

## 3. Jalankan struktur sekali

Dalam editor Apps Script, pilih fungsi `setupSheet()` (atau nama sebenar dalam `struktur.gs`) dan Run sekali. Google akan minta authorization - approve.

## 4. Deploy sebagai Web App

1. `Deploy` -> `New deployment` -> `Web app`.
2. **Execute as:** `Me` (atau Organization jika ada domain).
3. **Who has access:** `Anyone` (untuk URL awam) atau `Anyone with Google account` (untuk dalaman).
4. Deploy, salin URL Web App.

## 5. Verify

- Buka URL Web App - halaman login kena load.
- Log masuk dengan Google account.
- Semak data demo masuk dalam sheet.

## 6. Kemas kini selepas edit

```powershell
npx clasp push
```

UBSAN pa deploy semula sebagai versi baru - URL **bertukar** setiap kali buat deployment baru dengan versi baru. Update bookmark / link yang diberi kepada user.

## Catatan

- Setiap edit perlu deploy semula - user tak nampak perubahan automatik.
- Jangan letak rahsia dalam `Code.gs` - semua orang dengan akses script boleh baca source.
- Had kuota Sheets: jangan loop terlalu banyak request dalam `Code.gs`.
