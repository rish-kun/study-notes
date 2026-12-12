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
import { checkPinMarkers, pinFacts, pinModel, scanPinLines } from './pin-markers.ts';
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
const noPins = [{ file: 'a.md', text: '# A {slides:L1-1} {#a}\n\nText {slides:L1-2}.\n' }];
const zero = checkPinMarkers(noPins);
eq('zero counts are included without markers', [zero.problems, zero.markers, zero.counts], [[], 0, { writer: 0, 'auto-ref': 0, 'auto-trailing': 0 }]);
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
  eq('QA facts include zero counts', pinFacts(noPins).includes('0 writer stretches, 0 auto-ref stretches, 0 auto-trailing stretches'), true);
}

/* ------------------------------------------------------------ automatic stretches */

const part = (text: string) => [{ file: 'automatic.md', text }];
const chapter = '# Figures {#figures}';
const diagram = (id: string) => `:::diagram ${id}\nThe figure.\n:::`;
const notes = (...blocks: string[]) => part([chapter, diagram('fx-a'), diagram('fx-b'), '## Linked text {#linked-text}', ...blocks].join('\n\n'));
const resultOf = (files: PinFile[]) => pinModel(files).result;
const bounds = (files: PinFile[]) => resultOf(files).stretches.map((s) => [s.origin, s.fig, s.first, s.last]);
const reference = (id: string, anchor: string) => `Read part of {{fig:${id}}}. {#${anchor}}`;
const bridge = 'We apply the same rule to the remaining part.';
const a1 = reference('fx-a', 'a1');
const a2 = 'Read [the next part](#fig:fx-a?f=0.95). {#a2}';
const setupSteps = ':::steps Worked trace {#work}\n1. Move to the first node.\n2. Read the value on the second node.\n3. Follow the edge to the leaf.\n:::';

{
  const real = part(fs.readFileSync(path.join(here, 'fixtures', 'section-pins', 'automatic.md'), 'utf8'));
  const model = pinModel(real);
  const { stretches, stretchOf, explicitSuppression } = model.result;
  const tree = stretches.find((s) => s.fig === 'l14-tree-000111');
  eq('TOC B tree: three list items name the figure', tree?.evidence, { references: 3 });
  eq('TOC B tree: the list is the whole stretch', tree && [tree.first === tree.last, model.items.find((it) => it.id === tree.first)?.block?.t], [true, 'list']);
  eq('TOC B CYK: none stays in force through both linked blocks', ['cyk-stop-first', 'cyk-stop-last'].map((id) => [explicitSuppression[model.items.findIndex((it) => it.id === id)], stretchOf[id]]), [[true, undefined], [true, undefined]]);
  eq('TOC B CYK: next heading clears the lone stop', stretches.filter((s) => s.fig === 'l16-cyk-layout').map((s) => [s.first, s.last]), [['cyk-next-first', 'cyk-next-last']]);
  eq('TOC B CYK: standalone none that stops inference is meaningful', checkPinMarkers(real).problems, []);
  const unmarked = real.map((f) => ({ ...f, text: f.text.replace('{pin:none}', '') }));
  const r = checkPinMarkers(unmarked);
  eq('removing markers still produces automatic stretches', [r.markers, r.counts], [0, { writer: 0, 'auto-ref': 3, 'auto-trailing': 1 }]);
  const facts = pinFacts(unmarked);
  eq('QA facts describe automatic stretch bounds', [facts.includes('3 auto-ref stretches'), facts.includes('<autopin> l16-cyk-layout under #cyk-next'), facts.includes('#cyk-next-first'), facts.includes('#cyk-next-last')], [true, true, true, true]);
}

eq('query links count once per block', bounds(notes(a1, bridge, a2)), [['auto-ref', 'fx-a', 'a1', 'a2']]);
eq('missing drawing cannot be inferred', pinModel(notes(a1, bridge, a2), (id) => id === 'fx-a' ? undefined : null).result.stretches.length, 0);
eq('short mention stays inline', bounds(notes(a1, bridge, bridge)), []);
eq('two short mentions need more body or words', bounds(notes(a1, a2)), []);
eq('two blocks with enough words qualify', bounds(notes(a1, `Read {{fig:fx-a}}. ${'Read this label on the figure. '.repeat(20)}{#long}`)), [['auto-ref', 'fx-a', 'a1', 'long']]);
eq('multiple mentions in a single paragraph do not qualify', bounds(notes('Compare {{fig:fx-a}} with [the same diagram](#fig:fx-a?f=0.95).', bridge, bridge)), []);
eq('no neutral blocks trail a stretch', bounds(notes(a1, bridge, a2, bridge, bridge)), [['auto-ref', 'fx-a', 'a1', 'a2']]);
eq('two neutral blocks can be bridged', bounds(notes(a1, bridge, bridge, a2)), [['auto-ref', 'fx-a', 'a1', 'a2']]);
eq('three neutral blocks break the passage', bounds(notes(a1, bridge, bridge, bridge, a2)), []);
eq('a subsection heading breaks the passage', bounds(notes(a1, bridge, '### Another subsection', a2)), []);
const b1 = reference('fx-b', 'b-start');
const b2 = reference('fx-b', 'b-end');
eq('a competing reference ends the current passage', bounds(notes(a1, bridge, a2, b1, bridge, b2)), [['auto-ref', 'fx-a', 'a1', 'a2'], ['auto-ref', 'fx-b', 'b-start', 'b-end']]);
eq('a mixed block leaves neither figure pinned', bounds(notes(a1, bridge, 'See {{fig:fx-a}} and {{fig:fx-b}}.', bridge, a2)), []);
eq('an exercise without visible links stops the passage', bounds(notes(a1, bridge, a2, ':::question New exercise\nFind the answer.\n:::', bridge, 'Read {{fig:fx-a}} again.')), [['auto-ref', 'fx-a', 'a1', 'a2']]);
eq('a named figure plus a multi-step trace qualifies', bounds(notes(a1, 'Find. The final value.', setupSteps)), [['auto-ref', 'fx-a', 'a1', 'work']]);
eq('an unlinked walk after a qualifying walk stays unpinned', bounds(notes(a1, setupSteps, setupSteps.replace('{#work}', '{#other-work}'))), [['auto-ref', 'fx-a', 'a1', 'work']]);
eq('a reference at the end of steps is still a lone mention', bounds(notes(':::steps Worked trace\n1. First step.\n2. Second step.\n3. Finish as shown in {{fig:fx-a}}.\n:::')), []);
eq('steps collect references inside separate visible items', bounds(notes(':::steps Worked trace {#work}\n1. From {{fig:fx-a}}, read the heading.\n2. Compare the rows.\n3. Read the last row in [the figure](#fig:fx-a?f=0.95).\n:::')), [['auto-ref', 'fx-a', 'work', 'work']]);
eq('a figure reference in a table cell is visible', bounds(notes(a1, bridge, '| Key | Value |\n| :- | :- |\n| A | [Figure](#fig:fx-a?f=0.95) |')), [['auto-ref', 'fx-a', 'a1', 'b4']]);
eq('a named figure followed by a substantial table walk qualifies', bounds(notes('Read each row from {{fig:fx-a}}. {#table-start}', '| Key | Value |\n| :- | :- |\n| A | First |\n| B | Second |\n| C | Third |')), [['auto-ref', 'fx-a', 'table-start', 'b3']]);
eq('links to another page do not count', bounds(notes(a1, bridge, '[Same id](../other/#fig:fx-a?f=0.95).')), []);
eq('forward introductions do not count', bounds(part([chapter, a1, bridge, a2, diagram('fx-a')].join('\n\n'))), []);
{
  const spans = resultOf(notes(a1, bridge, a2, '{pin:fx-a}', 'More from {{fig:fx-a}}. {#writer-a}')).stretches;
  eq('adjacent matches of both origins share one Hide chain', spans.map((s) => [s.origin, s.chain, s.adj]), [
    ['auto-ref', 0, false], ['writer', 0, true],
  ]);
}
eq('inline code and fenced code do not count', bounds(notes(a1, '`{{fig:fx-a}}` and `[the link](#fig:fx-a?f=0.95)`.', '```text\n{{fig:fx-a}}\n```')), []);
eq('recaps and hidden solutions do not count', bounds(notes(a1, ':::recap Recap\n{{fig:fx-a}}\n:::', ':::question Question\nA prompt.\n:::\n:::solution\n{{fig:fx-a}}\n:::')), []);
eq('a figure caption and note cannot contribute evidence', bounds(part([chapter, ':::diagram fx-a\n{{fig:fx-a}}.\n:::\n:::explain\n{{fig:fx-a}}.\n:::', bridge, a2].join('\n\n'))), []);
{
  const input = notes(
    '## Outer {pin:fx-b} {#outer}', a1, bridge, a2,
    '### Inner {pin:none} {#inner}', a1.replace('a1}', 'inner-a1}'), bridge, a2.replace('a2}', 'inner-a2}'),
    '### Outer resumes {#outer-again}', a1.replace('a1}', 'outer-a1}'), bridge, a2.replace('a2}', 'outer-a2}'),
    '## New section {#new}', a1.replace('a1}', 'new-a1}'), bridge, a2.replace('a2}', 'new-a2}'),
  );
  eq('writer pin and nested none override inference, then their scopes expire', bounds(input), [
    ['writer', 'fx-b', 'outer', 'a2'], ['writer', 'fx-b', 'outer-again', 'outer-a2'], ['auto-ref', 'fx-a', 'new-a1', 'new-a2'],
  ]);
  eq('writer stretch records its marker', resultOf(input).stretches[1]?.evidence, { markers: ['outer'] });
  eq('an empty forward marker still blocks inference inside its scope', bounds(notes('## Override {pin:fx-later} {#forward}', a1, bridge, a2, '## Later {#later}', diagram('fx-later'))), []);
}
{
  const input = notes('## Read it {pin:fx-a} {#read}', a2, bridge, bridge);
  eq('FP6 recognizes a query link in a writer stretch', checkPinMarkers(input).problems, []);
}
{
  const input = notes('## Later {#later}', 'This machine keeps three states here. {#machine}', bridge, a1);
  const r = checkPinMarkers(input);
  eq('writer advice locates possible unlinked reuse in a different subsection', [r.workList.length, r.workList[0]?.includes('#machine'), r.workList[0]?.includes('fx-b')], [2, true, true]);
  eq('writer advice does not fail the check', r.problems, []);
  const same = part([chapter, diagram('fx-b'), 'Practice these examples. '.repeat(210), 'This machine keeps three states here. {#machine}'].join('\n\n'));
  eq('writer advice can flag distant reuse in the same heading', checkPinMarkers(same, () => ({ w: 500, h: 30 })).workList.some((line) => line.includes('#machine')), true);
}

/* ------------------------------------------------------------ trailing stretches */

const trailing = (...blocks: string[]) => part([chapter, diagram('fx-a'), ...blocks].join('\n\n'));
const first = 'Start at the root. {#first}';
const second = 'Read the label on each edge. {#second}';
const third = 'Follow the path to the final leaf. {#third}';
const other = 'This paragraph introduces a new subject. {#other-body}';

eq('three body blocks after a figure and its note make a trailing stretch', bounds(trailing(
  ':::explain\nIts own note is part of the figure.\n:::', first, second, third,
)), [['auto-trailing', 'fx-a', 'first', 'third']]);
eq('a short trailing paragraph stays inline', bounds(trailing(first)), []);
eq('one paragraph can reach the trailing word threshold', bounds(trailing(`${'Follow the path. '.repeat(60)}{#long-prose}`)), [['auto-trailing', 'fx-a', 'long-prose', 'long-prose']]);
eq('a slightly shorter paragraph stays below the word threshold', bounds(trailing(`${'Follow the path. '.repeat(59)}{#short-prose}`)), []);
eq('a new heading stops the stretch', bounds(trailing(first, second, third, '### New topic', other, bridge, 'More text.')), [['auto-trailing', 'fx-a', 'first', 'third']]);
eq('a heading stops accumulation toward the threshold', bounds(trailing(first, second, '## New topic', third)), []);
eq('a new figure starts its own trailing passage', bounds(trailing(
  first, second, third, diagram('fx-b'), other, bridge, 'More text. {#other-end}',
)), [['auto-trailing', 'fx-a', 'first', 'third'], ['auto-trailing', 'fx-b', 'other-body', 'other-end']]);
eq('a short next figure still ends the previous figure’s passage', pinModel(trailing(first, second, third, diagram('fx-b'), other, bridge, 'More text.'), (id) =>
  id === 'fx-b' ? { w: 600, h: 120 } : null,
).result.stretches.map((s) => s.fig), ['fx-a']);
eq('a trailing passage ends with its source part', bounds([
  ...trailing(first, second),
  { file: 'next.md', text: [third, other, bridge].join('\n\n') },
]), []);
eq('a writer pin wins and changes the figure for the rest of the passage', bounds(part([
  chapter, diagram('fx-b'), diagram('fx-a'), first, second, third, '{pin:fx-b}', other, bridge, 'Finish. {#finish}',
].join('\n\n'))), [['auto-trailing', 'fx-a', 'first', 'third'], ['writer', 'fx-b', 'other-body', 'finish']]);
eq('none prevents the trailing pin and stops an earlier stretch', bounds(trailing(
  first, second, third, '{pin:none}', other, bridge, setupSteps,
)), [['auto-trailing', 'fx-a', 'first', 'third']]);
eq('none on a section suppresses a qualifying trailing passage', bounds(part([
  chapter, '## No pane {pin:none}', diagram('fx-a'), first, second, third,
].join('\n\n'))), []);
eq('a qualifying reference overrides only the overlapping blocks', bounds(trailing(
  '### Earlier figure', diagram('fx-b'), first, b1, bridge, b2, third,
)), [['auto-trailing', 'fx-b', 'first', 'first'], ['auto-ref', 'fx-b', 'b-start', 'b-end'], ['auto-trailing', 'fx-b', 'third', 'third']]);
eq('a different referenced figure wins over the nearer trailing figure', bounds(part([
  chapter, diagram('fx-b'), diagram('fx-a'), first, b1, bridge, b2, third,
].join('\n\n'))), [['auto-trailing', 'fx-a', 'first', 'first'], ['auto-ref', 'fx-b', 'b-start', 'b-end'], ['auto-trailing', 'fx-a', 'third', 'third']]);

const table = '| Edge | State |\n| :- | :- |\n| A | B |';
const worked = ':::example Worked example {#worked}\nUse the labelled path.\n:::';
const list = '- Read the root.\n- Read the branch.\n- Read the leaf.';
for (const [label, block] of [['a table', table], ['steps', setupSteps], ['a worked example', worked], ['a three-item list', list]]) {
  const spans = resultOf(trailing(block)).stretches;
  eq(`trailing ${label} qualifies by itself`, spans.map((s) => [s.origin, s.first === s.last]), [['auto-trailing', true]]);
}
eq('a two-item list alone is short', bounds(trailing('- Read the root.\n- Read the leaf.')), []);
eq('recap, terms, code and hidden answer text do not qualify a passage', bounds(trailing(
  first, ':::recap Revision\n' + list + '\n:::', '```text\n' + 'word '.repeat(200) + '\n```',
  ':::question Exercise\nOne short question.\n:::\n:::solution\n' + 'Word '.repeat(200) + '\n:::',
  ':::terms\n| Term | Also written as | Defined at | Card text |\n| :- | :- | :- | :- |\n| A | | #first | ' + 'Word '.repeat(200) + ' |\n:::',
)), []);
eq('a code block is excluded even inside a qualifying passage', bounds(trailing(
  first, second, '```text\nA code sample.\n```', third,
)), [['auto-trailing', 'fx-a', 'first', 'second'], ['auto-trailing', 'fx-a', 'third', 'third']]);
eq('unknown dimensions leave a drawable figure eligible', pinModel(trailing(first, second, third), () => null).result.stretches.length, 1);
eq('a 160px figure meets the height threshold', pinModel(trailing(first, second, third), () => ({ w: 600, h: 160 })).result.stretches.length, 1);
eq('a figure below the height threshold does not pin', pinModel(trailing(first, second, third), () => ({ w: 600, h: 159 })).result.stretches.length, 0);
eq('a graph can start a trailing stretch without an SVG', pinModel(part([
  chapter, ':::graph graph-a\nA graph.\n\n```json\n{"aspect":"wide"}\n```\n:::', first, second, third,
].join('\n\n')), () => undefined).result.stretches.map((s) => [s.origin, s.fig]), [['auto-trailing', 'graph-a']]);
{
  const input = trailing(first, second, third);
  const { counts, body, covered, figureCount } = checkPinMarkers(input);
  eq('counts and body coverage are computed from the selected stretches', [counts, body, covered, figureCount], [{ writer: 0, 'auto-ref': 0, 'auto-trailing': 1 }, 3, 3, 1]);
  eq('QA facts list a trailing stretch with bounds', pinFacts(input).includes('<auto-trailing> fx-a under #figures (automatic.md): #first "Start at the root." to #third "Follow the path to the final leaf."'), true);
}

console.log(`pin-markers.check: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
