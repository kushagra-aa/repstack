# Workouts Module

## Purpose

Enable fast, reliable workout creation, logging, completion, history, and correction.

## Status

Not implemented. This is the highest-priority P1 module.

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

