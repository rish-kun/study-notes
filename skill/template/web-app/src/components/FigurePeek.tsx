import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent } from 'react';
import { DOC, diagramSize, diagramUrl } from '../lib/content';
import { ui, useStore } from '../lib/store';
import { figPrefs, markTone, setFigDark, useDiagramTone } from '../lib/figPrefs';
import { noteColumns } from './Figure';
import { goTo } from '../lib/nav';
import { togglePin, usePinned } from '../lib/pins';
import { altKey } from '../lib/keys';
import { Modal } from './Modal';
import { Blocks, Inl } from './Render';
import { IconClose, IconLeft, IconRight } from './Icons';
import { GraphView } from 'virtual:notes-graphs';

/* ------------------------------------------------------------ figure peek
   A near full viewport overlay for one diagram, with zoom and pan.
   Wide figures (ratio 2.2 or more) sit across the top with the note below;
   other figures sit left with the note in a 360px column on the right. The
   note can be hidden (Explanation, key n) so the diagram takes the whole panel.

   Zoom 1 means "fit the stage". The image sits in an overflow: auto stage
   and is drawn at fitWidth * zoom; panning is plain scrolling (wheel,
   trackpad, scrollbars) plus drag. Ctrl or Cmd + wheel and trackpad pinch
   zoom around the pointer, + - 0 from the keyboard, double click toggles
   fit and 2x. The native modal <dialog> traps focus, closes on Esc and
   returns focus to the control that opened it. */

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;
const STEPS = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5];
/** Space around the diagram inside the stage, in px. */
const PAD = 28;
/** Figures at least this wide for their height put the note underneath. */
const TOP_ASPECT = 2.2;

// whether the note is shown; remembered while the page is open
let notesPref = true;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
}

function IconMinus() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" focusable="false">
      <path d="M5 12h14" />
    </svg>
  );
}
function IconPlus() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" focusable="false">
      <path d="M5 12h14M12 5v14" />
    </svg>
  );
}

// FG3: the gesture hint is the zoom group's tooltip, and its description for screen readers
const ZOOM_HINT = 'Scroll with \u2318 or Ctrl held to zoom, drag to pan, double click for 2x';

export function FigurePeek() {
  const n = useStore(ui, (s) => s.lightbox);
  const figDark = useStore(figPrefs, (s) => s.dark);
  const total = DOC.figures.length;
  // keep showing the last figure while the dialog plays its exit animation
  const lastN = useRef<number | null>(null);
  if (n) lastN.current = n;
  const shownN = n ?? lastN.current;
  const fig = shownN ? DOC.figures[shownN - 1] || null : null;
  const close = () => ui.set({ lightbox: null });
  const step = (d: number) => {
    const cur = ui.get().lightbox;
    if (!cur || total < 2) return;
    ui.set({ lightbox: ((cur - 1 + d + total) % total) + 1 });
  };

  const tone = useDiagramTone();
  // a graph is redrawn at the stage's size: no zoom group, no Diagram style (ratings/graphs/SPEC.md 6)
  const isGraph = !!fig && !!fig.graph;
  const url = fig && !isGraph ? diagramUrl(fig.id, tone) : null;
  const size = fig && !isGraph ? diagramSize(fig.id) : null;
  const hasExplain = !!fig && !!fig.explain && fig.explain.length > 0;
  const arrange = size && size.w / size.h >= TOP_ASPECT ? 'top' : 'side';
  // same rule as the inline figure: two columns only for a long note of two or more blocks
  const longNote = hasExplain && noteColumns(fig!.explain) === 2;

  const [notes, setNotesState] = useState(notesPref);
  const setNotes = (v: boolean) => {
    notesPref = v;
    setNotesState(v);
  };
  const showNotes = hasExplain && notes;
  const pinned = usePinned(fig ? fig.id : '');
  const figIdRef = useRef('');
  figIdRef.current = fig ? fig.id : '';

  // FG4: no wrong first frame. A new figure stays transparent (its box
  // reserved) until its image for the current theme has loaded and been
  // marked (markTone), then the fig-xfade fade runs. Only if nothing has
  // loaded after 400ms does it show anyway, with the filter of figures.css.
  const [readyId, setReadyId] = useState('');
  const figId = fig ? fig.id : '';
  useEffect(() => {
    if (!figId || readyId === figId) return;
    const t = window.setTimeout(() => setReadyId(figId), 400);
    return () => window.clearTimeout(t);
  }, [figId, readyId]);

  /* ---------------------------------------------------- stage and fit size */
  const [zoom, setZoomState] = useState(1);
  const zoomRef = useRef(1);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const textRef = useRef<HTMLDivElement>(null);
  // the point of the image (as a fraction) that must stay under (px, py) after a zoom
  const pending = useRef<{ fx: number; fy: number; px: number; py: number } | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; sl: number; st: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const cleanup = useRef<(() => void) | null>(null);

  const fitW =
    box && size
      ? Math.max(40, Math.floor(Math.min(box.w - 2 * PAD, ((box.h - 2 * PAD) * size.w) / size.h)))
      : null;
  const imgW = fitW ? Math.round(fitW * zoom) : null;
  const imgH = imgW && size ? Math.round((imgW * size.h) / size.w) : null;
  const canPan = !!(box && imgW && imgH && (imgW + 2 * PAD > box.w + 1 || imgH + 2 * PAD > box.h + 1));

  const zoomTo = useCallback((target: number, at?: { px: number; py: number }) => {
    const z = clamp(Math.round(target * 100) / 100, MIN_ZOOM, MAX_ZOOM);
    if (z === zoomRef.current) return;
    const el = stageRef.current;
    const img = imgRef.current;
    if (el && img && img.offsetWidth > 0) {
      const px = at ? at.px : el.clientWidth / 2;
      const py = at ? at.py : el.clientHeight / 2;
      if (pending.current) {
        // several wheel events before the next render: keep the image point
        pending.current.px = px;
        pending.current.py = py;
      } else {
        pending.current = {
          fx: clamp((el.scrollLeft + px - img.offsetLeft) / img.offsetWidth, 0, 1),
          fy: clamp((el.scrollTop + py - img.offsetTop) / img.offsetHeight, 0, 1),
          px,
          py,
        };
      }
    }
    zoomRef.current = z;
    setZoomState(z);
  }, []);

  const zoomStep = (dir: 1 | -1) => {
    const z = zoomRef.current;
    const next = dir > 0 ? STEPS.find((s) => s > z + 0.001) : [...STEPS].reverse().find((s) => s < z - 0.001);
    zoomTo(next ?? (dir > 0 ? MAX_ZOOM : MIN_ZOOM));
  };

  // keep the pointer's point of the image in place after a zoom
  useLayoutEffect(() => {
    const p = pending.current;
    const el = stageRef.current;
    const img = imgRef.current;
    pending.current = null;
    if (!p || !el || !img) return;
    el.scrollLeft = img.offsetLeft + p.fx * img.offsetWidth - p.px;
    el.scrollTop = img.offsetTop + p.fy * img.offsetHeight - p.py;
  }, [zoom]);

  // a new figure (or a reopened peek) starts at fit, top left, note at the top
  useLayoutEffect(() => {
    if (!n) return;
    pending.current = null;
    zoomRef.current = 1;
    setZoomState(1);
    drag.current = null;
    setDragging(false);
    const el = stageRef.current;
    if (el) {
      el.scrollLeft = 0;
      el.scrollTop = 0;
    }
    if (textRef.current) textRef.current.scrollTop = 0;
  }, [n]);

  // the stage element: measure it (border box, so scrollbars never change the
  // fit) and take Ctrl or Cmd + wheel, which needs a non passive listener
  const setStage = useCallback(
    (el: HTMLDivElement | null) => {
      if (cleanup.current) {
        cleanup.current();
        cleanup.current = null;
      }
      stageRef.current = el;
      if (!el) return;
      const measure = () => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
      };
      measure();
      const onWheel = (e: WheelEvent) => {
        if (!(e.ctrlKey || e.metaKey)) return; // plain wheel pans by scrolling
        e.preventDefault();
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
        const d = clamp(e.deltaY * unit, -60, 60);
        const r = el.getBoundingClientRect();
        zoomTo(zoomRef.current * Math.exp(-d * 0.008), { px: e.clientX - r.left, py: e.clientY - r.top });
      };
      el.addEventListener('wheel', onWheel, { passive: false });
      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(measure);
        ro.observe(el);
      } else {
        window.addEventListener('resize', measure);
      }
      cleanup.current = () => {
        el.removeEventListener('wheel', onWheel);
        if (ro) ro.disconnect();
        else window.removeEventListener('resize', measure);
      };
    },
    [zoomTo],
  );
  useEffect(() => () => cleanup.current?.(), []);

  /* --------------------------------------------------------------- keys */
  useEffect(() => {
    if (!n) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      if (isTyping(e.target)) return;
      // Option D (or d): pin or unpin the figure shown
      if (!e.shiftKey && e.code === 'KeyD' && (e.altKey || e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        if (figIdRef.current) togglePin(figIdRef.current, 'key');
        return;
      }
      if (e.altKey) return;
      const k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowLeft') {
        // inside a zoomed stage the arrows scroll the diagram
        const t = e.target as HTMLElement | null;
        if (t && t.classList && t.classList.contains('peek-stage') && t.dataset.pan === '1') return;
        e.preventDefault();
        step(k === 'ArrowRight' ? 1 : -1);
      } else if (k === '+' || k === '=') {
        e.preventDefault();
        zoomStep(1);
      } else if (k === '-' || k === '_') {
        e.preventDefault();
        zoomStep(-1);
      } else if (k === '0') {
        e.preventDefault();
        zoomTo(1);
      } else if (k === 'n' || k === 'N') {
        e.preventDefault();
        setNotes(!notesPref);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n !== null]);

  /* ---------------------------------------------------------- drag to pan */
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el || e.button !== 0 || !canPan) return;
    // leave the scrollbars alone
    const r = el.getBoundingClientRect();
    if (e.clientX - r.left > el.clientWidth || e.clientY - r.top > el.clientHeight) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop, moved: false };
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* capture is a nicety */
    }
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = stageRef.current;
    if (!d || !el || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
    }
    el.scrollLeft = d.sl - dx;
    el.scrollTop = d.st - dy;
  };
  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    try {
      stageRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };
  const onDoubleClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (zoomRef.current > 1.001) zoomTo(1);
    else zoomTo(2, { px: e.clientX - r.left, py: e.clientY - r.top });
  };

  const pct = `${Math.round(zoom * 100)}%`;

  return (
    <Modal
      open={!!n && !!fig}
      onClose={close}
      label={fig ? `Figure ${fig.n}${hasExplain ? ' with its explanation' : ''}` : 'Figure'}
      className="peek peek-figure"
    >
      {fig && (
        <div className="peek-panel">
          <header className="peek-bar">
            <h2 className="peek-title">
              Figure {fig.n} <span className="peek-of">of {total}</span>
            </h2>
            <div className="peek-nav">
              <button
                type="button"
                className="icon-btn"
                aria-label="Previous figure"
                title="Previous figure (Left arrow)"
                onClick={() => step(-1)}
              >
                <IconLeft />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Next figure"
                title="Next figure (Right arrow)"
                onClick={() => step(1)}
              >
                <IconRight />
              </button>
            </div>

            {!isGraph && (
            <div className="peek-zoom" role="group" aria-label="Zoom" title={ZOOM_HINT} aria-describedby="peek-zoom-hint">
              <span id="peek-zoom-hint" className="sr-only">
                {ZOOM_HINT}
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Zoom out"
                title="Zoom out (minus key)"
                disabled={zoom <= MIN_ZOOM}
                onClick={() => zoomStep(-1)}
              >
                <IconMinus />
              </button>
              <output className="peek-pct" aria-live="polite" aria-label={`Zoom ${pct} of fit`}>
                {pct}
              </output>
              <button
                type="button"
                className="icon-btn"
                aria-label="Zoom in"
                title="Zoom in (plus key)"
                disabled={zoom >= MAX_ZOOM}
                onClick={() => zoomStep(1)}
              >
                <IconPlus />
              </button>
              <button
                type="button"
                className="peek-chip"
                title="Fit to the window (0)"
                disabled={zoom <= MIN_ZOOM}
                onClick={() => zoomTo(1)}
              >
                Fit
              </button>
            </div>
            )}

            {hasExplain && (
              <button
                type="button"
                className="peek-chip"
                aria-pressed={showNotes}
                title={showNotes ? 'Hide the explanation (n)' : 'Show the explanation (n)'}
                onClick={() => setNotes(!notes)}
              >
                Explanation
              </button>
            )}

            {/* FG2: one segmented choice, labelled as the Aa panel labels it */}
            {!isGraph && (
            <div className="peek-figstyle">
              <span className="peek-figstyle-label" id="peek-figstyle-label">
                Diagram style
              </span>
              <div className="seg" role="group" aria-labelledby="peek-figstyle-label">
                <button
                  type="button"
                  aria-pressed={figDark === 'invert'}
                  title="Light lines on the dark page"
                  onClick={() => setFigDark('invert')}
                >
                  Dark
                </button>
                <button
                  type="button"
                  aria-pressed={figDark === 'paper'}
                  title="Dark lines on paper"
                  onClick={() => setFigDark('paper')}
                >
                  Paper
                </button>
              </div>
            </div>
            )}

            {(isGraph || (url && size)) && (
              <button
                type="button"
                className="peek-chip peek-pin"
                aria-pressed={pinned}
                aria-label={`Pin Figure ${fig.n} to the side panel`}
                title={pinned ? `Unpin (${altKey('D')})` : `Pin to the side panel (${altKey('D')})`}
                onClick={() => togglePin(fig.id, 'button')}
              >
                {pinned ? 'Pinned' : 'Pin'}
              </button>
            )}

            <button
              type="button"
              className="peek-chip peek-go"
              onClick={() => {
                close();
                goTo(`fig-${fig.id}`, { focus: true });
              }}
            >
              Show in notes
            </button>
            <button type="button" className="icon-btn" aria-label="Close" title="Close (Esc)" onClick={close} autoFocus>
              <IconClose />
            </button>
          </header>

          <div className="peek-body" data-arrange={arrange} data-notes={showNotes ? 'on' : 'off'}>
            <figure className="peek-fig">
              <div
                ref={setStage}
                className="peek-stage"
                data-pan={canPan ? '1' : undefined}
                data-graph={isGraph ? '' : undefined}
                data-dragging={dragging ? '1' : undefined}
                tabIndex={canPan ? 0 : -1}
                aria-label={canPan ? 'Zoomed diagram. Scroll or drag to pan.' : undefined}
                role={canPan ? 'group' : undefined}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onDoubleClick={onDoubleClick}
              >
                <div className="peek-canvas">
                  {isGraph ? (
                    <GraphView key={fig.id} fig={fig} view="peek" fitH={box ? box.h - 2 * PAD : 0} />
                  ) : url && size ? (
                    <img
                      key={fig.id}
                      ref={imgRef}
                      className="peek-img"
                      src={url}
                      alt={fig.captionText || `Figure ${fig.n}`}
                      draggable={false}
                      data-ready={readyId === fig.id ? '' : undefined}
                      onLoad={(e) => {
                        markTone(tone)(e);
                        setReadyId(fig.id);
                      }}
                      onDragStart={(e) => e.preventDefault()}
                      width={imgW || Math.round(size.w * 2)}
                      height={imgH || Math.round(size.h * 2)}
                      style={imgW && imgH ? { width: imgW, height: imgH } : { visibility: 'hidden' }}
                    />
                  ) : (
                    <p className="fig-missing">This diagram is missing from this copy of the notes</p>
                  )}
                </div>
              </div>
              <figcaption className="peek-cap">
                <span className="fig-n">Figure {fig.n}</span>
                <span className="fig-cap" key={fig.id}>
                  <Inl nodes={fig.caption} />
                </span>
              </figcaption>
            </figure>
            {showNotes && (
              <div
                className="peek-text"
                ref={textRef}
                tabIndex={0}
                role="note"
                aria-label={`Reading the ${isGraph ? 'graph' : 'diagram'}, Figure ${fig.n}`}
                data-cols={arrange === 'top' && longNote ? '2' : undefined}
              >
                <div className="peek-text-flow" key={fig.id}>
                  <p className="explain-label">Reading the {isGraph ? 'graph' : 'diagram'}</p>
                  <Blocks blocks={fig.explain!} nested />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
