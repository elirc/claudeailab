# Verification

Executed command: node --experimental-vm-modules --test tests/runtime-experiment-route.test.mjs

Result: 5/5 tests passed. Missing PATCH returns 404 with zero update calls. Missing DELETE returns 404 with zero update calls. Existing DELETE returns 200 and records status archived. TAP output is stored at evidence/crud-b08-astra-runtime.log.

The test executes src/app/api/experiments/[id]/route.ts through the project-local loader. Explicit NextResponse, Drizzle, schema, and database doubles isolate route semantics; they do not run a Next server, real Drizzle SQLite connection, HTTP parser, or concurrent requests. Original source is snapshots/src-app-api-experiments-id-route.ts.before. The spec records the changed route, test, helper, snapshot, and evidence while omitting the nine appended teaching chapters. Reviewers should rerun from the staged root so the relative helper and source paths match delivery.
Source links: [experiment route](../src/app/api/experiments/[id]/route.ts), [schema](../src/db/schema.ts), [runtime regression](../tests/runtime-experiment-route.test.mjs), and [original snapshot](snapshots/src-app-api-experiments-id-route.ts.before).
This evidence is suitable for branch review; a separate integration run can validate framework response serialization.

Two added cases verify a successful PATCH, tag serialization, ignored unexpected input, ID predicate, completion timestamp, and a missing post-write reread. DELETE concurrent disappearance is not resolved by the pre-read. These remain route-function assertions with framework and database adapters.

## Astra execution evidence

The captured focused production-source suite executed 5 tests: all passed, zero failed and zero skipped. Read the [captured output](evidence/crud-b08-astra-runtime.log) and [exact command and limits](evidence/results.json). Earlier check records remain preserved in the workspace.
