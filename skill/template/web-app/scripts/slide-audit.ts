// Slide markers: shared rules, the coverage audit, and the draft mapping.
// Run with plain node (v23.6 or newer strips the types):
//
//   node web-app/scripts/slide-audit.ts             writes ratings/slides/AUDIT.md
//   node web-app/scripts/slide-audit.ts --suggest   writes ratings/slides/SUGGEST.md
//   ... --content /tmp/x                            read a copy of web-content
//
// See ratings/slides-proposal-fable.md sections 3.2 to 3.4. The {slides:...}
// markers in web-content/part*.md are the only source of truth for the
// mapping. Text similarity is used for two things only: the --suggest draft
// (before or while the writers place markers) and the audit's flags and
// candidate passages. Nothing here ever writes to the md files.
//
// check-content.ts imports checkSlides() and loadSlideIndex() from this file
// (rules S1 to S8); the main function below runs only when this file is the
// entry point.
//
// Marker grammar (proposal 3.2): {slides:none} or {slides:KEY(,KEY)*} where KEY
// is <lecture>-<n> for a lecture of the active project config (L6-12, L7-3; no
// zero padding) or a range L7-40..42 (same lecture, ascending). No spaces. On a heading the marker goes at the end of the line,
// before {#id}; otherwise it is a line of its own at top level with a blank
// line before and after. Scope is sticky: a marker applies to every following
// block until the next marker. Every "#" and "##" heading carries one.
//
// Pin markers ({pin:...}, scripts/pin-markers.ts) are invisible here: every
// file is read through withoutPinMarkers (src/lib/parser.ts), which blanks a
// lone marker line and cuts a marker out of a heading, keeping the line
// count, so S1 to S8 see exactly what they saw before pin markers.

import fs from 'node:fs';
import path from 'node:path';
import project, { projectEnv } from './active-project.ts';
import { slideImageKey, takePin, withoutPinMarkers } from '../src/lib/parser.ts';

const ROOT = projectEnv.root;

// Lectures of the active project (scripts/active-project.ts), in reading order.
const LECTURE_IDS = new Set(project.lectures.map((l) => l.id));
const FIRST = project.lectures[0]?.id ?? 'L1';
const LAST = project.lectures[project.lectures.length - 1]?.id ?? FIRST;
// Source documents with page keys (config.sources, shown as 'link'): instructor
// notes pages such as N3-4. Their keys are valid in markers and links; the
// side panel never shows them (references/COURSE_INTAKE.md, section 3.1).
export const SOURCES = (project.sources || []).filter((s) => s.show === 'link');
export const SOURCE_OF = new Map(SOURCES.map((s) => [s.id, s] as const));
const DECK_IDS = new Set([...LECTURE_IDS, ...SOURCE_OF.keys()]);
/** The unit (lecture id) a deck belongs to: itself for a lecture, the source's unit for a source. */
export const unitOfDeck = (deck: string) => SOURCE_OF.get(deck)?.unit ?? deck;

// The part files of the active project that exist in a content folder, in the
// order of config.parts (not the number in the file name).
export function partFiles(content: string): string[] {
  return project.parts.map((p) => `${p.file}.md`).filter((f) => fs.existsSync(path.join(content, f)));
}

// Lecture of a chapter: the lecture of the first key of its "#" heading's
// marker; with {slides:none} or no marker, the part's default lecture.
export function chapterLecture(file: string, h1Marker: Marker | undefined): string {
  const k = h1Marker && h1Marker.ok ? h1Marker.keys[0] : undefined;
  const lec = k ? unitOfDeck(k.split('-')[0]) : '';
  if (LECTURE_IDS.has(lec)) return lec;
  const part = project.parts.find((p) => `${p.file}.md` === file);
  return part && LECTURE_IDS.has(part.lecture) ? part.lecture : FIRST;
}

/* ------------------------------------------------------------ index */

export interface SlideInfo {
  key: string;
  lec: string;
  n: number;
  title: string;
  text: string;
  chars: number;
}
export interface SlideIndex {
  order: string[];
  counts: Record<string, number>;
  slides: Record<string, SlideInfo>;
}
export interface SlideNotes {
  skip: Record<string, string>;
  titles: Record<string, string>;
}

export function loadSlideIndex(content: string): SlideIndex | null {
  const p = path.join(content, 'slides', 'index.json');
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8')) as SlideIndex;
}

// web-content/slides/notes.json (owned by the audit reviewer): slides that are
// intentionally mapped nowhere, and titles for slides whose own text is empty.
export function loadSlideNotes(content: string, problems?: string[]): SlideNotes {
  const p = path.join(content, 'slides', 'notes.json');
  const out: SlideNotes = { skip: {}, titles: {} };
  if (!fs.existsSync(p)) return out;
  try {
    const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (j && typeof j === 'object') {
      if (j.skip && typeof j.skip === 'object') out.skip = j.skip;
      if (j.titles && typeof j.titles === 'object') out.titles = j.titles;
    }
  } catch (e) {
    problems?.push(`web-content/slides/notes.json: not valid JSON (${e instanceof Error ? e.message : String(e)})`);
  }
  return out;
}

export const slideTitle = (s: SlideInfo, notes?: SlideNotes) => notes?.titles[s.key] || s.title || `Slide ${s.n}`;

/* ------------------------------------------------------------ markers */

export const RE_MARKER = /\{slides:([^}]*)\}/g;
const RE_STANDALONE = /^\{slides:([^}]*)\}\s*$/;
const RE_KEY = /^([A-Z]{1,4}(?:0|[1-9]\d?))-([1-9]\d{0,2})(?:\.\.([1-9]\d{0,2}))?$/;
// Heading line: "## Title {slides:...}" or "## Title {slides:...} {#id}".
const RE_HEADING_MARKER = /\s\{slides:([^}]*)\}(\s*\{#[^}]*\})?\s*$/;

export function parseMarkerBody(body: string, keys?: Set<string>): { keys: string[]; errors: string[] } {
  const errors: string[] = [];
  const out: string[] = [];
  if (/\s/.test(body)) errors.push('no spaces inside a marker');
  const b = body.replace(/\s+/g, '');
  if (b === 'none') return { keys: [], errors };
  if (!b) return { keys: [], errors: [...errors, 'empty marker (use {slides:none})'] };
  for (const part of b.split(',')) {
    if (part === 'none') {
      errors.push('"none" cannot be combined with slide keys');
      continue;
    }
    const m = RE_KEY.exec(part);
    if (!m) {
      errors.push(`"${part}" is not a slide key (${FIRST}-12, ${LAST}-3, or a range ${LAST}-14..16; no zero padding)`);
      continue;
    }
    if (!DECK_IDS.has(m[1])) {
      errors.push(`"${part}" names lecture ${m[1]}, which is not in this project (${[...DECK_IDS].join(', ')})`);
      continue;
    }
    const a = +m[2];
    const z = m[3] ? +m[3] : a;
    if (m[3] && z <= a) {
      errors.push(`range "${part}" must ascend`);
      continue;
    }
    for (let n = a; n <= z; n++) {
      const k = `${m[1]}-${n}`;
      if (out.includes(k)) errors.push(`${k} is named twice`);
      else out.push(k);
      if (keys && !keys.has(k)) errors.push(`slide ${k} does not exist in web-content/slides/index.json`);
    }
  }
  return { keys: out, errors };
}

/* ------------------------------------------------------------ segmenter */

// Top level blocks of a part file with their source lines, from the raw text.
// Mirrors the parser's block grammar closely enough for marker placement:
// directives end at their closer, at the next directive opening or at a "#" or
// "##" heading; a list continues across blank lines while the next line is a
// list item or indented.

const RE_HEADING = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const RE_FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const RE_DIR_OPEN = /^\s{0,3}:::+\s*([A-Za-z][\w-]*)\s*(.*)$/;
const RE_DIR_CLOSE = /^\s{0,3}:::+\s*$/;
const RE_LIST = /^(\s*)([-*+]|\d{1,4}[.)])\s+(.*)$/;
const RE_ANCHOR_END = /\s*\{#([^}]*)\}\s*$/;
const ALIASES: Record<string, string> = {
  key: 'keyidea', idea: 'keyidea', warning: 'pitfall', trap: 'pitfall', q: 'question', answer: 'solution',
  sol: 'solution', figure: 'diagram', fig: 'diagram', explanation: 'explain',
  // a graph is a figure: the figure rules (F, S5, FP) read it as a diagram (ratings/graphs/SPEC.md 8.4)
  graph: 'diagram', chart: 'diagram', plot: 'diagram',
};

export type Rule = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8' | 'S9' | 'CP5';
export interface Problem {
  rule: Rule;
  line: number; // 1 based
  msg: string;
}
export interface Marker {
  line: number; // 1 based
  keys: string[];
  ok: boolean;
  onHeading: boolean;
}
export interface MdBlock {
  kind: 'heading' | 'p' | 'list' | 'table' | 'math' | 'code' | 'directive' | 'marker';
  dir?: string; // canonical directive name
  level?: number; // heading level
  title?: string; // heading text without anchor and marker
  start: number; // 1 based, first line
  end: number; // 1 based, last line
  raw: string;
  marker?: Marker; // a marker block, or a heading that carries one
  set?: string[] | null; // resolved sticky set; null before the first marker
  h1: string;
  h2: string;
  h3: string;
}
export interface ScannedFile {
  file: string;
  blocks: MdBlock[];
  markers: Marker[];
  problems: Problem[];
  occurrences: number; // every "{slides:" in the file, valid or not
}

const stripCode = (line: string) => line.replace(/(`+)[\s\S]*?\1/g, '');

export function headingText(raw: string): string {
  return takePin(raw)[0].replace(RE_ANCHOR_END, '').replace(/\s*\{slides:[^}]*\}\s*$/, '').trim();
}

export function scanMarkdown(file: string, text: string, keys?: Set<string>): ScannedFile {
  const lines = withoutPinMarkers(text.replace(/\r\n?/g, '\n')).split('\n');
  const blocks: MdBlock[] = [];
  const markers: Marker[] = [];
  const problems: Problem[] = [];
  const n = lines.length;
  const blank = (i: number) => i < 0 || i >= n || lines[i].trim() === '';
  let h1 = '';
  let h2 = '';
  let h3 = '';
  let occurrences = 0;
  for (const l of lines) occurrences += (stripCode(l).match(/\{slides:/g) || []).length;

  // Any "{slides:" on lines [a, b] is in a forbidden place.
  const forbid = (a: number, b: number, where: string) => {
    for (let k = a; k <= b; k++) {
      if (/\{slides:/.test(stripCode(lines[k]))) {
        const alone = RE_STANDALONE.test(lines[k].trim()) && !where.startsWith('inside a :::') && !where.startsWith('on a :::');
        problems.push({
          rule: 'S1',
          line: k + 1,
          msg: alone
            ? `a marker line needs a blank line before and after it, at the start of the line, outside lists and tables (${where})`
            : `a slide marker is not allowed ${where}; put it at the end of a heading or on its own line between top level blocks`,
        });
      }
    }
  };
  const marker = (body: string, line: number, onHeading: boolean): Marker => {
    const r = parseMarkerBody(body, keys);
    for (const e of r.errors) problems.push({ rule: 'S1', line, msg: `{slides:${body}}: ${e}` });
    const m = { line, keys: r.keys, ok: r.errors.length === 0, onHeading };
    markers.push(m);
    return m;
  };
  const push = (b: Omit<MdBlock, 'h1' | 'h2' | 'h3' | 'raw'>) => {
    blocks.push({ ...b, raw: lines.slice(b.start - 1, b.end).join('\n'), h1, h2, h3 });
  };

  let i = 0;
  while (i < n) {
    const line = lines[i];
    if (line.trim() === '') {
      i++;
      continue;
    }
    // code fence
    const fm = RE_FENCE.exec(line);
    if (fm) {
      const mark = fm[1].slice(0, 3);
      let j = i + 1;
      while (j < n && !lines[j].trim().startsWith(mark)) j++;
      const end = Math.min(j, n - 1);
      forbid(i, end, 'inside a code fence');
      push({ kind: 'code', start: i + 1, end: end + 1 });
      i = end + 1;
      continue;
    }
    // heading
    const hm = RE_HEADING.exec(line);
    if (hm) {
      const level = hm[1].length;
      const title = headingText(hm[2]);
      if (level === 1) [h1, h2, h3] = [title, '', ''];
      else if (level === 2) [h2, h3] = [title, ''];
      else h3 = title;
      let mk: Marker | undefined;
      const count = (stripCode(line).match(/\{slides:/g) || []).length;
      if (count) {
        const mm = RE_HEADING_MARKER.exec(line);
        const anchorAt = line.indexOf('{#');
        if (count > 1) problems.push({ rule: 'S1', line: i + 1, msg: 'a heading carries at most one slide marker' });
        else if (!mm || (anchorAt !== -1 && anchorAt < line.indexOf('{slides:'))) {
          problems.push({
            rule: 'S1',
            line: i + 1,
            msg: `on a heading the marker goes at the end of the line, before {#id}: "## Title {slides:${FIRST}-16} {#id}"`,
          });
        } else mk = marker(mm[1], i + 1, true);
      }
      push({ kind: 'heading', level, title, start: i + 1, end: i + 1, marker: mk });
      i++;
      continue;
    }
    // directive
    const om = RE_DIR_OPEN.exec(line);
    if (om && !RE_DIR_CLOSE.test(line)) {
      const name = ALIASES[om[1].toLowerCase()] || om[1].toLowerCase();
      let j = i + 1;
      let inFence = false;
      let fenceMark = '';
      while (j < n) {
        const l = lines[j];
        if (inFence) {
          if (l.trim().startsWith(fenceMark)) inFence = false;
          j++;
          continue;
        }
        const f2 = RE_FENCE.exec(l);
        if (f2) {
          inFence = true;
          fenceMark = f2[1].slice(0, 3);
          j++;
          continue;
        }
        if (RE_DIR_CLOSE.test(l) || RE_DIR_OPEN.test(l)) break;
        const h = RE_HEADING.exec(l);
        if (h && h[1].length <= 2) break;
        j++;
      }
      const closed = j < n && RE_DIR_CLOSE.test(lines[j]);
      const end = closed ? j : j - 1;
      forbid(i, i, `on a :::${name} opening line`);
      if (end > i) forbid(i + 1, end, `inside a :::${name} body`);
      push({ kind: 'directive', dir: name, start: i + 1, end: end + 1 });
      i = end + 1;
      continue;
    }
    // standalone marker
    const sm = RE_STANDALONE.exec(line);
    if (sm && !/^\s/.test(line) && blank(i - 1) && blank(i + 1)) {
      const mk = marker(sm[1], i + 1, false);
      push({ kind: 'marker', start: i + 1, end: i + 1, marker: mk });
      i++;
      continue;
    }
    // display math
    if (line.trim().startsWith('$$')) {
      let j = i;
      const once = (line.match(/\$\$/g) || []).length;
      if (once < 2) {
        j = i + 1;
        while (j < n && !lines[j].includes('$$')) j++;
      }
      const end = Math.min(j, n - 1);
      forbid(i, end, 'inside display math');
      push({ kind: 'math', start: i + 1, end: end + 1 });
      i = end + 1;
      continue;
    }
    // paragraph, list or table: up to a blank line, a heading, a directive or a fence
    const kind: MdBlock['kind'] = RE_LIST.test(line) ? 'list' : line.trim().startsWith('|') ? 'table' : 'p';
    let j = i + 1;
    for (;;) {
      while (j < n && lines[j].trim() !== '' && !RE_HEADING.test(lines[j]) && !RE_DIR_OPEN.test(lines[j]) && !RE_FENCE.test(lines[j])) {
        j++;
      }
      if (kind !== 'list') break;
      // lists continue across blank lines while the next line is an item or indented
      let k = j;
      while (k < n && lines[k].trim() === '') k++;
      if (k > j && k < n && (RE_LIST.test(lines[k]) || /^\s+\S/.test(lines[k])) && !RE_STANDALONE.test(lines[k])) {
        j = k + 1;
        continue;
      }
      break;
    }
    forbid(i, j - 1, kind === 'list' ? 'inside a list' : kind === 'table' ? 'inside a table' : 'inside a paragraph');
    push({ kind, start: i + 1, end: j });
    i = j;
  }

  // Sticky resolution, S2 (every "#" and "##" carries a marker) and S5 (a
  // figure and its explain, a question and its solution share one set).
  let cur: string[] | null = null;
  for (let k = 0; k < blocks.length; k++) {
    const b = blocks[k];
    if (b.kind === 'heading') {
      if (b.marker) cur = b.marker.keys;
      else if ((b.level ?? 9) <= 2) {
        problems.push({
          rule: 'S2',
          line: b.start,
          msg: `"${'#'.repeat(b.level!)} ${b.title}" has no slide marker (add {slides:KEY} or {slides:none} before {#id})`,
        });
      }
      b.set = cur;
      continue;
    }
    if (b.kind === 'marker') {
      cur = b.marker!.keys;
      const prev = blocks[k - 1];
      const next = blocks[k + 1];
      if (prev && next && prev.kind === 'directive' && next.kind === 'directive') {
        const pair = (a: string, z: string) => prev.dir === a && next.dir === z;
        if (pair('diagram', 'explain') || pair('question', 'solution')) {
          problems.push({
            rule: 'S5',
            line: b.start,
            msg: `a marker between :::${prev.dir} and its :::${next.dir}; put it before the :::${prev.dir} so both share one set`,
          });
        }
      }
      b.set = cur;
      continue;
    }
    b.set = cur;
  }
  return { file, blocks, markers, problems, occurrences };
}

/* ------------------------------------------------------------ rules S1 to S8 */

export interface SlideCheck {
  errors: string[];
  warnings: string[];
  info: string[];
  summary: string;
  keys: Set<string>; // slide keys in the index, for S4 in the link resolver
  enforced: boolean;
}

const MAX_NONE_RUN = 12;
const MAX_PLACES = 3;
const MAX_PLACES_PAGES = 8; // one dense notes page feeds several sections
const deckOfKey = (k: string) => k.split('-')[0];

// S9 (finding 5 of the review, 2026-12-06): every page of every configured
// deck and shown source is in index.json with a nonempty WebP next to it, and
// the counts match the config, so a missing image fails before Vite runs
// instead of shipping an empty panel.
export function assetProblems(content: string, index: SlideIndex): string[] {
  const out: string[] = [];
  const decks = [
    ...project.lectures.map((l) => ({ id: l.id, pages: l.deck.pages, what: 'deck' })),
    ...SOURCES.map((s) => ({ id: s.id, pages: s.pages, what: `source "${s.label}"` })),
  ];
  // the images the page will find, by the page's own rule (src/lib/content.ts): file name = key
  const dir = path.join(content, 'slides');
  const found = new Map<string, string>();
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const k = slideImageKey(f);
    if (k && !found.has(k)) found.set(k, f);
  }
  for (const d of decks) {
    const n = index.counts?.[d.id];
    if (n === undefined) {
      out.push(`slides ${d.id}: the ${d.what} is not in web-content/slides/index.json; run node web-app/scripts/build-slides.ts (S9)`);
      continue;
    }
    if (n !== d.pages) out.push(`slides ${d.id}: index.json holds ${n} pages, the project config says ${d.pages}; run build-slides again (S9)`);
    const noEntry: string[] = [];
    const noFile: string[] = [];
    const renamed: string[] = [];
    for (let k = 1; k <= d.pages; k++) {
      const key = `${d.id}-${k}`;
      const e = index.slides[key] as (SlideInfo & { file?: string }) | undefined;
      if (!e) {
        noEntry.push(key);
        continue;
      }
      if (e.file && slideImageKey(e.file) !== key) renamed.push(`${key} (index.json names ${e.file})`);
      const own = found.get(key);
      const f = path.join(dir, own ?? `${key}.webp`);
      if (!own || fs.statSync(f).size === 0) noFile.push(`${key} (${path.relative(ROOT, f)})`);
    }
    if (renamed.length) out.push(`slides ${d.id}: ${renamed.length} image(s) named other than "<key>.webp", which the page cannot find: ${renamed.join(', ')}; run build-slides again (S9)`);
    if (noEntry.length) out.push(`slides ${d.id}: ${noEntry.length} page(s) missing from index.json: ${noEntry.join(' ')} (S9)`);
    if (noFile.length) out.push(`slides ${d.id}: ${noFile.length} image(s) missing or empty: ${noFile.join(', ')}; run build-slides again (S9)`);
  }
  return out;
}

// Phase switch (explicit): the slide rules are dormant while no "{slides:"
// text exists in any part file, so the current content passes. As soon as any
// marker exists (or with force), they are enforced: S1 and S5 are errors, S2
// and S3 are errors with --strict and warnings without it, S6 to S8 are
// warnings. S4 (links to "#slide:KEY") is checked by check-content.ts in every
// phase, because such a link was already an error before slides existed.
export function checkSlides(content: string, mdText: Record<string, string>, opts: { strict: boolean; force: boolean }): SlideCheck {
  const errors: string[] = [];
  const warnings: string[] = [];
  const info: string[] = [];
  const index = loadSlideIndex(content);
  const keys = new Set(index ? index.order : []);
  const notesProblems: string[] = [];
  const notes = loadSlideNotes(content, notesProblems);
  const files = Object.keys(mdText);
  const scans = files.map((f) => scanMarkdown(f, mdText[f], index ? keys : undefined));
  const occurrences = scans.reduce((s, x) => s + x.occurrences, 0);
  const enforced = occurrences > 0 || opts.force;
  const hard = (m: string) => errors.push(m);
  const soft = (m: string) => (opts.strict ? errors : warnings).push(m);

  for (const p of notesProblems) hard(p);
  for (const [k, why] of Object.entries(notes.skip)) {
    if (index && !keys.has(k)) hard(`web-content/slides/notes.json: skip names unknown slide ${k}`);
    if (typeof why !== 'string' || !why.trim()) hard(`web-content/slides/notes.json: skip ${k} needs a reason`);
  }
  for (const [k, t] of Object.entries(notes.titles)) {
    if (index && !keys.has(k)) hard(`web-content/slides/notes.json: titles names unknown slide ${k}`);
    if (typeof t !== 'string' || !t.trim()) hard(`web-content/slides/notes.json: title for ${k} is empty`);
    else if (/[\u2013\u2014]/.test(t)) hard(`web-content/slides/notes.json: title for ${k} has an em or en dash`);
  }

  // S9 runs whenever an index exists, markers or not
  if (index) for (const p of assetProblems(content, index)) hard(p);

  if (!enforced) {
    const heads = scans.reduce((s, x) => s + x.blocks.filter((b) => b.kind === 'heading' && (b.level ?? 9) <= 2).length, 0);
    const summary = index
      ? `slides dormant (no markers yet; ${keys.size} slides in the index, ${heads} # and ## headings to mark)`
      : 'slides dormant (no markers and no web-content/slides/index.json)';
    return { errors, warnings, info, summary, keys, enforced };
  }
  if (!index) hard('web-content/slides/index.json is missing; run node web-app/scripts/build-slides.ts');

  // S1, S2, S5 per file. A file with no markers at all gets one S2 line.
  for (const s of scans) {
    const where = (l: number) => `web-content/${s.file}:${l}`;
    if (s.occurrences === 0) {
      const heads = s.blocks.filter((b) => b.kind === 'heading' && (b.level ?? 9) <= 2).length;
      soft(`web-content/${s.file}: no slide markers yet; each of its ${heads} # and ## headings needs one (S2)`);
      continue;
    }
    for (const p of s.problems) {
      const msg = `${where(p.line)}: ${p.msg} (${p.rule})`;
      if (p.rule === 'S2') soft(msg);
      else hard(msg);
    }
    // CP5: a marker that names a deck and a source lists the unit deck's keys
    // first (the chapter's lecture and the side panel read the first key), and
    // every source key belongs to a source of that unit
    for (const m of s.markers) {
      if (!m.ok) continue;
      const lec = m.keys.filter((k) => LECTURE_IDS.has(deckOfKey(k)));
      const src = m.keys.filter((k) => SOURCE_OF.has(deckOfKey(k)));
      if (!lec.length || !src.length) continue;
      if (SOURCE_OF.has(deckOfKey(m.keys[0]))) hard(`${where(m.line)}: the marker lists ${m.keys[0]} first; the unit deck's slides come first, then the notes pages (CP5)`);
      const unit = deckOfKey(lec[0]);
      const foreign = src.filter((k) => SOURCE_OF.get(deckOfKey(k))!.unit !== unit);
      if (foreign.length) hard(`${where(m.line)}: ${foreign.join(', ')} belong to another unit than ${unit} (CP5)`);
    }
  }

  // Places per slide (S3, S8).
  const places = new Map<string, string[]>();
  for (const s of scans) {
    for (const m of s.markers) {
      if (!m.ok) continue;
      for (const k of m.keys) {
        if (!places.has(k)) places.set(k, []);
        places.get(k)!.push(`${s.file}:${m.line}`);
      }
    }
  }
  if (index) {
    // A lecture is checked once a part file whose default lecture it is
    // exists (P4 in check-content.ts reports the missing part files).
    const covered = new Set(project.parts.filter((p) => files.includes(`${p.file}.md`)).map((p) => p.lecture));
    for (const k of places.keys()) covered.add(unitOfDeck(k.split('-')[0]));
    // a source with cover 'all' is checked once a part of its unit exists; cover 'none' never
    const noDuty = new Set((project.sources || []).filter((x) => x.cover !== 'all' || x.show !== 'link').map((x) => x.id));
    for (const sx of SOURCES) if (covered.has(sx.unit)) covered.add(sx.id);
    for (const lec of Object.keys(index.counts)) {
      if (noDuty.has(lec)) continue;
      if (!covered.has(lec)) {
        info.push(`slides ${lec}: no part file for this lecture yet, coverage (S3) not checked`);
        continue;
      }
      const missing = index.order.filter((k) => index.slides[k].lec === lec && !places.has(k) && !(k in notes.skip));
      if (missing.length) {
        soft(`slides ${lec}: ${missing.length} slide(s) mapped nowhere and not in notes.json skip: ${missing.join(' ')} (S3)`);
      }
    }
    for (const k of Object.keys(notes.skip)) {
      if (places.has(k)) hard(`slide ${k} is both mapped (${places.get(k)!.join(', ')}) and in notes.json skip (S3)`);
    }
  }
  for (const [k, at] of places) {
    const max = SOURCE_OF.has(deckOfKey(k)) ? MAX_PLACES_PAGES : MAX_PLACES;
    if (at.length > max) warnings.push(`slide ${k} is mapped in ${at.length} places: ${at.join(', ')} (S8)`);
  }

  // S6 and S7 over content blocks (headings and markers excluded).
  for (const s of scans) {
    if (s.occurrences === 0) continue;
    const content = s.blocks.filter((b) => b.kind !== 'heading' && b.kind !== 'marker');
    const bySection = new Map<string, MdBlock[]>();
    for (const b of content) {
      if (!b.h2) continue;
      const key = `${b.h1}\u0000${b.h2}`;
      if (!bySection.has(key)) bySection.set(key, []);
      bySection.get(key)!.push(b);
    }
    for (const bl of bySection.values()) {
      if (bl.length && bl.every((b) => b.set && b.set.length === 0)) {
        warnings.push(`web-content/${s.file}:${bl[0].start}: section "${bl[0].h2}" is notes only (every block is {slides:none}) (S6)`);
      }
    }
    let run: MdBlock[] = [];
    const flush = () => {
      if (run.length > MAX_NONE_RUN) {
        warnings.push(
          `web-content/${s.file}:${run[0].start}: ${run.length} blocks in a row are {slides:none} (lines ${run[0].start} to ${run[run.length - 1].end}) (S7)`,
        );
      }
      run = [];
    };
    for (const b of content) {
      if (b.set && b.set.length === 0) run.push(b);
      else flush();
    }
    flush();

    // Order summary: the sequence of primary slides in reading order.
    const seq: string[] = [];
    for (const m of s.markers) {
      if (!m.ok) continue;
      const p = m.keys[0] ?? 'none';
      if (seq[seq.length - 1] !== p) seq.push(p);
    }
    info.push(`slide order ${s.file}: ${seq.join(' ')}`);
  }

  const mapped = index ? index.order.filter((k) => places.has(k)).length : places.size;
  const markerCount = scans.reduce((s, x) => s + x.markers.length, 0);
  const summary =
    `slides ${markerCount} markers in ${scans.filter((s) => s.occurrences).length}/${scans.length} files, ` +
    `${mapped}/${keys.size} slides mapped, ${Object.keys(notes.skip).length} skipped`;
  return { errors, warnings, info, summary, keys, enforced };
}

/* ------------------------------------------------------------ similarity */

const STOP = new Set(
  ('a an the of to in on for and or is are be by with as at it its this that these those from into which when than then can ' +
    'will not no if each per page pages slide slides cont e g i we us our you your they their there here so such also only ' +
    'one two all any both more most less used use using has have had was were been being do does did how what why where who')
    .split(' '),
);
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const stem = (w: string) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
export const words = (s: string) =>
  norm(s)
    .split(' ')
    .filter((w) => w && w.length > 1 && !STOP.has(w))
    .map(stem);
function toks(s: string): string[] {
  const w = norm(s)
    .split(' ')
    .filter((x) => x && !STOP.has(x) && !/^\d$/.test(x))
    .map(stem);
  const out = [...w];
  for (let i = 0; i + 1 < w.length; i++) out.push(w[i] + '_' + w[i + 1]);
  return out;
}

// Plain text of a block for matching: drop directive syntax, anchors, link
// targets, references and TeX commands; keep words and numbers.
export function plainOf(raw: string): string {
  return raw
    .replace(/^\s{0,3}:::+\s*[A-Za-z][\w-]*/gm, ' ')
    .replace(/^\s{0,3}:::+\s*$/gm, ' ')
    .replace(/\{slides:[^}]*\}/g, ' ')
    .replace(/\{#[^}]*\}/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/\{\{[^}]*\}\}/g, ' ')
    .replace(/\\(text|mathrm|textbf|operatorname)\{([^}]*)\}/g, ' $2 ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[`*_$#|{}[\]\\^]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

type Vec = Map<string, number>;
const cos = (a: Vec, b: Vec) => {
  let s = 0;
  for (const [t, w] of a) {
    const x = b.get(t);
    if (x) s += w * x;
  }
  return s;
};

export interface Unit {
  file: string;
  block: MdBlock;
  lec: string;
  text: string;
  forced: string | null; // reason the unit is notes only, or null
  weak: boolean; // display math or a very short block: follows its neighbours in the draft
}

export interface Model {
  index: SlideIndex;
  notes: SlideNotes;
  scans: ScannedFile[];
  units: Unit[];
  slideKeys: string[];
  S: number[][]; // units x slides, -1 for another lecture
}


export function buildModel(content: string): Model {
  const index = loadSlideIndex(content);
  if (!index) throw new Error('web-content/slides/index.json is missing; run node web-app/scripts/build-slides.ts first');
  const notes = loadSlideNotes(content);
  const files = partFiles(content);
  const keys = new Set(index.order);
  const scans = files.map((f) => scanMarkdown(f, fs.readFileSync(path.join(content, f), 'utf8'), keys));
  const units: Unit[] = [];
  for (const s of scans) {
    let lec = chapterLecture(s.file, undefined);
    for (const b of s.blocks) {
      if (b.kind === 'heading' && b.level === 1) lec = chapterLecture(s.file, b.marker);
      if (b.kind === 'heading' || b.kind === 'marker') continue;
      const text = plainOf(b.raw);
      if (!text) continue;
      let forced: string | null = null;
      if (/^quick revision/i.test(b.h2)) forced = 'revision section';
      else if (b.dir === 'recap' || b.dir === 'terms' || b.dir === 'related' || b.dir === 'overview') forced = `:::${b.dir}`;
      const weak = b.kind === 'math' || text.split(' ').length < 8;
      units.push({ file: s.file, block: b, lec, text, forced, weak });
    }
  }
  const slideKeys = index.order;
  const slides = slideKeys.map((k) => index.slides[k]);
  // Similarity uses real titles only: the "Slide 52" fallback would match numbers.
  const titleOf = (s: SlideInfo) => notes.titles[s.key] || s.title;
  const docs = [
    ...slides.map((s) => toks(`${titleOf(s)} ${titleOf(s)} ${s.text}`)),
    ...units.map((u) => toks(`${u.text} ${u.block.h3 || u.block.h2}`)),
  ];
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) || 0) + 1);
  const N = docs.length;
  const vec = (d: string[]): Vec => {
    const tf = new Map<string, number>();
    for (const t of d) tf.set(t, (tf.get(t) || 0) + 1);
    const v: Vec = new Map();
    let nn = 0;
    for (const [t, c] of tf) {
      const f = df.get(t);
      if (!f) continue;
      const w = (1 + Math.log(c)) * Math.log(N / f);
      v.set(t, w);
      nn += w * w;
    }
    nn = Math.sqrt(nn) || 1;
    for (const [t, w] of v) v.set(t, w / nn);
    return v;
  };
  const SV = slides.map((_, k) => vec(docs[k]));
  const UV = units.map((_, k) => vec(docs[slides.length + k]));
  const HV = units.map((u) => vec(toks(`${u.block.h3} ${u.block.h2}`)));
  const TV = slides.map((s) => vec(toks(titleOf(s))));
  const S = units.map((u, i) => {
    // An explicit "Slide 17" in the prose is a strong hint for that slide.
    const cited = new Set([...u.block.raw.matchAll(/\b[Ss]lides? (\d{1,2})\b/g)].map((m) => `${u.lec}-${+m[1]}`));
    return slides.map((s, j) => {
      if (unitOfDeck(s.lec) !== u.lec) return -1;
      const v = 0.75 * cos(UV[i], SV[j]) + 0.25 * cos(HV[i], TV[j]);
      return cited.has(s.key) ? v + 0.5 : v;
    });
  });
  return { index, notes, scans, units, slideKeys, S };
}

// Viterbi over all units in reading order with a "none" state: staying is
// cheap, stepping forward 1 to 3 slides is cheap, backward or far jumps cost
// more. Forced units (revision sections, recaps, terms) are always none.
// Prototype: /tmp/slides-opus/proto/map.mjs (78 percent exact, 95 percent
// within two slides on a 58 block sample).
const TH = 0.08;
const NONE_STAY = 0.25; // staying notes only; tuned on this content (0.15 left none runs too short, 0.35 too long)
export function decode(m: Model): number[] {
  const M = m.slideKeys.length;
  const NONE = M;
  const nums = m.slideKeys.map((k) => m.index.slides[k].n);
  const lecs = m.slideKeys.map((k) => m.index.slides[k].lec);
  const emit = (i: number, j: number) => {
    const u = m.units[i];
    if (u.forced) return j === NONE ? 0 : -Infinity;
    if (u.weak) return j === NONE || m.S[i][j] >= 0 ? 0 : -Infinity;
    if (j === NONE) return Math.log(TH + 0.02);
    const v = m.S[i][j];
    return v < 0 ? -Infinity : Math.log(Math.max(v, 1e-4));
  };
  const trans = (a: number, b: number) => {
    if (a === NONE && b === NONE) return Math.log(NONE_STAY);
    if (a === NONE || b === NONE) return Math.log(0.15);
    if (a === b) return Math.log(0.45);
    if (lecs[a] !== lecs[b]) return Math.log(0.02);
    const d = nums[b] - nums[a];
    if (d >= 1 && d <= 3) return Math.log(0.35 / d);
    if (d > 3 && d <= 8) return Math.log(0.02);
    return Math.log(0.004);
  };
  const T = m.units.length;
  if (!T) return [];
  let prev = Array.from({ length: M + 1 }, (_, j) => emit(0, j));
  const back: Int16Array[] = [];
  for (let i = 1; i < T; i++) {
    const cur = new Array<number>(M + 1).fill(-Infinity);
    const bp = new Int16Array(M + 1);
    for (let j = 0; j <= M; j++) {
      const e = emit(i, j);
      if (e === -Infinity) continue;
      for (let k = 0; k <= M; k++) {
        if (prev[k] === -Infinity) continue;
        const v = prev[k] + trans(k, j) + e;
        if (v > cur[j]) {
          cur[j] = v;
          bp[j] = k;
        }
      }
    }
    back.push(bp);
    prev = cur;
  }
  let j = prev.indexOf(Math.max(...prev));
  const out = new Array<number>(T);
  for (let i = T - 1; i >= 0; i--) {
    out[i] = j;
    if (i > 0) j = back[i - 1][j];
  }
  return out;
}

/* ------------------------------------------------------------ output helpers */

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 3).replace(/\s+\S*$/, '') + '...' : s);
const today = () => new Date().toISOString().slice(0, 10);
// Finding L1 of review 2: a link must open something that exists. The half size PNG
// when build-slides ran with --previews, else the slide's own WebP in the content folder.
let IMG_CONTENT = projectEnv.content;
const AUDIT_DIR = path.join(projectEnv.ratings, 'slides');
export function previewRel(k: string, auditDir = AUDIT_DIR, content = IMG_CONTENT): string {
  if (fs.existsSync(path.join(auditDir, 'preview', `${k}.png`))) return `preview/${k}.png`;
  return path.relative(auditDir, path.join(content, 'slides', `${k}.webp`)).split(path.sep).join('/');
}

function runnerUp(m: Model, i: number, j: number): string {
  let bj = -1;
  let bv = -1;
  m.S[i].forEach((v, k) => {
    if (k !== j && v > bv) {
      bv = v;
      bj = k;
    }
  });
  return bj >= 0 && bv > 0 ? `${m.slideKeys[bj]} ${bv.toFixed(2)}` : '';
}

function confidence(m: Model, all: number[], j: number): { label: string; score: number; margin: number } {
  const strong = all.filter((i) => !m.units[i].weak);
  const idx = strong.length ? strong : all;
  const sc = idx.map((i) => m.S[i][j]);
  const best = idx.map((i) => Math.max(...m.S[i].filter((_, k) => k !== j)));
  const score = sc.reduce((a, b) => a + b, 0) / sc.length;
  const margin = score - best.reduce((a, b) => a + b, 0) / best.length;
  const label = score >= 0.3 && margin >= 0.05 ? 'high' : score >= 0.18 && margin >= -0.02 ? 'medium' : 'low';
  return { label, score, margin };
}

const f2 = (x: number) => (Math.abs(x) < 0.005 ? '0.00' : x.toFixed(2));

const fmtSet = (keys: string[] | null | undefined) =>
  keys === null || keys === undefined ? '' : keys.length ? `{slides:${keys.join(',')}}` : '{slides:none}';

/* ------------------------------------------------------------ --suggest */

function writeSuggest(m: Model, out: string) {
  const path_ = m.units.length ? decode(m) : [];
  const NONE = m.slideKeys.length;
  const L: string[] = [];
  const anyMarkers = m.scans.some((s) => s.markers.length);
  L.push('# Slide marker suggestions (generated draft)');
  L.push('');
  L.push(
    `Generated ${today()} by \`node web-app/scripts/slide-audit.ts --suggest\` from \`web-content/part*.md\` and ` +
      '`web-content/slides/index.json`. This is a draft, not the mapping: the markers you write in the md files are ' +
      'the only source of truth, and this file is overwritten on every run.',
  );
  L.push('');
  L.push('How to use it (Neon writers, one md file each):');
  L.push('');
  L.push('1. Find your file below. Each "##" section starts with the heading marker to add, then one row per place where the suggested slide changes inside the section.');
  const ex = m.slideKeys[Math.min(13, m.slideKeys.length - 1)] ?? `${FIRST}-1`;
  L.push('2. Open the slide image (`' + previewRel(ex) + '`, relative to this file) next to the passage and confirm, fix or drop the suggestion. Treat `low` as a guess; `medium` is usually right or one slide off; `high` is rarely wrong.');
  L.push('3. Write the marker yourself: on a heading at the end of the line, before `{#id}`; otherwise on its own line, with a blank line before and after, directly above the block named in "Insert above line". Never between a `:::diagram` and its `:::explain` or a `:::question` and its `:::solution`, never inside a list, table or directive body.');
  L.push('4. Merge neighbours where the lecture really shows two slides for one passage (`{slides:' + FIRST + '-14..15}` or `{slides:' + FIRST + '-14,' + FIRST + '-15}`), and use `{slides:none}` for passages the lecture does not cover.');
  L.push('5. Place every slide in "Slides the draft never chose" by eye: these are mostly picture or trace slides that text matching cannot see.');
  L.push('6. Run `node web-app/scripts/check-content.ts --strict` until the slide rules S1 to S5 are clean, then rerun this script: the "Current" column shows what you wrote, and disagreements are worth a second look.');
  L.push('');
  L.push('Columns: Score is the text similarity of the passage to the suggested slide (0 to 1, plus 0.5 when the prose cites the slide number); Margin is how far it beats the best other slide; Runner-up is the best other slide of the first block.');
  L.push('');
  if (anyMarkers) L.push('Markers already present: the "Current" column shows the set that applies at that line now.');
  L.push('');

  const chosen = new Set<number>();
  for (const j of path_) if (j !== NONE) chosen.add(j);
  // Proposal 3.2 rule 6: a title slide maps to the chapter heading it opens.
  // The first "#" heading of each lecture gets slide 1 by rule.
  const titleRule = new Map<MdBlock, number>();
  {
    const seen = new Set<string>();
    for (const s of m.scans) {
      for (const b of s.blocks) {
        if (b.kind !== 'heading' || b.level !== 1) continue;
        const lec = chapterLecture(s.file, b.marker);
        if (seen.has(lec)) continue;
        seen.add(lec);
        const j = m.slideKeys.indexOf(`${lec}-1`);
        if (j >= 0) {
          titleRule.set(b, j);
          chosen.add(j);
        }
      }
    }
  }
  const firstAt = new Map<number, string>();
  path_.forEach((j, i) => {
    if (j !== NONE && !firstAt.has(j)) firstAt.set(j, `${m.units[i].file}:${m.units[i].block.start}`);
  });
  for (const s of m.scans) for (const [b, j] of titleRule) if (s.blocks.includes(b)) firstAt.set(j, `${s.file}:${b.start}`);

  for (const s of m.scans) {
    L.push(`## ${s.file}`);
    L.push('');
    const uIdx = m.units.map((u, i) => (u.file === s.file ? i : -1)).filter((i) => i >= 0);
    const unitAt = new Map<MdBlock, number>();
    for (const i of uIdx) unitAt.set(m.units[i].block, i);

    // Sections: a "#" or "##" heading and the units up to the next one.
    type Sec = { head: MdBlock | null; units: number[] };
    const secs: Sec[] = [{ head: null, units: [] }];
    for (const b of s.blocks) {
      if (b.kind === 'heading' && (b.level ?? 9) <= 2) secs.push({ head: b, units: [] });
      else if (unitAt.has(b)) secs[secs.length - 1].units.push(unitAt.get(b)!);
    }
    for (const sec of secs) {
      if (!sec.head && !sec.units.length) continue;
      // runs of equal state
      const runs: { j: number; idx: number[] }[] = [];
      for (const i of sec.units) {
        const j = path_[i];
        const last = runs[runs.length - 1];
        if (last && last.j === j) last.idx.push(i);
        else runs.push({ j, idx: [i] });
      }
      const keyOf = (j: number) => (j === NONE ? 'none' : m.slideKeys[j]);
      const describe = (r: { j: number; idx: number[] }) => {
        if (r.j === NONE) {
          const forced = m.units[r.idx[0]].forced;
          return { set: '{slides:none}', conf: forced ? `none (${forced})` : 'none (no slide scores well)', score: '', margin: '' };
        }
        const c = confidence(m, r.idx, r.j);
        return { set: `{slides:${keyOf(r.j)}}`, conf: c.label, score: f2(c.score), margin: f2(c.margin) };
      };
      const ruleJ = sec.head ? titleRule.get(sec.head) : undefined;
      if (sec.head) {
        const h = sec.head;
        const first = runs[0];
        const line = h.raw.trim();
        L.push(`### line ${h.start}: ${'#'.repeat(h.level!)} ${h.title}`);
        L.push('');
        if (ruleJ !== undefined) {
          const withMarker = line.replace(/\s*\{slides:[^}]*\}/, '').replace(/(\s*\{#[^}]*\})?\s*$/, (a) => ` {slides:${keyOf(ruleJ)}}${a}`);
          L.push(`Heading marker: \`${withMarker}\` (by rule: the title slide opens the chapter; the first row below then takes over)`);
        } else if (first) {
          const d = describe(first);
          const withMarker = line.replace(/\s*\{slides:[^}]*\}/, '').replace(/(\s*\{#[^}]*\})?\s*$/, (a) => ` ${d.set}${a}`);
          L.push(`Heading marker: \`${withMarker}\` (confidence ${d.conf}${d.score ? `, score ${d.score}` : ''})`);
        } else {
          L.push(`Heading marker: no content blocks before the next heading; carry the next section's set or use {slides:none}.`);
        }
        if (h.marker) L.push(`Current: \`${fmtSet(h.marker.keys)}\``);
        L.push('');
      }
      const skipFirst = !!sec.head && ruleJ === undefined;
      if (runs.length > (skipFirst ? 1 : 0)) {
        L.push('| Insert above line | Block | Suggested | Confidence | Score | Margin | Runner-up | Current |');
        L.push('|---|---|---|---|---|---|---|---|');
        runs.forEach((r, k) => {
          if (k === 0 && skipFirst) return;
          const u = m.units[r.idx[0]];
          const d = describe(r);
          const kind = u.block.dir ? `:::${u.block.dir}` : u.block.kind;
          const exc = `${kind}: ${clip(u.text, 70)}`;
          const ru = r.j === NONE ? '' : runnerUp(m, r.idx[0], r.j);
          L.push(
            `| ${u.block.start} | ${cell(exc)} | \`${d.set}\` | ${d.conf} | ${d.score} | ${d.margin} | ${ru} | ${cell(fmtSet(u.block.set))} |`,
          );
        });
        L.push('');
      }
    }
  }

  // Slides never chosen, with their best passages.
  L.push('## Slides the draft never chose');
  L.push('');
  L.push('Place these by looking at the preview. Candidates are the passages with the highest text similarity, which for picture slides mostly means "the right section".');
  L.push('');
  L.push('| Slide | Title | Text chars | Preview | Neighbours in the draft | Best passages (file:line score) |');
  L.push('|---|---|---|---|---|---|');
  m.slideKeys.forEach((k, j) => {
    if (chosen.has(j)) return;
    const s = m.index.slides[k];
    const cand = m.units
      .map((u, i) => ({ u, v: m.S[i][j] }))
      .filter((x) => x.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3)
      .map((x) => `${x.u.file}:${x.u.block.start} ${x.v.toFixed(2)} (${clip(x.u.block.h3 || x.u.block.h2, 40)})`);
    const near = (d: 1 | -1) => {
      for (let q = j + d; q >= 0 && q < m.slideKeys.length; q += d) {
        if (m.index.slides[m.slideKeys[q]].lec !== s.lec) break;
        if (firstAt.has(q)) return `${m.slideKeys[q]} at ${firstAt.get(q)}`;
      }
      return '';
    };
    const nb = [near(-1) && `after ${near(-1)}`, near(1) && `before ${near(1)}`].filter(Boolean).join('; ');
    L.push(`| ${k} | ${cell(slideTitle(s, m.notes))} | ${s.chars} | [png](${previewRel(k)}) | ${cell(nb)} | ${cell(cand.join('; '))} |`);
  });
  L.push('');
  const none = path_.filter((j) => j === NONE).length;
  L.push(
    `Totals: ${m.units.length} blocks, ${m.units.length - none} suggested on a slide, ${none} suggested none; ` +
      `${chosen.size}/${m.slideKeys.length} slides chosen at least once.`,
  );
  L.push('');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, L.join('\n'));
  console.log(
    `slide-audit --suggest: ${path.relative(ROOT, out)}: ${m.units.length} blocks, ${none} none, ` +
      `${chosen.size}/${m.slideKeys.length} slides chosen, ${m.slideKeys.length - chosen.size} to place by eye`,
  );
}

/* ------------------------------------------------------------ audit */

function readVerdicts(out: string): Map<string, string> {
  const v = new Map<string, string>();
  if (!fs.existsSync(out)) return v;
  for (const line of fs.readFileSync(out, 'utf8').split('\n')) {
    const m = /^\|\s*\[?([A-Z]{1,4}(?:0|[1-9]\d?)-\d+)\]?[^|]*\|(.*)\|\s*$/.exec(line);
    if (!m) continue;
    const cells = line.split(/(?<!\\)\|/).slice(1, -1);
    const verdict = (cells[cells.length - 1] ?? '').trim().replace(/\\\|/g, '|');
    if (verdict) v.set(m[1], verdict);
  }
  return v;
}

function writeAudit(m: Model, out: string) {
  const verdicts = readVerdicts(out);
  const anyMarkers = m.scans.some((s) => s.markers.length);
  const allText = new Set(words(m.units.map((u) => u.text).join(' ')));
  type Row = {
    key: string;
    title: string;
    chars: number;
    places: { file: string; line: number; excerpt: string }[];
    covMapped: number | null;
    covAll: number;
    flags: string[];
    cands: string[];
    terms: number;
  };
  const rows: Row[] = [];
  m.slideKeys.forEach((k, j) => {
    const s = m.index.slides[k];
    const terms = [...new Set(words(`${s.title} ${s.text}`))];
    const mappedUnits = m.units.filter((u) => u.block.set && u.block.set.includes(k));
    const P = new Set(words(mappedUnits.map((u) => u.text).join(' ')));
    const share = (set: Set<string>) => (terms.length ? terms.filter((t) => set.has(t)).length / terms.length : 1);
    const covAll = share(allText);
    const covMapped = mappedUnits.length ? share(P) : null;
    // places: the marker lines, each with the first block it governs
    const places: Row['places'] = [];
    for (const sc of m.scans) {
      for (const mk of sc.markers) {
        if (!mk.ok || !mk.keys.includes(k)) continue;
        const after = sc.blocks.find((b) => b.start > mk.line && b.kind !== 'heading' && b.kind !== 'marker');
        places.push({ file: sc.file, line: mk.line, excerpt: after ? clip(plainOf(after.raw), 200) : '' });
      }
    }
    const flags: string[] = [];
    const skipped = k in m.notes.skip;
    if (s.chars < 40) flags.push('needs eyes');
    if (anyMarkers && !places.length && !skipped) flags.push('unmapped');
    if (skipped) flags.push('skipped');
    if (covMapped !== null && covMapped < 0.6) flags.push('check');
    // best candidates outside the mapped passages
    const scored = m.units
      .map((u, i) => ({ u, v: m.S[i][j] }))
      .filter((x) => x.v > 0 && !(x.u.block.set && x.u.block.set.includes(k)))
      .sort((a, b) => b.v - a.v);
    if (covMapped !== null && scored.length) {
      const best = scored[0];
      const bestCov = terms.length ? terms.filter((t) => new Set(words(best.u.text)).has(t)).length / terms.length : 0;
      if (covMapped < 0.4 && bestCov >= 0.6) flags.push('misplaced?');
    }
    const cands = scored
      .slice(0, 2)
      .map((x) => `${x.u.file}:${x.u.block.start} (${x.v.toFixed(2)}, ${clip(x.u.block.h3 || x.u.block.h2, 40)}): ${clip(x.u.text, 120)}`);
    rows.push({ key: k, title: slideTitle(s, m.notes), chars: s.chars, places, covMapped, covAll, flags, cands, terms: terms.length });
  });

  const pc = (x: number | null) => (x === null ? '' : `${Math.round(x * 100)}%`);
  const L: string[] = [];
  L.push('# Slide coverage audit');
  L.push('');
  L.push(
    `Generated ${today()} by \`node web-app/scripts/slide-audit.ts\` from the \`{slides:...}\` markers in ` +
      '`web-content/part*.md`, `web-content/slides/index.json` and `web-content/slides/notes.json`. ' +
      'Rerunning it regenerates every column except Verdict, which is kept per slide.',
  );
  L.push('');
  if (!anyMarkers) {
    L.push('Status: skeleton. No markers exist yet, so "Mapped" and "Cov. mapped" are empty. Rerun after the writers land.');
    L.push('');
  }
  L.push('How to review (proposal 3.4): open each flagged slide preview next to its mapped passages (details below the table) and fill Verdict with `covered`, `covered elsewhere: <file:line>`, or `gap: <what is missing>`. Gaps go to `ratings/slides/GAPS.md` as concrete requests.');
  L.push('');
  L.push('Flags: `needs eyes` the slide has under 40 characters of text (a picture or trace), so the numbers say nothing; `unmapped` no marker names it and notes.json does not skip it; `check` under 60% of the slide\'s content words occur in the mapped passages; `misplaced?` under 40% where it is mapped but another passage holds 60% or more. Coverage is lexical: a sort order, not a verdict.');
  L.push('');
  L.push('| Slide | Title | Chars | Mapped | Cov. mapped | Cov. notes | Flag | Verdict |');
  L.push('|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    const mapped = r.places.map((p) => `${p.file}:${p.line}`).join(', ');
    L.push(
      `| ${r.key} | ${cell(r.title)} | ${r.chars} | ${cell(mapped)} | ${pc(r.covMapped)} | ${pc(r.covAll)} | ${r.flags.join(', ')} | ${cell(verdicts.get(r.key) ?? '')} |`,
    );
  }
  L.push('');
  L.push('## Details');
  L.push('');
  for (const r of rows) {
    const s = m.index.slides[r.key];
    L.push(`### ${r.key}: ${r.title}`);
    L.push('');
    L.push(`Preview: [${previewRel(r.key)}](${previewRel(r.key)}). Content words: ${r.terms}.${r.flags.length ? ` Flags: ${r.flags.join(', ')}.` : ''}`);
    L.push('');
    if (s.text) {
      L.push('```text');
      L.push(s.text);
      L.push('```');
    } else L.push('(no text on the slide)');
    L.push('');
    if (r.key in m.notes.skip) L.push(`Skipped: ${m.notes.skip[r.key]}`);
    if (r.places.length) {
      L.push('Mapped to:');
      L.push('');
      for (const p of r.places) L.push(`- ${p.file}:${p.line}: ${p.excerpt}`);
    } else L.push('Mapped to: nothing yet.');
    L.push('');
    if (r.cands.length) {
      L.push('Best unmarked candidates:');
      L.push('');
      for (const c of r.cands) L.push(`- ${c}`);
      L.push('');
    }
  }
  // Source pages (instructor notes): one page holds five to ten times a
  // slide's text, so each page is also scored block by block ("thin block").
  let thin = 0;
  for (const src of SOURCES) {
    const keys = m.slideKeys.filter((k) => m.index.slides[k].lec === src.id);
    if (!keys.length) continue;
    L.push(`## Source pages: ${src.label} (${src.id})`);
    L.push('');
    L.push('Each page is split into blocks (a numbered heading starts one; long runs of text are cut at about 400 characters). `thin block`: under 50% of the block\'s content words occur in the passages mapped to that page; the best passage elsewhere is named. A sort order for the reviewer, not a verdict.');
    L.push('');
    L.push('| Page | Block | Cov. mapped | Best elsewhere | Flag |');
    L.push('|---|---|---|---|---|');
    for (const k of keys) {
      const sl = m.index.slides[k];
      const mapped = m.units.filter((u) => u.block.set && u.block.set.includes(k));
      const P = new Set(words(mapped.map((u) => u.text).join(' ')));
      for (const b of pageBlocks(sl.text)) {
        const w = [...new Set(words(b))];
        if (w.length < 6) continue;
        const cov = w.filter((t) => P.has(t)).length / w.length;
        let best = '';
        if (cov < 0.5) {
          let bv = 0;
          for (const u of m.units) {
            if (mapped.includes(u)) continue;
            const uw = new Set(words(u.text));
            const v = w.filter((t) => uw.has(t)).length / w.length;
            if (v > bv) {
              bv = v;
              best = `${u.file}:${u.block.start} (${Math.round(v * 100)}%)`;
            }
          }
          thin++;
        }
        L.push(`| ${k} | ${cell(clip(b.split(/\s+/).slice(0, 12).join(' '), 90))} | ${mapped.length ? pc(cov) : 'unmapped'} | ${cell(best)} | ${cov < 0.5 ? 'thin block' : ''} |`);
      }
    }
    L.push('');
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, L.join('\n'));
  if (SOURCES.length) console.log(`slide-audit: ${thin} thin block(s) on source pages`);
  const flagged = rows.filter((r) => r.flags.some((f) => f !== 'skipped')).length;
  console.log(
    `slide-audit: ${path.relative(ROOT, out)}: ${rows.length} slides, ${flagged} flagged, ` +
      `${rows.filter((r) => r.places.length).length} mapped, ${verdicts.size} verdicts kept`,
  );
}

/* ------------------------------------------------------------ source blocks and topics */

/** Blocks of a dense page: a numbered heading line ("3.4.2 Ada ...") starts one; otherwise text is cut at about 400 characters at a line end. */
export function pageBlocks(text: string): string[] {
  const out: string[] = [];
  let cur: string[] = [];
  let len = 0;
  const flush = () => {
    if (cur.length) out.push(cur.join(' '));
    cur = [];
    len = 0;
  };
  for (const line of text.split('\n')) {
    if (/^\d{1,2}(\.\d{1,2}){1,3}\.?\s+[A-Z]/.test(line.trim())) flush();
    cur.push(line);
    len += line.length;
    if (len >= 400 && /[.:;)]$/.test(line.trim())) flush();
  }
  flush();
  return out;
}

interface TopicRow {
  text: string;
  unit: string | null;
  weight?: number;
  sections?: string[];
  out?: string;
}

/** ratings/coverage/TOPICS.md from web-content/topics.json: the topic matrix (references/COURSE_INTAKE.md, section 3.3). */
function writeTopics(m: Model, content: string, out: string) {
  const file = path.join(content, 'topics.json');
  if (!fs.existsSync(file)) return;
  const topics = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, TopicRow>;
  // section ids of every unit (the "#" and "##" heading ids above it)
  const secOf = new Map<Unit, string[]>();
  for (const s of m.scans) {
    let h1 = '';
    let h2 = '';
    for (const b of s.blocks) {
      if (b.kind === 'heading' && (b.level ?? 9) <= 2) {
        const id = /\{#([a-z][a-z0-9-]*)\}\s*$/.exec(b.raw)?.[1] ?? '';
        if (b.level === 1) [h1, h2] = [id, ''];
        else h2 = id;
        continue;
      }
      const u = m.units.find((x) => x.block === b);
      if (u) secOf.set(u, [h1, h2].filter(Boolean));
    }
  }
  const weights = Object.values(topics).map((t) => t.weight).filter((w): w is number => typeof w === 'number').sort((a, b) => a - b);
  const medianW = weights.length ? weights[weights.length >> 1] : Infinity;
  const L: string[] = ['# Topic matrix', ''];
  L.push(`Generated ${today()} by \`node web-app/scripts/slide-audit.ts\` from \`web-content/topics.json\`. Read this first: an unclaimed topic is a hole no per-slide check can see. Flags: \`unclaimed\` no section claims it; \`no source\` no slide or notes page of its unit matches its words (it needs the textbook chapter or a user decision); \`thin\` claimed, but under 40% of its words occur in the claiming sections; \`no question\` weight at or above the median and no question in its sections.`);
  L.push('');
  L.push('| Topic | Text | Unit | Weight | Best source pages | Sections | Words found | Questions | Flag |');
  L.push('|---|---|---|---|---|---|---|---|---|');
  let flagged = 0;
  for (const [id, t] of Object.entries(topics)) {
    if (t.out) {
      L.push(`| ${id} | ${cell(t.text)} | | | | | | | out: ${cell(t.out)} |`);
      continue;
    }
    const w = [...new Set(words(t.text))];
    const best = m.slideKeys
      .filter((k) => !t.unit || unitOfDeck(m.index.slides[k].lec) === t.unit)
      .map((k) => {
        const sw = new Set(words(`${m.index.slides[k].title} ${m.index.slides[k].text}`));
        return { k, v: w.length ? w.filter((x) => sw.has(x)).length / w.length : 0 };
      })
      .sort((a, b) => b.v - a.v)
      .slice(0, 3);
    const secs = t.sections || [];
    const claimed = m.units.filter((u) => (secOf.get(u) || []).some((x) => secs.includes(x)));
    const txt = new Set(words(claimed.map((u) => u.text).join(' ')));
    const found = w.length ? w.filter((x) => txt.has(x)).length / w.length : 0;
    const qs = claimed.filter((u) => u.block.dir === 'question').length;
    const flags: string[] = [];
    if (!secs.length) flags.push('unclaimed');
    if (!best.length || best[0].v < 0.3) flags.push('no source');
    if (secs.length && found < 0.4) flags.push('thin');
    if (typeof t.weight === 'number' && t.weight >= medianW && !qs) flags.push('no question');
    if (flags.length) flagged++;
    L.push(`| ${id} | ${cell(t.text)} | ${t.unit ?? ''} | ${t.weight ?? ''} | ${best.map((b) => `${b.k} ${Math.round(b.v * 100)}%`).join(', ')} | ${secs.join(', ')} | ${secs.length ? `${Math.round(found * 100)}%` : ''} | ${qs} | ${flags.join(', ')} |`);
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `${L.join('\n')}\n`);
  console.log(`slide-audit: ${path.relative(ROOT, out)}: ${Object.keys(topics).length} topics, ${flagged} flagged`);
}

/* ------------------------------------------------------------ main */

if (import.meta.main) {
  const argAt = (name: string) => {
    const i = process.argv.indexOf(name);
    return i !== -1 ? process.argv[i + 1] : undefined;
  };
  const content = path.resolve(argAt('--content') ?? projectEnv.content);
  IMG_CONTENT = content;
  const outDir = path.join(projectEnv.ratings, 'slides');
  try {
    const model = buildModel(content);
    if (process.argv.includes('--suggest')) writeSuggest(model, path.join(outDir, 'SUGGEST.md'));
    else {
      writeAudit(model, path.join(outDir, 'AUDIT.md'));
      writeTopics(model, content, path.join(projectEnv.ratings, 'coverage', 'TOPICS.md'));
    }
  } catch (e) {
    console.error(`ERROR ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
  }
}
