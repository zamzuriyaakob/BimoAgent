# Modul Dispatcher - Pangkalan Data PostgreSQL

Modul ini khusus untuk PostgreSQL standard (provider-agnostic).

---

## Provider Yang Sesuai

| Provider | Nota |
| :--- | :--- |
| Neon | Serverless Postgres, free tier okay untuk PKS. Paling mudah. |
| Supabase Database sahaja | Boleh, tapi jangan guna Supabase Auth/Storage - skill ini bina auth sendiri. |
| AWS RDS / Railway / Azure | Sesuai kalau dah ada akaun korporat. |
| Self-hosted | Sesuai untuk data sensitif kumpulan |

---

## Prasyarat

1. **DATABASE_URL** - satu connection string. Tukar provider = tukar satu baris dalam `.env`.
2. **Role bukan-owner** - WAJIB. Guna role aplikasi (contoh `aph_app`) yang bukan pemilik jadual. Role owner melintas RLS, jadi semua policy tak terpakai dan satu akaun boleh baca data akaun lain.
3. **Extension** - `pgcrypto` atau `pg_trgm` untuk beberapa fungsi; buka dalam panel provider.
4. **SSL mode** - `sslmode=require` untuk Neon/RDS.

```
DATABASE_URL=postgresql://aph_app:PASSWORD@HOST/DATABASE?sslmode=require
```

---

## Autentikasi Sendiri (Bukan Auth Provider)

Skill `bz-bimo-004-post` bina auth sendiri:

- **Password** - bcrypt/argon2 di Worker, hash dalam Postgres.
- **Session** - token dalam cookie httpOnly.
- **RLS** - policy guna session GUC (`app.user_id`), bukan nilai hard-coded.

Set session GUC setiap request:
```sql
SET LOCAL app.user_id = '<user-id>';
```

---

## Mod Binding DB: Hyperdrive atau Direct

Dispatcher kena tetapkan satu daripada dua mod, dan tulis dalam `Stack-Choice.md`:

| Mod | `dbBinding` | Worker sambung macam mana | Sesuai bila |
| :--- | :--- | :--- | :--- |
| Hyperdrive | `hyperdrive` | Hyperdrive tahan connection di edge, ada connection pooling | Sistem tak perlu tukar DB runtime (majoriti kes) |
| Direct | `direct` | Worker sambung terus ke Postgres guna `DATABASE_URL` | Sistem ada modul **DB switcher** — admin boleh tukar DB dari panel |

**Kenapa direct REQUIRED bila ada switcher:** binding Hyperdrive diikat **statik** pada satu pangkalan data semasa `wrangler deploy`. Kalau admin tukar sasaran DB masa runtime, Worker tak boleh tukar ikatan — dia terus sambung DB yang lama, atau jatuh terus ke TCP/TLS tanpa pooling (latency handshake tinggi, dan boleh gagal bila SSL mode tak sepadan).

**Konsekuensi praktikal** — bila `dbBinding = direct`:
- `wrangler.jsonc` **tak ada** blok `hyperdrive`.
- Worker guna `DATABASE_URL` terus; connection string mesti *pooled* untuk trafik biasa.
- Modul `bz-postgres-switcher` yang dibina kemudian boleh tukar sasaran DB tanpa sentuh deploy.

Bila `dbBinding = hyperdrive` (default), `wrangler.local.jsonc` tetap diwujudkan untuk dev tempatan — Hyperdrive hanya boleh reached dari awan, jadi dev lokal kena sambung terus.

---

## Prasyarat Deploy

- **Hyperdrive** - hanya bila `dbBinding = hyperdrive`. `npx wrangler hyperdrive create` sekali, tampal `id` ke `wrangler.jsonc`. Kalau `dbBinding = direct`, langkau Hyperdrive dan guna `DATABASE_URL` terus.
- **Config dev** - `app/worker/wrangler.local.jsonc` (tiada Hyperdrive) mesti wujud supaya dev tempatan boleh sambung terus.
- **Secret** - `DATABASE_URL` dan `JWT_SECRET` guna `wrangler secret put`, jangan tulis dalam `.env.example`.
- **Migrasi** - fail `schema.sql` termasuk RLS policies + seed. Jalankan sekali pada pangkalan data produksi.

---

## Bila Postgresql Mengalahkan D1

- Relasi kompleks, laporan berulang, atau data besar.
- perlu audit trail yang ketat dengan RLS banyak peranan.
- perlu transaksi lintas beberapa jadual yang kompleks.

Bila tidak perlu: sistem CRUD sederhana, satu penggunaadmin, data kecil -> D1 lebih mudah.
