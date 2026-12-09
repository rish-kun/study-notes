// Ask AI about a selection (ratings/ask-ai/SPEC.md and DECISIONS.md): the
// selection tracker, where the selection is from, where the Ask button sits,
// and opening the assistant. The pure rules (prompt, link, limits, the
// serialiser) are in askCore.ts; the site wide settings in askPrefs.ts; the
// button and the Aa row in components/AskAI.tsx.
//
// - The button appears once a selection in the notes is finished: on pointer
//   release (mouse or pen), 250 ms after the last keyboard change, 500 ms
//   after the last change on touch. Never while a button is held.
// - It sits right at the selection, just below the last selected line, and
//   goes above the first line when there is no room below. It never covers
//   the selected text. On a touch screen it sits 28px below the selection
//   (clear of the handles) and never above (the system's own callout is there).
// - It goes when the selection goes, on Escape (until the next selection),
//   on a view change and when a dialog opens.
// - Option A (or a) asks without the button. Nothing leaves the page until
//   the reader clicks or presses the key.
// - With "Attach the slide image" on (where the browser allows it), the
//   click also puts the slide the passage follows on the clipboard as a PNG,
//   for the reader to paste into the chat; the prompt says so in one line.
//   With the Study notes helper extension on the page (skill/helper-extension)
//   the click hands the PNG to the helper instead, and the helper attaches it
//   in the chat tab (askCore.ts attachWay; handOff below). In copy mode the
//   prompt goes to the helper too, and the helper puts it in the message box
//   in place of any old draft there (the clipboard copy stays as the fallback).
// - ask=debug in the query or the hash: Ask opens nothing and copies nothing;
//   it writes data-ask-url, data-ask-prompt, data-ask-mode, data-ask-via,
//   data-ask-image (the slide key, or empty) and data-ask-attach (helper,
//   clipboard or empty) on <html> for the browser checks.

import project from '../../project.config.ts';
import { CHAPTER_BY_ID, COURSE, DOC, LECTURES, RUN_OF_BLOCK, SLIDES, SLIDE_RUNS, TITLE_BY_ID } from './content';
import { createStore, settings, toast, ui } from './store';
import { panel, panelPrefs } from './panel';
import { slideState } from './slides';
import { MOD_CMD } from './keys';
import {
  AI_NAME,
  BEFORE_MIN,
  HELPER_ACK,
  HELPER_PROTOCOL,
  HELPER_SLIDE,
  HELPER_TOKEN_LENGTH,
  RAW_MAX,
  SELECTION_MAX,
  SPOT_REACH,
  URL_MAX,
  aroundText,
  askGone,
  attachWay,
  buildAsk,
  captionText,
  chooseSpot,
  helperToken,
  helperUrl,
  holdsMost,
  plainPath,
  plainTitle,
  serialise,
  slideFor,
  unpoint,
  usable,
  visibleLength,
} from './askCore';
import type { AiId, Ask, AskValues, AttachWay, SNode } from './askCore';
import { CAN_COPY_IMAGE, askPrefs, askTemplate, helperHere } from './askPrefs';

export const ASK_DEBUG =
  typeof window !== 'undefined' && /(?:^|[?#&])ask=debug(?:[&#]|$)/i.test(window.location.search + '&' + window.location.hash);

/* ----------------------------------------------------------------- state */

interface Picked {
  range: Range;
  text: string; // the serialised selection
  values: AskValues; // where it is from (selection left empty: `text` goes in)
  slides: string[]; // the slide set of its passage ([] for notes only): the picture comes from it
  view: string; // the view it was made in: another view takes the button away
  anchorNode: Node | null;
  anchorOffset: number;
  focusNode: Node | null;
  focusOffset: number;
}

let current: Picked | null = null;
/** A selection the reader dismissed (Escape, a view change): no button for it until the next selection. */
let dismissed: { anchorNode: Node | null; anchorOffset: number; focusNode: Node | null; focusOffset: number } | null = null;
/** gen changes whenever the button must be drawn again (a new selection, a new place). */
export const askUi = createStore<{ gen: number; shown: boolean }>({ gen: 0, shown: false });

function show(next: Picked | null) {
  current = next;
  askUi.set((s) => ({ gen: s.gen + 1, shown: !!next }));
}

/** An Ask with the slide whose picture goes along ('' for none) and how it goes (attachWay). */
export type AskNow = Ask & { slide: string; attach: AttachWay };

/** What the helper's token adds to a link: "#sn=" and the token. */
const HELPER_TAIL = helperUrl('', 'x'.repeat(HELPER_TOKEN_LENGTH)).length;

/**
 * The Ask the button stands for now, or null. With the slide image on and a
 * slide behind the passage, the slide is named and the prompt says it comes:
 * - the Study notes helper on the page: ATTACHED_LINE; a link (with room for
 *   the token) or, when even the prompt without the line is too long for a
 *   link, copy mode (the helper attaches the slide in the plain new chat);
 * - else, where the page can copy a picture: IMAGE_LINE, a link only (the
 *   copied prompt takes the clipboard in copy mode).
 * When only the line (or the token) pushes the link past URL_MAX, the link
 * goes without the slide; the cut link never carries it.
 */
export function currentAsk(opts: { cut?: boolean } = {}): AskNow | null {
  if (!current) return null;
  const p = askPrefs.get();
  const v: AskValues = { ...current.values, selection: current.text };
  const key = slideFor(current.slides, slideState.get().key);
  const way = attachWay({ image: p.image, slide: !!(key && SLIDES[key] && SLIDES[key].src), helper: helperHere(), clipboard: CAN_COPY_IMAGE });
  const plain = buildAsk(p.ai, askTemplate(), v, opts);
  if (way) {
    const a = buildAsk(p.ai, askTemplate(), { ...v, image: true, attached: way === 'helper' }, opts);
    if (a.mode === 'link' && !a.cut && a.url.length + (way === 'helper' ? HELPER_TAIL : 0) <= URL_MAX) return { ...a, slide: key, attach: way };
    if (way === 'helper' && a.mode === 'copy' && plain.mode === 'copy') return { ...a, slide: key, attach: way };
  }
  return { ...plain, slide: '', attach: '' };
}

/* ------------------------------------------------------ where it is from */

// Only what an assistant that has never seen the notes can use: the subject
// and the topic in words, the question, key idea, paragraph, caption or table
// header the text needs, and for a short fragment the sentence around it. No
// slide, lecture, part, figure or question numbers (askCore.ts plainTitle,
// unpoint and usable).
const SUBJECT: string = (project.ui && project.ui.subject) || (COURSE && COURSE.name) || project.docTitle || '';

const elOf = (n: Node | null): Element | null => (!n ? null : n.nodeType === 1 ? (n as Element) : n.parentElement);
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
const textOfNode = (n: Node) => oneLine(serialise(n as unknown as SNode));
const isHeading = (e: Element) => /^H[234]$/.test(e.tagName);

function headingBefore(top: Element): Element | null {
  for (let e: Element | null = top; e; e = e.previousElementSibling) {
    if (e.matches('h4.heading')) return e;
    if (e.matches('h2, h3')) return null;
  }
  return null;
}

// a callout's or a question's title, and its body without the label line ("Key idea", "Question 3: ...")
const titleOf = (el: Element) => {
  const t = el.querySelector(':scope > .callout-label .callout-title');
  return t ? textOfNode(t) : '';
};
function bodyOf(el: Element): string {
  const frag = document.createDocumentFragment();
  for (const c of Array.from(el.children)) if (!c.matches('.callout-label')) frag.appendChild(c.cloneNode(true));
  return serialise(frag as unknown as SNode);
}

/**
 * What the text needs around it besides the topic (UI_DECISIONS.md A.7 rule 5),
 * by where the selection starts:
 * - in a question: the whole question (title, then text); in its worked
 *   solution: the same, marked as the solution's question. Never the solution.
 *   A selection in the question that holds (nearly) all of it gets nothing
 *   more (askCore.ts holdsMost: 90 percent of its words).
 * - in a figure's note ("Reading the diagram", in Notes or Revise): the
 *   figure's caption, number-free (askCore.ts captionText: "Slide 4 redrawn:
 *   ..." keeps its words); in the caption or the figure itself: nothing more.
 * - in a table (start and end in one table): its header row, and the whole
 *   row when the text is inside one row (unless the text holds it already).
 * - in a Quick revision card (not a table): nothing (the card is a summary;
 *   its title joins the topic).
 * - elsewhere in the notes: the key idea of the text's section (between two
 *   headings), else the nearest paragraph before the text's block within its
 *   section (up to four blocks back; a lead-in under BEFORE_MIN characters,
 *   such as "Collected encoding:", does not count).
 * An excerpt that still points at a slide, a figure or another numbered part
 * after unpoint is not used (a question always is: it is what is asked about).
 * An excerpt the selection already holds (nearly) whole is not used either
 * (a key idea held this way lets the paragraph before be tried).
 */
function excerptsFor(r: Range, text: string, start: Element, top: Element | null): Partial<AskValues> {
  const holds = (s: string) => holdsMost(text, s);
  const qa = start.closest('.qa');
  if (qa) {
    const q = qa.querySelector(':scope > .qa-q');
    if (!q) return {};
    const body = unpoint(bodyOf(q)).trim();
    const title = unpoint(titleOf(q));
    const inSolution = !!start.closest('.qa-s');
    if (!body || (!inSolution && holds(body))) return {};
    return { question: (title ? title + '\n\n' : '') + body, inSolution };
  }
  const fig = start.closest('.fig-group');
  if (fig) {
    const cap = start.closest('.explain') ? fig.querySelector('figcaption .fig-cap') : null;
    const c = cap ? captionText(textOfNode(cap)) : '';
    return c && !holds(c) ? { caption: c } : {};
  }
  const table = start.closest('table');
  if (table) {
    const end = elOf(r.endContainer);
    if (!end || end.closest('table') !== table) return {};
    const rows = Array.from(table.querySelectorAll('tr'));
    const head = table.querySelector('thead tr') || rows.find((tr) => tr.children.length > 0 && Array.from(tr.children).every((c) => c.tagName === 'TH')) || null;
    const line = (tr: Element) => unpoint(serialise(tr as unknown as SNode).split('\n')[0]).trim();
    const out: Partial<AskValues> = {};
    const tr = start.closest('tr');
    if (head && !head.contains(start) && !holds(line(head))) out.tableHead = line(head);
    if (tr && tr !== head && tr === end.closest('tr') && !holds(line(tr))) out.tableRow = line(tr);
    return out;
  }
  if (start.closest('.recap') || !top || isHeading(top)) return {};
  let first: Element = top;
  while (first.previousElementSibling && !isHeading(first.previousElementSibling)) first = first.previousElementSibling;
  for (let x: Element | null = first; x && !isHeading(x); x = x.nextElementSibling) {
    if (x === top || !x.matches('aside.callout-keyidea')) continue;
    const title = titleOf(x);
    const body = oneLine(bodyOf(x));
    const s = title && body ? `${title}: ${body}` : title || body;
    if (usable(s) && !holds(unpoint(s))) return { summary: unpoint(s) };
  }
  let k = 0;
  for (let x = top.previousElementSibling; x && !isHeading(x) && k < 4; x = x.previousElementSibling, k++) {
    if (x.tagName !== 'P') continue;
    const s = textOfNode(x);
    if (s.length >= BEFORE_MIN && usable(s) && !holds(unpoint(s))) return { before: unpoint(s) };
  }
  return {};
}

/**
 * The topic and the context of a selection, from its start only (SPEC 4.3):
 * the same selection always gives the same prompt. Also the slide set of the
 * passage it is in (the picture of the slide image comes from it).
 */
function valuesFor(r: Range, text: string): { values: AskValues; slides: string[] } {
  const v: AskValues = { selection: '', subject: SUBJECT, lecture: '', section: '', around: '' };
  const none = { values: v, slides: [] as string[] };
  const start = elOf(r.startContainer);
  if (!start) return none;
  let top: Element | null = null;
  const rv = start.closest('.rv-item');
  const qa = start.closest('.qa');
  if (rv) {
    // Revise: the item's "Show in notes" link names the block
    const id = (rv.querySelector('a.rv-context')?.getAttribute('href') || '').replace(/^#/, '');
    top = id ? document.getElementById(id) : null;
  } else if (qa && qa.id.startsWith('practice-')) {
    // Practice: the question's own block in the notes
    const q = DOC.questions.find((x) => `practice-${x.key}` === qa.id);
    if (q) top = document.getElementById(q.block.bid || q.secId);
  } else {
    top = start.closest('.flow > *');
  }
  if (!top) return none;
  const secId = top.closest('section.sec')?.getAttribute('aria-labelledby') || top.closest('section.chapter')?.getAttribute('aria-labelledby') || '';
  const chapter = CHAPTER_BY_ID[secId];
  const lecId = chapter ? chapter.lecture : (top.closest('.lecture-open')?.id || '').replace(/^lecture-/, '');
  const lec = LECTURES.find((l) => l.id === lecId);
  if (lec) v.lecture = plainTitle(lec.title);
  if (chapter) {
    const titles = [chapter.title];
    if (secId !== chapter.id && TITLE_BY_ID[secId]) titles.push(TITLE_BY_ID[secId]);
    const h4 = headingBefore(top);
    if (h4) titles.push(serialise((h4.querySelector('.heading-text') || h4) as unknown as SNode).replace(/\s+/g, ' '));
    // a Quick revision card's title reads as one more heading
    const card = start.closest('.recap')?.querySelector(':scope > .recap-head');
    if (card) titles.push(titleOf(card));
    v.section = plainPath(titles);
  }
  Object.assign(v, excerptsFor(r, text, start, top));
  const run = top.id ? RUN_OF_BLOCK[top.id] : undefined;
  return { values: v, slides: run === undefined || !SLIDE_RUNS[run] ? [] : SLIDE_RUNS[run].set };
}

/* ------------------------------------------------------------- the text */

// Ancestors that change how the text reads (a code block, a list, a table, a
// hidden answer, text that is never sent); climbing stops at a list item, a
// table cell and the reading column's block, so words inside one item or one
// cell go as plain text.
const KEEP = 'pre, code, ol, ul, table, thead, tbody, tfoot, tr, button, .sr-only, [aria-hidden="true"], .rv-context, .cloze.is-hidden, .cloze-echo';
const STOP = 'li, td, th, .flow, #main, body';

function liNumber(ol: Element, li: Node): number {
  let k = parseInt(ol.getAttribute('start') || '1', 10);
  if (!Number.isFinite(k)) k = 1;
  for (const c of Array.from(ol.children)) {
    if (c === li) return k;
    if (c.tagName === 'LI') k++;
  }
  return k;
}

/** The range with an end inside a formula moved out to take the whole formula (as KaTeX's copy-tex does). */
function widen(r0: Range): Range {
  const r = r0.cloneRange();
  const formula = (n: Node) => elOf(n)?.closest('.math-inline, .math-inline-display, .math-block') || null;
  const fs = formula(r.startContainer);
  if (fs) r.setStartBefore(fs);
  const fe = formula(r.endContainer);
  if (fe) r.setEndAfter(fe);
  return r;
}

/** The selection as prompt text: whole formulas as TeX, structure kept (askCore.ts serialise). */
function textOf(r0: Range): string {
  const r = widen(r0);
  const ca = r.commonAncestorContainer;
  let root: Node = r.cloneContents();
  let caClone: Node = root;
  for (let a = elOf(ca); a && !a.matches(STOP); a = a.parentElement) {
    if (!a.matches(KEEP)) continue;
    const c = a.cloneNode(false);
    c.appendChild(root);
    if (a === ca) caClone = c;
    root = c;
  }
  // a numbered list whose first selected item is not its first item keeps its numbers
  const path: Node[] = [];
  for (let n: Node | null = r.startContainer; n && n !== ca; n = n.parentNode) path.unshift(n);
  let liveParent: Node = ca;
  let cloneParent: Node | null = caClone;
  for (const live of path) {
    if (!cloneParent) break;
    if (liveParent.nodeName === 'OL' && live.nodeName === 'LI' && cloneParent.nodeName === 'OL') {
      (cloneParent as Element).setAttribute('start', String(liNumber(liveParent as Element, live)));
    }
    const next: Node | null = cloneParent.firstChild;
    if (!next || next.nodeName !== live.nodeName) break;
    liveParent = live;
    cloneParent = next;
  }
  return serialise(root as unknown as SNode);
}

// The blocks whose sentence a short fragment is read in.
const AROUND_IN = 'p, li, dd, dt, td, th, figcaption, blockquote';

/** For a short fragment inside one block, the sentence around it (askCore.ts aroundText); '' otherwise. */
function aroundOf(r0: Range, text: string): string {
  const r = widen(r0);
  const block = elOf(r.commonAncestorContainer)?.closest(AROUND_IN);
  const main = document.getElementById('main');
  if (!block || !main || !main.contains(block)) return '';
  const before = document.createRange();
  before.selectNodeContents(block);
  before.setEnd(r.startContainer, r.startOffset);
  const after = document.createRange();
  after.selectNodeContents(block);
  after.setStart(r.endContainer, r.endOffset);
  const sel = r.toString();
  return aroundText(
    serialise(before.cloneContents() as unknown as SNode),
    text,
    serialise(after.cloneContents() as unknown as SNode),
    /\s$/.test(before.toString()) || /^\s/.test(sel),
    /^\s/.test(after.toString()) || /\s$/.test(sel),
  );
}

/* ------------------------------------------------------------- validity */

const OUTSIDE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), .tryit-body, dialog, .xcard';

const visibleRects = (r: Range) => Array.from(r.getClientRects()).filter((x) => x.width > 0 && x.height > 0);

/** The current selection if Ask may use it, 'long' when it is too long, null otherwise. */
function pick(): Picked | 'long' | null {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const raw = sel.toString();
  if (raw.length > RAW_MAX) return 'long';
  const main = document.getElementById('main');
  const a = elOf(sel.anchorNode);
  const f = elOf(sel.focusNode);
  if (!main || !a || !f || !main.contains(a) || !main.contains(f)) return null;
  if (a.closest(OUTSIDE) || f.closest(OUTSIDE)) return null;
  // a view that is not shown keeps its layout (styles/perf.css), so rects alone do not tell
  if (a.closest('[hidden]') || f.closest('[hidden]')) return null;
  if (document.querySelector('dialog[open]')) return null;
  const range = sel.getRangeAt(0).cloneRange();
  if (!visibleRects(range).length) return null; // in a view that is not shown
  const text = textOf(range);
  if (visibleLength(text) < 2) return null;
  if (text.length > SELECTION_MAX) return 'long';
  const at = valuesFor(range, text);
  return {
    range,
    text,
    values: { ...at.values, around: aroundOf(range, text) },
    slides: at.slides,
    view: ui.get().view,
    anchorNode: sel.anchorNode,
    anchorOffset: sel.anchorOffset,
    focusNode: sel.focusNode,
    focusOffset: sel.focusOffset,
  };
}

const sameSel = (p: { anchorNode: Node | null; anchorOffset: number; focusNode: Node | null; focusOffset: number } | null, s: Selection) =>
  !!p && p.anchorNode === s.anchorNode && p.anchorOffset === s.anchorOffset && p.focusNode === s.focusNode && p.focusOffset === s.focusOffset;

/* ------------------------------------------------------------ placement */

const GAP = 8;
const TOUCH_GAP = 28;
const COARSE = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

const hits = (a: { left: number; right: number; top: number; bottom: number }, b: DOMRect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

// What the button must not cover besides text: pictures, formulas and controls.
const SOLID = 'img, svg, canvas, video, iframe, input, select, textarea, button, .math-block';
// Never drawn where they sit (screen reader copies of formulas and labels).
const UNSEEN = '.katex-mathml, .sr-only, [hidden]';

/**
 * The boxes of text, formulas, pictures and controls in the blocks around the
 * selection (from the start's block back and the end's block on, every block
 * that reaches into the band), within `band` px above and below it: what the
 * button should not cover. chooseSpot only looks for a place inside that band.
 */
function nearbyBoxes(r: Range, top: number, bottom: number, band = SPOT_REACH): DOMRect[] {
  const unit = (n: Node) => {
    const e = elOf(n);
    return (e && (e.closest('.flow > *') || e.closest('li, p, td, th, dd, figcaption') || e)) as Element | null;
  };
  const a = unit(r.startContainer);
  const b = unit(r.endContainer);
  const blocks = new Set<Element>();
  // the block itself, then siblings back (forward) until one starts above (ends below) the band;
  // blocks drawn at no size (display none) are passed over
  const around = (el: Element | null) => {
    if (!el) return;
    blocks.add(el);
    for (const step of ['previousElementSibling', 'nextElementSibling'] as const) {
      for (let e = el[step], k = 0; e && k < 12; e = e[step], k++) {
        const x = e.getBoundingClientRect();
        if (!x.width && !x.height) continue;
        blocks.add(e);
        if (step === 'previousElementSibling' ? x.top <= top - band : x.bottom >= bottom + band) break;
      }
    }
  };
  around(a);
  if (b !== a) around(b);
  const out: DOMRect[] = [];
  const near = (x: DOMRect) => x.width > 0 && x.height > 0 && x.bottom > top - band && x.top < bottom + band;
  const tr = document.createRange();
  let budget = 3000;
  for (const blk of blocks) {
    const walk = document.createTreeWalker(blk, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        if (n.nodeType === 3) return /\S/.test(n.textContent || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        const el = n as Element;
        if (el.matches(UNSEEN)) return NodeFilter.FILTER_REJECT;
        if (el.matches(SOLID)) {
          const x = el.getBoundingClientRect();
          if (near(x)) out.push(x);
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_SKIP;
      },
    });
    for (let n = walk.nextNode(); n && budget-- > 0; n = walk.nextNode()) {
      tr.selectNodeContents(n);
      for (const x of Array.from(tr.getClientRects())) if (near(x)) out.push(x);
    }
  }
  return out;
}

/** Whether the shown button must go: askCore.ts askGone on the live selection. */
function isGone(p: Picked): boolean {
  const sel = window.getSelection();
  const a = elOf(p.anchorNode);
  const f = elOf(p.focusNode);
  return askGone({
    collapsed: !sel || sel.isCollapsed || !sel.rangeCount,
    same: !!sel && sameSel(p, sel),
    connected: !!a && !!f && a.isConnected && f.isConnected,
    hidden: !a || !f || !!a.closest('[hidden]') || !!f.closest('[hidden]'),
    viewThen: p.view,
    viewNow: ui.get().view,
    rects: visibleRects(p.range).length,
  });
}

/**
 * Puts the button right at the selection (page coordinates, so it scrolls
 * with the text) where it covers no text (askCore.ts chooseSpot): the empty
 * end of the last selected line, the margin beside it, under the last line,
 * above the first; in a table, outside the table. Never over the selection.
 * Removes the button instead when its selection is gone. Returns whether the
 * button stays.
 */
export function placeAsk(el: HTMLElement): boolean {
  if (!current) return false;
  if (isGone(current)) {
    show(null);
    return false;
  }
  const r = current.range;
  const rects = visibleRects(r);
  const W = el.offsetWidth;
  const H = el.offsetHeight;
  const bottom = Math.max(...rects.map((x) => x.bottom));
  // the last line: the range collapsed to its end, unless that lands on a line that is not selected
  const end = r.cloneRange();
  end.collapse(false);
  const e0 = end.getClientRects()[0];
  const L = e0 && e0.height > 0 && e0.top < bottom ? e0 : rects[rects.length - 1];
  const st = r.cloneRange();
  st.collapse(true);
  const s0 = st.getClientRects()[0];
  const F = s0 && s0.height > 0 ? s0 : rects[0];
  // across: inside the reading column, left of the side panel
  const mainEl = document.getElementById('main');
  const main = mainEl?.getBoundingClientRect();
  const side = document.querySelector('.side')?.getBoundingClientRect();
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const minX = (main ? main.left : 0) + GAP;
  const maxX = Math.min(side && side.width ? side.left : vw, main ? main.right : vw, vw) - GAP - W;
  const clampX = (x: number) => Math.max(minX, Math.min(x, Math.max(minX, maxX)));
  const vh = window.innerHeight;
  const barH = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0;
  let pos: { left: number; top: number; place: string };
  if (COARSE) {
    // touch: under the selection, clear of the handles, never above (the system's callout is there)
    const left = clampX(L.right - W / 2);
    let top = L.bottom + TOUCH_GAP;
    for (let i = 0; i < 20; i++) {
      const hit = rects.find((x) => hits({ left, right: left + W, top, bottom: top + H }, x));
      if (!hit) break;
      top = hit.bottom + GAP;
    }
    pos = { left, top, place: 'under' };
  } else {
    const endEl = elOf(r.endContainer);
    const table = (endEl?.closest('.table-wrap, table') || elOf(r.startContainer)?.closest('.table-wrap, table'))?.getBoundingClientRect() || null;
    // the column the lines run in: their own block (QA3: .flow spans the whole notes area,
    // and a margin outside it was never inside the bounds), else the notes area
    const column = (endEl?.closest('.flow > *') || mainEl)?.getBoundingClientRect();
    pos = chooseSpot({
      w: W,
      h: H,
      first: F,
      last: L,
      endX: L.right,
      selected: rects,
      text: nearbyBoxes(r, Math.min(F.top, ...rects.map((x) => x.top)), bottom),
      table,
      column: column ? { left: column.left, right: column.right } : { left: minX, right: maxX + W },
      minX,
      maxX,
      minY: barH + 4,
      maxY: vh - GAP,
    });
  }
  el.style.top = `${Math.round(pos.top + window.scrollY)}px`;
  el.style.left = `${Math.round(pos.left + window.scrollX)}px`;
  el.dataset.place = pos.place;
  return true;
}

/** Calls `again` (once a frame at most) when the layout under the button may have moved or its text may be gone. */
export function watchLayout(again: () => void): () => void {
  let raf = 0;
  const soon = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(again);
  };
  window.addEventListener('resize', soon);
  const offs = [settings.subscribe(soon), panel.subscribe(soon), panelPrefs.subscribe(soon)];
  // the text above can change height (a unit drawn for the first time, a solution opening)
  const main = document.getElementById('main');
  const ro = main && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(soon) : null;
  if (main) ro?.observe(main);
  // the selected text can be removed or hidden without the selection changing
  const mo = main && typeof MutationObserver !== 'undefined' ? new MutationObserver(soon) : null;
  if (main) mo?.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', soon);
    offs.forEach((f) => f());
    ro?.disconnect();
    mo?.disconnect();
  };
}

/* ------------------------------------------------------------ the tracker */

/** Starts the tracker (AskAI mounts it once); returns its stop. */
export function startAskTracker(): () => void {
  let held = false; // a mouse or pen button is down
  let touch = false; // the last pointer was a finger
  let timer = 0;
  let raf = 0;

  const look = () => {
    window.clearTimeout(timer);
    cancelAnimationFrame(raf);
    const p = pick();
    const sel = window.getSelection();
    if (!p || p === 'long' || (sel && sameSel(dismissed, sel))) {
      if (current) show(null);
      return;
    }
    dismissed = null;
    show(p);
  };
  const hide = () => {
    if (current) show(null);
  };

  const onSelChange = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      window.clearTimeout(timer);
      dismissed = null;
      hide();
      return;
    }
    if (held) return; // looked at once, on release
    if (current && sameSel(current, sel)) return; // the same selection (a late event, the copy putting it back)
    hide();
    window.clearTimeout(timer);
    timer = window.setTimeout(look, touch ? 500 : 250);
  };
  const onDown = (e: PointerEvent) => {
    const t = e.target as Element | null;
    if (t && t.closest && t.closest('.ask-float')) {
      // pressing Ask keeps the selection
      e.preventDefault();
      return;
    }
    touch = e.pointerType === 'touch';
    if (touch || e.button !== 0) return;
    held = true;
    hide();
  };
  const onUp = () => {
    if (!held) return;
    held = false;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(look);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !current) return;
    // hidden until the next selection; the selection stays
    const sel = window.getSelection();
    dismissed = sel ? { anchorNode: sel.anchorNode, anchorOffset: sel.anchorOffset, focusNode: sel.focusNode, focusOffset: sel.focusOffset } : null;
    show(null);
  };
  // a view change or a dialog takes it away, and a look still pending from
  // the press on the view's button (pointerup comes before click) is dropped
  let last = ui.get();
  const offUi = ui.subscribe(() => {
    const s = ui.get();
    const changed = s.view !== last.view || (s.search && !last.search) || (s.help && !last.help) || (s.lightbox !== null && last.lightbox === null) || (!!s.slidePeek && !last.slidePeek);
    last = s;
    if (!changed) return;
    window.clearTimeout(timer);
    cancelAnimationFrame(raf);
    const sel = window.getSelection();
    dismissed = sel && !sel.isCollapsed ? { anchorNode: sel.anchorNode, anchorOffset: sel.anchorOffset, focusNode: sel.focusNode, focusOffset: sel.focusOffset } : null;
    if (current) show(null);
  });

  document.addEventListener('selectionchange', onSelChange);
  document.addEventListener('pointerdown', onDown, true);
  document.addEventListener('pointerup', onUp, true);
  document.addEventListener('pointercancel', onUp, true);
  document.addEventListener('keydown', onKey);
  return () => {
    window.clearTimeout(timer);
    cancelAnimationFrame(raf);
    offUi();
    document.removeEventListener('selectionchange', onSelChange);
    document.removeEventListener('pointerdown', onDown, true);
    document.removeEventListener('pointerup', onUp, true);
    document.removeEventListener('pointercancel', onUp, true);
    document.removeEventListener('keydown', onKey);
  };
}

/* -------------------------------------------------------------- opening */

function debugWrite(a: AskNow, via: 'button' | 'key') {
  const d = document.documentElement.dataset;
  d.askUrl = a.url;
  d.askPrompt = a.prompt;
  d.askMode = a.mode;
  d.askVia = via;
  d.askImage = a.slide;
  d.askAttach = a.attach;
}

// The hidden textarea route of copyLink (lib/nav.ts); the reader's selection
// and focus are put back afterwards.
function execCopy(text: string): boolean {
  const sel = window.getSelection();
  const ranges = sel ? Array.from({ length: sel.rangeCount }, (_, i) => sel.getRangeAt(i).cloneRange()) : [];
  const back = sel ? { a: sel.anchorNode, ao: sel.anchorOffset, f: sel.focusNode, fo: sel.focusOffset } : null;
  const focused = document.activeElement as HTMLElement | null;
  let ok = false;
  const ta = document.createElement('textarea');
  try {
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  try {
    if (focused && focused !== document.body) focused.focus({ preventScroll: true });
    if (sel) {
      sel.removeAllRanges();
      if (back && back.a && back.f) sel.setBaseAndExtent(back.a, back.ao, back.f, back.fo);
      else ranges.forEach((r) => sel.addRange(r));
    }
  } catch {
    /* the selection could not be put back */
  }
  return ok;
}

/**
 * Copies the prompt (the clipboard API in a secure context, else the hidden
 * textarea). Returns false when copying is known to be impossible now; `later`
 * learns whether an asynchronous copy failed.
 */
function copyPrompt(text: string, later: (ok: boolean) => void): boolean {
  if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(
      () => later(true),
      () => later(execCopy(text)),
    );
    return true;
  }
  const ok = execCopy(text);
  later(ok);
  return ok;
}

// The top bar message for a copy, once the reader is back on this tab (or at
// once when the tab never left).
function sayOnReturn(msg: () => string, ms = 4000) {
  let left = document.hidden;
  let said = false;
  const say = () => {
    if (said) return;
    said = true;
    document.removeEventListener('visibilitychange', onVis);
    window.clearTimeout(t);
    toast(msg(), ms);
  };
  const onVis = () => {
    if (document.hidden) left = true;
    else if (left) say();
  };
  document.addEventListener('visibilitychange', onVis);
  const t = window.setTimeout(() => {
    if (!left && !document.hidden) say();
  }, 1000);
}

// After Option A: a tab that opened takes the focus or hides this page within
// a second; otherwise the pop-up was blocked, and the button takes over.
function watchOpen() {
  let gone = false;
  const on = () => {
    gone = true;
  };
  window.addEventListener('blur', on);
  document.addEventListener('visibilitychange', on);
  window.setTimeout(() => {
    window.removeEventListener('blur', on);
    document.removeEventListener('visibilitychange', on);
    if (gone || !current) return;
    toast('The new tab did not open. Press Enter to use the Ask button', 4000);
    dismissed = null;
    show(current);
    requestAnimationFrame(() => document.getElementById('ask-btn')?.focus());
  }, 1000);
}

// The slide as a PNG (the clipboard takes no WebP): the original picture, not
// the dark version, drawn on white. The last one is kept for a second click.
let lastPng: { key: string; png: Promise<Blob> } | null = null;
function slidePng(key: string): Promise<Blob> {
  if (lastPng && lastPng.key === key) return lastPng.png;
  const src = (SLIDES[key] && SLIDES[key].src) || '';
  const png = new Promise<Blob>((resolve, reject) => {
    if (!src) {
      reject(new Error('the slide has no picture'));
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const g = c.getContext('2d');
        if (!g || !c.width || !c.height) throw new Error('no canvas');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0);
        c.toBlob((b) => (b ? resolve(b) : reject(new Error('no PNG'))), 'image/png');
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('the slide picture did not load'));
    img.src = src;
  });
  lastPng = { key, png };
  png.catch(() => {
    if (lastPng && lastPng.png === png) lastPng = null;
  });
  return png;
}

/**
 * Puts the slide on the clipboard, inside the click or key press (Safari and
 * Firefox want the write started by the gesture; the picture itself may come
 * later, as a promise). Then says, once the reader is back or at once when the
 * tab never left, that it is there to paste, or that it could not be copied.
 */
function copySlide(key: string): void {
  let done: Promise<boolean>;
  try {
    const Item = (window as unknown as { ClipboardItem: new (items: Record<string, Promise<Blob>>) => ClipboardItem }).ClipboardItem;
    done = navigator.clipboard.write([new Item({ 'image/png': slidePng(key) })]).then(
      () => true,
      () => false,
    );
  } catch {
    done = Promise.resolve(false);
  }
  done.then((ok) =>
    sayOnReturn(() => (ok ? `Slide image copied. Press ${MOD_CMD}+V in the chat to attach it` : 'Could not copy the slide image. The question works without it'), 6000),
  );
}

function dataUrlOf(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => (typeof r.result === 'string' ? resolve(r.result) : reject(new Error('no data URL')));
    r.onerror = () => reject(r.error || new Error('no data URL'));
    r.readAsDataURL(b);
  });
}

/** A fresh token for the helper (askCore.ts helperToken), or '' when the page has no random source. */
function newToken(): string {
  try {
    return helperToken(crypto.getRandomValues(new Uint8Array(16)));
  } catch {
    return '';
  }
}

/**
 * Hands the slide to the Study notes helper (skill/helper-extension) and
 * returns the Ask with the link that carries the token: the chat tab with
 * "#sn=<token>" takes the slide from the helper and attaches it. The PNG is
 * made after the click (no gesture is needed: nothing touches the clipboard)
 * and posted to this window only, where the helper's script checks it and
 * answers. When the PNG fails, or the helper does not answer within 8
 * seconds (it was turned off or reloaded since the page loaded), the top bar
 * says so once the reader is back. No message when it worked.
 * In copy mode `text` is the prompt: the helper puts it in the message box
 * (the plain new chat page has no "?q=", and ChatGPT can show an old unsent
 * draft there); `took.text` turns true when the helper says it kept it (a
 * helper before 1.0.2 does not, and the reader pastes the copied prompt).
 */
function handOff(a: AskNow, ai: AiId, text = '', took?: { text: boolean }): AskNow {
  const token = newToken();
  if (!token) return a;
  const target = location.protocol === 'file:' ? '*' : location.origin;
  let settled = false;
  const settle = (msg: string) => {
    if (settled) return;
    settled = true;
    window.removeEventListener('message', onAck);
    window.clearTimeout(timer);
    if (msg) sayOnReturn(() => msg, 6000);
  };
  const NO_ANSWER = 'The Study notes helper did not take the slide image. Reload this page and ask again';
  function onAck(e: MessageEvent) {
    const d = e.data as { type?: unknown; v?: unknown; token?: unknown; ok?: unknown; text?: unknown } | null;
    if (e.source !== window || !d || typeof d !== 'object' || d.type !== HELPER_ACK || d.v !== HELPER_PROTOCOL || d.token !== token) return;
    if (took && d.ok === true && d.text === true) took.text = true;
    settle(d.ok === true ? '' : NO_ANSWER);
  }
  window.addEventListener('message', onAck);
  const timer = window.setTimeout(() => settle(NO_ANSWER), 8000);
  slidePng(a.slide)
    .then(dataUrlOf)
    .then(
      (png) => window.postMessage({ type: HELPER_SLIDE, v: HELPER_PROTOCOL, token, ai, png, text }, target),
      () => settle('Could not attach the slide image. The question works without it'),
    );
  return { ...a, url: helperUrl(a.url, token) };
}

/**
 * The link to open, after what must happen in the click: copy mode copies the
 * prompt (the cut link when copying is not possible); a slide goes to the
 * clipboard or to the Study notes helper (whose token joins the link). In
 * copy mode the helper gets the prompt too and puts it in the chat's message
 * box; the copied prompt is the fallback.
 */
function prepare(a: AskNow): AskNow {
  const ai = askPrefs.get().ai;
  if (a.mode !== 'copy') {
    if (a.attach === 'helper') return handOff(a, ai);
    if (a.attach === 'clipboard') copySlide(a.slide);
    return a;
  }
  let ok = true;
  const possible = copyPrompt(a.prompt, (done) => {
    ok = done;
  });
  if (!possible) return currentAsk({ cut: true }) || a;
  const took = { text: false };
  sayOnReturn(() =>
    took.text
      ? `The Study notes helper puts the prompt in ${AI_NAME[ai]}` + (ok ? '. It is on the clipboard too' : '')
      : ok
        ? `Prompt copied. Paste it into ${AI_NAME[ai]}`
        : 'Could not copy the prompt. Select less text and ask again',
  );
  return a.attach === 'helper' ? handOff(a, ai, a.prompt, took) : a;
}

/** A click on the Ask button (a real link: the browser opens its href in a new tab). */
export function askClick(e: { preventDefault(): void; currentTarget: EventTarget | null }): void {
  const a = currentAsk();
  if (!a) {
    e.preventDefault();
    return;
  }
  if (ASK_DEBUG) {
    e.preventDefault();
    debugWrite(a, 'button');
    return;
  }
  const go = prepare(a);
  const link = e.currentTarget as HTMLAnchorElement | null;
  if (link && go.url !== link.href) link.href = go.url;
}

/** Option A (or a): ask about the current selection, button or no button. */
export function askFromKey(): void {
  const p = pick();
  if (p === 'long') {
    toast('That selection is too long to ask about. Select a smaller part', 4000);
    return;
  }
  if (!p) {
    toast('Select some text in the notes first');
    return;
  }
  dismissed = null;
  show(p);
  const a = currentAsk()!;
  if (ASK_DEBUG) {
    debugWrite(a, 'key');
    return;
  }
  const go = prepare(a);
  window.open(go.url, '_blank', 'noopener,noreferrer');
  watchOpen();
}
