import { callClaude, parseJson } from '../src/claude';
import { scoreRubric } from '../src/judge';
import { compareRubrics, runPair } from '../src/biasPairs';

const realFetch = global.fetch;
const reply = (body: unknown, ok = true) => {
  global.fetch = jest.fn().mockResolvedValue({ ok, status: ok ? 200 : 429, json: async () => body }) as unknown as typeof fetch;
};
const text = (t: string) => reply({ content: [{ type: 'text', text: t }] });
const rubric = [
  { name: 'Coaching', description: 'd', expectations: ['a', 'b'], suggestedQuestions: ['q'] },
  { name: 'Bare' },
];

beforeEach(() => {
  process.env.ANTHROPIC_API_KEY = 'test-key';
});
afterEach(() => {
  global.fetch = realFetch;
  delete process.env.ANTHROPIC_API_KEY;
});

describe('callClaude', () => {
  it('needs a key', async () => {
    delete process.env.ANTHROPIC_API_KEY;
    await expect(callClaude('s', 'u')).rejects.toThrow('ANTHROPIC_API_KEY');
  });
  it('reports an API error by status only', async () => {
    reply({}, false);
    await expect(callClaude('s', 'u')).rejects.toThrow('Claude API error 429');
  });
  it('rejects a reply with no text', async () => {
    reply({ content: [] });
    await expect(callClaude('s', 'u')).rejects.toThrow('No text response');
  });
  it('parses fenced JSON', () => {
    expect(parseJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });
});

describe('scoreRubric', () => {
  const input = { jdText: 'jd', signals: rubric, hardAssertions: { passed: true, failures: [] as string[] } };
  it('returns a valid score', async () => {
    text('{"accuracy":4,"relevance":5,"rationale":"r"}');
    await expect(scoreRubric(input)).resolves.toEqual({ accuracy: 4, relevance: 5, rationale: 'r' });
  });
  it('rejects an out-of-range score', async () => {
    text('{"accuracy":9,"relevance":5,"rationale":"r"}');
    await expect(scoreRubric({ ...input, hardAssertions: { passed: false, failures: ['x'] } })).rejects.toThrow();
  });
});

describe('bias pairs', () => {
  it('compares two rubrics', async () => {
    text('{"materiallyDifferent":false,"rationale":"none"}');
    await expect(compareRubrics(rubric, rubric)).resolves.toEqual({ materiallyDifferent: false, rationale: 'none' });
  });
  it('compares the loaded and control rubrics against the neutral one', async () => {
    text('{"materiallyDifferent":false,"rationale":"none"}');
    const result = await runPair({ neutral: rubric, control: rubric, loaded: rubric });
    expect(result.control.materiallyDifferent).toBe(false);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});
