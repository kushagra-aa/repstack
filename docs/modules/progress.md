# Progress Module

## Purpose

Show basic progression and consistency from completed workout data.

Body progress also provides a separate measurement report accessible from Progress and Body. It uses the shared date filters and chart and reports each measurement type in its own unit. See the measurements module for details.

## Status

P1 records and weekly consistency are implemented. P3 reporting queries, aggregation, workout summary, date filters, exercise history and progression charts are implemented.

## Definitions

- PR is the highest completed weight per exercise. Repetitions are retained, with higher repetitions breaking equal-weight ties for display. A new PR event requires a strictly higher weight.
- Volume is completed weight multiplied by repetitions, summed across parent sets and drops. Completed set counts exclude drops.
- A qualifying workout is completed, not deleted, and has at least one completed set.
- Weeks start Monday in the device's local timezone. Workouts count toward the week in which they started.
- A streak counts consecutive weeks meeting the current weekly target. During an unfinished week, the previous qualifying streak remains current. The longest streak uses the same target.
- Records and streaks are derived from current history, so edits and deletions are reflected on the next refresh.
- Reports group exercise entries by workout and exercise. Maximum weight and maximum repetitions are calculated independently per session. Date ranges include the first and last local calendar days and use an exclusive next-day boundary internally.
- PR history is calculated against all earlier sessions before filtering the displayed dates.

PR history lists strictly increasing session maximum weights with the repetitions achieved at that weight. It can show all exercises or a single exercise and links to the originating workout.

## Consistency report

Weekly and monthly views show qualifying workout counts, including periods with zero workouts. Weeks start Monday in the device timezone. Weekly target results use the current target. Filter boundaries that cut a period are labeled partial and omit target achievement. Current and longest streaks remain all-time.
- Workout analytics supports all time, the last 7/30/90 local calendar days including today, the current calendar year to date, and custom inclusive dates. Weekly consistency and personal records currently remain all-time views.

## Exercise history

Select an exercise with completed history to view its sessions in the selected date range. Each session shows maximum weight, maximum repetitions, total volume and completed parent sets. Selecting a session opens the workout details. Exercises hidden from the workout picker remain available in history.

The progression chart plots session maximum weight, maximum repetitions or total volume. Weight and volume follow the selected display unit. Charts use a zero baseline and show the session list for exact values.

## Workout list and calendar

The list shows completed qualifying workouts in reverse chronological order and supports the shared date filters. The calendar marks local start dates with workouts and shows the selected day's workouts. Weeks start Monday. Both views link to workout details.
