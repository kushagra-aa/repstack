# Database

## Current schema

The database is `repstack.db`. It contains the existing `measurements` table with integer IDs and the P1 `exercises`, `workouts`, `workout_exercises` and `sets` tables with UUID text IDs. Drizzle migrations run during application startup. Workout timestamps use UTC epoch milliseconds; the existing measurement timestamps retain their original representation.

The P1 migration is additive. A partial unique index permits one active workout, and foreign keys protect exercise and set relationships. Set weight and repetitions may be null while editing. Completed sets require both values.

The current data is disposable development data. Because the app is not being used in production, P0 may recreate the current schema. Once P1 begins storing user data, migrations must preserve records and must not use destructive resets.

## Target entities

The planned model consists of measurements, exercises, workouts, workout exercises, sets, and settings. These are conceptual planning entities, not approved SQL definitions yet.

```mermaid
erDiagram
  WORKOUTS ||--o{ WORKOUT_EXERCISES : contains
  EXERCISES ||--o{ WORKOUT_EXERCISES : selected_in
  WORKOUT_EXERCISES ||--o{ SETS : contains
```

Measurements remain independent. Settings represent user preferences, not workout history.

## Approved data rules

- New records use UUID identifiers.
- SQLite stores timestamps as UTC epoch milliseconds.
- JSON portability uses ISO 8601 UTC strings.
- Display conversion uses the device-local timezone.
- SQLite is the durable source of truth.
- Values use canonical units; display-unit conversion occurs at input and presentation boundaries.
- Soft deletion is planned for user records after P1.
- Related writes use transactions.
- Foreign keys, appropriate indexes, and non-null constraints are required in the final schema.

Canonical units are kilograms for weight, centimetres for length, seconds for duration, and kilometres for distance. Percentages are dimensionless values with documented precision.

## Workout model requirements

P1 needs workouts, workout exercises, and normal weight/repetition sets. A workout has at most one active instance and has `active`, `completed`, or `discarded` lifecycle state. Active data must survive termination. Supersets, drop sets, rest durations, and advanced exercise tracking are deferred to P2 and must be added through later migrations.

## Identifiers and portability

UUIDs are preferred over local integer IDs because they are stable across JSON export/import and future Flutter implementations. Export formats must not expose raw SQLite table layout as their contract.

## Import/export

P1 supports versioned JSON export and import. Settings are included. Active workouts are excluded. Replacement import validates the full file before transactionally replacing local data. Simple merge supports direct non-complex merging; detailed conflict resolution is deferred to the final improvement phase.

## Migration policy

Before P1, development data may be rewritten. From P1 onward, migrations must be additive or otherwise demonstrably data-preserving. Migration tests must verify existing records, relationships, and timestamps. Destructive resets require explicit approval.

