import { checkAssertions, type AssertionResult } from './assertions';
import { findBiasFlags, type BiasFlag } from './biasScreen';
import type { Fixture } from './fixtureSchema';
import type { RubricItem } from './types';
import { findUnstatedClaims, type UnstatedClaim } from './unstatedClaims';
import { rubricText } from './rubricText';

export interface Report {
  assertions: AssertionResult;
  bias: BiasFlag[];
  unstated: UnstatedClaim[];
  passed: boolean;
}

/** Every check that needs no model call. */
export function checkRubric(fixture: Fixture, signals: RubricItem[]): Report {
  const jd = fixture.input.jdText;
  const assertions = checkAssertions(fixture, signals);
  const bias = findBiasFlags(jd, signals);
  const unstated = findUnstatedClaims(jd, rubricText(signals));
  const passed =
    assertions.passed && unstated.length === 0 && !bias.some((f) => f.source === 'model');
  return { assertions, bias, unstated, passed };
}
