# Vault Module

## Status

Version 10 JSON export, preview, merge and confirmed replacement are implemented. Version 1–9 imports remain supported. Android verification covered session and expanded measurement imports, a v5 custom measurement import and the export share sheet. Repository tests cover round trips and replacement.

## Portable format

The JSON document has `format: "repstack"`, `version: 5`, `exportedAt`, `exercises`, `workouts`, `measurements`, `sessions`, `customTypes` and optional `settings`. It is independent of SQLite table names. Version 1 imports default exercise flags to false. Version 1 and 2 measurements import as standalone records.

- All IDs are UUID strings. Timestamps are ISO 8601 UTC strings. Measurement timestamps use whole seconds to match the legacy measurement store. Imports with subsecond measurement timestamps are rejected.
- Exercises contain `id`, `name`, `muscle`, `equipment`, `trackingType`, `catalogueVersion`, `isCustom`, `favorite` and `hidden`. The current tracking type is `weight_reps`.
- Workouts contain `id`, `name`, `startedAt`, `endedAt`, `createdAt`, `updatedAt` and ordered `entries`. Entries contain `id`, `exerciseId`, `supersetId`, `createdAt`, `updatedAt` and ordered `sets`. A superset ID is null for unpaired entries or shared by exactly two different exercises in the same workout. Older v2 files without this field and v1 files import as unpaired. Sets contain `id`, `weightKg`, `reps`, `completed`, `createdAt` and `updatedAt`. Incomplete sets can have null values.
- Measurements contain `id`, `type`, `value`, `measuredAt` and `createdAt`. Weight and muscle mass use kg, chest and waist use cm, and body fat uses percent. Existing chest and waist entries use inches locally and are converted at the file boundary.
- Version 3 measurements also contain a nullable `sessionId`. Sessions contain `id`, `measuredAt`, nullable `notes`, `createdAt` and `updatedAt`. Each session needs at least one measurement, with a matching date and unique type. Notes are limited to 1,000 characters.
- Version 4 adds `fat_mass` and `lean_mass` in kg, `neck` and `hips` in cm, and `left_`/`right_` types for `upper_arm`, `forearm`, `thigh` and `calf` in cm. Older versions accept the original five measurement types.
- Version 5 adds `customTypes` containing `id`, `name`, `unit`, `archived`, `unitLocked`, `createdAt` and `updatedAt`. Measurements have a nullable `customTypeId`; custom entries use `type: "custom"` and require a matching definition and session. Units are kg, cm, %, or count. Counts must be whole numbers and percentages cannot exceed 100. Older files import with no custom definitions.
- Version 10 adds `remindersEnabled`, `reminderDays` (Sunday-first bitmask, 1–127) and `reminderMinutes` (0–1439). Older files default to off, Monday/Wednesday/Friday and 18:00. Notification permission is device-specific and is never exported.
- Version 9 adds `theme` with values `dark`, `light` or `system`. Older files default to `dark`.
- Version 8 adds `handedness` with values `left` or `right`. Older files default to `right`.
- Version 7 adds the `reducedMotion` boolean setting. Older files default to false; the device preference is never exported.
- Version 6 adds the `numericInput` setting with values `system` or `custom`. Older files default to `system`.
- Settings contain `weightUnit` (kg or lb), `weeklyTarget` (1–7), `prefill`, `haptics`, `autoRest` and `restSeconds`. Older files default to automatic rest and 90 seconds. Active timers are excluded.

Sets may contain `parentSetId` to identify a drop attached to a normal set in the same entry. Older files without this field import as normal sets. Completed drops require a completed parent.

Active, discarded and soft-deleted workouts are excluded. The exercise definitions referenced by the exported workouts are included. Files are validated for version, field values, duplicate IDs and references before any write. The picker accepts files up to 20 MB.

## Import behavior

Merge keeps local records when IDs match, including the entire workout or measurement session and its children. New workouts, exercises, sessions and measurements are inserted. Local exercise definitions, flags and settings are retained. A conflicting child ID aborts the transaction.

Custom definitions are merged by ID. Conflicting units for the same ID or duplicate names for different IDs abort the transaction. A locked unit remains locked on merge.

Replacement requires confirmation and is blocked while a workout is active. It replaces local workout history, measurements and custom exercises in one transaction. Built-in definitions are retained, missing definitions are added, and exercise flags are restored from the file. Settings are restored when present. Replacement also removes locally soft-deleted and discarded workout rows.

## File handling

Export creates a JSON file in the app cache and opens the native share sheet. Import uses the system document picker and displays a preview before writing.
