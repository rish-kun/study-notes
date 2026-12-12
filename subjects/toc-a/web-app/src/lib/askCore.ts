// Ask AI about a selection (ratings/ask-ai/SPEC.md, DECISIONS.md): the pure
// parts. No imports and no DOM, so askCore.check.ts runs it with node, and
// skill/scripts/site.check.ts proves that the home page's Settings script
// (skill/scripts/site.ts) carries the same key, standard prompt, limits,
// addresses, validateTemplate, contextBlock and fillTemplate.
//
// The reader selects text in the notes; one click opens ChatGPT or Claude in
// a new tab with a prompt made of the reader's template, the subject, the
// topic in words, what the text needs around it (the question it belongs to,
// the section's key idea or the paragraph before it, a figure's caption, a
// table's header row, and for a short fragment the sentence around it), and
// the text itself (maths as TeX). The assistant has never seen the notes, the
// slides or the lectures, so the prompt carries nothing that only makes sense
// with them in hand: no slide, lecture, part, figure or question numbers, no
// ids, no page names. A link holds about 700 words; past that the prompt is
// copied and the plain new chat page opens. Where the browser can, the slide
// the passage follows goes to the clipboard as a picture to paste (IMAGE_LINE);
// with the Study notes helper extension on the page (skill/helper-extension),
// the helper attaches it in the chat instead (ATTACHED_LINE, attachWay).

/** localStorage key of the site wide settings: {"v":1,"sections":{"ask":{"ai":"claude","prompt":"...","image":false}}}. No subject owns it. */
export const SITE_PREFS_KEY = 'study-notes:site-prefs';

export type AiId = 'chatgpt' | 'claude';
export const AI_IDS: readonly AiId[] = ['chatgpt', 'claude'];
export const AI_NAME: Record<AiId, string> = { chatgpt: 'ChatGPT', claude: 'Claude' };
export const isAiId = (v: unknown): v is AiId => v === 'chatgpt' || v === 'claude';

/** A new chat with the prompt typed in: the address, then encodeURIComponent(prompt). */
export const ASK_ADDRESS: Record<AiId, string> = {
  chatgpt: 'https://chatgpt.com/?q=',
  claude: 'https://claude.ai/new?q=',
};
/** The plain new chat page (copy mode: the prompt is on the clipboard). */
export const NEW_CHAT: Record<AiId, string> = {
  chatgpt: 'https://chatgpt.com/',
  claude: 'https://claude.ai/new',
};

export const STANDARD_TEMPLATE =
  'This text is from my own course notes on {subject}. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.\n{context}\n\nText:\n"""\n{selection}\n"""';

export const PLACEHOLDERS: readonly string[] = ['selection', 'context', 'subject', 'lecture', 'section'];
/** Placeholders of the first version that only made sense with the notes in hand: a template that still has one gets nothing in its place. */
export const REMOVED_PLACEHOLDERS: readonly string[] = ['part', 'slide', 'page'];

/** The whole link after encoding; longer goes to copy mode. */
export const URL_MAX = 6000;
/** Serialised selection; longer shows no button and the key says it is too long. */
export const SELECTION_MAX = 20000;
/** Selection.toString(); longer is not even serialised (Cmd A on the page). */
export const RAW_MAX = 60000;
/** The prompt template; the home page refuses to save a longer one. */
export const TEMPLATE_MAX = 1200;
/** A selection of fewer words than this, inside one block, gets the sentence around it. */
export const AROUND_WORDS = 25;
/** The surrounding text at most (the selection's own words included). */
export const AROUND_MAX = 320;
/** The added excerpts together at most (question, key idea or paragraph before, caption, table lines). */
export const CONTEXT_MAX = 1200;
/** A paragraph shorter than this (a lead-in such as "Collected encoding:") is not taken as the paragraph before. */
export const BEFORE_MIN = 40;
/** The last line of {context} when the slide goes to the clipboard as a picture to paste. */
export const IMAGE_LINE = 'The image I will paste is the lecture slide this text is based on.';
/** The same line when the Study notes helper attaches the slide in the chat (no paste). */
export const ATTACHED_LINE = 'The attached image is the lecture slide this text is based on.';

export interface AskValues {
  selection: string;
  subject: string; // the subject in words: "Computer Architecture"
  lecture: string; // the lecture's title when it is words ("Arithmetic for Computers"), never "Lecture 7"
  section: string; // the heading path in words: "Floating-Point Addition and Multiplication > Floating-Point Addition Hardware"
  around: string; // the sentence around a short fragment, or ''
  question?: string; // the whole question the text is in, or in whose worked solution it is (serialised, title first)
  inSolution?: boolean; // the text is in the worked solution of `question`
  summary?: string; // the key idea of the text's section, "Title: body"
  before?: string; // the paragraph before the text's block (only when there is no key idea)
  caption?: string; // the caption of the figure whose note the text is in
  tableHead?: string; // "| a | b |": the header row of the table the text is in
  tableRow?: string; // the whole row a text inside one row is in
  image?: boolean; // the slide goes along: IMAGE_LINE (on the clipboard to be pasted)
  attached?: boolean; // with image: the Study notes helper attaches it, ATTACHED_LINE instead
}

/* ---------------------------------------------------------------- template */

export type TemplateError = '' | 'empty' | 'selection' | 'long';

/**
 * A template the page may use: not empty, with {selection}, at most
 * TEMPLATE_MAX characters. `unknown` lists the names in braces that are not
 * placeholders (allowed: they are sent as written); `removed` the
 * placeholders of the first version that are now left out (allowed: they
 * are replaced by nothing).
 */
export function validateTemplate(t: unknown): { ok: boolean; error: TemplateError; unknown: string[]; removed: string[] } {
  const s = typeof t === 'string' ? t : '';
  let error: TemplateError = '';
  if (!s.trim()) error = 'empty';
  else if (s.indexOf('{selection}') === -1) error = 'selection';
  else if (s.length > TEMPLATE_MAX) error = 'long';
  const unknown: string[] = [];
  const removed: string[] = [];
  const re = /\{([A-Za-z][A-Za-z0-9_]+)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const list = REMOVED_PLACEHOLDERS.indexOf(m[1]) !== -1 ? removed : PLACEHOLDERS.indexOf(m[1]) === -1 ? unknown : null;
    if (list && list.indexOf(m[0]) === -1) list.push(m[0]);
  }
  return { ok: !error, error, unknown, removed };
}

/**
 * The topic in words: the lecture's title, then the heading path, the
 * lecture left out when the path's first title already holds it.
 */
export function topicOf(lecture: string, section: string): string {
  const lec = (lecture || '').trim();
  const sec = (section || '').trim();
  if (!lec) return sec;
  if (!sec) return lec;
  return sec.split(' > ')[0].toLowerCase().indexOf(lec.toLowerCase()) !== -1 ? sec : lec + ' > ' + sec;
}

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * {context}, one line or block each, in this order, every one left out when
 * it is not known: "Topic: ..."; the question (as "Question:", or after "The
 * text is from the worked solution to this question:") between lines of three
 * quote marks; "Summary of the topic: ..." (the section's key idea), else
 * "Paragraph before the text: ..."; "The text explains a figure captioned:
 * ..."; "Table header: | ... |" and "Table row: | ... |"; "Surrounding text,
 * for context: ..." unless an excerpt above already holds it; IMAGE_LINE
 * (ATTACHED_LINE when the Study notes helper attaches the slide).
 * The excerpts share CONTEXT_MAX characters, each cut at a sentence end where
 * one keeps at least half, else at white space outside formulas, with "...".
 */
export function contextBlock(v: Partial<AskValues>): string {
  const lines: string[] = [];
  const topic = topicOf(v.lecture || '', v.section || '');
  if (topic) lines.push('Topic: ' + topic);
  let room = CONTEXT_MAX;
  const take = (s: string, most: number, fromEnd = false) => {
    const t = s ? (fromEnd ? clipEnd : clipStart)(s, Math.min(most, room)) : '';
    room -= t.length;
    return t;
  };
  const held: string[] = [];
  const q = take((v.question || '').trim(), CONTEXT_MAX);
  if (q) {
    lines.push((v.inSolution ? 'The text is from the worked solution to this question:' : 'Question:') + '\n"""\n' + q + '\n"""');
    held.push(q);
  }
  const sum = take(oneLine(v.summary || ''), 700);
  const bef = sum ? '' : take(oneLine(v.before || ''), 700, true);
  if (sum) lines.push('Summary of the topic: "' + sum + '"');
  if (bef) lines.push('Paragraph before the text: "' + bef + '"');
  held.push(sum, bef);
  const cap = take(oneLine(v.caption || ''), 400);
  if (cap) lines.push('The text explains a figure captioned: "' + cap + '"');
  const head = take(oneLine(v.tableHead || ''), 400);
  if (head) lines.push('Table header: ' + head);
  const row = take(oneLine(v.tableRow || ''), 600);
  if (row) lines.push('Table row: ' + row);
  held.push(cap, row);
  const around = oneLine(v.around || '');
  if (around && !held.some((h) => !!h && oneLine(h).indexOf(around) !== -1)) lines.push('Surrounding text, for context: "' + v.around + '"');
  if (v.image) lines.push(v.attached ? ATTACHED_LINE : IMAGE_LINE);
  return lines.join('\n');
}

/** Spaces before a line end go, three or more line breaks become two, the whole is trimmed. */
export function tidyPrompt(s: string): string {
  return s
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * The template with each placeholder replaced, in one pass: inserted text is
 * never scanned again, so a selection holding "{subject}" stays as it is.
 * Other braces (TeX, unknown names) stay as written; a removed placeholder
 * ({part}, {slide}, {page}) becomes nothing. {context} is contextBlock(v).
 */
export function fillTemplate(t: string, v: Partial<AskValues>): string {
  const all: Record<string, string> = {
    selection: v.selection || '',
    subject: v.subject || '',
    lecture: v.lecture || '',
    section: v.section || '',
    context: contextBlock(v),
    part: '',
    slide: '',
    page: '',
  };
  return tidyPrompt(String(t).replace(/\{(selection|context|subject|lecture|section|part|slide|page)\}/g, (_m, k: string) => all[k]));
}

/* ------------------------------------------------------------------ words */

// Words that point at material the assistant cannot see: a slide, or a
// numbered lecture, part, page, figure, table, question or example. ("L1"
// alone is not one: in running text it is a cache level far more often than a
// lecture; titles drop "L14:" in plainTitle.)
const POINTS_AWAY = /\bslides?\b|\b(?:lectures?|lec|parts?|pages?|figures?|fig|tables?|questions?|examples?|exercises?|problems?|units?|weeks?|chapters?|modules?|sections?)\.?\s*-?\s*\d|\b(?:the|this|that|next|previous)\s+(?:figure|diagram|table|question|lecture|video)\b/i;

/** Whether the text points at a slide or at a numbered lecture, figure, question and the like. */
export const pointsAway = (s: string) => POINTS_AWAY.test(s);

const REF = String.raw`(?:slides?|figures?|fig\.|lectures?|tables?|questions?)\s*\d+[a-z]?`;
const REFS = String.raw`${REF}(?:\s*(?:,|and|to|&)\s*(?:${REF}|\d+[a-z]?))*`;
// a parenthesis that names a slide or a lecture, or holds nothing but numbered references
const NOTE_PARENS = new RegExp(String.raw`\s*\((?:[^()]*\b(?:slides?|lectures?)\b[^()]*|\s*(?:see\s+)?${REFS}\s*)\)`, 'gi');
// "on Slide 4", "from Slides 6 and 7", "in Figure 2 and Figure 3"
const ON_REF = new RegExp(String.raw`\s+(?:on|in|from|of|see)\s+(?:the\s+)?${REFS}`, 'gi');

/**
 * Context text without its notes to the slides and figures: "(Slide 6)",
 * "(slides 3 to 5)", "(Figure 2)" and "on Slide 4", "in Figure 2" go. What
 * still points away (a sentence that starts "Slide 12 introduces") is left
 * for `usable` to refuse.
 */
export function unpoint(s: string): string {
  return s.replace(NOTE_PARENS, '').replace(ON_REF, '').replace(/[ \t]+([.,;:!?)])/g, '$1');
}

/** An excerpt worth adding to {context}: it has words, and once unpoint has run nothing in it points at material the assistant cannot see. */
export function usable(s: string): boolean {
  const t = unpoint(s);
  return /[A-Za-z]{3,}/.test(t) && !pointsAway(t);
}

const SLIDE_NUMS = String.raw`slides?\s+\d+[a-z]?(?:\s*(?:,|and|to|&)\s*\d+[a-z]?)*`;
const CAPTION_WORDS: [RegExp, string][] = [
  // "Slide 4 redrawn: ...", "Slides 15 to 19: ..." (a label in front of the words)
  [new RegExp(String.raw`^${SLIDE_NUMS}(?:\s+redrawn)?\s*:\s*`, 'i'), ''],
  // "Slide 14's code ..." and "for Slide 11's sequence": the thing the slide shows
  [new RegExp(String.raw`(^|\b(?:the|a|an|for|of|in|on|from|with|to)\s+)${SLIDE_NUMS}'s\s+`, 'gi'), '$1the '],
  // "Slide 4 on a diagram: ...", "Slide 5 with two nops: ..." (the slide as the subject)
  [new RegExp(String.raw`^${SLIDE_NUMS}\s+(?:on|in)\s+`, 'i'), ''],
  [new RegExp(String.raw`^${SLIDE_NUMS}\s+`, 'i'), ''],
  // "as the slide 7 figure draws it"
  [new RegExp(String.raw`\s+as\s+the\s+(?:${SLIDE_NUMS}\s+)?(?:figure|diagram|slide)\s+(?:draws|shows)\s+it\b`, 'gi'), ''],
  // "the Slide 22 beq encoding", "canonical Slide 24 mux polarity": a slide number used as a word before a noun
  [new RegExp(String.raw`\b[Ss]${SLIDE_NUMS.slice(1)}\s+(?=[a-z])`, 'g'), ''],
  // "CPI Example-2" reads "CPI Example" (as plainTitle)
  [/\b(examples?|exercises?|problems?)[ -]?\d+[a-z]?\b/gi, '$1'],
];

/**
 * A figure's caption for {context}, with no slide or figure number in it: the
 * caption after unpoint when it is usable as it is; else with its references
 * to slides taken out ("Slide 4 redrawn: three loads ..." reads "Three loads
 * ...", "Slide 14's code ..." reads "The code ...", "the Slide 22 beq
 * encoding" reads "the beq encoding"); else, for "label: words" whose label
 * still points away, the words after the colon. '' when nothing usable is left.
 */
export function captionText(caption: string): string {
  const c = unpoint(String(caption || '').replace(/\s+/g, ' ').trim());
  if (usable(c)) return c;
  let s = c;
  for (const [re, by] of CAPTION_WORDS) s = s.replace(re, by);
  s = s.replace(/\s+/g, ' ').replace(/\s+([.,;:!?)])/g, '$1').trim();
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  if (usable(s)) return cap(s);
  const colon = s.indexOf(': ');
  if (colon > 0 && pointsAway(s.slice(0, colon))) {
    const rest = s.slice(colon + 2).trim();
    if (usable(rest)) return cap(rest);
  }
  // the clauses after a comma or semicolon that still point away go, when the first one does not
  const parts = s.split(/(?<=[,;])\s+/);
  if (parts.length > 1 && !pointsAway(parts[0])) {
    const kept = parts.filter((p) => !pointsAway(p)).join(' ').replace(/[,;]$/, '');
    const t = /[.!?]$/.test(kept) || !/[.!?]$/.test(s) ? kept : kept + '.';
    if (usable(t)) return cap(t);
  }
  return '';
}

/** At least this share of an excerpt's words in the selection means the selection already holds it. */
export const HOLDS_SHARE = 0.9;

// the words of a text for holdsMost: maths and formatting signs dropped, \text{...} read as its words, lower case
const wordsOf = (s: string) => String(s || '').replace(/\\(?:text|mathrm|mathbf|textbf|mathit)\s*\{([^{}]*)\}/g, ' $1 ').toLowerCase().match(/[a-z]+|[0-9]+/g) || [];

/**
 * Whether the selection already holds (nearly) all of an excerpt: at least
 * HOLDS_SHARE of the excerpt's words, counted with repeats, are in the
 * selection. White space, maths signs, list markers and punctuation do not
 * count, so a whole question selected with its "Figure 2" link, or with the
 * title, holds the question that unpoint cleaned. An excerpt with no words is
 * never held.
 */
export function holdsMost(selection: string, excerpt: string): boolean {
  const want = wordsOf(excerpt);
  if (!want.length) return false;
  const have = new Map<string, number>();
  for (const w of wordsOf(selection)) have.set(w, (have.get(w) || 0) + 1);
  let got = 0;
  for (const w of want) {
    const n = have.get(w) || 0;
    if (n > 0) {
      have.set(w, n - 1);
      got++;
    }
  }
  return got >= HOLDS_SHARE * want.length;
}

const NUM_WORD = String.raw`(?:lectures?|lec\.?|l|parts?|units?|weeks?|chapters?|ch\.?|modules?|sessions?|sections?|slides?|figures?|fig\.?|tables?|questions?|q|examples?|exercises?|problems?)`;
const NUMS = String.raw`\d+[a-z]?(?:\s*(?:,|and|to|&|-)\s*\d+[a-z]?)*`;
const LEAD_NUM = new RegExp(String.raw`^(?:${NUM_WORD}\s*)?${NUMS}\s*(?:[:.)]\s+|\s-\s+)`, 'i');
const ONLY_NUM = new RegExp(String.raw`^(?:${NUM_WORD}\s*)?${NUMS}\s*[:.)]?$`, 'i');
const SLIDE_NOTE = /\s*\([^()]*\b(?:slides?|lectures?|parts?|pages?|L\d+)\b[^()]*\)/gi;
const ON_SLIDE = /\s+(?:on|in|from|see)\s+(?:the\s+)?(?:slides?|figures?|fig\.|lectures?|pages?|questions?|tables?)\s+\d[\d\s,]*(?:(?:and|to)\s+\d+)?/gi;

/**
 * A title in words for the topic line: "Memory Hierarchy (slides 1 to 34)"
 * reads "Memory Hierarchy", "4. Microprogrammed Control" reads
 * "Microprogrammed Control", "Lecture 14: Caches" reads "Caches", "Finding
 * the Dependences on Slide 4" reads "Finding the Dependences", "CPI
 * Example-2" reads "CPI Example"; a title that is only a number ("L14",
 * "Lectures 1 to 3") is ''.
 */
export function plainTitle(t: string): string {
  let s = String(t || '').replace(/\s+/g, ' ').trim();
  s = s.replace(SLIDE_NOTE, '').replace(ON_SLIDE, '');
  for (let i = 0; i < 3 && LEAD_NUM.test(s); i++) s = s.replace(LEAD_NUM, '');
  s = s.replace(/\b(examples?|exercises?|problems?)[ -]?\d+[a-z]?\b/gi, '$1').replace(/\s+/g, ' ').trim();
  if (ONLY_NUM.test(s) || !/[A-Za-z]{3,}/.test(s)) return '';
  return s;
}

/** A heading path in words: each title through plainTitle, empty and repeated titles left out. */
export function plainPath(titles: string[]): string {
  const out: string[] = [];
  for (const t of titles) {
    const p = plainTitle(t);
    if (p && (!out.length || out[out.length - 1].toLowerCase() !== p.toLowerCase())) out.push(p);
  }
  return out.join(' > ');
}

/* ----------------------------------------------------------------- around */

const ABBREV = /(?:^|[\s(])(?:e\.g|i\.e|etc|vs|cf|approx|fig|eq|no|resp|al)\.$/i;
// the formula signs in s: not escaped, not in code ("lw $t0" holds none)
const dollars = (s: string) => (s.replace(/```[\s\S]*?(?:```|$)/g, '').replace(/`[^`\n]*`/g, '').replace(/\\\$/g, '').match(/\$/g) || []).length;

/** Where each sentence ends in s (the index after its mark): not inside $...$, not after an abbreviation. */
function sentenceEnds(s: string): number[] {
  const ends: number[] = [];
  const re = /[.!?]["')\]]*(?=\s|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const at = m.index + m[0].length;
    if (dollars(s.slice(0, at)) % 2) continue;
    if (s[m.index] === '.' && ABBREV.test(s.slice(0, m.index + 1))) continue;
    ends.push(at);
  }
  return ends;
}

// cut at white space that is not inside $...$, keeping about n characters
function keepEnd(s: string, n: number): string {
  if (s.length <= n) return s;
  for (let i = s.length - n + 3; i < s.length; i++) if (/\s/.test(s[i]) && dollars(s.slice(i)) % 2 === 0) return '...' + s.slice(i + 1);
  return '';
}
function keepStart(s: string, n: number): string {
  if (s.length <= n) return s;
  for (let i = n - 3; i > 0; i--) if (/\s/.test(s[i]) && dollars(s.slice(0, i)) % 2 === 0) return s.slice(0, i) + '...';
  return '';
}

// a code fence or a $$ block a cut left open is closed
function closeOpen(s: string): string {
  if ((s.match(/```/g) || []).length % 2) s += '\n```';
  if ((s.match(/\$\$/g) || []).length % 2) s += '\n$$';
  return s;
}

/**
 * The start of an excerpt, at most about n characters: cut after the last
 * sentence that fits when that keeps at least half, else at white space
 * outside formulas; "..." marks the cut. '' when n is under 40.
 */
export function clipStart(s: string, n: number): string {
  s = s.trim();
  if (s.length <= n) return s;
  if (n < 40) return '';
  const ends = sentenceEnds(s).filter((e) => e + 4 <= n);
  const at = ends.length ? ends[ends.length - 1] : -1;
  return closeOpen(at >= n / 2 ? s.slice(0, at) + ' ...' : keepStart(s, n));
}

/** The end of an excerpt (the paragraph before the text: its last sentences are nearest), the same way. */
export function clipEnd(s: string, n: number): string {
  s = s.trim();
  if (s.length <= n) return s;
  if (n < 40) return '';
  const at = sentenceEnds(s).find((e) => e < s.length && s.length - e + 4 <= n);
  return at !== undefined && s.length - at >= n / 2 ? '... ' + s.slice(at).trim() : keepEnd(s, n);
}

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

/**
 * The sentence around a short fragment, so it makes sense on its own:
 * `before` and `after` are the text of the selection's block before and after
 * it (as serialise reads them), `gapBefore` and `gapAfter` whether white space
 * separates them from the selection. '' when the selection spans lines, has
 * AROUND_WORDS words or more, or is already whole sentences. A side that
 * points at a slide, a figure or another numbered part of the notes is left
 * out (the assistant cannot see it); at most AROUND_MAX characters, cut at
 * white space outside formulas with "...".
 */
export function aroundText(before: string, selection: string, after: string, gapBefore: boolean, gapAfter: boolean): string {
  const sel = selection.replace(/\s+/g, ' ').trim();
  if (!sel || /\n/.test(selection.trim()) || wordCount(sel) >= AROUND_WORDS) return '';
  const b = (before.split('\n').pop() || '').replace(/\s+/g, ' ');
  const a = (after.split('\n')[0] || '').replace(/\s+/g, ' ');
  // the start of the selection's sentence, the end of its last one
  const bEnds = sentenceEnds(b);
  let tail = b.trim() && !bEnds.includes(b.trimEnd().length) ? b.slice(bEnds.length ? bEnds[bEnds.length - 1] : 0).trim() : '';
  let head = '';
  if (!sentenceEnds(sel).includes(sel.length) && a.trim()) {
    const aEnds = sentenceEnds(a);
    head = (aEnds.length ? a.slice(0, aEnds[0]) : a).trim();
  }
  if (pointsAway(tail)) tail = '';
  if (pointsAway(head)) head = '';
  if (!/[A-Za-z0-9]/.test(tail + head)) return ''; // nothing to add but a full stop
  const room = Math.max(0, AROUND_MAX - sel.length - 2);
  if (tail.length + head.length > room) {
    // an even share each, the rest to the side that needs it
    const half = Math.floor(room / 2);
    let t = tail ? Math.min(tail.length, head ? half : room) : 0;
    const h = head ? Math.min(head.length, room - t) : 0;
    t = tail ? Math.min(tail.length, room - h) : 0;
    tail = keepEnd(tail, t);
    head = keepStart(head, h);
    if (!tail && !head) return '';
  }
  return (tail ? tail + (gapBefore ? ' ' : '') : '') + sel + (head ? (gapAfter ? ' ' : '') + head : '');
}

/* -------------------------------------------------------------------- link */

/** The new chat link of a prompt (named so, not "...Url", for the home page's case blind url( check). */
export function linkFor(ai: AiId, prompt: string): string {
  return ASK_ADDRESS[ai] + encodeURIComponent(prompt);
}

export const CUT_LINE = '[The selection is cut here to fit the link.]';

export interface Ask {
  mode: 'link' | 'copy';
  url: string; // the link to open: the prompt link, or the plain new chat page in copy mode
  prompt: string;
  cut: boolean; // the selection was cut to fit the link (only when copying is not possible)
}

/**
 * Link mode when the whole link is at most URL_MAX characters, else copy
 * mode (the plain new chat page; the caller copies the prompt). With `cut`
 * (copying is not possible) a long selection is cut at the last white space
 * that fits, and CUT_LINE is added after it, so it still goes as a link.
 */
export function buildAsk(ai: AiId, template: string, v: AskValues, opts: { cut?: boolean } = {}): Ask {
  const prompt = fillTemplate(template, v);
  const url = linkFor(ai, prompt);
  if (url.length <= URL_MAX) return { mode: 'link', url, prompt, cut: false };
  if (!opts.cut) return { mode: 'copy', url: NEW_CHAT[ai], prompt, cut: false };
  const sel = v.selection || '';
  const withCut = (n: number) => fillTemplate(template, { ...v, selection: sel.slice(0, n).replace(/\s+$/, '') + '\n' + CUT_LINE });
  const fits = (n: number) => linkFor(ai, withCut(n)).length <= URL_MAX;
  let lo = 0;
  let hi = sel.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (fits(mid)) lo = mid;
    else hi = mid - 1;
  }
  // back to the last white space at or before the place that fits
  let n = lo;
  for (let i = Math.min(lo, sel.length - 1); i > 0; i--) {
    if (/\s/.test(sel[i])) {
      n = i;
      break;
    }
  }
  const p = withCut(n);
  return { mode: 'link', url: linkFor(ai, p), prompt: p, cut: true };
}

/* ---------------------------------------------------------------- placement */

/** A rectangle in viewport coordinates (a DOMRect fits). */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export type SpotPlace = 'end' | 'margin' | 'under' | 'above';

export interface SpotInput {
  w: number; // the button's width and height
  h: number;
  first: Box; // the first selected line
  last: Box; // the last selected line
  endX: number; // where the selection ends on the last line
  selected: Box[]; // every selected line box
  text: Box[]; // text, formulas, pictures and controls near the selection that are not selected
  table: Box | null; // the table the selection is in: the button goes outside it
  column: { left: number; right: number }; // the reading column the lines run in
  minX: number; // the button's left edge stays in [minX, maxX]
  maxX: number;
  minY: number; // and its box in [minY, maxY] (under the top bar, above the window's bottom)
  maxY: number;
}

/** The gap between the button and text; also the clear space it keeps around text it must not cover. */
export const SPOT_GAP = 8;
/**
 * How far above and below the selection the button may go when the usual
 * places are taken (QA3): ask.ts collects the text boxes of this band, so a
 * place inside it is known to be free.
 */
export const SPOT_REACH = 80;
const CLEAR = 2;

const overlaps = (a: Box, b: Box, pad = 0) => a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
const area = (a: Box, b: Box) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/**
 * Where the Ask button goes (DECISIONS.md, QA1 usability, QA3): a place where
 * it covers no text at all, else the place that covers the least.
 *
 * Outside a table, in this order: in the empty end of the last selected line
 * ("end"), in the margin beside the last line, right then left ("margin"),
 * under the last line, then above the first line, each only where its box
 * meets no text, selected or not, with 2px to spare and stays inside the
 * column bounds and the window. `column` is the box of the block the lines
 * run in (a paragraph is narrower than the notes area). In a table the
 * table's whole box counts as text: beside the table, under it, then above it.
 *
 * When none of those is free: the free place nearest the end of the selection
 * within SPOT_REACH above and below it (the empty end of a later line, the gap
 * after the paragraph, a margin a line lower). When nothing there is free:
 * in a table, just under or above the table, whichever is in the window;
 * elsewhere the place in reach that covers the least text and none of the
 * selection. Only when every such place meets the selection: under the last
 * line, moved clear of every selected line, or above the first line when that
 * goes past the window's bottom and above fits (the first rule of
 * DECISIONS.md: it never covers the selection).
 */
export function chooseSpot(i: SpotInput): { left: number; top: number; place: SpotPlace } {
  const { w, h } = i;
  const G = SPOT_GAP;
  const clampX = (x: number) => Math.max(i.minX, Math.min(x, Math.max(i.minX, i.maxX)));
  const blockers = i.selected.concat(i.text, i.table ? [i.table] : []);
  const box = (left: number, top: number): Box => ({ left, top, right: left + w, bottom: top + h });
  const inBounds = (left: number, top: number) => left >= i.minX - 0.5 && left <= i.maxX + 0.5 && top >= i.minY && top + h <= i.maxY;
  const free = (left: number, top: number) => inBounds(left, top) && !blockers.some((b) => overlaps(box(left, top), b, CLEAR));
  const mid = (b: Box) => (b.top + b.bottom) / 2 - h / 2;
  const below = i.table ? i.table.bottom : i.last.bottom;
  const above = i.table ? i.table.top : i.first.top;
  const oneLine = Math.abs(i.first.top - i.last.top) < 1;
  const tries: [number, number, SpotPlace][] = [];
  if (i.table) {
    tries.push([i.table.right + G, mid(i.last), 'margin']);
  } else {
    tries.push([i.endX + G, mid(i.last), 'end']);
    tries.push([i.column.right + G, mid(i.last), 'margin']);
    tries.push([i.column.left - G - w, mid(i.last), 'margin']);
  }
  tries.push([clampX(i.endX - w / 2), below + G, 'under']);
  tries.push([clampX(oneLine || i.table ? i.endX - w / 2 : i.first.left), above - G - h, 'above']);
  for (const [x, y, place] of tries) if (free(x, y)) return { left: x, top: y, place };

  // Within reach: every place whose top touches a box's bottom (or the band's
  // top) and whose left touches a box's right (or minX) is a candidate. Any
  // free place slides up and then left to one of these, so if a free place
  // exists in reach, one of them is free. Their mirrors (touching a box's top
  // or left) and the usual places are added, so the nearest one can be found.
  const selTop = Math.min(i.first.top, ...i.selected.map((b) => b.top));
  const selBottom = Math.max(i.last.bottom, ...i.selected.map((b) => b.bottom));
  const yLo = Math.max(i.minY, selTop - SPOT_REACH);
  const yHi = Math.min(i.maxY, selBottom + SPOT_REACH) - h;
  const near = blockers.filter((b) => b.bottom > yLo - CLEAR && b.top < yHi + h + CLEAR);
  const xs = new Set<number>([i.minX, i.maxX, i.endX + G, clampX(i.endX - w / 2), i.column.right + G, i.column.left - G - w, i.first.left]);
  const ys = new Set<number>([yLo, yHi, mid(i.last), mid(i.first), i.last.bottom + G, i.first.top - G - h]);
  for (const b of near) {
    xs.add(b.right + CLEAR);
    xs.add(b.left - CLEAR - w);
    ys.add(b.bottom + CLEAR);
    ys.add(b.top - CLEAR - h);
  }
  const ax = i.endX + G;
  const ay = mid(i.last);
  const dist = (x: number, y: number) => (x - ax) * (x - ax) + (y - ay) * (y - ay);
  const placeOf = (x: number, y: number): SpotPlace => {
    if (y >= i.last.bottom) return 'under';
    if (y + h <= i.first.top) return 'above';
    return x >= i.column.right || x + w <= i.column.left ? 'margin' : 'end';
  };
  const cands: [number, number][] = [];
  for (const x of xs) {
    if (x < i.minX - 0.5 || x > i.maxX + 0.5) continue;
    for (const y of ys) if (y >= yLo && y <= yHi && inBounds(x, y)) cands.push([x, y]);
  }
  let best: [number, number] | null = null;
  for (const [x, y] of cands) if ((!best || dist(x, y) < dist(best[0], best[1])) && !near.some((b) => overlaps(box(x, y), b, CLEAR))) best = [x, y];
  if (best) return { left: best[0], top: best[1], place: placeOf(best[0], best[1]) };

  // nothing is free. In a table: just under it or just above it, whichever is in the window.
  const cx = clampX(i.endX - w / 2);
  if (i.table) {
    if (i.table.bottom + G + h <= i.maxY) return { left: cx, top: i.table.bottom + G, place: 'under' };
    if (i.table.top - G - h >= i.minY) return { left: cx, top: i.table.top - G - h, place: 'above' };
  } else {
    // the place in reach that covers the least text, and none of the selection
    let low = Infinity;
    for (const [x, y] of cands) {
      const b = box(x, y);
      if (i.selected.some((s) => overlaps(b, s))) continue;
      let cover = 0;
      for (const t of i.text) cover += area(b, t);
      if (cover < low - 0.01 || (Math.abs(cover - low) <= 0.01 && best && dist(x, y) < dist(best[0], best[1]))) {
        low = Math.min(low, cover);
        best = [x, y];
      }
    }
    if (best) return { left: best[0], top: best[1], place: placeOf(best[0], best[1]) };
  }
  // Else under the last line, clear of every selected line; above the first
  // line when that goes past the window's bottom and above fits.
  let top = i.last.bottom + G;
  for (let k = 0; k < 20; k++) {
    const hit = i.selected.find((b) => overlaps(box(cx, top), b));
    if (!hit) break;
    top = hit.bottom + G;
  }
  if (top + h > i.maxY - G) {
    const ax2 = clampX(oneLine ? i.endX - w / 2 : i.first.left);
    let at = i.first.top - G - h;
    for (let k = 0; k < 20; k++) {
      const hit = i.selected.find((b) => overlaps(box(ax2, at), b));
      if (!hit) break;
      at = hit.top - h - G;
    }
    if (at >= i.minY) return { left: ax2, top: at, place: 'above' };
  }
  return { left: cx, top, place: 'under' };
}

/* ----------------------------------------------------------------- staying */

/**
 * Whether the shown button must go (QA1 check 151): the selection collapsed
 * or changed, its ends left the document or sit in a view that is not shown
 * (a parked view keeps its layout, so its rects alone do not tell), the view
 * changed since it was picked, or no part of it is drawn.
 */
export function askGone(s: { collapsed: boolean; same: boolean; connected: boolean; hidden: boolean; viewThen: string; viewNow: string; rects: number }): boolean {
  return s.collapsed || !s.same || !s.connected || s.hidden || s.viewThen !== s.viewNow || s.rects === 0;
}

/* ------------------------------------------------------------ the slide */

/**
 * The slide a passage is about: of its run's slide set, the one the slide
 * panel shows when it is one of them (the reader stepped to it), else the
 * first. '' for a notes only passage or one in no run.
 */
export function slideFor(set: readonly string[] | null | undefined, shown: string): string {
  if (!set || !set.length) return '';
  return shown && set.indexOf(shown) !== -1 ? shown : set[0];
}

/**
 * Whether the page may put a picture on the clipboard (the "Attach the slide
 * image" setting): served over http or https (a saved copy opened from a file
 * sends text only), a secure context (https, localhost or 127.0.0.1), and
 * navigator.clipboard.write with ClipboardItem taking image/png (Chromium,
 * Safari 13.1 and later, Firefox 127 and later).
 */
export function imageCopyPossible(e: { protocol: string; secure: boolean; write: boolean; item: boolean; png: boolean }): boolean {
  return /^https?:$/i.test(e.protocol) && e.secure && e.write && e.item && e.png;
}

/* ---------------------------------------------- the Study notes helper */

// The browser extension in skill/helper-extension (its core.js holds the same
// constants; skill/scripts/helper.check.ts proves them equal). It marks the
// page with <html data-sn-helper="1">. On Ask the page makes a token, opens
// the chat link with "#sn=<token>" after it, and posts {type: HELPER_SLIDE,
// v, token, ai, png} to its own window; the helper keeps the slide, answers
// {type: HELPER_ACK, v, token, ok, text}, and attaches it in the chat tab
// that carries the token. Nothing goes to the clipboard then. In copy mode
// the message carries the prompt as `text` too (an optional field, so the
// protocol stays 1), and the helper (1.0.2 on) puts it in the message box in
// place of any old draft; its answer says so with `text: true`.

/** The hand-off's version; the page's mark must read the same. */
export const HELPER_PROTOCOL = 1;
export const HELPER_SLIDE = 'study-notes-helper/slide';
export const HELPER_ACK = 'study-notes-helper/ack';
/** The fragment's name: link + "#sn=" + token. */
export const HELPER_HASH = 'sn';
/** A token is 16 random bytes in base64url: 22 characters. */
export const HELPER_TOKEN_LENGTH = 22;

/** Whether the value of <html data-sn-helper> says the helper (this protocol) is on the page. */
export function helperPresent(mark: string | null | undefined): boolean {
  return mark === String(HELPER_PROTOCOL);
}

/** A token from random bytes (16 of them): base64url, no padding. */
export function helperToken(bytes: ArrayLike<number>): string {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = ((bytes[i] & 255) << 16) | (((i + 1 < bytes.length ? bytes[i + 1] : 0) & 255) << 8) | ((i + 2 < bytes.length ? bytes[i + 2] : 0) & 255);
    const k = Math.min(4, Math.ceil(((bytes.length - i) * 8) / 6));
    for (let j = 0; j < k; j++) out += A[(n >> (18 - 6 * j)) & 63];
  }
  return out;
}

/** The chat link that carries the token for the helper (our links have no fragment of their own). */
export function helperUrl(url: string, token: string): string {
  return url.replace(/#.*$/, '') + '#' + HELPER_HASH + '=' + token;
}

export type AttachWay = 'helper' | 'clipboard' | '';

/**
 * How the slide goes along with an Ask: the Study notes helper attaches it
 * when it is on the page (it needs no clipboard, so it works in a saved
 * offline copy too), else the clipboard where the page can write a picture
 * (imageCopyPossible), else not at all. Never with the setting off or
 * without a slide picture.
 */
export function attachWay(e: { image: boolean; slide: boolean; helper: boolean; clipboard: boolean }): AttachWay {
  if (!e.image || !e.slide) return '';
  return e.helper ? 'helper' : e.clipboard ? 'clipboard' : '';
}

/* --------------------------------------------------------------- settings */

/**
 * The ask section of the site settings (the blob's sections.ask): an unknown
 * ai reads as ChatGPT, an invalid template as none (the standard one), and
 * the slide image is attached unless `image` is false.
 */
export function askFromSection(sec: unknown): { ai: AiId; prompt: string | null; image: boolean } {
  const o = sec && typeof sec === 'object' && !Array.isArray(sec) ? (sec as Record<string, unknown>) : {};
  return {
    ai: isAiId(o.ai) ? o.ai : 'chatgpt',
    prompt: typeof o.prompt === 'string' && validateTemplate(o.prompt).ok ? o.prompt : null,
    image: o.image !== false,
  };
}

/** The section "ask" of a parsed settings blob, or undefined. */
export function askSectionOf(blob: unknown): unknown {
  const s = blob && typeof blob === 'object' ? (blob as { sections?: unknown }).sections : undefined;
  return s && typeof s === 'object' && !Array.isArray(s) ? (s as Record<string, unknown>).ask : undefined;
}

/**
 * Where "Edit the prompt" goes: the home page's Settings, only for a page
 * served over http or https from a project with config.siteHome. Otherwise
 * null (a saved offline copy, or a page on no site): that page uses the
 * standard prompt.
 */
export function promptLink(siteHome: unknown, protocol: string): string | null {
  if (typeof siteHome !== 'string' || !siteHome.trim() || !/^https?:$/i.test(protocol)) return null;
  return siteHome.trim().replace(/#.*$/, '') + '#settings';
}

/** Where the Study notes helper's download and install steps are (the home page's #helper, in Settings): the same rule as promptLink. */
export function helperLink(siteHome: unknown, protocol: string): string | null {
  const p = promptLink(siteHome, protocol);
  return p ? p.replace(/#settings$/, '#helper') : null;
}

/* ---------------------------------------------------------------- selection */

/** The node shape serialise reads, so the check can feed it plain objects. */
export interface SNode {
  nodeType: number;
  nodeName: string;
  childNodes: ArrayLike<SNode>;
  textContent: string | null;
  getAttribute?(name: string): string | null;
  classList?: { contains(c: string): boolean };
}

const SKIP_TAGS = new Set(['button', 'img', 'svg', 'script', 'style', 'input', 'select', 'textarea', 'template', 'noscript']);
const PARA_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'figcaption']);
const BLOCK_TAGS = new Set([
  'div', 'section', 'aside', 'article', 'header', 'footer', 'figure', 'blockquote', 'main', 'nav', 'details', 'summary',
  'dl', 'dt', 'dd', 'form', 'fieldset', 'address',
]);
const INDENT = '\u0001'; // two spaces per nesting level of a list, kept through the line trim
const CODE = '\u0000'; // code blocks are set aside from the white space rules

/**
 * The selection as text for the prompt (SPEC 4.4): formulas as their TeX
 * between dollar signs, display formulas on lines of their own between $$,
 * inline code between backquotes, code blocks fenced, paragraphs apart, list
 * items with "- " or their number, tables as rows with bars, a hidden answer
 * as ____, and nothing from buttons, screen reader text, hidden parts,
 * pictures or scripts. White space is tidied; code keeps its own.
 */
export function serialise(root: SNode): string {
  const codes: string[] = [];
  let out = '';
  let markEnd = -1; // out.length right after a list marker: the item's first block starts on the marker's line
  const has = (el: SNode, c: string) => !!el.classList && el.classList.contains(c);
  const attr = (el: SNode, a: string) => (el.getAttribute ? el.getAttribute(a) : null);
  const tag = (el: SNode) => el.nodeName.toLowerCase();
  const kids = (el: SNode) => Array.prototype.slice.call(el.childNodes) as SNode[];
  const nl = () => {
    if (out && !out.endsWith('\n') && out.length !== markEnd) out += '\n';
  };
  const blank = () => {
    nl();
    if (out && !out.endsWith('\n\n') && out.length !== markEnd) out += '\n';
  };
  const lineHasText = () => /[^\s\u0001]/.test(out.slice(out.lastIndexOf('\n') + 1));
  const flat = (s: string) => s.replace(/[\s\u00a0]+/g, ' ');

  // the TeX source KaTeX keeps in its MathML annotation
  const annotation = (el: SNode): string | null => {
    for (const c of kids(el)) {
      if (c.nodeType !== 1) continue;
      if (tag(c) === 'annotation' && attr(c, 'encoding') === 'application/x-tex') return c.textContent || '';
      const t = annotation(c);
      if (t !== null) return t;
    }
    return null;
  };
  const texOf = (el: SNode): string => {
    const a = annotation(el);
    if (a !== null) return a.trim();
    // a display formula KaTeX could not draw: its TeX in data-tex (the
    // aria-label is plain words since TOC C QA round 2; older pages kept the
    // TeX there)
    const label = has(el, 'math-block') ? attr(el, 'data-tex') ?? attr(el, 'aria-label') : null;
    return (label || el.textContent || '').trim();
  };

  const cellText = (cell: SNode): string => {
    const keep = out;
    const keepMark = markEnd;
    out = '';
    markEnd = -1;
    for (const c of kids(cell)) walk(c, 0);
    const t = out.replace(/\s+/g, ' ').trim();
    out = keep;
    markEnd = keepMark;
    return t;
  };

  const row = (tr: SNode, head: boolean) => {
    const cells = kids(tr).filter((c) => c.nodeType === 1 && (tag(c) === 'td' || tag(c) === 'th'));
    if (!cells.length) return;
    nl();
    out += '| ' + cells.map(cellText).join(' | ') + ' |';
    if (head || cells.every((c) => tag(c) === 'th')) out += '\n| ' + cells.map(() => '---').join(' | ') + ' |';
    out += '\n';
  };

  const list = (el: SNode, depth: number) => {
    const ordered = tag(el) === 'ol';
    const alpha = ordered && (attr(el, 'type') || '').toLowerCase() === 'a';
    let k = ordered ? parseInt(attr(el, 'start') || '1', 10) : 1;
    if (!Number.isFinite(k)) k = 1;
    nl();
    for (const c of kids(el)) {
      if (c.nodeType !== 1) continue;
      if (tag(c) !== 'li') {
        walk(c, depth);
        continue;
      }
      nl();
      const marker = !ordered ? '- ' : alpha ? `(${String.fromCharCode(96 + Math.max(1, Math.min(26, k)))}) ` : `${k}. `;
      out += INDENT.repeat(Math.max(0, depth)) + marker;
      markEnd = out.length;
      k++;
      for (const g of kids(c)) walk(g, depth + 1);
      nl();
    }
    // a nested list ends on its own line, a list in the text with a blank line
    if (depth === 0) blank();
    else nl();
  };

  function walk(n: SNode, depth: number): void {
    if (n.nodeType === 3) {
      out += flat(n.textContent || '');
      return;
    }
    if (n.nodeType === 11 || n.nodeType === 9) {
      for (const c of kids(n)) walk(c, depth);
      return;
    }
    if (n.nodeType !== 1) return;
    const t = tag(n);
    if (SKIP_TAGS.has(t)) return;
    // a hidden answer in Revise: what the reader sees
    if ((has(n, 'cloze') && has(n, 'is-hidden')) || has(n, 'cloze-echo')) {
      out += '____';
      return;
    }
    // formulas: display ones on their own lines, inline ones between $
    if (has(n, 'math-block') || has(n, 'math-inline-display') || has(n, 'katex-display')) {
      nl();
      out += '$$\n' + texOf(n) + '\n$$';
      nl();
      return;
    }
    if (has(n, 'math-inline') || has(n, 'katex')) {
      out += '$' + flat(texOf(n)) + '$';
      return;
    }
    if (has(n, 'sr-only') || attr(n, 'aria-hidden') === 'true' || has(n, 'rv-context')) return;
    if (t === 'pre') {
      const lang = attr(n, 'data-lang') || '';
      blank();
      codes.push('```' + lang + '\n' + (n.textContent || '').replace(/\s+$/, '') + '\n```');
      out += CODE + (codes.length - 1) + CODE;
      blank();
      return;
    }
    if (t === 'code') {
      out += '`' + flat(n.textContent || '').trim() + '`';
      return;
    }
    if (t === 'br') {
      out += '\n';
      return;
    }
    if (t === 'hr') {
      blank();
      return;
    }
    if (t === 'ul' || t === 'ol') {
      list(n, depth);
      return;
    }
    if (t === 'li') {
      // an item outside its list (a fragment of one list): a bullet
      nl();
      out += INDENT.repeat(Math.max(0, depth)) + '- ';
      markEnd = out.length;
      for (const c of kids(n)) walk(c, depth + 1);
      nl();
      return;
    }
    if (t === 'table' || t === 'thead' || t === 'tbody' || t === 'tfoot') {
      if (t === 'table') blank();
      for (const c of kids(n)) {
        if (c.nodeType === 1 && tag(c) === 'tr') row(c, t === 'thead');
        else walk(c, depth);
      }
      if (t === 'table') blank();
      return;
    }
    if (t === 'tr') {
      row(n, false);
      return;
    }
    // the kind of a callout or question, its title and a figure's number read as "Kind: title"
    if ((has(n, 'callout-title') || has(n, 'fig-cap')) && lineHasText()) out += ': ';
    const para = PARA_TAGS.has(t) || has(n, 'callout-label') || has(n, 'step-name');
    const block = para || BLOCK_TAGS.has(t);
    if (block) nl();
    for (const c of kids(n)) walk(c, depth);
    if (has(n, 'crumb-lec')) out += ' ';
    if (para) blank();
    else if (block) nl();
  }

  walk(root, 0);
  const text = out
    .split('\n')
    .map((line) =>
      line
        .replace(/[ \t\u00a0]+/g, ' ')
        .trim()
        .replace(/^\u0001+/, (m) => '  '.repeat(m.length)),
    )
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return text.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => codes[Number(i)]);
}

/** Characters that are not white space (the floor of 2 for a valid selection). */
export const visibleLength = (s: string) => s.replace(/\s+/g, '').length;
