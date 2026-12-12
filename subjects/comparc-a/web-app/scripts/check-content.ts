// Content checker for the notes. Run from anywhere with plain node (v23.6 or
// newer strips the types):
//
//   node web-app/scripts/check-content.ts            (registry ids: warnings)
//   node web-app/scripts/check-content.ts --strict   (registry ids: errors)
//   node web-app/scripts/check-content.ts --content /tmp/x   (check a copy of
//        web-content instead, for throwaway experiments; same layout)
//   node web-app/scripts/check-content.ts --slides   (enforce the slide rules
//        even before any marker exists)
//
// It only imports ../src/lib/parser.ts, KaTeX, ./slide-audit.ts, the active
// project (./active-project.ts, see ./project-env.ts for how the config file is
// found) and the validators of ./project-checks.ts. The per project data
// (registry, verified numbers, widget keys, minimums, forbidden directives)
// comes from config.checks and the widget packs' keys.ts. parser.ts must stay
// free of other imports (or import them with an explicit ".ts" and "import type").
//
// Checks (see ratings/round-1/PLAN.md, sections 2.1 to 2.3 and WP-S):
// 1. No em dash or en dash in web-content/*.md, web-app/src/**, web-app/scripts/**
//    and web-app/index.html; the WRITING_BRIEF dash regex in the md files
//    ("--" and "---" outside code blocks and inline code).
// 2. From the raw md text, independent of parser progress: explicit {#id}
//    anchors (format, placement, ownership, uniqueness), every internal link
//    ](#...), every {{fig:...}} and {{q:...}}, "#try:" and ":::widget" ids and
//    keys against the preset table, ":::related" labels, cloze marks only in
//    ":::recap", and the anchor registry (warnings unless --strict).
// 3. With the parser: every figure has its explain, every question its
//    solution, every diagram id has an SVG, every SVG is used exactly once,
//    at least 35 questions.
// 4. Every inline and display formula renders with KaTeX and throwOnError.
// MX1. An inline formula with a space just inside a "$" ("$ x$", "$L(M) = $"
//    or "$ x $") is an error: the parser does not take it as math (findMathEnd
//    in src/lib/parser.ts), so the page shows the raw TeX. Code spans, fenced
//    code, "$$" display math and an escaped "\$" are not formulas and are
//    never reported, nor is money such as "$5 and $10" (src/lib/parser.ts,
//    mathSlips). One error per line, naming the span.
// 5. The verified numbers are still present, per file, as substrings (all
//    whitespace removed from both sides before comparing).
// P1. (projects whose parts have an idPrefix) every explicit id, diagram id and
//    question id in a file starts with that file's prefix.
// P2. (same projects) every "#", "##" and "###" heading has an explicit {#id}.
// P3. Directives forbidden in the project (config.checks.forbiddenDirectives,
//    for example ":::overview" and ":::related") are errors.
// P4. Every part file of the project config exists (an error with --strict, a
//    warning without). While one is missing (writers still at work), the
//    figure and question minimums are warnings, and the slide coverage rule
//    S3 covers only the lectures whose part file exists, and a diagram SVG
//    whose part file is missing is not yet "unused"; all are enforced
//    again as soon as every part file exists.
// P5. A part*.md file in the content folder that config.parts does not
//    list (an old revision) is an error: the page's Markdown glob would still
//    bundle it. Parts are edited in place; copies live outside web-content/ (finding 3).
// 6. Style warnings (K6 and WP-C2 item 6 of the template plan; never errors): an
//    ":::explain" longer than 110 words; navigation chatter such as "the
//    table below" or "next section"; the colour words white, black, darker,
//    lighter inside an ":::explain" (diagrams change those in the dark theme).
// 7. ":::terms" (round 3 plan, contract L1): at most one per file, the last
//    block of the file, the exact header row, a resolvable "Defined at" on
//    every row that is not a hide row, no links in a row. Warnings: card text
//    over 35 words, the same term (or variant) curated twice.
// 8. Repetition guard (warning): a formula of some substance that occurs four
//    or more times inside one "##" section outside questions and solutions.
// 9. Slide markers (ratings/slides-proposal-fable.md 3.2 and 3.3; the rules
//    live in scripts/slide-audit.ts, checkSlides). Dormant while no part file
//    contains "{slides:", so content without markers passes; enforced as soon
//    as any marker exists, or with --slides. Then S1 (marker grammar,
//    placement, unknown slide) and S5 (a figure and its explain, a question
//    and its solution split by a marker) are errors; S2 (a "#" or "##"
//    heading without a marker) and S3 (a slide mapped nowhere and not in
//    web-content/slides/notes.json skip, or both) are errors with --strict and
//    warnings without; S6 (a notes only section), S7 (more than 12 notes only
//    blocks in a row) and S8 (a slide mapped in more than 3 places) are
//    warnings. S4 (a "#slide:KEY" link to a slide that does not exist) is an
//    error in every phase. An order summary per file is printed as "info".
// 10. Writing standard (scripts/explain-checks.ts, skill
//    references/MECHANICAL_CHECKS.md), switched by config.checks.explain:
//    'strict' (default): its reliable rules (N1 N2 N3 N4 S1 Q2 H1 F1, and B1
//    on *BRIEF*.md in the project root) are errors under --strict and
//    warnings without; its warn rules are warnings, one line per section and
//    rule; R1, R2 and F4 print as "read" lines (items the writer resolves by
//    reading and answers in its hand-in, never a failure). 'warn': all warnings. 'off': not run. When it runs, the
//    figure note word cap of check 6 is dropped (the standard sets a floor,
//    F1, and no maximum) and the formula repeat guard of check 8 counts only
//    formulas without a digit outside worked blocks (MECHANICAL_CHECKS.md,
//    "Changes to the existing checker"). Under 'off' checks 6 and 8 are
//    unchanged. X1 is left to check 1, which already covers dashes.
// CP0. A part file that still holds the scaffold's "Unwritten scaffold stub"
//    paragraph is unwritten: an error with --strict (so publish refuses it),
//    a warning without. One line per part, so a partly written project names
//    the parts still to write.
// Course plan rules (references/COURSE_INTAKE.md; each runs only when its
// file exists in the content folder, so a project made without a plan is
// checked exactly as before):
// CP1. web-content/topics.json: every topic in scope has at least one section
//    id that exists in a part of one of its units ("units", or the older
//    "unit"), or an "out" reason. A topic with no section yet, or still "open"
//    (waiting for the user's decision), is an error with --strict; an id that
//    does not exist, or is in a part of another unit, is always an error.
// CP3. web-content/practice.json: every problem of every sheet has a question
//    id that exists, or {"drop": "<reason>"}; the question names the sheet's
//    label in its text. A problem with no question yet is an error with
//    --strict.
// CP4. web-content/conflicts.json: every entry names a section that exists
//    and holds a "#slide:" link to each version it compares (a version cited
//    in words is named in words: its "a" or "b" is then not a slide key).
// CP7. <project>/course-plan.json (copied by new-project.ts): the approved plan
//    is the source of truth. Every topic of this page's units and every sheet
//    problem and selected paper question the plan assigns to them must have
//    its record in topics.json and practice.json (with the plan's units and
//    status); a record the scaffold or an edit lost is an error, so the totals
//    of CP1 and CP3 can never shrink silently. An open or out topic with no
//    unit yet is owed by every page. In a project made from a plan
//    (config.plan, written by new-project.ts) the file must exist and have the
//    recorded sha256, and the approved plan at config.plan.approved must still
//    have it: an edit to either is an error until intake.ts plan runs again
//    and new-project.ts --sync updates the project (verification review N2).
//    Without config.plan (a legacy project) it runs only when the file exists.
// CP5. (in slide-audit.ts) the unit deck's keys come first in a marker.
// CP6. (warning) a page of a source shown as 'link' that is mapped but that
//    no "#slide:" link opens, so the orchestrator can decide whether a link
//    is owed.
// S9. (in slide-audit.ts) every configured page is in index.json with a
//    nonempty WebP.
// S10. Dark slides (ratings/pdf-dark/final/SPEC.md 4.3; the rules live in
//    scripts/slide-dark.ts, checkDarkMeta), when index.json lists slides and
//    config.slideDark is not false: web-content/slides/dark.json exists, has
//    the classifier's version and the stamp (slide count and totalBytes) of
//    index.json, else "run build-slides.ts --dark-meta"; every key of it and
//    of notes.json "dark" is a slide of index.json; every plan is "keep"
//    ("fold" too in notes.json) or an object of img, cut and box lists of
//    four integers that touch the slide. All errors.
// FP1 to FP8. Pin markers, {pin:<diagram id>} and {pin:none}
//    (subjects/comparc-a/ratings/section-pins/SPEC.md section 7; the rules
//    live in scripts/pin-markers.ts, checkPinMarkers, run on every part file
//    in the order of config.parts). Dormant while no part file contains
//    "{pin:". FP1 (grammar and placement), FP2 (the id is not a :::diagram of
//    this project), FP3 (an empty stretch) and FP4 (the figure comes after the
//    stretch) are errors; FP5 (a stretch too short to hold a figure beside),
//    FP6 (a figure from outside the stretch not named in its first three
//    blocks), FP7 (more than 8 stretches in a file, or one of more than 30
//    blocks) and FP8 (a marker that changes nothing) are warnings. A file with
//    an FP1 error skips its other FP rules.
// G1 to G17. Graphs, :::graph blocks (ratings/graphs/SPEC.md 8.4; the rules
//    live in scripts/graph-checks.ts, checkGraphs, run on every part file).
//    Dormant while no part file has a graph. G1 to G9 are errors, G10 to G14
//    and G17 warnings, G15 and G16 read items. A graph is a figure: it needs
//    its :::explain, its {{fig:id}} and links resolve, its rule and labels go
//    through KaTeX; a graph of the writer's own ("from": "own") never counts
//    toward minFigures or exactFigures.
// Needs web-app/node_modules (KaTeX). explain-checks.ts, build-slides.ts and
// slide-audit.ts do not; when the link is broken this script says so and how
// to repair it (template/README.md).
// The list of checks may grow; it is never loosened.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mathSlips, parseInline, parseMarkdown, parseTermsTable, plainInline, slugify, tapInline, TERMS_HEADER } from '../src/lib/parser.ts';
import type { Block, Inline } from '../src/lib/parser.ts';
import { checkSlides, headingText, partFiles } from './slide-audit.ts';
import { checkDarkMeta } from './slide-dark.ts';
import { checkPinMarkers, pinDiagramSizes } from './pin-markers.ts';
import { checkGraphs } from './graph-checks.ts';
import { parseSpecSrc } from '../src/lib/graphSpec.ts';
import project, { projectEnv } from './active-project.ts';
import { loadChecks, oneOf } from './project-checks.ts';
import type { Check } from './project-checks.ts';
import { analyseBrief, analyseMarkdown } from './explain-checks.ts';
import type { Finding } from './explain-checks.ts';

// KaTeX comes from the shared install behind web-app/node_modules (finding 18
// of the 2026-12-06 review): a broken link names the fix instead of a bare
// ERR_MODULE_NOT_FOUND.
let katex: { renderToString: (tex: string, opts: Record<string, unknown>) => string };
try {
  katex = (await import('../node_modules/katex/dist/katex.mjs')).default;
} catch (e) {
  const nm = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'node_modules');
  let target = '';
  try {
    target = fs.readlinkSync(nm);
  } catch {
    /* not a link */
  }
  console.log(
    `ERROR check-content needs KaTeX from ${nm}${target ? ` (a link to ${target})` : ''}, which cannot be loaded: ${e instanceof Error ? e.message.split('\n')[0] : String(e)}\n` +
      'The shared install (the study-notes repo\'s pnpm install in skill/template/web-app) moved or was deleted. Repair: ln -sfn "<repo>/skill/template/web-app/node_modules" web-app/node_modules ' +
      '(template/README.md, "node_modules: the shared install"); a new install needs the user\'s approval. ' +
      'Meanwhile node web-app/scripts/explain-checks.ts <file> --claims and node web-app/scripts/slide-audit.ts still run.',
  );
  process.exit(1);
}

const STRICT = process.argv.includes('--strict');
const FORCE_SLIDES = process.argv.includes('--slides');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB_APP = path.resolve(HERE, '..');
const ROOT = projectEnv.root;
const contentArg = process.argv.indexOf('--content');
const CONTENT =
  contentArg !== -1 && process.argv[contentArg + 1]
    ? path.resolve(process.argv[contentArg + 1])
    : projectEnv.content;
const DIAGRAMS = path.join(CONTENT, 'diagrams');

const errors: string[] = [];
const warnings: string[] = [];
const err = (msg: string) => errors.push(msg);
const warn = (msg: string) => warnings.push(msg);
const rel = (p: string) => {
  const r = path.relative(ROOT, p);
  return r.startsWith('..') ? p : r;
};

/* ------------------------------------------------------------ contracts */

// Per project data: config.checks over the KEYS of each widget pack.
const PID = project.id;
const CHECKS = await loadChecks(projectEnv);
const EXPECTED_FIGURES: number | undefined = CHECKS.exactFigures;
const MIN_FIGURE_COUNT = CHECKS.minFigures;
const MIN_QUESTIONS = CHECKS.minQuestions;
const WIDGET_KEYS: Record<string, Record<string, Check>> = CHECKS.widgetKeys;
const REGISTRY: Record<string, string[]> = CHECKS.registry;
const VERIFIED: Record<string, string[]> = CHECKS.verified;
const FORBIDDEN = new Set(CHECKS.forbidden);
const EXPLAIN = CHECKS.explain; // 'off' keeps the legacy style warnings of checks 6 and 8
const MAX_EXPLAIN_WORDS = 110;
const MAX_TERM_CARD_WORDS = 35;
const MIN_FORMULA_REPEATS = 4;
const MIN_FORMULA_CHARS = 8; // shorter formulas ($p$, $m = 3$) repeat legitimately
const RE_CHATTER = /\bthe (table|figure|calculator|simulator|section) (below|above)\b|\bnext section\b/gi;
const RE_EXPLAIN_COLOUR = /\b(white|black|darker|lighter)\b/gi;

const DIAGRAM_OPTS: Record<string, Check> = { layout: oneOf('split', 'stack') };
const RELATED_LABELS = ['Builds on', 'Used later in', 'Compare with', 'Practise', 'Try'];

const REGISTRY_FILE: Record<string, string> = {};
for (const [f, ids] of Object.entries(REGISTRY)) for (const id of ids) REGISTRY_FILE[id] = f;

// Id prefix per part file (PartDef.idPrefix); "" means the old L8/L9 rule
// (a registry id or a local "pN-" id of part N).
const PREFIX_OF: Record<string, string> = {};
for (const p of project.parts) PREFIX_OF[`${p.file}.md`] = p.idPrefix;
const LECTURE_IDS = new Set([...project.lectures.map((l) => l.id), ...(project.sources || []).filter((x) => x.show === 'link').map((x) => x.id)]);
const SLIDE_EXAMPLE = `#slide:${project.lectures[0]?.id ?? 'L1'}-12`;

/* ------------------------------------------------------------ helpers */

// Same line grammar as src/lib/parser.ts.
const RE_HEADING = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const RE_FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const RE_DIR_OPEN = /^\s{0,3}:::+\s*([A-Za-z][\w-]*)\s*(.*)$/;
const RE_DIR_CLOSE = /^\s{0,3}:::+\s*$/;
const RE_LIST = /^(\s*)([-*+]|\d{1,4}[.)])\s+(.*)$/;
const RE_ANCHOR_END = /\s*\{#([^}]*)\}\s*$/;
const RE_ID = /^[a-z][a-z0-9-]*$/;

const ALIASES: Record<string, string> = {
  key: 'keyidea', idea: 'keyidea', warning: 'pitfall', trap: 'pitfall', q: 'question', answer: 'solution',
  sol: 'solution', figure: 'diagram', fig: 'diagram', explanation: 'explain',
  chart: 'graph', plot: 'graph',
};
const KNOWN_DIRECTIVES = new Set([
  'keyidea', 'formula', 'pitfall', 'example', 'explain', 'question', 'solution', 'diagram',
  'widget', 'overview', 'related', 'steps', 'recap', 'terms', 'graph',
]);
const NO_ANCHOR_DIRECTIVES = new Set(['diagram', 'explain', 'solution', 'terms', 'graph']);

const DASH_CHARS = /[\u2013\u2014]/;
const BRIEF_DASH = /\u2014|\u2013|---|(^|[^<-])--([^>-]|$)/;

function walkFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

function stripCode(line: string): string {
  return line.replace(/(`+)[\s\S]*?\1/g, '');
}

function stripMath(line: string): string {
  return line.replace(/\$\$[\s\S]*?\$\$/g, '').replace(/\$[^$]*\$/g, '');
}

// Words of a line of prose: a formula, a link target or a {{ref}} counts as one.
function proseWords(line: string): number {
  const t = line
    .replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, ' M ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/\{\{[^}]*\}\}/g, ' R ')
    .replace(/^\s*([-*+]|\d{1,4}[.)])\s+/, '');
  return t.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

function parseKV(tokens: string[]): { params: Record<string, string>; bad: string[] } {
  const params: Record<string, string> = {};
  const bad: string[] = [];
  for (const t of tokens) {
    if (!t) continue;
    const eq = t.indexOf('=');
    if (eq <= 0) bad.push(t);
    else params[t.slice(0, eq)] = t.slice(eq + 1);
  }
  return { params, bad };
}

function checkWidget(where: string, widget: string, params: Record<string, string>, bad: string[]) {
  const spec = WIDGET_KEYS[widget];
  if (!spec) {
    err(`${where}: unknown widget id "${widget}" (known: ${Object.keys(WIDGET_KEYS).join(', ')})`);
    return;
  }
  for (const b of bad) err(`${where}: "${b}" is not a key=value preset`);
  for (const [k, v] of Object.entries(params)) {
    const check = spec[k];
    if (!check) {
      err(`${where}: unknown key "${k}" for widget ${widget} (known: ${Object.keys(spec).join(', ')})`);
      continue;
    }
    const why = check(v);
    if (why) err(`${where}: ${widget} ${k}=${v}: ${why}`);
  }
}

/* ------------------------------------------------------------ 1. dashes */

let dashHits = 0;

// The part files of config.parts, in that order. Other part*.md files are
// reported and left out (the app leaves them out too).
const mdFiles = partFiles(CONTENT);
for (const f of fs.readdirSync(CONTENT)) {
  // a stray part file (an old copy) still lands in the raw bundle: edit parts in place and keep no copies in web-content/
  if (/^part[^/]*\.md$/.test(f) && !mdFiles.includes(f)) err(`web-content/${f} is not a part of the project config; move it out of web-content/ (edit the configured part in place; keep any old copy outside web-content/) (P5)`);
}
const missingParts = project.parts.map((p) => `${p.file}.md`).filter((f) => !mdFiles.includes(f));
for (const f of missingParts) (STRICT ? err : warn)(`web-content/${f} is missing (a part of the project config) (P4)`);
const mdText: Record<string, string> = {};
for (const f of mdFiles) mdText[f] = fs.readFileSync(path.join(CONTENT, f), 'utf8').replace(/\r\n?/g, '\n');
const slides = checkSlides(CONTENT, mdText, { strict: STRICT, force: FORCE_SLIDES });
let slideLinks = 0;

// S10: dark slide metadata
let darkSummary = '';
{
  const read = (f: string): unknown => {
    const p = path.join(CONTENT, 'slides', f);
    if (!fs.existsSync(p)) return undefined;
    try {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    } catch (e) {
      return e instanceof Error ? e : new Error(String(e));
    }
  };
  // a broken index.json is reported by the slide rules; S10 needs a readable one
  const idx = project.slideDark === false ? undefined : read('index.json');
  const index = idx && typeof idx === 'object' && !(idx instanceof Error) && Array.isArray((idx as { order?: unknown }).order) ? (idx as Parameters<typeof checkDarkMeta>[0]) : null;
  if (index && index.order.length) {
    const dark = read('dark.json');
    const notes = read('notes.json');
    const notesDark = notes && typeof notes === 'object' && !(notes instanceof Error) ? (notes as Record<string, unknown>).dark : undefined;
    const found = checkDarkMeta(index, dark, notesDark);
    for (const m of found) err(`${m} (S10)`);
    const n = dark && typeof dark === 'object' && !(dark instanceof Error) && (dark as { slides?: object }).slides ? Object.keys((dark as { slides: object }).slides).length : 0;
    darkSummary = `, dark.json ${found.length ? `${found.length} problem(s)` : `ok (${n} slides keep something)`}`;
  } else darkSummary = project.slideDark === false ? ', dark slides off' : '';
}

// Em and en dashes are errors everywhere; "--" and "---" only outside code
// (a fenced block or an inline code span), so C such as count-- can be quoted.
for (const f of mdFiles) {
  let fence = '';
  mdText[f].split('\n').forEach((line, i) => {
    const fm = RE_FENCE.exec(line);
    const inCode = fence !== '' || !!fm;
    if (fence && line.trim().startsWith(fence)) fence = '';
    else if (!fence && fm) fence = fm[1].slice(0, 3);
    if (DASH_CHARS.test(line) || (!inCode && BRIEF_DASH.test(stripCode(line)))) {
      dashHits++;
      err(`web-content/${f}:${i + 1}: dash (em dash, en dash, --- or --): ${line.trim().slice(0, 100)}`);
    }
  });
}

// The app, the config file, the widget pack folders (or pack files) and any
// extra paths of config.checks.dashScan.
const walkAny = (p: string): string[] => (!fs.existsSync(p) ? [] : fs.statSync(p).isDirectory() ? walkFiles(p) : [p]);
const sourceFiles = [
  ...new Set([
    ...walkFiles(path.join(WEB_APP, 'src')),
    ...walkFiles(path.join(WEB_APP, 'scripts')),
    ...walkFiles(path.join(WEB_APP, 'projects')),
    path.join(WEB_APP, 'project.config.ts'),
    path.join(WEB_APP, 'vite.config.js'),
    path.join(WEB_APP, 'index.html'),
    projectEnv.file,
    ...projectEnv.packs.flatMap((p) => (p.dir ? walkAny(p.dir) : [p.entry])),
    ...projectEnv.dashScan.flatMap(walkAny),
  ]),
].filter((p) => !p.includes(`${path.sep}node_modules${path.sep}`) && fs.existsSync(p) && /\.(tsx?|jsx?|mjs|cjs|css|html|json|md|svg)$/.test(p));
for (const p of sourceFiles) {
  fs.readFileSync(p, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (DASH_CHARS.test(line)) {
        dashHits++;
        err(`${rel(p)}:${i + 1}: em dash or en dash: ${line.trim().slice(0, 100)}`);
      }
    });
}

/* ------------------------------------------------------------ 2. raw text */

interface Def {
  id: string;
  file: string;
  line: number;
  kind: 'heading' | 'directive' | 'paragraph';
  directive?: string;
}

const explicit = new Map<string, Def>();
const questionIds = new Set<string>();
const diagramIdsInContent = new Set<string>();
const autoIds = new Set<string>();
const usedIds = new Set<string>(); // mirrors content.ts uniqueId over all heading ids
let linkCount = 0;
let refCount = 0;
let tryCount = 0;
let widgetsPlaced = 0;
const placedWidgetIds = new Set<string>();

interface LinkUse {
  file: string;
  line: number;
  body: string;
}
const links: LinkUse[] = [];
const refs: { file: string; line: number; kind: string; id: string }[] = [];

// Headings that get DOM ids: "#" and "##" in a first pass over all files, then
// "###" (and deeper) in a second pass, as content.ts assigns them.
const headingsPass1: { text: string; aid?: string }[] = [];
const headingsPass2: { text: string; aid?: string }[] = [];

for (const f of mdFiles) {
  const lines = mdText[f].split('\n');
  const where = (i: number) => `web-content/${f}:${i + 1}`;
  let inFence = false;
  let fenceMark = '';
  let dir: string | null = null; // canonical name of the open directive
  let explainAt = -1; // line index of the open :::explain, for its word count
  let explainWords = 0;
  const endExplain = () => {
    if (EXPLAIN === 'off' && explainAt !== -1 && explainWords > MAX_EXPLAIN_WORDS) {
      warn(`${where(explainAt)}: :::explain has ${explainWords} words (at most ${MAX_EXPLAIN_WORDS}; aim for 70)`);
    }
    explainAt = -1;
    explainWords = 0;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/[ \t]+$/, '');
    const fm = RE_FENCE.exec(line);
    if (inFence) {
      if (line.trim().startsWith(fenceMark)) inFence = false;
      continue;
    }
    if (fm) {
      inFence = true;
      fenceMark = fm[1].slice(0, 3);
      continue;
    }

    // ---- structure: directives and headings
    const open = RE_DIR_OPEN.exec(line);
    const close = RE_DIR_CLOSE.test(line);
    const hm = RE_HEADING.exec(line);
    let lineKind: 'open' | 'close' | 'heading' | 'body' | 'top' = dir ? 'body' : 'top';
    let openName = '';
    if (close) {
      dir = null;
      lineKind = 'close';
    } else if (open) {
      openName = ALIASES[open[1].toLowerCase()] || open[1].toLowerCase();
      if (!KNOWN_DIRECTIVES.has(openName)) {
        warn(`${where(i)}: unknown directive ":::${open[1]}" (renders as a note callout)`);
      }
      if (FORBIDDEN.has(openName)) err(`${where(i)}: ":::${openName}" is not used in this project (AGENTS.md section 4) (P3)`);
      dir = openName;
      lineKind = 'open';
    } else if (hm) {
      const level = hm[1].length;
      if (dir && level <= 2) dir = null; // a section heading closes an open directive
      lineKind = dir ? 'body' : 'heading';
    }

    // ---- style warnings (6)
    if (dir !== 'explain' || lineKind === 'open') endExplain();
    if (lineKind === 'open' && openName === 'explain') explainAt = i;
    {
      const prose = stripMath(stripCode(line));
      const hits = (re: RegExp) => [...new Set([...prose.matchAll(re)].map((m) => m[0]))].map((w) => `"${w}"`).join(', ');
      const chat = hits(RE_CHATTER);
      if (chat) warn(`${where(i)}: navigation wording ${chat}; the notes read as one flow`);
      if (dir === 'explain' && lineKind === 'body') {
        explainWords += proseWords(stripCode(line));
        const col = hits(RE_EXPLAIN_COLOUR);
        if (col) warn(`${where(i)}: ${col} in a figure note; name the hue or use unshaded, solid, outlined, dashed (K3)`);
      }
    }

    // ---- explicit anchors
    const anchorAt = line.indexOf('{#');
    let aid: string | undefined;
    if (anchorAt !== -1) {
      const m = RE_ANCHOR_END.exec(line);
      if (!m || line.indexOf('{#', anchorAt + 2) !== -1 || m.index !== line.search(/\s*\{#/)) {
        err(`${where(i)}: "{#id}" must appear once, at the very end of the line`);
      } else {
        const id = m[1];
        aid = id;
        let kind: Def['kind'] | null = null;
        if (!RE_ID.test(id)) {
          err(`${where(i)}: anchor id "${id}" must match [a-z][a-z0-9-]*`);
        }
        if (lineKind === 'heading') kind = 'heading';
        else if (lineKind === 'open') {
          if (NO_ANCHOR_DIRECTIVES.has(openName)) err(`${where(i)}: "{#id}" is not allowed on :::${openName}`);
          else kind = 'directive';
        } else if (lineKind === 'body') {
          err(`${where(i)}: "{#id}" is not allowed inside a directive body`);
        } else if (lineKind === 'top') {
          const tr = line.trim();
          if (RE_LIST.test(line) || tr.startsWith('|') || tr.startsWith('$$')) {
            err(`${where(i)}: "{#id}" is only allowed on headings, directive openings and paragraphs`);
          } else {
            const next = lines[i + 1];
            if (next !== undefined && next.trim() !== '' && !RE_DIR_OPEN.test(next) && !RE_HEADING.test(next)) {
              warn(`${where(i)}: "{#id}" should be on the last line of its paragraph`);
            }
            kind = 'paragraph';
          }
        }
        if (kind && RE_ID.test(id)) {
          const prev = explicit.get(id);
          if (prev) {
            err(`${where(i)}: duplicate anchor id "${id}" (first at web-content/${prev.file}:${prev.line})`);
          } else {
            explicit.set(id, { id, file: f, line: i + 1, kind, directive: kind === 'directive' ? openName : undefined });
          }
          const own = REGISTRY_FILE[id];
          const prefix = PREFIX_OF[f] || '';
          if (own && own !== f) err(`${where(i)}: registry id "${id}" belongs in ${own}`);
          else if (prefix) {
            if (!id.startsWith(prefix)) err(`${where(i)}: id "${id}" must start with "${prefix}", the prefix of ${f} (P1)`);
          } else {
            const local = /^p(\d+)-/.exec(id);
            if (!own && !local) err(`${where(i)}: anchor id "${id}" is neither a registry id nor a local "pN-" id`);
            else if (local && `part${local[1]}.md` !== f) err(`${where(i)}: local id "${id}" must start with the prefix of ${f}`);
          }
          if (kind === 'directive' && openName === 'question') questionIds.add(id);
        }
      }
    }

    // ---- headings with DOM ids
    if (lineKind === 'heading' && hm) {
      if (PREFIX_OF[f] && hm[1].length <= 3 && !aid) {
        err(`${where(i)}: a ${hm[1]} heading needs an explicit {#${PREFIX_OF[f]}...} id (P2)`);
      }
      const raw = headingText(hm[2]); // without {#id} and {slides:...}
      const text = plainInline(parseInline(raw));
      (hm[1].length <= 2 ? headingsPass1 : headingsPass2).push({ text, aid });
    }

    // ---- directive specifics
    if (lineKind === 'open') {
      const arg = open![2].replace(RE_ANCHOR_END, '').trim();
      const tokens = arg.split(/\s+/).filter(Boolean);
      if (openName === 'diagram') {
        const id = tokens[0] || '';
        if (!id) err(`${where(i)}: :::diagram without an id`);
        else if (PREFIX_OF[f] && !id.startsWith(PREFIX_OF[f])) {
          err(`${where(i)}: diagram id "${id}" must start with "${PREFIX_OF[f]}", the prefix of ${f} (P1)`);
        }
        diagramIdsInContent.add(id);
        const { params, bad } = parseKV(tokens.slice(1));
        for (const b of bad) err(`${where(i)}: :::diagram option "${b}" is not key=value`);
        for (const [k, v] of Object.entries(params)) {
          const check = DIAGRAM_OPTS[k];
          if (!check) err(`${where(i)}: unknown :::diagram option "${k}"`);
          else {
            const why = check(v);
            if (why) err(`${where(i)}: :::diagram ${k}=${v}: ${why}`);
          }
        }
      } else if (openName === 'graph') {
        // a graph's id is a figure id; the rules of its block are G1 to G17 (scripts/graph-checks.ts)
        if (tokens[0]) diagramIdsInContent.add(tokens[0]);
      } else if (openName === 'widget') {
        const widget = tokens[0] || '';
        const { params, bad } = parseKV(tokens.slice(1));
        checkWidget(where(i), widget, params, bad);
        widgetsPlaced++;
        placedWidgetIds.add(widget);
      }
    }

    // ---- :::related and :::overview rows
    if (lineKind === 'body' && (dir === 'related' || dir === 'overview') && line.trim() !== '') {
      const m = /^\s*[-*+]\s+([^:]+):\s/.exec(line);
      if (dir === 'related') {
        if (!m) err(`${where(i)}: :::related rows are "- Label: links"`);
        else if (!RELATED_LABELS.includes(m[1].trim())) {
          err(`${where(i)}: :::related label "${m[1].trim()}" is not one of ${RELATED_LABELS.join(', ')}`);
        }
      } else if (!m && /^\s*[-*+]\s/.test(line)) {
        warn(`${where(i)}: :::overview rows are "- Label: text"`);
      }
    }

    // ---- links, references and cloze marks (outside code spans)
    const text = stripCode(line);
    const opens = (text.match(/\]\(#/g) || []).length;
    let closed = 0;
    for (const m of text.matchAll(/\]\(#([^)]*)\)/g)) {
      closed++;
      const body = m[1];
      if (!body || /\s/.test(body)) {
        err(`${where(i)}: malformed internal link target "#${body}" (no spaces allowed)`);
        continue;
      }
      links.push({ file: f, line: i + 1, body });
    }
    if (opens !== closed) err(`${where(i)}: internal link "](#" without a closing ")"`);

    const refOpens = (text.match(/\{\{/g) || []).length;
    let refClosed = 0;
    for (const m of text.matchAll(/\{\{([^{}]*)\}\}/g)) {
      refClosed++;
      const rm = /^(fig|q):([a-z0-9][a-z0-9-]*)$/.exec(m[1]);
      if (!rm) err(`${where(i)}: "{{${m[1]}}}" must be {{fig:<diagram id>}} or {{q:<question id>}}`);
      else refs.push({ file: f, line: i + 1, kind: rm[1], id: rm[2] });
    }
    if (refOpens !== refClosed) err(`${where(i)}: "{{" without a matching "}}"`);

    const noMath = stripMath(text);
    const cloze = (noMath.match(/==/g) || []).length;
    if (cloze) {
      if (dir !== 'recap') err(`${where(i)}: "==" cloze marks are only allowed inside :::recap`);
      else if (cloze % 2) err(`${where(i)}: unbalanced "==" cloze marks on this line`);
    }
  }
  endExplain();
  if (inFence) err(`web-content/${f}: unclosed code fence`);
}

// Auto heading ids, assigned in the same order and with the same "-2" suffixes
// as content.ts. content.ts reserves every explicit id (headings, directives,
// paragraphs) before it makes any slug; a heading with an explicit id takes
// that id instead.
for (const id of explicit.keys()) usedIds.add(id);
for (const h of [...headingsPass1, ...headingsPass2]) {
  if (h.aid) {
    usedIds.add(h.aid);
    continue;
  }
  const base = slugify(h.text);
  let id = base;
  let k = 2;
  while (usedIds.has(id)) id = `${base}-${k++}`;
  usedIds.add(id);
  autoIds.add(id);
}

// Resolve links and references.
for (const l of links) {
  const where = `web-content/${l.file}:${l.line}`;
  const b = l.body;
  linkCount++;
  if (b.startsWith('fig:')) {
    // "#fig:<id>?name=value" sets a graph's sliders: its query is checked by G5
    if (!diagramIdsInContent.has(b.slice(4).split('?')[0])) err(`${where}: link to unknown figure "${b}"`);
  } else if (b.startsWith('q:')) {
    if (!questionIds.has(b.slice(2))) err(`${where}: link to unknown question "${b}" (put {#id} on its :::question line)`);
  } else if (b.startsWith('slide:')) {
    slideLinks++;
    const key = b.slice(6);
    const km = /^([A-Z]{1,4}(?:0|[1-9]\d?))-[1-9]\d{0,2}$/.exec(key);
    if (!km || !LECTURE_IDS.has(km[1])) err(`${where}: slide link "#${b}" must name a slide of this project, for example ${SLIDE_EXAMPLE} (S4)`);
    else if (!slides.keys.has(key)) err(`${where}: link to unknown slide "#${b}" (S4)`);
  } else if (b.startsWith('try:')) {
    tryCount++;
    const q = b.indexOf('?');
    const widget = q === -1 ? b.slice(4) : b.slice(4, q);
    const { params, bad } = parseKV(q === -1 ? [] : b.slice(q + 1).split('&'));
    checkWidget(where, widget, params, bad);
  } else if (explicit.has(b)) {
    const d = explicit.get(b)!;
    if (d.file !== l.file && !REGISTRY_FILE[b]) err(`${where}: id "${b}" from ${d.file} is not a registry id; links across files use registry ids only`);
  } else if (autoIds.has(b)) {
    warn(`${where}: link "#${b}" uses an automatic heading id; prefer an explicit {#id}`);
  } else {
    err(`${where}: link to unknown target "#${b}"`);
  }
}
for (const r of refs) {
  refCount++;
  const where = `web-content/${r.file}:${r.line}`;
  if (r.kind === 'fig' && !diagramIdsInContent.has(r.id)) err(`${where}: {{fig:${r.id}}} names an unknown figure`);
  if (r.kind === 'q' && !questionIds.has(r.id)) err(`${where}: {{q:${r.id}}} names an unknown question id`);
}

// Registry presence.
let registryPresent = 0;
let registryTotal = 0;
for (const [f, ids] of Object.entries(REGISTRY)) {
  const missing: string[] = [];
  for (const id of ids) {
    registryTotal++;
    const d = explicit.get(id);
    if (d && d.file === f) registryPresent++;
    else missing.push(id);
  }
  if (missing.length && !missingParts.includes(f)) {
    // (a missing part file is reported once, by P4)
    const msg = `web-content/${f}: ${missing.length} registry id(s) not yet present: ${missing.join(', ')}`;
    if (STRICT) err(msg);
    else warn(msg);
  }
}

/* ------------------------------------------------------------ 7. terms */

let termsCurated = 0;
let termsHidden = 0;
const termsFiles: string[] = [];
const termKeys = new Map<string, string>(); // lower-case term or variant -> where it was first curated
const RE_ROW_LINK = /\]\(|\{\{|https?:\/\/|<a\s/i;

function renderTermTex(file: string, tex: string) {
  try {
    katex.renderToString(tex, { displayMode: false, throwOnError: true, strict: false });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    err(`web-content/${file}: KaTeX cannot render the :::terms math "${tex.slice(0, 120)}": ${msg}`);
  }
}

for (const f of mdFiles) {
  const lines = mdText[f].split('\n');
  const where = (i: number) => `web-content/${f}:${i + 1}`;
  let inFence = false;
  let fenceMark = '';
  let seen = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (inFence) {
      if (line.trim().startsWith(fenceMark)) inFence = false;
      continue;
    }
    const fm = RE_FENCE.exec(line);
    if (fm) {
      inFence = true;
      fenceMark = fm[1].slice(0, 3);
      continue;
    }
    const open = RE_DIR_OPEN.exec(line);
    if (!open || open[1].toLowerCase() !== 'terms') continue;

    // Body: up to the closer, the next directive or a "#"/"##" heading (as parser.ts).
    let j = i + 1;
    while (j < lines.length && !RE_DIR_CLOSE.test(lines[j]) && !RE_DIR_OPEN.test(lines[j])) {
      const h = RE_HEADING.exec(lines[j]);
      if (h && h[1].length <= 2) break;
      j++;
    }
    const closed = j < lines.length && RE_DIR_CLOSE.test(lines[j]);
    const body = lines.slice(i + 1, j);
    const last = closed ? j : j - 1; // last line that belongs to the block
    seen++;
    if (seen > 1) err(`${where(i)}: more than one :::terms block in ${f} (one per file, as its last block)`);
    else termsFiles.push(f);
    const after = lines.slice(last + 1).findIndex((l) => l.trim() !== '');
    if (after !== -1) {
      err(`${where(i)}: :::terms must be the last block of the file (content follows at line ${last + 2 + after})`);
    }
    if (open[2].replace(RE_ANCHOR_END, '').trim()) warn(`${where(i)}: text after ":::terms" is ignored`);

    const tab = parseTermsTable(body);
    const at = (k: number) => where(i + 1 + k);
    if (!tab.header) {
      err(`${where(i)}: :::terms needs the table header | ${TERMS_HEADER.join(' | ')} |`);
    } else {
      const hdrAt = body.findIndex((l) => l.trim() !== '');
      if (tab.header.length !== TERMS_HEADER.length || tab.header.some((c, k) => c !== TERMS_HEADER[k])) {
        err(`${at(hdrAt)}: :::terms header must be exactly | ${TERMS_HEADER.join(' | ')} |`);
      }
      if (!tab.sepOk) err(`${at(hdrAt + 1)}: :::terms header must be followed by a |---| separator row`);
    }
    for (const k of tab.stray) err(`${at(k)}: only table rows are allowed inside :::terms`);

    for (const r of tab.rows) {
      const w = at(r.at);
      if (r.cells.length !== 4) {
        err(`${w}: a :::terms row has 4 cells (Term, Also written as, Defined at, Card text), found ${r.cells.length}`);
      }
      if (!r.term) err(`${w}: empty Term`);
      if (r.cells.some((c) => RE_ROW_LINK.test(c))) err(`${w}: no links in a :::terms row (Card text is plain sentences)`);
      const rawTarget = (r.cells[2] ?? '').trim();
      if (r.hide) {
        termsHidden++;
      } else {
        termsCurated++;
        if (!r.def) err(`${w}: empty Card text (write one or two sentences, or the single word hide)`);
        if (!rawTarget) err(`${w}: "Defined at" is empty (only a hide row may leave it empty)`);
        else if (!/^#[a-z][a-z0-9-]*$/.test(rawTarget)) err(`${w}: "Defined at" must be "#id", found "${rawTarget}"`);
        else if (explicit.has(r.target)) {
          /* resolves */
        } else if (autoIds.has(r.target)) {
          warn(`${w}: "Defined at" #${r.target} is an automatic heading id; prefer an explicit {#id}`);
        } else err(`${w}: "Defined at" #${r.target} does not resolve to a heading or block id`);
        const words = proseWords(r.def);
        if (words > MAX_TERM_CARD_WORDS) {
          warn(`${w}: card text for "${r.term}" has ${words} words (at most ${MAX_TERM_CARD_WORDS})`);
        }
        if (r.def) {
          const dm = r.def.match(/\$/g);
          if (dm && dm.length % 2) err(`${w}: unbalanced "$" in the card text for "${r.term}"`);
          for (const m of r.def.matchAll(/\$([^$]+)\$/g)) renderTermTex(f, m[1]);
        }
      }
      if (rawTarget && r.hide && !/^#[a-z][a-z0-9-]*$/.test(rawTarget)) {
        err(`${w}: "Defined at" must be "#id" or empty, found "${rawTarget}"`);
      }
      for (const key of [r.term, ...r.aliases].map((s) => s.toLowerCase()).filter(Boolean)) {
        const prev = termKeys.get(key);
        if (prev) warn(`${w}: "${key}" is already in a :::terms table at ${prev}`);
        else termKeys.set(key, w);
      }
    }
    i = last;
  }
}

/* ------------------------------------------------------------ 3. parser */

let figureCount = 0;
let questionCount = 0;
let mathCount = 0;
let mathFailures = 0;
const figureUses = new Map<string, number>();
// graphs (ratings/graphs/SPEC.md 8.4): own graphs never count toward minFigures or exactFigures
let graphCount = 0;
let ownGraphCount = 0;

function renderTex(file: string, tex: string, display: boolean) {
  mathCount++;
  try {
    katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: false });
  } catch (e) {
    mathFailures++;
    const msg = e instanceof Error ? e.message : String(e);
    err(`web-content/${file}: KaTeX cannot render ${display ? 'display' : 'inline'} math "${tex.slice(0, 120)}": ${msg}`);
  }
}

function walkInline(file: string, nodes: Inline[]) {
  for (const n of nodes) {
    switch (n.t) {
      case 'math':
        renderTex(file, n.v, !!n.d);
        break;
      case 'strong':
      case 'em':
      case 'link':
      case 'cloze':
        walkInline(file, n.c);
        break;
      default:
        break;
    }
  }
}

function walkBlocks(file: string, blocks: Block[]) {
  for (const b of blocks) {
    switch (b.t) {
      case 'heading':
      case 'p':
        walkInline(file, b.inl);
        break;
      case 'math':
        renderTex(file, b.v, true);
        break;
      case 'list':
        for (const it of b.items) {
          walkInline(file, it.inl);
          walkBlocks(file, it.children);
        }
        break;
      case 'table':
        for (const row of [b.head, ...b.rows]) for (const c of row) walkInline(file, c.inl);
        break;
      case 'callout':
        walkInline(file, b.titleInl);
        walkBlocks(file, b.body);
        break;
      case 'figure':
        figureCount++;
        if (b.graph) {
          // a graph has no SVG; its rule and its labels are KaTeX like any math
          graphCount++;
          const sp = parseSpecSrc(b.graph.src) as { x?: { label?: unknown }; y?: { label?: unknown }; series?: { label?: unknown }[]; params?: { label?: unknown }[]; readouts?: { label?: unknown }[] } | null;
          const labels = sp ? [sp.x?.label, sp.y?.label, ...[sp.series, sp.params, sp.readouts].flatMap((l) => (Array.isArray(l) ? l.map((o) => o?.label) : []))] : [];
          for (const l of labels) if (typeof l === 'string') walkInline(file, parseInline(l));
          if ((sp as { from?: unknown } | null)?.from === 'own') ownGraphCount++;
          if (b.graph.rule) renderTex(file, b.graph.rule, true);
        } else figureUses.set(b.id, (figureUses.get(b.id) || 0) + 1);
        if (!b.explain || b.explain.length === 0) {
          err(`web-content/${file}: figure "${b.id}" is not followed by a :::explain block`);
        }
        walkInline(file, b.caption);
        if (b.explain) walkBlocks(file, b.explain);
        break;
      case 'qa':
        questionCount++;
        if (b.question.length === 0) err(`web-content/${file}: a :::solution has no :::question before it`);
        if (!b.solution) err(`web-content/${file}: question "${b.title}" has no :::solution`);
        walkInline(file, b.titleInl);
        walkBlocks(file, b.question);
        if (b.solution) walkBlocks(file, b.solution);
        break;
      case 'steps':
      case 'recap':
        walkInline(file, b.titleInl);
        walkBlocks(file, b.body);
        break;
      case 'meta':
        for (const r of b.rows) walkInline(file, r.inl);
        break;
      case 'widget':
        walkBlocks(file, b.note);
        break;
      default:
        break;
    }
  }
}

// MX1: a space just inside an inline "$" (QA: "$L(M) = $" shown as raw TeX).
// The tap sees every inline source the parser reads (paragraph lines already
// joined, so a span broken over two lines is caught); the line is found by
// searching the file for the span with any whitespace where it has some.
let mathSlipCount = 0;
function reportMathSlips(f: string, spans: Set<string>) {
  if (!spans.size) return;
  const text = mdText[f];
  const lines = text.split('\n');
  const inFence = new Set<number>();
  let fence = '';
  lines.forEach((l, i) => {
    const m = RE_FENCE.exec(l);
    if (fence) {
      inFence.add(i);
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length && !m[2]) fence = '';
    } else if (m) {
      fence = m[1];
      inFence.add(i);
    }
  });
  const starts: number[] = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  const lineOf = (at: number) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= at) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  for (const span of spans) {
    const why = span[1] === ' ' && span[span.length - 2] === ' ' ? 'after its opening $ and before its closing $' : span[1] === ' ' ? 'after its opening $' : 'before its closing $';
    const re = new RegExp(span.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'), 'g');
    // a hit inside a code span (an odd number of backticks before it on its line) is code, not the slip
    const inCode = (at: number) => ((text.slice(starts[lineOf(at)], at).match(/`/g) || []).length % 2) === 1;
    const hits = [...text.matchAll(re)].filter((m) => !inCode(m.index ?? 0)).map((m) => lineOf(m.index ?? 0));
    const shown = hits.filter((l) => !inFence.has(l));
    const at = [...new Set(shown.length ? shown : hits)];
    const msg = `inline math "${span.slice(0, 100)}" has a space just ${why}, so the page shows it as raw TeX; remove the space (a literal dollar sign is written \\$) (MX1)`;
    if (!at.length) err(`web-content/${f}: ${msg}`);
    for (const l of at) err(`web-content/${f}:${l + 1}: ${msg}`);
    mathSlipCount += Math.max(1, at.length);
  }
}

const parsedFiles: Record<string, Block[]> = {};
for (const f of mdFiles) {
  const slips = new Set<string>();
  tapInline((src) => {
    for (const s of mathSlips(src)) slips.add(s);
  });
  try {
    parsedFiles[f] = parseMarkdown(mdText[f]);
    walkBlocks(f, parsedFiles[f]);
  } finally {
    tapInline(null);
  }
  reportMathSlips(f, slips);
}

/* ------------------------------------------------------------ 8. repetition */

// Formula strings of a block tree. Questions and solutions (and the terms
// table) are skipped by the caller: working a question restates by design.
function formulasOf(blocks: Block[], out: string[], skipWorked = false) {
  const inl = (nodes: Inline[]) => {
    for (const n of nodes) {
      if (n.t === 'math') out.push(n.v);
      else if (n.t === 'strong' || n.t === 'em' || n.t === 'link' || n.t === 'cloze') inl(n.c);
    }
  };
  for (const b of blocks) {
    // check 10 on: a worked block (:::example, :::steps) restates by design
    if (skipWorked && (b.t === 'steps' || (b.t === 'callout' && b.kind === 'example'))) continue;
    switch (b.t) {
      case 'heading':
      case 'p':
        inl(b.inl);
        break;
      case 'math':
        out.push(b.v);
        break;
      case 'list':
        for (const it of b.items) {
          inl(it.inl);
          formulasOf(it.children, out, skipWorked);
        }
        break;
      case 'table':
        for (const row of [b.head, ...b.rows]) for (const c of row) inl(c.inl);
        break;
      case 'callout':
      case 'steps':
      case 'recap':
        inl(b.titleInl);
        formulasOf(b.body, out, skipWorked);
        break;
      case 'figure':
        inl(b.caption);
        if (b.explain) formulasOf(b.explain, out, skipWorked);
        break;
      case 'meta':
        for (const r of b.rows) inl(r.inl);
        break;
      case 'widget':
        formulasOf(b.note, out, skipWorked);
        break;
      default:
        break;
    }
  }
}

// A formula worth guarding states something: a relation or an operator
// between terms, not a lone symbol or number such as $p$ or $3$.
function substantial(tex: string): boolean {
  const t = tex.replace(/\s+/g, '');
  return t.length >= MIN_FORMULA_CHARS && /=|\\oplus|\\times|\\to\b|\\approx|\\le|\\ge|[+<>]/.test(t);
}

for (const f of mdFiles) {
  const sections: { title: string; blocks: Block[] }[] = [];
  let cur: { title: string; blocks: Block[] } = { title: '(before the first heading)', blocks: [] };
  sections.push(cur);
  for (const b of parsedFiles[f]) {
    if (b.t === 'heading' && b.level <= 2) {
      cur = { title: b.text, blocks: [] };
      sections.push(cur);
    } else if (b.t !== 'qa' && b.t !== 'terms') cur.blocks.push(b);
  }
  for (const sec of sections) {
    const all: string[] = [];
    formulasOf(sec.blocks, all, EXPLAIN !== 'off');
    const counts = new Map<string, { n: number; show: string }>();
    for (const v of all) {
      if (!substantial(v)) continue;
      // check 10 on: a rule written again with numbers in place is a worked step, not a repeat
      if (EXPLAIN !== 'off' && /\d/.test(v)) continue;
      const key = v.replace(/\s+/g, '');
      const c = counts.get(key);
      if (c) c.n++;
      else counts.set(key, { n: 1, show: v.trim() });
    }
    for (const { n, show } of counts.values()) {
      if (n < MIN_FORMULA_REPEATS) continue;
      warn(`web-content/${f}: "${sec.title}": the formula $${show.slice(0, 80)}$ occurs ${n} times outside questions; state it once`);
    }
  }
}

const svgIds = fs.existsSync(DIAGRAMS)
  ? fs
      .readdirSync(DIAGRAMS)
      .filter((n) => n.endsWith('.svg'))
      .map((n) => n.slice(0, -4))
  : [];
for (const [id, n] of figureUses) {
  if (!svgIds.includes(id)) err(`figure "${id}" has no web-content/diagrams/${id}.svg`);
  if (n > 1) err(`figure "${id}" is used ${n} times`);
}
// P4: an SVG whose part file does not exist yet (by id prefix) is a warning.
const partOfSvg = (id: string) => project.parts.find((p) => p.idPrefix && id.startsWith(p.idPrefix));
let unusedPending = 0;
for (const id of svgIds) {
  if (figureUses.has(id)) continue;
  const part = partOfSvg(id);
  if (part && missingParts.includes(`${part.file}.md`)) unusedPending++;
  else err(`web-content/diagrams/${id}.svg is not used by any :::diagram`);
}
if (unusedPending) warn(`${unusedPending} diagram SVG(s) wait for their part file (${missingParts.join(', ')} missing) (P4)`);
// P4: the minimums wait until every part file exists.
const countIssue = missingParts.length ? warn : err;
const countWhy = missingParts.length ? ` (a warning while ${missingParts.join(', ')} ${missingParts.length > 1 ? 'are' : 'is'} missing)` : '';
// a graph of the writer's own ("from": "own") never counts toward the figure targets
const countedFigures = figureCount - ownGraphCount;
const ownNote = ownGraphCount ? ` (own graphs not counted: ${ownGraphCount})` : '';
if (EXPECTED_FIGURES !== undefined && countedFigures !== EXPECTED_FIGURES) countIssue(`expected ${EXPECTED_FIGURES} figures, found ${countedFigures}${ownNote}${countWhy}`);
else if (countedFigures < MIN_FIGURE_COUNT) countIssue(`expected at least ${MIN_FIGURE_COUNT} figures, found ${countedFigures}${ownNote}${countWhy}`);
if (questionCount < MIN_QUESTIONS) countIssue(`expected at least ${MIN_QUESTIONS} questions, found ${questionCount}${countWhy}`);

/* ------------------------------------------------------------ 5. numbers */

for (const [f, subs] of Object.entries(VERIFIED)) {
  const text = mdText[f];
  if (text === undefined) {
    err(`web-content/${f} is missing`);
    continue;
  }
  const flat = text.replace(/\s+/g, '');
  for (const s of subs) if (!flat.includes(s.replace(/\s+/g, ''))) err(`web-content/${f}: verified number "${s}" is no longer present`);
}

/* ------------------------------------------------------------ 9. slides */

for (const e of slides.errors) err(e);
for (const w of slides.warnings) warn(w);

/* ------------------------------------------------------------ FP1 to FP8 */

const pinCheck = checkPinMarkers(mdFiles.map((f) => ({ file: f, text: mdText[f] })), pinDiagramSizes(CONTENT));
for (const p of pinCheck.problems) (p.level === 'error' ? err : warn)(`web-content/${p.file}${p.line ? `:${p.line}` : ''}: ${p.msg} (${p.rule})`);
const pinSummary = `, ${pinCheck.markers} pin marker(s) (${pinCheck.summary})`;

/* ------------------------------------------------------------ CP0 to CP6 */

const STUB = 'Unwritten scaffold stub';
const unwritten: string[] = [];
for (const f of mdFiles) {
  if (!mdText[f].includes(STUB)) continue;
  unwritten.push(f);
  (STRICT ? err : warn)(`web-content/${f}: unwritten scaffold stub ("${STUB}" is still there); its writer has not written the part yet (CP0)`);
}

const readJson = (name: string): unknown => {
  const p = path.join(CONTENT, name);
  if (!fs.existsSync(p)) return undefined;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    err(`web-content/${name}: not valid JSON (${e instanceof Error ? e.message : String(e)})`);
    return undefined;
  }
};
const partLecture = new Map(project.parts.map((p) => [`${p.file}.md`, p.lecture] as const));
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
let planSummary = '';

// CP1: the topic matrix
const topicsJson = readJson('topics.json');
if (isObj(topicsJson)) {
  let claimed = 0;
  let total = 0;
  for (const [id, t] of Object.entries(topicsJson)) {
    if (!isObj(t)) {
      err(`web-content/topics.json: topic ${id} must be an object (CP1)`);
      continue;
    }
    if (t.out !== undefined) {
      if (typeof t.out !== 'string' || !t.out.trim()) err(`web-content/topics.json: topic ${id} is out without a reason (CP1)`);
      continue;
    }
    total++;
    // "units" (every unit of this page that teaches it) or the older single "unit"
    const units = Array.isArray(t.units) ? (t.units as unknown[]).filter((x): x is string => typeof x === 'string') : typeof t.unit === 'string' ? [t.unit] : [];
    const unitText = units.join(', ');
    if (t.open !== undefined) {
      (STRICT ? err : warn)(`topic ${id} "${String(t.text ?? '').slice(0, 80)}" (${unitText || 'no unit'}): waits for a decision in the course plan (in scope with a unit, or out with a reason) (CP1)`);
      continue;
    }
    const secs = Array.isArray(t.sections) ? (t.sections as unknown[]).filter((x): x is string => typeof x === 'string') : [];
    if (!secs.length) {
      (STRICT ? err : warn)(`topic ${id} "${String(t.text ?? '').slice(0, 80)}" (${unitText || 'no unit'}): no section claims it yet; the writer's report maps topics to sections (CP1)`);
      continue;
    }
    let good = 0;
    for (const sid of secs) {
      const d = explicit.get(sid);
      if (!d) err(`web-content/topics.json: topic ${id} names section "${sid}", which does not exist (CP1)`);
      else if (units.length && !units.some((u) => partLecture.get(d.file) === u || mdText[d.file]?.includes(`{slides:${u}-`))) {
        err(`web-content/topics.json: topic ${id} names "${sid}" in ${d.file}, which is not a part of ${unitText} (CP1)`);
      } else good++;
    }
    if (good) claimed++;
  }
  planSummary += `, topics ${claimed}/${total} claimed`;
}

// CP3: the practice sheet ledger (assigned questions are audited apart from the novelty rule)
const practiceJson = readJson('practice.json');
if (isObj(practiceJson)) {
  let done = 0;
  let all = 0;
  for (const [sid, sheet] of Object.entries(practiceJson)) {
    if (!isObj(sheet) || !isObj(sheet.problems)) {
      err(`web-content/practice.json: sheet ${sid} needs "label" and "problems" (CP3)`);
      continue;
    }
    const label = typeof sheet.label === 'string' ? sheet.label : sid;
    const open: string[] = [];
    for (const [q, v] of Object.entries(sheet.problems)) {
      all++;
      if (v === '' || v === null) {
        open.push(q);
        continue;
      }
      if (isObj(v)) {
        if (typeof v.drop === 'string' && v.drop.trim()) done++;
        else err(`web-content/practice.json: ${label} problem ${q}: a drop needs a reason (CP3)`);
        continue;
      }
      if (typeof v !== 'string' || !questionIds.has(v)) {
        err(`web-content/practice.json: ${label} problem ${q} names "${String(v)}", which is not a question id (CP3)`);
        continue;
      }
      // the question's own text names the sheet ("From Tutorial 4, Question 3.")
      const d = explicit.get(v)!;
      const lines = mdText[d.file].split('\n');
      let body = '';
      for (let i = d.line - 1; i < lines.length && i < d.line + 40; i++) {
        if (i > d.line - 1 && RE_DIR_OPEN.test(lines[i])) break;
        body += `${lines[i]}\n`;
      }
      if (!body.toLowerCase().includes(label.toLowerCase())) err(`web-content/${d.file}:${d.line}: question "${v}" is ${label} problem ${q} but does not name "${label}" (CP3)`);
      else done++;
    }
    if (open.length) (STRICT ? err : warn)(`sheet ${sid} (${label}): ${open.length} problem(s) have no question yet: ${open.join(', ')} (CP3)`);
  }
  planSummary += `, sheet problems ${done}/${all} placed`;
}

// CP7: the approved plan is the source of truth (finding H1 of review 2). The topics and
// practice items this page owes are computed from course-plan.json itself, never from what
// survived in topics.json or practice.json, so a lost record is an error, not a smaller total.
const planFile = path.join(ROOT, project.plan?.file || 'course-plan.json');
const planRec = project.plan;
if (planRec) {
  const fileSha = (f: string) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  const resync = `edit the approved plan${planRec.approved ? ` (${planRec.approved})` : ''}, run intake.ts plan on it again and show the user COURSE_PLAN.md, then run new-project.ts --plan <approved plan> --page <page id> --sync ${ROOT}`;
  if (!/^[0-9a-f]{64}$/.test(planRec.sha256 || '')) err(`notes.config.ts plan.sha256 must be the 64 hex sha256 of the approved plan (CP7)`);
  if (!fs.existsSync(planFile)) {
    err(`${path.relative(ROOT, planFile)} is missing, but this project was made from an approved course plan (notes.config.ts plan); without it no plan item can be checked. Restore it: new-project.ts --plan <approved plan> --page <page id> --sync ${ROOT} (CP7)`);
    planSummary += ', plan items not checked (course-plan.json missing)';
  } else if (fileSha(planFile) !== planRec.sha256) {
    err(`${path.relative(ROOT, planFile)} (sha256 ${fileSha(planFile).slice(0, 12)}) is not the approved plan this project follows (sha256 ${String(planRec.sha256).slice(0, 12)}); never edit the project copy: ${resync} (CP7)`);
  }
  if (planRec.approved) {
    if (!fs.existsSync(planRec.approved)) warn(`the approved plan ${planRec.approved} (notes.config.ts plan.approved) no longer exists; keep it with the course, since a decision is made there (CP7)`);
    else if (fileSha(planRec.approved) !== planRec.sha256) err(`the approved plan ${planRec.approved} changed (sha256 ${fileSha(planRec.approved).slice(0, 12)}) after this project was scaffolded or synced from it (${String(planRec.sha256).slice(0, 12)}): re-run the plan step (intake.ts plan, the user's approval), then new-project.ts --plan ${planRec.approved} --page <page id> --sync ${ROOT} (CP7)`);
  }
}
if (fs.existsSync(planFile)) {
  let plan: {
    topics?: { id: string; text: string; units?: string[]; status: string; reason?: string }[];
    units?: { id: string; practice?: { id: string; label: string; problems?: (string | number)[] }[] }[];
    pages?: { id: string; units: string[] }[];
    papers?: { id?: string; label: string; useAsQuestions?: boolean; questions?: { q: string | number; unit: string }[] }[];
  } | null = null;
  try {
    plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  } catch (e) {
    err(`course-plan.json: not valid JSON (${e instanceof Error ? e.message : String(e)}) (CP7)`);
  }
  if (plan) {
    const mine = new Set(project.lectures.map((l) => l.id));
    const page = (plan.pages || []).find((p) => p.units.length === mine.size && p.units.every((u) => mine.has(u)));
    if (!page) err(`course-plan.json: no page of the plan holds exactly the units ${[...mine].join(', ')} of this project (CP7)`);
    else {
      const owed: string[] = [];
      let expected = 0;
      let present = 0;
      const tj = isObj(topicsJson) ? topicsJson : {};
      for (const t of plan.topics || []) {
        const here = (t.units || []).filter((u) => mine.has(u));
        // an open (or out) topic with no unit yet belongs to every page until it is decided (N2)
        if (!here.length && !(t.status !== 'in' && !(t.units || []).length)) continue;
        expected++;
        const rec = tj[t.id];
        if (!isObj(rec)) {
          owed.push(`topic ${t.id} "${t.text.slice(0, 60)}" (${here.join(', ') || `${t.status}, no unit yet`}) is in the approved plan but missing from web-content/topics.json`);
          continue;
        }
        present++;
        if (t.status === 'in') {
          if (rec.out !== undefined) owed.push(`topic ${t.id} is in scope in the plan but marked out in topics.json; change the plan, not the matrix`);
          const recUnits = Array.isArray(rec.units) ? (rec.units as string[]) : typeof rec.unit === 'string' ? [rec.unit] : [];
          const lost = here.filter((u) => !recUnits.includes(u));
          if (lost.length) owed.push(`topic ${t.id}: the plan attaches it to ${here.join(', ')}, topics.json to ${recUnits.join(', ') || 'no unit'} (missing ${lost.join(', ')})`);
        } else if (t.status === 'out' && rec.out === undefined) owed.push(`topic ${t.id} is out in the plan (${t.reason ?? 'no reason'}) but in scope in topics.json`);
        else if (t.status === 'open' && rec.open === undefined) owed.push(`topic ${t.id} waits for a decision in the plan but topics.json treats it as decided; decide it in course-plan.json first`);
      }
      const pj = isObj(practiceJson) ? practiceJson : {};
      const item = (sheet: string, label: string, q: string, unit: string) => {
        expected++;
        const rec = pj[sheet];
        const probs = isObj(rec) && isObj(rec.problems) ? rec.problems : null;
        if (!probs || !(q in probs)) owed.push(`${label} problem ${q} (${unit}, ledger ${sheet}) is assigned by the approved plan but missing from web-content/practice.json`);
        else present++;
      };
      for (const u of plan.units || []) {
        if (!mine.has(u.id)) continue;
        for (const p of u.practice || []) for (const q of p.problems || []) item(p.id, p.label, String(q), u.id);
      }
      (plan.papers || []).forEach((p, i) => {
        if (!p.useAsQuestions) return;
        if (!(p.questions || []).length) owed.push(`paper ${p.label} is used as questions in the plan but lists no question; list them in course-plan.json`);
        for (const x of p.questions || []) if (mine.has(x.unit)) item(p.id || `PP${i + 1}`, p.label, String(x.q), x.unit);
      });
      for (const o of owed) err(`${o} (CP7)`);
      planSummary += `, plan items ${present}/${expected} in the ledgers`;
    }
  }
}

// CP4: conflicts between sources
const conflictsJson = readJson('conflicts.json');
if (Array.isArray(conflictsJson)) {
  const isKey = (v: unknown) => typeof v === 'string' && /^[A-Z]{1,4}(?:0|[1-9]\d?)-[1-9]\d{0,2}$/.test(v);
  conflictsJson.forEach((c, i) => {
    if (!isObj(c) || typeof c.section !== 'string') {
      err(`web-content/conflicts.json: entry ${i + 1} needs id, section, a, b, follows, note (CP4)`);
      return;
    }
    const d = explicit.get(c.section);
    if (!d) {
      err(`web-content/conflicts.json: ${String(c.id ?? i + 1)} names section "${c.section}", which does not exist (CP4)`);
      return;
    }
    // the section: from its heading line to the next heading of the same or a higher level
    const lines = mdText[d.file].split('\n');
    const lvl = /^(#+)/.exec(lines[d.line - 1])?.[1].length ?? 2;
    let text = '';
    for (let k = d.line - 1; k < lines.length; k++) {
      const h = RE_HEADING.exec(lines[k]);
      if (k > d.line - 1 && h && h[1].length <= lvl) break;
      text += `${lines[k]}\n`;
    }
    for (const side of ['a', 'b'] as const) {
      const v = c[side];
      if (isKey(v) && !text.includes(`#slide:${v}`)) err(`web-content/${d.file}:${d.line}: conflict ${String(c.id ?? i + 1)} compares ${String(v)}, but the section has no [..](#slide:${String(v)}) link (CP4)`);
    }
    if (typeof c.follows !== 'string' || !c.follows.trim()) err(`web-content/conflicts.json: ${String(c.id ?? i + 1)} needs "follows" (the version the notes use) (CP4)`);
  });
  planSummary += `, ${conflictsJson.length} conflicts`;
}

// CP6: mapped notes pages that no link opens
for (const src of (project.sources || []).filter((x) => x.show === 'link')) {
  const linked = new Set(links.filter((l) => l.body.startsWith(`slide:${src.id}-`)).map((l) => l.body.slice(6)));
  const mapped = new Set<string>();
  for (const f of mdFiles) for (const m of mdText[f].matchAll(new RegExp(`\\{slides:[^}]*\\b(${src.id}-\\d+)`, 'g'))) mapped.add(m[1]);
  const owed = [...mapped].filter((k) => !linked.has(k));
  if (owed.length && !unwritten.length) warn(`${src.label}: ${owed.length} mapped page(s) that no "#slide:" link opens: ${owed.join(' ')}; a link is owed where the notes quote it, at a conflict, or under a listing or figure taken from it (CP6)`);
}

/* ------------------------------------------------------------ 10. writing standard */

const readLines: string[] = [];
let explainSummary = '';
if (EXPLAIN !== 'off') {
  let ne = 0;
  let nw = 0;
  const asError = EXPLAIN === 'strict' && STRICT;
  const report = (where: string, found: Finding[]) => {
    // warnings: one line per section and rule, with the count and the lines
    const groups = new Map<string, Finding[]>();
    for (const x of found) {
      if (x.level === 'error') {
        ne++;
        (asError ? err : warn)(`${where}:${x.line}: [${x.rule}] ${x.msg}`);
      } else if (x.level === 'warn') {
        const key = `${x.section}\u0000${x.rule}`;
        groups.set(key, [...(groups.get(key) || []), x]);
      } else if (x.level === 'read') readLines.push(`${where}:${x.line}: [${x.rule}] ${x.msg}`);
    }
    for (const g of groups.values()) {
      nw += g.length;
      const more = g.length > 1 ? ` (${g.length} in "${g[0].section.slice(0, 50)}", lines ${g.map((x) => x.line).join(', ')})` : '';
      warn(`${where}:${g[0].line}: [${g[0].rule}] ${g[0].msg}${more}`);
    }
  };
  for (const f of mdFiles) report(`web-content/${f}`, analyseMarkdown(mdText[f], { skip: ['X1'], knownAbbrevs: CHECKS.explainKnownAbbrevs }));
  // B1: writer briefs in the project root
  for (const name of fs.existsSync(ROOT) ? fs.readdirSync(ROOT) : []) {
    if (/BRIEF[^/]*\.md$/i.test(name)) report(rel(path.join(ROOT, name)), analyseBrief(fs.readFileSync(path.join(ROOT, name), 'utf8')));
  }
  explainSummary = `, explain [${EXPLAIN}]: ${ne} ${asError ? 'errors' : 'error findings as warnings'}, ${nw} warnings, ${readLines.length} read items`;
}

/* ------------------------------------------------------------ G1 to G17 */

// graphs (scripts/graph-checks.ts; dormant while no part file has a :::graph)
const graphCheck = checkGraphs(
  mdFiles.map((f) => ({ file: f, text: mdText[f] })),
  { slideKeys: slides.keys.size ? slides.keys : null, prefixOf: PREFIX_OF, maxOwnGraphs: (project.checks as { maxOwnGraphs?: number } | undefined)?.maxOwnGraphs },
);
for (const p of graphCheck.problems) {
  const line = `web-content/${p.file}${p.line ? `:${p.line}` : ''}: ${p.msg} (${p.rule})`;
  if (p.level === 'error') err(line);
  else if (p.level === 'warn') warn(line);
  else readLines.push(line);
}
const graphSummary = graphCount ? `, ${graphCount} graph(s) (${ownGraphCount} own)` : '';

/* ------------------------------------------------------------ report */

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
for (const i of slides.info) console.log(`info  ${i}`);
if (readLines.length) {
  console.log('-- to read: the writer resolves each by reading and answers it in the hand-in, never a failure (R1 near-duplicate sentences, R2 the same computation in two blocks, F4 a figure note with nothing named to find)');
  for (const j of readLines) console.log(`read  ${j}`);
}
console.log(
  `check-content [${PID}]${STRICT ? ' --strict' : ''}: ${figureCount} figures${graphSummary}, ${questionCount} questions, ` +
    `${dashHits} dash hits, ${mathFailures} math failures (${mathCount} formulas), ${mathSlipCount} raw TeX spans, ` +
    `${explicit.size} anchors, ${linkCount} links (${tryCount} try), ${refCount} refs, ` +
    `${widgetsPlaced} widgets placed (${placedWidgetIds.size} distinct), ` +
    `registry ${registryPresent}/${registryTotal}, ` +
    `terms ${termsFiles.length}/${mdFiles.length} files (${termsCurated} curated, ${termsHidden} hide), ` +
    `${slides.summary}${darkSummary}, ${slideLinks} slide links${pinSummary}${planSummary}${unwritten.length ? `, ${unwritten.length} unwritten part(s)` : ''}${explainSummary}; ` +
    `${errors.length} errors, ${warnings.length} warnings`,
);
process.exitCode = errors.length ? 1 : 0;
