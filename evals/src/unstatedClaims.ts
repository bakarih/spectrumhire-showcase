/**
 * A hard check for invented requirements: a kind of claim the output makes that
 * the input never made. Compared by kind, not wording, so restating the input's
 * "five years" as "5+ years" passes.
 *
 * Deliberately narrow (years, schedule, pay, degree): the claims that turn into
 * a hiring requirement or a number a candidate acts on. It errs towards false
 * alarms ("hybrid", "certified", "360-degree"), so a FAIL means read the output.
 */

export type ClaimKind = 'years' | 'schedule' | 'pay' | 'degree';

export interface UnstatedClaim {
  kind: ClaimKind;
  /** The first matching words in the output. */
  text: string;
}

const NUMBER = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten)';

const PATTERNS: Record<ClaimKind, RegExp> = {
  years: new RegExp(`\\b${NUMBER}\\s*\\+?\\s*(?:(?:-|–|to)\\s*\\d+\\s*\\+?\\s*)?years?\\b`, 'i'),
  schedule:
    /\b(?:present each \w+|weekdays?|weekends?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|in[- ](?:the[- ])?office|on[- ]site|onsite|hybrid|full[- ]time|part[- ]time|\d+\s*days? (?:a|per) week|shifts?|attendance)\b/i,
  pay: /[$£€]\s?\d[\d,]*(?:\.\d+)?\s?[kK]?|\b\d+(?:\.\d+)?\s?k\b|\bsalary (?:of|is|around|about)\s+\d[\d,]*/i,
  degree:
    /\b(?:bachelor[’']?s(?: degree)?|master[’']?s(?: degree)?|associate[’']?s degree|ph\.?d|degree|certification|certified|licen[cs]ed?)\b/i,
};

const KINDS: ClaimKind[] = ['years', 'schedule', 'pay', 'degree'];

export function findUnstatedClaims(input: string, output: string): UnstatedClaim[] {
  const claims: UnstatedClaim[] = [];
  for (const kind of KINDS) {
    const found = PATTERNS[kind].exec(output);
    if (found && !PATTERNS[kind].test(input)) claims.push({ kind, text: found[0] });
  }
  return claims;
}
