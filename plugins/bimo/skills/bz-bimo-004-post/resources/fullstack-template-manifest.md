---
name: bz-bimo-post-manifest
---

# Templat Projek Full-Stack: React + Vite + Tailwind + Cloudflare Worker + PostgreSQL

> **Provider-agnostic.** Satu `DATABASE_URL` sahaja — tukar provider tanpa menyentuh kod.

---

## 1. Struktur Folder Wajib

```text
outputPRD/[nama-projek]/
├── app/
│   ├── package.json           # frontend
│   ├── vite.config.js
│   ├── index.html
│   ├── .env.example
│   ├── public/
│   │   └── branding/          # logo.png, logo-dark.png, stamp.png
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── lib/
│   │   │   ├── api.js         # SATU-SATUNYA laluan ke data
│   │   │   ├── http.js        # helper fetch + mesej ralat
│   │   │   ├── format.js      # tarikh, mata wang, nombor
│   │   │   └── seedDemo.js    # butang "Muat Data Demo"
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── components/        # UI modular (Layout, PageHeader, StatusBadge, ...)
│   │   └── pages/             # semua halaman
│   └── worker/
│       ├── package.json
│       ├── wrangler.jsonc            # config DEPLOY (hyperdrive bila dbBinding=hyperdrive)
│       ├── wrangler.local.jsonc      # config DEV (tiada hyperdrive) - WAJIB
│       ├── .dev.vars.example
│       └── src/
│           ├── index.js       # entry Worker + router
│           ├── db.js          # postgres.js + transaksi GUC
│           ├── auth.js        # bcrypt + cookie httpOnly
│           ├── http.js        # pembalasan JSON seragam
│           ├── router.js      # router mini
│           └── routes/        # routes/*.js ikut modul
└── schema.sql
```

---

## 2. `app/package.json` (frontend)

```json
{
  "name": "[nama-projek]-app",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.460.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.27.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.0.0",
    "vite": "^6.0.0"
  }
}
```

> **Tiada** `@supabase/supabase-js`, **tiada** `@firebase/*`, **tiada** SDK provider lain. Auth & akses data melalui Worker API sahaja.

---

## 3. `app/vite.config.js`

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: { outDir: 'dist', sourcemap: false },
});
```

---

## 4. `app/.env.example` (frontend)

```env
# Base URL API Worker.
# Kosongkan = asal sama (dev guna proxy Vite ke http://127.0.0.1:8787).
# Production: VITE_API_BASE_URL=https://[nama-projek].[subdomain].workers.dev
VITE_API_BASE_URL=
```

> **TIDAK ADA** `DATABASE_URL` di sini. Rahsia DB tidak pernah masuk frontend.

---

## 5. `app/worker/package.json`

```json
{
  "name": "[nama-projek]-worker",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "wrangler dev",
    "deploy": "wrangler deploy",
    "tail": "wrangler tail"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "postgres": "^3.4.5"
  },
  "devDependencies": {
    "wrangler": "^3.114.0"
  }
}
```

---

## 6. `app/worker/wrangler.jsonc`

```jsonc
{
  "name": "[nama-projek]",
  "main": "src/index.js",
  "compatibility_date": "2025-01-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": "../dist",
    "binding": "ASSETS",
    "not_found_handling": "single-page-application"
  },
  "hyperdrive": [
    {
      "binding": "HYPERDRIVE",
      "id": "REPLACE_WITH_YOUR_HYPERDRIVE_ID"
    }
  ],
  "observability": { "enabled": true }
}
```

> `assets` menyajikan frontend **dan** Worker menyajikan API — satu deploy, satu asal, tiada isu CORS.

---

## 6A. `app/worker/wrangler.local.jsonc` — Config DEV (WAJIB)

```jsonc
{
  "name": "[nama-projek]-local",
  "main": "src/index.js",
  "compatibility_date": "2025-01-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": "../dist",
    "binding": "ASSETS",
    "not_found_handling": "single-page-application"
  },
  "observability": { "enabled": false }
}
```

**Kenapa fail ini wajib ada (2 sebab):**

1. **Hyperdrive hanya boleh reached dari awan.** Dev tempatan (`npx wrangler dev`) tak boleh sambung ke Hyperdrive yang Terikat secara statik, jadi config dev kena sambung terus guna `DATABASE_URL` dari `.dev.vars`.
2. **Skrip audit dan modul DB switcher bergantung pada fail ini.** `bz-postgres-switcher` mencari `app/worker/wrangler.local.jsonc` untuk tahu laluan tempatan sudah tersedia.

**Peraturan:**

- **TIDAK** ada blok `hyperdrive` dalam fail ini. Kalau ada, dev akan cuba sambung Hyperdrive dan gagal.
- **TIDAK** ada `DATABASE_URL` atau apa-apa rahsia dalam fail ini — rahsia hanya dalam `.dev.vars`.
- Nama `wrangler.local.jsonc` **bukan** nama default Wrangler. Ia hanya digunakan bila lulus `--config wrangler.local.jsonc`. Deploy biasa (`npx wrangler deploy`) automatik guna `wrangler.jsonc`, jadi fail ini tak akan tersilap guna.

**Bila `dbBinding = direct`:** `wrangler.jsonc` pun tak ada blok `hyperdrive`. Dua fail jadi hampir sama — bezanya `wrangler.jsonc` ialah config produksi (observability `true`), `wrangler.local.jsonc` ialah config dev (observability `false`).

**Cara guna:**

```powershell
# Dev worker (config dev)
npx wrangler dev --config wrangler.local.jsonc

# Deploy (config deploy, default)
npx wrangler deploy
```

> **Nota SSL:** dalam `.dev.vars` untuk dev tempatan, guna connection string **tanpa** `?sslmode=require` bila Postgres tempatan tiada TLS — contohnya `postgresql://aph_app:PASSWORD@127.0.0.1:5432/postgres`. `sslmode=require` hanya untuk DB awan (Neon/RDS/Railway).

---

## 7. `app/worker/.dev.vars.example`

```env
# Rahsia pangkalan data (JANGAN commit).
# Guna connection string berparameter ?sslmode=require untuk Neon/RDS/Railway.
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require

# Nama cookie sesi.
SESSION_COOKIE_NAME=[nama_projek]_session

# Origin yang dibenarkan (untuk dev frontend Vite).
ALLOWED_ORIGIN=http://localhost:5173
```

---

## 8. `app/worker/src/db.js` — Transaksi GUC (WAJIB)

```js
import postgres from 'postgres';

export const SENTINEL_UUID = '00000000-0000-0000-0000-000000000000';

let cachedSql = null;
let cachedUrl = '';

export function getSql(env) {
  const url = env?.HYPERDRIVE?.connectionString || env?.DATABASE_URL || '';
  if (!url) throw new Error('Pangkalan data tidak dikonfigurasi (DATABASE_URL atau Hyperdrive).');
  if (cachedSql && cachedUrl === url) return cachedSql;
  const viaHyperdrive = Boolean(env?.HYPERDRIVE);
  const options = { max: 5, idle_timeout: 20, connect_timeout: 15, prepare: false, onnotice: () => {} };
  let clean = String(url).replace(/[?&]sslmode=[^&]*/i, '').replace(/[?&]$/, '');
  const needsSsl = /sslmode=require/i.test(url) || /neon\.tech/i.test(url);
  if (needsSsl && !viaHyperdrive) options.ssl = 'require';
  cachedSql = postgres(clean, options);
  cachedUrl = url;
  return cachedSql;
}

// Setiap transaksi yang menyentuh DB MESTAL menetapkan GUC sesi.
// Tanpa GUC, current_user_id() = NULL dan semua policy RLS menolak (fail closed).
export async function withTx(env, user, fn) {
  const sql = getSql(env);
  return sql.begin(async (tx) => {
    await tx`select set_config('app.user_id', ${user?.id ? String(user.id) : ''}, true)`;
    await tx`select set_config('app.user_role', ${user?.role ? String(user.role) : ''}, true)`;
    return fn(tx);
  });
}
```

---

## 9. `app/worker/src/auth.js` — bcrypt + cookie httpOnly

```js
import bcrypt from 'bcryptjs';
import { withTx } from './db.js';

export async function hashPassword(plain) {
  return bcrypt.hash(String(plain), 10);
}

export async function verifyPassword(plain, hash) {
  if (!hash) return false;
  try { return await bcrypt.compare(String(plain), String(hash)); }
  catch { return false; }
}

export function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) out += bytes[i].toString(16).padStart(2, '0');
  return out;
}

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text)));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function sessionCookie(token, name) {
  return [
    name + '=' + encodeURIComponent(token),
    'Path=/',
    'Max-Age=604800',
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
  ].join('; ');
}

// Cari pengguna daripada token sesi (hash token dicocokkan, bukan token mentah).
export async function findSessionUser(env, token) {
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const rows = await withTx(env, { id: '00000000-0000-0000-0000-000000000000', role: 'owner' }, async (tx) => tx`
    select s.user_id, s.expires_at, s.revoked_at,
           p.email, p.full_name, p.role, p.phone, p.whatsapp, p.is_active, p.is_deleted
    from public.sessions s
    join public.profiles p on p.id = s.user_id
    where s.token_hash = ${tokenHash}
    limit 1
  `);
  const row = rows[0];
  if (!row || row.revoked_at) return null;
  if (row.expires_at && new Date(row.expires_at).getTime() <= Date.now()) return null;
  if (!row.is_active || row.is_deleted) return null;
  return {
    id: row.user_id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
    phone: row.phone,
    whatsapp: row.whatsapp,
  };
}
```

---

## 10. `app/src/lib/api.js` — frontend hanya ke Worker

```js
const BASE = import.meta.env.VITE_API_BASE_URL || '';

export async function api(path, options = {}) {
  const res = await fetch(BASE + path, {
    credentials: 'include',
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.ok === false) {
    throw new Error(body?.error?.message || 'Ralat tidak diketahui');
  }
  return body.data;
}
```

> **Peraturan keras:** frontend **tidak pernah** memanggil Postgres secara langsung, dan **tidak pernah** menyimpan `DATABASE_URL`.

---

## 11. Akaun Demo (WAJIB)

- Endpoint `POST /api/demo/seed` di Worker menjana akaun demo (Admin + Staf) dengan `bcrypt.hash` sebenar dan data transaksi demo.
- `INSERT ... ON CONFLICT DO NOTHING` supaya boleh dijalankan berulang kali.
- Butang **"Muat Data Demo"** pada aplikasi memanggil endpoint tersebut **selepas log masuk**.
- Paparan **"Akaun Demo"** pada skrin Login menunjukkan e-mel + kata laluan demo untuk ujian pantas.

---

## 12. Semakan Wajib Sebelum Serah

- [ ] Tiada `@supabase/supabase-js` atau SDK provider lain dalam `package.json`
- [ ] `DATABASE_URL` tidak hadir dalam mana-mana fail frontend
- [ ] Semua endpoint yang menulis DB menggunakan `withTx` (GUC ditetapkan)
- [ ] `wrangler.jsonc` ada binding `hyperdrive` dan `assets` — **hanya** bila `dbBinding = hyperdrive`
- [ ] `wrangler.local.jsonc` wujud di `app/worker/` dan **tiada** blok `hyperdrive` dalam fail itu
- [ ] Tiada `DATABASE_URL` atau connection string dalam mana-mana fail `wrangler*.jsonc`
- [ ] RLS diaktifkan pada **setiap** jadual di `schema.sql`
- [ ] Setiap jadual rekod ada `is_deleted` / `deleted_at`
- [ ] Butang "Muat Data Demo" berfungsi selepas log masuk
- [ ] Akaun demo dipaparkan pada skrin Login
