# Project Status

## Current phase

P4 — Body and Measurements is signed off for local Android use. P5 — Experience and Polish is in progress. P5-01 through P5-12 are implemented, including local data management and Privacy & Security. The custom numeric keypad remains a trial with system input available. Further P5 tasks require individual scope approval. iOS, lint cleanup and production distribution are deferred.

## Implemented

- Expo Router shell with Home, Workouts, Quick Log, Body and More.
- Offline starter exercise catalogue, search, filters and read-only catalogue browsing.
- Workout start, resume, set logging, completion, summaries, history, editing, soft deletion and previous-performance prefill.
- Progress with weight records and weekly consistency, derived from completed history.
- Local settings for weight units, weekly target, prefill and haptics.
- Versioned Vault JSON export, validated preview, merge and confirmed replacement.
- Measurement sessions, notes, editing, deletion, built-in and custom types, previous-value references and neutral body progress reports.
- Additive SQLite migrations, including portable measurement IDs and settings.

## Verified

- P5-12 TypeScript, 61 Node tests and 16 Python tests passed. Lint retains 8 existing warnings. An isolated Android release verified Settings navigation, the privacy screen and the encrypted-backup shortcut with password protection enabled.

- P5-11 TypeScript, 61 Node tests and 16 Python tests passed. Lint retains 8 existing warnings. An isolated Android release verified the management screen, confirmation dialogs, typed reset enabling and backup navigation. Destructive operations and rollback were verified using in-memory SQLite. Destructive actions were not executed on the emulator.

- P5-10 TypeScript, 55 Node tests and 16 Python tests passed. An isolated Android release verified custom date selection, empty dataset handling, CSV generation, sharing and folder saving. The saved workout CSV was parsed independently. Lint retains 8 existing warnings.

- P5-09 TypeScript, 51 Node tests and 16 Python tests passed. Lint retains 8 existing warnings. An isolated Android release verified standard and encrypted file saving, native sharing, password rejection, encrypted restore preview and duplicate-safe merge. An independent implementation decrypted the Android-generated backup and Android opened an independently generated backup. iOS encrypted derivation remains deferred.

- P5-08 TypeScript, 48 Node tests and 16 Python tests passed. An isolated Android release verified opening a matched overview, its credits and cues, and the unmatched exercise fallback. The bundle schema is tested directly. Lint retains 8 existing warnings.

- P5-07 TypeScript, 45 Node tests and 16 Python tests passed. An isolated Android release verified permission prompting, weekly alarm registration, restart persistence, day changes and cancellation. A temporary short-delay trigger verified background notification delivery. Weekly delivery timing on a physical device remains unverified. Android may delay inexact reminders.

- P5-06 TypeScript, 43 Node tests and 15 Python tests passed. An isolated Android release verified the populated Home layout in Dark and Light modes. Empty-state layout remains unverified on Android.

- P5-05 TypeScript, 43 Node tests and 15 Python tests passed. Lint reports 8 existing warnings. An isolated Android release verified theme selection, persistence, live system switching, Home, active workout, dialogs, measurement entry, reports and Vault. The emulator's original appearance was restored.

- P5-04 TypeScript, 40 Node tests and 14 Python tests passed. Lint reports 31 existing warnings. An isolated Android emulator verified the handedness preview, both workout control layouts and preference persistence after restart. Physical one-handed usability remains unverified.

- P5-03 TypeScript, 39 Node tests and 13 Python tests passed. Lint reports 31 existing warnings. The isolated Android emulator verified setting persistence and live system reduced-motion detection. The original emulator animation scale was restored.

- P5-02 TypeScript, 38 Node tests and 12 Python tests passed. Lint reports 36 existing warnings. An isolated Android emulator verified keypad layout, weight increments, decimal/backspace and repetition entry, force-stop recovery and switching to system input. Physical-device usability remains unverified.

- P5-01 TypeScript, 35 Node tests and 11 Python tests passed. Lint reports 36 existing warnings. An isolated Android release build verified the completion layout and summary with a synthetic workout on an emulator. Physical haptic feedback remains unverified.

- P4 Android acceptance covered measurement lifecycle and restart persistence, custom types, references, reporting and native Vault import/export in an isolated app. Vault v5 supports legacy imports. TypeScript, 35 Node tests and 11 Python tests passed. Lint reports 36 existing warnings.

- P3-07 and P3-08 Android acceptance used a separate application ID and 14 synthetic workouts. Consistency periods, streaks, target results, workout list/calendar, filters, date navigation and detail links were checked. The main app's data was preserved.
- P3-09 checked analytics totals, exercise selection and charts, date filters and PR history on Android using 17 synthetic workouts across two exercises in the isolated app. TypeScript, 23 Node tests and 9 Python tests passed. Lint has 36 existing warnings.

- P2 standalone Android build succeeded. On Pixel 10a, an isolated acceptance app verified custom exercise creation, favorite/hide/restore, superset pairing and collapse on adding an exercise, drop logging, timer pause and force-stop recovery, history reordering, and Vault share sheet and v2 native import/duplicate merge. Offline workout start and recovery passed. The existing app's active workout was preserved.
- P2 Android checks remain for automatic rest after a complete superset round, historical drop reordering, and native replacement import. Automated tests cover timer persistence, drop ordering and Vault round trips.

- TypeScript, Python migration/catalogue checks and Node workout, progress and Vault tests pass.
- Expo SDK 58 dependency validation passes all 20 Expo Doctor checks.
- SDK 58 Android debug and standalone release APKs build successfully.
- Pixel 10a verified offline startup, recovery of an SDK 54 active workout, completion, historical editing, Progress, Settings and Vault export/empty merge.
- Feature tables were compared against the SDK 54 database backup after upgrade. All rows matched, with no foreign-key violations and a successful SQLite integrity check.
- Metro served an SDK 58 Android Expo Go manifest and built the development bundle. Physical-phone Expo Go verification remains pending.
- Vault tests exercise SQLite transactions, round trips, duplicate handling and rollback.
- Pixel 10a development build checked workout logging, recovery, history editing, previous performance and soft deletion.
- Standalone Android release APK built and installed. Offline workout logging, force-stop recovery and completion verified.
- Standalone native export share sheet, file picker, empty-file merge, settings persistence and Progress screen checked on Pixel 10a.

## Open issues

- ESLint now runs with the SDK 58 compatible tooling. Existing import-order warnings remain.
- The test APK uses local debug signing and provisional ID `com.anonymous.repstack`. Choose production identity and signing before distribution.
- Android database failure UI has not been fault-injected.
- Android release logs report deprecated SafeAreaView and ImageBackground warnings. Their origins remain unconfirmed.
- The configured development URL scheme is `respstack`; changing it requires a separate compatibility decision.

## Release artifacts

See [Development](DEVELOPMENT.md) for the local standalone APK path and build instructions. Production distribution and iOS verification remain pending.
