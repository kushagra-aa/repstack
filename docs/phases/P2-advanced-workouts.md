# P2 — Advanced Workout Logging

## Objective

Support supersets, drop sets, rest timers, and custom exercises without weakening normal workout reliability.

## Scope

Two-exercise supersets, set-level drop sets, configurable rest timers, actual rest behavior where supported, custom exercise lifecycle, favorites/hiding, and advanced historical editing.

## Requirements

Add schema relationships through reviewed migrations, preserve P1 records, test background/minimized timers, and verify advanced records in history and export/import.

## Implementation status

Custom exercise creation/editing and favorites/hiding are implemented with migration and Vault v2 support. Automated checks pass. Android verification remains pending. Supersets, drop sets, rest timers and advanced historical editing remain planned.

