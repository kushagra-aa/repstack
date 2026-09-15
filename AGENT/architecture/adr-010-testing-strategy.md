# ADR-010 — Testing Strategy

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines the testing strategy for RepStack.

RepStack prioritizes confidence over test coverage percentages.

---

# Testing Priority Phases

1. **Phase 1 (MVP Scope):**
   * Pure functions, business calculators (e.g., 1RM calculators, volume metrics).
   * Formatters and validators.
   * Repository mapping and query logic.
   * Core error translation.

2. **Phase 2 (Post-MVP):**
   * Riverpod Notifier and AsyncNotifier state tests.
   * Drift database migration tests (`drift_dev schema`).
   * Backup import/export verification.

3. **Phase 3 (Mature Product):**
   * Widget tests for core components.
   * Integration tests for end-to-end workout logging workflows.

---

# Direct Concrete Mocking

Because RepStack uses concrete repository classes for local-first single-datasource features, unit tests mock repositories directly using `mocktail`:

```dart
class MockWorkoutRepository extends Mock implements WorkoutRepository {}
```

Dart's implicit interface mechanism allows concrete classes to be mocked seamlessly without needing abstract `*Repository` interfaces.

---

# Test Structure & Factories

* **Mirror Directory:** The `test/` directory mirrors `lib/` structure (`test/features/workouts/data/...`).
* **Test Data Factories:** Tests use reusable data factories (e.g., `WorkoutFactory.create()`) to avoid hardcoded mock data duplication across tests.
* **Execution Speed:** Unit tests must remain fast and isolated, completing within milliseconds.
