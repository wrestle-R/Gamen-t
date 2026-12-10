# Gamen’t web

Play quick party games, duels, and a solo word puzzle. Open a private room to send a friend an invite, or use Quick Match to find a public room. Guest play works without an account.

## Run locally

Use Node.js 20.20 or later. From the repository root, run:

```sh
cd next
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3211
```

Open [the local arcade](http://127.0.0.1:3211/games). Use a second browser profile or an incognito window to test a room as a different player. Open `/docs` for each game's rules.

Rooms are temporary. Keep this Next.js process running during a match. A room closes after everyone disconnects, and a server restart clears the room list.

Vercel production uses shared PostgreSQL room state. Connect a database that provides `POSTGRES_URL` to the project before deploying. The room API creates its table on first use.

## Optional accounts

Copy `.env.example` to `.env.local` and set `API_URL` and `SUPABASE_ANON_KEY` to your Supabase Auth project values. Enable email confirmation in Supabase Auth and set its Site URL to the Gamen’t web origin. Restart the app after changing the environment.

The Android development app uses this same server. See [mobile setup](../mobile/README.md).

## Checks

```sh
npm run lint
npm run typecheck
npm run build
```
