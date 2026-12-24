# Project Structure

## Current structure

```text
app/                  Expo Router layouts and screens
src/components/       shared and measurement components mixed together
src/constants/        measurement constants
src/db/               Drizzle client and models
src/hooks/            migration and measurement hooks
src/schemas/          measurement validation
src/services/         measurement persistence functions
src/utils/            date and class-name utilities
drizzle/              SQLite migrations and metadata
assets/               application images
```

## Target structure

```text
app/                  route entry points only
src/
  core/
    database/
    config/
    theme/
    utils/
  features/
    dashboard/
    workouts/
    exercises/
    measurements/
    progress/
    vault/
    settings/
  shared/
    components/
    hooks/
    types/
    utils/
docs/
assets/
```

The exact migration of existing files is an implementation task, not part of this documentation task.

## Placement rules

- `app/` contains route files, route layouts, and route-level composition.
- Feature screens, components, hooks, schemas, services, and types belong within their feature.
- Database infrastructure belongs in `src/core/database/`; migrations remain versioned.
- Shared components must be generic and reused across features.
- Feature-specific components must not be promoted to shared merely for convenience.
- Tests should sit near the code they test or in a clearly documented test directory.
- Bundled exercise seed data belongs with the exercises feature or seed infrastructure, not in route files.

