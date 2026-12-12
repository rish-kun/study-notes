// Rendering units of the notes: each chapter head (the "#" heading with its
// intro) and each section ("##" with its blocks) is one unit, marked with the
// class "cv" (so is each chapter group of the Practice and Revise views). Units carry `content-visibility: auto` (styles/perf.css), so
// the browser styles, lays out and paints only the units near the viewport;
// the others keep a placeholder height (an estimate from the content, then
// the last rendered height). The page then costs about as much as the few
// screens around the reader instead of the whole 400,000px document.
//
// The catch: reading the layout of anything inside a skipped unit (its
// getBoundingClientRect, clientWidth, ...) makes the browser lay that unit
// out on the spot. Code that measures many places at once (the scrollspy,
// the slide tracker, the anchor of the reading position, equation fitting)
// therefore asks here first:
//   unitOf(el)      the unit an element sits in (null outside the notes units)
//   isRendered(el)  the element's unit is near the viewport (so measuring it
//                   is cheap) and its view is not parked (hidden)
//   onUnitsNear(fn) units that just came near the viewport
// The tracker is one IntersectionObserver with the same kind of margin the
// browser uses for content-visibility (half a viewport above and below).
//
// The unit of a heading is its parent: the heading is the unit's first child
// and the unit has no top padding, so the unit's top is the heading's top.

import type { Block, Inline } from './parser';
import { plainInline } from './parser';
import { diagramSize } from './content';
import type { Chapter } from './content';
import { ui } from './store';

export const UNIT_CLASS = 'cv';

const near = new Set<Element>();
const observed = new Set<Element>();
const listeners = new Set<(units: Element[]) => void>();
let io: IntersectionObserver | null = null;

function notify(units: Element[]) {
  if (!units.length) return;
  listeners.forEach((fn) => fn(units));
}

/** The unit an element sits in (or is), else null. */
export function unitOf(el: Element | null): HTMLElement | null {
  return el ? (el.closest(`.${UNIT_CLASS}`) as HTMLElement | null) : null;
}

/** True when measuring `el` does not force the layout of a far unit: it is in a unit near the viewport, or outside any unit; and not in a hidden (parked) view. */
export function isRendered(el: Element): boolean {
  if (el.closest('[hidden]')) return false;
  const u = unitOf(el);
  return !u || !io || near.has(u);
}

/** Like isRendered, but decided from the unit's own box (cheap to read) rather than from the observer, so it also holds right after a jump: true when `el` is shown and its unit overlaps the viewport widened by `margin` viewports above and below. */
export function onScreenUnit(el: Element, margin = 0.5): boolean {
  if (el.closest('[hidden]')) return false;
  const u = unitOf(el);
  if (!u) return true;
  const r = u.getBoundingClientRect();
  const vh = window.innerHeight;
  return r.bottom > -margin * vh && r.top < (1 + margin) * vh;
}

/** Calls `fn` with the units that came near the viewport. Returns the unsubscribe. */
export function onUnitsNear(fn: (units: Element[]) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * Calls `fn` once, when `el` sits in a unit near the screen of a shown view:
 * right away (on the next frame) if it already does, else when its unit comes
 * near or its view is shown. The Revise view mounts its graphs with it, so a
 * page with many graphs draws only the ones near the reader. Returns the cancel.
 */
export function whenUnitNear(el: Element, fn: () => void, margin = 1): () => void {
  let done = false;
  let frame = 0;
  const check = () => {
    frame = 0;
    if (done || !el.isConnected || !onScreenUnit(el, margin)) return;
    done = true;
    stop();
    fn();
  };
  const later = () => {
    if (!frame && !done) frame = requestAnimationFrame(check);
  };
  const unsubUnits = onUnitsNear((units) => {
    const u = unitOf(el);
    if (!u || units.includes(u)) later();
  });
  let view = ui.get().view;
  const unsubView = ui.subscribe(() => {
    const v = ui.get().view;
    if (v === view) return;
    view = v;
    later();
  });
  const stop = () => {
    unsubUnits();
    unsubView();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };
  later();
  return () => {
    done = true;
    stop();
  };
}

/** Starts watching the units under `root` (once per element). Called after the notes are in the DOM. */
export function observeUnits(root: ParentNode = document): void {
  if (typeof IntersectionObserver === 'undefined') return;
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        const came: Element[] = [];
        for (const e of entries) {
          if (e.isIntersecting) {
            if (!near.has(e.target)) came.push(e.target);
            near.add(e.target);
          } else {
            near.delete(e.target);
          }
        }
        notify(came);
      },
      { rootMargin: '50% 0px 50% 0px' },
    );
    // Coming back to the notes: the units on screen are drawn again, so code
    // that waited for them (equation fitting) gets its turn.
    let view = ui.get().view;
    ui.subscribe(() => {
      const v = ui.get().view;
      if (v === view) return;
      view = v;
      if (v === 'notes') requestAnimationFrame(() => notify([...near]));
    });
  }
  // groups that a filter removed (Practice, Revise) are let go
  for (const el of observed) {
    if (el.isConnected) continue;
    io.unobserve(el);
    observed.delete(el);
    near.delete(el);
  }
  root.querySelectorAll(`.${UNIT_CLASS}`).forEach((el) => {
    if (observed.has(el)) return;
    observed.add(el);
    io!.observe(el);
  });
}

/* ------------------------------------------------------- height estimates
   The placeholder height of a unit before it has been drawn once, in em of
   the body text (so it follows the text size). Rough on purpose: it only
   decides how long the scrollbar is and how far the progress line moves
   through parts not read yet. Once a unit has been drawn the browser keeps
   its real height (contain-intrinsic-size: auto). Constants are for the
   medium text size: prose 35em wide (about 74 characters a line), cards 56em
   (about 105), line height 1.65, 1.05em between blocks. */

const LH = 1.65;
const GAP = 1.05;
const PROSE_CH = 74;
const CARD_CH = 105;
const PX_PER_EM = 17.5;
const CARD_PX = 56 * PX_PER_EM - 48; // inner width of a card
const SPLIT_PX = 616; // diagram column beside its note (Figure.tsx)
const WIDGET_EM = 38;

const lines = (chars: number, perLine: number) => Math.max(1, Math.ceil(chars / perLine));
const textEm = (inl: Inline[], perLine: number) => lines(plainInline(inl).length, perLine) * LH;

function blocksEm(blocks: Block[], perLine: number): number {
  let sum = 0;
  blocks.forEach((b, i) => {
    if (i > 0) sum += GAP;
    sum += blockEm(b, perLine);
  });
  return sum;
}

function blockEm(b: Block, perLine: number): number {
  switch (b.t) {
    case 'heading':
      return 1.4 + textEm(b.inl, perLine);
    case 'p':
      return textEm(b.inl, perLine);
    case 'math':
      return 3.2;
    case 'code':
      return b.v.split('\n').length * 1.45 + 2;
    case 'list':
      return b.items.reduce((s, it) => s + textEm(it.inl, perLine - 4) + 0.42 + (it.children.length ? blocksEm(it.children, perLine - 4) : 0), 0);
    case 'table':
      return (b.rows.length + 1) * 2.3 + 1.6;
    case 'callout':
    case 'steps':
    case 'recap':
      return 3.4 + blocksEm(b.body, CARD_CH);
    case 'qa':
      // the solution starts closed
      return 6.4 + blocksEm(b.question, CARD_CH);
    case 'figure': {
      const note = b.explain && b.explain.length ? b.explain : null;
      // a graph: head, readout, a plot of about 400px, its controls (ratings/graphs/SPEC.md 4.1)
      if (b.graph) return 2.6 + 30 + (note && b.opts?.layout === 'stack' ? 2.4 + blocksEm(note, CARD_CH) : 0);
      const size = diagramSize(b.id);
      const capEm = 2.6;
      if (!size || !size.w) return capEm + 18 + (note ? blocksEm(note, CARD_CH) : 0);
      const split = !!note && (b.opts?.layout === 'split' || (b.opts?.layout !== 'stack' && SPLIT_PX / size.w >= 1.5 && size.w / size.h < 3.2));
      const scale = Math.min(2, (split ? SPLIT_PX : CARD_PX) / size.w);
      const drawEm = (size.h * scale) / PX_PER_EM + 2;
      if (!note) return capEm + drawEm;
      if (split) return capEm + Math.max(drawEm, 2 + blocksEm(note, 40));
      return capEm + drawEm + 2.4 + blocksEm(note, CARD_CH);
    }
    case 'widget':
      return WIDGET_EM;
    case 'hr':
      return 2;
    default:
      return 0;
  }
}

/** Placeholder height (em) of a Practice or Revise group: its chapter title and its cards, each with a source line (`extra` em). */
export function groupEm(blocks: Block[], extra: number): number {
  return Math.round(3 + blocks.reduce((s, b) => s + GAP + blockEm(b, PROSE_CH) + extra, 0));
}

/** Placeholder height (em) of a chapter head: the "#" heading, its intro and its widget panels. */
export function chapterHeadEm(ch: Chapter, widgets: number): number {
  return Math.round(2.4 + (ch.intro.length ? GAP + blocksEm(ch.intro, PROSE_CH) : 0) + widgets * (WIDGET_EM + GAP));
}

/** Placeholder height (em) of a section: the "##" heading, its blocks and its widget panels. */
export function sectionEm(blocks: Block[], widgets: number): number {
  return Math.round(2.6 + (blocks.length ? GAP + blocksEm(blocks, PROSE_CH) : 0) + widgets * (WIDGET_EM + GAP));
}
