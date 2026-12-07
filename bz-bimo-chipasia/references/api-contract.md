# API Contract - CHIP Collect

Sumber kebenaran: OpenAPI spec `https://docs.chip-in.asia/openapi/chip-collect.yaml`.
**Jangan ingat path.** Kalau path tidak ada dalam spec, ia tidak wujud.

## Konvensyen

- Base URL: `https://gate.chip-in.asia/api/v1`
- Path resource: **jamak + slash hujung** (`/purchases/{id}/`, bukan `/purchase/{id}`)
- Auth setiap request: `Authorization: Bearer <CHIP_SECRET_KEY>`
- `Content-Type: application/json`
- Semua endpoint perlukan bearerAuth.

## Endpoint yang kerap guna

| Method | Path | Guna untuk |
| :--- | :--- | :--- |
| POST | `/purchases/` | Cipta purchase, dapat `checkout_url` |
| GET | `/purchases/{id}/` | Semak status server-side (sumber kebenaran) |
| POST | `/purchases/{id}/refund/` | Refund penuh atau separa |
| POST | `/purchases/{id}/capture/` | Tahan (skip_capture=true) - capture kemudian |
| POST | `/purchases/{id}/release/` | Release hold |
| POST | `/purchases/{id}/cancel/` | Batal purchase |
| POST | `/purchases/{id}/mark_as_paid/` | Tandai paid (merchant berkuasa) |
| GET | `/public_key/` | Public key untuk verifikasi webhook |
| GET/POST | `/webhooks/` | Senarai / cipta webhook |
| GET/PATCH/DELETE | `/webhooks/{id}/` | Urus webhook |
| GET | `/clients/` | Senarai pelanggan |
| GET | `/payment_methods/` | Kaedah bayaran yang disokong |
| GET | `/account/json/balance/` | Baki akaun |
| GET | `/company_statements/` | Penyata akaun |

Spec YAML ada 23 paths penuh - rujuk fail itu bila ada endpoint lain.

## Body - Create Purchase

```json
{
  "client": { "email": "pelanggan@example.com" },
  "purchase": {
    "currency": "MYR",
    "products": [
      { "name": "Order #1234", "price": 5000, "quantity": 1 }
    ]
  },
  "brand_id": "<CHIP_BRAND_ID>",
  "success_callback": "https://appanda.com/api/payment/success",
  "failure_callback": "https://appanda.com/api/payment/failure",
  "cancel_callback": "https://appanda.com/api/payment/cancel",
  "reference": "ORDER-1234"
}
```

- `price` dalam **sen** (5000 = RM 50.00).
- `currency` uppercase (`MYR`).
- Setiap product: `name`, `price`, `quantity`. Tambah `description` jika item perlu(description ringkas untuk resit).
- `reference` jadi idempotency key kamu - gunakannya untuk semak duplikasi.

## Response (HTTP 201)

```json
{
  "id": "abc123-purchase-id",
  "checkout_url": "https://gate.chip-in.asia/p/abc123/",
  "status": "created"
}
```

## Status purchase

| Status | Maksud |
| :--- | :--- |
| `created` | Belum bayar - awaiting payment |
| `paid` | Bayaran berjaya |
| `failed` / `error` | Bayaran gagal |
| `cancelled` | Dibatalkan pengguna |
| `hold` | Pre-authorized, belum capture |

## Refund

```http
POST https://gate.chip-in.asia/api/v1/purchases/{id}/refund/
Authorization: Bearer <CHIP_SECRET_KEY>
Content-Type: application/json
```

Semak spec untuk medan body refund - jangan teka jumlah atau format.

## Error

| HTTP | Sebab | Tindakan |
| :--- | :--- | :--- |
| 400 | Field wajib hilang | `brand_id`, `client.email`, `purchase.currency`, minimal satu product |
| 401 | Key salah / mode tertukar | Check bearer token; guna Test Mode key semasa dev |
| 404 | Path salah | Semak spec - path jamak + trailing slash |

## SDK dan plugin rasmi

- Libraries: PHP, Java, C#, Node.js (`github.com/CHIPAsia`)
- Plugins: WooCommerce, OpenCart, Magento, PrestaShop, WHMCS, Gravity Forms
- SDKs: iOS, Android

## Skill rasmi CHIP

`https://github.com/CHIPAsia/skill` (install `npx -y github:CHIPAsia/skill`). Skill rasmi ada SKILL.md penuh - boleh dibaca sebagai rujukan tambahan.
