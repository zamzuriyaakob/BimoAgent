# Deploy - Cloudflare Pages + Firebase

---

## 1. Prasyarat

- Prasyarat: `wrangler whoami` - emel akaun Cloudflare aktif mesti akaun sasaran projek (jika tidak, rujuk `bz-bimo-006-deploy` Langkah 3).
- Akaun Firebase dengan projek aktif.
- `firebase login` sudah dibuat (sekali sahaja).

## 2. Ensure env lengkap

Bandingkan `.env.example` dengan `.env`:

```powershell
# .env ada nilai sebenar; .env.example ada placeholder
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Isi `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.

## 3. Deploy rules Firebase

```powershell
firebase deploy --only firestore:rules
firebase deploy --only storage
```

## 4. Build

```powershell
npm install
npm run build
```

## 5. Deploy Pages

```powershell
npx wrangler pages project create <nama-projek> --production-branch=main
npx wrangler pages deploy dist --project-name=<nama-projek>
```

Command `pages project create` hanya sekali; langkau jika projek sudah wujud (`npx wrangler pages project list`). `<nama-projek>` = slug projek (sama seperti dalam `guide.md`).

## 5A. Authorized Domains Firebase (WAJIB, manual)

Agent tak boleh melakukan ini. Minta pengguna: *Firebase Console → Authentication → Settings → Authorized domains → Add domain → `<nama-projek>.pages.dev`*. Tanpa ini login produksi gagal. Tandakan `guide.md` selepas pengguna sahkan: `guide-progress.mjs tick outputPRD/<nama-projek> --key authorized-domains`.

## 6. Verify

- Buka URL `https://<project>.pages.dev`.
- Test login dengan akaun sebenar (rules akan halak data sendiri).
- Semak console browser - 0 error.

## Catatan

- Pages preview deploy: `npx wrangler pages deploy dist --branch=preview` untuk semak sebelum production.
- Tiap kali rules berubah, deploy rules dulu - frontend tak kompil rules.
