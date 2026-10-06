# Trace lab

[Course index](README.md)

For each scenario, fill in the prediction columns **before** running anything, then confirm with a test (using the harness from chapter 4) or, where marked, with the running app.

## Scenario A: `DELETE` a missing id

| Step | Line | Prediction: what happens | Writes so far |
| --- | --- | --- | --- |
| read `id` from `params` | 70 | | |
| select by id | 71 | | |
| guard | 72-74 | | |
| update | 75 | | |
| response | | | |

Answer: the select returns no row, the guard returns 404 `{ error: 'Not found' }`, line 75 is never reached, zero writes. Confirmed by `missing DELETE returns 404 without update`.

## Scenario B: `DELETE` an active experiment

Answer to check against: select returns the row, guard passes, one update `{ status: 'archived' }` scoped to that id, response 200 `{ success: true }`. Confirmed by `existing DELETE archives the experiment`. Now predict scenario B again with the row's status already `'archived'`, then confirm with your exercise 5 test (today: 200, one update).

## Scenario C: `PATCH` an existing experiment with `{ "status": "completed", "tags": ["crud"] }`

| Step | Line | Prediction |
| --- | --- | --- |
| guard select | 33-36 | |
| parse body | 37 | |
| build `updates` | 40-46 | which keys? what is `tags`? |
| status timestamps | 48-52 | which timestamp is set? |
| update | 54 | |
| re-read | 56 | |
| response | 60-63 | what type is `tags` in the body? |

Answer: `updates` is `{ tags: '["crud"]', status: 'completed', completedAt: <now> }`; the response has `tags` as an array again. Confirmed (with an extra `title`) by `existing PATCH serializes tags, scopes update and returns merged fields`.

## Scenario D: the row disappears after the write

Set `h.state.removeAfterWrite = true` in the harness. Predict status and update count. Answer: one update, then 404 from lines 57-59. Confirmed by `PATCH returns404 if reread disappears after write adapter`. Then predict what the **pre-fix** code (the [snapshot](snapshots/src-app-api-experiments-id-route.ts.before)) would have returned: 200 with body `{ tags: [] }`.

## Scenario E: a bad `tags` value

`PATCH { "tags": "foo" }` on an existing experiment. Predict where it fails and whether anything was written. Answer: the update on line 54 writes `foo`; `JSON.parse('foo')` on line 62 throws a `SyntaxError`; the handler rejects. Confirm with your exercise 3 test. In the running app, Next turns the thrown error into a 500, and from then on `GET /api/experiments` fails too, because the list handler parses every row's tags.

## Scenario F: the same request against a sibling route (running app or harness)

`DELETE /api/queue/does-not-exist`. Predict status and body before reading `src/app/api/queue/[id]/route.ts`. Answer: 200 `{ success: true }`, because that route has no guard. This is the starting point for exercise 4.

## Wrap-up

Close this file and explain, using only the route source and one test: why `UPDATE` with no match is not an error, what each of the three guards protects, which assertion proves "no write", and one case none of the guards handle.
