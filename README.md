# Next.js Neon starter

Locked stack: Next.js 16.2.6, Bun, Neon PostgreSQL, Drizzle ORM, Better Auth, Cloudflare R2, Zod.

See `docs/PROJECT_DOCS.md` and `docs/TECHNOLOGY_STACK.md`.

## Quick start

```bash
bun install
cp .env.example .env
# fill DATABASE_URL, BETTER_AUTH_SECRET, R2_*, etc.
bun run db:generate
bun run db:migrate
bun dev
```

Local SQLite only (before `strip-to-starter`): migrations assume a fresh
`dev.db`. A database created by the earlier Prisma
version of this starter is not upgraded in place: move it aside, then run
`bun run db:migrate` and `bun run db:seed`.

## Scripts

| Script | Purpose |
| --- | --- |
| `bun dev` | Dev server |
| `bun run build` | Production build |
| `bun run lint` | ESLint |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run db:generate` | Generate Drizzle migration from `lib/db/schema.ts` |
| `bun run db:migrate` | Apply Drizzle migrations |
