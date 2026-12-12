// Markdown + directive parser for the notes format (see WRITING_BRIEF.md, Deliverable 2).
// Small, regular, and forgiving about blank lines, trailing spaces and missing titles.
// Also the two marker grammars of the format and their pure cores: slide
// markers {slides:...} with the slide map (buildSlideMap), and pin markers
// {pin:...} with the section pin stretches (buildPinStretches). This file
// must stay free of imports: the node checks and scripts load it as is.

export type Inline =
  | { t: 'text'; v: string }
  | { t: 'code'; v: string }
  | { t: 'math'; v: string; d?: boolean }
  | { t: 'strong'; c: Inline[] }
  | { t: 'em'; c: Inline[] }
  | { t: 'link'; href: string; c: Inline[] } // external, or internal when href starts with '#'
  | { t: 'ref'; kind: 'fig' | 'q'; id: string } // {{fig:id}} and {{q:id}}
  | { t: 'cloze'; c: Inline[] }; // ==answer==, only inside :::recap

export interface Cell {
  inl: Inline[];
  mark?: 'fault' | 'hit';
}

export interface ListItem {
  inl: Inline[];
  children: Block[];
}

export type CalloutKind = 'keyidea' | 'formula' | 'pitfall' | 'example' | 'explain' | 'note';

// One row of a ":::terms" table (round 3 plan, contract L1). `target` is the
// "Defined at" id without its "#"; `def` is the card text as written (inline
// markdown, may hold $...$), empty on a hide row.
export interface TermRow {
  term: string;
  aliases: string[];
  target: string;
  def: string;
  hide: boolean;
}

export type Block = (
  | { t: 'heading'; level: 1 | 2 | 3; text: string; inl: Inline[]; id?: string }
  | { t: 'p'; inl: Inline[] }
  | { t: 'math'; v: string }
  | { t: 'code'; lang: string; v: string }
  | { t: 'list'; ordered: boolean; start: number; items: ListItem[] }
  | { t: 'table'; align: ('left' | 'center' | 'right' | null)[]; head: Cell[]; rows: Cell[][]; trace: boolean }
  | { t: 'callout'; kind: CalloutKind; title: string; titleInl: Inline[]; body: Block[] }
  | {
      t: 'figure';
      id: string;
      caption: Inline[];
      captionText: string;
      explain: Block[] | null;
      opts: Record<string, string>; // ":::diagram <id> key=value", for example layout=split
      n?: number;
      kind?: 'graph'; // a ":::graph" (ratings/graphs/SPEC.md 3.1); a diagram has none
      graph?: GraphBlock;
    }
  | {
      t: 'qa';
      title: string;
      titleInl: Inline[];
      question: Block[];
      solution: Block[] | null;
      n?: number;
      qid?: string; // "q<n>", changes when questions are added; use key for anything stored
      key?: string; // stable: the explicit {#id}, else "q-" + slug of the title
    }
  | { t: 'steps'; title: string; titleInl: Inline[]; body: Block[] }
  | { t: 'recap'; title: string; titleInl: Inline[]; body: Block[] }
  | { t: 'meta'; kind: 'overview' | 'related'; rows: { label: string; inl: Inline[] }[] }
  | { t: 'widget'; widget: string; params: Record<string, string>; note: Block[]; domId?: string }
  | { t: 'terms'; rows: TermRow[] } // never rendered; content.ts lifts it out of the document
  | { t: 'hr' }
) & { bid?: string; aid?: string; sl?: SlideSet; pin?: PinMark };
// aid = explicit {#id}; content.ts sets bid = aid when present.
// sl = a slide marker that starts at this block (top level only): the marker
// on a heading line, or a standalone "{slides:...}" line right before the
// block. Absent means the block inherits the scope of the marker before it.
// pin = a pin marker that starts at this block (top level only), placed the
// same two ways; its scope is a stretch (see "pins" below), not sticky.

/* ------------------------------------------------------------------ slides
   Slide markers (ratings/slides-proposal-fable.md, section 3.2):
     {slides:none}            the passage is not on the slides
     {slides:KEY(,KEY)*}      KEY is <lecture id>-<n> (L6-12, L7-40), or a range L7-40..42
                              in one lecture. A lecture id is 1 to 4 letters and a number
                              0 to 99 (L3, W12, CH4, M0); whether the slide exists is decided
                              by web-content/slides/index.json.
   Placed at the end of a heading line (before any "{#id}") or alone on a
   line between top level blocks. The scope is sticky until the next marker.
   A marker anywhere else is removed so it never shows; it does not apply
   (scripts/check-content.ts reports it). */

export type SlideSet = string[]; // expanded keys in order, the first is shown first; [] means none

const RE_SLIDES_AT = /^\{\s*slides\s*:([^{}\n]*)\}/;
const RE_SLIDES_ALL = /\{\s*slides\s*:([^{}\n]*)\}/g; // only with String.replace
const RE_SLIDES_LINE = /^\s*\{\s*slides\s*:([^{}\n]*)\}\s*$/;
const RE_SLIDE_KEY = /^([A-Z]{1,4}(?:0|[1-9]\d?))-0*(\d+)$/i;
const RE_SLIDE_PART = /^([A-Z]{1,4}(?:0|[1-9]\d?))-0*(\d+)(?:\s*\.\.\s*(?:([A-Z]{1,4}(?:0|[1-9]\d?))-)?0*(\d+))?$/i;
const MAX_SLIDE_RANGE = 99;

// "L8-12", "l8-012" to "L8-12"; null when it is not a slide key.
export function normSlideKey(k: string): string | null {
  const m = RE_SLIDE_KEY.exec(String(k).trim());
  if (!m) return null;
  const n = parseInt(m[2], 10);
  return n >= 1 ? `${m[1].toUpperCase()}-${n}` : null;
}

// The slide key an image file stands for: the file name without ".webp", as a
// slide key ("L6-1.webp" and "l6-01.webp" are L6-1; "panel-page.webp" is none).
// The page (content.ts) and the release check S9 (slide-audit.ts) both find a
// slide's image by this one rule, whatever index.json says (finding M3 of review 2).
export function slideImageKey(file: string): string | null {
  const base = String(file).split('/').pop() || '';
  return /\.webp$/i.test(base) ? normSlideKey(base.replace(/\.webp$/i, '')) : null;
}

// The body of a marker ("L8-14..16,L8-20" or "none") to its expanded keys,
// duplicates dropped. null when malformed. Tolerant of spaces, letter case
// and zero padding (the checker holds writers to the exact grammar).
export function parseSlideSet(body: string): SlideSet | null {
  const s = String(body).trim();
  if (/^none$/i.test(s)) return [];
  if (!s) return null;
  const out: string[] = [];
  for (const raw of s.split(',')) {
    const m = RE_SLIDE_PART.exec(raw.trim());
    if (!m) return null;
    const lec = m[1].toUpperCase();
    const a = parseInt(m[2], 10);
    let b = a;
    if (m[4] !== undefined) {
      if (m[3] && m[3].toUpperCase() !== lec) return null;
      b = parseInt(m[4], 10);
    }
    if (a < 1 || b < a || b - a > MAX_SLIDE_RANGE) return null;
    for (let n = a; n <= b; n++) {
      const key = `${lec}-${n}`;
      if (!out.includes(key)) out.push(key);
    }
  }
  return out;
}

// A line that holds only a marker: { set } (set is null when malformed), or
// null when the line is something else.
export function slideMarkerLine(line: string): { set: SlideSet | null } | null {
  const m = RE_SLIDES_LINE.exec(line);
  return m ? { set: parseSlideSet(m[1]) } : null;
}

// Removes every marker from a line of text. Returns the rest and the set of
// the first well formed marker (undefined when there is none).
export function takeSlides(text: string): [string, SlideSet | undefined] {
  if (text.indexOf('{') === -1) return [text, undefined];
  let set: SlideSet | undefined;
  const rest = text.replace(RE_SLIDES_ALL, (_m, body: string) => {
    if (set === undefined) {
      const p = parseSlideSet(body);
      if (p) set = p;
    }
    return '';
  });
  return [rest, set];
}

// Pure core of the slide map (content.ts feeds it the document; the node test
// feeds it a fixture). Items are the top level elements of the article in
// document order: chapter and section headings and the blocks under them.
export interface SlideItem {
  id: string; // DOM id of the element
  secId: string; // id of the chapter intro or section it belongs to
  sl?: SlideSet; // a marker starts here
  shown: boolean; // has an element in the reading flow (meta, terms and hr do not)
  heading?: boolean;
  text?: () => string; // plain text, read only for the excerpt of a place
}

export interface SlideMapRun {
  i: number; // index in the runs array
  first: string; // DOM id of the first element
  last: string; // DOM id of the last element
  ids: string[]; // every element of the run, in order
  set: SlideSet; // [] means notes only
  secId: string;
}

export interface SlideMapPlace {
  bid: string; // DOM id where the place starts
  secId: string;
  excerpt: string; // first words of the passage
  run: number; // index of the first run of the place
}

function clipWords(s: string, n: number): string {
  const t = s.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  const sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.]+$/, '') + '...';
}

// Resolves the sticky scope of every item, merges consecutive shown items
// with the same set inside one section into runs, and lists for every slide
// the places it is explained. A place starts where a run holds the slide and
// the run before it (in the same section) does not. Keys for which `known`
// returns false are dropped from the sets and listed in `unknown`.
export function buildSlideMap(
  items: SlideItem[],
  known?: (key: string) => boolean,
): { runs: SlideMapRun[]; places: Record<string, SlideMapPlace[]>; runOf: Record<string, number>; unknown: string[] } {
  const runs: SlideMapRun[] = [];
  const places: Record<string, SlideMapPlace[]> = {};
  const runOf: Record<string, number> = {};
  const unknown: string[] = [];
  const textOf = new Map<string, SlideItem>();
  let cur: SlideSet = [];
  let run: SlideMapRun | null = null;
  for (const it of items) {
    if (it.sl !== undefined) {
      cur = known
        ? it.sl.filter((k) => {
            if (known(k)) return true;
            if (!unknown.includes(k)) unknown.push(k);
            return false;
          })
        : it.sl.slice();
    }
    if (!it.shown || !it.id) continue;
    textOf.set(it.id, it);
    if (run && run.secId === it.secId && run.set.join(',') === cur.join(',')) {
      run.ids.push(it.id);
      run.last = it.id;
    } else {
      run = { i: runs.length, first: it.id, last: it.id, ids: [it.id], set: cur, secId: it.secId };
      runs.push(run);
    }
    runOf[it.id] = run.i;
  }
  const excerptOf = (r: SlideMapRun): string => {
    let fallback = '';
    for (const id of r.ids) {
      const it = textOf.get(id);
      const t = it && it.text ? it.text().trim() : '';
      if (!t) continue;
      if (!it!.heading) return clipWords(t, 110);
      if (!fallback) fallback = t;
    }
    return clipWords(fallback, 110);
  };
  for (const r of runs) {
    const prev = r.i > 0 ? runs[r.i - 1] : null;
    for (const key of r.set) {
      if (prev && prev.secId === r.secId && prev.set.includes(key)) continue;
      if (!places[key]) places[key] = [];
      places[key].push({ bid: r.first, secId: r.secId, excerpt: excerptOf(r), run: r.i });
    }
  }
  return { runs, places, runOf, unknown };
}

// The slide a notes only passage falls back to (shown dimmed): the primary
// slide of the nearest earlier run of the same lecture, counting only slides
// of that lecture, so the slide card never keeps a slide of another lecture
// after a jump. `keep` is that run's slides of the lecture (a slide the reader
// stepped to inside it stays when the reading runs on into the notes only
// passage). Before any slide of its lecture, `first(lec)` (the deck's first
// slide), else ''. Runs that map to slides get { key: '', keep: [] }.
export function notesOnlyFallbacks(
  runs: { set: SlideSet; lec: string }[],
  lecOf: (key: string) => string,
  first?: (lec: string) => string | undefined,
): { key: string; keep: string[] }[] {
  const last: Record<string, { key: string; keep: string[] }> = {};
  return runs.map((r) => {
    if (r.set.length) {
      const keep = r.set.filter((k) => lecOf(k) === r.lec);
      if (keep.length) last[r.lec] = { key: keep[0], keep };
      return { key: '', keep: [] };
    }
    const b = last[r.lec];
    if (b) return b;
    const f = first ? first(r.lec) || '' : '';
    return { key: f, keep: f ? [f] : [] };
  });
}

/* -------------------------------------------------------------------- pins
   Pin markers (subjects/comparc-a/ratings/section-pins/SPEC.md, sections 2
   and 9.1): the writer keeps one figure in the side panel beside a stretch
   of text.
     {pin:<diagram id>}       keep that figure beside this stretch
     {pin:none}               no figure beside this stretch
   On a "##" or "###" heading (after any {slides:...}, before {#id}) the
   stretch is the heading's section; on a line of its own it runs from the
   next block to the next heading or the next lone pin marker. The innermost
   marker decides. A marker anywhere else is removed so it never shows and
   does not apply (scripts/pin-markers.ts reports it, rule FP1). The parser
   forgives spaces and letter case; the checker holds writers to the exact
   grammar. */

export type PinMark = string; // a diagram id; '' means none

const RE_PIN_AT = /^\{\s*pin\s*:([^{}\n]*)\}/i;
const RE_PIN_ALL = /\{\s*pin\s*:([^{}\n]*)\}/gi; // only with String.replace
const RE_PIN_LINE = /^\s*\{\s*pin\s*:([^{}\n]*)\}\s*$/i;
const RE_PIN_CUT = /\s*\{\s*pin\s*:[^{}\n]*\}/gi; // a marker and the space before it
const RE_PIN_ID = /^[a-z][a-z0-9-]*$/i;

// The body of a marker: 'none' gives '', a diagram id gives the id (lower
// case), anything else (empty, a comma list, a bad id) null.
export function parsePinBody(body: string): PinMark | null {
  const s = String(body).trim();
  if (/^none$/i.test(s)) return '';
  return RE_PIN_ID.test(s) ? s.toLowerCase() : null;
}

// A line that holds only a pin marker: { pin } (pin is null when malformed),
// or null when the line is something else.
export function pinMarkerLine(line: string): { pin: PinMark | null } | null {
  const m = RE_PIN_LINE.exec(line);
  return m ? { pin: parsePinBody(m[1]) } : null;
}

// Removes every pin marker from a line of text. Returns the rest and the
// first well formed marker (undefined when there is none).
export function takePin(text: string): [string, PinMark | undefined] {
  if (text.indexOf('{') === -1) return [text, undefined];
  let pin: PinMark | undefined;
  const rest = text.replace(RE_PIN_ALL, (_m, body: string) => {
    if (pin === undefined) {
      const p = parsePinBody(body);
      if (p !== null) pin = p;
    }
    return '';
  });
  return [rest, pin];
}

// The text the line based scripts read (slide-audit.ts, explain-checks.ts):
// a lone marker line becomes an empty line and a marker on a heading line is
// cut out; fenced code is untouched and the line count is kept, so their
// rules and line numbers see exactly what they saw before pin markers.
export function withoutPinMarkers(src: string): string {
  if (!/\{\s*pin\s*:/i.test(src)) return src;
  let fence = '';
  return src
    .split('\n')
    .map((line) => {
      if (fence) {
        if (line.trim().startsWith(fence)) fence = '';
        return line;
      }
      const fm = RE_FENCE.exec(line);
      if (fm) {
        fence = fm[1].slice(0, 3);
        return line;
      }
      if (RE_PIN_LINE.test(line)) return '';
      if (RE_HEADING.test(line)) return line.replace(RE_PIN_CUT, '');
      return line;
    })
    .join('\n');
}

// Pure core of the section pins (content.ts feeds it the document; the
// checker and the node test feed it parsed files). Items are the top level
// elements of the article in document order, like SlideItem.
export interface PinItem {
  id: string; // DOM id of the element
  secId: string; // the chapter intro or section it lies in
  shown: boolean; // has an element in the reading flow
  level?: 1 | 2 | 3; // a heading of that level (the group's own heading, or a ### block)
  pin?: PinMark; // a marker starts here
  fig?: string; // this item is the figure with this id
  figureHeight?: number; // estimated desktop drawing height, in px
  part?: string; // source part, which bounds a trailing passage
  block?: Block; // visible content used to infer a pin
}

type PinWalk = 'steps' | 'table';

interface RefPinEvidence {
  references: number; // distinct blocks or list items naming the figure
  walk?: PinWalk; // a substantial walkthrough following a reference
}

interface TrailingPinEvidence {
  blocks: number;
  words: number;
  longBlock?: Block['t'];
}

const TRAILING_MIN_BLOCKS = 3;
const TRAILING_MIN_WORDS = 180;
const PIN_MIN_FIGURE_HEIGHT = 160;
export const PIN_MIN_BLOCKS = 3;
export const PIN_MIN_WORDS = 120;
const PIN_MIN_STEPS = 3;
const PIN_MIN_REFERENCES = 2;
const PIN_MAX_GAP = 2;

interface PinBlockEvidence {
  refs: Map<string, number>;
  words: number;
  walk?: PinWalk;
  namedWalk?: PinWalk;
  list: boolean;
  setup: boolean;
  introducesList: boolean;
  cue: boolean;
}

const PIN_WALK_CUE = /\b(?:read|reads|reading|follow|trace|tracks?|derive|expressing|count|look|using|use|from)\b.*\bFigure\b|\bFigure\b.*\b(?:step|trace|row|column|walk|derive|read|follow)\w*/i;

/** Same-page figure links, including links that set graph sliders. */
function pinFigureLink(href: string): string | undefined {
  return /^#fig:([a-z][a-z0-9-]*)(?:\?[^#]*)?$/.exec(href)?.[1];
}

// The reading flow has a single DOM block for a list, a table or a card.
// Count separate list items and blocks inside cards as evidence, while using
// the containing DOM block as the stretch boundary.
function inspectPinBlock(block: Block): PinBlockEvidence {
  const units: Set<string>[] = [];
  const text: string[] = [];
  const evidence: PinBlockEvidence = { refs: new Map(), words: 0, list: false, setup: false, introducesList: false, cue: false };
  let named = false;
  const read = (nodes: Inline[], unit: Set<string>): string => nodes.map((n): string => {
    if (n.t === 'ref' && n.kind === 'fig') {
      unit.add(n.id);
      named = true;
      return 'Figure';
    }
    if (n.t === 'link') {
      const fig = pinFigureLink(n.href);
      if (fig) {
        unit.add(fig);
        named = true;
      }
      // Count the link destination, and use its label for the word count.
      return (fig ? 'Figure ' : '') + plainInline(n.c);
    }
    if (n.t === 'strong' || n.t === 'em') return read(n.c, unit);
    return n.t === 'text' || n.t === 'code' ? n.v : ' ';
  }).join('');
  const newUnit = () => {
    const unit = new Set<string>();
    units.push(unit);
    return unit;
  };
  const add = (nodes: Inline[], unit = newUnit()) => text.push(read(nodes, unit));
  const walk = (kind: PinWalk, hasName: boolean) => {
    evidence.walk ??= kind;
    if (hasName) evidence.namedWalk ??= kind;
  };
  const visit = (b: Block, unit?: Set<string>, inSteps = false) => {
    switch (b.t) {
      case 'p':
      case 'heading':
        add(b.inl, unit);
        break;
      case 'list': {
        const substantial = b.items.length >= PIN_MIN_STEPS;
        if (substantial) evidence.list = true;
        let namesWalk = false;
        b.items.forEach((item, i) => {
          const own = newUnit();
          add(item.inl, own);
          for (const child of item.children) visit(child, own);
          if (i === b.items.length - PIN_MIN_STEPS) namesWalk = named;
        });
        if (substantial && (inSteps || b.ordered)) walk('steps', namesWalk);
        break;
      }
      case 'table': {
        const own = unit ?? newUnit();
        for (const cell of b.head) add(cell.inl, own);
        if (b.rows.length >= PIN_MIN_STEPS) walk('table', named);
        for (const row of b.rows) for (const cell of row) add(cell.inl, own);
        break;
      }
      case 'callout':
      case 'qa':
      case 'steps': {
        add(b.titleInl, unit);
        const body = b.t === 'qa' ? b.question : b.body;
        if (b.t === 'steps' && body.filter((child) => child.t === 'p').length >= PIN_MIN_STEPS) walk('steps', named);
        for (const child of body) visit(child, unit, b.t === 'steps');
        break;
      }
      case 'widget':
        for (const child of b.note) visit(child, unit);
        break;
    }
  };
  visit(block);
  for (const unit of units) for (const id of unit) evidence.refs.set(id, (evidence.refs.get(id) ?? 0) + 1);
  const copy = text.join(' ').trim();
  evidence.words = (copy.match(/[\p{L}\p{N}]+/gu) ?? []).length;
  evidence.introducesList = block.t === 'p' && /:$/.test(copy);
  evidence.setup = evidence.introducesList || (block.t === 'p' && /^(?:Given|Find|Method)\b/i.test(copy));
  evidence.cue = PIN_WALK_CUE.test(copy);
  return evidence;
}

type AutoPin = { fig: string } & (
  | { origin: 'auto-ref'; evidence: RefPinEvidence }
  | { origin: 'auto-trailing'; evidence: TrailingPinEvidence }
);
type RefPin = Extract<AutoPin, { origin: 'auto-ref' }>;
type TrailingPin = Extract<AutoPin, { origin: 'auto-trailing' }>;

function isLargeEnough(it: PinItem): boolean {
  return it.figureHeight === undefined || it.figureHeight >= PIN_MIN_FIGURE_HEIGHT;
}

/** Top-level reading blocks used to qualify a trailing passage and measure coverage. */
export function isPinBodyBlock(block: Block | undefined): boolean {
  switch (block?.t) {
    case 'p':
    case 'math':
    case 'table':
    case 'list':
    case 'steps':
      return true;
    case 'callout':
      return block.kind !== 'explain';
    case 'qa':
      return !!(block.title || block.question.length);
    default:
      return false;
  }
}

function inferTrailingPins(
  items: PinItem[],
  evidence: (PinBlockEvidence | undefined)[],
  figPos: Map<string, number>,
  suppressed: boolean[],
): (TrailingPin | undefined)[] {
  const matches: (TrailingPin | undefined)[] = [];
  let fig = '';
  let body: number[] = [];
  let words = 0;
  let longBlock: Block['t'] | undefined;
  const end = () => {
    if (fig && body.length && (longBlock || body.length >= TRAILING_MIN_BLOCKS || words >= TRAILING_MIN_WORDS)) {
      const match: TrailingPin = { fig, origin: 'auto-trailing', evidence: { blocks: body.length, words, longBlock } };
      for (const k of body) matches[k] = match;
    }
    fig = '';
    body = [];
    words = 0;
    longBlock = undefined;
  };

  items.forEach((it, k) => {
    const drawn = !!it.fig && figPos.get(it.fig) === k;
    if (drawn || it.level || it.pin !== undefined || suppressed[k] || it.part !== items[k - 1]?.part) end();
    if (drawn && !suppressed[k] && it.pin === undefined && isLargeEnough(it)) fig = it.fig!;
    const block = it.block;
    if (!fig || !it.shown || !block || !isPinBodyBlock(block)) return;
    body.push(k);
    words += evidence[k]?.words ?? 0;
    if (block.t === 'table' || block.t === 'steps' || (block.t === 'callout' && block.kind === 'example') ||
        (block.t === 'list' && block.items.length >= PIN_MIN_STEPS)) longBlock ??= block.t;
  });
  end();
  return matches;
}

function inferPinStretches(
  items: PinItem[],
  evidence: (PinBlockEvidence | undefined)[],
  figPos: Map<string, number>,
  suppressed: boolean[],
): (RefPin | undefined)[] {
  const matches: (RefPin | undefined)[] = [];
  let fig = '';
  let first = -1;
  let last = -1;
  let refs = 0;
  let words = 0;
  let blocks = 0;
  let list = false;
  let walk: PinWalk | undefined;
  let gap = 0;
  let gapWords = 0;
  let setup = false;
  let cue = false;
  let introducesList = false;
  let canFollow = false;

  const end = () => {
    if (fig && (walk || (refs >= PIN_MIN_REFERENCES && (blocks >= PIN_MIN_BLOCKS || words >= PIN_MIN_WORDS || list)))) {
      const match: RefPin = { fig, origin: 'auto-ref', evidence: { references: refs, walk } };
      for (let k = first; k <= last; k++) matches[k] = match;
    }
    fig = '';
    refs = words = blocks = gap = gapWords = 0;
    list = setup = cue = introducesList = canFollow = false;
    walk = undefined;
  };

  items.forEach((it, k) => {
    if (it.level || it.fig || suppressed[k] || it.secId !== items[k - 1]?.secId) end();
    if (!it.shown || it.level || it.fig || suppressed[k]) return;
    const info = evidence[k];
    const targets = info ? [...info.refs.keys()].filter((id) => figPos.has(id)) : [];
    const drawnAt = targets.length === 1 ? figPos.get(targets[0]) : undefined;
    const target = drawnAt !== undefined && drawnAt < k && isLargeEnough(items[drawnAt]) ? targets[0] : '';
    if ((targets.length && target !== fig) || (it.block?.t === 'qa' && !target) || it.block?.t === 'recap') end();
    if ((targets.length && !target) || it.block?.t === 'recap') return;

    if (target && info) {
      if (!fig) {
        fig = target;
        first = k;
      }
      last = k;
      refs += info.refs.get(fig)!;
      list ||= info.list;
      cue = info.cue;
      introducesList = info.introducesList;
      const namedWalk = info.namedWalk;
      const walksHere = namedWalk === 'steps' || (namedWalk === 'table' && (info.cue || (it.block?.t === 'table' && it.block.trace)));
      if (walksHere) walk ??= namedWalk;
      canFollow = !walksHere;
    } else if (fig) {
      const nextWalk = info?.walk ?? (!gap && introducesList && info?.list ? 'steps' : undefined);
      const tableTrace = it.block?.t === 'table' && it.block.trace;
      if (canFollow && nextWalk && (!gap || setup) && (nextWalk === 'steps' || cue || tableTrace)) {
        last = k;
        walk ??= nextWalk;
        canFollow = false;
      } else {
        gap++;
        if (gap === 1) setup = !!info?.setup;
        else setup &&= !!info?.setup;
        if (gap > PIN_MAX_GAP) {
          end();
          return;
        }
        gapWords += info?.words ?? 0;
        return;
      }
    }
    if (fig) {
      blocks += gap + 1;
      words += gapWords + (info?.words ?? 0);
      gap = gapWords = 0;
    }
  });
  end();
  return matches;
}

export type PinStretch = {
  i: number; // index in the list
  fig: string; // diagram id
  first: string; // DOM id of the first pinned element
  last: string; // DOM id of the last pinned element
  ids: string[]; // every pinned element, in order
  secId: string;
  chain: number; // index of the first stretch of its chain
  own: boolean; // the figure is drawn inside the marker's stretch
  adj: boolean; // its first element is the next shown element after the stretch before it (neighbours, no gap)
  before: string; // DOM id of the shown element directly before `first`, '' at the start of the page
  after: string; // DOM id of the shown element directly after `last`, '' at the end of the page
  lead: boolean; // `before` is the stretch's own figure (its section, or a lone marker under it)
} & (
  | { origin: 'writer'; evidence: { markers: string[] } }
  | { origin: 'auto-ref'; evidence: RefPinEvidence }
  | { origin: 'auto-trailing'; evidence: TrailingPinEvidence }
);

// One marker as the builder resolved it (for the checker, scripts/pin-markers.ts).
export interface PinMarkInfo {
  at: string; // DOM id of the item that carries it
  item: number; // index of that item
  pin: PinMark;
  kind: 'fig' | 'none' | 'unknown' | 'ignored'; // ignored: on a "#" heading
  inForce: PinMark | undefined; // what applied at this item without the marker
  scope: number; // shown items it decides
  pinned: number; // of those, the ones pinned
  blocks: number; // of those, the pinned ones that are not headings (none: the stretch is empty, rule FP3)
  stretches: number[]; // the stretches it starts or continues
}

export function buildPinStretches(
  items: PinItem[],
  known?: (fig: string) => boolean,
): {
  stretches: PinStretch[];
  stretchOf: Record<string, number>;
  unknown: string[];
  forward: { fig: string; at: string }[];
  empty: string[];
  marks: PinMarkInfo[];
  explicitSuppression: boolean[];
  scopeOf: (number | undefined)[]; // effective writer marker by item
  references: string[][]; // earlier renderable figures named in each item
} {
  const stretches: PinStretch[] = [];
  const stretchOf: Record<string, number> = {};
  const unknown: string[] = [];
  const forward: { fig: string; at: string }[] = [];
  const empty: string[] = [];
  const marks: PinMarkInfo[] = [];
  // positions over all items of the page, so "before" works across sections and part files
  const figPos = new Map<string, number>();
  items.forEach((it, k) => {
    if (it.fig && it.shown && (!known || known(it.fig)) && !figPos.has(it.fig)) figPos.set(it.fig, k);
  });
  const lastPos: number[] = []; // per mark: index of the last shown item it decides

  // the state of the group: [value, index into marks] of each scope
  type Scope = [PinMark, number] | undefined;
  let group: string | null = null;
  let sec: Scope;
  let sub: Scope;
  let lone: Scope;
  const explicitSuppression: boolean[] = [];
  const scopeOf: (number | undefined)[] = [];
  const writer: (number | undefined)[] = [];

  items.forEach((it, k) => {
    if (it.secId !== group) {
      group = it.secId;
      sec = sub = lone = undefined;
    }
    const head = !!it.level && it.id === it.secId;
    const eff0 = lone ?? sub ?? sec;
    let mk: Scope;
    if (it.pin !== undefined) {
      const ignored = head && it.level !== 2; // a marker on "#" is ignored
      const p = it.pin;
      const kind: PinMarkInfo['kind'] = ignored ? 'ignored' : p === '' ? 'none' : figPos.has(p) ? 'fig' : 'unknown';
      if (kind === 'unknown' && !unknown.includes(p)) unknown.push(p);
      const inForce = head ? undefined : it.level === 3 ? sec?.[0] : eff0?.[0];
      marks.push({ at: it.id, item: k, pin: p, kind, inForce, scope: 0, pinned: 0, blocks: 0, stretches: [] });
      lastPos.push(-1);
      // an unknown id is treated as no marker
      if (kind === 'fig' || kind === 'none') mk = [p, marks.length - 1];
    }
    if (head) sec = it.level === 2 ? mk : undefined;
    else if (it.level === 3) {
      sub = mk;
      lone = undefined;
    } else if (mk) lone = mk;
    const eff = lone ?? sub ?? sec;
    explicitSuppression[k] = !!eff;
    scopeOf[k] = eff?.[1];
    if (!it.shown || !it.id) return;
    const m = eff ? marks[eff[1]] : null;
    const fig = eff ? eff[0] : '';
    const pinned = !!fig && figPos.get(fig)! < k;
    if (m && eff) {
      m.scope++;
      lastPos[eff[1]] = k;
      if (pinned) m.pinned++;
      if (pinned && !it.level) m.blocks++;
    }
    if (pinned && eff) writer[k] = eff[1];
  });

  const evidence = items.map((it) => it.shown && it.block ? inspectPinBlock(it.block) : undefined);
  const references = evidence.map((info, k) => info ? [...info.refs.keys()].filter((id) => (figPos.get(id) ?? Infinity) < k) : []);
  const autoRef = inferPinStretches(items, evidence, figPos, explicitSuppression);
  const autoTrailing = inferTrailingPins(items, evidence, figPos, explicitSuppression);
  let cur: PinStretch | undefined;
  let prev: PinStretch | undefined;
  let lastShownIn = -1;
  let previousMatch: AutoPin | undefined;

  items.forEach((it, k) => {
    if (!it.shown || !it.id) return;
    const markIndex = writer[k];
    const mark = markIndex === undefined ? undefined : marks[markIndex];
    const match = it.block?.t === 'code' ? undefined : autoRef[k] ?? autoTrailing[k];
    const fig = mark?.pin || match?.fig;
    const origin = mark ? 'writer' : match?.origin;
    if (!fig) {
      cur = undefined;
      lastShownIn = -1;
      return;
    }
    if (!cur || cur.fig !== fig || cur.origin !== origin || cur.secId !== it.secId) {
      const adj = !!prev && lastShownIn === prev.i;
      const i = stretches.length;
      const chain = adj && prev?.fig === fig ? prev.chain : i;
      const own = !!mark && figPos.get(fig)! >= mark.item;
      const base = { i, fig, first: it.id, last: it.id, ids: [], secId: it.secId, chain, own, adj, before: '', after: '', lead: false };
      if (mark) cur = { ...base, origin: 'writer', evidence: { markers: [] } };
      else if (match?.origin === 'auto-ref') cur = { ...base, origin: match.origin, evidence: { ...match.evidence } };
      else if (match) cur = { ...base, ...match };
      else return;
      stretches.push(cur);
      prev = cur;
    } else if (match?.origin === 'auto-ref' && match !== previousMatch && cur.origin === 'auto-ref') {
      cur.evidence.references += match.evidence.references;
      cur.evidence.walk ??= match.evidence.walk;
    }
    cur.ids.push(it.id);
    cur.last = it.id;
    stretchOf[it.id] = cur.i;
    if (mark && cur.origin === 'writer' && !mark.stretches.includes(cur.i)) {
      mark.stretches.push(cur.i);
      cur.evidence.markers.push(mark.at);
    }
    lastShownIn = cur.i;
    previousMatch = match;
  });

  // the shown elements around each stretch: the tracker's extent runs from
  // its own figure when that is directly above it, to the top of the element
  // after it (lib/sectionPinsCore.ts, extentsOf)
  const shownIds: string[] = [];
  const posOf = new Map<string, number>();
  const figOf = new Map<string, string>();
  for (const it of items) {
    if (!it.shown || !it.id) continue;
    posOf.set(it.id, shownIds.length);
    shownIds.push(it.id);
    if (it.fig) figOf.set(it.id, it.fig);
  }
  for (const s of stretches) {
    const a = posOf.get(s.first) ?? -1;
    const z = posOf.get(s.last) ?? -1;
    s.before = a > 0 ? shownIds[a - 1] : '';
    s.after = z >= 0 && z + 1 < shownIds.length ? shownIds[z + 1] : '';
    s.lead = s.origin === 'writer' && !!s.before && figOf.get(s.before) === s.fig;
  }

  marks.forEach((m, j) => {
    if (m.kind !== 'fig' || m.pinned) return;
    // pins nothing: its figure comes after everything it decides, or nothing is left after the figure
    if (m.scope && figPos.get(m.pin)! > lastPos[j]) forward.push({ fig: m.pin, at: m.at });
    else empty.push(m.at);
  });
  return { stretches, stretchOf, unknown, forward, empty, marks, explicitSuppression, scopeOf, references };
}

/* ------------------------------------------------------------------ inline */

function findCodeEnd(s: string, i: number): [number, number] | null {
  let n = 1;
  while (s[i + n] === '`') n++;
  const end = s.indexOf('`'.repeat(n), i + n);
  return end === -1 ? null : [end, n];
}

// Returns the index of the closing "$" for inline math opened at i, or -1.
function findMathEnd(s: string, i: number): number {
  const next = s[i + 1];
  if (next === undefined || next === ' ' || next === '$') return -1;
  for (let j = i + 1; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') {
      j++;
      continue;
    }
    if (c === '$') return s[j - 1] === ' ' ? -1 : j;
  }
  return -1;
}

// Index just past any code or math span starting at j, or j itself if none starts there.
function skipSpan(s: string, j: number): number {
  if (s[j] === '`') {
    const r = findCodeEnd(s, j);
    if (r) return r[0] + r[1];
  } else if (s[j] === '$') {
    if (s[j + 1] === '$') {
      const e = s.indexOf('$$', j + 2);
      if (e !== -1) return e + 2;
    }
    const e = findMathEnd(s, j);
    if (e !== -1) return e + 1;
  }
  return j;
}

function findClose(s: string, start: number, d: string): number {
  let j = start;
  while (j < s.length) {
    if (s[j] === '\\') {
      j += 2;
      continue;
    }
    const k = skipSpan(s, j);
    if (k !== j) {
      j = k;
      continue;
    }
    if (s.startsWith(d, j) && j > start && !/\s/.test(s[j - 1])) {
      // For single "*", do not stop on the first star of a "**" pair.
      if (d === '*' && s[j + 1] === '*') {
        const inner = findClose(s, j + 2, '**');
        if (inner !== -1) {
          j = inner + 2;
          continue;
        }
      }
      return j;
    }
    if (d === '*' && s.startsWith('**', j)) {
      const inner = findClose(s, j + 2, '**');
      if (inner !== -1) {
        j = inner + 2;
        continue;
      }
    }
    j++;
  }
  return -1;
}

// {{fig:<id>}} and {{q:<id>}}; spaces inside the braces are tolerated.
const RE_REF = /^\{\{\s*(fig|q)\s*:\s*([A-Za-z0-9][\w-]*)\s*\}\}/;

// "[text](target)" starting at i. The text may hold nested brackets, code and
// math (a "]" inside "$...$" does not end it); the target has no spaces.
function matchLink(s: string, i: number): { text: string; href: string; end: number } | null {
  let depth = 0;
  let j = i + 1;
  while (j < s.length) {
    const c = s[j];
    if (c === '\\') {
      j += 2;
      continue;
    }
    const k = skipSpan(s, j);
    if (k !== j) {
      j = k;
      continue;
    }
    if (c === '[') depth++;
    else if (c === ']') {
      if (depth === 0) break;
      depth--;
    }
    j++;
  }
  if (j >= s.length || j === i + 1 || s[j + 1] !== '(') return null;
  const m = /^\(\s*([^()\s]+)\s*\)/.exec(s.slice(j + 1));
  if (!m) return null;
  return { text: s.slice(i + 1, j), href: m[1], end: j + 1 + m[0].length };
}

// Inline formulas the page shows as raw TeX only because of a space just
// inside a delimiter: findMathEnd refuses an opening "$" followed by a space
// and a closing "$" preceded by one ("$ x$", "$L(M) = $", "$ x $"). Scans
// like parseInline (backslash escapes, code spans, "$$...$$" and good
// "$...$" are skipped) and returns each such span, from its "$" to the next
// unescaped "$". A span that starts and ends at a digit ("$5 and $10") is
// money, not math, and is not returned. Used by check-content.ts (MX1).
export function mathSlips(s: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '\\' && i + 1 < s.length && /[\\`*_$[\]|#:={}]/.test(s[i + 1])) {
      i += 2;
      continue;
    }
    if (ch === '`') {
      const r = findCodeEnd(s, i);
      if (r) {
        i = r[0] + r[1];
        continue;
      }
    }
    if (ch === '$') {
      if (s[i + 1] === '$') {
        const e = s.indexOf('$$', i + 2);
        if (e !== -1) {
          i = e + 2;
          continue;
        }
      }
      const e = findMathEnd(s, i);
      if (e !== -1) {
        i = e + 1;
        continue;
      }
      let k = -1;
      for (let j = i + 1; j < s.length; j++) {
        if (s[j] === '\\') j++;
        else if (s[j] === '$') {
          k = j;
          break;
        }
      }
      if (k !== -1 && s[k + 1] !== '$' && s.slice(i + 1, k).trim() !== '' && (s[i + 1] === ' ' || s[k - 1] === ' ')) {
        if (!(/\d/.test(s[i + 1]) && /\d/.test(s[k + 1] || ''))) out.push(s.slice(i, k + 1));
        i = k + 1;
        continue;
      }
    }
    i++;
  }
  return out;
}

// check-content.ts listens here to see every inline source the parser reads
// (for mathSlips); null in the app.
let inlineTap: ((src: string) => void) | null = null;
export function tapInline(fn: ((src: string) => void) | null): void {
  inlineTap = fn;
}

export function parseInline(src: string): Inline[] {
  if (inlineTap) inlineTap(src);
  const s = src;
  const out: Inline[] = [];
  let buf = '';
  let i = 0;
  const flush = () => {
    if (buf) {
      out.push({ t: 'text', v: buf });
      buf = '';
    }
  };
  while (i < s.length) {
    const ch = s[i];
    if (ch === '\\' && i + 1 < s.length && /[\\`*_$[\]|#:={}]/.test(s[i + 1])) {
      buf += s[i + 1];
      i += 2;
      continue;
    }
    if (ch === '`') {
      const r = findCodeEnd(s, i);
      if (r) {
        const n = r[1];
        flush();
        out.push({ t: 'code', v: s.slice(i + n, r[0]).replace(/^ (.*) $/, '$1') });
        i = r[0] + n;
        continue;
      }
    }
    if (ch === '$') {
      if (s[i + 1] === '$') {
        const e = s.indexOf('$$', i + 2);
        if (e !== -1) {
          flush();
          out.push({ t: 'math', v: s.slice(i + 2, e).trim(), d: true });
          i = e + 2;
          continue;
        }
      }
      const e = findMathEnd(s, i);
      if (e !== -1) {
        flush();
        out.push({ t: 'math', v: s.slice(i + 1, e) });
        i = e + 1;
        continue;
      }
    }
    if (ch === '*') {
      const dbl = s[i + 1] === '*';
      const d = dbl ? '**' : '*';
      const start = i + d.length;
      if (s[start] !== undefined && !/\s/.test(s[start])) {
        const end = findClose(s, start, d);
        if (end > start) {
          flush();
          out.push({ t: dbl ? 'strong' : 'em', c: parseInline(s.slice(start, end)) });
          i = end + d.length;
          continue;
        }
      }
    }
    if (ch === '[') {
      const m = matchLink(s, i);
      if (m) {
        flush();
        out.push({ t: 'link', href: m.href, c: parseInline(m.text) });
        i = m.end;
        continue;
      }
    }
    if (ch === '{' && s[i + 1] !== '{') {
      // a slide or pin marker in running text is never shown (it applies only
      // on a heading or on its own line; the checker reports this one)
      const m = RE_SLIDES_AT.exec(s.slice(i)) || RE_PIN_AT.exec(s.slice(i));
      if (m) {
        i += m[0].length;
        if (buf.endsWith(' ') || (buf === '' && out.length === 0)) while (s[i] === ' ') i++;
        if (i >= s.length) buf = buf.replace(/\s+$/, '');
        continue;
      }
    }
    if (ch === '{' && s[i + 1] === '{') {
      const m = RE_REF.exec(s.slice(i));
      if (m) {
        flush();
        out.push({ t: 'ref', kind: m[1] as 'fig' | 'q', id: m[2] });
        i += m[0].length;
        continue;
      }
    }
    if (ch === '=' && s[i + 1] === '=' && s[i + 2] !== undefined && s[i + 2] !== '=' && !/\s/.test(s[i + 2])) {
      const end = findClose(s, i + 2, '==');
      if (end > i + 2 && s[end + 2] !== '=') {
        flush();
        out.push({ t: 'cloze', c: parseInline(s.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    buf += ch;
    i++;
  }
  flush();
  return out;
}

// "\frac{a}{b}" (also \dfrac, \tfrac) to "a / b", innermost first, so nested
// fractions come out right.
function fracToPlain(tex: string): string {
  const re = /\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g;
  let prev = '';
  let s = tex;
  for (let k = 0; k < 8 && s !== prev; k++) {
    prev = s;
    s = s.replace(re, (_m, a: string, b: string) => {
      const wrap = (x: string) => (/[\s+\-]/.test(x.trim()) ? `(${x.trim()})` : x.trim());
      return ` ${wrap(a)} / ${wrap(b)} `;
    });
  }
  return s;
}

// Plain text for math, used for alt text, aria labels (a display formula's
// role="math" name, Render.tsx), headings, the crumb and lengths. Search has
// its own cleaner (searchIndex.ts). Symbols become words or ASCII ("<=",
// "union", "for all"); Greek letters stay as their names ("delta", "Gamma";
// \varepsilon reads "epsilon"), never Unicode letters: a heading's text is
// also its automatic id (slugify keeps only a to z and digits), so a name
// keeps every existing id and saved question key, where a Unicode letter
// would drop out of the id, and screen readers read the name the same way.
export function texToPlain(tex: string): string {
  // "\{" and "\}" are set braces the reader must see: they are held out of
  // the brace stripping below as \u0001 and \u0002 and put back at the end
  // (QA: "\{a^nb^n \mid n \ge 1\}" came out as "\a^nb^n mid n >= 1\").
  return fracToPlain(
    tex
      .replace(/\\\\(?:\[[^\]]*\])?/g, ' ')
      .replace(/\\\{/g, '\u0001')
      .replace(/\\\}/g, '\u0002')
      .replace(/\\(?:begin|end)\s*\{[^}]*\}(?:\s*\{[^}]*\})?/g, ' ')
      .replace(/&/g, ' ')
      .replace(/\\[bB]igg?[lr]?\b|\\left\b|\\right\b/g, '')
      .replace(/\\q?quad\b/g, ' '),
  )
    .replace(/\\(?:text|mathrm|mathbf|mathit|mathsf|mathtt|operatorname|boldsymbol)\s*\{([^}]*)\}/g, '$1')
    // "\overline{A_{TM}}" reads "A_TM bar" ("bar", not "complement of": the
    // same mark is a negated signal or a mean in other subjects)
    .replace(/\\(?:overline|bar)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g, (_m, x: string) => (/\s/.test(x.trim()) ? ` (${x.trim()}) bar ` : ` ${x.trim()} bar `))
    .replace(/\\(?:overline|bar)\s+([A-Za-z])/g, ' $1 bar ')
    // subscripted relations: "\le_m", "\le_{p}", "\leq_{\mathrm{P}}" read "<=_m", "<=_p", "<=_P"
    .replace(/\\(?:le|leq)\s*_\s*(\{[^{}]*\}|[A-Za-z0-9])/g, (_m, x: string) => ` <=_${x.replace(/[{}\s]/g, '')} `)
    .replace(/\\(?:ge|geq)\s*_\s*(\{[^{}]*\}|[A-Za-z0-9])/g, (_m, x: string) => ` >=_${x.replace(/[{}\s]/g, '')} `)
    .replace(/\\var(epsilon|phi|theta|rho|sigma|pi)\b/g, ' $1 ')
    .replace(/\\sqcup\b/g, ' blank ')
    .replace(/\\forall\b/g, ' for all ')
    .replace(/\\exists\b/g, ' there exists ')
    .replace(/\\(?:lnot|neg)\b/g, ' not ')
    .replace(/\\(?:land|wedge)\b/g, ' and ')
    .replace(/\\(?:lor|vee)\b/g, ' or ')
    .replace(/\\in\b/g, ' in ')
    .replace(/\\(?:subset|subseteq)\b/g, ' subset of ')
    .replace(/\\(?:supset|supseteq)\b/g, ' superset of ')
    .replace(/\\infty\b/g, ' infinity ')
    .replace(/\\mapsto\b/g, ' maps to ')
    .replace(/\\(?:iff|Leftrightarrow)\b/g, ' <=> ')
    .replace(/\\(?:implies|Rightarrow)\b/g, ' => ')
    .replace(/\\notin\b/g, ' not in ')
    .replace(/\\(?:emptyset|varnothing)\b/g, ' empty set ')
    .replace(/\\cup\b/g, ' union ')
    .replace(/\\cap\b/g, ' intersect ')
    .replace(/\\setminus\b/g, ' minus ')
    .replace(/\\Delta\b/g, ' delta ')
    .replace(/\\sum\b/g, ' sum ')
    .replace(/\\times/g, ' x ')
    .replace(/\\(?:le|leq)\b/g, ' <= ')
    .replace(/\\(?:ge|geq)\b/g, ' >= ')
    .replace(/\\(?:ne|neq)\b/g, ' != ')
    .replace(/\\lt\b/g, ' < ')
    .replace(/\\gt\b/g, ' > ')
    .replace(/\\mid\b/g, ' | ')
    .replace(/\\langle\b\s*/g, '<')
    .replace(/\s*\\rangle\b/g, '>')
    .replace(/\\(?:ldots|cdots|dots)\b/g, '...')
    .replace(/\\cdot\b/g, ' · ')
    .replace(/\\oplus/g, ' xor ')
    .replace(/\\(?:to|rightarrow)\b/g, ' to ')
    .replace(/\\approx/g, ' ~ ')
    .replace(/\\([_%#$|])/g, '$1')
    .replace(/\\[,;:! ]/g, ' ')
    .replace(/\\([a-zA-Z]+)/g, ' $1 ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/ ([,;:)\]])/g, '$1')
    .replace(/([([]) /g, '$1')
    .replace(/\u0001 /g, '\u0001')
    .replace(/ \u0002/g, '\u0002')
    .replace(/\u0001/g, '{')
    .replace(/\u0002/g, '}')
    .trim();
}

export function plainInline(inl: Inline[]): string {
  let s = '';
  for (const n of inl) {
    if (n.t === 'text' || n.t === 'code') s += n.v;
    else if (n.t === 'math') s += texToPlain(n.v);
    else if (n.t === 'ref') s += n.kind === 'fig' ? 'Figure' : 'Question';
    else s += plainInline(n.c);
  }
  return s;
}

export function plainBlocks(blocks: Block[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    switch (b.t) {
      case 'heading':
      case 'p':
        parts.push(plainInline(b.inl));
        break;
      case 'math':
        parts.push(texToPlain(b.v));
        break;
      case 'code':
        parts.push(b.v);
        break;
      case 'list':
        for (const it of b.items) {
          parts.push(plainInline(it.inl));
          if (it.children.length) parts.push(plainBlocks(it.children));
        }
        break;
      case 'table':
        parts.push([b.head, ...b.rows].map((r) => r.map((c) => plainInline(c.inl)).join(' ')).join(' '));
        break;
      case 'callout':
        parts.push(b.title, plainBlocks(b.body));
        break;
      case 'figure':
        parts.push(b.captionText);
        if (b.explain) parts.push(plainBlocks(b.explain));
        break;
      case 'qa':
        parts.push(b.title, plainBlocks(b.question));
        break;
      case 'steps':
      case 'recap':
        parts.push(b.title, plainBlocks(b.body));
        break;
      case 'meta':
        for (const r of b.rows) parts.push(`${r.label}: ${plainInline(r.inl)}`);
        break;
      case 'widget':
        parts.push(plainBlocks(b.note));
        break;
    }
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

/* ------------------------------------------------------------------ blocks */

const RE_HEADING = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const RE_FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const RE_DIR_OPEN = /^\s{0,3}:::+\s*([A-Za-z][\w-]*)\s*(.*)$/;
const RE_DIR_CLOSE = /^\s{0,3}:::+\s*$/;
const RE_LIST = /^(\s*)([-*+]|\d{1,4}[.)])\s+(.*)$/;
const RE_HR = /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/;
const RE_TABLE_SEP = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

type RawDir = { t: 'dir'; name: string; arg: string; lines: string[]; aid?: string; sl?: SlideSet; pin?: PinMark };

// A trailing "{#id}" on a heading, a directive opening line or a paragraph
// line. The id grammar is checked by scripts/check-content.ts; here any
// "{#...}" at the end of a line is removed so it never shows, and only a well
// formed id becomes the block's `aid`.
const RE_ANCHOR = /\s*\{#([^{}\s]*)\}\s*$/;
const RE_ID = /^[a-z][a-z0-9-]*$/;

function takeAnchor(text: string): [string, string | undefined] {
  const m = RE_ANCHOR.exec(text);
  if (!m) return [text, undefined];
  return [text.slice(0, m.index), RE_ID.test(m[1]) ? m[1] : undefined];
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  const cells: string[] = [];
  let buf = '';
  let i = 0;
  while (i < s.length) {
    if (s[i] === '\\' && s[i + 1] === '|') {
      buf += '|';
      i += 2;
      continue;
    }
    const k = skipSpan(s, i);
    if (k !== i) {
      buf += s.slice(i, k);
      i = k;
      continue;
    }
    if (s[i] === '|') {
      cells.push(buf.trim());
      buf = '';
      i++;
      continue;
    }
    buf += s[i];
    i++;
  }
  if (buf.trim() !== '') cells.push(buf.trim());
  return cells;
}

function makeCell(src: string): Cell {
  const m = /^\*\*([FH])\*\*\s*:?\s*(.*)$/.exec(src);
  if (m) {
    const rest = m[2].trim();
    return { inl: parseInline(rest === '' ? m[1] : rest), mark: m[1] === 'F' ? 'fault' : 'hit' };
  }
  return { inl: parseInline(src) };
}

function isBlockStart(line: string, next: string | undefined): boolean {
  const tr = line.trim();
  return (
    RE_HEADING.test(line) ||
    RE_SLIDES_LINE.test(line) ||
    RE_PIN_LINE.test(line) ||
    RE_FENCE.test(line) ||
    /^\s{0,3}:::/.test(line) ||
    tr.startsWith('$$') ||
    RE_HR.test(line) ||
    RE_LIST.test(line) ||
    (tr.startsWith('|') && next !== undefined && RE_TABLE_SEP.test(next) && next.includes('-'))
  );
}

interface ListEntry {
  indent: number;
  ordered: boolean;
  num: number;
  lines: string[];
}

function buildLists(entries: ListEntry[], pos: number, base: number): [Block[], number] {
  const lists: Block[] = [];
  let cur: Extract<Block, { t: 'list' }> | null = null;
  while (pos < entries.length) {
    const e = entries[pos];
    if (e.indent < base) break;
    if (e.indent > base + 1 && cur && cur.items.length) {
      const [kids, np] = buildLists(entries, pos, e.indent);
      cur.items[cur.items.length - 1].children.push(...kids);
      pos = np;
      continue;
    }
    if (!cur || cur.ordered !== e.ordered) {
      cur = { t: 'list', ordered: e.ordered, start: e.num, items: [] };
      lists.push(cur);
    }
    cur.items.push({ inl: parseInline(e.lines.join(' ')), children: [] });
    pos++;
  }
  return [lists, pos];
}

function parseRaw(lines: string[], allowDirectives: boolean): (Block | RawDir)[] {
  const out: (Block | RawDir)[] = [];
  // standalone slide markers: [index of the block they start at, set]
  const marks: [number, SlideSet][] = [];
  // standalone pin markers: [index of the block they start at, pin]
  const pinMarks: [number, PinMark][] = [];
  let i = 0;
  const n = lines.length;
  while (i < n) {
    const line = lines[i];
    const tr = line.trim();
    if (tr === '') {
      i++;
      continue;
    }

    // a slide marker on its own line starts at the next block; inside a
    // directive body it is dropped (never shown, never applied)
    const sm = slideMarkerLine(line);
    if (sm) {
      if (sm.set && allowDirectives) marks.push([out.length, sm.set]);
      i++;
      continue;
    }
    // a pin marker on its own line, the same way
    const pm = pinMarkerLine(line);
    if (pm) {
      if (pm.pin !== null && allowDirectives) pinMarks.push([out.length, pm.pin]);
      i++;
      continue;
    }

    // fenced code
    const fm = RE_FENCE.exec(line);
    if (fm) {
      const fence = fm[1];
      const body: string[] = [];
      i++;
      while (i < n && !lines[i].trim().startsWith(fence.slice(0, 3))) {
        body.push(lines[i]);
        i++;
      }
      i++; // closing fence (or end of input)
      const indent = Math.min(...body.filter((l) => l.trim()).map((l) => /^\s*/.exec(l)![0].length), 99);
      out.push({
        t: 'code',
        lang: fm[2] || '',
        v: body.map((l) => l.slice(indent === 99 ? 0 : indent).replace(/\s+$/, '')).join('\n'),
      });
      continue;
    }

    // directives
    if (/^\s{0,3}:::/.test(line)) {
      const dm = allowDirectives ? RE_DIR_OPEN.exec(line) : null;
      if (!dm) {
        i++; // stray closer, ignore
        continue;
      }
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
          if (RE_DIR_OPEN.test(l)) break; // missing closer: auto close, do not consume
          if (RE_HEADING.test(l) && /^#{1,2}\s/.test(l.trim())) break; // a section heading never sits inside a block
        }
        body.push(l);
        i++;
      }
      // a slide or pin marker on a directive line is removed, not applied
      const [arg, aid] = takeAnchor(takePin(takeSlides(dm[2])[0])[0]);
      out.push({ t: 'dir', name: dm[1].toLowerCase(), arg: arg.trim(), lines: body, aid: allowDirectives ? aid : undefined });
      continue;
    }

    // heading
    const hm = RE_HEADING.exec(line);
    if (hm) {
      const level = Math.min(hm[1].length, 3) as 1 | 2 | 3;
      // "## Title {slides:L8-16} {pin:p8-graph} {#id}": the markers go before
      // the anchor; one anywhere else on the line is still taken
      const [noSl, hsl] = takeSlides(hm[2]);
      const [noPin, hpin] = takePin(noSl);
      const [src, aid] = takeAnchor(noPin);
      const inl = parseInline(src.trim());
      const h: Block = { t: 'heading', level, inl, text: plainInline(inl) };
      if (aid && allowDirectives) h.aid = aid;
      if (hsl && allowDirectives) h.sl = hsl;
      if (hpin !== undefined && allowDirectives) h.pin = hpin;
      out.push(h);
      i++;
      continue;
    }

    // display math
    if (tr.startsWith('$$')) {
      if (tr.length > 4 && tr.endsWith('$$')) {
        out.push({ t: 'math', v: tr.slice(2, -2).trim() });
        i++;
        continue;
      }
      const body: string[] = [tr.slice(2)];
      i++;
      while (i < n) {
        const t2 = lines[i].trim();
        if (t2.endsWith('$$')) {
          body.push(t2.slice(0, -2));
          i++;
          break;
        }
        body.push(lines[i]);
        i++;
      }
      out.push({ t: 'math', v: body.join('\n').trim() });
      continue;
    }

    if (RE_HR.test(line)) {
      out.push({ t: 'hr' });
      i++;
      continue;
    }

    // table
    if (tr.startsWith('|') && i + 1 < n && RE_TABLE_SEP.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      const head = splitRow(line);
      const align = splitRow(lines[i + 1]).map((c) => {
        const l = c.startsWith(':');
        const r = c.endsWith(':');
        return l && r ? 'center' : r ? 'right' : l ? 'left' : null;
      });
      i += 2;
      const rawRows: string[][] = [];
      while (i < n && lines[i].trim().startsWith('|')) {
        rawRows.push(splitRow(lines[i]));
        i++;
      }
      const width = Math.max(head.length, ...rawRows.map((r) => r.length));
      const pad = (r: string[]) => {
        const c = r.slice();
        while (c.length < width) c.push('');
        return c.map(makeCell);
      };
      const rows = rawRows.map(pad);
      const headCells = pad(head);
      const trace = rows.some((r) => r.some((c) => c.mark));
      while (align.length < width) align.push(null);
      out.push({ t: 'table', align, head: headCells, rows, trace });
      continue;
    }

    // list
    if (RE_LIST.test(line)) {
      const entries: ListEntry[] = [];
      while (i < n) {
        const l = lines[i];
        const lm = RE_LIST.exec(l);
        if (lm) {
          const ordered = /\d/.test(lm[2]);
          entries.push({
            indent: lm[1].replace(/\t/g, '    ').length,
            ordered,
            num: ordered ? parseInt(lm[2], 10) : 1,
            lines: [lm[3].trim()],
          });
          i++;
          continue;
        }
        if (l.trim() === '') {
          // a blank line continues the list only if a list item or an indented line follows
          let k = i + 1;
          while (k < n && lines[k].trim() === '') k++;
          if (k < n && (RE_LIST.test(lines[k]) || (/^\s{2,}\S/.test(lines[k]) && !isBlockStart(lines[k], lines[k + 1])))) {
            i = k;
            continue;
          }
          break;
        }
        if (isBlockStart(l, lines[i + 1])) break;
        entries[entries.length - 1].lines.push(l.trim()); // continuation line
        i++;
      }
      const [lists] = buildLists(entries, 0, Math.min(...entries.map((e) => e.indent)));
      out.push(...lists);
      continue;
    }

    // paragraph (a "{#id}" belongs at the end of its last line; one at the end
    // of an earlier line is still taken, so it can never show)
    const para: string[] = [tr];
    i++;
    while (i < n && lines[i].trim() !== '' && !isBlockStart(lines[i], lines[i + 1])) {
      para.push(lines[i].trim());
      i++;
    }
    let paid: string | undefined;
    const ptext = para
      .map((l) => {
        const [rest, a] = takeAnchor(l);
        if (rest !== l) paid = paid || a;
        return rest;
      })
      .join(' ')
      .trim();
    if (ptext === '') continue; // a line holding only "{#id}"
    const pb: Block = { t: 'p', inl: parseInline(ptext) };
    if (paid && allowDirectives) pb.aid = paid;
    out.push(pb);
  }
  // Attach each standalone marker to the block after it. Two markers in a row
  // with nothing between: the later one wins. A heading's own marker wins over
  // a standalone one right above it.
  const last = new Map<number, SlideSet>();
  for (const [at, set] of marks) last.set(at, set);
  for (const [at, set] of last) {
    const b = out[at];
    if (b && b.sl === undefined) b.sl = set;
  }
  // Pin markers attach the same way (the later of two in a row wins, a
  // heading's own marker wins over a lone one right above it).
  const lastPin = new Map<number, PinMark>();
  for (const [at, pin] of pinMarks) lastPin.set(at, pin);
  for (const [at, pin] of lastPin) {
    const b = out[at];
    if (b && b.pin === undefined) b.pin = pin;
  }
  return out;
}

const CALLOUT_KINDS = new Set(['keyidea', 'formula', 'pitfall', 'example', 'explain']);
const ALIASES: Record<string, string> = {
  key: 'keyidea',
  idea: 'keyidea',
  warning: 'pitfall',
  trap: 'pitfall',
  q: 'question',
  answer: 'solution',
  sol: 'solution',
  figure: 'diagram',
  fig: 'diagram',
  chart: 'graph',
  plot: 'graph',
  explanation: 'explain',
};

/* ------------------------------------------------------------------ graphs
   A ":::graph <id>" (ratings/graphs/SPEC.md 3.1) is a figure whose picture
   the page draws from a JSON spec. Its body: the caption (one paragraph), at
   most one $$ block (the rule the graph plots) and one ```graph fence. Here
   the fence is kept as text; the graph module parses and tests it
   (lib/graphSpec.ts, only in a page that has graphs) and the checker applies
   the rules G1 to G17 (scripts/graph-checks.ts). */

export interface GraphBlock {
  src: string; // the text of the graph fence ('' when there is none)
  rule: string | null; // TeX of the $$ block, or null
}

function graphBody(blocks: Block[]): { caption: Inline[]; graph: GraphBlock } {
  const pick = (t: Block['t']) => blocks.find((x) => x.t === t);
  const p = pick('p');
  const m = pick('math');
  const code = blocks.find((x) => x.t === 'code' && x.lang === 'graph') || pick('code');
  return { caption: p && p.t === 'p' ? p.inl : [], graph: { src: code && code.t === 'code' ? code.v : '', rule: m && m.t === 'math' ? m.v : null } };
}

// "key=value" tokens of a directive line. Tokens without "=" are skipped
// (the checker reports them). Later keys win.
function parseKeyValues(tokens: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of tokens) {
    const eq = t.indexOf('=');
    if (eq <= 0) continue;
    out[t.slice(0, eq)] = t.slice(eq + 1);
  }
  return out;
}

// Index of the first ": " that is not inside code, math or a link, or -1.
function labelSplit(s: string): number {
  let depth = 0;
  let j = 0;
  while (j < s.length) {
    if (s[j] === '\\') {
      j += 2;
      continue;
    }
    const k = skipSpan(s, j);
    if (k !== j) {
      j = k;
      continue;
    }
    const c = s[j];
    if (c === '[' || c === '(') depth++;
    else if ((c === ']' || c === ')') && depth > 0) depth--;
    else if (c === ':' && depth === 0 && (s[j + 1] === ' ' || j + 1 === s.length)) return j;
    j++;
  }
  return -1;
}

// Rows of :::overview and :::related: one bullet per row, "Label: content".
// Continuation lines and nested bullets join the row above; a row without a
// short label keeps all of its text as content.
function metaRows(lines: string[]): { label: string; inl: Inline[] }[] {
  const items: string[] = [];
  let baseIndent = -1;
  for (const l of lines) {
    if (l.trim() === '') continue;
    const m = RE_LIST.exec(l);
    const indent = m ? m[1].replace(/\t/g, '    ').length : -1;
    if (m && (baseIndent === -1 || indent <= baseIndent + 1)) {
      if (baseIndent === -1) baseIndent = indent;
      items.push(m[3].trim());
    } else if (items.length) {
      items[items.length - 1] += ' ' + (m ? m[3] : l).trim();
    } else {
      items.push(l.trim());
    }
  }
  return items.map((src) => {
    const at = labelSplit(src);
    if (at > 0) {
      const label = plainInline(parseInline(src.slice(0, at))).trim();
      if (label && label.length <= 40) return { label, inl: parseInline(src.slice(at + 1).trim()) };
    }
    return { label: '', inl: parseInline(src) };
  });
}

/* ------------------------------------------------------------------ terms */

// The exact header of a ":::terms" table.
export const TERMS_HEADER = ['Term', 'Also written as', 'Defined at', 'Card text'];

export interface TermsTable {
  header: string[] | null; // cells of the first table line, null when there is none
  sepOk: boolean; // the line after the header is a "|---|" separator
  rows: (TermRow & { at: number; cells: string[] })[]; // at: index into the body lines
  stray: number[]; // indexes of non-blank body lines that are not table lines
}

// Reads the body lines of a ":::terms" block. Forgiving: a row with too few
// cells is padded, so the page never breaks; the checker reports the shape.
export function parseTermsTable(lines: string[]): TermsTable {
  const out: TermsTable = { header: null, sepOk: false, rows: [], stray: [] };
  let i = 0;
  while (i < lines.length && lines[i].trim() === '') i++;
  if (i < lines.length && lines[i].trim().startsWith('|')) {
    out.header = splitRow(lines[i]);
    i++;
    if (i < lines.length && RE_TABLE_SEP.test(lines[i]) && lines[i].includes('-')) {
      out.sepOk = true;
      i++;
    }
  }
  for (; i < lines.length; i++) {
    const l = lines[i];
    if (l.trim() === '') continue;
    if (!l.trim().startsWith('|')) {
      out.stray.push(i);
      continue;
    }
    const cells = splitRow(l);
    const c = (k: number) => (cells[k] ?? '').trim();
    const plain = (s: string) => plainInline(parseInline(s)).replace(/\s+/g, ' ').trim();
    const def = c(3);
    const hide = def.toLowerCase() === 'hide';
    out.rows.push({
      term: plain(c(0)),
      aliases: c(1)
        .split(';')
        .map(plain)
        .filter(Boolean),
      target: c(2).replace(/^#/, ''),
      def: hide ? '' : def,
      hide,
      at: i,
      cells,
    });
  }
  return out;
}

function resolveDirectives(raw: (Block | RawDir)[]): Block[] {
  const out: Block[] = [];
  for (let i = 0; i < raw.length; i++) {
    const r = raw[i];
    if (r.t !== 'dir') {
      out.push(r);
      continue;
    }
    const name = ALIASES[r.name] || r.name;
    const body = () => parseBlocks(r.lines, false);
    // A figure and its explain, a question and its solution, are one block
    // with one slide set and one pin marker: the marker before the first,
    // else (misplaced) one between the two.
    let sl = r.sl;
    let pin = r.pin;
    const nextDir = (want: string): RawDir | null => {
      const nx = raw[i + 1];
      if (nx && nx.t === 'dir' && (ALIASES[nx.name] || nx.name) === want) {
        i++;
        if (sl === undefined) sl = nx.sl;
        if (pin === undefined) pin = nx.pin;
        return nx;
      }
      return null;
    };
    const withSl = <T extends Block>(x: T): T => {
      if (sl !== undefined) x.sl = sl;
      if (pin !== undefined) x.pin = pin;
      return x;
    };
    const titled = () => {
      const titleInl = parseInline(r.arg);
      return { title: plainInline(titleInl), titleInl };
    };
    let b: Block;
    if (name === 'diagram' || name === 'graph') {
      // no explicit anchor on a figure: it is addressed as "fig:<id>"
      const tokens = r.arg.split(/\s+/).filter(Boolean);
      const id = tokens[0] || '';
      const gb = name === 'graph' ? graphBody(parseRaw(r.lines, false) as Block[]) : null;
      const caption = gb ? gb.caption : parseInline(r.lines.map((l) => l.trim()).filter(Boolean).join(' '));
      const ex = nextDir('explain');
      const fig: Extract<Block, { t: 'figure' }> = {
        t: 'figure',
        id,
        caption,
        captionText: plainInline(caption),
        explain: ex ? parseBlocks(ex.lines, false) : null,
        opts: parseKeyValues(tokens.slice(1)),
      };
      if (gb) {
        fig.kind = 'graph';
        fig.graph = gb.graph;
      }
      out.push(withSl(fig));
      continue;
    } else if (name === 'question') {
      const sol = nextDir('solution');
      b = { t: 'qa', ...titled(), question: body(), solution: sol ? parseBlocks(sol.lines, false) : null };
    } else if (name === 'solution') {
      // orphan solution: keep it, hidden behind a toggle, with no question text
      out.push(withSl({ t: 'qa', title: '', titleInl: [], question: [], solution: body() }));
      continue;
    } else if (name === 'terms') {
      // no anchor, never rendered: content.ts collects the rows
      const rows = parseTermsTable(r.lines).rows.map((x) => ({
        term: x.term,
        aliases: x.aliases,
        target: x.target,
        def: x.def,
        hide: x.hide,
      }));
      out.push(withSl({ t: 'terms', rows })); // content.ts passes a marker here on to the next block
      continue;
    } else if (name === 'widget') {
      const tokens = r.arg.split(/\s+/).filter(Boolean);
      b = { t: 'widget', widget: tokens[0] || '', params: parseKeyValues(tokens.slice(1)), note: body() };
    } else if (name === 'overview' || name === 'related') {
      b = { t: 'meta', kind: name === 'overview' ? 'overview' : 'related', rows: metaRows(r.lines) };
    } else if (name === 'steps' || name === 'recap') {
      b = name === 'steps' ? { t: 'steps', ...titled(), body: body() } : { t: 'recap', ...titled(), body: body() };
    } else {
      b = {
        t: 'callout',
        kind: (CALLOUT_KINDS.has(name) ? name : 'note') as CalloutKind,
        ...titled(),
        body: body(),
      };
    }
    if (r.aid && name !== 'explain') b.aid = r.aid;
    out.push(withSl(b));
  }
  return out;
}

export function parseBlocks(lines: string[], allowDirectives = true): Block[] {
  return resolveDirectives(parseRaw(lines, allowDirectives));
}

export function parseMarkdown(src: string): Block[] {
  const lines = src
    .replace(/^﻿/, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/, ''));
  return parseBlocks(lines, true);
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 72) || 'section'
  );
}
