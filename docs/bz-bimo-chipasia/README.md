# BZ-Bimo CHIP Asia (`bz-bimo-chipasia`)

Integrasi payment gateway CHIP / Chip In Asia (FPX, kad, e-wallet, DuitNow QR) ke dalam web application.

## Apa yang skill ini buat

1. Semak jenama - ada Brand ID dan diluluskan ke?
2. Jana 3 policy page (refund / privacy / shipping) + borang jenama lengkap.
3. Pasang gateway pada item yang perlu bayaran sahaja.
4. Server-side purchase dan `checkout_url`, webhook `purchase.paid` dengan verify signature, refund.
5. Go-live checklist.

## Prinsip

- Secret key server-side sahaja (CHIP tiada CORS).
- Webhook = sumber kebenaran; return URL cuma UX.
- Verify signature atas raw body.
- Idempoten.
- Harga dalam sen.

## Rujukan CHIP

- Docs: https://docs.chip-in.asia/chip-collect/overview/introduction
- OpenAPI spec: https://docs.chip-in.asia/openapi/chip-collect.yaml
- Portal brands: https://portal.chip-in.asia/collect/developers/brands
- Portal API keys: https://portal.chip-in.asia/collect/developers/api-keys
- Skill rasmi: https://github.com/CHIPAsia/skill

---

## 🪪 Rekod Hayat Ejen (Lifecycle)

- **Tarikh Lahir:** 2026-11-17
- **Status:** DIKEMASKINI
- **Tarikh Kemaskini Terakhir:** 2026-11-26
- **Versi Ejen:** v2.1.0

### Log Perubahan Ejen
| Tarikh | Versi | Ringkasan Perubahan | Diubah Oleh |
| :--- | :---: | :--- | :--- |
| 2026-11-17 | v1.0.0 | Kelahiran awal integrator payment CHIP Collect (`bz-minion-chipasia`) | BZAcademy |
| 2026-11-18 | v2.0.0 | Penjenamaan ke `bz-bimo-chipasia` & semakan portabiliti | BZAcademy |
| 2026-11-26 | v2.0.0 | Selaraskan rujukan jujukan `001`–`006` dalam keluarga BZ-Bimo | bz-bimo-manage-agent |
| 2026-11-26 | v2.1.0 | Operasi pukal #2: Tambah Protokol Soalan Mesra Pengguna (heading besar ## ❓, tanda ⭐ [RECOMMENDED], pintasan Proceed with recommendation) | bz-bimo-manage-agent |
