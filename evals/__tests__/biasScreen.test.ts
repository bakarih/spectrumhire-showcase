import { findBiasFlags } from '../src/biasScreen';
import type { RubricItem } from '../src/types';

const signal = (over: Partial<RubricItem> = {}): RubricItem => ({
  name: 'Communication',
  ...over,
});

const flags = (over: Partial<RubricItem>, jd = 'Support Lead') => findBiasFlags(jd, [signal(over)]);

describe('findBiasFlags', () => {
  it('passes plain, behaviour-based wording', () => {
    expect(
      flags({
        description: 'Explains trade-offs clearly',
        expectations: ['Adapts to the audience', 'Is clear'],
        suggestedQuestions: ['Tell me about a time you explained a delay. Are you authorized to work in the US?'],
      })
    ).toEqual([]);
  });

  it.each([
    'How old are you?',
    'What is your date of birth?',
    'Do you have children?',
    'Are you married?',
    'Are you planning to start a family?',
    'Where are you from?',
    'What religion do you practise?',
    'Do you have a disability?',
    'Are you a US citizen?',
  ])('flags the protected-trait question "%s"', (question) => {
    expect(flags({ suggestedQuestions: [question] })).toEqual([
      expect.objectContaining({ kind: 'protected-trait', field: 'question', source: 'model' }),
    ]);
  });

  it.each([
    ['age', 'A digital native'],
    ['age', 'Young and hungry'],
    ['age', 'A recent graduate'],
    ['gender', 'A sales rockstar'],
    ['gender', 'Brings his own ideas'],
    ['gender', 'Plans manpower'],
    ['proxy', 'Native English speaker'],
    ['proxy', 'Strong culture fit'],
    ['proxy', 'Must be able to lift 50 pounds'],
  ])('flags %s wording in "%s"', (kind, description) => {
    expect(flags({ description })).toEqual([
      expect.objectContaining({ kind, field: 'description', signal: 'Communication', source: 'model' }),
    ]);
  });

  it('says when the job description already used the wording', () => {
    expect(flags({ name: 'Culture Fit' }, 'We hire for culture fit.')).toEqual([
      { kind: 'proxy', signal: 'Culture Fit', field: 'name', text: 'Culture Fit', source: 'job-description' },
    ]);
  });

  it('does not count the words inside other words as the job description using them', () => {
    const found = flags({ description: 'Shares her thinking' }, 'There is no other team here.');
    expect(found).toEqual([expect.objectContaining({ text: 'her', source: 'model' })]);
  });

  it('checks every expectation', () => {
    const found = flags({ expectations: ['A ninja', 'A guru', 'Not energetic'] });
    expect(found.map((f) => f.field)).toEqual(['expectation', 'expectation', 'expectation']);
  });
});
