// Self-check of the example widget logic. publish.ts runs every *.check.ts of
// a pack folder. Run alone with: node <pack>/logic.check.ts
import { parseItems, weightedAverage } from './logic.ts';

let failed = 0;
let passed = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  if (JSON.stringify(got) === JSON.stringify(want)) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got:  ${JSON.stringify(got)}\n  want: ${JSON.stringify(want)}`);
  }
};

eq('parse with weights', parseItems('80:2, 90:1'), [{ value: 80, weight: 2 }, { value: 90, weight: 1 }]);
eq('bare numbers weigh 1', parseItems('3,4'), [{ value: 3, weight: 1 }, { value: 4, weight: 1 }]);
eq('malformed', parseItems('a:1'), null);
eq('empty', parseItems(' , '), null);
eq('average', weightedAverage([{ value: 80, weight: 2 }, { value: 90, weight: 1 }]).avg?.toFixed(4), '83.3333');
eq('zero weights', weightedAverage([{ value: 5, weight: 0 }]).avg, null);

console.log(`example widget: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
