# ITQAN Workspace Guidelines

## Single-File Web & Android WebView Asset Sync
- All web application code, data (`WORDS_RAW`, `AUDIO`), styles, and logic live inside `index.html` (vanilla HTML/CSS/JS with zero external libraries) and `sw.js`.
- `itqan-android` hosts a WebView displaying the bundled local copy and pulling OTA updates from root `index.html` and `sw.js`.
- Whenever `index.html` or `sw.js` is modified, mirror exact copies to `itqan-android/app/src/main/assets/index.html` and `itqan-android/app/src/main/assets/sw.js` (verify matching hashes).
- Do not modify Kotlin files (`itqan-android/app/src/main/kotlin/...`) or rebuild `itqan.apk` unless explicitly requested.

## Service Worker & OTA Versioning
- `MainActivity.kt` detects OTA updates using the regex `itqan-v\d+` in `sw.js`. Always bump the cache constant `C` in `sw.js` using this exact format (e.g., `itqan-v14`) after any `index.html` change.

## Data, Audio & State Invariants
- Never alter the contents of `AUDIO`, modify the schema of `WORDS_RAW`, or generate external/network TTS for base dictionary words. Always play base words offline via `AUDIO[w.a]`.
- Keep all user state inside `S` and safely initialize any newly added fields inside `migrate(s)` so legacy saved progress upgrades cleanly.
- Ensure all UI additions fit mobile portrait WebView (`360px` width, `scrollWidth <= innerWidth`, dark/light themes) with zero external network dependencies.
