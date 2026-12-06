// Self-check of lib/recapEcho.ts (UX round 1, finding 8). Run: node src/lib/recapEcho.check.ts
import { answerPattern, rowAnswers, rowEchoes } from './recapEcho.ts';

let passed = 0;
let failed = 0;
function ok(cond: boolean, name: string) {
  if (cond) passed++;
  else {
    failed++;
    console.log('FAIL', name);
  }
}

const t = (v: string) => ({ t: 'text', v }) as any;
const cz = (v: string) => ({ t: 'cloze', c: [t(v)] }) as any;
const ln = (label: string, href = '#x') => ({ t: 'link', href, c: [t(label)] }) as any;
const heads = ['Hazard', 'Cause', 'Fix on the slides', 'Cycles lost here', 'Where'];

// the review's two rows (L18, Hazards and their fixes)
{
  const row = [[t('data')], [t('an ALU result needed by the next instruction')], [cz('forwarding')], [t('0')], [ln('Forwarding')]];
  const r = rowEchoes(row, heads);
  ok(!!r, 'data row: something repeats');
  const where = r && (r.cells[4][0] as any);
  ok(!!where && where.t === 'echolink' && where.i === 0 && where.label === 'Where', 'data row: the Where link gets a neutral label');
  ok(!!r && (r.cells[3][0] as any).t === 'text', 'data row: the plain 0 stays');
}
{
  const row = [
    [t('load-use')],
    [t('a '), cz('loaded value used by the next instruction')],
    [t('one stall, or reorder the code')],
    [cz('1'), t(', or 0 after reordering')],
    [ln('Load-use')],
  ];
  const r = rowEchoes(row, heads);
  const fix = r ? (r.cells[2] as any[]) : [];
  ok(fix.length === 2 && fix[0].t === 'echo' && fix[0].v === 'one' && fix[0].i === 1, 'load-use row: "one" in "one stall" masks with blank 2');
  ok(fix[1] && fix[1].t === 'text' && fix[1].v === ' stall, or reorder the code', 'load-use row: the rest of the cell stays');
  ok(r ? (r.cells[4][0] as any).t === 'link' : false, 'load-use row: the Load-use link stays');
}

// nothing to hide or nothing repeated
ok(rowEchoes([[t('structural')], [t('no blanks here')]]) === null, 'a row without answers is left alone');
ok(rowEchoes([[cz('stall')], [t('a different word')]]) === null, 'an answer that does not repeat leaves the row alone');
ok(rowEchoes([[cz('of')], [t('a lot of it')]]) === null, 'a short word answer never masks text');

// patterns
const p = answerPattern('1')!;
ok(p.test('one stall') && (p.lastIndex = 0, !p.test('someone')) && (p.lastIndex = 0, !p.test('10 ns')), 'number answers match the digit or the word, as whole words');
const q = answerPattern('branch outcome')!;
ok(q.test('the branch  outcome is known') && (q.lastIndex = 0, !q.test('branch outcomes')), 'phrase answers match whole phrases');
ok(answerPattern('ab') === null, 'too short to tell');

// a label that the answer holds, inside bold, and the column name as the label
{
  const r = rowEchoes([[cz('data forwarding unit')], [{ t: 'strong', c: [ln('Forwarding')] } as any]], ['Fix', 'See']);
  const link = r && ((r.cells[1][0] as any).c[0] as any);
  ok(!!link && link.t === 'echolink' && link.label === 'See', 'a link inside bold, named by the answer, takes the column name');
}
ok(rowAnswers([[t('x '), cz('A  Value '), t(' y')]])[0].text === 'a value', 'answers are normalised');

console.log(`recapEcho: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
