// Course intake: inventory a course folder, then check and render the course
// plan the orchestrator writes from it. Plain node (26 runs .ts directly).
// Reads only: it never writes into the course folder, never unpacks an
// archive there and never converts an office file. Uses pdfinfo, pdftotext,
// pdftoppm, cwebp (only with --estimate) and unzip, all already installed.
//
//   node intake.ts inventory "<course folder>" [--out /tmp/<slug>-intake] [--estimate]
//   node intake.ts inventory "<file.pdf>" ["<file2.pdf>" ...] [--out ...] [--estimate]
//        writes inventory.json and INVENTORY.md into the out folder (default
//        /tmp/<folder or file name>-intake). It proposes a role per file with its
//        evidence and a confidence; it decides nothing. Given files instead of
//        a folder, it reads exactly those files (no sibling is scanned).
//   node intake.ts plan <course-plan.json> [--inventory inventory.json] [--out COURSE_PLAN.md]
//        validates the plan and writes COURSE_PLAN.md beside it. Exit 1 on an
//        error (each is printed as "ERROR ..."), warnings never fail. The
//        inventory (--inventory, else the plan's "inventory" field) is
//        reconciled with the plan: every file it found is a source or ignored.
//
// Both refuse to write inside OneDrive or ~/Library/CloudStorage/ (cloudFolder):
// working files live under the study-notes repo (subjects/<course>-plan/ for the
// plan) or /tmp; only the published HTML goes to the user's output folder there.
//
// The design and the rules behind every heuristic: references/COURSE_INTAKE.md.

import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
// the slide text cleaner of build-slides.ts (font aware: Symbol glyphs become >=, sigma, delta)
import { cleanSlideText, parsePdfXml } from '../template/web-app/scripts/slide-text.ts';

const run = promisify(execFile);
const die = (msg: string): never => {
  console.error(`intake: ${msg}`);
  process.exit(1);
};

/**
 * A path inside OneDrive or another cloud storage folder (~/Library/CloudStorage/,
 * or any folder whose name contains "OneDrive"), decided by its real path: the
 * deepest existing ancestor is resolved through symlinks first. Working files
 * (intake output, plans, projects) never live there; only the published HTML does.
 */
export function cloudFolder(p: string): string | null {
  let abs = path.resolve(p);
  const rest: string[] = [];
  while (!fs.existsSync(abs) && path.dirname(abs) !== abs) {
    rest.unshift(path.basename(abs));
    abs = path.dirname(abs);
  }
  let real = abs;
  try {
    real = fs.realpathSync(abs);
  } catch {
    real = abs;
  }
  const full = path.join(real, ...rest);
  const cloud = path.join(os.homedir(), 'Library', 'CloudStorage');
  if (full === cloud || full.startsWith(cloud + path.sep)) return full;
  if (full.split(path.sep).some((seg) => /onedrive/i.test(seg))) return full;
  return null;
}

/** die() when `p` is in a cloud storage folder (see cloudFolder). */
export function refuseCloud(p: string, what: string): void {
  const hit = cloudFolder(p);
  if (hit) die(`${what} ${hit} is inside OneDrive or a cloud storage folder; working files live under the study-notes repo (subjects/<slug>) or /tmp/<project>-*, and only the published HTML goes to OneDrive`);
}

/** The text of problem `q` ("2", "2b") on a sheet or paper page: from its line to the next problem number. */
export function problemText(sheet: string, q: string): string | null {
  const num = /^\d+/.exec(q)?.[0];
  if (!num) return null;
  const start = new RegExp(String.raw`^\s*(?:q(?:uestion)?\s*\.?\s*|problem\s*|exercise\s*|\()?${num}(?![0-9])\s*[.):\]]?`, 'i');
  const any = /^\s*(?:q(?:uestion)?\s*\.?\s*|problem\s*|exercise\s*|\()?(\d{1,2})(?![0-9])\s*[.):\]]/i;
  const lines = sheet.replace(/\f/g, '\n').split('\n');
  const i = lines.findIndex((l) => start.test(l) && (/^\s*(q|problem|exercise)/i.test(l) || /^\s*\(?\d{1,2}\s*[.):\]]/.test(l)));
  if (i === -1) return null;
  const out = [lines[i]];
  for (let k = i + 1; k < lines.length && out.length < 60; k++) {
    const m = any.exec(lines[k]);
    if (m && m[1] !== num) break;
    out.push(lines[k]);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ------------------------------------------------------------ text helpers */

/** Text copied from a PDF, made safe for the notes rules: no em or en dash, no "--", no private use glyphs. */
export function cleanText(s: string): string {
  return s
    .replace(/[\u2013\u2014\u2012\u2015]/g, '-')
    .replace(/[\uf000-\uf8ff\u0000-\u0008\u000b\u000e-\u001f]/g, ' ')
    .replace(/-{2,}/g, '-')
    .replace(/[ \t]+/g, ' ')
    .trim();
}
/** Preview text: like cleanText, but a glyph the cleaner could not map stays visible as "[U+F03E?]" instead of vanishing. */
export function previewText(s: string): string {
  return cleanText(s.replace(/[\ue000-\uf8ff]/g, (c) => `[U+${c.codePointAt(0)!.toString(16).toUpperCase()}?]`));
}

/** The first lines of pages 1 to n, cleaned exactly as build-slides.ts cleans slide text (finding M1 of review 2). */
export async function previewLines(abs: string, n: number): Promise<{ head: string[]; unknown: string[] }> {
  const head: string[] = [];
  const unknown: string[] = [];
  if (n < 1) return { head, unknown };
  const { stdout } = await run('pdftotext', ['-q', '-f', '1', '-l', String(n), '-layout', '-enc', 'UTF-8', abs, '-'], { maxBuffer: 64 << 20 });
  let runs: Map<number, import('../template/web-app/scripts/slide-text.ts').FontRun[]> | null = null;
  try {
    const { stdout: xml } = await run('pdftohtml', ['-xml', '-i', '-stdout', '-q', '-f', '1', '-l', String(n), '-enc', 'UTF-8', abs], { maxBuffer: 64 << 20 });
    runs = parsePdfXml(xml);
  } catch {
    runs = null; // cleaned without fonts: unknown glyphs stay visible and listed
  }
  const pages = stdout.split('\f');
  for (let i = 0; i < n; i++) {
    const r = cleanSlideText(pages[i] ?? '', runs?.get(i + 1));
    head.push(...r.lines.map(previewText).filter((l) => l.length > 1).slice(0, 8).map((l) => `p${i + 1}: ${l.slice(0, 120)}`));
    for (const u of r.unknown) unknown.push(`p${i + 1} ${u}`);
  }
  return { head, unknown };
}
const md = (s: string) => cleanText(s).replace(/\|/g, '\\|');
const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};
const charsOf = (t: string) => t.replace(/\s/g, '').length;
const mb = (b: number) => `${(b / 1048576).toFixed(1)} MB`;

function writeSafe(file: string, text: string) {
  if (/[\u2013\u2014]/.test(text)) die(`refusing to write an em or en dash into ${file}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
}

async function md5Of(file: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const h = createHash('md5');
    fs.createReadStream(file)
      .on('data', (d) => h.update(d))
      .on('end', () => resolve(h.digest('hex')))
      .on('error', reject);
  });
}

/* ------------------------------------------------------------ records */

export type Role = 'syllabus' | 'slides' | 'notes' | 'textbook' | 'practice' | 'lab' | 'paper' | 'revision' | 'irrelevant' | 'unknown';
export const ROLES: Role[] = ['syllabus', 'slides', 'notes', 'textbook', 'practice', 'lab', 'paper', 'revision', 'irrelevant', 'unknown'];
const ROLE_TITLE: Record<Role, string> = {
  syllabus: 'Syllabus or handout',
  slides: 'Slide decks',
  notes: 'Instructor notes',
  textbook: 'Textbooks, references and articles',
  practice: 'Practice and tutorial sheets',
  lab: 'Lab sheets',
  paper: 'Past papers',
  revision: 'Revision notes and earlier generated material',
  irrelevant: 'Not used',
  unknown: 'Unclassified',
};

interface PdfFacts {
  pages: number;
  width: number; // pt, after rotation
  height: number;
  rot: number;
  aspect: number;
  creator: string;
  producer: string;
  sampled: number[]; // page numbers whose text was read
  chars: number[]; // characters without spaces, per sampled page
  medianChars: number;
  sparse: number; // sampled pages under 40 characters
  allPages: boolean; // every page was read
  head: string[]; // first 8 non-empty lines of pages 1 to 3, cleaned by the font aware slide text cleaner
  unknownGlyphs?: string[]; // glyphs of pages 1 to 3 the cleaner could not map ("p2 U+F03E (none)"): look at the page
  headings: string[]; // numbered heading lines ("3.4.2 Ada ...")
  qLines: number; // lines that start a question ("Question 1", "Q2.", "Problem 3")
  kbPerPage?: number; // with --estimate
}

interface Nums {
  lecture?: [number, number];
  module?: number;
  tutorial?: number;
  year?: number;
}

export interface FileRec {
  rel: string;
  name: string;
  ext: string;
  bytes: number;
  md5?: string;
  kind: 'pdf' | 'office' | 'archive' | 'other';
  pdf?: PdfFacts;
  office?: { count: number; unit: 'slides' | 'pages'; twin?: string };
  entries?: string[];
  nums: Nums;
  role: Role;
  confidence: 'high' | 'medium' | 'low';
  evidence: string[];
  tags: string[];
  dupOf?: string; // byte identical to this kept file
  sameAs?: string; // the same text and the same small picture on EVERY page as this kept file
  maybeSameAs?: string; // same page count and pages 1 to 3, but not proven equal on every page: stays in scope, the user decides
  pair?: string; // notes and deck of the same number
  error?: string;
}

interface Skipped {
  rel: string;
  reason: string;
}

/* ------------------------------------------------------------ walk */

const SKIP_NAMES: Record<string, string> = {
  node_modules: 'installed packages',
  build: 'build output',
  dist: 'build output',
  'web-app': 'a study notes app',
  'web-content': 'study notes content',
  ratings: 'coverage reports of an earlier notes project',
  __pycache__: 'cache',
};

function skipReason(dir: string, name: string): string | null {
  if (name.startsWith('.')) return 'hidden folder';
  if (SKIP_NAMES[name]) return SKIP_NAMES[name];
  let list: string[] = [];
  try {
    list = fs.readdirSync(dir);
  } catch {
    return 'cannot be read';
  }
  if (list.includes('notes.config.ts')) return 'an earlier study notes project (holds notes.config.ts)';
  if (list.includes('web-app') || list.includes('web-content')) return 'an earlier study notes project (holds web-app or web-content)';
  if (list.includes('package.json')) return 'a code project (holds package.json)';
  const fx = path.join(dir, 'fixtures');
  if (fs.existsSync(fx) && fs.statSync(fx).isDirectory() && fs.readdirSync(fx).some((f) => f.endsWith('.config.ts'))) {
    return 'study notes tooling (fixtures with project configs)';
  }
  if (list.includes('specs') && list.includes('reports')) return 'study notes tooling (specs and reports)';
  return null;
}

function walk(root: string): { files: string[]; skipped: Skipped[] } {
  const files: string[] = [];
  const skipped: Skipped[] = [];
  const go = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        const why = skipReason(p, e.name);
        if (why) {
          if (!e.name.startsWith('.')) skipped.push({ rel: path.relative(root, p), reason: why });
          continue;
        }
        go(p);
      } else if (e.isFile() && !e.name.startsWith('.')) files.push(p);
    }
  };
  go(root);
  return { files, skipped };
}

/* ------------------------------------------------------------ facts */

export function parseNums(name: string, dirName = ''): Nums {
  const out: Nums = {};
  const scan = (s: string) => {
    const base = s.replace(/\.[a-z0-9]+$/i, '');
    if (!out.lecture) {
      const m = /(?:^|[^a-z])(?:lec(?:ture)?s?[\s_.-]*|l(?=\d))(\d{1,3})(?:\s*-\s*(\d{1,3})(?!\d))?/i.exec(base);
      if (m) {
        const a = +m[1];
        const b = m[2] ? +m[2] : a;
        if (a > 0 && b >= a && b - a < 12) out.lecture = [a, b];
      }
    }
    if (out.module === undefined) {
      const m = /module[\s_-]*0*(\d{1,2})(?!\d)/i.exec(base) || /(?:^|[^a-z0-9])m0*(\d{1,2})(?=[^a-z0-9]|$)/i.exec(base);
      if (m) out.module = +m[1];
    }
    if (out.tutorial === undefined) {
      const m = /(?:tutorial|tut)[\s_-]*0*(\d{1,2})(?!\d)/i.exec(base);
      if (m) out.tutorial = +m[1];
    }
    if (out.year === undefined) {
      const m = /(?:^|[^0-9])(20\d\d)(?!\d)/.exec(base);
      if (m) out.year = +m[1];
    }
  };
  scan(name);
  // a file whose own name has no number takes the number of its folder ("Lecture 25-26 - .../25-26.02 - ...")
  if (dirName) scan(dirName);
  return out;
}

async function pdfFacts(abs: string): Promise<PdfFacts> {
  const { stdout: info } = await run('pdfinfo', [abs], { maxBuffer: 8 << 20 });
  const pages = +(/^Pages:\s+(\d+)/m.exec(info)?.[1] ?? 0);
  const size = /^Page size:\s+([\d.]+)\s+x\s+([\d.]+)/m.exec(info);
  const rot = +(/^Page rot:\s+(\d+)/m.exec(info)?.[1] ?? 0);
  let w = size ? +size[1] : 0;
  let h = size ? +size[2] : 0;
  if (rot % 180 === 90) [w, h] = [h, w];
  const creator = cleanText(/^Creator:\s+(.*)$/m.exec(info)?.[1] ?? '');
  const producer = cleanText(/^Producer:\s+(.*)$/m.exec(info)?.[1] ?? '');
  // Text: the whole file in one call when it is short; otherwise up to 12
  // sampled pages (first 3, the last, the rest spread evenly), so a 365 MB scan
  // costs a few page reads only.
  let texts: string[] = [];
  let sampled: number[] = [];
  const allPages = pages > 0 && pages <= 250;
  if (allPages) {
    const { stdout } = await run('pdftotext', ['-q', '-enc', 'UTF-8', abs, '-'], { maxBuffer: 256 << 20 });
    texts = stdout.split('\f').slice(0, pages);
    while (texts.length < pages) texts.push('');
    sampled = texts.map((_, i) => i + 1);
  } else if (pages > 0) {
    const set = new Set<number>([1, 2, 3, pages]);
    for (let k = 1; set.size < Math.min(12, pages); k++) set.add(Math.max(1, Math.min(pages, Math.round((k * pages) / 9))));
    sampled = [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
    for (const p of sampled) {
      const { stdout } = await run('pdftotext', ['-q', '-f', String(p), '-l', String(p), '-enc', 'UTF-8', abs, '-'], { maxBuffer: 32 << 20 });
      texts.push(stdout.replace(/\f/g, ''));
    }
  }
  const chars = texts.map(charsOf);
  // pages 1 to 3 are always sampled first, so the preview reads exactly those
  const pv = await previewLines(abs, Math.min(3, pages)).catch(() => ({ head: [] as string[], unknown: [] as string[] }));
  const head = pv.head;
  const headings: string[] = [];
  let qLines = 0;
  for (const t of texts) {
    for (const raw of t.split('\n')) {
      const l = cleanText(raw);
      if (/^\d{1,2}(\.\d{1,2}){1,3}\.?\s+[A-Z][A-Za-z]/.test(l) && l.length < 90) headings.push(l);
      if (/^(q(uestion)?\.?\s*\d{1,2}\b|problem\s*\d{1,2}\b|exercise\s*\d{1,2}\b)/i.test(l)) qLines++;
    }
  }
  return {
    pages,
    width: Math.round(w),
    height: Math.round(h),
    rot,
    aspect: h ? w / h : 0,
    creator,
    producer,
    sampled,
    chars,
    medianChars: median(chars),
    sparse: chars.filter((c) => c < 40).length,
    allPages,
    head,
    ...(pv.unknown.length ? { unknownGlyphs: pv.unknown.slice(0, 12) } : {}),
    headings: [...new Set(headings)].slice(0, 40),
    qLines,
    _text: texts.slice(0, 3).join('\n').toLowerCase(),
    _all: texts.join('\n').toLowerCase().slice(0, 400000),
    // every page's text, normalised, for the duplicate test (only when every page was read)
    _pageSigs: allPages ? texts.map((t) => createHash('md5').update(t.toLowerCase().replace(/[^a-z0-9]/g, '')).digest('hex')) : [],
    _pageWords: allPages ? texts.map((t) => t.toLowerCase().match(/[a-z0-9]+/g)?.join(' ') ?? '') : [],
  } as PdfFacts & { _text: string; _all: string; _pageSigs: string[]; _pageWords: string[] };
}

async function officeFacts(abs: string, ext: string): Promise<{ count: number; unit: 'slides' | 'pages' }> {
  try {
    const { stdout } = await run('unzip', ['-Z1', abs], { maxBuffer: 16 << 20 });
    const names = stdout.split('\n');
    if (ext === '.pptx') return { count: names.filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).length, unit: 'slides' };
    let pages = 0;
    try {
      const { stdout: app } = await run('unzip', ['-p', abs, 'docProps/app.xml'], { maxBuffer: 4 << 20 });
      pages = +(/<Pages>(\d+)<\/Pages>/.exec(app)?.[1] ?? 0);
    } catch {
      /* no app.xml */
    }
    return { count: pages, unit: 'pages' };
  } catch {
    return { count: 0, unit: ext === '.pptx' ? 'slides' : 'pages' };
  }
}

/* ------------------------------------------------------------ classify */

interface Ctx {
  generatedDir: string; // why the folder looks like earlier generated material, or ''
  htmlTwin: boolean; // an .html of the same stem sits beside it
}

const has = (t: string, res: RegExp[]) => res.filter((r) => r.test(t)).length;

export function classifyPdf(rec: FileRec, ctx: Ctx): void {
  const P = rec.pdf! as PdfFacts & { _text: string; _all: string };
  const n = rec.name.toLowerCase();
  const folder = path.basename(path.dirname(rec.rel)).toLowerCase();
  const t3 = P._text;
  const all = P._all;
  const ev: string[] = [];
  const tags: string[] = [];
  const set = (role: Role, confidence: FileRec['confidence'], ...why: string[]) => {
    rec.role = role;
    rec.confidence = confidence;
    rec.evidence = [...why, ...ev];
    rec.tags = tags;
  };
  const landscape = P.aspect >= 1.2;
  const portrait = P.aspect > 0 && P.aspect < 1;
  const shape = `${P.width} x ${P.height}${P.rot ? ` (rot ${P.rot})` : ''}, ${landscape ? 'landscape' : portrait ? 'portrait' : 'square'}`;
  ev.push(shape, `median ${P.medianChars} chars/page`);
  const creator = `${P.creator} ${P.producer}`.toLowerCase();
  const slideTool = /powerpoint|keynote|impress|beamer|google slides/.test(creator);
  const latex = /latex|pdftex|xetex|luatex/.test(creator);
  const word = /\bword\b|writer|libreoffice|google docs/.test(creator);
  if (P.creator) ev.push(`creator ${P.creator.slice(0, 40)}`);
  if (P.pages && P.sparse / P.chars.length >= 0.4 && landscape) tags.push(`picture-heavy (${P.sparse} of ${P.chars.length}${P.allPages ? '' : ' sampled'} pages under 40 characters)`);
  if (ctx.generatedDir) ev.push(`folder ${ctx.generatedDir}`);

  if (!P.pages) return set('unknown', 'low', 'pdfinfo reports no pages');
  if (/template/.test(n)) return set('irrelevant', 'high', 'a template (name)');
  if (ctx.generatedDir && P.pages <= 3 && !/exam|compre|quiz|paper/.test(n)) return set('irrelevant', 'medium', 'a small file inside earlier generated material');

  // irrelevant: reprints and merged decks
  if (/\b\d+\s*(per|up)[\s_-]*page|\bn[\s_-]?up\b/.test(n)) return set('irrelevant', 'high', 'n-up reprint (name)');
  if (landscape && P.pages > 300) return set('irrelevant', 'medium', `merged deck (${P.pages} slide pages)`);
  if (ctx.generatedDir && P.pages > 300) return set('irrelevant', 'medium', `merged or generated document (${P.pages} pages)`);

  // earlier notes and revision material
  const REV = /revision|summary|cheat[\s_-]*sheet|booklet|exam[\s_-]*notes|open[\s_-]*book[\s_-]*prep|crib/;
  const revName = REV.test(n);
  if (ctx.htmlTwin) return set('revision', 'high', 'an earlier notes page (an .html of the same name sits beside it)');
  if (revName) return set('revision', ctx.generatedDir || latex ? 'high' : 'medium', 'revision or summary (name)');

  // syllabus or handout
  const syKw = [/course handout/, /course no\.?\b|course number/, /evaluation scheme|evaluation components?|evaluation component/, /course plan|lecture[\s-]?wise plan|lecture plan/, /text ?books?\b/, /instructor[\s-]*in[\s-]*charge/, /scope and objectives?|course objectives|learning outcomes/, /reference books?/];
  const sy = has(all.slice(0, 20000), syKw);
  const syName = /handout|syllabus|course[\s_-]?plan|course[\s_-]?outline/.test(n) || /^[a-z]{2,4}[\s_-]?[a-z]?\d{3}[\s_-]+20\d\d/.test(n);
  if (P.pages <= 10 && !landscape && (sy >= 4 || (sy >= 2 && (syName || /course handout/.test(t3))))) {
    return set('syllabus', sy >= 4 || syName ? 'high' : 'medium', `${sy} handout words (Course Handout, Course No, Evaluation Scheme, Textbooks)`, ...(syName ? ['name'] : []));
  }

  // past paper
  const paperKw = [/comprehensive exam/, /mid[\s-]?sem(ester)?\b/, /\bquiz\b/, /maximum marks|max\.? marks/, /\bduration\b/, /\[\s*\d+\s*m\s*\]|\(\s*\d+\s*marks?\s*\)|\b\d+\s*marks\b/, /examination/, /closed book|open book/];
  const pk = has(t3, paperKw);
  const paperName = /compre|midsem|mid[\s_-]sem|quiz|pyq|past[\s_-]*paper|question[\s_-]*paper|practice[\s_-]*paper|end[\s_-]?sem|\bexam\b/.test(n);
  if (!landscape && P.pages <= 24 && (pk >= 3 || (pk >= 2 && paperName))) {
    if (/solution|answer|key\b/.test(n) || /solutions?\b|answer key/.test(t3)) tags.push('solutions');
    if (latex) tags.push('typeset with LaTeX: may be made earlier, not by the instructor');
    return set('paper', pk >= 3 && paperName ? 'high' : 'medium', `${pk} exam words (Examination, Maximum Marks, Duration, marks)`, ...(paperName ? ['name'] : []));
  }

  // a file in a folder of earlier revision material (an exam paper there was caught above)
  if (REV.test(folder)) return set('revision', 'medium', `in a folder of revision material (${folder})`);

  // slide shaped decks: practice decks, tutorial decks, lecture decks
  const sheetName = /tutorial|\btut\b|practice|problems?\b|assignment|worksheet|exercise|\bmcq\b/.test(n);
  if (landscape && P.medianChars < 900) {
    if (/problems?\b|practice|exercise|\bmcq\b/.test(n) || /answer key|mcq problems/.test(t3)) {
      tags.push('deck');
      return set('practice', /problems?\b|practice/.test(n) ? 'high' : 'medium', 'slide shaped, but a problem set (name or outline)');
    }
    if (/tutorial|\btut\b/.test(n)) {
      tags.push('tutorial');
      return set('slides', 'low', 'slide shaped deck named Tutorial: teaches or only practises? Look at it');
    }
    if (/\blab\b|lab[\s_-]*\d/.test(n)) {
      tags.push('lab session');
      return set('slides', 'medium', 'slide shaped deck of a lab or practice session');
    }
    const named = !!rec.nums.lecture || rec.nums.module !== undefined || /slides?\b|lec/.test(n);
    if (P.pages >= 8 && (slideTool || named)) return set('slides', 'high', 'slide shaped', ...(slideTool ? ['slide software'] : []), ...(named ? ['lecture name'] : []));
    if (P.pages >= 8) return set('slides', 'medium', 'slide shaped');
    return set('slides', 'low', `slide shaped but only ${P.pages} pages`);
  }

  // textbooks, references, articles
  const scan = rec.bytes / P.pages > 200 * 1024;
  if (P.pages > 150 && !landscape) {
    const bookKw = has(all.slice(0, 200000), [/\bisbn\b/, /publish(er|ed by)|press\b|edition\b/, /\bcontents\b/, /\bchapter\s+\d/]);
    const archiveId = /[a-z]{4,}0000[a-z]{2,}|_\d+$/.test(n.replace(/\.pdf$/, ''));
    if (scan) tags.push('scan');
    return set('textbook', bookKw >= 2 || archiveId || scan ? 'high' : 'medium', `${P.pages} pages`, ...(bookKw ? [`${bookKw} book words (ISBN, publisher, contents, chapter)`] : []), ...(archiveId ? ['archive id name'] : []));
  }
  if (/\barticle\b|\breading\b/.test(n) || (/\babstract\b/.test(t3) && /\bintroduction\b/.test(all) && /\breferences\b/.test(all) && P.pages >= 4 && P.pages <= 60)) {
    tags.push('article');
    return set('textbook', /\barticle\b/.test(n) ? 'high' : 'medium', 'an article or paper (name, or abstract, introduction and references)');
  }

  // instructor notes: a dense portrait document named notes, or with numbered headings (before the question rule: notes carry exercises too)
  const notesName = /\bnotes?\b/.test(n);
  if (!landscape && P.medianChars >= 1000 && P.pages >= 2 && !sheetName && (notesName || P.headings.length >= 3)) {
    if (ctx.generatedDir && latex) return set('revision', 'medium', 'typeset with LaTeX in a folder of earlier generated material');
    return set('notes', notesName ? 'high' : 'medium', 'dense portrait document', ...(notesName ? ['name'] : []), ...(P.headings.length ? [`${P.headings.length} numbered headings`] : []));
  }

  // sheets
  const labKw = [/lab(oratory)?\s*sheet/, /learning objectives?/, /\btask\s*[-:]?\s*\d/, /prerequisites?/, /objective\s*:/, /\bexperiment\b/, /\bsudo\b|\$\s+[a-z]+\s/];
  const lk = has(all.slice(0, 60000), labKw);
  const labName = /lab[\s_-]*(sheet|\d)|\blab\b/.test(n);
  if (sheetName && P.qLines >= 2 && !landscape) {
    if (/tutorial|\btut\b/.test(n)) tags.push('tutorial');
    return set('practice', 'high', `${P.qLines} question lines`, 'name');
  }
  if (!landscape && (lk >= 2 || (labName && lk >= 1))) {
    return set('lab', lk >= 3 || (labName && word) ? 'high' : 'medium', `${lk} lab words (Lab Sheet, Learning Objectives, Task, Prerequisites, Objective)`, ...(labName ? ['name'] : []));
  }
  if (!landscape && (sheetName || P.qLines >= 4)) {
    if (/tutorial|\btut\b/.test(n)) tags.push('tutorial');
    return set('practice', sheetName && P.qLines >= 2 ? 'high' : 'medium', `${P.qLines} question lines`, ...(sheetName ? ['name'] : []));
  }

  if (!landscape && P.medianChars >= 1000 && P.pages >= 2) {
    if (ctx.generatedDir && latex) return set('revision', 'medium', 'typeset with LaTeX in a folder of earlier generated material');
    return set('notes', 'low', 'dense portrait document with no notes name and no numbered headings');
  }
  if (landscape) return set('slides', 'low', 'landscape but dense text');
  return set('unknown', 'low', 'no rule matched');
}

/* ------------------------------------------------------------ inventory */

export interface Inventory {
  version: 1;
  folder: string;
  mode: 'folder' | 'files'; // 'files': only the named files were read (inputs), no sibling was scanned
  inputs: string[]; // the named files, relative to folder (mode 'files')
  made: string;
  files: FileRec[];
  skipped: Skipped[];
  groups: { duplicates: string[][]; sameContent: string[][]; possibleDuplicates: { files: string[]; why: string }[] };
  numbering: {
    unitWord: string;
    numbered: string[];
    unnumbered: string[];
    claimedTwice: { n: number; files: string[] }[];
    missing: number[];
    shared: string[];
  };
  totals: { role: Role; files: number; pages: number; byFolder: Record<string, { files: number; pages: number }> }[];
  decisions: string[];
}

const LOOK_W = 96; // page pictures compared by samePages (finding N3)
const LOOK_H = 72;
const LOOK_STEP = 64; // grey levels
const LOOK_SHARE = 0.01; // of the pixels

/**
 * '' unless every slide of the .pptx that has text (three words or more) has at
 * least 80 percent of its words on one page of the PDF, and at least half the
 * slides have text; then a short description of the proof. Exported for tests.
 */
export async function slidesMatchPdf(pptx: string, pdf: FileRec): Promise<string> {
  const pages = ((pdf.pdf as PdfFacts & { _pageWords?: string[] })?._pageWords || []).map((t) => new Set(t.split(' ')));
  if (!pages.length) return '';
  let names: string[] = [];
  try {
    names = (await run('unzip', ['-Z1', pptx], { maxBuffer: 16 << 20 })).stdout.split('\n').filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  } catch {
    return '';
  }
  let withText = 0;
  for (const n of names) {
    let xml = '';
    try {
      xml = (await run('unzip', ['-p', pptx, n], { maxBuffer: 16 << 20 })).stdout;
    } catch {
      return '';
    }
    const words = [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join(' ').toLowerCase().match(/[a-z0-9]+/g) || [];
    if (words.length < 3) continue;
    withText++;
    const best = Math.max(...pages.map((set) => words.filter((w) => set.has(w)).length / words.length));
    if (best < 0.8) return '';
  }
  return withText && withText * 2 >= names.length ? `same slide count, and the words of each of its ${withText} slides with text are on a page of the PDF` : '';
}

/**
 * A cheap picture of every page (finding N3 of the verification review): one
 * pdftoppm call renders the whole PDF to 96 x 72 greyscale, whatever the page
 * size, so a re-export with a slightly different page size still lines up.
 * null when it could not be rendered.
 */
export async function pageLooks(abs: string, tmp: string): Promise<Buffer[] | null> {
  fs.mkdirSync(tmp, { recursive: true });
  const base = path.join(tmp, createHash('md5').update(abs).digest('hex').slice(0, 12));
  try {
    await run('pdftoppm', ['-gray', '-scale-to-x', String(LOOK_W), '-scale-to-y', String(LOOK_H), abs, base]);
  } catch {
    return null;
  }
  const files = fs
    .readdirSync(tmp)
    .filter((f) => f.startsWith(`${path.basename(base)}-`) && f.endsWith('.pgm'))
    .sort((a, b) => +a.replace(/\D+/g, '') - +b.replace(/\D+/g, ''));
  const out: Buffer[] = [];
  for (const f of files) {
    const buf = fs.readFileSync(path.join(tmp, f));
    // binary PGM: "P5", width, height, maxval, one whitespace byte, then the pixels
    const head = /^P5\s+(\d+)\s+(\d+)\s+(\d+)\s/.exec(buf.subarray(0, 40).toString('latin1'));
    if (!head) return null;
    out.push(buf.subarray(head[0].length));
  }
  return out;
}

/**
 * Whether two page pictures differ: more than LOOK_SHARE of the pixels differ
 * by more than LOOK_STEP grey levels. Anti-aliasing and a small shift stay
 * under it; a figure that was redrawn, moved or recoloured does not.
 */
export function looksDiffer(x: Buffer, y: Buffer): boolean {
  if (x.length !== y.length) return true;
  let n = 0;
  for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > LOOK_STEP) n++;
  return n > x.length * LOOK_SHARE;
}

/**
 * '' when the two PDFs match on every page (the text of every page, and the
 * small picture of every page, finding N3); otherwise the reason they could
 * not be shown equal. Text that matches with a picture that differs gives
 * "same text, figures may differ": a possible duplicate, never set aside.
 * Exported for scripts/intake.check.ts.
 */
export async function samePages(absA: string, a: FileRec, absB: string, b: FileRec): Promise<string> {
  const A = a.pdf as PdfFacts & { _pageSigs?: string[] };
  const B = b.pdf as PdfFacts & { _pageSigs?: string[] };
  if (!A || !B || A.pages !== B.pages) return 'different page counts';
  const sa = A._pageSigs || [];
  const sb = B._pageSigs || [];
  if (sa.length !== A.pages || sb.length !== B.pages) return `over 250 pages, so not every page was read`;
  const diff: number[] = [];
  for (let i = 0; i < A.pages; i++) if (sa[i] !== sb[i]) diff.push(i + 1);
  if (diff.length) return `the text differs on page${diff.length > 1 ? 's' : ''} ${diff.slice(0, 8).join(', ')}${diff.length > 8 ? ' and more' : ''}`;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'intake-same-'));
  try {
    const [la, lb] = await Promise.all([pageLooks(absA, path.join(tmp, 'a')).catch(() => null), pageLooks(absB, path.join(tmp, 'b')).catch(() => null)]);
    if (!la || !lb || la.length !== A.pages || lb.length !== B.pages) return 'same text, figures may differ: the pages could not be rendered to compare their pictures';
    const pics: number[] = [];
    for (let i = 0; i < A.pages; i++) if (looksDiffer(la[i], lb[i])) pics.push(i + 1);
    if (pics.length) return `same text, figures may differ: the picture differs on page${pics.length > 1 ? 's' : ''} ${pics.slice(0, 8).join(', ')}${pics.length > 8 ? ' and more' : ''}`;
    return '';
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

/** What the inventory reads: one folder (walked), or a list of named files (exactly those; their common folder is the root). */
export function resolveInputs(args: string[]): { root: string; mode: 'folder' | 'files'; files?: string[]; slugFrom: string } {
  if (!args.length) die('inventory needs a course folder, or one or more files');
  const abs = args.map((a) => path.resolve(a));
  for (const a of abs) if (!fs.existsSync(a)) die(`no file or folder at ${a}`);
  if (abs.length === 1 && fs.statSync(abs[0]).isDirectory()) return { root: abs[0], mode: 'folder', slugFrom: path.basename(abs[0]) };
  const dirs = abs.filter((a) => fs.statSync(a).isDirectory());
  if (dirs.length) die(`give one folder, or a list of files; ${dirs[0]} is a folder in a list of files`);
  const uniq = [...new Set(abs)];
  let root = path.dirname(uniq[0]);
  for (const f of uniq) while (!(f === root || f.startsWith(root + path.sep))) root = path.dirname(root);
  return { root, mode: 'files', files: uniq.sort(), slugFrom: uniq.length === 1 ? path.basename(uniq[0]).replace(/\.[a-z0-9]+$/i, '') : path.basename(root) };
}

async function inventory(inputArgs: string[], outArg: string | undefined, estimate: boolean) {
  const t0 = Date.now();
  const input = resolveInputs(inputArgs);
  const ROOT = input.root;
  const slug = input.slugFrom.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'course';
  const OUT = path.resolve(outArg || `/tmp/${slug}-intake`);
  const rel = path.relative(OUT, ROOT);
  if (!rel.startsWith('..') && !path.isAbsolute(rel) && rel !== '') die('the out folder must not be inside the course folder');
  if (OUT === ROOT || OUT.startsWith(ROOT + path.sep)) die('the out folder must not be inside the course folder');
  refuseCloud(OUT, 'the out folder');

  const { files, skipped } = input.mode === 'folder' ? walk(ROOT) : { files: input.files!, skipped: [] as Skipped[] };
  const recs: FileRec[] = files.map((abs) => {
    const name = path.basename(abs);
    const ext = path.extname(name).toLowerCase();
    const kind: FileRec['kind'] = ext === '.pdf' ? 'pdf' : ['.pptx', '.docx', '.ppt', '.doc'].includes(ext) ? 'office' : ext === '.zip' ? 'archive' : 'other';
    return {
      rel: path.relative(ROOT, abs),
      name,
      ext,
      bytes: fs.statSync(abs).size,
      kind,
      nums: parseNums(name, path.basename(path.dirname(abs))),
      role: 'unknown',
      confidence: 'low',
      evidence: [],
      tags: [],
    };
  });

  const dirInfo = new Map<string, Ctx['generatedDir']>();
  // A folder (or one of its parents below the course folder) that holds a
  // brief, a LaTeX main file or a build folder is earlier generated material.
  const genReason = (dir: string): string => {
    if (dirInfo.has(dir)) return dirInfo.get(dir)!;
    let list: string[] = [];
    try {
      list = fs.readdirSync(dir);
    } catch {
      /* unreadable */
    }
    const marks = ['BRIEF.md', 'AGENTS.md', 'main.tex', 'manifest.json', 'build'].filter((m) => list.includes(m));
    const here = marks.length && dir !== ROOT ? `${path.relative(ROOT, dir) || '.'} holds ${marks.join(', ')} (earlier generated material)` : '';
    const why = here || (dir !== ROOT && dir.startsWith(ROOT) ? genReason(path.dirname(dir)) : '');
    dirInfo.set(dir, why);
    return why;
  };

  await pool(recs, Math.max(4, Math.min(8, os.cpus().length)), async (r) => {
    const abs = path.join(ROOT, r.rel);
    try {
      if (r.kind !== 'other') r.md5 = await md5Of(abs);
      if (r.kind === 'pdf') {
        r.pdf = await pdfFacts(abs);
        const dir = path.dirname(abs);
        const stem = r.name.replace(/\.pdf$/i, '');
        classifyPdf(r, { generatedDir: genReason(dir), htmlTwin: fs.existsSync(path.join(dir, `${stem}.html`)) });
      } else if (r.kind === 'office') {
        r.office = await officeFacts(abs, r.ext);
      } else if (r.kind === 'archive') {
        const { stdout } = await run('unzip', ['-Z1', abs], { maxBuffer: 16 << 20 });
        r.entries = stdout.split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('__MACOSX') && !s.endsWith('.DS_Store'));
      }
    } catch (e) {
      r.error = cleanText(e instanceof Error ? e.message.split('\n')[0] : String(e)).slice(0, 200);
    }
  });

  // office files: a PDF twin in the same folder has the same stem. A PDF with only the
  // same slide count is a POSSIBLE twin (finding H2 of review 2): the user decides.
  const possibleTwins: string[] = [];
  for (const r of recs.filter((x) => x.kind === 'office')) {
    const dir = path.dirname(r.rel);
    const stem = r.name.replace(/\.[a-z]+$/i, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const pdfs = recs.filter((x) => x.kind === 'pdf' && path.dirname(x.rel) === dir);
    const twin = pdfs.find((x) => x.name.replace(/\.pdf$/i, '').toLowerCase().replace(/[^a-z0-9]/g, '') === stem);
    const maybe = !twin && r.office && r.office.count ? pdfs.find((x) => x.pdf && x.pdf.pages === r.office!.count && x.role === 'slides') : undefined;
    // a same-count PDF is a twin only when the words of every slide are found on a page of it
    const proven = maybe && r.ext === '.pptx' ? await slidesMatchPdf(path.join(ROOT, r.rel), maybe) : '';
    if (r.office) r.office.twin = twin?.rel ?? (proven ? maybe!.rel : undefined);
    r.role = r.ext.startsWith('.ppt') ? 'slides' : /tutorial|practice|sheet|problem/i.test(r.name) ? 'practice' : 'unknown';
    if (twin || proven) {
      r.role = 'irrelevant';
      r.confidence = 'high';
      r.evidence = [twin ? `the PDF ${twin.rel} is its twin (same name); the PDF is used` : `the PDF ${maybe!.rel} is its twin (${proven}); the PDF is used`];
    } else {
      r.confidence = 'low';
      r.tags.push('needs a PDF export');
      r.evidence = [`${r.office?.count || 'unknown'} ${r.office?.unit}; no PDF twin. Needs a PDF export by the user (PowerPoint or Word, File, Export); the skill never converts office files`];
      if (maybe) {
        r.tags.push(`possible twin ${maybe.rel} (same slide count only)`);
        possibleTwins.push(`possible PDF twin, ask the user: ${r.rel} (${r.office!.count} ${r.office!.unit}) and ${maybe.rel} have only the slide count in common (different names); are they the same deck? Until then ${r.name} needs a PDF export`);
      }
    }
  }
  for (const r of recs.filter((x) => x.kind === 'archive')) {
    const code = /code|src|source/i.test(r.name);
    r.role = code ? 'textbook' : /practice|sheet|tutorial|problem|lab/i.test(r.name) ? 'practice' : 'unknown';
    r.confidence = code ? 'medium' : 'low';
    r.tags.push(code ? 'code archive' : 'archive');
    r.evidence = [`zip with ${r.entries?.length ?? 0} entries; never unpacked into the course folder (unpack into /tmp only when an entry is needed)`];
    if (code) r.evidence.unshift('code for the writers (reference, listed per unit)');
  }
  for (const r of recs.filter((x) => x.kind === 'other')) {
    r.role = 'irrelevant';
    r.confidence = 'high';
    r.evidence = [/\.(mp4|mov|mkv|mp3|m4a|wav)$/i.test(r.name) ? 'media' : /\.(png|jpe?g|gif|svg|webp)$/i.test(r.name) ? 'image' : 'not a document'];
  }

  // duplicates: byte identical (same md5); keep the copy in the most structured folder
  const numbered = (r: FileRec) => !!r.nums.lecture || r.nums.module !== undefined || r.nums.tutorial !== undefined;
  const ownNumber = (r: FileRec) => {
    const own = parseNums(r.name);
    return !!own.lecture || own.module !== undefined;
  };
  const firstNum = (r: FileRec) => r.nums.lecture?.[0] ?? r.nums.module ?? 999;
  const rank = (a: FileRec, b: FileRec) =>
    b.rel.split(path.sep).length - a.rel.split(path.sep).length ||
    +ownNumber(b) - +ownNumber(a) ||
    firstNum(a) - firstNum(b) ||
    a.name.length - b.name.length ||
    a.rel.localeCompare(b.rel);
  const duplicates: string[][] = [];
  const byMd5 = new Map<string, FileRec[]>();
  for (const r of recs) if (r.md5 && r.kind !== 'other') byMd5.set(r.md5, [...(byMd5.get(r.md5) || []), r]);
  for (const g of byMd5.values()) {
    if (g.length < 2) continue;
    const sorted = [...g].sort(rank);
    duplicates.push(sorted.map((r) => r.rel));
    for (const r of sorted.slice(1)) r.dupOf = sorted[0].rel;
  }
  // same content, different bytes (finding H2 of review 2): files with the same page
  // count and the same text on pages 1 to 3 are candidates. A candidate is set aside
  // as a copy only when EVERY page matches: the text of every page, and the picture
  // of every page (rendered small and compared, finding N3 of the verification review).
  // Anything less is a possible duplicate: both stay in scope and the user is asked.
  const sameContent: string[][] = [];
  const possibleDuplicates: { files: string[]; why: string }[] = [];
  const byText = new Map<string, FileRec[]>();
  for (const r of recs) {
    if (r.kind !== 'pdf' || r.dupOf || !r.pdf || r.role === 'irrelevant') continue;
    const P = r.pdf as PdfFacts & { _text: string };
    const sig = P._text.replace(/[^a-z0-9]/g, '');
    if (sig.length < 80) continue;
    const key = `${P.pages}:${createHash('md5').update(sig).digest('hex')}`;
    byText.set(key, [...(byText.get(key) || []), r]);
  }
  for (const g of byText.values()) {
    if (g.length < 2) continue;
    const sorted = [...g].sort((a, b) => +ownNumber(b) - +ownNumber(a) || rank(a, b));
    const keep = sorted[0];
    const same = [keep.rel];
    for (const r of sorted.slice(1)) {
      const why = await samePages(path.join(ROOT, keep.rel), keep, path.join(ROOT, r.rel), r);
      if (why === '') {
        r.sameAs = keep.rel;
        same.push(r.rel);
      } else {
        r.maybeSameAs = keep.rel;
        possibleDuplicates.push({ files: [keep.rel, r.rel], why });
      }
    }
    if (same.length > 1) sameContent.push(same);
  }
  const live = (r: FileRec) => !r.dupOf && !r.sameAs;

  // notes and decks of the same number
  for (const nt of recs.filter((r) => live(r) && r.role === 'notes')) {
    const num = nt.nums.module ?? nt.nums.lecture?.[0];
    if (num === undefined) continue;
    const decks = recs.filter((r) => live(r) && r.role === 'slides' && (r.nums.module ?? r.nums.lecture?.[0]) === num && !r.tags.includes('tutorial'));
    const deck = decks.find((d) => path.dirname(d.rel) === path.dirname(nt.rel)) || decks[0];
    if (deck) {
      nt.pair = deck.rel;
      deck.pair = nt.rel;
    }
  }

  // numbering of the lecture decks (slides, not tutorial or lab session decks)
  const lecDecks = recs.filter((r) => live(r) && r.role === 'slides' && r.kind === 'pdf' && !r.tags.includes('tutorial') && !r.tags.includes('lab session'));
  const useLec = lecDecks.filter((r) => r.nums.lecture).length >= lecDecks.filter((r) => r.nums.module !== undefined).length;
  const unitWordOf = (lec: boolean) => (lec ? 'Lecture' : 'Module');
  const unitWord = unitWordOf(useLec);
  const numsOf = (r: FileRec): number[] => {
    if (useLec && r.nums.lecture) return Array.from({ length: r.nums.lecture[1] - r.nums.lecture[0] + 1 }, (_, i) => r.nums.lecture![0] + i);
    if (!useLec && r.nums.module !== undefined) return [r.nums.module];
    return [];
  };
  const claims = new Map<number, string[]>();
  for (const r of lecDecks) for (const k of numsOf(r)) claims.set(k, [...(claims.get(k) || []), r.rel]);
  // a byte identical copy filed under another lecture: that lecture reuses the deck (not missing, not a second claim)
  const shared: string[] = [];
  for (const r of recs.filter((x) => x.dupOf && x.role === 'slides' && x.kind === 'pdf' && !x.tags.includes('tutorial'))) {
    const kept = recs.find((x) => x.rel === r.dupOf);
    for (const k of numsOf(r)) {
      if (!claims.has(k)) {
        shared.push(`${unitWordOf(useLec)} ${k} reuses ${kept ? path.basename(kept.rel) : r.dupOf} (byte identical copy ${path.basename(r.rel)})`);
        claims.set(k, []);
      }
    }
  }
  const claimedTwice = [...claims.entries()].filter(([, f]) => f.length > 1).sort((a, b) => a[0] - b[0]).map(([n, f]) => ({ n, files: f }));
  const allN = [...claims.keys()].sort((a, b) => a - b);
  const missing: number[] = [];
  for (let k = allN[0] ?? 1; allN.length && k <= allN[allN.length - 1]; k++) if (!claims.has(k)) missing.push(k);
  const numbering = {
    unitWord,
    numbered: lecDecks.filter((r) => numsOf(r).length).map((r) => r.rel),
    unnumbered: lecDecks.filter((r) => !numsOf(r).length).map((r) => r.rel),
    claimedTwice,
    missing,
    shared,
  };

  // optional size estimate: two sampled pages of each deck and notes file, encoded as build-slides.ts does
  if (estimate) {
    const tmp = fs.mkdtempSync(path.join(OUT.startsWith('/tmp') ? path.dirname(OUT) : os.tmpdir(), 'intake-est-'));
    const targets = recs.filter((r) => live(r) && r.pdf && (r.role === 'slides' || r.role === 'notes'));
    await pool(targets, 6, async (r) => {
      const P = r.pdf!;
      const width = r.role === 'notes' ? 1000 : P.aspect <= 4 / 3 + 0.01 ? 1200 : 1280;
      const pages = [...new Set([Math.min(2, P.pages), Math.max(1, Math.round(P.pages / 2))])];
      let total = 0;
      for (const p of pages) {
        const base = path.join(tmp, `${createHash('md5').update(r.rel).digest('hex').slice(0, 10)}-${p}`);
        try {
          await run('pdftoppm', ['-png', '-r', '150', '-f', String(p), '-l', String(p), '-scale-to-x', String(width), '-scale-to-y', '-1', '-singlefile', path.join(ROOT, r.rel), base]);
          await Promise.all([
            run('cwebp', ['-quiet', '-lossless', '-z', '9', `${base}.png`, '-o', `${base}.ll.webp`]),
            run('cwebp', ['-quiet', '-q', '75', '-sharp_yuv', '-m', '6', `${base}.png`, '-o', `${base}.ly.webp`]),
          ]);
          total += Math.min(fs.statSync(`${base}.ll.webp`).size, fs.statSync(`${base}.ly.webp`).size);
        } catch {
          /* a page that cannot be rendered is left out of the sample */
        }
      }
      if (total) P.kbPerPage = Math.round(total / pages.length / 1024);
    });
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // totals per role, after duplicates, overall and per top folder
  const totals = ROLES.map((role) => {
    const own = recs.filter((r) => live(r) && r.role === role);
    const byFolder: Record<string, { files: number; pages: number }> = {};
    for (const r of own) {
      const top = r.rel.includes(path.sep) ? r.rel.split(path.sep)[0] : '.';
      const b = (byFolder[top] ||= { files: 0, pages: 0 });
      b.files++;
      b.pages += r.pdf?.pages || 0;
    }
    return { role, files: own.length, pages: own.reduce((s, r) => s + (r.pdf?.pages || 0), 0), byFolder };
  });

  // what the folder cannot settle
  const decisions: string[] = [];
  if (input.mode === 'files') decisions.push(`only the ${recs.length} named file(s) were read; no other file of ${ROOT} was scanned. Ask whether the course has more material (decks, notes, sheets) before planning`);
  const teaching = recs.filter((r) => live(r) && ['slides', 'notes', 'textbook'].includes(r.role));
  if (recs.some((r) => live(r) && r.role === 'syllabus') && !teaching.length) {
    decisions.push('only a syllabus or handout, no teaching material: ask which teaching sources to use for each unit (decks, notes or textbook chapters); a syllabus lists topics, it does not teach them');
  } else if (!recs.some((r) => live(r) && r.role === 'syllabus')) decisions.push('no syllabus or handout found: ask whether to work from the decks in file name order or wait for the handout');
  // a file with a possible twin gets one question (below), not three
  const askedTwin = (x: FileRec) => x.tags.some((t) => t.startsWith('possible twin'));
  for (const r of recs.filter((x) => live(x) && x.confidence === 'low' && x.kind !== 'other' && !askedTwin(x))) {
    decisions.push(`low confidence: ${r.rel} looks like ${r.role} (${r.evidence[0] ?? ''})`);
  }
  for (const r of recs.filter((x) => x.tags.includes('needs a PDF export') && !askedTwin(x))) decisions.push(`needs a PDF export: ${r.rel}`);
  for (const r of recs.filter((x) => live(x) && x.kind === 'pdf' && x.error)) decisions.push(`cannot be read: ${r.rel} (${r.error})`);
  for (const c of claimedTwice) decisions.push(`${unitWord.toLowerCase()} ${c.n} is claimed by ${c.files.length} decks: ${c.files.join('; ')}`);
  if (numbering.unnumbered.length) decisions.push(`${numbering.unnumbered.length} deck(s) with no ${unitWord.toLowerCase()} number (place each after reading its title): ${numbering.unnumbered.join('; ')}`);
  if (missing.length) decisions.push(`no deck for ${unitWord.toLowerCase()} number(s) ${missing.join(', ')}`);
  for (const g of sameContent) decisions.push(`same content on every page, different bytes (keep ${g[0]}): ${g.slice(1).join('; ')}`);
  for (const g of possibleDuplicates) {
    const fig = /^same text, figures may differ: (.*)$/.exec(g.why);
    decisions.push(
      fig
        ? `possible duplicate (same text, figures may differ), ask the user: ${g.files[0]} and ${g.files[1]} have the same text on every page, but ${fig[1]}. Look at those pages; both stay in scope until the user says one is a copy`
        : `possible duplicate, ask the user: ${g.files[0]} and ${g.files[1]} have the same page count and the same text on pages 1 to 3, but ${g.why}. Both stay in scope until the user says one is a copy`,
    );
  }
  for (const r of recs.filter((x) => live(x) && x.pdf?.unknownGlyphs?.length)) decisions.push(`unmapped glyphs in the preview of ${r.rel} (${r.pdf!.unknownGlyphs!.slice(0, 3).join(', ')}): look at those pages before reading their formulas`);
  decisions.push(...possibleTwins);
  const earlier = recs.filter((r) => live(r) && r.role === 'revision');
  if (earlier.length) decisions.push(`earlier notes or revision material (ignore by default): ${earlier.map((r) => r.rel).join('; ')}`);

  const inv: Inventory = {
    version: 1,
    folder: ROOT,
    mode: input.mode,
    inputs: input.mode === 'files' ? input.files!.map((f) => path.relative(ROOT, f)) : [],
    made: new Date().toLocaleDateString('en-CA'),
    files: recs.map((r) => {
      const { _text, _all, _pageSigs, _pageWords, ...pdf } = (r.pdf || {}) as PdfFacts & { _text?: string; _all?: string; _pageSigs?: string[]; _pageWords?: string[] };
      void _text;
      void _all;
      void _pageSigs;
      void _pageWords;
      return r.pdf ? { ...r, pdf: pdf as PdfFacts } : r;
    }),
    skipped,
    groups: { duplicates, sameContent, possibleDuplicates },
    numbering,
    totals,
    decisions,
  };
  fs.mkdirSync(OUT, { recursive: true });
  writeSafe(path.join(OUT, 'inventory.json'), `${JSON.stringify(inv, null, 1)}\n`);
  writeSafe(path.join(OUT, 'INVENTORY.md'), renderInventory(inv));
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`intake inventory: ${recs.length} files (${recs.filter((r) => r.kind === 'pdf').length} PDF), ${skipped.length} folders skipped, ${duplicates.length} duplicate groups, ${sameContent.length} same content groups, ${decisions.length} items need a decision, ${secs} s`);
  for (const t of totals.filter((x) => x.files)) console.log(`  ${t.role}: ${t.files} files, ${t.pages} pages`);
  console.log(`  ${path.join(OUT, 'INVENTORY.md')}\n  ${path.join(OUT, 'inventory.json')}`);
}

function renderInventory(inv: Inventory): string {
  const L: string[] = [];
  const live = inv.files.filter((r) => !r.dupOf && !r.sameAs);
  L.push(`# Inventory of ${md(path.basename(inv.folder))}`);
  L.push('');
  L.push(`Made ${inv.made} by \`intake.ts inventory\` from \`${md(inv.folder)}\`${inv.mode === 'files' ? ` (only the named files: ${md(inv.inputs.join('; '))})` : ''} (read only). Roles are proposals with their evidence; the orchestrator decides (references/COURSE_INTAKE.md, section 1.2). ${inv.files.length} files, ${live.length} after duplicates.`);
  L.push('');
  L.push('## Needs a decision');
  L.push('');
  if (inv.decisions.length) for (const d of inv.decisions) L.push(`- ${md(d)}`);
  else L.push('- nothing: every file was classified with medium or high confidence');
  L.push('');
  L.push('## Totals per role (duplicates left out)');
  L.push('');
  L.push('| Role | Files | Pages | Per top folder |');
  L.push('| :- | -: | -: | :- |');
  for (const t of inv.totals.filter((x) => x.files)) {
    L.push(`| ${t.role} | ${t.files} | ${t.pages} | ${md(Object.entries(t.byFolder).map(([k, v]) => `${k}: ${v.files} files, ${v.pages} pages`).join('; '))} |`);
  }
  L.push('');
  const N = inv.numbering;
  L.push(`## ${N.unitWord} numbering of the lecture decks`);
  L.push('');
  L.push(`- Numbered: ${N.numbered.length}. Unnumbered: ${N.unnumbered.length}${N.unnumbered.length ? ` (${md(N.unnumbered.join('; '))})` : ''}.`);
  L.push(`- Claimed by two or more decks: ${N.claimedTwice.length ? N.claimedTwice.map((c) => `${c.n} (${md(c.files.map((f) => path.basename(f)).join(', '))})`).join('; ') : 'none'}.`);
  L.push(`- Missing numbers: ${N.missing.length ? N.missing.join(', ') : 'none'}.`);
  for (const s of N.shared) L.push(`- ${md(s)}.`);
  L.push('');
  for (const role of ROLES) {
    const rows = live.filter((r) => r.role === role);
    if (!rows.length) continue;
    L.push(`## ${ROLE_TITLE[role]} (${rows.length})`);
    L.push('');
    L.push('| File | Pages | Size pt | Text/page | Est. KB/page | Confidence | Evidence | Notes |');
    L.push('| :- | -: | :- | -: | -: | :- | :- | :- |');
    for (const r of rows) {
      const P = r.pdf;
      const notes = [
        ...r.tags,
        r.pair ? `pairs with ${r.pair}` : '',
        r.office ? `${r.office.count} ${r.office.unit}${r.office.twin ? `, twin ${r.office.twin}` : ''}` : '',
        r.entries ? `entries: ${r.entries.slice(0, 12).join(', ')}${r.entries.length > 12 ? ` and ${r.entries.length - 12} more` : ''}` : '',
        r.nums.lecture ? `lecture ${r.nums.lecture[0]}${r.nums.lecture[1] !== r.nums.lecture[0] ? ` to ${r.nums.lecture[1]}` : ''}` : '',
        r.nums.module !== undefined ? `module ${r.nums.module}` : '',
        r.nums.tutorial !== undefined ? `tutorial ${r.nums.tutorial}` : '',
        r.maybeSameAs ? `possible duplicate of ${r.maybeSameAs}` : '',
        r.error ? `error: ${r.error}` : '',
      ].filter(Boolean);
      L.push(
        `| ${md(r.rel)} | ${P?.pages ?? ''} | ${P ? `${P.width} x ${P.height}${P.rot ? ` rot ${P.rot}` : ''}` : ''} | ${P?.medianChars ?? ''} | ${P?.kbPerPage ?? ''} | ${r.confidence} | ${md(r.evidence.join('; '))} | ${md(notes.join('; '))} |`,
      );
    }
    L.push('');
  }
  if (inv.groups.duplicates.length || inv.groups.sameContent.length) {
    L.push('## Duplicates (the first file of each group is kept)');
    L.push('');
    for (const g of inv.groups.duplicates) L.push(`- byte identical: ${md(g.join(' | '))}`);
    for (const g of inv.groups.sameContent) L.push(`- the same text and the same picture on every page: ${md(g.join(' | '))}`);
    L.push('');
  }
  if (inv.groups.possibleDuplicates.length) {
    L.push('## Possible duplicates (both kept in scope; ask the user)');
    L.push('');
    for (const g of inv.groups.possibleDuplicates) L.push(`- ${md(g.files.join(' | '))}: ${/^same text, figures may differ/.test(g.why) ? `the same text on every page; ${md(g.why)}` : `same page count and pages 1 to 3, but ${md(g.why)}`}`);
    L.push('');
  }
  L.push('## Skipped folders');
  L.push('');
  if (inv.skipped.length) for (const s of inv.skipped) L.push(`- ${md(s.rel)}: ${md(s.reason)}`);
  else L.push('- none');
  L.push('');
  L.push('## First lines (pages 1 to 3) of the decks, notes, handouts and doubtful files');
  L.push('');
  for (const r of live.filter((x) => x.pdf && (['slides', 'notes', 'syllabus', 'practice', 'unknown'].includes(x.role) || x.confidence === 'low'))) {
    L.push(`### ${md(r.rel)}`);
    L.push('');
    L.push(md(r.pdf!.head.slice(0, 10).join(' / ')) || '(no text)');
    if (r.pdf!.unknownGlyphs?.length) L.push(`\nUnmapped glyphs (shown as [U+XXXX?]; look at the page): ${md(r.pdf!.unknownGlyphs.join(', '))}`);
    if (r.pdf!.headings.length) L.push(`\nNumbered headings: ${md(r.pdf!.headings.slice(0, 12).join(' / '))}`);
    L.push('');
  }
  return `${L.join('\n')}\n`;
}

/* ------------------------------------------------------------ plan */

export interface PlanSource {
  id: string;
  file: string;
  md5?: string;
  role: Role;
  pages?: number;
  size?: [number, number];
  cite?: string;
}
export interface PlanUnit {
  id: string;
  n?: number;
  label: string;
  title: string;
  handoutLectures?: string;
  deck: { source: string; pages: [number, number] }[];
  also?: { deck: string; source: string; pages: [number, number]; kind: 'notes' | 'pages'; cover: 'all' | 'none'; show: 'link' | 'cite' | 'panel'; label: string }[];
  reference?: { source: string; pages: [number, number]; cite: string }[];
  practice?: { id: string; source: string; label: string; problems: string[] }[];
  topics?: string[];
  weight?: { hours?: number; marks?: number; slides?: number };
  parts: { file: string; slides: [number, number]; prefix: string; writer?: number; wave?: number }[];
}
export interface CoursePlan {
  version: 1;
  course: { code?: string; title: string; folder: string; unitWord?: string };
  exam?: { target?: string; scope?: string; components?: { name: string; percent: number }[] };
  sources: PlanSource[];
  topics: { id: string; text: string; module?: string; lectures?: string; refs?: string[]; units: string[]; status: 'in' | 'out' | 'open'; reason?: string; derived?: boolean }[];
  units: PlanUnit[];
  pages: { id: string; title: string; html: string; units: string[]; estimateMB?: number; storagePrefix?: string; site?: string }[]; // site: the slug on the study-notes site (default the project id)
  papers?: PlanPaper[];
  ignored?: { file: string; role?: string; reason: string }[];
  precedence?: Precedence;
  writers?: number;
  inventory?: string; // inventory.json the plan was made from (absolute, or relative to the plan file)
  decisions?: { date: string; q: string; a: string }[];
  open?: string[];
}

/** A past paper; with useAsQuestions its selected questions are practice items, each assigned to one unit. */
export interface PlanPaper {
  id?: string; // ledger id, default "PP<n>" (n = its place in papers, from 1)
  source: string;
  label: string; // named in the question text ("Comprehensive 2024")
  useAsQuestions?: boolean;
  questions?: { q: string; unit: string; marks?: number; page?: number; topic?: string }[];
}

/** Which source wins when two disagree; the recommended default is the first. */
export type Precedence = 'slides-unless-notes-fuller' | 'slides' | 'notes' | 'ask';
export const PRECEDENCE_TEXT: Record<Precedence, string> = {
  'slides-unless-notes-fuller': 'the slides win, unless the instructor notes are clearly the fuller source for that point (then the notes win); either way the passage names the other version, and a slip in either is an erratum corrected in place',
  slides: 'the slides always win; the passage names the notes version, and a slip in either is an erratum corrected in place',
  notes: 'the instructor notes always win; the passage names the slide version, and a slip in either is an erratum corrected in place',
  ask: 'the user is asked at each disagreement (recorded in conflicts.json)',
};

export const paperId = (p: PlanPaper, i: number) => p.id || `PP${i + 1}`;

/** The project id and storage prefix new-project.ts gives a page of the plan (one rule for both, finding H5 of review 2). */
export const pageProjectId = (page: { id: string }) => page.id.toLowerCase().replace(/[^a-z0-9-]/g, '');
export const pageStoragePrefix = (page: { id: string; storagePrefix?: string }) =>
  page.storagePrefix || `${pageProjectId(page).replace(/[^a-z0-9]/g, '')}notes`.slice(0, 40);
/** The page's slug on the study-notes site (docs/<slug>/), the argument of site.ts add. */
export const pageSiteSlug = (page: { id: string; site?: string }) => page.site || pageProjectId(page);

/** The subjects already on the study-notes site (docs/subjects.json of the repo this skill lives in), or [] outside a repo. */
export function siteSubjects(): { slug: string; title: string; storagePrefix: string }[] {
  const f = path.resolve(fs.realpathSync(path.dirname(fileURLToPath(import.meta.url))), '..', '..', 'docs', 'subjects.json');
  if (!fs.existsSync(f)) return [];
  try {
    return (JSON.parse(fs.readFileSync(f, 'utf8')).subjects || []) as { slug: string; title: string; storagePrefix: string }[];
  } catch {
    return [];
  }
}

/** The browser QA operator, word for word the same in SKILL.md, references/UI_ACCEPTANCE.md and every generated AGENTS.md (scripts/intake.check.ts compares them). */
export const BROWSER_QA =
  'Browser QA runs in a Codex agent through the Helium extension (`cua`), role `general` or `test`, normal speed (never a fast tier). Model: GPT-6.1 Terra at medium or high effort, unless the user names another Codex model for the task (this user named GPT-6.2 Sol for these projects; ask if unsure). A Claude agent drives Helium (`mcp__helium-browser__*`) only with the user\'s explicit permission. Never T3 preview, shell Chrome, CDP, Playwright or Puppeteer.';

export const MAX_WRITERS = 3;
/** Writers and waves of a page's parts in reading order: explicit values kept, the rest writer 1 to W, wave by wave. */
export function assignWriters<T extends { writer?: number; wave?: number }>(parts: T[], writers: number): (T & { writer: number; wave: number })[] {
  return parts.map((p, i) => ({ ...p, writer: p.writer || (i % writers) + 1, wave: p.wave || Math.floor(i / writers) + 1 }));
}

/** Practice items of the plan for a set of units: sheets merged by id across units, and paper questions. */
export interface PracticeItem {
  sheet: string; // ledger id (T4, PP1)
  label: string;
  source: string; // source id
  q: string;
  unit: string;
  kind: 'sheet' | 'paper';
  marks?: number;
  page?: number;
}
export function practiceItems(plan: CoursePlan, units?: Set<string>): PracticeItem[] {
  const out: PracticeItem[] = [];
  for (const u of plan.units || []) {
    if (units && !units.has(u.id)) continue;
    for (const p of u.practice || []) for (const q of p.problems || []) out.push({ sheet: p.id, label: p.label, source: p.source, q: String(q), unit: u.id, kind: 'sheet' });
  }
  (plan.papers || []).forEach((p, i) => {
    if (!p.useAsQuestions) return;
    for (const x of p.questions || []) {
      if (units && !units.has(x.unit)) continue;
      out.push({ sheet: paperId(p, i), label: p.label, source: p.source, q: String(x.q), unit: x.unit, kind: 'paper', ...(x.marks !== undefined ? { marks: x.marks } : {}), ...(x.page !== undefined ? { page: x.page } : {}) });
    }
  });
  return out;
}

/** Table headers of WRITER_BRIEF_TEMPLATE.md sections 2, 3 and 8, word for word (intake.check.ts compares them). */
export const BRIEF_HEADERS = {
  parts: ['| Part file (and its `.tex`) | Writer | Wave | Unit and slides | Sources you cover | Id prefix | Fixed first chapter id |', '| :- | :- | :- | :- | :- | :- | :- |'],
  sources: ['| Unit | Source | Role | Keys | Extracted text (form feed between pages; page N is slide or page N) |', '| :- | :- | :- | :- | :- |'],
  practice: ['| Unit | Sheet or paper | Problems | Text |', '| :- | :- | :- | :- |'],
};

export const UNIT_ID = /^[A-Z]{1,4}(0|[1-9]\d?)$/;
export const KB_SLIDE = 25;
export const KB_NOTES_PAGE = 73;

/** Estimated HTML size of one page of the plan: (slide images + linked notes page images) x 1.37 + 4 MB. */
export function estimatePage(plan: CoursePlan, pageId: string): { mb: number; slides: number; notesPages: number } {
  const page = plan.pages.find((p) => p.id === pageId);
  if (!page) return { mb: 0, slides: 0, notesPages: 0 };
  let slides = 0;
  let notesPages = 0;
  for (const uid of page.units) {
    const u = plan.units.find((x) => x.id === uid);
    if (!u) continue;
    for (const s of u.deck) slides += s.pages[1] - s.pages[0] + 1;
    for (const a of u.also || []) if (a.show === 'link' || a.show === 'panel') notesPages += a.pages[1] - a.pages[0] + 1;
  }
  const mbv = ((slides * KB_SLIDE + notesPages * KB_NOTES_PAGE) * 1.37) / 1024 + 4;
  return { mb: Math.round(mbv * 10) / 10, slides, notesPages };
}

async function pdfPages(abs: string): Promise<number> {
  const { stdout } = await run('pdfinfo', [abs]);
  return +(/^Pages:\s+(\d+)/m.exec(stdout)?.[1] ?? 0);
}

export async function validatePlan(plan: CoursePlan, opts: { checkFiles: boolean; planDir?: string; inventory?: string; site?: { slug: string; title: string; storagePrefix: string }[] }): Promise<{ errors: string[]; warnings: string[] }> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const raw = JSON.stringify(plan);
  if (/[\u2013\u2014]/.test(raw)) errors.push('the plan holds an em or en dash; replace it with a hyphen or rewrite the text');
  if (plan.version !== 1) errors.push('version must be 1');
  if (!plan.course || !plan.course.title || !plan.course.folder) errors.push('course needs title and folder');
  const src = new Map<string, PlanSource>();
  for (const s of plan.sources || []) {
    if (src.has(s.id)) errors.push(`source id ${s.id} is used twice`);
    src.set(s.id, s);
    if (!ROLES.includes(s.role)) errors.push(`source ${s.id}: unknown role "${s.role}"`);
  }
  if (opts.checkFiles) {
    await pool([...src.values()], 6, async (s) => {
      const abs = path.resolve(plan.course.folder, s.file);
      if (!fs.existsSync(abs)) {
        errors.push(`source ${s.id}: no file at ${abs}`);
        return;
      }
      if (s.md5 && s.md5.length === 32 && (await md5Of(abs)) !== s.md5) errors.push(`source ${s.id}: ${s.file} changed since the plan was made (md5 differs)`);
      if (/\.pdf$/i.test(abs)) {
        const n = await pdfPages(abs).catch(() => 0);
        if (s.pages && n && n !== s.pages) errors.push(`source ${s.id}: the plan says ${s.pages} pages, ${s.file} has ${n}`);
        if (!s.pages) s.pages = n;
      }
    });
  }
  const range = (where: string, sid: string, r: [number, number]) => {
    const s = src.get(sid);
    if (!s) {
      errors.push(`${where}: unknown source ${sid}`);
      return;
    }
    if (!Array.isArray(r) || r.length !== 2 || !(r[0] >= 1) || !(r[1] >= r[0])) errors.push(`${where}: page range ${JSON.stringify(r)} must be [first, last] with 1 <= first <= last`);
    else if (s.pages && r[1] > s.pages) errors.push(`${where}: page range ${r[0]} to ${r[1]} is outside ${s.file} (${s.pages} pages)`);
  };
  const deckIds = new Set<string>();
  const prefixes = new Set<string>();
  const partFiles = new Set<string>();
  const unitIds = new Set<string>();
  const usedSources = new Set<string>();
  const claimed = new Map<string, string>();
  const sheetOf = new Map<string, { source: string; label: string; unit: string }>();
  const W = plan.writers ?? MAX_WRITERS;
  if (plan.writers !== undefined && (!Number.isInteger(plan.writers) || plan.writers < 1 || plan.writers > MAX_WRITERS)) {
    errors.push(`writers must be a whole number from 1 to ${MAX_WRITERS} (at most three writers at a time), got ${JSON.stringify(plan.writers)}`);
  }
  for (const u of plan.units || []) {
    const w = `unit ${u.id}`;
    if (!UNIT_ID.test(u.id)) errors.push(`${w}: id must be 1 to 4 upper case letters and a number 0 to 99`);
    if (unitIds.has(u.id) || deckIds.has(u.id)) errors.push(`${w}: id is used twice`);
    unitIds.add(u.id);
    deckIds.add(u.id);
    if (!u.deck || !u.deck.length) errors.push(`${w}: has no deck`);
    for (const d of u.deck || []) {
      range(`${w} deck`, d.source, d.pages);
      usedSources.add(d.source);
    }
    for (const a of u.also || []) {
      if (!UNIT_ID.test(a.deck)) errors.push(`${w}: also deck id "${a.deck}" must be letters and a number (N3)`);
      if (deckIds.has(a.deck)) errors.push(`${w}: deck id ${a.deck} is used twice`);
      deckIds.add(a.deck);
      range(`${w} also ${a.deck}`, a.source, a.pages);
      usedSources.add(a.source);
      if (!['all', 'none'].includes(a.cover)) errors.push(`${w} also ${a.deck}: cover must be all or none`);
      if (!['link', 'cite', 'panel'].includes(a.show)) errors.push(`${w} also ${a.deck}: show must be link, cite or panel`);
    }
    for (const r of u.reference || []) {
      range(`${w} reference`, r.source, r.pages);
      usedSources.add(r.source);
    }
    for (const p of u.practice || []) {
      if (!src.has(p.source)) errors.push(`${w} practice ${p.id}: unknown source ${p.source}`);
      if (!p.id || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(p.id)) errors.push(`${w} practice "${p.id}": the id must be letters, digits, "_" or "-" (T4)`);
      const prev = sheetOf.get(p.id);
      if (prev && prev.unit === u.id) errors.push(`${w}: practice ${p.id} is listed twice in the unit; list each problem once`);
      else if (prev && (prev.source !== p.source || prev.label !== p.label)) errors.push(`practice id ${p.id} is "${prev.label}" (${prev.source}) in ${prev.unit} and "${p.label}" (${p.source}) in ${u.id}; one id names one sheet`);
      if (!prev) sheetOf.set(p.id, { source: p.source, label: p.label, unit: u.id });
      if (!(p.problems || []).length) warnings.push(`${w} practice ${p.id}: lists no problem`);
      usedSources.add(p.source);
      for (const q of p.problems || []) {
        const key = `${p.source}#${q}`;
        if (claimed.has(key) && claimed.get(key) !== u.id) errors.push(`problem ${q} of ${p.label} is claimed by ${claimed.get(key)} and ${u.id}`);
        claimed.set(key, u.id);
      }
    }
    if (!u.parts || !u.parts.length) errors.push(`${w}: has no part file`);
    const slideCount = (u.deck || []).reduce((s, d) => s + (d.pages ? d.pages[1] - d.pages[0] + 1 : 0), 0);
    for (const p of u.parts || []) {
      if (!/^part\d+$/.test(p.file)) errors.push(`${w}: part file "${p.file}" must be partN`);
      if (partFiles.has(p.file)) errors.push(`${w}: part file ${p.file} is used twice`);
      partFiles.add(p.file);
      if (!/^[a-z][a-z0-9]*-$/.test(p.prefix)) errors.push(`${w}: prefix "${p.prefix}" must be lower case letters and digits ending in "-"`);
      if (prefixes.has(p.prefix)) errors.push(`${w}: prefix ${p.prefix} is used twice`);
      prefixes.add(p.prefix);
      if (!p.slides || p.slides[0] < 1 || p.slides[1] < p.slides[0] || (slideCount && p.slides[1] > slideCount)) {
        errors.push(`${w}: part ${p.file} slides ${JSON.stringify(p.slides)} must lie in 1 to ${slideCount}`);
      }
      if (p.writer !== undefined && (!Number.isInteger(p.writer) || p.writer < 1 || p.writer > W)) {
        errors.push(`${w}: part ${p.file} goes to writer ${JSON.stringify(p.writer)}, who does not exist (the plan has writers 1 to ${W})`);
      }
      if (p.wave !== undefined && (!Number.isInteger(p.wave) || p.wave < 1)) errors.push(`${w}: part ${p.file} wave ${JSON.stringify(p.wave)} must be a whole number from 1`);
    }
    if (!(u.topics || []).length) warnings.push(`${w}: no topic is attached`);
  }
  // past papers: a paper used as questions carries its selected questions, each assigned to a unit (finding H4 of review 2)
  const pageChecks: { where: string; source: PlanSource; q: string; page: number }[] = [];
  (plan.papers || []).forEach((pp, i) => {
    const where = `paper ${paperId(pp, i)} (${pp.label})`;
    const s = src.get(pp.source);
    if (!s) errors.push(`${where}: unknown source ${pp.source}`);
    else if (s.role !== 'paper') warnings.push(`${where}: source ${pp.source} has role ${s.role}, not paper`);
    if (pp.id !== undefined && !/^[A-Za-z][A-Za-z0-9_-]*$/.test(pp.id)) errors.push(`${where}: the id must be letters, digits, "_" or "-"`);
    if (sheetOf.has(paperId(pp, i))) errors.push(`${where}: id ${paperId(pp, i)} is also a practice sheet id`);
    if (!pp.useAsQuestions) return;
    usedSources.add(pp.source);
    const qs = pp.questions || [];
    if (!qs.length) errors.push(`${where}: useAsQuestions is true but no questions are listed; list each question the user approved with q, unit, marks and page, so the selection reaches the writers and the release check`);
    const seen = new Set<string>();
    for (const x of qs) {
      const q = String(x.q ?? '').trim();
      if (!q) errors.push(`${where}: a question has no "q" (its number, for example "2b")`);
      if (seen.has(q)) errors.push(`${where}: question ${q} is listed twice`);
      seen.add(q);
      if (!unitIds.has(x.unit)) errors.push(`${where} question ${q}: unknown unit ${x.unit}`);
      if (x.marks !== undefined && !(typeof x.marks === 'number' && x.marks >= 0)) errors.push(`${where} question ${q}: marks must be a number`);
      if (x.page !== undefined && (!Number.isInteger(x.page) || x.page < 1 || (s?.pages && x.page > s.pages))) errors.push(`${where} question ${q}: page ${x.page} is outside ${s?.file ?? pp.source}`);
      else if (opts.checkFiles && s && q && x.page !== undefined && /\.pdf$/i.test(s.file)) pageChecks.push({ where, source: s, q, page: x.page });
      const key = `${pp.source}#${q}`;
      if (claimed.has(key) && claimed.get(key) !== x.unit) errors.push(`question ${q} of ${pp.label} is claimed by ${claimed.get(key)} and ${x.unit}`);
      claimed.set(key, x.unit);
    }
  });
  // the page a question is on (verification review N4): the writer finds the question's givens
  // on that page by its number, so a page with no line starting with it is worth a look
  const paperText = new Map<string, Promise<string[] | null>>();
  for (const c of pageChecks) {
    const abs = path.resolve(plan.course.folder, c.source.file);
    if (!fs.existsSync(abs)) continue;
    if (!paperText.has(abs)) paperText.set(abs, run('pdftotext', ['-q', '-layout', '-enc', 'UTF-8', abs, '-'], { maxBuffer: 64 << 20 }).then((r) => String(r.stdout).split('\f'), () => null));
    const pages = await paperText.get(abs)!;
    if (!pages || problemText(pages[c.page - 1] ?? '', c.q)) continue;
    const at = pages.findIndex((t) => problemText(t, c.q));
    warnings.push(`${c.where} question ${c.q}: page ${c.page} of ${c.source.file} has no line that starts with question ${c.q}${at !== -1 ? ` (one starts on page ${at + 1})` : ' (nor does any page)'}; check the page, since the writer reads the question's givens there`);
  }
  if (plan.precedence !== undefined && !(plan.precedence in PRECEDENCE_TEXT)) {
    errors.push(`precedence "${plan.precedence}" must be one of ${Object.keys(PRECEDENCE_TEXT).join(', ')}`);
  }
  if (plan.precedence === undefined) warnings.push('precedence is not set: ask the call 2 question "when the slides and the instructor notes disagree, which wins?" (recommended: slides-unless-notes-fuller)');
  for (const t of plan.topics || []) {
    if (t.status === 'in' && (!t.units || !t.units.length)) errors.push(`topic ${t.id} ("${t.text}") is in scope but no unit teaches it: attach a unit or mark it out with a reason`);
    if (t.status === 'out' && !t.reason) errors.push(`topic ${t.id} is out without a reason`);
    for (const u of t.units || []) if (!unitIds.has(u)) errors.push(`topic ${t.id}: unknown unit ${u}`);
    if (t.status === 'open') warnings.push(`topic ${t.id} ("${t.text}") waits for a decision`);
  }
  const inPage = new Map<string, string>();
  // two pages never share an HTML file, a page id or browser state (finding H5 of review 2);
  // compared case blind, since the output folder may be on a case insensitive disk
  const pageKeys = { id: new Map<string, string>(), html: new Map<string, string>(), prefix: new Map<string, string>() };
  const once = (kind: keyof typeof pageKeys, what: string, value: string, page: string) => {
    const k = value.toLowerCase();
    const other = pageKeys[kind].get(k);
    if (other !== undefined) errors.push(`pages ${other} and ${page} have the same ${what} "${value}"${kind === 'html' ? ': one would overwrite the other' : kind === 'prefix' ? ': they would share saved progress' : ''}`);
    else pageKeys[kind].set(k, page);
  };
  for (const p of plan.pages || []) {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(p.id || '')) errors.push(`page "${p.id}": the id must be letters, digits, "_" or "-"`);
    once('id', 'project id', pageProjectId(p), p.id);
    once('html', 'HTML file', p.html, p.id);
    const prefix = pageStoragePrefix(p);
    if (!/^[a-z][a-z0-9]*$/.test(prefix)) errors.push(`page ${p.id}: storage prefix "${prefix}" must be lower case letters and digits, starting with a letter (set storagePrefix)`);
    once('prefix', 'storage prefix', prefix, p.id);
    // every subject on the site shares one origin, so a prefix already used there by another subject would share saved progress
    {
      const slug = pageSiteSlug(p);
      if (p.site !== undefined && !/^[a-z0-9][a-z0-9-]{0,40}$/.test(p.site)) errors.push(`page ${p.id}: site "${p.site}" must be lower case letters, digits and hyphens`);
      const site = opts.site ?? siteSubjects();
      const owner = site.find((x) => x.storagePrefix.toLowerCase() === prefix.toLowerCase() && x.slug !== slug);
      if (owner) errors.push(`page ${p.id}: storage prefix "${prefix}" is already used by site subject "${owner.slug}" (${owner.title}, docs/subjects.json); every subject shares one origin, so set another storagePrefix, or set "site": "${owner.slug}" if this page is a new edition of that subject`);
      const same = site.find((x) => x.slug === slug);
      if (same && same.storagePrefix.toLowerCase() !== prefix.toLowerCase()) warnings.push(`page ${p.id}: site subject "${slug}" (${same.title}) is already on the site with storage prefix "${same.storagePrefix}"; publishing this page replaces it, and readers lose their saved progress (set "site" to another slug if it is a different subject)`);
    }
    if (!/^[A-Za-z0-9._-]+\.html$/.test(p.html)) errors.push(`page ${p.id}: html "${p.html}" must be a plain file name ending in .html`);
    for (const u of p.units) {
      if (!unitIds.has(u)) errors.push(`page ${p.id}: unknown unit ${u}`);
      if (inPage.has(u)) errors.push(`unit ${u} is on two pages (${inPage.get(u)} and ${p.id})`);
      inPage.set(u, p.id);
    }
    const est = estimatePage(plan, p.id);
    if (est.mb > 25) errors.push(`page ${p.id}: estimated ${est.mb} MB, over the 25 MB budget (split the page, or show low weight notes as cite)`);
    if (p.estimateMB && p.estimateMB > 25) errors.push(`page ${p.id}: estimateMB ${p.estimateMB} is over 25`);
  }
  for (const u of unitIds) if (!inPage.has(u)) warnings.push(`unit ${u} is on no page`);
  // writers and waves of each page, as new-project.ts will assign them
  for (const pg of plan.pages || []) {
    const ps = pg.units.flatMap((uid) => (plan.units || []).find((x) => x.id === uid)?.parts || []);
    const slot = new Map<string, string>();
    for (const p of assignWriters(ps, Number.isInteger(W) && W >= 1 ? W : MAX_WRITERS)) {
      const k = `${p.writer}/${p.wave}`;
      if (slot.has(k)) errors.push(`page ${pg.id}: writer ${p.writer} has ${slot.get(k)} and ${p.file} in wave ${p.wave}; a writer takes one part per wave`);
      else slot.set(k, p.file);
    }
  }
  // the inventory the plan names: every file it found is a source or ignored (finding M2 of review 2)
  const invArg = opts.inventory ?? plan.inventory;
  if (!invArg) warnings.push('the plan names no inventory ("inventory": the path of inventory.json): its files cannot be reconciled with the plan');
  else {
    const invFile = path.resolve(opts.planDir ?? process.cwd(), invArg);
    let inv: Inventory | null = null;
    try {
      inv = JSON.parse(fs.readFileSync(invFile, 'utf8')) as Inventory;
    } catch (e) {
      errors.push(`inventory ${invFile} cannot be read: ${e instanceof Error ? e.message.split('\n')[0] : String(e)}`);
    }
    if (inv) {
      const planned = new Set<string>();
      for (const s of src.values()) planned.add(path.resolve(plan.course.folder, s.file));
      for (const g of plan.ignored || []) planned.add(path.resolve(plan.course.folder, g.file));
      const found = new Set<string>();
      for (const f of inv.files || []) {
        const abs = path.resolve(inv.folder, f.rel);
        found.add(abs);
        if (f.dupOf || f.sameAs || f.role === 'irrelevant' || planned.has(abs)) continue;
        errors.push(`file ${f.rel} (${f.role} in the inventory) is neither a source of the plan nor in "ignored"; add it to sources, or to ignored with a reason the user can check`);
      }
      for (const s of src.values()) if (!found.has(path.resolve(plan.course.folder, s.file))) warnings.push(`source ${s.id} (${s.file}) is not in the inventory ${invFile}`);
    }
  }
  for (const s of src.values()) {
    if ((s.role === 'slides' || s.role === 'notes') && !usedSources.has(s.id)) warnings.push(`source ${s.id} (${s.role}, ${s.file}) is used by no unit`);
  }
  return { errors, warnings };
}

export function renderPlan(plan: CoursePlan, inv?: Inventory | null, planSha?: string): string {
  const L: string[] = [];
  const src = new Map(plan.sources.map((s) => [s.id, s]));
  const file = (id: string) => md(src.get(id)?.file ?? id);
  const pr = (r: [number, number]) => (r[0] === r[1] ? `${r[0]}` : `${r[0]} to ${r[1]}`);
  L.push(`# Course plan: ${md(plan.course.code ? `${plan.course.code} ` : '')}${md(plan.course.title)}`);
  L.push('');
  L.push(`Rendered by \`intake.ts plan\` from \`course-plan.json\`${planSha ? ` (plan sha256 \`${planSha}\`)` : ''}; edit the JSON, never this file. Approve it before any writing starts. After any later edit of the JSON (an open topic decided, a question added), run \`intake.ts plan\` again, show this file again, then update each project with \`new-project.ts --plan <this plan> --page <id> --sync <project>\`.`);
  L.push('');
  L.push('## 1. Course, exam and decisions');
  L.push('');
  L.push(`- Folder: \`${md(plan.course.folder)}\``);
  if (plan.exam) L.push(`- Exam target: ${md(plan.exam.target ?? 'not set')}; scope: ${md(plan.exam.scope ?? 'whole course')}${plan.exam.components?.length ? `; components: ${md(plan.exam.components.map((c) => `${c.name} ${c.percent}%`).join(', '))}` : ''}`);
  L.push(`- When the slides and the instructor notes disagree: ${plan.precedence ? `${PRECEDENCE_TEXT[plan.precedence] ?? plan.precedence} (\`${plan.precedence}\`)` : 'NOT SET: ask the user (recommended: the slides win, unless the instructor notes are clearly the fuller source)'}.`);
  L.push(`- Writers at a time: ${plan.writers ?? MAX_WRITERS}${plan.writers ? '' : ' (default)'}; parts run in waves; the Parts column shows the writer and wave each part will get.`);
  for (const d of plan.decisions || []) L.push(`- ${md(d.date)}: ${md(d.q)} ${md(d.a)}`);
  L.push('');
  // the writer and wave each part will get (new-project.ts assigns them per page by the same rule)
  const assigned = new Map<string, { writer: number; wave: number }>();
  for (const pg of plan.pages) {
    const ps = pg.units.flatMap((uid) => plan.units.find((x) => x.id === uid)?.parts || []);
    for (const p of assignWriters(ps, plan.writers ?? MAX_WRITERS)) assigned.set(p.file, { writer: p.writer, wave: p.wave });
  }
  L.push('## 2. Units');
  L.push('');
  L.push('| Unit | Title | Handout lectures | Deck (file, pages) | Instructor notes | Sheets | Weight | Parts (writer, wave) |');
  L.push('| :- | :- | :- | :- | :- | :- | :- | :- |');
  for (const u of plan.units) {
    const deck = u.deck.map((d) => `${file(d.source)} p${pr(d.pages)}`).join(' + ');
    const also = (u.also || []).map((a) => `${a.deck}: ${file(a.source)} p${pr(a.pages)} (${a.cover === 'all' ? 'covered' : 'not covered'}, ${a.show})`).join('; ');
    const sheets = (u.practice || []).map((p) => `${md(p.label)} (${p.problems.length} problems)`).join('; ');
    const w = u.weight ? [u.weight.hours !== undefined ? `hours ${Math.round(u.weight.hours * 100)}%` : '', u.weight.marks !== undefined ? `marks ${Math.round(u.weight.marks * 100)}%` : '', u.weight.slides !== undefined ? `slides ${Math.round(u.weight.slides * 100)}%` : ''].filter(Boolean).join(', ') : '';
    const parts = u.parts.map((p) => `${p.file} s${pr(p.slides)} \`${p.prefix}\` writer ${assigned.get(p.file)?.writer ?? '?'}, wave ${assigned.get(p.file)?.wave ?? '?'}`).join('; ');
    L.push(`| ${u.id} | ${md(u.label)}: ${md(u.title)} | ${md(u.handoutLectures ?? '')} | ${deck} | ${also} | ${sheets} | ${w} | ${parts} |`);
  }
  L.push('');
  L.push('## 3. Topics');
  L.push('');
  const open = plan.topics.filter((t) => t.status === 'open' || (t.status === 'in' && !t.units.length));
  if (open.length) {
    L.push('### Needs your decision');
    L.push('');
    for (const t of open) L.push(`- ${t.id}: ${md(t.text)}${t.module ? ` (${md(t.module)})` : ''}${t.refs?.length ? `, refs ${md(t.refs.join(', '))}` : ''}`);
    L.push('');
  }
  L.push('| Topic | Text | Module | Lectures | Units | Status |');
  L.push('| :- | :- | :- | :- | :- | :- |');
  for (const t of plan.topics) {
    L.push(`| ${t.id} | ${md(t.text)}${t.derived ? ' (derived)' : ''} | ${md(t.module ?? '')} | ${md(t.lectures ?? '')} | ${t.units.join(', ')} | ${t.status === 'out' ? `out: ${md(t.reason ?? '')}` : t.status} |`);
  }
  L.push('');
  L.push('### Practice: every sheet problem and paper question, and the unit that answers it');
  L.push('');
  const items = practiceItems(plan);
  if (!items.length) L.push('- none: no sheet problem or paper question is used as a question');
  else {
    L.push('| Ledger id | Sheet or paper | Problem | Marks | Page | Unit |');
    L.push('| :- | :- | :- | -: | -: | :- |');
    for (const x of items) L.push(`| ${x.sheet} | ${md(x.label)} (${file(x.source)}) | ${md(x.q)} | ${x.marks ?? ''} | ${x.page ?? ''} | ${x.unit} |`);
  }
  const unused = (plan.papers || []).filter((p) => !p.useAsQuestions);
  if (unused.length) L.push('', `Past papers used for weight and question kinds only (no question copied): ${unused.map((p) => `${md(p.label)} (${file(p.source)})`).join('; ')}.`);
  L.push('');
  L.push('## 4. Pages');
  L.push('');
  L.push('| Page | Title | File | Units | Slides | Notes pages shown | Estimate |');
  L.push('| :- | :- | :- | :- | -: | -: | :- |');
  for (const p of plan.pages) {
    const e = estimatePage(plan, p.id);
    L.push(`| ${p.id} | ${md(p.title)} | ${md(p.html)} | ${p.units.join(', ')} | ${e.slides} | ${e.notesPages} | ${e.mb} MB of 25 MB |`);
  }
  L.push('');
  L.push('## 5. Files not used');
  L.push('');
  const groups = new Map<string, string[]>();
  for (const i of plan.ignored || []) groups.set(i.reason, [...(groups.get(i.reason) || []), i.file]);
  if (!groups.size) L.push('- none listed');
  for (const [why, files] of groups) L.push(`- ${md(why)}: ${files.map(md).join('; ')}`);
  if (inv) {
    const aside = (inv.files || []).filter((f) => f.dupOf || f.sameAs || f.role === 'irrelevant');
    if (aside.length) {
      const show = aside.slice(0, 30).map((f) => `${md(f.rel)} (${f.dupOf ? `copy of ${md(f.dupOf)}` : f.sameAs ? `same pages as ${md(f.sameAs)}` : md(f.evidence[0] ?? 'not used')})`);
      L.push(`- set aside by the inventory (${aside.length}): ${show.join('; ')}${aside.length > 30 ? `; and ${aside.length - 30} more (inventory.json)` : ''}`);
    }
  }
  L.push('');
  L.push('## 6. Textbook chapters that will be read');
  L.push('');
  const refs = plan.units.flatMap((u) => (u.reference || []).map((r) => `- ${u.id}: ${md(r.cite)}, ${file(r.source)} pages ${pr(r.pages)}`));
  L.push(...(refs.length ? refs : ['- none']));
  L.push('');
  if (plan.open?.length) {
    L.push('## Open points');
    L.push('');
    for (const o of plan.open) L.push(`- ${md(o)}`);
    L.push('');
  }
  return `${L.join('\n')}\n`;
}

async function planCmd(file: string, outArg?: string, inventoryArg?: string) {
  const abs = path.resolve(file);
  if (!fs.existsSync(abs)) die(`no plan at ${abs}`);
  let plan: CoursePlan;
  try {
    plan = JSON.parse(fs.readFileSync(abs, 'utf8'));
  } catch (e) {
    return die(`${abs} is not valid JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  const invArg = inventoryArg ?? plan.inventory;
  const { errors, warnings } = await validatePlan(plan, { checkFiles: true, planDir: path.dirname(abs), inventory: inventoryArg });
  for (const w of warnings) console.log(`warn  ${w}`);
  for (const e of errors) console.log(`ERROR ${e}`);
  if (errors.length) {
    // finding L2 of review 2: when the only errors are pages over the size budget, the user still
    // sees the plan (call 2 asks how to split): a draft with the budget problems on top
    const budgetOnly = errors.every((e) => /over the 25 MB budget|estimateMB .* is over 25/.test(e));
    if (budgetOnly) {
      const draft = path.resolve(outArg ? outArg.replace(/\.md$/i, '.DRAFT.md') : path.join(path.dirname(abs), 'COURSE_PLAN.DRAFT.md'));
      refuseCloud(draft, 'the plan draft');
      let inv0: Inventory | null = null;
      try {
        if (invArg) inv0 = JSON.parse(fs.readFileSync(path.resolve(path.dirname(abs), invArg), 'utf8')) as Inventory;
      } catch {
        inv0 = null;
      }
      writeSafe(draft, `> DRAFT, not approvable: ${errors.map(md).join('; ')}. Ask the user how to split the page (or which notes to show as cite), then run intake.ts plan again.\n\n${renderPlan(plan, inv0)}`);
      console.log(`intake plan: only page size errors; wrote the draft ${draft} for call 2 (how to split)`);
    }
    console.log(`intake plan: ${errors.length} errors, ${warnings.length} warnings; COURSE_PLAN.md not written`);
    process.exit(1);
  }
  const out = path.resolve(outArg || path.join(path.dirname(abs), 'COURSE_PLAN.md'));
  refuseCloud(out, 'COURSE_PLAN.md (written beside the plan unless --out names a file)');
  let inv: Inventory | null = null;
  if (invArg) inv = JSON.parse(fs.readFileSync(path.resolve(path.dirname(abs), invArg), 'utf8')) as Inventory;
  writeSafe(out, renderPlan(plan, inv, createHash('sha256').update(fs.readFileSync(abs)).digest('hex')));
  for (const p of plan.pages) {
    const e = estimatePage(plan, p.id);
    console.log(`  page ${p.id}: ${p.units.length} units, ${e.slides} slides, ${e.notesPages} notes pages shown, about ${e.mb} MB`);
  }
  console.log(`intake plan: 0 errors, ${warnings.length} warnings; wrote ${out}`);
}

/* ------------------------------------------------------------ main */

if (import.meta.main) {
  const argv = process.argv.slice(2);
  const get = (n: string) => {
    const i = argv.indexOf(n);
    return i !== -1 ? argv[i + 1] : undefined;
  };
  const cmd = argv[0];
  // positional arguments: everything that is not a flag or a flag's value
  const positional: string[] = [];
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === '--out' || argv[i] === '--inventory') i++;
    else if (!argv[i].startsWith('--')) positional.push(argv[i]);
  }
  if (cmd === 'inventory' && positional.length) await inventory(positional, get('--out'), argv.includes('--estimate'));
  else if (cmd === 'plan' && positional.length === 1) await planCmd(positional[0], get('--out'), get('--inventory') ? path.resolve(get('--inventory')!) : undefined);
  else die('usage: intake.ts inventory "<course folder>" | "<file.pdf>" ["<file.pdf>" ...] [--out <dir>] [--estimate] | intake.ts plan <course-plan.json> [--inventory inventory.json] [--out COURSE_PLAN.md]');
}
