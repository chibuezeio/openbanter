# Lineup Banter

Football lineup predictions + ability ratings + side banter feed for your squad.

**Stack:** Next.js · MUI · NextAuth · MongoDB Atlas

## Features

- Interactive pitch with your Team Green / Team Blue lineups
- Click any player → drop **stats prediction** (goals, assists, tackles, saves) + **ability** (1–10)
- Auth: username/password (+ optional Google)
- Live-ish banter feed beside the pitch
- Team colors, formation spots, and players live in MongoDB — easy to customize

## Setup

1. Copy env and fill in MongoDB Atlas + Auth secret:

```bash
cp .env.example .env.local
```

2. In `.env.local`:
   - `MONGODB_URI` — Atlas connection string
   - `AUTH_SECRET` — long random string (`openssl rand -base64 32`)
   - Optional: `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` for Google login

3. Install & run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). First load seeds the default match into MongoDB.

## Customize lineups

Edit `src/lib/seed-data.ts` (names, positions, `x`/`y` on the pitch, jersey colors).  
To re-seed after changing data, delete the match doc in Atlas (slug `friendly-green-vs-blue`) or change the slug.

Theme tokens live in `src/lib/theme.ts`.

## Scripts

| Command       | What it does        |
|---------------|---------------------|
| `npm run dev` | Local development   |
| `npm run build` | Production build  |
| `npm start`   | Run production build |
