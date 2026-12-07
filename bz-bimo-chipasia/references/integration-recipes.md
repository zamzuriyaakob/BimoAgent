# Integration Recipes - ikut Builder

Pola integrasi untuk setiap builder BZ. Semak stack dulu dari `package.json` dan `wrangler.toml` - jangan teka.

## Cloudflare Worker + D1 (`bz-bimo-004-cf`)

**Payment lives**: Worker. Order dan status dalam D1.

```
POST /api/checkout
  -> validate order exists dan belum dibayar
  -> create purchase (POST /purchases/) dengan products dari order
  -> simpan purchase_id dan status awaiting_payment dalam D1
  -> return { checkout_url }

POST /api/webhooks/chip
  -> verify signature, update D1: status paid, payment_id, paid_at
```

Kolum tambahan pada jadual orders (SQLite):

```sql
ALTER TABLE orders ADD COLUMN payment_id TEXT;
ALTER TABLE orders ADD COLUMN payment_status TEXT DEFAULT 'unpaid';
ALTER TABLE orders ADD COLUMN paid_at TEXT;
```

Secret: `wrangler secret put CHIP_SECRET_KEY` dan `wrangler secret put CHIP_PUBLIC_KEY`.

## Cloudflare Worker + PostgreSQL (`bz-bimo-004-post`)

Sama seperti D1, tapi guna Hyperdrive untuk sambungan DB. Pastikan role DB **bukan-owner** - policy RLS bergantung pada itu. Update status order dalam transaksi.

## Google Apps Script (`bz-bimo-004-gas`)

- `Code.gs` dapat fungsi `createChipPurchase(order)` yang `UrlFetchApp.fetch` ke `/purchases/`.
- Webhook Apps Script boleh jadi web app endpoint (`doPost`), hanya selepas deploy sebagai Web App dan dikongsi public.
- Hosting webhook lebih weak berbanding Cloudflare Worker. Kalau projek guna GAS, sahkan dulu ada endpoint HTTP awam. Kalau takde, guna `success_callback` sahaja dan polling `GET /purchases/{id}/` dari server sheet.

## Firebase + Cloudflare Pages (`bz-bimo-004-fb`)

- Payment **wajib server-side**. Cloudflare Pages Functions atau Worker berasingan jadi backend CHIP.
- Firestore rules tak boleh percaya status dari client - verify dalam server function.
- Secret: `wrangler secret put` (kalau Pages Functions: `wrangler pages secret put`).

## Pelayan sendiri (Node/Express)

- `CHIP_SECRET_KEY` dalam environment variable - jangan dalam fail.
- webhook route kena dapat raw body: `app.use("/api/webhooks/chip", express.raw({ type: "application/json" }))` sebelum `express.json()` global.
- Simpan purchase reference dalam order table untuk idempotency.

## Checkout UX

- Butang "Bayar" hanya pada item yang perlu bayaran (product, booking, deposit berbayar). Item percuma terus confirm.
- Jumlah dalam sen dihantar ke server, server yang tentukan harga authoritative - jangan percaya harga dari client.
- Tunjuk status: belum bayar, sedang diproses, sudah bayar, gagal.
- Hantar `success_callback` ke route yang tunjuk "Pembayaran berjaya" dan poll status sementara webhook sampai (webhook tetap sumber kebenaran).
