# Lineup Banter

Football lineup predictions + ability ratings + side banter feed for your squad.

**Stack:** Next.js · MUI · NextAuth · MongoDB Atlas

## Features

- Interactive pitch with your Team Green / Team Blue lineups
- Click any player → drop **stats prediction** (goals, assists, tackles, saves) + **ability** (1–10)
- Auth: username/password (+ optional Google), with forgot-password reset emails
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
   - Optional SMTP (`SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` / `EMAIL_FROM`) so
     forgot-password emails go out. Without SMTP, local/dev prints the reset
     link in the terminal and on the forgot-password page.

3. Install & run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Lineups and ratings

MongoDB is the single source of truth for Match Centre. The announced XIs live in
`src/lib/ph-lineups.ts` (also used by the landing page). Push that lineup into Atlas
with:

```bash
npm run sync:match
```

Or edit the `matches` doc (slug `friendly-green-vs-blue`) directly.

Every player starts on a default stat sheet — 70 in each stat, which weighs out to
OVR 70 — shown with a dashed badge until someone reviews them. Once reviews exist the
badge is the plain average of every submitted rating, with no phantom votes pulling it
toward a baseline, so a single review shows that reviewer's exact score. A team's
RATING averages all eleven players under the same rule.

Theme tokens live in `src/lib/theme.ts`.

## Scripts

| Command       | What it does        |
|---------------|---------------------|
| `npm run dev` | Local development   |
| `npm run build` | Production build  |
| `npm start`   | Run production build |
