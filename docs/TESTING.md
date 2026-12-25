# Testing

## Philosophy

Test data integrity and critical workout behavior before visual details. Offline operation, interrupted workouts, migrations, and import/export are release-critical.

## Current state

Run `python3 -m unittest discover -s tests -v` for SQLite migration and catalogue checks. Run `node --test tests/test_workout_metrics.cjs` for workout calculations. Run `pnpm exec tsc --noEmit` and `pnpm lint` for static checks. The SQLite tests use the Python standard library and do not exercise React Native repository code. ESLint has a known tooling incompatibility documented in PROJECT_STATUS.md.

## Target coverage

- Unit tests for volume, PR, streak, validation, unit conversion, and import rules.
- Database tests for repositories, constraints, transactions, and migration preservation.
- Integration tests for active-workout recovery and historical edits.
- Focused component tests for critical workout logging interactions.
- Import/export round-trip and invalid-file tests.
- Manual Android verification for every P1 acceptance criterion.

## Required scenarios

Verify offline startup, create/edit/complete workout, application termination during a workout, resume after restart, incomplete-set completion, historical correction, soft deletion, replacement import, simple merge, and export/import preservation of measurements and settings.

## Release checks

Type checking, linting, automated tests, migration tests, Android installation, offline use, and P1 acceptance criteria must pass before the Gym Ready release is considered complete. iOS verification should run alongside Android once the build workflow is established.

