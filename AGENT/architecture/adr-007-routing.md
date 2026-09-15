# ADR-007 — Navigation & Routing Architecture

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines the navigation architecture for RepStack.

RepStack uses **go_router** as its single declarative routing framework.

---

# Route Ownership Architecture

Routing configuration is feature-driven:

1. **Feature Routes:** Each feature defines and exports its `GoRoute` instances inside `features/<feature>/presentation/routes.dart`.
2. **Central Assembly:** The application router in `lib/app/router/app_router.dart` imports feature routes and constructs the root `GoRouter`.

```text
features/workouts/presentation/routes.dart
features/measurements/presentation/routes.dart
features/dashboard/presentation/routes.dart
                      ↓
        lib/app/router/app_router.dart
```

---

# Shell & Persistent Navigation

Primary application sections (Dashboard, Workouts, Measurements, Settings) live within a single `ShellRoute` in `app_router.dart`. The `ShellRoute` owns:

* Bottom navigation bar
* Floating Action Button (FAB)
* Navigation tab preservation

Fullscreen routes (e.g., Active Workout Logging) bypass the `ShellRoute` to conceal bottom navigation.

---

# Route Constants & Parameters

* Route names and paths are defined as centralized constants in `app/router/route_names.dart` and `app/router/route_paths.dart`.
* Hardcoding string URLs in widgets is prohibited. Always use `context.goNamed(...)` or `context.pushNamed(...)`.
* **Passing Data:** Pass primitive IDs (e.g., `workoutId`) via path parameters (`/workouts/:workoutId`). Destined screens read parameters and fetch data through their own Riverpod providers. Passing full domain object instances through router extra state is prohibited.

---

# Dialogs & Bottom Sheets vs. Routes

* **Pages / Screens:** Full declarative routes managed by `go_router`.
* **Dialogs & Bottom Sheets:** Presented imperatively from presentation code using `showDialog()` or `showModalBottomSheet()`. They are UI overlays, not standalone routes.
