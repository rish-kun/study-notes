// Node test for the {pin:...} markers (src/lib/parser.ts) and the section pin
// stretches (buildPinStretches, the pure core that content.ts feeds with the
// document): grammar, placement, the three scopes, nesting, none, a figure in
// its own stretch, a forward pin, chains and neighbours, withoutPinMarkers
// keeping line numbers, and the slide markers of a file that has both kinds.
// subjects/comparc-a/ratings/section-pins/SPEC.md sections 2 and 9.1.
// Run with plain node (v23.6 or newer strips the types):
//
//   node web-app/scripts/test-pin-markers.ts
//
// Exits 1 after printing every failure.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildPinStretches,
  buildSlideMap,
  parseInline,
  parseMarkdown,
  parsePinBody,
  pinMarkerLine,
  plainBlocks,
  plainInline,
  takePin,
  withoutPinMarkers,
} from '../src/lib/parser.ts';
import type { Block, PinItem, SlideItem } from '../src/lib/parser.ts';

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

/* ------------------------------------------------------------ grammar */

eq('none', parsePinBody('none'), '');
eq('an id', parsePinBody('p3-datapath'), 'p3-datapath');
eq('forgiving: spaces, upper case NONE and id', [parsePinBody(' NONE '), parsePinBody(' P3-Datapath ')], ['', 'p3-datapath']);
eq('a comma list is malformed (reserved for a later version)', parsePinBody('p3-a,p3-b'), null);
eq('empty, digits first, other characters', [parsePinBody(''), parsePinBody('3p'), parsePinBody('p3_a'), parsePinBody('p3 a')], [null, null, null, null]);
eq('marker line', pinMarkerLine('{pin:p3-a}'), { pin: 'p3-a' });
eq('marker line, tolerant', pinMarkerLine('  { pin : none }  '), { pin: '' });
eq('malformed marker line', pinMarkerLine('{pin:a,b}'), { pin: null });
eq('not a marker line', [pinMarkerLine('text {pin:p3-a}'), pinMarkerLine('{slides:L1-2}')], [null, null]);
eq('takePin on a heading', takePin('Tracing lw {slides:M3-14} {pin:m3-datapath} {#m3-trace-lw}'), ['Tracing lw {slides:M3-14}  {#m3-trace-lw}', 'm3-datapath']);
eq('takePin: the first well formed marker wins, every marker is cut', takePin('A {pin:a,b} {pin:p-x} {pin:p-y}'), ['A   ', 'p-x']);
eq('takePin: nothing to take', takePin('Plain {#id}'), ['Plain {#id}', undefined]);
eq('inline marker removed', plainInline(parseInline('a {pin:p3-a} b')), 'a b');
eq('inline marker at start removed', plainInline(parseInline('{pin:none} b')), 'b');
eq('code span keeps it', plainInline(parseInline('`{pin:p3-a}`')), '{pin:p3-a}');
eq('escaped brace keeps it', plainInline(parseInline('\\{pin:p3-a}')), '{pin:p3-a}');

/* ------------------------------------------------------------ fixture */

const md = fs.readFileSync(path.join(here, 'fixtures', 'pin-markers.md'), 'utf8');
const blocks = parseMarkdown(md);

// Nothing of a marker survives anywhere in the model.
eq('no marker text left in the model', /pin\s*:/i.test(JSON.stringify(blocks.filter((b) => b.t !== 'code'))), false);
eq('the code fence keeps its text', (blocks.find((b) => b.t === 'code') as Extract<Block, { t: 'code' }>).v, '{pin:p1-own}');
const call = blocks.find((b) => b.t === 'callout') as Extract<Block, { t: 'callout' }>;
eq('marker on a directive line is removed, not applied', [call.title, call.pin], ['Title', undefined]);

const brief = (b: Block) => [b.t === 'heading' ? `h${b.level}:${b.aid}` : b.aid || b.t, b.pin === undefined ? '-' : b.pin || 'none'];
eq('blocks that carry a marker', blocks.filter((b) => b.pin !== undefined).map(brief), [
  ['h2:own', 'p1-own'],
  ['h3:own-inner', 'none'],
  ['p-lone-1', 'p1-early'],
  ['p-lone-3', 'none'],
  ['p-lone-4', 'p1-early'],
  ['h2:chain-a', 'p1-early'],
  ['h2:chain-b', 'p1-early'],
  ['h3:nb-1', 'p1-early'],
  ['h3:nb-2', 'p1-own'],
  ['h2:fwd', 'p1-late'],
  ['h3:empty', 'p1-own'],
  ['h2:unknown', 'p1-nothing'],
  ['p-tol-1', 'p1-early'],
]);
eq('heading text without the markers', (blocks.find((b) => b.aid === 'own') as Extract<Block, { t: 'heading' }>).text, 'Own Figure');

// a marker above a figure belongs to the pair; between figure and note it still applies to it (FP1 reports it)
{
  const b = parseMarkdown(':::diagram p-a\nCap.\n:::\n\n{pin:p-z}\n\n:::explain\nNote.\n:::\n\n{pin:p-y}\n\n:::question Q\nBody.\n:::\n:::solution\nSol.\n:::\n');
  eq('a pin before a figure or a question goes to the pair', b.map((x) => [x.t, x.pin ?? '-']), [
    ['figure', 'p-z'],
    ['qa', 'p-y'],
  ]);
}
eq('a marker inside a directive body is dropped', parseMarkdown(':::steps S\n\n{pin:p-a}\n\nStep.\n:::\n').map((x) => x.pin ?? '-'), ['-']);
eq('two lone markers in a row: the later wins', parseMarkdown('{pin:p-a}\n\n{pin:p-b}\n\nText.\n').map((x) => x.pin), ['p-b']);
eq("a heading's own marker wins over a lone one above it", parseMarkdown('{pin:p-a}\n\n### H {pin:p-b}\n').map((x) => x.pin), ['p-b']);
eq('a lone marker right after a paragraph line still starts a block (FP1 asks for the blank line)', parseMarkdown('Text\n{pin:p-a}\nMore.\n').map((x) => [x.t, x.pin ?? '-']), [
  ['p', '-'],
  ['p', 'p-a'],
]);

/* ------------------------------------------------------------ stretches */

// Group like content.ts: "#" and "##" headings open groups; DOM ids are the
// explicit ids, else "b<n>".
function itemsOf(list: Block[]): PinItem[] {
  const items: PinItem[] = [];
  let secId = '';
  let nb = 0;
  for (const b of list) {
    if (b.t === 'heading' && b.level <= 2) {
      secId = b.aid || '';
      items.push({ id: secId, secId, shown: true, level: b.level, pin: b.pin });
      continue;
    }
    items.push({
      id: b.aid || `b${++nb}`,
      secId,
      shown: b.t !== 'hr' && b.t !== 'meta' && b.t !== 'terms',
      level: b.t === 'heading' ? 3 : undefined,
      pin: b.pin,
      fig: b.t === 'figure' ? b.id : undefined,
    });
  }
  return items;
}

const items = itemsOf(blocks);
const r = buildPinStretches(items);
eq(
  'stretches: figure, elements, own, adjacent, chain',
  r.stretches.map((s) => [s.fig, s.ids.join(' '), s.own ? 'own' : 'far', s.adj ? 'adj' : '-', s.chain]),
  [
    ['p1-own', 'p-own-1 p-own-2', 'own', '-', 0], // the figure is pinned only after itself; ### none ends it
    ['p1-own', 'own-back p-back', 'own', '-', 1], // the outer pin applies again after the ### none
    ['p1-early', 'p-lone-1 p-lone-2', 'far', '-', 2], // a lone marker, ended early by {pin:none}
    ['p1-early', 'p-lone-4', 'far', '-', 3], // a lone marker, ended by the ### heading
    ['p1-early', 'chain-a p-chain-1', 'far', '-', 4], // two ## in a row with one figure: a chain
    ['p1-early', 'chain-b p-chain-2', 'far', 'adj', 4],
    ['p1-early', 'nb-1 p-nb-1', 'far', '-', 6], // two ### neighbours with two figures
    ['p1-own', 'nb-2 p-nb-2', 'far', 'adj', 7],
    ['p1-own', 'empty', 'far', '-', 8], // a heading followed at once by a heading (rule FP3)
    ['p1-early', 'p-tol-1 b4 b5 p-tol-2', 'far', '-', 9], // the tolerant marker; the malformed one changes nothing
  ],
);
// the shown elements around each stretch (the tracker's extents): the own
// figure directly above leads it; the element after it ends it
eq(
  'stretches: the element before, lead, the element after',
  r.stretches.map((s) => [s.ids[0], s.before, s.lead ? 'lead' : '-', s.after]),
  [
    ['p-own-1', 'b2', 'lead', 'own-inner'], // b2 is the p1-own diagram
    ['own-back', 'p-inner', '-', 'lone'],
    ['p-lone-1', 'p-lone-0', '-', 'p-lone-3'],
    ['p-lone-4', 'p-lone-3', '-', 'lone-sub'],
    ['chain-a', 'p-lone-5', '-', 'chain-b'],
    ['chain-b', 'p-chain-1', '-', 'nb'],
    ['nb-1', 'p-nb-0', '-', 'nb-2'],
    ['nb-2', 'p-nb-1', '-', 'fwd'],
    ['empty', 'b3', '-', 'after'], // b3 is the p1-late diagram: another figure, so no lead
    ['p-tol-1', 'tolerant', '-', ''], // the last stretch of the file
  ],
);
{
  const b = itemsOf(parseMarkdown('# C {#c}\n\nText. {#t}\n\n:::diagram p-a\nCap.\n:::\n\n{pin:p-a}\n\nOne. {#one}\n\nTwo. {#two}\n'));
  const rr = buildPinStretches(b);
  eq('a lone marker under its figure: lead; the last block of the page: no element after', rr.stretches.map((s) => [s.ids.join(' '), s.before, s.lead, s.after]), [['one two', 'b1', true, '']]);
}
eq('stretchOf', [r.stretchOf['p-own-2'], r.stretchOf['chain-b'], r.stretchOf['p-lone-3'], r.stretchOf['p-own-0']], [0, 5, undefined, undefined]);
eq('the figure is never pinned at or above its own place', [r.stretchOf['own'], r.stretchOf['b2']], [undefined, undefined]);
eq('unknown ids', r.unknown, ['p1-nothing']);
eq('forward', r.forward, [{ fig: 'p1-late', at: 'fwd' }]);
eq('empty', r.empty, []);
const mk = (at: string) => r.marks.find((m) => m.at === at)!;
eq('marks: kind, in force, blocks', ['own', 'own-inner', 'p-lone-3', 'empty', 'unknown', 'p-lone-4'].map((a) => [a, mk(a).kind, mk(a).inForce ?? '-', mk(a).blocks]), [
  ['own', 'fig', '-', 3], // p-own-1, p-own-2, p-back (own-back is a heading)
  ['own-inner', 'none', 'p1-own', 0],
  ['p-lone-3', 'none', 'p1-early', 0],
  ['empty', 'fig', '-', 0],
  ['unknown', 'unknown', '-', 0],
  ['p-lone-4', 'fig', '', 1],
]);

// a marker on "#" is ignored; an own figure that is the last block pins nothing (empty)
{
  const b = parseMarkdown('# C {pin:p-a} {#c}\n\n:::diagram p-a\nCap.\n:::\n\nText.\n\n## S {pin:p-b} {#s}\n\nBefore.\n\n:::diagram p-b\nCap.\n:::\n');
  const rr = buildPinStretches(itemsOf(b));
  eq('a "#" marker is ignored; an own figure at the end pins nothing', [rr.stretches.length, rr.marks.map((m) => m.kind), rr.empty], [0, ['ignored', 'fig'], ['s']]);
}
// figures across files: positions are over every item of the page
{
  const a = itemsOf(parseMarkdown('# A {#a}\n\n:::diagram p-x\nCap.\n:::\n'));
  const b = itemsOf(parseMarkdown('# B {#b}\n\n## S {pin:p-x} {#s}\n\nReads it. {#r}\n'));
  const rr = buildPinStretches([...a, ...b]);
  eq('a figure of an earlier part file', rr.stretches.map((s) => [s.fig, s.ids.join(' '), s.own]), [['p-x', 's r', false]]);
  const rf = buildPinStretches([...b, ...a]);
  eq('a figure of a later part file is a forward pin', rf.forward, [{ fig: 'p-x', at: 's' }]);
}
// known: an id with no drawing in the page is unknown
eq('known filters ids', buildPinStretches(items, (f) => f !== 'p1-early').unknown, ['p1-early', 'p1-nothing']);

/* ------------------------------------------------------------ withoutPinMarkers */

const plain = withoutPinMarkers(md);
eq('line count kept', plain.split('\n').length, md.split('\n').length);
eq('lone marker lines become empty, heading markers are cut', [plain.split('\n')[11], plain.split('\n')[41]], ['## Own Figure {slides:L8-13} {#own}', '']);
eq('the code fence is untouched', plain.includes('```text\n{pin:p1-own}\n```'), true);
eq('no marker outside code and running text', plain.replace(/```text\n\{pin:p1-own\}\n```/, '').split('\n').filter((l) => /\{\s*pin\s*:/i.test(l)), [
  'Pinned, two {pin:p1-own} in running text is removed. {#p-lone-2}',
  ':::keyidea Title {pin:p1-own}',
]);
eq('a file without markers is returned as it is', withoutPinMarkers('# A\n\nText {slides:L1-1}\n') === '# A\n\nText {slides:L1-1}\n', true);
eq('the parse of the filtered file has the same blocks, minus the pins', JSON.stringify(parseMarkdown(plain)), JSON.stringify(blocks.map(({ pin: _pin, ...rest }) => rest)));

/* ------------------------------------------------------------ both markers */

// The slide map of a file with pin markers is the slide map of the same file without them.
function slideItems(list: Block[]): SlideItem[] {
  return itemsOf(list).map((it, k) => ({ id: it.id, secId: it.secId, sl: list[k].sl, shown: it.shown, heading: !!it.level, text: () => plainBlocks([list[k]]) }));
}
{
  const withPins = buildSlideMap(slideItems(blocks));
  const without = buildSlideMap(slideItems(parseMarkdown(plain)));
  eq('slide runs unchanged by pin markers', withPins.runs.map((x) => [x.set.join(','), x.ids.join(' ')]), without.runs.map((x) => [x.set.join(','), x.ids.join(' ')]));
  eq('slide places unchanged by pin markers', withPins.places, without.places);
}
// the slide marker fixture of test-slide-markers.ts with pin markers added keeps its slide sets
{
  const sm = fs.readFileSync(path.join(here, 'fixtures', 'slides-markers.md'), 'utf8');
  const added = sm
    .replace('## First Method (FM) {slides:L8-13}', '## First Method (FM) {slides:L8-13} {pin:p1-sample-graph}')
    .replace('\n{slides:none}\n', '\n{slides:none}\n\n{pin:none}\n')
    .replace('## Best Method (BM) {slides:L8-27} {#best}', '## Best Method (BM) {slides:L8-27} {pin:p1-sample-graph} {#best}');
  const a = parseMarkdown(sm).map((b) => [b.t, b.sl === undefined ? '-' : b.sl.join(','), b.aid || '']);
  const b = parseMarkdown(added).map((x) => [x.t, x.sl === undefined ? '-' : x.sl.join(','), x.aid || '']);
  eq('slide marker fixture: same blocks and slide sets with pin markers added', b, a);
  eq('slide marker fixture: the pins are there', parseMarkdown(added).filter((x) => x.pin !== undefined).length, 3);
}

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
