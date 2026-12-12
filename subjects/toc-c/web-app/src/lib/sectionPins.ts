// Section pins: the figure the writer keeps beside a passage
// (subjects/comparc-a/ratings/section-pins/SPEC.md). A {pin:<diagram id>}
// marker (lib/parser.ts) makes a stretch of the notes; while the reading line
// is in it, the figure is shown in the side panel as a temporary first tab of
// the pin board (components/PinShelf.tsx), and it leaves when the reader
// scrolls past. Here: the store the board and the panel read, the reader's
// actions (Keep, Hide, the switch) and the tracker.
//
// The tracker follows the rules and constants of the slide tracker
// (installSlideTracker in lib/slideSync.ts) and is a separate, small copy of
// it: stretches are sparse where slide runs tile the page. It reads no layout
// in the scroll handler beyond the one inline figure it watches: extents are
// measured once and again when the notes change size or rendering units come
// near the screen (a far unit's box stands in for its blocks). The rules
// themselves are pure, in lib/sectionPinsCore.ts:
//   where a stretch is extentsOf(): from its first element (or from its own
//                      figure, when that is directly above it) to the top
//                      of the element after it
//   which stretch      decide(): enter BAND inside, leave BAND outside, no
//                      band on a fresh look (load, a landed jump, back in
//                      Notes, the switch turned on)
//   when it applies    applyWhen(): at once after a jump; never while
//                      scrolling faster than FAST; after DWELL while slower;
//                      at rest after IDLE; a change that opens or closes the
//                      side panel only after REST_PANEL of stillness, and not
//                      within SELF_HOLD of a panel change it caused itself
//                      unless the reader scrolled since
//   never twice        seenNext(): no pinned copy while the inline copy is
//                      on screen (SEEN_ON, SEEN_OFF)
// Nothing is shown below MIN_WIDTH, with the switch off, or outside Notes; a
// dialog pauses it; keyboard focus or a pointer pressed in the section pane
// holds the pane. It is not installed when the page has no stretch.
//
// It imports neither lib/slideSync.ts nor lib/panel.ts (they import it):
// panelShows() (lib/panelHint.ts) says whether the slide is in the panel.
// window.__sectionPinsProbe() returns the state, the stretches and their
// extents for the browser checks (UI_ACCEPTANCE.md, "Section pins").

import { useEffect } from 'react';
import { DOC, HAS_PIN_STRETCHES, PIN_STRETCHES } from './content';
import { createStore, settings, toast, ui, useStore } from './store';
import { isPinned, patchPin, pinCount, pinFigure, pinKey, pins, togglePin } from './pins';
import { onScreenUnit, onUnitsNear, unitOf } from './units';
import { isLanding, onLanded } from './jump';
import { SPY_LINE } from './scrollspy';
import { clearHint, hiddenSay, panelSay, panelShows } from './panelHint';
import { motionOK, motionTimeout } from './motion';
import { altKey } from './keys';
import {
  IDLE,
  JUMP_MS,
  LEAVE_MS,
  MIN_WIDTH,
  SPEED_WINDOW,
  applyWhen,
  decide,
  extentsOf,
  seenNext,
  shownFig,
  togglesPanel,
  visibleShare,
} from './sectionPinsCore';
import type { Extent, SectionPinMode, StretchBox } from './sectionPinsCore';

export { HAS_PIN_STRETCHES };

/* ---------------------------------------------------------------- store */

export interface SectionPinState {
  stretch: number; // committed stretch, -1 for none
  fig: string; // its figure, '' for none
  shown: string; // the figure in the panel now, '' for none
  front: boolean; // the section pin is the pane in front (false after the reader picked another tab)
  hidden: boolean; // the committed stretch's chain is hidden
  leaving: string; // a pane fading out, for LEAVE_MS
  instant: boolean; // the last change must not animate (load, back in Notes, reduced motion)
}

export const sectionPin = createStore<SectionPinState>({ stretch: -1, fig: '', shown: '', front: true, hidden: false, leaving: '', instant: false });

/** The section pin has its own pane on the board: shown, and not already one of the reader's pins. */
export function sectionPaneFig(): string {
  const s = sectionPin.get().shown;
  return s && !isPinned(s) ? s : '';
}

// Explanation and Fill height of a section pane, per figure, for the session
// (never stored: the reader's own pins keep theirs in lib/pins.ts).
export const sectionPanes = createStore<Record<string, { note: boolean; fill: boolean }>>({});

export function sectionPaneState(fig: string): { note: boolean; fill: boolean } {
  return sectionPanes.get()[fig] || { note: false, fill: false };
}

export function patchSectionPane(fig: string, patch: Partial<{ note: boolean; fill: boolean }>): void {
  sectionPanes.set({ [fig]: { ...sectionPaneState(fig), ...patch } });
}

/** The window is wide enough for a side panel beside the notes. */
export function wideEnough(): boolean {
  if (typeof window === 'undefined') return false;
  return (document.documentElement.clientWidth || window.innerWidth) >= MIN_WIDTH;
}

export const SECTION_PIN_WIDTH_MESSAGE = `Diagrams beside the text need a window at least ${MIN_WIDTH} px wide.`;

// Help and Aa update as the window crosses the side panel breakpoint.
const wideStore = createStore<{ wide: boolean }>({ wide: wideEnough() });
if (typeof window !== 'undefined' && HAS_PIN_STRETCHES) {
  window.addEventListener(
    'resize',
    () => {
      const w = wideEnough();
      if (w !== wideStore.get().wide) wideStore.set({ wide: w });
    },
    { passive: true },
  );
}

export function useSectionPinsWide(): boolean {
  return useStore(wideStore, (s) => s.wide);
}

const WRITER_STRETCHES = PIN_STRETCHES.filter((s) => s.origin === 'writer');

export function stretchesForMode(mode: SectionPinMode) {
  return mode === 'off' ? [] : mode === 'writer' ? WRITER_STRETCHES : PIN_STRETCHES;
}

/* -------------------------------------------------------- reader actions */

// chains the reader hid, for this visit to the page (memory only: a reload clears it)
const hiddenChains = new Set<number>();

let poke: (() => void) | null = null; // the tracker's next frame
let now_: ((force: boolean) => void) | null = null; // the tracker, at once (a reader's action)
let jumpUntil = 0;

/** Called from lib/slideSync.ts markJump (contents, search, links, Back, j and k): the landing place is applied at once. */
export function noteJump(): void {
  jumpUntil = performance.now() + JUMP_MS;
  poke?.();
}

const figLabel = (fig: string) => {
  const f = pinFigure(pinKey(fig));
  return f ? `Figure ${f.n}` : 'The diagram';
};

function committedChain(): number {
  const s = PIN_STRETCHES[sectionPin.get().stretch];
  return s ? s.chain : -1;
}

/** Keep (the button, or Option D with no figure on screen): the section pin becomes a reader's pin, with its Explanation and Fill height. */
export function keepSectionPin(): void {
  const fig = sectionPin.get().shown;
  if (!fig || isPinned(fig)) return;
  const pane = sectionPaneState(fig);
  togglePin(fig, 'button'); // with all 8 pins in use: "All 8 pins are in use. Unpin one first" and nothing changes
  if (isPinned(fig) && (pane.note || pane.fill)) patchPin(fig, { note: pane.note, fill: pane.fill });
}

/** Hide (the button, or Option H): the passage's chain shows no figure for the rest of this visit. */
export function hideSectionPin(): void {
  const c = committedChain();
  if (c < 0 || hiddenChains.has(c)) return;
  const fig = sectionPin.get().fig;
  hiddenChains.add(c);
  now_?.(true);
  const label = figLabel(fig);
  hiddenSay(`${label} hidden for this passage`, 6000, `${label} hidden for this passage. ${altKey('H')} shows it again`, 4000);
}

/** Show (the button of the hidden line, or Option H in a hidden passage): the figure comes back. */
export function showSectionPinAgain(): void {
  const c = committedChain();
  clearHint('hidden');
  if (c < 0 || !hiddenChains.delete(c)) return;
  now_?.(true);
}

/** Option H and h: hide the diagram beside this passage, or show it again. */
export function toggleSectionPinHidden(): void {
  if (!HAS_PIN_STRETCHES) return;
  if (!wideEnough()) {
    toast(SECTION_PIN_WIDTH_MESSAGE);
    return;
  }
  if (settings.get().secPins === 'off') {
    toast(`Diagrams beside the text are off. Aa turns them on`, 4000);
    return;
  }
  if (sectionPin.get().stretch < 0 || ui.get().view !== 'notes') {
    toast('No diagram goes with this passage');
    return;
  }
  if (hiddenChains.has(committedChain())) showSectionPinAgain();
  else hideSectionPin();
}

/** The board's tabs: true brings the section pin to the front, false shows the reader's selected pin. */
export function setSectionFront(front: boolean): void {
  if (sectionPin.get().front !== front) sectionPin.set({ front });
}

/* ---------------------------------------------------------------- probe */

const view = { extents: [] as Extent[], line: 0, committed: -1, seen: null as boolean | null, f: 0 };

function installProbe(): void {
  (window as unknown as { __sectionPinsProbe?: () => unknown }).__sectionPinsProbe = () => ({
    state: { ...sectionPin.get() },
    on: settings.get().secPins !== 'off',
    mode: settings.get().secPins,
    wide: wideEnough(),
    stretches: PIN_STRETCHES.map((s) => ({ i: s.i, fig: s.fig, first: s.first, last: s.last, chain: s.chain, own: s.own, secId: s.secId, origin: s.origin, evidence: s.evidence, lead: s.lead ? s.before : '', after: s.after })),
    extents: view.extents.map((e) => ({ ...e })),
    line: view.line,
    committed: view.committed,
    seen: view.seen,
    share: view.f,
    hidden: [...hiddenChains],
  });
}

/* --------------------------------------------------------------- tracker */

const FIRST_LINE = 'This diagram goes with the passage you are reading. Aa, Diagrams beside the text turns it off.';
const NO_ELEMENT = new Set(['meta', 'terms', 'hr']);

// the article's last top level element: at the very bottom of the page the
// reading line is at least its top, so a stretch that ends the page is reached
function lastElementId(): string {
  const ch = DOC.chapters[DOC.chapters.length - 1];
  if (!ch) return '';
  const sec = ch.sections[ch.sections.length - 1];
  const blocks = sec ? sec.blocks : ch.intro;
  for (let k = blocks.length - 1; k >= 0; k--) {
    const b = blocks[k];
    if (b.bid && !NO_ELEMENT.has(b.t)) return b.bid;
  }
  return sec ? sec.id : ch.id;
}

function dialogOpen(): boolean {
  return !!document.querySelector('dialog[open]');
}

function measurable(el: Element | null): DOMRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width === 0 && r.height === 0 ? null : r;
}

/** Mounted once in App, after useSlideSync. */
export function useSectionPins(): void {
  useEffect(() => {
    installProbe();
    return install();
  }, []);
}

function install(): () => void {
  if (!HAS_PIN_STRETCHES) return () => {};

  let extents: Extent[] = [];
  let dirty = true;
  let committed = -1; // the stretch applied now
  let lastWasActive = false;
  let instantNext = true; // the first look after load or after coming back to Notes: no motion
  let landedFresh = false;
  let force = false;
  let ticking = false;
  let samples: { t: number; y: number }[] = [];
  let candKey = '';
  let candSince = 0;
  let waitTimer: number | undefined;
  let idleTimer: number | undefined;
  let leaveTimer: number | undefined;
  let lastScroll = 0;
  let lastUser = -Infinity;
  let selfAt = -Infinity;
  let notesBackAt = 0;
  let seenFig = '';
  let seen: boolean | null = null;
  let barBottom = 0;
  let lastTop = -1;
  let pressed = false;
  const lastId = lastElementId();

  // A block in a rendering unit far from the screen (lib/units.ts) is not
  // measured, since that would lay the unit out: its unit's box stands in.
  const measure = () => {
    dirty = false;
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const unitBox = new Map<Element, DOMRect | null>();
    // `exact`: null instead of the unit's box when the unit is far (the
    // figure above a stretch and the element after it only refine an edge
    // the reader is near; a far unit's box would stretch the extent)
    const rectOf = (id: string, exact = false): DOMRect | null => {
      const el = document.getElementById(id);
      const u = unitOf(el);
      if (!u) return measurable(el);
      let r = unitBox.get(u);
      if (r === undefined) {
        r = measurable(u);
        unitBox.set(u, r);
      }
      if (!r) return null;
      if (r.bottom > -0.75 * vh && r.top < 1.75 * vh) return measurable(el);
      return exact ? null : r;
    };
    // the extent runs from the stretch's own figure when that is directly
    // above it, to the top of the element after it; neighbours touch
    // (sectionPinsCore.ts extentsOf, checks 99 and 105)
    const boxes: StretchBox[] = [];
    for (const s of stretchesForMode(settings.get().secPins)) {
      const a = rectOf(s.first);
      if (!a) continue;
      const b = s.last === s.first ? a : rectOf(s.last) || a;
      const lead = s.lead ? rectOf(s.before, true) : null;
      const next = s.after ? rectOf(s.after, true) : null;
      boxes.push({
        i: s.i,
        top: a.top + sy,
        bottom: b.bottom + sy,
        adj: s.adj,
        lead: lead && lead.bottom <= a.top + 1 ? lead.top + sy : undefined,
        next: next ? next.top + sy : undefined,
      });
    }
    const out = extentsOf(boxes);
    extents = out;
    view.extents = out;
    const bar = document.querySelector('.topbar');
    barBottom = bar ? bar.getBoundingClientRect().bottom : 0;
    const lb = lastId ? rectOf(lastId) : null;
    lastTop = lb ? lb.top + sy : -1;
  };

  // the share of the inline picture between the top bar and the window's
  // bottom; 0 when its unit is off screen (not measured), hidden or not drawn
  const inlineShare = (fig: string): number => {
    const el = document.getElementById(`fig-${fig}`)?.querySelector('.fig-paper');
    if (!el || !onScreenUnit(el, 0) || !el.getClientRects().length) return 0;
    const r = el.getBoundingClientRect();
    return visibleShare(r.top, r.bottom, barBottom, window.innerHeight);
  };

  // keyboard focus or a pressed pointer in the section pane (or its tab) holds it
  const holding = () => {
    if (pressed) return true;
    const a = document.activeElement;
    return !!a && !!a.closest && !!a.closest('.pin-pane[data-auto], .pin-tab[data-auto]');
  };

  // the slide card or the reader's pins keep the panel open by themselves
  const others = () => panelShows().slide || pinCount() > 0;

  // `fade`: false when the pane must go at once (the switch, a narrow window)
  const commit = (c: number, want: string, instant: boolean, fade = true) => {
    const st = sectionPin.get();
    const s = PIN_STRETCHES[c];
    committed = c;
    view.committed = c;
    const old = st.shown;
    const chain = s ? s.chain : -1;
    const oldChain = PIN_STRETCHES[st.stretch]?.chain ?? -1;
    const calm = instant || !motionOK();
    // a new passage comes to the front; inside one, the reader's choice of tab holds
    const front = chain !== oldChain ? true : st.front;
    // the pane fades out only from a panel that stays open, and only when it has a pane of its own
    const leaving = old && !want && fade && !calm && others() && !isPinned(old) ? old : '';
    const toggled = togglesPanel(old, want, others());
    window.clearTimeout(leaveTimer);
    sectionPin.set({ stretch: c, fig: s ? s.fig : '', shown: want, front, hidden: !!s && hiddenChains.has(s.chain), leaving, instant: calm });
    if (toggled) selfAt = performance.now();
    if (leaving) {
      leaveTimer = motionTimeout(() => {
        if (sectionPin.get().leaving === leaving) sectionPin.set({ leaving: '' });
      }, LEAVE_MS);
    }
    // the first section pin a reader ever sees says what it is, once per course
    if (want && want !== old && !settings.get().secPinsHint) {
      settings.set({ secPinsHint: true });
      panelSay(FIRST_LINE, 6000, 'pins');
    }
  };

  // one evaluation; `rest` is true when the page has come to rest
  const evaluate = (rest: boolean) => {
    window.clearTimeout(waitTimer);
    waitTimer = undefined;
    const forced = force;
    force = false;
    const st = sectionPin.get();
    const notes = ui.get().view === 'notes';
    const on = settings.get().secPins !== 'off';
    const wide = wideEnough();
    if (!notes || !on || !wide) {
      // leaving Notes: gone at once with no motion; the switch off or a narrow window: gone at once
      lastWasActive = false;
      if (!notes) instantNext = true;
      if (st.shown || st.leaving || st.stretch !== -1) commit(-1, '', !notes, false);
      return;
    }
    if (dialogOpen()) return; // paused
    // a jump still landing (lib/jump.ts): nothing, until onLanded below
    if (isLanding()) return;
    // back in Notes: lib/nav.ts puts the place back in the next frames
    const now = performance.now();
    if (now - notesBackAt < 60 || document.querySelector('.article[hidden]')) {
      waitTimer = window.setTimeout(() => evaluate(false), 64);
      return;
    }
    if (dirty) measure();
    const y = window.scrollY;
    const vh = window.innerHeight;
    let line = y + vh * SPY_LINE;
    if (lastTop >= 0 && y + vh >= document.documentElement.scrollHeight - 2) line = Math.max(line, lastTop);
    view.line = line;
    if (!rest) {
      samples.push({ t: now, y });
      while (samples.length > 1 && now - samples[0].t > SPEED_WINDOW) samples.shift();
    }
    const fresh = !lastWasActive || landedFresh;
    landedFresh = false;
    lastWasActive = true;
    const instant = instantNext;
    instantNext = false;
    const c = decide(committed, line, extents, fresh);
    const s = PIN_STRETCHES[c];
    const fig = s ? s.fig : '';
    if (fig !== seenFig) {
      seenFig = fig;
      seen = null;
    }
    const f = fig ? inlineShare(fig) : 0;
    seen = fig ? seenNext(seen, f) : null;
    view.seen = seen;
    view.f = f;
    const hidden = !!s && hiddenChains.has(s.chain);
    const want = shownFig({ fig, on, wide, notes, seen: !!seen, hidden });
    const key = `${c}|${want}`;
    if (key !== candKey) {
      candKey = key;
      candSince = now;
    }
    if (c === committed && want === st.shown && hidden === st.hidden) return;
    if (!forced && st.shown && want !== st.shown && holding()) return;
    const s0 = samples[0];
    const speed = s0 && now > s0.t ? (Math.abs(y - s0.y) / (now - s0.t)) * 1000 : 0;
    const when = applyWhen({
      fresh,
      jump: forced || now < jumpUntil,
      rest,
      speed,
      held: now - candSince,
      toggles: togglesPanel(st.shown, want, others()),
      still: now - lastScroll,
      selfAgo: now - selfAt,
      userSinceSelf: lastUser > selfAt,
    });
    if (when === 'now') commit(c, want, instant);
    else if (typeof when === 'number') waitTimer = window.setTimeout(() => evaluate(false), when + 4);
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
  now_ = (f: boolean) => {
    force = f;
    evaluate(true);
  };

  const onScroll = () => {
    lastScroll = performance.now();
    schedule();
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      samples = [];
      evaluate(true);
    }, IDLE);
  };
  // the reader's own input: after a panel change the tracker caused, only this may cause another
  const onUser = () => {
    lastUser = performance.now();
  };
  const onDown = (e: PointerEvent) => {
    lastUser = performance.now();
    const t = e.target as Element | null;
    if (t && t.closest && t.closest('.pin-pane[data-auto]')) pressed = true;
  };
  const onUp = () => {
    if (!pressed) return;
    pressed = false;
    schedule();
  };
  const onFocusOut = () => schedule();
  // the notes changed size (the panel opened or closed, text size, Focus): measure again
  const relayout = () => {
    dirty = true;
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

  let prevMode = settings.get().secPins;
  const unsubSettings = settings.subscribe(() => {
    const mode = settings.get().secPins;
    if (mode !== prevMode) {
      prevMode = mode;
      lastWasActive = false;
      relayout();
    }
  });
  let prevView = ui.get().view;
  let prevDialog = false;
  const unsubUi = ui.subscribe(() => {
    const u = ui.get();
    if (u.view !== prevView) {
      prevView = u.view;
      if (u.view === 'notes') {
        notesBackAt = performance.now();
        lastWasActive = false;
        instantNext = true;
        relayout();
      } else evaluate(true); // leaving Notes removes the section pin at once
    }
    const d = !!(u.lightbox || u.search || u.help || u.slidePeek);
    if (d !== prevDialog) {
      prevDialog = d;
      if (!d) schedule(); // following resumes once the dialog has closed
    }
  });
  // a figure that stops being a reader's pin while it is the passage's figure
  // (Unpin, Unpin all): the passage is hidden too, so the pane does not come
  // straight back as a section pin (SPEC 4.3)
  let prevKeys = new Set(pins.get().list.map((p) => p.k));
  const unsubPins = pins.subscribe(() => {
    const keys = new Set(pins.get().list.map((p) => p.k));
    const st = sectionPin.get();
    const s = PIN_STRETCHES[st.stretch];
    if (s && prevKeys.has(pinKey(s.fig)) && !keys.has(pinKey(s.fig)) && !hiddenChains.has(s.chain)) {
      hiddenChains.add(s.chain);
      sectionPin.set({ shown: '', hidden: true, leaving: '', instant: false });
    }
    // a pin the reader just added (not the passage's own figure, which Keep
    // adds) is selected, as always: it comes in front of the section pin
    const added = [...keys].filter((k) => !prevKeys.has(k));
    if (added.length && st.shown && !added.includes(pinKey(st.shown)) && st.front) sectionPin.set({ front: false });
    prevKeys = keys;
    schedule();
  });
  const unsubUnits = onUnitsNear(() => {
    dirty = true;
    schedule();
  });
  // a jump has settled: one fresh decision at once (measured afresh); when
  // the reader took over instead, the usual rules apply
  const unsubLanded = onLanded((why) => {
    if (why === 'replaced') return;
    dirty = true;
    if (why === 'settled') landedFresh = true;
    evaluate(false);
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', relayout, { passive: true });
  window.addEventListener('wheel', onUser, { passive: true });
  window.addEventListener('touchmove', onUser, { passive: true });
  window.addEventListener('keydown', onUser, true);
  window.addEventListener('pointerdown', onDown, true);
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);
  document.addEventListener('focusout', onFocusOut);
  try {
    document.fonts?.ready.then(relayout);
  } catch {
    /* no font loading API */
  }
  // the restore on load has run (useScrollSpy is mounted before this hook)
  requestAnimationFrame(() => requestAnimationFrame(() => evaluate(false)));

  return () => {
    poke = null;
    now_ = null;
    window.clearTimeout(waitTimer);
    window.clearTimeout(idleTimer);
    window.clearTimeout(leaveTimer);
    ro?.disconnect();
    unsubSettings();
    unsubUi();
    unsubPins();
    unsubUnits();
    unsubLanded();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', relayout);
    window.removeEventListener('wheel', onUser);
    window.removeEventListener('touchmove', onUser);
    window.removeEventListener('keydown', onUser, true);
    window.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', onUp, true);
    document.removeEventListener('focusout', onFocusOut);
  };
}
