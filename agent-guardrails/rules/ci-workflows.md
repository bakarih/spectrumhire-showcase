---
paths:
  - ".github/workflows/**"
---

# Changing a workflow
- CI/CD changes are plan-first.
- This workflow deploys production. Do not weaken or skip a check.
- Runs on `main` go one at a time, in merge order. Without that, quick merges can leave production on an older commit.
- A green review with no comment is a skipped review. Read the log before treating it as a pass.
- A job's `permissions:` block replaces the default token grant, so name every scope the job needs.
