// One figure: the diagram, its caption bar and its "Reading the diagram" note.
// Split out of Render.tsx so that the figure work can change it on its own.
//
// Layout (WP-C). Most diagrams are wide and short (frame traces, timelines,
// disk charts). Beside a note they would be drawn at about 1.2 px per pt, so
// the layout is chosen per figure from its natural size:
//   split  diagram and note side by side, used only when the diagram column
//          still draws the figure at 1.5 px per pt or more and the figure is
//          not a long strip;
//   stack  diagram across the whole card (up to 2 px per pt), note below it,
//          in two columns only when it has two or more blocks and is long.
// In the dark theme the image is the dark palette of lib/figTone.ts (diagram
// style "Dark") or the dimmed paper ("Paper"); see lib/figPrefs.ts.
// `:::diagram <id> layout=split|stack` overrides the choice.

import type { CSSProperties } from 'react';
import { diagramSize, diagramUrl } from '../lib/content';
import { markTone, useDiagramTone } from '../lib/figPrefs';
import { plainBlocks } from '../lib/parser';
import type { Block } from '../lib/parser';
import { ui } from '../lib/store';
import { togglePin, usePinned } from '../lib/pins';
import { keyHint } from '../lib/keys';
import { IconExpand, IconPin } from './Icons';
import { Blocks, Inl } from './Render';

type FigureBlock = Extract<Block, { t: 'figure' }>;
export type FigLayout = 'split' | 'stack';

/** Width of the diagram column of a 980px card at the wide split, minus its padding. */
const SIDE_COLUMN = 616;
/** Smallest drawing scale (px per pt) a diagram may have beside its note. */
const MIN_SIDE_SCALE = 1.5;
/** Strips wider than this ratio always stack, even when small. */
const MAX_SIDE_ASPECT = 3.2;
/** A note is set in two columns under a stacked figure only when it has at
 *  least this many blocks and more than LONG_NOTE characters of plain text
 *  (contract K6): a single paragraph always reads in one column. */
const MIN_NOTE_BLOCKS = 2;
const LONG_NOTE = 900;

export function figureLayout(b: FigureBlock, size: { w: number; h: number } | null, hasExplain: boolean): FigLayout {
  const forced = b.opts && b.opts.layout;
  if (hasExplain && (forced === 'split' || forced === 'stack')) return forced;
  if (!hasExplain || !size || !size.w || !size.h) return 'stack';
  const sideScale = SIDE_COLUMN / size.w;
  return sideScale >= MIN_SIDE_SCALE && size.w / size.h < MAX_SIDE_ASPECT ? 'split' : 'stack';
}

export function noteColumns(explain: Block[] | null): 1 | 2 {
  if (!explain || explain.length < MIN_NOTE_BLOCKS) return 1;
  // tables and code do not break well across columns
  if (explain.some((x) => x.t === 'table' || x.t === 'code')) return 1;
  return plainBlocks(explain).length > LONG_NOTE ? 2 : 1;
}

// Pin or unpin this diagram in the side panel (lib/pins.ts, components/PinShelf.tsx).
function PinButton({ figId, label }: { figId: string; label: string }) {
  const pinned = usePinned(figId);
  return (
    <button
      type="button"
      className="fig-pin"
      data-pin-for={figId}
      aria-pressed={pinned}
      aria-label={`Pin ${label} to the side panel`}
      title={pinned ? `Unpin this diagram (${keyHint('d')})` : `Keep this diagram in the side panel (${keyHint('d')})`}
      onClick={() => togglePin(figId, 'button')}
    >
      <IconPin filled={pinned} />
      <span aria-hidden="true">{pinned ? 'Pinned' : 'Pin'}</span>
    </button>
  );
}

export function Figure({ b, id }: { b: FigureBlock; id?: string }) {
  const tone = useDiagramTone();
  const url = diagramUrl(b.id, tone);
  const size = diagramSize(b.id);
  const label = b.n ? `Figure ${b.n}` : 'Figure';
  const hasExplain = !!b.explain && b.explain.length > 0;
  const layout = figureLayout(b, size, hasExplain);
  const cols = layout === 'stack' ? noteColumns(b.explain) : 1;
  // kept for the older aspect rules in styles.css
  const aspect = size && size.w / size.h > 2.4 ? 'wide' : 'std';
  const open = () => b.n && ui.set({ lightbox: b.n });
  const vars = size
    ? ({ '--dw': size.w.toFixed(1), '--dh': size.h.toFixed(1) } as CSSProperties)
    : undefined;
  return (
    <div
      id={id}
      className={'fig-group' + (hasExplain && layout === 'split' ? ' fig-split' : '')}
      data-fig={b.id || undefined}
      data-aspect={aspect}
      data-layout={layout}
      data-cols={cols === 2 ? '2' : undefined}
      style={vars}
    >
      <figure className="fig" id={id ? `fig-${b.id}` : undefined}>
        <div className="fig-paper">
          {url && size ? (
            <div className="fig-stage">
              <div className="fig-scroll">
                <img
                  src={url}
                  alt={b.captionText || label}
                  title={hasExplain ? 'Open the diagram with its explanation' : 'Enlarge'}
                  loading="lazy"
                  decoding="async"
                  width={Math.round(size.w * 2)}
                  height={Math.round(size.h * 2)}
                  onClick={open}
                  onLoad={markTone(tone)}
                />
              </div>
            </div>
          ) : (
            <p className="fig-missing">
              Diagram <code>{b.id || 'unknown'}</code> is not available in this build.
            </p>
          )}
        </div>
        <figcaption>
          <span className="fig-n">{label}</span>
          <span className="fig-cap">
            <Inl nodes={b.caption} />
          </span>
          {url && size && !!b.n && <PinButton figId={b.id} label={label} />}
          {url && size && (
            <button
              type="button"
              className="fig-expand"
              aria-label={hasExplain ? `Expand ${label} with its explanation` : `Expand ${label}`}
              aria-haspopup="dialog"
              title="Open larger, with zoom"
              onClick={open}
            >
              <IconExpand />
              <span aria-hidden="true">Expand</span>
            </button>
          )}
        </figcaption>
      </figure>
      {hasExplain && (
        <div className="explain" role="note" aria-label={`Reading the diagram, ${label}`}>
          <p className="explain-label">Reading the diagram</p>
          <Blocks blocks={b.explain!} nested />
        </div>
      )}
    </div>
  );
}
