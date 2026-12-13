---
name: bz-bimo-chipasia
description: >-
  Gunakan kemahiran ini untuk integrate payment gateway CHIP / Chip In Asia (FPX, kad, e-wallet, DuitNow QR) ke dalam web application - creating purchase dan checkout_url, verifying webhook purchase.paid, refund, brand readiness (Brand ID serta halaman refund/privacy/shipping policy), dan go-live checklist. Skill ini menulis kod server-side sahaja (secret key tidak boleh masuk browser), memasang gateway pada item yang perlu dibayar sahaja, dan menyediakan borang jenama lengkap jika jenama belum diluluskan.
  Picu: "guna bz-bimo-chipasia", "tambah bayaran", "integrate CHIP", "payment gateway", "FPX", "bayar online".
  Jangan guna untuk payout atau hantar wang ke akaun bank (itu produk CHIP Send), dan jangan guna untuk Stripe, PayPal atau gateway lain - skill ini khusus CHIP Collect.
---

> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip (contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). Folder `outputPRD/` tetap dibuat dalam workspace pengguna.

# BZ-Bimo CHIP Asia - Integrasi Payment Gateway

Integrasi CHIP Collect ke dalam projek web yang dibina builder BZ. Output akhir: pengguna boleh bayar item yang perlu dibayar melalui CHIP, status order dikemas kini server-side, dan jenama + policy halaman sedia untuk kelulusan.

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.

---

## 📢 Protokol Soalan Mesra Pengguna (WAJIB Setiap Kali Bertanya)

Setiap kali perlu mengajukan sebarang soalan atau pengesahan kepada pengguna (sama ada dalam chat atau bersama tool `ask_user` / `ask_question` / `AskUserQuestion`):
1. **Saiz Font Besar & Jelas Dilihat:** Pisahkan blok soalan dengan garisan `---` dan tulis tajuk soalan menggunakan **heading Markdown besar (`## ❓ ...`)** — jangan sorok soalan dalam perenggan teks kecil supaya pengguna tidak perlu tercari-cari apa yang perlu dijawab.
2. **Sediakan Pilihan + Tanda `⭐ [RECOMMENDED]`:** Setiap soalan wajib menyertakan pilihan bernombor berserta penerangan ringkas yang mudah difahami (mesra bukan-teknikal). Letakkan pilihan terbaik di **posisi pertama** dengan tanda **`⭐ [RECOMMENDED]`** dan sebab ringkas mengapa ia disyorkan. *(Untuk tool berstruktur ikut host — rujuk `SKILLS_ROOT/README.md` seksyen Pemetaan Tool Host: guna `recommended: true` pada MiniMax Code, prefix `(Recommended)` pada Cursor/Antigravity, dan posisi pertama + penerangan pada Claude Code).*
3. **Pintasan Pantas `Proceed with recommendation`:** Wajib sertakan baris pintasan ini di bawah setiap blok soalan:
   > 💡 **Tak pasti atau malas nak fikir?** Balas sahaja **`Proceed with recommendation`** (atau **`ikut recommendation`**) — AI akan terus pilih semua opsyen bertanda **`⭐ [RECOMMENDED]`** dan sambung ke langkah seterusnya!
4. **Tindakan Apabila Pengguna Balas `Proceed with recommendation`:** Anggap ia sebagai **pengesahan rasmi pengguna** bagi semua pilihan bertanda **`⭐ [RECOMMENDED]`**, nyatakan ringkas pilihan yang dikunci (1–2 baris), dan **terus sambung** tanpa bertanya semula.

---

## Inputs to collect

- **Item yang perlu bayaran** - senarai item/produk, harga (dalam MYR), quantity. Jangan pasang gateway pada item percuma atau item dalaman.
- **Status jenama** - ada Brand ID? sudah diluluskan? (portal tidak boleh di-automate - pengguna perlu semak)
- **Mod** - Test Mode atau Live. Default Test Mode.
- **Stack projek** - baca dari `outputPRD/[nama-projek]/package.json`, `wrangler.toml` atau `wrangler.jsonc`. Jangan teka.
- **Keperluan refund** - siapa boleh refund, tempoh, nilai penuh atau separa.

## Prinsip (kenapa)

1. **Server-side sahaja.** CHIP tiada CORS - `CHIP_SECRET_KEY` tidak boleh masuk browser atau frontend bundle. Kalau bocor, akaun terus boleh buat purchase.
2. **Webhook ialah sumber kebenaran.** Return URL (`success_callback`) cuma UX - pengguna boleh tutup browser sebelum redirect sampai, jadi status order mesti ikut webhook. Rujuk `references/webhook-verification.md`.
3. **Verify signature atas raw body.** Parse JSON dahulu berubah bytes dan signature takkan match.
4. **Idempoten.** CHIP hantar semula webhook yang gagal - semak status order sebelum proses semula.
5. **Harga dalam sen.** `price: 5000` = RM 50.00. Salah unit jadi bukti jadi RM 0.50.
6. **Brand + 3 policy page ialah gate.** Jenama perlu refund/privacy/shipping policy URL yang hidup, jadi halaman tu mesti wujud dahulu.

## Procedure

### Langkah 1 - Gate jenama dan policy page

Tanya pengguna dengan heading besar **`## ❓ STATUS JENAMA CHIP: Sudah Ada Brand ID & Diluluskan?`** mengikut **Protokol Soalan Mesra Pengguna** (berikan pilihan: **1.** Belum ada Brand ID / belum pasti — jana 3 halaman polisi + borang jenama dahulu **`⭐ [RECOMMENDED]`**; **2.** Sudah ada Brand ID & diluluskan di portal CHIP — terus pasang integrasi; serta nota pintasan **`Proceed with recommendation`**).

Kalau **belum ada atau belum diluluskan** *(atau pengguna membalas `Proceed with recommendation`)*, jangan terus minta credential. Siri ni dahulu:

1. Jana **tiga halaman policy** dalam projek: refund, privacy, shipping (rujuk `references/brand-and-policies.md` untuk medan wajib + template kandungan).
2. Guna domain projek sebenar untuk URL - `https://<domain>/refund-policy`, `/privacy-policy`, dan `/shipping-policy`. Jangan guna `example.com`.
3. Sediakan borang jenama lengkap: Brand Name, Website, Business Field, Description, Refund Policy URL, Privacy Policy URL, Shipping Policy URL, Customer Service Phone (koden negara + nombor), Customer Service Email.
4. Serah borang itu kepada pengguna untuk submit di portal (`https://portal.chip-in.asia/collect/developers/brands` -> Brands -> Add Brand). **Agent tak boleh submit - approval datang daripada CHIP.**
5. Minta pengguna beritahu Brand ID bila diluluskan.

### Langkah 2 - Credential

```
CHIP_SECRET_KEY=   # Test Mode Secret Key (auth bearer)
CHIP_PUBLIC_KEY=   # Public Key PEM (verifikasi signature webhook)
CHIP_BRAND_ID=     # UUID brand
```

- Simpan dalam `.env` (local) atau `wrangler secret put` (produksi). Jangan commit, jangan tulis nilai sebenar dalam `.env.example`.
- **Test Mode key dan Live Mode key tidak boleh guna campur.** Mula dengan Test Mode.
- Rujukan `references/api-contract.md` untuk auth dan endpoint.

### Langkah 3 - Server: cipta purchase

```http
POST https://gate.chip-in.asia/api/v1/purchases/
Authorization: Bearer <CHIP_SECRET_KEY>
Content-Type: application/json
```

Path **jamak dengan slash hujung** (`/purchases/`, bukan `/purchase`) - ini konvensyen rasmi CHIP untuk agent.

Body minimum:

```json
{
  "client": { "email": "pelanggan@example.com" },
  "purchase": {
    "currency": "MYR",
    "products": [{ "name": "Order #1234", "price": 5000, "quantity": 1 }]
  },
  "brand_id": "<CHIP_BRAND_ID>",
  "success_callback": "https://appanda.com/api/payment/success",
  "failure_callback": "https://appanda.com/api/payment/failure"
}
```

Redirect pelanggan ke `checkout_url` dari response. Rujuk `references/integration-recipes.md` untuk pattern ikut builder (Cloudflare Worker + D1, Worker + PostgreSQL, Apps Script, Firebase).

### Langkah 4 - Webhook dan verifikasi signature

1. Daftar webhook di portal Developers -> Webhooks (atau `POST /webhooks/`), event `purchase.paid` dan `purchase.payment_failure`.
2. Endpoint server kamu: `POST /api/webhooks/chip`.
3. Verify `X-Signature` dengan RSA PKCS#1 v1.5 + SHA-256 guna `CHIP_PUBLIC_KEY`, atas **raw body**.
4. Kalau signature tak valid: balas HTTP 200 tapi jangan proses.
5. Update status order secara idempoten (semak dulu, baru tulis).
6. Kemas kini UI order status, dan simpan reference purchase untuk refund.

Detail penuh + contoh kod Worker: `references/webhook-verification.md`.

### Langkah 5 - Refund

`POST /purchases/{id}/refund/`. Semak `references/api-contract.md` untuk body. Kemas kini status order dan catat dalam audit trail.

### Langkah 6 - Uji

```powershell
node skills/bz-bimo-chipasia/scripts/chip-test-payment.mjs outputPRD/[nama-projek]
```

Skrip cipta purchase test RM 1.00 dan print `checkout_url`. Buka URL tu dalam browser dan test aliran success, failure dan cancel. Confirm webhook sampai dan order status berubah.

### Langkah 7 - Go-live checklist

- [ ] Semua credential dari Test Mode
- [ ] Test script dipadam sebelum produksi
- [ ] Webhook signature diverifikasi atas raw body
- [ ] Order status dikemas kini dari webhook, bukan return URL je
- [ ] Idempotency diuji (hantar webhook dua kali)
- [ ] HTTPS pada callback URL
- [ ] `.env` dalam `.gitignore`, tiada secret dalam log
- [ ] `CHIP_SECRET_KEY` produksi diletakkan sebagai worker secret (`wrangler secret put`), bukan dalam bundle
- [ ] Brand diluluskan, 3 policy page hidup

## Output contract

Fail yang wajib dihasilkan dalam `outputPRD/[nama-projek]/`:

| Fail | Kandungan |
| :--- | :--- |
| `app/.env.example` | `CHIP_SECRET_KEY`, `CHIP_PUBLIC_KEY`, `CHIP_BRAND_ID` dengan placeholder |
| Endpoint server | `POST /api/checkout` (atau nama projek), `POST /api/webhooks/chip` |
| Halaman policy | refund, privacy, shipping - living pages dengan URL penuh |
| `CHIP-Brand-Form.md` | Borang jenama siap isi (nilai sebenar untuk di-copy ke portal) |
| `chip-integration.md` | Nota ringkas: item yang perlu bayar, mapping item ke product CHIP, aliran callback |

Serah fail-fail ini dalam dua bentuk (pautan `file:///` + blok `<deliver-assets>`; *kalau host tidak menyokong `<deliver-assets>`, pautan Markdown sahaja sudah memadai*).

## Failure handling

| Gejala | Punca | Fix |
| :--- | :--- | :--- |
| `401 Unauthorized` | Key salah atau mode tertukar | Confirm `Authorization: Bearer`; Test Mode key untuk dev |
| `400 Bad Request` | Field wajib hilang | Perlu `brand_id`, `client.email`, `purchase.currency`, sekurang-kurangnya satu product |
| Webhook tak sampai | Callback URL tak awam | Guna URL awam (https); test dengan webhook.site dahulu |
| Signature mismatch | JSON di-parse dulu | Verify atas raw bytes |
| Order update dua kali | Webhook dihantar semula | Semak status order sebelum proses (idempoten) |
| Brand belum approved | Jenama masih dalam review | Tunggu approval CHIP; jangan bypass dengan brand_id lain |
| Harga tak match | Sen vs ringgit | `price` dalam sen |

Kalau brand belum diluluskan, **jangan proceed ke produksi** - nyatakan blok ini plainly dan tunjuk apa yang masih pending.

## Windows (win32) platform notes

- Semua command skill ini ialah PowerShell - jangan tukar ke syntax bash (`cp`, `cat`, `grep`, `/tmp/` tidak wujud di sini).
- Prasyarat: Node.js v18+ (`node --version`). Skrip guna `fetch` bawaan Node, bukan `python3`.
- `npx wrangler secret put` guna stdin PowerShell: `"nilai" | npx wrangler secret put CHIP_SECRET_KEY`.
- curl untuk uji: `curl.exe -s -X POST ...` (bukan `curl` yang mungkin jadi alias Invoke-WebRequest).

## Rujukan

| Fail | Kandungan |
| :--- | :--- |
| `references/api-contract.md` | Base URL, auth, senarai endpoint, body purchase, status, refund, error |
| `references/webhook-verification.md` | X-Signature, RSA verify atas raw body, event types, idempotency, contoh Worker |
| `references/brand-and-policies.md` | Medan borang jenama, approval flow, 3 policy page + template kandungan |
| `references/integration-recipes.md` | Pattern integrasi ikut builder (CF+D1, CF+Postgres, GAS, Firebase) |
| `scripts/chip-test-payment.mjs` | Skrip test: cipta purchase RM 1.00, print checkout_url |
