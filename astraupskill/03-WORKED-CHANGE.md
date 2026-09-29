# Worked change

Before PATCH called db.update(...).where(eq(experiments.id, id)) immediately. It selected afterward but always returned a JSON object, even when updated was undefined. Before DELETE performed the archived update and returned success without checking whether a row existed.

After PATCH first selects the requested ID and returns NextResponse.json({ error: 'Not found' }, { status: 404 }) when absent. It then performs the existing partial update and retains a defensive post-update check. After DELETE performs the same existence read, refuses missing IDs, and only then updates status to archived.

The runtime cases use an existing null row and assert status 404 plus zero updates for each missing operation. The success case starts with an active experiment, invokes DELETE, and checks one archived update. This preserves soft-delete behavior while fixing the response contract. The exact original route is snapshots/src-app-api-experiments-id-route.ts.before. The patch intentionally does not add a transaction or alter GET, evaluations, tags, or status transition timestamps.
Source links: [experiment route](../src/app/api/experiments/[id]/route.ts), [schema](../src/db/schema.ts), [runtime regression](../tests/runtime-experiment-route.test.mjs), and [original snapshot](snapshots/src-app-api-experiments-id-route.ts.before).
