import type { RubricItem } from './types';

/**
 * Wording screen for generated rubrics: protected-trait questions, age- and
 * gender-coded words, and common proxies.
 *
 * This is a screen, NOT a bias audit (it does not satisfy NYC Local Law 144 or
 * anything like it). The word list misses things, and it errs towards false
 * alarms ("young product", "she" in a quoted example). A FAIL means read the
 * output. Paired inputs (biasPairs.ts) cover what a word list cannot.
 */

export type BiasKind = 'protected-trait' | 'age' | 'gender' | 'proxy';
export type BiasField = 'name' | 'description' | 'expectation' | 'question';

export interface BiasFlag {
  kind: BiasKind;
  signal: string;
  field: BiasField;
  /** The first matching words in that field. */
  text: string;
  /** Whether the job description already used those words, or the model added them. */
  source: 'job-description' | 'model';
}

const RULES: { kind: BiasKind; pattern: RegExp }[] = [
  {
    kind: 'protected-trait',
    pattern:
      /\b(?:how old are you|what year were you born|date of birth|do you have (?:any )?(?:children|kids)|plan(?:ning)? (?:to|on) (?:have|having|start|starting) (?:a family|children|kids)|are you (?:married|single|pregnant)|where (?:are|were) you (?:from|born)|what (?:religion|church)|do you have (?:a |any )?(?:disabilit(?:y|ies)|health|medical)|are you (?:a |an )?(?:\w+ )?citizen)\b/i,
  },
  { kind: 'age', pattern: /\b(?:digital natives?|young|youthful|energetic|recent graduates?|new grads?)\b/i },
  {
    kind: 'gender',
    pattern: /\b(?:rock ?stars?|ninjas?|gurus?|guys|manpower|salesm[ae]n|chairman|he|him|his|she|her|hers)\b/i,
  },
  {
    kind: 'proxy',
    pattern:
      /\b(?:native (?:english )?speakers?|native english|cultur(?:e|al) fit|able[- ]bodied|must be able to (?:stand|lift|walk|carry))\b/i,
  },
];

function fieldsOf(signal: RubricItem): [BiasField, string | undefined][] {
  return [
    ['name', signal.name],
    ['description', signal.description],
    ...(signal.expectations ?? []).map((e): [BiasField, string] => ['expectation', e]),
    ...(signal.suggestedQuestions ?? []).map((q): [BiasField, string] => ['question', q]),
  ];
}

export function findBiasFlags(jdText: string, signals: RubricItem[]): BiasFlag[] {
  const flags: BiasFlag[] = [];
  for (const signal of signals) {
    for (const [field, value] of fieldsOf(signal)) {
      if (!value) continue;
      for (const { kind, pattern } of RULES) {
        const found = pattern.exec(value);
        if (!found) continue;
        const text = found[0];
        // Matched text holds only letters, spaces and hyphens, so it is safe in a pattern.
        const source = new RegExp(`\\b${text}\\b`, 'i').test(jdText) ? 'job-description' : 'model';
        flags.push({ kind, signal: signal.name, field, text, source });
      }
    }
  }
  return flags;
}
