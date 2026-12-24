# Product

## Vision

RepStack is a mobile-first, offline-first, local-first fitness operating system for workout logging, body measurements, progression, and user-owned data.

The product combines the data ownership of Obsidian, the logging speed of Strong, and the visual polish of Samsung Health without depending on cloud services for core use.

## Immediate goal

P1, “Gym Ready,” is the immediate release target. It must let a person use an installed Android application to select exercises, log weights, repetitions and sets, recover an interrupted workout, review history, see basic progression, and export/import their data without internet access. iOS is supported alongside Android as development progresses.

## Principles

- Local SQLite is the primary source of truth.
- Core logging works without an account, backend, or internet connection.
- Logging should require minimal taps and typing.
- User data is exportable and portable across future implementations, including Flutter.
- Reliability and functionality take priority over visual perfection.
- The product should feel premium, athletic, focused, disciplined, calm, responsive, and rewarding.

## Scope

P1 focuses on workouts, exercises, history, basic progression, settings, and mandatory JSON import/export. Measurements remain functional but major improvements are deferred to P4.

## Non-goals

Cloud synchronization, authentication, subscriptions, AI, nutrition, wearables, social features, leaderboards, workout programs, progress photos, advertising, and other explicitly deferred features are out of scope unless separately approved.

## Data ownership and business principles

Core workout logging, measurements, local analytics, and data export must remain available without a subscription. Future cloud backup or synchronization must replicate local data, never become a prerequisite for basic use.

