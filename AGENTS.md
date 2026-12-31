# DevFeed

A Hono application in TypeScript that renders React pages on the server, with PostgreSQL through Drizzle and Tailwind for styling.

## Project Layout

- `src/index.ts` — Starts the server.
- `src/app.tsx` — The Hono app: routes, static files, 404 and error handling.
- `src/views/` — React pages, rendered on the server. No React runs in the browser.
- `src/db/` — Drizzle schema, connection and seeder.
- `src/styles/` — The Tailwind stylesheet.
- `drizzle/` — Migrations, generated from the schema.
- `scripts/` — Command line scripts.
- `tests/` — Vitest tests.

## Commands

- Run the app: `npm run dev`
- Run tests: `npm test`
- New migration after a schema change: `npm run db:generate`
- Apply migrations: `npm run db:migrate`
- Add the sample data: `npm run db:seed`

## Checks

All of these must pass before a change is finished.

- `npm run types:check`
- `npm run check`
- `npm test`
- `npm run build`

## Rules

- Every fix or feature comes with a test.
- Each test has `// Arrange`, `// Act` and `// Assert` comments.
- Never weaken, skip or delete a test to make a change pass.
- Never change a migration that is already on `main`; add a new one.
- Never add a dependency without asking first.
- Never read or print `.env` files.
- Keep a change to the task it is for.
