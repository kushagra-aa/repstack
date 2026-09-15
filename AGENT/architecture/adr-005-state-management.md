# ADR-005 — State Management

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines the state management architecture for RepStack.

RepStack uses **Riverpod** as its single state management and dependency injection framework.

---

# Data Flow Architecture

RepStack enforces a strict **Unidirectional Data Flow**:

```text
Presentation Layer (UI Widgets)
              ↓ Reads via ref.watch() / Triggers via ref.read()
Application Layer (Riverpod Notifier)
              ↓ Calls domain logic & methods
Data Layer (Concrete Repository)
              ↓ Queries & watchers
Core Database (Drift / SQLite)
```

UI components never communicate directly with Repositories or Drift database tables.

---

# Provider Placement

All Riverpod providers and state controllers belong strictly inside the `application/` layer of their feature:

```text
features/workouts/application/
├── workout_notifier.dart
├── workout_providers.dart
└── workout_state.dart
```

Global application providers (e.g., Theme, Locale, Database instances) belong in `lib/app/providers/`.

---

# Provider Types & Usage

1. **`@riverpod` (Notifier / AsyncNotifier):** Default choice for mutable application state and state orchestration.
2. **`StreamProvider`:** Used for reactive real-time database watchers (e.g., watching workout history or measurement streams).
3. **`Provider`:** Used for immutable dependency injection (e.g., repository instances, formatters, services).

`StateNotifier` is deprecated; all new state controllers use modern Riverpod `Notifier` or `AsyncNotifier` syntax with `@riverpod` code generation.

---

# UI State Immutability

Each stateful screen owns an immutable UI State model:

```dart
@freezed
class WorkoutState with _$WorkoutState {
  const factory WorkoutState({
    required bool isLoading,
    required Option<Workout> activeWorkout,
    required Option<WorkoutFailure> failure,
  }) = _WorkoutState;
}
```

State changes occur exclusively by emitting new state instances via `state = newScope`.

---

# Derived State Policy

Do not duplicate values in state that can be derived. Use computed Riverpod providers instead:

```dart
@riverpod
int completedSetsCount(Ref ref) {
  final workoutState = ref.watch(workoutNotifierProvider);
  return workoutState.activeWorkout.fold(
    () => 0,
    (w) => w.sets.where((s) => s.isCompleted).length,
  );
}
```

---

# Dependency Injection

Riverpod is the **sole** dependency injection mechanism. Additional DI packages (`get_it`, `injectable`) are strictly prohibited.
