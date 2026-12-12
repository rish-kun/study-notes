// Pin markers: the rules FP1 to FP8 (figure pins), beside the slide rules S1
// to S10 (subjects/comparc-a/ratings/section-pins/SPEC.md, section 7).
// The model and checks take text as input. scripts/check-content.ts
// calls checkPinMarkers() on the part files in the order of config.parts and
// prints each line with its rule id; scripts/publish.ts --qa-facts calls
// pinFacts(); scripts/pin-markers.check.ts tests every rule.
//
//   {pin:<diagram id>}   keep that figure beside this stretch (src/lib/parser.ts)
//   {pin:none}           no figure beside this stretch
//
// FP1  grammar and placement (error), found on the raw lines: one diagram id
//      or none, no spaces, lower case, at most one per line; on a "##" or
//      "###" heading after {slides:...} and before {#id}; alone, at the first
//      column with a blank line before and after, between two top level
//      blocks. Never on a "#" heading, a directive opener, inside a directive
//      body, a list, a table, a paragraph, a code fence or display math,
//      between a figure and its note or a question and its solution, directly
//      above a heading or :::terms.
// FP2  the id is not a :::diagram of this project (error)
// FP3  an empty stretch: nothing is pinned (error)
// FP4  the figure comes after the end of the stretch (error)
// FP5  fewer than 3 pinned blocks and under 120 words (warning)
// FP6  a figure from outside the stretch not named ({{fig:id}} or
//      ](#fig:id), optionally with a slider query) in its first three blocks (warning)
// FP7  more than 8 stretches in one part file, or a stretch of more than 30
//      top level blocks (warning)
// FP8  a marker that changes nothing: {pin:none} with no writer or automatic pin to stop, or
//      the id already in force (warning)
// FP2 to FP8 run on the parsed blocks (parseMarkdown carries `pin`) and on
// buildPinStretches, over every part file at once (a stretch may keep a
// figure of an earlier part file). Their line numbers come from the raw scan:
// the n-th marker of the scan that applies is the n-th block that carries a
// pin. A file with an FP1 error skips its other FP rules.
// Run this file directly for counts and suggestions for the active project.

import fs from 'node:fs';
import path from 'node:path';
import { buildPinStretches, isPinBodyBlock, parseMarkdown, PIN_MIN_BLOCKS, PIN_MIN_WORDS, plainBlocks, slugify } from '../src/lib/parser.ts';
import type { Block, PinItem, PinMarkInfo, PinStretch } from '../src/lib/parser.ts';
import { estimatePinFigureHeight, graphFigureSize, svgFigureSize } from '../src/lib/figureSize.ts';
import type { FigureSize } from '../src/lib/figureSize.ts';

export interface PinProblem {
  file: string;
  line: number; // 1-based; 0 for the file as a whole
  rule: string; // FP1 ... FP8
  level: 'error' | 'warn';
  msg: string;
}

export interface PinFile {
  file: string; // as printed, for example "part1.md"
  text: string;
}

const MAX_STRETCHES = 8;
const MAX_BLOCKS = 30;
const NAME_WITHIN = 3;

// Same line grammar as src/lib/parser.ts and scripts/slide-audit.ts.
const RE_HEADING = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const RE_FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const RE_DIR_OPEN = /^\s{0,3}:::+\s*([A-Za-z][\w-]*)\s*(.*)$/;
const RE_DIR_CLOSE = /^\s{0,3}:::+\s*$/;
const RE_LIST = /^(\s*)([-*+]|\d{1,4}[.)])\s+(.*)$/;
const RE_SLIDES_LONE = /^\s*\{\s*slides\s*:[^{}\n]*\}\s*$/;
const ALIASES: Record<string, string> = {
  key: 'keyidea', idea: 'keyidea', warning: 'pitfall', trap: 'pitfall', q: 'question', answer: 'solution',
  sol: 'solution', figure: 'diagram', fig: 'diagram', explanation: 'explain',
  // a graph is a figure: the figure rules (F, S5, FP) read it as a diagram (ratings/graphs/SPEC.md 8.4)
  graph: 'diagram', chart: 'diagram', plot: 'diagram',
};

const RE_LOOSE = /\{\s*pin\s*:/i; // any attempt at a marker
const RE_LOOSE_ALL = /\{\s*pin\s*:[^{}\n]*\}?/gi;
const RE_LONE = /^\s*\{\s*pin\s*:[^{}\n]*\}\s*$/i; // a line holding only a marker, loosely
const RE_EXACT = /^\{pin:([a-z][a-z0-9-]*|none)\}$/;
const RE_ON_HEADING = /\s\{pin:[^{}]*\}(\s*\{#[^}]*\})?\s*$/;

const stripCode = (line: string) => line.replace(/(`+)[\s\S]*?\1/g, '');
// a line's text where a marker may be: outside inline code, without escaped braces
const markText = (line: string) => stripCode(line).replace(/\\\{/g, '');

/** What a marker's text breaks of the grammar, or '' when it is exact. */
function grammar(m: string): string {
  if (RE_EXACT.test(m)) return '';
  const body = m.replace(/^\{\s*pin\s*:/i, '').replace(/\}$/, '');
  if (!m.endsWith('}')) return `"${m}" is not closed with "}"`;
  if (body.includes(',')) return `${m}: one diagram id only (a comma list is reserved for a later version); pin the figure the steps read from and link the other with {{fig:id}}`;
  if (!body.trim()) return `${m}: the body is a diagram id or none`;
  if (/\s/.test(m)) return `${m}: no spaces inside the braces; write {pin:${body.trim().toLowerCase()}}`;
  if (/[A-Z]/.test(m)) return `${m}: lower case; write {pin:${body.trim().toLowerCase()}}`;
  return `${m}: the body is a diagram id ([a-z][a-z0-9-]*) or none`;
}

interface ScanMarker {
  line: number;
  applies: boolean; // the parser attaches it to a block (else FP3: another marker follows at once, or the file ends)
  why: string; // when it does not apply
}

interface Scan {
  problems: PinProblem[]; // FP1
  markers: ScanMarker[]; // well placed markers, in order
  occurrences: number;
}

/** The raw line scan of one file: FP1, and the well placed markers with their lines. */
export function scanPinLines(file: string, text: string): Scan {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const n = lines.length;
  const problems: PinProblem[] = [];
  const markers: ScanMarker[] = [];
  let occurrences = 0;
  for (const l of lines) occurrences += (markText(l).match(/\{\s*pin\s*:/gi) || []).length;
  if (!occurrences) return { problems, markers, occurrences };
  const fp1 = (k: number, msg: string) => problems.push({ file, line: k + 1, rule: 'FP1', level: 'error', msg });
  const blank = (k: number) => k < 0 || k >= n || lines[k].trim() === '';
  const has = (k: number) => RE_LOOSE.test(markText(lines[k]));
  const forbid = (a: number, b: number, where: string) => {
    for (let k = a; k <= b; k++) {
      if (!has(k)) continue;
      const only = markText(lines[k]).replace(RE_LOOSE_ALL, '').trim() === '';
      const count = (markText(lines[k]).match(/\{\s*pin\s*:/gi) || []).length;
      fp1(
        k,
        only && count > 1
          ? 'at most one pin marker per line'
          : `a pin marker is not allowed ${where}; put it at the end of a "##" or "###" heading or on its own line between top level blocks`,
      );
    }
  };
  // the top level blocks so far, for "between a figure and its note"
  const blocks: { kind: string; dir?: string }[] = [];
  const dirName = (l: string) => {
    const m = RE_DIR_OPEN.exec(l);
    return m && !RE_DIR_CLOSE.test(l) ? ALIASES[m[1].toLowerCase()] || m[1].toLowerCase() : '';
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
      blocks.push({ kind: 'code' });
      i = end + 1;
      continue;
    }
    // heading
    const hm = RE_HEADING.exec(line);
    if (hm) {
      const level = hm[1].length;
      const found = markText(line).match(RE_LOOSE_ALL) || [];
      if (found.length) {
        const bad = found.map(grammar).find(Boolean);
        if (level === 1) fp1(i, 'not on a "#" heading (a chapter is too long a stretch); put it on the "##" or "###" heading of the passage');
        else if (found.length > 1) fp1(i, 'a heading carries at most one pin marker');
        else if (bad) fp1(i, bad);
        else if (!RE_ON_HEADING.test(line) || (line.includes('{slides:') && line.indexOf('{slides:') > line.indexOf('{pin:'))) {
          fp1(i, 'on a heading the pin marker goes after {slides:...} and before {#id}: "### Title {slides:L1-14} {pin:p1-datapath} {#p1-trace}"');
        } else markers.push({ line: i + 1, applies: true, why: '' });
      }
      blocks.push({ kind: 'heading' });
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
      blocks.push({ kind: 'dir', dir: name });
      i = end + 1;
      continue;
    }
    // a marker on a line of its own
    if (RE_LONE.test(line)) {
      const m = line.trim();
      const before = problems.length;
      const bad = grammar(m);
      if (bad) fp1(i, bad);
      if (/^\s/.test(line)) fp1(i, 'a pin marker line starts at the first column');
      if (!blank(i - 1) || !blank(i + 1)) fp1(i, 'a pin marker line needs a blank line before and after it');
      // the next line that starts a block (a lone slide marker line starts none)
      let k = i + 1;
      while (k < n && (lines[k].trim() === '' || RE_SLIDES_LONE.test(lines[k]))) k++;
      const prev = blocks.length ? blocks[blocks.length - 1] : null;
      const next = k < n ? dirName(lines[k]) : '';
      if (k < n && RE_HEADING.test(lines[k])) fp1(i, 'directly above a heading; put the marker on the heading line, before {#id}');
      else if (next === 'terms') fp1(i, 'directly above :::terms (the terms block is not part of the page)');
      else if (prev && prev.kind === 'dir' && ((prev.dir === 'diagram' && next === 'explain') || (prev.dir === 'question' && next === 'solution'))) {
        fp1(i, `between a :::${prev.dir} and its :::${next}; put it before the :::${prev.dir}`);
      }
      if (problems.length === before) {
        const another = k < n && RE_LONE.test(lines[k]);
        markers.push({
          line: i + 1,
          applies: k < n && !another,
          why: another ? 'another pin marker follows at once, so this one keeps nothing' : 'nothing follows it in the file',
        });
      }
      blocks.push({ kind: 'marker' });
      i++;
      continue;
    }
    // display math
    if (line.trim().startsWith('$$')) {
      let j = i;
      if ((line.match(/\$\$/g) || []).length < 2) {
        j = i + 1;
        while (j < n && !lines[j].includes('$$')) j++;
      }
      const end = Math.min(j, n - 1);
      forbid(i, end, 'inside display math');
      blocks.push({ kind: 'math' });
      i = end + 1;
      continue;
    }
    // paragraph, list or table: up to a blank line, a heading, a directive, a
    // fence or a line holding only a pin marker (the parser starts a block there)
    const kind = RE_LIST.test(line) ? 'list' : line.trim().startsWith('|') ? 'table' : 'p';
    let j = i + 1;
    for (;;) {
      while (j < n && lines[j].trim() !== '' && !RE_HEADING.test(lines[j]) && !RE_DIR_OPEN.test(lines[j]) && !RE_FENCE.test(lines[j]) && !RE_LONE.test(lines[j])) j++;
      if (kind !== 'list') break;
      let k = j;
      while (k < n && lines[k].trim() === '') k++;
      if (k > j && k < n && (RE_LIST.test(lines[k]) || /^\s+\S/.test(lines[k])) && !RE_LONE.test(lines[k])) {
        j = k + 1;
        continue;
      }
      break;
    }
    forbid(i, j - 1, kind === 'list' ? 'inside a list' : kind === 'table' ? 'inside a table' : 'inside a paragraph (a marker in running text is removed and never applies)');
    blocks.push({ kind });
    i = j;
  }
  return { problems, markers, occurrences };
}

/* ------------------------------------------------------------ the model */

// undefined means missing. null means the diagram exists without usable dimensions.
type DiagramSize = (id: string) => FigureSize | null | undefined;

export function pinDiagramSizes(content: string): DiagramSize {
  return (id) => {
    if (!/^[a-z][a-z0-9-]*$/.test(id)) return undefined;
    const file = path.join(content, 'diagrams', `${id}.svg`);
    return fs.existsSync(file) ? svgFigureSize(fs.readFileSync(file, 'utf8')) : undefined;
  };
}

const NO_ELEMENT = new Set<Block['t']>(['meta', 'terms', 'hr']);

export interface PinModel {
  items: PinItem[];
  fileOf: string[]; // per item
  blockOf: (Block | null)[]; // per item: the block (null for a group heading made up for content before any "#")
  headOf: string[]; // per item: the id of the nearest heading at or above it ("##", "###" or "#")
  drawable: ReadonlySet<string>;
  result: ReturnType<typeof buildPinStretches>;
}

/** The top level elements of the page from its part files, grouped as content.ts groups them, and the stretches over them. */
export function pinModel(files: PinFile[], diagramSize?: DiagramSize): PinModel {
  const items: PinItem[] = [];
  const drawable = new Set<string>();
  const fileOf: string[] = [];
  const blockOf: (Block | null)[] = [];
  const headOf: string[] = [];
  const used = new Set<string>();
  const uid = (want: string) => {
    let id = want;
    let k = 2;
    while (used.has(id)) id = `${want}-${k++}`;
    used.add(id);
    return id;
  };
  const parts = files.map(({ file, text }) => ({ file, blocks: parseMarkdown(text) }));
  for (const { blocks } of parts) for (const b of blocks) {
    if (!b.aid) continue;
    if (used.has(b.aid)) delete b.aid;
    else used.add(b.aid);
  }
  let chapter = '';
  let section = '';
  let head = '';
  let nb = 0;
  let carry: string | undefined;
  const widgetCount = new Map<string, number>();
  const push = (file: string, b: Block | null, it: PinItem) => {
    items.push({ ...it, part: file });
    fileOf.push(file);
    blockOf.push(b);
    headOf.push(head);
  };
  for (const { file, blocks } of parts) {
    for (const b of blocks) {
      if (b.t === 'terms') {
        if (b.pin !== undefined) carry = b.pin; // content.ts passes it to the next block
        continue;
      }
      if (carry !== undefined) {
        if (b.pin === undefined) b.pin = carry;
        carry = undefined;
      }
      if (b.t === 'heading' && b.level <= 2) {
        const id = b.aid || uid(slugify(b.text));
        if (b.level === 1) {
          chapter = id;
          section = '';
        } else {
          if (!chapter) chapter = uid('notes');
          section = id;
        }
        head = id;
        push(file, b, { id, secId: id, shown: true, level: b.level, pin: b.level === 2 ? b.pin : undefined });
        continue;
      }
      if (!chapter) {
        chapter = uid('notes');
        head = chapter;
        push(file, null, { id: chapter, secId: chapter, shown: true, level: 1 });
      }
      let id = b.aid || `b${++nb}`;
      if (b.t === 'heading') id = b.aid || uid(slugify(b.text));
      if (b.t === 'widget') {
        const n = (widgetCount.get(b.widget) ?? 0) + 1;
        widgetCount.set(b.widget, n);
        id = `widget-${b.widget}${n === 1 ? '' : `-${n}`}`;
      }
      if (b.t === 'heading') head = id;
      let figureHeight: number | undefined;
      if (b.t === 'figure') {
        const size = b.graph
          ? (b.graph.src.trim() ? graphFigureSize(b.graph.src) : undefined)
          : (diagramSize ? diagramSize(b.id) : null);
        if (size !== undefined) {
          drawable.add(b.id);
          figureHeight = estimatePinFigureHeight(size);
        }
      }
      push(file, b, {
        id,
        secId: section || chapter,
        shown: !NO_ELEMENT.has(b.t),
        level: b.t === 'heading' ? 3 : undefined,
        pin: b.pin,
        fig: b.t === 'figure' ? b.id : undefined,
        figureHeight,
        block: b,
      });
    }
  }
  return { items, fileOf, blockOf, headOf, drawable, result: buildPinStretches(items, (id) => drawable.has(id)) };
}

// words of a block for FP5, with a question's solution (one long question
// with its solution is a single block; the word floor lets it pass)
function wordsOf(b: Block | null): number {
  if (!b) return 0;
  const t = b.t === 'qa' ? `${plainBlocks([b])} ${plainBlocks(b.solution || [])}` : plainBlocks([b]);
  return t.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

// A prose estimate for three screens, since the writer's checker has no layout.
const FAR_WORDS = 600;
const IMPLICIT_REUSE = /\b(?:(?:this|that|the same|the earlier|the preceding) (?:figure|diagram|graph|machine|datapath|tree|circuit)|the (?:figure|diagram|graph|machine|datapath|tree|circuit) (?:above|earlier))\b/i;

function pinStats({ items, drawable, result }: PinModel) {
  const counts = { writer: 0, 'auto-ref': 0, 'auto-trailing': 0 };
  for (const stretch of result.stretches) counts[stretch.origin]++;
  let body = 0;
  let covered = 0;
  for (const item of items) {
    if (!item.shown || !isPinBodyBlock(item.block)) continue;
    body++;
    if (result.stretchOf[item.id] !== undefined) covered++;
  }
  const figureCount = drawable.size;
  const pct = body ? (100 * covered / body).toFixed(1) : '0.0';
  const stretches = (count: number, origin: string) => `${count} ${origin} stretch${count === 1 ? '' : 'es'}`;
  const summary = [
    `${figureCount} figure${figureCount === 1 ? '' : 's'}`,
    stretches(counts.writer, 'writer'),
    stretches(counts['auto-ref'], 'auto-ref'),
    stretches(counts['auto-trailing'], 'auto-trailing'),
    `${covered}/${body} body blocks covered (${pct}%)`,
  ].join(', ');
  return { summary, counts, figureCount, body, covered };
}

function writerWorkList({ items, fileOf, blockOf, headOf, drawable, result }: PinModel): string[] {
  const advice: string[] = [];
  const seen = new Set<string>();
  const figures = new Map<string, { heading: string; words: number }>();
  let words = 0;
  let nearby = '';
  for (const [k, item] of items.entries()) {
    const block = blockOf[k];
    const heading = headOf[k];
    if (item.level === 1) nearby = '';
    if (item.fig && drawable.has(item.fig)) {
      figures.set(item.fig, { heading, words });
      nearby = item.fig;
    }
    if (!item.shown || !block || item.level) continue;

    const refs = result.references[k];
    if (refs.length === 1) nearby = refs[0];
    else if (refs.length > 1) nearby = '';

    const prose = block.t === 'p' || block.t === 'list' || block.t === 'steps' || block.t === 'qa' || block.t === 'table' ||
      (block.t === 'callout' && block.kind !== 'explain');
    if (!prose) continue;
    const copy = plainBlocks([block]).replace(/\s+/g, ' ').trim();
    const at = words;
    words += copy.split(/\s+/).length;
    if (result.explicitSuppression[k] || result.stretchOf[item.id] !== undefined) continue;

    const linked = refs.length === 1;
    const fig = linked || (!refs.length && IMPLICIT_REUSE.test(copy)) ? nearby : '';
    const drawn = figures.get(fig);
    const key = `${heading}:${fig}`;
    if (drawn && (heading !== drawn.heading || at - drawn.words >= FAR_WORDS) && !seen.has(key)) {
      seen.add(key);
      const hint = linked ? 'Check whether the figure is needed through the passage' : 'Check the intended figure, then link it or add a writer pin';
      advice.push(`${fileOf[k]} #${heading} (#${item.id}): ${fig}${linked ? '' : ' (possible unlinked reuse)'}. "${copy.slice(0, 115)}" ${hint}.`);
    }
  }
  return advice;
}

/* ------------------------------------------------------------ the rules */

/** Writer rules, stretch counts and optional advice in config.parts order. */
export function checkPinMarkers(files: PinFile[], diagramSize?: DiagramSize) {
  const scans = files.map((f) => scanPinLines(f.file, f.text));
  const markers = scans.reduce((n, s) => n + s.occurrences, 0);
  const problems: PinProblem[] = scans.flatMap((s) => s.problems);
  const model = pinModel(files, diagramSize);
  const { items, fileOf, blockOf, drawable, result } = model;
  const { stretches, marks, forward, empty } = result;
  const forwardAt = new Set(forward.map((f) => f.at));
  const emptyAt = new Set(empty.map((a) => a));
  const isHeading = (k: number) => !!items[k].level;
  const indexOf = new Map(items.map((it, k) => [it.id, k] as const));
  const writerStretches = stretches.filter((s) => s.origin === 'writer');
  const optionalStops = marks.filter((m) => m.kind === 'none' && !m.inForce);
  const stopAt = new Set(optionalStops.map((m) => m.item));
  const withoutStops = optionalStops.length
    ? buildPinStretches(items.map((it, k) => stopAt.has(k) ? { ...it, pin: undefined } : it), (id) => drawable.has(id))
    : null;
  const suppressedBy = new Set<number>();
  for (const span of withoutStops?.stretches ?? []) {
    if (span.origin === 'writer') continue;
    for (const id of span.ids) {
      const j = result.scopeOf[indexOf.get(id)!];
      if (j !== undefined) suppressedBy.add(marks[j].item);
    }
  }

  files.forEach((f, fi) => {
    const scan = scans[fi];
    if (scan.problems.length) return; // FP1 first
    const add = (line: number, rule: string, level: 'error' | 'warn', msg: string) => problems.push({ file: f.file, line, rule, level, msg });
    // markers that apply, in order, against the blocks that carry a pin
    const applied = scan.markers.filter((m) => m.applies);
    const mine = marks.filter((m) => fileOf[m.item] === f.file);
    const lineOf = (m: PinMarkInfo) => applied[mine.indexOf(m)]?.line ?? 0;
    for (const m of scan.markers) if (!m.applies) add(m.line, 'FP3', 'error', `an empty stretch: ${m.why}`);
    for (const m of mine) {
      const line = lineOf(m);
      if (m.kind === 'unknown') add(line, 'FP2', 'error', `{pin:${m.pin}} names no :::diagram of this project (a figure of another page of the course cannot be pinned)`);
      else if (m.kind === 'fig' && forwardAt.has(m.at)) add(line, 'FP4', 'error', `{pin:${m.pin}}: the figure comes after the end of this stretch; a passage keeps a figure the reader has already reached`);
      else if (m.kind === 'fig' && (emptyAt.has(m.at) || !m.blocks)) {
        add(line, 'FP3', 'error', `{pin:${m.pin}} keeps nothing: a heading follows at once, or the figure is the last block of its own stretch`);
      }
      if (m.kind === 'none' && !m.inForce && !suppressedBy.has(m.item)) add(line, 'FP8', 'warn', '{pin:none} where no figure is in force changes nothing');
      else if (m.kind === 'fig' && m.inForce === m.pin) add(line, 'FP8', 'warn', `{pin:${m.pin}} is already in force here and changes nothing`);
    }
    // the stretches that start in this file, each with the line of the marker that made it
    const own = writerStretches.filter((s) => fileOf[indexOf.get(s.first)!] === f.file);
    const lineOfStretch = (s: PinStretch) => {
      const m = mine.find((x) => x.stretches.includes(s.i));
      return m ? lineOf(m) : 0;
    };
    for (const s of own) {
      const ks = s.ids.map((id) => indexOf.get(id)!);
      const body = ks.filter((k) => !isHeading(k));
      if (!body.length) continue; // only headings: FP3 above
      const words = ks.reduce((n, k) => n + wordsOf(blockOf[k]), 0);
      if (body.length < PIN_MIN_BLOCKS && words < PIN_MIN_WORDS) {
        add(lineOfStretch(s), 'FP5', 'warn', `the stretch of ${s.fig} has ${body.length} block(s) and ${words} words: too short to hold a figure beside (a pin that flashes by)`);
      }
      if (!s.own && !body.slice(0, NAME_WITHIN).some((k) => result.references[k].includes(s.fig))) {
        add(lineOfStretch(s), 'FP6', 'warn', `the stretch keeps ${s.fig} from outside it but does not name it ({{fig:${s.fig}}}) in its first ${NAME_WITHIN} blocks; say what to look at this time`);
      }
      if (s.ids.length > MAX_BLOCKS) add(lineOfStretch(s), 'FP7', 'warn', `the stretch of ${s.fig} runs over ${s.ids.length} top level blocks (more than ${MAX_BLOCKS}); end it where the text stops reading the figure`);
    }
    if (own.length > MAX_STRETCHES) add(lineOfStretch(own[MAX_STRETCHES]), 'FP7', 'warn', `${own.length} stretches in ${f.file} (more than ${MAX_STRETCHES}): pin a figure only where a passage keeps reading it`);
  });
  return {
    problems, markers, stretches: stretches.length,
    writer: writerStretches.length, auto: stretches.length - writerStretches.length,
    ...pinStats(model), workList: writerWorkList(model),
  };
}

/* ------------------------------------------------------------ qa facts */

/**
 * The section pin line of publish.ts --qa-facts (SPEC 9.4): the stretches of
 * the browser checks, by heading, with bounds of representative auto stretches.
 */
export function pinFacts(files: PinFile[], diagramSize?: DiagramSize): string {
  const model = pinModel(files, diagramSize);
  const { items, fileOf, headOf, blockOf, result } = model;
  const S = result.stretches;
  const { summary } = pinStats(model);
  if (!S.length) return `${summary}. (Checks 97 to 120 use the section pin fixture.)`;
  const at = new Map(items.map((it, k) => [it.id, k] as const));
  const figAt = new Map<string, number>();
  items.forEach((it, k) => {
    if (it.fig && !figAt.has(it.fig)) figAt.set(it.fig, k);
  });
  const under = (s: PinStretch) => headOf[at.get(s.first)!] || s.secId;
  const parts: string[] = [];
  const own = S.find((s) => s.own);
  if (own) parts.push(`<ownpin> ${own.fig} under #${under(own)} (figure in its own section)`);
  const far = S.find((s) => s.origin === 'writer' && (
    !s.own && items[figAt.get(s.fig)!].secId !== s.secId && fileOf[figAt.get(s.fig)!] === fileOf[at.get(s.first)!]
  ));
  if (far) parts.push(`<farpin> ${far.fig} under #${under(far)} (figure from an earlier section)`);
  const adj = S.find((s, k) => s.origin === 'writer' && S[k + 1]?.origin === 'writer' && S[k + 1].adj && S[k + 1].fig !== s.fig);
  if (adj) {
    const nx = S[adj.i + 1];
    parts.push(`<adjpins> #${under(adj)} (${adj.fig}) then #${under(nx)} (${nx.fig})`);
  }
  const chain = S.find((s, k) => s.origin === 'writer' && S[k + 1]?.origin === 'writer' && S[k + 1].chain === s.chain && s.chain === s.i);
  if (chain) {
    const rest = S.filter((s) => s.origin === 'writer' && s.chain === chain.i && s.i !== chain.i).map((s) => `#${under(s)}`);
    parts.push(`<chain> #${under(chain)} and ${rest.join(', ')} (${chain.fig})`);
  }
  const other = S.find((s) => fileOf[figAt.get(s.fig)!] !== fileOf[at.get(s.first)!]);
  if (other) parts.push(`other part: ${other.fig} under #${under(other)}`);
  const missing = ['<ownpin>', '<farpin>', '<adjpins>', '<chain>'].filter((t) => !parts.some((p) => p.startsWith(t)));
  const tail = missing.length ? `; none for ${missing.join(', ')} (those checks run on the section pin fixture)` : '';
  const excerpt = (id: string) => {
    const block = blockOf[at.get(id)!];
    return block ? plainBlocks([block]).replace(/\s+/g, ' ').trim().slice(0, 88) : '';
  };
  const samples = [
    ...S.filter((s) => s.origin === 'auto-ref').slice(0, 5),
    ...S.filter((s) => s.origin === 'auto-trailing').slice(0, 5),
  ];
  const auto = samples.map((s) => {
    const range = s.first === s.last
      ? `#${s.first} "${excerpt(s.first)}" (one block)`
      : `#${s.first} "${excerpt(s.first)}" to #${s.last} "${excerpt(s.last)}"`;
    const label = s.origin === 'auto-trailing' ? 'auto-trailing' : 'autopin';
    return `<${label}> ${s.fig} under #${under(s)} (${fileOf[at.get(s.first)!]}): ${range}`;
  });
  return [summary + '.', parts.length ? parts.join('; ') + tail : tail.replace(/^; /, ''), ...auto].filter(Boolean).join('\nqa    ');
}

if (import.meta.main) {
  const { projectEnv: env } = await import('./active-project.ts');
  const files = env.config.parts.flatMap(({ file }) => {
    const name = `${file}.md`;
    const source = path.join(env.content, name);
    return fs.existsSync(source) ? [{ file: name, text: fs.readFileSync(source, 'utf8') }] : [];
  });
  const checked = checkPinMarkers(files, pinDiagramSizes(env.content));
  for (const p of checked.problems) console.log(`${p.level} ${p.file}${p.line ? `:${p.line}` : ''}: ${p.msg} (${p.rule})`);
  console.log(`pin-markers: ${checked.markers} pin marker(s), ${checked.summary}`);
  console.log('Writer work list');
  for (const line of checked.workList) console.log(`  ${line}`);
  if (!checked.workList.length) console.log('  No candidates');
  process.exitCode = Number(checked.problems.some((p) => p.level === 'error'));
}
