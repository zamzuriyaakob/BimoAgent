TEMPLAT MASTER PROGRESS (`mp_XXX_<slug>.md`)
=============================================

Jalankan `node skills/bz-bimo-documenter/scripts/version-track.mjs init outputPRD/[nama-projek] --type <module|ui> --slug <slug> --title "<Tajuk>"` untuk menjana rangka awal `outputPRD/[nama-projek]/mp_XXX_<slug>.md`, kemudian lengkapkan semua bahagian di bawah.

**Semua bahagian WAJIB ada.** Kalau satu bahagian tak kena, tulis "TIADA - [sebab]".
Jangan buang seksyen - orang lain akan baca untuk faham kenapa sesuatu perubahan dibuat.

---

# Master Progress (mp_XXX_[slug]) — [Nama Modul / Perubahan]

- **Projek:** [nama projek]
- **Jujukan Master Progress:** `mp_XXX`
- **Jenis Perubahan:** `+0.1.0 (Penambahan Modul Baharu)` atau `+0.0.1 (Perubahan UI/UX)`
- **Versi Sebelum:** `v[versi-lama]` ➔ **Versi Sasaran:** `v[versi-baru]`
- **Status Semasa:** `IN_PROGRESS` *(bertukar kepada `AUDITED_READY` selepas `version-track.mjs finalize`, dan `DEPLOYED_LIVE` selepas deploy)*
- **Fail Aliran Baharu:** `SystemFlow_v[versi-baru]_[slug].html` *(PRD.md & SystemFlow.html asal dikekalkan)*
- **Tarikh Mula:** [tarikh]

---

## 1. Ringkasan Modul

[Satu perenggan: modul ini apa, siapa guna, masalah apa yang ia selesaikan.]

---

## 2. Baseline Beku

> Salin **verbatim** dari `addmodule-baseline.json`. Jangan tulis dari kepala.

| Item | Nilai | Sumber |
| :--- | :--- | :--- |
| Hos | | `Stack-Choice.md` |
| Pangkalan data | | `Stack-Choice.md` + `schema.sql` |
| Mode binding DB | | `Stack-Choice.md` |
| Auth | | `Stack-Choice.md` |
| Storan fail | | `Stack-Choice.md` |
| Payment | | `Stack-Choice.md` |
| Builder asal | | `Stack-Choice.md` |

**Susunan lapisan:**

| Lapisan | Fail | Pattern yang perlu diikut |
| :--- | :--- | :--- |
| UI | | |
| API client | | |
| Route | | |
| Guard auth | | |
| Akses data | | |

**Kewujudan sedia ada:** jadual [n], route [n], peranan [n]

---

## 3. Skop Modul

### 3.1 Yang MASUK

- [item]
- [item]

### 3.2 Yang TIDAK masuk

| Permintaan | Status | Sebab | Alternatif dalam skop |
| :--- | :--- | :--- | :--- |
| | `LUAR_SKOP` / `PERLU TINDAKAN` | | |

*(Kalau tiada apa-apa ditolak, tulis "Tiada - semua permintaan berada dalam skop asal.")*

---

## 4. Data

### 4.1 Jadual sedia ada yang digunakan

| Jadual | Dipakai untuk | Cara join |
| :--- | :--- | :--- |
| | | |

### 4.2 Jadual / kolum baharu

*(Bila tiada, tulis "TIADA - modul guna jadual sedia ada sahaja.")*

| Jadual / kolum | Jenis | Kekosongan | Nota |
| :--- | :--- | :--- | :--- |
| | | | |

### 4.3 Standard data yang ikut

- [ ] Soft delete: kolum `[is_deleted / deleted_at]` (nama sebenar ikut projek)
- [ ] Foreign key dengan `ON DELETE` yang sesuai
- [ ] Index pada kolum yang kerap disaring
- [ ] Seed data demo (`INSERT OR IGNORE` / `ON CONFLICT DO NOTHING`)
- [ ] (Postgres sahaja) `ENABLE ROW LEVEL SECURITY` + policy ikut session GUC

**Cara jadual baru ditambah:**

```sql
-- migration untuk jadual [nama]
CREATE TABLE ...;
-- policy RLS (kalau Postgres)
CREATE POLICY ...;
-- seed
INSERT ...;
```

*(Bila tiada jadual baru, tulis "TIADA - tiada migration diperlukan.")*

---

## 5. Route API

| Method | Path | Guard auth | Peranan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/api/[x]` | `requireAuth` | admin, staf | |
| POST | `/api/[x]` | `requireAuth` | admin | |

**Corak nama:** [ikut corak sedia ada - contoh `/api/orders`, `/api/orders/:id`]

---

## 6. Skrin

| Skrin | Fail | Route UI | Ciri |
| :--- | :--- | :--- | :--- |
| | `app/src/pages/[nama].jsx` | | |

**Mobile-first:** [bagaimana modul ini fungsi baik di 360-430px]

---

## 7. Fail Yang Akan Diubah

| Fail | Tindakan | Bahagian |
| :--- | :--- | :--- |
| `app/src/pages/[nama].jsx` | Baharu | - |
| `app/worker/index.js` | Ubah | tambah 3 route |
| `schema.sql` | Ubah | tambah 1 jadual |

**Fail yang TIDAK akan disentuh:** [senaraikan - pengguna boleh semak]

---

## 8. Kesan Pada Dokumen Asal

| Fail | Kemas kini | Seksyen / Status |
| :--- | :--- | :--- |
| `PRD.md` | **Tidak** | Dikekalkan sebagai rujukan utama projek asal (spesifikasi modul direkodkan dalam `mp_XXX_[slug].md`) |
| `SystemFlow.html` | **Tidak** | Aliran asal (`v1.0.0`) dikekalkan untuk perbandingan |
| `SystemFlow_v[versi-baru]_[slug].html` | **Baharu** | Preview aliran baharu dengan pembezaan visual (*Asal* vs *Modul Baharu*) |
| `schema.sql` | Ya / Tidak | Tambah jadual [nama] (jika ada) |
| `guide.md` | Ya / Tidak | Tambah langkah [n] (jika ada) |
| `Stack-Choice.md` | **Tidak** | Beku tak berubah |

---

## 9. Verification

**Audit:**

```powershell
node skills/bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/[nama-projek]
```

**Check khusus modul:**

- [ ] Route baharu ada guard auth (nama fungsi: [x])
- [ ] Tiada rahsia dalam frontend
- [ ] Jadual baru ada soft delete + seed
- [ ] (Postgres) Semua jadual baru ada policy RLS
- [ ] Mobile 360-430px - table jadi kad
- [ ] Audit status tak turun dari [status sebelum]

**Maksud "selesai":** [takrif jelas - contoh: semua route berfungsi, audit LULUS, seed data ada]

---

## 10. Langkah Manual Untuk Pengguna

- [ ] Jalankan migration: `[command]`
- [ ] Tetapkan secret baru: `[nama]`
- [ ] Deploy: `[command]`

*(Kalau tiada langkah manual, tulis "TIADA - tiada langkah manual tambahan.")*

---

## 11. Nota & Keputusan

- [Keputusan pengguna semasa sesi - contoh: "Guna CSV sahaja, PDF tak perlu"]
- [Perubahan dari plan asal dan sebabnya]
