# Format Report Audit

Dua fail ditulis ke dalam folder projek: `audit-report.md` (manusia) dan `audit-report.json` (mesin).

---

## `audit-report.json`

```json
{
  "folder": "C:\\...\\outputPRD\\[nama-projek]",
  "startedAt": "2026-11-17T06:00:00.000Z",
  "durationMs": 812,
  "builder": "bz-bimo-004-cf",
  "files": [
    {
      "path": "schema.sql",
      "size": 10999,
      "ext": ".sql",
      "kind": "sql",
      "checks": [
        {
          "id": "sql",
          "name": "Kesahihan SQL asas",
          "status": "LULUS",
          "findings": []
        }
      ]
    }
  ],
  "projectChecks": [
    {
      "id": "outputs",
      "name": "5 output wajib ada",
      "status": "GAGAL",
      "findings": [
        { "file": "guide.md", "line": 0, "token": "missing", "message": "Output wajib tiada: guide.md" }
      ]
    }
  ],
  "summary": { "LULUS": 24, "GAGAL": 1, "AMARAN": 2, "DILEWATI": 1 }
}
```

**Kunci wajib:** `folder`, `startedAt`, `durationMs`, `files[]`, `projectChecks[]`, `summary`.
Setiap check: `id`, `name`, `status`, `findings[]`. Setiap finding: `file`, `line`, `token`, `message`.

---

## `audit-report.md`

```markdown
# Audit Projek — [nama-projek]

- Folder: <path absolut>
- Masa: <ISO timestamp>
- Builder dikesan: <nama skill>
- Fail disemak: <n>
- Check dijalankan: <n>

## Ringkasan semakan

| Semakan | Skop | LULUS | GAGAL | AMARAN | DILEWATI |
| --- | --- | --- | --- | --- | --- |
| Tiada aksara CJK / placeholder | Semua fail teks | 12 | 1 | 0 | 0 |

## Yang gagal

### <id> — <nama semakan>

- <file>:<line> — <message>

## Perincian setiap fail

### <file>

- **<id> — <nama>** - LULUS / GAGAL
  - baris <line> | <token> | <message>

## Semakan manual (perlu dijalankan sendiri)

- [ ] 0 console error dalam browser
- [ ] Akaun demo berfungsi
- [ ] Aliran utama (create/read/update) berfungsi
- [ ] Paparan 360px tiada overflow
```

---

## Peraturan

- Status MESTAKUL salah satu: `LULUS`, `GAGAL`, `AMARAN`, `DILEWATI`.
- Jangan pernah cetak nilai rahsia dalam report — nama kunci sahaja.
- Simpan `audit-report.json` supaya session seterusnya boleh baca status tanpa audit semula.
- Audit lama #: nama fail `audit-report.json` yang sama ditulis semula (overwrite), bukan dikumpul.
