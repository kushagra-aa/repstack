# ADR-001 — RepStack Architecture Foundation

Version: 1.0 (Updated for Architecture v1.0)

Status: Accepted

Date: 2026-07-29

---

# Purpose

This document defines the architectural foundation of RepStack.

All technical decisions throughout the project lifecycle must align with this document.

This ADR acts as the primary source of truth for:

* project structure
* feature organization
* state management
* database architecture
* dependency direction
* scalability decisions

---

# Product Goals

RepStack is:

* **offline-first**
* **local-first**
* **mobile-first**
* **fast logging focused**
* **sync-ready**
* **maintainable long-term by a solo developer**

RepStack is NOT:

* cloud dependent
* social / influencer focused
* enterprise over-engineered

---

# Architecture Style

RepStack uses:

**Feature-First Clean Architecture**

Canonical Feature Layer Structure:

```txt
features/<feature_name>/
 ├── data/          (tables, daos, repository implementations, mappers)
 ├── domain/        (business models, value objects, domain failures, repository interfaces)
 ├── application/   (riverpod notifiers, state controllers, application services)
 └── presentation/  (pages, widgets, dialogs, bottom_sheets, routes.dart)
```

This architecture provides:

* scalability across 100+ features
* strong separation of concerns
* fast unit testability
* low maintenance overhead for a solo developer

---

# Layer Responsibilities

## Presentation Layer (`presentation/`)

Responsible for declarative Flutter UI:

* Pages
* Widgets
* Dialogs
* Bottom Sheets
* Feature Routes (`routes.dart`)

Presentation must **never**:

* access Drift or SQLite directly
* perform persistence operations
* contain business rules or validation logic

---

## Application Layer (`application/`)

Responsible for state orchestration and business logic execution:

* Riverpod `Notifier` and `AsyncNotifier` classes
* Computed and Stream Providers
* State orchestration and command actions
* Application Services

Examples:

```txt
WorkoutNotifier
MeasurementNotifier
FinishWorkoutAction
```

Application communicates with Repositories. Application contains **no Flutter UI widgets**.

---

## Domain Layer (`domain/`)

Responsible for pure business concepts:

* Business Models & Aggregates
* Value Objects
* Domain Failures
* Repository Interfaces (only when cross-feature abstraction is required)

Domain logic is written in pure Dart with **zero dependencies on Flutter UI or Riverpod**.

---

## Data Layer (`data/`)

Responsible for persistence:

* Drift tables & DAOs
* Concrete Repository implementations
* Mappers (Data <-> Domain)
* Datasources

Data layer communicates with SQLite through Drift.

---

# Streamlined Persistence Chain

To avoid enterprise boilerplate, persistence uses a streamlined 3-tier flow:

```txt
Presentation / Application (Riverpod Notifier)
                     ↓
       Repository (Concrete Repository)
                     ↓
       Drift AppDatabase / DAOs (SQLite)
```

* **No Pass-Through DAOs:** DAOs are optional and created only for complex multi-table joins. Simple features query Drift tables directly via `AppDatabase`.
* **No Mandatory Interface Splitting:** Concrete Repository classes in `data/repositories/` are used directly unless cross-feature abstraction is required. Dart implicit interfaces allow direct mocking with `mocktail`.
* **Model Pragmatism:** Drift-generated data models (`MeasurementData`) may serve directly as domain models for simple CRUD entities. Custom Freezed domain models are reserved for complex business aggregates.

---

# Dependency Direction

Dependencies always flow inward:

```txt
Presentation → Application → Domain ← Data
```

Rules:

* Presentation depends on Application and Shared UI.
* Application depends on Domain and Repositories.
* Data depends on Domain and Core Infrastructure.
* **Data never depends on Presentation.**
* **Presentation never accesses Drift or SQLite directly.**

---

# Feature Isolation

Every feature owns its implementation.

Features may not directly access another feature's internal data layer or notifiers.

Communication occurs through:

* shared database streams
* public repository interfaces
* global providers (`lib/app/providers/`)

Example: Dashboard reads workout statistics via `WorkoutRepository`, never by accessing Workout UI widgets or private Notifiers directly.

---

# State Management & Database Foundation

* **State Management:** Riverpod (`flutter_riverpod`, `riverpod_annotation`, `riverpod_generator`). No alternative state libraries permitted.
* **Database:** SQLite with Drift (`drift`, `sqlite3_flutter_libs`). SQLite is the single local source of truth.
* **Navigation:** Declarative `go_router`.

---

# Sync-Ready Audit Fields

Every primary database table must support future cloud synchronization with:

```txt
id          (TEXT PRIMARY KEY, generated as ULID in Dart)
created_at  (DATETIME / UTC)
updated_at  (DATETIME / UTC)
deleted_at  (DATETIME / UTC, nullable)
```

Soft deletes are **mandatory**. Business data is never hard-deleted during normal app operations.

---

# Testing Philosophy

* **Phase 1 (MVP):** Focus strictly on high-value unit tests (pure business logic, calculators, formatters, repository mappings).
* **Phase 2 & 3:** Introduce Riverpod Notifier tests, Drift query tests, and targeted widget/integration tests.
* Coverage target is confidence-driven, not metric-driven.

---

# Golden Rule

The user must never fight the app during a workout.

Every architecture decision prioritizes **responsiveness, simplicity, offline reliability, and fast interaction** over theoretical enterprise purity.
