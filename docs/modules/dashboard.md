# Dashboard Module

## Purpose

Provide a focused overview and fast entry into workout logging.

## Status

Current Home is placeholder content. Planned for P1.

## P1 scope

- Start or resume workout.
- Recent completed workouts.
- Weekly workout count and consistency.
- Latest personal record.
- Lightweight overview without fabricated health or recovery data.

## Rules

Quick Log starts a workout when none is active and resumes the active workout otherwise. Active workout state is persisted in SQLite.

## Empty/error states

Show a clear first-workout state, database error feedback, and no-data states without invented metrics.

