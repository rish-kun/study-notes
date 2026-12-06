// Glossary: key terms and where the notes explain them, plus the later
// mentions of those terms in running text that get a quiet hover card.
//
// Built once at load from the finished document model. The terms are the
// curated rows of the ":::terms" blocks (searchIndex.ts CURATED: a real
// definition and the place that explains the term) laid over the search
// index's automatic "term" entries (each bold key term at its defining place):
// a curated row replaces the automatic term with the same key, and a "hide"
// row removes it. The walk below then goes through the notes in reading order
// and marks, in prose paragraphs and list items only, the first mention of
// each term per section, once the term has been defined: an automatic term
// after its defining block (never inside it), a curated term only after the
// walk has left its target's chapter or section (never inside it).
// The marked copies are kept in a map keyed by the original inline array, so
// the document model itself is not changed and nothing runs while scrolling.
//
// Automatic terms (bold text, not curated) are marked only in the lecture
// they come from: the same bold word can mean something else elsewhere (a
// "miss" in one lecture's cache and another lecture's lookup table, "full"
// as a buffer state and as a total). Each lecture that
// bolds the word has its own automatic entry (key "<term>@<lecture>" for a
// repeat), drawn from searchIndex.ts TERMS (one per term and lecture).
//
// Several lectures in one file: the same term may be curated in more than one
// lecture with different meanings (two lectures may both define an
// abbreviation such as "EAT" with different formulas, or revisit a core term).
// Each
// such row keeps its own entry (key "<term>@<lecture>" for a repeat), every
// variant lists all its entries, and a mention picks the entry of the lecture
// it is read in; only a lecture without its own entry falls back to the
// latest entry already defined in an earlier lecture of the same group.
//
// Source groups (project config lectureGroups; one group by default): a page
// that merges several notes files keeps each file's terms to its own
// lectures. A term, curated or automatic, is marked only in the lectures of
// its own group, a curated or "hide" row replaces or removes only the
// automatic terms of its own group, and the same wording gets one entry per
// group. So a word curated in one source file never shows that card inside
// another source file's lectures, exactly as in the separate files.

import { DOC, sameLectureGroup } from './content';
import type { LectureId } from './content';
import type { Block, Inline } from './parser';
import { CURATED, GROUP_TITLE, TERMS, curatedFor, plainText } from './searchIndex';
import type { EchoNode } from './recapEcho';

export interface GlossTerm {
  key: string;
  term: string; // may hold script marks (searchIndex.ts): draw with ScriptText
  def: string; // the same (a curated card text is as written, see defInl)
  target: string; // DOM id of the defining block, or of the curated target
  secTitle: string;
  lecture: LectureId;
  defInl?: Inline[]; // the card text parsed, drawn with Inl (curated; automatic when it has math)
  home?: Set<string>; // curated: chapter and section ids where the term is not marked
  homeEnd?: string; // curated: the last of those in reading order; active after it
}

// A marked mention, rendered by Inl as <span class="gloss" data-gloss="key">.
export type GlossNode = { t: 'gloss'; key: string; v: string };
// (EchoNode: an answer repeated in a recap row, lib/recapEcho.ts; drawn by Render.tsx)
export type GlossInline = Inline | GlossNode | EchoNode | { t: 'em'; c: GlossInline[] };

export const GLOSSARY: Record<string, GlossTerm> = {};

// Everyday words that are bold somewhere but would mark ordinary prose
// (or are only emphasis, not terms). Automatic terms only: a curated row
// with one of these words is still used.
const TOO_COMMON = new Set([
  'page', 'pages', 'frame', 'frames', 'disk', 'disks', 'process', 'memory', 'block', 'blocks', 'data', 'time',
  'head', 'processor', 'firmware', 'optimal', 'lower priority', 'lower-priority', 'upper bound', 'lower bound',
  'computer architecture', 'old data', 'new data', 'old parity', 'new parity',
  // question words and plain adjectives, verbs and nouns that are bold for
  // emphasis or as a state name, and would mark ordinary sentences
  'when', 'which', 'what', 'where', 'while', 'new', 'old', 'full', 'empty', 'blocked', 'unblocked', 'blocking', 'ready',
  'running', 'waiting', 'hit', 'hits', 'miss', 'misses', 'exit', 'created', 'completes', 'terminates', 'succeeds',
  'cannot', 'even', 'twice', 'odd', 'yes', 'outside', 'present', 'required', 'request', 'need', 'cost', 'speed',
  'size', 'max', 'maximum', 'minimum', 'average', 'available', 'allocation', 'fastest', 'upward', 'downward',
  'aborts', 'refused', 'refuses', 'denied', 'wait', 'pulls', 'pushes', 'compete', 'cooperate', 'maximize',
  'minimize', 'error', 'body', 'header', 'text', 'code', 'group', 'user',
]);

// Context rules for running prose (UX round 1, finding 4). The marks are
// found by plain word matching, which cannot tell a term from the same word
// used in its ordinary sense ("and" the MIPS instruction against "and" the
// conjunction, "a way of the cache" against "in the same way"). So:
//
//  1. A term written in bold only as code (**`and`**, **`add`**) names an
//     identifier: it is never matched in prose. Code spans are not marked
//     either, so such a term shows no card in running text.
//  2. A one-word term that is also a common English word (the list below)
//     is not matched in prose, curated or not. It keeps its search entry,
//     and a link the notes write on purpose ([way](#...)) still shows the
//     curated card (curatedTermForLink).
//  3. A term written in lower case is not matched by a capitalised word in
//     the middle of a sentence: that is a name ("Branch Adder", "Product
//     register"), not the term.
const COMMON_WORDS = new Set([
  // function words, ordinals and sentence connectives
  'and', 'or', 'not', 'nor', 'but', 'then', 'else', 'all', 'any', 'each', 'both', 'first', 'last', 'next', 'same',
  'other', 'parallel', 'dependent',
  // operations that are also everyday verbs
  'add', 'sub', 'set', 'get', 'put', 'move', 'load', 'store', 'branch', 'jump', 'call', 'return', 'shift', 'read',
  'write', 'copy', 'clear', 'test', 'skip', 'halt', 'stop', 'run', 'issue', 'restore',
  // everyday nouns and adjectives
  'way', 'entry', 'line', 'time', 'value', 'word', 'head', 'ready', 'control', 'distance', 'destination', 'product', 'result',
  'order', 'case', 'step', 'part', 'level', 'number',
]);

/** Rule 2: a one-word wording that is a common English word (plural, -s, -ed and -ing forms included). */
export function isCommonWord(text: string): boolean {
  const t = text.trim().toLowerCase();
  if (!/^[a-z]+$/.test(t)) return false;
  const stems = [t];
  if (t.endsWith('ies')) stems.push(t.slice(0, -3) + 'y');
  if (t.endsWith('es') || t.endsWith('ed')) stems.push(t.slice(0, -2), t.slice(0, -1));
  else if (t.endsWith('s')) stems.push(t.slice(0, -1));
  if (t.endsWith('ing')) stems.push(t.slice(0, -3), t.slice(0, -3) + 'e');
  return stems.some((w) => COMMON_WORDS.has(w));
}

/**
 * Rule 3: `found` (as written in the text, at `at` in `text`) is a capitalised
 * form of a lower case term in the middle of a sentence. The start of a text
 * run counts as a sentence start, so a mark is never lost for want of context.
 */
export function capitalisedName(term: string, found: string, text: string, at: number): boolean {
  if (term !== term.toLowerCase() || found[0] === found[0].toLowerCase()) return false;
  const before = text.slice(0, at).trimEnd();
  if (!before) return false;
  return !/[.!?:;(“"']$/.test(before);
}

// Rule 1: the bold runs of each lecture, as plain lower case text, split by
// whether the bold holds prose or only code. A term whose bold runs in its
// lecture are all code is an identifier.
const BOLD_CODE = new Set<string>();
const BOLD_PROSE = new Set<string>();
{
  const seen = new Set<unknown>();
  const inlText = (inl: Inline[]): string =>
    inl.map((n) => ('v' in n && typeof n.v === 'string' ? n.v : 'c' in n ? inlText(n.c) : '')).join('');
  const onlyCode = (inl: Inline[]) =>
    inl.some((n) => n.t === 'code') && inl.every((n) => n.t === 'code' || (n.t === 'text' && !n.v.trim()));
  const scanInl = (inl: Inline[], lec: string) => {
    for (const n of inl) {
      if (n.t === 'strong') {
        const k = `${lec}|${plainText(inlText(n.c)).replace(/\s+/g, ' ').trim().toLowerCase().replace(/[\s,;]+$/, '')}`;
        (onlyCode(n.c) ? BOLD_CODE : BOLD_PROSE).add(k);
      } else if ('c' in n && Array.isArray(n.c)) scanInl(n.c, lec);
    }
  };
  // every inline run anywhere in a chapter's blocks (prose, lists, tables, callouts, questions)
  const scan = (x: unknown, lec: string): void => {
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    if (Array.isArray(x)) {
      const first = x[0] as { t?: unknown } | undefined;
      if (first && typeof first.t === 'string' && ('v' in first || 'c' in first)) scanInl(x as Inline[], lec);
      for (const y of x) scan(y, lec);
      return;
    }
    for (const [k, v] of Object.entries(x as Record<string, unknown>)) if (k !== 'chapter') scan(v, lec);
  };
  for (const ch of DOC.chapters) {
    scan(ch.intro, ch.lecture);
    for (const s of ch.sections) scan(s.blocks, ch.lecture);
  }
}
const codeBorn = (term: string, lecture: string) => {
  const k = `${lecture}|${term.replace(/\s+/g, ' ').trim().toLowerCase()}`;
  return BOLD_CODE.has(k) && !BOLD_PROSE.has(k);
};
/** Glossary keys of identifier terms (rule 1): never marked in prose. */
const CODE_KEYS = new Set<string>();

interface Variant {
  text: string; // how it is written
  key: string; // glossary key it points to (the first entry)
  keys: string[]; // every entry it names, in reading order (one per lecture; the first of each source group may be of either kind)
  exact: boolean; // acronyms match with their case
  prose: boolean; // matched in running prose (false: rules 1 and 2 above; still used for link cards)
}

const variants: Variant[] = [];

// a word in capitals (EAT, TLB, CR3, GDT entry): the whole variant keeps its case
const isAcronym = (s: string) => /\b[A-Z]{2,}/.test(s);

// Variant texts that a "hide" row removes (the automatic terms of the row's
// source group may not use them).
const hiddenIn = (text: string, lecture: string) =>
  CURATED.some((c) => c.hide && c.keys.includes(text) && sameLectureGroup(c.lecture, lecture));

// The curated row (shown or hidden) of the lecture's source group that covers an automatic term key.
const curatedHere = (key: string, lecture: string) => curatedFor(key, (c) => sameLectureGroup(c.lecture, lecture));

function addVariant(text: string, key: string, curated = false) {
  const t = text.trim();
  const lower = t.toLowerCase();
  if (t.length < 3) return;
  const next = GLOSSARY[key];
  if (!next) return;
  // a part label such as "(a)" in bold is not a term either
  if (!curated && (TOO_COMMON.has(lower) || hiddenIn(lower, next.lecture) || /^\([a-z0-9]\)$/.test(lower))) return;
  const have = variants.find((v) => v.text.toLowerCase() === lower);
  if (have) {
    const prev = GLOSSARY[have.key];
    if (!prev || have.keys.includes(key)) return;
    const group = have.keys.map((k) => GLOSSARY[k]).filter((g) => g && sameLectureGroup(g.lecture, next.lecture));
    // the first entry of another source group with this wording: that group's own
    if (!group.length) have.keys.push(key);
    // a curated row of another lecture with the same wording: one more entry
    else if (curated && next.home && group.every((g) => g.home && g.lecture !== next.lecture)) have.keys.push(key);
    // the same automatic term bold again in another lecture: that lecture's
    // own entry (a curated wording keeps the variant to itself)
    else if (!curated && !next.home && group.every((g) => !g.home && g.lecture !== next.lecture)) {
      have.keys.push(key);
    }
    return;
  }
  variants.push({ text: t, key, keys: [key], exact: isAcronym(t), prose: !isCommonWord(t) });
}

// Reading order of chapters and sections, for the end of a curated term's home.
const GROUP_ORDER: string[] = DOC.chapters.flatMap((c) => [c.id, ...c.sections.map((s) => s.id)]);

// Curated terms first, so their variants win over automatic ones.
for (const c of CURATED) {
  if (c.hide) continue;
  // a target that does not resolve falls back to the automatic term's place
  const auto = c.anchor ? undefined : TERMS.find((d) => curatedHere(d.key, d.lecture) === c);
  if (!c.anchor && !auto) continue;
  const lecture = c.anchor ? c.anchor.lecture : auto!.lecture;
  // the same term curated again: a new entry only for another lecture
  let key = c.key;
  if (GLOSSARY[key]) {
    if (GLOSSARY[key].lecture === lecture) continue;
    key = `${c.key}@${lecture}`;
    if (GLOSSARY[key]) continue;
  }
  const home = c.anchor ? c.home : [auto!.groupId];
  const homeEnd = home.reduce((a, b) => (GROUP_ORDER.indexOf(b) > GROUP_ORDER.indexOf(a) ? b : a), home[0]);
  GLOSSARY[key] = {
    key,
    term: c.term,
    def: c.def,
    defInl: c.defInl,
    target: c.anchor ? c.anchor.id : auto!.target,
    secTitle: c.anchor ? GROUP_TITLE[c.anchor.secId] || c.anchor.secTitle.replace(/\$/g, '') : auto!.secTitle,
    lecture,
    home: new Set(home),
    homeEnd,
  };
  addVariant(c.term, key, true);
  for (const a of c.aliases) addVariant(a, key, true);
  const m = /^(.+?)\s*\(([^()]+)\)$/.exec(c.term);
  if (m) {
    addVariant(m[1], key, true);
    addVariant(m[2], key, true);
  }
}

for (const d of TERMS) {
  // replaced by a curated term of its group, or hidden by a "hide" row of its
  // group; or too common to mark
  if (curatedHere(d.key, d.lecture) || TOO_COMMON.has(plainText(d.term).toLowerCase())) continue;
  // one entry per lecture (TERMS holds the first bold use in each lecture)
  let key = d.key;
  if (GLOSSARY[key]) {
    // a curated term of the same group holds this key
    if (GLOSSARY[key].home && sameLectureGroup(GLOSSARY[key].lecture, d.lecture)) continue;
    key = `${d.key}@${d.lecture}`;
    if (GLOSSARY[key]) continue;
  }
  GLOSSARY[key] = { key, term: d.term, def: d.def, defInl: d.defInl, target: d.target, secTitle: d.secTitle, lecture: d.lecture };
  // variants are matched against running text: no script marks
  const plain = plainText(d.term);
  if (codeBorn(plain, d.lecture)) CODE_KEYS.add(key);
  addVariant(plain, key);
  // "Effective access time (EAT)": the long form and the short form both
  const m = /^(.+?)\s*\(([^()]+)\)$/.exec(plain);
  if (m) {
    addVariant(m[1], key);
    addVariant(m[2], key);
  }
}

const VARIANT_BY_LOWER = new Map(variants.map((v) => [v.text.toLowerCase(), v]));

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Longest variants first, so "cache line size" wins over "cache line".
const RE_TERMS = variants.length
  ? new RegExp(
      `(?<![\\w-])(${variants
        .map((v) => v.text)
        .sort((a, b) => b.length - a.length)
        .map(escape)
        .join('|')})(?:s|es)?(?![\\w-])`,
      'gi',
    )
  : null;

/* -------------------------------------------------------------------- walk */

const GLOSSED = new Map<Inline[], GlossInline[]>();
export let GLOSS_MARKS = 0;

interface WalkState {
  lecture: string; // lecture of the chapter being walked
  defined: Set<string>; // terms whose defining block has been passed
  order: Map<string, number>; // term key -> when it was defined (for the latest earlier entry)
  used: Set<string>; // terms already marked in the current section
  block: string; // the top level block being walked
  group: string; // the chapter (intro) or section being walked
}

// The entry a variant means in the lecture being read, among the entries of
// the lecture's source group only ('' when the group has none): that
// lecture's own entry when it has one (marked only once it is defined), else
// the latest entry already defined in an earlier lecture of the group.
function pickKey(v: Variant, st: WalkState): string {
  const keys = v.keys.filter((k) => GLOSSARY[k] && sameLectureGroup(GLOSSARY[k].lecture, st.lecture));
  if (!keys.length) return '';
  if (keys.length === 1) return keys[0];
  const own = keys.find((k) => GLOSSARY[k].lecture === st.lecture);
  if (own) return own;
  let best = keys[0];
  let at = -1;
  for (const k of keys) {
    const t = st.order.get(k);
    if (t !== undefined && t > at) {
      at = t;
      best = k;
    }
  }
  return best;
}

function markText(v: string, st: WalkState, out: GlossInline[]): boolean {
  if (!RE_TERMS) return false;
  RE_TERMS.lastIndex = 0;
  let from = 0;
  let changed = false;
  let m: RegExpExecArray | null;
  while ((m = RE_TERMS.exec(v))) {
    const variant = VARIANT_BY_LOWER.get(m[1].toLowerCase());
    if (!variant) continue;
    if (variant.exact && m[1] !== variant.text) continue;
    if (!variant.prose || capitalisedName(variant.text, m[1], v, m.index)) continue; // rules 2 and 3
    const pick = pickKey(variant, st);
    if (!pick || CODE_KEYS.has(pick)) continue; // the wording means nothing in this source group, or names an identifier (rule 1)
    const term = GLOSSARY[pick];
    if (!term || !st.defined.has(term.key) || st.used.has(term.key) || term.target === st.block) continue;
    // an automatic term stays in its own lecture (a curated one may carry on)
    if (!term.home && term.lecture !== st.lecture) continue;
    if (term.home && term.home.has(st.group)) continue;
    st.used.add(term.key);
    if (m.index > from) out.push({ t: 'text', v: v.slice(from, m.index) });
    out.push({ t: 'gloss', key: term.key, v: m[0] });
    from = m.index + m[0].length;
    changed = true;
    GLOSS_MARKS++;
  }
  if (changed && from < v.length) out.push({ t: 'text', v: v.slice(from) });
  return changed;
}

// Marks plain text and emphasis; bold (labels, terms being defined), links,
// code, math, references and cloze answers stay as they are.
function markInline(inl: Inline[], st: WalkState): GlossInline[] | null {
  let out: GlossInline[] | null = null;
  for (let i = 0; i < inl.length; i++) {
    const n = inl[i];
    let rep: GlossInline[] | null = null;
    if (n.t === 'text') {
      const parts: GlossInline[] = [];
      if (markText(n.v, st, parts)) rep = parts;
    } else if (n.t === 'em') {
      const c = markInline(n.c, st);
      if (c) rep = [{ t: 'em', c }];
    }
    if (rep) {
      out ||= inl.slice(0, i);
      out.push(...rep);
    } else if (out) {
      out.push(n);
    }
  }
  return out;
}

function markRun(inl: Inline[], st: WalkState) {
  const r = markInline(inl, st);
  if (r) GLOSSED.set(inl, r);
}

// Prose only: paragraphs, list items, and those inside callout bodies.
function walkBlocks(blocks: Block[], st: WalkState) {
  for (const b of blocks) {
    switch (b.t) {
      case 'p':
        markRun(b.inl, st);
        break;
      case 'list':
        for (const it of b.items) {
          markRun(it.inl, st);
          walkBlocks(it.children, st);
        }
        break;
      case 'callout':
        if (b.kind !== 'formula') walkBlocks(b.body, st);
        break;
      default:
        break;
    }
  }
}

function build() {
  const defs: Record<string, string[]> = {}; // block id to the automatic terms it defines
  const ends: Record<string, string[]> = {}; // chapter or section id to the curated terms active after it
  for (const t of Object.values(GLOSSARY)) {
    if (t.home) (ends[t.homeEnd || ''] ||= []).push(t.key);
    else (defs[t.target] ||= []).push(t.key);
  }
  const st: WalkState = { lecture: '', defined: new Set(), order: new Map(), used: new Set(), block: '', group: '' };
  const define = (k: string) => {
    if (st.defined.has(k)) return;
    st.defined.add(k);
    st.order.set(k, st.order.size);
  };
  for (const ch of DOC.chapters) {
    st.lecture = ch.lecture;
    const groups = [{ id: ch.id, blocks: ch.intro }, ...ch.sections.map((s) => ({ id: s.id, blocks: s.blocks }))];
    for (const g of groups) {
      st.used = new Set();
      st.group = g.id;
      for (const b of g.blocks) {
        st.block = b.bid || '';
        walkBlocks([b], st);
        for (const k of defs[st.block] || []) define(k);
      }
      for (const k of ends[g.id] || []) define(k);
    }
  }
}

build();

// Debug aid for checking the curated terms: window.__glossary() lists the keys.
if (typeof window !== 'undefined') {
  (window as any).__glossary = () => Object.keys(GLOSSARY).sort();
}

/**
 * The curated term a link names, when the link's words are the term (or one of
 * its variants, plural allowed) and it points at the term's own target: its
 * preview then shows the curated card text ("[EAT](#eat)", "[the key
 * idea](#key-idea)").
 */
export function curatedTermForLink(text: string, domId: string): GlossTerm | null {
  const t = text.replace(/\s+/g, ' ').trim().toLowerCase();
  if (!t) return null;
  const forms = [t, t.replace(/(?:es|s)$/, '')];
  const m = /^(.+?)\s*\(([^()]+)\)$/.exec(t);
  if (m) forms.push(m[1], m[2]);
  for (const f of forms) {
    const v = VARIANT_BY_LOWER.get(f);
    for (const k of v ? v.keys : []) {
      const term = GLOSSARY[k];
      if (term && term.home && term.defInl && term.target === domId) return term;
    }
  }
  return null;
}

// The marked copy of an inline run, or the run itself.
export function glossed(inl: Inline[]): GlossInline[] {
  return GLOSSED.get(inl) || inl;
}
