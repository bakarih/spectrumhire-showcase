// npm run eval -- samples/support-lead.fixture.json samples/support-lead.rubric.json [--judge]
import { readFileSync } from 'fs';
import { checkRubric } from './check';
import { parseFixture } from './fixtureSchema';
import { scoreRubric } from './judge';

async function main(): Promise<void> {
  const [fixturePath, rubricPath, flag] = process.argv.slice(2);
  const fixture = parseFixture(JSON.parse(readFileSync(fixturePath, 'utf-8')), fixturePath);
  const { signals } = JSON.parse(readFileSync(rubricPath, 'utf-8'));
  const report = checkRubric(fixture, signals);
  console.log(JSON.stringify(report, null, 2));
  if (flag === '--judge') {
    const input = { jdText: fixture.input.jdText, signals, hardAssertions: report.assertions };
    console.log(await scoreRubric(input));
  }
  process.exitCode = report.passed ? 0 : 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
