# Design System

## Direction

RepStack uses the “Tactical Kinetic” direction: premium dark surfaces, industrial/mechanical influence, athletic energy, clear hierarchy, restrained effects, and responsive interactions.

The attached expanded-navigation screenshot is the visual reference for the navigation composition. It is a design reference, not an implementation claim.

## Approved visual foundations

| Role | Token |
|---|---|
| Primary background | `#0A0A0A` |
| Primary accent | `#A855F7` |
| Active training/timers | `#FF5C00` |
| Body metrics/records | `#22D3EE` |
| Completion | Green, exact token pending |
| Destructive actions | Red, exact token pending |

Current code uses a different but related palette. P0 should introduce approved tokens incrementally rather than attempting a full visual rewrite.

## Appearance

Dark is the default. Light uses `#EEF0F3` backgrounds, white surfaces, dark text and purple accents. System follows the device color scheme. Shared palette tokens live in `src/theme/palette.ts` and apply to navigation, dialogs, charts and workout controls.

## Navigation

The target navigation is a floating bottom dock:

```text
Home | Workouts | Quick Log | Body | More
```

Quick Log starts a workout when none is active and resumes the active workout otherwise. More expands to Exercises, Progress, Vault, and Settings. Active workout logging hides unnecessary navigation.

## Typography and surfaces

Anton is the proposed display typeface for prominent headings and numbers. Geist is the proposed interface typeface. Exact font loading and licensing remain a P0 implementation decision. Surfaces, borders, spacing, radii, and text contrast need a compact token set rather than a large component library.

## Interaction principles

Use large touch targets, minimal typing, bottom-oriented actions, clear editable values, immediate feedback, and one-handed layouts. Motion should be weighted and purposeful. Avoid excessive glow, decorative military language, and gamification.

## Accessibility

Maintain readable contrast, visible states, sufficient touch targets, meaningful labels, and reduced-motion compatibility. Numeric inputs must remain understandable without relying on color alone.

## Placeholders

Unimplemented destinations use a consistent “In Progress” presentation. They must not fabricate data or offer actions that can corrupt records.

