// Tests of the course plan rules of check-content.ts and slide-audit.ts
// (references/COURSE_INTAKE.md): S3 on an instructor notes page, CP0, CP1,
// CP3, CP4, CP5, CP6, CP7 and S9, one passing and one failing case each,
// and MX1 (raw TeX from a space just inside an inline "$") end to end.
// Plain node; needs web-app/node_modules (check-content loads KaTeX).
//
//   node web-app/scripts/intake-rules.check.ts
//
// The fixture project is scripts/fixtures/intake/ (one unit M1 of three
// slides, its notes N1 of two pages). Each case copies it to a fresh
// /tmp/intake-rules-* folder, adds web-content/slides/index.json and tiny
// stand-in WebP files, applies one change, and runs check-content.ts
// --strict --slides with NOTES_PROJECT_FILE pointing at the copy.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(HERE, 'fixtures', 'intake');
let passed = 0;
let failed = 0;

function project(change?: (dir: string) => void): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'intake-rules-'));
  fs.cpSync(FIXTURE, dir, { recursive: true });
  const slides = path.join(dir, 'web-content', 'slides');
  const entries: Record<string, unknown> = {};
  const order: string[] = [];
  const decks: [string, number, string, string][] = [
    ['M1', 3, 'slides', 'M1'],
    ['N1', 2, 'pages', 'M1'],
  ];
  const text: Record<string, string> = {
    'M1-1': 'Paradigms\nA paradigm is a style of programming',
    'M1-2': 'Imperative style\nchanges stored values step by step',
    'M1-3': 'Declarative style\nstates what the result is, a description',
    'N1-1': '1.1 Imperative programs\nA sequence of commands changes stored values step by step.',
    'N1-2': '1.2 Declarative programs\nA specification states what the result is.',
  };
  for (const [id, n, kind, unit] of decks) {
    for (let k = 1; k <= n; k++) {
      const key = `${id}-${k}`;
      order.push(key);
      const t = text[key] || '';
      entries[key] = { key, lec: id, n: k, width: kind === 'pages' ? 1000 : 1280, height: kind === 'pages' ? 1414 : 720, file: `${key}.webp`, title: t.split('\n')[0], text: t, chars: t.replace(/\s/g, '').length, bytes: 4, mode: 'lossless', q: 0, nl: 100, kind, unit };
      fs.writeFileSync(path.join(slides, `${key}.webp`), 'RIFF');
    }
  }
  const index = {
    decks: { M1: { width: 1280, height: 720, count: 3, kind: 'slides' }, N1: { width: 1000, height: 1414, count: 2, kind: 'pages', unit: 'M1' } },
    counts: { M1: 3, N1: 2 },
    order,
    totalBytes: 20,
    slides: entries,
  };
  fs.writeFileSync(path.join(slides, 'index.json'), JSON.stringify(index, null, 1));
  if (change) change(dir);
  return dir;
}

function check(dir: string): { out: string; errors: string[]; warnings: string[]; status: number } {
  const r = spawnSync(process.execPath, [path.join(HERE, 'check-content.ts'), '--strict', '--slides'], {
    encoding: 'utf8',
    env: { ...process.env, NOTES_PROJECT_FILE: path.join(dir, 'notes.config.ts'), NOTES_CONTENT: '' },
  });
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  const lines = out.split('\n');
  return {
    out,
    errors: lines.filter((l) => l.startsWith('ERROR ')),
    warnings: lines.filter((l) => l.startsWith('warn ')),
    status: r.status ?? 1,
  };
}

const edit = (dir: string, rel: string, fn: (s: string) => string) => {
  const p = path.join(dir, rel);
  fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8')));
};

function expect(name: string, dir: string, rule: string, want: 'clean' | 'error' | 'warning', match?: RegExp) {
  const r = check(dir);
  const tagged = (ls: string[]) => ls.filter((l) => l.includes(`(${rule})`) && (!match || match.test(l)));
  const e = tagged(r.errors);
  const w = tagged(r.warnings);
  const ok = want === 'clean' ? !e.length && !w.length : want === 'error' ? e.length > 0 : w.length > 0 && !e.length;
  if (ok) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}: expected ${want} for ${rule}\n  ${[...e, ...w].join('\n  ') || '(no line with that rule)'}\n  ${r.out.split('\n').slice(-6).join('\n  ')}`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

// The passing project has no error at all.
{
  const dir = project();
  const r = check(dir);
  if (r.status === 0 && !r.errors.length) passed++;
  else {
    failed++;
    console.log(`FAIL the fixture passes check-content --strict --slides\n  ${r.errors.join('\n  ')}\n  ${r.out.split('\n').slice(-4).join('\n  ')}`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

// S3 on an instructor notes page
expect('S3 notes pages all mapped', project(), 'S3', 'clean');
expect('S3 a notes page mapped nowhere', project((d) => edit(d, 'web-content/part1.md', (s) => s.replace('{slides:M1-3,N1-2}', '{slides:M1-3}').replace('(#slide:N1-2)', '(#slide:M1-3)'))), 'S3', 'error', /slides N1: 1 slide\(s\) mapped nowhere .*N1-2/);
expect('S3 a skipped notes page passes', project((d) => {
  edit(d, 'web-content/part1.md', (s) => s.replace('{slides:M1-3,N1-2}', '{slides:M1-3}').replace('(#slide:N1-2)', '(#slide:M1-3)'));
  edit(d, 'web-content/slides/notes.json', () => JSON.stringify({ skip: { 'N1-2': 'reference list' }, titles: {} }));
  edit(d, 'web-content/conflicts.json', () => '[]');
}), 'S3', 'clean');

// CP0: an unwritten scaffold stub
expect('CP0 written part', project(), 'CP0', 'clean');
expect('CP0 stub left in a part', project((d) => edit(d, 'web-content/part1.md', (s) => s.replace('A paradigm is a style', 'Unwritten scaffold stub: Module 1. A paradigm is a style'))), 'CP0', 'error', /part1\.md: unwritten scaffold stub/);

// CP1: topics
expect('CP1 every topic claimed', project(), 'CP1', 'clean');
expect('CP1 a topic with no section', project((d) => edit(d, 'web-content/topics.json', (s) => s.replace('"sections": ["m1-imperative", "m1-declarative"]', '"sections": []'))), 'CP1', 'error', /topic t01 .*no section claims it yet/);
expect('CP1 a section that does not exist', project((d) => edit(d, 'web-content/topics.json', (s) => s.replace('"m1-declarative"', '"m1-functional"'))), 'CP1', 'error', /does not exist/);
expect('CP1 out without a reason', project((d) => edit(d, 'web-content/topics.json', (s) => s.replace('"no source in the folder; fixture decision"', '""'))), 'CP1', 'error', /out without a reason/);

// CP3: practice sheet ledger
expect('CP3 every problem placed or dropped', project(), 'CP3', 'clean');
expect('CP3 a problem with no question', project((d) => edit(d, 'web-content/practice.json', (s) => s.replace('"1": "m1-q-styles"', '"1": ""'))), 'CP3', 'error', /sheet T1 \(Tutorial 1\): 1 problem\(s\) have no question yet: 1/);
expect('CP3 a question that does not name its sheet', project((d) => edit(d, 'web-content/part1.md', (s) => s.replace('From Tutorial 1, Question 1. ', ''))), 'CP3', 'error', /does not name "Tutorial 1"/);
expect('CP3 a drop with no reason', project((d) => edit(d, 'web-content/practice.json', (s) => s.replace('"needs a compiler run, which no source gives"', '""'))), 'CP3', 'error', /drop needs a reason/);

// MX1: an inline formula with a space just inside a "$" shows as raw TeX (TOC C QA, F2)
const mx1 = (text: string) => project((d) => edit(d, 'web-content/part1.md', (s) => s.replace('A paradigm is a style of programming', () => `A paradigm is a style of programming ${text}`)));
expect('MX1 good math, code, display math, an escaped dollar and money pass', mx1('with $L(M)$, `$L(M) = $`, $$a $$, \\$ 5 and $5 or $10'), 'MX1', 'clean');
expect('MX1 a space before the closing $', mx1('where $L(M) = $ holds'), 'MX1', 'error', /part1\.md:3: inline math "\$L\(M\) = \$" has a space just before its closing \$/);
expect('MX1 a space after the opening $', mx1('where $ x$ holds'), 'MX1', 'error', /part1\.md:3: inline math "\$ x\$" has a space just after its opening \$/);
expect('MX1 a slip is reported on its own line', mx1('and add $t1, $t2 there\n\nsee `add $t1, $t2` here'), 'MX1', 'error', /part1\.md:3: inline math "\$t1, \$"/);
expect('MX1 the same text inside a code span on another line is not reported', mx1('and add $t1, $t2 there\n\nsee `add $t1, $t2` here'), 'MX1', 'clean', /part1\.md:5:/);
expect('MX1 a span broken before its closing $ on the next line', mx1('where $a +\nb\n$ holds'), 'MX1', 'error', /part1\.md:3: inline math "\$a \+ b \$"/);

// CP4: conflicts
expect('CP4 both versions linked', project(), 'CP4', 'clean');
expect('CP4 a version without its link', project((d) => edit(d, 'web-content/part1.md', (s) => s.replace('([Module 1 notes, page 2](#slide:N1-2))', '(the notes)'))), 'CP4', 'error', /compares N1-2/);

// CP5: the unit deck's keys come first
expect('CP5 slide then notes page', project(), 'CP5', 'clean');
expect('CP5 notes page first', project((d) => edit(d, 'web-content/part1.md', (s) => s.replace('{slides:M1-2,N1-1}', '{slides:N1-1,M1-2}'))), 'CP5', 'error', /lists N1-1 first/);

// CP6: a mapped notes page that no link opens (warning)
expect('CP6 every mapped page linked', project(), 'CP6', 'clean');
expect('CP6 a mapped page with no link', project((d) => edit(d, 'web-content/part1.md', (s) => s.replace('([Module 1 notes, page 1](#slide:N1-1))', '(module notes)'))), 'CP6', 'warning', /N1-1/);

// P5: a stray revision in web-content (finding 3 of the review)
expect('P5 no stray part file', project(), 'P5', 'clean');
expect('P5 a revision left beside its part', project((d) => fs.copyFileSync(path.join(d, 'web-content', 'part1.md'), path.join(d, 'web-content', 'part1-r2.md'))), 'P5', 'error', /part1-r2\.md is not a part/);

// S9: a missing page image (finding 5 of the review)
expect('S9 every image present', project(), 'S9', 'clean');
expect('S9 one image withheld', project((d) => fs.rmSync(path.join(d, 'web-content', 'slides', 'M1-2.webp'))), 'S9', 'error', /M1-2 \(web-content\/slides\/M1-2\.webp\)/);
expect('S9 an empty notes page image', project((d) => fs.writeFileSync(path.join(d, 'web-content', 'slides', 'N1-1.webp'), '')), 'S9', 'error', /N1-1/);

// S9: an image renamed away from "<key>.webp" (finding M3 of review 2): the page finds images by
// file name (src/lib/content.ts), so updating index.json's "file" must not hide the loss
expect('S9 an image renamed, index.json updated to match', project((d) => {
  const sl = path.join(d, 'web-content', 'slides');
  fs.renameSync(path.join(sl, 'M1-2.webp'), path.join(sl, 'panel-page.webp'));
  edit(d, 'web-content/slides/index.json', (s) => s.replace('"file": "M1-2.webp"', '"file": "panel-page.webp"'));
}), 'S9', 'error', /M1-2/);
expect('S9 a zero padded file name is the same key', project((d) => {
  const sl = path.join(d, 'web-content', 'slides');
  fs.renameSync(path.join(sl, 'M1-2.webp'), path.join(sl, 'M1-02.webp'));
  edit(d, 'web-content/slides/index.json', (s) => s.replace('"file": "M1-2.webp"', '"file": "M1-02.webp"'));
}), 'S9', 'clean');

// CP1 with "units" (a topic shared by units) and an open topic (finding H1 of review 2)
expect('CP1 a topic with units', project((d) => edit(d, 'web-content/topics.json', (s) => s.replace('"unit": "M1"', '"units": ["M1"]'))), 'CP1', 'clean');
expect('CP1 an open topic', project((d) => edit(d, 'web-content/topics.json', (s) => s.replace('"unit": "M1"', '"units": ["M1"], "open": "waits"'))), 'CP1', 'error', /waits for a decision/);

// CP7: the approved plan is the source of truth (finding H1 and H4 of review 2)
const PLAN = {
  version: 1,
  course: { title: 'fixture', folder: '/tmp' },
  sources: [],
  topics: [
    { id: 't01', text: 'Imperative vs. declarative styles', units: ['M1'], status: 'in' },
    { id: 't38', text: 'Visual programming', units: [], status: 'out', reason: 'no source in the folder; fixture decision' },
  ],
  units: [{ id: 'M1', label: 'Module 1', title: 'Paradigms', deck: [], parts: [{ file: 'part1', slides: [1, 3], prefix: 'm1-' }], practice: [{ id: 'T1', source: 's', label: 'Tutorial 1', problems: ['1', '2'] }] }],
  pages: [{ id: 'fx', title: 'Fixture', html: 'Fixture.html', units: ['M1'] }],
  papers: [{ id: 'PP1', source: 'e', label: 'Quiz 2025', useAsQuestions: true, questions: [{ q: '3', unit: 'M1', marks: 4 }] }],
};
const withPlan = (more?: (d: string) => void) =>
  project((d) => {
    fs.writeFileSync(path.join(d, 'course-plan.json'), JSON.stringify(PLAN));
    edit(d, 'web-content/practice.json', (s) => {
      const j = JSON.parse(s);
      j.PP1 = { label: 'Quiz 2025', source: 'quiz.pdf', kind: 'paper', units: ['M1'], unitOf: { 3: 'M1' }, problems: { 3: { drop: 'needs a machine, which no source gives' } } };
      return JSON.stringify(j);
    });
    if (more) more(d);
  });
expect('CP7 every planned item in the ledgers', withPlan(), 'CP7', 'clean');
expect('CP7 a sheet problem lost from practice.json', withPlan((d) => edit(d, 'web-content/practice.json', (s) => { const j = JSON.parse(s); delete j.T1.problems['2']; return JSON.stringify(j); })), 'CP7', 'error', /Tutorial 1 problem 2 \(M1, ledger T1\)/);
expect('CP7 a paper question lost', withPlan((d) => edit(d, 'web-content/practice.json', (s) => { const j = JSON.parse(s); delete j.PP1; return JSON.stringify(j); })), 'CP7', 'error', /Quiz 2025 problem 3/);
expect('CP7 an empty topic matrix', withPlan((d) => edit(d, 'web-content/topics.json', () => '{}')), 'CP7', 'error', /topic t01 .* missing from web-content\/topics\.json/);
expect('CP7 the plan has no page with exactly this project\'s units', withPlan((d) => {
  const plan = { ...PLAN, units: [...PLAN.units, { ...PLAN.units[0], id: 'M2', parts: [], practice: [] }], topics: [{ ...PLAN.topics[0], units: ['M1', 'M2'] }, PLAN.topics[1]], pages: [{ ...PLAN.pages[0], units: ['M1', 'M2'] }] };
  fs.writeFileSync(path.join(d, 'course-plan.json'), JSON.stringify(plan));
}), 'CP7', 'error', /no page of the plan holds exactly the units M1/);
expect('CP7 a topic the matrix moved out of scope', withPlan((d) => edit(d, 'web-content/topics.json', (s) => s.replace('"sections": ["m1-imperative", "m1-declarative"]', '"out": "moved"'))), 'CP7', 'error', /in scope in the plan but marked out/);
expect('CP7 a topic whose unit the matrix lost', withPlan((d) => edit(d, 'web-content/topics.json', (s) => s.replace('"unit": "M1"', '"units": []'))), 'CP7', 'error', /the plan attaches it to M1, topics\.json to no unit/);
expect('CP7 an open topic decided only in the matrix', withPlan((d) => {
  fs.writeFileSync(path.join(d, 'course-plan.json'), JSON.stringify({ ...PLAN, topics: [{ ...PLAN.topics[0], status: 'open' }, PLAN.topics[1]] }));
}), 'CP7', 'error', /waits for a decision in the plan/);

// CP7 owes open and out topics with no unit, and ties the project copy to the approved plan (verification review N2)
const PLAN_OPEN = { ...PLAN, topics: [...PLAN.topics, { id: 't40', text: 'Garbage collection, if the instructor confirms it', units: [] as string[], status: 'open' }] };
const withOpen = (keep: boolean) =>
  withPlan((d) => {
    fs.writeFileSync(path.join(d, 'course-plan.json'), JSON.stringify(PLAN_OPEN));
    if (keep) edit(d, 'web-content/topics.json', (s) => { const j = JSON.parse(s); j.t40 = { text: PLAN_OPEN.topics[2].text, units: [], open: 'waits', sections: [] }; return JSON.stringify(j); });
  });
expect('N2 CP7 an open topic with no unit kept open', withOpen(true), 'CP7', 'clean');
expect('N2 CP7 an open topic with no unit lost from topics.json', withOpen(false), 'CP7', 'error', /topic t40 .*\(open, no unit yet\) is in the approved plan but missing/);
expect('N2 CP7 an out topic with no unit lost from topics.json', withPlan((d) => edit(d, 'web-content/topics.json', (s) => { const j = JSON.parse(s); delete j.t38; return JSON.stringify(j); })), 'CP7', 'error', /topic t38 .*\(out, no unit yet\)/);
const sha = (f: string) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
/** A project made from a plan: notes.config.ts records the plan (config.plan), the approved plan sits outside the project. */
const withRecord = (more?: (d: string, approved: string) => void) =>
  withPlan((d) => {
    const approved = path.join(d, 'approved', 'course-plan.json');
    fs.mkdirSync(path.dirname(approved), { recursive: true });
    fs.copyFileSync(path.join(d, 'course-plan.json'), approved);
    edit(d, 'notes.config.ts', (s) => s.replace('  checks: {', `  plan: { file: 'course-plan.json', sha256: '${sha(approved)}', approved: ${JSON.stringify(approved)} },\n  checks: {`));
    if (more) more(d, approved);
  });
expect('N2 CP7 the project copy is the approved plan', withRecord(), 'CP7', 'clean');
expect('N2 CP7 a missing project copy is an error, not a skip', withRecord((d) => fs.rmSync(path.join(d, 'course-plan.json'))), 'CP7', 'error', /course-plan\.json is missing, but this project was made from an approved course plan/);
expect('N2 CP7 an edited project copy is an error', withRecord((d) => edit(d, 'course-plan.json', (s) => s.replace('"status":"out"', '"status":"in"'))), 'CP7', 'error', /is not the approved plan this project follows .*run intake\.ts plan on it again .*--sync/);
expect('N2 CP7 an approved plan edited after the scaffold is an error', withRecord((_d, a) => edit(a, '', (s) => s.replace('Visual programming', 'Visual programming, decided'))), 'CP7', 'error', /the approved plan .* changed .*re-run the plan step/);
expect('N2 CP7 an approved plan that is gone is a warning', withRecord((_d, a) => fs.rmSync(a)), 'CP7', 'warning', /no longer exists/);

console.log(`intake-rules.check: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
