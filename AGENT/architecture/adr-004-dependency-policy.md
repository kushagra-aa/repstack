# ADR-004 — Dependency & Package Policy

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines how dependencies are selected, introduced, and maintained in RepStack.

RepStack prioritizes stability, long-term maintainability, and offline reliability over novelty.

---

# Dependency Evaluation Criteria

Before adding any third-party package, it must satisfy:

1. **Active Maintenance:** Recent releases supporting stable Flutter/Dart.
2. **Community Adoption:** Production-proven with wide ecosystem backing.
3. **Permissive License:** MIT, BSD, or Apache 2.0.
4. **Offline Compatibility:** Works without mandatory network availability.
5. **Low Overhead:** Provides value that cannot be achieved cleanly in <50 lines of code.

---

# Official Approved Dependency List (v1.0)

| Category | Package | Type | Purpose |
| :--- | :--- | :--- | :--- |
| **State Management** | `flutter_riverpod` | `dependencies` | Primary State Management & DI |
| | `riverpod_annotation` | `dependencies` | Riverpod code gen annotations |
| | `riverpod_generator` | `dev_dependencies` | Code generator for providers |
| **Routing** | `go_router` | `dependencies` | Declarative routing engine |
| **Database** | `drift` | `dependencies` | Reactive Type-safe SQLite ORM |
| | `sqlite3_flutter_libs` | `dependencies` | Native SQLite binaries |
| | `drift_dev` | `dev_dependencies` | Drift schema generator |
| **Persistence** | `shared_preferences` | `dependencies` | Key-value application settings |
| **Unique Identifiers** | `ulid` | `dependencies` | Client-generated ULID primary keys |
| **Serialization** | `json_annotation` | `dependencies` | JSON annotations |
| | `json_serializable` | `dev_dependencies` | JSON serialization generator |
| **Immutable Models** | `freezed_annotation` | `dependencies` | Immutable model annotations |
| | `freezed` | `dev_dependencies` | Immutable model generator |
| **UI & Layout** | `gap` | `dependencies` | Tokenized whitespace spacing |
| | `flutter_animate` | `dependencies` | Micro-animations |
| **Logging** | `logging` | `dependencies` | Centralized AppLogger |
| **Date & Time** | `intl` | `dependencies` | Formatting and localization |
| **Tooling & Build** | `build_runner` | `dev_dependencies` | Single entry-point code generator |
| **Testing** | `flutter_test` | `dev_dependencies` | Unit testing framework |
| | `mocktail` | `dev_dependencies` | Null-safe mocking library |

---

# Prohibited Packages

The following packages are explicitly prohibited:

* **Alternative State Engines:** `bloc`, `flutter_bloc`, `provider`, `get`, `mobx`.
* **Alternative DI Containers:** `get_it`, `injectable`, `kiwi`.
* **Alternative Persistence Engines:** `hive`, `realm`, `isar`.

---

# Code Generation Standard

All code generation must execute via `build_runner`:

```bash
dart run build_runner build --delete-conflicting-outputs
```

Generated files (`.g.dart`, `.freezed.dart`) are committed to Git and must never be manually edited.
