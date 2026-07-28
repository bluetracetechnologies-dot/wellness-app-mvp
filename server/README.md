# Calm Compass — Server (`@wellness/server`)

Node + Express + TypeScript REST API for the Calm Compass wellness app.
Zero native modules, zero external database — data is persisted to a JSON file.

## Run

```bash
npm install
cp .env.example .env    # optional
npm start               # tsx src/index.ts  → http://localhost:4000
npm test                # vitest run
npm run typecheck       # tsc --noEmit
npm run build           # emit dist/ (tsc)
```

## Environment

See [`.env.example`](.env.example): `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`,
`DATA_FILE`. Admin endpoints also read `ADMIN_KEY` (default `dev-admin-key`).

## API

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | — | Liveness check |
| POST | `/api/auth/signup` | — | Create account → `{ token, user }` |
| POST | `/api/auth/login` | — | Log in → `{ token, user }` |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/moods` | Bearer | List own mood entries (newest first) |
| POST | `/api/moods` | Bearer | Create mood entry `{ mood: 1..5, note? }` |
| DELETE | `/api/moods/:id` | Bearer | Delete own mood entry |
| GET | `/api/meditations` | — | Catalog (optional `?category=`) |
| GET | `/api/meditations/:id` | — | Single meditation |
| POST | `/api/meditations` | `x-admin-key` | **Admin:** add catalog item |
| GET | `/api/recommendations` | Bearer | Personalised sessions from mood trend |

## Recommendation logic

`src/lib/recommend.ts` is a transparent, unit-tested rules engine: it takes a
recent window of mood entries, computes the average + trend (improving /
declining / stable), buckets the user as low / neutral / good, and ranks
meditation categories accordingly (e.g. low mood → calm/anxiety first, shorter
sessions first). No ML — easy to explain and test.

## Data layer

`src/lib/store.ts` is a small promise-serialised JSON-file store seeded with
sample meditations on first boot. Swappable for a real DB behind the same
interface.
