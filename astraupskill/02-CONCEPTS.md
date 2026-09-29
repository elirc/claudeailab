# Concepts: not-found mutation semantics

A CRUD mutation must distinguish “the requested row existed and changed” from “no row matched.” Returning 200 after zero updates hides caller errors, stale links, and authorization or scope mistakes. For a soft-delete endpoint, success means the experiment was found and its state became archived; a missing experiment cannot satisfy that postcondition.

PATCH has two useful checks. The preflight lookup prevents parsing or writing a missing target and gives a stable 404. The post-update lookup remains useful because it supplies the response row; if it unexpectedly returns nothing, the route returns 404 rather than serializing undefined. DELETE currently uses only a preflight lookup and ignores affected-row count, so disappearance between lookup and mutation can still return success. These checks do not provide optimistic concurrency: another writer could still change the row between reads unless the database transaction or conditional update is strengthened.

The route’s ID predicate selects a resource; it is not an authorization or ownership check. The runtime test uses explicit stubs and therefore cannot prove database row counts or HTTP middleware. It does prove that missing IDs cause zero recorded updates and that an existing DELETE emits the archived payload.
Source links: [experiment route](../src/app/api/experiments/[id]/route.ts), [schema](../src/db/schema.ts), [runtime regression](../tests/runtime-experiment-route.test.mjs), and [original snapshot](snapshots/src-app-api-experiments-id-route.ts.before).
