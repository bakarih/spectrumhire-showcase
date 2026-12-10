# Write status before enqueueing

**Context.** If the message is sent first, the consumer or the browser can look for a job that has no record yet.

**Decision.** Write 'queued', then send. If sending fails, mark the job failed.

**Consequences.** One extra write before responding. A returned job id can always be polled.
