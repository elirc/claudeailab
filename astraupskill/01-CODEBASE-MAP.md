# Codebase map

[Course index](README.md)

## Shape of the app

| Folder | What lives there |
| --- | --- |
| `src/app/**/page.tsx` | Client pages: dashboard (`page.tsx`), experiments list and detail, skills, queue, insights |
| `src/app/api/**/route.ts` | Route handlers: one file per URL, one exported function per HTTP method |
| `src/db/schema.ts` | Drizzle table definitions (the source of truth for columns) |
| `src/db/index.ts` | Opens `data/lab.db` with `better-sqlite3`, turns on WAL and `foreign_keys = ON`, exports `db` |
| `src/db/seed.ts` | Creates tables if missing and inserts sample data |
| `src/components/` | UI pieces (cards, dialogs, radar chart) and `ui/` primitives |
| `tests/` | The route tests and the TypeScript loader they use |

In the App Router, the folder path is the URL. `src/app/api/experiments/[id]/route.ts` serves `/api/experiments/:id`, and `[id]` arrives as `params.id`. In Next 16, `params` is a **Promise**, which is why every handler starts with `const { id } = await params;`.

## The routes

| URL | File | Methods |
| --- | --- | --- |
| `/api/experiments` | `src/app/api/experiments/route.ts` | `GET` (filters: `status`, `tool`, `skill`, `search`), `POST` |
| `/api/experiments/:id` | `src/app/api/experiments/[id]/route.ts` | `GET`, `PATCH`, `DELETE` (archive) |
| `/api/experiments/:id/evaluations` | `.../[id]/evaluations/route.ts` | `GET`, `POST`, `PUT` (upsert by dimension) |
| `/api/experiments/:id/logs` | `.../[id]/logs/route.ts` | `GET`, `POST` |
| `/api/log` | `src/app/api/log/route.ts` | `POST` (webhook: logs to a given or fuzzy-matched active experiment) |
| `/api/skills`, `/api/skills/:id` | `src/app/api/skills/...` | list/create; `PATCH`, `DELETE` |
| `/api/queue`, `/api/queue/:id`, `/api/queue/:id/start` | `src/app/api/queue/...` | list/create; `PATCH`, `DELETE`; `POST` start (turns a queue item into an active experiment) |

## The data

Five tables in [src/db/schema.ts](../src/db/schema.ts). The ones this course touches:

- `experiments` (lines 4-16): text `id` primary key, `title` required, `status` defaulting to `'planned'`, `tags` stored as a **JSON string** in a text column, and Unix-second integers for `startedAt`, `completedAt`, `createdAt`.
- `evaluations` and `log_entries` (lines 18-33): each has `experimentId` with `.references(() => experiments.id)`. Because `src/db/index.ts:15` enables `foreign_keys = ON`, SQLite refuses to delete an experiment that still has evaluations or log entries. That is one practical reason "delete" in this app means "set status to archived".

`STATUS_OPTIONS` in `src/lib/constants.ts:14` lists the four statuses the UI offers: `planned`, `active`, `completed`, `archived`. The database does not enforce them; `status` is a plain text column.

## The route this course centres on

[src/app/api/experiments/[id]/route.ts](../src/app/api/experiments/[id]/route.ts), 77 lines:

| Lines | Handler | What it does |
| --- | --- | --- |
| 6-26 | `GET` | select by id; 404 if missing; then load evaluations and log entries (newest first) and return them with `tags` parsed from JSON |
| 28-64 | `PATCH` | select by id, 404 if missing (33-36); read the body; copy only known fields into `updates` (40-46); set `startedAt`/`completedAt` when the status changes (48-52); `UPDATE` (54); select again (56); 404 if gone (57-59); return the row with parsed tags |
| 66-77 | `DELETE` | select by id, 404 if missing (71-74); `UPDATE ... SET status = 'archived'` (75); return `{ success: true }` |

All Drizzle calls here are **synchronous**: `better-sqlite3` is a synchronous driver, so `.get()`, `.all()` and `.run()` return values, not Promises. The handlers are `async` only because of `await params` and `await request.json()`.

## Who calls this route

The experiment detail page, [src/app/experiments/[id]/page.tsx](../src/app/experiments/[id]/page.tsx):

- `loadExperiment` (line 59) does `GET` and assumes the body is an experiment.
- `updateStatus` (line 84) and `saveDetails` (line 130) send `PATCH`.
- `archiveExperiment` (line 143) sends `DELETE` after a `confirm()`, then navigates to `/experiments`.

None of these check `res.ok`. Each shows a success toast whatever the server answered. Keep that in mind: the server-side fix in this course changes the HTTP contract, but a user of this page will not see the difference yet (exercise 6).

## Reading order

1. The route file, top to bottom (77 lines).
2. [schema.ts](../src/db/schema.ts) lines 4-33.
3. The [pre-fix snapshot](snapshots/src-app-api-experiments-id-route.ts.before), and compare (chapter 3 has the diff).
4. [tests/runtime-experiment-route.test.mjs](../tests/runtime-experiment-route.test.mjs) (55 lines) and its [loader](../tests/helpers/load-typescript.mjs) (56 lines).
5. `src/app/api/queue/[id]/route.ts` and `src/app/api/skills/[id]/route.ts`: read them and look for the bug this course fixed. You will meet them again in exercise 4.

## Check your understanding

1. Why does every handler `await params`?
2. What prevents a physical `DELETE FROM experiments` from succeeding for an experiment with log entries?
3. In `PATCH`, which line first touches the database, and which line first writes?
4. If a client sends `{ "tags": ["a", "b"] }`, what string is stored, and what does the response contain?
