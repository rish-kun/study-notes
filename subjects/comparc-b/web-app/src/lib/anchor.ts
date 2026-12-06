// Keeping the reader's place when the layout above the viewport changes.
//
// The guard remembers the block the reader is looking at (not a heading, not a
// pixel offset) and puts it back at the same place after a change of text
// size, focus mode, the Slides switch or the Solutions switch, and after a
// window resize. Because
// it measures the first visible block itself, the result does not depend on
// the height of anything above it.

import { useLayoutEffect } from 'react';
import { settings, ui } from './store';
import type { Settings } from './store';
import { cancelLanding } from './jump';
import { pickLineBlock } from './panelLayout';

export interface ScrollAnchor {
  el: HTMLElement;
  top: number; // the element's top relative to the viewport when captured
  // When the element straddles the top bar: the share of its height that was
  // above the bar. Restoring by share keeps a tall block (a long table, a
  // figure card) at the same reading line even when its height changes.
  frac?: number;
  // With `frac`: the share is measured from this viewport y (the reading line)
  // instead of the bottom of the top bar.
  line?: number;
}

/** The reading line as a share of the window height (UI proposal f.12; the scrollspy's line). */
export const READING_LINE = 0.35;

const ROOTS: Record<string, string> = { notes: '.article', practice: '.practice', revise: '.revise' };
const FLOWS = '.flow'; // the containers whose children are the top level blocks

function barBottom(): number {
  const bar = document.querySelector('.topbar');
  return bar ? bar.getBoundingClientRect().bottom : 0;
}

function viewRoot(): HTMLElement | null {
  const want = document.querySelector<HTMLElement>(ROOTS[ui.get().view] || '.article');
  if (want && !want.closest('[hidden]')) return want;
  for (const sel of Object.values(ROOTS)) {
    const el = document.querySelector<HTMLElement>(sel);
    if (el && !el.closest('[hidden]')) return el;
  }
  return null;
}

function measurable(el: HTMLElement): DOMRect | null {
  const r = el.getBoundingClientRect();
  return r.width === 0 && r.height === 0 ? null : r;
}

// The block the reader is looking at. Among the top level blocks of the
// current view (".flow > *"): the first block that starts below the top bar
// when it starts in the upper part of the screen, otherwise the block that
// straddles the bar (restored by the share of it that was above the bar).
//
// With `at: 'line'` (changes of the side panel, the Slides switch and Focus,
// which rewrap cards between the bar and the reading line): the block on the
// reading line, 35 percent of the window height down (UI proposal f.12). Its
// top is kept when it starts below the bar; a block that also straddles the
// bar keeps the share of it above the line. In a gap between blocks, the next
// block's top is kept.
//
// The search runs in two steps so that it measures only what is on screen:
// first the ".flow" containers (in the notes these are the rendering units of
// lib/units.ts, whose own box is cheap to read even when the unit is skipped),
// then the blocks of the container at the bar and, when needed, the first
// block of the containers after it. Measuring the blocks of a unit far from
// the screen would make the browser lay that unit out.
export function captureAnchor(at: 'bar' | 'line' = 'bar'): ScrollAnchor | null {
  if (typeof document === 'undefined') return null;
  const root = viewRoot();
  if (!root) return null;
  const flows = root.querySelectorAll<HTMLElement>(FLOWS);
  const nf = flows.length;
  if (!nf) return null;
  const bar = barBottom();
  const vh = window.innerHeight;
  const line = Math.max(bar + 1, READING_LINE * vh);
  const y = at === 'line' ? line : bar;

  // Binary search for the last item whose top is at or above `y`. Tops
  // grow in document order; items without a box (display: none) are skipped.
  const lastAt = (items: ArrayLike<HTMLElement>): number => {
    let lo = 0;
    let hi = items.length - 1;
    let last = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      let j = mid;
      let r = measurable(items[j]);
      while (!r && j < hi) r = measurable(items[++j]);
      if (!r) {
        hi = mid - 1;
        continue;
      }
      if (r.top <= y) {
        last = j;
        lo = j + 1;
      } else {
        hi = mid - 1;
      }
    }
    return last;
  };

  const fi = lastAt(flows);
  let a: HTMLElement | null = null;
  let ar: DOMRect | null = null;
  let b: HTMLElement | null = null;
  let br: DOMRect | null = null;
  // the next block with a box, from child `k` of container `f` on
  const firstFrom = (f: number, k: number) => {
    for (; f < nf && !b; f++, k = 0) {
      const kids = flows[f].children as HTMLCollectionOf<HTMLElement>;
      for (; k < kids.length; k++) {
        const r = measurable(kids[k]);
        if (r) {
          b = kids[k];
          br = r;
          return;
        }
      }
    }
  };
  if (fi >= 0) {
    const kids = flows[fi].children as HTMLCollectionOf<HTMLElement>;
    const last = lastAt(kids);
    if (last >= 0) {
      const r = measurable(kids[last]);
      if (r && r.bottom > y) {
        a = kids[last];
        ar = r;
      }
    }
    firstFrom(fi, last + 1);
  } else {
    firstFrom(0, 0);
  }

  const bb = b as HTMLElement | null;
  const bbr = br as DOMRect | null;
  if (at === 'line') {
    // the block on the line; in a gap, the next one (if it is on screen)
    const els: HTMLElement[] = [];
    const rects: DOMRect[] = [];
    if (a && ar) {
      els.push(a);
      rects.push(ar);
    }
    if (bb && bbr) {
      els.push(bb);
      rects.push(bbr);
    }
    const pick = pickLineBlock(rects, bar, line, vh);
    if (!pick) return captureAnchor('bar');
    const r = rects[pick.i];
    if (pick.keep === 'top') return { el: els[pick.i], top: r.top };
    return { el: els[pick.i], top: r.top, frac: pick.frac, line };
  }
  if (bb && bbr && (!a || bbr.top - bar <= 0.35 * Math.max(0, vh - bar))) return { el: bb, top: bbr.top };
  if (a && ar) return { el: a, top: ar.top, frac: ar.height > 0 ? (bar - ar.top) / ar.height : 0 };
  return null;
}

/** Px the page must scroll down to put the captured element back at its viewport offset (null: gone or hidden). For lib/jump.ts. */
export function anchorAim(a: ScrollAnchor): () => number | null {
  return () => {
    if (!a.el.isConnected || a.el.closest('[hidden]')) return null;
    const r = measurable(a.el);
    if (!r) return null;
    return r.top - (a.frac != null ? (a.line ?? barBottom()) - a.frac * r.height : a.top);
  };
}

// Scrolls so that the captured element is back at the same viewport offset.
export function restoreAnchor(a: ScrollAnchor | null): void {
  if (!a) return;
  const dy = anchorAim(a)();
  if (dy === null) return; // view switched or hidden meanwhile: nothing to keep
  if (Math.abs(dy) < 0.5) return;
  window.scrollTo({ top: window.scrollY + dy, left: window.scrollX, behavior: 'instant' as ScrollBehavior });
}

/* ------------------------------------------------------------------ guard */

const GUARD_MS = 400;
const MODIFIER_KEYS = new Set(['Shift', 'Alt', 'Control', 'Meta', 'CapsLock', 'AltGraph']);

type Watched = Pick<Settings, 'fs' | 'focus' | 'revealAll' | 'slides'>;
const pick = (s: Settings): Watched => ({ fs: s.fs, focus: s.focus, revealAll: s.revealAll, slides: s.slides });

// Set while the guard is installed: keeps the reader's place across a layout
// change that is not a setting (the slides moving to or from a separate
// window, which changes the rail width).
let holdPlace: (() => void) | null = null;

/** Keeps the block on the reading line at its place across the layout change that follows (the side panel opening or closing). Call before the change. */
export function keepPlace(): void {
  holdPlace?.();
}

// Installs the guard once (called from App). Returns the cleanup.
export function installAnchorGuard(): () => void {
  if (typeof window === 'undefined') return () => {};
  let prev = pick(settings.get());
  let last: ScrollAnchor | null = null; // kept fresh while the reader scrolls
  let guard: { a: ScrollAnchor; until: number } | null = null;
  let ro: ResizeObserver | null = null;
  let stopTimer: number | undefined;
  let scrollTimer: number | undefined;

  const restore = () => {
    if (guard) restoreAnchor(guard.a);
  };

  const stop = () => {
    guard = null;
    ro?.disconnect();
    ro = null;
    window.clearTimeout(stopTimer);
    window.removeEventListener('wheel', onUserScroll);
    window.removeEventListener('touchmove', onUserScroll);
    window.removeEventListener('pointerdown', onUserScroll, true);
    window.removeEventListener('keydown', onUserKey, true);
    last = captureAnchor();
  };

  // The reader takes over (scrolls, clicks, presses a key that may jump):
  // stop holding the old place. A further change starts a fresh guard.
  function onUserScroll() {
    stop();
  }
  function onUserKey(e: KeyboardEvent) {
    if (!MODIFIER_KEYS.has(e.key)) stop();
  }

  const start = (a: ScrollAnchor | null) => {
    if (!a) return;
    // a jump still landing gives way: the guard keeps the reader's place now
    cancelLanding('guard');
    const fresh = !guard;
    guard = { a, until: performance.now() + GUARD_MS };
    // React commits the change in a microtask or at the end of the current
    // event; restoring there means no frame is painted at the wrong place.
    queueMicrotask(restore);
    requestAnimationFrame(() => {
      restore();
      requestAnimationFrame(restore);
    });
    // Transitions (sidebar, solution reveal) and late layout work (equation
    // fitting) keep moving things for a few frames.
    if (!ro && typeof ResizeObserver !== 'undefined') {
      const main = document.querySelector('.main');
      if (main) {
        ro = new ResizeObserver(() => {
          if (!guard) return;
          if (performance.now() > guard.until) stop();
          else restore();
        });
        ro.observe(main);
      }
    }
    window.clearTimeout(stopTimer);
    stopTimer = window.setTimeout(() => {
      restore();
      stop();
    }, GUARD_MS + 20);
    if (fresh) {
      window.addEventListener('wheel', onUserScroll, { passive: true });
      window.addEventListener('touchmove', onUserScroll, { passive: true });
      window.addEventListener('pointerdown', onUserScroll, true);
      window.addEventListener('keydown', onUserKey, true);
    }
  };

  // Store subscribers run synchronously inside settings.set(), before React
  // has re-rendered, so the capture still sees the old layout.
  const unsub = settings.subscribe(() => {
    const s = settings.get();
    const prev0 = prev;
    const fsChanged = s.fs !== prev.fs;
    // every line rewraps (the slides switch widens or narrows the rail)
    const reflow = fsChanged || s.focus !== prev.focus || s.slides !== prev.slides;
    const changed = reflow || s.revealAll !== prev.revealAll;
    prev = pick(s);
    if (!changed) return;
    // the side panel opens, closes or changes width (Slides, Focus): the block
    // on the reading line stays put, as for the panel's own changes
    const panelish = s.focus !== prev0.focus || s.slides !== prev0.slides;
    let a = guard ? guard.a : captureAnchor(panelish ? 'line' : 'bar'); // a second quick change keeps the first place
    // Solutions open or close at the bottom of question cards: the top of a
    // straddling card does not move, so keep its top rather than its share.
    if (a && !reflow && !guard) a = { el: a.el, top: a.top };
    if (fsChanged) document.documentElement.setAttribute('data-fs', String(s.fs));
    start(a);
  });

  const onScroll = () => {
    if (guard || scrollTimer !== undefined) return;
    scrollTimer = window.setTimeout(() => {
      scrollTimer = undefined;
      if (!guard) last = captureAnchor();
    }, 120);
  };
  const onResize = () => {
    const a = guard ? guard.a : last;
    if (a) start(a);
  };

  holdPlace = () => start(guard ? guard.a : captureAnchor('line'));

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  const first = requestAnimationFrame(() => {
    last = captureAnchor();
  });

  return () => {
    holdPlace = null;
    cancelAnimationFrame(first);
    unsub();
    stop();
    window.clearTimeout(scrollTimer);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
  };
}

// Text size: applies the size to the page. Keeping the place across the change
// is the guard's job (installAnchorGuard), which also sets the attribute
// before it restores, so the two never disagree.
export function useTextSizeAnchor(fs: number): void {
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-fs', String(fs));
  }, [fs]);
}
