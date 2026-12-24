# P0 — Foundation and Project Upgrade

## Objective

Establish a stable, maintainable, buildable Android-first application with iOS support and a clear foundation for P1.

## Prerequisites

Approved architecture and documentation direction. Current pre-P1 data may be rewritten because the application is not in use.

## Ordered tasks

- P0-01 Confirm compatible Expo/RN/NativeWind/SQLite dependency targets.
- P0-02 Verify Node, pnpm, Android, iOS, emulator, and device workflows.
- P0-03 Establish feature-first organization without unnecessary layers.
- P0-04 Define UUID schema, UTC timestamp convention, canonical units, and migration policy.
- P0-05 Improve database initialization, migration, repository, transaction, and error conventions.
- P0-06 Preserve and clean up the existing measurement feature.
- P0-07 Establish core test tooling and critical database tests.
- P0-08 Introduce essential design tokens and approved navigation shell.
- P0-09 Add consistent placeholder screens for unimplemented destinations.
- P0-10 Configure and document local Android APK builds; evaluate EAS afterward.

## Exclusions

No workout feature implementation, cloud services, authentication, advanced analytics, or Flutter rewrite.

## Acceptance criteria

The app launches on supported Android and iOS environments, measurements still work, migrations initialize correctly, type checking/linting/tests pass, and a standalone Android APK can be produced and installed.

