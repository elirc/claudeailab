# Codebase map

The dynamic route src/app/api/experiments/[id]/route.ts owns GET, PATCH, and DELETE. It imports db from src/db, experiments/evaluations/logEntries from src/db/schema, and eq/desc from drizzle-orm. PATCH reads params, now verifies the experiment exists, parses JSON, builds a partial updates object, performs an update by ID, and serializes the resulting row. DELETE verifies existence, then soft-deletes by setting status archived.

The schema defines experiments with a text primary key, status, optional outcome and tags, and timestamps. Archive is therefore a state transition rather than a physical delete. The old routes had an inconsistent not-found contract: GET returned 404, while PATCH and DELETE reported success for an absent ID. The patch makes all three lookup-based operations align.

The runtime fixture is a direct source test, not a copied route model. Its database double recognizes the eq predicate’s ID and records update calls. The source snapshot at snapshots/src-app-api-experiments-id-route.ts.before preserves the original behavior for comparison. A reviewer should trace the existing-row read before reading the response serializer.
Source links: [experiment route](../src/app/api/experiments/[id]/route.ts), [schema](../src/db/schema.ts), [runtime regression](../tests/runtime-experiment-route.test.mjs), and [original snapshot](snapshots/src-app-api-experiments-id-route.ts.before).
