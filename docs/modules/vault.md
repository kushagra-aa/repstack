# Vault Module

## Status

Version 2 JSON export, preview, merge and confirmed replacement are implemented. Version 1 imports remain supported. The standalone Android share sheet, file picker and empty-file merge were verified on Pixel 10a for v1. Repository tests cover round trips and replacement.

## Portable format

The JSON document has `format: "repstack"`, `version: 2`, `exportedAt`, `exercises`, `workouts`, `measurements` and optional `settings`. It is independent of SQLite table names. Version 1 imports default exercise flags to false.

- All IDs are UUID strings. Timestamps are ISO 8601 UTC strings. Measurement timestamps use whole seconds to match the legacy measurement store. Imports with subsecond measurement timestamps are rejected.
- Exercises contain `id`, `name`, `muscle`, `equipment`, `trackingType`, `catalogueVersion`, `isCustom`, `favorite` and `hidden`. The current tracking type is `weight_reps`.
- Workouts contain `id`, `name`, `startedAt`, `endedAt`, `createdAt`, `updatedAt` and ordered `entries`. Entries contain `id`, `exerciseId`, `supersetId`, `createdAt`, `updatedAt` and ordered `sets`. A superset ID is null for unpaired entries or shared by exactly two different exercises in the same workout. Older v2 files without this field and v1 files import as unpaired. Sets contain `id`, `weightKg`, `reps`, `completed`, `createdAt` and `updatedAt`. Incomplete sets can have null values.
- Measurements contain `id`, `type`, `value`, `measuredAt` and `createdAt`. Weight and muscle mass use kg, chest and waist use cm, and body fat uses percent. Existing chest and waist entries use inches locally and are converted at the file boundary.
- Settings contain `weightUnit` (kg or lb), `weeklyTarget` (1–7), `prefill`, `haptics`, `autoRest` and `restSeconds`. Older files default to automatic rest and 90 seconds. Active timers are excluded.

Sets may contain `parentSetId` to identify a drop attached to a normal set in the same entry. Older files without this field import as normal sets. Completed drops require a completed parent.

Active, discarded and soft-deleted workouts are excluded. The exercise definitions referenced by the exported workouts are included. Files are validated for version, field values, duplicate IDs and references before any write. The picker accepts files up to 20 MB.

## Import behavior

Merge keeps local records when IDs match, including the entire workout and its children. New workouts, exercises and measurements are inserted. Local exercise definitions, flags and settings are retained. A conflicting child ID aborts the transaction.

Replacement requires confirmation and is blocked while a workout is active. It replaces local workout history, measurements and custom exercises in one transaction. Built-in definitions are retained, missing definitions are added, and exercise flags are restored from the file. Settings are restored when present. Replacement also removes locally soft-deleted and discarded workout rows.

## File handling

Export creates a JSON file in the app cache and opens the native share sheet. Import uses the system document picker and displays a preview before writing.
