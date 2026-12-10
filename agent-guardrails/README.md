# Agent guardrails

How I let an AI coding agent work on a production system without relying on it to remember to be careful. These are trimmed examples from the private repository, not the full files.

| Layer | File | What it does |
|---|---|---|
| Shared instructions | [AGENTS.example.md](AGENTS.example.md) | The map every agent reads: non-negotiables, and what needs a plan first |
| Path-scoped rules | [rules/](rules) | Loaded only when the agent touches matching files |
| Permissions | [settings.example.json](settings.example.json) | Commands and files the agent is denied, or must ask about |
| Hook | [guard-bash.sh](guard-bash.sh) | Checks each shell command before it runs. [Tests](test-guard.sh) |
| Gate | [a worked example](../docs/examples/deploy-order.md) | What has to pass before a change reaches production |

**Instructions guide; permissions and hooks enforce.** Anything that must never happen belongs in the second group.

## Limits

The hook matches the text of a command, so it is a backstop, not a sandbox.

- It does not see a bare `git push` made while `main` is checked out.
- It can block a harmless command that only looks like a forbidden one. When that happened, the agent handed the command to me instead of rewording it.
