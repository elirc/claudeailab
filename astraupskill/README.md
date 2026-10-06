# claudeailab: honest not-found semantics in a Next.js route

This repository is **AI Coding Lab**, a Next.js 16 app for running and scoring experiments with AI coding tools (see the root [README](../README.md) for the product). Data lives in SQLite through Drizzle ORM and `better-sqlite3`. This course uses one small, real fix as its worked example: `PATCH` and `DELETE` on `/api/experiments/[id]` used to report success for an ID that did not exist, and now return 404.

From that one fix you will learn to read a Next.js App Router route handler, reason about what a mutation's response promises, test a route without starting a server, and then find and fix the same bug in two other routes that still have it.

## What you will be able to do

- Explain the before/after of the fix from the actual diff.
- Run the dependency-free route tests and explain how the test loader and the database double work.
- Write a new route test with that harness, including a failing-first test for a real bug.
- Spot the same "200 for a missing row" pattern elsewhere in the codebase and fix it.
- Name what these tests cannot prove (real SQLite, real `NextResponse`, concurrency).

## Prerequisites

JavaScript `async`/`await`, HTTP methods and status codes, basic SQL (`SELECT`, `UPDATE ... WHERE`). TypeScript reading knowledge is enough; you do not need prior Next.js or Drizzle experience.

## Setup

The route tests need **no `npm install`**. They need Node 22.13 or newer, because the loader uses `stripTypeScriptTypes` from `node:module`:

```powershell
node --version
node --experimental-vm-modules --test tests/runtime-experiment-route.test.mjs
```

Expect `# pass 5`. There is no `test` script in `package.json`; this command is the test command.

To run the app itself:

```powershell
npm install
npm run db:push     # create tables in data/lab.db from src/db/schema.ts
npm run db:seed     # sample experiments, skills and queue items
npm run dev         # http://localhost:3000
```

Run `db:push` before `db:seed` on a fresh checkout. The seed script checks `skill_nodes` for existing rows (`src/db/seed.ts:23`) before its own `CREATE TABLE IF NOT EXISTS` block (line 32), so on a brand-new database file that first query has no table to read. (This ordering was read from the source, not executed here; the root README's install steps skip `db:push`.)

## Reading order

1. [Codebase map](01-CODEBASE-MAP.md): the app's routes, tables and the one route this course centres on.
2. [Concepts](02-CONCEPTS.md): what a mutation response promises, soft delete, check-then-act.
3. [Worked change](03-WORKED-CHANGE.md): the diff, line by line.
4. [Testing and debugging](04-TESTING-AND-DEBUGGING.md): how the VM loader and the database double work.
5. [Practice](05-PRACTICE.md): eight exercises, easy to hard.
6. [Solutions and review](06-SOLUTIONS-AND-REVIEW.md): reference answers and reviewer flags.
7. [Trace lab](07-TRACE-LAB.md): step through each branch with a prediction table.
8. [Verification](VERIFICATION.md): what was actually run.

Key files: [experiment route](../src/app/api/experiments/[id]/route.ts), [schema](../src/db/schema.ts), [route tests](../tests/runtime-experiment-route.test.mjs), [test loader](../tests/helpers/load-typescript.mjs), [pre-fix snapshot](snapshots/src-app-api-experiments-id-route.ts.before).
