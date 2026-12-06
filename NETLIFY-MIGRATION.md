# DC COSMO CLINIC — Netlify & Local Guide

This folder runs natively on **Next.js 16.3.4 App Router** and deploys to **Netlify** (`*.netlify.app`):

- **Framework:** Next.js `16.3.4` App Router (uses Netlify's automatic Next.js runtime)
- **Database:** Netlify Database (managed Postgres via `@netlify/database`), schema in `netlify/database/migrations/0001_create_content.sql` (with automatic local `.local-data/content.json` fallback during plain `npm run dev`)
- **Media storage:** Netlify Blobs (`@netlify/blobs`, store `dc-cosmo-media`) (with automatic local fallback to `.local-data/media` and `../DC-COSMO-UPLOADED-MEDIA/objects` during plain `npm run dev`)
- **Studio authentication (`/login` & `/studio`):** Email + password verified against `OWNER_EMAIL` and `STUDIO_PASSWORD`, backed by an `HttpOnly` HMAC-SHA256 signed session cookie (`dc_cosmo_studio`).

## 1. Local Preview & Studio Login

1. Check `.env.local` (already created for local testing; change before production):
   - `OWNER_EMAIL=owner@dccosmo.local`
   - `STUDIO_PASSWORD=dccosmo-studio-2026`
2. Start the local dev server:
   ```powershell
   npm run dev
   ```
3. Open `http://localhost:3000/` for the public site, or `http://localhost:3000/studio` (which redirects to `/login`).

## 2. Deploy to Netlify (Database is Created Automatically)

You **do not** need to create or pay for an external Postgres database:

1. Push `DC-COSMO-NETLIFY-READY` to a Git repository (`.env.local` and `.local-data/` are gitignored) or deploy via `netlify-cli`.
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Configured in `netlify.toml`.
2. Because `@netlify/database` is installed in `package.json`, **Netlify automatically creates a managed Postgres database**, injects `NETLIFY_DB_URL` for you, and automatically runs:
   - `netlify/database/migrations/0001_create_content.sql` (creates the `content` table)
   - `netlify/database/migrations/0002_seed_content.sql` (inserts all 172 clinic rows with `ON CONFLICT DO NOTHING`)
3. In Netlify UI (**Project configuration → Environment variables**), set (with **Builds** and **Functions** scopes):
   - `OWNER_EMAIL` = your clinic owner email
   - `STUDIO_PASSWORD` = a strong studio password
   - `STUDIO_SESSION_SECRET` = optional random 32+ char secret
4. Trigger a redeploy so the new environment variables take effect in SSR & API routes.

## 3. Images Included & Optional Blobs Sync

All **167** existing catalogue and banner images are bundled in `public/seed-media/` inside this repository, and `/api/media/<key>` automatically falls back to `/seed-media/<key>` if Netlify Blobs does not have the key yet—so **all images work immediately on Git deploys without running any upload script first**.

New images or PDFs uploaded through `/studio` (`/api/upload`) are stored in Netlify Blobs (`dc-cosmo-media`) and take priority automatically.

### Optional: Copy the 167 images into Netlify Blobs (`dc-cosmo-media`)
If you also want the 167 baseline images copied directly into Netlify Blobs:
1. Copy **Site ID** from Netlify UI (**Project configuration → General → Site details**).
2. Create a **Personal Access Token** in Netlify UI (**User settings → Applications → Personal access tokens**).
3. Run from `DC-COSMO-NETLIFY-READY`:
```powershell
$env:NETLIFY_SITE_ID = "your-site-id"
$env:NETLIFY_AUTH_TOKEN = "your-netlify-token"
node scripts/seed-netlify-blobs.mjs
```

> **Note:** If you ever need to seed a separate Postgres database manually, `scripts/seed-netlify-db.mjs` is still included (using `NETLIFY_DB_URL` shown under **Data & Storage → Database** in Netlify UI).
