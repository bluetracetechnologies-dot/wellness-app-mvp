# 🌿 Calm Compass — Wellness Platform MVP

A cross-platform **mood-tracking + meditation** wellness app, built as a
**finished basic version (MVP)**: an Expo (React Native) iOS/Android client and
a Node/Express REST backend with rules-based personalised recommendations.

> **Honest scope note.** This is a **self-directed portfolio / demo project**.
> There is **no real client** — it was inspired by a common "Mobile App MVP to
> Launch – Wellness Platform" brief to demonstrate how I scope, build, and
> verify a launch-ready MVP end to end. Content (meditations, audio URLs) is
> mock/sample data. See [What's verified vs. what needs a device](#-whats-verified-vs-what-needs-a-deviceemulator).

---

## ✨ Features

| Area | What it does |
| --- | --- |
| **Onboarding / Auth** | Email + password sign-up & login (bcrypt hashing, JWT sessions) |
| **Home dashboard** | Streak, check-in count, average mood, quick actions |
| **Mood tracker** | Log mood (1–5) + optional note; scrollable history with colour coding |
| **Meditation library** | Category-filtered catalog, detail screen, mock audio **player** |
| **Personalised "For You"** | Backend rules engine recommends sessions from the recent **mood trend** |
| **Notifications** | Local daily "check-in" reminder via `expo-notifications` |
| **Admin / content** | Key-guarded endpoint to list/add meditation catalog items |

---

## 🧭 Monorepo architecture

```mermaid
flowchart LR
  subgraph Client["📱 app/ — Expo (React Native + TypeScript)"]
    Nav["React Navigation<br/>(stack + bottom tabs)"]
    Screens["Screens<br/>Onboarding · Home · Mood · Library · Detail · Player · For You"]
    Store["Zustand stores<br/>authStore · moodStore"]
    ApiClient["api/client.ts<br/>(typed fetch wrapper)"]
    Nav --> Screens --> Store --> ApiClient
  end

  subgraph Server["🖥️ server/ — Node + Express + TypeScript"]
    Routes["REST routes<br/>/auth /moods /meditations /recommendations"]
    Auth["lib/auth<br/>bcryptjs + jsonwebtoken"]
    Rec["lib/recommend<br/>rules-based engine"]
    JsonStore["lib/store<br/>JSON-file data layer"]
    Routes --> Auth
    Routes --> Rec
    Routes --> JsonStore
  end

  ApiClient -- "HTTPS / JSON<br/>Bearer JWT" --> Routes
  JsonStore -. reads/writes .-> DB[("data/db.json")]
```

```
portfolio_wellness_app_mvp/
├── app/                 # Expo React Native client (iOS + Android + web)
│   ├── App.tsx
│   ├── src/
│   │   ├── api/         # typed API client
│   │   ├── components/  # Button, Card, MoodPicker
│   │   ├── navigation/  # stack + tab navigators + param types
│   │   ├── screens/     # 7 screens
│   │   ├── store/       # zustand stores + pure mood-stats helpers
│   │   ├── lib/         # notifications
│   │   └── theme.ts     # design tokens
│   └── __tests__/       # jest unit tests (mood stats)
├── server/              # Node + Express REST API
│   ├── src/
│   │   ├── routes/      # auth, moods, meditations, recommendations
│   │   ├── lib/         # auth, store, recommend, http, id
│   │   └── app.ts       # express app factory
│   └── test/            # vitest unit + integration tests
├── docs/CI.md           # CI notes (no workflow committed — see note)
├── LICENSE              # MIT
└── README.md
```

---

## 🧰 Tech stack

- **Client:** Expo SDK 57, React Native 0.86, React 19, TypeScript, React
  Navigation v7 (native-stack + bottom-tabs), Zustand, expo-notifications.
- **Server:** Node 20+, Express 4, TypeScript (ESM, run via `tsx`),
  `bcryptjs` + `jsonwebtoken` (both **pure JS** — no native builds), `zod` for
  input validation, a dependency-free JSON-file data layer.
- **Tests:** Vitest + Supertest (server), Jest + babel (client).
- **No external database / native modules** — deliberately chosen so the whole
  stack installs and runs anywhere with just Node.

---

## 🚀 Getting started

### 1. Backend (`server/`)

```bash
cd server
cp .env.example .env        # optional — sensible defaults exist
npm install
npm test                    # vitest: auth hashing/JWT + recommendation + API
npm start                   # http://localhost:4000
```

Quick smoke test:

```bash
curl -s localhost:4000/api/health
curl -s -X POST localhost:4000/api/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@wellness.app","password":"pass1234","name":"Demo"}'
```

### 2. Mobile app (`app/`)

```bash
cd app
npm install
npm run typecheck           # tsc --noEmit
npm run lint                # eslint (expo config)
npm test                    # jest
npm start                   # Expo dev server → press i / a, or scan QR
```

> The app talks to the backend at `http://localhost:4000` (iOS/web) or
> `http://10.0.2.2:4000` (Android emulator). Override with the
> `EXPO_PUBLIC_API_URL` env var. Start the **server first**.

---

## ✅ What's verified vs. what needs a device/emulator

**Verified in a headless CI-style sandbox** (Linux, no emulator):

- ✅ `npm install` succeeds in **both** `app/` and `server/`.
- ✅ **Server:** `tsc --noEmit` clean; **15 vitest tests** pass (password
  hashing, JWT round-trip/tamper, recommendation rules, full API integration);
  live `curl` of signup / login / create-mood / recommendations / catalog /
  admin all return correct JSON + status codes.
- ✅ **App:** `tsc --noEmit` clean; `eslint` clean; **6 jest tests** pass
  (mood average + streak logic).

**Needs a real device / emulator (not run here):**

- 📱 Native iOS/Android build & on-device UI (requires Xcode / Android SDK or
  EAS Build).
- 🔔 Actual delivery of local notifications (permission + scheduling logic is
  implemented; delivery is OS-driven).
- 🎧 Real audio streaming — the player screen is intentionally a **mock**
  (timer-driven) so no audio assets are bundled; wiring `expo-audio` to
  `meditation.audioUrl` is the documented next step.

See [`docs/CI.md`](docs/CI.md) for the exact commands and how this maps to CI.

---

## 🗺️ Roadmap (post-MVP)

- Persist auth token on device (`expo-secure-store`) + auto-login.
- Real audio playback (`expo-audio`) and offline downloads.
- Swap the JSON store for Postgres/Prisma; add refresh tokens.
- Web admin dashboard for the content team.
- Charts for mood trends over time.

## 📄 License

MIT — see [LICENSE](LICENSE).
