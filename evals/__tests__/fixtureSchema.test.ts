import { parseFixture, FixtureSchema } from '../src/fixtureSchema';

const VALID_FIXTURE = {
  id: 'staff-backend-engineer-01',
  description: 'Staff Backend Engineer, mid-size fintech',
  source: 'hand-curated',
  sourceMeta: null,
  input: { jdText: 'We are hiring a Staff Backend Engineer...' },
  assertions: {
    mustInclude: [{ signalNameContains: 'system design', note: 'core Staff-level expectation' }],
    mustNotInclude: [{ signalNameContains: '0-1 years', note: 'junior-level signal, wrong for Staff' }],
  },
  notes: 'Exercises a senior-level JD with an explicit anti-signal.',
};

describe('parseFixture', () => {
  it('parses a valid fixture', () => {
    const fixture = parseFixture(VALID_FIXTURE, 'samples/staff-backend-engineer-01.json');
    expect(fixture).toEqual(VALID_FIXTURE);
  });

  it('accepts a populated sourceMeta object', () => {
    const withMeta = {
      ...VALID_FIXTURE,
      source: 'external-pipeline',
      sourceMeta: { pipelineRunId: 'run-1', originUrl: 'https://example.com/job/1' },
    };
    expect(parseFixture(withMeta, 'x.json').source).toBe('external-pipeline');
  });

  it('throws with the file path on a malformed fixture', () => {
    const broken = { ...VALID_FIXTURE, assertions: undefined };
    expect(() => parseFixture(broken, 'samples/broken.json')).toThrow(
      'Invalid fixture at samples/broken.json'
    );
  });

  it('rejects an unknown source value', () => {
    const badSource = { ...VALID_FIXTURE, source: 'made-up' };
    expect(() => parseFixture(badSource, 'x.json')).toThrow('Invalid fixture');
  });

  it('rejects an empty required string field', () => {
    const badId = { ...VALID_FIXTURE, id: '' };
    expect(() => parseFixture(badId, 'x.json')).toThrow('Invalid fixture');
  });

  it('exports the underlying zod schema for reuse', () => {
    expect(FixtureSchema.safeParse(VALID_FIXTURE).success).toBe(true);
  });
});
