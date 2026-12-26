# Development

## Current verified setup

The repository currently has installed dependencies and configured commands:

```bash
pnpm install
pnpm start
pnpm ios
pnpm android
pnpm web
pnpm exec tsc --noEmit
pnpm lint
pnpm run db:generate
```

TypeScript and ESLint run with the SDK 58 toolchain. Lint may report import-order warnings. The local Expo CLI and standalone Android build workflow are available.

## Prerequisites

Use a supported Node.js and pnpm combination selected during P0. Android development requires Android Studio, SDK/platform tools, an emulator or physical device, and a working ADB daemon. iOS development requires Xcode, a simulator runtime, and working CoreSimulator services.

## Build strategy

Local Android APK builds are the initial workflow. A local debug APK has now been built and launched on the configured `Pixel_10a` emulator using `pnpm exec expo run:android`. EAS builds may be added after the application is stable.

The generated native Android project currently uses the provisional package ID `com.anonymous.repstack`. The final application identifier must be chosen before release configuration.

## Database workflow

Database changes require Drizzle schema changes, generated migrations, migration review, and migration tests. Do not reset a database after P1 to bypass a migration problem.

## Troubleshooting

Simulator and device-service failures must be separated from application failures. Previously observed environment issues included CoreSimulator connection failure and an ADB daemon permission failure; these require current-machine verification.

## Pending setup work

P0 must document supported Node/pnpm versions, Android SDK setup, emulator setup, physical-device testing, standalone APK creation/installation, development builds, and common troubleshooting.


## Standalone Android test APK

From `android/`, run `./gradlew :app:assembleRelease`. The APK is written to `android/app/build/outputs/apk/release/app-release.apk`. It bundles JavaScript and runs without Metro.

The current application ID is `com.anonymous.repstack` and the release build uses the local debug signing configuration for internal testing. Choose a permanent application ID and production signing credentials before public distribution.

For an existing installation signed with the same key, `adb install -r app/build/outputs/apk/release/app-release.apk` preserves app data. Android rejects an incompatible signature. Do not uninstall an existing app to work around a signature mismatch without backing up its data.

Verify with the emulator network disabled, including start, resume after force-stop, finish, history editing, settings, Vault import/export and progression.

## Expo SDK 58

Use Node 22.13+, 24.3+, or 26+ as required by React Native 0.88, and pnpm. Start Metro for Expo Go with `pnpm exec expo start --go`. For native development, use `pnpm exec expo run:android`. The standalone build instructions above also apply.

The SDK 58 Android project was compared with an isolated Expo prebuild template. Its application ID and debug signing key were retained. Do not regenerate the native project over an existing signing key without a backup. The splash screen is configured through the `expo-splash-screen` plugin.

The SDK 54 to 58 upgrade was checked through SDK 55, 56 and 57 checkpoints. SDK 56 was intermediate only because of its documented Hermes memory regression. SDK 58 passed Expo Doctor and the Android release and debug builds. Pixel 10a recovery was checked using an existing SDK 54 database installed over with `adb install -r`.

The release APK is universal. The verification debug APK was built for arm64 with `./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a`. A full debug build can omit that flag.
