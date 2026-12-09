# Supabase setup

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL Editor.
2. Copy the project URL and **service role** key from the project API settings into the root `.env` file. Start from [`.env.example`](./.env.example). Keep the service role key private; it is only used by the backend.
3. Set a strong `JWT_SECRET` in the same file.
4. Build and start the app with `docker compose -f docker.compose.yml up --build`.

For local backend development, copy [`pulse_works_backend-main/pulse_works_backend-main/.env.example`](./pulse_works_backend-main/pulse_works_backend-main/.env.example) to that backend directory's `.env`, then run `npm install`, `npm run seed:admin`, and `npm run dev` from the backend directory.

The Supabase schema starts empty. Existing MongoDB users and tasks are not copied automatically; export and migrate that data separately before switching production traffic.
