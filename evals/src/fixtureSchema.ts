import { z } from 'zod';

// A golden fixture is a job description plus a small set of human-authored
// pass/fail assertions on the generated rubric's signal names — not a full
// expected-output diff, since Claude's exact phrasing legitimately varies run
// to run. 

const AssertionSchema = z.object({
  signalNameContains: z.string().min(1),
  note: z.string().min(1),
});

// `source` distinguishes hand-curated fixtures from ones whose input JD came
// from an external pipeline. Only "hand-curated" is used today. Regardless of
// source, `assertions` below is always human-authored — a richer input JD
// doesn't remove the need for a person to decide what a correct rubric should
// and shouldn't contain. Don't automate that away.
const FixtureSourceSchema = z.enum(['hand-curated', 'external-pipeline']);

const SourceMetaSchema = z
  .object({
    pipelineRunId: z.string().optional(),
    originUrl: z.string().optional(),
    fetchedAt: z.string().optional(),
    companyName: z.string().optional(),
  })
  .nullable();

export const FixtureSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  source: FixtureSourceSchema,
  sourceMeta: SourceMetaSchema,
  input: z.object({
    jdText: z.string().min(1),
  }),
  assertions: z.object({
    mustInclude: z.array(AssertionSchema),
    mustNotInclude: z.array(AssertionSchema),
  }),
  notes: z.string().min(1),
});

export type Fixture = z.infer<typeof FixtureSchema>;

/**
 * Validates a parsed fixture JSON object. Throws with the fixture's file path
 * prefixed onto the zod error so a malformed fixture fails loudly and
 * specifically, instead of the harness silently running with a partially-bad
 * golden set.
 */
export function parseFixture(raw: unknown, filePath: string): Fixture {
  const result = FixtureSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Invalid fixture at ${filePath}: ${result.error.message}`);
  }
  return result.data;
}
