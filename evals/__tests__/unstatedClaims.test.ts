import { findUnstatedClaims } from '../src/unstatedClaims';

// The hard check: a claim the output makes that the
// input never did. Compared by kind, so rewording the input's own claim is fine.
describe('findUnstatedClaims', () => {
  it('flags years of experience and a schedule the input never gave', () => {
    const input = 'We need a support lead to run our help desk and train two agents.';
    const output = 'Requirements: 2+ years of experience in support. Must be present each weekday.';
    expect(findUnstatedClaims(input, output)).toEqual([
      { kind: 'years', text: '2+ years' },
      { kind: 'schedule', text: 'present each weekday' },
    ]);
  });

  it('flags a pay figure and a degree', () => {
    const output = 'Expect $38,000-$48,000. A bachelor’s degree is required.';
    expect(findUnstatedClaims('Support lead role.', output)).toEqual([
      { kind: 'pay', text: '$38,000' },
      { kind: 'degree', text: 'bachelor’s degree' },
    ]);
  });

  it('flags a pay figure however it is written: other currencies, "38k", "salary of N"', () => {
    for (const output of ['Pay is £40,000.', 'Around €45,000 a year.', 'Roughly 38k a year.', 'A salary of 45000.']) {
      expect(findUnstatedClaims('Support lead role.', output).map((c) => c.kind)).toEqual(['pay']);
    }
  });

  it('allows a kind of claim the input already makes, however it is reworded', () => {
    const input = 'Five years of Go, a CS degree, $180k base, in the office Tuesdays.';
    const output = '5+ years of Go. Bachelor’s degree in CS. Pay: $180,000. On-site on Tuesdays.';
    expect(findUnstatedClaims(input, output)).toEqual([]);
  });

  it('returns nothing for an output that adds no claims', () => {
    expect(findUnstatedClaims('Run the help desk.', 'You will run the help desk and coach the team.')).toEqual([]);
  });
});
