# AGENTS.md

## Project Context

Read `docs/PROJECT_DOCS.md` first for product scope and current decisions.
Read `docs/TECHNOLOGY_STACK.md` before changing infrastructure, data, auth,
storage, or deployment.

## Software Factory

### Detect the host first

Before delegating or opening a browser, identify the active editor from session
context and available tools. Follow that editor's orchestration and browser
rules. An installed CLI alone does not identify the active editor.

- **T3 Code.** Use native subagents for supported same-provider work. Use
  `delegate_task` for cross-provider work, separate checkouts, and background
  agents. Call `orchestrator_capabilities` before the first `delegate_task` in
  the thread. For browser testing, call `preview_status` first and use
  `preview_open` if no tab can be automated.
- **Orca.** Load the `orchestration` skill for Orca workers and worktree
  coordination. Load `orca-cli` and use the embedded Orca browser for browser
  testing.
- If the host, assigned model, or required tool is unavailable, report the
  specific blocker. Follow the user's direction before switching models or
  editors.

### Roles and handoff

- **Claude Opus leads.** Read the project docs, define scope and acceptance
  criteria, delegate implementation, integrate the changes, and own final
  verification.
- **Claude Sonnet and Claude Haiku implement.** Give Sonnet feature work and
  complex fixes. Give Haiku bounded fixes, tests, and other small tasks.
- **Codex GPT-6.3 Astra reviews** (provider `codex`, model `gpt-6.3-astra`).
  Do not use Sol for code reviews. Review the integrated diff against the
  acceptance criteria and this file. Report findings by severity
  with file and line, a concrete failure scenario, and a suggested fix. Keep
  the review read-only.

Run independent work in parallel with clear file ownership. Sequence work that
shares files or depends on another change. Each brief must tell the worker to
read `AGENTS.md` and load the project-local
[`$caveman`](.agents/skills/caveman/SKILL.md) and
[`$ponytail`](.agents/skills/ponytail/SKILL.md) skills before starting, including
for review. Give each worker its role, scope, acceptance criteria, and required
checks. Workers report changed files, check results, and blockers.
Give the reviewer the base ref, integrated diff, and check results. Opus
resolves confirmed findings and requests a re-review of affected changes.

### Browser verification

Include browser verification in the plan for UI changes. Use the active
editor's browser when the task and host allow it. Exercise the changed user
flow and record the route, actions, and observed results. Report any browser
checks that could not run.

## Setup

- Install: `bun install`
- Dev: `bun dev`
- Build: `bun run build`
- Lint: `bun run lint`
- Typecheck: `bun run typecheck`
- Test: `bun test`
- DB generate: `bun run db:generate`
- DB migrate: `bun run db:migrate`

## Architecture

This project uses feature-based architecture.

- Put feature code under `features/<feature-name>/`.
- Keep pages, actions, hooks, components, server code, state, utils, and route helpers inside the owning feature when possible.
- Use `features/auth/` as the reference feature shape:
  - `pages/` for feature screens.
  - `actions/` for server actions.
  - `hooks/` for client behavior.
  - `components/` for feature UI.
  - `server/` for server-only feature code.
  - `atom/` for feature state.
  - `utils/` for feature helpers.
  - `tests/` for feature unit tests (colocated; do not park them in a
    repo-root `__tests__` dump).
  - `<feature>.docs.md` for feature documentation.

## UI patterns

Follow these defaults unless an existing feature already ships a different
approved pattern for the same surface.

- **Components.** Apply the `shadcn` skill for frontend work. Reuse shared
  shadcn/ui components from `components/ui/` first. Use the shadcn MCP to
  search registries and inspect component details and examples before
  building custom UI. Add missing primitives through the shadcn CLI using
  the existing `components.json` configuration.
- **Lists / tables:** Use Tablewright under
  `components/tablewright/data-table/` with
  `useDataTable` / `useDataTableQuery` (TanStack Table + nuqs URL state).
  Core helpers live in `lib/tablewright/`. Do not build one-off HTML tables
  for content lists.
- **Forms:** Use `components/ui/field.tsx` (and shared `components/forms/*`
  field helpers) with TanStack Form (`@tanstack/react-form`) and server
  actions for submit/mutate. Do not introduce alternate form libraries.
- **Table pagination / server-filtered lists:** Paginate, sort, and filter on
  the server. Client holds page/sort/filter URL state via Tablewright + nuqs
  and requests that page with TanStack Query (`@tanstack/react-query`) from
  versioned API routes under `app/api/` (paths from `ROUTES.API_*` in
  `constants/app.routes.ts`), or via a Server Action as the queryFn (see
  `/test-ui/react-query`). Client calls use axios via `lib/api-client.ts`
  (`apiClient` — `withCredentials: true` for session cookies). Do not use
  raw `fetch` for those same-origin API routes. Do not load the full list
  (server component or otherwise) and slice it in the browser. Client-side
  pagination is only for a small, already-loaded, bounded set that cannot
  grow (not merchants, products, orders, or similar content lists).

## Rules

- Follow the project-local [caveman skill](.agents/skills/caveman/SKILL.md)
  when responding in this repo.
- Keep technical substance exact; keep responses terse.
- Read relevant guides in `node_modules/next/dist/docs/` before changing Next.js APIs, conventions, or file structure.
- Heed Next.js deprecation notices. This project uses Next.js `16.3.1`.
- Keep database, Better Auth, and R2 credentials server-side only.
- Do not reintroduce Firebase.
- Client HTTP to `ROUTES.API_*` / `app/api/**`: use `apiClient` from
  `lib/api-client.ts` (axios). Raw `fetch` is fine only for non-app APIs
  (e.g. R2/presigned uploads).
- Follow existing feature patterns before adding new abstractions.
- Put unit tests under `features/<feature-name>/tests/`. Name files
  `*.test.ts` or `*.test.tsx`. Cover new or changed feature logic
  (utils, actions, hooks, server helpers) in that feature's `tests/`.

## After code changes

After making changes, run `bun run lint` and fix all errors.
Run `bun test` for touched features (or the full suite) and fix failures.

When done writing or changing code, always run both before considering work finished:

1. React Doctor — follow `/Users/kenneth/.claude/skills/react-doctor/SKILL.md`
   (project shortcut: `bun run doctor`; prefer `npx react-doctor@latest --verbose --diff` for changed-file regression checks).
2. Fallow — follow `/Users/kenneth/.claude/skills/fallow/SKILL.md`
   (project shortcut: `bun run fallow`).

Fix issues they report (or regressions) before stopping. Do not skip either step.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
