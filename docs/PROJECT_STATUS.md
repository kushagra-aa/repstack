# Project Status

## Status terminology

- Implemented: present in the repository and verified at the relevant level.
- Partially implemented: some code exists but requirements are incomplete.
- Planned: accepted roadmap requirement not yet implemented.
- Pending decision: requires product or architecture confirmation.
- Blocked: cannot proceed because of an external dependency or unresolved decision.

## Current phase

P1 — Gym Ready, in progress. P0 tooling issues remain open.

## Implemented

- Expo Router shell and two tabs.
- Local measurement create, edit, and list flow.
- SQLite/Drizzle client and initial migration.
- Zod measurement validation.
- NativeWind styling and basic dark visual direction.
- TypeScript and ESLint configuration.
- Bundled exercise catalogue and active workout logging, including start, resume, set editing, completion and minimal finish/discard.
- Workout history, summaries, historical editing, soft deletion and previous-performance prefill.

## Verified

- Dependencies are installed.
- TypeScript passes with no errors.
- ESLint previously passed with one warning; the current ESLint 10 / TypeScript ESLint combination fails to load.
- Expo configuration resolves for iOS, Android, and web.
- Expo SDK 54 patch dependencies are aligned locally.
- Android ADB and the `Pixel_10a` emulator are working.
- A local Android development APK builds successfully and launches on the emulator.
- The existing Home and Measurements routes render on Android.
- Workout creation, set entry, completion, addition, removal and force-stop/resume checked on the Pixel 10a emulator.
- SQLite migration and catalogue checks pass with Python unittest.
- Pixel 10a checked completion summary, details, name editing, previous-performance prefill and soft deletion.

## Planned for P0/P1

- Feature-first organization.
- Stable UUID-based data model.
- Improved persistence error handling.
- Test infrastructure.
- Android local APK workflow and later EAS evaluation.
- Progression, settings, and Vault modules.
- Versioned JSON import/export.

## P0 completed so far

- Updated Expo patch dependencies to the locally compatible SDK 54 versions.
- Generated the Android native project for local development builds.
- Installed the generated debug APK on the Android emulator.

The generated Android package ID is currently `com.anonymous.repstack` and is provisional.

## Known defects and technical debt

### Deferred tooling issues

- `pnpm lint` crashes before checking source files: ESLint 10.17.0 is incompatible with the installed TypeScript ESLint integration. Restore ESLint 9 or align the complete TypeScript ESLint package set before rechecking lint. Installation of 8.76.0 was blocked by inconsistent registry metadata for `@typescript-eslint/project-service`.
- Android development logs report that `SafeAreaView` is deprecated. The warning recommends `react-native-safe-area-context`. Its originating component or dependency has not been identified yet.
- The generated Android application ID is provisional (`com.anonymous.repstack`); choose the release ID before distribution.

### Deferred application issues

- Measurement type filtering is incorrect.
- Service errors are swallowed.
- Measurement loading state is not shown.
- Delete service has no UI.
- Home is placeholder content.
- Debug text remains in the measurement form.
- `expo-calendar` and Zustand appear unused.
- The configured scheme appears to contain a typo (`respstack`).
- Automated coverage is limited to SQLite migration and catalogue checks.

## Current priority

Prioritize usable workout logging (P1): exercise selection, weight and repetition sets, local persistence, interruption recovery, completion and history. Defer general tooling and visual cleanup where they do not block logging. Preserve existing measurement data and functionality.

## Environmental blockers

Previously observed CoreSimulator and ADB service failures require current-machine verification. They are not currently classified as application defects.

## Pending decisions

- Exact simple-merge conflict behavior.
- Starter exercise catalogue review.
- Testing library selection.
- Exact local Android/EAS build workflow.
- Exact PR recalculation behavior after historical edits.

