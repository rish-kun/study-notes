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
// The section pin (lib/sectionPins.ts; subjects/comparc-a/ratings/
// section-pins/SPEC.md 4.1): while the reader is in a passage the writer
// marked with {pin:<id>}, its figure is one more pane, the first tab of the
// strip (data-auto), with the "following" dot and the tag "For this passage",
// and Keep and Hide in place of Unpin. It is never stored with the reader's
// pins and does not count toward the eight. In One view it is the pane in
// front while its passage is read; the reader's saved selection is not
// touched, and a tab the reader clicks holds until the next passage. When the
// figure is already one of the reader's pins there is no second tab: that tab
// carries the dot. Its Explanation and Fill height live for the session only.
// It fades in with pin-in and, when the panel stays open, out with pin-out.
//
// Keys of the board (its own listener, mounted while it has a pane): Option
// Shift [ and ] select the previous or next tab (the section pin included),
// Option Shift A switches One and All, Option Shift O opens the pane in
// front large. Option D, Option H and Option Shift D stay in lib/shortcuts.ts.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { LECTURES, diagramSize, diagramUrl, figureSize } from '../lib/content';
import { GraphView } from 'virtual:notes-graphs';
import type { FigureInfo } from '../lib/content';
import { markTone, useDiagramTone } from '../lib/figPrefs';
import { goTo } from '../lib/nav';
import {
  dismissUndo,
  figureLecture,
  patchPin,
  pinFigId,
  pinFigure,
  pinKey,
  pins,
  selectPin,
  setPinView,
  togglePinView,
  undoUnpin,
  unpin,
  unpinAllOrRestore,
} from '../lib/pins';
import type { Pin, PinView } from '../lib/pins';
import { allocStack, fitOne, toolLabels } from '../lib/pinFit';
import type { Box, ToolText } from '../lib/pinFit';
import { ui, useStore } from '../lib/store';
import { panelHints } from '../lib/panelHint';
import { altKey } from '../lib/keys';
import { markJump } from '../lib/slideSync';
import { setAllNeed } from '../lib/panel';
import { isTyping } from '../lib/shortcuts';
import { hideSectionPin, keepSectionPin, patchSectionPane, sectionPanes, sectionPin, setSectionFront, showSectionPinAgain } from '../lib/sectionPins';
import { Blocks, Inl } from './Render';
import { IconClose, IconExpand, IconFill, IconNote, IconPin, IconPinOff, IconSource, IconStack } from './Icons';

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
  const noun = fig.graph ? 'graph' : 'diagram';
  return (
    <div className="pin-note" role="note" aria-label={`Reading the ${noun}, ${label}`} ref={noteRef}>
      <p className="explain-label">Reading the {noun}</p>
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
  auto?: boolean; // the section pin: the tag, Keep and Hide in place of Unpin, session only state
  leaving?: boolean; // the section pin fading out (pin-out), inert
}

// Explanation and Fill height: the reader's pin keeps them in lib/pins.ts,
// the section pin for the session in lib/sectionPins.ts
const patchOf = (auto: boolean | undefined, id: string) => (p: Partial<Omit<Pin, 'k'>>) => (auto ? patchSectionPane(id, p) : patchPin(id, p));

/** The tag of the section pin's head: the "following" dot and "For this passage". */
function PassageTag() {
  return (
    <span className="pin-tag">
      <span className="pin-dot" aria-hidden="true" />
      For this passage
    </span>
  );
}

/** Keep and Hide, the section pin's tools in place of Unpin. */
function SectionTools({ id, label }: { id: string; label: string }) {
  return (
    <>
      <button type="button" className="pin-icon pin-keep" aria-label={`Keep ${label} pinned`} title={`Keep pinned (${altKey('D')})`} onClick={() => onKeep(id)}>
        <IconPin />
      </button>
      <button type="button" className="pin-icon pin-hide" aria-label={`Hide ${label} for this passage`} title={`Hide for this passage (${altKey('H')})`} onClick={onHide}>
        <IconClose />
      </button>
    </>
  );
}

// Keep: the pane becomes the reader's pin; focus goes to its Unpin button
function onKeep(id: string) {
  keepSectionPin();
  requestAnimationFrame(() => {
    const btn = document.querySelector<HTMLElement>(`.pin-board .pin-pane[data-pin="${CSS.escape(id)}"] .pin-unpin`);
    btn?.focus({ preventScroll: true });
  });
}

// Hide: the pane goes; focus goes to the tab in front, else back to the notes
function onHide() {
  hideSectionPin();
  requestAnimationFrame(() => {
    const tab = document.querySelector<HTMLElement>('.pin-board .pin-tab[data-active]');
    if (tab) tab.focus({ preventScroll: true });
    else document.getElementById('main')?.focus({ preventScroll: true });
  });
}

/* --------------------------------------------------------- One view pane */

function OnePane({ pin, fig, fresh, onFreshEnd, onUnpin, auto, leaving }: PaneProps) {
  const id = fig.id;
  const size = figureSize(id);
  const isGraph = !!fig.graph;
  const { lec, label, long } = labels(fig);
  const hasExplain = !!fig.explain && fig.explain.length > 0;
  const patch = patchOf(auto, id);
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
  const canFill = !isGraph && !!fit?.fill; // a graph always fits: no Fill height
  const filled = canFill && pin.fill;
  // the tool row's labels: long, short or none, so its icons (Fill height,
  // then Unpin, or Keep and Hide) always stay inside the pane (lib/pinFit.ts)
  const [toolsRef, tools] = useSize<HTMLDivElement>();
  const texts: ToolText[] = hasExplain ? ['note', 'large', 'source'] : ['large', 'source'];
  const toolMode = toolLabels(tools.w, texts, (canFill ? 1 : 0) + (auto ? 2 : 1));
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
      className={'pin-pane is-one' + (fresh ? ' is-new' : '') + (leaving ? ' is-leaving' : '')}
      data-pin={id}
      data-auto={auto ? '' : undefined}
      id={leaving ? undefined : `pin-pane-${id}`}
      role={leaving ? undefined : 'tabpanel'}
      aria-labelledby={leaving ? undefined : `pin-tab-${id}`}
      aria-hidden={leaving || undefined}
      inert={leaving || undefined}
      onAnimationEnd={leaving ? undefined : onFreshEnd}
    >
      <div className="pin-head" title={fig.captionText}>
        {lec && (
          <span className="pin-lec" title={lecLabel(lec)}>
            {lec}
          </span>
        )}
        <span className="pin-n">{label}</span>
        {auto && <PassageTag />}
        <span className="pin-cap">
          {/* a label, not a place to click or tab to: links in the caption
              (slide links, cross references) stay inert */}
          <span inert>
            <Inl nodes={fig.caption} />
          </span>
        </span>
      </div>
      <div className="pin-tools" ref={toolsRef} data-labels={toolMode}>
        {hasExplain && (
          <button
            type="button"
            className="pin-btn"
            aria-pressed={pin.note}
            aria-label={`Explanation for ${label}`}
            title={pin.note ? 'Hide the explanation' : 'Show the explanation'}
            onClick={() => patch({ note: !pin.note })}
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
              onClick={() => patch({ fill: !pin.fill })}
            >
              <IconFill />
            </button>
          )}
          {auto ? (
            <SectionTools id={id} label={label} />
          ) : (
            <button type="button" className="pin-icon pin-unpin" aria-label={`Unpin ${label}`} title="Unpin" onClick={() => onUnpin(id)}>
              <IconPinOff />
            </button>
          )}
        </span>
      </div>
      <div className={'pin-stage fig-paper' + (isGraph ? ' pin-graph' : '')} ref={setStage} data-fill={filled ? '' : undefined}>
        {isGraph ? st.bw > 0 && <GraphView fig={fig} view="pin" fitH={st.h} /> : fit && <PinPicture fig={fig} box={box} label={label} />}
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
  auto,
  leaving,
  pic,
  selected,
  onNote,
  onPick,
}: PaneProps & { pic: Box; selected: boolean; onNote: (k: string, h: number) => void; onPick: (k: string) => void }) {
  const id = fig.id;
  const { lec, label, long } = labels(fig);
  const hasExplain = !!fig.explain && fig.explain.length > 0;
  const showNote = hasExplain && pin.note;
  const patch = patchOf(auto, id);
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
      className={'pin-pane is-all' + (selected ? ' is-active' : '') + (fresh ? ' is-new' : '') + (leaving ? ' is-leaving' : '')}
      data-pin={id}
      data-auto={auto ? '' : undefined}
      id={leaving ? undefined : `pin-pane-${id}`}
      aria-hidden={leaving || undefined}
      inert={leaving || undefined}
      onPointerDown={() => onPick(k)}
      onFocus={() => onPick(k)}
      onAnimationEnd={leaving ? undefined : onFreshEnd}
    >
      <div className="pin-head1">
        {lec && (
          <span className="pin-lec" title={lecLabel(lec)}>
            {lec}
          </span>
        )}
        <span className="pin-n">{label}</span>
        {auto && <PassageTag />}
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
              onClick={() => patch({ note: !pin.note })}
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
          {auto ? (
            <SectionTools id={id} label={label} />
          ) : (
            <button type="button" className="pin-icon pin-unpin" aria-label={`Unpin ${label}`} title="Unpin" onClick={() => onUnpin(id)}>
              <IconPinOff />
            </button>
          )}
        </span>
      </div>
      <div className={'pin-stage fig-paper' + (fig.graph ? ' pin-graph' : '')} style={{ height: `${Math.round(pic.h) + 12}px` }}>
        {fig.graph ? <GraphView fig={fig} view="pin" fitH={pic.h + 12} /> : <PinPicture fig={fig} box={pic} label={label} />}
      </div>
      {showNote && <Explanation fig={fig} label={label} noteRef={noteRef} />}
    </div>
  );
}

/* ------------------------------------------------------- the board's line */

// A panel message about the pins (the first pin hint, the first section pin
// line, lib/panelHint.ts), one line over the strip, so it never covers the
// notes (finesse PN3); after Hide, "Figure 23 hidden for this passage" with
// Show (SPEC 4.3), here while the reader's pins keep the board, else in the
// panel's empty foot (SidePanel.tsx), so it does not move once the pane has faded
function BoardHint({ hiddenHere }: { hiddenHere: boolean }) {
  const msg = useStore(panelHints, (s) => s.pins);
  const line = useStore(panelHints, (s) => s.hidden);
  const hidden = hiddenHere ? line : '';
  if (!msg && !hidden) return null;
  return (
    <>
      {hidden && (
        <p className="pin-hint pin-hint-hidden" role="status">
          <span className="pin-hint-text">{hidden}</span>
          <button type="button" className="pin-undo" title={`Show it again (${altKey('H')})`} onClick={showSectionPinAgain}>
            Show
          </button>
        </p>
      )}
      {msg && (
        <p className="pin-hint" role="status">
          {msg}
        </p>
      )}
    </>
  );
}

/* ------------------------------------------------------------- the tabs */

// What the board shows, read from the stores (for the board's keys and the
// tabs): the section pin's key (shown, '' for none), its own tab (when it is
// not already one of the reader's pins), every tab in order, and the tab in
// front (One view).
function boardState() {
  const { list, active } = pins.get();
  const sp = sectionPin.get();
  const secKey = sp.shown ? pinKey(sp.shown) : '';
  const autoKey = secKey && !list.some((p) => p.k === secKey) ? secKey : '';
  const keys = [...(autoKey ? [autoKey] : []), ...list.map((p) => p.k)];
  const readerActive = list.some((p) => p.k === active) ? active : list.length ? list[list.length - 1].k : '';
  const frontKey = secKey && sp.front ? secKey : readerActive || autoKey;
  return { secKey, autoKey, keys, frontKey };
}

/** A tab was picked (click, arrows, Option Shift [ and ]): the section pin to the front, or the reader's pin selected. */
function pickTab(k: string) {
  const { secKey } = boardState();
  if (k && k === secKey) {
    setSectionFront(true);
    return;
  }
  if (secKey) setSectionFront(false); // the reader's choice holds until the next passage
  selectPin(pinFigId(k));
}

/** Option Shift [ and ]: the previous or next tab, wrapping, the section pin included. */
function stepTab(d: 1 | -1) {
  const { keys, frontKey } = boardState();
  if (keys.length < 2) return;
  const i = Math.max(0, keys.indexOf(frontKey));
  pickTab(keys[(i + d + keys.length) % keys.length]);
}

/* -------------------------------------------------------------- the strip */

function Strip({ tabs, active, view, secKey, autoKey, readers }: { tabs: Pin[]; active: string; view: PinView; secKey: string; autoKey: string; readers: number }) {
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
  }, [active, tabs.length, updateFade]);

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
    const i = tabs.findIndex((p) => p.k === active);
    let j = -1;
    if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = tabs.length - 1;
    if (j < 0) return;
    e.preventDefault();
    const id = pinFigId(tabs[j].k);
    pickTab(tabs[j].k);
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
        {tabs.map((p) => {
          const fig = pinFigure(p.k);
          if (!fig) return null;
          const id = fig.id;
          const sel = p.k === active;
          const dot = p.k === secKey; // the passage's figure: the section pin's tab, or the reader's own tab of it
          const { long } = labels(fig);
          // its name is one string, visible text first (SPEC 6): a hidden
          // ", for this passage" child was a second flex item of the
          // inline-flex tab, and Chrome joins flex items with a space
          // ("Fig 5 , for this passage", QA1 check 117)
          return (
            <button
              key={p.k === autoKey ? `auto:${p.k}` : p.k}
              type="button"
              className="pin-tab"
              id={`pin-tab-${id}`}
              data-active={sel ? '' : undefined}
              data-auto={p.k === autoKey ? '' : undefined}
              data-dot={dot ? '' : undefined}
              role={one ? 'tab' : undefined}
              aria-selected={one ? sel : undefined}
              aria-controls={one ? (sel ? `pin-pane-${id}` : undefined) : `pin-pane-${id}`}
              aria-current={!one && sel ? 'true' : undefined}
              tabIndex={one && !sel ? -1 : 0}
              title={dot ? `${long}: ${fig.captionText}. Shown for the passage you are reading.` : `${long}: ${fig.captionText}`}
              aria-label={dot ? `Fig ${fig.n}, for this passage` : undefined}
              onClick={() => {
                pickTab(p.k);
                if (!one) scrollPaneIntoView(id);
              }}
            >
              {dot && <span className="pin-dot" aria-hidden="true" />}
              Fig {fig.n}
            </button>
          );
        })}
      </div>
      {tabs.length >= 2 && (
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
      {readers >= 2 && (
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

/** Open the pane in front large; focus its picture first, so Escape returns there. */
function openActiveLarge() {
  const fig = pinFigure(boardState().frontKey);
  if (!fig) return;
  const pic = document.querySelector<HTMLElement>(`.pin-board .pin-pane[data-pin="${CSS.escape(fig.id)}"] .pin-pic`);
  pic?.focus({ preventScroll: true });
  ui.set({ lightbox: fig.n });
}

export function PinShelf() {
  const list = useStore(pins, (s) => s.list);
  const activeRaw = useStore(pins, (s) => s.active);
  const view = useStore(pins, (s) => s.view);
  const shown = useStore(sectionPin, (s) => s.shown);
  const leaving = useStore(sectionPin, (s) => s.leaving);
  const front = useStore(sectionPin, (s) => s.front);
  const panesState = useStore(sectionPanes, (s) => s);
  const readerActive = list.some((p) => p.k === activeRaw) ? activeRaw : list.length ? list[list.length - 1].k : '';

  // the section pin (lib/sectionPins.ts): its own pane and first tab, unless
  // the figure is already one of the reader's pins (then that tab has the dot)
  const secKey = shown ? pinKey(shown) : '';
  const autoFig = secKey && !list.some((p) => p.k === secKey) ? shown : '';
  const autoKey = autoFig ? secKey : '';
  const sectionPinOf = (fig: string): Pin => ({ k: pinKey(fig), note: !!panesState[fig]?.note, fill: !!panesState[fig]?.fill });
  const autoPin: Pin | null = autoFig ? sectionPinOf(autoFig) : null;
  // a section pane fading out (only while the panel stays open)
  const leavePin: Pin | null = leaving && leaving !== shown && !list.some((p) => p.k === pinKey(leaving)) ? sectionPinOf(leaving) : null;
  const tabs: Pin[] = autoPin ? [autoPin, ...list] : list;
  const active = secKey && front ? secKey : readerActive || autoKey;
  const has = tabs.length > 0 || !!leavePin;

  // a pane fades in once when its pin is new (not after a reload, not on a
  // tab switch, not when a section pin is kept: it is already on screen)
  const seen = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState('');
  useLayoutEffect(() => {
    const prev = seen.current;
    seen.current = new Set(list.map((p) => p.k));
    if (!prev) return;
    const added = list.find((p) => !prev.has(p.k));
    if (added && added.k !== secKey) setFresh(added.k);
  }, [list]);
  useEffect(() => {
    if (fresh && fresh !== active && view === 'one') setFresh('');
  }, [active, view, fresh]);
  const endFresh = useCallback(() => setFresh(''), []);
  // the section pane fades in when its figure comes, except when the change
  // must not move (load, back in Notes, reduced motion: lib/sectionPins.ts)
  const lastAuto = useRef('');
  const [autoFresh, setAutoFresh] = useState('');
  useLayoutEffect(() => {
    const prev = lastAuto.current;
    lastAuto.current = autoFig;
    if (autoFig && autoFig !== prev && !sectionPin.get().instant) setAutoFresh(autoFig);
    else if (autoFig !== prev) setAutoFresh('');
  }, [autoFig]);
  const endAutoFresh = useCallback(() => setAutoFresh(''), []);

  // the board's own keys (lib/shortcuts.ts needs no import from here)
  useEffect(() => {
    if (!has) return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || !e.shiftKey || e.metaKey || e.ctrlKey) return;
      if (isTyping(e.target) || document.querySelector('dialog[open]')) return;
      switch (e.code) {
        case 'BracketLeft':
          stepTab(-1);
          break;
        case 'BracketRight':
          stepTab(1);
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
  // it also goes when the reader's pins do
  const readers = list.length;
  useEffect(() => {
    if (!readers) dismissUndo();
  }, [readers]);

  // All view: measure the list of panes; open explanations add their height
  const [panesRef, box] = useSize<HTMLDivElement>();
  const [notes, setNotes] = useState<Record<string, number>>({});
  const onNote = useCallback((k: string, h: number) => {
    setNotes((m) => (Math.abs((m[k] || 0) - h) < 0.5 ? m : { ...m, [k]: h }));
  }, []);
  // every pane of the All view, in order: a fading section pane, the section pin, the reader's pins
  const allPins: Pin[] = [...(leavePin ? [leavePin] : []), ...tabs];

  // All view beside the slide: tell the panel what the panes want, so the
  // slide can lend the board height (lib/panel.ts, squeezeForStack). The room
  // is the board plus the slide region, both measured now, so it stays the
  // same while the slide gives height and the board takes it.
  useLayoutEffect(() => {
    if (!has || view !== 'all' || box.h <= 0 || box.w <= 0) {
      setAllNeed(null);
      return;
    }
    const items = allPins.map((p) => {
      const s = figureSize(pinFigId(p.k));
      return { w: s?.w || 0, h: s?.h || 0, extra: p.note ? notes[p.k] || 0 : 0 };
    });
    const want = allocStack(1e9, box.w - STAGE_MX, items).total;
    const slide = document.querySelector<HTMLElement>('.side .sp-slide');
    setAllNeed({ want, room: box.h + (slide ? slide.getBoundingClientRect().height : 0) });
    // (allPins is rebuilt on each render from the values listed here)
  }, [has, view, box.w, box.h, list, notes, autoFig, leavePin?.k, autoPin?.note, leavePin?.note]);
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
    // the section pane fading out stands in the front for its LEAVE_MS
    const pin = leavePin || tabs.find((p) => p.k === active) || tabs[tabs.length - 1];
    const fig = pin ? pinFigure(pin.k) : null;
    const auto = !!pin && (pin === leavePin || pin === autoPin);
    panes =
      pin && fig ? (
        <OnePane
          key={auto ? `auto:${pin.k}` : pin.k}
          pin={pin}
          fig={fig}
          fresh={pin === autoPin ? autoFresh === autoFig : fresh === pin.k}
          onFreshEnd={pin === autoPin ? endAutoFresh : endFresh}
          onUnpin={onUnpin}
          auto={auto}
          leaving={pin === leavePin}
        />
      ) : null;
  } else {
    const items = allPins.map((p) => {
      const s = figureSize(pinFigId(p.k));
      return { w: s?.w || 0, h: s?.h || 0, extra: p.note ? notes[p.k] || 0 : 0 };
    });
    const stack = allocStack(box.h, box.w - STAGE_MX, items);
    panes = allPins.map((p, i) => {
      const fig = pinFigure(p.k);
      if (!fig) return null;
      const auto = p === leavePin || p === autoPin;
      return (
        <AllPane
          key={auto ? `auto:${p.k}` : p.k}
          pin={p}
          fig={fig}
          fresh={p === autoPin ? autoFresh === autoFig : fresh === p.k}
          onFreshEnd={p === autoPin ? endAutoFresh : endFresh}
          onUnpin={onUnpin}
          auto={auto}
          leaving={p === leavePin}
          pic={box.w > 0 ? stack.pics[i] : { w: 0, h: 0 }}
          selected={p.k === active && p !== leavePin}
          onNote={onNote}
          onPick={pickTab}
        />
      );
    });
  }

  return (
    <section className="pin-board" data-view={view} aria-label="Pinned diagrams">
      <div className="pin-panes" ref={view === 'all' ? panesRef : undefined}>
        {panes}
      </div>
      <BoardHint hiddenHere={readers > 0} />
      <Strip tabs={tabs} active={active} view={view} secKey={secKey} autoKey={autoKey} readers={readers} />
    </section>
  );
}
