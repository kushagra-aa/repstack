# ADR-0003: Use UUID identifiers for portable records

- Status: Accepted
- Date: 2026-12-20

## Context

RepStack requires JSON portability and may later exchange data with an independent Flutter implementation or synchronization system. Local auto-increment IDs are not suitable as the long-term identity contract.

## Decision

New durable entities use UUID identifiers. Portable JSON preserves those identifiers and relationships.

## Consequences

The P0 schema may be recreated because current data is disposable. After P1, migrations must preserve UUIDs and historical records.

