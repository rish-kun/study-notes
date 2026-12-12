// The side panel's layout function (UI proposal b.2 and c.2), pure and
// without imports, so that src/lib/panel.check.ts and a browser tester can
// run the very same code. lib/panel.ts applies the results to the page; CSS
// only consumes them (styles/panel.css).
//
//   W   document.documentElement.clientWidth (a classic scrollbar already
//       subtracted)
//   fs  the body size in px: 16, 17.5 or 19.5

export const SIDE = 308; // the contents rail
export const PAD = 28; // left pad of the notes beside the rail
export const GAP = 28; // between the reading area and the panel
export const P_MIN = 320;
export const P_COMFY = 360;
export const P_CAP = 880;
export const FOOT = 44; // the pin strip or the empty foot
export const TOPBAR = 52;
export const ROW_HIT = 9; // the row divider's height
export const ROW_MIN = 196; // the slide region keeps 96px of picture
export const BOARD_MIN = 150; // the pin board keeps this much under the row divider
export const BAR_H = 58; // the slide folded to its bar
export const SNAP = 8; // a drag within this many px of the automatic width snaps to it
export const FOLD_PAST = 40; // px past the minimum that fold the slide to its bar

/** The automatic panel width (b.2): the larger of 30.5 percent of the window and what full width cards leave, up to 720. */
export function autoWidth(W: number, side: number, fs: number): number {
  const card = 56 * fs;
  let p = Math.min(720, Math.max(360, 0.305 * W, W - side - card - GAP - 80));
  // card snap: give up at most 6 percent of the panel if that brings the cards to full width
  const read = W - side - PAD - GAP - p;
  if (read < card && W - side - PAD - GAP - 0.94 * p >= card) p = W - side - PAD - GAP - card;
  return Math.round(p);
}

export interface PanelLayout {
  three: boolean; // contents rail, notes, panel
  folded: boolean; // the contents are not a permanent rail
  tight: boolean; // the automatic fold (two columns with Focus off)
  p: number; // panel width
  auto: number; // the automatic width at this window
  min: number;
  max: number;
  padL: number; // left pad of the notes
  right: number; // gap between the panel and the window's right edge
  read: number; // width of the reading area
  extra: number; // always 0: the notes are never wider beside the panel than without it (user decision 2026-12-07)
}

/** Everything the layout needs (b.2). savedW is the reader's width in px, or null for automatic. */
export function panelLayout(W: number, fs: number, focus: boolean, savedW: number | null): PanelLayout {
  const card = 56 * fs;
  const measure = 35 * fs;
  const read3 = 45 * fs;
  // three columns only if the notes keep read3 beside a comfortable panel
  const three = !focus && W - SIDE - PAD - GAP - read3 >= P_COMFY;
  const side = three ? SIDE : 0;
  const max = Math.floor(Math.min(P_CAP, 0.55 * W, W - side - PAD - GAP - (three ? read3 : measure)));
  // The notes keep the widths they have without the panel (cards 56em, prose
  // 35em; user decision 2026-12-07, replacing "the notes take the spare
  // width", which made a table wider beside the slides than without them).
  // The panel takes whatever full width cards leave: that width is both the
  // automatic width (when larger) and the narrowest a drag can make it, since
  // a narrower panel would only leave empty space beside the notes.
  const fill = Math.floor(Math.min(max, W - side - PAD - GAP - card));
  const min = Math.max(P_MIN, fill);
  const auto = Math.max(min, Math.min(autoWidth(W, side, fs), max));
  const p = Math.max(min, Math.min(max, savedW == null ? auto : savedW));
  // The notes start at the left pad and the panel sits flush right. Past the
  // panel's cap (very wide windows) the reading column centres in what is left.
  const padL = PAD;
  const right = 0;
  const read = W - side - padL - GAP - p - right;
  return { three, folded: !three, tight: !three && !focus, p, auto, min, max, padL, right, read, extra: 0 };
}

/** The smallest window width at which three columns fit, for a body size. */
export function threeFrom(fs: number): number {
  return Math.ceil(SIDE + PAD + GAP + 45 * fs + P_COMFY);
}

export interface RowLayout {
  slideH: number; // height of the slide region
  bar: boolean; // folded to its bar
  auto: number;
  min: number;
  max: number;
  inner: number; // the panel height above the foot
}

/** Slide height against the pin board (c.2). Hp is the panel height (window height minus 52), p the panel width, ar the slide aspect. */
export function rowLayout(Hp: number, p: number, ar: number, share: number | null, bar: boolean): RowLayout {
  const inner = Hp - FOOT; // above the foot
  const natural = Math.min(inner, Math.round((p - 34) / ar) + 100); // the slide at full panel width
  const min = ROW_MIN;
  const max = Math.max(min, Math.min(natural, inner - ROW_HIT - BOARD_MIN));
  const auto = Math.min(natural, Math.round(0.58 * inner), max);
  if (bar) return { slideH: BAR_H, bar: true, auto, min, max, inner };
  const h = Math.max(min, Math.min(max, share == null ? auto : Math.round(share * inner)));
  return { slideH: h, bar: false, auto, min, max, inner };
}

/** The panel width a drag asks for: clamped to the layout's limits, snapped to the automatic width within SNAP px. */
export function dragWidth(want: number, L: Pick<PanelLayout, 'min' | 'max' | 'auto'>): { w: number; snapped: boolean } {
  const w = Math.round(Math.max(L.min, Math.min(L.max, want)));
  if (Math.abs(w - L.auto) <= SNAP) return { w: L.auto, snapped: true };
  return { w, snapped: false };
}

/** The slide height a row drag asks for: clamped, or folded to the bar when pulled FOLD_PAST px above the minimum. */
export function dragHeight(want: number, R: Pick<RowLayout, 'min' | 'max'>): { h: number; bar: boolean } {
  if (want < R.min - FOLD_PAST) return { h: BAR_H, bar: true };
  return { h: Math.round(Math.max(R.min, Math.min(R.max, want))), bar: false };
}

/** One ⌥ wheel event as px (c.4): line mode times 16, page mode times the given page size, clamped to 64. */
export function wheelPx(delta: number, mode: number, page = 800): number {
  const px = mode === 1 ? delta * 16 : mode === 2 ? delta * page : delta;
  return Math.max(-64, Math.min(64, px));
}

/**
 * All view beside the slide (acceptance report problem 5): when the stack of
 * panes wants more height than the board has, the slide lends it height, down
 * to its minimum and never below. `room` is the board's height plus the slide
 * region's height (constant while only the row divider moves), `want` the
 * height the panes want at full width (allocStack with unlimited room). The
 * user's own split is not changed: One view shows it again.
 */
export function squeezeForStack(R: RowLayout, room: number, want: number): RowLayout & { squeezed: boolean } {
  if (R.bar || !(room > 0) || !(want > 0)) return { ...R, squeezed: false };
  const fit = Math.floor(room - want);
  if (fit >= R.slideH) return { ...R, squeezed: false };
  return { ...R, slideH: Math.max(R.min, fit), squeezed: true };
}

export type LinePick = { i: number; keep: 'top' } | { i: number; keep: 'share'; frac: number } | null;

/**
 * The block to keep on screen across a change of the side panel (UI proposal
 * f.12, lib/anchor.ts): the block on the reading line `line`, given the tops
 * and bottoms of the blocks in document order. Its top is kept when it starts
 * below the top bar (`bar`); a block that also straddles the bar keeps the
 * share of it above the line. In a gap between blocks, the next block's top
 * (when it starts above `vh`). null: nothing on screen.
 */
export function pickLineBlock(blocks: { top: number; bottom: number }[], bar: number, line: number, vh: number): LinePick {
  let at = -1;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].top <= line) at = i;
    else break;
  }
  if (at >= 0 && blocks[at].bottom > line) {
    const b = blocks[at];
    if (b.top >= bar) return { i: at, keep: 'top' };
    const h = b.bottom - b.top;
    return { i: at, keep: 'share', frac: h > 0 ? (line - b.top) / h : 0 };
  }
  const next = at + 1;
  if (next < blocks.length && blocks[next].top < vh) return { i: next, keep: 'top' };
  return null;
}
