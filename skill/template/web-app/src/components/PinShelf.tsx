// The pin board: pinned diagrams in the side panel, under the slide (or over
// the panel's full height when the slides are off or out). The side panel
// renders the board slot (.sp-board); this component's root .pin-board fills
// it, measures itself and never sets its own outer height.
//
//   .pin-board
//     .pin-panes     One view: the selected pin as one pane, drawn as large as
//                    the pane allows; All view: every pin as a pane, heights
//                    shared so nothing is clipped (lib/pinFit.ts)
//     .pin-strip     the panel's foot, 44px: tabs in pinning order, Undo chip,
//                    One or All switch, Unpin all
//
// A pane shows the lecture and figure number as plain text (not a link), the
// caption (inert, up to two lines), labelled tools (Explanation, Open large,
// Show in notes, Fill height, Unpin) and the diagram in the current palette
// (the fig-paper rules of styles/figures.css apply as for the inline figure).
// The app never folds, moves or clips a pin by itself. State and persistence:
// lib/pins.ts. Sizes: lib/pinFit.ts. Styles: styles/pins.css.
//
// Keys of the board (its own listener, mounted while pins exist): Option
// Shift [ and ] select the previous or next pin, Option Shift A switches One
// and All, Option Shift O opens the selected pin large. Option D and Option
// Shift D stay in lib/shortcuts.ts.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { LECTURES, diagramSize, diagramUrl } from '../lib/content';
import type { FigureInfo } from '../lib/content';
import { markTone, useDiagramTone } from '../lib/figPrefs';
import { goTo } from '../lib/nav';
import {
  dismissUndo,
  figureLecture,
  patchPin,
  pinFigId,
  pinFigure,
  pins,
  selectPin,
  setPinView,
  stepPin,
  togglePinView,
  undoUnpin,
  unpin,
  unpinAllOrRestore,
} from '../lib/pins';
import type { Pin, PinView } from '../lib/pins';
import { allocStack, fitOne } from '../lib/pinFit';
import type { Box } from '../lib/pinFit';
import { ui, useStore } from '../lib/store';
import { panelHints } from '../lib/panelHint';
import { altKey } from '../lib/keys';
import { markJump } from '../lib/slideSync';
import { setAllNeed } from '../lib/panel';
import { isTyping } from '../lib/shortcuts';
import { Blocks, Inl } from './Render';
import { IconExpand, IconFill, IconNote, IconPin, IconPinOff, IconSource, IconStack } from './Icons';

/** Horizontal room around a stage in a pane: 16px on each side. */
const STAGE_MX = 32;

const lecLabel = (lec: string) => LECTURES.find((l) => l.id === lec)?.label || lec;

function labels(fig: FigureInfo) {
  const lec = figureLecture(fig);
  const label = `Figure ${fig.n}`;
  return { lec, label, long: `${lec ? lecLabel(lec) + ', ' : ''}${label}` };
}

/** Client size of an element, kept up to date by a ResizeObserver. */
function useSize<T extends HTMLElement>(): [(el: T | null) => void, { w: number; h: number; bw: number; bh: number }] {
  const [size, setSize] = useState({ w: 0, h: 0, bw: 0, bh: 0 });
  const ro = useRef<ResizeObserver | null>(null);
  const ref = useCallback((el: T | null) => {
    ro.current?.disconnect();
    ro.current = null;
    if (!el) return;
    const measure = () =>
      setSize((s) => {
        const n = { w: el.clientWidth, h: el.clientHeight, bw: el.offsetWidth, bh: el.offsetHeight };
        return n.w === s.w && n.h === s.h && n.bw === s.bw && n.bh === s.bh ? s : n;
      });
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      ro.current = new ResizeObserver(measure);
      ro.current.observe(el);
    }
  }, []);
  useEffect(() => () => ro.current?.disconnect(), []);
  return [ref, size];
}

/* ------------------------------------------------------------ the picture */

function PinPicture({ fig, box, label }: { fig: FigureInfo; box: Box; label: string }) {
  const tone = useDiagramTone();
  const url = diagramUrl(fig.id, tone);
  const size = diagramSize(fig.id);
  if (!url || !size) return null;
  const style: CSSProperties = { width: `${Math.max(0, box.w).toFixed(1)}px`, height: `${Math.max(0, box.h).toFixed(1)}px` };
  return (
    <button
      type="button"
      className="pin-pic"
      style={style}
      aria-label={`Open ${label} large`}
      aria-haspopup="dialog"
      title="Open large"
      onClick={() => ui.set({ lightbox: fig.n })}
    >
      <img
        src={url}
        alt={fig.captionText || label}
        width={Math.round(size.w * 2)}
        height={Math.round(size.h * 2)}
        loading="eager"
        decoding="async"
        draggable={false}
        onLoad={markTone(tone)}
      />
    </button>
  );
}

function Explanation({ fig, label, noteRef }: { fig: FigureInfo; label: string; noteRef?: (el: HTMLDivElement | null) => void }) {
  return (
    <div className="pin-note" role="note" aria-label={`Reading the diagram, ${label}`} ref={noteRef}>
      <p className="explain-label">Reading the diagram</p>
      <Blocks blocks={fig.explain!} nested />
    </div>
  );
}

function goSource(id: string) {
  markJump(); // the slide commits on arrival
  goTo(`fig-${id}`, { focus: true });
}

interface PaneProps {
  pin: Pin;
  fig: FigureInfo;
  fresh: boolean;
  onFreshEnd: () => void;
  onUnpin: (figId: string) => void;
}

/* --------------------------------------------------------- One view pane */

function OnePane({ pin, fig, fresh, onFreshEnd, onUnpin }: PaneProps) {
  const id = fig.id;
  const size = diagramSize(id);
  const { lec, label, long } = labels(fig);
  const hasExplain = !!fig.explain && fig.explain.length > 0;
  const [stageRef, st] = useSize<HTMLDivElement>();
  const stageEl = useRef<HTMLDivElement | null>(null);
  const setStage = useCallback(
    (el: HTMLDivElement | null) => {
      stageEl.current = el;
      stageRef(el);
    },
    [stageRef],
  );

  // the stage's border box (no border: its edge is an inset shadow) decides the
  // fit and whether Fill height helps; a filled picture takes the height left
  // under a sideways scrollbar
  const fit = size && st.bw > 0 ? fitOne(st.bw, st.bh, size.w, size.h) : null;
  const canFill = !!fit?.fill;
  const filled = canFill && pin.fill;
  let box: Box = fit ? { w: fit.w, h: fit.h } : { w: 0, h: 0 };
  if (filled && size) {
    const h = Math.max(0, Math.min(st.h - 12, 2 * size.h));
    box = { w: (h * size.w) / size.h, h };
  }

  // a filled picture starts at its left edge
  useEffect(() => {
    if (filled && stageEl.current) stageEl.current.scrollLeft = 0;
  }, [filled, id]);

  return (
    <div
      className={'pin-pane is-one' + (fresh ? ' is-new' : '')}
      data-pin={id}
      id={`pin-pane-${id}`}
      role="tabpanel"
      aria-labelledby={`pin-tab-${id}`}
      onAnimationEnd={onFreshEnd}
    >
      <div className="pin-head" title={fig.captionText}>
        {lec && (
          <span className="pin-lec" title={lecLabel(lec)}>
            {lec}
          </span>
        )}
        <span className="pin-n">{label}</span>
        <span className="pin-cap">
          {/* a label, not a place to click or tab to: links in the caption
              (slide links, cross references) stay inert */}
          <span inert>
            <Inl nodes={fig.caption} />
          </span>
        </span>
      </div>
      <div className="pin-tools">
        {hasExplain && (
          <button
            type="button"
            className="pin-btn"
            aria-pressed={pin.note}
            aria-label={`Explanation for ${label}`}
            title={pin.note ? 'Hide the explanation' : 'Show the explanation'}
            onClick={() => patchPin(id, { note: !pin.note })}
          >
            <IconNote />
            <span className="pin-l">Explanation</span>
            <span className="pin-s">Note</span>
          </button>
        )}
        <button
          type="button"
          className="pin-btn pin-large"
          aria-label={`Open ${label} large`}
          aria-haspopup="dialog"
          title={`Open large (${altKey('O', true)})`}
          onClick={() => ui.set({ lightbox: fig.n })}
        >
          <IconExpand />
          <span className="pin-l">Open large</span>
          <span className="pin-s">Large</span>
        </button>
        <button
          type="button"
          className="pin-btn"
          aria-label={`Show ${label} in the notes`}
          title={`Show ${long} in the notes`}
          onClick={() => goSource(id)}
        >
          <IconSource />
          <span className="pin-l">Show in notes</span>
          <span className="pin-s">In notes</span>
        </button>
        <span className="pin-tools-end">
          {canFill && (
            <button
              type="button"
              className="pin-icon"
              aria-pressed={filled}
              aria-label={`Fill the height with ${label}`}
              title={filled ? 'Fit the whole diagram' : 'Fill the height'}
              onClick={() => patchPin(id, { fill: !pin.fill })}
            >
              <IconFill />
            </button>
          )}
          <button type="button" className="pin-icon pin-unpin" aria-label={`Unpin ${label}`} title="Unpin" onClick={() => onUnpin(id)}>
            <IconPinOff />
          </button>
        </span>
      </div>
      <div className="pin-stage fig-paper" ref={setStage} data-fill={filled ? '' : undefined}>
        {fit && <PinPicture fig={fig} box={box} label={label} />}
      </div>
      {hasExplain && pin.note && <Explanation fig={fig} label={label} />}
    </div>
  );
}

/* --------------------------------------------------------- All view pane */

function AllPane({
  pin,
  fig,
  fresh,
  onFreshEnd,
  onUnpin,
  pic,
  selected,
  onNote,
}: PaneProps & { pic: Box; selected: boolean; onNote: (k: string, h: number) => void }) {
  const id = fig.id;
  const { lec, label, long } = labels(fig);
  const hasExplain = !!fig.explain && fig.explain.length > 0;
  const showNote = hasExplain && pin.note;
  const noteRO = useRef<ResizeObserver | null>(null);
  const k = pin.k;
  const noteRef = useCallback(
    (el: HTMLDivElement | null) => {
      noteRO.current?.disconnect();
      noteRO.current = null;
      if (!el) {
        onNote(k, 0);
        return;
      }
      const measure = () => onNote(k, el.offsetHeight);
      measure();
      if (typeof ResizeObserver !== 'undefined') {
        noteRO.current = new ResizeObserver(measure);
        noteRO.current.observe(el);
      }
    },
    [k, onNote],
  );
  useEffect(() => () => noteRO.current?.disconnect(), []);

  return (
    <div
      className={'pin-pane is-all' + (selected ? ' is-active' : '') + (fresh ? ' is-new' : '')}
      data-pin={id}
      id={`pin-pane-${id}`}
      onPointerDown={() => selectPin(id)}
      onFocus={() => selectPin(id)}
      onAnimationEnd={onFreshEnd}
    >
      <div className="pin-head1">
        {lec && (
          <span className="pin-lec" title={lecLabel(lec)}>
            {lec}
          </span>
        )}
        <span className="pin-n">{label}</span>
        <span className="pin-cap1" title={fig.captionText}>
          <span inert>
            <Inl nodes={fig.caption} />
          </span>
        </span>
        <span className="pin-tools-end">
          {hasExplain && (
            <button
              type="button"
              className="pin-icon"
              aria-pressed={pin.note}
              aria-label={`Explanation for ${label}`}
              title={pin.note ? 'Hide the explanation' : 'Show the explanation'}
              onClick={() => patchPin(id, { note: !pin.note })}
            >
              <IconNote />
            </button>
          )}
          <button
            type="button"
            className="pin-icon"
            aria-label={`Open ${label} large`}
            aria-haspopup="dialog"
            title={`Open large (${altKey('O', true)})`}
            onClick={() => ui.set({ lightbox: fig.n })}
          >
            <IconExpand />
          </button>
          <button type="button" className="pin-icon" aria-label={`Show ${label} in the notes`} title={`Show ${long} in the notes`} onClick={() => goSource(id)}>
            <IconSource />
          </button>
          <button type="button" className="pin-icon pin-unpin" aria-label={`Unpin ${label}`} title="Unpin" onClick={() => onUnpin(id)}>
            <IconPinOff />
          </button>
        </span>
      </div>
      <div className="pin-stage fig-paper" style={{ height: `${Math.round(pic.h) + 12}px` }}>
        <PinPicture fig={fig} box={pic} label={label} />
      </div>
      {showNote && <Explanation fig={fig} label={label} noteRef={noteRef} />}
    </div>
  );
}

/* ------------------------------------------------------- the board's line */

// A panel message about the pins (the first pin hint, lib/panelHint.ts), one
// line over the strip, so it never covers the notes (finesse PN3)
function BoardHint() {
  const msg = useStore(panelHints, (s) => s.pins);
  if (!msg) return null;
  return (
    <p className="pin-hint" role="status">
      {msg}
    </p>
  );
}

/* -------------------------------------------------------------- the strip */

function Strip({ list, active, view }: { list: Pin[]; active: string; view: PinView }) {
  const undo = useStore(pins, (s) => s.undo);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const [fade, setFade] = useState({ l: false, r: false });
  const one = view === 'one';

  const updateFade = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    const l = el.scrollLeft > 1;
    const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setFade((f) => (f.l === l && f.r === r ? f : { l, r }));
  }, []);

  // keep the selected tab in view (16px clear of the fade masks)
  useLayoutEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const tab = el.querySelector<HTMLElement>('.pin-tab[data-active]');
    if (tab) {
      const a = tab.offsetLeft - 16;
      const b = tab.offsetLeft + tab.offsetWidth + 16 - el.clientWidth;
      if (el.scrollLeft > a) el.scrollLeft = Math.max(0, a);
      else if (el.scrollLeft < b) el.scrollLeft = b;
    }
    updateFade();
  }, [active, list.length, updateFade]);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateFade);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateFade]);

  // One view: the tabs are a tablist, the arrow keys move between them
  const onTabKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!one || e.altKey || e.ctrlKey || e.metaKey) return;
    const i = list.findIndex((p) => p.k === active);
    let j = -1;
    if (e.key === 'ArrowRight') j = (i + 1) % list.length;
    else if (e.key === 'ArrowLeft') j = (i - 1 + list.length) % list.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = list.length - 1;
    if (j < 0) return;
    e.preventDefault();
    const id = pinFigId(list[j].k);
    selectPin(id);
    requestAnimationFrame(() => document.getElementById(`pin-tab-${id}`)?.focus({ preventScroll: true }));
  };

  return (
    <div className="pin-strip">
      <span className="pin-strip-icon" aria-hidden="true">
        <IconPin size={14} />
      </span>
      {undo && (
        <button
          type="button"
          className="pin-undo"
          key={undo.tick}
          aria-label={`Undo: pin ${pinFigure(undo.pin.k) ? 'Figure ' + pinFigure(undo.pin.k)!.n : 'the diagram'} again`}
          onClick={() => {
            const id = pinFigId(undo.pin.k);
            if (undoUnpin()) requestAnimationFrame(() => document.getElementById(`pin-tab-${id}`)?.focus({ preventScroll: true }));
          }}
        >
          Undo
        </button>
      )}
      <div
        className="pin-tabs"
        ref={tabsRef}
        role={one ? 'tablist' : undefined}
        aria-label="Pinned diagrams"
        data-fade-l={fade.l ? '' : undefined}
        data-fade-r={fade.r ? '' : undefined}
        onScroll={updateFade}
        onKeyDown={onTabKey}
      >
        {list.map((p) => {
          const fig = pinFigure(p.k);
          if (!fig) return null;
          const id = fig.id;
          const sel = p.k === active;
          const { long } = labels(fig);
          return (
            <button
              key={p.k}
              type="button"
              className="pin-tab"
              id={`pin-tab-${id}`}
              data-active={sel ? '' : undefined}
              role={one ? 'tab' : undefined}
              aria-selected={one ? sel : undefined}
              aria-controls={one ? (sel ? `pin-pane-${id}` : undefined) : `pin-pane-${id}`}
              aria-current={!one && sel ? 'true' : undefined}
              tabIndex={one && !sel ? -1 : 0}
              title={`${long}: ${fig.captionText}`}
              onClick={() => {
                selectPin(id);
                if (!one) scrollPaneIntoView(id);
              }}
            >
              Fig {fig.n}
            </button>
          );
        })}
      </div>
      {list.length >= 2 && (
        <button
          type="button"
          className="pin-icon pin-view"
          aria-pressed={view === 'all'}
          aria-label="Show all pinned diagrams"
          title={view === 'all' ? `Show one pinned diagram (${altKey('A', true)})` : `Show all pinned diagrams (${altKey('A', true)})`}
          onClick={() => setPinView(view === 'all' ? 'one' : 'all')}
        >
          <IconStack />
        </button>
      )}
      {list.length >= 2 && (
        <button
          type="button"
          className="pin-icon pin-clear"
          aria-label="Unpin all"
          title={`Unpin all (${altKey('D', true)})`}
          onClick={() => {
            unpinAllOrRestore();
            // the board is gone: focus goes back to the notes
            requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
          }}
        >
          <IconPinOff />
        </button>
      )}
    </div>
  );
}

/** All view: scroll the panes list so this pane is in view (the page itself never scrolls). */
function scrollPaneIntoView(id: string) {
  requestAnimationFrame(() => {
    const box = document.querySelector<HTMLElement>('.pin-board .pin-panes');
    const pane = document.getElementById(`pin-pane-${id}`);
    if (!box || !pane || !box.contains(pane)) return;
    const top = pane.offsetTop - box.offsetTop;
    const bottom = top + pane.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = Math.min(top, bottom - box.clientHeight);
  });
}

/* -------------------------------------------------------------- the board */

/** Open the selected pin large; focus its picture first, so Escape returns there. */
function openActiveLarge() {
  const { active } = pins.get();
  const fig = pinFigure(active);
  if (!fig) return;
  const pic = document.querySelector<HTMLElement>(`.pin-board .pin-pane[data-pin="${CSS.escape(fig.id)}"] .pin-pic`);
  pic?.focus({ preventScroll: true });
  ui.set({ lightbox: fig.n });
}

export function PinShelf() {
  const list = useStore(pins, (s) => s.list);
  const activeRaw = useStore(pins, (s) => s.active);
  const view = useStore(pins, (s) => s.view);
  const has = list.length > 0;
  const active = list.some((p) => p.k === activeRaw) ? activeRaw : list.length ? list[list.length - 1].k : '';

  // a pane fades in once when its pin is new (not after a reload, not on a tab switch)
  const seen = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState('');
  useLayoutEffect(() => {
    const prev = seen.current;
    seen.current = new Set(list.map((p) => p.k));
    if (!prev) return;
    const added = list.find((p) => !prev.has(p.k));
    if (added) setFresh(added.k);
  }, [list]);
  useEffect(() => {
    if (fresh && fresh !== active && view === 'one') setFresh('');
  }, [active, view, fresh]);
  const endFresh = useCallback(() => setFresh(''), []);

  // the board's own keys (lib/shortcuts.ts needs no import from here)
  useEffect(() => {
    if (!has) return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || !e.shiftKey || e.metaKey || e.ctrlKey) return;
      if (isTyping(e.target) || document.querySelector('dialog[open]')) return;
      switch (e.code) {
        case 'BracketLeft':
          stepPin(-1);
          break;
        case 'BracketRight':
          stepPin(1);
          break;
        case 'KeyA':
          togglePinView();
          break;
        case 'KeyO':
          openActiveLarge();
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [has]);

  // the Undo chip goes with the next pin action or when it times out (lib/pins.ts);
  // it also goes when the board does
  useEffect(() => {
    if (!has) dismissUndo();
  }, [has]);

  // All view: measure the list of panes; open explanations add their height
  const [panesRef, box] = useSize<HTMLDivElement>();
  const [notes, setNotes] = useState<Record<string, number>>({});
  const onNote = useCallback((k: string, h: number) => {
    setNotes((m) => (Math.abs((m[k] || 0) - h) < 0.5 ? m : { ...m, [k]: h }));
  }, []);

  // All view beside the slide: tell the panel what the panes want, so the
  // slide can lend the board height (lib/panel.ts, squeezeForStack). The room
  // is the board plus the slide region, both measured now, so it stays the
  // same while the slide gives height and the board takes it.
  useLayoutEffect(() => {
    if (!has || view !== 'all' || box.h <= 0 || box.w <= 0) {
      setAllNeed(null);
      return;
    }
    const items = list.map((p) => {
      const s = diagramSize(pinFigId(p.k));
      return { w: s?.w || 0, h: s?.h || 0, extra: p.note ? notes[p.k] || 0 : 0 };
    });
    const want = allocStack(1e9, box.w - STAGE_MX, items).total;
    const slide = document.querySelector<HTMLElement>('.side .sp-slide');
    setAllNeed({ want, room: box.h + (slide ? slide.getBoundingClientRect().height : 0) });
  }, [has, view, box.w, box.h, list, notes]);
  useEffect(() => () => setAllNeed(null), []);

  // the selected pane in view: on a tab change, a switch to All, and after a reload
  useEffect(() => {
    if (view === 'all' && active) scrollPaneIntoView(pinFigId(active));
  }, [view, active]);

  // Focus after an Unpin in a pane: the Unpin button of the pane that takes
  // its place (One view: the newly selected pane), else the Undo chip, else
  // the notes when the board is gone.
  const onUnpin = useCallback((figId: string) => {
    const at = pins.get().list.findIndex((p) => pinFigId(p.k) === figId);
    unpin(figId, 'button');
    requestAnimationFrame(() => {
      const btns = Array.from(document.querySelectorAll<HTMLElement>('.pin-board .pin-pane .pin-unpin'));
      const next = btns.length === 1 ? btns[0] : btns[at] || btns[at - 1];
      if (next) {
        next.focus({ preventScroll: true });
        return;
      }
      const chip = document.querySelector<HTMLElement>('.pin-board .pin-undo');
      if (chip) {
        chip.focus({ preventScroll: true });
        return;
      }
      document.getElementById('main')?.focus({ preventScroll: true });
    });
  }, []);

  if (!has) return null;

  let panes;
  if (view === 'one') {
    const pin = list.find((p) => p.k === active)!;
    const fig = pinFigure(pin.k);
    panes = fig ? <OnePane key={pin.k} pin={pin} fig={fig} fresh={fresh === pin.k} onFreshEnd={endFresh} onUnpin={onUnpin} /> : null;
  } else {
    const items = list.map((p) => {
      const s = diagramSize(pinFigId(p.k));
      return { w: s?.w || 0, h: s?.h || 0, extra: p.note ? notes[p.k] || 0 : 0 };
    });
    const stack = allocStack(box.h, box.w - STAGE_MX, items);
    panes = list.map((p, i) => {
      const fig = pinFigure(p.k);
      if (!fig) return null;
      return (
        <AllPane
          key={p.k}
          pin={p}
          fig={fig}
          fresh={fresh === p.k}
          onFreshEnd={endFresh}
          onUnpin={onUnpin}
          pic={box.w > 0 ? stack.pics[i] : { w: 0, h: 0 }}
          selected={p.k === active}
          onNote={onNote}
        />
      );
    });
  }

  return (
    <section className="pin-board" data-view={view} aria-label="Pinned diagrams">
      <div className="pin-panes" ref={view === 'all' ? panesRef : undefined}>
        {panes}
      </div>
      <BoardHint />
      <Strip list={list} active={active} view={view} />
    </section>
  );
}
