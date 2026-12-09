// The side panel on the right (UI proposal sections b and c): when it is
// open, which layout the window gets, the two dividers and the saved sizes.
//
// The layout itself is one pure function (lib/panelLayout.ts). This module
// feeds it the window, the text size, Focus, the Slides switch, the separate
// window and the pin board (the reader's pins and the section pin of
// lib/sectionPins.ts), keeps the result in the `panel` store (App and
// SidePanel read it) and writes four inline variables on .app that
// styles/panel.css consumes:
//
//   --sp-w        panel width
//   --sp-right    gap between the panel and the window's right edge
//   --sp-pad-l    left pad of the notes
//   --sp-slide-h  slide region height (only while the slide and pins share the panel)
//
// Sizes are saved per file in `<prefix>:panel` as
//   { v: 1, w: px | null, split: share | null, bar: bool, hint: bool, foldHint: bool }
// Values are clamped when used, never when stored. Not synced between tabs.
//
// Dragging, arrow steps and Option scroll change the layout directly (no
// transition) and keep the block on the reading line where it is; a reset
// (double click, Enter, Option Shift 0) animates for 160ms.

import { useLayoutEffect } from 'react';
import { STORE_PREFIX, clearToast, createStore, readJSON, settings, toast, ui, writeJSON } from './store';
import { sharedLoad, sharedSave } from './coursePrefs';
import { HAS_SLIDES, SLIDE_ORDER, pinsFoldedHere, slideAspect, slideFoldedHere, slideState, studyPins, studySlide } from './slideSync';
import { pins } from './pins';
import { sectionPin } from './sectionPins';
import { captureAnchor, keepPlace, restoreAnchor } from './anchor';
import type { ScrollAnchor } from './anchor';
import { motionOK, motionTimeout } from './motion';
import { IS_MAC } from './keys';
import { panelBusy, panelHints, panelSay, setPanelProbe } from './panelHint';
import { BAR_H, TOPBAR, dragHeight, dragWidth, panelLayout, rowLayout, squeezeForStack, wheelPx } from './panelLayout';
import type { PanelLayout, RowLayout } from './panelLayout';

export * from './panelLayout';

/* -------------------------------------------------------------- prefs */

const PANEL_KEY = `${STORE_PREFIX}:panel`;

export interface PanelPrefs {
  w: number | null; // px, or null for automatic
  split: number | null; // slide height as a share of the panel height above the foot, or null
  bar: boolean; // the slide folded to its bar (only while pins share the panel)
  hint: boolean; // the first resize toast has been shown
  foldHint: boolean; // the first automatic fold toast has been shown
}

// Course-wide (UX round 5): the panel sizes and hints are shared by every
// part of the course (lib/coursePrefs.ts), migrated from this key once.
const SHARED_PANEL = ['w', 'split', 'bar', 'hint', 'foldHint'] as const;

function loadPrefs(): PanelPrefs {
  const v = readJSON(PANEL_KEY);
  const own = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const o = { ...own, ...sharedLoad('panel', own, SHARED_PANEL) };
  const num = (x: unknown, lo: number, hi: number) => (typeof x === 'number' && Number.isFinite(x) && x >= lo && x <= hi ? x : null);
  return {
    w: num(o.w, 100, 4000),
    split: num(o.split, 0, 1),
    bar: o.bar === true,
    hint: o.hint === true,
    foldHint: o.foldHint === true,
  };
}

export const panelPrefs = createStore<PanelPrefs>(loadPrefs());

let saveTimer: number | undefined;
function savePrefs() {
  saveTimer = undefined;
  const p = panelPrefs.get();
  writeJSON(PANEL_KEY, { v: 1, w: p.w, split: p.split, bar: p.bar, hint: p.hint, foldHint: p.foldHint });
  sharedSave('panel', p as unknown as Record<string, unknown>, SHARED_PANEL);
}
function saveSoon(ms = 300) {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(savePrefs, ms);
}
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    if (saveTimer !== undefined) {
      window.clearTimeout(saveTimer);
      savePrefs();
    }
  });
}

/* -------------------------------------------------------------- state */

export interface PanelState {
  open: boolean; // the panel is on screen (has-side)
  slide: boolean; // the slide card is in it
  out: boolean; // the slides are in the separate window
  away: boolean; // the slide is folded away in Practice or Revise (UX round 1, lib/slideSync.ts studySlide)
  pinsIn: boolean; // the pin board has at least one pane: a reader's pin, or the section pin (shown or fading out)
  row: boolean; // the row divider shows (slide card and pins)
  folded: boolean; // the contents rail is not a permanent rail (is-folded)
  L: PanelLayout | null;
  R: (RowLayout & { squeezed?: boolean }) | null;
}

const FS_PX: Record<number, number> = { 1: 16, 2: 17.5, 3: 19.5 };

export const panel = createStore<PanelState>({ open: false, slide: false, out: false, away: false, pinsIn: false, row: false, folded: false, L: null, R: null });
// lib/panelHint.ts places its messages by what the panel shows
setPanelProbe(() => panel.get());

// a drag or a scroll in progress asks for this width instead of the saved one
let liveW: number | null | undefined;
let liveH: { h: number; bar: boolean } | undefined;

// All view beside the slide: what the pin board's panes want and the room the
// board and the slide share (PinShelf reports it, squeezeForStack uses it).
// The reader's own row change while in All view switches the squeeze off
// until the view changes.
let allNeed: { want: number; room: number } | null = null;
let squeezeOff = false;

/** The pin board in All view: the height its panes want at full width, and its height plus the slide region's. null outside All view. */
export function setAllNeed(n: { want: number; room: number } | null): void {
  const p = allNeed;
  if (!n && !p) return;
  if (n && p && Math.abs(n.want - p.want) < 1 && Math.abs(n.room - p.room) < 1) return;
  allNeed = n;
  relayout();
}

// a row change by the reader (drag, keys, Option scroll, reset, the chevron)
function ownRow() {
  if (pins.get().view === 'all') squeezeOff = true;
}

function viewport() {
  const de = document.documentElement;
  return { W: de.clientWidth || window.innerWidth, H: de.clientHeight || window.innerHeight };
}

function curAspect(): number {
  const k = slideState.get().key || SLIDE_ORDER[0] || '';
  return k ? slideAspect(k) : 4 / 3;
}

function compute(): PanelState {
  const s = settings.get();
  const out = slideState.get().out;
  const away = slideFoldedHere();
  const slide = HAS_SLIDES && s.slides && !out && !away;
  // pinned diagrams folded away in Practice or Revise (round 3, item F) leave the panel;
  // a section pin is only ever shown in Notes
  const pinsIn = (pins.get().list.length > 0 && !pinsFoldedHere()) || sectionBoard();
  const open = slide || pinsIn;
  const row = slide && pinsIn;
  if (!open || typeof document === 'undefined') {
    return { open: false, slide, out: HAS_SLIDES && s.slides && out, away, pinsIn, row, folded: s.focus, L: null, R: null };
  }
  const { W, H } = viewport();
  const prefs = panelPrefs.get();
  const L = panelLayout(W, FS_PX[s.fs] || 17.5, s.focus, liveW !== undefined ? liveW : prefs.w);
  let R: RowLayout | null = null;
  if (row) {
    R = rowLayout(H - TOPBAR, L.p, curAspect(), prefs.split, prefs.bar);
    if (liveH) R = { ...R, slideH: liveH.h, bar: liveH.bar };
    else if (!squeezeOff && allNeed && pins.get().view === 'all') R = squeezeForStack(R, allNeed.room, allNeed.want);
  }
  return { open, slide, out: HAS_SLIDES && s.slides && out, away, pinsIn, row, folded: s.focus || L.folded, L, R };
}

// the section pin is on the board: shown, or its pane fading out
function sectionBoard(): boolean {
  const sp = sectionPin.get();
  return !!(sp.shown || sp.leaving);
}

function appEl(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.app');
}

// the inline variables; `onlySide` (slow drag) moves the panel and the line but not the notes
function writeVars(st: PanelState, onlySide = false) {
  const app = appEl();
  if (!app) return;
  const side = document.querySelector<HTMLElement>('.side');
  const div = document.querySelector<HTMLElement>('.sp-div-col');
  if (!st.open || !st.L) {
    for (const v of ['--sp-w', '--sp-right', '--sp-pad-l', '--sp-slide-h']) app.style.removeProperty(v);
    return;
  }
  const set = (el: HTMLElement | null, k: string, v: string) => {
    if (el && el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v);
  };
  if (onlySide) {
    set(side, '--sp-w', st.L.p + 'px');
    set(div, '--sp-w', st.L.p + 'px');
  } else {
    side?.style.removeProperty('--sp-w');
    div?.style.removeProperty('--sp-w');
    set(app, '--sp-w', st.L.p + 'px');
    set(app, '--sp-right', st.L.right + 'px');
    set(app, '--sp-pad-l', st.L.padL + 'px');
  }
  if (st.R) set(app, '--sp-slide-h', st.R.slideH + 'px');
  else app.style.removeProperty('--sp-slide-h');
}

function same(a: PanelState, b: PanelState): boolean {
  if (a.open !== b.open || a.slide !== b.slide || a.out !== b.out || a.away !== b.away || a.pinsIn !== b.pinsIn || a.row !== b.row || a.folded !== b.folded) return false;
  const la = a.L;
  const lb = b.L;
  if (!la !== !lb) return false;
  if (la && lb && (la.p !== lb.p || la.right !== lb.right || la.padL !== lb.padL || la.max !== lb.max || la.auto !== lb.auto || la.three !== lb.three)) return false;
  const ra = a.R;
  const rb = b.R;
  if (!ra !== !rb) return false;
  if (ra && rb && (ra.slideH !== rb.slideH || ra.bar !== rb.bar || ra.max !== rb.max || ra.auto !== rb.auto)) return false;
  return true;
}

let varsQueued = false;

/**
 * Recomputes the layout and applies it (store and inline variables).
 *
 * `later`: the change comes from a store subscription (Settings, the slides
 * window, the pins). Other subscribers of the same change run after this one
 * and measure the layout as it was before it (the anchor guard of
 * lib/anchor.ts, the column motion of lib/motion.ts and lib/slideSync.ts),
 * so the inline variables are written in a microtask: after every subscriber,
 * before the next frame, and before the class change React commits is seen by
 * the motion's MutationObserver. Written at once, closing the panel would drop
 * its widths while `.has-side` is still on and the guard would keep a place
 * measured in that half changed layout (Slides off moved the reading line by
 * up to 206px).
 */
export function relayout(onlySide = false, later = false): void {
  const prev = panel.get();
  const next = compute();
  if (!later) writeVars(next, onlySide);
  else if (!varsQueued) {
    varsQueued = true;
    queueMicrotask(() => {
      varsQueued = false;
      writeVars(panel.get());
    });
  }
  if (!same(prev, next)) panel.set(next);
  // the drawer of an automatic fold closes when the rail comes back
  if (prev.folded && !next.folded && ui.get().drawer) ui.set({ drawer: false });
  hints(prev, next);
}

/* -------------------------------------------------------------- hints */

const OPT = IS_MAC ? '⌥' : 'Alt+';
const HINT_RESIZE = "Drag the panel's edge to resize it"; // said in the panel, under the slide (finesse SP2)
const HINT_FOLD = 'Contents are folded to make room. The menu button opens them.';

const queue: string[] = [];
let queueTimer: number | undefined;
let queueUnsub: (() => void) | null = null;

// One time hints wait until the message on screen (the top bar slot, or the
// panel's own line: Slides on, the first pin) has gone.
const busy = () => !!ui.get().toast || panelBusy();
function hintSoon(msg: string) {
  if (!queue.includes(msg)) queue.push(msg);
  pump();
}
function pump() {
  if (queueTimer !== undefined || queueUnsub) return;
  if (!queue.length) return;
  if (busy()) {
    const again = () => {
      if (busy()) return;
      queueUnsub?.();
      queueUnsub = null;
      pump();
    };
    const a = ui.subscribe(again);
    const b = panelHints.subscribe(again);
    queueUnsub = () => {
      a();
      b();
    };
    return;
  }
  queueTimer = window.setTimeout(() => {
    queueTimer = undefined;
    if (busy()) return pump();
    const msg = queue.shift();
    // a hint about a panel that has closed meanwhile is dropped (it shows next time)
    const st = panel.get();
    const still = msg === HINT_FOLD ? !!(st.open && st.L?.tight) : st.open;
    if (msg && still) {
      if (msg === HINT_RESIZE) panelSay(msg);
      else toast(msg);
    }
    else if (msg === HINT_FOLD) panelPrefs.set({ foldHint: false });
    else if (msg === HINT_RESIZE) panelPrefs.set({ hint: false });
    if (msg && !still) saveSoon();
    pump();
  }, 400);
}

function hints(prev: PanelState, next: PanelState) {
  if (!next.open || !next.L) return;
  const { W } = viewport();
  if (W < 1024) return;
  const p = panelPrefs.get();
  if (!prev.open && !p.hint) {
    panelPrefs.set({ hint: true });
    saveSoon();
    hintSoon(HINT_RESIZE);
  }
  if (next.L.tight && !(prev.open && prev.L?.tight) && !panelPrefs.get().foldHint) {
    panelPrefs.set({ foldHint: true });
    saveSoon();
    hintSoon(HINT_FOLD);
  }
}

/* ------------------------------------------------------------- install */

let installed = false;

function install(): () => void {
  if (installed || typeof window === 'undefined') return () => {};
  installed = true;
  let lastPins = pins.get().list.length > 0;
  let lastView = pins.get().view;
  let lastKey = slideState.get().key;
  const u1 = settings.subscribe(() => relayout(false, true));
  const u2 = slideState.subscribe(() => {
    // a new slide only matters when its aspect changes the row layout
    const k = slideState.get().key;
    if (k !== lastKey) {
      lastKey = k;
      if (!panel.get().row) return;
    }
    relayout(false, true);
  });
  const u3 = pins.subscribe(() => {
    const has = pins.get().list.length > 0;
    if (pins.get().view !== lastView) {
      lastView = pins.get().view;
      squeezeOff = false;
    }
    // the first pin opens the panel, the last unpin may close it: keep the
    // reader's place (store subscribers run before React draws the change)
    if (has !== lastPins) {
      lastPins = has;
      if (!(HAS_SLIDES && settings.get().slides && !slideState.get().out)) keepPlace();
    }
    relayout(false, true);
  });
  // a section pin opens the panel when nothing else is in it and closes it
  // after: keep the reader's place, as for the first pin (SPEC 4.2)
  let lastSec = sectionBoard();
  const u9 = sectionPin.subscribe(() => {
    const has = sectionBoard();
    if (has !== lastSec) {
      lastSec = has;
      const others = (HAS_SLIDES && settings.get().slides && !slideState.get().out && !slideFoldedHere()) || (pins.get().list.length > 0 && !pinsFoldedHere());
      if (!others && ui.get().view === 'notes') keepPlace();
    }
    relayout(false, true);
  });
  const u4 = panelPrefs.subscribe(() => relayout());
  // the slide folds away in Practice and Revise and comes back in Notes
  let lastUiView = ui.get().view;
  const u5 = ui.subscribe(() => {
    const v = ui.get().view;
    if (v === lastUiView) return;
    lastUiView = v;
    relayout(false, true);
  });
  const u6 = studySlide.subscribe(() => relayout(false, true));
  const u7 = studyPins.subscribe(() => relayout(false, true));
  // a status message about the panel being closed or the slides hidden goes once the panel opens
  const u8 = panel.subscribe(() => {
    if (!panel.get().open) return;
    clearToast('panel-closed');
    clearToast('slides-hidden');
  });
  let raf = 0;
  const onResize = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => relayout());
  };
  window.addEventListener('resize', onResize);
  relayout();
  return () => {
    installed = false;
    u1();
    u2();
    u3();
    u4();
    u5();
    u6();
    u7();
    u8();
    u9();
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
  };
}

// The first render already has the right classes (no frame with the rail
// shown and then folded); the inline variables follow in a layout effect.
if (typeof document !== 'undefined') panel.set(compute());

/** Mounted once in App: keeps the panel layout current. */
export function usePanelLayout(): void {
  useLayoutEffect(() => install(), []);
}

/* -------------------------------------------------------- width changes */

// Applies a width now (direct manipulation: no transition) and keeps the
// block on the reading line in place while the notes rewrap.
function applyWidth(w: number | null, a: ScrollAnchor | null) {
  liveW = w;
  relayout();
  restoreAnchor(a);
}

function commitWidth(w: number | null) {
  liveW = undefined;
  panelPrefs.set({ w });
  saveSoon();
}

/** Moves the column divider by dx px (negative is left, a wider panel). Option Shift Left and Right, arrow keys on the divider. */
export function nudgeWidth(dx: number): void {
  const st = panel.get();
  if (!st.open || !st.L) return;
  const a = captureAnchor('line');
  const { w, snapped } = dragWidth(st.L.p - dx, st.L);
  applyWidth(snapped ? null : w, a);
  commitWidth(snapped ? null : w);
}

/** Home and End on the column divider: widest or narrowest. */
export function widthTo(edge: 'max' | 'min'): void {
  const st = panel.get();
  if (!st.open || !st.L) return;
  const a = captureAnchor('line');
  const w = edge === 'max' ? st.L.max : st.L.min;
  applyWidth(w, a);
  commitWidth(w);
}

/* ------------------------------------------------------- height changes */

function applyHeight(h: { h: number; bar: boolean }) {
  ownRow();
  liveH = h;
  relayout();
}

function commitHeight(h: { h: number; bar: boolean } | null) {
  liveH = undefined;
  const R = panel.get().R;
  if (!h) panelPrefs.set({ split: null, bar: false });
  else if (h.bar) panelPrefs.set({ bar: true });
  else panelPrefs.set({ split: R && R.inner > 0 ? Math.round((h.h / R.inner) * 10000) / 10000 : null, bar: false });
  saveSoon();
}

/** Moves the row divider by dy px (negative is up, a shorter slide). Option Shift Up and Down, arrow keys on the divider. */
export function nudgeHeight(dy: number): void {
  const st = panel.get();
  const R = st.R;
  if (!st.row || !R) return;
  if (R.bar) {
    // from the bar, a step down brings the picture back at its last height
    if (dy > 0) setSlideBar(false);
    return;
  }
  // at the minimum, one more step up folds the slide to its bar
  if (dy < 0 && R.slideH <= R.min) {
    setSlideBar(true);
    return;
  }
  const h = Math.max(R.min, Math.min(R.max, R.slideH + dy));
  applyHeight({ h, bar: false });
  commitHeight({ h, bar: false });
}

/** Home and End on the row divider: fold the slide to its bar, or the tallest slide. */
export function heightTo(edge: 'bar' | 'max'): void {
  const st = panel.get();
  if (!st.row || !st.R) return;
  if (edge === 'bar') {
    setSlideBar(true);
    return;
  }
  applyHeight({ h: st.R.max, bar: false });
  commitHeight({ h: st.R.max, bar: false });
}

/** The slide's fold chevron: hide or show the slide picture while pins share the panel. */
export function setSlideBar(bar: boolean): void {
  ownRow();
  liveH = undefined;
  if (panelPrefs.get().bar === bar) return;
  panelPrefs.set({ bar });
  saveSoon();
}

export function toggleSlideBar(): void {
  setSlideBar(!panelPrefs.get().bar);
}

/* ---------------------------------------------------------------- resets */

let animTimer: number | undefined;
let flipAnim: Animation | null = null;

// The 160ms reset motion: the panel's width, right edge and slide height
// transition while html[data-sp-anim] is set; the notes column is moved by
// FLIP (transform only), like the Focus and Slides switches.
function animateReset(change: () => void) {
  const a = captureAnchor('line');
  if (!motionOK()) {
    change();
    restoreAnchor(a);
    return;
  }
  const probe = a?.el || document.querySelector<HTMLElement>('.main .flow');
  const main = document.querySelector<HTMLElement>('.main');
  const before = probe ? probe.getBoundingClientRect().left : 0;
  const root = document.documentElement;
  root.setAttribute('data-sp-anim', '');
  // the panel's own width, edge and slide height transitions are CSS
  // transitions; this names them for ?motion=debug (lib/motionDebug.ts)
  const named = Array.from(document.querySelectorAll<HTMLElement>('.side, .sp-div-col, .sp-slide'));
  named.forEach((el) => el.setAttribute('data-motion-id', 'side-reset'));
  window.clearTimeout(animTimer);
  animTimer = motionTimeout(() => {
    root.removeAttribute('data-sp-anim');
    named.forEach((el) => el.removeAttribute('data-motion-id'));
  }, 200);
  change();
  restoreAnchor(a);
  if (!probe || !main || !probe.isConnected) return;
  const dx = Math.round(before - probe.getBoundingClientRect().left);
  if (flipAnim) {
    flipAnim.cancel();
    flipAnim = null;
  }
  if (Math.abs(dx) < 2) return;
  try {
    flipAnim = main.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], {
      duration: 160,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      id: 'side-reset',
    });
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

/** Double click or Enter on the column divider: the automatic width. */
export function resetWidth(): void {
  if (!panel.get().open) return;
  animateReset(() => {
    liveW = undefined;
    panelPrefs.set({ w: null });
    saveSoon();
    relayout();
  });
}

/** Double click or Enter on the row divider: the automatic share, the slide unfolded. */
export function resetHeight(): void {
  if (!panel.get().row) return;
  squeezeOff = false; // automatic again, the All view squeeze included
  animateReset(() => {
    liveH = undefined;
    panelPrefs.set({ split: null, bar: false });
    saveSoon();
    relayout();
  });
}

/** Option Shift 0: both dividers back to automatic. */
export function resetPanel(): void {
  if (!panel.get().open) return;
  squeezeOff = false;
  animateReset(() => {
    liveW = undefined;
    liveH = undefined;
    panelPrefs.set({ w: null, split: null, bar: false });
    saveSoon();
    relayout();
  });
  // the panel visibly returns to its size; no status message (4.6)
}

/* ------------------------------------------------------------ dragging */

function endDragAttr() {
  document.documentElement.removeAttribute('data-sp-drag');
}

/** pointerdown on the column divider (c.1). */
export function startColDrag(e: PointerEvent, el: HTMLElement): void {
  if (e.button !== 0 || !e.isPrimary) return;
  const st = panel.get();
  if (!st.open || !st.L) return;
  e.preventDefault();
  try {
    el.setPointerCapture(e.pointerId);
  } catch {
    /* capture is a nicety */
  }
  const startW = st.L.p;
  const savedBefore = panelPrefs.get().w;
  const x0 = e.clientX;
  const anchor = captureAnchor('line');
  let want = startW;
  let moved = false;
  let raf = 0;
  let frames = 0;
  let spent = 0;
  let slow = false;
  let done = false;
  document.documentElement.setAttribute('data-sp-drag', 'col');

  const frame = () => {
    raf = 0;
    const L = panel.get().L;
    if (!L) return;
    const { w, snapped } = dragWidth(want, L);
    const t0 = performance.now();
    liveW = snapped ? null : w;
    relayout(slow);
    if (!slow) {
      restoreAnchor(anchor);
      // a slow machine or a very tall page: after five slow frames only the
      // panel and the line move, the notes take the width on release
      if (frames < 5) {
        frames++;
        spent += performance.now() - t0;
        if (frames === 5 && spent / 5 > 32) slow = true;
      }
    }
  };
  const onMove = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    want = startW + (x0 - ev.clientX);
    if (!moved && Math.abs(x0 - ev.clientX) < 2) return;
    moved = true;
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const finish = (cancel: boolean) => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onCancel);
    el.removeEventListener('lostpointercapture', onUp);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('blur', onBlur);
    endDragAttr();
    if (cancel || !moved) {
      liveW = undefined;
      relayout();
      restoreAnchor(anchor);
      if (cancel) panelPrefs.set({ w: savedBefore });
      return;
    }
    const L = panel.get().L;
    const { w, snapped } = L ? dragWidth(want, L) : { w: startW, snapped: false };
    liveW = snapped ? null : w;
    relayout();
    restoreAnchor(anchor);
    commitWidth(snapped ? null : w);
  };
  const onUp = () => finish(false);
  const onCancel = () => finish(false);
  const onBlur = () => finish(false);
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key !== 'Escape') return;
    ev.preventDefault();
    ev.stopPropagation();
    finish(true);
  };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onCancel);
  el.addEventListener('lostpointercapture', onUp);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('blur', onBlur);
}

/** pointerdown on the row divider (c.2). */
export function startRowDrag(e: PointerEvent, el: HTMLElement): void {
  if (e.button !== 0 || !e.isPrimary) return;
  const st = panel.get();
  if (!st.row || !st.R) return;
  e.preventDefault();
  try {
    el.setPointerCapture(e.pointerId);
  } catch {
    /* capture is a nicety */
  }
  const fromBar = st.R.bar;
  const startH = st.R.slideH;
  const y0 = e.clientY;
  const before = { split: panelPrefs.get().split, bar: panelPrefs.get().bar };
  let want = startH;
  let moved = false;
  let raf = 0;
  let done = false;
  document.documentElement.setAttribute('data-sp-drag', 'row');

  const target = (): { h: number; bar: boolean } => {
    const R = panel.get().R;
    if (!R) return { h: startH, bar: fromBar };
    if (fromBar) {
      // dragging down from the bar brings the picture back
      if (want - BAR_H < 24) return { h: BAR_H, bar: true };
      return { h: Math.max(R.min, Math.min(R.max, want)), bar: false };
    }
    return dragHeight(want, R);
  };
  const frame = () => {
    raf = 0;
    applyHeight(target());
  };
  const onMove = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    want = startH + (ev.clientY - y0);
    if (!moved && Math.abs(ev.clientY - y0) < 2) return;
    moved = true;
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const finish = (cancel: boolean) => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onUp);
    el.removeEventListener('lostpointercapture', onUp);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('blur', onUp);
    endDragAttr();
    if (cancel || !moved) {
      liveH = undefined;
      if (cancel) panelPrefs.set(before);
      relayout();
      return;
    }
    const h = target();
    liveH = undefined;
    if (h.bar) {
      panelPrefs.set({ bar: true });
      saveSoon();
    } else commitHeight(h);
    relayout();
  };
  const onUp = () => finish(false);
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key !== 'Escape') return;
    ev.preventDefault();
    ev.stopPropagation();
    finish(true);
  };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
  el.addEventListener('lostpointercapture', onUp);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('blur', onUp);
}

/* ------------------------------------------------------- Option scroll */

// one save timer per axis: a width scroll right after a height scroll must not drop the height's save
let wheelSaveW: number | undefined;
let wheelSaveH: number | undefined;

/**
 * Option plus scroll over the panel or a divider (c.4): sideways changes the
 * width (w += deltaX), up and down the slide height (h -= deltaY). Directly
 * over the column divider a plain wheel axis (a mouse without sideways
 * scroll) changes the width: wheel up is wider. Returns true when handled.
 */
export function onPanelWheel(e: WheelEvent, overColDivider: boolean): boolean {
  if (!e.altKey || e.ctrlKey || e.metaKey) return false;
  const st = panel.get();
  if (!st.open || !st.L) return false;
  const dx = wheelPx(e.deltaX, e.deltaMode);
  const dy = wheelPx(e.deltaY, e.deltaMode);
  const sideways = Math.abs(dx) > Math.abs(dy);
  if (!sideways && !dy) return false;
  e.preventDefault();
  if (sideways || overColDivider) {
    const a = captureAnchor('line');
    const want = sideways ? st.L.p + dx : st.L.p - dy;
    const w = Math.round(Math.max(st.L.min, Math.min(st.L.max, want)));
    applyWidth(w, a);
    window.clearTimeout(wheelSaveW);
    wheelSaveW = window.setTimeout(() => {
      if (liveW !== undefined) commitWidth(liveW);
    }, 400);
    return true;
  }
  if (!st.row || !st.R) return true;
  const R = st.R;
  let next: { h: number; bar: boolean };
  if (R.bar) next = dy < 0 ? { h: R.min, bar: false } : { h: BAR_H, bar: true };
  else next = { h: Math.max(R.min, Math.min(R.max, R.slideH - dy)), bar: false };
  applyHeight(next);
  window.clearTimeout(wheelSaveH);
  wheelSaveH = window.setTimeout(() => {
    const h = liveH;
    if (!h) return;
    if (h.bar) {
      liveH = undefined;
      panelPrefs.set({ bar: true });
      saveSoon();
    } else commitHeight(h);
  }, 400);
  return true;
}

/** The panel's resize keys work only while it is open. */
export function panelOpen(): boolean {
  return panel.get().open;
}
