# RepStack

RepStack is an offline-first, local-first mobile workout and body-tracking application. The immediate goal is a reliable Android application for fast daily workout logging, with iOS support developed alongside it.

## Current status

The repository is an early Expo/React Native MVP. Measurements can be created, edited, listed, and stored locally with SQLite. Workout logging is planned for P1 and is not implemented yet.

## Technology

- Expo SDK 54 and React Native
- Expo Router
- TypeScript
- Expo SQLite and Drizzle ORM
- Zod validation
- NativeWind styling
- pnpm

## Development

```bash
pnpm install
pnpm start
pnpm ios
pnpm android
pnpm web
pnpm exec tsc --noEmit
pnpm lint
```

These commands are currently configured. Standalone Android build instructions will be established in P0.

## Documentation

- [Product](docs/PRODUCT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Project structure](docs/PROJECT_STRUCTURE.md)
- [Technology stack](docs/TECH_STACK.md)
- [Database](docs/DATABASE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Development](docs/DEVELOPMENT.md)
- [Testing](docs/TESTING.md)
- [Roadmap](docs/ROADMAP.md)
- [Current status](docs/PROJECT_STATUS.md)

## Repository navigation

Expo Router routes are under `app/`. Existing source code is under `src/`; the approved target structure is described in `docs/PROJECT_STRUCTURE.md`. Database migration files are under `drizzle/` until database infrastructure is reorganized in an approved implementation task.

