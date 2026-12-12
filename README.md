# PITCH

PITCH is a React Native app for IPL cricket fans. You sign in, browse IPL players, teams and grounds, open any item for its details, and save favourites. Each favourite can hold a personal diary of notes and photos, such as a match you watched or a visit to a ground. The app also has a light and a dark theme.

Data comes from [TheSportsDB](https://www.thesportsdb.com/) (players, teams, grounds) and [DummyJSON](https://dummyjson.com/) (sign-in).

## Features

- **Sign in** with form validation (react-hook-form + zod). The session token is kept in the device's secure storage (Keychain / Android Keystore), so you stay signed in after a restart. Log out from Profile.
- **Discover (Home)**: a Players / Teams / Grounds switch with compact cards (photo, name and one line of detail; the full story is on the Details screen) and a search box. Search matches names, countries and roles (for example "sri lanka" or "bowler"), and loads the remaining squads automatically so it covers every team. Each list has loading, error-with-retry, empty and no-match states.
- **Details**: receives only an ID through navigation and loads its own data. It has a favourite toggle.
- **Favourites**: saved on the device, so they survive closing and reopening the app. Removing a favourite that has diary entries asks for confirmation first.
- **Diary (twist)**: add, edit and delete notes with an optional photo on any favourite. Each entry has a date, today by default, that you can change with a calendar (future days can't be picked), and entries are listed newest date first. Photos come from the camera or the gallery and are copied into app storage. Camera permission is handled for granted, denied, blocked (with an Open settings action) and unavailable. Cancelling the picker is not treated as an error.
- **My XI**: pick any 11 players from any team or country and choose a captain. Add players with one tap from the "Add players" screen (with the same search), or from a player's Details screen. The My XI tab shows the player count, how many countries are in the XI and what is still missing, and the XI is saved on the device. Drag a player by the grip to move them anywhere in the order; holding near the top or bottom edge scrolls the list, and the numbers update as you drag. Each player also has a ⋮ menu to make them captain, move them up or down one place (useful with a screen reader), swap them for another player in the same position, view details or remove them.
- **Offline-friendly data**: API results are cached on the device, and bundled seed data is used if the API is unreachable or rate-limited.
- **Dark mode (bonus)**: a toggle on Profile, remembered across restarts. Both palettes are contrast-checked in tests.
- **Accessibility and layout**: Feather icons only, touch targets of at least 48dp, screen-reader labels, and a responsive layout (one column on phones, two on tablets).

## Setup (Windows)

Prerequisites: Node 20 or newer, JDK 17, Android Studio with an Android SDK and an emulator (AVD). See the official [environment setup guide](https://reactnative.dev/docs/set-up-your-environment) (choose "React Native CLI", Windows, Android).

```powershell
# 1. Install dependencies
npm install

# 2. Create your .env from the example (the free TheSportsDB test key is 123)
Copy-Item .env.example .env

# 3. Start an emulator from Android Studio (Device Manager), then start Metro
npm start

# 4. In a second terminal: forward Metro's port to the device and build the app
adb reverse tcp:8081 tcp:8081
npm run android
```

Sign in with a DummyJSON test user, for example `emilys` / `emilyspass`.

Tips:

- After changing `.env`, restart Metro with `npm start -- --reset-cache`, because values are inlined at build time.
- If the emulator has no internet (images or API fail), start it with Google DNS: `emulator -avd <your_avd> -dns-server 8.8.8.8`.
- If the app shows "Unable to load script", run `adb reverse tcp:8081 tcp:8081` again and reload.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the Metro bundler |
| `npm run android` | Builds and installs the debug app on the emulator or device |
| `npm run ios` | Builds the iOS app (macOS only, not tested) |
| `npm run lint` | ESLint over the project |
| `npm run typecheck` | TypeScript type check (`tsc --noEmit`) |
| `npm test` | Jest unit tests |

### Release APK (Windows)

```powershell
cd android
.\gradlew assembleRelease
```

The APK is written to `android\app\build\outputs\apk\release\app-release.apk`. As in the React Native template, the release build is signed with the debug keystore, which is fine for a demo but not for a store upload. Install it with `adb install -r android\app\build\outputs\apk\release\app-release.apk`.

## Architecture

```
src/
  app/           store, root reducer, persistence, providers, App root
  navigation/    auth stack, tabs, Home/Favourites stacks, typed route params
  domain/        pure TypeScript: types, mappers, rules (no React, fully unit-tested)
    auth/ catalog/ diary/ favourites/ myXi/ preferences/
  features/      one folder per feature: screens, components, api, services, slices
    auth/ discover/ favourites/ diary/ myXi/ preferences/ profile/
  shared/        reusable UI components, config (env), utils (storage)
  theme/         colour, spacing, typography tokens; light and dark palettes
```

- **Feature folders** keep each feature's screens, components and state together.
- **Domain layer** (`src/domain`) holds the business rules as pure functions: mapping API responses, cache freshness, the diary cascade when a favourite is removed, the My XI rules, photo-picking outcomes, and theme preference restore. Most tests target this layer because it needs no device.
- **Native code behind services**: Keychain, MMKV, the image picker and the file system are wrapped in small services, so screens and reducers don't call native modules directly, and tests can mock them.

### Data flow: API, then cache, then seed fallback

1. A screen asks RTK Query for data (for example `useGetTeamsQuery`).
2. The request goes through a rate gate (a short gap between calls and a cool-down after a 429), because the free TheSportsDB key is rate-limited.
3. A successful response is mapped into the app's own `CatalogItem` type and saved to an MMKV cache with a timestamp.
4. If the API fails, the app uses a fresh cache entry first, then a stale one, and finally the bundled seed data, so the lists are never empty just because the network or the API is down.

## State management

The app uses **Redux Toolkit** with **RTK Query**.

- **RTK Query** handles server data: loading, error, retry and caching for each request. Screens just call a hook and get `data`, `isLoading` and `isError` back, with no hand-written loading flags or effects.
- **Plain Redux slices** handle data that belongs to the user: the session, favourites, diary entries and the theme preference.
- **Persistence**: the favourites, diary, My XI and preferences slices are saved to MMKV (a fast on-device key-value store) whenever they change, and loaded back at start-up. Saved data is checked as it loads, so a corrupt or old value falls back to a safe default instead of crashing.
- **Secrets**: the auth token is stored in Keychain (encrypted secure storage), never in MMKV.

## Key decisions

<!-- Write these in your own words. -->

### Why React Native CLI instead of Expo

_To be written._

### Why Redux Toolkit with RTK Query

_To be written._

### Why MMKV for persistence and Keychain for the token

_To be written._

### How the diary twist was designed

_To be written._

### Why an API, then cache, then seed fallback

_To be written._

## Testing

Jest unit tests cover the domain logic and the reducers: auth validation and session restore, API mapping and fallback, favourites, the diary reducer and cascade, photo cleanup, permission outcomes, the My XI rules (11 players, captain, reordering and swapping) and restore, diary dates and the calendar grid, search matching, theme preference, and colour contrast for both palettes. Run them with `npm test`.

## Known limitations

- Register is simulated: DummyJSON does not create real accounts, so only its test users can sign in.
- Favourites and diary entries are stored per device, not per account. Another user who signs in on the same device sees the same data.
- TheSportsDB's free key is rate-limited. When limits are hit, the app shows cached or bundled seed data, which may be out of date.
- Only IPL squads are available. TheSportsDB has records for national teams (for example Sri Lanka Cricket and India Cricket), but the free key returns no players for them, so international teams are not included. Search covers the IPL squads, which have few Sri Lankan players in TheSportsDB's data.
- Android was tested on an emulator. iOS has not been tested on a device.

## Roadmap

- Custom players and teams
- Organiser-run auction with team purses
- Tournaments with manual fixtures
- Ball-by-ball scoring
- Scorecards, points table and stats
- Player profile with batting and bowling style
- Real multi-user play through our own backend

## Screenshots

Images go in `docs/screenshots/`:

| Screen | File |
| --- | --- |
| Login | `docs/screenshots/login.png` |
| Home | `docs/screenshots/home.png` |
| Details | `docs/screenshots/details.png` |
| Favourites | `docs/screenshots/favourites.png` |
| Diary entry with photo | `docs/screenshots/diary-entry.png` |

<!--
After adding the images, show them here, for example:
<img src="docs/screenshots/login.png" width="240" />
-->
