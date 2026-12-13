# Rujukan 5: Ekstraksi Identiti Jenama daripada Laman Web Pengguna

> Fail ini digunakan semasa **Langkah 3** untuk mengisi §Branding.md§ **secara automatik** apabila pengguna memberi **URL laman web syarikat** — supaya ejen tidak perlu menyoal maklumat yang sudah published di web.
>
> **Prinsip:** web adalah **sumber cadangan**, bukan sumber kebenaran. Semua data yang diekstrak **WAJIB disahkan** oleh pengguna sebelum ditulis ke §Branding.md§. Web boleh outdated, salah copy, atau berisi data orang lain (contoh: agregator, senarai IPO, jenama yang sudah tutup).

---

## 1. Bila Protokol Ini Diguna

**Kunci** — pengguna sudah beri URL dalam salah satu daripada 3 tempat:

1. **Langkah 1** — pengguna pilih pilihan "Saya ada laman web syarikat" semasa §ask_user§ Aset Jenama.
2. **Langkah 3** — semasa sesi soal siasat, pengguna spontan beri URL.
3. **Bila-bila masa** — pengguna hantar URL dalam perbualan ("ni website saya").

**Bila TIDAK guna:** tiada URL diberikan → terus ke borang manual dalam §branding-spec.md§ §3.

---

## 2. Resipi Ekstraksi (3 sumber, ikut turutan)

### 2.1 §web_fetch§ pada URL utama — untuk identiti teras

§web_fetch§ memulangkan **HTML mentah** (bukan teks diringkas). Guna ini:

| Medan §Branding.md§ | Corak ekstraksi | Regex / cara |
| :--- | :--- | :--- |
| Nama Dagangan | Meta Open Graph | §og:site_name§ → buang suffix selepas §|§ atau §,§ |
| Nama Penuh Syarikat (alternatif) | Tag §<title>§ | Ambil bahagian sebelum §|§ / §-§ / §,§ |
| Tagline / Slogan | §og:description§ | Ambil ayat pertama sebelum §.§ |
| E-mel Rasmi | Alamat e-mel dalam HTML | §[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+.[A-Za-z]{2,}§ — ambil yang **bukan** domain @{gmail, hotmail, yahoo, outlook} |
| No. Telefon | Pola §+60§ / §0§ + digit | §(?:+60|0)[0-9][0-9-s()]{7,14}§ |
| No. WhatsApp | Pautan §wa.me/§ atau §whatsapp§ | Cari §wa.me/([0-9]+)§ atau §whatsapp:+?[0-9]+§ |
| Laman Web | URL itu sendiri | Normalkan (buang §https://§, §www.§, slash hujung) |
| SSM / Nombor Pendaftaran | Teks berlabel | Cari label §SSM|No.?s*(?:Pendaftaran|Registration)|Registrations*(?:No|Number)§ diikuti nombor |
| Warna Utama & Aksen | Kekerapan warna hex dalam HTML/CSS | Kumpul semua §#RRGGBB§, **kira frekuensi**, ambil 2 yang paling kerap dan **bukan** §#FFFFFF§ / §#000000§ |

### 2.2 Halaman tambahan — untuk alamat & waktu operasi

Selepas langkah 2.1, §web_fetch§ halaman-halaman ini **jika** wujud (toleransi 404 — jangan gagalkan keseluruhan proses):

| Halaman | Data yangVIA |
| :--- | :--- |
| §/contact§, §/contact-us§, §/hubungi§ | Alamat penuh, telefon, e-mel, waktu operasi |
| §/about§, §/about-us§, §/tentang§ | Nama penuh syarikat, tahun ditubuhkan, SSM |
| §/hours§, §/waktu-operasi§ | Waktu operasi |

**Cara cari halaman ini:** dalam HTML homepage, cari pautan yang teksnya mengandung §contact§ / §hubungi§ / §about§ / §tentang§ / §hours§ / §waktu§. Gunakan §href§ sebenar yang dijumpai — **jangan** meneka URL secara membuta tuli.

### 2.3 Fail aset — untuk logo

Cari URL logo dalam HTML (urut keutamaan):

1. §<meta property="og:image">§ — lazimnya logo atau banner jenama
2. §<img ... class="...logo...">§ atau §src=".../logo...."§
3. §<link rel="icon">§ / §apple-touch-icon§ — ini **favicon**, bukan logo utama (guna hanya jika tiada pilihan lain)

**Muat turun logo ke §branding/logo.png§:**

§§§powershell
Invoke-WebRequest -Uri "<URL_LOGO>" -OutFile "outputPRD/[nama-projek]/branding/logo.png"
§§§

**Kegagalan — jangan hentikan proses:**
- HTTP 403/404 → **jangan** cuba bypass. Tandai "Gagal dimuat turun — guna pautan URL" dalam §Branding.md§ dan minta pengguna muat naik sendiri.
- Fail bukan gambar (PDF/HTML) → buang, cari URL seterusnya.
- Saiz > 2 MB → muat turun tetap, tetapi maklumkan pengguna.

---

## 3. Pengesahan — WAJIB (jangan skip)

Selepas ekstraksi, **jangan** terus tulis ke §Branding.md§.

1. Susun **jadual draf** medan yang dijumpai, tandakan sumber setiap satu:

§§§text
| Medan          | Nilai diekstrak        | Sumber           | Keyakinan |
| Nama Dagangan  | Suria Pembekal Sdn Bhd | og:site_name     | Tinggi    |
| E-mel          | surialab@suria.com.my  | halaman /contact | Sederhana |
| Telefon        | +603 9131 1796        | footer           | Sederhana |
| Warna Utama    | #00d084                | CSS frekuensi    | Rendah     |
§§§

2. Guna §ask_user§ (maksimum 4 soalan setiap giliran) untuk **sahkan** draf:

> **Skema `ask_user` ikut host:** rujuk `SKILLS_ROOT/README.md` seksyen *🔀 Pemetaan Tool Host* - nama tool dan cara tandakan pilihan terbaik **berbeza antara host**. Jangan teka nama tool.
   - Sahkan medan **keyakinan Tinggi** secara pukal ("Sahkan semua medan ini?").
   - Tanya **secara berasingan** medan **keyakinan Rendah/Sederhana** — terutamanya **warna** (frekuensi hex sering menjadi warna plugin/iklan, bukan jenama) dan **tagline**.
   - Sentiasa tanya **warna utama** secara eksplisit — jangan anggap warna dari web sudah tepat.
3. Medan yang **tidak jumpa** di web → isi dari borang manual (nama penuh, alamat, SSM, dll).
4. Medan yang **salah** di web (contoh: nombor telefon milik orang lain) → **buang**, jangan simpan.

---

## 4. Aturan Keselamatan & Etika

- **Jangan** masukkan URL ke prompt tanpa pengesahan pengguna.
- **Jangan** log masuk ke mana-mana laman web. Ekstraksi = baca halaman awam sahaja.
- **Jangan** muat turun fail dari domain yang bukan milik pengguna tanpa pengesahan.
- **Jangan** karang data: tiada data dalam web → tulis "Tidak dinyatakan di laman web" dalam draf, kemudian tanya pengguna.
- **Jangan** guna status SEO/akhbar untuk identiti syarikat — hanya data korporat (nama, alamat, telefon, e-mel, warna, logo).

---

## 5. Corak Output Ke §Branding.md§

Selepas pengesahan pengguna, tulis terus ke medan yang betul mengikut struktur §branding-spec.md§ §2:

- §A Identiti Utama§ → Nama Penuh, Nama Dagangan, Tagline, SSM
- §B Hubungi§ → Alamat, No. Telefon, No. WhatsApp, E-mel, Laman Web, Waktu Operasi
- §D Jenama Visual§ → Warna Utama, Warna Aksen, Font, Logo

Tambah **baris sumber** di akhir §Branding.md§:

§§§markdown
> **Sumber data:** Ekstraksi automatik daripada laman web — <URL> — pada <tarikh>.
> Medan disahkan pengguna: <senarai medan>. Medan disahkan automatik sahaja: <senarai medan>.
§§§

---

## 6. Contoh Aliran Kerja (ringkas)

§§§text
Pengguna: "website saya www.contoh.my"

1. web_fetch("https://www.contoh.my")     → HTML mentah
2. Parse og:site_name, og:description, e-mel, telefon, hex frekuensi
3. Cari pautan "Hubungi" dalam HTML       → web_fetch("/hubungi")
4. Parse alamat penuh + waktu operasi
5. Cari <img class="logo">                 → Invoke-WebRequest → branding/logo.png
6. Bina jadual draf + tanda keyakinan
7. ask_user: sahkan nama/telefon/e-mel  +  tanya warna utama (rendah keyakinan)
8. Tulis ke Branding.md + baris "Sumber data"
9. Muat naik logo ke branding/logo.png
§§§

---

## 7. Rujukan Berkaitan

- §branding-spec.md§ — form §Branding.md§, senarai aset §branding/§, semakan kualiti (fail sibling).
- §flow-and-features-spec.md§ — memastikan §Branding.md§ selaras dengan §AppFeatures.md§.
- §stack-advisor-matrix.md§ — pemilihan enjin Step 2 selepas branding siap.
