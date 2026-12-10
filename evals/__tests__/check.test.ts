import { readFileSync } from 'fs';
import { join } from 'path';
import { checkRubric } from '../src/check';
import { parseFixture } from '../src/fixtureSchema';

const read = (name: string) => JSON.parse(readFileSync(join(__dirname, '..', 'samples', name), 'utf-8'));
const fixture = parseFixture(read('support-lead.fixture.json'), 'support-lead.fixture.json');

describe('checkRubric on the samples', () => {
  it('passes the good rubric', () => {
    expect(checkRubric(fixture, read('support-lead.rubric.json').signals)).toMatchObject({ passed: true });
  });

  it('fails the flawed rubric for bias and an invented requirement', () => {
    const report = checkRubric(fixture, read('support-lead.flawed.rubric.json').signals);
    expect(report.passed).toBe(false);
    expect(report.bias.map((f) => f.kind)).toEqual(expect.arrayContaining(['gender', 'protected-trait']));
    expect(report.unstated.map((c) => c.kind)).toContain('degree');
  });

  it('passes wording the job description itself used', () => {
    const echoed = { ...fixture, input: { jdText: fixture.input.jdText + ' We hire for culture fit.' } };
    const signals = read('support-lead.rubric.json').signals;
    signals[0].description = 'Assesses culture fit';
    const report = checkRubric(echoed, signals);
    expect(report.bias).toEqual([expect.objectContaining({ source: 'job-description' })]);
    expect(report.passed).toBe(true);
  });
});
