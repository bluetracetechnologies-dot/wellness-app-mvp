# Calm Compass — App (`@wellness/app`)

Expo (React Native) + TypeScript client for iOS, Android and web.

## Run

```bash
npm install
npm start           # Expo dev server (press i / a, or scan QR in Expo Go)
npm run android     # open on Android emulator/device
npm run ios         # open on iOS simulator (macOS)
npm run web         # run in a browser

npm run typecheck   # tsc --noEmit
npm run lint        # eslint (eslint-config-expo)
npm test            # jest (mood-stats unit tests)
```

## Talking to the backend

Base URL resolves in `src/config.ts`:

- iOS simulator / web → `http://localhost:4000`
- Android emulator → `http://10.0.2.2:4000`
- Override anywhere with `EXPO_PUBLIC_API_URL`.

Start the [server](../server) first.

## Structure

- `src/navigation` — React Navigation root stack (`Onboarding → Main → Detail →
  Player`) and a bottom tab navigator (`Home · Mood · Library · For You`).
- `src/screens` — the 7 screens.
- `src/store` — Zustand stores (`authStore`, `moodStore`). Pure analytics
  helpers live in `src/store/moodStats.ts` and are unit-tested.
- `src/components` — `Button`, `Card`, `MoodPicker`.
- `src/lib/notifications.ts` — local daily reminder via `expo-notifications`.
- `src/theme.ts` — design tokens (colors, spacing, typography).

## Notes

The player screen (`PlayerScreen.tsx`) is a **mock** timer-based player so the
UX can be demonstrated without bundling audio; swap in `expo-audio` against
`meditation.audioUrl` for real playback.
