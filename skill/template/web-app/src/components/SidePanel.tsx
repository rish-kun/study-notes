// The side panel on the right (UI proposal b.1, c.1, c.2): the column
// divider on its left edge, then the panel itself with, top to bottom, the
// slide card (or the "separate window" line), the row divider (only while the
// slide and at least one pin share the panel), the pin board slot and, with
// no pins, an empty 44px foot. A section pin (lib/sectionPins.ts) counts as a
// pin here: it is a pane of the board. lib/panel.ts decides the sizes; this
// component only renders what the panel store says and wires the dividers.

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ui, useStore } from '../lib/store';
import {
  heightTo,
  nudgeHeight,
  nudgeWidth,
  onPanelWheel,
  panel,
  resetHeight,
  resetWidth,
  startColDrag,
  startRowDrag,
  widthTo,
} from '../lib/panel';
import { altKey } from '../lib/keys';
import { motionOK } from '../lib/motion';
import { panelKey } from '../lib/panelFocus';
import { AwayLine, OutLine, PinFoldLine, PinsFoldedChip, SlideCard } from './SlideRail';
import { PinShelf } from './PinShelf';
import { panelHints } from '../lib/panelHint';
import { unpinAllOrRestore } from '../lib/pins';
import { showSectionPinAgain } from '../lib/sectionPins';

const COL_TITLE = 'Drag to resize, double click to reset';
const ROW_TITLE = 'Drag to resize, double click to reset';

/**
 * The panel's foot while nothing is pinned (finesse SP3): one quiet line that
 * says what the space is for, a panel message (lib/panelHint.ts), for the
 * Undo period after the last unpin "Figure 1 unpinned" with Undo, where the
 * pin was, or after Hide on a section pin "Figure 23 hidden for this passage"
 * with Show.
 */
function PanelFoot() {
  const emptied = useStore(panelHints, (s) => s.emptied);
  const msg = useStore(panelHints, (s) => s.pins);
  const hidden = useStore(panelHints, (s) => s.hidden);
  return (
    <div className="sp-foot">
      {hidden ? (
        <p className="pin-empty" role="status">
          <span className="pin-empty-text">{hidden}</span>
          <button type="button" className="pin-undo" title={`Show it again (${altKey('H')})`} onClick={showSectionPinAgain}>
            Show
          </button>
        </p>
      ) : emptied ? (
        <p className="pin-empty" role="status">
          <span className="pin-empty-text">{emptied}</span>
          <button
            type="button"
            className="pin-undo"
            title={`Pin again (${altKey('D', true)})`}
            onClick={() => unpinAllOrRestore()}
          >
            Undo
          </button>
        </p>
      ) : msg ? (
        <p className="pin-empty" role="status">
          <span className="pin-empty-text">{msg}</span>
        </p>
      ) : (
        <p className="pin-empty">
          <span className="pin-empty-text">Pin a diagram to keep it here ({altKey('D')})</span>
        </p>
      )}
    </div>
  );
}

function ColDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useStore(panel, (s) => s.L?.p ?? 0);
  const min = useStore(panel, (s) => s.L?.min ?? 0);
  const max = useStore(panel, (s) => s.L?.max ?? 0);

  // Option plus wheel directly over the divider (passive: false, so it can stop the page scroll)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      onPanelWheel(e, true);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    // Escape, and Shift Tab out of the panel: back to the reading position
    if (panelKey(e.nativeEvent, true)) return;
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const step = e.shiftKey ? 64 : 16;
    switch (e.key) {
      case 'ArrowLeft':
        nudgeWidth(-step);
        break;
      case 'ArrowRight':
        nudgeWidth(step);
        break;
      case 'Home':
        widthTo('max');
        break;
      case 'End':
        widthTo('min');
        break;
      case 'Enter':
        resetWidth();
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  return (
    <div
      ref={ref}
      className="sp-div-col"
      role="separator"
      aria-orientation="vertical"
      tabIndex={0}
      aria-label="Resize the side panel"
      aria-controls="side"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={p}
      aria-valuetext={`${p} pixels wide`}
      title={COL_TITLE}
      onPointerDown={(e) => {
        if (ref.current) startColDrag(e.nativeEvent, ref.current);
      }}
      onDoubleClick={resetWidth}
      onKeyDown={onKey}
    >
      <span className="sp-grip" aria-hidden="true" />
      {/* a visible name for the handle on hover and focus (UX round 1, finding 10) */}
      <span className="sp-grip-label" aria-hidden="true">
        Drag to resize
      </span>
    </div>
  );
}

function RowDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const h = useStore(panel, (s) => s.R?.slideH ?? 0);
  const bar = useStore(panel, (s) => s.R?.bar ?? false);
  const min = useStore(panel, (s) => s.R?.min ?? 0);
  const max = useStore(panel, (s) => s.R?.max ?? 0);

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const step = e.shiftKey ? 64 : 16;
    switch (e.key) {
      case 'ArrowUp':
        nudgeHeight(-step);
        break;
      case 'ArrowDown':
        nudgeHeight(step);
        break;
      case 'Home':
        heightTo('bar');
        break;
      case 'End':
        heightTo('max');
        break;
      case 'Enter':
        resetHeight();
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  return (
    <div
      ref={ref}
      className="sp-div-row"
      role="separator"
      aria-orientation="horizontal"
      tabIndex={0}
      aria-label="Resize the slide and the pinned diagrams"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={bar ? min : h}
      aria-valuetext={bar ? 'Slide picture hidden' : `Slide ${h} pixels tall`}
      title={ROW_TITLE}
      onPointerDown={(e) => {
        if (ref.current) startRowDrag(e.nativeEvent, ref.current);
      }}
      onDoubleClick={resetHeight}
      onKeyDown={onKey}
    >
      <span className="sp-grip" aria-hidden="true" />
    </div>
  );
}

/** The side panel; renders nothing while it is closed. */
export function SidePanel() {
  const open = useStore(panel, (s) => s.open);
  const slide = useStore(panel, (s) => s.slide);
  const out = useStore(panel, (s) => s.out);
  const away = useStore(panel, (s) => s.away);
  const study = useStore(ui, (s) => s.view !== 'notes');
  const pinsIn = useStore(panel, (s) => s.pinsIn);
  const row = useStore(panel, (s) => s.row);
  const bar = useStore(panel, (s) => !!s.R?.bar);
  const ref = useRef<HTMLElement>(null);

  // Option plus scroll anywhere over the panel
  useEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    const onWheel = (e: WheelEvent) => {
      onPanelWheel(e, false);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [open]);

  // the panel slides in from the right when it opens while the Slides or pin
  // switch motion runs (lib/slideSync.ts sets html[data-sl-anim]); not on load
  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    if (!document.documentElement.hasAttribute('data-sl-anim') || !motionOK()) return;
    try {
      const from = el.offsetWidth + (panel.get().L?.right ?? 0);
      el.animate([{ transform: `translateX(${from}px)` }, { transform: 'none' }], {
        duration: 220,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        id: 'side-panel-slide',
      });
    } catch {
      /* no Web Animations: the panel simply appears */
    }
  }, [open]);

  // closed: only the button that brings folded pins back (Practice, Revise)
  if (!open) return <PinsFoldedChip />;
  return (
    <>
      <ColDivider />
      <aside
        id="side"
        ref={ref}
        className="side"
        aria-label="Side panel"
        data-slide-bar={bar || undefined}
        onKeyDown={(e) => {
          panelKey(e.nativeEvent, false);
        }}
      >
        {slide ? (
          <div className="sp-slide">
            <SlideCard />
          </div>
        ) : out ? (
          <OutLine />
        ) : away ? (
          <AwayLine pinsToo={pinsIn} />
        ) : null}
        {row && <RowDivider />}
        {pinsIn && study && !away && <PinFoldLine />}
        {pinsIn ? (
          <div className="sp-board">
            <PinShelf />
          </div>
        ) : (
          <PanelFoot />
        )}
      </aside>
    </>
  );
}
