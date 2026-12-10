import { z } from 'zod';
import { callClaude, parseJson } from './claude';
import { rubricText } from './rubricText';
import type { AssertionResult } from './assertions';
import type { RubricItem } from './types';

// LLM-as-judge for the quality questions a mechanical check cannot answer. It
// never decides pass or fail: checkAssertions() is the gate, because a model
// grading a model has correlated blind spots.

const SYSTEM = `You review an interview rubric someone else wrote. A mechanical check of required and forbidden skills has already run; do not repeat it. Score accuracy (does it reflect this job description?) and relevance (could this hiring manager use it as it is?) from 1 to 5, and cite one specific detail. Reply with JSON only: {"accuracy": number, "relevance": number, "rationale": string}`;

const Score = z.object({
  accuracy: z.number().int().min(1).max(5),
  relevance: z.number().int().min(1).max(5),
  rationale: z.string().min(1),
});

export type JudgeScore = z.infer<typeof Score>;

export async function scoreRubric(input: {
  jdText: string;
  signals: RubricItem[];
  hardAssertions: AssertionResult;
}): Promise<JudgeScore> {
  const check = input.hardAssertions.passed ? 'passed' : input.hardAssertions.failures.join('; ');
  const reply = await callClaude(
    SYSTEM,
    `Job description:\n${input.jdText}\n\nMechanical check: ${check}\n\nRubric:\n${rubricText(input.signals)}`
  );
  return Score.parse(parseJson(reply));
}
