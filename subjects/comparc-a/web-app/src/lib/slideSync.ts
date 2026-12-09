// The lecture slide that follows the reader (proposal sections 1.4 to 1.6,
// 2.1 and 2.2): the tracker that maps the reading line to a run of blocks,
// the Slides switch, and the hooks for the separate window (package S4).
//
// The slide state and the actions that change it live in lib/slides.ts (S2):
// slideState, commitReading, stepSlide, showSlide, followReading. They are
// re-exported here so the shell imports one module; goToSlideInNotes is
// wrapped (it closes the large view and marks the jump). The rail
// (SlideRail.tsx), the large view (SlidePeek.tsx) and the separate window
// read slideState and change it only through these actions.
//
// Following, held, notes only (rules in lib/slides.ts):
//   follow  the slide for the passage on the reading line (default);
//   held    the reader stepped ([ or ]), clicked the scrubber or stepped in
//           the large view: the chosen slide stays until "Follow reading" (.)
//           or until the reading position reaches it;
//   none    the committed passage is marked as not on the slides: the
//           nearest earlier slide of its own lecture shows, dimmed, and the
//           rail says so (never a slide of another lecture after a jump).
//
// The tracker reads no layout in the scroll handler: run offsets (document y
// of the first block's top and the last block's bottom) are measured once and
// again whenever the notes change size, and a scroll frame is one binary
// search. A slide is committed only once the scroll has slowed, the candidate
// has held for a moment, or the page has come to rest, so a fast flick over
// ten sections changes the slide once, at the end.

import { useEffect } from 'react';
import {
  DECK,
  HAS_SLIDES,
  SECTION_SLIDES,
  SLIDES,
  SLIDE_KEYS,
  SLIDE_RUNS,
  commitReading,
  followReading,
  goToSlideInNotes as goToSlideInNotesModel,
  showSlide,
  slideState,
  stepSlide,
} from './slides';
import type { SlideState } from './slides';
import { FIRST_LECTURE, LECTURES, sourceOfKey } from './content';
import { STORE_PREFIX, createStore, readJSON, settings, toast, ui, useStore, writeJSON } from './store';
import { panelSay } from './panelHint';
import { sharedLoad, sharedSave } from './coursePrefs';
import { SPY_LINE } from './scrollspy';
import { captureAnchor, keepPlace } from './anchor';
import { motionOK, motionTimeout } from './motion';
import { altKey } from './keys';
import { pinCount, pins } from './pins';
import { onUnitsNear, unitOf } from './units';
import { isLanding, onLanded } from './jump';
import { noteJump, sectionPin } from './sectionPins';

export { HAS_SLIDES, followReading, showSlide, slideState, stepSlide };
export type { SlideState };

/** Every slide key in deck order, the lectures in the order of the project config. */
export const SLIDE_ORDER: string[] = SLIDE_KEYS;

/** The tracker's own view, for the scrubber: the section of the committed run, and the primary slide at the reading line (moves on every frame, even while the slide waits for the scroll to settle; '' in a notes only passage). */
export interface SlideTrack {
  sec: string;
  readTick: string;
}
export const slideTrack = createStore<SlideTrack>({ sec: '', readTick: '' });

const SEC_SETS: Record<string, Set<string>> = {};
/** Slides mapped in a section, for the taller scrubber ticks. */
export function sectionSlides(secId: string): Set<string> | undefined {
  if (!secId || !SECTION_SLIDES[secId]) return undefined;
  return SEC_SETS[secId] || (SEC_SETS[secId] = new Set(SECTION_SLIDES[secId]));
}

/** The first lecture of the project config: the fallback wherever no slide is known. */
export const FIRST_SLIDE_LECTURE: string = FIRST_LECTURE;

/** The lecture (deck) of a slide: from the catalogue, else the key's own prefix when it names a configured lecture, else the first lecture of the project. */
export function slideLecture(key: string): string {
  const info = SLIDES[key];
  if (info) return info.lec;
  const pre = (key.split('-')[0] || '').toUpperCase();
  if (pre && LECTURES.some((l) => l.id === pre)) return pre;
  return FIRST_LECTURE;
}

/** Short label of a lecture beside the counter ("L7"): the configured id. */
export function lectureShort(lec: string): string {
  return LECTURES.find((l) => l.id === lec)?.id || lec;
}

/** Long label of a lecture for screen readers and titles ("Lecture 7"): the configured label; a source document's own label ("Module 3 notes"). */
export function lectureLabel(lec: string): string {
  return LECTURES.find((l) => l.id === lec)?.label || sourceOfKey(`${lec}-1`)?.label || lec;
}

/** True for a page of a source document (instructor notes): the large view shows it, the side panel never does. */
export function isSourcePage(key: string): boolean {
  return !!sourceOfKey(key);
}

/** Aspect (width / height) of a slide's image; 4 / 3 when unknown. */
export function slideAspect(key: string): number {
  const ar = SLIDES[key]?.ar;
  return ar && Number.isFinite(ar) && ar > 0 ? ar : 4 / 3;
}

export function slideNumber(key: string): number {
  const info = SLIDES[key];
  if (info) return info.n;
  const n = parseInt(key.split('-')[1] || '', 10);
  return Number.isFinite(n) ? n : 0;
}

export function deckOf(key: string): string[] {
  return DECK[slideLecture(key)] || [];
}

/* -------------------------------------------------------- instant change
   A change is a short cross fade, except on the first slide after load or
   after the slides are switched on or brought back, which shows at once. The
   image layer asks consumeInstant(key) when it draws a new key. */

let instantKey: string | null = null;
let instantNext = true;

/** True (once) when the slide `key` must appear without the fade. */
export function consumeInstant(key: string): boolean {
  if (instantKey === key) {
    instantKey = null;
    return true;
  }
  return false;
}

/* ---------------------------------------------------------------- commits */

let committed = -1; // index into SLIDE_RUNS
let cand = -1;

function commitRun(idx: number) {
  const run = SLIDE_RUNS[idx];
  if (!run) return;
  committed = idx;
  const before = slideState.get().key;
  commitReading(run.set, run.back, run.keep);
  // React draws the new key after this returns (store updates render in a
  // microtask), so the flag is in place when the image layer asks
  const after = slideState.get().key;
  if (after && after !== before && (instantNext || !before)) instantKey = after;
  instantNext = false;
  if (slideTrack.get().sec !== run.secId) slideTrack.set({ sec: run.secId });
}

/** Goes to a place in the notes where the slide is explained (the large view's "Explained in the notes"): closes the large view, scrolls so the passage sits on the reading line, shows the slide there, following. */
export function goToSlideInNotes(key: string, place = 0): boolean {
  if (ui.get().slidePeek) ui.set({ slidePeek: null });
  markJump();
  return goToSlideInNotesModel(key, place);
}

/* ------------------------------------------- slide in Practice and Revise
   UX round 1, finding 7: the slide follows the reading only in Notes, so in
   Practice and Revise it is folded away by default (the side panel stays
   for pinned diagrams, or closes). The Slides control shows it again for
   this visit; the Slides setting itself is not touched, so Notes comes back
   with the panel exactly as the reader left it. lib/panel.ts reads this. */

export const studySlide = createStore<{ show: boolean }>({ show: false });

/** The view is Practice or Revise. */
export function inStudyView(): boolean {
  return ui.get().view !== 'notes';
}

/** The slide card would be in the side panel, but is folded away in Practice or Revise. */
export function slideFoldedHere(): boolean {
  return HAS_SLIDES && settings.get().slides && !slideState.get().out && inStudyView() && !studySlide.get().show;
}

/** The Slides control reads as on: the slide is shown here (or in the separate window). */
export function useSlidesShown(): boolean {
  const on = useStore(settings, (s) => s.slides);
  const study = useStore(ui, (s) => s.view !== 'notes');
  const show = useStore(studySlide, (s) => s.show);
  const out = useStore(slideState, (s) => s.out);
  return on && (!study || show || out);
}

/** Shows or folds the slide in Practice or Revise (keeps the place in the list). */
export function setStudySlide(show: boolean): void {
  if (studySlide.get().show === show) return;
  if (HAS_SLIDES && settings.get().slides && !slideState.get().out && pinCount() === 0) keepPlace();
  if (show) instantNext = true;
  studySlide.set({ show });
}

// Pinned diagrams in Practice and Revise (UX round 3, item F): the reader may
// fold them away for the visit (the panel closes when nothing else is in it;
// a small "Pinned diagrams" button brings them back). The pins themselves
// stay, and Notes shows them where they were.
export const studyPins = createStore<{ folded: boolean }>({ folded: false });

/** Pinned diagrams are folded away in Practice or Revise. */
export function pinsFoldedHere(): boolean {
  return inStudyView() && studyPins.get().folded && pinCount() > 0;
}

/** Folds or brings back the pinned diagrams in Practice or Revise (keeps the place in the list). */
export function setStudyPins(folded: boolean): void {
  if (studyPins.get().folded === folded) return;
  keepPlace();
  studyPins.set({ folded });
}

// back in Notes: the next Practice or Revise visit starts folded again; the
// first fold of a visit says once how to bring the slide back
// The entry hint shows once per browser (UX round 4, item C): saved under
// the page's storage prefix. The folded pane keeps its labelled Show slide.
const FOLD_HINT_KEY = `${STORE_PREFIX}:hint-study-slide`;
// course-wide (UX round 5): once for the whole course, migrated from this key
let foldToastShown =
  readJSON(FOLD_HINT_KEY) === true || sharedLoad('hints', readJSON(FOLD_HINT_KEY) === true ? { studySlide: true } : {}, ['studySlide']).studySlide === true;
let studyToastShown = false;
let lastViewForFold = ui.get().view;
ui.subscribe(() => {
  const v = ui.get().view;
  if (v === lastViewForFold) return;
  const from = lastViewForFold;
  lastViewForFold = v;
  if (v === 'notes') {
    if (studySlide.get().show) studySlide.set({ show: false });
    if (studyPins.get().folded) studyPins.set({ folded: false });
    return;
  }
  if (from === 'notes' && !foldToastShown && slideFoldedHere()) {
    foldToastShown = true;
    writeJSON(FOLD_HINT_KEY, true);
    sharedSave('hints', { studySlide: true }, ['studySlide']);
    toast(`The slide follows your reading in Notes. ${altKey('L')} shows it here`, 4000);
  }
});

/* --------------------------------------------------------- slides switch */

/** The Slides control, Option L (or l) and the Aa panel switch. The first use toast names the Option forms (single keys may belong to Vimium). */
export function toggleSlides(): void {
  const s = settings.get();
  // Practice or Revise: the control shows or folds the slide for this visit
  if (HAS_SLIDES && inStudyView() && !slideState.get().out) {
    if (s.slides) {
      const show = !studySlide.get().show;
      setStudySlide(show);
      // the control's own pressed state says it from then on (round 3, G)
      // (the slide appears or folds in view; no status message, 4.6)
      studyToastShown = true;
      return;
    }
    setStudySlide(true);
  }
  const next = !s.slides;
  if (next) instantNext = true;
  if (next && !s.slidesHint) {
    settings.set({ slides: true, slidesHint: true });
    // the first run hint lives in the side panel, under the slide (finesse SP2)
    panelSay(`The slide follows your reading. ${altKey(']')} holds the next one, ${altKey('O')} opens it large`, 5000);
    return;
  }
  settings.set({ slides: next }); // the panel opening or closing says it (4.6)
}

/** Opens the large view (Option O or o, a click on the slide, a slide link, a slide search result). */
export function openSlidePeek(key?: string): void {
  const st = slideState.get();
  const k = key || st.key || st.readKey || SLIDE_ORDER[0];
  if (!k || !SLIDES[k]) return;
  // Esc returns focus to the slide card when the view was opened from the keyboard
  if (!key) {
    const a = document.activeElement;
    if (!a || a === document.body || a === document.documentElement || (a as HTMLElement).id === 'main') {
      document.querySelector<HTMLElement>('.sl-stage')?.focus({ preventScroll: true });
    }
  }
  ui.set({ slidePeek: k });
}

/* ------------------------------------------------------- separate window
   Package S4 owns the window (lib/slideLink.ts). It registers its open and
   close functions here; until it does, the control explains that the window
   is not part of this build. open() returns false when the browser blocked
   the window (S4 shows its own toast then); on true the rail collapses to one
   line. S4 sets slideState.out (directly or through setSlidesOut) when the
   window closes by itself or stops answering. Whoever changes `out`, the
   reader's place is kept and the rail width change is animated here. */

export interface DeckWindowImpl {
  open(): boolean;
  close(): void;
}

let deckImpl: DeckWindowImpl | null = null;

export function registerDeckWindow(impl: DeckWindowImpl | null): void {
  deckImpl = impl;
}

/** Marks the slides as shown (true) or not shown (false) in the separate window. */
export function setSlidesOut(out: boolean): void {
  if (slideState.get().out === out) return;
  slideState.set({ out });
}

/** "Open in separate window" ([] button, Option Shift L or Shift+L). */
export function openSlidesWindow(): void {
  if (!deckImpl) {
    toast('This copy has no separate slides window');
    return;
  }
  if (deckImpl.open()) setSlidesOut(true);
}

/** "Bring back": closes the separate window and shows the slides in the rail again. */
export function bringSlidesBack(): void {
  deckImpl?.close();
  setSlidesOut(false);
  if (!settings.get().slides) {
    instantNext = true;
    settings.set({ slides: true });
  }
}

/** Option Shift L (or Shift+L): move the slides to a separate window, or bring them back. */
export function toggleSlidesWindow(): void {
  if (slideState.get().out) bringSlidesBack();
  else openSlidesWindow();
}

// `out` changes from anywhere (the rail, S4): keep the reader's place across
// the rail width change. Store subscribers run inside set(), before React
// draws the new layout, so the guard still sees the old one.
let lastOut = slideState.get().out;
slideState.subscribe(() => {
  const out = slideState.get().out;
  if (out === lastOut) return;
  lastOut = out;
  if (!out) instantNext = true;
  if (settings.get().slides) keepPlace();
});

/* ---------------------------------------------------------------- tracker */

// Reading line: the scrollspy's, as a share of the viewport height.
const BAND = 24; // px a neighbouring run must be entered by before it wins
const FAST = 2400; // px per second: above this nothing is committed
const DWELL = 180; // ms a candidate must hold before it is committed
const IDLE = 120; // ms without scrolling that counts as rest
const SPEED_WINDOW = 100; // ms of samples for the speed
const JUMP_MS = 600; // ms after a programmatic jump during which the landing commits at once

let jumpUntil = 0;
let poke: (() => void) | null = null;

/** Call right before a programmatic jump (contents, search, Back, j and k): the landing commits at once (the slide, and the section pin of lib/sectionPins.ts). */
export function markJump(): void {
  jumpUntil = performance.now() + JUMP_MS;
  poke?.();
  noteJump();
}

function dialogOpen(): boolean {
  return !!document.querySelector('dialog[open]');
}

function measurable(el: HTMLElement | null): DOMRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width === 0 && r.height === 0 ? null : r;
}

/** The tracker of section 2 of the proposal and the switch motion; mounted once in App. */
export function useSlideSync(): void {
  useEffect(() => installSlideTracker(), []);
  useEffect(() => installSlidesMotion(), []);
}

/** Installs the tracker (listeners, observers). Returns the uninstall function. */
export function installSlideTracker(): () => void {
  if (!SLIDE_RUNS.length) return () => {};

  // measured runs: original index, document top and bottom
  let ix: number[] = [];
  let tops: number[] = [];
  let bottoms: number[] = [];
  let dirty = true;
  let ticking = false;
  let candSince = 0;
  let dwellTimer: number | undefined;
  let idleTimer: number | undefined;
  let samples: { t: number; y: number }[] = [];
  let lastWasActive = false;

  const enabled = () => settings.get().slides || slideState.get().out;
  const active = () => enabled() && ui.get().view === 'notes' && !dialogOpen();

  // A block in a rendering unit far from the screen (lib/units.ts) is not
  // measured, since that would lay the unit out: its unit's box stands in
  // (the unit's top for a run's first block, its bottom for the last). The
  // units on and next to the screen (three quarters of a viewport around it)
  // are measured exactly, so the runs at the reading line always are; the
  // runs are measured again whenever units come near the screen.
  const measure = () => {
    dirty = false;
    ix = [];
    tops = [];
    bottoms = [];
    const sy = window.scrollY;
    const vh = window.innerHeight;
    let prevTop = -Infinity;
    const unitBox = new Map<Element, DOMRect | null>();
    const rectOf = (id: string): DOMRect | null => {
      const el = document.getElementById(id);
      const u = unitOf(el);
      if (!u) return measurable(el);
      let r = unitBox.get(u);
      if (r === undefined) {
        r = measurable(u);
        unitBox.set(u, r);
      }
      if (!r) return null;
      return r.bottom > -0.75 * vh && r.top < 1.75 * vh ? measurable(el) : r;
    };
    SLIDE_RUNS.forEach((run, i) => {
      const a = rectOf(run.first);
      if (!a) return;
      const b = run.last === run.first ? a : rectOf(run.last) || a;
      const top = a.top + sy;
      const bottom = Math.max(top, b.bottom + sy);
      if (top < prevTop) return; // out of order (should not happen): skip
      prevTop = top;
      ix.push(i);
      tops.push(top);
      bottoms.push(bottom);
    });
  };

  // the run at document y: the one whose extent contains y; in a gap, the
  // one that starts below; above the first, the first
  function runAt(y: number): number {
    const n = tops.length;
    if (!n) return -1;
    let lo = 0;
    let hi = n - 1;
    let last = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (tops[mid] <= y) {
        last = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    if (last === -1) return ix[0];
    if (y > bottoms[last] && last + 1 < n) return ix[last + 1];
    return ix[last];
  }

  const posOf = (runIdx: number) => ix.indexOf(runIdx);

  // how far the line is inside run `c`, coming from the committed run
  const depth = (c: number, line: number) => {
    const p = posOf(c);
    if (p === -1) return Infinity;
    const pc = posOf(committed);
    return pc !== -1 && p < pc ? bottoms[p] - line : line - tops[p];
  };

  // the reading tick moves with the line, at once
  const setRead = (c: number) => {
    const run = SLIDE_RUNS[c];
    const rk = run ? run.set[0] || '' : '';
    if (slideTrack.get().readTick !== rk) slideTrack.set({ readTick: rk });
  };

  // one evaluation; `rest` is true when the page has come to rest
  const evaluate = (rest: boolean) => {
    window.clearTimeout(dwellTimer);
    dwellTimer = undefined;
    if (!active()) {
      lastWasActive = false;
      return;
    }
    // a jump still landing (lib/jump.ts): nothing is committed until its
    // target has settled, so no slide of a place the page is moving past
    // shows (onLanded below evaluates again at once)
    if (isLanding()) return;
    if (dirty) measure();
    if (!ix.length) return;
    const now = performance.now();
    const y = window.scrollY;
    const line = y + window.innerHeight * SPY_LINE;
    if (!rest) {
      samples.push({ t: now, y });
      while (samples.length > 1 && now - samples[0].t > SPEED_WINDOW) samples.shift();
    }
    const c = runAt(line);
    if (c !== cand) {
      cand = c;
      candSince = now;
      setRead(c);
    }
    // coming back to the notes, after a jump, after the slides were switched on
    const fresh = !lastWasActive || committed === -1;
    lastWasActive = true;
    if (fresh || now < jumpUntil) {
      if (c !== committed) commitRun(c);
      return;
    }
    if (c === committed) return;
    if (committed >= 0 && Math.abs(posOf(c) - posOf(committed)) === 1 && depth(c, line) < BAND) return;
    if (rest) {
      commitRun(c);
      return;
    }
    const s0 = samples[0];
    const speed = s0 && now > s0.t ? (Math.abs(y - s0.y) / (now - s0.t)) * 1000 : 0;
    if (speed > FAST) return; // wait for the scroll to slow (the idle timer commits)
    const wait = DWELL - (now - candSince);
    if (wait <= 0) commitRun(c);
    else dwellTimer = window.setTimeout(() => evaluate(false), wait + 4);
  };

  const frame = () => {
    ticking = false;
    evaluate(false);
  };
  const schedule = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  };
  poke = schedule;

  let lastScroll = 0;
  const onScroll = () => {
    lastScroll = performance.now();
    schedule();
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      samples = [];
      evaluate(true);
    }, IDLE);
  };
  const relayout = () => {
    dirty = true;
    // a layout change while the page is still is not reader motion: commit
    // the new place at once (during a scroll the normal rules apply)
    const now = performance.now();
    if (now - lastScroll > IDLE) jumpUntil = Math.max(jumpUntil, now + 200);
    schedule();
  };

  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    let lastH = -1;
    let lastW = -1;
    ro = new ResizeObserver(() => {
      const art = document.querySelector('.article');
      if (!art) return;
      const r = art.getBoundingClientRect();
      const h = Math.round(r.height);
      const w = Math.round(r.width);
      if (h === lastH && w === lastW) return;
      lastH = h;
      lastW = w;
      relayout();
    });
    const art = document.querySelector('.article');
    if (art) ro.observe(art);
  }

  let prevSettings = settings.get();
  const unsubSettings = settings.subscribe(() => {
    const s = settings.get();
    if (s.slides !== prevSettings.slides && s.slides) lastWasActive = false;
    if (s.slides !== prevSettings.slides || s.focus !== prevSettings.focus || s.fs !== prevSettings.fs || s.revealAll !== prevSettings.revealAll) {
      relayout();
    }
    prevSettings = s;
  });
  let prevView = ui.get().view;
  let prevPeek = ui.get().slidePeek;
  const unsubUi = ui.subscribe(() => {
    const u = ui.get();
    if (u.view !== prevView) {
      prevView = u.view;
      lastWasActive = false;
      relayout();
    }
    if (u.slidePeek !== prevPeek) {
      prevPeek = u.slidePeek;
      if (!u.slidePeek) schedule(); // following resumes once the large view has closed
    }
  });
  // units that come near the screen are measured exactly from now on
  const unsubUnits = onUnitsNear(() => {
    dirty = true;
    schedule();
  });
  // A jump has settled: the landing place commits at once (measured afresh).
  // When the reader took over instead, the usual rules apply.
  const unsubLanded = onLanded((why) => {
    if (why === 'replaced') return;
    dirty = true;
    if (why === 'settled') jumpUntil = Math.max(jumpUntil, performance.now() + 200);
    evaluate(false);
  });
  let prevOut = slideState.get().out;
  const unsubSlides = slideState.subscribe(() => {
    const out = slideState.get().out;
    if (out === prevOut) return;
    prevOut = out;
    lastWasActive = false;
    relayout();
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', relayout, { passive: true });
  try {
    document.fonts?.ready.then(relayout);
  } catch {
    /* no font loading API */
  }
  // the restore on load has run (useScrollSpy is mounted before this hook)
  requestAnimationFrame(() => requestAnimationFrame(() => evaluate(false)));

  return () => {
    poke = null;
    window.clearTimeout(dwellTimer);
    window.clearTimeout(idleTimer);
    ro?.disconnect();
    unsubSettings();
    unsubUi();
    unsubSlides();
    unsubUnits();
    unsubLanded();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', relayout);
  };
}

/* ------------------------------------------------------- switch motion
   Switching the slides on or off (or moving them to the separate window)
   widens or narrows the rail. Like the focus mode column slide in
   lib/motion.ts: the reading column's left edge is read before and after the
   change and the main column slides from the old place to the new one over
   --dur-3, transform only. The rail's own width animates with it while
   html[data-sl-anim] is set. Reduced motion: instant (the debug mode forces
   it on, like every other motion). */

let flipAnim: Animation | null = null;
let animTimer: number | undefined;

function columnProbe(): HTMLElement | null {
  const a = captureAnchor();
  if (a) return a.el;
  return document.querySelector<HTMLElement>('.main .flow');
}

// the side panel is open: the slide card or at least one pinned diagram is in it
function railOn(): boolean {
  return document.querySelector('.app')?.classList.contains('has-side') ?? false;
}

// The block on the reading line when the side panel opens or closes: the
// text rewraps sideways, so the block is tinted for a moment to keep it easy
// to find (UX round 1, finding 10). Only a class: nothing moves, so the
// reading line rule (at most 2px) is untouched. Reduced motion: no fade.
let markTimer: number | undefined;
let marked: HTMLElement | null = null;
function markReadingBlock() {
  if (ui.get().view !== 'notes') return;
  const el = captureAnchor('line')?.el;
  if (!el) return;
  window.clearTimeout(markTimer);
  marked?.classList.remove('reflow-mark');
  void el.offsetWidth; // restart the fade on a quick second switch
  el.classList.add('reflow-mark');
  marked = el;
  markTimer = window.setTimeout(() => {
    el.classList.remove('reflow-mark');
    if (marked === el) marked = null;
  }, 1600);
}

function slideRail(on: boolean) {
  markReadingBlock();
  if (!motionOK()) return;
  const app = document.querySelector('.app');
  const main = document.querySelector<HTMLElement>('.main');
  const probe = columnProbe();
  if (!app || !main || !probe) return;
  const before = probe.getBoundingClientRect().left;
  const root = document.documentElement;
  root.setAttribute('data-sl-anim', '');
  window.clearTimeout(animTimer);
  animTimer = motionTimeout(() => root.removeAttribute('data-sl-anim'), 400); // the held first frames (MO3) plus --dur-3
  let ran = false;
  const run = () => {
    if (ran) return;
    ran = true;
    mo.disconnect();
    if (flipAnim) {
      flipAnim.cancel();
      flipAnim = null;
    }
    // MO3: the column's shift and the panel's slide (started by SidePanel.tsx
    // in its layout effect, just before this runs) are one move: both are
    // held at their first frame while the switch's long layout is drawn,
    // then played together in the same frame.
    const together: Animation[] = [];
    const side = document.querySelector<HTMLElement>('.side');
    try {
      side?.getAnimations().forEach((x) => {
        if (x.id === 'side-panel-slide' && x.playState !== 'finished') together.push(x);
      });
    } catch {
      /* no getAnimations: the panel's slide runs on its own */
    }
    const dx = probe.isConnected ? Math.round(before - probe.getBoundingClientRect().left) : 0;
    if (Math.abs(dx) >= 2) {
      try {
        flipAnim = main.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], {
          duration: 220, // --dur-3
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)', // --ease-out
          id: 'slides-column-slide',
        });
        together.push(flipAnim);
        const mine = flipAnim;
        mine.finished.then(
          () => {
            if (flipAnim === mine) flipAnim = null;
          },
          () => undefined,
        );
      } catch {
        flipAnim = null;
      }
    }
    if (!together.length) return;
    together.forEach((x) => {
      x.pause();
      x.currentTime = 0;
    });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        together.forEach((x) => {
          if (x.playState === 'paused') x.play();
        });
      }),
    );
  };
  const mo = new MutationObserver(() => {
    if (railOn() === on) run();
  });
  mo.observe(app, { attributes: true, attributeFilter: ['class'] });
  requestAnimationFrame(run);
}

function installSlidesMotion(): () => void {
  // pinned diagrams (lib/pins.ts) and a section pin (lib/sectionPins.ts)
  // open the side panel the same way (the slide folded away in Practice and
  // Revise does not count; a view switch itself is not animated, it only
  // updates the baseline, and neither is a section pin's change marked
  // instant: on load and on coming back to Notes)
  const wide = () =>
    (HAS_SLIDES && settings.get().slides && !slideState.get().out && !slideFoldedHere()) || (pinCount() > 0 && !pinsFoldedHere()) || !!sectionPin.get().shown;
  let prev = wide();
  const check = () => {
    const next = wide();
    if (next !== prev) slideRail(next);
    prev = next;
  };
  const u1 = settings.subscribe(check);
  const u2 = slideState.subscribe(check);
  const u3 = pins.subscribe(check);
  const u4 = studySlide.subscribe(check);
  const u4b = studyPins.subscribe(check);
  const u5 = ui.subscribe(() => {
    prev = wide();
  });
  const u6 = sectionPin.subscribe(() => {
    if (sectionPin.get().instant) prev = wide();
    else check();
  });
  return () => {
    u1();
    u2();
    u3();
    u4();
    u4b();
    u5();
    u6();
    window.clearTimeout(animTimer);
    document.documentElement.removeAttribute('data-sl-anim');
    if (flipAnim) flipAnim.cancel();
    flipAnim = null;
  };
}
