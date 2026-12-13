# AI usage

I used Claude Code (Anthropic) as a coding assistant in VS Code for most of this project. I decided what the app should do, asked for each feature, tested it on the Android emulator and asked for changes when something wasn't right. Claude wrote a large part of the code and the tests under that direction. I'm responsible for all of it, and I went through each feature before committing it.

## What I used AI for

- **Building features.** Most features were written with Claude after I described what I wanted: the TheSportsDB API layer with the cache and seed fallback, favourites, the diary twist (notes and photos), My XI with captain and vice-captain, the Diary screen with search and filters, the Matches and Match screens, team form, and pull to refresh.
- **Tests.** Jest unit tests for the domain logic (validation, reducers, the diary rules, the fallback order, team form and so on), plus Maestro flows. I haven't been able to run the Maestro flows yet, because I couldn't install the Maestro CLI.
- **Debugging.** Fixing build errors, type errors and lint errors, and Metro bundler problems while testing.
- **Testing on the emulator.** Claude drove the emulator through adb to check screens after changes, including at very large text sizes.
- **Setup and tooling.** The GitHub Actions CI workflow, release APK signing, and building and installing the APK.
- **Writing.** Commit messages, the README, and first drafts of the "Key decisions" section, which I then reworded.
- **Ideas.** I asked for a list of improvements and picked the ones to build: the Match screen, team form, writing a diary entry from a match, and pull to refresh.

## Where I corrected or changed AI output, and why

1. **The daily spotlight.** The Home spotlight (a featured player each day) sometimes showed a player who was already in my XI, which made it feel pointless. It also only showed part of the date. I asked why that player was picked, and then had it changed to skip players already in my XI and to show the full date.
2. **The Match screen's saved data.** When the Match screen was first added, the cache key for a single match was missing the match ID, so every match would have been saved under the same key. One match could then show another match's details. Lint flagged an unused variable, and that's how the mistake showed up. We fixed it to save each match under its own key.
3. **The Key decisions text.** The first draft said bundled seed data meant every list was always filled, even offline. That isn't true for matches: there is no seed data for them, so the Matches screen shows an error with Retry instead. I had it corrected so the README matches how the app actually behaves. I also reworded the section so it's in my own words.
4. **Pushing to GitHub.** I asked Claude not to push anything to GitHub without my say-so. I also asked it to keep commits split by feature, and only commit after lint, the type check and the tests passed.

## What I verified myself

- I ran the app on the Android emulator after each feature and went through the main flows: login, browsing, Details, favourites, restarting the app, the diary with camera and gallery photos, My XI, and matches.
- I checked that `npm run lint`, `npm run typecheck` and `npm test` passed before each commit, and that CI on GitHub stayed green.
- I checked the camera permission cases: allowing once, denying, and denying permanently with the Open settings path.
- I read the code for each feature so I can explain how it works, especially the twist: how a diary entry is linked to a favourite, how photos are copied into app storage, and what happens when a favourite is removed.
