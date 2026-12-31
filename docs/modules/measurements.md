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

## P4 scope

Fix filtering, error propagation, validation, loading/error states, deletion, notes, multiple measurements per session, previous-value references, custom measurement types, body composition, circumference tracking, and neutral progress reporting.

## Preservation

Pre-P1 development data may be rewritten. After P1, measurement data must be preserved by migrations and included in portable JSON export.


Measurement dates use the shared RepStack calendar modal.
