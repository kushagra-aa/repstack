# ADR-002 — Repository & Folder Structure

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This document defines the official repository and folder structure for RepStack.

Every source file must have a clear and predictable location.

Developers and AI agents must never invent new top-level folders without an approved ADR.

---

# Repository Structure

```text
repstack/

├── AGENT/                          # Agent guidelines & ADRs
├── android/
├── ios/
├── linux/
├── macos/
├── web/
├── windows/
│
├── assets/                         # Global static assets
│   ├── fonts/
│   ├── icons/
│   ├── images/
│   ├── animations/
│   └── illustrations/
│
├── lib/                            # Application source code
├── test/                           # Unit and integration tests
├── build/
│
├── pubspec.yaml
├── analysis_options.yaml
├── README.md
└── CHANGELOG.md
```

---

# lib/ Structure

```text
lib/

├── app/
├── core/
├── shared/
├── features/
│
└── main.dart
```

Only these four directories are allowed at the root of `lib/`.

---

# app/

Responsible for application bootstrap and global assembly.

```text
app/

├── app.dart                        # MaterialApp.router configuration
├── config/                         # Environment & global app config
├── providers/                      # App-wide providers (Theme, Locale)
├── router/                         # GoRouter configuration & routes assembly
│   ├── app_router.dart
│   ├── route_names.dart
│   └── route_paths.dart
└── startup/                        # Asynchronous launch sequence
```

---

# core/

Contains platform and system infrastructure. Everything in `core/` is domain-agnostic and reusable.

```text
core/

├── database/                       # Centralized Drift database connection
│   ├── app_database.dart
│   └── connection/
├── errors/                         # Global failures and exceptions
│   ├── failures.dart
│   └── exceptions.dart
├── extensions/                     # Dart standard library extensions
├── logging/                        # AppLogger implementation
├── storage/                        # SharedPreferences wrapper
├── theme/                          # Material 3 Design System Tokens
│   ├── app_colors.dart
│   ├── app_motion.dart
│   ├── app_radius.dart
│   ├── app_shadows.dart
│   ├── app_spacing.dart
│   ├── app_theme.dart
│   ├── app_typography.dart
│   └── theme_extensions.dart
└── utils/                          # Pure utility functions
```

`core/` must **never** depend on `shared/` or any `feature/`.

---

# shared/

Contains reusable UI components and domain-agnostic helpers.

```text
shared/

├── formatters/                     # Date, weight, duration formatters
├── models/                         # Generic UI display models
├── services/                       # Universal services (e.g., ExportService)
├── validators/                     # Generic form validators
└── widgets/                        # Atomic Design system widgets
    ├── atoms/                      # AppButton, AppIcon, AppText
    ├── molecules/                  # AppCard, AppTextField, AppListTile
    └── layouts/                    # PageScaffold, ResponsiveContainer, Section
```

`shared/` may depend on `core/`, but must **never** depend on `features/`.

---

# features/

Every business capability is isolated within its feature folder under `features/`.

Canonical Feature Structure:

```text
features/<feature_name>/

├── data/                           # Persistence & Data Layer
│   ├── daos/                       # Feature Drift DAOs (optional)
│   ├── mappers/                    # Data <-> Domain Mappers (if required)
│   ├── repositories/               # Repository implementations
│   └── tables/                     # Drift table definitions
│
├── domain/                         # Pure Business Domain Layer
│   ├── failures/                   # Feature domain failures
│   ├── models/                     # Business models & aggregates
│   ├── repositories/               # Repository interfaces (optional)
│   └── value_objects/              # Validated value objects
│
├── application/                    # State Management & Orchestration Layer
│   ├── <feature>_notifier.dart     # Riverpod Notifier / AsyncNotifier
│   ├── <feature>_providers.dart    # Stream & computed providers
│   └── <feature>_state.dart        # Immutable UI state class
│
└── presentation/                   # Declarative Flutter UI Layer
    ├── bottom_sheets/              # Feature bottom sheets
    ├── dialogs/                    # Feature dialogs
    ├── pages/                      # Screen pages
    ├── routes.dart                 # GoRoute definitions
    └── widgets/                    # Feature-specific private widgets
```

---

# Feature Isolation & Import Rules

1. **Relative Imports:** Use relative imports within the same feature.
2. **Package Imports:** Use `package:repstack/...` across feature boundaries.
3. **No Direct Internal Imports:** A feature must **never** import internal `data/`, `application/`, or private `presentation/widgets/` from another feature.
4. **Public Contracts:** Features communicate via `shared/` streams, public repository contracts, or global providers.

---

# Rules Summary

1. No feature may access another feature's internal implementation.
2. No UI component may access Drift or SQLite directly.
3. Shared contains only generic, reusable UI code.
4. All Riverpod providers and state controllers belong in `application/`.
5. Database models never leak outside the repository.
