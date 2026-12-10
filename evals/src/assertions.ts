import type { Fixture } from './fixtureSchema';

// Kept narrow: assertions only ever look at `name`.
export interface NamedItem {
  name: string;
}

export interface AssertionResult {
  passed: boolean;
  failures: string[];
}

/**
 * Pure, deterministic hard pass/fail check — no Claude call. This is the
 * actual gate; the judge (judge.ts) sees this result but cannot
 * override it. Case-insensitive substring match against each generated
 * signal's `name`, matching how a human skimming a rubric would judge
 * "is there a system-design signal in here."
 */
export function checkAssertions(fixture: Fixture, generatedSignals: NamedItem[]): AssertionResult {
  const names = generatedSignals.map((s) => s.name.toLowerCase());
  const failures: string[] = [];

  for (const assertion of fixture.assertions.mustInclude) {
    const needle = assertion.signalNameContains.toLowerCase();
    if (!names.some((name) => name.includes(needle))) {
      failures.push(`missing required signal containing "${assertion.signalNameContains}" (${assertion.note})`);
    }
  }

  for (const assertion of fixture.assertions.mustNotInclude) {
    const needle = assertion.signalNameContains.toLowerCase();
    if (names.some((name) => name.includes(needle))) {
      failures.push(`unexpected signal containing "${assertion.signalNameContains}" (${assertion.note})`);
    }
  }

  return { passed: failures.length === 0, failures };
}
