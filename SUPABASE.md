# Supabase and Vercel setup

## Supabase

The database schema is in [`supabase/schema.sql`](./supabase/schema.sql). Run it in the Supabase SQL Editor if the tables are not already set up.

## Vercel projects

Deploy the frontend and backend as separate Vercel projects connected to this GitHub repository:

- **Frontend project Root Directory:** `pulse_works_frontend-main/pulse_works_frontend-main`
- **Backend project Root Directory:** `pulse_works_backend-main/pulse_works_backend-main`

Set these environment variables in the **frontend Vercel project**:

- `VITE_API_URL=https://trailrepo13-x6ed.vercel.app/api`

Set these environment variables in the **backend Vercel project**:

- `SUPABASE_URL` — your Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY` — the backend-only service role key. Never add this to the frontend project.
- `JWT_SECRET` — a long, random secret for signing login tokens.
- `FRONTEND_URL` — the frontend origin, for example `https://trailrepo13.vercel.app` (no path such as `/login`).

Add variables to the Production, Preview, and Development environments as needed, then redeploy each project after changing variables. Pushes to the connected Git branch will trigger Vercel deployments; no VPS or SSH secrets are required.

## Local development

For local development only, run `docker compose -f docker.compose.yml up --build` after configuring the backend environment file. The Compose setup maps the frontend to `http://localhost:5173` and the API to `http://localhost:5001`.

Alternatively, copy [`pulse_works_backend-main/pulse_works_backend-main/.env.example`](./pulse_works_backend-main/pulse_works_backend-main/.env.example) to the backend directory's `.env`, then run `npm install`, `npm run seed:admin`, and `npm run dev` from that directory.
