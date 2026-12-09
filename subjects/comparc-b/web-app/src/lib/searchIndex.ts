// Search index, built by walking the finished document model (ids, figure and
// question numbers already assigned by content.ts). Entry order matters: the
// search dialog breaks score ties by it.
//
// The walker and the math cleaner are this file's own, so snippets never show
// raw LaTeX and the index does not depend on how other code flattens text.

import * as content from './content';
import { ANCHORS, CHAPTER_BY_ID, DOC, LECTURES, SOURCE_DECKS, warnOnce } from './content';
import type { AnchorInfo, LectureId } from './content';
import { parseInline } from './parser';
import { DECK, SLIDES } from './slides';
import type { Block, Inline } from './parser';
import { lectureAliases, lectureNumbers, normSearch } from './searchNorm';
import { graphWords } from 'virtual:notes-graphs';

export type SearchKind = 'heading' | 'term' | 'formula' | 'figure' | 'question' | 'recap' | 'text' | 'solution' | 'slide';

export interface SearchEntry {
  kind: SearchKind;
  target: string; // DOM id to scroll to
  secTitle: string;
  lecture: LectureId;
  text: string; // what the snippet shows
  lower: string; // what the query is matched against (lower case)
  title?: string; // short name shown before the snippet: the term, the formula or recap title
  qid?: string; // solution that must be opened first
  n?: number; // figure, question or slide number, for "fig 8", "q 12" and "slide 17"
  slide?: string; // a lecture slide ("L6-17"): opens the large slide view instead of scrolling
}

/* ------------------------------------------------------------ math cleaner
   cleanMath() turns TeX into readable text. Subscripts and superscripts are
   kept as marked runs: SCRIPT_OPEN, then '_' or '^', the script, then
   SCRIPT_CLOSE; XOR_MARK stands for the XOR sign. plainText() drops the marks
   ("X_4 xor X_1'"), which is what queries are matched against; the search
   dialog and the key term cards draw the marked runs as real subscripts,
   superscripts and the XOR sign (scriptChars()). */

export const SCRIPT_OPEN = '\u0001';
export const SCRIPT_CLOSE = '\u0002';
export const XOR_MARK = '\u0003';

/** The text without script marks, as a reader would type it. */
export function plainText(s: string): string {
  return s.replace(/\u0003/g, 'xor').replace(/[\u0001\u0002]/g, '');
}

export interface ScriptChars {
  plain: string; // plainText(s)
  disp: string[]; // per character of plain: what to draw ('' draws nothing)
  style: number[]; // per character of plain: 0 normal, 1 subscript, 2 superscript
}

/** Splits a marked string into its plain text and how to draw each character. */
export function scriptChars(s: string): ScriptChars {
  let plain = '';
  const disp: string[] = [];
  const style: number[] = [];
  const stack: number[] = [];
  const cur = () => (stack.length ? stack[stack.length - 1] : 0);
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === SCRIPT_OPEN) {
      const op = s[i + 1];
      if (op === '_' || op === '^') {
        plain += op;
        disp.push('');
        style.push(cur());
        stack.push(op === '^' ? 2 : 1);
        i++;
      }
      continue;
    }
    if (c === SCRIPT_CLOSE) {
      stack.pop();
      continue;
    }
    if (c === XOR_MARK) {
      plain += 'xor';
      disp.push('\u2295', '', '');
      style.push(cur(), cur(), cur());
      continue;
    }
    plain += c;
    disp.push(c);
    style.push(cur());
  }
  return { plain, disp, style };
}

const GREEK = new Set([
  'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'zeta', 'eta', 'theta', 'vartheta', 'iota', 'kappa',
  'lambda', 'mu', 'nu', 'xi', 'pi', 'rho', 'sigma', 'tau', 'upsilon', 'phi', 'varphi', 'chi', 'psi', 'omega',
  'Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Phi', 'Psi', 'Omega',
]);

// Macros replaced by a word or an ASCII symbol.
const WORDS: Record<string, string> = {
  times: ' x ', cdot: ' * ', div: ' / ', pm: ' +/- ', oplus: ` ${XOR_MARK} `, land: ' and ', lor: ' or ', neg: ' not ',
  le: ' <= ', leq: ' <= ', ge: ' >= ', geq: ' >= ', ne: ' != ', neq: ' != ', approx: ' ~ ', sim: ' ~ ',
  equiv: ' = ', coloneqq: ' := ', to: ' -> ', rightarrow: ' -> ', Rightarrow: ' => ', implies: ' => ', iff: ' <=> ',
  leftarrow: ' <- ', gets: ' <- ', mapsto: ' -> ', subseteq: ' subset of ', subset: ' subset of ',
  supseteq: ' superset of ', supset: ' superset of ', in: ' in ', notin: ' not in ', cup: ' union ',
  cap: ' intersect ', emptyset: ' empty set ', varnothing: ' empty set ', infty: ' infinity ', ldots: '...',
  dots: '...', cdots: '...', vdots: '...', mid: ' | ', vert: '|', lvert: '|', rvert: '|', Vert: '||',
  langle: '<', rangle: '>', lceil: 'ceil(', rceil: ')', lfloor: 'floor(', rfloor: ')', log: 'log', ln: 'ln',
  lg: 'lg', exp: 'exp', min: 'min', max: 'max', sum: 'sum ', prod: 'product ', bmod: ' mod ', mod: ' mod ',
  forall: ' for all ', exists: ' exists ', partial: 'd', circ: ' o ', star: '*', ast: '*', prime: "'",
  percent: '%', degree: ' degrees', checkmark: ' yes ', blacksquare: '', square: '', ell: 'l', hbar: 'h',
};

// Macros whose name is dropped and whose argument (if any) is kept.
const KEEP_ARG = new Set([
  'text', 'textrm', 'textbf', 'textit', 'texttt', 'textsf', 'textnormal', 'mathrm', 'mathbf', 'mathit', 'mathsf',
  'mathtt', 'mathcal', 'mathbb', 'mathfrak', 'boldsymbol', 'bm', 'operatorname', 'boxed', 'underline', 'overline',
  'hat', 'bar', 'tilde', 'vec', 'dot', 'ddot', 'widehat', 'widetilde', 'underbrace', 'overbrace', 'emph', 'mbox',
  'hbox', 'fbox', 'substack', 'displaystyle', 'textstyle', 'scriptstyle', 'scriptscriptstyle',
]);

// Macros dropped together with their brace argument.
const DROP_ARG = new Set(['color', 'textcolor', 'colorbox', 'phantom', 'hphantom', 'vphantom', 'label', 'tag', 'hspace', 'vspace', 'kern', 'mkern', 'mspace', 'rule', 'cline']);

// Sizing and spacing macros dropped on their own.
const DROP = new Set([
  'left', 'right', 'middle', 'big', 'Big', 'bigg', 'Bigg', 'bigl', 'bigr', 'Bigl', 'Bigr', 'biggl', 'biggr',
  'Biggl', 'Biggr', 'bigm', 'Bigm', 'quad', 'qquad', 'enspace', 'thinspace', 'medspace', 'thickspace', 'negthinspace',
  'hline', 'hfill', 'limits', 'nolimits', 'nonumber', 'notag', 'allowbreak', 'nobreak', 'strut', 'smash',
]);

// Reads a {...} group starting at s[i] === '{'; returns its content and the index after it.
function readGroup(s: string, i: number): [string, number] | null {
  if (s[i] !== '{') return null;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') {
      j++;
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) return [s.slice(i + 1, j), j + 1];
    }
  }
  return [s.slice(i + 1), s.length];
}

function skipSpaces(s: string, i: number): number {
  while (i < s.length && s[i] === ' ') i++;
  return i;
}

const wrap = (x: string) => (/^[\w.,']+$/.test(x.trim()) ? x.trim() : `(${x.trim()})`);

export function cleanMath(tex: string): string {
  let s = tex;
  s = s.replace(/\\(begin|end)\s*\{[^}]*\}(\{[^}]*\})?/g, ' ');
  s = s.replace(/\\\\(\[[^\]]*\])?/g, ' ');
  s = s.replace(/&/g, ' ');
  s = s.replace(/\\[,;:!> ]/g, ' ');
  s = s.replace(/\\([%#$_{}&])/g, '$1');
  s = s.replace(/~/g, ' ');

  // structural macros with brace arguments, innermost handled by recursion
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c !== '\\') {
      out += c;
      i++;
      continue;
    }
    const m = /^\\([a-zA-Z]+)\*?/.exec(s.slice(i));
    if (!m) {
      i++; // a lone backslash
      continue;
    }
    const name = m[1];
    let j = skipSpaces(s, i + m[0].length);
    if (name === 'frac' || name === 'dfrac' || name === 'tfrac' || name === 'cfrac' || name === 'binom' || name === 'dbinom') {
      const a = readGroup(s, j);
      if (a) {
        const b = readGroup(s, skipSpaces(s, a[1]));
        if (b) {
          const x = cleanMath(a[0]);
          const y = cleanMath(b[0]);
          out += name.endsWith('binom') ? ` C(${x}, ${y}) ` : ` ${wrap(x)} / ${wrap(y)} `;
          i = b[1];
          continue;
        }
      }
      i = j;
      continue;
    }
    if (name === 'sqrt') {
      if (s[j] === '[') {
        const close = s.indexOf(']', j);
        j = close === -1 ? j : skipSpaces(s, close + 1);
      }
      const a = readGroup(s, j);
      if (a) {
        out += ` sqrt(${cleanMath(a[0])}) `;
        i = a[1];
      } else {
        out += ' sqrt ';
        i = j;
      }
      continue;
    }
    if (DROP_ARG.has(name)) {
      const a = readGroup(s, j);
      i = a ? a[1] : j;
      if (name === 'textcolor' || name === 'colorbox') {
        // \textcolor{red}{x}: keep the second group
        const b = readGroup(s, skipSpaces(s, i));
        if (b) {
          out += cleanMath(b[0]);
          i = b[1];
        }
      }
      continue;
    }
    if (KEEP_ARG.has(name)) {
      const a = readGroup(s, j);
      if (a) {
        // text arguments are words: keep them as they are, only unescape
        out += name.startsWith('text') || name === 'mbox' || name === 'hbox' || name === 'emph' ? ` ${a[0]} ` : cleanMath(a[0]);
        i = a[1];
      } else {
        i = j;
      }
      continue;
    }
    if (DROP.has(name)) {
      i = i + m[0].length;
      continue;
    }
    if (name in WORDS) {
      out += WORDS[name];
      i = i + m[0].length;
      continue;
    }
    if (GREEK.has(name)) {
      out += ` ${name} `;
      i = i + m[0].length;
      continue;
    }
    // any other macro: keep its name as a word, without the backslash
    out += ` ${name} `;
    i = i + m[0].length;
  }

  // scripts: braced groups from the innermost out (plain groups such as the
  // {,} of 16{,}400 just lose their braces), then a single script character
  let r = out;
  for (let k = 0; k < 6; k++) {
    const next = r
      .replace(/([_^])\s*\{\s*([^{}]*?)\s*\}/g, (_m, op: string, c: string) => (c ? SCRIPT_OPEN + op + c + SCRIPT_CLOSE : ''))
      .replace(/(?<![_^]\s*)\{([^{}]*)\}/g, '$1');
    if (next === r) break;
    r = next;
  }
  r = r.replace(/(?<!\u0001)([_^])\s*([^\s\u0001\u0002\u0003{}_^])/g, (_m, op: string, c: string) => SCRIPT_OPEN + op + c + SCRIPT_CLOSE);
  return r
    .replace(/(?<!\u0001)[_^]/g, '')
    .replace(/\s+\u0001/g, SCRIPT_OPEN)
    .replace(/[{}\\]/g, '')
    .replace(/\s+([,.;:!?)\]])/g, '$1')
    .replace(/([([])\s+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ------------------------------------------------------------------ walker */

function refLabel(kind: 'fig' | 'q', id: string): string {
  const a = ANCHORS[`${kind}:${id}`];
  if (a && /^(Figure|Question) \d+$/.test(a.label)) return a.label;
  return kind === 'fig' ? 'Figure' : 'Question';
}

export function inlText(inl: Inline[]): string {
  let s = '';
  for (const n of inl) {
    switch (n.t) {
      case 'text':
      case 'code':
        s += n.v;
        break;
      case 'math':
        s += cleanMath(n.v);
        break;
      case 'ref':
        s += refLabel(n.kind, n.id);
        break;
      default:
        s += inlText((n as { c: Inline[] }).c || []);
    }
  }
  return s;
}

const tidy = (s: string) =>
  s
    .replace(/\{#[a-z][a-z0-9-]*\}\s*$/, '') // an anchor that was not stripped upstream
    .replace(/\s+/g, ' ')
    .trim();

function blocksText(blocks: Block[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    switch (b.t) {
      case 'heading':
      case 'p':
        parts.push(inlText(b.inl));
        break;
      case 'math':
        parts.push(cleanMath(b.v));
        break;
      case 'code':
        parts.push(b.v);
        break;
      case 'list':
        for (const it of b.items) parts.push(inlText(it.inl), blocksText(it.children));
        break;
      case 'table':
        for (const r of [b.head, ...b.rows]) parts.push(rowText(r));
        break;
      case 'callout':
      case 'steps':
      case 'recap':
        parts.push(inlText(b.titleInl), blocksText(b.body));
        break;
      case 'figure':
        parts.push(inlText(b.caption));
        if (b.explain) parts.push(blocksText(b.explain));
        break;
      case 'qa':
        parts.push(inlText(b.titleInl), blocksText(b.question));
        break;
      case 'meta':
        break; // overview and related blocks are not shown
      case 'widget':
        parts.push(blocksText(b.note));
        break;
    }
  }
  return tidy(parts.filter(Boolean).join(' '));
}

function rowText(cells: { inl: Inline[] }[]): string {
  return cells
    .map((c) => tidy(inlText(c.inl)))
    .filter(Boolean)
    .join(' | ');
}

// Bold used for emphasis rather than for a key term: phrases that open with
// one of these words, or contain one of the second set.
const NOT_TERM_FIRST = new Set([
  'a', 'above', 'after', 'all', 'allocates', 'always', 'any', 'arbitrarily', 'before', 'below', 'both', 'complete',
  'different', 'each', 'every', 'excellent', 'hides', 'higher', 'in', 'increase', 'it', 'knows', 'largest', 'less',
  'makes', 'migrates', 'monitors', 'more', 'most', 'never', 'no', 'not', 'one', 'only', 'reclaims', 'reduced', 'same',
  'scope', 'smallest', 'synchronized', 'three', 'two', 'very', 'we', 'with', 'without',
  // round 3: openers of bold phrases that are emphasis or labels, not terms
  'single', 'large', 'another', 'toward', 'counting', 'excluding', 'read', 'write', 'zero', 'half', 'pool', 'multiple',
  'non-uniform',
]);
const NOT_TERM_ANY = new Set(['is', 'are', 'was', 'were', 'can', 'may', 'must', 'will', 'gives', 'fails', 'operates', 'skips', 'only', 'never', 'not', 'touch']);

// The bold phrases of an inline run that read like key terms (not lead-in
// labels such as "**Trap:**", not numbers, not emphasis, not whole sentences).
// A phrase with a digit ("disk 1", "position 7") is a value, not a term.
function isTerm(t: string): boolean {
  if (t.length < 3 || t.length > 48 || /[.:!?]$/.test(t) || /\d/.test(t) || !/[a-z]/i.test(t)) return false;
  const words = t.toLowerCase().split(/\s+/);
  if (words.length > 5 || (words.length > 4 && !t.includes('('))) return false;
  if (NOT_TERM_FIRST.has(words[0])) return false;
  return !words.some((w) => NOT_TERM_ANY.has(w));
}

function hasMath(inl: Inline[]): boolean {
  return inl.some((n) => n.t === 'math' || ('c' in n && hasMath(n.c)));
}

function boldTerms(inl: Inline[], out: string[] = []): string[] {
  for (const n of inl) {
    if (n.t === 'strong') {
      if (hasMath(n.c)) continue; // "use bit $= 1$", "$2$ pages": a value, not a term
      const t = tidy(inlText(n.c)).replace(/[\s,;]+$/, '');
      if (isTerm(t)) out.push(t);
    } else if (n.t === 'em' || n.t === 'link' || n.t === 'cloze') {
      boldTerms(n.c, out);
    }
  }
  return out;
}

// The definition shown on a glossary card: the sentence that holds the term,
// plus the next one when the first is short. Clipped to a card's length.
function definitionOf(text: string, term: string): string {
  const first = sentenceOf(text, term);
  let def = first;
  const at = text.indexOf(first);
  if (first.length < 110 && at !== -1) {
    const rest = text.slice(at + first.length).trim();
    const m = /^.+?[.!?](\s|$)/.exec(rest);
    if (m) def = `${first} ${m[0].trim()}`;
  }
  if (def.length > 300) {
    const cut = def.slice(0, 300);
    const sp = cut.lastIndexOf(' ');
    def = (sp > 200 ? cut.slice(0, sp) : cut) + '...';
  }
  return def;
}

// The glossary card text with its math kept, for a paragraph that has math
// (the plain text turns "$1.1\ \mu s$" into "1.1 mu s"): the paragraph is
// written back as inline source (text escaped, math as $...$), the same
// sentences are picked, and the result is parsed again. Undefined when the
// paragraph has no math or the cut would split a formula.
const MD_SPECIAL = /[\\`*_$[\]|#:={}]/g;
function inlSource(inl: Inline[]): string {
  let s = '';
  for (const n of inl) {
    switch (n.t) {
      case 'text':
        s += n.v.replace(MD_SPECIAL, '\\$&');
        break;
      case 'code':
        s += n.v.includes('`') ? n.v.replace(MD_SPECIAL, '\\$&') : '`' + n.v + '`';
        break;
      case 'math':
        s += '$' + n.v + '$';
        break;
      case 'ref':
        s += refLabel(n.kind, n.id);
        break;
      default:
        s += inlSource((n as { c: Inline[] }).c || []);
    }
  }
  return s;
}

function definitionInl(inl: Inline[], term: string): Inline[] | undefined {
  if (!hasMath(inl)) return undefined;
  const src = inlSource(inl).replace(/\s+/g, ' ').trim();
  const def = definitionOf(src, term.replace(MD_SPECIAL, '\\$&'));
  const dollars = (def.match(/(?<!\\)\$/g) || []).length;
  if (dollars % 2 !== 0) return undefined;
  try {
    const out = parseInline(def);
    return out.some((n) => n.t === 'math') ? out : undefined;
  } catch {
    return undefined;
  }
}

// One key term at its defining place (the first bold occurrence that reads
// like a term), for the glossary cards (lib/glossary.ts).
export interface TermDef {
  term: string; // as written in bold (math keeps its script marks)
  key: string; // lower case, plain text
  target: string; // DOM id of the top level block that defines it
  groupId: string; // chapter or section id the block sits in
  secTitle: string;
  lecture: LectureId;
  def: string; // one or two sentences
  defInl?: Inline[]; // the same with its math, when the sentence has math (drawn with Inl)
}

// One entry per term and lecture: the first bold use in each lecture. The
// glossary marks an automatic term only in the lecture it comes from (the
// same word can mean something else in another lecture: "miss", "full").
export const TERMS: TermDef[] = [];

// The sentence of `text` that contains `term`.
function sentenceOf(text: string, term: string): string {
  const at = text.toLowerCase().indexOf(term.toLowerCase());
  if (at === -1) return text;
  const before = text.slice(0, at);
  const startMatch = /[.!?]\s+(?=[^.!?]*$)/.exec(before);
  const start = startMatch ? startMatch.index + startMatch[0].length : 0;
  const after = text.slice(at + term.length);
  const endMatch = /[.!?](\s|$)/.exec(after);
  const end = endMatch ? at + term.length + endMatch.index + 1 : text.length;
  return text.slice(start, end).trim();
}

/* ----------------------------------------------------------- curated terms
   The ":::terms" block at the end of each part (round 3 contract L1), parsed
   by content.ts into CURATED_TERMS. A curated row overrides the automatic term
   with the same key (a plural counts as the same key), or with the key of one
   of its aliases; a "hide" row removes the automatic term. Read through the
   module namespace so this file also builds against a content.ts without it. */

export interface CuratedTerm {
  term: string;
  key: string; // plain, lower case
  keys: string[]; // the key, the aliases and the parts of "Long form (SHORT)", lower case
  aliases: string[];
  target: string; // the "Defined at" id as written (without "#")
  anchor: AnchorInfo | null; // what it resolves to, null when it does not
  home: string[]; // chapter and section ids where the term is never marked: the target's own
  def: string; // card text as written
  defInl: Inline[]; // the same, parsed (math renders as math)
  defText: string; // the same as search text (script marks, no TeX)
  hide: boolean;
  lecture: string; // the target's lecture, else the default lecture of the part file the row is in
}

/** The key a term is stored under: plain text, lower case, single spaces. */
export function termKey(s: string): string {
  return plainText(s).toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Two keys name the same term, allowing a plural ("zone" and "zones"). */
export function sameTermKey(a: string, b: string): boolean {
  return a === b || a + 's' === b || b + 's' === a || a + 'es' === b || b + 'es' === a;
}

function splitLongShort(s: string): string[] {
  const m = /^(.+?)\s*\(([^()]+)\)$/.exec(s);
  return m ? [m[1], m[2]] : [];
}

// The chapter and section ids that count as the target's own place: the
// section a block or sub heading sits in, the section itself, or for a chapter
// its opening text (the part before its first section). A chapter such as
// "Page Replacement Algorithms" spans ten sections that all use the term it
// defines, so the term is marked in those sections, once each.
function homeOf(a: AnchorInfo): string[] {
  if (a.kind === 'chapter') return [CHAPTER_BY_ID[a.id]?.id || a.id];
  if (a.kind === 'section') return [a.id];
  return [a.secId];
}

type CuratedRow = { term: string; aliases: string[]; target: string; def: string; hide: boolean; lecture?: string };
const CURATED_ROWS: CuratedRow[] = ((content as any).CURATED_TERMS ?? []) as CuratedRow[];

export const CURATED: CuratedTerm[] = [];
for (const r of CURATED_ROWS) {
  if (!r || typeof r.term !== 'string' || !r.term.trim()) continue;
  const term = r.term.trim();
  const aliases = (r.aliases || []).map((a) => String(a).trim()).filter(Boolean);
  const keys = [term, ...aliases, ...splitLongShort(term), ...aliases.flatMap(splitLongShort)].map(termKey).filter(Boolean);
  const target = String(r.target || '').replace(/^#/, '').trim();
  const anchor = target ? ANCHORS[target] || null : null;
  if (!r.hide && target && !anchor) warnOnce(`Key term "${term}": "Defined at" #${target} does not resolve`);
  const def = r.hide ? '' : String(r.def || '').trim();
  const defInl = def ? parseInline(def) : [];
  CURATED.push({
    term,
    key: termKey(term),
    keys: Array.from(new Set(keys)),
    aliases,
    target,
    anchor,
    home: anchor ? homeOf(anchor) : [],
    def,
    defInl,
    defText: tidy(inlText(defInl)),
    hide: !!r.hide,
    lecture: anchor ? anchor.lecture : String(r.lecture || ''),
  });
}

/** The curated row (shown or hidden) that covers an automatic term key, if any. */
// "MTBF (Mean Time Between Failures)" is covered by a row for "MTBF".
// `keep` limits the rows considered (the glossary: rows of the same source group).
export function curatedFor(key: string, keep?: (c: CuratedTerm) => boolean): CuratedTerm | undefined {
  const k = termKey(key);
  const ks = [k, ...splitLongShort(k).map(termKey)];
  const hit = (c: CuratedTerm) => (!keep || keep(c)) && c.keys.some((x) => ks.some((y) => sameTermKey(x, y)));
  return CURATED.find((c) => !c.hide && hit(c)) || CURATED.find((c) => c.hide && hit(c));
}

/* ------------------------------------------------------------------- build */

// Section titles as search text (script marks, no TeX), by chapter or section id.
export const GROUP_TITLE: Record<string, string> = {};

function buildSearch(): SearchEntry[] {
  const search: SearchEntry[] = [];
  const seenTerms = new Set<string>(); // search: the first bold use in the page
  const seenLecTerms = new Set<string>(); // glossary: the first bold use in each lecture

  for (const ch of DOC.chapters) {
    const chTitle = tidy(inlText(ch.inl)) || ch.title;
    GROUP_TITLE[ch.id] = chTitle;
    for (const s of ch.sections) GROUP_TITLE[s.id] = tidy(inlText(s.inl)) || s.title;
    search.push({ kind: 'heading', target: ch.id, secTitle: chTitle, lecture: ch.lecture, text: chTitle, lower: plainText(chTitle).toLowerCase() });

    const groups: { id: string; title: string; blocks: Block[]; isSection: boolean }[] = [
      { id: ch.id, title: chTitle, blocks: ch.intro, isSection: false },
      ...ch.sections.map((s) => ({ id: s.id, title: tidy(inlText(s.inl)) || s.title, blocks: s.blocks, isSection: true })),
    ];

    for (const g of groups) {
      const add = (kind: SearchKind, target: string, text: string, extra: Partial<SearchEntry> = {}) => {
        text = tidy(text);
        if (!text) return;
        // a formula is found by its title too; a recap row only by its own text
        const match = extra.lower ?? plainText(kind === 'formula' && extra.title ? `${extra.title} ${text}` : text).toLowerCase();
        search.push({ kind, target, secTitle: g.title, lecture: ch.lecture, text, ...extra, lower: match });
      };

      // terms in a run of text: one entry per new bold term, matched on the
      // term itself, with its sentence as the snippet
      const terms = (inl: Inline[], target: string) => {
        const text = tidy(inlText(inl));
        for (const t of boldTerms(inl)) {
          const k = plainText(t).toLowerCase();
          if (!seenTerms.has(k)) {
            seenTerms.add(k);
            add('term', target, sentenceOf(text, t), { title: t, lower: k });
          }
          const lk = `${ch.lecture} ${k}`;
          if (seenLecTerms.has(lk)) continue;
          seenLecTerms.add(lk);
          TERMS.push({
            term: t,
            key: k,
            target,
            groupId: g.id,
            secTitle: g.title,
            lecture: ch.lecture,
            def: definitionOf(text, t),
            defInl: definitionInl(inl, t),
          });
        }
      };

      // prose blocks, recursively, as text entries (one per paragraph, list
      // item, table row or equation) so the snippet stays near the match
      const prose = (blocks: Block[], target: string, kind: 'text' | 'recap' | 'solution', withTerms: boolean, extra: Partial<SearchEntry> = {}) => {
        for (const b of blocks) {
          switch (b.t) {
            case 'p':
              add(kind, target, inlText(b.inl), extra);
              if (withTerms) terms(b.inl, target);
              break;
            case 'math':
              add(kind, target, cleanMath(b.v), extra);
              break;
            case 'code':
              add(kind, target, b.v, extra);
              break;
            case 'list':
              for (const it of b.items) {
                add(kind, target, `${inlText(it.inl)} ${blocksText(it.children)}`, extra);
                if (withTerms) terms(it.inl, target);
              }
              break;
            case 'table':
              add(kind, target, rowText(b.head), extra);
              for (const r of b.rows) add(kind, target, rowText(r), extra);
              break;
            case 'heading':
              add(kind, target, inlText(b.inl), extra);
              break;
            default:
              add(kind, target, blocksText([b]), extra);
          }
        }
      };

      if (g.isSection) add('heading', g.id, g.title);

      for (const b of g.blocks) {
        const target = b.bid || g.id;
        switch (b.t) {
          case 'heading':
            add('heading', b.id || target, inlText(b.inl));
            break;
          case 'figure':
            // a graph is also found by its axis, series and slider labels (ratings/graphs/SPEC.md 3.8)
            add('figure', target, `Figure ${b.n}. ${inlText(b.caption)}`, b.graph ? { n: b.n, lower: plainText(tidy(`Figure ${b.n}. ${inlText(b.caption)} ${graphWords(b.graph)}`)).toLowerCase() } : { n: b.n });
            if (b.explain) prose(b.explain, target, 'text', false);
            break;
          case 'qa': {
            add('question', target, `Question ${b.n}. ${inlText(b.titleInl)} ${blocksText(b.question)}`, { n: b.n });
            if (b.solution) prose(b.solution, target, 'solution', false, { qid: b.qid });
            break;
          }
          case 'callout': {
            const title = tidy(inlText(b.titleInl));
            if (b.kind === 'formula') {
              add('formula', target, blocksText(b.body), { title: title || 'Formula' });
            } else {
              if (title) add('text', target, title);
              prose(b.body, target, 'text', b.kind !== 'example');
            }
            break;
          }
          case 'recap': {
            const title = tidy(inlText(b.titleInl));
            prose(b.body, target, 'recap', false, title ? { title } : {});
            break;
          }
          case 'steps': {
            const title = tidy(inlText(b.titleInl));
            if (title) add('text', target, title);
            prose(b.body, target, 'text', false);
            break;
          }
          case 'meta': // overview and related blocks are not shown in the notes
          case 'widget':
          case 'hr':
            break;
          default:
            prose([b], target, 'text', true);
        }
      }
    }
  }
  return search;
}

// Curated terms in the search: each replaces the automatic entry it covers
// (in place, so the order of entries stays the reading order), the rest are
// added at the end; hidden terms drop out.
function withCurated(search: SearchEntry[]): SearchEntry[] {
  if (!CURATED.length) return search;
  const placed = new Set<CuratedTerm>();
  const entryFor = (c: CuratedTerm, fallback?: SearchEntry): SearchEntry | null => {
    const a = c.anchor;
    if (!a && !fallback) return null;
    const lower = Array.from(new Set([c.term, ...c.aliases].map(termKey))).join(' ; ');
    return {
      kind: 'term',
      target: a ? a.id : fallback!.target,
      secTitle: a ? GROUP_TITLE[a.secId] || plainText(a.secTitle) : fallback!.secTitle,
      lecture: a ? a.lecture : fallback!.lecture,
      text: c.defText || c.term,
      title: c.term,
      lower,
    };
  };
  const out: SearchEntry[] = [];
  for (const e of search) {
    if (e.kind !== 'term') {
      out.push(e);
      continue;
    }
    const c = curatedFor(e.lower);
    if (!c) {
      out.push(e);
      continue;
    }
    if (c.hide || placed.has(c)) continue;
    const rep = entryFor(c, e);
    placed.add(c);
    if (rep) out.push(rep);
  }
  for (const c of CURATED) {
    if (c.hide || placed.has(c)) continue;
    const e = entryFor(c);
    placed.add(c);
    if (e) out.push(e);
  }
  return out;
}

// The lines of a deck's slide text worth showing (finesse SE3): the footer
// lines that repeat on more than half of the deck's slides (a course code
// and the institute's name, for example) and the bare slide number
// are dropped, and a list dash that starts a line becomes "; " between the
// fragments, so a snippet reads "will be...; Issues affecting ...".
function deckLines(keys: string[]): (key: string) => string {
  const split = (key: string) =>
    (SLIDES[key]?.text || '')
      .split(/\n+/)
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  const seen = new Map<string, number>();
  for (const key of keys) for (const l of new Set(split(key))) seen.set(l, (seen.get(l) || 0) + 1);
  const common = (l: string) => keys.length >= 4 && (seen.get(l) || 0) > keys.length / 2;
  return (key: string) => {
    const n = SLIDES[key]?.n;
    let out = '';
    for (const l of split(key)) {
      if (common(l) || (/^\d{1,3}$/.test(l) && (n === undefined || +l === n))) continue;
      const m = /^[-\u2013\u2014\u2212\u2022\u25aa\u25cf\u2023\uf0a7\uf0b7]\s*(.*)$/.exec(l);
      if (m) out += (out ? '; ' : '') + m[1];
      else out += (out ? ' ' : '') + l;
    }
    return out;
  };
}

// One entry per lecture slide, after the notes: its title and the text on the
// slide, so "short stroking" finds the slide as well as the passage.
function slideEntries(): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const { id: lec } of LECTURES) {
    const keys = DECK[lec] || [];
    const lines = deckLines(keys);
    for (const key of keys) {
      const s = SLIDES[key];
      if (!s) continue;
      // slide text comes from the PDF: plain dashes and no bullet glyphs
      const clean = (v: string) => tidy(v.replace(/[\u2013\u2014\u2212]/g, '-').replace(/[\u2022\u25aa\u25cf\u2023\uf0a7\uf0b7]/g, ' '));
      const text = clean(lines(key));
      const title = clean(s.title || '') || `Slide ${s.n}`;
      out.push({
        kind: 'slide',
        target: key,
        secTitle: `Slide ${s.n} of ${keys.length}`,
        lecture: lec,
        text: text || title,
        title,
        n: s.n,
        slide: key,
        lower: `slide ${s.n} ${key} ${title} ${text}`.toLowerCase(),
      });
    }
  }
  // pages of the instructor notes (config.sources): in the Slides group, named by their document
  for (const src of SOURCE_DECKS) {
    const keys = DECK[src.id] || [];
    const lines = deckLines(keys);
    for (const key of keys) {
      const s = SLIDES[key];
      if (!s) continue;
      const clean = (v: string) => tidy(v.replace(/[\u2013\u2014\u2212]/g, '-'));
      const text = clean(lines(key));
      const title = clean(s.title || '') || `${src.label}, page ${s.n}`;
      out.push({
        kind: 'slide',
        target: key,
        secTitle: `${src.label}, page ${s.n} of ${keys.length}`,
        lecture: src.unit,
        text: text || title,
        title,
        n: s.n,
        slide: key,
        lower: `page ${s.n} ${key} ${src.label} ${title} ${text}`.toLowerCase(),
      });
    }
  }
  return out;
}

// One entry per lecture group (UX round 1), first, so a student with a
// lecture number finds its topic: matched on the group's label, title and
// every way of naming its lectures ("Lecture 19", "L19", "lec 19", "18 to 20"
// all find "Lectures 18 to 20"). It opens the group's first heading.
export interface LectureGroupInfo {
  id: LectureId;
  label: string;
  title: string;
  nums: number[]; // the lecture numbers the label covers
  target: string;
}
export const LECTURE_GROUPS: LectureGroupInfo[] = [];
function lectureEntries(): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const l of LECTURES) {
    const ch = DOC.chapters.find((c) => c.lecture === l.id);
    if (!ch) continue;
    const nums = lectureNumbers(l.label, l.n);
    const target = `lecture-${l.id}`; // the lecture opener above its first chapter (App.tsx)
    LECTURE_GROUPS.push({ id: l.id, label: l.label, title: l.title, nums, target });
    out.push({
      kind: 'heading',
      target,
      secTitle: l.label,
      lecture: l.id,
      text: l.title,
      title: l.label,
      lower: `${lectureAliases(l.label, nums)} ; ${l.title.toLowerCase()}`,
    });
  }
  return out;
}

// Every entry is matched in the normal form of lib/searchNorm.ts (the query
// gets the same), so "N × W", "N x W" and "N \times W" all meet.
export const SEARCH: SearchEntry[] = [...lectureEntries(), ...withCurated(buildSearch()), ...slideEntries()].map((e) => ({
  ...e,
  lower: normSearch(e.lower),
}));
