# ADR-0004: Versioned backup envelopes

- Status: Accepted
- Date: 2027-01-01

## Context

Vault JSON supports portable data exchange. Users also need password-protected local backups with a safe restore preview.

## Decision

Wrap the existing portable JSON in a versioned .repstack envelope. Standard envelopes contain the payload directly. Encrypted envelopes use AES-256-GCM through Expo Crypto and PBKDF2-HMAC-SHA256 with a random salt through the Android platform provider. Use fixed, versioned parameters and authenticate the format context. Validate decrypted data before applying existing import transactions.

## Consequences

Legacy JSON remains importable. Passwords cannot be recovered and must never be persisted. Android requires a local Expo module for responsive key derivation. iOS support for that module is deferred. New envelope versions must be documented and explicitly validated.
