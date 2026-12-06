// Every programmatic jump lands here: land(aim, opts) scrolls so the target
// sits at its place and keeps it there until the layout around it has
// settled (rules and timings in lib/jumpSettle.ts). Used by goTo (contents
// and sidebar links, search, figure and question links, In context, pins,
// slide links, j and k), the Back chip, per-lecture resume, Continue reading,
// the restore on load, the hash on load and later hash changes, and the
// Practice question links.
//
// Two things keep the target still:
//   1. Before measuring, the rendering units (lib/units.ts) just above the
//      target, and the target's own unit, are drawn for real
//      (class "cv-live": content-visibility: visible, styles/perf.css), so
//      the jump is measured with their real heights rather than estimates,
//      and the browser has nothing above the target left to draw when it
//      arrives. The class comes off when the landing ends; the units keep
//      their real height (contain-intrinsic-size: auto remembers it).
//   2. After the jump the target is put back at its place on every frame and
//      on every size change of the notes (a ResizeObserver callback runs
//      after layout and before paint, so a correction there is never seen),
//      until it has stayed in place for a while.
//
// The reader's own wheel, touch, scrolling key or pointer input (the
// scrollbar included) ends the landing at once, and so does a new jump, a
// layout change kept by the anchor guard, or a change of view. While a landing settles,
// isLanding() is true: the slide tracker, the scrollspy (crumb, hash, active
// row) and the saved reading position wait, and onLanded() tells them when
// to look again, so none of them commits a place the page is moving away
// from.

import { UNIT_CLASS } from './units';
import { correctionFor, createSettle } from './jumpSettle';
import type { Settle, SettleConfig } from './jumpSettle';

/** Px the page must scroll down so the target sits at its place; null when the target is gone (or hidden). */
export type Aim = () => number | null;

/** Why a landing ended: settled in place, or timed out (both: the place is final), the reader took over, a new jump replaced it, the anchor guard took over (a layout change), or the view changed. */
export type LandEnd = 'settled' | 'user' | 'replaced' | 'guard' | 'view';

export interface LandOpts {
  el?: Element | null; // the target element: its unit and the units above it are drawn before measuring
  holdMs?: number; // keep correcting quietly until this long after the jump (the restore on load)
  settle?: Partial<SettleConfig>;
}

const LIVE = 'cv-live';
// Keys that scroll the page (or move focus, which may scroll): the reader
// takes over. Other keys (Option D, the Aa shortcuts) do not end a landing;
// a key that jumps starts a new one, and a layout change hands over to the
// anchor guard (lib/anchor.ts).
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar', 'Tab']);
// Above the target, the units drawn before measuring cover at least this many
// viewports (the browser draws the units within half a viewport of the screen,
// and the target may sit up to the reading line), at most MAX_LIVE units.
const COVER_VH = 1.25;
const MAX_LIVE = 16;

interface Landing {
  aim: Aim;
  el: Element | null;
  settle: Settle;
  live: HTMLElement[];
  raf: number;
  ro: ResizeObserver | null;
  settledSent: boolean;
}

let cur: Landing | null = null;
const listeners = new Set<(why: LandEnd) => void>();
let once: ((why: LandEnd) => void)[] = [];

/** True from a jump until its target has settled in place (or the landing ended otherwise). */
export function isLanding(): boolean {
  return !!cur && !cur.settledSent;
}

/** The target element of the landing that is still settling, else null. */
export function landingTarget(): Element | null {
  return cur && !cur.settledSent ? cur.el : null;
}

/** Calls `fn` whenever a landing has settled or ended. Returns the unsubscribe. */
export function onLanded(fn: (why: LandEnd) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Runs `fn` once, after the current landing has settled (at once when none is settling), after the onLanded listeners. Dropped when a new jump replaces the landing. */
export function whenLanded(fn: () => void): void {
  if (!isLanding()) {
    fn();
    return;
  }
  once.push((why) => {
    if (why !== 'replaced') fn();
  });
}

function notify(why: LandEnd) {
  listeners.forEach((fn) => {
    try {
      fn(why);
    } catch {
      /* one listener failing must not stop the others */
    }
  });
  const run = once;
  once = [];
  run.forEach((fn) => fn(why));
}

function maxScroll(): number {
  const se = document.scrollingElement || document.documentElement;
  return se.scrollHeight - window.innerHeight;
}

function scrollToY(y: number) {
  window.scrollTo({ top: y, left: window.scrollX, behavior: 'instant' as ScrollBehavior });
}

// One correction; true when the scroll position changed.
function correct(l: Landing): boolean {
  let d: number | null;
  try {
    d = l.aim();
  } catch {
    d = null;
  }
  const y = window.scrollY;
  const want = correctionFor(d, y, maxScroll());
  if (want === null) return false;
  scrollToY(want);
  return Math.abs(window.scrollY - y) >= 0.5;
}

// The target's unit and the units before it, until they cover COVER_VH
// viewports with their real heights. Each one is drawn as it is added, so its
// height is the real one.
function drawAround(el: Element | null | undefined): HTMLElement[] {
  if (!el || !el.isConnected) return [];
  const unit = el.closest(`.${UNIT_CLASS}`) as HTMLElement | null;
  if (!unit) return [];
  const live: HTMLElement[] = [];
  const add = (u: HTMLElement) => {
    if (!u.classList.contains(LIVE)) {
      u.classList.add(LIVE);
      live.push(u);
    }
  };
  add(unit);
  const want = COVER_VH * window.innerHeight;
  // the part of the target's own unit above the target counts too
  let sum = Math.max(0, el.getBoundingClientRect().top - unit.getBoundingClientRect().top);
  let u = prevUnit(unit);
  let n = 0;
  while (u && sum < want && n < MAX_LIVE) {
    add(u);
    sum += u.getBoundingClientRect().height;
    u = prevUnit(u);
    n++;
  }
  return live;
}

// The unit before `u` in the same view: its previous sibling unit, else the
// last unit of the previous sibling of its parent (chapter groups).
function prevUnit(u: HTMLElement): HTMLElement | null {
  let s = u.previousElementSibling;
  while (s && !s.classList.contains(UNIT_CLASS)) {
    const inner = s.querySelectorAll<HTMLElement>(`.${UNIT_CLASS}`);
    if (inner.length) return inner[inner.length - 1];
    s = s.previousElementSibling;
  }
  if (s) return s as HTMLElement;
  // first unit of its container: continue before the container
  let p = u.parentElement;
  while (p && !p.matches('.article, .practice, .revise, body')) {
    let q = p.previousElementSibling;
    while (q) {
      if (q.classList.contains(UNIT_CLASS)) return q as HTMLElement;
      const inner = q.querySelectorAll<HTMLElement>(`.${UNIT_CLASS}`);
      if (inner.length) return inner[inner.length - 1];
      q = q.previousElementSibling;
    }
    p = p.parentElement;
  }
  return null;
}

function onUserInput() {
  end('user');
}
function onUserKey(e: KeyboardEvent) {
  if (SCROLL_KEYS.has(e.key)) end('user');
}

const PASSIVE: AddEventListenerOptions = { passive: true, capture: true };

function listen(on: boolean) {
  if (on) {
    window.addEventListener('wheel', onUserInput, PASSIVE);
    window.addEventListener('touchstart', onUserInput, PASSIVE);
    window.addEventListener('touchmove', onUserInput, PASSIVE);
    window.addEventListener('pointerdown', onUserInput, true);
    window.addEventListener('keydown', onUserKey, true);
  } else {
    window.removeEventListener('wheel', onUserInput, PASSIVE);
    window.removeEventListener('touchstart', onUserInput, PASSIVE);
    window.removeEventListener('touchmove', onUserInput, PASSIVE);
    window.removeEventListener('pointerdown', onUserInput, true);
    window.removeEventListener('keydown', onUserKey, true);
  }
}

function end(why: LandEnd) {
  const l = cur;
  if (!l) return;
  cur = null;
  cancelAnimationFrame(l.raf);
  l.ro?.disconnect();
  listen(false);
  l.live.forEach((u) => u.classList.remove(LIVE));
  // listeners hear about a landing once: when it settled, or when it ended before
  if (!l.settledSent) notify(why);
}

/** Ends the current landing (a new layout change takes over, the view changed). */
export function cancelLanding(why: LandEnd = 'replaced'): void {
  end(why);
}

/**
 * Scrolls so the target is at its place now, and keeps it there while the
 * layout around it settles. `aim()` says how far the page must scroll down
 * (it is asked again on every frame, so it measures afresh).
 */
export function land(aim: Aim, opts: LandOpts = {}): void {
  end('replaced');
  if (typeof window === 'undefined') return;
  const live = drawAround(opts.el);
  const start = performance.now();
  const l: Landing = {
    aim,
    el: opts.el || null,
    settle: createSettle(start, { ...opts.settle, holdMs: opts.holdMs ?? opts.settle?.holdMs ?? 0 }),
    live,
    raf: 0,
    ro: null,
    settledSent: false,
  };
  cur = l;
  correct(l);

  const after = (moved: boolean, frame: boolean) => {
    if (cur !== l) return;
    const phase = l.settle.tick(performance.now(), moved, frame);
    if (phase !== 'settling' && !l.settledSent) {
      l.settledSent = true;
      notify('settled');
    }
    if (phase === 'done') end('settled');
  };
  const frame = () => {
    if (cur !== l) return;
    if (opts.el && (!opts.el.isConnected || opts.el.closest('[hidden]'))) {
      end('view');
      return;
    }
    after(correct(l), true);
    if (cur === l) l.raf = requestAnimationFrame(frame);
  };
  l.raf = requestAnimationFrame(frame);

  if (typeof ResizeObserver !== 'undefined') {
    const roots = Array.from(document.querySelectorAll('.article, .practice, .revise')).filter(
      (r) => !r.closest('[hidden]'),
    );
    if (roots.length) {
      l.ro = new ResizeObserver(() => {
        if (cur === l) after(correct(l), false);
      });
      roots.forEach((r) => l.ro!.observe(r));
    }
  }
  listen(true);
}

/* ---------------------------------------------------------------- aims */

/** The element's scroll-margin-top in px (where scrollIntoView with block start puts its top). */
export function marginTop(el: Element): number {
  try {
    return parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  } catch {
    return 0;
  }
}

function shown(el: Element): DOMRect | null {
  if (!el.isConnected || el.closest('[hidden]')) return null;
  const r = el.getBoundingClientRect();
  return r.width === 0 && r.height === 0 ? null : r;
}

/** Keeps the element's top at `top` px from the top of the viewport (a function: measured afresh each time). */
export function aimAt(el: Element, top: number | (() => number)): Aim {
  return () => {
    const r = shown(el);
    if (!r) return null;
    return r.top - (typeof top === 'function' ? top() : top);
  };
}

/** Keeps the element where scrollIntoView({ block: 'start' }) puts it: its top at its scroll margin. */
export function aimStart(el: Element): Aim {
  const m = marginTop(el);
  return aimAt(el, m);
}

/** Keeps a text range (a search hit) at `top` px from the top of the viewport. */
export function aimRange(range: Range, top: number): Aim {
  return () => {
    const node = range.startContainer;
    if (!node.isConnected) return null;
    const r = range.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    return r.top - top;
  };
}

/** Scrolls the element to the start of the viewport (its scroll margin) and holds it there. */
export function landAtStart(el: Element, opts: LandOpts = {}): void {
  land(aimStart(el), { ...opts, el });
}
