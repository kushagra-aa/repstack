# ADR-012 — Performance & Offline Strategy

**Status:** Accepted

**Version:** 1.0 (Updated for Architecture v1.0)

**Date:** 2026-07-29

---

# Purpose

This ADR defines the performance strategy and offline-first architecture for RepStack.

Performance is treated as a core product feature. The application must operate instantly regardless of network connectivity.

---

# Core Principles

1. **Offline First:** All primary user workflows (workout logging, body measurements, history, analytics, data export) function 100% offline.
2. **Local First:** SQLite is the single source of truth. Future cloud synchronization acts as background replication, never as remote authority.
3. **Instant Writes:** Local writes persist to SQLite immediately without awaiting network verification.

---

# Write & Read Sequence

### Write Sequence:
```text
User Action
     ↓
Application Layer (Riverpod Notifier)
     ↓
Data Layer (Concrete Repository)
     ↓
Core Database (SQLite Transaction)
     ↓
Reactive Stream Watcher (Drift)
     ↓
UI Auto-Refresh
```

### Read Sequence:
Feature lists (e.g., Workout History, Measurements) subscribe to reactive database streams (`StreamProvider`). Manual UI refreshes after local writes are prohibited because database watchers update UI automatically.

---

# Performance Guidelines

1. **Lazy Loading:** Eagerly loading feature data on startup is prohibited. Features load data on demand when their pages open.
2. **Minimal Rebuilds:** Widgets watch scoped Riverpod providers to avoid unnecessary rebuilds of large widget trees.
3. **Heavy Computation Offloading:** Heavy operations (e.g., backup import, data export, complex analytics computations) execute asynchronously without blocking the UI main thread.
4. **ListView Optimization:** All collections use `ListView.builder()` or `SliverList` with fixed item extents where possible.
