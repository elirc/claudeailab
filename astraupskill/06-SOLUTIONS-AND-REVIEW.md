# Solutions and review

[Course index](README.md) · [Practice](05-PRACTICE.md)

Reference answers. Attempt each exercise first. None of these changes is applied to the repository.

## Exercise 1

Moving the guard below the write leaves the status at 404 (the re-read still finds nothing) but records one update. Only the `updates.length` assertion catches it. Lesson: for a mutation, assert the side effect, not just the response.

## Exercise 2

```js
test('PATCH writes only the fields sent', async () => {
  const h = harness({ id: 'exp-1', title: 'Old', hypothesis: 'H', status: 'planned', tags: '["a"]' });
  const { PATCH } = await loadTypeScript('src/app/api/experiments/[id]/route.ts', { root, stubs: h.stubs });
  const response = await PATCH({ json: async () => ({ title: 'New' }) }, { params: Promise.resolve({ id: 'exp-1' }) });
  assert.equal(response.status, 200);
  assert.equal(JSON.stringify(h.state.updates[0]), JSON.stringify({ title: 'New' }));
  assert.equal(response.body.title, 'New');
  assert.equal(response.body.hypothesis, 'H');
  assert.deepEqual(Array.from(response.body.tags), ['a']);
});
```

## Exercise 3

Characterization test (passes today):

```js
test('non-array tags are written, then crash the response', async () => {
  const h = harness({ id: 'exp-1', tags: '[]' });
  const { PATCH } = await loadTypeScript('src/app/api/experiments/[id]/route.ts', { root, stubs: h.stubs });
  await assert.rejects(
    PATCH({ json: async () => ({ tags: 'foo' }) }, { params: Promise.resolve({ id: 'exp-1' }) }),
    (error) => error.name === 'SyntaxError',
  );
  assert.equal(h.state.row.tags, 'foo');
});
```

The fix, placed after `request.json()` and before any write:

```ts
if (body.tags !== undefined &&
    !(Array.isArray(body.tags) && body.tags.every((t: unknown) => typeof t === 'string'))) {
  return NextResponse.json({ error: 'tags must be an array of strings' }, { status: 400 });
}
// and line 46 becomes:
if (body.tags !== undefined) updates.tags = JSON.stringify(body.tags);
```

Review points: validation happens before the write; the error names the field; `POST /api/experiments` (`src/app/api/experiments/route.ts:43`) has the same pass-through for non-array tags and deserves the same rule. A reviewer would also ask what to do about rows that are already corrupted: a defensive `safeParseTags` on read is a reasonable follow-up, but it should not replace input validation.

## Exercise 4

Extended harness pieces:

```js
delete: () => ({ where: () => ({ run: () => { state.deletes++; } }) }),
// in stubs['@/db/schema']:
experimentQueue: { id: 'id' }, skillNodes: { id: 'id' },
```

Guard for each handler, matching the experiment route:

```ts
const existing = db.select().from(experimentQueue).where(eq(experimentQueue.id, id)).get();
if (!existing) {
  return NextResponse.json({ error: 'Not found' }, { status: 404 });
}
```

Review points: the same `{ error: 'Not found' }` shape as the experiment route; tests assert zero updates and zero deletes. For skills, also consider what happens to experiments whose `skill` column holds the deleted skill's *name* (the column is free text, not a reference), and to queue items whose `skillNodeId` points at it. Out of scope for this exercise; worth a sentence in the PR.

## Exercise 5

Both answers are defensible.

- **Idempotent 200, no redundant write**: best for scripts and retries ("make sure it is archived"). Change: `if (existing.status === 'archived') return NextResponse.json({ success: true });` before the update.
- **409 Already archived**: best when the UI should tell a user that someone else already did it.

What a reviewer rejects is an undocumented choice. Name the callers you optimised for.

## Exercise 6

```tsx
const res = await fetch(`/api/experiments/${id}`);
if (!res.ok) {
  setExperiment(null);
  setNotFound(true);   // new state, rendered as "Experiment not found" with a link back
  return;
}
```

For mutations: `if (!res.ok) { toast.error('Could not update: experiment not found'); return; }` before the success toast. A good solution also stops `archiveExperiment` from navigating away when the request failed.

## Exercise 7

```ts
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = db.update(experiments).set({ status: 'archived' }).where(eq(experiments.id, id)).run();
  if (result.changes === 0) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
```

One statement, so there is no gap between check and act: SQLite decides inside one `UPDATE`. The same idea does not transfer directly to `PATCH`, because `PATCH` must also return the row; there you would keep the re-read, or use `.returning().get()` (supported by Drizzle on SQLite) to update and read in one statement. Check the Drizzle documentation for your installed version before relying on it.

## Exercise 8

```ts
if (body.status === 'active' && !body.startedAt && !existing.startedAt) updates.startedAt = now;
```

and, if you decide reactivation means "not completed any more": `if (body.status === 'active') updates.completedAt = null;`. Whatever you choose, state the rule in the PR: the insights page places completed experiments on a timeline by `completedAt` (`src/app/insights/page.tsx:94-95`), so clearing or overwriting it changes what that page shows.

## Reviewer flags in the current code

Verified by reading the source and, where marked, by running the test harness.

1. **Same bug in two more routes** (harness-verified). `queue/[id]` and `skills/[id]` return 200 for a missing id on both `PATCH` and `DELETE`.
2. **Unvalidated `tags` corrupts the row** (harness-verified). `PATCH { tags: "foo" }` writes `foo`, then throws on `JSON.parse`; later `GET`s of that experiment and of the list (`experiments/route.ts:26`) throw too.
3. **Queue start is two writes with no transaction.** `queue/[id]/start/route.ts:39-40` inserts the experiment, then deletes the queue item. If the delete failed, the item would stay in the queue and could be started twice. `db.transaction(...)` around both would fix it.
4. **Writes to a missing parent surface as 500s.** `POST /api/experiments/:id/evaluations` and `.../logs` insert with `experimentId: id` without checking the experiment. With `foreign_keys = ON`, SQLite rejects the insert, and the unhandled error becomes a 500 instead of a 404.
5. **The client ignores status codes.** See exercise 6.
6. **N+1 requests on the dashboard and insights pages.** `src/app/page.tsx:84-89` fetches `/api/experiments/:id` once per recent experiment to collect logs; `src/app/insights/page.tsx:42` does the same per completed experiment. Fine at seed scale; a single endpoint returning recent logs would replace up to ten requests.
7. **No status validation.** `PATCH { status: "banana" }` is stored; nothing checks it against `STATUS_OPTIONS`.

## Review rubric for your own change

- The failing test existed before the fix and asserts writes, not just status.
- The error shape matches the existing `{ error: 'Not found' }` contract.
- Unrelated behaviour (soft delete, timestamps, other routes) is unchanged unless the exercise asked for it.
- The PR names what the tests cannot prove (real SQLite, concurrency, the page).
