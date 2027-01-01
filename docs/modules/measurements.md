# Measurements Module

## Purpose

Track body measurements locally while preserving the existing feature during workout development.

## Status

P4-01 is implemented. Create, edit, list, type filtering, local persistence, date selection and validation exist. The screen shows loading, read errors and retry. Save failures keep the form open. Android acceptance covered saving, editing, filtering, validation and restart persistence in an isolated app. Error UI remains unverified under Android database failure.

P4-02 adds a Body header with an Add action, scrollable type filters, readable measurement cards and a labeled form. The form supports decimal entry and the shared date picker. Existing storage units remain unchanged. Android verification covered the updated screen, filters and edit form.

P4-03 allows deletion from the edit form after confirmation. The confirmation identifies the saved measurement and warns that deletion is permanent. Cancel returns to editing. A failed deletion leaves the confirmation open with an error. Deletion removes the local record; previously exported files remain unchanged.

## Sessions

New entries are grouped into a dated session with optional notes up to 1,000 characters. Each session contains at least one measurement and at most one of each type. Editing a session updates its date across all entries. Retained entries keep their portable IDs. Removing entries or deleting the session and its notes requires confirmation. Legacy standalone measurements remain editable individually.

## Current types

Weight, body fat, muscle mass, fat mass, lean mass, chest, waist, neck, hips, and left/right upper arm, forearm, thigh and calf.

New circumference types use centimetres locally and in Vault. Chest and waist retain legacy inches locally and convert to centimetres in Vault. Composition masses use kilograms and body fat uses percent.

## Custom types

Manage custom types from Body. Each type has a unique, case-insensitive name and a unit of kg, cm, %, or count. Names can be changed at any time. The unit can be changed until the first value is recorded, after which it remains locked even if the value is deleted. Values must be positive and finite, counts must be whole numbers, and percentages cannot exceed 100.

Archiving removes a type from new session choices while preserving its history and filter. Restore it to record new values. Existing sessions can retain archived entries.

## Previous values

The session form shows the most recent value and date for each selected type from a local calendar day before the selected session date. Standalone records and custom types are included. The session being edited is excluded even if its date changes. When no earlier value exists, the form displays “No previous measurement.” References are read-only and never fill the input automatically.

## Body progress

Body progress is available from Body and Progress. Select a built-in or custom type, including archived types, and an all-time, preset or custom date range. The report shows the first and latest values in range, their signed difference, a chronological chart and dated history. Change requires at least two entries. Values use the type's local unit, including legacy inches for chest and waist. Reports make no judgments or assumptions about desired direction.

## P4 scope

Fix filtering, error propagation, validation, loading/error states, deletion, notes, multiple measurements per session, previous-value references, custom measurement types, body composition, circumference tracking, and neutral progress reporting.

## Preservation

Pre-P1 development data may be rewritten. After P1, measurement data must be preserved by migrations and included in portable JSON export.


Measurement dates use the shared RepStack calendar modal.
