# Fullstack Starter

A domain-free TypeScript monorepo with Vue 3 + Vite + Vuetify, NestJS + Express, TypeORM, and PostgreSQL. Includes shared contracts, REST URI versioning, Swagger, validation, health checks, tests, and Docker images. The database starts without application tables or seed data.

Use this repository as a starting point for a new demo or assessment app. The included screen and API endpoint only verify that the frontend, backend, and database can communicate.

## Local development

Use Node 22 (see .nvmrc), npm, and Docker Compose.

```sh
cp .env.example .env
# Set POSTGRES_PASSWORD and DATABASE_URL in .env before continuing.
npm ci
npm run db:up
npm run doctor
npm run dev
```

Vue: http://localhost:5173. API: http://localhost:3001. Swagger: http://localhost:3001/docs (development only). Root .env is loaded consistently from source and compiled API code. Vue development requests use Vite's proxy; no server credentials are exposed to the browser.

## Docker

```sh
cp .env.example .env
# Set POSTGRES_PASSWORD and DATABASE_URL in .env before continuing.
npm run docker:up
```

Open http://localhost:8080. The web container serves compiled Vue assets and proxies /api to Nest. PostgreSQL has its own named volume. Compose namespaces resources by directory/project name so independent copies do not share data. Change host ports in .env when running multiple copies.

`npm run docker:down` stops and removes containers but preserves database data. Never add `--volumes` unless you intend to delete this project's database. Database initialization credentials only apply to a fresh volume; changing .env does not alter existing database users.

## API

| Route | Purpose |
| --- | --- |
| GET /health/live | Process liveness |
| GET /health/ready | Database connectivity; returns 503 if unavailable |
| GET /api/v1/status | Small typed example connecting frontend, API, and PostgreSQL |
| GET /docs | Swagger UI, development only |

The API requires PostgreSQL at startup. Liveness distinguishes a running process from a lost database connection after startup. There is no authentication, user model, or CRUD domain baked in. Add authentication/authorization before adding protected application routes.

## Structure

- apps/api/src: Nest application, configuration, health, status, database configuration.
- apps/api/src/db/entities: add your own TypeORM entities.
- apps/api/src/db/migrations: add checked-in migrations; synchronize is disabled.
- apps/web/src: Vue starter screen, reusable API client, Vuetify theme.
- packages/contracts: shared wire types, without server implementation details.

## Starting a new app

1. Rename the root package and workspace package names if the new project needs its own naming. Update workspace imports and the lockfile together.
2. Replace the starter screen, status contract, and status controller with the new app's first feature.
3. Add only the entities, migrations, dependencies, and environment variables that feature needs.
4. Keep credentials in `.env` or a secret manager; commit only non-secret examples.
5. Run `npm run check` before building or deploying.

## Adding a feature

1. Add a Nest feature module, DTOs, and a versioned controller.
2. Add an entity under apps/api/src/db/entities.
3. Generate and review a migration:
   `npm run typeorm -w @starter/api -- migration:generate src/db/migrations/AddFeature`
4. Apply it with `npm run db:migrate`.
5. Add shared response types and a Vue component.
6. Run `npm run check`.

No initial domain migration is included. Migration commands work against the configured database; inspect DATABASE_URL before running them. For deployed images use the compiled data source and migrations, for example `node node_modules/typeorm/cli.js migration:run -d apps/api/dist/db/data-source.js`.

## Configuration and release

.env.example lists required variable names without values. Set POSTGRES_PASSWORD and DATABASE_URL in your ignored .env file before starting local services. With the Compose defaults, DATABASE_URL should point to the local `starter` user and `app` database on port 5434, using the same password as POSTGRES_PASSWORD. Compose binds published ports to loopback. Never commit .env or put secrets in VITE_ variables. For Compose use URL-safe development database passwords; for hosted databases provide a correctly encoded DATABASE_URL. Production should use a limited runtime database user, separate migration credentials, appropriate TLS, managed secrets, and application-specific auth.

API contract v1 is independent of application/image release 0.1.0. Build and tag images for releases, record the source commit, and deploy the resulting digest.

Review and update dependencies before a production launch. The template contains no product-specific entities, migrations, seed data, or integrations.

## Verification

`npm test` runs API contract/configuration tests with a mocked database.
`npm run build` compiles shared contracts, API, and Vue.
`npm run doctor` checks local tooling, required environment variables, Docker, and a live PostgreSQL query without printing variable values.
For a live database check, run Compose, build the app, then run `npm run test:smoke`. GitHub Actions runs `npm run check` and the live smoke check on pushes and pull requests.
