# Next.js Neon starter (Drizzle ORM)

Drizzle ORM version of the starter. Stack: Next.js 16.3.1, Bun, Drizzle ORM,
Better Auth, Cloudflare R2, Zod.

The database is a local SQLite file (`dev.db`, through `better-sqlite3`) so the
project runs with no database credentials. `bun run strip-to-starter --apply`
switches it to Neon PostgreSQL for a real project.

See `docs/PROJECT_DOCS.md` and `docs/TECHNOLOGY_STACK.md`.

## Quick start

```bash
bun install
cp .env.example .env
# fill BETTER_AUTH_SECRET, UNLOCK_PASSCODE, R2_*, etc.
bun run db:migrate   # creates dev.db from drizzle/
bun run db:seed      # optional: sample clients
bun dev
```

`DATABASE_URL` is not used while the project is on SQLite.

Local SQLite only (before `strip-to-starter`): migrations assume a fresh
`dev.db`. A database created by the earlier Prisma version of this starter is
not upgraded in place: move it aside, then run `bun run db:migrate` and
`bun run db:seed`.

## Database

| Path | Purpose |
| --- | --- |
| `lib/db/schema.ts` | Drizzle schema: Better Auth tables and app models |
| `lib/db/index.ts` | `db` client. Server-side only |
| `lib/db/seed.ts` | Idempotent sample data |
| `drizzle/` | Generated SQL migrations. Commit them |
| `drizzle.config.ts` | drizzle-kit configuration |

Change the schema, then:

```bash
bun run db:generate  # writes a new migration into drizzle/
bun run db:migrate   # applies it to dev.db
```

Query example:

```ts
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { client } from "@/lib/db/schema"

const active = await db.select().from(client).where(eq(client.status, "active"))
```

## Switch to Neon PostgreSQL

```bash
bun run strip-to-starter           # dry run: prints the plan
bun run strip-to-starter --apply   # removes demo code, rewrites lib/db for Postgres
bun install
# set DATABASE_URL to the Neon pooled connection string in .env
bun run db:generate
bun run db:migrate
```

The script deletes the SQLite migrations and removes itself from
`package.json`. Review the diff before committing.

## Scripts

| Script | Purpose |
| --- | --- |
| `bun dev` | Dev server |
| `bun run build` | Production build |
| `bun run lint` | ESLint |
| `bun run typecheck` | `tsc --noEmit` |
| `bun test` | Unit tests under `features/*/tests/` |
| `bun run db:generate` | Generate Drizzle migration from `lib/db/schema.ts` |
| `bun run db:migrate` | Apply Drizzle migrations |
| `bun run db:push` | Push schema to the database without a migration file |
| `bun run db:studio` | Drizzle Studio |
| `bun run db:seed` | Seed sample clients |
| `bun run doctor` | React Doctor |
| `bun run fallow` | Fallow static analysis gate |
