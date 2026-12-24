# Workouts Module

## Purpose

Enable fast, reliable workout creation, logging, completion, history, and correction.

## Status

Active logging and recovery are implemented. Minimal finish/discard is available. History, summaries, editing and previous performance remain planned.

## Active logging

Home starts or resumes the single active workout. The picker searches the bundled catalogue and filters by muscle and equipment. Adding an exercise creates a blank set. Additional sets copy the last set's values and start incomplete. Weight is entered in kilograms and repetitions must be positive integers. Editing a completed set makes it incomplete until checked again. Changes are saved to SQLite as valid input is entered. Sets and exercises can be removed after confirmation.

Finish records the end time when at least one set is complete. Incomplete sets are retained after confirmation. A workout with no completed sets can be discarded after confirmation. Restarting the app exposes Resume on Home.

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

Supersets, drop sets, rest timers, custom exercises, and advanced set relationships belong to P2.

