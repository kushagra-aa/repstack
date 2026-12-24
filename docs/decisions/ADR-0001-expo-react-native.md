# ADR-0001: Continue with Expo and React Native

- Status: Accepted
- Date: 2026-12-20

## Context

RepStack was previously considered for a Flutter rewrite, but an existing Expo-managed React Native implementation already exists and can deliver the Android-first product sooner.

## Decision

Continue development with Expo and React Native. A future Flutter implementation may be developed separately, but it is not part of the current project.

## Consequences

Existing measurement functionality and Expo infrastructure can be reused. Portable JSON must remain implementation-independent so records can move to a future Flutter implementation.

