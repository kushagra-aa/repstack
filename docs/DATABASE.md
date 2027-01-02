# Database

## Current schema

The database is `repstack.db`. It contains `measurements` with integer local IDs and unique portable UUIDs, `measurement_sessions` with UUID IDs, the P1 `exercises`, `workouts`, `workout_exercises` and `sets` tables with UUID text IDs, and a `settings` table for local preferences. Drizzle migrations run during application startup. Workout timestamps use UTC epoch milliseconds. Measurement and session timestamps use epoch seconds.

Migration 0008 adds nullable measurement session references and a unique session/type index. Existing measurements remain standalone and retain their values and IDs. Session writes and deletion use transactions.

Migration 0009 adds `custom_measurement_types` and a nullable measurement reference. Separate partial indexes enforce one entry per built-in or custom type per session. Existing records retain their IDs and values. The unit lock is stored on the definition and persists after entries are deleted.

Migration 0010 adds the local `numeric_input` preference to settings, defaulting existing rows to `system`.

Migration 0011 adds the `reduced_motion` setting, defaulting existing rows to false. System reduced motion remains effective independently of this setting.

Migration 0012 adds the `handedness` setting, defaulting existing rows to `right`.

Migration 0013 adds the `theme` setting, defaulting existing rows to `dark`.

Migration 0014 adds reminder preferences. Reminders default to off, with Monday, Wednesday and Friday selected at 18:00 local time. Days use a Sunday-first bitmask and time uses minutes after midnight.

The P1 migrations are additive. A partial unique index permits one active workout, and foreign keys protect exercise and set relationships. Set weight and repetitions may be null while editing. Completed sets require both values. The nullable workout `deleted_at` field records soft deletion in UTC epoch milliseconds.

P1 migrations must preserve existing records and must not use destructive resets.

## Target entities

The P1 model consists of measurements, exercises, workouts, workout exercises, sets, and settings.

```mermaid
erDiagram
  WORKOUTS ||--o{ WORKOUT_EXERCISES : contains
  EXERCISES ||--o{ WORKOUT_EXERCISES : selected_in
  WORKOUT_EXERCISES ||--o{ SETS : contains
```

Measurements remain independent. Settings represent user preferences, not workout history.

## Approved data rules

- New records use UUID identifiers.
- Workout and settings timestamps use UTC epoch milliseconds. Legacy measurement timestamps use epoch seconds.
- JSON portability uses ISO 8601 UTC strings.
- Display conversion uses the device-local timezone.
- SQLite is the durable source of truth.
- Values use canonical units; display-unit conversion occurs at input and presentation boundaries.
- Completed workouts use a deletion timestamp for soft deletion.
- Related writes use transactions.
- Foreign keys, appropriate indexes, and non-null constraints are required in the final schema.

Canonical units are kilograms for weight, centimetres for length, seconds for duration, and kilometres for distance. Percentages are dimensionless values with documented precision.

## Workout model requirements

P1 needs workouts, workout exercises, and normal weight/repetition sets. A workout has at most one active instance and has `active`, `completed`, or `discarded` lifecycle state. Active data must survive termination. Supersets, drop sets, rest durations, and advanced exercise tracking are deferred to P2 and must be added through later migrations.

## Identifiers and portability

UUIDs are preferred over local integer IDs because they are stable across JSON export/import and future Flutter implementations. Export formats must not expose raw SQLite table layout as their contract.

## Import/export

P1 supports versioned JSON export and import. Settings are included. Active workouts are excluded. Replacement import validates the full file before transactionally replacing local data. Merge keeps local records with matching UUIDs and retains local settings. Replacement is blocked during an active workout and restores settings when present. The portable measurement ID migration backfills existing rows without changing their local IDs.

## Migration policy

Before P1, development data may be rewritten. From P1 onward, migrations must be additive or otherwise demonstrably data-preserving. Migration tests must verify existing records, relationships, and timestamps. Destructive resets require explicit approval.

