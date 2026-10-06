# Concepts

[Course index](README.md)

## 1. A mutation's response is a claim about the database

`200 { success: true }` from `DELETE /api/experiments/abc` claims "experiment abc is now archived". If no experiment `abc` exists, that claim is false, and the caller has no way to find out. Typical real causes: a stale link, a typo in an id copied into a script, an id from a different environment's database. Returning 200 hides all of them.

SQL makes this easy to get wrong. `UPDATE experiments SET status = 'archived' WHERE id = 'abc'` is not an error when nothing matches; it succeeds and changes **zero rows**. Unless your code looks at that number, or checks existence some other way, "no such row" and "updated" look identical.

The status codes this route uses:

| Situation | Status | Body |
| --- | --- | --- |
| row found and changed | 200 | the updated experiment (`PATCH`) or `{ success: true }` (`DELETE`) |
| row not found | 404 | `{ error: 'Not found' }` |

A 404 here does not mean the URL is wrong; it means the resource the URL names does not exist. That is exactly what `GET` already returned for a missing id (line 13-15), so the fix makes the three handlers agree.

## 2. Soft delete

`DELETE` here does not delete. It runs `UPDATE ... SET status = 'archived'` (route line 75). Reasons, from this codebase:

- `evaluations` and `log_entries` reference `experiments.id`, and `foreign_keys = ON` (`src/db/index.ts:15`) means a physical delete of an experiment with history would be refused by SQLite.
- An archived experiment keeps its scores and journal, so the insights page can still learn from it.

The trade-off is that "deleted" rows are still there. `GET /api/experiments` has no default status filter (`src/app/api/experiments/route.ts:14-20`), so archived experiments are returned unless the caller asks for a specific status. Whether that is right is a product decision; know that it is a decision.

Also note what "not found" means under soft delete: an archived experiment **is** found. `DELETE` on an already archived experiment returns 200 and writes `archived` again. That is idempotent and harmless, but it is not the same as "the delete did something".

## 3. Check-then-act, and why it is not a guarantee

The fix uses a pattern called **check-then-act**: read the row (check), and only if it exists, write (act). Its weakness is the gap between the two steps. If something removes the row after the check and before the write, the write changes zero rows and the handler still returns 200.

How big is that gap here? Smaller than you might think. `better-sqlite3` is synchronous, and between the check on line 71 and the update on line 75 of `DELETE` there is no `await`, so in a single Node process no other request can run in between. In `PATCH`, however, there **is** an `await` between them: `await request.json()` on line 37. Another request can run during that await. And any second process writing the same `data/lab.db` file (a script, `drizzle-kit studio`) is not stopped by any of this.

The robust alternative is to let the write itself report the outcome. `better-sqlite3`'s `run()` returns `{ changes, lastInsertRowid }`; `changes === 0` means "nothing matched". That is the approach in exercise 7.

## 4. The post-write re-read in `PATCH`

After the update, `PATCH` selects the row again (line 56) and returns 404 if it is gone (lines 57-59). Two purposes:

- The response must show the stored row (with defaults and computed timestamps), not merely echo the request.
- If the row vanished between the write and the read, the old code would have spread `undefined` and returned `{ tags: [] }` with status 200. Now it returns 404.

The second case is rare in practice, but the test suite pins it (`PATCH returns404 if reread disappears after write adapter`).

## 5. Allow-listing request fields

`PATCH` never passes `body` straight to the database. It copies seven known fields into `updates` (lines 40-52). The test `existing PATCH serializes tags, scopes update and returns merged fields` sends `unexpected: 'ignored'` and asserts it is not in the update. Without the allow-list, a caller could overwrite `id` or `createdAt`.

What the allow-list does **not** do is check types or values:

- `status` can be any string; nothing restricts it to `STATUS_OPTIONS`.
- `tags` is stored as `JSON.stringify(body.tags)` only if it is an array (line 46); any other value is stored **as is**. If a caller sends `"tags": "foo"`, the text `foo` is saved, and then `JSON.parse('foo')` on line 62 throws. The handler fails after the write, and every later `GET` of that experiment, and the list endpoint, will throw on the same row. Exercise 3 reproduces this with the test harness.

That is the difference between **allow-listing** (which fields) and **validation** (which values).

## 6. Timestamps derived from status

Lines 48-52: moving to `active` sets `startedAt = now` unless the body supplies `startedAt`; moving to `completed` sets `completedAt` the same way. The detail page never sends those fields, so every transition to `active` overwrites `startedAt`, even if the experiment was started weeks ago and is being reactivated. Whether to preserve the first start time is a domain question; exercise 8 makes you decide.

## 7. What "tested" means for a route

The tests in this repo run the **real route source** but replace everything it imports (`next/server`, `@/db`, `@/db/schema`, `drizzle-orm`) with small hand-written doubles. That proves the handler's branching and what it asks the database to do. It cannot prove anything about SQL, SQLite constraints, the real `NextResponse` or HTTP parsing. Chapter 4 shows exactly where that line falls.
