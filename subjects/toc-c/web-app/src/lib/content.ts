// Loads whichever content parts and diagrams exist at build time and turns them
// into the document model used by the shell: lectures > chapters (#) > sections (##).
// Also the two maps that follow the reading: the slide runs ({slides:...}
// markers) and the section pin stretches ({pin:...} markers, lib/sectionPins.ts).

import { buildPinStretches, buildSlideMap, normSlideKey, notesOnlyFallbacks, parseMarkdown, plainBlocks, plainInline, slideImageKey, slugify } from './parser';
import type { Block, GraphBlock, Inline, PinItem, PinMark, PinStretch, SlideItem, SlideSet, TermRow } from './parser';
import { parseParams } from './widgetBus';
import { FIG_PALETTES, darkSvg } from './figTone';
import { parsePlan, resolvePlan } from './slideDark';
import type { SlidePlan } from './slideDark';
import project from '../../project.config.ts';

const mdFiles = import.meta.glob('@content/part*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const svgFiles = import.meta.glob('@content/diagrams/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

// "@content" is the web-content folder of the active project (vite.config.js,
// scripts/project-env.ts; NOTES_CONTENT may point it elsewhere).

// Lecture slides (made by web-app/scripts/build-slides.ts). The folder may be
// missing or partial: every glob is then empty or short and the page still
// builds. Images come in as URLs; the build inlines them as data URIs
// (assetsInlineLimit in vite.config.js), so the single file stays offline.
const slideImgFiles = import.meta.glob('@content/slides/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const slideJsonFiles = import.meta.glob('@content/slides/*.json', {
  import: 'default',
  eager: true,
}) as Record<string, unknown>;

// A lecture id from the project config ("L6", "L7", ...). Also the slide key
// prefix and the deck key.
export type LectureId = string;

// The lectures of the active project, in reading order (project.config.ts).
export const LECTURES: { id: LectureId; n: number; label: string; title: string }[] = project.lectures.map((l) => ({
  id: l.id,
  n: l.n,
  label: l.label,
  title: l.title,
}));

// Words for the subject (config.ui): the top bar brand and the name of one
// slide deck ("Lecture", or "Week", "Chapter", ...).
export const BRAND: string = project.ui?.brand ?? project.pageTitle;
// A course split over several pages (config.course, UX round 1), or null.
// Read defensively: the field is optional and older configs do not have it.
export interface CoursePartInfo {
  label: string; // 'Part 1'
  title: string; // 'Lectures 1 to 20'
  topics: string;
  site: string;
  file: string;
}
type RawCourse = { name?: string; parts?: Partial<CoursePartInfo>[]; index?: number; refs?: { part?: number; label?: string; target?: string }[] };
export const COURSE: {
  name: string;
  parts: CoursePartInfo[];
  index: number;
  refs: { part: CoursePartInfo; label: string; target: string }[];
} | null = (() => {
  const c = (project as { course?: RawCourse }).course;
  if (!c || !Array.isArray(c.parts) || c.parts.length < 2) return null;
  const parts = c.parts.map((p) => ({
    label: String(p.label || ''),
    title: String(p.title || ''),
    topics: String(p.topics || ''),
    site: String(p.site || ''),
    file: String(p.file || ''),
  }));
  const index = typeof c.index === 'number' && c.index >= 0 && c.index < parts.length ? c.index : 0;
  const refs = (Array.isArray(c.refs) ? c.refs : [])
    .filter((r) => typeof r.part === 'number' && parts[r.part] && r.part !== index && r.label && r.target)
    .map((r) => ({ part: parts[r.part!], label: String(r.label), target: String(r.target).replace(/^#/, '') }));
  return { name: c.name || project.docTitle, parts, index, refs };
})();

/** Where a part of the course opens: its site address over http, its file name when this page was opened from a file (a saved copy sits beside the others). */
export function partHref(p: { site: string; file: string }): string {
  return typeof location !== 'undefined' && location.protocol === 'file:' ? p.file : p.site;
}

// The next page of a course split over several pages, or null: from
// config.course when it is set, else config.continueTo (older configs).
export const CONTINUE_TO: { label: string; title: string; site: string; file: string } | null = (() => {
  if (COURSE) {
    const next = COURSE.parts[COURSE.index + 1];
    return next ? { label: `Continue to ${next.label} · ${next.title}`, title: next.topics, site: next.site, file: next.file } : null;
  }
  return project.continueTo ?? null;
})();

// The previous page of a split course (config.course only), or null.
export const BACK_TO: { label: string; title: string; site: string; file: string } | null = (() => {
  const prev = COURSE && COURSE.index > 0 ? COURSE.parts[COURSE.index - 1] : null;
  return prev ? { label: `Back to ${prev.label} · ${prev.title}`, title: prev.topics, site: prev.site, file: prev.file } : null;
})();
export const UNIT_LABEL: string = project.ui?.unit ?? 'Lecture';

// Legend of trace tables (cells marked **F**:x and **H**:x). The words belong
// to the subject, so they come from config.ui (traceFault, traceHit; read
// defensively, the fields are optional and may be missing from the type):
// a string, or '' to leave that line out. The defaults are subject neutral.
const uiText = (project.ui ?? {}) as Record<string, unknown>;
const uiString = (k: string, dflt: string): string => (typeof uiText[k] === 'string' ? (uiText[k] as string) : dflt);
/** Legend line for cells marked F (always shown under a trace table unless ''). */
export const TRACE_FAULT_LABEL: string = uiString('traceFault', 'F: marked change');
/** Legend line for cells marked H (shown when the table has such cells, unless ''). */
export const TRACE_HIT_LABEL: string = uiString('traceHit', 'H: unchanged');

// Lecture filter buttons (Practice, Revise) show the short id ("L3") instead
// of the label ("Lecture 3") when a page holds more than four lectures, so the
// row stays on one line; the full label is the button's tooltip.
export const SHORT_LECTURE_FILTER = LECTURES.length > 4;

// The first lecture: the fallback wherever a lecture is unknown.
export const FIRST_LECTURE: LectureId = LECTURES[0]?.id ?? '';

const LECTURE_IDS = new Set(LECTURES.map((l) => l.id));

// Documents besides the decks whose pages the notes cover (config.sources,
// shown as 'link': instructor notes, references/COURSE_INTAKE.md section 4).
// Their pages are in SLIDES (so "#slide:N3-4" links, the large view and search
// work) but never in SLIDE_KEYS: the side panel, its scrubber and the slides
// window show only the unit decks.
export interface SourceDeck {
  id: string; // 'N3'
  unit: LectureId; // 'M3'
  label: string; // 'Module 3 notes'
}
export const SOURCE_DECKS: SourceDeck[] = ((project as { sources?: { id: string; unit: string; label: string; show?: string }[] }).sources || [])
  .filter((s) => s.show === 'link')
  .map((s) => ({ id: s.id, unit: s.unit, label: s.label }));
const SOURCE_BY_ID = new Map(SOURCE_DECKS.map((s) => [s.id, s] as const));
/** The source document a key's deck is ('N3-4'), or undefined for a unit deck's slide. */
export const sourceOfKey = (key: string): SourceDeck | undefined => SOURCE_BY_ID.get((key.split('-')[0] || '').toUpperCase());

// Source groups of lectures (project config lectureGroups): the lectures that
// came from one notes file. Hover terms stay inside their group
// (lib/glossary.ts). Default: one group; a lecture the config leaves out is a
// group of its own.
const LECTURE_GROUP: Record<LectureId, number> = {};
{
  const groups = project.lectureGroups;
  if (groups && groups.length) {
    groups.forEach((g, i) => g.forEach((id) => (LECTURE_GROUP[id] ??= i)));
    let next = groups.length;
    for (const l of LECTURES) if (LECTURE_GROUP[l.id] === undefined) LECTURE_GROUP[l.id] = next++;
  } else for (const l of LECTURES) LECTURE_GROUP[l.id] = 0;
}

/** True when two lectures came from the same source notes file (project config lectureGroups). */
export function sameLectureGroup(a: LectureId, b: LectureId): boolean {
  if (a === b) return true;
  const ga = LECTURE_GROUP[a];
  const gb = LECTURE_GROUP[b];
  return ga !== undefined && ga === gb;
}

export interface Section {
  id: string;
  title: string;
  inl: Inline[];
  blocks: Block[];
  chapter: Chapter;
  sl?: SlideSet; // slide marker on the "##" heading
  pin?: PinMark; // pin marker on the "##" heading
}

export interface Chapter {
  id: string;
  title: string;
  inl: Inline[];
  lecture: LectureId;
  intro: Block[];
  sections: Section[];
  sl?: SlideSet; // slide marker on the "#" heading
}

export interface FigureInfo {
  n: number;
  id: string;
  caption: Inline[];
  captionText: string;
  secId: string;
  explain: Block[] | null; // "Reading the diagram" blocks, shown beside the figure in the peek overlay
  graph?: GraphBlock; // a :::graph (ratings/graphs/SPEC.md): drawn by the page from its fence, no SVG file
}

export interface QuestionInfo {
  n: number;
  qid: string;
  key: string; // stable: the explicit {#id}, else "q-" + slug of the title
  block: Extract<Block, { t: 'qa' }>;
  secId: string;
  secTitle: string;
  chapter: Chapter;
}

export interface AnchorInfo {
  id: string; // DOM id to scroll to ("" for a slide that is mapped nowhere)
  kind: 'chapter' | 'section' | 'sub' | 'block' | 'figure' | 'question' | 'widget' | 'slide';
  label: string; // "Key Idea", "Figure 8", "Question 13", "Formula: Inclusion property ...", "Slide 17"
  secId: string;
  secTitle: string;
  lecture: LectureId;
  preview: Block[]; // first blocks for the hover card (about 2 blocks; for a figure or a slide: empty)
  full: Block[]; // whole section or the block itself, for the peek
  fig?: FigureInfo;
  slide?: string; // kind "slide": the slide key, "L8-17"; see SLIDES and PLACES
}

export interface WidgetSlotInfo {
  domId: string;
  widget: string;
  params: Record<string, string>;
  secId: string;
}

/* ------------------------------------------------------------- diagrams */

interface SvgInfo {
  src: string;
  w: number;
  h: number;
}

const svgs = new Map<string, SvgInfo>();
for (const path of Object.keys(svgFiles)) {
  const id = path.split('/').pop()!.replace(/\.svg$/, '');
  const src = svgFiles[path];
  const tag = /<svg\b[^>]*>/.exec(src)?.[0] || '';
  let w = parseFloat(/\swidth="([\d.]+)/.exec(tag)?.[1] || '0');
  let h = parseFloat(/\sheight="([\d.]+)/.exec(tag)?.[1] || '0');
  const vb = /viewBox="([^"]+)"/.exec(tag)?.[1].split(/[\s,]+/).map(Number);
  if ((!w || !h) && vb && vb.length === 4) {
    w = vb[2];
    h = vb[3];
  }
  svgs.set(id, { src, w: w || 480, h: h || 300 });
}

/** The palette a diagram is drawn in: the light drawing, or a dark theme's own colours (lib/figTone.ts FIG_PALETTES). */
export type DiagramTone = 'light' | 'dark' | 'dusk' | 'contrast';

// one URL cache per tone, each made on first use
const urlCaches = new Map<DiagramTone, Map<string, string>>();

function svgUrl(src: string): string {
  try {
    return URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
  } catch {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  }
}

// Each SVG is shown through <img> with its own object URL. That keeps the
// generic pdftocairo ids (glyph-0-1, clip-2, ...) isolated per document, so
// they cannot collide, and avoids both base64 bloat and thousands of extra
// DOM nodes per figure. The tones "dark", "dusk" and "contrast" are the same
// drawing with its colours remapped for that dark theme (lib/figTone.ts),
// made on first use.
export function diagramUrl(id: string, tone: DiagramTone = 'light'): string | null {
  const info = svgs.get(id);
  if (!info) return null;
  let cache = urlCaches.get(tone);
  if (!cache) urlCaches.set(tone, (cache = new Map()));
  let url = cache.get(id);
  if (!url) {
    url = svgUrl(tone === 'light' ? info.src : darkSvg(info.src, FIG_PALETTES[tone]));
    cache.set(id, url);
  }
  return url;
}

export function diagramSize(id: string): { w: number; h: number } | null {
  const info = svgs.get(id);
  return info ? { w: info.w, h: info.h } : null;
}

/* ---------------------------------------------------------------- graphs
   A graph (ratings/graphs/SPEC.md) is a figure with no SVG file: the page
   draws it from its spec (components/Graph.tsx, through the virtual module
   "virtual:notes-graphs", which is a stub in a page without graphs). Pins,
   section pins and the pin board ask these two instead of diagramUrl and
   diagramSize. */

// filled once DOC is built (below)
const graphById = new Map<string, GraphBlock>();

/** The figure can be shown (pinned, kept beside the text): a diagram with its SVG, or a graph with its fence. */
export function figureReady(id: string): boolean {
  const g = graphById.get(id);
  return g ? !!g.src.trim() : svgs.has(id);
}

/** The natural size in pt of a figure: the SVG's, or the nominal size of a graph (480 wide, its aspect). */
export function figureSize(id: string): { w: number; h: number } | null {
  const g = graphById.get(id);
  if (!g) return diagramSize(id);
  const a = /"aspect"\s*:\s*"(\w+)"/.exec(g.src)?.[1];
  return a === 'wide' ? { w: 480, h: 270 } : a === 'square' ? { w: 400, h: 400 } : { w: 480, h: 320 };
}

/* ------------------------------------------------------------- document */

// The content files in the order of config.parts (not the number in the file
// name). A part*.md that the config does not list is left out with a warning.
function partBase(path: string): string {
  return path.split('/').pop()!.replace(/\.md$/i, '');
}

// Lecture of a slide marker's first key ("L7-40" -> "L7"), when configured.
function markerLecture(sl: SlideSet | undefined): LectureId | null {
  if (!sl || !sl.length) return null;
  const m = /^([A-Z]{1,4}(?:0|[1-9]\d?))-/i.exec(sl[0]);
  const id = m ? m[1].toUpperCase() : '';
  if (SOURCE_BY_ID.has(id)) return SOURCE_BY_ID.get(id)!.unit; // a marker that starts with a notes page belongs to its unit
  return LECTURE_IDS.has(id) ? id : null;
}

// Warn once per message in the console (content problems that the checker
// reports as errors, but that must not break the page).
const warned = new Set<string>();
export function warnOnce(msg: string): void {
  if (warned.has(msg)) return;
  warned.add(msg);
  try {
    console.warn(`[notes] ${msg}`);
  } catch {
    /* no console */
  }
}

function build() {
  const chapters: Chapter[] = [];
  const figures: FigureInfo[] = [];
  const questions: QuestionInfo[] = [];
  const used = new Set<string>();
  const qkeys = new Set<string>();
  const terms: (TermRow & { lecture: LectureId })[] = []; // lecture: the default lecture of the part file
  let blockCount = 0;

  const uniqueId = (text: string) => {
    const base = slugify(text);
    let id = base;
    let k = 2;
    while (used.has(id)) id = `${base}-${k++}`;
    used.add(id);
    return id;
  };

  const byBase = new Map(Object.keys(mdFiles).map((path) => [partBase(path), path] as const));
  for (const base of byBase.keys()) {
    if (!project.parts.some((p) => p.file === base)) warnOnce(`web-content/${base}.md is not listed in the project config parts; left out`);
  }
  const parsed = project.parts
    .filter((p) => byBase.has(p.file))
    .map((p) => ({ partNo: project.parts.indexOf(p) + 1, part: p, blocks: parseMarkdown(mdFiles[byBase.get(p.file)!]) }));

  // Explicit {#id} anchors (top level blocks only) are reserved before any
  // automatic slug is made, so a slug can never take an explicit id. A repeated
  // id keeps its first use; later ones fall back to automatic ids.
  for (const p of parsed) {
    for (const b of p.blocks) {
      if (!b.aid) continue;
      if (used.has(b.aid)) {
        warnOnce(`duplicate anchor id "${b.aid}"; only the first use keeps it`);
        delete b.aid;
      } else used.add(b.aid);
    }
  }

  let chapter: Chapter | null = null;
  let section: Section | null = null;

  // Chapter to lecture: the lecture of the first key of the "#" heading's
  // slide marker; with {slides:none} or no marker, the part's default lecture.
  const newChapter = (title: string, inl: Inline[], partLecture: LectureId, aid?: string, sl?: SlideSet): Chapter => {
    const lecture: LectureId = markerLecture(sl) || (LECTURE_IDS.has(partLecture) ? partLecture : FIRST_LECTURE);
    const ch: Chapter = { id: aid || uniqueId(title), title, inl, lecture, intro: [], sections: [] };
    chapters.push(ch);
    return ch;
  };

  // A slide or pin marker right before a ":::terms" block passes to the next
  // block, since the terms block leaves the document.
  let slCarry: SlideSet | undefined;
  let pinCarry: PinMark | undefined;
  for (const { part, blocks } of parsed) {
    for (const b of blocks) {
      if (b.t === 'terms') {
        // contract L1: never rendered, never a block of the document (no
        // number, no search text, no preview, no Practice or Revise entry)
        terms.push(...b.rows.map((r) => ({ ...r, lecture: part.lecture })));
        if (b.sl !== undefined) slCarry = b.sl;
        if (b.pin !== undefined) pinCarry = b.pin;
        continue;
      }
      if (slCarry !== undefined) {
        if (b.sl === undefined) b.sl = slCarry;
        slCarry = undefined;
      }
      if (pinCarry !== undefined) {
        if (b.pin === undefined) b.pin = pinCarry;
        pinCarry = undefined;
      }
      if (b.t === 'heading' && b.level === 1) {
        chapter = newChapter(b.text, b.inl, part.lecture, b.aid, b.sl);
        if (b.sl !== undefined) chapter.sl = b.sl;
        section = null;
        continue;
      }
      if (!chapter) {
        // content before any "#" heading: give it a home rather than dropping it
        const t = 'Notes';
        chapter = newChapter(t, [{ t: 'text', v: t }], part.lecture);
      }
      if (b.t === 'heading' && b.level === 2) {
        section = { id: b.aid || uniqueId(b.text), title: b.text, inl: b.inl, blocks: [], chapter };
        if (b.sl !== undefined) section.sl = b.sl;
        if (b.pin !== undefined) section.pin = b.pin;
        chapter.sections.push(section);
        continue;
      }
      (section ? section.blocks : chapter.intro).push(b);
    }
  }

  // Second pass: ids, figure and question numbers, widget slots. The search
  // index is built from the finished model in searchIndex.ts.
  const widgetCount: Record<string, number> = {};
  for (const ch of chapters) {
    const groups: { id: string; title: string; blocks: Block[] }[] = [
      { id: ch.id, title: ch.title, blocks: ch.intro },
      ...ch.sections.map((s) => ({ id: s.id, title: s.title, blocks: s.blocks })),
    ];
    for (const g of groups) {
      for (const b of g.blocks) {
        b.bid = b.aid || `b${++blockCount}`;
        if (b.t === 'heading') {
          b.id = b.aid || uniqueId(b.text);
          b.bid = b.id;
        } else if (b.t === 'figure') {
          b.n = figures.length + 1;
          figures.push({ n: b.n, id: b.id, caption: b.caption, captionText: b.captionText, secId: g.id, explain: b.explain, graph: b.graph });
        } else if (b.t === 'qa') {
          b.n = questions.length + 1;
          b.qid = `q${b.n}`;
          let key = b.aid || 'q-' + slugify(b.title || `question ${b.n}`);
          if (qkeys.has(key)) {
            let k = 2;
            while (qkeys.has(`${key}-${k}`)) k++;
            key = `${key}-${k}`;
          }
          qkeys.add(key);
          b.key = key;
          questions.push({ n: b.n, qid: b.qid, key, block: b, secId: g.id, secTitle: g.title, chapter: ch });
        } else if (b.t === 'widget') {
          const k = (widgetCount[b.widget] = (widgetCount[b.widget] || 0) + 1);
          b.domId = k === 1 ? `widget-${b.widget}` : `widget-${b.widget}-${k}`;
          b.bid = b.domId; // the slot itself carries the DOM id; an explicit id points here
        }
      }
    }
  }

  return { chapters, figures, questions, terms };
}

export const DOC = build();

for (const f of DOC.figures) if (f.graph && !graphById.has(f.id)) graphById.set(f.id, f.graph);
/** The page has at least one graph: the Graph colours block and the Help table exist only then. */
export const HAS_GRAPHS: boolean = graphById.size > 0;

// Curated key terms of the ":::terms" blocks of all parts, in file order
// (round 3 plan, contract L1). `target` is the "Defined at" id without "#".
export const CURATED_TERMS: { term: string; aliases: string[]; target: string; def: string; hide: boolean; lecture: LectureId }[] =
  DOC.terms;

export const ALL_SECTIONS: Section[] = DOC.chapters.flatMap((c) => c.sections);

// Ordered list of every navigable heading (chapters and sections) for scrollspy and j/k.
export const NAV_IDS: string[] = DOC.chapters.flatMap((c) => [c.id, ...c.sections.map((s) => s.id)]);

export const TITLE_BY_ID: Record<string, string> = {};
export const CHAPTER_BY_ID: Record<string, Chapter> = {};
for (const c of DOC.chapters) {
  TITLE_BY_ID[c.id] = c.title;
  CHAPTER_BY_ID[c.id] = c;
  for (const s of c.sections) {
    TITLE_BY_ID[s.id] = s.title;
    CHAPTER_BY_ID[s.id] = c;
  }
}

/* ------------------------------------------------------------ link model */

interface Group {
  id: string;
  title: string;
  blocks: Block[];
  ch: Chapter;
}

// Chapter intros and sections, in document order.
const GROUPS: Group[] = DOC.chapters.flatMap((ch) => [
  { id: ch.id, title: ch.title, blocks: ch.intro, ch },
  ...ch.sections.map((s) => ({ id: s.id, title: s.title, blocks: s.blocks, ch })),
]);

const PREVIEW_SKIP = new Set<Block['t']>(['meta', 'widget', 'heading']);

// The first two blocks worth showing in a hover card.
function previewOf(blocks: Block[]): Block[] {
  return blocks.filter((b) => !PREVIEW_SKIP.has(b.t)).slice(0, 2);
}

const BLOCK_LABEL: Record<string, string> = {
  keyidea: 'Key idea',
  formula: 'Formula',
  pitfall: 'Pitfall',
  example: 'Example',
  explain: 'Reading the diagram',
  note: 'Note',
};

function clip(s: string, n: number): string {
  const t = s.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  const sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut) + '...';
}

// The label of a block that carries an explicit id, for hover cards and peeks.
function blockLabel(b: Block): string {
  switch (b.t) {
    case 'callout':
      return b.title ? `${BLOCK_LABEL[b.kind]}: ${b.title}` : BLOCK_LABEL[b.kind];
    case 'steps':
      return b.title ? `Steps: ${b.title}` : 'Steps';
    case 'recap':
      return b.title ? `Quick revision: ${b.title}` : 'Quick revision';
    case 'meta':
      return b.kind === 'overview' ? 'Chapter overview' : 'Related';
    case 'qa':
      return b.n ? `Question ${b.n}` : 'Question';
    case 'table':
      return 'Table';
    case 'list':
      return 'List';
    case 'math':
      return 'Equation';
    case 'code':
      return 'Code';
    case 'widget':
      return 'Simulator';
    case 'p':
      return clip(plainInline(b.inl), 64);
    default:
      return 'Block';
  }
}

// Keyed by the href body: "belady", "fig:p1-belady-graph", "q:q-inclusion".
export const ANCHORS: Record<string, AnchorInfo> = {};

const addAnchor = (key: string, a: AnchorInfo) => {
  if (ANCHORS[key]) return; // first definition wins (ids are unique after build)
  ANCHORS[key] = a;
};

for (const g of GROUPS) {
  const isChapter = g.id === g.ch.id;
  addAnchor(g.id, {
    id: g.id,
    kind: isChapter ? 'chapter' : 'section',
    label: g.title,
    secId: g.id,
    secTitle: g.title,
    lecture: g.ch.lecture,
    preview: previewOf(g.blocks),
    full: g.blocks,
  });
}

for (const g of GROUPS) {
  const base = { secId: g.id, secTitle: g.title, lecture: g.ch.lecture };
  g.blocks.forEach((b, i) => {
    if (b.t === 'heading') {
      if (!b.id) return;
      const rest = g.blocks.slice(i + 1);
      const stop = rest.findIndex((x) => x.t === 'heading');
      const body = stop === -1 ? rest : rest.slice(0, stop);
      addAnchor(b.id, { id: b.id, kind: 'sub', label: b.text, ...base, preview: previewOf(body), full: body });
      return;
    }
    if (b.t === 'figure' && b.n) {
      addAnchor(`fig:${b.id}`, {
        id: `fig-${b.id}`,
        kind: 'figure',
        label: `Figure ${b.n}`,
        ...base,
        preview: [],
        full: [b],
        fig: DOC.figures[b.n - 1],
      });
      return;
    }
    if (!b.aid || !b.bid) return;
    if (b.t === 'qa') {
      // a question with an explicit id answers to both "q:<id>" and "<id>"
      const a: AnchorInfo = {
        id: b.bid,
        kind: 'question',
        label: blockLabel(b),
        ...base,
        preview: b.question.slice(0, 2),
        full: [b],
      };
      addAnchor(`q:${b.aid}`, a);
      addAnchor(b.aid, a);
      return;
    }
    addAnchor(b.aid, {
      id: b.bid,
      kind: b.t === 'widget' ? 'widget' : 'block',
      label: blockLabel(b),
      ...base,
      preview: b.t === 'widget' ? [] : [b],
      full: [b],
    });
  });
}

// One entry per :::widget block, in document order.
export const WIDGET_SLOTS: WidgetSlotInfo[] = [];
for (const g of GROUPS) {
  for (const b of g.blocks) {
    if (b.t === 'widget' && b.domId) {
      WIDGET_SLOTS.push({ domId: b.domId, widget: b.widget, params: b.params, secId: g.id });
    }
  }
}

// Widget ids that have at least one :::widget block.
export const PLACED_WIDGETS: Set<string> = new Set(WIDGET_SLOTS.map((w) => w.widget));

/* ------------------------------------------------------------------ slides
   The slide catalogue (web-content/slides/) and the map from the notes to the
   slides ({slides:...} markers, see parser.ts). lib/slides.ts is the public
   face of this data and adds the slide state; import from there. */

export interface SlideInfo {
  key: string; // "L7-12"
  lec: LectureId;
  n: number; // slide number in its deck, from 1
  w: number; // image width in pixels (index entry, else the deck, else 1200)
  h: number; // image height in pixels (index entry, else the deck, else 900)
  ar: number; // w / h; 4 / 3 when unknown. Drives --sl-ar on every slide box
  title: string; // notes.json "titles", else the index title, else "Slide <n>"
  text: string; // the slide text from pdftotext ("" when unknown)
  src: string; // image URL (a data URI in the built file); "" when the image is missing
  // what the dark version leaves alone (SPEC 1.4): dark.json's plan with the
  // notes.json "dark" override applied; undefined folds the whole slide
  dark?: SlidePlan;
}

// A stretch of consecutive top level elements of the article inside one
// section that resolve to the same slide set. Document order.
export interface SlideRun {
  first: string; // DOM id of the first element (a heading or a block)
  last: string; // DOM id of the last element
  set: string[]; // slide keys, the first is shown first; [] means notes only
  secId: string; // chapter or section id
  i: number; // index in SLIDE_RUNS
  ids: string[]; // DOM ids of every element of the run, in order (first ... last)
  lec: LectureId; // lecture of the chapter the run is in
  back: string; // notes only run: the slide shown (dimmed), the nearest earlier one of `lec`; '' otherwise
  keep: string[]; // notes only run: slides of the run `back` comes from (a slide stepped to there stays)
}

// One place in the notes where a slide is explained.
export interface SlidePlace {
  bid: string; // DOM id where the passage starts
  secId: string;
  secTitle: string;
  excerpt: string; // first words of the passage (about 110 characters)
  run: number; // index into SLIDE_RUNS of the run where the place starts
}

function asObj(v: unknown): Record<string, any> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : null;
}

function slideJson(name: string): unknown {
  for (const p of Object.keys(slideJsonFiles)) if (p.endsWith('/' + name)) return slideJsonFiles[p];
  return null;
}

// Per deck sizes: index.json "decks" ({ "L7": { width, height, count } }),
// else the old top level "width" / "height" (an L8/L9 index), else nothing.
function slideDeckSizes(raw: unknown): { decks: Record<string, { w: number; h: number }>; fallback: { w: number; h: number } | null } {
  const decks: Record<string, { w: number; h: number }> = {};
  const top = asObj(raw);
  const d = top && asObj(top.decks);
  if (d) {
    for (const [lec, v] of Object.entries(d)) {
      const o = asObj(v);
      const w = o ? Number(o.width) : 0;
      const h = o ? Number(o.height) : 0;
      if (w > 0 && h > 0) decks[lec.toUpperCase()] = { w, h };
    }
  }
  const tw = top ? Number(top.width) : 0;
  const th = top ? Number(top.height) : 0;
  return { decks, fallback: tw > 0 && th > 0 ? { w: tw, h: th } : null };
}

// index.json entries by normalized key. Accepts the slides at the top level
// ({ "L8-1": {...}, "counts": {...} }), under "slides" as an object, or as an
// array of entries that carry "key" or "lec" and "n".
function slideIndexEntries(raw: unknown): Record<string, Record<string, any>> {
  const out: Record<string, Record<string, any>> = {};
  const top = asObj(raw);
  const src: unknown = top && top.slides && typeof top.slides === 'object' ? top.slides : raw;
  if (Array.isArray(src)) {
    for (const e of src) {
      const o = asObj(e);
      if (!o) continue;
      const key = normSlideKey(String(o.key || (o.lec && o.n ? `${o.lec}-${o.n}` : '')));
      if (key) out[key] = o;
    }
  } else {
    const o = asObj(src);
    if (o) {
      for (const [k, v] of Object.entries(o)) {
        const key = normSlideKey(k);
        const e = asObj(v);
        if (key && e) out[key] = e;
      }
    }
  }
  return out;
}

// Dark slides (ratings/pdf-dark/final/SPEC.md, 4.1 and 4.2): the plan of one
// slide, from dark.json (made by build-slides.ts --dark-meta) and the hand
// written override in notes.json "dark". A malformed entry is left out with
// a warning (check-content rule S10 refuses it before a publish).
const darkMeta = asObj(slideJson('dark.json'));
const darkBuilt = (darkMeta && asObj(darkMeta.slides)) || null;

// Whether the page has dark.json at all. Without it the runtime keeps a slide
// whole when its own pixels are a dark page (lib/slideDarkUrl.ts).
export const HAS_DARK_META: boolean = !!darkBuilt;

function darkPlan(key: string, w: number, h: number, over: Record<string, unknown> | null): SlidePlan | undefined {
  const b = darkBuilt ? darkBuilt[key] : undefined;
  const o = over ? over[key] : undefined;
  if (b === undefined && o === undefined) return undefined;
  try {
    const built = b === undefined ? undefined : parsePlan(b, w, h, false);
    const own = o === undefined ? undefined : parsePlan(o, w, h, true);
    if (built === null) warnOnce(`web-content/slides/dark.json: the entry of ${key} is malformed; the slide is folded whole`);
    if (own === null) warnOnce(`web-content/slides/notes.json: the "dark" entry of ${key} is malformed; left out`);
    return resolvePlan(built === null || built === 'fold' ? undefined : built, own === null ? undefined : own);
  } catch (e) {
    warnOnce(`dark slide plans could not be read (${e instanceof Error ? e.message : String(e)}); slides are folded whole`);
    return undefined;
  }
}

function buildSlides(): { slides: Record<string, SlideInfo>; deck: Record<LectureId, string[]> } {
  const rawIndex = slideJson('index.json');
  const index = slideIndexEntries(rawIndex);
  const sizes = slideDeckSizes(rawIndex);
  const notes = asObj(slideJson('notes.json'));
  const titles = (notes && asObj(notes.titles)) || {};
  const darkOver = (notes && asObj(notes.dark)) || null;
  const imgs: Record<string, string> = {};
  for (const p of Object.keys(slideImgFiles)) {
    const key = slideImageKey(p); // the same rule as check S9 in scripts/slide-audit.ts
    if (key) imgs[key] = slideImgFiles[p];
  }
  const keys = new Set([...Object.keys(index), ...Object.keys(imgs)]);
  const slides: Record<string, SlideInfo> = {};
  const deck: Record<LectureId, string[]> = {};
  for (const l of LECTURES) deck[l.id] = [];
  for (const s of SOURCE_DECKS) deck[s.id] = [];
  const foreign = new Set<string>();
  for (const key of keys) {
    const [lec, num] = key.split('-');
    if (!deck[lec]) {
      foreign.add(lec); // a deck the project config does not list
      continue;
    }
    const n = parseInt(num, 10);
    const e = index[key] || {};
    const ds = sizes.decks[lec] || sizes.fallback;
    const ew = Number(e.width);
    const eh = Number(e.height);
    const w = ew > 0 && eh > 0 ? ew : ds ? ds.w : 1200;
    const h = ew > 0 && eh > 0 ? eh : ds ? ds.h : 900;
    const own = typeof e.title === 'string' ? e.title.replace(/\s+/g, ' ').trim() : '';
    const named = typeof titles[key] === 'string' ? (titles[key] as string).trim() : '';
    slides[key] = {
      key,
      lec: lec as LectureId,
      n,
      w,
      h,
      ar: w > 0 && h > 0 ? w / h : 4 / 3,
      title: named || own || `Slide ${n}`,
      text: typeof e.text === 'string' ? e.text : '',
      src: imgs[key] || '',
    };
    const plan = darkPlan(key, w, h, darkOver);
    if (plan !== undefined) slides[key].dark = plan;
    deck[lec].push(key);
  }
  if (foreign.size) warnOnce(`web-content/slides holds decks the project config does not list: ${[...foreign].join(', ')}`);
  // check-content rule S9 refuses to publish this; a dev build still loads
  const noImg = Object.keys(slides).filter((k) => !slides[k].src);
  if (noImg.length) warnOnce(`slide images missing (the panel would be empty): ${noImg.join(', ')}; run web-app/scripts/build-slides.ts`);
  for (const l of Object.keys(deck)) deck[l].sort((a, b) => slides[a].n - slides[b].n);
  return { slides, deck };
}

const SLIDE_CAT = buildSlides();

// Every known slide by key.
export const SLIDES: Record<string, SlideInfo> = SLIDE_CAT.slides;
// Keys of each deck in slide order.
export const DECK: Record<LectureId, string[]> = SLIDE_CAT.deck;
// Every deck in the lecture order of the project config.
export const SLIDE_KEYS: string[] = LECTURES.flatMap((l) => DECK[l.id] || []);

// The top level elements of the article in document order, as App.tsx draws
// them: the chapter heading, the intro blocks, then each section heading and
// its blocks. Blocks that draw nothing (:::overview, :::related, a rule)
// still pass their marker on but are not part of a run.
const NO_ELEMENT = new Set<Block['t']>(['meta', 'terms', 'hr']);
const slideItems: SlideItem[] = [];
for (const g of GROUPS) {
  const isChapter = g.id === g.ch.id;
  const head = isChapter ? g.ch : g.ch.sections.find((s) => s.id === g.id);
  slideItems.push({ id: g.id, secId: g.id, sl: head ? head.sl : undefined, shown: true, heading: true, text: () => g.title });
  for (const b of g.blocks) {
    slideItems.push({
      id: b.bid || '',
      secId: g.id,
      sl: b.sl,
      shown: !NO_ELEMENT.has(b.t),
      heading: b.t === 'heading',
      text: () => (b.t === 'figure' ? b.captionText : plainBlocks([b])),
    });
  }
}

// The side panel follows unit deck slides only: a marker's notes page keys
// are left out of the runs (a passage mapped only to notes pages behaves as a
// notes only passage), and kept for PLACES, so a notes page in the large view
// still lists where the notes explain it.
const panelItems: SlideItem[] = SOURCE_DECKS.length ? slideItems.map((it) => (it.sl ? { ...it, sl: it.sl.filter((k) => !sourceOfKey(k)) } : it)) : slideItems;
const SLIDE_MAP = buildSlideMap(panelItems, (k) => !!SLIDES[k]);
const FULL_MAP = SOURCE_DECKS.length ? buildSlideMap(slideItems, (k) => !!SLIDES[k]) : SLIDE_MAP;
if (FULL_MAP.unknown.length) {
  warnOnce(
    SLIDE_KEYS.length
      ? `slide markers name slides that are not in web-content/slides: ${FULL_MAP.unknown.join(', ')}`
      : 'slide markers found but web-content/slides has no slides; run web-app/scripts/build-slides.ts',
  );
}

// Document order. Every element in a run has an entry in RUN_OF_BLOCK.
const RUNS_LEC = SLIDE_MAP.runs.map((r) => ({
  ...r,
  lec: (CHAPTER_BY_ID[r.secId] || DOC.chapters[0])?.lecture || FIRST_LECTURE,
}));
const RUN_BACK = notesOnlyFallbacks(
  RUNS_LEC,
  (k) => (SLIDES[k] ? SLIDES[k].lec : k.split('-')[0]),
  (lec) => (DECK[lec] || [])[0],
);
export const SLIDE_RUNS: SlideRun[] = RUNS_LEC.map((r, i) => ({ ...r, back: RUN_BACK[i].key, keep: RUN_BACK[i].keep }));

// DOM id of a top level element (block or heading) to its index in SLIDE_RUNS.
export const RUN_OF_BLOCK: Record<string, number> = SLIDE_MAP.runOf;

// Slide key to the places in the notes that explain it, in document order.
export const PLACES: Record<string, SlidePlace[]> = {};
for (const [key, list] of Object.entries(SLIDE_MAP.places)) {
  PLACES[key] = list.map((p) => ({ ...p, secTitle: TITLE_BY_ID[p.secId] || '' }));
}
// notes pages: places from the full map, each pointed at the panel run of its first block
if (FULL_MAP !== SLIDE_MAP) {
  for (const [key, list] of Object.entries(FULL_MAP.places)) {
    if (!sourceOfKey(key)) continue;
    PLACES[key] = list.map((p) => ({ ...p, run: SLIDE_MAP.runOf[p.bid] ?? 0, secTitle: TITLE_BY_ID[p.secId] || '' }));
  }
}

// Chapter or section id to the slides mapped in it, in order of first use.
export const SECTION_SLIDES: Record<string, string[]> = {};
for (const r of SLIDE_RUNS) {
  const list = SECTION_SLIDES[r.secId] || (SECTION_SLIDES[r.secId] = []);
  for (const k of r.set) if (!list.includes(k)) list.push(k);
}

// "#slide:L8-17" link targets. The DOM id is the first place in the notes
// (so a plain click without the slide UI still lands somewhere useful).
for (const key of [...SLIDE_KEYS, ...SOURCE_DECKS.flatMap((d) => DECK[d.id] || [])]) {
  const s = SLIDES[key];
  const p = PLACES[key] ? PLACES[key][0] : undefined;
  const src = sourceOfKey(key);
  addAnchor(`slide:${key}`, {
    id: p ? p.bid : '',
    kind: 'slide',
    label: src ? `${src.label}, page ${s.n}` : `Slide ${s.n}`,
    secId: p ? p.secId : '',
    secTitle: p ? p.secTitle : '',
    lecture: s.lec,
    preview: [],
    full: [],
    slide: key,
  });
}

/* ------------------------------------------------------------ section pins
   The stretches the writer marked with {pin:...} (parser.ts, buildPinStretches;
   subjects/comparc-a/ratings/section-pins/SPEC.md 9.1): the figure each one
   keeps in the side panel. lib/sectionPins.ts follows the reading over them.
   Built over the same top level elements as the slide map. */

const pinItems: PinItem[] = [];
for (const g of GROUPS) {
  const isChapter = g.id === g.ch.id;
  const head = isChapter ? undefined : g.ch.sections.find((s) => s.id === g.id);
  pinItems.push({ id: g.id, secId: g.id, shown: true, level: isChapter ? 1 : 2, pin: head ? head.pin : undefined });
  for (const b of g.blocks) {
    pinItems.push({
      id: b.bid || '',
      secId: g.id,
      shown: !NO_ELEMENT.has(b.t),
      level: b.t === 'heading' ? 3 : undefined,
      pin: b.pin,
      fig: b.t === 'figure' ? b.id : undefined,
    });
  }
}
// a figure can be kept beside the text only when its drawing is in the page
const PIN_MAP = buildPinStretches(pinItems, (id) => figureReady(id));
// the checker (scripts/pin-markers.ts, FP2 to FP4) stops these before a publish
if (PIN_MAP.unknown.length) warnOnce(`pin markers name figures that are not in this page: ${PIN_MAP.unknown.join(', ')}`);
if (PIN_MAP.forward.length) warnOnce(`pin markers keep a figure that comes later: ${PIN_MAP.forward.map((f) => `${f.fig} at #${f.at}`).join(', ')}`);
if (PIN_MAP.empty.length) warnOnce(`pin markers that keep nothing beside the text: ${PIN_MAP.empty.map((a) => `#${a}`).join(', ')}`);

/** The stretches of the page in document order (empty without {pin:} markers). */
export const PIN_STRETCHES: PinStretch[] = PIN_MAP.stretches;
/** DOM id of a top level element to the index of its stretch in PIN_STRETCHES. */
export const STRETCH_OF_BLOCK: Record<string, number> = PIN_MAP.stretchOf;
/** The page has at least one stretch: the tracker, the Aa row and the Help row exist only then. */
export const HAS_PIN_STRETCHES: boolean = PIN_STRETCHES.length > 0;

/* ----------------------------------------------------------------- resolve */

// Can this placed instance show what a "#try:" preset asks for? An instance
// placed with `algos=` only offers those algorithms (a link that names its own
// `algos` lifts the limit), so a link asking for another algorithm would
// silently show the instance's first one instead.
function slotCanShow(slot: WidgetSlotInfo, preset: Record<string, string>): boolean {
  const lock = slot.params.algos;
  if (!lock || !preset.algo || preset.algos) return true;
  const want = preset.algo.trim().toUpperCase();
  return lock.split(/[\s,]+/).some((a) => a.trim().toUpperCase() === want);
}

// The placed instances a "#try:" link may open, best tier first: instances
// locked to the link's `tab`, else instances that can show the link's
// algorithm (among those, the ones placed in the link's `view` when any is),
// else (nothing fits) every instance. Within a tier the order is document
// order; the link layer picks the nearest one after the link.
export function trySlotCandidates(widget: string, preset: Record<string, string>): WidgetSlotInfo[] {
  const slots = WIDGET_SLOTS.filter((w) => w.widget === widget);
  if (preset.tab) {
    const same = slots.filter((w) => w.params.tab === preset.tab);
    if (same.length) return same;
  }
  const fit = slots.filter((w) => slotCanShow(w, preset));
  if (preset.view) {
    const sameView = fit.filter((w) => w.params.view === preset.view);
    if (sameView.length) return sameView;
  }
  return fit.length ? fit : slots;
}

// The preset a "#try:" link sends, adjusted for the instance it lands on. An
// instance placed in a special view (page replacement `view=inclusion`, disk
// scheduling `view=compare`) keeps that view under a merged preset; a link that
// names an algorithm but no view asks for that algorithm's trace.
export function tryPresetFor(slot: WidgetSlotInfo | undefined, preset: Record<string, string>): Record<string, string> {
  if (!slot || preset.view || !preset.algo) return preset;
  const v = slot.params.view;
  return v && v !== 'trace' ? { ...preset, view: 'trace' } : preset;
}

// Resolves the target of an internal link. Accepts the href with or without
// its leading "#". For "#try:<widget>?<params>" the result names the slot to
// scroll to and the preset to send: the first slot of trySlotCandidates (same
// `tab` first, else one that can show the link's algorithm). Without a placed
// slot it falls back to the widget's heading based panel ("widget-<id>"). The
// link layer picks the nearest candidate after the link itself.
export function resolveHref(
  href: string,
): { anchor: AnchorInfo | null; domId: string; slot?: WidgetSlotInfo; preset?: Record<string, string>; gset?: Record<string, string> } | null {
  let body = String(href || '').replace(/^#/, '');
  if (!body) return null;
  if (body.startsWith('slide:')) {
    // "slide:l8-017" and "slide:L8-17" name the same slide
    const key = normSlideKey(body.slice(6));
    if (!key) return null;
    body = `slide:${key}`;
  }
  if (body.startsWith('try:')) {
    const q = body.indexOf('?');
    const widget = (q === -1 ? body.slice(4) : body.slice(4, q)).trim();
    if (!widget) return null;
    const preset = q === -1 ? {} : parseParams(body.slice(q + 1));
    const slot = trySlotCandidates(widget, preset)[0];
    return { anchor: null, domId: slot ? slot.domId : `widget-${widget}`, slot, preset: tryPresetFor(slot, preset) };
  }
  // "#fig:<id>?name=value": a link that sets the sliders of a graph (ratings/graphs/SPEC.md 3.6)
  const gq = body.startsWith('fig:') ? body.indexOf('?') : -1;
  if (gq !== -1) {
    const fa = ANCHORS[body.slice(0, gq)];
    return fa ? { anchor: fa, domId: fa.id, gset: parseParams(body.slice(gq + 1)) } : null;
  }
  const anchor = ANCHORS[body];
  return anchor ? { anchor, domId: anchor.id } : null;
}
