// Self-check of scripts/promote.ts on a throwaway project in /tmp (no project
// config, no pdflatex: packets are assembled by hand and sealed with
// writeManifest). Plain node; publish.ts runs it. Exit 1 on any failure.
//
//   node scripts/promote.check.ts
//
// The folder is /tmp/<PROMOTE_CHECK_PREFIX or "promote-check">-XXXXXX and is
// removed at the end.

import fs from 'node:fs';
import path from 'node:path';
import { applyAccept, buildJudgeFolder, chooseTex, diagramIds, planAccept, problemText, sha256File, verifyAccepted, verifyPacket, withIndexLock, writeManifest } from './promote.ts';
import type { Layout } from './promote.ts';

let passed = 0;
let failed = 0;
function ok(name: string, cond: boolean, detail = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${detail ? `\n  ${detail}` : ''}`);
  }
}

const root = fs.mkdtempSync(path.join('/tmp', `${process.env.PROMOTE_CHECK_PREFIX || 'promote-check'}-`));
const w = (rel: string, text: string) => {
  const f = path.join(root, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
  return f;
};
const r = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel: string) => fs.existsSync(path.join(root, rel));

try {
  ok('diagramIds', JSON.stringify(diagramIds(':::diagram p1-a\n:::\n  :::diagram p2-a extra\n:::diagram p1-a\n')) === JSON.stringify(['p1-a', 'p2-a']));

  // the project as it is now: part1 with diagrams p1-a and p1-b, part2 with p2-a
  const layout: Layout = { content: path.join(root, 'web-content'), tex: path.join(root, 'tex'), ratings: path.join(root, 'ratings'), parts: ['part1', 'part2'] };
  w('web-content/part1.md', '# One\n\n## Old section\n\n:::diagram p1-a\n:::\n\n:::diagram p1-b\n:::\n');
  w('web-content/part2.md', '# Two\n');
  w('tex/parts/part1.tex', '% old tex\n');
  w('web-content/diagrams/p1-a.svg', '<svg>old a</svg>');
  w('web-content/diagrams/p1-b.svg', '<svg>old b</svg>');
  w('web-content/diagrams/p2-a.svg', '<svg>two a</svg>');
  const idx = {
    'p1-a': { part: 'part1', caption: 'A', file: 'p1-a.svg' },
    'p1-b': { part: 'part1', caption: 'B', file: 'p1-b.svg' },
    'p2-a': { part: 'part2', caption: 'Two A', file: 'p2-a.svg' },
  };
  w('web-content/diagrams/index.json', JSON.stringify(idx));

  // the accepted candidate: p1-a redrawn under the same id, p1-b dropped, p2-a borrowed
  const pk = 'ratings/candidates/part1-r2-A';
  w(`${pk}/part1.md`, '# One\n\n## New section\n\n:::diagram p1-a\n:::\n\n:::diagram p2-a\n:::\n');
  w(`${pk}/part1.tex`, '% new tex\n');
  w(`${pk}/diagrams/p1-a.svg`, '<svg>new a</svg>');
  w(`${pk}/diagrams/p2-a.svg`, '<svg>two a</svg>');
  w(`${pk}/diagrams/index.json`, JSON.stringify({ 'p1-a': { part: 'part1', caption: 'A2', file: 'p1-a.svg' } }));
  const packet = path.join(root, pk);
  const hash = writeManifest(packet, 'part1', 'r2-A', { 'p1-a': { part: 'part1', caption: 'A2', file: 'p1-a.svg' } }, ['p2-a']);
  ok('manifest hash is 64 hex', /^[0-9a-f]{64}$/.test(hash));

  const v = verifyPacket(packet, hash);
  ok('verify: a sealed packet has no problems', v.problems.length === 0, v.problems.join('; '));
  ok('verify: wrong expected hash', verifyPacket(packet, '0'.repeat(64)).problems.some((p) => /judged packet had/.test(p)));
  {
    const f = path.join(packet, 'part1.md');
    const keep = fs.readFileSync(f);
    fs.appendFileSync(f, 'one more line\n');
    ok('verify: an edited Markdown file is caught', verifyPacket(packet).problems.some((p) => /part1\.md changed after the snapshot/.test(p)));
    fs.writeFileSync(f, keep);
    w(`${pk}/extra.md`, 'x');
    ok('verify: an unlisted file is caught', verifyPacket(packet).problems.some((p) => /extra\.md is in the packet but not in MANIFEST/.test(p)));
    fs.rmSync(path.join(packet, 'extra.md'));
  }

  // a stray revision in web-content is refused, then archived on request
  w('web-content/part1-r2.md', '# stray\n');
  ok('plan: a stray part file in web-content is refused', planAccept(layout, packet, { expect: hash }).problems.some((p) => /part1-r2\.md/.test(p)));
  const plan = planAccept(layout, packet, { expect: hash, archiveStrays: true, now: '20261206-000000Z' });
  ok('plan: with --archive-strays no problems', plan.problems.length === 0, plan.problems.join('; '));
  ok('plan: p1-b is removed, p2-a (another part) is not', plan.removeSvgs.length === 1 && plan.removeSvgs[0].endsWith('p1-b.svg'), plan.removeSvgs.join(', '));
  ok('plan: archive is outside web-content', !plan.archiveDir.startsWith(layout.content) && plan.archiveDir.endsWith(path.join('archive', 'part1-20261206-000000Z')));

  const done = applyAccept(layout, plan, packet);
  ok('accept: Markdown promoted byte for byte', r('web-content/part1.md') === r(`${pk}/part1.md`));
  ok('accept: tex promoted', r('tex/parts/part1.tex') === '% new tex\n');
  ok('accept: redrawn SVG under the same id', r('web-content/diagrams/p1-a.svg') === '<svg>new a</svg>');
  ok('accept: dropped SVG deleted', !exists('web-content/diagrams/p1-b.svg'));
  ok('accept: other part untouched', r('web-content/diagrams/p2-a.svg') === '<svg>two a</svg>' && r('web-content/part2.md') === '# Two\n');
  const idx2 = JSON.parse(r('web-content/diagrams/index.json'));
  ok('accept: index has the new part1 entries only', JSON.stringify(Object.keys(idx2).sort()) === JSON.stringify(['p1-a', 'p2-a']) && idx2['p1-a'].caption === 'A2' && idx2['p2-a'].part === 'part2', JSON.stringify(idx2));
  ok('accept: stray moved out of web-content', !exists('web-content/part1-r2.md') && exists('ratings/archive/part1-20261206-000000Z/strays/part1-r2.md'));
  ok('accept: previous version archived', r('ratings/archive/part1-20261206-000000Z/part1.md').includes('Old section') && r('ratings/archive/part1-20261206-000000Z/diagrams/p1-b.svg') === '<svg>old b</svg>');
  ok('accept: previous index entries archived', Object.keys(JSON.parse(r('ratings/archive/part1-20261206-000000Z/index-entries.json'))).join() === 'p1-a,p1-b');
  ok('accept: every promoted file re-hashed against the manifest', done.length === 3 && done.every(([f, h]) => sha256File(f) === h));
  const log = r('ratings/promotions.jsonl').trim().split('\n').map((l) => JSON.parse(l));
  ok('accept: promotions.jsonl records the manifest hash', log.length === 1 && log[0].manifest === hash && log[0].part === 'part1');
  ok('accept: the record holds paths relative to the ratings folder (it survives a move or a CI checkout)', !path.isAbsolute(log[0].packet) && Object.keys(log[0].files).every((f) => !path.isAbsolute(f)));
  ok('accept: no lock or temporary file left', !exists('web-content/diagrams/.index.lock') && !fs.readdirSync(path.join(layout.content, 'diagrams')).some((f) => f.endsWith('.tmp')));

  // refusals
  {
    w('web-content/diagrams/p2-a.svg', '<svg>two a, redrawn</svg>');
    ok('plan: a borrowed drawing changed since the snapshot', planAccept(layout, packet).problems.some((p) => /borrowed diagram p2-a changed/.test(p)));
    w('web-content/diagrams/p2-a.svg', '<svg>two a</svg>');
    const idx3 = JSON.parse(r('web-content/diagrams/index.json'));
    idx3['p1-a'].part = 'part2';
    w('web-content/diagrams/index.json', JSON.stringify(idx3));
    ok('plan: an id owned by another part', planAccept(layout, packet).problems.some((p) => /never moved between parts/.test(p)));
    idx3['p1-a'].part = 'part1';
    w('web-content/diagrams/index.json', JSON.stringify(idx3));
    ok('plan: unknown part', planAccept({ ...layout, parts: ['part2'] }, packet).problems.some((p) => /not a configured part/.test(p)));
    ok('plan: refuses when the archive would be inside web-content', planAccept({ ...layout, ratings: path.join(layout.content, 'r') }, packet).problems.some((p) => /archive .* inside the content folder/.test(p)));
    let threw = false;
    try {
      applyAccept(layout, { ...plan, problems: ['x'] }, packet);
    } catch {
      threw = true;
    }
    ok('apply: refuses a plan with problems', threw);
  }

  // release (finding H6 of review 2): the live files against the latest accepted packet
  {
    const acc = verifyAccepted(layout);
    ok('release: accepted files unchanged pass', acc.problems.length === 0 && acc.accepted.join() === 'part1' && acc.unaccepted.join() === 'part2', acc.problems.join('; '));
    const moved = `${root}-moved`;
    fs.cpSync(root, moved, { recursive: true });
    const accMoved = verifyAccepted({ ...layout, content: path.join(moved, 'web-content'), tex: path.join(moved, 'tex'), ratings: path.join(moved, 'ratings') });
    ok('release: the accepted packets still verify after the project folder moved', accMoved.problems.length === 0 && accMoved.accepted.join() === 'part1', accMoved.problems.join('; '));
    fs.rmSync(moved, { recursive: true, force: true });
    const f = path.join(layout.content, 'part1.md');
    const keep = fs.readFileSync(f);
    fs.writeFileSync(f, String(keep).replace('New section', 'Newer section'));
    ok('release: a Markdown edit after acceptance is caught', verifyAccepted(layout).problems.some((p) => /part1\.md changed after acceptance/.test(p)));
    fs.writeFileSync(f, keep);
    w('web-content/diagrams/p1-z.svg', '<svg>z</svg>');
    const ix = JSON.parse(r('web-content/diagrams/index.json'));
    ix['p1-z'] = { part: 'part1', caption: 'Z', file: 'p1-z.svg' };
    w('web-content/diagrams/index.json', JSON.stringify(ix));
    ok('release: a drawing added after acceptance is caught', verifyAccepted(layout).problems.some((p) => /p1-z\.svg is not in the accepted packet/.test(p)));
    delete ix['p1-z'];
    w('web-content/diagrams/index.json', JSON.stringify(ix));
    fs.rmSync(path.join(layout.content, 'diagrams', 'p1-z.svg'));
    fs.appendFileSync(path.join(packet, 'MANIFEST.json'), ' ');
    ok('release: a packet changed after acceptance is caught', verifyAccepted(layout).problems.some((p) => /changed after acceptance \(MANIFEST/.test(p)));
    fs.writeFileSync(path.join(packet, 'MANIFEST.json'), fs.readFileSync(path.join(packet, 'MANIFEST.json'), 'utf8').trimEnd() + '\n');
    ok('release: no promotions.jsonl means nothing to verify', verifyAccepted({ ...layout, ratings: path.join(root, 'none') }).records === 0);
  }

  // snapshot drawings are named, never chosen silently (finding M4 of review 2)
  {
    const md = w('drafts/part1-r3.md', ':::diagram p1-a\n:::\n');
    const live = path.join(layout.tex, 'parts', 'part1.tex');
    ok('tex: a Markdown with a diagram and no --tex is refused', !!chooseTex(undefined, md, live).error);
    w('drafts/part1-r3.tex', '% draft\n');
    ok('tex: the refusal names the draft .tex', (chooseTex(undefined, md, live).error || '').includes('part1-r3.tex'));
    ok('tex: --tex live is the project file', chooseTex('live', md, live).tex === live);
    ok('tex: --tex <file> is that file', chooseTex(path.join(root, 'drafts/part1-r3.tex'), md, live).tex === path.join(root, 'drafts/part1-r3.tex'));
    ok('tex: no diagram, no --tex is fine', chooseTex(undefined, w('drafts/part1-r4.md', '# x\n'), live).tex === null && !chooseTex(undefined, path.join(root, 'drafts/part1-r4.md'), live).error);
  }

  // judge folder from the plan, neutral labels (findings H3 and M4 of review 2)
  {
    ok('problemText: finds Q2 and stops at Q3', problemText('Tutorial 4\nQ1. First.\nQ2. Given x = 3, find y.\n   (a) y when x is 4\nQ3. Third.\n', '2') === 'Q2. Given x = 3, find y.\n   (a) y when x is 4');
    ok('problemText: "2b" finds problem 2', (problemText('1. a\n2. b and c\n3. d\n', '2b') || '').startsWith('2. b'));
    ok('problemText: missing number gives null', problemText('1. a\n', '7') === null);
    const proj = path.join(root, 'jproj');
    const c = path.join(proj, 'web-content');
    fs.mkdirSync(path.join(c, 'slides'), { recursive: true });
    for (const k of ['M3-1', 'M3-2', 'N4-1']) fs.writeFileSync(path.join(c, 'slides', `${k}.webp`), 'RIFF');
    fs.writeFileSync(path.join(c, 'slides', 'index.json'), JSON.stringify({ slides: { 'M3-1': { text: 'Control flow' }, 'M3-2': { text: 'Loops' } } }));
    fs.mkdirSync(path.join(proj, 'src'), { recursive: true });
    fs.writeFileSync(path.join(proj, 'src', 'T4.txt'), 'Tutorial 4\nQ1. Trace the loop for n = 3.\nQ2. Rewrite with goto.\n');
    fs.writeFileSync(path.join(proj, 'src', 'N4.txt'), 'Module 4 notes: every point of this page.');
    fs.writeFileSync(path.join(proj, 'src', 'ref-M3-1.txt'), 'Sethi 3.2 text');
    fs.writeFileSync(path.join(proj, 'course-plan.json'), JSON.stringify({
      units: [{ id: 'M3', practice: [{ id: 'T4', source: 't', label: 'Tutorial 4', problems: ['1', '2'] }], reference: [{ source: 'b', pages: [87, 90], cite: 'Sethi, Chapter 3' }], parts: [{ file: 'part1', slides: [1, 2], prefix: 'p3-' }] }],
      topics: [{ id: 't11', text: 'Structured control flow', units: ['M3'], status: 'in' }],
      sources: [{ id: 't', file: 'tut.pdf' }],
      papers: [{ id: 'PP1', source: 'e', label: 'Compre 2024', useAsQuestions: true, questions: [{ q: '1', unit: 'M3', marks: 6 }] }],
    }));
    fs.writeFileSync(path.join(proj, 'src', 'PP1.txt'), 'Compre 2024\n1. Explain short circuit evaluation. [6 marks]\n2. Other.\n');
    const out = path.join(root, 'judge', 'part1-r2');
    const notes = buildJudgeFolder(
      { root: proj, content: c, part: 'part1', unit: 'M3', unitTitle: 'Control', slides: [1, 2], deckFile: '/abs/module 3.pdf', sources: [{ id: 'N4', label: 'Module 4 notes', pages: 1, show: 'cite', duty: true }] },
      [{ label: 'A', dir: packet }],
      out,
    );
    const asg = fs.readFileSync(path.join(out, 'ASSIGNMENT.md'), 'utf8');
    const prac = fs.readFileSync(path.join(out, 'sources', 'PRACTICE.md'), 'utf8');
    ok('judge: the slides of the part are copied with their origin', fs.existsSync(path.join(out, 'sources', 'slides', 'M3-2.webp')) && /M3-2: module 3\.pdf page 2/.test(asg), asg);
    ok('judge: a cited source with a duty is given as text, without images', fs.existsSync(path.join(out, 'sources', 'N4-cited.txt')) && !fs.existsSync(path.join(out, 'sources', 'slides', 'N4-1.webp')) && /every point of it is present/.test(asg));
    ok('judge: assigned problems come with their givens', /Q1\. Trace the loop for n = 3\./.test(prac) && /Q2\. Rewrite with goto\./.test(prac));
    ok('judge: a paper question assigned by the plan is there', /Compre 2024, problem 1 \(6 marks\)/.test(prac) && /short circuit/.test(prac));
    ok('judge: required textbook passages and topics', fs.existsSync(path.join(out, 'sources', 'ref-1.txt')) && /Sethi, Chapter 3/.test(asg) && /t11: Structured control flow/.test(asg));
    ok('judge: the candidate is under A with its own drawings', fs.readFileSync(path.join(out, 'A', 'part1.md'), 'utf8') === r(`${pk}/part1.md`) && fs.readFileSync(path.join(out, 'A', 'diagrams', 'p1-a.svg'), 'utf8') === '<svg>new a</svg>');
    const all = fs.readdirSync(out, { recursive: true }).map(String);
    const text = all.filter((f) => fs.statSync(path.join(out, f)).isFile()).map((f) => fs.readFileSync(path.join(out, f), 'utf8')).join('\n');
    ok('judge: no manifest, label, time or packet path reaches the judge', !all.some((f) => /MANIFEST|\.tex$/.test(f)) && !text.includes('r2-A') && !text.includes(packet) && !/20\d\d-\d\d-\d\dT/.test(text), all.join(', '));
    ok('judge: notes list nothing missing', notes.length === 0, notes.join('; '));
    let threw = false;
    try {
      buildJudgeFolder({ root: proj, content: c, part: 'part1', unit: 'M3', unitTitle: 'x', slides: [1, 1], sources: [] }, [{ label: 'A', dir: packet }], out);
    } catch {
      threw = true;
    }
    ok('judge: refuses a folder that is not empty', threw);

    // a paper question on the wrong plan page is said, and found on its real page (verification review N4)
    const plan2 = JSON.parse(fs.readFileSync(path.join(proj, 'course-plan.json'), 'utf8'));
    plan2.papers[0].questions = [{ q: '3', unit: 'M3', marks: 9, page: 2 }, { q: '9', unit: 'M3', marks: 2, page: 2 }];
    fs.writeFileSync(path.join(proj, 'course-plan.json'), JSON.stringify(plan2));
    fs.writeFileSync(path.join(proj, 'src', 'PP1.txt'), 'Compre 2024\n3. Find the type of map. [9 marks]\n\fPage two\nlet rec f x = x\n4. Other.\n');
    const out2 = path.join(root, 'judge', 'part1-r3');
    const notes2 = buildJudgeFolder({ root: proj, content: c, part: 'part1', unit: 'M3', unitTitle: 'Control', slides: [1, 2], deckFile: '/abs/module 3.pdf', sources: [] }, [{ label: 'A', dir: packet }], out2);
    const prac2 = fs.readFileSync(path.join(out2, 'sources', 'PRACTICE.md'), 'utf8');
    ok('N4 judge: a question not on its plan page is said, with the page it was found on', notes2.some((n) => /problem 3: not found by its number on page 2, .*from page 1/.test(n)) && /> not found by its number on page 2/.test(prac2) && /3\. Find the type of map/.test(prac2), `${notes2.join('; ')}\n${prac2}`);
    ok('N4 judge: a question found nowhere is said too, never silent', notes2.some((n) => /problem 9: not found by its number on page 2 .*or on any other page/.test(n)) && /whole of page 2/.test(prac2), notes2.join('; '));
  }

  // the index lock
  {
    const d = path.join(layout.content, 'diagrams');
    fs.mkdirSync(path.join(d, '.index.lock'));
    let msg = '';
    try {
      withIndexLock(d, () => 1, 300);
    } catch (e) {
      msg = (e as Error).message;
    }
    ok('lock: a held lock times out with a message', /held by another run/.test(msg), msg);
    const old = new Date(Date.now() - 10 * 60 * 1000);
    fs.utimesSync(path.join(d, '.index.lock'), old, old);
    ok('lock: a stale lock is taken over', withIndexLock(d, () => 7, 2000) === 7 && !fs.existsSync(path.join(d, '.index.lock')));
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log(`promote.check: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
