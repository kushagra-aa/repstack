# ADR-008 — Error Handling & Failure Strategy

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines how errors, failures, and exceptional states are categorized, handled, and presented in RepStack.

---

# Failure Categories

1. **Validation Failures:** Expected invalid user input (e.g., negative weight value). Validated in the application layer before reaching persistence.
2. **Business Failures:** Input is valid, but business rules prevent execution (e.g., attempting to complete an empty workout). Represented as functional Domain Failures.
3. **Infrastructure Failures:** Low-level storage or system failures (e.g., SQLite write error). Caught inside Repositories and translated into Domain Failures.
4. **Unexpected Exceptions:** Developer bugs or unhandled errors. Logged via `AppLogger` and fail-fast in development.

---

# Failure Flow Architecture

```text
Core Storage (SQLite / Drift Exception)
                  ↓
Data Layer (Repository catches & translates)
                  ↓ Returns DomainFailure
Application Layer (Riverpod Notifier updates UI State)
                  ↓ Emits state with failure
Presentation Layer (UI renders snackbar/banner/dialog)
```

The Presentation layer must **never** receive raw SQLite or Drift exceptions.

---

# Failure Type Hierarchy

* **Base Failure:** Abstract `Failure` class in `lib/core/errors/failures.dart`.
* **Feature Domain Failures:** Freezed union classes in `features/<feature>/domain/failures/<feature>_failure.dart`.

Example:

```dart
@freezed
class WorkoutFailure with _$WorkoutFailure implements Failure {
  const factory WorkoutFailure.notFound() = _NotFound;
  const factory WorkoutFailure.emptyWorkout() = _EmptyWorkout;
  const factory WorkoutFailure.databaseError(String message) = _DatabaseError;
}
```

---

# User Messaging Standard

User-facing messages must be concise, helpful, and non-technical. Raw exception strings (e.g., `SQLiteException: UNIQUE constraint failed`) must never be displayed to users. Technical trace details belong strictly in `AppLogger`.
