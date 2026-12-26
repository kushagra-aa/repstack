# Measurements Module

## Purpose

Track body measurements locally while preserving the existing feature during workout development.

## Status

Partially implemented. Create, edit, list, local persistence, date selection, and validation exist. Major improvements are deferred to P4.

## Current types

Weight, chest, waist, body fat, and muscle mass.

## P4 scope

Fix filtering, error propagation, validation, loading/error states, deletion, notes, multiple measurements per session, previous-value references, custom measurement types, body composition, circumference tracking, and neutral progress reporting.

## Preservation

Pre-P1 development data may be rewritten. After P1, measurement data must be preserved by migrations and included in portable JSON export.


Measurement dates use the shared RepStack calendar modal.
