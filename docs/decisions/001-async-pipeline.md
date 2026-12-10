# Run generation off the request path

**Context.** Generating inline held a request open for the whole run. A dropped connection wasted the model spend and there was nothing to retry.

**Decision.** A producer records the job, enqueues it and returns an id at once. A consumer does the model calls. The browser polls.

**Consequences.** Two more deployables, and polling instead of streaming. In return a disconnect no longer wastes the work, and failures can be retried without the user.
