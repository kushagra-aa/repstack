# Architecture

## Status

This document distinguishes the current repository from the approved target direction. The target direction is planning guidance; it is not an assertion that the target structure has already been implemented.

## Current architecture

The repository is an Expo-managed React Native application using Expo Router. Routes live in `app/`. Measurement UI is under `src/components/`, database models under `src/db/models/`, service functions under `src/services/`, and hooks under `src/hooks/`. The root layout runs Drizzle migrations before rendering the router.

The current measurement screen calls a hook, which calls service functions, which call Drizzle directly. This is a usable early structure but does not yet enforce clear feature boundaries or consistent error propagation.

## Approved target architecture

```text
app/                         route entry points only
src/
  core/                      database, config, theme, infrastructure
  features/                  product modules and application logic
  shared/                    genuinely reusable UI, hooks, types, utilities
```

Feature modules own their screens, components, validation, application services, and feature-specific types. Shared code must be demonstrably reusable by more than one feature.

## Dependency direction

```mermaid
flowchart LR
  Routes[Expo Router routes] --> Screens[Feature screens]
  Screens --> FeatureLogic[Feature application logic]
  FeatureLogic --> Repositories[Persistence repositories]
  Repositories --> Database[SQLite / Drizzle]
  FeatureLogic --> Validation[Feature validation]
  Screens --> Shared[Shared UI and utilities]
  Core[Core infrastructure] --> FeatureLogic
```

Routes should compose screens and navigation only. Screens should not execute database queries. Business rules belong in feature application logic. Persistence access belongs in repositories or narrowly scoped persistence services. Core infrastructure must not depend on feature UI.

## State management

SQLite/Drizzle is the durable source of truth. React local state is for transient interaction state and derived presentation state. Zustand may coordinate cross-screen state such as active-workout coordination, but it must never be the only place an active workout exists.

The active workout is persisted after meaningful changes, may have only one active instance, and reopens as `active` after termination or unexpected interruption. Screens should reload or observe database-backed records rather than maintaining independent durable copies.

## Initialization and errors

Application startup initializes the database and runs migrations before exposing the main navigation. Initialization failures must reach an application-level error state with understandable feedback. Persistence and import/export errors must be propagated to the application layer; services must not silently convert failures into empty arrays or successful-looking results.

## Offline behavior

Workout logging, measurements, history, analytics, seed exercise catalogue access, and import/export operate without network access. No backend, account, or cloud service is part of the core dependency chain.

## Architectural trade-offs

The target architecture is intentionally modular without introducing a large enterprise framework. Repositories and feature services provide boundaries where data integrity matters, while simple screen-local state remains local. Reactive database observation should be introduced only where it materially reduces stale data or duplicate state.

