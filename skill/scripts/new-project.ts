// Scaffold a new study notes project from the study-notes-site template.
// Plain node (26 runs .ts directly). Installs nothing: web-app/node_modules is a
// symlink to an existing install: --node-modules <path>, or by default the
// study-notes repo's pnpm install at <skill>/template/web-app/node_modules when
// it is there (--no-node-modules leaves it for later). Every check that can
// fail runs before anything is written. In the study-notes repo a subject's
// project goes in <repo>/subjects/<slug>; the released page reaches the site
// with scripts/site.ts add (the generated AGENTS.md gives the command).
//
// From an approved course plan (the course-folder workflow, references/COURSE_INTAKE.md):
//
//   node new-project.ts --plan course-plan.json --page <page id> --out <repo>/subjects/<slug> \
//     --output-dir <output folder> --build-slides
//
// From decks given by hand:
//
//   node new-project.ts --subject "Operating Systems" --out /path/to/os-notes-L3 \
//     --lecture "L3|Process Management|/path/L3.pdf|4:3" \
//     --lecture "L4|CPU Scheduling|/path/L4.pdf" \
//     [--split L4:30,61] [--writers 3] \
//     [--prefixes p3-,p4-] [--id os3] [--storage-prefix os3notes] [--tmp-prefix os3notes] \
//     [--page-title "OS Notes: Lectures 3 and 4"] [--doc-title "Processes"] \
//     [--output-dir /path/for/html] [--html OS_Notes_L3_L4.html] [--unit Lecture] \
//     [--wording-owner "Gemini 4 Neon writers"] \
//     [--site <slug on the study-notes site>] \
//     [--node-modules /path/to/an/existing/web-app/node_modules | --no-node-modules] [--build-slides] [--no-text]
//
//   node new-project.ts --spec project.json   (the same fields as JSON, see below)
//
// After the approved plan changes (an open topic decided, a question added):
//
//   node new-project.ts --plan course-plan.json --page <page id> --sync /path/to/project
//
// --sync rewrites only the project's course-plan.json copy, the plan record in
// notes.config.ts and the ledgers web-content/topics.json and practice.json
// from the plan, keeping every topic's "sections" and every problem's question
// id or drop reason. It refuses a plan whose units for the page differ from the
// project's (scaffold a new project then) and a plan with errors. Edit the
// approved course-plan.json, never the project copy; run intake.ts plan on it
// and get the user's approval first (verification review N2).
//
// --lecture "ID|Title|deck.pdf|aspect|label": ID is 1 to 4 upper case letters
// and a number 0 to 99 (L3, W2, CH10, M0). aspect is 4:3, 16:9, 16:10, a4 or
// WxH pixels (1280x905); left out (or empty), it is read from the PDF page
// size (after its rotation). label is what the page calls the deck, default
// "<unit> <number>"; a deck that covers two lectures ("Lec 5-6") gets ONE id
// (L5) and a label such as "Lectures 5 and 6" (then also pass --page-title
// and --html).
// One part file per lecture: part1 for the first lecture, and so on. Id
// prefixes default to "p<number>-" (L3 -> p3-); --prefixes gives one per
// lecture, in order.
// --split ID:S1,S2 (repeatable) splits one deck between parts: each listed
// slide starts a new part file, so "--split L4:30,61" gives L4 three parts
// (slides 1 to 29, 30 to 60, 61 to the end) with prefixes p4-, p4b-, p4c-.
// Part files are numbered in deck order across all lectures.
// --writers N (1 to 3, default 3): how many writers work at a time. Writers and
// parts are independent: parts are handed out in reading order, writer 1 to
// N, in waves (wave 1 is parts 1 to N, wave 2 the next N, ...), and a writer
// keeps its thread from one wave to the next. AGENTS.md lists the queue.
//
// The storage prefix (browser state of the page) defaults to the project id
// plus the deck ids ("tocl4l5notes"), so two pages of one course never share
// saved state. Pass --storage-prefix with the prefix of an earlier edition of
// the same page to keep its readers' progress.
//
// spec JSON: { "subject", "out", "id", "storagePrefix", "tmpPrefix", "pageTitle",
//   "docTitle", "outputDir", "html", "unit", "nodeModules", "buildSlides", "writers",
//   "wordingOwner", "lectures": [{ "id", "title", "pdf", "aspect", "prefix", "scope", "label", "split": [30, 61] }] }
//
// The out folder must not be inside OneDrive or ~/Library/CloudStorage/ (its real
// path is checked): projects live under <repo>/subjects/<slug>. --output-dir, the
// folder of the published HTML, may be there.
//
// What it writes (the out folder must not exist, or be empty):
//   notes.config.ts         the project config (web-app finds it as ../notes.config.ts)
//   web-app/                copy of the template app (no node_modules)
//   widgets/example/        the example widget pack, named in the config
//   web-content/partN.md    one stub chapter per part, fixed chapter id <prefix><slug>,
//                           marked "Unwritten scaffold stub" (check rule CP0 refuses to
//                           publish a part that still holds it)
//   web-content/slides/notes.json, web-content/diagrams/index.json
//   tex/                    preamble.tex, extract_diagrams.py, build-part.sh,
//                           test-part.tex, diagrams.json, parts/partN.tex (diagrams only)
//   src/<ID>.txt            pdftotext -layout of each deck (pages split by form feeds)
//   AGENTS.md               project facts, the writer queue, wording ownership, commands
// With --plan, also:
//   decks/<ID>.pdf          a deck or source composed from several files or page ranges
//   src/<N3>.txt, src/ref-<unit>-<k>.txt, src/<sheet>.txt   instructor notes, textbook
//                           chapters and practice sheets as text for the writers
//   web-content/topics.json, practice.json, conflicts.json  (rules CP1, CP3, CP4, CP7):
//                           topics with all their units, open topics kept open; every sheet
//                           problem and selected paper question, merged by ledger id across units
//   course-plan.json        the approved plan, copied; notes.config.ts records its sha256
//                           and path (config.plan), and rule CP7 checks the copy against both
//   scaffold-rows.md        rows for sections 2, 3 and 8 of the writing brief

import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assignWriters, BRIEF_HEADERS, BROWSER_QA, cloudFolder, estimatePage, MAX_WRITERS, pageSiteSlug, pageStoragePrefix, practiceItems, siteSubjects, validatePlan } from './intake.ts';
import type { CoursePlan } from './intake.ts';


const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(HERE, '..');
const TEMPLATE = path.join(SKILL, 'template');

const die = (msg: string): never => {
  console.error(`new-project: ${msg}`);
  process.exit(1);
};

/* ------------------------------------------------------------ arguments */

interface Segment {
  file: string; // absolute
  rel: string; // as the plan names it (relative to the course folder)
  pages: [number, number];
}
interface LectureSpec {
  id: string;
  title: string;
  pdf: string;
  aspect?: string;
  prefix?: string;
  scope?: string;
  label?: string;
  split?: number[];
  segments?: Segment[]; // --plan: the deck is composed from these
  parts?: { file: string; slides: [number, number]; prefix: string; writer?: number; wave?: number }[]; // --plan
}
interface SourceSpec {
  id: string;
  unit: string;
  label: string;
  segments: Segment[];
  cover: 'all' | 'none';
  show: 'link' | 'cite';
  duty: boolean; // the plan gives it a coverage duty (cover "all"), also when it is cited in words only
  pagesRange: [number, number]; // original pages
}
interface Spec {
  subject: string;
  out: string;
  id?: string;
  storagePrefix?: string;
  tmpPrefix?: string;
  pageTitle?: string;
  docTitle?: string;
  outputDir?: string;
  html?: string;
  unit?: string;
  nodeModules?: string;
  noNodeModules?: boolean;
  site?: string;
  buildSlides?: boolean;
  noText?: boolean;
  writers?: number;
  wordingOwner?: string;
  lectures: LectureSpec[];
  sources?: SourceSpec[];
  plan?: { file: string; data: CoursePlan; page: string };
}

function parseArgs(argv: string[]): Spec {
  const get = (name: string) => {
    const i = argv.indexOf(name);
    return i !== -1 ? argv[i + 1] : undefined;
  };
  const specFile = get('--spec');
  const base: Partial<Spec> = specFile ? JSON.parse(fs.readFileSync(path.resolve(specFile), 'utf8')) : {};
  const lectures: LectureSpec[] = [...(base.lectures || [])];
  argv.forEach((a, i) => {
    if (a !== '--lecture') return;
    const [id, title, pdf, aspect, label] = (argv[i + 1] || '').split('|').map((s) => s.trim());
    if (!id || !title || !pdf) die(`--lecture needs "ID|Title|deck.pdf[|aspect[|label]]", got "${argv[i + 1]}"`);
    lectures.push({ id, title, pdf, aspect: aspect || undefined, label: label || undefined });
  });
  argv.forEach((a, i) => {
    if (a !== '--split') return;
    const m = /^([A-Za-z]{1,4}\d{1,2}):(\d+(?:,\d+)*)$/.exec(argv[i + 1] || '');
    if (!m) die(`--split needs "ID:slide[,slide...]" (for example L4:30,61), got "${argv[i + 1]}"`);
    const l = lectures.find((x) => x.id.toUpperCase() === m[1].toUpperCase());
    if (!l) die(`--split names ${m[1]}, which is not a --lecture id`);
    l.split = m[2].split(',').map(Number);
  });
  const prefixes = get('--prefixes');
  if (prefixes) {
    const list = prefixes.split(',').map((s) => s.trim());
    if (list.length !== lectures.length) die(`--prefixes lists ${list.length} prefixes for ${lectures.length} lectures`);
    list.forEach((p, i) => (lectures[i].prefix = p));
  }
  const writersArg = get('--writers');
  const spec: Spec = {
    ...base,
    subject: get('--subject') ?? base.subject ?? '',
    out: get('--out') ?? base.out ?? '',
    id: get('--id') ?? base.id,
    storagePrefix: get('--storage-prefix') ?? base.storagePrefix,
    tmpPrefix: get('--tmp-prefix') ?? base.tmpPrefix,
    pageTitle: get('--page-title') ?? base.pageTitle,
    docTitle: get('--doc-title') ?? base.docTitle,
    outputDir: get('--output-dir') ?? base.outputDir,
    html: get('--html') ?? base.html,
    unit: get('--unit') ?? base.unit,
    nodeModules: get('--node-modules') ?? base.nodeModules,
    noNodeModules: argv.includes('--no-node-modules') || !!base.noNodeModules,
    site: get('--site') ?? base.site,
    buildSlides: argv.includes('--build-slides') || !!base.buildSlides,
    noText: argv.includes('--no-text') || !!base.noText,
    writers: writersArg ? +writersArg : base.writers,
    wordingOwner: get('--wording-owner') ?? base.wordingOwner,
    lectures,
  };
  const planFile = get('--plan');
  if (planFile) fromPlan(spec, planFile, get('--page'));
  if (!spec.subject) die('--subject is required');
  if (!spec.out) die('--out is required');
  if (!spec.lectures.length) die('at least one --lecture (or --plan with --page) is required');
  if (spec.writers !== undefined && (!Number.isInteger(spec.writers) || spec.writers < 1 || spec.writers > MAX_WRITERS)) die(`--writers must be 1 to ${MAX_WRITERS} (at most three writers at a time)`);
  return spec;
}

/** --plan: the units of one page of an approved course plan become the lectures, sources and parts. */
function fromPlan(spec: Spec, planFile: string, pageId: string | undefined) {
  const abs = path.resolve(planFile);
  if (!fs.existsSync(abs)) die(`no plan at ${abs}`);
  const plan = JSON.parse(fs.readFileSync(abs, 'utf8')) as CoursePlan;
  const page = plan.pages.find((p) => p.id === pageId) || (plan.pages.length === 1 && !pageId ? plan.pages[0] : undefined);
  if (!page) die(`--page must name one of the plan's pages: ${plan.pages.map((p) => p.id).join(', ')}`);
  if (spec.lectures.length) die('--plan and --lecture cannot be combined');
  const folder = plan.course.folder;
  const seg = (sid: string, pages: [number, number]): Segment => {
    const s = plan.sources.find((x) => x.id === sid);
    if (!s) return die(`plan: unknown source ${sid}`);
    return { file: path.resolve(folder, s.file), rel: s.file, pages };
  };
  spec.subject ||= plan.course.title;
  spec.unit ||= plan.course.unitWord || 'Lecture';
  spec.pageTitle ||= page.title;
  spec.html ||= page.html;
  spec.storagePrefix ||= pageStoragePrefix(page); // the prefix intake.ts plan checked for collisions
  spec.site ||= pageSiteSlug(page);
  spec.id ||= page.id.toLowerCase().replace(/[^a-z0-9-]/g, '');
  spec.writers ||= plan.writers;
  spec.plan = { file: abs, data: plan, page: page.id };
  spec.sources = [];
  for (const uid of page.units) {
    const u = plan.units.find((x) => x.id === uid);
    if (!u) return die(`plan: page ${page.id} names unknown unit ${uid}`);
    spec.lectures.push({
      id: u.id,
      title: u.title,
      label: u.label,
      pdf: '',
      segments: u.deck.map((d) => seg(d.source, d.pages)),
      parts: u.parts,
    });
    for (const a of u.also || []) {
      if (a.show === 'panel') return die(`plan: unit ${u.id} also ${a.deck}: show "panel" means the document is the unit's deck; put it in "deck"`);
      // a cited source has no page keys, so the app checks no page of it (cover none); its
      // coverage duty from the plan stays in the writer rows (finding H3 of review 2)
      spec.sources.push({ id: a.deck, unit: u.id, label: a.label, segments: [seg(a.source, a.pages)], cover: a.show === 'cite' ? 'none' : a.cover, show: a.show, duty: a.cover === 'all', pagesRange: a.pages });
    }
  }
}

/* ------------------------------------------------------------ helpers */

const slug = (s: string, max = 40) =>
  s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/, '') || 'notes';
const alnum = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ts = (v: unknown) =>
  JSON.stringify(v, null, 2)
    .replace(/"([A-Za-z_][A-Za-z0-9_]*)":/g, '$1:')
    .replace(/\[\s*(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\s*\]/g, '[$1, $2]');

const sha256 = (f: string) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');

/**
 * The plan file's sha256, after checking that it is the plan the user approved:
 * when a COURSE_PLAN.md beside it names another plan sha256 (intake.ts plan
 * writes it), the plan was edited after the plan step ran, and nothing may be
 * scaffolded or synced from it until the step runs again (verification review N2).
 */
function approvedPlanSha(planAbs: string): string {
  const sha = sha256(planAbs);
  const view = path.join(path.dirname(planAbs), 'COURSE_PLAN.md');
  const rendered = fs.existsSync(view) ? /plan sha256 `([0-9a-f]{64})`/.exec(fs.readFileSync(view, 'utf8'))?.[1] : undefined;
  if (rendered && rendered !== sha) {
    die(`${planAbs} changed after intake.ts plan rendered ${view} (plan sha256 ${sha.slice(0, 12)}, the approval view was rendered from ${rendered.slice(0, 12)}). Run the plan step again: node ${path.join(HERE, 'intake.ts')} plan ${JSON.stringify(planAbs)}, show COURSE_PLAN.md and get the user's approval, then scaffold or sync`);
  }
  return sha;
}

type Ledger = Record<string, { label: string; source: string; kind: string; units: string[]; unitOf: Record<string, string>; marks?: Record<string, number>; page?: Record<string, number>; problems: Record<string, unknown> }>;

/** topics.json and practice.json of one page, computed from the plan alone (scaffold and --sync share it). */
function planLedgers(plan: CoursePlan, pageUnits: Set<string>) {
  // practice items: every sheet problem and every selected paper question of the page's units,
  // MERGED by ledger id across units, each problem keeping its own unit (finding H1 of review 2)
  const items = practiceItems(plan, pageUnits);
  const practice: Ledger = {};
  for (const x of items) {
    const e = (practice[x.sheet] ||= { label: x.label, source: plan.sources.find((s) => s.id === x.source)?.file ?? x.source, kind: x.kind, units: [], unitOf: {}, problems: {} });
    if (!e.units.includes(x.unit)) e.units.push(x.unit);
    e.unitOf[x.q] = x.unit;
    e.problems[x.q] = '';
    if (x.marks !== undefined) (e.marks ||= {})[x.q] = x.marks;
    if (x.page !== undefined) (e.page ||= {})[x.q] = x.page;
  }
  // topic matrix: every topic of the page's units, with ALL its units on this page; open topics
  // kept as open, also an open topic with no unit yet (CP7 checks the same set)
  const topics: Record<string, Record<string, unknown>> = {};
  for (const t of plan.topics) {
    const mine = t.units.filter((x) => pageUnits.has(x));
    if (t.status === 'in' && mine.length) topics[t.id] = { text: t.text, units: mine, ...(t.refs?.length ? { refs: t.refs } : {}), ...(t.module ? { module: t.module } : {}), sections: [] };
    else if (t.status === 'open' && (mine.length || !t.units.length)) topics[t.id] = { text: t.text, units: mine, open: 'waits for the user\'s decision in the approved course-plan.json', sections: [] };
    else if (t.status === 'out' && (t.units.some((x) => pageUnits.has(x)) || !t.units.length)) topics[t.id] = { text: t.text, unit: null, out: t.reason || 'out of scope' };
  }
  return { items, practice, topics };
}

/** --sync: bring a scaffolded project's plan copy and ledgers up to the approved plan, keeping the work done. */
async function syncProject(planFile: string, pageId: string | undefined, dir: string): Promise<never> {
  const abs = path.resolve(planFile);
  const root = path.resolve(dir);
  if (!fs.existsSync(abs)) die(`no plan at ${abs}`);
  const cfgFile = path.join(root, 'notes.config.ts');
  if (!fs.existsSync(cfgFile)) die(`--sync ${root}: no notes.config.ts there`);
  const cloudSync = cloudFolder(root);
  if (cloudSync) die(`--sync ${cloudSync} is inside OneDrive or a cloud storage folder; projects live under the study-notes repo (<repo>/subjects/<slug>)`);
  const plan = JSON.parse(fs.readFileSync(abs, 'utf8')) as CoursePlan;
  const page = plan.pages.find((p) => p.id === pageId) || (plan.pages.length === 1 && !pageId ? plan.pages[0] : undefined);
  if (!page) die(`--page must name one of the plan's pages: ${plan.pages.map((p) => p.id).join(', ')}`);
  const sha = approvedPlanSha(abs);
  const { errors } = await validatePlan(plan, { checkFiles: true, planDir: path.dirname(abs) });
  if (errors.length) die(`the plan has ${errors.length} error(s); fix it and run intake.ts plan first:\n  ${errors.join('\n  ')}`);
  const cfg = (await import(pathToFileURL(cfgFile).href)).default as { lectures: { id: string }[] };
  const have = cfg.lectures.map((l) => l.id).sort().join(', ');
  const want = [...page!.units].sort().join(', ');
  if (have !== want) die(`page ${page!.id} of the plan has the units ${want}, the project ${have}: --sync keeps the decks; scaffold a new project for a page whose units changed`);
  const { practice, topics } = planLedgers(plan, new Set(page!.units));
  const read = (f: string) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(root, 'web-content', f), 'utf8')) as Record<string, Record<string, unknown>>;
    } catch {
      return {};
    }
  };
  const report: string[] = [];
  const oldTopics = read('topics.json');
  for (const [id, rec] of Object.entries(topics)) {
    const old = oldTopics[id];
    if (!old) report.push(`topic ${id}: added`);
    else {
      if (Array.isArray(old.sections) && old.sections.length && 'sections' in rec) rec.sections = old.sections;
      const was = old.out !== undefined ? 'out' : old.open !== undefined ? 'open' : 'in';
      const now = rec.out !== undefined ? 'out' : rec.open !== undefined ? 'open' : 'in';
      if (was !== now) report.push(`topic ${id}: ${was} -> ${now}`);
    }
  }
  for (const id of Object.keys(oldTopics)) if (!topics[id]) report.push(`topic ${id}: no longer in the plan for this page, removed from topics.json`);
  const oldPractice = read('practice.json');
  for (const [sheet, e] of Object.entries(practice)) {
    const oldProbs = (oldPractice[sheet]?.problems || {}) as Record<string, unknown>;
    for (const q of Object.keys(e.problems)) {
      if (q in oldProbs) e.problems[q] = oldProbs[q];
      else report.push(`${e.label} problem ${q}: added (no question yet)`);
    }
    for (const q of Object.keys(oldProbs)) if (!(q in e.problems)) report.push(`${e.label} problem ${q}: no longer assigned, removed (its question ${JSON.stringify(oldProbs[q])} stays in the notes until a writer changes it)`);
  }
  for (const sheet of Object.keys(oldPractice)) if (!practice[sheet]) report.push(`ledger ${sheet}: no longer in the plan for this page, removed`);
  fs.writeFileSync(path.join(root, 'web-content', 'topics.json'), `${JSON.stringify(topics, null, 2)}\n`);
  fs.writeFileSync(path.join(root, 'web-content', 'practice.json'), `${JSON.stringify(practice, null, 2)}\n`);
  fs.copyFileSync(abs, path.join(root, 'course-plan.json'));
  const rec = `plan: ${ts({ file: 'course-plan.json', sha256: sha, approved: abs })}`.replace(/\n/g, '\n  ');
  let text = fs.readFileSync(cfgFile, 'utf8');
  if (/\n  plan: \{[\s\S]*?\n  \},?\n/.test(text)) text = text.replace(/\n  plan: \{[\s\S]*?\n  \}(,?)\n/, `\n  ${rec}$1\n`);
  else text = text.replace(/\n\};\n\nexport default config;/, `,\n  ${rec}\n};\n\nexport default config;`).replace(/,,\n  plan:/, ',\n  plan:');
  fs.writeFileSync(cfgFile, text);
  console.log(`new-project --sync: ${root} now follows ${abs} (sha256 ${sha.slice(0, 12)})`);
  for (const r of report) console.log(`  ${r}`);
  if (!report.length) console.log('  ledgers unchanged');
  console.log('  next: node web-app/scripts/check-content.ts --strict --slides; give each change to the writer of its part, and update WRITING_BRIEF.md sections 2, 3 and 8 when a problem or topic moved');
  process.exit(0);
}

function pdfInfo(pdf: string): { pages: number; w: number; h: number } {
  let out = '';
  try {
    out = execFileSync('pdfinfo', [pdf], { encoding: 'utf8' });
  } catch (e) {
    die(`pdfinfo failed on ${pdf}: ${e instanceof Error ? e.message : String(e)}`);
  }
  const pages = +(/^Pages:\s+(\d+)/m.exec(out)?.[1] ?? 0);
  const size = /^Page size:\s+([\d.]+)\s+x\s+([\d.]+)/m.exec(out);
  const rot = +(/^Page rot:\s+(\d+)/m.exec(out)?.[1] ?? 0);
  if (!pages) die(`pdfinfo reports no pages for ${pdf}`);
  let w = size ? +size[1] : 4;
  let h = size ? +size[2] : 3;
  if (rot % 180 === 90) [w, h] = [h, w]; // a portrait page shown landscape (rotated 90) is a landscape slide
  return { pages, w, h };
}

/** Render size of a deck: 1200 wide for 4:3 or narrower, 1280 for wider decks; 1000 for a portrait document page. */
function renderSize(aspect: string | undefined, info: { w: number; h: number }, portraitWidth = 1200): [number, number] {
  const a = (aspect || '').toLowerCase();
  const px = /^(\d{3,4})x(\d{3,4})$/.exec(a);
  if (px) return [+px[1], +px[2]];
  const ratio =
    a === 'a4' ? Math.SQRT2 : /^\d+(\.\d+)?:\d+(\.\d+)?$/.test(a) ? +a.split(':')[0] / +a.split(':')[1] : a ? die(`unknown aspect "${aspect}" (4:3, 16:9, 16:10, a4 or WxH)`) : info.w / info.h;
  const w = ratio < 1 ? portraitWidth : ratio <= 4 / 3 + 0.01 ? 1200 : 1280;
  return [w, Math.round(w / ratio)];
}

function copyDir(from: string, to: string, skip: (rel: string) => boolean = () => false, rel = '') {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.name === '.DS_Store' || skip(r)) continue;
    const a = path.join(from, e.name);
    const b = path.join(to, e.name);
    if (e.isSymbolicLink()) continue; // never copy a node_modules symlink
    if (e.isDirectory()) copyDir(a, b, skip, r);
    else fs.copyFileSync(a, b);
  }
}

const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (/[\u2013\u2014]/.test(text)) die(`refusing to write an em or en dash into ${file}`);
  fs.writeFileSync(file, text);
};

/** Composes segments into one PDF with poppler (pdfseparate, pdfunite) in a scratch folder; never writes beside the originals. */
function compose(segments: Segment[], outPdf: string) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-compose-'));
  const pages: string[] = [];
  segments.forEach((s, k) => {
    const pat = path.join(tmp, `s${k}-%d.pdf`);
    const r = spawnSync('pdfseparate', ['-f', String(s.pages[0]), '-l', String(s.pages[1]), s.file, pat], { encoding: 'utf8' });
    if (r.status !== 0) die(`pdfseparate failed on ${s.file}: ${r.stderr}`);
    for (let p = s.pages[0]; p <= s.pages[1]; p++) pages.push(path.join(tmp, `s${k}-${p}.pdf`));
  });
  fs.mkdirSync(path.dirname(outPdf), { recursive: true });
  const r = spawnSync('pdfunite', [...pages, outPdf], { encoding: 'utf8' });
  if (r.status !== 0) die(`pdfunite failed: ${r.stderr}`);
  fs.rmSync(tmp, { recursive: true, force: true });
}

const STUB = 'Unwritten scaffold stub';

/* ------------------------------------------------------------ checks before writing */

{
  const argv = process.argv.slice(2);
  const at = argv.indexOf('--sync');
  if (at !== -1) {
    const pf = argv[argv.indexOf('--plan') + 1];
    if (argv.indexOf('--plan') === -1 || !pf || !argv[at + 1]) die('--sync needs --plan <approved course-plan.json> [--page <id>] --sync <project folder>');
    await syncProject(pf, argv.includes('--page') ? argv[argv.indexOf('--page') + 1] : undefined, argv[at + 1]);
  }
}
const spec = parseArgs(process.argv.slice(2));
const OUT = path.resolve(spec.out);
// working files never live in OneDrive or cloud storage; only the published HTML (--output-dir) may
const cloudOut = cloudFolder(OUT);
if (cloudOut) die(`--out ${cloudOut} is inside OneDrive or a cloud storage folder; put the project under the study-notes repo (<repo>/subjects/<slug>) or /tmp, and only the published HTML (--output-dir) in OneDrive`);
if (fs.existsSync(OUT) && fs.readdirSync(OUT).filter((f) => f !== '.DS_Store').length) die(`${OUT} exists and is not empty`);
if (!fs.existsSync(path.join(TEMPLATE, 'web-app', 'vite.config.js'))) die(`no template at ${TEMPLATE}`);
if (spec.plan) {
  for (const s of spec.sources || []) for (const g of s.segments) if (g.file.startsWith(OUT + path.sep)) die('the project folder must not be inside the course folder');
  const { errors } = await validatePlan(spec.plan.data, { checkFiles: true, planDir: path.dirname(spec.plan.file) });
  if (errors.length) die(`the plan has ${errors.length} error(s); run intake.ts plan first:\n  ${errors.join('\n  ')}`);
  const folder = path.resolve(spec.plan.data.course.folder);
  if (OUT === folder || OUT.startsWith(folder + path.sep)) die(`--out ${OUT} is inside the course folder ${folder}; the course folder is read only`);
}
// the approved plan's sha256, recorded in notes.config.ts (config.plan) and checked by rule CP7
const PLAN_SHA = spec.plan ? approvedPlanSha(spec.plan.file) : '';

// node_modules preflight (finding 18): before anything is written, so a bad
// path never leaves a half made project behind.
let nmTarget = '';
// default: the study-notes repo's pnpm install (skill/template/web-app/node_modules)
const REPO_NM = path.join(SKILL, 'template', 'web-app', 'node_modules');
if (!spec.nodeModules && !spec.noNodeModules && fs.existsSync(path.join(REPO_NM, '.bin', 'vite'))) spec.nodeModules = REPO_NM;
if (spec.nodeModules && !spec.noNodeModules) {
  const given = path.resolve(spec.nodeModules);
  const need = ['.bin/vite', 'katex/dist/katex.mjs', 'react', 'vite-plugin-singlefile'];
  const lacking = need.filter((n) => !fs.existsSync(path.join(given, n)));
  if (lacking.length) {
    die(
      `--node-modules ${given} is not a usable install (missing ${lacking.join(', ')}). If it is a symlink, its target moved or was deleted (in the study-notes repo: pnpm install --frozen-lockfile in skill/template/web-app); ` +
        `see template/README.md "node_modules: the shared install". Nothing was written.`,
    );
  }
  nmTarget = fs.realpathSync(given); // link to the real install, not to another symlink
}

const unit = spec.unit || 'Lecture';
const units = `${unit}s`;
const seenIds = new Set<string>();
const seenPrefixes = new Set<string>();
const decksDir = path.join(OUT, 'decks');
const lectures = spec.lectures.map((l) => {
  const id = l.id.toUpperCase();
  if (!/^[A-Z]{1,4}(0|[1-9]\d?)$/.test(id)) die(`lecture id "${l.id}" must be 1 to 4 letters and a number 0 to 99 (for example L3)`);
  if (seenIds.has(id)) die(`lecture id ${id} is listed twice`);
  seenIds.add(id);
  const n = +/\d+$/.exec(id)![0];
  const prefix = l.prefix || `p${n}-`;
  if (!/^[a-z][a-z0-9]*-$/.test(prefix)) die(`id prefix "${prefix}" must be lower case letters and digits ending in "-" (for example p3-)`);
  // a composed deck (several segments, or part of one file) is made under decks/ after the checks
  const segs = l.segments || [];
  const composed = segs.length > 1 || (segs.length === 1 && (segs[0].pages[0] !== 1 || segs[0].pages[1] !== pdfInfo(segs[0].file).pages));
  const pdf = composed ? path.join(decksDir, `${id}.pdf`) : path.resolve(segs.length ? segs[0].file : l.pdf);
  if (!composed && !fs.existsSync(pdf)) die(`deck PDF not found: ${pdf}`);
  const pages = composed ? segs.reduce((s, g) => s + g.pages[1] - g.pages[0] + 1, 0) : pdfInfo(pdf).pages;
  const render = renderSize(l.aspect, pdfInfo(segs.length ? segs[0].file : pdf));
  let at = 1;
  const from = composed
    ? segs.map((g) => {
        const f = { file: g.rel, pages: g.pages, at };
        at += g.pages[1] - g.pages[0] + 1;
        return f;
      })
    : undefined;
  return { id, n, title: l.title, scope: l.scope, label: l.label, pdf, pages, render, prefix, split: [...(l.split || [])].sort((a, b) => a - b), composed, segs, from, planParts: l.parts };
});

const sources = (spec.sources || []).map((s) => {
  const id = s.id.toUpperCase();
  if (!/^[A-Z]{1,4}(0|[1-9]\d?)$/.test(id)) die(`source id "${s.id}" must be 1 to 4 letters and a number 0 to 99 (for example N3)`);
  if (seenIds.has(id)) die(`deck id ${id} is used twice`);
  seenIds.add(id);
  const g = s.segments[0];
  const info = pdfInfo(g.file);
  const composed = s.segments.length > 1 || g.pages[0] !== 1 || g.pages[1] !== info.pages;
  const pdf = composed ? path.join(decksDir, `${id}.pdf`) : g.file;
  const pages = s.segments.reduce((t, x) => t + x.pages[1] - x.pages[0] + 1, 0);
  return { ...s, id, pdf, pages, composed, render: renderSize(undefined, info, 1000) };
});

// Part files: from the plan, or one per lecture and one per slide range of a split deck.
interface Part {
  l: (typeof lectures)[number];
  from: number;
  to: number;
  whole: boolean;
  prefix: string;
  chapterId: string;
  part: string;
  writer: number;
  wave: number;
}
const WRITERS = spec.writers || 3;
let parts: Part[];
if (spec.plan) {
  parts = lectures.flatMap((l) =>
    (l.planParts || []).map((p) => ({ l, from: p.slides[0], to: p.slides[1], whole: p.slides[0] === 1 && p.slides[1] === l.pages, prefix: p.prefix, chapterId: `${p.prefix}${slug(l.title)}`, part: p.file, writer: p.writer || 0, wave: p.wave || 0 })),
  );
  for (const p of parts) {
    if (seenPrefixes.has(p.prefix)) die(`id prefix ${p.prefix} is used twice`);
    seenPrefixes.add(p.prefix);
  }
} else {
  parts = lectures
    .flatMap((l) => {
      l.split.forEach((s, k) => {
        if (!Number.isInteger(s) || s < 2 || s > l.pages) die(`split slide ${s} of ${l.id} must be 2 to ${l.pages}`);
        if (k && s === l.split[k - 1]) die(`split slide ${s} of ${l.id} is listed twice`);
      });
      const starts = [1, ...l.split];
      return starts.map((from, k) => {
        const to = k + 1 < starts.length ? starts[k + 1] - 1 : l.pages;
        const prefix = k === 0 ? l.prefix : `${l.prefix.slice(0, -1)}${String.fromCharCode(98 + k - 1)}-`;
        if (seenPrefixes.has(prefix)) die(`id prefix ${prefix} is used twice`);
        seenPrefixes.add(prefix);
        return { l, from, to, whole: starts.length === 1, prefix, chapterId: `${prefix}${slug(l.title)}`, part: '', writer: 0, wave: 0 };
      });
    })
    .map((p, i) => ({ ...p, part: `part${i + 1}` }));
}
// writers and waves (finding 13; one rule with intake.ts plan): parts in reading order, writer 1 to N, then the next wave
assignWriters(parts, WRITERS).forEach((a, i) => {
  parts[i].writer = a.writer;
  parts[i].wave = a.wave;
});
for (const p of parts) if (p.writer > WRITERS) die(`${p.part} goes to writer ${p.writer}, but there are ${WRITERS} writer(s)`);
{
  const slot = new Map<string, string>();
  for (const p of parts) {
    const k = `${p.writer}/${p.wave}`;
    if (slot.has(k)) die(`writer ${p.writer} has ${slot.get(k)} and ${p.part} in wave ${p.wave}; a writer takes one part per wave`);
    slot.set(k, p.part);
  }
}

const ids = lectures.map((l) => l.id.toLowerCase()).join('');
const projectId = spec.id || slug(spec.subject, 20).replace(/-/g, '') || 'notes';
if (!/^[a-z0-9][a-z0-9-]*$/.test(projectId)) die(`project id "${projectId}" must be lower case letters, digits and hyphens`);
// finding 11: the deck ids are part of the default prefix, so two pages of one course never share browser state
const storagePrefix = spec.storagePrefix || `${alnum(projectId)}${spec.id ? '' : ids}notes`.slice(0, 40);
if (!/^[a-z][a-z0-9]*$/.test(storagePrefix)) die(`storage prefix "${storagePrefix}" must be lower case letters and digits`);
const tmpPrefix = spec.tmpPrefix || storagePrefix;
// the study-notes site (the repo this skill lives in): one origin for every subject, so one storage prefix per subject
const REPO = fs.existsSync(path.join(SKILL, '..', 'docs')) && fs.existsSync(path.join(SKILL, '..', 'skill', 'SKILL.md')) ? path.resolve(SKILL, '..') : '';
const siteSlug = spec.site || projectId;
if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(siteSlug)) die(`site slug "${siteSlug}" must be lower case letters, digits and hyphens`);
{
  const owner = siteSubjects().find((x) => x.storagePrefix === storagePrefix && x.slug !== siteSlug);
  if (owner) die(`storage prefix "${storagePrefix}" is already used by site subject "${owner.slug}" (${owner.title}, docs/subjects.json); every subject shares one origin. Pass another --storage-prefix, or --site ${owner.slug} if this is a new edition of that subject. Nothing was written.`);
}
if (!/^[a-z0-9][a-z0-9-]*$/.test(tmpPrefix)) die(`tmp prefix "${tmpPrefix}" must be lower case letters, digits and hyphens`);
const ns = lectures.map((l) => l.n);
const run = lectures.every((l, i) => i === 0 || l.n === lectures[i - 1].n + 1);
const span = ns.length === 1 ? `${unit} ${ns[0]}` : run ? `${units} ${ns[0]} to ${ns[ns.length - 1]}` : `${units} ${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}`;
const pageTitle = spec.pageTitle || `${spec.subject} Notes: ${span}`;
const docTitle = spec.docTitle || (lectures.length === 1 ? lectures[0].title : spec.subject);
const idsTag = lectures.length === 1 ? lectures[0].id : `${lectures[0].id}_${lectures[lectures.length - 1].id}`;
const html = spec.html || `${spec.subject.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '')}_Notes_${idsTag}.html`;
if (!/^[A-Za-z0-9._-]+\.html$/.test(html)) die(`output file name "${html}" must be letters, digits, dot, underscore or hyphen, ending in .html`);
const outputDir = path.resolve(spec.outputDir || path.dirname(OUT));
const totalPages = lectures.reduce((a, l) => a + l.pages, 0);
const shownSourcePages = sources.filter((s) => s.show === 'link').reduce((a, s) => a + s.pages, 0);
// about 20 KB of WebP per slide (at least the template default of 3.6 MB); about 75 KB per A4 source page
const slideBudgetMB = Math.max(3.6, Math.ceil(((totalPages * 20) / 1024) * 10) / 10);
const sourceBudgetMB = shownSourcePages ? Math.ceil(((shownSourcePages * 75) / 1024) * 10) / 10 : 0;
const est = spec.plan ? estimatePage(spec.plan.data, spec.plan.page).mb : 0;
const maxHtmlMB = Math.min(25, Math.max(8, Math.ceil((slideBudgetMB + sourceBudgetMB) * 1.37 + 4), Math.ceil(est)));
const wordingOwner = spec.wordingOwner || `the Gemini 4 Neon writers (T3 provider antigravity, model gemini-4-neon): ${WRITERS} writer thread(s), each writing the part files the queue below gives it, wave by wave`;

console.log(`new-project: ${spec.subject} (${projectId}), ${lectures.length} ${lectures.length === 1 ? unit.toLowerCase() : units.toLowerCase()}, ${totalPages} slides${sources.length ? `, ${sources.length} source documents (${shownSourcePages} pages shown)` : ''}, ${parts.length} parts for ${WRITERS} writer(s) -> ${OUT}`);

/* ------------------------------------------------------------ write */

// 0. composed decks and sources (poppler only; the originals are never touched)
for (const l of lectures) if (l.composed) compose(l.segs, l.pdf);
for (const s of sources) if (s.composed) compose(s.segments, s.pdf);
for (const l of lectures.filter((x) => x.composed)) {
  const got = pdfInfo(l.pdf).pages;
  if (got !== l.pages) die(`composed deck ${l.pdf} has ${got} pages, expected ${l.pages}`);
  console.log(`  decks/${l.id}.pdf: ${got} pages from ${l.segs.length} segment(s)`);
}

// 1. app, example pack, tex tools
copyDir(path.join(TEMPLATE, 'web-app'), path.join(OUT, 'web-app'), (r) => r === 'node_modules' || r.startsWith('node_modules/'));
copyDir(path.join(TEMPLATE, 'widget-packs', 'example'), path.join(OUT, 'widgets', 'example'));
fs.mkdirSync(path.join(OUT, 'tex', 'parts'), { recursive: true });
for (const f of ['preamble.tex', 'extract_diagrams.py', 'build-part.sh', 'test-part.tex']) {
  fs.copyFileSync(path.join(TEMPLATE, 'tex', f), path.join(OUT, 'tex', f));
}
fs.chmodSync(path.join(OUT, 'tex', 'build-part.sh'), 0o755);
fs.chmodSync(path.join(OUT, 'tex', 'extract_diagrams.py'), 0o755);

// 2. config
const config = {
  id: projectId,
  storagePrefix,
  tmpPrefix,
  pageTitle,
  docTitle,
  output: { html },
  // inside a site repo the page is published at docs/<slug>/: Ask AI's "Edit the prompt" opens the home page's Settings
  ...(REPO ? { siteHome: '../' } : {}),
  ui: { brand: `${spec.subject} Notes`, subject: spec.subject, unit, units },
  lectures: lectures.map((l) => ({
    id: l.id,
    n: l.n,
    label: l.label || `${unit} ${l.n}`,
    title: l.title,
    ...(l.scope ? { scope: l.scope } : {}),
    deck: { pdf: l.pdf, pages: l.pages, render: l.render, ...(l.from ? { from: l.from } : {}) },
  })),
  ...(sources.length
    ? { sources: sources.map((s) => ({ id: s.id, unit: s.unit, kind: 'pages', label: s.label, pdf: s.pdf, pages: s.pages, render: s.render, cover: s.cover, show: s.show })) }
    : {}),
  parts: parts.map((p) => ({ file: p.part, lecture: p.l.id, idPrefix: p.prefix })),
  widgetPacks: ['./widgets/example'],
  slideBudgetMB,
  ...(sourceBudgetMB ? { sourceBudgetMB } : {}),
  maxHtmlMB,
  slideTitleIgnore: [] as string[],
  paths: { content: './web-content', tex: './tex', slideText: './src', ratings: './ratings', output: outputDir },
  ...(spec.plan ? { plan: { file: 'course-plan.json', sha256: PLAN_SHA, approved: spec.plan.file } } : {}),
  checks: {
    // ids that must exist per part file: the fixed chapter ids; add the
    // section ids once the writers settle them
    registry: Object.fromEntries(parts.map((p) => [`${p.part}.md`, [p.chapterId]])),
    // substrings that must stay (worked numbers, after an independent audit); never loosen
    verified: {},
    minFigures: 0,
    minQuestions: 0,
    forbiddenDirectives: ['overview', 'related'],
  },
};
write(
  path.join(OUT, 'notes.config.ts'),
  `// Project config of "${spec.subject}" (made by study-notes-site/scripts/new-project.ts).
// The web-app finds this file as ../notes.config.ts; NOTES_PROJECT_FILE=<path>
// picks another config. Every relative path resolves against this folder.
// Contract: web-app/projects/types.ts. Raise checks.minFigures and
// checks.minQuestions, and fill checks.registry and checks.verified, as the
// notes take shape (they are never loosened afterwards). Keep storagePrefix
// for every later edition of this page: readers' saved progress lives under it.
import type { ProjectConfig } from './web-app/projects/types.ts';

const config: ProjectConfig = ${ts(config)};

export default config;
`,
);

// 3. content skeleton
for (const p of parts) {
  const l = p.l;
  const range = p.whole ? '' : ` (slides ${p.from} to ${p.to})`;
  const own = sources.filter((s) => s.unit === l.id && s.cover === 'all').map((s) => `${s.label} (keys ${s.id}-1 to ${s.id}-${s.pages})`);
  write(
    path.join(OUT, 'web-content', `${p.part}.md`),
    `# ${l.title}${range} {slides:${l.id}-${p.from}} {#${p.chapterId}}

${STUB}: ${unit} ${l.n}${p.whole ? ` (${l.pages} slides)` : `, slides ${p.from} to ${p.to} of ${l.pages}`}. The writer replaces this paragraph with the notes for slides ${p.from} to ${p.to}${own.length ? ` and the pages of ${own.join(', ')} that belong to them` : ''}: every source point present and explained, a slide marker on every "#" and "##" heading, ids starting with "${p.prefix}". Rule CP0 refuses to publish while this paragraph is here.

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
:::
`,
  );
  write(
    path.join(OUT, 'tex', 'parts', `${p.part}.tex`),
    `% Diagrams-only source for ${p.part} (${unit} ${l.n}, ${l.title}${range}).
% Notes text lives only in web-content/${p.part}.md; this file holds just the
% diagram environments, with the same ids and captions as the md. Every
% diagram id starts with "${p.prefix}".
% Extract to SVG with: python3 -I tex/extract_diagrams.py ${p.part}
% Check the TikZ alone with: tex/build-part.sh ${p.part} (it prints NO PDF and
% exits 1 until the file holds a diagram). Commented lines are never extracted.
%
% \\begin{diagram}{${p.prefix}example}{Caption, the same as in the md.}
% \\begin{tikzpicture}[font=\\sffamily\\small, >=Stealth]
%   \\node[draw=accent, fill=accentlight, rounded corners=2pt] (a) {A};
% \\end{tikzpicture}
% \\end{diagram}
`,
  );
}
write(path.join(OUT, 'web-content', 'slides', 'notes.json'), `${JSON.stringify({ skip: {}, titles: {} }, null, 2)}\n`);
write(path.join(OUT, 'web-content', 'diagrams', 'index.json'), '{}\n');
write(
  path.join(OUT, 'tex', 'diagrams.json'),
  `${JSON.stringify(
    {
      prefixes: parts.map((p) => p.prefix),
      partPrefixes: Object.fromEntries(parts.map((p) => [p.part, p.prefix])),
      build: `/tmp/${tmpPrefix}-diagrams`,
      out: '../web-content/diagrams',
    },
    null,
    2,
  )}\n`,
);

// 4. text for the writers (form feeds between pages, as build-slides.ts reads it)
fs.mkdirSync(path.join(OUT, 'src'), { recursive: true });
const textOf = (pdf: string, out: string, range?: [number, number]) => {
  const args = ['-layout', '-enc', 'UTF-8', ...(range ? ['-f', String(range[0]), '-l', String(range[1])] : []), pdf, out];
  const r = spawnSync('pdftotext', args, { encoding: 'utf8' });
  if (r.status !== 0) die(`pdftotext failed on ${pdf}: ${r.stderr}`);
  // en and em dashes become hyphens, exactly as build-slides.ts cleans slide
  // text, so the file holds no dash and the slide text is unchanged
  const raw = fs.readFileSync(out, 'utf8');
  fs.writeFileSync(out, raw.replace(/[ \t]+[\u2013\u2014][ \t]+/g, ' - ').replace(/[\u2013\u2014]/g, '-'));
  return raw.split('\f').length - 1;
};
if (!spec.noText) {
  for (const l of lectures) console.log(`  src/${l.id}.txt: ${textOf(l.pdf, path.join(OUT, 'src', `${l.id}.txt`))} pages of text`);
  for (const s of sources) {
    const pdf = s.composed ? s.pdf : s.segments[0].file;
    console.log(`  src/${s.id}.txt: ${textOf(pdf, path.join(OUT, 'src', `${s.id}.txt`))} pages of text (${s.label})`);
  }
}

// 5. course plan files: references, sheets, topic matrix, practice ledger, conflicts
const plan = spec.plan?.data;
const pageUnits = new Set(lectures.map((l) => l.id));
const refRows: string[] = [];
const sheetRows: string[] = [];
const weightRows: string[] = [];
if (plan) {
  const folder = plan.course.folder;
  const srcFile = (sid: string) => path.resolve(folder, plan.sources.find((s) => s.id === sid)!.file);
  const units = plan.units.filter((u) => pageUnits.has(u.id));
  for (const u of units) {
    (u.reference || []).forEach((r, k) => {
      const name = `ref-${u.id}-${k + 1}.txt`;
      if (!spec.noText) textOf(srcFile(r.source), path.join(OUT, 'src', name), r.pages);
      refRows.push(`| ${u.id} | ${r.cite} | pages ${r.pages[0]} to ${r.pages[1]} | \`src/${name}\` |`);
    });
  }
  const { items, practice, topics } = planLedgers(plan, pageUnits);
  for (const [id, e] of Object.entries(practice)) {
    const name = `${id}.txt`;
    const sid = items.find((x) => x.sheet === id)!.source;
    if (!spec.noText && !fs.existsSync(path.join(OUT, 'src', name))) textOf(srcFile(sid), path.join(OUT, 'src', name));
    for (const u of e.units) {
      const qs = Object.keys(e.unitOf).filter((q) => e.unitOf[q] === u);
      const what = qs.map((q) => `${q}${e.marks?.[q] !== undefined ? ` (${e.marks[q]} marks)` : ''}${e.page?.[q] !== undefined ? ` p${e.page[q]}` : ''}`).join(', ');
      sheetRows.push(`| ${u} | ${e.label} (\`${id}\`${e.kind === 'paper' ? ', past paper' : ''}) | ${what} | \`src/${name}\` |`);
    }
  }
  write(path.join(OUT, 'web-content', 'topics.json'), `${JSON.stringify(topics, null, 2)}\n`);
  write(path.join(OUT, 'web-content', 'practice.json'), `${JSON.stringify(practice, null, 2)}\n`);
  // unit weights, for the brief's question targets
  for (const u of units) if (u.weight) weightRows.push(`| ${u.id} | ${u.weight.hours !== undefined ? `${Math.round(u.weight.hours * 100)}%` : ''} | ${u.weight.marks !== undefined ? `${Math.round(u.weight.marks * 100)}%` : ''} | ${u.weight.slides !== undefined ? `${Math.round(u.weight.slides * 100)}%` : ''} |`);
  write(path.join(OUT, 'web-content', 'conflicts.json'), '[]\n');
  fs.copyFileSync(spec.plan!.file, path.join(OUT, 'course-plan.json')); // byte for byte: CP7 compares its sha256 with config.plan
}

// 6. AGENTS.md (finding 17: wording ownership and usable reference paths)
const lectureRows = parts
  .map(
    (p) =>
      `| ${p.l.id} | ${p.l.title} | ${p.whole ? p.l.pages : `${p.from} to ${p.to} of ${p.l.pages}`} | ${p.l.render[0]}x${p.l.render[1]} | \`${p.part}\` | \`${p.prefix}\` | \`#${p.chapterId}\` | ${p.writer} | ${p.wave} |`,
  )
  .join('\n');
const dutyText = (s: (typeof sources)[number]) =>
  s.cover === 'all' ? 'every page mapped or skipped (S3)' : s.duty ? `every point of original pages ${s.pagesRange[0]} to ${s.pagesRange[1]} present and explained (cited in words; its text is src/${s.id}.txt)` : 'no coverage duty';
const sourceRows = sources.map((s) => `| ${s.unit} | ${s.label} | \`${s.id}\` | ${s.pages} | ${dutyText(s)} | ${s.show === 'link' ? 'page images, opened from "#slide:" links' : 'named in words only'} |`).join('\n');
const deckMaps = lectures.filter((l) => l.from).map((l) => `- ${l.id} (\`decks/${l.id}.pdf\`): ${l.from!.map((f) => `slides ${f.at} to ${f.at + f.pages[1] - f.pages[0]} are ${f.file} pages ${f.pages[0]} to ${f.pages[1]}`).join('; ')}`);
write(
  path.join(OUT, 'AGENTS.md'),
  `# AGENTS.md: ${spec.subject} study notes

Made by the study-notes-site skill (\`${path.join(SKILL, 'scripts', 'new-project.ts')}\`). Keep this file current: any agent that changes a rule, a decision or a convention of this project updates it in the same task.

## Project facts

- Output: one self-contained offline page \`${html}\` written to \`${outputDir}\` by \`web-app/scripts/publish.ts\`. Page title "${pageTitle}".
- Config: \`notes.config.ts\` (contract in \`web-app/projects/types.ts\`). Storage prefix \`${storagePrefix}\` (keys \`${storagePrefix}:*\`); keep it for every later edition of this page. Tmp folders \`/tmp/${tmpPrefix}-*\` only.
- Content: \`web-content/partN.md\` (notes), \`web-content/diagrams/\` (SVG from TikZ), \`web-content/slides/\` (WebP from build-slides). Slide text: \`src/<ID>.txt\`.
- Binding writing standard: \`${path.join(SKILL, 'references', 'EXPLANATION_SPEC.md')}\`. Writer brief: \`${path.join(OUT, 'WRITING_BRIEF.md')}\` (filled from \`${path.join(SKILL, 'references', 'WRITER_BRIEF_TEMPLATE.md')}\`).${plan ? `\n- Course plan: \`course-plan.json\` (approved; source of the units, sources, topics and sheets below).` : ''}

## Parts and the writer queue

${WRITERS} writer(s) at a time. Parts go out in waves in reading order; a writer keeps its thread from one wave to the next, so it knows what its earlier parts taught. Each writer writes its whole part into \`web-content/partN.md\`, runs \`explain-checks.ts --claims\` to 0 errors and does the final pass of spec section 12 before it hands in.

| ${unit} | Title | Slides | Render | Part | Id prefix | Chapter id | Writer | Wave |
|---|---|---|---|---|---|---|---|---|
${lectureRows}
${sourceRows ? `\n## Sources besides the decks\n\n| ${unit} | Document | Keys | Pages | Coverage | In the page |\n|---|---|---|---|---|---|\n${sourceRows}\n` : ''}${deckMaps.length ? `\n## Composed decks\n\n${deckMaps.join('\n')}\n` : ''}${weightRows.length ? `\n## Unit weights (share of lecture hours, of marks, of slides)\n\n| ${unit} | Hours | Marks | Slides |\n|---|---|---|---|\n${weightRows.join('\n')}\n` : ''}${refRows.length ? `\n## Textbook chapters (reference, cited in words)\n\n| ${unit} | Cite | Range | Text |\n|---|---|---|---|\n${refRows.join('\n')}\n` : ''}${sheetRows.length ? `\n## Practice sheets and past paper questions (every problem becomes a question or gets a drop reason, rules CP3 and CP7)\n\n| ${unit} | Sheet or paper | Problems | Text |\n|---|---|---|---|\n${sheetRows.join('\n')}\n` : ''}${plan?.decisions?.length ? `\n## Decisions from the course plan\n\n${plan.decisions.map((d) => `- ${d.date}: ${d.q} ${d.a}`).join('\n')}\n` : ''}
## Browser QA

${BROWSER_QA}

## Who may change student-facing wording

All wording a student reads (notes prose, questions, solutions, figure captions and figure notes, term cards, widget descriptions and labels) belongs to ${wordingOwner}. Engineers and the orchestrator never write or edit it, not even one sentence: a checker failure or a change the student asks for goes back, with the checker's lines or the student's words, to the writer thread of that part, which fixes the file in place in \`web-content/\`. Code, TikZ geometry and config are theirs.

## Rules

1. No em dashes and no en dashes anywhere (notes, LaTeX, UI copy, code comments, reports). No \`--\` or \`---\` in prose.
2. No installs of any kind without the user's explicit permission (npm, pnpm, npx downloads, brew, pip). \`web-app/node_modules\` is a symlink to the approved install (the study-notes repo's \`pnpm install\` in \`skill/template/web-app\`) or waits for the user's approval.
3. Every source point (slides${sources.length ? ', the instructor notes pages listed above and every point of a cited source with a coverage duty' : ''}) must be present and explained in the notes. Every diagram is followed by \`:::explain\`. Every question has a fully worked solution.
4. Verified numbers (\`checks.verified\`) never change once audited.
5. One self-contained offline HTML file; no network requests.
6. Every explicit id, diagram id and question id of a part starts with its prefix; every \`#\`, \`##\`, \`###\` heading has an id; slide keys are \`<${unit} id>-<n>\` (\`${lectures[0].id}-1\`)${sources.length ? `, instructor notes pages \`<source id>-<page>\` (\`${sources[0].id}-1\`)` : ''}.
7. \`tex/parts/partN.tex\` holds diagrams only (same ids and captions as the md); no LaTeX notes or PDFs.
8. A part that still holds "${STUB}" is unwritten; publish refuses it (CP0).
9. Fixes and the student's changes are edits in place to \`web-content/partN.md\` and \`tex/parts/partN.tex\`; keep no other \`part*.md\` in \`web-content/\` (a stray part file is an error, P5).
10. Every working file (this project, plans, drafts, reports, slide renders, writer folders) lives under the study-notes repo or \`/tmp/${tmpPrefix}-*\`, never in OneDrive or the course folder. The course folder is read only; the only file written to OneDrive is the published HTML in the output folder.
11. Course PDFs, slides and other raw course files are never committed (the repo's \`.gitignore\` drops \`*.pdf\`, \`*.pptx\`, \`*.docx\`); deck paths in \`notes.config.ts\` point at the user's local course folder.

## Commands (from the project folder)

\`\`\`sh
node web-app/scripts/build-slides.ts                 # slide WebP + index.json (pdfinfo, pdftoppm, pdftotext, pdftohtml, cwebp)
node web-app/scripts/slide-text.ts <deck.pdf> [first [last]]   # cleaned text and unmapped glyphs of a deck's pages
python3 -I tex/extract_diagrams.py [partN]           # TikZ diagrams to web-content/diagrams/*.svg (per part, safe in parallel)
node web-app/scripts/explain-checks.ts web-content/partN.md --claims   # writing standard, no node_modules needed
node web-app/scripts/explain-checks.ts WRITING_BRIEF.md                # rule B1 (also on AGENTS.md)
node web-app/scripts/check-content.ts --strict --slides               # needs web-app/node_modules (KaTeX)
node web-app/scripts/slide-audit.ts                  # coverage audit into ratings/slides/AUDIT.md${plan ? ' and ratings/coverage/TOPICS.md' : ''}
node web-app/scripts/publish.ts --dry-run [--serve-copy /tmp/${tmpPrefix}-qa]   # every check and a build, prints its sha256; the serve copy is for browser QA
node web-app/scripts/publish.ts --qa-facts           # storage keys, decks and figures for the browser checklist
node web-app/scripts/publish.ts --expect <QA sha256>  # writes ${html} only when every check passes and the build is the QA build
\`\`\`

## Site: after every publish

${REPO ? `This page goes on the study-notes site (repo \`${REPO}\`, GitHub Pages from \`docs/\`) as subject \`${siteSlug}\`. Right after \`publish.ts\` prints \`published ... sha256 <hex>\`:

\`\`\`sh
node ${JSON.stringify(path.join(SKILL, 'scripts', 'site.ts'))} add ${siteSlug} ${JSON.stringify(path.join(outputDir, html))} --title ${JSON.stringify(spec.subject)} --subtitle ${JSON.stringify(span)} --expect <published sha256>
cd ${JSON.stringify(REPO)} && git add docs${REPO && !path.relative(REPO, OUT).startsWith('..') ? ` ${JSON.stringify(path.relative(REPO, OUT))}` : ''} && git commit -m "notes: ${siteSlug} <what changed>" && git push
\`\`\`

\`site.ts add\` is the only way a page reaches \`docs/\`: it copies the page to \`docs/${siteSlug}/index.html\`, updates its entry in \`docs/subjects.json\` (never a second entry) and rewrites the home page \`docs/index.html\`; commit the home page with the subject page. It refuses a storage prefix another subject uses (every subject shares one origin), a hash other than \`--expect\`, a page over 100 MB, and a page holding a local path. A course split over several pages (\`course\` in \`notes.config.ts\`) is one card on the home page: add the pages in reading order; the first page's \`--title\` is the course name (\`course.name\`) and its \`--subtitle\` covers the whole course; every later page links itself to the page before it, so it needs no flag and gets no card of its own. \`node ${JSON.stringify(path.join(SKILL, 'scripts', 'site.ts'))} check\` verifies the whole site and fails on a part shown as a card of its own.

Alternative (CI path): after browser QA passed locally, write its hash to \`qa.sha256\` in this folder, commit this project's sources (\`web-content/\` with slides and diagrams, \`notes.config.ts\`, \`site.json\`, \`qa.sha256\`; never PDFs) and push: the "Build site" workflow runs the same checks (\`publish.ts --ci-out\`), adds the page with the slug, title and subtitle of \`site.json\` and commits \`docs/\`. It needs no deck PDFs and no LaTeX.` : `The skill is not inside the study-notes repo, so there is no site step: the published file in \`${outputDir}\` is the release.`}
`,
);

// 6b. the subject's entry on the study-notes site (site-build.ts and the Build site workflow read it)
write(path.join(OUT, 'site.json'), `${JSON.stringify({ slug: siteSlug, title: spec.subject, subtitle: span }, null, 2)}\n`);

// 7. rows for the writing brief, ready to paste (sections 2, 3 and 8)
{
  const L: string[] = ['# Rows for WRITING_BRIEF.md (made by new-project.ts; paste, then delete this file)', ''];
  // the column order and headers of WRITER_BRIEF_TEMPLATE.md sections 2, 3 and 8, so the rows paste as they are (verification review N5)
  L.push('## Section 2: parts', '', ...BRIEF_HEADERS.parts);
  for (const p of parts) {
    const own = sources
      .filter((s) => s.unit === p.l.id && (s.cover === 'all' || s.duty))
      .map((s) => (s.cover === 'all' ? `${s.id}-1 to ${s.id}-${s.pages} (${s.label})` : `${s.label}, original pages ${s.pagesRange[0]} to ${s.pagesRange[1]}, cited in words (\`src/${s.id}.txt\`): every point explained`));
    L.push(`| \`${p.part}\` | ${p.writer} | ${p.wave} | ${p.l.id} slides ${p.from} to ${p.to} | ${own.join('; ') || 'the slides only'} | \`${p.prefix}\` | \`${p.chapterId}\` |`);
  }
  L.push('', '## Section 3: sources', '', ...BRIEF_HEADERS.sources);
  for (const l of lectures) L.push(`| ${l.id} | \`${path.resolve(l.pdf)}\` | slides | \`${l.id}-1\` to \`${l.id}-${l.pages}\` | \`src/${l.id}.txt\` |`);
  for (const s of sources) L.push(`| ${s.unit} | ${s.label} | instructor notes${s.duty ? ' (coverage duty)' : ''} | ${s.show === 'link' ? `\`${s.id}-1\` to \`${s.id}-${s.pages}\`` : 'cited in words'} | \`src/${s.id}.txt\` |`);
  for (const r of refRows) L.push(r.replace(/^\| (\S+) \| (.*?) \| (.*?) \| (.*?) \|$/, '| $1 | $2, $3 | textbook (reference) | none | $4 |'));
  if (sheetRows.length) L.push('', '## Section 8: practice sheets and past paper questions', '', ...BRIEF_HEADERS.practice, ...sheetRows);
  write(path.join(OUT, 'scaffold-rows.md'), `${L.join('\n').replace(/`src\//g, '`ROOT/src/')}\n`);
}

// 8. node_modules
const NM = path.join(OUT, 'web-app', 'node_modules');
if (nmTarget) {
  fs.symlinkSync(nmTarget, NM);
  console.log(`  web-app/node_modules -> ${nmTarget} (symlink; nothing installed). If that folder moves or is deleted, builds fail until the link is redone (template/README.md).`);
} else {
  console.log(
    '  web-app/node_modules is missing. Nothing was installed. Link the approved install when you have its path:\n' +
      `    ln -s "<path to an installed study notes web-app node_modules>" ${JSON.stringify(NM)}\n` +
      '  (do not rerun new-project: it refuses a folder that is not empty). Without the link, check-content.ts and every build fail; explain-checks.ts, build-slides.ts and the TikZ tools still run.',
  );
}

// 9. slides (optional)
if (spec.buildSlides) {
  const r = spawnSync(process.execPath, [path.join(OUT, 'web-app', 'scripts', 'build-slides.ts')], { cwd: OUT, encoding: 'utf8', env: { ...process.env, NOTES_PROJECT_FILE: path.join(OUT, 'notes.config.ts') } });
  process.stdout.write(r.stdout || '');
  process.stderr.write(r.stderr || '');
  if (r.status !== 0) die('build-slides failed');
}

console.log(`new-project: done. Next:
  cd ${JSON.stringify(OUT)}
  ${spec.buildSlides ? '' : 'node web-app/scripts/build-slides.ts\n  '}node web-app/scripts/publish.ts --dry-run   # gate while the parts are stubs: exit 1 and a line that starts "dry run: no content yet."
  rows for the writing brief: scaffold-rows.md`);
