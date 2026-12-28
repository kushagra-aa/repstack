# Progress Module

## Purpose

Show basic progression and consistency from completed workout data.

## Status

P1 records and weekly consistency are implemented. P3 reporting queries, aggregation and the all-time workout summary are implemented. Date filters and charts remain planned.

## Definitions

- PR is the highest completed weight per exercise. Repetitions are retained, with higher repetitions breaking equal-weight ties for display. A new PR event requires a strictly higher weight.
- Volume is completed weight multiplied by repetitions, summed across parent sets and drops. Completed set counts exclude drops.
- A qualifying workout is completed, not deleted, and has at least one completed set.
- Weeks start Monday in the device's local timezone. Workouts count toward the week in which they started.
- A streak counts consecutive weeks meeting the current weekly target. During an unfinished week, the previous qualifying streak remains current. The longest streak uses the same target.
- Records and streaks are derived from current history, so edits and deletions are reflected on the next refresh.
- Reports group exercise entries by workout and exercise. Maximum weight and maximum repetitions are calculated independently per session. Date ranges include the first and last local calendar days and use an exclusive next-day boundary internally.
- PR history is calculated against all earlier sessions before filtering the displayed dates.
