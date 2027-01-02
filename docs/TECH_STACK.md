# Technology Stack

## Installed and actively used

| Technology | Current version/configuration | Responsibility |
|---|---|---|
| Expo | SDK 58 (`expo` ~58.1.5) | Application runtime and native tooling |
| React Native | 0.88.2 | Mobile UI/runtime |
| React | 19.3.0 | UI composition |
| Expo Router | 58.1.2 | File-based navigation |
| TypeScript | ~6.0.3 | Static typing |
| Expo SQLite | 58.0.20 | Local SQLite database |
| Expo document picker, file system, sharing, haptics, splash screen | SDK 58 compatible versions | Vault file handling and set feedback |
| Expo Crypto | SDK 58 compatible | Native AES-GCM and secure random bytes |
| Local Expo module | Android | Platform PBKDF2 password derivation for encrypted backups |
| Drizzle ORM | 0.45.1 | Typed database access and migrations |
| Zod | 4.3.5 | Boundary/form validation |
| NativeWind | 4.2.1 | Tailwind-style React Native styling |
| pnpm | 12.4.2 locally verified | Package management |

Other installed packages include bottom sheets, date/time picker, Reanimated, Gesture Handler, Safe Area Context, Lucide icons, `expo-calendar`, and Zustand. `expo-calendar` and Zustand are not currently used by the implemented feature.

## Approved direction

Keep Expo, React Native, TypeScript, Expo Router, SQLite, Drizzle, Zod, NativeWind, and pnpm. Upgrade only to a compatible stable Expo SDK and dependency set after compatibility checks. Do not chase latest versions independently.

## Planned or conditional dependencies

File-system access, document picking/sharing and haptics are installed for P1. Additional testing libraries and local notifications should be added only when an approved feature requires them. A graphing library is deferred until P3 reporting requirements are finalized.

## Compatibility constraints

Expo SDK, React Native, Reanimated, Gesture Handler, SQLite, and native date-picker versions must be upgraded as a compatible group. Development and standalone builds must be verified on Android and iOS after upgrades.

