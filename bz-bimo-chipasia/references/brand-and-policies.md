# Brand Readiness dan Policy Pages

CHIP hanya meluluskan jenama yang lengkap. Jenama yang belum ada = blocker, bukan formaliti.

## Borang Brand (dari portal)

Portal: `https://portal.chip-in.asia/collect/developers/brands` -> Brands -> Add Brand.

| Medan | Contoh | Nota |
| :--- | :--- | :--- |
| Brand Name | `Homestay Hub Sdn Bhd` | Nama syarikat registered |
| Website | `https://appanda.com` | URL production, bukan localhost |
| Business Field | dropdown portal | Pilih yang paling tepat |
| Description | 1-3 ayat | Apa produk atau perkhidmatan, siapa target |
| Refund Policy | `https://appanda.com/refund-policy` | **URL mesti hidup** |
| Privacy Policy | `https://appanda.com/privacy-policy` | **URL mesti hidup** |
| Shipping Policy | `https://appanda.com/shipping-policy` | **URL mesti hidup** |
| Customer Service Phone | `+60123456789` | Kodex negara + nombor, ikut format portal |
| Customer Service Email | `support@appanda.com` | Email yang boleh dibaca manusia |

Nota portal: *"Submit your brand details and you'll be notified once it's approved."*

**Agent tak boleh submit borang ini atau bypass kelulusan.** Steps:
1. Jana 3 policy page + isi borang.
2. Serah kandungan borang ke pengguna.
3. Pengguna submit sendiri dalam portal.
4. Pengguna beritahu Brand ID bila diluluskan.

## Jana halaman policy

Tiga halaman mesti wujud dan boleh diakses awam **sebelum** brand dihantar untuk approval.

| React + Vite | Apps Script |
| :--- | :--- |
| `app/src/pages/RefundPolicy.jsx` | `policies.html` (satu halaman, 3 seksyen) |
| `app/src/pages/PrivacyPolicy.jsx` | |
| `app/src/pages/ShippingPolicy.jsx` | |

Route React: `/refund-policy`, `/privacy-policy`, `/shipping-policy` - dan link dari footer.

### Kandungan minimum

**Refund Policy**
- Tempoh refund (contoh 7 hari dari bayaran, atau ikut policy industri)
- Syarat: item belum digunakan, atau deposit relaks
- Cara kemohon: email atau WhatsApp CS
- Wang balik ke kaedah asal, tempoh proses (contoh 5-10 hari bekerja)
- Yuran admin jika ada (nyatakan tiada jika tiada)

**Privacy Policy**
- Data yang dikumpul (nama, email, telefon, alamat, rekod transaksi)
- Tujuan penggunaan
- pihak ketiga yang dikongsi data (payment processor - Chip In Asia)
- Tempoh simpan data
- Cara hubungi untuk akses atau padam data
- Untuk data peribadi Malaysia (PDPA), tulis poin yang jelas

**Shipping Policy**
- Kaedah penghantaran dan tempoh
- Yuran (free, charged, atau ikut harga)
- Untuk servis tanpa penghantaran fizikal (homestay, servis, course) - tulis "not applicable" dengan alasan, dan ganti dengan terms peny.fn yang relevan

### Semakan sebelum hantar

- [ ] URL lengkap dengan domain sebenar (bukan `example.com`, bukan localhost)
- [ ] Halaman boleh diakses tanpa login
- [ ] Nama syarikat sama dengan `Branding.md`
- [ ] CS phone dan email sama dengan yang akan diisi dalam borang brand
- [ ] Tiada placeholder tertinggal

## Fail borang

Simpan `CHIP-Brand-Form.md` dalam `outputPRD/[nama-projek]/` supaya pengguna boleh copy terus:

```markdown
# Borang Brand - CHIP

- Portal: https://portal.chip-in.asia/collect/developers/brands -> Brands -> Add Brand

| Medan | Nilai |
| :--- | :--- |
| Brand Name | |
| Website | |
| Business Field | |
| Description | |
| Refund Policy | |
| Privacy Policy | |
| Shipping Policy | |
| Customer Service Phone | |
| Customer Service Email | |
```

Isi dengan data sebenar dari `Branding.md` dan domain projek. Letak nilai kosong hanya untuk apa yang benar-benar tiada - dan tanya pengguna, jangan teka.
