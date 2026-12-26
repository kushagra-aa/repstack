# Progress Module

## Purpose

Show basic progression and consistency from completed workout data.

## Status

P1 records and weekly consistency are implemented. Advanced reporting remains planned for P3.

## Definitions

- PR is the highest completed weight per exercise. Repetitions are retained, with higher repetitions breaking equal-weight ties for display. A new PR event requires a strictly higher weight.
- Volume is completed normal-set weight multiplied by repetitions.
- A qualifying workout is completed, not deleted, and has at least one completed set.
- Weeks start Monday in the device's local timezone. Workouts count toward the week in which they started.
- A streak counts consecutive weeks meeting the current weekly target. During an unfinished week, the previous qualifying streak remains current. The longest streak uses the same target.
- Records and streaks are derived from current history, so edits and deletions are reflected on the next refresh.
