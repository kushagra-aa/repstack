# Project Status

## Current phase

P1 — Gym Ready is implemented for local Android testing. Public distribution and tooling cleanup remain open.

## Implemented

- Expo Router shell with Home, Workouts, Quick Log, Body and More.
- Offline starter exercise catalogue, search, filters and read-only catalogue browsing.
- Workout start, resume, set logging, completion, summaries, history, editing, soft deletion and previous-performance prefill.
- Progress with weight records and weekly consistency, derived from completed history.
- Local settings for weight units, weekly target, prefill and haptics.
- Versioned Vault JSON export, validated preview, merge and confirmed replacement.
- Existing local measurement create, edit and list flow.
- Additive SQLite migrations, including portable measurement IDs and settings.

## Verified

- TypeScript, Python migration/catalogue checks and Node workout, progress and Vault tests pass.
- Vault tests exercise SQLite transactions, round trips, duplicate handling and rollback.
- Pixel 10a development build checked workout logging, recovery, history editing, previous performance and soft deletion.
- Standalone Android release APK built and installed. Offline workout logging, force-stop recovery and completion verified.
- Standalone native export share sheet, file picker, empty-file merge, settings persistence and Progress screen checked on Pixel 10a.

## Open issues

- ESLint 10 fails to load with the installed TypeScript ESLint integration. Lint has not checked source files in the current configuration.
- The test APK uses local debug signing and provisional ID `com.anonymous.repstack`. Choose production identity and signing before distribution.
- Legacy measurement filtering, error handling, loading state, delete UI and form cleanup remain deferred.
- Android development logs previously reported a deprecated SafeAreaView warning. Its origin remains unconfirmed.
- The configured development URL scheme is `respstack`; changing it requires a separate compatibility decision.

## Release artifacts

See [Development](DEVELOPMENT.md) for the local standalone APK path and build instructions. Production distribution and iOS verification remain pending.
