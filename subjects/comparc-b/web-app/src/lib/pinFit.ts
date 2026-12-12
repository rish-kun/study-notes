// Sizes of pinned diagrams in the pin board (components/PinShelf.tsx), as
// pure functions so lib/pinFit.check.ts can test them with plain node. No
// imports: any module (and node) can load this file.
//
// Units: a diagram's natural size is in pt (diagramSize in lib/content.ts);
// on screen 1 pt drawn at 1 px is scale 1. The board never draws a diagram
// above MAX_SCALE px per pt.
//
// The stage is the paper box around the picture: 6px of padding on every
// side (its 1px edge is an inset shadow, so it takes no space), hence the
// picture box is the stage minus PAD in each direction.

/** Stage padding, both axes together (6px on each side). */
export const PAD = 12;
/** Largest drawing scale on the board, px per pt. */
export const MAX_SCALE = 2;
/** Fill height is offered when the fitted picture draws below this scale... */
export const FILL_BELOW = 1.2;
/** ...and filling the height would make it at least this much larger. */
export const FILL_GAIN = 1.15;
/** Height of a pane's one line head in All view. */
export const HEAD_ALL = 32;
/** In All view a picture shrinks no further than max(MIN_PIC, MIN_SHARE x natural height). */
export const MIN_PIC = 72;
export const MIN_SHARE = 0.6;

export interface Box {
  w: number;
  h: number;
}

export interface Fit extends Box {
  /** px per pt of the fitted picture */
  scale: number;
  /** the picture with Fill height on, or null when filling does not help */
  fill: (Box & { scale: number }) | null;
}

/**
 * One view: the picture fitted into a stage of stageW by stageH px (its
 * border box), aspect kept, centred by the caller.
 * width = min(stage width - 12, 2 x natural width, (stage height - 12) x aspect).
 * Fill height: as tall as the stage allows (at most 2 px per pt), offered
 * when the fitted scale is under 1.2 and filling enlarges it by 15 percent.
 */
export function fitOne(stageW: number, stageH: number, w: number, h: number): Fit {
  if (!(w > 0) || !(h > 0)) return { w: 0, h: 0, scale: 0, fill: null };
  const ar = w / h;
  const fw = Math.max(0, Math.min(stageW - PAD, MAX_SCALE * w, (stageH - PAD) * ar));
  const scale = fw / w;
  let fill: Fit['fill'] = null;
  const fillH = Math.max(0, Math.min(stageH - PAD, MAX_SCALE * h));
  const fillW = fillH * ar;
  if (fw > 0 && scale < FILL_BELOW && fillW >= FILL_GAIN * fw) fill = { w: fillW, h: fillH, scale: fillH / h };
  return { w: fw, h: fw / ar, scale, fill };
}

export interface StackItem extends Box {
  /** height of anything else in the pane besides the head and the stage (an open explanation), px */
  extra?: number;
}

export interface Stack {
  /** the picture of each pane, in order */
  pics: Box[];
  /** the whole height of each pane: head, stage (picture + PAD) and extra */
  panes: number[];
  /** sum of the pane heights */
  total: number;
  /** true only when even the smallest pictures do not fit: the board scrolls */
  scroll: boolean;
}

/**
 * All view: share boardH px of height among the panes of a board paneW px
 * wide (the stage's width), so that no picture is clipped.
 * 1. each pane wants its picture at full width (at most 2 px per pt), plus PAD and its head;
 * 2. if the wants fit, every pane gets what it wants and the rest stays empty;
 * 3. otherwise the pictures shrink in proportion, each no further than
 *    max(72px, 0.6 x natural height) (never above what it wants);
 * 4. only when even those minimums do not fit does the board scroll.
 * Picture heights are whole pixels, rounded down, so the panes never exceed the room.
 */
export function allocStack(boardH: number, paneW: number, sizes: StackItem[]): Stack {
  const ok = sizes.map((s) => s.w > 0 && s.h > 0);
  const want = sizes.map((s, i) => (ok[i] ? Math.max(0, Math.min(paneW - PAD, MAX_SCALE * s.w)) / (s.w / s.h) : 0));
  const floor = sizes.map((s, i) => Math.min(want[i], Math.max(MIN_PIC, MIN_SHARE * s.h)));
  const fixed = sizes.reduce((a, s) => a + HEAD_ALL + PAD + Math.max(0, s.extra || 0), 0);
  const room = boardH - fixed;
  const sum = (xs: number[]) => xs.reduce((a, x) => a + x, 0);
  let picH: number[];
  if (sum(want) <= room) picH = want;
  else if (sum(floor) >= room) picH = floor;
  else {
    // the factor f in [0, 1] with sum(max(floor, f x want)) = room
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 40; k++) {
      const f = (lo + hi) / 2;
      if (sum(want.map((x, i) => Math.max(floor[i], f * x))) > room) hi = f;
      else lo = f;
    }
    picH = want.map((x, i) => Math.max(floor[i], lo * x));
  }
  const hs = picH.map((x) => Math.floor(x + 1e-6));
  const pics = hs.map((h, i) => (ok[i] ? { w: (h * sizes[i].w) / sizes[i].h, h } : { w: 0, h: 0 }));
  const panes = sizes.map((s, i) => HEAD_ALL + PAD + Math.max(0, s.extra || 0) + hs[i]);
  const total = sum(panes);
  return { pics, panes, total, scroll: total > boardH + 0.5 };
}

/* ------------------------------------------------- One view, the tool row */

// The tool row of a One view pane (styles/pins.css .pin-tools): labelled text
// buttons (Explanation, Open large, Show in notes), then the icons at the
// right end (Fill height if offered, then Unpin, or Keep and Hide on the
// section pin). The row may never be wider than the pane: at 1280 px a
// section pin with Fill height drew Keep and Hide past the window's right
// edge (TOC C QA, F3), because the long labels were kept down to a fixed
// 380 px whatever the number of icons. The widths below are the CSS boxes
// at the UI font (0.78rem semibold of a 16px root; the text size setting
// changes only the notes text); label widths are measured with a little to
// spare. The CSS also lets a labelled button shrink, so an error of a few
// px truncates a label and never pushes an icon out.

/** .pin-tools padding, 12px left and 10px right. */
export const TOOL_PAD = 22;
/** Flex gap between the row's items (each text button, the icon group). */
export const TOOL_GAP = 2;
/** One .pin-icon button. */
export const TOOL_ICON = 28;
/** A .pin-btn without its label: 6px + 14px icon + 8px padding + 2px border. */
export const TOOL_BARE = 30;
/** The 5px gap between a .pin-btn's icon and its label. */
export const TOOL_LABEL_GAP = 5;

export type ToolText = 'note' | 'large' | 'source';
export type ToolLabels = 'long' | 'short' | 'none';

/** Label widths in px: [long, short] ("Explanation" and "Note", and so on). */
export const TOOL_LABEL_W: Record<ToolText, [number, number]> = {
  note: [72, 32],
  large: [66, 36],
  source: [86, 54],
};

/** Width the tool row needs, padding included, with the given labels. */
export function toolRowWidth(texts: ToolText[], icons: number, labels: ToolLabels): number {
  const btn = (t: ToolText) => TOOL_BARE + (labels === 'none' ? 0 : TOOL_LABEL_GAP + TOOL_LABEL_W[t][labels === 'long' ? 0 : 1]);
  const items = texts.length + (icons > 0 ? 1 : 0);
  return TOOL_PAD + texts.reduce((a, t) => a + btn(t), 0) + Math.max(0, items - 1) * TOOL_GAP + Math.max(0, icons) * TOOL_ICON;
}

/**
 * The labels of a tool row rowW px wide (its client width, padding
 * included): the long ones when they fit, else the short ones, else none
 * (icons only; every button keeps its aria-label). An unmeasured row (0)
 * keeps the long labels.
 */
export function toolLabels(rowW: number, texts: ToolText[], icons: number): ToolLabels {
  if (!(rowW > 0)) return 'long';
  if (toolRowWidth(texts, icons, 'long') <= rowW) return 'long';
  if (toolRowWidth(texts, icons, 'short') <= rowW) return 'short';
  return 'none';
}
