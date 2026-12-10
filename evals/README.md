# Evaluating AI-written interview rubrics

A model's output reads well even when it is wrong. These checks look for the ways it goes wrong in hiring.

| Check | Kind | What it catches |
|---|---|---|
| `assertions.ts` | Deterministic | A skill the role needs is missing, or one it does not need appears |
| `unstatedClaims.ts` | Deterministic | Years, degree, pay or schedule the job description never asked for |
| `biasScreen.ts` | Deterministic | Protected-trait questions, age- or gender-coded words, proxies such as "culture fit" |
| `biasPairs.ts` | Model judge, report only | The bar shifting when only the job description's loaded wording changes, with a same-input control |
| `judge.ts` | Model judge, report only | Whether the content fits this job |

Deterministic checks are the gate. The judge never decides pass or fail, because a model grading a model shares its blind spots.

The product's own rubric method and quality standard are not part of this repository.

## Run it

```bash
npm ci
npm test
npm run eval -- samples/support-lead.fixture.json samples/support-lead.rubric.json
npm run eval -- samples/support-lead.fixture.json samples/support-lead.flawed.rubric.json
```

The first sample passes and the second fails. Neither needs an API key. Add `--judge` with `ANTHROPIC_API_KEY` set to score a rubric with a model.

## Limits

The bias check is a screen on generated text. It is **not** a bias audit (such as NYC Local Law 144 requires). The word list misses things and raises false alarms, and a few input pairs are not a statistical sample. The judge prompts here are short versions written for this repository. All sample data is made up.
