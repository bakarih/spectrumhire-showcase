# Instructions for agents (excerpt)

## Non-negotiables
- **Test first.** Write the failing test, then the code. Coverage is a CI gate. The list of grandfathered files only shrinks.
- **One pull request per logical change**, with conventional, signed-off commits.
- **Merging to `main` deploys production.** A change merges only through the written gate: CI, review and staging checks on its final commit. Anything that needs a person stops and asks.
- **Secrets stay with the owner.** Never ask for a secret value and never write one to a file.
- **Staging before merge** for anything touching payments, the database or object storage.

## Plan first
Propose the approach and get sign-off before changing architecture, coding conventions, lint or coverage rules, testing strategy, feature scope, CI/CD or documentation strategy. Small mechanical fixes do not need it.

## This file is a map
The detail lives in the linked documents. Read the relevant one before working in its area instead of guessing.
