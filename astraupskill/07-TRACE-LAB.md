# Trace lab

Trace DELETE for an absent ID.

| phase | observation | result | write |
| lookup | select by experiment ID | null | none |
| guard | existing is falsy | 404 JSON | none |
| update | not reached | absent | zero |
| response | error payload | status 404 | zero |

Trace DELETE for an active row: lookup returns the row, guard passes, update sets status archived, and the route returns success. Trace PATCH similarly, but include body parsing and a second select for the response. The missing PATCH trace stops before the update.

Lab exercise: change the database double so the first select returns a row and the second returns null. Predict the PATCH response and update count. Then restore the fixture and compare the TAP output at evidence/crud-b08-astra-runtime.log. The links to route and runtime test are the authoritative paths; do not infer behavior from the UI pages.
Source links: [experiment route](../src/app/api/experiments/[id]/route.ts), [schema](../src/db/schema.ts), [runtime regression](../tests/runtime-experiment-route.test.mjs), and [original snapshot](snapshots/src-app-api-experiments-id-route.ts.before).
