// Self-check of scripts/pin-markers.ts, the pin marker rules FP1 to FP8
// (subjects/comparc-a/ratings/section-pins/SPEC.md section 7): one case or
// more per rule, a clean file, dormancy, and the section pin fixture's own
// parts. Run with plain node: node web-app/scripts/pin-markers.check.ts
//
// fixtures/section-pins/bad-markers.md holds the cases: "%%part <file>"
// lines split it into part files, and a line that must raise rules ends
// with "%%FP1" (or "%%FP3,FP5"); the annotations are stripped before the
// check, and the problems found must be exactly the annotated ones.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPinMarkers, pinFacts, scanPinLines } from './pin-markers.ts';
import type { PinFile } from './pin-markers.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
let failed = 0;
let passed = 0;

function eq(name: string, got: unknown, want: unknown) {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  if (g === w) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got:  ${g}\n  want: ${w}`);
  }
}

/* ------------------------------------------------------------ the annotated cases */

const raw = fs.readFileSync(path.join(here, 'fixtures', 'section-pins', 'bad-markers.md'), 'utf8');
const files: PinFile[] = [];
const want: string[] = [];
{
  let cur: { file: string; lines: string[] } | null = null;
  for (const line of raw.split('\n')) {
    const part = /^%%part\s+(\S+)\s*$/.exec(line);
    if (part) {
      cur = { file: part[1], lines: [] };
      files.push(cur as unknown as PinFile);
      continue;
    }
    if (!cur) continue;
    const ann = /\s*%%(FP\d(?:,FP\d)*)\s*$/.exec(line);
    cur.lines.push(ann ? line.slice(0, ann.index) : line);
    if (ann) for (const r of ann[1].split(',')) want.push(`${cur.file}:${cur.lines.length}:${r}`);
  }
  for (const f of files as unknown as { file: string; lines: string[]; text: string }[]) f.text = f.lines.join('\n');
}
const res = checkPinMarkers(files);
const got = res.problems.map((p) => `${p.file}:${p.line}:${p.rule}`);
const sortKey = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });
eq('bad-markers.md: every annotated rule and nothing else', [...got].sort(sortKey), [...want].sort(sortKey));
for (const r of ['FP1', 'FP2', 'FP3', 'FP4', 'FP5', 'FP6', 'FP8']) eq(`a case of ${r}`, got.some((g) => g.endsWith(`:${r}`)), true);
eq('levels: FP1 to FP4 are errors, FP5 to FP8 warnings', res.problems.every((p) => (p.level === 'error') === ['FP1', 'FP2', 'FP3', 'FP4'].includes(p.rule)), true);
eq('a file with an FP1 error skips its other rules (the unknown id of fp1.md)', got.filter((g) => g.startsWith('fp1.md:') && !g.endsWith(':FP1')), []);
{
  const p = res.problems.find((x) => x.rule === 'FP1' && x.msg.includes('comma'));
  eq('the comma list names the later version', !!p, true);
}

/* ------------------------------------------------------------ FP7 */

const para = (k: number, fig = '') => `Block ${k}${fig ? ` names {{fig:${fig}}}` : ''} and runs on long enough to be a real paragraph of the notes.`;
{
  // nine stretches in one file, each long enough and named
  const lines = ['# Many {#m}', '', ':::diagram fx-m', 'Figure M.', ':::', ':::explain', 'Note.', ':::', ''];
  for (let s = 1; s <= 9; s++) lines.push(`## Section ${s} {pin:fx-m} {#m-${s}}`, '', para(1, 'fx-m'), '', para(2), '', para(3), '', '## Gap ' + s + ` {#m-gap-${s}}`, '', para(4), '');
  const r = checkPinMarkers([{ file: 'many.md', text: lines.join('\n') }]);
  eq('FP7: more than 8 stretches in a file', r.problems.map((p) => `${p.rule}:${p.level}`), ['FP7:warn']);
  eq('FP7: on the ninth marker', r.problems[0]?.line, lines.indexOf('## Section 9 {pin:fx-m} {#m-9}') + 1);
}
{
  // one stretch of 31 blocks
  const lines = ['# Long {#l}', '', ':::diagram fx-l', 'Figure L.', ':::', ':::explain', 'Note.', ':::', '', '## Long Stretch {pin:fx-l} {#l-s}', ''];
  for (let k = 1; k <= 30; k++) lines.push(para(k, k === 1 ? 'fx-l' : ''), '');
  const r = checkPinMarkers([{ file: 'long.md', text: lines.join('\n') }]);
  eq('FP7: a stretch of more than 30 top level blocks (the heading and 30 blocks)', r.problems.map((p) => `${p.rule}:${p.line}`), ['FP7:10']);
}

/* ------------------------------------------------------------ clean, dormant */

{
  const clean = [
    '# Clean {#k}',
    '',
    ':::diagram fx-k',
    'Figure K.',
    ':::',
    ':::explain',
    'Note.',
    ':::',
    '',
    '## Reads It {slides:L1-3} {pin:fx-k} {#k-reads}',
    '',
    para(1, 'fx-k'),
    '',
    para(2),
    '',
    para(3),
    '',
    '{slides:L1-4}',
    '',
    '{pin:none}',
    '',
    para(7),
    '',
    '## Other {slides:L1-5} {#k-other}',
    '',
    para(8),
    '',
    '### Again {pin:fx-k} {#k-again}',
    '',
    para(4, 'fx-k'),
    '',
    para(5),
    '',
    para(6),
    '',
    'A marker in code, `{pin:fx-k}`, and an escaped one, \\{pin:fx-k}, are text.',
    '',
  ].join('\n');
  const r = checkPinMarkers([{ file: 'clean.md', text: clean }]);
  eq('a clean file: no problem', r.problems, []);
  eq('a clean file: its markers and stretches', [r.markers, r.stretches], [3, 2]);
}
eq('dormant without "{pin:"', checkPinMarkers([{ file: 'a.md', text: '# A {slides:L1-1} {#a}\n\nText {slides:L1-2}.\n' }]), { problems: [], markers: 0, stretches: 0 });
eq('scan: a marker in inline code is not one', scanPinLines('x.md', 'Text `{pin:fx-a}` here.\n').occurrences, 0);

/* ------------------------------------------------------------ the fixture */

{
  const dir = path.join(here, 'fixtures', 'section-pins');
  const parts = ['part1.md', 'part2.md'].map((f) => ({ file: f, text: fs.readFileSync(path.join(dir, f), 'utf8') }));
  const r = checkPinMarkers(parts);
  const shortLine = parts[0].text.split('\n').indexOf('{pin:fx-d}') + 1;
  eq(
    'the section pin fixture: only the short stretch (FP5) and the stretch count (FP7) warn',
    r.problems.map((p) => `${p.file}:${p.rule}:${p.level}${p.rule === 'FP5' ? `:${p.line}` : ''}`),
    [`part1.md:FP5:warn:${shortLine}`, 'part1.md:FP7:warn'],
  );
  const facts = pinFacts(parts) || '';
  eq('the fixture qa facts name every role', ['<ownpin> fx-a under #fx-own', '<farpin> fx-a under #fx-far', '<adjpins> #fx-adj-1 (fx-c) then #fx-adj-2 (fx-d)', '<chain> #fx-chain-1 and #fx-chain-2 (fx-c)', 'other part: fx-a under #fy-cross'].filter((s) => !facts.includes(s)), []);
  eq('no facts without a stretch', pinFacts([{ file: 'a.md', text: '# A\n\nText.\n' }]), null);
}

console.log(`pin-markers.check: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
