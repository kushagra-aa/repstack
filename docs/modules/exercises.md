# Exercises Module

## Purpose

Provide an offline exercise catalogue for selection during workouts.

## Status

Bundled starter catalogue, search and muscle/equipment filters are implemented for workout selection. A read-only catalogue browser is available from More.

## P1 scope

Use a curated, bundled, versioned starter catalogue with stable UUIDs, names, primary muscle groups, equipment, and tracking type. Provide search and useful muscle/equipment filters.

## Catalogue rules

The catalogue must work without internet access. Built-in definitions should not be directly modified by users. Custom exercise creation, editing, favorites, hiding, restoring, and deletion are deferred to P2.

## Bundled catalogue

The starter list includes Seated Calf Raise under Legs and Machine and contains curated common weight/repetition exercises with original metadata. Edit `src/features/exercises/catalogue/starter.json` to extend it. Each entry has a stable UUID, name, muscle group, equipment and `weight_reps` tracking type. Generate a new UUID for each new exercise and retain existing IDs when changing names. Increment the top-level version when changing the catalogue. Startup validates the file and inserts new entries or updates metadata for existing IDs from older versions. Entries removed from the file remain in SQLite to preserve workout references. Built-in exercises are read-only in the app.

