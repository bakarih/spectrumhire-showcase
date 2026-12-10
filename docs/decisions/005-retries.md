# Acknowledge each message, bound the retries

**Context.** Acknowledging a whole batch lets one bad job lose or repeat its neighbours. Retrying at once worsens rate limits.

**Decision.** Acknowledge or retry each message on its own, waiting 10 then 30 seconds. After the third attempt, record the job as failed.

**Consequences.** A job takes longer to be reported as failed. No tight retry loops, and no job left running forever.
