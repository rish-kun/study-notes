// The rules of the section pins (subjects/comparc-a/ratings/section-pins/SPEC.md,
// sections 3.2 to 3.5): which stretch the reading line is in, when the inline
// copy of the figure counts as seen, which figure the panel shows, and when a
// change may be applied. Pure, with no imports, so the node check
// (sectionPinsCore.check.ts) runs it as is; lib/sectionPins.ts is the tracker
// that feeds it the page.

export type SectionPinMode = 'off' | 'writer' | 'auto';

/** Legacy false keeps the feature off. Legacy true and new readers get Automatic. */
export function sectionPinMode(saved: unknown): SectionPinMode {
  if (saved === false || saved === 'off') return 'off';
  return saved === 'writer' ? 'writer' : 'auto';
}

/** px: a stretch is entered this far inside it and left this far outside it (a quarter of a stretch shorter than 4 * BAND). */
export const BAND = 24;
/** px per second over the last SPEED_WINDOW ms: above this nothing is applied. */
export const FAST = 2400;
/** ms a candidate must hold, while scrolling slower than FAST, before it is applied. */
export const DWELL = 180;
/** ms without scrolling that counts as rest. */
export const IDLE = 120;
/** ms the page must be still before a change that opens or closes the side panel. */
export const REST_PANEL = 250;
/** ms after a panel change the tracker caused during which only the reader's own input can cause another. */
export const SELF_HOLD = 400;
/** The inline copy counts as seen from this share of it on screen ... */
export const SEEN_ON = 0.85;
/** ... until less than this share is. */
export const SEEN_OFF = 0.6;
/** px: below this window width there is no side panel beside the notes, so nothing is shown. */
export const MIN_WIDTH = 1024;
/** ms of scroll samples for the speed. */
export const SPEED_WINDOW = 100;
/** ms after markJump during which the landing place is applied at once. */
export const JUMP_MS = 600;
/** ms of the pane's fade out (pin-out). */
export const LEAVE_MS = 120;

/** A measured stretch: its index in PIN_STRETCHES and its document y extent. Sorted by top. */
export interface Extent {
  i: number;
  top: number;
  bottom: number;
}

/** A stretch as measured on the page (document y), before extentsOf makes it an extent. */
export interface StretchBox {
  i: number;
  top: number; // top of its first pinned element
  bottom: number; // bottom of its last pinned element
  adj: boolean; // its first element directly follows the stretch before it (PinStretch.adj)
  lead?: number; // top of its own figure, when the figure is the element directly before the stretch
  next?: number; // top of the element directly after the stretch, when there is one
}

/**
 * The extents of the measured stretches (SPEC 3.1), in order, skipping any
 * that are out of order.
 *   - The bottom is the top of the element after the stretch (for a section,
 *     the next heading), so the gap above that element belongs to the stretch,
 *     as the text does (2.3: "to the next heading"). Leaving it 30px past
 *     the next heading and coming back 60px is coming back 30px inside it
 *     (check 99).
 *   - When the stretch's own figure is the element directly before it (its
 *     own section, or a lone marker under the figure), the top is the
 *     figure's top. The reading line is then inside the stretch while the
 *     inline figure scrolls away, so the seen rule (3.4: 60 percent off, 85
 *     on) makes the hand over, not the stretch's edge below the figure's note
 *     (check 105). The pinned copy is still never shown while the line is
 *     above the figure (2.3).
 *   - Neighbours touch: a stretch's bottom reaches the next one's top when
 *     the next one directly follows it, and never reaches into it.
 */
export function extentsOf(boxes: StretchBox[]): Extent[] {
  const out: Extent[] = [];
  const adj = new Set<number>();
  let prevTop = -Infinity;
  for (const b of boxes) {
    const top = b.lead !== undefined && b.lead < b.top ? b.lead : b.top;
    let bottom = Math.max(b.top, b.bottom);
    if (b.next !== undefined && b.next > bottom) bottom = b.next;
    if (top < prevTop) continue; // out of order (should not happen): skip
    prevTop = top;
    if (b.adj) adj.add(b.i);
    out.push({ i: b.i, top, bottom });
  }
  for (let k = 0; k + 1 < out.length; k++) {
    const a = out[k];
    const nx = out[k + 1];
    if (nx.i === a.i + 1 && adj.has(nx.i) && nx.top > a.bottom) a.bottom = nx.top;
    if (a.bottom > nx.top) a.bottom = Math.max(a.top, nx.top);
  }
  return out;
}

/** The band of a stretch: BAND, or a quarter of its height when it is shorter than 4 * BAND. */
export function bandOf(e: Extent): number {
  const h = Math.max(0, e.bottom - e.top);
  return h < 4 * BAND ? h / 4 : BAND;
}

/** The stretch whose extent contains the line (index into PIN_STRETCHES), else -1. */
export function stretchAt(line: number, extents: Extent[]): number {
  let lo = 0;
  let hi = extents.length - 1;
  let last = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (extents[mid].top <= line) {
      last = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return last !== -1 && line <= extents[last].bottom ? extents[last].i : -1;
}

/**
 * The stretch being read (SPEC 3.2). `committed` is the stretch applied now
 * (-1 for none); `fresh` is the first look after load, after a jump has
 * landed, after coming back to Notes or after the switch was turned on.
 *   1. fresh: the stretch that contains the line, else none; no band.
 *   2. the committed stretch stays while the line is no more than its band outside it.
 *   3. else the stretch that contains the line: taken at once coming from
 *      another stretch; coming from none, only once the line is its band inside it.
 *   4. else none.
 */
export function decide(committed: number, line: number, extents: Extent[], fresh: boolean): number {
  const at = stretchAt(line, extents);
  if (fresh) return at;
  if (committed >= 0) {
    const e = extents.find((x) => x.i === committed);
    if (e) {
      const b = bandOf(e);
      if (line >= e.top - b && line <= e.bottom + b) return committed;
    }
  }
  if (at < 0) return -1;
  if (committed >= 0) return at; // a neighbour takes over with no moment of none
  const e = extents.find((x) => x.i === at)!;
  const b = bandOf(e);
  return line - e.top >= b && e.bottom - line >= b ? at : -1;
}

/** The share (0 to 1) of a box between the bottom of the top bar and the bottom of the window (viewport coordinates). */
export function visibleShare(top: number, bottom: number, barBottom: number, vh: number): number {
  const h = bottom - top;
  if (!(h > 0)) return 0;
  const v = Math.min(bottom, vh) - Math.max(top, barBottom);
  return v > 0 ? Math.min(1, v / h) : 0;
}

/**
 * Whether the inline copy counts as seen (SPEC 3.4): from SEEN_ON until the
 * share falls under SEEN_OFF; between the two the state does not change. On
 * the first look at a figure (prev null) it is seen when SEEN_OFF or more of
 * it is on screen, so the pinned copy never shows beside an inline copy that
 * is still mostly in view.
 */
export function seenNext(prev: boolean | null, f: number): boolean {
  if (prev === null) return f >= SEEN_OFF;
  return prev ? f >= SEEN_OFF : f >= SEEN_ON;
}

/** The figure the panel shows (SPEC 3.5), '' for none. */
export function shownFig(o: { fig: string; on: boolean; wide: boolean; notes: boolean; seen: boolean; hidden: boolean }): string {
  return o.fig && o.on && o.wide && o.notes && !o.seen && !o.hidden ? o.fig : '';
}

/** A change of the shown figure opens or closes the side panel: nothing else (slide, reader's pins) keeps it open. */
export function togglesPanel(before: string, after: string, others: boolean): boolean {
  return !others && !!before !== !!after;
}

/**
 * When a change of the candidate may be applied (SPEC 3.3): 'now', 'wait'
 * (until the scroll slows; the idle evaluation comes by itself), or the ms
 * after which to look again.
 *   fresh, or a jump in the last JUMP_MS     now
 *   a change that opens or closes the panel  once the page has been still for
 *                                            REST_PANEL, and not within
 *                                            SELF_HOLD of a panel change the
 *                                            tracker caused unless the reader
 *                                            has scrolled since
 *   the page at rest (IDLE)                  now
 *   faster than FAST                         wait
 *   else                                     once the candidate has held for DWELL
 */
export function applyWhen(o: {
  fresh: boolean;
  jump: boolean;
  rest: boolean;
  speed: number;
  held: number;
  toggles: boolean;
  still: number;
  selfAgo: number;
  userSinceSelf: boolean;
}): 'now' | 'wait' | number {
  if (o.fresh || o.jump) return 'now';
  if (o.toggles) {
    let after = 0;
    if (o.selfAgo < SELF_HOLD && !o.userSinceSelf) after = SELF_HOLD - o.selfAgo;
    if (o.still < REST_PANEL) after = Math.max(after, REST_PANEL - o.still);
    return after > 0 ? after : 'now';
  }
  if (o.rest) return 'now';
  if (o.speed > FAST) return 'wait';
  return o.held >= DWELL ? 'now' : DWELL - o.held;
}
