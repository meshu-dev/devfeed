# DevFeed

News from the developer sites you follow. Built with [Hono](https://hono.dev), React (rendered on the server), Tailwind, Drizzle and PostgreSQL.

## Setup

You need Node 26 (see `.node-version`) and PostgreSQL. Create two databases, one for the app and one for the tests.

```bash
npm install
cp .env.example .env             # then check the database address
cp .env.test.example .env.test   # the same for the tests
npm run db:migrate
npm run db:seed        # optional sample data
npm run dev
```

The app runs at http://localhost:8000. With [lerd](https://lerd.sh), run `lerd link` and open https://devfeed.test; `.lerd.yaml` starts the dev server. Settings in `.env.local` override `.env`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app and rebuilds on changes |
| `npm run build`, `npm start` | Builds for production and runs it |
| `npm test` | Tests, against the database in `.env.test` (its name must end with `_testing`, as the tests empty it) |
| `npm run types:check`, `npm run check` | Type check, lint and format check |
| `npm run db:generate`, `db:migrate`, `db:seed` | Migrations and sample data |

Tests read `DATABASE_URL` from `.env.test`, or from the shell, which wins. They don't read `.env`.
