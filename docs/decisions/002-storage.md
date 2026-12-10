# Use object storage for status and results

**Context.** We needed a job's status and its result. A key-value store with eventual consistency could tell a user their job did not exist. A database added migrations.

**Decision.** Keep both as small JSON objects in R2, read by job id.

**Consequences.** Every poll is a storage read, which is cheap at this size. One thing to operate, and any stuck job can be inspected by id.
