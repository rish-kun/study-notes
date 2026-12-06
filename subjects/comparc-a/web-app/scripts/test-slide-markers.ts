// Node test for the {slides:...} markers (parser.ts) and the slide map
// (buildSlideMap, the pure core that content.ts feeds with the document).
// Run with plain node (v23.6 or newer strips the types):
//
//   node web-app/scripts/test-slide-markers.ts
//
// Exits 1 on the first failed group, after printing every failure.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSlideMap,
  normSlideKey,
  parseInline,
  parseMarkdown,
  parseSlideSet,
  plainBlocks,
  plainInline,
  slideMarkerLine,
  notesOnlyFallbacks,
  takeSlides,
} from '../src/lib/parser.ts';
import { commitRule } from '../src/lib/slideCommit.ts';
import type { SlideCommitState } from '../src/lib/slideCommit.ts';
import type { Block, SlideItem } from '../src/lib/parser.ts';
import { appConfig, LECTURE_ID } from './project-env.ts';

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

eq('none', parseSlideSet('none'), []);
eq('single', parseSlideSet('L8-12'), ['L8-12']);
eq('list keeps order', parseSlideSet('L8-20,L8-17'), ['L8-20', 'L8-17']);
eq('range', parseSlideSet('L8-14..16'), ['L8-14', 'L8-15', 'L8-16']);
eq('range with lecture on both ends', parseSlideSet('L9-3..L9-5'), ['L9-3', 'L9-4', 'L9-5']);
eq('mixed, duplicates dropped', parseSlideSet('L9-30,L9-29..31'), ['L9-30', 'L9-29', 'L9-31']);
eq('tolerant of case, padding, spaces', parseSlideSet(' l8-03 , L9-1 .. 2 '), ['L8-3', 'L9-1', 'L9-2']);
eq('lecture 0 (a course that counts from Module 0)', parseSlideSet('L0-1'), ['L0-1']);
eq('bad lecture 100', parseSlideSet('L100-1'), null);
eq('lecture 00 or 05 (leading zero)', [parseSlideSet('L00-1'), parseSlideSet('L05-1'), normSlideKey('M05-2')], [null, null, null]);
eq('M0 range and padding', [parseSlideSet('m0-02..4'), normSlideKey('m0-007')], [['M0-2', 'M0-3', 'M0-4'], 'M0-7']);
eq('M0 marker line', slideMarkerLine('{slides:M0-1,N0-3}'), { set: ['M0-1', 'N0-3'] });
eq('LECTURE_ID grammar', ['M0', 'L3', 'W12', 'LEC99', 'M00', 'M05', 'L100', 'ABCDE1', 'm0'].map((s) => LECTURE_ID.test(s)), [true, true, true, true, false, false, false, false, false]);
{
  const app = appConfig({
    lectures: [{ id: 'M0', deck: { pdf: '/Users/x/course/module 0.pdf', pages: 2, render: [1280, 720] } }],
    sources: [
      { id: 'N0', unit: 'M0', kind: 'pages', label: 'Module 0 notes', pdf: '/Users/x/course/module 0 - notes.pdf', pages: 3, render: [1000, 1414], cover: 'all', show: 'link' },
      { id: 'B1', unit: 'M0', kind: 'pages', label: 'Book', pdf: '/Users/x/course/book.pdf', pages: 300, render: [1000, 1414], cover: 'none', show: 'cite' },
    ],
    paths: { decks: '/Users/x/course' },
  } as never);
  eq('appConfig keeps no PDF path (lectures and sources)', /\/Users\/|\.pdf/.test(JSON.stringify(app)), false);
  eq('appConfig keeps link sources only, with their pages and label', (app.sources as { id: string; pages: number; label: string }[]).map((s) => [s.id, s.pages, s.label]), [['N0', 3, 'Module 0 notes']]);
}
eq('L6 single', parseSlideSet('L6-12'), ['L6-12']);
eq('L7 last slide', parseSlideSet('L7-93'), ['L7-93']);
eq('L7 range', parseSlideSet('L7-40..42'), ['L7-40', 'L7-41', 'L7-42']);
eq('other lecture ids (1 to 4 letters, then 0 to 99)', parseSlideSet('W12-3,ch4-1..2,LEC9-120'), ['W12-3', 'CH4-1', 'CH4-2', 'LEC9-120']);
eq('too many letters', parseSlideSet('WEEKS1-2'), null);
eq('L6 and L7 in one list', parseSlideSet('L6-37,L7-1'), ['L6-37', 'L7-1']);
eq('range across L6 and L7', parseSlideSet('L6-37..L7-1'), null);
eq('normSlideKey L6, L7', [normSlideKey('l7-093'), normSlideKey('L6-1'), normSlideKey('L7')], ['L7-93', 'L6-1', null]);
eq('slide 0', parseSlideSet('L8-0'), null);
eq('descending range', parseSlideSet('L8-5..3'), null);
eq('range across lectures', parseSlideSet('L8-37..L9-2'), null);
eq('empty', parseSlideSet(''), null);
eq('trailing comma', parseSlideSet('L8-1,'), null);
eq('word', parseSlideSet('L8-bad'), null);
eq('normSlideKey', [normSlideKey('l9-007'), normSlideKey('L9-x'), normSlideKey('L8-0')], ['L9-7', null, null]);
eq('marker line', slideMarkerLine('  {slides:L8-1..2}  '), { set: ['L8-1', 'L8-2'] });
eq('malformed marker line', slideMarkerLine('{slides:L8-}'), { set: null });
eq('not a marker line', slideMarkerLine('text {slides:L8-1}'), null);
eq('takeSlides', takeSlides("Key Idea {slides:L8-16} {#key-idea}"), ["Key Idea  {#key-idea}", ['L8-16']]);
eq('inline marker removed', plainInline(parseInline('a {slides:L8-1} b')), 'a b');
eq('inline marker at start removed', plainInline(parseInline('{slides:none} b')), 'b');
eq('code span keeps it', plainInline(parseInline('`{slides:L8-1}`')), '{slides:L8-1}');
eq('escaped brace keeps it', plainInline(parseInline('\\{slides:L8-1}')), '{slides:L8-1}');

/* ------------------------------------------------------------ fixture */

const md = fs.readFileSync(path.join(here, 'fixtures', 'slides-markers.md'), 'utf8');
const blocks = parseMarkdown(md);

// Nothing of a marker survives anywhere in the model.
const dump = JSON.stringify(blocks);
eq('no marker text left in the model', /slides\s*:/i.test(dump), false);
eq('no "{" marker brace left in plain text', /\{[^}]*\}/.test(plainBlocks(blocks)), false);

const brief = (b: Block) => {
  const t = b.t === 'heading' ? `h${b.level}:${b.text}` : b.t === 'p' ? 'p:' + plainInline(b.inl).slice(0, 23) : b.t;
  return [t, b.sl === undefined ? '-' : b.sl.join(',') || 'none', b.aid || ''];
};
eq('blocks with their markers', blocks.map(brief), [
  ['h1:Opening Chapter', 'L8-12', 'opening'],
  ['p:Opening paragraph of th', '-', ''],
  ['h2:First Method (FM)', 'L8-13', ''],
  ['p:The first method keeps ', '-', ''],
  ['figure', 'L8-14,L8-15,L8-16', ''],
  ['p:The reason is that the ', 'none', ''],
  ['p:A paragraph that runs o', '-', ''],
  ['p:the marker above split ', 'L8-20,L8-17', ''],
  ['h3:In short', '-', ''],
  ['p:Still on slides 20 and ', '-', ''],
  ['h3:Own marker', 'L8-21', ''],
  ['list', '-', ''],
  ['table', 'none', ''],
  ['callout', '-', ''],
  ['p:Two markers in a row: t', 'L8-25', ''],
  ['h2:Best Method (BM)', 'L8-27', 'best'],
  ['p:Heading marker wins ove', '-', ''],
  ['qa', 'L8-28', ''],
  ['p:A malformed marker is r', '-', ''],
  ['h2:Next section', 'L8-28', ''],
  ['p:Same slide again in a n', '-', ''],
  ['p:Case, padding and space', 'L8-29,L9-1,L9-2', ''],
  ['h2:Third Topic', 'L7-40,L7-41,L7-42', 'p7-third-topic'],
  ['p:Items for case A.', '-', ''],
  ['p:Both lectures in one li', 'L6-37,L7-93', ''],
]);

const fig = blocks.find((b) => b.t === 'figure') as Extract<Block, { t: 'figure' }>;
eq('marker inside an explain body is dropped', plainBlocks(fig.explain || []), 'Reading the diagram.');
const call = blocks.find((b) => b.t === 'callout') as Extract<Block, { t: 'callout' }>;
eq('marker on a directive line is removed', call.title, 'Key idea title');
const tbl = blocks.find((b) => b.t === 'table') as Extract<Block, { t: 'table' }>;
eq('marker in a table cell is removed', plainInline(tbl.head[1].inl), 'Note');
const h3 = blocks.find((b) => b.t === 'heading' && b.level === 3 && b.sl) as Extract<Block, { t: 'heading' }>;
eq('heading text without the marker', h3.text, 'Own marker');

/* ------------------------------------------------------------ slide map */

// Group like content.ts: "#" and "##" headings open groups; every element
// gets a DOM id ("b<n>" for blocks, a slug for headings).
const items: SlideItem[] = [];
let secId = '';
let nb = 0;
for (const b of blocks) {
  if (b.t === 'heading' && b.level <= 2) {
    secId = b.aid || b.text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    items.push({ id: secId, secId, sl: b.sl, shown: true, heading: true, text: () => b.text });
    continue;
  }
  const id = b.t === 'heading' ? 'h-' + b.text.toLowerCase().replace(/[^a-z0-9]+/g, '-') : `b${++nb}`;
  items.push({ id, secId, sl: b.sl, shown: b.t !== 'hr' && b.t !== 'meta', heading: b.t === 'heading', text: () => plainBlocks([b]) });
}

const catalogue = new Set<string>([...Array.from({ length: 38 }, (_, k) => `L8-${k + 1}`), 'L9-1', 'L6-37', 'L7-40', 'L7-41', 'L7-42', 'L7-93']);
const map = buildSlideMap(items, (k) => catalogue.has(k));

eq(
  'runs',
  map.runs.map((r) => [r.secId, r.set.join(',') || 'none', r.ids.join(' ')]),
  [
    ['opening', 'L8-12', 'opening b1'],
    ['first-method-fm-', 'L8-13', 'first-method-fm- b2'],
    ['first-method-fm-', 'L8-14,L8-15,L8-16', 'b3'],
    ['first-method-fm-', 'none', 'b4 b5'],
    ['first-method-fm-', 'L8-20,L8-17', 'b6 h-in-short b7'],
    ['first-method-fm-', 'L8-21', 'h-own-marker b8'],
    ['first-method-fm-', 'none', 'b9 b10'],
    ['first-method-fm-', 'L8-25', 'b11'],
    ['best', 'L8-27', 'best b12'],
    ['best', 'L8-28', 'b13 b14'],
    ['next-section', 'L8-28', 'next-section b15'],
    ['next-section', 'L8-29,L9-1', 'b16'],
    ['p7-third-topic', 'L7-40,L7-41,L7-42', 'p7-third-topic b17'],
    ['p7-third-topic', 'L6-37,L7-93', 'b18'],
  ],
);
eq('first and last of a run', [map.runs[4].first, map.runs[4].last], ['b6', 'b7']);
eq('runOf', [map.runOf['b7'], map.runOf['best'], map.runOf['b16']], [4, 8, 11]);
eq('unknown keys', map.unknown, ['L9-2']);
eq('slide 28 has two places (one per section)', (map.places['L8-28'] || []).map((p) => [p.bid, p.secId]), [
  ['b13', 'best'],
  ['next-section', 'next-section'],
]);
eq('a multi slide set gives each slide a place', ['L8-14', 'L8-15', 'L8-16'].map((k) => (map.places[k] || []).length), [1, 1, 1]);
eq('excerpt skips the heading', map.places['L8-21'][0].excerpt, 'item one item two');
eq('excerpt of a heading only run falls back to it', map.places['L8-12'][0].excerpt, 'Opening paragraph of the chapter, on the title slide.');
eq('none is not a place', Object.keys(map.places).includes(''), false);
eq('unmapped slide has no place', map.places['L8-30'], undefined);

/* ------------------------------------------------- notes only fallback */

// Regression (QA 3a): after a jump into a {slides:none} passage the card kept
// a slide of another lecture. A notes only passage shows the nearest earlier
// slide of its own lecture, or the deck's first slide before any of them.
const fbRuns = [
  { set: ['L3-41'], lec: 'L3' },
  { set: ['L3-42'], lec: 'L3' },
  { set: [], lec: 'L3' },
  { set: [], lec: 'L5' },
  { set: ['L5-26', 'L5-27'], lec: 'L5' },
  { set: [], lec: 'L5' },
  { set: ['L4-9', 'L5-30'], lec: 'L5' },
  { set: [], lec: 'L5' },
  { set: [], lec: 'L4' },
];
const fbLec = (k: string) => k.split('-')[0];
const fb = notesOnlyFallbacks(fbRuns, fbLec, (lec) => (lec === 'L4' ? undefined : `${lec}-1`));
eq(
  'fallback per run',
  fb.map((b) => [b.key, b.keep.join(',')]),
  [
    ['', ''],
    ['', ''],
    ['L3-42', 'L3-42'],
    ['L5-1', 'L5-1'],
    ['', ''],
    ['L5-26', 'L5-26,L5-27'],
    ['', ''],
    ['L5-30', 'L5-30'],
    ['', ''],
  ],
);
eq('fallback never names another lecture', fb.every((b, i) => !b.key || fbLec(b.key) === fbRuns[i].lec), true);

const st = (o: Partial<SlideCommitState>): SlideCommitState => ({ key: '', set: [], i: -1, mode: 'follow', none: false, readKey: '', ...o });
const atL3 = st({ key: 'L3-42', set: ['L3-42'], i: 0, readKey: 'L3-42' });
eq('jump from L3 42 into an L5 notes only passage shows L5', commitRule(atL3, [], fb[5].key, fb[5].keep), {
  set: [],
  i: -1,
  none: true,
  readKey: 'L5-26',
  key: 'L5-26',
});
eq('jump into L5 before any L5 slide shows the L5 deck start', commitRule(atL3, [], fb[3].key, fb[3].keep).key, 'L5-1');
eq(
  'reading on from a stepped slide keeps it',
  commitRule(st({ key: 'L5-27', set: ['L5-26', 'L5-27'], i: 1, readKey: 'L5-26' }), [], fb[5].key, fb[5].keep).key,
  'L5-27',
);
eq(
  'reading on from the slide keeps it (scroll, no jump)',
  commitRule(st({ key: 'L3-42', set: ['L3-42'], i: 0, readKey: 'L3-42' }), [], fb[2].key, fb[2].keep).key,
  'L3-42',
);
eq(
  'jump back from a later slide of the same lecture shows the earlier one',
  commitRule(st({ key: 'L5-40', set: ['L5-40'], i: 0, readKey: 'L5-40' }), [], fb[5].key, fb[5].keep).key,
  'L5-26',
);
eq(
  'held slide stays held, the reading position moves',
  commitRule(st({ key: 'L3-10', mode: 'held', readKey: 'L3-42' }), [], fb[5].key, fb[5].keep),
  { set: [], i: -1, none: true, readKey: 'L5-26' },
);
eq('no fallback known: the shown slide stays', commitRule(atL3, [], fb[8].key, fb[8].keep).key, 'L3-42');
eq('a run with slides shows its first', commitRule(atL3, ['L5-26', 'L5-27']), { set: ['L5-26', 'L5-27'], key: 'L5-26', i: 0, none: false, readKey: 'L5-26' });

/* ------------------------------------------------------------ empty */

const empty = buildSlideMap(
  parseMarkdown('# A\n\nText.\n\n## B\n\nMore.\n').map((b, k) => ({ id: `e${k}`, secId: 's', sl: b.sl, shown: true })),
);
eq('no markers: one notes only run', empty.runs.map((r) => [r.set.length, r.ids.length]), [[0, 4]]);

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
