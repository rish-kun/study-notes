// Pinned diagrams: figures the reader keeps in view on the pin board of the
// side panel (components/PinShelf.tsx), in pinning order, at most MAX_PINS.
//
// Saved per project under PINS_KEY (lib/store.ts: "<prefix>:pins") as
//   { v: 2, pins: [{ k: 'fig:<diagram id>', note, fill }], active, view }
// pins oldest first; active is the selected pin's key, view 'one' or 'all'.
// Keys are the diagram ids, never figure numbers, so a pin follows its figure
// through content edits; numbers and captions are looked up from DOC.figures
// at render time. Unknown ids, malformed entries, duplicates and entries past
// the eighth are dropped silently when the list is read; an unknown active
// falls back to the last pin. A v: 1 value (newest first, with open and zoom)
// is migrated on read and written back as v: 2 on the next change. Storage
// access is always inside try/catch (readJSON, writeJSON): with storage
// blocked, pins work for the session.
//
// The app never folds, moves or reorders a pin by itself. Unpinning can be
// undone: an Undo chip in the strip while other pins remain (undo, below),
// Option Shift D once the board is empty (kept, below).

import { DOC, diagramUrl, figureReady, figureSize } from './content';
import type { FigureInfo } from './content';
import { PINS_KEY, createStore, readJSON, settings, toast, useStore, writeJSON } from './store';
import { keepPlace } from './anchor';
import { SPY_LINE } from './scrollspy';
import { altKey } from './keys';
import { clearHint, emptiedSay, panelSay } from './panelHint';
import { onScreenUnit } from './units';

export interface Pin {
  k: string; // 'fig:<diagram id>', for example 'fig:p3-scan-chart'
  note: boolean; // the "Reading the diagram" explanation shown under the picture
  fill: boolean; // Fill height on (a wide strip drawn as tall as its pane, scrolling sideways)
}

export type PinView = 'one' | 'all';

/** The pin removed last while others remain: what the Undo chip puts back. Session only. */
export interface PinUndo {
  pin: Pin;
  at: number; // its index in the list before removal
  tick: number; // bumps on every new undo, so the chip restarts its timer
}

export interface PinsState {
  list: Pin[]; // pinning order, oldest first
  active: string; // key of the selected pin, '' when none
  view: PinView;
  undo: PinUndo | null;
}

export const MAX_PINS = 8;
/** How long the Undo chip stays in the strip, ms. */
export const UNDO_MS = 10000;
/** How long the toast that names Option Shift D stays, ms. */
const EMPTY_TOAST_MS = 6000;

const FIG_BY_ID = new Map<string, FigureInfo>();
for (const f of DOC.figures) if (!FIG_BY_ID.has(f.id)) FIG_BY_ID.set(f.id, f);

// section (or chapter) id to its lecture, for the lecture chip of a pane
const LEC_BY_SEC = new Map<string, string>();
for (const ch of DOC.chapters) {
  LEC_BY_SEC.set(ch.id, ch.lecture);
  for (const s of ch.sections) LEC_BY_SEC.set(s.id, ch.lecture);
}

export const pinKey = (figId: string) => `fig:${figId}`;
export const pinFigId = (k: string) => (k.startsWith('fig:') ? k.slice(4) : '');

/** The figure behind a pin key, or null when it is not in this build. */
export function pinFigure(k: string): FigureInfo | null {
  return FIG_BY_ID.get(pinFigId(k)) || null;
}

/** The lecture id of a figure ("L4"), '' when unknown. */
export function figureLecture(fig: FigureInfo): string {
  return LEC_BY_SEC.get(fig.secId) || '';
}

function available(figId: string): boolean {
  // a graph has no SVG: content.ts figureReady (ratings/graphs/SPEC.md 3.7)
  return !!figId && FIG_BY_ID.has(figId) && figureReady(figId) && !!figureSize(figId) && (!!FIG_BY_ID.get(figId)!.graph || !!diagramUrl(figId));
}

interface Saved {
  list: Pin[];
  active: string;
  view: PinView;
}

/** Read a stored value (v: 2, or v: 1 migrated); anything else is an empty board. */
export function validate(v: unknown): Saved {
  const empty: Saved = { list: [], active: '', view: 'one' };
  const o = v as { v?: unknown; pins?: unknown; active?: unknown; view?: unknown } | null;
  if (!o || typeof o !== 'object' || (o.v !== 1 && o.v !== 2) || !Array.isArray(o.pins)) return empty;
  const v1 = o.v === 1;
  let list: Pin[] = [];
  const seen = new Set<string>();
  for (const p of o.pins as unknown[]) {
    const e = p as { k?: unknown; note?: unknown; fill?: unknown; zoom?: unknown } | null;
    if (!e || typeof e !== 'object' || typeof e.k !== 'string') continue;
    const id = pinFigId(e.k);
    if (!available(id) || seen.has(id)) continue;
    seen.add(id);
    list.push({ k: pinKey(id), note: e.note === true, fill: v1 ? e.zoom === true : e.fill === true });
    if (list.length >= MAX_PINS) break;
  }
  if (v1) {
    // v: 1 was newest first: the eight newest are kept, then the order turns
    // around and the newest is selected
    list = list.reverse();
    return { list, active: list.length ? list[list.length - 1].k : '', view: 'one' };
  }
  const want = typeof o.active === 'string' ? o.active : '';
  const active = list.some((p) => p.k === want) ? want : list.length ? list[list.length - 1].k : '';
  return { list, active, view: o.view === 'all' ? 'all' : 'one' };
}

const serial = (s: Saved) => JSON.stringify({ v: 2, pins: s.list, active: s.list.length ? s.active : '', view: s.view });

const initial = validate(readJSON(PINS_KEY));
// what storage holds as far as this tab knows: no write when nothing changed
// (a migrated v: 1 value is written back with the next change)
let lastRaw = serial(initial);

export const pins = createStore<PinsState>({ ...initial, undo: null });

let saveTimer: number | undefined;
pins.subscribe(() => {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    const raw = serial(pins.get());
    if (raw === lastRaw) return;
    lastRaw = raw;
    writeJSON(PINS_KEY, JSON.parse(raw));
  }, 150);
});

// A second tab of the same file: take its list as it is saved. The selection
// follows only when the list itself changed (a new pin there is selected
// here too); the view stays this tab's own.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== PINS_KEY) return;
    let next: Saved = { list: [], active: '', view: 'one' };
    try {
      next = e.newValue ? validate(JSON.parse(e.newValue)) : next;
    } catch {
      /* malformed: an empty board */
    }
    const cur = pins.get();
    const sameList = JSON.stringify(next.list) === JSON.stringify(cur.list);
    const merged: Saved = {
      list: next.list,
      active: sameList && next.list.some((p) => p.k === cur.active) ? cur.active : next.active,
      view: cur.view,
    };
    // taking the other tab's list is not a change of ours: nothing to write back
    lastRaw = serial(merged);
    if (serial(merged) === serial(cur)) return;
    setList(merged.list, merged.active);
  });
}

// The side panel opens or closes when the first pin comes or the last one
// goes: the anchor guard keeps the block being read where it is on screen.
function setList(list: Pin[], active: string, extra: Partial<PinsState> = {}) {
  const before = pins.get().list.length > 0;
  if (before !== list.length > 0) keepPlace();
  const sel = list.some((p) => p.k === active) ? active : list.length ? list[list.length - 1].k : '';
  pins.set({ list, active: sel, ...extra });
}

export function pinCount(): number {
  return pins.get().list.length;
}

export function isPinned(figId: string): boolean {
  const k = pinKey(figId);
  return pins.get().list.some((p) => p.k === k);
}

/** Hook for the Pin buttons: whether this figure is pinned. */
export function usePinned(figId: string): boolean {
  const k = pinKey(figId);
  return useStore(pins, (s) => s.list.some((p) => p.k === k));
}

// The set removed when the board became empty (Unpin all, or the last pin),
// with its selection, kept in memory (not in storage) so Option Shift D can
// bring it back once. Any new pin discards it.
let kept: Saved | null = null;

const figLabel = (figId: string) => {
  const f = FIG_BY_ID.get(figId);
  return f ? `Figure ${f.n}` : 'Diagram';
};

const brings = (n: number) => `${altKey('D', true)} brings ${n === 1 ? 'it' : 'them'} back.`;

let undoTimer: number | undefined;
let undoTick = 0;
function setUndo(u: Omit<PinUndo, 'tick'> | null): Partial<PinsState> {
  window.clearTimeout(undoTimer);
  if (!u) return { undo: null };
  undoTimer = window.setTimeout(() => pins.set({ undo: null }), UNDO_MS);
  return { undo: { ...u, tick: ++undoTick } };
}

/** Pin or unpin a figure. Toasts for the keyboard route ('key'), the first pin hint, the limit and an emptied board. */
export function togglePin(figId: string, via: 'button' | 'key'): void {
  if (isPinned(figId)) {
    unpin(figId, via);
    return;
  }
  if (!available(figId)) return;
  const { list } = pins.get();
  if (list.length >= MAX_PINS) {
    toast(`All ${MAX_PINS} pins are in use. Unpin one first`);
    return;
  }
  kept = null;
  const k = pinKey(figId);
  setList([...list, { k, note: false, fill: false }], k, setUndo(null));
  clearHint('emptied');
  if (!settings.get().pinsHint) {
    settings.set({ pinsHint: true });
    // in the pin board, where the pin now is (PN3)
    panelSay(`Pinned diagrams stay here while you read. ${altKey('D')} pins the one you are reading`, 4000, 'pins');
  }
  // "Figure 1 pinned" is not said: the caption button reads Pinned and a tab appears (PN3)
}

/**
 * Unpin one figure. The selection moves to the tab that takes its place, else
 * the one before it. With pins left, the Undo chip shows; when the board
 * becomes empty, the panel foot reads "Figure 1 unpinned" with Undo for 6
 * seconds (lib/panelHint.ts; the top bar slot names Option Shift D instead
 * when the panel closed with it).
 */
export function unpin(figId: string, via: 'button' | 'key' = 'button'): void {
  const k = pinKey(figId);
  const { list, active, view } = pins.get();
  const at = list.findIndex((p) => p.k === k);
  if (at < 0) return;
  const rest = list.filter((p) => p.k !== k);
  if (!rest.length) {
    kept = { list, active, view };
    setList([], '', setUndo(null));
    // the panel foot says it, with Undo, where the pin was (SP3); the top bar slot if the panel closed
    emptiedSay(`${figLabel(figId)} unpinned`, EMPTY_TOAST_MS, `${figLabel(figId)} unpinned. ${brings(1)}`);
    return;
  }
  const sel = active === k ? (rest[at] || rest[at - 1]).k : active;
  setList(rest, sel, setUndo({ pin: list[at], at })); // the Undo chip says it (4.6)
}

/** The Undo chip: put the pin removed last back at its old place and select it. */
export function undoUnpin(): boolean {
  const u = pins.get().undo;
  if (!u) return false;
  const { list } = pins.get();
  const id = pinFigId(u.pin.k);
  if (!available(id) || list.some((p) => p.k === u.pin.k) || list.length >= MAX_PINS) {
    pins.set(setUndo(null));
    return false;
  }
  const next = [...list];
  next.splice(Math.min(u.at, next.length), 0, u.pin);
  setList(next, u.pin.k, setUndo(null));
  return true;
}

/** Drop the Undo chip (its timer ran out, or the reader moved on). */
export function dismissUndo(): void {
  if (pins.get().undo) pins.set(setUndo(null));
}

export function patchPin(figId: string, patch: Partial<Omit<Pin, 'k'>>): void {
  const k = pinKey(figId);
  const { list } = pins.get();
  if (!list.some((p) => p.k === k)) return;
  pins.set({ list: list.map((p) => (p.k === k ? { ...p, ...patch } : p)) });
}

/** Select a pinned diagram (its tab). */
export function selectPin(figId: string): void {
  const k = pinKey(figId);
  const s = pins.get();
  if (s.active === k || !s.list.some((p) => p.k === k)) return;
  pins.set({ active: k });
}

/** Option Shift [ and ]: the previous or next pinned diagram, wrapping. */
export function stepPin(d: 1 | -1): void {
  const { list, active } = pins.get();
  if (list.length < 2) return;
  const i = Math.max(0, list.findIndex((p) => p.k === active));
  pins.set({ active: list[(i + d + list.length) % list.length].k });
}

/** One or All view. */
export function setPinView(view: PinView): void {
  if (pins.get().view !== view) pins.set({ view });
}

export function togglePinView(): void {
  setPinView(pins.get().view === 'all' ? 'one' : 'all');
}

/** "Unpin all" and Option Shift D: clear the board, or bring the last removed set back once. */
export function unpinAllOrRestore(): void {
  const { list, active, view } = pins.get();
  if (list.length) {
    kept = { list, active, view };
    setList([], '', setUndo(null));
    const n = list.length;
    const what = n === 1 ? `${figLabel(pinFigId(list[0].k))} unpinned` : `${n} diagrams unpinned`;
    emptiedSay(what, EMPTY_TOAST_MS, `${what}. ${brings(n)}`);
    return;
  }
  if (kept && kept.list.length) {
    const back = kept.list.filter((p) => available(pinFigId(p.k))).slice(0, MAX_PINS);
    const sel = kept.active;
    const view0 = kept.view;
    kept = null;
    if (back.length) {
      setList(back, sel, { view: view0, ...setUndo(null) }); // the tabs come back; no status message (4.6)
      clearHint('emptied');
      return;
    }
  }
  toast('Nothing is pinned');
}

/** The figure of the visible view across the reading line, else the one whose edge is nearest to it. */
export function figureOnLine(): string | null {
  const bar = document.querySelector('.topbar');
  const top = bar ? bar.getBoundingClientRect().bottom : 0;
  const vh = window.innerHeight;
  const line = vh * SPY_LINE;
  let best: string | null = null;
  let bestD = Infinity;
  for (const el of Array.from(document.querySelectorAll<HTMLElement>('#main .fig-group[data-fig]'))) {
    // in a hidden view, or in a notes unit far from the screen (lib/units.ts:
    // measuring it would lay the whole unit out)
    if (!onScreenUnit(el, 0)) continue;
    if (!el.getClientRects().length) continue; // not drawn (a closed solution)
    const r = el.getBoundingClientRect();
    if (r.bottom <= top || r.top >= vh || !r.height) continue;
    const d = r.top <= line && r.bottom >= line ? 0 : Math.min(Math.abs(r.top - line), Math.abs(r.bottom - line));
    if (d < bestD) {
      bestD = d;
      best = el.dataset.fig || null;
    }
  }
  return best;
}

/** Option D in the notes: pin or unpin the diagram on the reading line (or the one open large). */
export function pinFigureOnLine(): void {
  const id = figureOnLine();
  if (!id) {
    toast('No diagram here to pin');
    return;
  }
  togglePin(id, 'key');
}
