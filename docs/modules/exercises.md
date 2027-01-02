# Exercises Module

## Purpose

Provide an offline exercise catalogue for selection during workouts.

## Status

Bundled starter catalogue, search and muscle/equipment filters are implemented for workout selection. The library is available from More. P2 custom exercise creation and editing, favorites, hiding and restoration are implemented. P5 exercise overviews and attributed offline execution cues are implemented.

## P1 scope

Use a curated, bundled, versioned starter catalogue with stable UUIDs, names, primary muscle groups, equipment, and tracking type. Provide search and useful muscle/equipment filters.

## Catalogue rules

The catalogue must work without internet access. Built-in definitions cannot be directly modified by users. Built-in and custom exercises can be favorited or hidden. Hidden exercises remain available in the library for restoration and are excluded from workout selection. Favorites appear first in selection. Custom exercises retain their identifiers when edited, including in historical workouts. Hard deletion is not provided.

## Bundled catalogue

The starter list includes Seated Calf Raise under Legs and Machine and contains curated common weight/repetition exercises with original metadata. Edit `src/features/exercises/catalogue/starter.json` to extend it. Each entry has a stable UUID, name, muscle group, equipment and `weight_reps` tracking type. Generate a new UUID for each new exercise and retain existing IDs when changing names. Increment the top-level version when changing the catalogue. Startup validates the file and inserts new entries or updates metadata for existing IDs from older versions. Entries removed from the file remain in SQLite to preserve workout references. Built-in exercises are read-only in the app.



## Exercise information

The library opens an overview for each exercise. Built-in exercises with a reviewed wger match show primary and secondary muscles, adapted execution cues, source credits and license links. Unmatched and custom exercises show their existing metadata without execution cues. Workout selection remains a single tap.

The bundled information is keyed by stable RepStack exercise IDs and is separate from user records. It does not change the database or Vault format. No images or anatomical illustrations are included.

## Content attribution and updates

The source is the wger exercise information API. Each entry retains the English translation author and history, source identifier, text license, and separate muscle metadata attribution and license. RepStack adapts and supplements the cues, which remain under the indicated text license. Source and license links appear in the overview. CC BY-SA adaptations remain under the corresponding share-alike license.

To update the bundle, obtain a JSON array of wger exerciseinfo results with English translations, review the exercise matches and licenses in `scripts/build-exercise-information.py`, and review the cue adaptations in `scripts/exercise-cue-adaptations.json`. Run `python3 scripts/build-exercise-information.py /path/to/wger-exerciseinfo.json` and the catalogue tests. Review source changes and attribution before distributing an updated bundle.
