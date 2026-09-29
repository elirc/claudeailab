# Practice

1. Prediction: What should PATCH return and write when the ID is absent?
2. Prediction: What should DELETE return and write when the ID is absent?
3. State: Why is DELETE an archive transition rather than a physical delete in this schema?
4. Response: Why retain the post-update PATCH check after adding the preflight lookup?
5. Extension: Design a test proving an existing PATCH returns the updated title without changing unrelated fields.

For each answer, cite src/app/api/experiments/[id]/route.ts and the corresponding test branch. The first two exercises require both status and write count. The third requires the status field from src/db/schema.ts. The fourth should mention an unexpected disappearance between mutation and read-back, while also acknowledging that the current code does not claim concurrency safety. The extension should use the real route and a database double, not a recreated function. Run the exact Node command after modifying any fixture.
Source links: [experiment route](../src/app/api/experiments/[id]/route.ts), [schema](../src/db/schema.ts), [runtime regression](../tests/runtime-experiment-route.test.mjs), and [original snapshot](snapshots/src-app-api-experiments-id-route.ts.before).
