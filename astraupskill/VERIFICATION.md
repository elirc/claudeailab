# Verification

[Course index](README.md)

## Original delivery (September 22, 2026)

The fix was verified in a staging copy of this project with:

```powershell
node --experimental-vm-modules --test tests/runtime-experiment-route.test.mjs
```

Result recorded in [evidence/results.json](evidence/results.json): 5 tests executed, all passed, exit code 0. That file also lists the run's limits: the harness uses explicit Next/Drizzle/database doubles (no live server or SQLite), makes no concurrency or middleware claim, and `DELETE` uses a pre-read without inspecting the affected-row count. The JSON references a TAP log, `crud-b08-astra-runtime.log`, and a staging directory on the original machine; neither is included in this repository.

## Course refinement (October 6, 2026)

The course chapters were rewritten against the code at this commit. No source or test files were changed.

- **Re-run:** the command above, from the repository root, on Node 22.16.0 with no `npm install`: `# tests 5`, `# pass 5`, `# fail 0`.
- **Paths:** every file linked or cited in the course exists in the repository (scripted check). Line numbers cited for the route, schema, `src/db/index.ts`, `src/db/seed.ts`, the detail page and the test files were checked against the current files.
- **Exercise checks** were confirmed by running throwaway tests with the same loader against a scratch copy of `src/` and `tests/` (never the repository itself):
  - exercise 1: moving the `DELETE` guard below the write fails only `missing DELETE returns 404 without update`, with `actual: 1, expected: 0`;
  - exercises 2, 5 and 8 "today" behaviour, and exercise 3's characterization (rejects with `SyntaxError`, stored tags `'foo'`);
  - exercise 3's reference fix: 400 with zero updates, and the original five tests still pass;
  - exercise 4 "today": `queue/[id]` and `skills/[id]` return 200 for a missing id on `PATCH` and `DELETE` and perform the write;
  - exercise 7: replacing the pre-read with a `changes` check (and a double whose `run()` returns `{ changes }`) leaves the archive test green and fails the missing-id test only on its update count.
- **Not run:** the Next.js app, real SQLite, `npm run db:seed`, and exercise 6 (all need `npm install`). Statements about them (the seed-order issue in the README, the 500 responses for scenario E and for evaluation/log inserts against a missing experiment) are from reading the source.

## Limits

These tests exercise the real route source with stubbed dependencies. They do not run Next.js, Drizzle's SQL generation, SQLite, HTTP parsing or concurrent requests. Exercises are learner work and are not implemented in the repository.
