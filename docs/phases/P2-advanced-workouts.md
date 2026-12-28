# P2 — Advanced Workout Logging

## Objective

Support supersets, drop sets, rest timers, and custom exercises without weakening normal workout reliability.

## Scope

Two-exercise supersets, set-level drop sets, configurable rest timers, actual rest behavior where supported, custom exercise lifecycle, favorites/hiding, and advanced historical editing.

## Requirements

Add schema relationships through reviewed migrations, preserve P1 records, test background/minimized timers, and verify advanced records in history and export/import.

## Implementation status

Custom exercise creation/editing, favorites/hiding, two-exercise supersets, drop sets, local rest timers and advanced historical editing are implemented. Historical editing supports reordering exercises, set groups and drops. Pixel 10a acceptance covered pairing, collapse, drop logging, timer recovery, exercise preferences, history exercise ordering, native Vault import/merge and offline recovery. See Project Status for remaining device checks. Background notifications are deferred.

