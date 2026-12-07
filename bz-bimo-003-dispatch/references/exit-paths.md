# Laluan Pindah Keluar & Corak Keselamatan Data

Rujukan ini untuk dispatcher dan builder. Gunanya supaya keputusan stack tak ikat projek pada satu vendor - dan supaya data sensitif sentiasa ada pagar.

---

## 1. Kenapa Ini Penting

Kebanyakan projek BZ ada dua syarat pengguna yang sama: (a) kos murah, (b) tak nak terikat vendor. Syarat (b) hanya benar kalau **setiap lapisan ada jalan keluar** - bukan cuma pangkalan data.

Journal yang jujur: satu lapisan yang tiada jalan keluar bermakna satu keputusan yang mungkin kena ditulis semula bila keadaan berubah. Untuk projek PKS, matlamat realistik: **tiada lapisan mengambil masa lebih 1 hari kerja untuk ditukar**, dan tiada data hilang dalam proses.

Tulis dalam `Stack-Choice.md` bukan dokumen panjang - 1-2 baris setiap lapisan: apa alternatifnya, apa yang perlu disimpan supaya pertukaran mudah.

---

## 2. Laluan Pindah Keluar Mengikut Lapisan

| Lapisan | Jika stack sekarang | Alternatif | Seams yang mesti disimpan | Cara pindah |
| :--- | :--- | :--- | :--- | :--- |
| Hos | Cloudflare Workers | Pages (frontend statik), VPS/VM sendiri | Nama host, domain, fail env | Export static assets + pindahkan API; domain tukar DNS |
| Pangkalan data | PostgreSQL (Neon) | Provider Postgres lain (Supabase DB, RDS, Railway), VPS | `DATABASE_URL` standard + `schema.sql`/migrations | `pg_dump` -> import, tukar satu baris env |
| Pangkalan data | D1 (SQLite) | SQLite lain, Turso/libSQL | Skema SQL standard, tanpa fungsi khas D1 | Copy fail `.sqlite` atau dump SQL, ulang skem |
| Auth | Auth sendiri (bcrypt + cookie httpOnly) | Clerk/Auth0/Supabase Auth | Tabel `users` + lajur `password_hash` yang standard | Tambah satu adapter login, hash lama kekal boleh diasah |
| Storan fail | Cloudflare R2 | AWS S3, MinIO (lokal) | Akses guna **API S3** (bukan binding R2 sahaja), nama bucket dalam env | Tukar `S3_ENDPOINT`/`S3_BUCKET` |
| Bayaran | Manual (DuitNow/FPX/transfer) | Gateway (contoh CHIP Collect) | `.env` untuk secret gateway, idempotency key | Tambah adapter payment, webhook -> update bayaran |
| Sheets | Google Sheets | SQLite/Postgres | ID spreadsheet + header tetap | Export ke CSV -> import |

Nota: alternatif di atas ialah arah, bukan janji. Sesuai dengan modul yang dipilih (contoh `dispatch-d1.md` untuk D1, `dispatch-postgres.md` untuk Postgres).

**Bila mana nak tulis ini?**

- Dispatcher: isi seksyen `## Laluan pindah keluar` dalam `Stack-Choice.md` - 1 baris setiap lapisan yang relevan.
- Builder: pastikan kod ikut seams di atas (contoh guna API S3, bukan binding R2 sahaja), supaya jalan keluar tu benar-benar ada, bukan sekadar tertulis.

---

## 3. Corak Keselamatan Data

Corak ini terpakai bila stack ada pangkalan data relasi. Lengkapkan seksyen `## Corak keselamatan data` dalam `Stack-Choice.md` mengikut apa yang memang terpakai.

| Corak | Cara | Kenapa |
| :--- | :--- | :--- |
| Role bukan-owner | Sambungan DB guna role aplikasi (contoh `aph_app`), bukan role pemilik jadual | Role owner melintas RLS - semua policy jadi tak terpakai dan satu akaun boleh baca data akaun lain |
| RLS ikut session | Policy guna session GUC (`SET LOCAL app.user_id = ...`), bukan nilai hard-coded | Isolation ikut login sebenar, bukan ikut parameter yang boleh dipalsukan |
| Rahsia guna secret manager | `wrangler secret put` untuk `JWT_SECRET`/`DATABASE_URL`; `.env.example` hanya ada nama + contoh | Fail rahsia tak masuk git dan tak bocor dalam bundle frontend |
| Cookie httpOnly | Session token dalam cookie `HttpOnly` + `SameSite=Lax` + `Secure` bila HTTPS | JavaScript dalam browser tak boleh baca token |
| Tiada rahsia dalam kod | Tiada `|| 'dev-secret'` atau kredensial tetap dalam Worker | Kalau ada fallback, sistem rasa selamat walaupun rahsia tiada |
| Audit trail | Simpan siapa buat apa (actor + action + entity + timestamp) | Ada jejak bila ada pertikaian atau audit |
| Medan dilindungi | Kemas kini guna lajur kritikal (contoh `total`, `role`) check server-side + trigger DB | Pricing/total tak boleh diubah oleh role pengguna |

**Bila role belum wujud dalam pangkalan data produksi**, jangan anggap ia sudah ada - tulis dalam `## Prasyarat yang perlu diberi pengguna` sebagai item yang perlu dibuat sebelum deploy.

---

## 4. Cara Guna Dalam `Stack-Choice.md`

Contoh ringkas (jangan copy bulat-bulat, sesuaikan dengan stack sebenar):

```markdown
## Laluan pindah keluar

- Hos: Cloudflare Workers -> Pages/VPS; export static assets,domain tukar DNS.
- Pangkalan data: PostgreSQL (Neon) -> provider Postgres lain; tukar `DATABASE_URL`, `pg_dump` -> import.
- Auth: auth sendiri -> Clerk/Auth0 bila perlu; adapter login, `users.password_hash` kekal standard.
- Storan fail: R2 guna API S3 -> tukar `S3_ENDPOINT`/`S3_BUCKET` je.

## Corak keselamatan data

- Sambungan DB: role `aph_app` (bukan owner) - RLS Only.
- RLS ikut session GUC `app.user_id`.
- Rahsia: `wrangler secret put` (`JWT_SECRET`, `DATABASE_URL`), tiada fallback dalam kod.
- Audit trail pada perubahan tempahan, bayaran, dan medan kritikal.
- Medan `total` dan `role` dilindungi server-side + trigger DB.
```

Kekalkan ayat Bahasa Melayu biasa, bukan Bahasa Melayu rasmi.