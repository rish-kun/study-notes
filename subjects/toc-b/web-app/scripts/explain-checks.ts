// Writing-standard checks for notes Markdown: the mechanical rules of the
// explanation standard (skill references/MECHANICAL_CHECKS.md, v3). Plain node
// (v23.6 or newer strips the types); no imports outside node, except the pin
// marker filter of src/lib/parser.ts (see below).
//
// Two ways to run it:
//
//   node scripts/explain-checks.ts draft.md [more.md ...] [--claims] [--list V1,L5,Y1] [--abbrev CPU,OS] [--quiet-read]
//        prints every finding of each file, then a count per rule; exit 1
//        when a file has an error (use it on a draft before hand-in).
//        --claims prints all three work lists of the final pass (V1 claims,
//        L5 long sentences, Y1 names); --list picks some of them.
//
//   scripts/check-content.ts imports analyseMarkdown() and runs it on every
//        part file when config.checks.explain is 'strict' (the default) or
//        'warn'; 'off' skips it (notes written before the standard).
//
// Levels:
//   error  a reliable rule (very low or low false-positive risk in the spec):
//          N1 N2 N3 N4 S1 Q2 H1 F1 X1, and B1 for writer briefs. check-content
//          makes them errors under --strict in 'strict' mode, else warnings.
//   warn   a rule the spec marks warn (medium risk): printed, never fails.
//   read   items the writer resolves by reading and answers in its hand-in
//          (spec section 12, step 1): the repeat scan (R1 near-duplicate
//          sentences, R2 the same computation in two blocks) and F4 (a figure
//          note with no value and no named state, step or feature to find):
//          printed as a separate list, never a finding, never fails.
//   list   work lists, never findings, printed only on request (--claims or
//          --list): V1 sentences with a strong word (final pass step 2), L5
//          sentences over 25 words in any block (step 6), Y1 every letter and
//          short name with its first use and its definition (step 5).
//
// Not implemented: C1 (slide copy) needs the per-block slide map and the slide
// text; see the build report of the project it was developed on. P2 is a self-test of this
// checker (scripts/explain-checks.check.ts).
//
// The block grammar mirrors src/lib/parser.ts (headings, fences, ":::"
// directives, lists, tables, display math, paragraphs) but keeps line numbers,
// so this file stays independent of the app source. The one exception is
// withoutPinMarkers from src/lib/parser.ts (which has no imports): every file
// is read through it, so pin markers ({pin:...}, scripts/pin-markers.ts) are
// blank lines or cut out of headings, the line count kept, and the rules see
// what they saw before pin markers.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { withoutPinMarkers } from '../src/lib/parser.ts';
import { checkGraphs } from './graph-checks.ts';

export type Level = 'error' | 'warn' | 'read' | 'list';

export interface Finding {
  rule: string;
  level: Level;
  line: number; // 1-based line in the file
  section: string; // the "##" section title ('' before the first one)
  msg: string;
}

export interface ExplainOptions {
  /** Abbreviations the reader already knows (rule L2), for example ['CPU', 'OS']. */
  knownAbbrevs?: string[];
  /** Rule ids to leave out (check-content leaves out X1: its own dash check covers it). */
  skip?: string[];
  /** Also produce every work list (V1, L5, Y1), as the final pass runs it. */
  claims?: boolean;
  /** Produce only these work lists (any of 'V1', 'L5', 'Y1'). */
  lists?: string[];
}

export const WORK_LISTS = ['V1', 'L5', 'Y1'];

export const RULE_LEVEL: Record<string, Level> = {
  N1: 'error', N2: 'error', N3: 'error', N4: 'error', N5: 'warn', N6: 'warn', N7: 'warn',
  S1: 'error', S2: 'warn', S3: 'warn', S4: 'warn',
  Q1: 'warn', Q2: 'error', Q3: 'warn',
  H1: 'error', H2: 'warn', T1: 'warn',
  L1: 'warn', L2: 'warn', L3: 'warn', L4: 'warn',
  P1: 'warn', P3: 'warn',
  F1: 'error', F2: 'warn', F3: 'warn', D1: 'warn', M1: 'warn', M2: 'warn',
  F4: 'read',
  X1: 'error',
  R1: 'read', R2: 'read',
  V1: 'list', L5: 'list', Y1: 'list',
  B1: 'error',
};

/* ------------------------------------------------------------ block grammar */

const RE_HEADING = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const RE_FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const RE_DIR_OPEN = /^\s{0,3}:::+\s*([A-Za-z][\w-]*)\s*(.*)$/;
const RE_DIR_CLOSE = /^\s{0,3}:::+\s*$/;
const RE_LIST = /^(\s*)([-*+]|\d{1,4}[.)])\s+(.*)$/;
const RE_HR = /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/;
const RE_TABLE_SEP = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
const RE_MARKER = /^\s*\{\s*slides\s*:([^{}\n]*)\}\s*$/;

const ALIASES: Record<string, string> = {
  key: 'keyidea', idea: 'keyidea', warning: 'pitfall', trap: 'pitfall', q: 'question', answer: 'solution',
  sol: 'solution', figure: 'diagram', fig: 'diagram', explanation: 'explain',
  // a graph is a figure: the figure rules (F, S5, FP) read it as a diagram (ratings/graphs/SPEC.md 8.4)
  graph: 'diagram', chart: 'diagram', plot: 'diagram',
};

export interface Item {
  text: string;
  line: number;
  ordered: boolean;
  children: Item[];
}

export type B =
  | { k: 'heading'; level: number; text: string; line: number; slides: string[] }
  | { k: 'marker'; line: number }
  | { k: 'p'; text: string; line: number }
  | { k: 'math'; lines: string[]; line: number }
  | { k: 'code'; line: number }
  | { k: 'hr'; line: number }
  | { k: 'list'; ordered: boolean; items: Item[]; line: number }
  | { k: 'table'; head: string[]; rows: string[][]; line: number; rowLines: number[] }
  | { k: 'dir'; name: string; arg: string; body: B[]; line: number };

// Split a table row on "|" outside code spans, math and "\|".
function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  const cells: string[] = [];
  let buf = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|') {
      buf += '|';
      i += 2;
      continue;
    }
    if (c === '`' || c === '$') {
      const end = s.indexOf(c, i + 1);
      if (end !== -1) {
        buf += s.slice(i, end + 1);
        i = end + 1;
        continue;
      }
    }
    if (c === '|') {
      cells.push(buf.trim());
      buf = '';
      i++;
      continue;
    }
    buf += c;
    i++;
  }
  if (buf.trim() !== '') cells.push(buf.trim());
  return cells;
}

function isBlockStart(line: string, next: string | undefined): boolean {
  const tr = line.trim();
  return (
    RE_HEADING.test(line) ||
    RE_MARKER.test(line) ||
    RE_FENCE.test(line) ||
    /^\s{0,3}:::/.test(line) ||
    tr.startsWith('$$') ||
    RE_HR.test(line) ||
    RE_LIST.test(line) ||
    (tr.startsWith('|') && next !== undefined && RE_TABLE_SEP.test(next) && next.includes('-'))
  );
}

interface Entry {
  indent: number;
  ordered: boolean;
  line: number;
  lines: string[];
}

function buildItems(entries: Entry[], pos: number, base: number): [Item[], number] {
  const out: Item[] = [];
  while (pos < entries.length) {
    const e = entries[pos];
    if (e.indent < base) break;
    if (e.indent > base + 1 && out.length) {
      const [kids, np] = buildItems(entries, pos, e.indent);
      out[out.length - 1].children.push(...kids);
      pos = np;
      continue;
    }
    out.push({ text: e.lines.join(' '), line: e.line, ordered: e.ordered, children: [] });
    pos++;
  }
  return [out, pos];
}

/** Parse Markdown lines into blocks; `base` is the 0-based index of lines[0] in the file. */
export function parseBlocks(lines: string[], base = 0, allowDirs = true): B[] {
  const out: B[] = [];
  let i = 0;
  const n = lines.length;
  const L = (k: number) => base + k + 1;
  while (i < n) {
    const line = lines[i];
    const tr = line.trim();
    if (tr === '') {
      i++;
      continue;
    }
    if (RE_MARKER.test(line)) {
      if (allowDirs) out.push({ k: 'marker', line: L(i) });
      i++;
      continue;
    }
    const fm = RE_FENCE.exec(line);
    if (fm) {
      const start = i;
      i++;
      while (i < n && !lines[i].trim().startsWith(fm[1].slice(0, 3))) i++;
      i++;
      out.push({ k: 'code', line: L(start) });
      continue;
    }
    if (/^\s{0,3}:::/.test(line)) {
      const dm = allowDirs ? RE_DIR_OPEN.exec(line) : null;
      if (!dm) {
        i++;
        continue;
      }
      const start = i;
      const body: string[] = [];
      i++;
      let inFence = false;
      while (i < n) {
        const l = lines[i];
        if (RE_FENCE.test(l)) inFence = !inFence;
        if (!inFence) {
          if (RE_DIR_CLOSE.test(l)) {
            i++;
            break;
          }
          if (RE_DIR_OPEN.test(l)) break;
          if (RE_HEADING.test(l) && /^#{1,2}\s/.test(l.trim())) break;
        }
        body.push(l);
        i++;
      }
      const raw = dm[1].toLowerCase();
      const name = ALIASES[raw] || raw;
      const arg = dm[2].replace(/\s*\{#[^}]*\}\s*$/, '').replace(/\{slides:[^}]*\}/g, '').trim();
      out.push({ k: 'dir', name, arg, body: parseBlocks(body, base + start + 1, false), line: L(start) });
      continue;
    }
    const hm = RE_HEADING.exec(line);
    if (hm) {
      const text = hm[2].replace(/\s*\{#[^}]*\}\s*$/, '').replace(/\{\s*slides\s*:[^}]*\}/g, '').trim();
      // the slide keys of the markers on the heading line ("L5-53..55" is one key, a range)
      const slides = [...hm[2].matchAll(/\{\s*slides\s*:([^{}]*)\}/g)].flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean));
      out.push({ k: 'heading', level: hm[1].length, text, line: L(i), slides });
      i++;
      continue;
    }
    if (tr.startsWith('$$')) {
      const start = i;
      if (tr.length > 4 && tr.endsWith('$$')) {
        out.push({ k: 'math', lines: [tr.slice(2, -2).trim()], line: L(i) });
        i++;
        continue;
      }
      const body: string[] = [];
      if (tr.slice(2).trim()) body.push(tr.slice(2).trim());
      i++;
      while (i < n) {
        const t2 = lines[i].trim();
        if (t2.endsWith('$$')) {
          if (t2.slice(0, -2).trim()) body.push(t2.slice(0, -2).trim());
          i++;
          break;
        }
        if (t2) body.push(t2);
        i++;
      }
      out.push({ k: 'math', lines: body, line: L(start) });
      continue;
    }
    if (RE_HR.test(line)) {
      out.push({ k: 'hr', line: L(i) });
      i++;
      continue;
    }
    if (tr.startsWith('|') && i + 1 < n && RE_TABLE_SEP.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      const start = i;
      const head = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      const rowLines: number[] = [];
      while (i < n && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i]));
        rowLines.push(L(i));
        i++;
      }
      out.push({ k: 'table', head, rows, line: L(start), rowLines });
      continue;
    }
    if (RE_LIST.test(line)) {
      const entries: Entry[] = [];
      while (i < n) {
        const l = lines[i];
        const lm = RE_LIST.exec(l);
        if (lm) {
          entries.push({ indent: lm[1].replace(/\t/g, '    ').length, ordered: /\d/.test(lm[2]), line: L(i), lines: [lm[3].trim()] });
          i++;
          continue;
        }
        if (l.trim() === '') {
          let k = i + 1;
          while (k < n && lines[k].trim() === '') k++;
          if (k < n && (RE_LIST.test(lines[k]) || (/^\s{2,}\S/.test(lines[k]) && !isBlockStart(lines[k], lines[k + 1])))) {
            i = k;
            continue;
          }
          break;
        }
        if (isBlockStart(l, lines[i + 1])) break;
        entries[entries.length - 1].lines.push(l.trim());
        i++;
      }
      const [items] = buildItems(entries, 0, Math.min(...entries.map((e) => e.indent)));
      // one list block per run of the same kind at the top level (as parser.ts)
      let cur: Extract<B, { k: 'list' }> | null = null;
      for (const it of items) {
        if (!cur || cur.ordered !== it.ordered) {
          cur = { k: 'list', ordered: it.ordered, items: [], line: it.line };
          out.push(cur);
        }
        cur.items.push(it);
      }
      continue;
    }
    const start = i;
    const para: string[] = [tr];
    i++;
    while (i < n && lines[i].trim() !== '' && !isBlockStart(lines[i], lines[i + 1])) {
      para.push(lines[i].trim());
      i++;
    }
    const text = para.join(' ').replace(/\s*\{#[^}]*\}\s*$/, '').trim();
    if (text) out.push({ k: 'p', text, line: L(start) });
  }
  return out;
}

/* ------------------------------------------------------------ text helpers */

const RE_SPAN = /(`+)[\s\S]*?\1|\$\$[\s\S]+?\$\$|\$(?:\\\$|[^$])+?\$/g;

/** Inline math spans of a text (code spans skipped). */
export function mathSpans(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(RE_SPAN)) {
    const s = m[0];
    if (s.startsWith('`')) continue;
    out.push(s.startsWith('$$') ? s.slice(2, -2) : s.slice(1, -1));
  }
  return out;
}

/** Prose of a text: code and math replaced by `math` (default a space), links by their text, refs and markers removed, emphasis marks dropped. */
export function prose(text: string, math = ' '): string {
  return text
    .replace(RE_SPAN, (s) => (s.startsWith('`') ? ' ' : math))
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\{\{[^}]*\}\}/g, ' figure ')
    .replace(/\{\s*slides\s*:[^}]*\}/g, ' ')
    .replace(/\{#[^}]*\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*|\*/g, '');
}

export function words(s: string): string[] {
  return s.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w));
}

/** A sentence as printed in a work list: math and code kept, links by their text, bold marks dropped. */
const showText = (s: string, max: number) => {
  const t = s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\{\{[^}]*\}\}/g, 'figure').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max)}...` : t;
};

/** Words outside math (math spans removed). */
const proseWords = (text: string) => words(prose(text)).length;
/** Words with each math span counted as one word. */
const allWords = (text: string) => words(prose(text, ' MATHX ')).length;

/** Sentences of a text, in the original Markdown (math, code and link targets never split). */
export function sentences(text: string): string[] {
  const keep: string[] = [];
  let t = text.replace(/(`+)[\s\S]*?\1|\$\$[\s\S]+?\$\$|\$(?:\\\$|[^$])+?\$|\]\([^)]*\)/g, (m) => {
    keep.push(m);
    return `\u0001${keep.length - 1}\u0002`;
  });
  t = t.replace(/\b(e\.g|i\.e|vs|etc|cf|approx|Fig|fig|No|Eq|eq)\./g, (m) => `${m.slice(0, -1)}\u0003`);
  const parts = t.split(/(?<=[.!?]["'\u201d)\]*_]*)\s+(?=["'\u201c(\[*_]*[A-Z0-9\u0001{])/);
  return parts
    .map((p) => p.replace(/\u0001(\d+)\u0002/g, (_, k) => keep[+k]).replace(/\u0003/g, '.').trim())
    .filter(Boolean);
}

/** Bracketed groups at the top level of a masked string. */
function brackets(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (s[i] === ')' && depth > 0) {
      depth--;
      if (depth === 0) out.push(s.slice(start, i));
    }
  }
  return out;
}

/** Mask math, code and links as single tokens (for bracket tests). */
function maskTokens(text: string): string {
  return text
    .replace(RE_SPAN, (s) => (s.startsWith('`') ? ' CODEX ' : ' MATHX '))
    .replace(/\[([^\]]*)\]\([^)]*\)/g, ' LINKX ')
    .replace(/\{\{[^}]*\}\}/g, ' LINKX ')
    .replace(/\*\*|\*/g, '');
}

const RE_LABEL = /^\*\*(Given|Find|Method|Check|Answer|Why|Common wrong answer)\.\*\*/;
const labelOf = (b: B): string | null => (b.k === 'p' ? (RE_LABEL.exec(b.text)?.[1] ?? null) : null);

/* ------------------------------------------------------------ arithmetic */

function cleanSide(s: string): string {
  let t = s.replace(/\\text\{[^{}]*\}/g, '').replace(/\\(?:mathrm|operatorname)\{[^{}]*\}/g, (m) => m);
  for (let k = 0; k < 3; k++) t = t.replace(/\\(?:mathbf|boldsymbol|bm|textbf|mathbf)\{([^{}]*)\}/g, '$1');
  return t.replace(/\\left|\\right|\\[,;:! ]|\\quad|\\qquad|~/g, '').replace(/\s+/g, '');
}

/** A side reduced to digits and operator symbols, or null when it is not numeric. */
function numericForm(side: string): string | null {
  const t = cleanSide(side);
  if (!t || t.includes('^') || t.includes('..')) return null;
  const u = t
    .replace(/\\times|\\cdot|\\div/g, '*')
    .replace(/\\oplus/g, '#')
    .replace(/\\frac/g, 'F')
    .replace(/\\dfrac|\\tfrac/g, 'F');
  if (!/^[0-9.+\-*/#F()[\]{}]+$/.test(u) || !/\d/.test(u)) return null;
  return u;
}

function opKinds(u: string): { kinds: Set<string>; count: number } {
  const kinds = new Set<string>();
  let count = 0;
  for (let i = 0; i < u.length; i++) {
    const c = u[i];
    let k = '';
    if (c === '+') k = 'add';
    else if (c === '-' && i > 0 && /[0-9.)\]}]/.test(u[i - 1])) k = 'sub';
    else if (c === '*') k = 'mul';
    else if (c === '/' || c === 'F') k = 'div';
    else if (c === '#') k = 'xor';
    if (k) {
      kinds.add(k);
      count++;
    }
  }
  return { kinds, count };
}

const isBare = (u: string | null) => !!u && /^[+-]?\d+(\.\d+)?$/.test(u.replace(/^\{(.*)\}$/, '$1'));

// Top-level comma split of the inside of a bracket pair, or null.
function vectorParts(side: string): string[] | null {
  const t = cleanSide(side);
  const m = /^[([](.*)[)\]]$/.exec(t);
  if (!m || t.includes('..')) return null;
  const parts: string[] = [];
  let depth = 0;
  let buf = '';
  for (const c of m[1]) {
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) depth--;
    if (depth < 0) return null;
    if (c === ',' && depth === 0) {
      parts.push(buf);
      buf = '';
    } else buf += c;
  }
  parts.push(buf);
  if (parts.length < 2 || parts.some((p) => numericForm(p) === null)) return null;
  return parts;
}

const isBareVector = (side: string) => {
  const p = vectorParts(side);
  return !!p && p.every((x) => isBare(numericForm(x)));
};

// Two bracketed lists of numbers joined by one operator.
function isVecOpVec(side: string): boolean {
  const t = cleanSide(side).replace(/\\times|\\cdot/g, '*').replace(/\\oplus/g, '#');
  const m = /^([([][^()[\]]*[)\]])([+\-*#])([([][^()[\]]*[)\]])$/.exec(t);
  return !!m && isBareVector(m[1]) && isBareVector(m[3]);
}

/** Is a math span a computation (an "=" with a numeric or vector side that has an operator)? */
export function isComputation(span: string): boolean {
  if (!span.includes('=')) return false;
  return span.split('=').some((side) => {
    const u = numericForm(side);
    if (u && opKinds(u).count >= 1) return true;
    if (isVecOpVec(side)) return true;
    const vp = vectorParts(side);
    return !!vp && vp.some((p) => opKinds(numericForm(p)!).count >= 1);
  });
}

/** Operator count of the busiest numeric side of a computation. */
function computationOps(span: string): number {
  let best = 0;
  for (const side of span.split('=')) {
    const u = numericForm(side);
    if (u) best = Math.max(best, opKinds(u).count);
    const vp = vectorParts(side);
    if (vp) best = Math.max(best, vp.reduce((a, p) => a + opKinds(numericForm(p)!).count, 0));
    if (isVecOpVec(side)) best = Math.max(best, 1);
  }
  return best;
}

/** N2 hits of one math span: the skipped hop, as "left = right". */
export function skippedHops(span: string): string[] {
  const sides = span.split('=');
  const out: string[] = [];
  for (let i = 0; i + 1 < sides.length; i++) {
    const a = numericForm(sides[i]);
    const b = numericForm(sides[i + 1]);
    if (a && opKinds(a).kinds.size >= 2 && isBare(b)) out.push(`$${sides[i].trim()} = ${sides[i + 1].trim()}$ does two kinds of operation in one "="`);
    else if (isVecOpVec(sides[i]) && isBareVector(sides[i + 1])) out.push(`$${sides[i].trim()} = ${sides[i + 1].trim()}$ joins two vectors without the step written for each component`);
  }
  return out;
}

/** Number of bold results (an "=" directly followed by \mathbf{...}) in a text. */
function boldResults(text: string): number {
  let n = 0;
  for (const s of mathSpans(text)) n += (s.match(/=\s*\\mathbf\{/g) || []).length;
  return n;
}

const numCell = (c: string) => /^-?\d+(\.\d+)?$/.test(cleanSide(c.replace(/\$|\*\*/g, '')));
const normSpan = (s: string) => cleanSide(s).replace(/\*\*/g, '');

/* ------------------------------------------------------------ units */

interface Unit {
  kind: 'heading' | 'title' | 'p' | 'item' | 'cell' | 'row' | 'math';
  text: string;
  line: number;
  section: string;
  sectionIdx: number;
  top: number; // index of the top-level block it belongs to
  leaf: number; // id of its paragraph, list, table or math block
  dir: string | null; // innermost directive name
  dirLine: number;
  worked: number; // worked block id or -1
  exempt: boolean;
  ordered?: boolean;
  depth?: number;
  hasKids?: boolean;
  head?: boolean; // a table header cell or row
}

interface Worked {
  id: number;
  kind: string; // solution, example, steps, flow
  line: number;
  section: string;
  blocks: B[];
}

/* F1 and F4: what counts as "one thing to find" in a figure note (spec section 9, part 3). */
const NUMBER_WORDS = /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|top|bottom|leftmost|rightmost)\b/i;
const FIG_ELEMENT = '(arrows?|boxe?s?|nodes?|states?|edges?|cells?|rows?|columns?|bars?|lines?|labels?|regions?|blocks?|circles?|branch(es)?|paths?|steps?|stages?|layers?|levels?|lanes?|loops?|transitions?|segments?|slots?|entr(y|ies)|corners?|diagonals?)';
const HUE_OR_MARK = '(red|blue|green|amber|violet|grey|gray|unshaded|shaded|solid|dashed|dotted|outlined|hatched|bold|double|thick|curved|starred)';
const RE_FEATURE = new RegExp(`\\b${HUE_OR_MARK}\\s+(\\w+\\s+)?${FIG_ELEMENT}\\b|\\b${FIG_ELEMENT}\\s+(marked|labelled|labeled|named|called)\\b`, 'i');

/** A value, a math or code span, a number word, a quoted or bold label, or a named drawing feature ("the dashed arrow", "each arrow marked a"). */
export function figureTarget(text: string): boolean {
  if (mathSpans(text).length > 0 || /`/.test(text)) return true;
  const p = prose(text);
  if (/\d/.test(p) || NUMBER_WORDS.test(p)) return true;
  if (/\*\*[^*]+\*\*|"[^"]{1,40}"|\u201c[^\u201d]{1,40}\u201d/.test(text)) return true;
  return RE_FEATURE.test(p);
}

const WORKED_DIRS = new Set(['solution', 'example', 'steps']);
const EXEMPT_DIRS = new Set(['recap', 'terms']);

const STOP = new Set(
  ('a an the of to in on at by for from with into onto over under about as and or but if then than so that this these those ' +
    'is are was were be been being am has have had do does did it its it\'s they them their he she his her we our you your i ' +
    'which who whom what when where there here not no can will would should could may might must just also only each every')
    .split(' '),
);

/* ------------------------------------------------------------ analysis */

export function analyseMarkdown(src: string, opts: ExplainOptions = {}): Finding[] {
  const lines = withoutPinMarkers(src.replace(/\r\n?/g, '\n')).split('\n');
  const top = parseBlocks(lines);
  const skip = new Set(opts.skip || []);
  const findings: Finding[] = [];
  const add = (rule: string, line: number, section: string, msg: string) => {
    if (!skip.has(rule)) findings.push({ rule, level: RULE_LEVEL[rule], line, section, msg });
  };

  /* ---- sections, exemptions, worked regions over the top-level blocks */
  const secOf: string[] = [];
  const secIdxOf: number[] = [];
  const exemptOf: boolean[] = [];
  {
    let sec = '';
    let si = 0;
    let exemptLevel = 0;
    top.forEach((b, i) => {
      if (b.k === 'heading') {
        if (exemptLevel && b.level <= exemptLevel) exemptLevel = 0;
        if (b.level <= 2) {
          sec = b.text;
          si++;
        }
        if (/quick revision/i.test(b.text)) exemptLevel = b.level;
      }
      secOf[i] = sec;
      secIdxOf[i] = si;
      exemptOf[i] = exemptLevel > 0 || (b.k === 'dir' && EXEMPT_DIRS.has(b.name));
    });
  }

  const worked: Worked[] = [];
  const workedOf: number[] = top.map(() => -1);
  // in-flow worked examples: **Given.** to **Answer.** (or to the last **Check.**)
  for (let g = 0; g < top.length; g++) {
    if (labelOf(top[g]) !== 'Given' || workedOf[g] !== -1) continue;
    let end = -1;
    let lastCheck = -1;
    let j = g + 1;
    for (; j < top.length; j++) {
      const b = top[j];
      if (b.k === 'heading' || labelOf(b) === 'Given') break;
      if (labelOf(b) === 'Answer') {
        end = j;
        break;
      }
      if (labelOf(b) === 'Check') lastCheck = j;
    }
    if (end === -1) end = lastCheck !== -1 ? lastCheck : j - 1;
    const w: Worked = { id: worked.length, kind: 'flow', line: top[g].line, section: secOf[g], blocks: [] };
    for (let k = g; k <= end; k++) {
      const b = top[k];
      workedOf[k] = w.id;
      if (b.k === 'dir') {
        if (WORKED_DIRS.has(b.name)) w.blocks.push(...b.body);
      } else w.blocks.push(b);
    }
    worked.push(w);
    g = end;
  }
  top.forEach((b, i) => {
    if (b.k === 'dir' && WORKED_DIRS.has(b.name) && workedOf[i] === -1) {
      workedOf[i] = worked.length;
      worked.push({ id: worked.length, kind: b.name, line: b.line, section: secOf[i], blocks: b.body });
    }
  });

  /* ---- units in document order */
  const units: Unit[] = [];
  let leafId = 0;
  const pushBlock = (b: B, ctx: Omit<Unit, 'kind' | 'text' | 'line' | 'leaf'>) => {
    const leaf = leafId++;
    switch (b.k) {
      case 'heading':
        units.push({ ...ctx, kind: 'heading', text: b.text, line: b.line, leaf });
        break;
      case 'p':
        units.push({ ...ctx, kind: 'p', text: b.text, line: b.line, leaf });
        break;
      case 'math':
        b.lines.forEach((l, k) => units.push({ ...ctx, kind: 'math', text: `$${l}$`, line: b.line + k, leaf }));
        break;
      case 'list': {
        const walk = (items: Item[], depth: number) => {
          for (const it of items) {
            units.push({ ...ctx, kind: 'item', text: it.text, line: it.line, leaf, ordered: it.ordered, depth, hasKids: it.children.length > 0 });
            walk(it.children, depth + 1);
          }
        };
        walk(b.items, 0);
        break;
      }
      case 'table':
        units.push({ ...ctx, kind: 'row', text: b.head.join(' | '), line: b.line, leaf, head: true });
        for (const c of b.head) units.push({ ...ctx, kind: 'cell', text: c, line: b.line, leaf, head: true });
        b.rows.forEach((r, k) => {
          units.push({ ...ctx, kind: 'row', text: r.join(' | '), line: b.rowLines[k], leaf });
          for (const c of r) units.push({ ...ctx, kind: 'cell', text: c, line: b.rowLines[k], leaf });
        });
        break;
      case 'dir': {
        const inner = { ...ctx, dir: b.name, dirLine: b.line, exempt: ctx.exempt || EXEMPT_DIRS.has(b.name) };
        if (b.arg) units.push({ ...inner, kind: 'title', text: b.arg, line: b.line, leaf });
        for (const c of b.body) pushBlock(c, inner);
        break;
      }
      default:
        break;
    }
  };
  top.forEach((b, i) => {
    pushBlock(b, { section: secOf[i], sectionIdx: secIdxOf[i], top: i, dir: null, dirLine: 0, worked: workedOf[i], exempt: exemptOf[i] });
  });
  const live = units.filter((u) => !u.exempt);
  const textUnits = live.filter((u) => u.kind === 'p' || u.kind === 'item' || u.kind === 'cell' || u.kind === 'math');

  /* ---- N1: one result and at most two computations per step line */
  for (const u of live) {
    if (u.kind !== 'item' || u.worked === -1 || u.hasKids) continue;
    const spans = mathSpans(u.text);
    const comps = spans.filter(isComputation).length;
    const bold = boldResults(u.text);
    if (bold > 1) add('N1', u.line, u.section, `a step line with ${bold} bold results; one result per line`);
    else if (comps > 2) add('N1', u.line, u.section, `a step line with ${comps} computations; at most two per line`);
  }

  /* ---- N2: every hop written */
  for (const u of textUnits) {
    if (u.dir === 'diagram') continue;
    for (const s of mathSpans(u.text)) {
      for (const hop of skippedHops(s)) add('N2', u.line, u.section, `skipped arithmetic: ${hop}`);
    }
  }

  /* ---- N3: no pointer in place of steps inside worked blocks */
  const RE_N3 = /\b(similarly|likewise|the rest follows?|and so on|continuing the same|continuing this|as in the example|as above|as before)\b/i;
  for (const u of live) {
    if (u.worked === -1 || u.kind === 'row' || u.kind === 'math') continue;
    const m = RE_N3.exec(prose(u.text));
    if (m) add('N3', u.line, u.section, `"${m[1]}" in a worked block; write the steps`);
  }

  /* ---- per worked block: N4, N5, N6, N7, S1, S2, S3 */
  const isTrace = (t: Extract<B, { k: 'table' }>) => t.rows.length >= 3 && /^why$/i.test(prose(t.head[t.head.length - 1] || '').trim());
  const isGrid = (t: Extract<B, { k: 'table' }>) => {
    const cols = t.head.map((h, c) => (h.includes('=') ? c : -1)).filter((c) => c >= 0);
    if (!cols.length) return false;
    return cols.every((c) => t.rows.every((r) => mathSpans(r[c] || '').some(isComputation)));
  };
  const orderedComputationItems = (blocks: B[]) => {
    let n = 0;
    const walk = (items: Item[]) => {
      for (const it of items) {
        if (mathSpans(it.text).some(isComputation)) n++;
        walk(it.children);
      }
    };
    for (const b of blocks) if (b.k === 'list' && b.ordered) walk(b.items);
    return n;
  };
  for (const w of worked) {
    const bs = w.blocks;
    const textOf = (b: B): string =>
      b.k === 'p' ? b.text : b.k === 'math' ? b.lines.map((l) => `$${l}$`).join(' ') : b.k === 'list' ? flatItems(b.items).map((i) => i.text).join(' ') : b.k === 'table' ? [b.head, ...b.rows].flat().join(' ') : '';
    const allText = bs.map(textOf).join(' ');
    const bolds = new Set<string>();
    for (const s of mathSpans(allText)) for (const m of s.matchAll(/=\s*\\mathbf\{\s*(-?[\d.]+)\s*\}/g)) bolds.add(m[1]);
    const vectors: string[] = [];
    for (const s of mathSpans(allText)) for (const m of s.matchAll(/=\s*\[([^\]]*)\]/g)) vectors.push(m[1].replace(/\s+/g, ''));
    let lastLabel = '';
    bs.forEach((b, i) => {
      const lab = labelOf(b);
      if (lab) lastLabel = lab;
      if (b.k === 'table' && lastLabel !== 'Given') {
        const numCols = b.head.map((_, c) => c).filter((c) => b.rows.length > 0 && b.rows.every((r) => numCell(r[c] || '')));
        if (numCols.length >= 2 && !isGrid(b) && !(isTrace(b) && b.rows.every((r) => prose(r[r.length - 1] || '').trim() !== ''))) {
          if (orderedComputationItems(bs.slice(0, i)) < b.rows.length) {
            add('N4', b.line, w.section, `a table of ${numCols.length} number columns with no arithmetic shown (no grid cells with "=", no trace "Why", no earlier numbered computations)`);
          }
        }
        // N6: a second collection
        const anyComp = [b.head, ...b.rows].flat().some((c) => mathSpans(c).some(isComputation));
        if (!anyComp && numCols.length) {
          const dup = numCols.some((c) => {
            const vals = b.rows.map((r) => cleanSide((r[c] || '').replace(/\$|\*\*/g, '')));
            return vectors.includes(vals.join(',')) && vals.every((v) => bolds.has(v));
          });
          if (dup) add('N6', b.line, w.section, 'a table that collects results already collected as a vector; one collection');
        }
      }
      if (b.k === 'p' || b.k === 'list' || b.k === 'math') {
        for (const s of mathSpans(textOf(b))) {
          const arrows = (s.match(/\\to\b|\\rightarrow|\\longrightarrow/g) || []).length;
          if (arrows >= 3) {
            const parts = s.split(/\\to\b|\\rightarrow|\\longrightarrow/);
            const vecs = parts.filter((p) => /\([^()]*,[^()]*\)/.test(p)).length;
            if (vecs >= arrows || /=/.test(parts[parts.length - 1])) add('N5', b.line, w.section, `an arrow chain of ${arrows} arrows in place of steps: $${s.trim().slice(0, 60)}$`);
          }
        }
      }
      if (lab === 'Check' && b.k === 'p' && /total turnaround( time)? minus (the )?total burst/i.test(prose(b.text))) {
        const method = bs.slice(0, i).map(textOf).join(' ');
        if (/WT\s*=\s*TAT\s*-\s*BT|turnaround time minus burst time/.test(method)) add('N7', b.line, w.section, 'a check that runs the Method formula backwards on column totals; check by another route');
      }
    });

    if (w.kind === 'solution' || w.kind === 'example') {
      const labs = bs.map(labelOf);
      const at = (name: string, from = 0) => labs.findIndex((l, k) => k >= from && l === name);
      const lettered = (k: number) => bs[k].k === 'p' && /^\*\*\([a-h]\)/.test((bs[k] as { text: string }).text);
      const hasWorking = (from: number, to: number) =>
        bs.slice(from, to).some((b) => (b.k === 'list' && b.ordered && b.items.length >= 2) || (b.k === 'table' && (isGrid(b) || isTrace(b))));
      let worked5 = false;
      const g = at('Given');
      const f = g === -1 ? -1 : at('Find', g);
      const m = f === -1 ? -1 : at('Method', f);
      if (m !== -1) {
        for (let c = labs.length - 1; c > m; c--) {
          if (labs[c] !== 'Check') continue;
          if (at('Answer', c) === -1) continue;
          let partsOk = false;
          for (let k = m; k < c; k++) if (lettered(k)) partsOk = true;
          if (hasWorking(m, c) || (partsOk && bs.slice(m, c).some((b) => mathSpans(textOf(b)).some(isComputation)))) worked5 = true;
          break;
        }
      }
      const a = at('Answer');
      const why = a === -1 ? -1 : at('Why', a);
      const conceptual = w.kind === 'solution' && why !== -1 && bs.slice(why).some((b) => b.k === 'list' && b.ordered && b.items.length >= 2);
      if (!worked5 && !conceptual) {
        const have = ['Given', 'Find', 'Method', 'Check', 'Answer'].filter((l) => labs.includes(l));
        add(
          'S1',
          w.line,
          w.section,
          `a :::${w.kind} without the ${w.kind === 'solution' ? 'worked (Given, Find, Method, working, Check, Answer) or conceptual (Answer, Why, numbered chain)' : 'worked (Given, Find, Method, working, Check, Answer)'} form` +
            (have.length ? ` (has ${have.join(', ')})` : ' (no labels)'),
        );
      }
      if (conceptual && !worked5) {
        const comps = mathSpans(allText).filter(isComputation).length;
        if (comps > 6) add('S2', w.line, w.section, `a conceptual-form solution with ${comps} computations; a numerical takes the worked form`);
      }
      if (labs.includes('Why') && !bs.some((b) => b.k === 'p' && /^\*\*Common wrong answer\.\*\*/.test(b.text))) {
        add('S3', w.line, w.section, 'a "why" solution without **Common wrong answer.**');
      }
    }
  }

  /* ---- S4, P3, T1 on top-level steps and examples; H1, H2, M1 on headings and markers */
  const nextBlock = (i: number) => {
    let j = i + 1;
    while (j < top.length && top[j].k === 'marker') j++;
    return j < top.length ? j : -1;
  };
  const prevBlock = (i: number) => {
    let j = i - 1;
    while (j >= 0 && top[j].k === 'marker') j--;
    return j;
  };
  top.forEach((b, i) => {
    if (exemptOf[i]) return;
    // M2 (v3): a heading line whose marker names more than one slide. Lone
    // markers are never reported here: a lone range above one block that
    // walks several slides (a steps card, one step per slide) is right, and
    // a lone marker above a paragraph is where its slide starts.
    if (b.k === 'heading' && (b.slides.length > 1 || b.slides.some((s) => s.includes('..')))) {
      add('M2', b.line, secOf[i], `the heading carries {slides:${b.slides.join(',')}}; give it its first slide only, and give each later slide its own marker where its content starts`);
    }
    if (b.k === 'dir' && b.name === 'steps') {
      const comps = b.body.reduce((n, c) => n + (c.k === 'list' ? flatItems(c.items) : []).reduce((k, it) => k + mathSpans(it.text).filter(isComputation).length, 0), 0);
      if (comps >= 3) {
        let found = false;
        for (let j = i + 1; j < top.length; j++) {
          const c = top[j];
          if (c.k === 'heading') break;
          if (labelOf(c) === 'Check') {
            found = true;
            break;
          }
        }
        if (!found) add('S4', b.line, secOf[i], `a steps card with ${comps} computations and no **Check.** paragraph before the next heading`);
      }
      for (const c of b.body) {
        if (c.k !== 'list' || !c.ordered) continue;
        for (let k = 0; k + 1 < c.items.length; k++) {
          const la = /^\*\*(.+?)\*\*/.exec(c.items[k].text);
          const lb = /^\*\*(.+?)\*\*/.exec(c.items[k + 1].text);
          if (!la || !lb) continue;
          const wa = words(prose(la[1]).toLowerCase());
          const wb = words(prose(lb[1]).toLowerCase());
          if (wa.length >= 4 && wb.length >= 4 && wa.slice(0, 3).join(' ') === wb.slice(0, 3).join(' ')) {
            add('T1', c.items[k + 1].line, secOf[i], `steps ${k + 1} and ${k + 2} start with the same label "${wa.slice(0, 3).join(' ')}"; alternatives are not a sequence`);
          }
        }
      }
    }
    if (b.k === 'dir' && (b.name === 'steps' || b.name === 'example')) {
      const p = prevBlock(i);
      if (p >= 0 && top[p].k === 'p') {
        const ss = sentences((top[p] as { text: string }).text);
        const last = prose(ss[ss.length - 1] || '').trim();
        if (/^(Here is|Here are|The following|Below is|Let us|Now let us|Let's|Now let's)\b/.test(last)) {
          add('P3', top[p].line, secOf[i], `"${last.slice(0, 50)}" announces the :::${b.name} block, which has its own title`);
        }
      }
    }
    if (b.k === 'heading' && (b.level === 2 || b.level === 3)) {
      const j = nextBlock(i);
      if (j === -1) return;
      const nb = top[j];
      if (nb.k === 'heading') return;
      if (nb.k !== 'p' || proseWords(nb.text) < 8) {
        add('H1', b.line, secOf[i], `"${b.text.slice(0, 40)}" opens with ${nb.k === 'p' ? 'a paragraph of fewer than 8 words' : nb.k === 'dir' ? `a :::${nb.name} block` : `a ${nb.k}`}; open with a plain sentence`);
      } else {
        const first = sentences(nb.text)[0] || '';
        const w2 = proseWords(first);
        const ms = mathSpans(first).length;
        if (w2 > 30 || ms > 3) add('H2', nb.line, secOf[i], `the opening sentence has ${w2} words and ${ms} math spans (at most 30 and 3)`);
      }
    }
    // M1, narrowed by the orchestrator's ruling (2026-12-06): a marker sits
    // where its slide's content starts; alone on the line before a paragraph
    // or block is right. Only a lone marker directly above a heading is
    // reported: the heading line is where it belongs.
    if (b.k === 'marker' && i + 1 < top.length && top[i + 1].k === 'heading') {
      add('M1', b.line, secOf[i], 'a slide marker on its own line directly above a heading; put it on the heading line');
    }
  });

  /* ---- Q1, Q2 in questions */
  for (const u of live) {
    if (u.dir !== 'question') continue;
    const m = /\b(first (?:two|three|four|five|six|\d+)(?: \w+)? steps|only the first)\b/i.exec(prose(u.text));
    if (m) add('Q1', u.line, u.section, `the question asks for "${m[1]}"; ask for the whole method`);
    if (u.kind === 'item' && u.ordered && /^(\*\*)?\(?[a-h]\)/.test(u.text.trim())) add('Q2', u.line, u.section, 'a numbered list item that starts with a part letter ("1. (a)"); letter the parts once');
  }

  /* ---- Q3: a solution that replays earlier working */
  {
    // The working of a line: its spans that relate numbers ("=", "<", "\le"
    // ...), with a leading symbolic side ("\text{Work} =") dropped, so the
    // same arithmetic matches whatever label or bold it carries.
    const working = (span: string): string => {
      const t = cleanSide(span).replace(/\*\*/g, '');
      const sides = t.split(/=|<|>|\\leq?|\\geq?|\\neq|\\approx|\\lt|\\gt/);
      const rels = t.match(/=|<|>|\\leq?|\\geq?|\\neq|\\approx|\\lt|\\gt/g) || [];
      const num = (x: string) => numericForm(x) !== null || vectorParts(x) !== null;
      let k0 = 0;
      if (sides.length > 1 && !num(sides[0])) k0 = 1;
      const rest = sides.slice(k0);
      if (rest.length < 2 || !rest.every(num)) return '';
      return rest.map((x, k) => (k ? rels[k0 + k - 1] : '') + x).join('');
    };
    // Two keys per line: every span (the spec's definition: bold and spaces
    // removed), and the working spans only. A line matches on either.
    const keysOf = (u: Unit): string[] => {
      if (u.head) return [];
      const out: string[] = [];
      const all = mathSpans(u.text).map(normSpan).filter(Boolean);
      if (all.length >= 3) out.push(`a:${all.join('|')}`);
      const work = mathSpans(u.text).map(working).filter(Boolean);
      if (work.length >= 3) out.push(`w:${work.join('|')}`);
      return out;
    };
    const seen = new Set<string>();
    let k = 0;
    // Rows under the solution's **Given.** (inputs restated so it stands
    // alone) and the lines of questions (the inputs a solution restates) are
    // never counted.
    const underGiven = new Set<Unit>();
    {
      let last = '';
      let dl = -1;
      for (const u of live) {
        if (u.dir !== 'solution') continue;
        if (u.dirLine !== dl) {
          dl = u.dirLine;
          last = '';
        }
        if (u.kind === 'p') last = RE_LABEL.exec(u.text)?.[1] ?? (/^\*\*\([a-h]\)/.test(u.text) ? 'part' : last);
        if (u.kind === 'row' && last === 'Given') underGiven.add(u);
      }
    }
    const rows = live.filter((u) => (u.kind === 'row' || u.kind === 'item') && u.dir !== 'question' && !underGiven.has(u));
    while (k < rows.length) {
      const u = rows[k];
      if (u.dir === 'solution') {
        const dl = u.dirLine;
        const mine: Unit[] = [];
        while (k < rows.length && rows[k].dir === 'solution' && rows[k].dirLine === dl) mine.push(rows[k++]);
        const hits = mine.filter((x) => keysOf(x).some((key) => seen.has(key)));
        if (hits.length >= 4) add('Q3', dl, u.section, `${hits.length} rows or steps of this solution repeat earlier working span for span (first at line ${hits[0].line}); give the question its own case`);
        for (const x of mine) for (const key of keysOf(x)) seen.add(key);
        continue;
      }
      for (const key of keysOf(u)) seen.add(key);
      k++;
    }
  }

  /* ---- L1, L3, L4 on sentences; P1 on prose */
  const RE_P1 =
    /\b(it is important to note|it is worth noting|it should be noted|as mentioned above|as discussed earlier|as explained above|in this section|plays a crucial role|plays a vital role|needless to say|ingenious|we return to|as we will see|later in this section)\b/i;
  for (const u of live) {
    if (u.kind !== 'p' && u.kind !== 'item' && u.kind !== 'cell' && u.kind !== 'title') continue;
    if (u.dir === 'diagram') continue;
    const pm = RE_P1.exec(prose(u.text));
    if (pm) add('P1', u.line, u.section, `"${pm[1]}" says nothing; cut it or say the fact`);
    if (u.kind === 'cell' || u.kind === 'title') continue;
    const isLabelStart = (s: string, k: number) => k === 0 && /^\*\*/.test(s.trim());
    sentences(u.text).forEach((s, k) => {
      const masked = maskTokens(s);
      const w = proseWords(s);
      const inWorked = u.worked !== -1;
      if (u.kind === 'p' && !inWorked && !WORKED_DIRS.has(u.dir || '')) {
        if (w > 35) add('L1', u.line, u.section, `a sentence of ${w} words outside math (at most 35): "${prose(s).trim().slice(0, 60)}..."`);
        else {
          const long = brackets(masked).find((x) => words(x).length >= 15);
          if (long) add('L1', u.line, u.section, `a bracket of ${words(long).length} words; give it its own sentence`);
        }
      }
      const proseBr = brackets(masked).filter((x) => {
        const t = x.trim();
        // not prose: one math span, code span, link, short form, letter, number or part numeral
        if (/^(MATHX|CODEX|LINKX|[A-Z][A-Za-z0-9-]*[A-Z0-9]s?|[A-Za-z]|\d+(\.\d+)?|e\.g\.|i\.e\.|[ivx]{1,4})$/.test(t)) return false;
        // nor only spans joined by connectives ("$a$ to $b$", "`x` / `y`")
        if (/MATHX|CODEX|LINKX/.test(t) && !t.replace(/MATHX|CODEX|LINKX|[,/;]|\b(and|or|to|vs|then|versus)\b|\s/g, '')) return false;
        return true;
      });
      if (proseBr.length > 1) add('L3', u.line, u.section, `${proseBr.length} prose brackets in one sentence: (${proseBr.map((x) => x.replace(/MATHX/g, '$..$').replace(/CODEX/g, '`..`').replace(/LINKX/g, '[..]').replace(/\s+/g, ' ').trim().slice(0, 30)).join('), (')})`);
      for (const bm of s.matchAll(/\*\*(.+?)\*\*/g)) {
        if (isLabelStart(s, k) && bm.index === s.indexOf('**')) continue;
        const bw = allWords(bm[1]);
        if (bw < 6) continue;
        const before = maskTokens(s.slice(0, bm.index));
        const open = (before.match(/\(/g) || []).length - (before.match(/\)/g) || []).length;
        if (open > 0) add('L4', u.line, u.section, `a bold phrase of ${bw} words inside a bracket; give it its own sentence`);
        else if (w > 25) add('L4', u.line, u.section, `a bold phrase of ${bw} words inside a sentence of ${w} words; give it its own sentence`);
      }
    });
  }

  /* ---- L2: abbreviations defined at first use */
  {
    const known = new Set(['OR', 'AND', 'NOT', 'NOR', 'NAND', 'OK', 'ID', 'PDF', 'URL', 'II', 'III', 'IV', 'VI', 'VII', 'VIII', 'IX', 'XI', 'XII', ...(opts.knownAbbrevs || []).map((s) => s.toUpperCase())]);
    const seen = new Set<string>();
    const RE_TOK = /(?<![A-Za-z0-9_\\-])([A-Z]{2,}(?:-[A-Z]{1,})*)s?(?![A-Za-z0-9_-])/g;
    // A capitalised English word ("SAFE" on a diagram label) is not a short
    // form: skip a token whose lower-case form is a word of the file's prose.
    const lowerWords = new Set(words(prose(src)).map((w) => w.replace(/[^A-Za-z-]/g, '')).filter((w) => /^[a-z]/.test(w)));
    const expandedIn = (tok: string, p: string, linkTexts: string[]) => {
      const esc = tok.replace(/[-]/g, '\\-');
      return (
        new RegExp(`\\(\\s*${esc}s?\\s*\\)`).test(p) ||
        new RegExp(`(?<![A-Za-z0-9-])${esc}s?\\s*\\(\\s*[A-Za-z]`).test(p) ||
        linkTexts.some((t) => new RegExp(`(?<![A-Za-z0-9-])${esc}(?![A-Za-z0-9-])`).test(t))
      );
    };
    for (const u of units) {
      // a heading is not a first use, but one that spells a short form out defines it
      if (u.kind === 'heading') {
        const p = prose(u.text);
        for (const m of p.matchAll(RE_TOK)) if (expandedIn(m[1], p, [])) seen.add(m[1]);
        continue;
      }
      if (u.kind === 'title' || u.kind === 'row' || u.kind === 'math' || u.dir === 'diagram') continue;
      const linkTexts = [...u.text.matchAll(/\[([^\]]*)\]\([^)]*\)/g)].map((m) => prose(m[1]));
      const units2 = u.kind === 'cell' ? [u.text] : sentences(u.text);
      for (const s of units2) {
        const p = prose(s);
        for (const m of p.matchAll(RE_TOK)) {
          const tok = m[1];
          const letters = tok.replace(/-/g, '').length;
          if (letters > 6 || known.has(tok) || seen.has(tok) || lowerWords.has(tok.toLowerCase())) continue;
          seen.add(tok);
          if (u.exempt) continue;
          if (!expandedIn(tok, p, linkTexts)) add('L2', u.line, u.section, `"${tok}" is used before it is spelled out; write "Words (${tok})" here or add it to the known list`);
        }
      }
    }
  }

  /* ---- F1, F2 on figure notes; F3, D1 on figures */
  top.forEach((b, i) => {
    if (b.k !== 'dir' || exemptOf[i]) return;
    if (b.name === 'explain') {
      const text = b.body.map((c) => (c.k === 'p' ? c.text : c.k === 'list' ? flatItems(c.items).map((x) => x.text).join(' ') : c.k === 'math' ? c.lines.map((l) => `$${l}$`).join(' ') : '')).join(' ');
      const ns = b.body.reduce((n, c) => n + (c.k === 'p' ? sentences(c.text).length : c.k === 'list' ? flatItems(c.items).length : 0), 0);
      const nw = allWords(text);
      if (ns < 2 || nw < 25) {
        const why = [ns < 2 ? `${ns} sentence${ns === 1 ? '' : 's'}` : '', nw < 25 ? `${nw} words` : ''].filter(Boolean).join(', ');
        add('F1', b.line, secOf[i], `a figure note with ${why}; say what it shows, how to read it and one thing to find (two sentences, 25 words, a value or a named state, step or feature)`);
      } else if (!figureTarget(text)) {
        add('F4', b.line, secOf[i], 'a figure note with no value and no named state, step or feature the reader can find; check against the drawing that part 3 (one thing to find) is there');
      }
      if (!/\b(start|follow|look|read|trac|find|compar|notic|watch|locat|count)\w*/i.test(prose(text))) {
        add('F2', b.line, secOf[i], 'a figure note with no reading verb (start, follow, look, read, trace, find, compare, notice, watch, locate, count)');
      }
    }
    if (b.name === 'diagram') {
      const id = b.arg.split(/\s+/)[0] || '';
      if (!id) return;
      const ref = (t: string) => t.includes(`{{fig:${id}}}`) || t.includes(`](#fig:${id})`);
      const named = live.some((u) => u.sectionIdx === secIdxOf[i] && u.kind !== 'row' && u.dir !== 'explain' && u.dir !== 'diagram' && ref(u.text));
      if (!named) add('F3', b.line, secOf[i], `figure "${id}" is never named by {{fig:${id}}} in its section`);
      const p = prevBlock(i);
      const early = live.filter((u) => u.line < b.line && u.kind !== 'row' && u.text.includes(`{{fig:${id}}}`));
      for (const u of early) {
        const direct = p >= 0 && top[p].k === 'p' && u.top === p;
        if (!direct) add('D1', u.line, u.section, `{{fig:${id}}} is cited before the figure (line ${b.line}) and not in the paragraph directly above it`);
      }
    }
  });

  /* ---- X1: dashes in prose */
  for (const u of units) {
    if (u.kind === 'row') continue;
    const t = u.text.replace(/(`+)[\s\S]*?\1/g, ' ');
    if (/[\u2013\u2014]/.test(t)) add('X1', u.line, u.section, 'an em dash or en dash in prose');
    else if (/(^|[^<!-])--(?![>-])/.test(prose(t.replace(/\$[^$]*\$/g, ' ')))) add('X1', u.line, u.section, 'a double hyphen in prose');
  }

  /* ---- R1: near-duplicate sentences (read items) */
  {
    const SKIP_DIRS = new Set(['question', 'explain', 'diagram', 'widget']);
    const bySec = new Map<number, { set: Set<string>; leaf: number; line: number; text: string; section: string }[]>();
    for (const u of live) {
      if ((u.kind !== 'p' && u.kind !== 'item') || SKIP_DIRS.has(u.dir || '')) continue;
      for (const s of sentences(u.text)) {
        if (RE_LABEL.test(s.trim()) || /^\*\*\([a-h]\)/.test(s.trim())) continue;
        const set = new Set<string>();
        for (const m of mathSpans(s)) set.add(`$${normSpan(m)}`);
        for (const w of words(prose(s).toLowerCase())) {
          const ww = w.replace(/[^a-z0-9'-]/g, '');
          if (ww && !STOP.has(ww)) set.add(ww);
        }
        if (set.size < 8) continue;
        const arr = bySec.get(u.sectionIdx) || [];
        arr.push({ set, leaf: u.leaf, line: u.line, text: prose(s, '$').trim(), section: u.section });
        bySec.set(u.sectionIdx, arr);
      }
    }
    for (const arr of bySec.values()) {
      for (let a = 0; a < arr.length; a++) {
        for (let b2 = a + 1; b2 < arr.length; b2++) {
          const x = arr[a];
          const y = arr[b2];
          if (x.leaf === y.leaf) continue;
          const [small, big] = x.set.size <= y.set.size ? [x.set, y.set] : [y.set, x.set];
          let shared = 0;
          for (const w of small) if (big.has(w)) shared++;
          if (shared / small.size >= 0.8) {
            add('R1', y.line, y.section, `near-duplicate of line ${x.line} (${Math.round((100 * shared) / small.size)}% shared): "${y.text.slice(0, 70)}"`);
          }
        }
      }
    }
  }

  /* ---- R2: the same computation in two blocks (read items) */
  {
    const bySec = new Map<string, { tops: Set<number>; lines: number[]; show: string; section: string }>();
    for (const u of textUnits) {
      if (u.kind === 'cell' && u.head) continue;
      for (const s of mathSpans(u.text)) {
        if (!isComputation(s) || computationOps(s) < 2) continue;
        const key = `${u.sectionIdx}|${normSpan(s)}`;
        const e = bySec.get(key) || { tops: new Set<number>(), lines: [], show: s.trim(), section: u.section };
        e.tops.add(u.top);
        e.lines.push(u.line);
        bySec.set(key, e);
      }
    }
    for (const e of bySec.values()) {
      if (e.tops.size >= 2) add('R2', e.lines[1], e.section, `$${e.show.slice(0, 60)}$ is worked in ${e.tops.size} blocks (lines ${[...new Set(e.lines)].join(', ')})`);
    }
  }

  /* ---- work lists (on request): V1 claims, L5 long sentences, Y1 names */
  const wantList = new Set(opts.lists ?? (opts.claims ? WORK_LISTS : []));

  // V1: sentences with a strong word, each with the nearest table above it
  // in its section (the place to test the claim against).
  if (wantList.has('V1')) {
    const tables = live.filter((u) => u.kind === 'row' && u.head);
    for (const u of live) {
      if (u.kind !== 'p' && u.kind !== 'item') continue;
      if (u.dir === 'diagram') continue;
      for (const s of sentences(u.text)) {
        const found = [...new Set([...prose(s).matchAll(RE_CLAIM)].map((m) => m[1].toLowerCase().replace(/\s+/g, ' ')))];
        if (!found.length) continue;
        let near = '';
        for (const t of tables) if (t.sectionIdx === u.sectionIdx && t.line < u.line) near = ` (nearest table above: line ${t.line})`;
        add('V1', u.line, u.section, `[${found.join(', ')}] ${showText(s, 140)}${near}`);
      }
    }
  }

  // L5: every sentence over 25 words outside math, in every block type
  // (question parts, box bullets, Answer lines, table cells, figure notes).
  // A list item of a worked block (a step line) that holds a computation is
  // skipped: a step line with its equation chain may run longer. A question
  // part or a box bullet with a computation is still read. Math spans count
  // as no words; a code span (`wait(e)`) counts as one.
  if (wantList.has('L5')) {
    for (const u of live) {
      if (u.kind !== 'p' && u.kind !== 'item' && u.kind !== 'cell' && u.kind !== 'title') continue;
      if (u.head || u.dir === 'diagram') continue;
      if (u.kind === 'item' && u.worked !== -1 && mathSpans(u.text).some(isComputation)) continue;
      for (const s of sentences(u.text)) {
        const w = words(prose(s.replace(/(`+)[\s\S]*?\1/g, ' codex '))).length;
        if (w > 25) add('L5', u.line, u.section, `${w} words${u.dir ? ` (in :::${u.dir})` : u.kind === 'cell' ? ' (table cell)' : u.kind === 'item' ? ' (list item)' : ''}: "${showText(s, 110)}"`);
      }
    }
  }

  // Y1: every letter, subscripted letter and short name used in math or
  // code, with its first use and its definition sentences. Marked: a name
  // used before its first definition, a name with two definition sentences,
  // a name written both as math and as code. The script cannot tell whether
  // two definitions mean two things; the writer decides (the names table).
  if (wantList.has('Y1')) {
    interface Name { show: string; first: number; firstLine: number; defs: { seq: number; line: number; text: string; strong: boolean }[]; kinds: Set<string> }
    const names = new Map<string, Name>();
    let seq = 0;
    const use = (h: NameHit, line: number) => {
      const n = names.get(h.key) || { show: h.show, first: seq, firstLine: line, defs: [], kinds: new Set<string>() };
      n.kinds.add(h.kind);
      names.set(h.key, n);
    };
    const define = (h: NameHit, line: number, text: string) => {
      use(h, line);
      const n = names.get(h.key)!;
      if (!n.defs.some((d) => d.seq === seq)) n.defs.push({ seq, line, text, strong: h.strong !== false });
    };
    for (const u of units) {
      if (u.kind === 'row') {
        // a table row that names a thing in its first cell and says what it
        // is in the others ("| $P$ | Row parity: the sum of ... |")
        if (u.head) continue;
        const cells = splitRow(`|${u.text.replace(/ \| /g, '|')}|`);
        const first = bareNames(cells[0] || '');
        if (first && cells.length >= 2 && words(prose(cells.slice(1).join(' '))).length >= 3) for (const h of first) define(h, u.line, showText(cells.join(' | '), 200));
        continue;
      }
      if (u.kind === 'cell' && u.head) {
        for (const h of spanNames(u.text)) use(h, u.line);
        seq++;
        continue;
      }
      const parts = u.kind === 'p' || u.kind === 'item' || u.kind === 'cell' ? sentences(u.text) : [u.text];
      for (const s of parts) {
        for (const h of spanNames(s)) use(h, u.line);
        if (u.kind !== 'heading' && u.kind !== 'math' && u.dir !== 'diagram') for (const h of definedIn(s)) define(h, u.line, showText(s, 200));
        seq++;
      }
    }
    for (const n of [...names.values()].sort((a, b) => a.first - b.first)) {
      const marks: string[] = [];
      // The definition is the first explicit one ("X, the", "X is the",
      // "(X)", "called X", a table row); an article form ("the semaphore
      // `n`") stands in only when there is no explicit one, and then the
      // order is not marked, since such a phrase may be a reminder.
      const d0 = n.defs.find((d) => d.strong) ?? n.defs[0];
      if (d0 && d0.strong && d0.seq > n.first && !n.defs.some((d) => d.seq <= n.first)) marks.push(`used at line ${n.firstLine}, before its definition`);
      // a second explicit definition: one meaning, or two?
      const again = n.defs.filter((d) => d.strong && d !== d0 && d.seq > d0.seq);
      if (d0 && again.length) marks.push(`defined again at line${again.length > 1 ? 's' : ''} ${again.map((d) => d.line).join(', ')}: one meaning?`);
      if (n.kinds.size === 2) marks.push('written both as math and as code: one name or two?');
      const def = d0 ? `${d0.strong ? 'defined' : 'possibly defined'} line ${d0.line} ("${showText(d0.text, 80)}")` : 'no definition sentence found';
      add('Y1', n.firstLine, '', `${marks.length ? '! ' : ''}${n.show}: first use line ${n.firstLine}; ${def}${marks.length ? `; ${marks.join('; ')}` : ''}`);
    }
  }

  return findings.sort((a, b) => a.line - b.line || a.rule.localeCompare(b.rule));
}

/* ------------------------------------------------------------ claims and names */

/** V1 strong words: the v2 list, then the fourteen v3 additions. EXPLANATION_SPEC.md section 12 step 2 and MECHANICAL_CHECKS.md V1 print this list. */
export const CLAIM_WORDS = [
  'always', 'never', 'only', 'every', 'any', 'all', 'none', 'both', 'cannot', 'must', 'exactly', 'at most', 'at least', 'the same', 'still',
  'each', 'no', 'whenever', 'forever', 'guaranteed', 'smallest', 'largest', 'shortest', 'longest', 'minimum', 'maximum', 'best', 'worst', 'optimal',
];
const RE_CLAIM = new RegExp(`\\b(${CLAIM_WORDS.join('|').replace(/ /g, '\\s+')})\\b`, 'gi');

export interface NameHit {
  key: string; // "P1" for $P_1$, $P_{1}$ and `P1` alike
  show: string;
  kind: 'math' | 'code';
  /** From definedIn: an explicit form ("X, the", "X is the", "(X)", "called X", a table row). The article form ("the semaphore `n`") is weak. */
  strong?: boolean;
}

const GREEK = new Set('alpha beta gamma delta epsilon theta lambda mu pi rho sigma tau phi omega Delta Sigma Pi Omega'.split(' '));
const C_WORDS = new Set(
  'int char void while for if else return do struct const unsigned long short float double bool true false null include define break continue switch case default sizeof static typedef var begin end then repeat until forever semaphore'.split(' '),
);

function stripMath(span: string): string {
  let t = span;
  for (let k = 0; k < 3; k++) t = t.replace(/\\(?:mathbf|boldsymbol|bm|mathit|mathsf|mathtt|textbf|textit|underline|overline)\{([^{}]*)\}/g, '$1');
  t = t.replace(/\\(?:text|mathrm|textrm|operatorname|mbox)\s*\{[^{}]*\}/g, ' ');
  return t.replace(/\\([A-Za-z]+)/g, (_, w) => (GREEK.has(w) ? `@${w}` : ' '));
}

/** Names in one math span: single letters (with a subscript), Greek letters, and runs of 2 to 4 capitals ($TAT$, $DP$). Text words are not names. */
export function namesInMath(span: string): NameHit[] {
  const out: NameHit[] = [];
  const t = stripMath(span);
  for (const m of t.matchAll(/(@[A-Za-z]+|[A-Za-z]+)(?:_\{([^{}]*)\}|_(@[A-Za-z]+|[A-Za-z0-9]))?/g)) {
    const base = m[1];
    if (!base.startsWith('@') && base.length > 1 && !(base.length <= 4 && /^[A-Z]+$/.test(base))) continue;
    const sub = (m[2] ?? m[3] ?? '').replace(/\s+/g, '').replace(/@/g, '\\');
    const b = base.replace('@', '\\');
    out.push({ key: (b + sub).replace(/[{}\\]/g, ''), show: `$${b}${sub ? `_${sub.length > 1 ? `{${sub}}` : sub}` : ''}$`, kind: 'math' });
  }
  return out;
}

/** Names in one code span: identifiers of at most 8 characters that are not called (`wait` in `wait(e)`) and are not C keywords. */
export function namesInCode(span: string): NameHit[] {
  const out: NameHit[] = [];
  const quote = /[A-Za-z]{2,} [A-Za-z]{2,} [A-Za-z]{2,}/.test(span);
  for (const m of span.matchAll(/(?<![A-Za-z0-9_#])[A-Za-z_][A-Za-z0-9_]*/g)) {
    const id = m[0];
    const after = span.slice((m.index ?? 0) + id.length).trimStart();
    if (id.length > 8 || C_WORDS.has(id.toLowerCase()) || after.startsWith('(')) continue;
    // a quoted slide line ("(In the begning s=1,f=0,e=n)") keeps only its short names
    if (quote && !/^[A-Za-z][0-9]*$/.test(id)) continue;
    out.push({ key: id.replace(/_/g, ''), show: `\`${id}\``, kind: 'code' });
  }
  return out;
}

/** Every name of a text, from its math and code spans, in order. */
function spanNames(text: string): NameHit[] {
  const out: NameHit[] = [];
  for (const m of text.matchAll(RE_SPAN)) {
    const s = m[0];
    if (s.startsWith('`')) out.push(...namesInCode(s.replace(/^`+|`+$/g, '')));
    else out.push(...namesInMath(s.startsWith('$$') ? s.slice(2, -2) : s.slice(1, -1)));
  }
  return out;
}

/** The names of a span (or a cell) that holds only names: "$P$", "`e`", "$D_0, D_1, D_2, D_3$". Else null. */
function bareNames(text: string): NameHit[] | null {
  const t = text.trim().replace(/\*\*/g, '');
  const spans = [...t.matchAll(RE_SPAN)].map((m) => m[0]);
  if (!spans.length || t.replace(RE_SPAN, '').replace(/,|\band\b|\bto\b/g, '').trim()) return null;
  const out: NameHit[] = [];
  for (const s of spans) {
    if (s.startsWith('`')) {
      const inner = s.replace(/^`+|`+$/g, '').trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*(\s*,\s*[A-Za-z_][A-Za-z0-9_]*)*$/.test(inner)) return null;
      out.push(...namesInCode(inner));
    } else {
      const inner = s.startsWith('$$') ? s.slice(2, -2) : s.slice(1, -1);
      const hits = namesInMath(inner);
      const rest = stripMath(inner).replace(/(@[A-Za-z]+|[A-Za-z]+)(?:_\{[^{}]*\}|_(@[A-Za-z]+|[A-Za-z0-9]))?/g, '').replace(/[\s,.;~]/g, '');
      if (!hits.length || rest) return null;
      out.push(...hits);
    }
  }
  return out.length ? out : null;
}

const NOT_A_NOUN = new Set([...STOP, 'most', 'least', 'than', 'via', 'per', 'between', 'through', 'against', 'during', 'after', 'before', 'until', 'while', 'once', 'like', 'see', 'both', 'all', 'any', 'some',
  'past', 'beyond', 'across', 'along', 'around', 'toward', 'towards', 'near', 'beside', 'below', 'above', 'behind', 'without', 'within', 'upon', 'among', 'except', 'inside', 'outside', 'than', 'whether']);

/**
 * Names that a sentence defines, by the forms of rule Y1: "X, the ...",
 * "X is the ...", "words (X)", "X (the ...)", "a fifth disk, X, ...",
 * "the semaphore X", "called X", "let X be".
 */
export function definedIn(sentence: string): NameHit[] {
  const spans: string[] = [];
  const m0 = sentence
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(RE_SPAN, (s) => {
      spans.push(s);
      return ` \u0001${spans.length - 1}\u0002 `;
    })
    .replace(/\*\*|\*/g, '')
    .replace(/\s+/g, ' ');
  const G = '\u0001(\\d+)\u0002';
  const GROUP = `(${G}(?: ?(?:,|and|to) ?${G})*)`;
  const out: NameHit[] = [];
  const take = (group: string, strong: boolean, mathOnly = false) => {
    for (const k of group.matchAll(/\u0001(\d+)\u0002/g)) {
      const sp = spans[+k[1]];
      if (mathOnly && sp.startsWith('`')) continue;
      const b = bareNames(sp);
      if (b) out.push(...b.map((h) => ({ ...h, strong })));
    }
  };
  const forms: [RegExp, boolean?][] = [
    // "$q$, the time quantum": an appositive of at most six words with no verb
    // after it ("for all $i$, the system is safe" is two clauses)
    [new RegExp(`${GROUP} ?, (?:the|a|an) (?![^,.;:()]*\\b(?:is|are|was|were|has|have|had|can|will|must|does|do|gets|runs|holds|stays|becomes)\\b)(?:[^ ,.;:()]+ ?){1,6}(?:[,.;:)]|$)`, 'g')],
    // "$n$ is the capacity", with the name starting its clause ("Row 0 of $D_0$ is a grey block" is not one)
    [new RegExp(`(?:^ ?|[,:;] |\\b(?:[Ww]here|[Hh]ere|and|so|[Tt]hen|[Nn]ow|[Ii]f|[Ww]hen|[Ww]hile|[Ll]ater|[Tt]hus|[Aa]gain) )${GROUP} (?:is|are) (?:the|a|an|our|its|short for|called|written for) `, 'g')],
    [new RegExp(`${GROUP} (?:stands? for|denotes?|is short for) `, 'gi')],
    [new RegExp(`\\b(?:called|named|written as|call it|call them|we call) ${GROUP}`, 'gi')], // "called $D_0$ to $D_3$"
    [new RegExp(`\\b[Ll]et ${GROUP} (?:be|denote|stand for) `, 'g')],
    // "arrival time ($AT$)"; math only, since "Blocked (`f`)" means blocked on `f`
    [new RegExp(`[A-Za-z] ?\\( ?${GROUP} ?\\)`, 'g'), true],
    [new RegExp(`${GROUP} ?\\((?:the|a|an) `, 'gi')], // "$q$ (the time quantum)"
    [new RegExp(`\\b[a-z]+ ?, ${GROUP} ?,`, 'g')], // "A fifth disk, $P$, stores"
  ];
  for (const [re, mathOnly] of forms) for (const m of m0.matchAll(re)) take(m[1], true, !!mathOnly);
  // "the semaphore `n`", "a second parity $Q$": an article, at most three
  // words, then the name; the word before the name is not a preposition.
  for (const m of m0.matchAll(new RegExp(`\\b(?:the|a|an) ((?:[A-Za-z-]+ ){1,3})${G}`, 'gi'))) {
    const ws = m[1].trim().split(' ');
    if (ws.some((w) => NOT_A_NOUN.has(w.toLowerCase()))) continue;
    take(`\u0001${m[2]}\u0002`, false);
  }
  // one hit per name, strong when any form was strong
  const byKey = new Map<string, NameHit>();
  for (const h of out) {
    const o = byKey.get(h.key);
    if (!o) byKey.set(h.key, h);
    else if (h.strong) o.strong = true;
  }
  return [...byKey.values()];
}

function flatItems(items: Item[]): Item[] {
  const out: Item[] = [];
  for (const it of items) {
    out.push(it);
    out.push(...flatItems(it.children));
  }
  return out;
}

/* ------------------------------------------------------------ B1: briefs */

/**
 * The phrases EXPLANATION_SPEC.md ("Never in a brief", near its top) bans
 * from writer briefs, plus "one line where" (an old rule) and two synonyms.
 * Keep this list and the spec's line the same.
 */
export const BRIEF_BANNED = ['concise', 'compact', 'tight', 'terse', 'succinct', 'minimal prose', 'drop the narration', 'one line is enough', 'one line where', 'get to the point', 'no repeated numbers'];
const RE_WORD_CAP = /\b(at most|no more than|up to|under|maximum of|max\.?|limit(ed)? to)\s+(about\s+|around\s+|roughly\s+)?\d+\s+words\b|\b\d+\s+words\s+(or fewer|or less|at most|max(imum)?)\b|\b\d+[- ]word\s+(limit|cap|maximum)\b/;
const RE_WORD_LIMIT = /\bword\s+(limit|cap|count limit)\b/; // without a number: a cap only outside a prohibition
const RE_CAP_TARGET = /\b(explanations?|explain|figure notes?|notes?|solutions?|answers?|steps?|paragraphs?|sections?|worked|derivations?|proofs?)\b/;
const RE_PROHIBIT = /\b(never|do not|don't|must not|must never|banned|forbidden|not allowed|avoid|prohibited|not reappear)\b/;
const RE_EXEMPT_HEADING = /\b(banned|never in a brief|forbidden|prohibited|not allowed|do not write|phrases? to avoid|words? to avoid)\b/i;

/** Every banned phrase in `low` (lower case), with whether that occurrence sits inside quotes or a code span. */
function briefHits(low: string): { phrase: string; quoted: boolean }[] {
  const out: { phrase: string; quoted: boolean }[] = [];
  const spans: [number, number][] = [];
  for (const m of low.matchAll(/"[^"]*"|\u201c[^\u201d]*\u201d|`[^`]*`|'[^']{2,40}'/g)) spans.push([m.index!, m.index! + m[0].length]);
  for (const p of BRIEF_BANNED) {
    for (const m of low.matchAll(new RegExp(`\\b${p.replace(/ /g, '\\s+')}\\b`, 'g'))) {
      out.push({ phrase: p, quoted: spans.some(([a, b]) => m.index! > a && m.index! < b) });
    }
  }
  return out;
}

/**
 * B1 on a writer brief: phrases that ask for shorter explanations, and word
 * limits on explanations, figure notes or solutions. Skipped: lines under a
 * heading that names the list as banned ("Never in a brief", "Banned phrases",
 * "Phrases to avoid"), lines between "<!-- B1 examples -->" and "<!-- /B1 -->",
 * and a line that says never, do not, must not, banned, forbidden or avoid
 * and has every banned phrase inside quotes or a code span. A positive
 * instruction is reported however many banned phrases it holds.
 *
 * `writerSections`: for a project's agent instructions (AGENTS.md), check only
 * the sections whose heading is about writing (writer, writing, wording,
 * content, notes text, rules); a writer brief is checked whole.
 */
export function analyseBrief(src: string, opts: { writerSections?: boolean } = {}): Finding[] {
  const out: Finding[] = [];
  let exemptLevel = 0; // heading level of an open exempt section, 0 = none
  let writerLevel = 0; // heading level of an open writer-facing section (writerSections mode)
  let block = false;
  let fence = '';
  src.split('\n').forEach((line, i) => {
    const fm = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (line.trim().startsWith(fence)) fence = '';
      return;
    }
    if (fm) {
      fence = fm[1];
      return;
    }
    if (/<!--\s*B1 examples\s*-->/i.test(line)) block = true;
    if (/<!--\s*\/B1\s*-->/i.test(line)) {
      block = false;
      return;
    }
    const h = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      if (exemptLevel && level <= exemptLevel) exemptLevel = 0;
      if (writerLevel && level <= writerLevel) writerLevel = 0;
      if (RE_EXEMPT_HEADING.test(h[2])) exemptLevel = level;
      // "Rules" too: the scaffold's binding rules for every agent, writers included (finding M7 of review 2)
      if (/\b(writ(er|ers|ing)|wording|content|notes text|explanations?|rules?)\b/i.test(h[2])) writerLevel = level;
      return;
    }
    if (block || exemptLevel) return;
    if (opts.writerSections && !writerLevel) return;
    const low = line.toLowerCase().replace(/`[^`]*\.(md|ts|tsx|html|json)`/g, ' ');
    const hits = briefHits(low);
    const capped = RE_WORD_CAP.test(low) || (RE_WORD_LIMIT.test(low) && !RE_PROHIBIT.test(low));
    const cap = capped && RE_CAP_TARGET.test(low) ? ['a word limit on explanations'] : [];
    if (!hits.length && !cap.length) return;
    // a lead-in such as "**Never in a brief:**" exempts its own line when every phrase is quoted
    if (RE_PROHIBIT.test(low) && hits.every((x) => x.quoted) && !cap.length) return;
    const first = hits.find((x) => !x.quoted)?.phrase ?? hits[0]?.phrase ?? cap[0];
    const all = [...new Set([...hits.map((x) => x.phrase), ...cap])];
    out.push({ rule: 'B1', level: 'error', line: i + 1, section: '', msg: `"${first}" in a writer brief${all.length > 1 ? ` (also: ${all.filter((x) => x !== first).join(', ')})` : ''}: writers read it as permission to cut explanations; quote it under a "Never in a brief" heading if it is an example` });
  });
  return out;
}

/* ------------------------------------------------------------ report */

export function summarise(findings: Finding[]): string {
  const by = new Map<string, number>();
  for (const f of findings) by.set(f.rule, (by.get(f.rule) || 0) + 1);
  return [...by.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([r, n]) => `${r}:${n}`).join(' ');
}

const USAGE = 'usage: node scripts/explain-checks.ts <file.md> [...] [--claims] [--list V1,L5,Y1] [--abbrev CPU,OS] [--quiet-read] [--brief]\n' +
  '  a file named *BRIEF*.md (or any file with --brief) is checked as a writer brief (B1); AGENTS.md and CLAUDE.md as agent instructions (B1 on their writer-facing sections)';

const LIST_TITLE: Record<string, [string, string]> = {
  V1: ['claim', 'claims to test against the section\'s own tables and the slides (final pass step 2)'],
  Y1: ['name ', 'names: first use and definition, for the names table (final pass step 5)'],
  L5: ['long ', 'sentences over 25 words outside math, in every block (final pass step 6)'],
};

function main(argv: string[]) {
  const files: string[] = [];
  let lists: string[] | undefined;
  let quietRead = false;
  let forceBrief = false;
  let abbrevs: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--claims') lists = [...WORK_LISTS];
    else if (a === '--list') {
      lists = (argv[++i] || '').toUpperCase().split(',').filter(Boolean);
      const bad = lists.filter((x) => !WORK_LISTS.includes(x));
      if (bad.length) {
        console.log(`unknown list ${bad.join(', ')}; the lists are ${WORK_LISTS.join(', ')}`);
        return 2;
      }
    } else if (a === '--quiet-read') quietRead = true;
    else if (a === '--brief') forceBrief = true;
    else if (a === '--abbrev') abbrevs = (argv[++i] || '').split(',').filter(Boolean);
    else if (a === '-h' || a === '--help') {
      console.log(USAGE);
      return 0;
    } else files.push(a);
  }
  if (!files.length) {
    console.log(USAGE);
    return 2;
  }
  let errorsTotal = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    const isAgents = /^(AGENTS|CLAUDE)\.md$/i.test(path.basename(f));
    const isBrief = forceBrief || isAgents || /BRIEF[^/\\]*\.md$/i.test(path.basename(f));
    const all = isBrief ? analyseBrief(src, { writerSections: isAgents && !forceBrief }) : analyseMarkdown(src, { lists: lists ?? [], knownAbbrevs: abbrevs });
    const show = (pick: (x: Finding) => boolean, tag: string) => {
      for (const x of all.filter(pick)) console.log(`${tag} ${f}:${x.line}: [${x.rule}] ${x.msg}${x.section ? `  (${x.section.slice(0, 40)})` : ''}`);
    };
    show((x) => x.level === 'error', 'ERROR');
    show((x) => x.level === 'warn', 'warn ');
    if (!quietRead && all.some((x) => x.level === 'read')) {
      console.log(`-- to read (resolve each by reading, answer it in your hand-in; never failures): ${f}`);
      show((x) => x.level === 'read', 'read ');
    }
    for (const r of ['V1', 'Y1', 'L5']) {
      if (!(lists ?? []).includes(r)) continue;
      const n = all.filter((x) => x.rule === r).length;
      console.log(`-- ${LIST_TITLE[r][1]}: ${n} in ${f}`);
      show((x) => x.rule === r, LIST_TITLE[r][0]);
    }
    // the graph rules G1 to G17 on this file alone (scripts/graph-checks.ts; without the slide
    // index a slide key in "from" is checked for its grammar only, and ids for no prefix)
    const graphFound = isBrief ? [] : checkGraphs([{ file: path.basename(f), text: src }]).problems;
    for (const g of graphFound) console.log(`${g.level === 'error' ? 'ERROR' : g.level === 'warn' ? 'warn ' : 'read '} ${f}:${g.line}: [${g.rule}] ${g.msg}`);
    errorsTotal += graphFound.filter((g) => g.level === 'error').length;
    const ne = all.filter((x) => x.level === 'error').length;
    errorsTotal += ne;
    const listCounts = (lists ?? []).map((r) => `${r} ${all.filter((x) => x.rule === r).length}`).join(', ');
    console.log(
      `explain-checks ${f}: ${ne} errors, ${all.filter((x) => x.level === 'warn').length} warnings, ` +
        `${all.filter((x) => x.level === 'read').length} read items [${summarise(all.filter((x) => x.level !== 'list'))}]` +
        (listCounts ? `; work lists: ${listCounts}` : ''),
    );
  }
  return errorsTotal ? 1 : 0;
}

// import.meta.main: a path compare fails under /tmp, which is /private/tmp on macOS (main never ran there)
if (import.meta.main) {
  process.exitCode = main(process.argv.slice(2));
}
