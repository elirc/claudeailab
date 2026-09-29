# Testing and debugging

Run node --experimental-vm-modules --test tests/runtime-experiment-route.test.mjs from the staged project root. The loader executes actual route TypeScript. Stubs supply NextResponse.json, Drizzle eq/desc, schema objects, and a database chain implementing select, where, get, update, set, and run. The test records updates so a 404 branch can be checked for zero writes.

If a missing PATCH test records an update, the existence check is below the mutation or the database double incorrectly reports a row. If DELETE returns 200 for null state, inspect the preflight lookup and status initializer. If the successful archive test fails under deep equality, remember VM modules can create cross-realm objects; compare JSON or primitive fields. If routing fails to load, inspect the explicit aliases rather than rewriting the route.

All 5 Node tests pass in the staged runtime. Limits remain: no Next HTTP server, Drizzle SQLite connection, validation middleware, or concurrent requests execute. The evidence demonstrates service branch behavior and update payloads; a full-stack run would still be valuable.
Source links: [experiment route](../src/app/api/experiments/[id]/route.ts), [schema](../src/db/schema.ts), [runtime regression](../tests/runtime-experiment-route.test.mjs), and [original snapshot](snapshots/src-app-api-experiments-id-route.ts.before).
