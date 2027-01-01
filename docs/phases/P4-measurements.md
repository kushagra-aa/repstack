# P4 — Body and Measurements

## Objective

Complete body tracking while preserving the existing measurement feature and historical records.

## Scope

Fix current measurement defects, improve errors/loading/validation/deletion, add body composition and circumference tracking, multiple-entry sessions, notes, custom measurements, and neutral reporting.

All schema changes must preserve post-P1 data through migrations.

## Implementation status

P4-01 is implemented and Android-verified. Type filtering, validation, loading and error states, and save failure handling are covered by the updated measurement flow. SQLite tests cover filtering, edits, identifier preservation and invalid writes. Android checks covered form opening, empty and percentage validation, saving, editing, filtering and persistence after restart. A status-bar overlap and non-opening sheet were fixed during verification. Read/write failure UI was not fault-injected on Android.

P4-02 is implemented and Android-verified. The Body screen has an Add action, horizontally scrollable type filters and measurement cards. The form uses labeled type controls, a decimal input, date selection and a save action. Android verification covered populated and empty filters, editing and the date picker. Storage units and portable formats are unchanged.

P4-03 is implemented and Android-verified. Editing a measurement exposes a deletion confirmation identifying the saved record. Cancel preserves the record. Confirm removes the individual local record. An isolated Android test checked cancellation, deletion and persistence after restart. SQLite tests cover deleting only the selected record and missing-record errors.

P4-04 is implemented and Android-verified. Dated sessions hold multiple measurement types and optional notes. Existing standalone records retain their identifiers and units. Session edits preserve identifiers for retained entries. Removing entries or deleting a session requires confirmation. Vault v3 carries sessions and relationships and accepts v1/v2 imports.

The additive migration, session transactions, legacy imports, v3 round trips and conflict rollback were tested. Android checks covered migration of standalone data, session creation and removal, confirmation, v3 import, export share sheet and refreshing Body after import.

P4-05 is implemented and Android-verified. Fat mass and lean mass use kg. Neck, hips and left/right upper arm, forearm, thigh and calf use cm. Session controls are grouped by body composition, torso, arms and legs. Existing chest and waist storage remains in inches.

Vault v4 supports the expanded type list and imports v1–v3. No SQLite table migration was needed because measurement types are stored as text. Tests cover every type, canonical units and legacy import. Android checks covered group selection, saving new circumferences and importing v4 measurements.

P4-06 is implemented and Android-verified. Users can create, rename, archive and restore custom measurement types using kg, cm, %, or count. The unit locks after the first recorded value. Archived types remain visible in history and can be retained in existing sessions. Body filtering includes searchable custom types.

Migration 0009 preserves existing measurements. Vault v5 includes custom definitions and references and imports v1–v4. Tests cover unit locking, validation, archive behavior, round trips and conflict rollback. Android checks covered creation, recording, locking, archive and restore, filtering and a v5 import displayed in Body.

P4-07 is implemented and Android-verified. The session form shows the latest value and date from an earlier local calendar day for each selected type. References include standalone and custom measurements, exclude the session being edited, and refresh when the date changes. Values remain manually entered. Tests cover ordering, same-day and future exclusions, custom types and edited-session exclusion. Android checks covered built-in and custom references, empty history and date changes.

P4-08 is implemented and Android-verified. Body progress supports built-in and custom types, inclusive date filters, a chronological chart, dated history, and first/latest/change summaries. A single measurement has no calculated change. Reports use neutral labels and no targets. Tests cover filtering, ordering, custom types, empty and single histories, and signed changes. Android checks covered built-in, custom, archived, empty and single-record reports and a date preset.

P4-09 is verified on Android using the isolated acceptance app. A synthetic session was created, recovered after force-stop, edited, and deleted after checking cancellation. Earlier P4 checks covered custom types, archived history, reports and native Vault import/export. The full automated suite passed 35 Node and 11 Python tests, including migration preservation and Vault transactions. TypeScript passed. Lint reports 36 existing warnings. Android database failure UI was not fault-injected.

P4-10 is complete. P4 scope is signed off for local Android use based on the implementation and verification recorded above. Database failure UI remains unverified under injected Android failures. iOS verification and production distribution remain deferred.

