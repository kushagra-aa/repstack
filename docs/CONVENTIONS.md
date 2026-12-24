# Conventions

## TypeScript and naming

Use strict TypeScript. Components use PascalCase files and names. Hooks start with `use`. Services and utility modules use descriptive camelCase names. Database table/model names follow established Drizzle conventions. Avoid `any` unless justified at an external boundary.

## Imports and boundaries

Keep imports ordered consistently with the existing ESLint configuration. Use the `@/*` alias for `src/*`. Route and presentation components must not import the database client directly.

## Feature modules

Feature logic belongs with the feature. Shared code must be genuinely reusable. Avoid abstractions solely for hypothetical future features.

## Persistence and errors

Persistence functions return explicit success values or throw typed/domain-appropriate errors. They must not catch and discard failures. User-facing layers convert errors into understandable feedback. Database writes affecting multiple related records use transactions.

## Validation

Validate user input and imported data at application boundaries with Zod or an equivalent approved schema. Do not trust JSON based on TypeScript casts alone.

## Dates and units

Store UTC epoch milliseconds. Export ISO 8601 UTC strings. Display in local time. Store canonical units and convert only at input/output boundaries.

## Testing and documentation

Prioritize business rules, database integrity, migrations, active-workout recovery, and import/export over shallow snapshot coverage. Update status and relevant documentation when behavior, architecture, schema, or setup changes.

