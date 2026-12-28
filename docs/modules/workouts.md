# Workouts Module

## Purpose

Enable fast, reliable workout creation, logging, completion, history, and correction.

## Status

Active logging, recovery, completion summaries, history, editing, soft deletion and previous performance are implemented.

## Active logging

Home starts or resumes the single active workout. The picker searches the bundled catalogue and filters by muscle and equipment. Adding an exercise creates a set prefilled from the most recent completed performance when available. Additional sets use the corresponding previous set, falling back to the last current set. Previous values are displayed alongside each matching set. New sets start incomplete. Weight is entered in the configured display unit and stored in kilograms. Repetitions must be positive integers. Previous-set prefilling and haptic feedback can be disabled in Settings. Editing a completed set makes it incomplete until checked again. Changes are saved to SQLite as valid input is entered. Sets and exercises can be removed after confirmation.

Finish records the end time when at least one set is complete. Incomplete sets are retained after confirmation. A workout with no completed sets can be discarded after confirmation. Restarting the app exposes Resume on Home.

## History

The completion screen and workout details show duration, completed sets, repetitions and volume. Home links to newest-first history. Historical edits include the name, start/end times, exercises and sets. Edits are saved atomically after validation and require at least one completed set. Changing a completed set requires checking it again. Confirmed deletion marks the workout as deleted and excludes it from history and previous performance. Previous performance uses the latest non-deleted completed workout containing completed sets for the exercise.

## P1 scope

Start an empty workout immediately, assign a default date-based name, add exercises, log normal weight/repetition sets, prefill previous performance, minimize/resume, recover after termination, finish, summarize, browse history, edit history, and soft-delete workouts.

## Business rules

- Only one workout may be active.
- Interrupted active workouts reopen as active.
- Workout duration is end time minus start time.
- Incomplete sets may remain when a workout is finished after confirmation.
- Incomplete sets remain visible but do not count toward completed totals or PRs.
- A qualifying workout contains at least one completed set.
- Volume is weight multiplied by repetitions for completed normal sets.

## Deferred

Two-exercise supersets and drop sets are implemented for active and historical workouts. Pair two different unpaired exercises to display their sets in alternating rounds. Unequal set counts are supported. Unlinking preserves all sets. Removing either exercise unlinks the remaining one.

Add drops to a normal set. A drop can be completed after its parent is complete. Unchecking the parent unchecks its drops. Removing the parent removes its drops. Completed drops contribute to repetitions, volume and personal records; the parent counts as one completed set.

The rest timer can start manually or automatically after completing a normal set or a superset round. Settings control automatic start and duration. Pause, resume, reset and dismiss are available during the workout. Timer state survives minimizing and restarting using a stored deadline. Background notifications and alarms are not implemented.

Historical editing supports moving exercises, normal set groups and drops within their parent group. Reordering preserves set identifiers and drop relationships.


## Gym interaction updates

Set rows provide labeled Complete and Done states. The weight keyboard advances to repetitions and the repetitions keyboard dismisses. Exercise cards collapse automatically when another exercise is added and can be expanded by tapping the heading. Add exercise remains visible at the bottom of the screen.

Workout history uses RepStack date and time modals. Destructive and completion actions use the shared confirmation dialog. Set completion and adding sets or exercises provide optional haptic feedback.
