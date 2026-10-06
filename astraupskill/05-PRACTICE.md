# Practice

[Course index](README.md) · [Solutions](06-SOLUTIONS-AND-REVIEW.md)

All exercises run with `node --experimental-vm-modules --test <file>` and no install, except exercise 6, which needs the app running. Put new tests in `tests/` next to the existing file, and reuse its `harness` (copy it, or export it). Every **Check** was confirmed against the code in this repository.

## Exercise 1: break it on purpose (easy)

**Goal:** prove to yourself that the tests detect the bug they claim to.

In `src/app/api/experiments/[id]/route.ts`, move the `DELETE` existence check (lines 71-74) below the `db.update(...)` call. Run the tests. Restore the file.

**Check:** exactly one test fails, `missing DELETE returns 404 without update`, on the `updates.length` assertion (`1 !== 0`), not on the status. That is the "zero writes" assertion doing its job: status alone would still be 404.

## Exercise 2: PATCH changes only what you sent (easy)

**Goal:** write a test that an existing experiment's `PATCH { title: 'New' }` returns the new title and does not touch other fields.

**Hints:** seed the harness with `{ id: 'exp-1', title: 'Old', hypothesis: 'H', status: 'planned', tags: '["a"]' }`. Assert on `h.state.updates[0]` (what was written) as well as `response.body` (what was returned).

**Check:** passes today. `h.state.updates[0]` is exactly `{ title: 'New' }` (compare with `JSON.stringify`); `response.body.hypothesis` is `'H'`; `Array.from(response.body.tags)` is `['a']`.

## Exercise 3: a write that breaks every later read (medium)

**Goal:** reproduce the `tags` problem from chapter 2, section 5, then fix it.

1. Write a characterization test: `PATCH` an existing experiment with `{ tags: 'foo' }`. Assert that the handler **rejects** (`await assert.rejects(...)`) and that `h.state.row.tags` is now `'foo'`: the bad value was written before the crash.
2. Fix `PATCH` so that a non-array, non-undefined `tags` returns **400** `{ error: 'tags must be an array of strings' }` before any write.
3. Update your test to the new contract.

**Check (today):** step 1's test passes: the promise rejects (a `SyntaxError` from `JSON.parse`) and the stored tags are `'foo'`. **Check (after the fix):** status 400, `h.state.updates.length === 0`, and the five original tests still pass.

## Exercise 4: the same bug, two more times (medium)

**Goal:** `src/app/api/queue/[id]/route.ts` and `src/app/api/skills/[id]/route.ts` still have the pre-fix behaviour. Fix both, test-first.

**Hints:**
- Extend the harness double with `delete: () => ({ where: () => ({ run: () => { state.deletes++ } }) })` and stubs for `experimentQueue: { id: 'id' }` and `skillNodes: { id: 'id' }` in `'@/db/schema'`.
- Write the four failing tests first: missing-id `PATCH` and `DELETE` for each route, each asserting 404 and no write.
- Apply the same guard shape as the experiment route.

**Check (today):** for a missing id, both `PATCH` handlers return status **200** with whatever the double's `get()` returns for no row as the body (`null` with the existing harness; real Drizzle returns `undefined`) and record **one** update; both `DELETE` handlers return **200** `{ success: true }` and record one delete. Your four new tests fail. **Check (after the fix):** all four return 404 with zero updates and zero deletes; nothing else changed.

## Exercise 5: decide what archive-of-archived means (medium, design + test)

**Goal:** `DELETE` on an already archived experiment returns 200 and writes `status: 'archived'` again. Decide whether that is right and pin your decision.

Options: keep it idempotent (200, but skip the redundant write), or return 409 `{ error: 'Already archived' }`. Write two sentences on which callers each option helps.

**Check:** a test seeded with `{ id: 'exp-1', status: 'archived' }` asserts your chosen status and the number of recorded updates. Today it records status 200 and one update.

## Exercise 6: make the page tell the truth (medium-hard, needs the app)

**Goal:** the server now returns 404, but [the detail page](../src/app/experiments/[id]/page.tsx) never checks `res.ok`: `updateStatus`, `saveDetails` and `archiveExperiment` (lines 84, 130, 143) always toast success, and `loadExperiment` (line 59) treats any JSON body as an experiment.

1. With `npm run dev` running, open `http://localhost:3000/experiments/does-not-exist` and note what renders and what the browser console shows.
2. Make `loadExperiment` handle a non-OK response with a visible "Experiment not found" state.
3. Make the three mutations show `toast.error(...)` when `!res.ok`.

**Check:** step 1 is your before-state. After the change, the same URL shows your not-found state with no `TypeError` in the console. To exercise a failing mutation, delete the experiment's row with `npx drizzle-kit studio` (or `sqlite3 data/lab.db`) while its page is open, then change its status: you get an error toast, not "Status changed".

## Exercise 7: let the write report the outcome (hard)

**Goal:** replace check-then-act in `DELETE` with a single conditional write whose result decides the response.

**Hints:**
- With `better-sqlite3`, Drizzle's `.run()` returns the driver's result, which has a `changes` count.
- `const result = db.update(experiments).set({ status: 'archived' }).where(eq(experiments.id, id)).run(); if (result.changes === 0) return 404`.
- Make the harness's `run()` return `{ changes: state.row ? 1 : 0 }`.
- Confirm the `changes` property against the installed `better-sqlite3` types (`node_modules/@types/better-sqlite3`) once you have run `npm install`.

**Check:** with the updated double, `existing DELETE archives the experiment` passes unchanged. `missing DELETE returns 404 without update` still gets 404 but now fails on `updates.length` (`1 !== 0`): the write is attempted, matches nothing, and the 404 comes from `changes`. Update that test's expectation, rename it, and write down why "zero writes" became "zero rows changed". The `PATCH` tests are unaffected.

## Exercise 8: keep the first start time (hard, domain decision)

**Goal:** reactivating an experiment overwrites `startedAt` (route line 50) because the page never sends `startedAt`. Decide the rule, then implement it.

**Hints:** the handler already has `existing` from the guard. `if (body.status === 'active' && !body.startedAt && !existing.startedAt) updates.startedAt = now`. Consider whether `completedAt` should be cleared when an experiment goes from `completed` back to `active`.

**Check:** a test seeded with `{ id: 'exp-1', status: 'completed', startedAt: 100, tags: '[]' }` and `PATCH { status: 'active' }` records an update without a `startedAt` key (`Object.hasOwn(h.state.updates[0], 'startedAt') === false`). Today that key is present with the current time.

## Self-review before you call an exercise done

- Did the new test fail before your change and pass after it?
- Does it assert writes, not only status?
- Did you stub only what the route imports, without editing the route to make the test easier?
- Did the original five tests stay green?
