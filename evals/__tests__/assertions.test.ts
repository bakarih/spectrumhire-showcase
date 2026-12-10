import { checkAssertions } from '../src/assertions';
import type { Fixture } from '../src/fixtureSchema';

function makeFixture(overrides: Partial<Fixture['assertions']> = {}): Fixture {
  return {
    id: 'test-fixture',
    description: 'test',
    source: 'hand-curated',
    sourceMeta: null,
    input: { jdText: 'jd text' },
    assertions: {
      mustInclude: [{ signalNameContains: 'system design', note: 'required for this level' }],
      mustNotInclude: [{ signalNameContains: '0-1 years', note: 'wrong level' }],
      ...overrides,
    },
    notes: 'test',
  };
}

describe('checkAssertions', () => {
  it('passes when required signals are present and forbidden ones are absent', () => {
    const result = checkAssertions(makeFixture(), [{ name: 'System Design' }, { name: 'Mentorship' }]);
    expect(result).toEqual({ passed: true, failures: [] });
  });

  it('is case-insensitive on both sides of the match', () => {
    const result = checkAssertions(makeFixture(), [{ name: 'SYSTEM DESIGN skills' }]);
    expect(result.passed).toBe(true);
  });

  it('fails when a required signal is missing', () => {
    const result = checkAssertions(makeFixture(), [{ name: 'Communication' }]);
    expect(result.passed).toBe(false);
    expect(result.failures).toEqual(['missing required signal containing "system design" (required for this level)']);
  });

  it('fails when a forbidden signal is present', () => {
    const result = checkAssertions(makeFixture(), [{ name: 'System Design' }, { name: 'Requires 0-1 years experience' }]);
    expect(result.passed).toBe(false);
    expect(result.failures).toEqual(['unexpected signal containing "0-1 years" (wrong level)']);
  });

  it('reports every failure, not just the first', () => {
    const result = checkAssertions(makeFixture(), [{ name: 'Requires 0-1 years experience' }]);
    expect(result.passed).toBe(false);
    expect(result.failures).toHaveLength(2);
  });

  it('passes trivially when a fixture has no assertions', () => {
    const result = checkAssertions(makeFixture({ mustInclude: [], mustNotInclude: [] }), []);
    expect(result).toEqual({ passed: true, failures: [] });
  });
});
