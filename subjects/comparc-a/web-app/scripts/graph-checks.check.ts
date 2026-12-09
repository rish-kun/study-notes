// Self-check of scripts/graph-checks.ts, the graph rules G1 to G17
// (ratings/graphs/SPEC.md 8.4; no G18 since the decision of 2026-12-09):
// every rule fires on its case and its neighbours stay quiet, the rules are
// dormant without graphs, the fixture's own part files give no error, and the
// data table and the facts line read right. Run with plain node:
//
//   node web-app/scripts/graph-checks.check.ts
//
// fixtures/graphs/bad-graphs.md holds the cases: "%%part <file>" lines split
// it into part files, and a line that must raise rules ends with "%%G5" (or
// "%%G7,G16"); the annotations are stripped before the check, and the
// findings must be exactly the annotated ones. Exits 1 if any case fails.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STOCK_WHY, checkGraphs, graphFacts, tableLines } from './graph-checks.ts';
import type { GraphFile } from './graph-checks.ts';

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
function ok(name: string, cond: boolean, info = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `\n  ${info}` : ''}`);
  }
}

// the fixture's decks: L1 has 10 slides, L2 has 4 (fixtures/graphs/README.md)
const SLIDES = new Set([...Array.from({ length: 10 }, (_, k) => `L1-${k + 1}`), ...Array.from({ length: 4 }, (_, k) => `L2-${k + 1}`)]);
const CTX = { slideKeys: SLIDES, prefixOf: { 'bad1.md': 'bx-', 'bad2.md': 'by-', 'part1.md': 'gx-', 'part2.md': 'gy-' }, maxOwnGraphs: 3 };

/* ------------------------------------------------------------ the annotated cases */

const raw = fs.readFileSync(path.join(here, 'fixtures', 'graphs', 'bad-graphs.md'), 'utf8');
const files: GraphFile[] = [];
const want: string[] = [];
{
  let cur: { file: string; lines: string[] } | null = null;
  const all: { file: string; lines: string[] }[] = [];
  for (const line of raw.split('\n')) {
    const part = /^%%part\s+(\S+)\s*$/.exec(line);
    if (part) {
      cur = { file: part[1], lines: [] };
      all.push(cur);
      continue;
    }
    if (!cur) continue;
    const ann = /\s*%%(G\d+(?:,G\d+)*)\s*$/.exec(line);
    cur.lines.push(ann ? line.slice(0, ann.index) : line);
    if (ann) for (const r of ann[1].split(',')) want.push(`${cur.file}:${cur.lines.length}:${r}`);
  }
  for (const f of all) files.push({ file: f.file, text: f.lines.join('\n') });
}
const res = checkGraphs(files, CTX);
const got = res.problems.map((p) => `${p.file}:${p.line}:${p.rule}`);
const sort = (a: string[]) => [...a].sort((x, y) => x.localeCompare(y, 'en', { numeric: true }));
eq('the annotated findings, exactly', sort(got), sort(want));
if (sort(got).join() !== sort(want).join()) {
  for (const p of res.problems) if (!want.includes(`${p.file}:${p.line}:${p.rule}`)) console.log(`  extra   ${p.file}:${p.line} ${p.rule} ${p.level}: ${p.msg}`);
  for (const w of want) if (!got.includes(w)) console.log(`  missing ${w}`);
}
// every rule is exercised
for (const r of ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10', 'G11', 'G12', 'G13', 'G14', 'G15', 'G16', 'G17']) ok(`${r} has a case`, want.some((w) => w.endsWith(`:${r}`)));
// levels: G10 to G14 and G17 warn, G15 and G16 read, the rest error (an alias is a G1 warning)
const level = (rule: string) => [...new Set(res.problems.filter((p) => p.rule === rule).map((p) => p.level))].sort();
for (const r of ['G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9']) eq(`${r} is an error`, level(r), ['error']);
for (const r of ['G10', 'G11', 'G12', 'G13', 'G14', 'G17']) eq(`${r} is a warning`, level(r), ['warn']);
for (const r of ['G15', 'G16']) eq(`${r} is a read item`, level(r), ['read']);
eq('G1 is an error, the alias a warning', level('G1'), ['error', 'warn']);
eq('the count of graphs and own graphs', [res.graphs.length, res.own], [31, 7]);
ok('a message names the position of a bad expression', res.problems.some((p) => p.rule === 'G4' && /unknown name "Q" at character 14/.test(p.msg)));
ok('a control character names the doubled backslash', res.problems.some((p) => p.rule === 'G4' && /two backslashes/.test(p.msg)));
ok('the stock phrase list holds "visual aid"', STOCK_WHY.includes('visual aid'));

/* ------------------------------------------------------------ dormancy and links without graphs */

{
  const plain = checkGraphs([{ file: 'p.md', text: '# T {#t}\n\nNo graph here. A link [x](#fig:t-a) without a query is not a graph link.\n' }], CTX);
  eq('dormant without graphs', plain.problems, []);
  const stray = checkGraphs([{ file: 'p.md', text: '# T {#t}\n\nA [link](#fig:t-a?k=1) that sets a slider of no graph.\n' }], CTX);
  eq('a slider link with no graph in the project', stray.problems.map((p) => `${p.line}:${p.rule}`), ['3:G5']);
}

/* ------------------------------------------------------------ the fixture's own parts */

const FIX = path.join(here, 'fixtures', 'graphs');
const parts = ['part1.md', 'part2.md'].filter((f) => fs.existsSync(path.join(FIX, f))).map((f) => ({ file: f, text: fs.readFileSync(path.join(FIX, f), 'utf8') }));
if (parts.length === 2) {
  const r = checkGraphs(parts, CTX);
  eq('the fixture parts have no graph error', r.problems.filter((p) => p.level === 'error').map((p) => `${p.file}:${p.line} ${p.rule} ${p.msg}`), []);
  ok('the fixture has its graphs', r.graphs.length >= 20, `${r.graphs.length} graphs`);
  const facts = graphFacts(parts) || '';
  ok('the facts name gx-curve, gx-data, gx-stack and the far pin', /<gfn> gx-curve/.test(facts) && /<gdata> gx-data/.test(facts) && /<gbars> gx-bars|<gbars> gx-stack/.test(facts) && /<gpin> gx-curve under #gx-far/.test(facts), facts);
  // the table the page shows: the notes' own numbers
  const curve = r.graphs.find((g) => g.id === 'gx-curve');
  ok('gx-curve can be drawn', !!curve?.spec);
  if (curve?.spec) {
    const t = tableLines(curve.spec);
    ok('gx-curve table: P = 16 gives 4.00', t.some((l) => /^16\s+4\.00$/.test(l.trim())), t.join('\n'));
  }
  const stack = r.graphs.find((g) => g.id === 'gx-stack');
  if (stack?.spec) {
    const t = tableLines(stack.spec);
    ok('gx-stack table: the three parts of the first machine', t.some((l) => /As given\s+2\.000\s+0\.800\s+0\.576/.test(l)), t.join('\n'));
  }
} else console.log('note  fixtures/graphs/part1.md and part2.md not found: the fixture part checks are skipped');

console.log(`graph checks: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
