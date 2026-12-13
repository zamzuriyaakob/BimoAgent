# Deploy - Cloudflare Workers + PostgreSQL

---

## 1. Semak keadaan

```powershell
npx wrangler whoami
npx wrangler hyperdrive list
```

## 2. EnsureHyperdrive (hanya bila `dbBinding = hyperdrive`)

**Baca `Stack-Choice.md` dulu.** Kalau `dbBinding = direct` — **langkau seksyen ni sepenuhnya**: Worker sambung terus guna `DATABASE_URL` dan `wrangler.jsonc` memang tak ada blok `hyperdrive`.

```powershell
npx wrangler hyperdrive create <nama-hyperdrive> --connection-string="<DATABASE_URL>"
```

Output ada `id`. Masukkan ke `wrangler.jsonc`:

```jsonc
{
  "hyperdrive": [
    {
      "binding": "HYPERDRIVE",
      "id": "<id>"
    }
  ]
}
```

## 3. Set secret

```powershell
"<DATABASE_URL>" | npx wrangler secret put DATABASE_URL
"<secret>" | npx wrangler secret put JWT_SECRET
```

## 4. Jalankan migrasi / skema

Jalankan `schema.sql` (jadual + RLS policies + seed) ke pangkalan data. Cara bergantung pada provider:

- **Neon** - panel SQL, atau `psql` dengan `DATABASE_URL`.
- **CLI lokal** - `psql "$env:DATABASE_URL" -f ..\schema.sql`.

Kalau ada `psql`, guna. Kalau takde, beritahu pengguna apa yang perlu dijalankan manual - jangan diam-diam skip.

## 5. Build dan deploy

```powershell
npm install
npm run build
npx wrangler deploy
```

**Deploy mesti guna `wrangler.jsonc` (default).** JANGAN `--config wrangler.local.jsonc` — itu config dev tanpa Hyperdrive. Kalau `dbBinding = direct`, `wrangler.jsonc` tiada blok `hyperdrive` — itu betul, bukan salah.

## 6. Verify

- `npx wrangler deployments list`
- `curl -I <worker-url>`
- Test login - session cookie httpOnly kena ada.
- Semak RLS: log masuk sebagai user biasa, cuba baca baris user lain - kena DENIED.

## 7. Rollback data

- Before migrasi besar: `pg_dump` ke fail lokal.
- Cloudflare Workers rollback: `npx wrangler rollback` (kalau ada).

## Peringatan

- Sambungan DB WAJIB guna role **bukan-owner** (`aph_app`). Role owner melintas RLS - semua policy tak terpakai.
- Jangan hard-code connection string dalam `wrangler.jsonc`.Secret je.
