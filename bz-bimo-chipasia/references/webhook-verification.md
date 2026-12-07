# Webhook - Verifikasi Signature dan Idempotency

Webhook ialah **sumber kebenaran** status order. Return URL hanya untuk UX.

## Aliran

1. CHIP hantar `POST` ke callback URL kamu dengan JSON body dan header `X-Signature`.
2. Kamu verify signature dengan `CHIP_PUBLIC_KEY`.
3. Signature valid -> proses event, kemas kini order, balas HTTP 200.
4. Signature tak valid -> **balas HTTP 200** tapi jangan proses.

**Kenapa HTTP 200 walaupun signature tak valid?** CHIP akan hantar semula ke URL yang balas bukan-200. Kalau kamu balas 400 atau 500 atas signature tak valid, CHIP hantar berulang-ulang dan kamu dapat request flood. Buang event, balas 200.

## Format payload

```json
{
  "event_type": "purchase.paid",
  "object": {
    "id": "abc123",
    "status": "paid",
    "purchase": {},
    "client": {}
  },
  "is_test": false
}
```

## Event types

| Event | Status purchase | Bila |
| :--- | :--- | :--- |
| `purchase.created` | `created` | Purchase berjaya dicipta |
| `purchase.paid` | `paid` | Bayaran berjaya, atau capture/charge berjaya |
| `purchase.payment_failure` | `error` | Payer gagal atau tidak cukup |
| `purchase.refund_failure` | - | Refund pending gagal |
| `purchase.capture_failure` | `hold` | Capture pending gagal |
| `purchase.release_failure` | - | Release pending gagal |

## Verifikasi signature (Cloudflare Worker)

**Kunci:** RSA PKCS#1 v1.5, digest **SHA-256**, kunci = `CHIP_PUBLIC_KEY` (PEM).
Header `X-Signature` ialah base64.

**WAJIB verify atas raw body** - baca `await request.text()` sekali, guna string yang sama untuk parse DAN verify. Kalau guna `request.json()` dulu, byte berubah dan signature tak match.

```js
function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function verifyChipSignature(rawBody, signatureB64, publicKeyPem) {
  const der = await crypto.subtle.importKey(
    "spki",
    pemToDer(publicKeyPem),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  return crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    der,
    base64ToBytes(signatureB64),
    new TextEncoder().encode(rawBody)
  );
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    const rawBody = await request.text();          // satu baca sahaja
    const signature = request.headers.get("X-Signature");
    if (!signature) return new Response("ok");     // 200, jangan proses

    const valid = await verifyChipSignature(rawBody, signature, env.CHIP_PUBLIC_KEY);
    if (!valid) return new Response("ok");         // 200, jangan proses

    const event = JSON.parse(rawBody);
    if (event.event_type === "purchase.paid") {
      await handlePaid(env, event.object);         // idempoten
    }
    return new Response("ok", { status: 200 });
  },
};
```

`pemToDer` - guna `node:crypto`:

```js
import { createPublicKey } from "node:crypto";
const pemToDer = (pem) => createPublicKey(pem).export({ type: "spki", format: "der" });
```

## Idempotency

CHIP hantar semula webhook yang gagal (maks ~8 percubaan, eksponen). Handler yang sama mungkin dipanggil dua kali untuk event sama.

```js
async function handlePaid(env, purchase) {
  const order = await findOrderByReference(env, purchase.reference);
  if (!order) return;
  if (order.status === "paid") return;     // dah proses - jangan tulis semula
  await markPaid(env, order.id, purchase.id);
}
```

- Simpan `purchase.id` dalam order. Kalau dah ada, event lama.
- Guna `purchase.reference` (yang kamu set masa create) sebagai kunci carian - jangan bergantung pada `object.client.email` sahaja.
- Update database dengan condition supaya dua request serentak tak ditulis dua kali.

## Get public key

```http
GET https://gate.chip-in.asia/api/v1/public_key/
Authorization: Bearer <CHIP_SECRET_KEY>
```

Response: string PEM (`-----BEGIN PUBLIC KEY-----`). Simpan sebagai `CHIP_PUBLIC_KEY`.

## Daftar webhook

```http
POST https://gate.chip-in.asia/api/v1/webhooks/
Authorization: Bearer <CHIP_SECRET_KEY>
Content-Type: application/json
```

Body: `url` (callback URL), `events` (senarai event), `brand_id`. Atau daftar terus dalam portal Developers -> Webhooks.

Callback URL mesti awam dan HTTPS. Untuk uji pantas, guna webhook.site dulu.

## Diagnostik

| Gejala | Punca | Fix |
| :--- | :--- | :--- |
| Signature mismatch | Body di-parse dulu | Verify atas raw bytes |
| Event sampai tapi order tak berubah | Handler tak jumpa order | Semak mapping `purchase.reference` |
| Event sampai dua kali | Retry CHIP | Idempotency guard |
| 403 dari CHIP | Callback URL tak boleh diakses | HTTPS + URL awam |
