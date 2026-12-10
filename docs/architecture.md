# Architecture: rubric generation

A rubric takes several model calls and tens of seconds. Holding a web request open for that wastes the spend if the browser disconnects, and leaves nothing to retry. So the web app hands the job to a queue.

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as Web app
  participant P as Producer Worker
  participant Q as Queue
  participant C as Consumer Worker
  participant R as R2 storage
  participant M as Model API
  B->>W: submit job description
  W->>P: create job
  P->>R: status = queued
  P->>Q: enqueue
  P-->>B: job id (through the web app)
  Q->>C: deliver
  C->>R: result already there? then stop
  C->>M: generate the rubric
  C->>R: result and status
  B->>W: poll until done or failed
```

The web app is Next.js on Cloudflare Workers. See [decisions](decisions/README.md) for the reasoning.
