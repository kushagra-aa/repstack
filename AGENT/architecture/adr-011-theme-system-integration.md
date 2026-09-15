# ADR-011 — Theme & Design System Architecture

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines the token-driven design system architecture for RepStack.

---

# Theme Source of Truth

The Theme System is the single source of truth for all visual styling.

Tokens are declared under `lib/core/theme/`:

```text
core/theme/
├── app_colors.dart
├── app_motion.dart
├── app_radius.dart
├── app_shadows.dart
├── app_spacing.dart
├── app_theme.dart
├── app_typography.dart
└── theme_extensions.dart
```

Hardcoding visual primitives (e.g., `Color(0xFF5AD589)`, `SizedBox(height: 16)`) inside widgets is strictly prohibited.

---

# Design Tokens & Access Extensions

Widgets access theme tokens through `BuildContext` extension helpers:

```dart
// Colors
color: context.colors.primary;

// Typography
style: context.typography.headlineMedium;

// Spacing with Gap package
Gap(AppSpacing.md);

// Radius
borderRadius: AppRadius.md;
```

---

# Material 3 Foundation

RepStack builds upon Flutter's Material 3 design system. Custom semantic colors (e.g., workout intensity colors, body measurement status) extend the core theme via `ThemeExtension`.

---

# Component Architecture (Atomic Design)

Atomic Design principles apply **only** to reusable shared widgets inside `shared/widgets/`:

```text
shared/widgets/
├── atoms/          # AppButton, AppIcon, AppText
├── molecules/      # AppCard, AppTextField, AppListTile
└── layouts/        # PageScaffold, ResponsiveContainer, Section
```

Feature-specific widgets remain inside `features/<feature>/presentation/widgets/` and do not use Atomic Design level categorization.
