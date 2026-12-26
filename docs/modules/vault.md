# Vault Module

## Status

Version 1 JSON export, preview, merge and confirmed replacement are implemented. The standalone Android share sheet, file picker and empty-file merge were verified on Pixel 10a. Repository tests cover full round trips and replacement.

## Portable format

The JSON document has `format: "repstack"`, `version: 1`, `exportedAt`, `exercises`, `workouts`, `measurements` and optional `settings`. It is independent of SQLite table names.

- All IDs are UUID strings. Timestamps are ISO 8601 UTC strings. Measurement timestamps use whole seconds to match the legacy measurement store. Imports with subsecond measurement timestamps are rejected.
- Exercises contain `id`, `name`, `muscle`, `equipment`, `trackingType` and `catalogueVersion`. The current tracking type is `weight_reps`.
- Workouts contain `id`, `name`, `startedAt`, `endedAt`, `createdAt`, `updatedAt` and ordered `entries`. Entries contain `id`, `exerciseId`, `createdAt`, `updatedAt` and ordered `sets`. Sets contain `id`, `weightKg`, `reps`, `completed`, `createdAt` and `updatedAt`. Incomplete sets can have null values.
- Measurements contain `id`, `type`, `value`, `measuredAt` and `createdAt`. Weight and muscle mass use kg, chest and waist use cm, and body fat uses percent. Existing chest and waist entries use inches locally and are converted at the file boundary.
- Settings contain `weightUnit` (kg or lb), `weeklyTarget` (1–7), `prefill` and `haptics`.

Active, discarded and soft-deleted workouts are excluded. The exercise definitions referenced by the exported workouts are included. Files are validated for version, field values, duplicate IDs and references before any write. The picker accepts files up to 20 MB.

## Import behavior

Merge keeps local records when IDs match, including the entire workout and its children. New workouts and measurements are inserted. Local exercise definitions and settings are retained. A conflicting child ID aborts the transaction.

Replacement requires confirmation and is blocked while a workout is active. It replaces local workout history and measurements in one transaction. Existing exercise definitions are retained, and missing definitions are added. Settings are restored when present. Replacement also removes locally soft-deleted and discarded workout rows.

## File handling

Export creates a JSON file in the app cache and opens the native share sheet. Import uses the system document picker and displays a preview before writing.
