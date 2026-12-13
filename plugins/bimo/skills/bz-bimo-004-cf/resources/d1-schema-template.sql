-- Templat Asas Skema SQLite untuk Cloudflare D1

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'staff', 'user')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  amount REAL NOT NULL DEFAULT 0,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_records_created_by ON records(created_by);

-- Data Demo Awal (Seed Data)
-- Nota: Gunakan INSERT OR IGNORE supaya selamat dijalankan berulang kali.
-- Akaun demo (users) disyorkan dijana melalui endpoint /api/seed supaya password_hash
-- sepadan tepat dengan algoritma PBKDF2 di worker/index.js.
INSERT OR IGNORE INTO records (id, title, status, amount, created_by) VALUES
  ('demo-rec-1', 'Rekod Demo 1 — Pakej Asas', 'active', 150.00, NULL),
  ('demo-rec-2', 'Rekod Demo 2 — Pakej Pro', 'active', 350.00, NULL),
  ('demo-rec-3', 'Rekod Demo 3 — Arkib Ujian', 'inactive', 90.00, NULL);

