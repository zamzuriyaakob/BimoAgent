# Templat Asas Projek Vite + React + Tailwind + Cloudflare Workers & D1

## 1. `package.json`
```json
{
  "name": "bz-bimo-cf-app",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "cf:dev": "wrangler dev",
    "cf:deploy": "npm run build && wrangler deploy"
  },
  "dependencies": {
    "lucide-react": "^0.460.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^7.0.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.0.0",
    "vite": "^6.0.0",
    "wrangler": "^3.90.0"
  }
}
```

## 2. `vite.config.js`
```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
});
```

## 3. `wrangler.toml`
```toml
name = "bz-bimo-cf-app"
main = "worker/index.js"
compatibility_date = "2025-01-01"

[assets]
directory = "./dist"
not_found_handling = "single-page-application"
binding = "ASSETS"

[[d1_databases]]
binding = "DB"
database_name = "bz_bimo_db"
database_id = "GANTIKAN_DENGAN_DATABASE_ID_ANDA"
```

## 4. `.dev.vars.example` (Salin ke `.dev.vars` untuk ujian tempatan)
```env
JWT_SECRET=tukar_kepada_rahsia_rawak_sekurang_kurangnya_32_aksara
```

## 5. `worker/index.js` (Templat Asas API + D1)
```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, url);
    }

    return env.ASSETS.fetch(request);
  },
};

async function handleApi(request, env, url) {
  try {
    if (url.pathname === '/api/health' && request.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT 1 AS ok').all();
      return Response.json({ status: 'ok', db: results[0]?.ok === 1 });
    }

    return Response.json({ error: 'Endpoint tidak dijumpai' }, { status: 404 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
```

