# Testing and debugging

[Course index](README.md)

## Run

```powershell
node --experimental-vm-modules --test tests/runtime-experiment-route.test.mjs
```

From the repository root, no install needed, Node 22.13+. Expect `# tests 5`, `# pass 5`. You will see an `ExperimentalWarning` about VM modules; that is expected. `--test-name-pattern "missing"` runs a subset.

## How the loader works

[tests/helpers/load-typescript.mjs](../tests/helpers/load-typescript.mjs) lets a test import a `.ts` route file without TypeScript, Next.js or Drizzle installed:

1. It reads the real source file and removes the type annotations with `stripTypeScriptTypes` from `node:module` (line 38). Nothing else in the code is changed.
2. It compiles the result as an ES module inside a fresh `vm` context (lines 10, 39).
3. When that module imports something, the `linker` (lines 44-50) decides what it gets:
   - a name in the test's `stubs` object (for example `'next/server'`) gets the stub;
   - `node:crypto`, `node:util`, `node:buffer` get the real built-in;
   - `@/...` and relative imports load more real source from `src/`;
   - anything else throws `Unstubbed external dependency`. This is deliberate: a test must say explicitly what every dependency does.

So the route under test is the real file, and every boundary it touches is a test double you can read in 15 lines.

## How the database double works

The `harness(initial)` function in the test file (lines 9-22) fakes just enough of Drizzle's fluent API:

```js
select: () => ({ from: () => ({ where: (predicate) => ({
  get: () => state.row && state.row.id === predicate.id ? state.row : null, all: () => [] }) }) }),
update: () => ({ set: (data) => ({ where: predicate => ({ run: () => {
  state.predicates.push(predicate); state.updates.push(data); /* merge into state.row */ } }) }) }),
```

- There is one row (`state.row`) or none (`null`).
- The `eq` stub returns `{ column, id }`, so `get()` "matches" when the predicate's `id` equals the row's id. It ignores the column and the table, which is fine for these handlers because they only ever filter by id.
- Every `update().set(data).where(p).run()` is recorded in `state.updates` and `state.predicates`. That is what makes "zero writes" assertable.
- `removeAfterWrite` simulates the row disappearing right after a write.
- The `NextResponse.json` stub returns `{ body, status }`, a plain object, so tests read `response.status` directly.

There is no `delete()` and no `insert()` on this double. To test `queue/[id]` or `skills/[id]` (which call `db.delete`) you will extend it; exercise 4 shows how.

## What these tests prove, and what they cannot

They prove: which branch runs for a given row state; whether a write was attempted; which fields are in the write; that the write is scoped to the right id; the response status and body shape produced by the handler.

They cannot prove:

- that the SQL Drizzle generates is correct, or how SQLite behaves (constraints, foreign keys, row counts);
- what the real `NextResponse.json` does with unusual values (for example `undefined`);
- anything about concurrent requests;
- anything about the pages that call the route.

For those you need the app running (`npm run dev`) and real requests. A quick manual check of the fix:

```powershell
curl.exe -i -X DELETE http://localhost:3000/api/experiments/does-not-exist
curl.exe -i -X PATCH http://localhost:3000/api/experiments/does-not-exist -H "Content-Type: application/json" -d "{\"title\":\"x\"}"
```

Both should return `HTTP/1.1 404`.

## Debugging tips specific to this harness

- **A missing-id test records an update.** The guard is below the write, or the double's `get()` matched. Print `h.state.updates` and `h.state.predicates`.
- **`deepEqual` fails on objects that look identical.** Objects created inside the VM context come from a different realm (different `Object.prototype`). The existing tests compare with `JSON.stringify(...)` or `Array.from(...)` for this reason (lines 45 and 51). Do the same.
- **`Unstubbed external dependency: xyz`.** The route imports something your stubs do not cover. Add a stub; do not edit the route to suit the test.
- **`Cannot resolve test source`.** The path you passed to `loadTypeScript` is relative to `root` (the repo root). Square brackets in `[id]` are literal folder names, not globs.
- **`stripTypeScriptTypes is not a function` or an import error from `node:module`.** Your Node is older than 22.13.
