# PITCH

[![CI](https://github.com/niruthigan1708/Pitch/actions/workflows/ci.yml/badge.svg)](https://github.com/niruthigan1708/Pitch/actions/workflows/ci.yml)

PITCH is a React Native app for IPL cricket fans. You sign in, browse IPL players, teams and grounds, follow fixtures and results, open any item for its details, save favourites and pick your own XI. Each favourite can hold a personal diary of notes and photos, such as a match you watched or a visit to a ground. The app also has a light and a dark theme.

Data comes from [TheSportsDB](https://www.thesportsdb.com/) (players, teams, grounds, matches) and [DummyJSON](https://dummyjson.com/) (sign-in).

## Features

- **Sign in** with form validation (react-hook-form + zod). The session token is kept in the device's secure storage (Keychain / Android Keystore), so you stay signed in after a restart. Log out from Profile.
- **Home overview**: a dashboard with a My XI snapshot (captain and vice-captain), an IPL teams strip, the next match (or the latest result off-season), recent diary entries and a daily spotlight. The spotlight changes every day, skips players already in your XI and things you've saved, and on most days picks something related to your favourites (players from favourite teams, teammates of favourite players, favourite teams' home grounds). It refreshes when the app returns to the foreground on a new day.
- **Discover (Home)**: an Overview / Players / Teams / Grounds switch with compact cards (photo, name and one line of detail; the full story is on the Details screen) and a search box. Search matches names, countries and roles (for example "sri lanka" or "bowler"), and loads the remaining squads automatically so it covers every team. Each list has loading, error-with-retry, empty and no-match states.
- **Matches**: upcoming IPL fixtures (soonest first) and results (latest first) with team badges, scores, venue and the start time in your time zone. Cached for an hour, with the same offline fallback as the other lists. Tap a match for its **Match** screen: the match artwork, both teams and scores, the result, the venue and city, and the stage, season, day or night session and status. Teams and the ground open their own Details screens. The list shows when it was last updated.
- **Details**: receives only an ID through navigation and loads its own data. It has a favourite toggle. A team's page also shows its **form**: recent results (won or lost, latest first) and its next fixture, each opening the match.
- **Pull to refresh** on Matches, Match and Details. A pull always asks the API, even when the saved data is still fresh; if the API cannot be reached, the saved data stays with a notice.
- **Favourites**: saved on the device, so they survive closing and reopening the app. Removing a favourite that has diary entries asks for confirmation first.
- **Diary (twist)**: add, edit and delete notes with an optional photo on any favourite. Each entry has a date, today by default, that you can change with a calendar (future days can't be picked), and entries are listed newest date first. Photos come from the camera or the gallery and are copied into app storage. Camera permission is handled for granted, denied, blocked (with an Open settings action) and unavailable. Cancelling the picker is not treated as an error. From a Match screen you can start an entry in a favourite team's diary, dated on the match day, with the score, venue and result already filled in.
- **Diary screen**: every entry in one list (Home → Recent diary → View all), newest first. Search matches the entry text and the player, team or ground name, ignoring case and accents. Filter by kind, and by month once entries span more than one.
- **My XI**: pick any 11 players from any team or country and choose a captain and vice-captain (always different players). Add players with one tap from the "Add players" screen (with the same search), or from a player's Details screen. The My XI tab shows the player count, how many countries are in the XI and what is still missing, and the XI is saved on the device. Drag a player by the grip to move them anywhere in the order; holding near the top or bottom edge scrolls the list, and the numbers update as you drag. Each player also has a ⋮ menu to make them captain, move them up or down one place (useful with a screen reader), swap them for another player in the same position, view details or remove them. A **team balance** note flags a missing wicketkeeper, fewer than 5 bowling options (a T20 side needs 5 to cover 20 overs) or fewer than 6 batting options; it is advice only. The **share** button in the header sends the XI as a text team sheet through the system share sheet.
- **Offline-friendly data**: API results are cached on the device, and bundled seed data is used if the API is unreachable or rate-limited.
- **Dark mode (bonus)**: a toggle on Profile, remembered across restarts. Both palettes are contrast-checked in tests.
- **Accessibility and layout**: Feather icons only, touch targets of at least 48dp, screen-reader labels on every control, and a responsive layout (one column on phones, two on tablets). Layouts were checked at the largest system text size: filter bars switch to scrollable chips so labels are never cut off. My XI rows offer Move up, Move down and Options as screen-reader actions, so the XI can be reordered without dragging.

## Setup (Windows)

Prerequisites: Node 22.11 or newer, JDK 17 or newer, Android Studio with an Android SDK and an emulator (AVD). See the official [environment setup guide](https://reactnative.dev/docs/set-up-your-environment) (choose "React Native CLI", Windows, Android).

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

GitHub Actions runs the typecheck, lint and tests on every push to `main` and on pull requests (see `.github/workflows/ci.yml`).

### Release APK (Windows)

```powershell
cd android
.\gradlew assembleRelease
```

The APK is written to `android\app\build\outputs\apk\release\app-release.apk`. Install it with `adb install -r android\app\build\outputs\apk\release\app-release.apk`.

#### Release signing

Without a release key, the release build is signed with the debug keystore, as in the React Native template. That is fine for testing on your own devices but not for sharing the APK or uploading it to the Play Store. To sign with your own key:

1. Create a key once (keep the file and passwords safe and **never commit them**; if you lose the key you cannot update the app on the Play Store):

   ```powershell
   keytool -genkeypair -v -keystore pitch-upload.keystore -alias pitch-upload -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Add these lines to your **user** Gradle properties, `%USERPROFILE%\.gradle\gradle.properties` (not the project's `android/gradle.properties`):

   ```properties
   PITCH_UPLOAD_STORE_FILE=C:/path/to/pitch-upload.keystore
   PITCH_UPLOAD_STORE_PASSWORD=...
   PITCH_UPLOAD_KEY_ALIAS=pitch-upload
   PITCH_UPLOAD_KEY_PASSWORD=...
   ```

3. Run `.\gradlew assembleRelease` again. When all four properties are set, the release build is signed with your key; otherwise it falls back to the debug key. Check the signer with `apksigner verify --print-certs app\build\outputs\apk\release\app-release.apk`.

## Architecture

```
src/
  app/           store, root reducer, persistence, providers, App root
  navigation/    auth stack, tabs, Home/Favourites stacks, typed route params
  domain/        pure TypeScript: types, mappers, rules (no React, fully unit-tested)
    auth/ catalog/ diary/ favourites/ matches/ myXi/ preferences/
  features/      one folder per feature: screens, components, api, services, slices
    auth/ discover/ favourites/ diary/ matches/ myXi/ preferences/ profile/
  shared/        reusable UI components, hooks, config (env), utils (storage)
  theme/         colour, spacing, typography tokens; light and dark palettes
```

- **Feature folders** keep each feature's screens, components and state together.
- **Domain layer** (`src/domain`) holds the business rules as pure functions: mapping API responses, cache freshness, the diary cascade when a favourite is removed, diary search, the My XI rules and team balance, the daily spotlight, match parsing, photo-picking outcomes, and theme preference restore. Most tests target this layer because it needs no device.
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

### Why React Native CLI instead of Expo

The lectures used the React Native CLI, and my app needed a few native libraries anyway: MMKV for storage, Keychain for the login token, an image picker for the camera and gallery, and file access for saving diary photos. With the CLI, the `android/` folder is right there in the project, so these just work. I could also change native settings myself; for example, release builds are signed with my own upload key when one is set up in `build.gradle`. Expo can do most of this with dev builds, but it would have been an extra layer I didn't need.

### Why Redux Toolkit with RTK Query

The app has two kinds of data. One kind comes from the API: players, teams, grounds and matches. For that I wanted caching, loading and error states, and no repeated requests, and RTK Query gives me all of that. I used `queryFn` so every request goes through my own fallback logic (API, then saved data, then seed data) and the rate limiter. The other kind is the user's own data: login, favourites, diary, My XI and theme. That lives in normal Redux slices. I kept the actual rules (for example "an XI can't have more than 11 players") as plain functions in `src/domain`, so I could test them without React. Having everything in one store also made it easy to combine data, like showing diary entries together with the favourite they belong to.

### Why MMKV for persistence and Keychain for the token

MMKV is fast and synchronous, so I can read the saved favourites, diary and XI before the first screen renders. That way they show up straight away after a restart, without a loading spinner. Whenever one of those slices changes, it gets written back. When the app loads them again, each one is checked first, so old or broken saved data can't crash the app. The login token is different: the assignment says not to keep it in MMKV, and it's sensitive anyway, so it goes in Keychain (Android Keystore), which the system encrypts.

### How the diary twist was designed

My twist is personal notes and photos, so I built it as a diary. Each entry belongs to one favourite (a player, team or ground), and the entries show up on that item's Details screen. This made the most sense to me because the note is always about something specific. The tricky part was removing a favourite: its diary entries and photos would be left behind, so the app now asks first and then deletes them. Photos are copied into the app's own storage, so they stay even if the original is deleted from the gallery. Each entry also has a date, so I can write about a match from a few days ago.

### Why an API, then cache, then seed fallback

TheSportsDB's free key has a rate limit, and I wanted the app to still work without internet. So every request follows the same order. If there's saved data that's still recent, the app uses it and doesn't call the API. Otherwise it calls the API. If the API fails, it uses the old saved data, however old it is. For players, teams and grounds there is also seed data bundled with the app as a last resort, so those lists are never empty, even on a first launch with no internet. Matches have no seed data and show an error with Retry instead. When the app shows saved data, a notice with a Retry button tells the user. Pull to refresh skips the "recent saved data" step so you can force fresh data. This logic is a plain function, so each case has its own unit test.

## Testing

Jest unit tests cover the domain logic and the reducers: auth validation and session restore, API mapping and fallback, favourites, the diary reducer and cascade, photo cleanup, permission outcomes, the My XI rules (11 players, captain and vice-captain, reordering and swapping), team balance hints, the share text and restore, diary dates, the calendar grid and diary search, the daily spotlight, match parsing and splitting, team form and the match diary draft, the refresh path of the cache fallback, search matching, theme preference, and colour contrast for both palettes. Run them with `npm test`.

### End-to-end flows (Maestro)

`.maestro/` holds [Maestro](https://maestro.mobile.dev/) flows for the main journeys: signing in, building an XI (captain, vice-captain, reordering, balance hint), writing and searching a diary entry, and opening matches. Install the Maestro CLI, start an emulator with the app installed, then run:

```powershell
maestro test .maestro
```

**Each flow starts from a fresh install** (`clearState`), which wipes the app's favourites, diary and XI on that device. Use a test emulator, not one with data you want to keep. The flows need network access for TheSportsDB and DummyJSON.

## Known limitations

- Register is simulated: DummyJSON does not create real accounts, so only its test users can sign in.
- Favourites and diary entries are stored per device, not per account. Another user who signs in on the same device sees the same data.
- TheSportsDB's free key is rate-limited. When limits are hit, the app shows cached or bundled seed data, which may be out of date.
- Matches are partial: with the free key TheSportsDB returns upcoming fixtures only during the season, just the latest result, and the first 15 matches of a season. The Matches screen says so.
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

Android emulator, dark theme.

| Home | Matches | My XI |
| --- | --- | --- |
| <img src="docs/screenshots/home.png" width="240" alt="Home overview" /> | <img src="docs/screenshots/matches.png" width="240" alt="Matches" /> | <img src="docs/screenshots/my-xi.png" width="240" alt="My XI" /> |

| Details | Favourites | Diary |
| --- | --- | --- |
| <img src="docs/screenshots/details.png" width="240" alt="Player details" /> | <img src="docs/screenshots/favourites.png" width="240" alt="Favourites" /> | <img src="docs/screenshots/diary.png" width="240" alt="Diary" /> |

| Login | Twist: note and photo on Details |
| --- | --- |
| <img src="docs/screenshots/login.png" width="240" alt="Login" /> | <img src="docs/screenshots/twist.png" width="240" alt="Diary entry with a photo on a team's Details screen" /> |
