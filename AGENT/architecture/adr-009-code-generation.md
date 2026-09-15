# ADR-009 — Code Generation Strategy

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines the code generation strategy for RepStack.

Code generation exists to eliminate manual boilerplate, enforce consistency, and automate deterministic wiring.

---

# Approved Generators (v1.0)

1. **Drift (`drift_dev`):** Generates database models, companions, tables, and type-safe query code.
2. **Riverpod (`riverpod_generator`):** Generates compile-safe providers and notifiers via `@riverpod` annotations.
3. **JSON Serialization (`json_serializable`):** Generates `fromJson` / `toJson` serialization helpers for export/backup payloads.
4. **Freezed (`freezed`):** Generates copyWith, equality, and pattern-matching union classes for domain models and UI states.

---

# Single Build Entrypoint

All code generation must be triggered via Flutter's standard `build_runner`:

```bash
# Watch mode for active development:
dart run build_runner watch --delete-conflicting-outputs

# One-time build for CI / build validation:
dart run build_runner build --delete-conflicting-outputs
```

---

# Rules for Generated Files

1. **Source of Truth:** Only handwritten Dart files are the source of truth.
2. **No Editing:** Generated files (`.g.dart`, `.freezed.dart`) must **never** be manually edited.
3. **Colocation:** Generated files remain adjacent to their source files (e.g., `workout.freezed.dart` beside `workout.dart`).
4. **Git Tracking:** Generated files are committed to Git to ensure a fresh checkout compiles without requiring immediate generation.
