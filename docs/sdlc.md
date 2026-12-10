# How I develop software

A loop, not a line: what happens in production becomes the next requirement.

```mermaid
flowchart LR
  A[Problem] --> B[Spec and decision record] --> C[Plan sign-off] --> D[Test first] --> E[Pull request gates]
  E --> F[Staging rehearsal] --> G[Merge and deploy] --> H[Operate] --> I[Incident or signal] --> A
```

## 1. Decide what to build
- Work comes from a roadmap in the repository, and larger items are gated on evidence (a demand signal, a dependency, a number) before they start.
- A feature gets a written spec: the problem, goals and non-goals, the data flow, the cost, the rollout and what it does not solve.

## 2. Design
- Choices that are hard to undo get an [architecture decision record](decisions/README.md): context, decision, what it costs, and what would make me revisit it.
- I design for the failure first. For example: write the job's status before queuing it, make the consumer safe to run twice, and send poisoned messages to a dead-letter queue.
- Changes to architecture, testing strategy, CI or scope need an approved plan before any code.

## 3. Build, test first
- AI coding agents do much of the implementation, inside rules kept in the repository: shared instructions, path-scoped rules and commands they are blocked from running. I rely on the tests and gates, not on an agent saying it works.
- Red, green, refactor. The test has to fail for the right reason before the code is written.
- Tests assert behaviour and contracts, not internal branches.
- CI requires 100% of statements, branches, functions and lines. An ignored line needs a written reason.
- The test tool silently drops files that no test imports, so a custom reporter fails the run on them. Three older files are grandfathered, and that list may only shrink.
- Model output cannot be unit-tested, so it is [evaluated](../evals/README.md): deterministic checks decide pass or fail, and a second model's scores are reported only.

## 4. Pull request
- One logical change per pull request, with conventional, signed-off commits.
- CI runs lint, unit tests with the coverage gate, each Worker's own tests, a production Cloudflare build and Playwright browser tests.
- An automated code review runs too. A review that was skipped is not a pass: I once found a check showing green although the review had not run.

## 5. Rehearse on staging
- Staging has its own Workers, queues and database, and is deployed by hand as production plus the one change under test.
- Anything touching payments or storage is walked through there first, including the webhook sent twice and sent with a bad signature.
- Load tests run against staging, with guards in code that refuse the production host and cap paid model calls.

## 6. Ship
- A change merges when CI, review and staging checks pass. Merging deploys production.
- Every Worker deploys on every merge. Skipping unchanged ones once let a queue consumer fall months behind, including a fix it badly needed.
- Deploys run one at a time in merge order. Three merges seconds apart once left the oldest build live with every run green.
- A health check on each service fails the deploy if a dependency is not reachable.

## 7. Operate
- Structured logs carry a job ID through the pipeline, and token cost and stage timing are recorded for each stage.
- A scheduled check hits the live site every 30 minutes, since mocked tests cannot catch configuration drift. A failure opens an issue and the next pass closes it.
- Ways back: roll a Worker back, revert, switch off a feature flag, or restore the database to a point in time.

## 8. Back to the beginning
- Each real incident is written down: what happened, how it was found, the fix and what is still open.
- The lesson becomes a test, a monitor check or a rule. Several of the live-site checks exist because of a specific past failure.
- Feature flags carry a removal date, and CI fails once it passes.
- What is left over goes back on the roadmap.
