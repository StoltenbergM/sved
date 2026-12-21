# Sved

*"I can't carry it for you, but I can carry you"*

Workout points for couples. Each person logs their own training, points add up per team of two, and teams compete on a monthly leaderboard (with all-time alongside). Teams can set shared goals. Admins configure activities and point rules in the app.

Built with Next.js 16 (App Router, Server Actions), MongoDB Atlas and Tailwind. UI is in Danish.

## Run locally

1. Fill in `MONGODB_URI` in `.env.local` (your Atlas connection string, with the password filled in).
2. `npm install`
3. `npm run dev` and open http://localhost:3000

The first profile created becomes admin. On first connect the app creates the default activities and settings in the database.

## Environment variables

| Variable | Required | What |
|---|---|---|
| `MONGODB_URI` | yes | Atlas connection string |
| `MONGODB_DB` | no | Database name, default `sved` |
| `AUTH_SECRET` | yes | Long random string used to sign login cookies |
| `SIGNUP_CODE` | no | If set, people need this code to create a profile |

## Deploy to Vercel

1. Push this folder to a GitHub repo and import it in Vercel (or run `npx vercel` from this folder).
2. In the Vercel project, add the environment variables above. Use a new `AUTH_SECRET` for production.
3. In Atlas → Network Access, allow `0.0.0.0/0` (Vercel has no fixed IPs).

## How points work

- Each activity has a unit (km, min or per time) and points per unit. Minute-based activities can have intensity enabled (Let / Moderat / Hård multipliers).
- Each person has a daily cap (default 150). Entries logged first get their points first.
- Admins can **Gem** (applies to new entries) or **Gem og genberegn historik** (recalculates old entries too).
- The optional joint-day bonus (both partners trained the same day) is computed live, so toggling it always affects all history.
- The unit of an existing activity can't be changed, since old entries were measured in that unit. Hide the activity and create a new one instead.

## Structure

- `src/lib`: database, sessions, scoring and stats
- `src/app/actions`: server actions (auth, team, entries, goals, admin)
- `src/app/(app)`: logged-in pages (home, log, leaderboard, goals, profile, admin)
- `src/app/login`, `src/app/opret`, `src/app/hold`: login, signup and team setup
