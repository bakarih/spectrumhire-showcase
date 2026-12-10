# Worked example: from incident to merged fix

A real change, December 2026. An AI agent investigated, wrote the plan and made the change inside the [guardrails](../../agent-guardrails/README.md). I set the conditions and approved it.

## The problem
Three pull requests merged six seconds apart. Production ended up on the **oldest** one, with every run green. A routine health check after merging showed the live commit going backwards.

## The cause
The deploy job allowed one run at a time with one waiting. Runs reached that queue in the order their tests finished, not in merge order, so the newest was cancelled while waiting and the oldest deployed last.

## The plan, and my review of it
I wanted this solved together with a second problem: I was the bottleneck, running every merge by hand. I sent the plan back three times:

1. Add a staging deployment and staging QA to the steps.
2. Staging QA has to confirm the thing the pull request changed, not just that pages load.
3. If every check passes, the agent may merge. Otherwise it revises, or stops and tells me.

## The change
One concurrency group for runs on `main`, so they queue when the merge lands:

```yaml
concurrency:
  group: ${{ github.event_name == 'push' && 'ci-main' || format('ci-pr-{0}', github.event.pull_request.number) }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

Plus the matching agent rule and a line in the environments document.

## The gate
On the final commit: CI green, an automated review with nothing blocking, staging deployed from `main` plus that commit, and staging QA including what changed. The pull request also said what was **not** proven: merge ordering can only be observed on `main`.

## What happened at merge time
The agent's merge was refused twice. I had lifted the block in one copy of the hook, but the session was running another. It stopped both times, named the file still blocking it, and did not look for a way round. I fixed the setup and it merged.

## What stayed afterwards
- A scheduled check on the live site now flags an older build left running.
- The merge block became a written gate. Secrets, pushes to `main` and auto-merge stayed blocked.
