// One non-streaming Messages API call over raw fetch, no SDK.

export const MODEL = process.env.EVAL_MODEL ?? 'claude-sonnet-4-6';

export async function callClaude(system: string, user: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY environment variable is not set');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: 1024, system, messages: [{ role: 'user', content: user }] }),
  });
  if (!response.ok) throw new Error(`Claude API error ${response.status}`);

  const data = (await response.json()) as { content: { type: string; text?: string }[] };
  const text = data.content.find((b) => b.type === 'text')?.text;
  if (!text) throw new Error('No text response from Claude');
  return text;
}

/** Parses a JSON reply, with or without a markdown fence around it. */
export function parseJson(text: string): unknown {
  return JSON.parse(text.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, ''));
}
