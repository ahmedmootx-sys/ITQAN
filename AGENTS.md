# ITQAN Workspace Guidelines

## Single-File Web & Android WebView Asset Sync
- All web application code, data (`WORDS_RAW`, `AUDIO`), styles, and logic live inside `index.html` (vanilla HTML/CSS/JS with zero external libraries) and `sw.js`.
- `itqan-android` hosts a WebView displaying the bundled local copy and pulling OTA updates from root `index.html` and `sw.js`.
- Whenever `index.html` or `sw.js` is modified, mirror exact copies to `itqan-android/app/src/main/assets/index.html` and `itqan-android/app/src/main/assets/sw.js` (verify matching hashes).
- Keep `sentences.json` mirrored to `itqan-android/app/src/main/assets/sentences.json` as well, and retain IndexedDB + CDN fallback in `loadSentencesData()` since `MainActivity.kt` OTA only fetches `index.html` and `sw.js`.
- Do not modify Kotlin files (`itqan-android/app/src/main/kotlin/...`) or rebuild `itqan.apk` unless explicitly requested.

## Service Worker & OTA Versioning
- `MainActivity.kt` detects OTA updates using the regex `itqan-v\d+` in `sw.js`. Always bump the cache constant `C` in `sw.js` using this exact format (e.g., `itqan-v14`) after any `index.html` change.
- Keep `sw.js` using **Stale-While-Revalidate** for same-origin app assets and lazy-fetched `sentences.json`, while bypassing `.apk`, audio extensions, and cross-origin CDN audio requests from Cache Storage.

## Data, Audio & State Invariants
- Never alter the contents of `AUDIO` or `BOT_POSES`, modify the schema of `WORDS_RAW`, or generate external/network TTS/images for base dictionary words or bot poses. Always play base words offline via `AUDIO[w.a]`.
- Keep the "أهم 5000 جملة" track strictly separated from `WORDS_RAW` and `AUDIO`: lazy-load sentence data from external `sentences.json` and cache fetched audio blobs in `IndexedDB` (`itqan_sentences_db`, keyed by sentence `id`) — never Base64-inline them in `index.html` or store binary blobs in `localStorage`.
- When transcribing and slicing the 5000-phrases Drive recordings into `sentences.json`, use well-known English idioms/expressions and section context (stopping to report filename + timestamp only when genuinely unclear), exclude `"Pages ... to ..."` announcements, use Chapter/Section headers to structure units/sections, and attach spoken `"equals"`/equivalence explanations as a `note` on the preceding sentence.
- Keep all user state inside `S` and safely initialize any newly added fields inside `migrate(s)` so legacy saved progress upgrades cleanly.
- Advance `S.streak` only after all daily due cards finish (`c.nw + c.learn + c.rev === 0` with `S.doneToday > 0`), and reset `S.streak` cleanly in `rollDay()` when a day is missed without clearing `S.cards`.
- Ensure all UI additions fit mobile portrait WebView (`360px` width, `scrollWidth <= innerWidth`, dark/light themes) with zero external network dependencies.
