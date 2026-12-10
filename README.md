# SpectrumHire: how it is built

[SpectrumHire](https://interviewrubric.com) turns a job description into a structured interview rubric, writes job descriptions and helps people prepare for interviews. The product's source is private. This repository shows how it is engineered, with one part you can run.

## My role

I set the requirements and the architecture, decide the testing strategy and what ships, and run the product in production. [How I develop software](docs/sdlc.md) walks through that from first idea to incident and back again.

— [Bakari Holmes](https://linkedin.com/in/bakariholmes)

## What to look at

| | |
|---|---|
| [Architecture](docs/architecture.md) | An async pipeline on Cloudflare Workers, Queues and R2 for slow, paid model calls |
| [Decisions](docs/decisions/README.md) | Why it is shaped that way, and what each choice costs |
| [How I develop software](docs/sdlc.md) | The lifecycle end to end: spec, tests, gates, staging, deploy, operations, incidents |
| [Agent guardrails](agent-guardrails/README.md) | Rules, permissions and a tested hook for working with an AI coding agent |
| [Worked example](docs/examples/deploy-order.md) | One change from incident to merged fix |
| [Evaluation harness](evals/README.md) | Checks on AI-written rubrics, including a bias check |
| [FocusGroup.AI](https://github.com/bakarih/focusgroup-ai) | A separate, fully open multi-agent project |

Want a walkthrough of the private code? Get in touch.

## License

[MIT](LICENSE)
