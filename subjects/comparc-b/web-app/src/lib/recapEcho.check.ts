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
const heads = ['Policy', 'Picks', 'Fix on the slides', 'Switches added here', 'Where'];

// two rows of a review table (a policy, what it picks, its fix)
{
  const row = [[t('first come')], [t('the job that arrived first')], [cz('arrival order')], [t('0')], [ln('Arrival order')]];
  const r = rowEchoes(row, heads);
  ok(!!r, 'first row: something repeats');
  const where = r && (r.cells[4][0] as any);
  ok(!!where && where.t === 'echolink' && where.i === 0 && where.label === 'Where', 'first row: the Where link gets a neutral label');
  ok(!!r && (r.cells[3][0] as any).t === 'text', 'first row: the plain 0 stays');
}
{
  const row = [
    [t('round robin')],
    [t('a '), cz('job whose time slice ran out')],
    [t('one switch, or a longer slice')],
    [cz('1'), t(', or 0 with a longer slice')],
    [ln('Round robin')],
  ];
  const r = rowEchoes(row, heads);
  const fix = r ? (r.cells[2] as any[]) : [];
  ok(fix.length === 2 && fix[0].t === 'echo' && fix[0].v === 'one' && fix[0].i === 1, 'second row: "one" in "one switch" masks with blank 2');
  ok(fix[1] && fix[1].t === 'text' && fix[1].v === ' switch, or a longer slice', 'second row: the rest of the cell stays');
  ok(r ? (r.cells[4][0] as any).t === 'link' : false, 'second row: the Round robin link stays');
}

// nothing to hide or nothing repeated
ok(rowEchoes([[t('priority')], [t('no blanks here')]]) === null, 'a row without answers is left alone');
ok(rowEchoes([[cz('switch')], [t('a different word')]]) === null, 'an answer that does not repeat leaves the row alone');
ok(rowEchoes([[cz('of')], [t('a lot of it')]]) === null, 'a short word answer never masks text');

// patterns
const p = answerPattern('1')!;
ok(p.test('one switch') && (p.lastIndex = 0, !p.test('someone')) && (p.lastIndex = 0, !p.test('10 ns')), 'number answers match the digit or the word, as whole words');
const q = answerPattern('time slice')!;
ok(q.test('the time  slice is known') && (q.lastIndex = 0, !q.test('time slices')), 'phrase answers match whole phrases');
ok(answerPattern('ab') === null, 'too short to tell');

// a label that the answer holds, inside bold, and the column name as the label
{
  const r = rowEchoes([[cz('first come first served')], [{ t: 'strong', c: [ln('First come')] } as any]], ['Fix', 'See']);
  const link = r && ((r.cells[1][0] as any).c[0] as any);
  ok(!!link && link.t === 'echolink' && link.label === 'See', 'a link inside bold, named by the answer, takes the column name');
}
ok(rowAnswers([[t('x '), cz('A  Value '), t(' y')]])[0].text === 'a value', 'answers are normalised');

console.log(`recapEcho: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
