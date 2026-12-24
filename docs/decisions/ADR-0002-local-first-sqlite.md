# ADR-0002: Use SQLite as the durable local source of truth

- Status: Accepted
- Date: 2026-12-20

## Context

Workout logging must work offline, without authentication, cloud services, or an account. Active workouts must survive termination.

## Decision

Use SQLite with Drizzle ORM as the durable source of truth. React state and optional Zustand coordination must never be the only persistence for active workouts.

## Consequences

Persistence, transactions, migrations, and recovery become core release requirements. Cloud synchronization remains a future replication concern rather than a prerequisite for basic use.

