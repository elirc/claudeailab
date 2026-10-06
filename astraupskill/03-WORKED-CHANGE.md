# Worked change: 404 for a missing experiment

[Course index](README.md)

## The diff

Compare the [snapshot](snapshots/src-app-api-experiments-id-route.ts.before) with the current route:

```powershell
git diff --no-index astraupskill/snapshots/src-app-api-experiments-id-route.ts.before "src/app/api/experiments/[id]/route.ts"
```

Three additions, nothing removed:

```diff
 export async function PATCH(request, { params }) {
   const { id } = await params;
+  const existing = db.select().from(experiments).where(eq(experiments.id, id)).get();
+  if (!existing) {
+    return NextResponse.json({ error: 'Not found' }, { status: 404 });
+  }
   const body = await request.json();
   ...
   db.update(experiments).set(updates).where(eq(experiments.id, id)).run();

   const updated = db.select().from(experiments).where(eq(experiments.id, id)).get();
+  if (!updated) {
+    return NextResponse.json({ error: 'Not found' }, { status: 404 });
+  }
   return NextResponse.json({
     ...updated,
     tags: updated?.tags ? JSON.parse(updated.tags) : [],
   });
 }

 export async function DELETE(request, { params }) {
   const { id } = await params;
+  const existing = db.select().from(experiments).where(eq(experiments.id, id)).get();
+  if (!existing) {
+    return NextResponse.json({ error: 'Not found' }, { status: 404 });
+  }
   db.update(experiments).set({ status: 'archived' }).where(eq(experiments.id, id)).run();
   return NextResponse.json({ success: true });
 }
```

(Types elided in the excerpt; the real lines are 33-36, 57-59 and 71-74 of the current file.)

## Before: what a client saw

For an id that does not exist:

- `PATCH` with `{ "title": "x" }`: ran an `UPDATE` that matched nothing, re-read `undefined`, and returned **200** with body `{ "tags": [] }` (spreading `undefined` adds nothing).
- `DELETE`: ran an `UPDATE` that matched nothing and returned **200** `{ "success": true }`.

`GET` on the same id already returned 404, so the three handlers on the same URL disagreed about whether the resource existed.

## After: what a client sees

| Request | Status | Body | Writes |
| --- | --- | --- | --- |
| `PATCH` missing id | 404 | `{ "error": "Not found" }` | none; returns before even reading the body |
| `DELETE` missing id | 404 | `{ "error": "Not found" }` | none |
| `PATCH` existing id | 200 | the re-read row with `tags` parsed | one `UPDATE` |
| `DELETE` existing id | 200 | `{ "success": true }` | one `UPDATE` setting `status = 'archived'` |
| `PATCH` existing id, row gone after the write | 404 | `{ "error": "Not found" }` | one `UPDATE` (already done) |

## Design choices worth noticing

1. **The existence check comes before `request.json()`.** For a missing id, the handler never parses the body. A bad body on a missing resource reports "not found", not a JSON error. That is a reasonable order: the URL is checked before the payload.
2. **The fix reuses the exact response shape `GET` uses** (`{ error: 'Not found' }`, 404), so callers can handle all three handlers the same way.
3. **The `updated?.tags` optional chain on line 62 is now redundant**: after the guard on line 57, `updated` cannot be falsy. Harmless, but a reviewer might ask for it to be removed so the code does not suggest a case that cannot happen.
4. **What was deliberately not changed:** no transaction, no use of the update's row count, no body validation, no change to `GET`, to the timestamp rules, or to the other routes that share the same bug (`queue/[id]`, `skills/[id]`). Keeping the fix to one file made it easy to review; the other routes are left for you (exercise 4).

## The tests that pin it

[tests/runtime-experiment-route.test.mjs](../tests/runtime-experiment-route.test.mjs) has five tests:

| Line | Test | Proves |
| --- | --- | --- |
| 24 | `missing PATCH returns 404 without update` | 404 and zero recorded updates |
| 32 | `missing DELETE returns 404 without update` | 404 and zero recorded updates |
| 40 | `existing DELETE archives the experiment` | 200 and exactly one update, `{ status: 'archived' }` |
| 48 | `existing PATCH serializes tags, scopes update and returns merged fields` | tags stored as `'["crud"]'`, unknown field dropped, `completedAt` set to an integer, update scoped to `exp-1`, response title is `New` |
| 53 | `PATCH returns404 if reread disappears after write adapter` | the post-write guard: one update, then 404 |

"Zero recorded updates" is the important assertion. A test that only checked the status code would pass even if the handler wrote first and then returned 404.

## Explain it back

In five minutes: the old behaviour for a missing id, why `UPDATE` did not fail, the three guards, the one assertion that matters most, and one thing the fix does not protect against (pick: the `await request.json()` gap, a second process, or invalid `tags`).
