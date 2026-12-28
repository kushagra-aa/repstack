# P2 — Advanced Workout Logging

## Objective

Support supersets, drop sets, rest timers, and custom exercises without weakening normal workout reliability.

## Scope

Two-exercise supersets, set-level drop sets, configurable rest timers, actual rest behavior where supported, custom exercise lifecycle, favorites/hiding, and advanced historical editing.

## Requirements

Add schema relationships through reviewed migrations, preserve P1 records, test background/minimized timers, and verify advanced records in history and export/import.

## Implementation status

Custom exercise creation/editing, favorites/hiding, two-exercise supersets and drop sets are implemented with additive migrations and Vault v2 support. Supersets and drops can be edited in active workouts and history. Automated checks cover migrations and Vault round trips. Android verification remains pending. Rest timers and remaining advanced historical editing are planned.

