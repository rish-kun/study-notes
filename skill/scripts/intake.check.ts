// Regression tests of the course intake, the plan check and the plan scaffold
// (findings H1, H2, H4, H5, M1, M2, M6, M7 and L2 of review 2). Plain node,
// poppler only (pdfinfo, pdftotext, pdftohtml, pdftoppm, pdfseparate,
// pdfunite); every PDF is written by hand into a fresh /tmp folder, so the
// tests need no course folder. One test reads a real TOC deck when the course
// folder exists (read only) and is skipped otherwise.
//
//   node scripts/intake.check.ts            (from the skill folder)
//
// Output folders: /tmp/<INTAKE_CHECK_PREFIX or "intake-check">-XXXXXX, removed at the end.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { BRIEF_HEADERS, BROWSER_QA, cloudFolder, pageStoragePrefix, practiceItems, previewLines, previewText, problemText, renderPlan, resolveInputs, validatePlan } from './intake.ts';
import type { CoursePlan } from './intake.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(HERE, '..');
let passed = 0;
let failed = 0;
function ok(name: string, cond: boolean, detail = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${detail ? `\n  ${detail.slice(0, 1500)}` : ''}`);
  }
}

/** A small valid PDF: one page per string, Helvetica text lines, the given page size in points. */
export function makePdf(file: string, pages: string[], size: [number, number] = [720, 405], draw: (string | undefined)[] = []) {
  const objs: string[] = [];
  const add = (s: string) => objs.push(s) && objs.length;
  const font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const pagesId = objs.length + 1;
  objs.push(''); // placeholder for the page tree
  const kids: number[] = [];
  pages.forEach((text, pi) => {
    const lines = text.split('\n');
    // draw[pi]: extra content stream operators for that page (a figure), for example "0 0 1 rg 60 100 160 80 re f"
    const ops = lines.map((l, i) => `BT /F1 14 Tf 40 ${size[1] - 50 - i * 20} Td (${l.replace(/[()\\]/g, (c) => `\\${c}`)}) Tj ET`).join('\n') + (draw[pi] ? `\n${draw[pi]}` : '');
    const content = add(`<< /Length ${Buffer.byteLength(ops)} >>\nstream\n${ops}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${size[0]} ${size[1]}] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${content} 0 R >>`));
  });
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
  const catalog = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  let out = '%PDF-1.4\n';
  const offs: number[] = [];
  objs.forEach((o, i) => {
    offs.push(Buffer.byteLength(out));
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, out);
}

const root = fs.mkdtempSync(path.join('/tmp', `${process.env.INTAKE_CHECK_PREFIX || 'intake-check'}-`));
const node = (args: string[], cwd = SKILL) => {
  const r = spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });
  return { status: r.status ?? 1, out: `${r.stdout || ''}${r.stderr || ''}` };
};
const rmrf = (p: string) => fs.rmSync(p, { recursive: true, force: true });
const words = (n: number, seed: string) => Array.from({ length: n }, (_, i) => `${seed}${i}`).join(' ');

try {
  /* ---------------------------------------------------------- H2: duplicates and office twins */
  {
    const dir = path.join(root, 'dupes');
    const common = [1, 2, 3].map((k) => `Lecture page ${k}\nRegular languages and finite automata ${words(12, `w${k}x`)}`);
    makePdf(path.join(dir, 'Lecture A.pdf'), [...common, 'Regular expressions are defined inductively from the empty set']);
    makePdf(path.join(dir, 'Lecture B.pdf'), [...common, 'Alphabet shorthand: Sigma stands for any symbol']);
    // same text on every page, different bytes (another page size)
    makePdf(path.join(dir, 'Lecture C.pdf'), [...common, 'Regular expressions are defined inductively from the empty set'], [720, 400]);
    const out = path.join(root, 'dupes-report');
    const r = node([path.join(HERE, 'intake.ts'), 'inventory', dir, '--out', out]);
    ok('H2 inventory runs', r.status === 0, r.out);
    const inv = JSON.parse(fs.readFileSync(path.join(out, 'inventory.json'), 'utf8'));
    const rec = (n: string) => inv.files.find((f: { name: string }) => f.name === n);
    ok('H2 a deck that differs on page 4 stays in scope', !rec('Lecture B.pdf').sameAs && !rec('Lecture A.pdf').sameAs, JSON.stringify(inv.groups));
    ok('H2 it is a possible duplicate the user is asked about', inv.groups.possibleDuplicates.some((g: { files: string[]; why: string }) => g.files.includes('Lecture B.pdf') && /page 4/.test(g.why)) && inv.decisions.some((d: string) => /possible duplicate, ask the user/.test(d) && d.includes('Lecture B.pdf')));
    ok('H2 the same text on every page is a copy', rec('Lecture C.pdf').sameAs === 'Lecture A.pdf' || rec('Lecture A.pdf').sameAs === 'Lecture C.pdf', JSON.stringify(inv.groups));
    const md = fs.readFileSync(path.join(out, 'INVENTORY.md'), 'utf8');
    ok('H2 INVENTORY.md lists the possible duplicate', /## Possible duplicates/.test(md));

    const od = path.join(root, 'office');
    makePdf(path.join(od, 'Lecture A.pdf'), ['one', 'two', 'three', 'four']);
    const pptx = path.join(od, 'New subject.pptx');
    const stage = path.join(root, 'pptx-stage');
    for (let k = 1; k <= 4; k++) {
      fs.mkdirSync(path.join(stage, 'ppt', 'slides'), { recursive: true });
      fs.writeFileSync(path.join(stage, 'ppt', 'slides', `slide${k}.xml`), '<p/>');
    }
    spawnSync('zip', ['-q', '-r', pptx, 'ppt'], { cwd: stage });
    const oo = path.join(root, 'office-report');
    node([path.join(HERE, 'intake.ts'), 'inventory', od, '--out', oo]);
    const oinv = JSON.parse(fs.readFileSync(path.join(oo, 'inventory.json'), 'utf8'));
    const pp = oinv.files.find((f: { name: string }) => f.name === 'New subject.pptx');
    ok('H2 an office file with only the slide count in common is not set aside', !!pp && pp.role !== 'irrelevant' && pp.tags.includes('needs a PDF export'), JSON.stringify(pp));
    ok('H2 the user is asked about a possible twin', oinv.decisions.some((d: string) => /possible PDF twin, ask the user/.test(d)));
    ok('H2 one question per possible twin, not three', oinv.decisions.filter((d: string) => d.includes('New subject.pptx')).length === 1, oinv.decisions.join('\n'));
    // a twin under another name is proven when every slide's words are on a page of the PDF
    const td = path.join(root, 'twin');
    const slideText = ['Finite automata accept regular languages', 'Every DFA is also an NFA by definition', 'Subset construction builds a DFA from an NFA', 'Minimisation merges equivalent states'];
    makePdf(path.join(td, 'module 4.pdf'), slideText);
    const st = path.join(root, 'twin-stage');
    slideText.forEach((t, k) => {
      fs.mkdirSync(path.join(st, 'ppt', 'slides'), { recursive: true });
      fs.writeFileSync(path.join(st, 'ppt', 'slides', `slide${k + 1}.xml`), `<p:sld><a:t>${t}</a:t></p:sld>`);
    });
    spawnSync('zip', ['-q', '-r', path.join(td, 'Data Types.pptx'), 'ppt'], { cwd: st });
    const to = path.join(root, 'twin-report');
    node([path.join(HERE, 'intake.ts'), 'inventory', td, '--out', to]);
    const tinv = JSON.parse(fs.readFileSync(path.join(to, 'inventory.json'), 'utf8'));
    const tw = tinv.files.find((f: { name: string }) => f.name === 'Data Types.pptx');
    ok('H2 a twin with another name is proven slide by slide', tw.role === 'irrelevant' && /words of each of its 4 slides/.test(tw.evidence[0]), JSON.stringify(tw));

    // N3: the same text on every page, a different figure on page 2 (a re-issued deck with a corrected diagram)
    const fd = path.join(root, 'figdupe');
    const ftext = [1, 2, 3, 4].map((k) => `FIFO example with three frames, page ${k}\nThe figure shows the frame contents per step ${words(6, `f${k}x`)}`);
    makePdf(path.join(fd, 'Deck A.pdf'), ftext, [720, 405], [undefined, '0 0 1 rg 60 80 220 110 re f']);
    makePdf(path.join(fd, 'Deck B.pdf'), ftext, [720, 405], [undefined, '1 0 0 rg 380 60 80 220 re f 0 g 2 w 80 60 m 600 280 l S']);
    const fo = path.join(root, 'figdupe-report');
    node([path.join(HERE, 'intake.ts'), 'inventory', fd, '--out', fo]);
    const finv = JSON.parse(fs.readFileSync(path.join(fo, 'inventory.json'), 'utf8'));
    const frec = (n: string) => finv.files.find((f: { name: string }) => f.name === n);
    ok('N3 a deck with the same text and another figure is not set aside', !frec('Deck A.pdf').sameAs && !frec('Deck B.pdf').sameAs && !finv.groups.sameContent.length, JSON.stringify(finv.groups));
    ok('N3 it is flagged "same text, figures may differ" on page 2', finv.groups.possibleDuplicates.some((g: { why: string }) => /^same text, figures may differ: the picture differs on page 2$/.test(g.why)) && finv.decisions.some((d: string) => /possible duplicate \(same text, figures may differ\), ask the user: .*page 2/.test(d)), JSON.stringify(finv.groups));
    // the same figure drawn the same way, with a 1 percent taller page: still a proven copy
    makePdf(path.join(fd, 'Deck A copy.pdf'), ftext, [720, 409], [undefined, '0 0 1 rg 60 80 220 110 re f']);
    rmrf(fo);
    node([path.join(HERE, 'intake.ts'), 'inventory', fd, '--out', fo]);
    const finv2 = JSON.parse(fs.readFileSync(path.join(fo, 'inventory.json'), 'utf8'));
    ok('N3 the same figure on a slightly different page size is still a copy', finv2.groups.sameContent.some((g: string[]) => g.includes('Deck A.pdf') && g.includes('Deck A copy.pdf')), JSON.stringify(finv2.groups));
  }

  /* ---------------------------------------------------------- M2: a single file, a list of files */
  {
    const one = path.join(root, 'single', 'Lec 6.pdf');
    makePdf(one, Array.from({ length: 9 }, (_, i) => `Lecture 6 slide ${i + 1}\nRegular operations ${words(10, `s${i}`)}`));
    makePdf(path.join(root, 'single', 'unrelated sibling.pdf'), ['not named']);
    const ri = resolveInputs([one]);
    ok('M2 a single PDF is accepted as files', ri.mode === 'files' && ri.files!.length === 1 && ri.root === path.dirname(one));
    const out = path.join(root, 'single-report');
    const r = node([path.join(HERE, 'intake.ts'), 'inventory', one, '--out', out]);
    const inv = JSON.parse(fs.readFileSync(path.join(out, 'inventory.json'), 'utf8'));
    ok('M2 inventory of one named PDF reads only that file', r.status === 0 && inv.mode === 'files' && inv.files.length === 1 && inv.files[0].name === 'Lec 6.pdf', r.out);
    ok('M2 the inventory says no sibling was scanned', inv.decisions.some((d: string) => /only the 1 named file/.test(d)));
  }

  /* ---------------------------------------------------------- M1: the preview keeps mathematics */
  {
    ok('M1 an unmapped glyph stays visible', previewText('k = 0') === 'k [U+F03E?]= 0');
    const toc = path.join(os.homedir(), 'Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC');
    const deck = fs.existsSync(toc) ? spawnSync('find', [toc, '-name', 'Lec 4.pdf'], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean)[0] : '';
    if (deck) {
      const pv = await previewLines(deck, 3);
      ok('M1 the TOC Lec 4 preview reads k >= 0 (the cleaner of build-slides)', pv.head.some((l) => /k >= 0/.test(l)), pv.head.join('\n'));
    } else console.log('skip  M1 real TOC deck (course folder not present)');
  }

  /* ---------------------------------------------------------- plan checks: H4, H5, M2, M6, L2 */
  const folder = path.join(root, 'course');
  makePdf(path.join(folder, 'module 3.pdf'), Array.from({ length: 4 }, (_, i) => `Module 3 slide ${i + 1}`));
  makePdf(path.join(folder, 'Module 4 notes.pdf'), ['Module 4 notes page 1: every point here'], [595, 842]);
  makePdf(path.join(folder, 'Tutorial 4.pdf'), ['Tutorial 4\nQ1. Trace the loop.\nQ2. Rewrite with goto.\nQ3. Compare break.\nQ4. Exceptions.'], [595, 842]);
  makePdf(path.join(folder, 'Compre 2024.pdf'), ['Comprehensive Examination 2024\n1. Explain short circuit evaluation. [6]\n2. Other.'], [595, 842]);
  makePdf(path.join(folder, 'Old notes.pdf'), ['made earlier'], [595, 842]);
  const base = (): CoursePlan => ({
    version: 1,
    course: { title: 'Probe', folder },
    writers: 1,
    precedence: 'slides-unless-notes-fuller',
    sources: [
      { id: 'd', file: 'module 3.pdf', role: 'slides' },
      { id: 'n', file: 'Module 4 notes.pdf', role: 'notes' },
      { id: 't', file: 'Tutorial 4.pdf', role: 'practice' },
      { id: 'e', file: 'Compre 2024.pdf', role: 'paper' },
    ],
    topics: [
      { id: 'shared', text: 'A topic spanning both units', status: 'in', units: ['M3', 'M4'] },
      { id: 'later', text: 'Waits for the user', status: 'open', units: ['M4'] },
      { id: 'nowhere', text: 'Open, and no unit yet', status: 'open', units: [] },
    ],
    units: [
      { id: 'M3', n: 3, label: 'M3', title: 'Excerpt 3', topics: ['shared'], deck: [{ source: 'd', pages: [1, 2] }], practice: [{ id: 'T4', source: 't', label: 'Tutorial 4', problems: ['1', '2'] }], parts: [{ file: 'part1', slides: [1, 2], prefix: 'p3-' }], weight: { hours: 0.5 } },
      {
        id: 'M4', n: 4, label: 'M4', title: 'Excerpt 4', topics: ['shared'], deck: [{ source: 'd', pages: [3, 4] }],
        also: [{ deck: 'N4', source: 'n', pages: [1, 1], kind: 'notes', cover: 'all', show: 'cite', label: 'Module 4 notes' }],
        practice: [{ id: 'T4', source: 't', label: 'Tutorial 4', problems: ['3', '4'] }], parts: [{ file: 'part2', slides: [1, 2], prefix: 'p4-' }], weight: { hours: 0.5 },
      },
    ],
    pages: [{ id: 'probe', title: 'Probe', html: 'Probe.html', units: ['M3', 'M4'] }],
    papers: [{ id: 'PP1', source: 'e', label: 'Compre 2024', useAsQuestions: true, questions: [{ q: '1', unit: 'M4', marks: 6, page: 1 }] }],
    ignored: [{ file: 'Old notes.pdf', reason: 'made earlier' }],
  });
  const errs = async (p: CoursePlan, opts: { inventory?: string } = {}) => (await validatePlan(p, { checkFiles: true, planDir: root, ...opts })).errors;
  {
    const e = await errs(base());
    ok('plan: the probe plan is valid', e.length === 0, e.join('\n'));
    // N4: a paper question whose page has no line starting with its number
    const p4w = base();
    p4w.papers![0].questions = [{ q: '1', unit: 'M4', marks: 6, page: 1 }, { q: '2', unit: 'M3', marks: 2, page: 2 }];
    makePdf(path.join(folder, 'Compre 2024.pdf'), ['Comprehensive Examination 2024\n1. Explain short circuit evaluation. [6]\n2. Other.', 'Page two holds no question number'], [595, 842]);
    const w4 = (await validatePlan(p4w, { checkFiles: true, planDir: root })).warnings;
    ok('N4 the plan warns when a question is not on its page, and names the page it is on', w4.some((x) => /question 2: page 2 of Compre 2024\.pdf has no line that starts with question 2 \(one starts on page 1\)/.test(x)) && !w4.some((x) => /question 1: page 1/.test(x)), w4.join('\n'));
    makePdf(path.join(folder, 'Compre 2024.pdf'), ['Comprehensive Examination 2024\n1. Explain short circuit evaluation. [6]\n2. Other.'], [595, 842]);
    const items = practiceItems(base());
    ok('H1 practice items keep Tutorial 4 Q1 to Q4 and the paper question', items.map((x) => `${x.sheet}${x.q}${x.unit}`).join() === 'T41M3,T42M3,T43M4,T44M4,PP11M4', items.map((x) => `${x.sheet}${x.q}${x.unit}`).join());

    // H4: a paper used as questions must carry its questions
    const p4 = base();
    delete p4.papers![0].questions;
    ok('H4 useAsQuestions with no questions is an error', (await errs(p4)).some((x) => /useAsQuestions is true but no questions/.test(x)));
    const md = renderPlan(base());
    ok('H4 the approval view shows the paper question and its unit', /\| PP1 \| Compre 2024 .*\| 1 \| 6 \| 1 \| M4 \|/.test(md), md);
    ok('H1 the approval view lists all four Tutorial 4 problems', ['1', '2', '3', '4'].every((q) => new RegExp(`\\| T4 \\| Tutorial 4 .*\\| ${q} \\|`).test(md)));
    ok('L2 the approval view states the precedence policy', /the slides win, unless the instructor notes are clearly the fuller source/.test(md));

    // site: a storage prefix another subject already uses on the study-notes site
    {
      const site = [{ slug: 'os', title: 'Operating Systems', storagePrefix: 'osnotesall' }];
      const ps = base();
      ps.pages[0].storagePrefix = 'osnotesall';
      const rs = await validatePlan(ps, { checkFiles: true, planDir: root, site });
      ok('site: a prefix used by another site subject is an error', rs.errors.some((x) => /storage prefix "osnotesall" is already used by site subject "os"/.test(x)), rs.errors.join('\n'));
      ps.pages[0].site = 'os';
      const rs2 = await validatePlan(ps, { checkFiles: true, planDir: root, site });
      ok('site: the same prefix as a new edition of that subject passes', rs2.errors.length === 0, rs2.errors.join('\n'));
      const pw = base();
      pw.pages[0].site = 'os';
      const rw = await validatePlan(pw, { checkFiles: true, planDir: root, site });
      ok('site: replacing a subject with another prefix is a warning', rw.errors.length === 0 && rw.warnings.some((x) => /site subject "os" .* replaces it/.test(x)), rw.warnings.join('\n'));
      ok('site: a fresh prefix passes', (await validatePlan(base(), { checkFiles: true, planDir: root, site })).errors.length === 0);
    }

    // H5: two pages that collide
    const p5 = base();
    p5.units[1].parts[0].file = 'part2';
    p5.pages = [
      { id: 'exam-a', title: 'A', html: 'Exam.html', units: ['M3'] },
      { id: 'exama', title: 'B', html: 'exam.html', units: ['M4'] },
    ];
    const e5 = await errs(p5);
    ok('H5 the same HTML file on two pages is an error (case blind)', e5.some((x) => /same HTML file "exam\.html"/.test(x)), e5.join('\n'));
    ok('H5 the same effective storage prefix is an error', e5.some((x) => /same storage prefix "examanotes"/.test(x)) && pageStoragePrefix({ id: 'exam-a' }) === 'examanotes');
    const p5b = base();
    p5b.pages = [{ id: 'Probe', title: 'A', html: 'A.html', units: ['M3'] }, { id: 'probe', title: 'B', html: 'B.html', units: ['M4'], storagePrefix: 'probebnotes' }];
    ok('H5 the same page id in two cases is an error', (await errs(p5b)).some((x) => /same project id "probe"/.test(x)));

    // M6: writers
    const p6 = base();
    p6.units[0].parts[0].writer = 7;
    ok('M6 writer 7 of a one writer plan is an error', (await errs(p6)).some((x) => /writer 7, who does not exist/.test(x)));
    const p6b = base();
    p6b.writers = 5;
    ok('M6 more than three writers is an error', (await errs(p6b)).some((x) => /writers must be a whole number from 1 to 3/.test(x)));
    const p6c = base();
    p6c.writers = 2;
    p6c.units[0].parts[0].writer = 1;
    p6c.units[0].parts[0].wave = 1;
    p6c.units[1].parts[0].writer = 1;
    p6c.units[1].parts[0].wave = 1;
    ok('M6 one writer with two parts in one wave is an error', (await errs(p6c)).some((x) => /writer 1 has part1 and part2 in wave 1/.test(x)));

    // M2: the plan against its inventory
    const invDir = path.join(root, 'course-report');
    node([path.join(HERE, 'intake.ts'), 'inventory', folder, '--out', invDir]);
    const invFile = path.join(invDir, 'inventory.json');
    ok('M2 a plan that accounts for every file passes', (await errs(base(), { inventory: invFile })).length === 0, (await errs(base(), { inventory: invFile })).join('\n'));
    const p2 = base();
    p2.ignored = [];
    ok('M2 a file of the inventory missing from the plan is an error', (await errs(p2, { inventory: invFile })).some((x) => /Old notes\.pdf .* is neither a source of the plan nor in "ignored"/.test(x)));
    ok('M2 an inventory that does not exist is an error', (await errs(base(), { inventory: path.join(root, 'nothing.json') })).some((x) => /inventory .* cannot be read/.test(x)));
    const p2b = base();
    (p2b as { precedence?: string }).precedence = 'loudest';
    ok('L2 an unknown precedence is an error', (await errs(p2b)).some((x) => /precedence "loudest"/.test(x)));
  }

  /* ---------------------------------------------------------- L2: an over budget page is still shown as a draft */
  {
    const big = base();
    big.units[0].deck = [{ source: 'd', pages: [1, 4] }];
    big.units[0].parts[0].slides = [1, 4];
    (big.pages[0] as { estimateMB?: number }).estimateMB = 30;
    const pf = path.join(root, 'big', 'course-plan.json');
    fs.mkdirSync(path.dirname(pf), { recursive: true });
    fs.writeFileSync(pf, JSON.stringify(big));
    const r = node([path.join(HERE, 'intake.ts'), 'plan', pf]);
    ok('L2 a page over budget exits 1 but writes a draft for call 2', r.status === 1 && fs.existsSync(path.join(root, 'big', 'COURSE_PLAN.DRAFT.md')) && !fs.existsSync(path.join(root, 'big', 'COURSE_PLAN.md')), r.out);
  }

  /* ---------------------------------------------------------- H1, H3, H4, M7: the scaffold */
  {
    const plan = base();
    const pf = path.join(root, 'plan', 'course-plan.json');
    fs.mkdirSync(path.dirname(pf), { recursive: true });
    fs.writeFileSync(pf, JSON.stringify(plan, null, 1));
    const out = path.join(root, 'proj');
    // W1: the published HTML may go to a OneDrive folder (--output-dir); the project may not
    const pubDir = path.join(root, 'OneDrive-Pub');
    fs.mkdirSync(pubDir, { recursive: true });
    const r = node([path.join(HERE, 'new-project.ts'), '--plan', pf, '--page', 'probe', '--out', out, '--output-dir', pubDir, '--tmp-prefix', 'intake-check-proj']);
    ok('scaffold: new-project runs on the probe plan (W1 with --output-dir in a OneDrive folder)', r.status === 0, r.out);
    const cloudOut = path.join(root, 'OneDrive-Test', 'proj');
    const rc = node([path.join(HERE, 'new-project.ts'), '--plan', pf, '--page', 'probe', '--out', cloudOut, '--tmp-prefix', 'intake-check-proj']);
    ok('W1 new-project refuses an --out inside a OneDrive folder and writes nothing', rc.status === 1 && /inside OneDrive or a cloud storage folder/.test(rc.out) && !fs.existsSync(cloudOut), rc.out);
    fs.mkdirSync(path.join(root, 'OneDrive-Real'), { recursive: true });
    fs.symlinkSync(path.join(root, 'OneDrive-Real'), path.join(root, 'plain-link'));
    const rl = node([path.join(HERE, 'new-project.ts'), '--plan', pf, '--page', 'probe', '--out', path.join(root, 'plain-link', 'proj'), '--tmp-prefix', 'intake-check-proj']);
    ok('W1 new-project checks --out by its real path (a symlink into OneDrive is refused)', rl.status === 1 && /inside OneDrive or a cloud storage folder/.test(rl.out), rl.out);
    const rp = node([path.join(HERE, 'intake.ts'), 'plan', pf, '--out', path.join(root, 'OneDrive-Plan', 'COURSE_PLAN.md')]);
    ok('W1 intake.ts plan refuses to write COURSE_PLAN.md inside a OneDrive folder', rp.status === 1 && /inside OneDrive or a cloud storage folder/.test(rp.out) && !fs.existsSync(path.join(root, 'OneDrive-Plan', 'COURSE_PLAN.md')), rp.out);
    const practice = JSON.parse(fs.readFileSync(path.join(out, 'web-content', 'practice.json'), 'utf8'));
    ok('H1 the ledger keeps Tutorial 4 Q1 to Q4 across two units', Object.keys(practice.T4.problems).join() === '1,2,3,4' && practice.T4.unitOf['1'] === 'M3' && practice.T4.unitOf['4'] === 'M4' && practice.T4.units.join() === 'M3,M4', JSON.stringify(practice));
    ok('H4 the ledger holds the paper question with its unit and marks', practice.PP1?.problems['1'] === '' && practice.PP1.unitOf['1'] === 'M4' && practice.PP1.marks['1'] === 6, JSON.stringify(practice));
    const topics = JSON.parse(fs.readFileSync(path.join(out, 'web-content', 'topics.json'), 'utf8'));
    ok('H1 a shared topic keeps both units', JSON.stringify(topics.shared.units) === '["M3","M4"]', JSON.stringify(topics));
    ok('H1 an open topic is kept as open', topics.later?.open !== undefined, JSON.stringify(topics));
    const rows = fs.readFileSync(path.join(out, 'scaffold-rows.md'), 'utf8');
    ok('H3 a cited notes source keeps its coverage duty in the writer rows', /`part2` .*Module 4 notes, original pages 1 to 1, cited in words .*every point explained/.test(rows), rows);
    ok('H4 the paper question reaches the writer rows', /\| M4 \| Compre 2024 \(`PP1`, past paper\) \| 1 \(6 marks\) p1 \|/.test(rows), rows);
    ok('H1 Tutorial 4 rows for both units', /\| M3 \| Tutorial 4 \(`T4`\) \| 1, 2 \|/.test(rows) && /\| M4 \| Tutorial 4 \(`T4`\) \| 3, 4 \|/.test(rows), rows);
    const agents = fs.readFileSync(path.join(out, 'AGENTS.md'), 'utf8');
    ok('M7 the generated AGENTS.md carries the browser QA rule word for word', agents.includes(BROWSER_QA));
    ok('M6 the wording owner names writer threads, not one per part file', !/one per part file/.test(agents));
    const b1 = node([path.join(out, 'web-app', 'scripts', 'explain-checks.ts'), path.join(out, 'AGENTS.md')]);
    ok('M7 the generated AGENTS.md passes B1, its Rules included', b1.status === 0 && /0 errors/.test(b1.out), b1.out);
    if (process.env.INTAKE_CHECK_KEEP) fs.cpSync(out, process.env.INTAKE_CHECK_KEEP, { recursive: true });
    ok('H5 the config uses the checked storage prefix', fs.readFileSync(path.join(out, 'notes.config.ts'), 'utf8').includes(`storagePrefix: "${pageStoragePrefix(plan.pages[0])}"`));

    // N2: the scaffold records the approved plan (sha256 and path), and the copy is byte for byte
    const shaOf = (f: string) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
    const cfgText = () => fs.readFileSync(path.join(out, 'notes.config.ts'), 'utf8');
    ok('N2 notes.config.ts records the approved plan sha256 and path', cfgText().includes(`sha256: "${shaOf(pf)}"`) && cfgText().includes(`approved: ${JSON.stringify(pf)}`) && shaOf(path.join(out, 'course-plan.json')) === shaOf(pf), cfgText());
    ok('N2 an open topic with no unit is in the matrix of the page', topics.nowhere?.open !== undefined, JSON.stringify(topics));

    // N5: the rows paste into the brief template as they are
    const tplText = fs.readFileSync(path.join(SKILL, 'references', 'WRITER_BRIEF_TEMPLATE.md'), 'utf8');
    ok('N5 the scaffold rows and the brief template have the same table headers, in order', Object.values(BRIEF_HEADERS).every((h) => tplText.includes(`${h[0]}\n${h[1]}`) && rows.includes(`${h[0]}\n${h[1]}`)), rows);
    ok('N5 a part row has its cells in the template order', /\| `part1` \| 1 \| 1 \| M3 slides 1 to 2 \| the slides only \| `p3-` \| `p3-[a-z0-9-]+` \|/.test(rows), rows);

    // N1: a release has no review gate: a real publish of the scaffold is refused by its content checks only
    const r0 = node([path.join(out, 'web-app', 'scripts', 'publish.ts'), '--expect', 'a'.repeat(64)], out);
    ok('N1 a real publish of the unwritten scaffold is refused by check-content, with no accepted-packet gate', r0.status === 1 && /REFUSED check-content --strict --slides failed/.test(r0.out) && !/accepted packet|promotions\.jsonl|unjudged/i.test(r0.out), r0.out.slice(-1500));
    const dry = node([path.join(out, 'web-app', 'scripts', 'publish.ts'), '--dry-run'], out);
    ok('N1 a dry run of the scaffold mentions no review packets', !/accepted packet|promotions\.jsonl|unjudged/i.test(dry.out) && /^dry run: /m.test(dry.out), dry.out.slice(-1500));
    ok('W1 the generated AGENTS.md keeps working files out of OneDrive and names no review rounds', /never in OneDrive or the course folder/.test(agents) && !/judge|pilot|promot|snapshot|rubric|\bround/i.test(agents.split(root).join('<tmp>')), agents);

    // N2: an open topic decided later: approved plan edited, plan step again, then --sync
    const tj = path.join(out, 'web-content', 'topics.json');
    const t0 = JSON.parse(fs.readFileSync(tj, 'utf8'));
    t0.shared.sections = ['p3-kept'];
    fs.writeFileSync(tj, JSON.stringify(t0));
    const pj = path.join(out, 'web-content', 'practice.json');
    const pr0 = JSON.parse(fs.readFileSync(pj, 'utf8'));
    pr0.T4.problems['1'] = 'p3-q-trace';
    fs.writeFileSync(pj, JSON.stringify(pr0));
    const planRun = node([path.join(HERE, 'intake.ts'), 'plan', pf]);
    ok('N2 COURSE_PLAN.md names the plan sha256', planRun.status === 0 && fs.readFileSync(path.join(path.dirname(pf), 'COURSE_PLAN.md'), 'utf8').includes(`plan sha256 \`${shaOf(pf)}\``), planRun.out);
    const decided = JSON.parse(fs.readFileSync(pf, 'utf8')) as CoursePlan;
    decided.topics.find((t) => t.id === 'later')!.status = 'in';
    fs.writeFileSync(pf, JSON.stringify(decided, null, 1));
    const sync = (p: string) => node([path.join(HERE, 'new-project.ts'), '--plan', p, '--page', 'probe', '--sync', out]);
    const s1 = sync(pf);
    ok('N2 --sync refuses a plan edited after COURSE_PLAN.md was rendered', s1.status === 1 && /changed after intake\.ts plan rendered .*Run the plan step again/.test(s1.out), s1.out);
    node([path.join(HERE, 'intake.ts'), 'plan', pf]);
    const s2 = sync(pf);
    const t2 = JSON.parse(fs.readFileSync(tj, 'utf8'));
    const pr2 = JSON.parse(fs.readFileSync(pj, 'utf8'));
    ok('N2 --sync after the plan step decides the topic and keeps the work done', s2.status === 0 && /topic later: open -> in/.test(s2.out) && t2.later.open === undefined && JSON.stringify(t2.later.units) === '["M4"]' && t2.shared.sections[0] === 'p3-kept' && pr2.T4.problems['1'] === 'p3-q-trace', `${s2.out}\n${JSON.stringify(t2)}`);
    ok('N2 --sync records the new plan sha256 and copies the plan', cfgText().includes(`sha256: "${shaOf(pf)}"`) && shaOf(path.join(out, 'course-plan.json')) === shaOf(pf) && (cfgText().match(/\n  plan: \{/g) || []).length === 1, cfgText());
    const moved = JSON.parse(fs.readFileSync(pf, 'utf8')) as CoursePlan;
    moved.pages[0].units = ['M3'];
    const pf2 = path.join(root, 'plan2', 'course-plan.json');
    fs.mkdirSync(path.dirname(pf2), { recursive: true });
    fs.writeFileSync(pf2, JSON.stringify(moved));
    ok('N2 --sync refuses a page whose units changed', /scaffold a new project for a page whose units changed/.test(sync(pf2).out));
  }

  /* ---------------------------------------------------------- W1: working files never in OneDrive; problemText */
  {
    ok('W1 cloudFolder: ~/Library/CloudStorage is cloud storage', !!cloudFolder(path.join(os.homedir(), 'Library', 'CloudStorage', 'OneDrive-X', 'a')));
    ok('W1 cloudFolder: a folder named onedrive (any case) is cloud storage', !!cloudFolder(path.join(root, 'onedrive-lower', 'x', 'y')));
    ok('W1 cloudFolder: /tmp and the repo are not', cloudFolder(path.join(root, 'plain', 'x')) === null && cloudFolder(SKILL) === null);
    const course = path.join(root, 'w1-course');
    makePdf(path.join(course, 'Lecture 1.pdf'), ['Intro page one', 'Intro page two']);
    const invOut = path.join(root, 'OneDrive-Inv', 'intake');
    const ri = node([path.join(HERE, 'intake.ts'), 'inventory', course, '--out', invOut]);
    ok('W1 intake.ts inventory refuses an --out inside a OneDrive folder', ri.status === 1 && /inside OneDrive or a cloud storage folder/.test(ri.out) && !fs.existsSync(invOut), ri.out);
    ok('problemText: finds Q2 and stops at Q3', problemText('Tutorial 4\nQ1. First.\nQ2. Given x = 3, find y.\n   (a) y when x is 4\nQ3. Third.\n', '2') === 'Q2. Given x = 3, find y.\n   (a) y when x is 4');
    ok('problemText: "2b" finds problem 2', (problemText('1. a\n2. b and c\n3. d\n', '2b') || '').startsWith('2. b'));
    ok('problemText: missing number gives null', problemText('1. a\n', '7') === null);
  }

  /* ---------------------------------------------------------- M7, L2: the documents agree with the code */
  {
    const skill = fs.readFileSync(path.join(SKILL, 'SKILL.md'), 'utf8');
    const ui = fs.readFileSync(path.join(SKILL, 'references', 'UI_ACCEPTANCE.md'), 'utf8');
    ok('M7 SKILL.md carries the browser QA rule word for word', skill.includes(BROWSER_QA));
    ok('M7 UI_ACCEPTANCE.md carries the browser QA rule word for word', ui.includes(BROWSER_QA));
    const pub = fs.readFileSync(path.join(SKILL, 'template', 'web-app', 'scripts', 'publish.ts'), 'utf8');
    const gate = /`(dry run: no content yet\.)`/.exec(skill)?.[1] ?? '';
    ok('L2 the empty gate marker in SKILL.md is the one publish.ts prints at the start of a line', !!gate && pub.includes(`\`${gate} Every step passed except`) && /a line that starts `dry run: no content yet\.`/.test(skill));
    ok('L2 SKILL.md names the precedence question and its default value', /slides-unless-notes-fuller/.test(skill));
    ok('W1 SKILL.md keeps every working file out of OneDrive and the plan in the repo', /never in OneDrive/.test(skill) && /<repo>\/subjects\/<course>-plan\//.test(skill));
    const refs = ['SKILL.md', 'references/WRITER_BRIEF_TEMPLATE.md', 'references/COURSE_INTAKE.md'].map((f) => [f, fs.readFileSync(path.join(SKILL, f), 'utf8')] as const);
    ok('W1 SKILL.md, the brief template and COURSE_INTAKE.md all carry the OneDrive rule', refs.every(([, t]) => /OneDrive/.test(t)), refs.filter(([, t]) => !/OneDrive/.test(t)).map(([f]) => f).join(', '));
    ok('R0 SKILL.md names no review rounds', !/judge|pilot|promot|rubric|snapshot/i.test(skill));
    const tpl = fs.readFileSync(path.join(SKILL, 'references', 'WRITER_BRIEF_TEMPLATE.md'), 'utf8');
    ok('M6 the brief template no longer uses N for both writers and the last part', !/<<N\b/.test(tpl) && /<<WRITERS/.test(tpl) && /<<LAST PART/.test(tpl));
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log(`intake.check: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
