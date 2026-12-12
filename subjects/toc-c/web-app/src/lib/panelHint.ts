// Messages that belong to the side panel (finesse SP2, SP3, PN3 and the
// placement rule "a message appears where its subject lives"): the first run
// hints of the slides and of the panel, the first pin hint, a blocked pop-up,
// and the line after the last unpin with its Undo. They show inside the panel,
// never over the reading column, on the timers the toasts used.
//
//   slide   one line under the slide's state row (SlideRail.tsx)
//   pins    one line at the panel's foot: under the pin tabs (PinShelf.tsx),
//           or in the empty foot when nothing is pinned (SidePanel.tsx)
//   emptied the panel foot after the last unpin: "Figure 1 unpinned" with
//           Undo (SidePanel.tsx); Undo brings the pins back (lib/pins.ts)
//   hidden  after Hide on a section pin (lib/sectionPins.ts): "Figure 23
//           hidden for this passage" with Show, at the board's hint line
//           (PinShelf.tsx) or in the empty foot (SidePanel.tsx)
//
// When the place a message names is not on screen (no slide in the panel, or
// the panel closed), it goes to the other line, else to the top bar status
// slot (toast), so it is never lost. lib/panel.ts registers the probe that
// says what the panel shows (no import of it here: panel.ts imports pins.ts,
// which imports this file); panelShows() lets lib/sectionPins.ts read it too.

import { createStore, toast } from './store';

export interface PanelHintState {
  slide: string;
  pins: string;
  emptied: string; // "Figure 1 unpinned" or "3 diagrams unpinned"; '' when none
  hidden: string; // "Figure 23 hidden for this passage"; '' when none
}

type Line = keyof PanelHintState;

export const panelHints = createStore<PanelHintState>({ slide: '', pins: '', emptied: '', hidden: '' });

let probe: () => { open: boolean; slide: boolean } = () => ({ open: false, slide: false });
/** lib/panel.ts: what the side panel shows right now. */
export function setPanelProbe(fn: () => { open: boolean; slide: boolean }): void {
  probe = fn;
}

/** What the side panel shows right now: open, and whether the slide card is in it. */
export function panelShows(): { open: boolean; slide: boolean } {
  const p = probe();
  return { open: p.open, slide: p.slide };
}

const timers: Record<Line, number | undefined> = { slide: undefined, pins: undefined, emptied: undefined, hidden: undefined };

function show(which: Line, msg: string, ms: number): void {
  window.clearTimeout(timers[which]);
  panelHints.set({ [which]: msg } as Partial<PanelHintState>);
  timers[which] = window.setTimeout(() => {
    timers[which] = undefined;
    if (panelHints.get()[which] === msg) panelHints.set({ [which]: '' } as Partial<PanelHintState>);
  }, ms);
}

/**
 * Says msg in the side panel for ms milliseconds: under the slide when one is
 * shown and `prefer` is 'slide', else at the panel's foot, else (panel
 * closed) in the top bar slot as `fallback`.
 */
export function panelSay(msg: string, ms = 2800, prefer: 'slide' | 'pins' = 'slide', fallback = msg): void {
  const p = probe();
  if (prefer === 'slide' && p.slide) show('slide', msg, ms);
  else if (p.open) show('pins', msg, ms);
  else toast(fallback, ms);
}

/** After the last unpin: the panel foot reads msg with Undo, else the top bar slot reads fallback. */
export function emptiedSay(msg: string, ms: number, fallback: string): void {
  if (probe().open) show('emptied', msg, ms);
  else toast(fallback, ms);
}

/** After Hide on a section pin: the panel reads msg with Show for ms, else (the panel closed with it) the top bar slot reads fallback for fallbackMs. */
export function hiddenSay(msg: string, ms: number, fallback: string, fallbackMs: number): void {
  if (probe().open) show('hidden', msg, ms);
  else toast(fallback, fallbackMs);
}

/** Clears one line now (Undo was used, or a pin came back). */
export function clearHint(which: Line): void {
  window.clearTimeout(timers[which]);
  timers[which] = undefined;
  if (panelHints.get()[which]) panelHints.set({ [which]: '' } as Partial<PanelHintState>);
}

/** Whether a panel line is showing (the one time hints of lib/panel.ts wait for it). */
export function panelBusy(): boolean {
  const s = panelHints.get();
  return !!(s.slide || s.pins || s.hidden);
}
