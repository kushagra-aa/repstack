# ADR-003 — Naming Conventions

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines the official naming conventions for RepStack.

Consistency is more important than personal preference. Every file, class, provider, table, and variable must adhere to these conventions.

---

# Casing Rules Overview

| Item | Casing | Example |
| :--- | :--- | :--- |
| **Folders / Directories** | `snake_case` (plural for feature folders) | `features/workouts/`, `bottom_sheets/` |
| **Files** | `snake_case.dart` (singular) | `workout_repository.dart`, `measurement_notifier.dart` |
| **Classes / Structs** | `PascalCase` | `WorkoutRepository`, `AppButton` |
| **Variables / Functions** | `camelCase` | `currentWorkout`, `calculateOneRepMax()` |
| **Enums** | `PascalCase` class, `camelCase` values | `MeasurementType.bodyFat` |
| **Database Tables (SQL)** | `snake_case` (plural) | `workouts`, `measurements` |
| **Drift Table Classes** | `PascalCase` (plural) | `Workouts`, `Measurements` |
| **Domain Models** | `PascalCase` (singular) | `Workout`, `Measurement` |
| **Dart Properties** | `camelCase` | `createdAt`, `workoutId` |

---

# Feature & Directory Naming

Feature directories use plural `snake_case`:

```text
features/workouts/
features/measurements/
features/dashboard/
features/settings/
```

Internal feature subfolders use singular `snake_case`:

```text
data/
domain/
application/
presentation/
```

---

# File Naming

Dart files use singular `snake_case.dart` matching their primary class:

```text
workout_repository.dart
measurement_notifier.dart
active_workout_page.dart
workout_card.dart
```

Exception: Feature routes file is always named `routes.dart` inside `presentation/`.

---

# Repository Naming

* **Concrete Repository:** `WorkoutRepository` in `data/repositories/workout_repository.dart`.
* **Abstract Interface (when required):** `WorkoutRepository` in `domain/repositories/workout_repository.dart`, with concrete implementation named `WorkoutRepositoryImpl` in `data/repositories/workout_repository_impl.dart`.

For local-first single-datasource features, concrete repositories without interface splitting are preferred.

---

# Riverpod State Management Naming

* **Notifier Classes:** End with `Notifier` (e.g., `WorkoutNotifier`, `MeasurementNotifier`).
* **State Classes:** End with `State` (e.g., `WorkoutState`, `MeasurementFormState`).
* **Provider Instances:** Use `camelCase` ending with `Provider` (e.g., `workoutNotifierProvider`, `workoutHistoryStreamProvider`).

---

# Page, Widget, Dialog & Sheet Naming

* **Pages / Screens:** End with `Page` (e.g., `DashboardPage`, `WorkoutHistoryPage`).
* **Dialogs:** End with `Dialog` (e.g., `DeleteWorkoutDialog`).
* **Bottom Sheets:** End with `BottomSheet` (e.g., `ExercisePickerBottomSheet`).
* **Shared Widgets:** Reserved prefix `App` (e.g., `AppButton`, `AppCard`, `AppTextField`).
* **Feature Widgets:** Descriptive noun without prefix (e.g., `WorkoutCard`, `MeasurementTile`).

---

# Prohibited Names

Avoid vague, uninformative names:

```text
✘ Helper
✘ Manager
✘ Util
✘ Common
✘ CustomWidget
✘ Stuff
```

Prefer precise, descriptive names:

```text
✔ DateFormatter
✔ WorkoutTimerService
✔ OneRepMaxCalculator
```
