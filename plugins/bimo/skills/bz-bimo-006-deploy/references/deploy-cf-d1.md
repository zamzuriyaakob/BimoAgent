# Deploy - Cloudflare Workers + D1

Urutannya. Setiap command dijalankan agent - pengguna tak copy-paste.

---

## 1. Semak keadaan sekarang

```powershell
npx wrangler whoami
npx wrangler d1 list
```

Kalau nama database dah ada dalam senarai, **jangan** create semula - terus guna `database_id` yang ada.

## 2. Cipta D1 (hanya jika belum ada)

```powershell
npx wrangler d1 create <nama-db>
```

Output ada `database_id`. Masukkan ke `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "<nama-db>"
database_id = "<database_id>"
```

## 3. Terapkan skema + seed

```powershell
npx wrangler d1 execute <nama-db> --remote --file=../schema.sql
```

Nota: `schema.sql` duduk di root projek, `app/` di bawahnya - sebab itu `--file=../schema.sql`.
Skema yang ada `INSERT OR IGNORE` selamat dijalankan berulang kali.

## 4. Set secret

```powershell
"$([System.Guid]::NewGuid().ToString() + [System.Guid]::NewGuid().ToString())" | npx wrangler secret put JWT_SECRET
```

Jangan pernah tulis nilai secret dalam fail, dalam report, atau dalam chat.

## 5. Build

```powershell
npm install
npm run build
```

## 6. Deploy

```powershell
npx wrangler deploy
```

Output ada URL `https://<worker>.<subdomain>.workers.dev`.

## 7. Verify

```powershell
# status deploy
npx wrangler deployments list

# HTTP status
curl -I https://<worker>.<subdomain>.workers.dev

# data seed masuk?
npx wrangler d1 execute <nama-db> --remote --command "SELECT COUNT(*) AS n FROM users"

# endpoint demo
curl https://<worker>.<subdomain>.workers.dev/api/seed
```

## 8. Rollback

- Deploy lama masih ada: `npx wrangler deployments list` -> pilih deployment-id -> `npx wrangler rollback` (kalau ada).
- Data D1: backup sebelum tukar skema - `npx wrangler d1 export <nama-db> --remote --output=backup-YYYYMMDD.sql`.

## Kesilapan Biasa

| Gejala | Punca | Fix |
| :--- | :--- | :--- |
| `database_id` tidak dijumpai | D1 belum dicipta | `npx wrangler d1 create` dulu |
| Halaman putih | SPA routing tak dikonfigurasi | `not_found_handling = "single-page-application"` dalam `[assets]` |
| `JWT_SECRET` undefined | Secret tak set | `wrangler secret put JWT_SECRET` |
| CORS error | Frontend dan Worker domain lain | Guna satu Worker (static assets + API), bukan dua deploy |
| Tiada data dalam paparan | Seed tak dijalankan | `d1 execute --remote --file=../schema.sql` |
