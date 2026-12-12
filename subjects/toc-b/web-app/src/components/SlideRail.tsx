// The slide card at the top of the left rail (proposal 1.1 to 1.6): the slide,
// one meta row (lecture and number, previous, next, separate window, open
// large), the deck scrubber, and a state line that speaks only when there is
// something to say (held, notes only, another view).
//
// A slide change is a 140ms opacity fade of the incoming image over the old
// one. The incoming image is decoded first, so no frame shows a blank or half
// drawn slide. The first slide after mounting (reload, switching the slides
// on, bringing them back from the separate window) shows at once.
//
// Decks can differ in shape (L6 is 4:3, L7 is A4 landscape). Every slide box
// is tight to the slide shown: the image layer sets --sl-ar (width / height)
// on its own box at the moment the incoming slide is swapped in, so the box
// changes shape together with the fade and never holds a stretched or
// letterboxed slide.
//
// Dark slides (ratings/pdf-dark/final/SPEC.md, 3.4): what a layer shows is the
// slide and its variant together (original, or dark in the palette of the
// slide colour on screen, from lib/slideTone.ts; a light slide colour is a
// CSS tint over the original, ratings/themes/SPEC.md 4.2). A dark layer's image is a blob: URL made by
// lib/slideDarkUrl.ts; while it is made the old layer stays drawn, exactly as
// while an image decodes, and a change of variant on the same slide is an
// ordinary crossfade. A dark layer carries data-dk (the box too, while it is
// in front), so slides.css never filters it; a third image, shown only in
// print, carries the original.

import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { SLIDES } from '../lib/slides';
import { settings, ui, useStore } from '../lib/store';
import {
  HAS_SLIDES,
  SLIDE_ORDER,
  bringSlidesBack,
  consumeInstant,
  deckOf,
  followReading,
  openSlidePeek,
  openSlidesWindow,
  sectionSlides,
  setStudyPins,
  setStudySlide,
  showSlide,
  studyPins,
  lectureLabel,
  lectureShort,
  slideAspect,
  slideLecture,
  slideNumber,
  slideState,
  slideTrack,
  stepSlide,
} from '../lib/slideSync';
import { motionOK, motionTimeout } from '../lib/motion';
import { altKey } from '../lib/keys';
import { panelHints } from '../lib/panelHint';
import { panel, panelPrefs, toggleSlideBar } from '../lib/panel';
import { pins } from '../lib/pins';
import { darkUrl, peekDarkUrl, release, retain, useSlideLook, warmDark } from '../lib/slideDarkUrl';
import { isDarkSlide, slideTone } from '../lib/slideTone';
import { IconChevron, IconExpand, IconNext, IconPrev, IconWindow } from './Icons';
import { SlideThumb } from './SlideThumb';
import { SlideOrigToggle } from './SlideTone';

const FADE_MS = 140;

/* ------------------------------------------------------------ image cache
   Slides are data URIs; only the shown slide and its neighbours exist as
   decoded images. A small cache keeps the last few warm for stepping. A slide
   shown dark is warmed as its dark image instead (made when the main thread
   is idle, lib/slideDarkUrl.ts), with no decoded original kept. */

const CACHE_MAX = 8;
const cache = new Map<string, HTMLImageElement>();

function warm(key: string) {
  const info = SLIDES[key];
  if (!info) return;
  if (isDarkSlide(key, slideTone.get())) {
    warmDark(key);
    return;
  }
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return;
  }
  const img = new Image();
  img.decoding = 'async';
  img.src = info.src;
  img.decode?.().catch(() => undefined);
  cache.set(key, img);
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string);
}

function warmAround(key: string) {
  const at = SLIDE_ORDER.indexOf(key);
  if (at === -1) return;
  for (const d of [1, -1, 2, -2]) {
    const k = SLIDE_ORDER[at + d];
    if (k) warm(k);
  }
}

export function slideLabel(key: string): string {
  const info = SLIDES[key];
  const n = slideNumber(key);
  return info && info.title ? `Slide ${n}: ${info.title}` : `Slide ${n}`;
}

/** Inline style that carries a slide's aspect to its box (slides.css reads --sl-ar). */
export function arStyle(ar: number, extra?: CSSProperties): CSSProperties {
  return { ...(extra || {}), ['--sl-ar' as string]: String(Math.round(ar * 1e5) / 1e5) } as CSSProperties;
}

/* ------------------------------------------------------------------ stage */

// Two stacked image layers. The front layer is the slide on screen; a change
// loads the back layer, waits for it to decode, then fades it in on top. The
// old image stays fully drawn underneath until the fade has finished.
// The box's --sl-ar follows the front slide: set at mount, then at each swap
// (not when the key changes, so the old slide keeps its own shape while the
// new one decodes). onAspect hears the same moments (the separate window
// sizes its box in pixels from it).
// What is shown is the slide and its variant: "L7-12|o" (the original),
// "L7-12|dark" or "L7-12|night". A dark source comes from the cache at once
// when it is there, else after darkUrl resolves, under the same token guard.
export function SlideImage({ k, className, onAspect }: { k: string; className?: string; onAspect?: (ar: number) => void }) {
  const aRef = useRef<HTMLImageElement>(null);
  const bRef = useRef<HTMLImageElement>(null);
  const pRef = useRef<HTMLImageElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const front = useRef<0 | 1>(0);
  const shown = useRef('');
  const token = useRef(0);
  // the dark URL each layer holds (retained while it is on the layer)
  const held = useRef<[string, string]>(['', '']);
  // the dark image asked for: aborted when the element moves on, so a slide
  // stepped past is not made (lib/slideDarkQueue.ts)
  const asked = useRef<{ ac: AbortController; palette: string } | null>(null);
  // a dark image still being made when the slide turned light (a light look
  // or theme on the way back to a dark one): kept wanted, so the return finds
  // it made or nearly so; let go on another slide or palette (FIX1.md 2)
  const parked = useRef<{ ac: AbortController; palette: string } | null>(null);
  const aspectCb = useRef(onAspect);
  aspectCb.current = onAspect;
  const look = useSlideLook(k);

  useLayoutEffect(() => {
    const a = aRef.current;
    const b = bRef.current;
    const box = boxRef.current;
    const info = SLIDES[k];
    const id = `${k}|${look.dk ? look.palette : 'o'}`;
    if (!a || !b || !box || !info || shown.current === id) return;
    const mount = !shown.current;
    // a new slide may be asked to appear at once; a new variant of the same slide fades
    const sameSlide = shown.current.slice(0, shown.current.lastIndexOf('|')) === k;
    const instant = (!sameSlide && consumeInstant(k)) || mount || !motionOK();
    shown.current = id;
    const t = ++token.current;
    const prev = asked.current;
    asked.current = null;
    if (prev) {
      if (sameSlide && !look.dk) {
        parked.current?.ac.abort();
        parked.current = prev;
      } else prev.ac.abort();
    }
    const park = parked.current;
    if (park && !(sameSlide && (!look.dk || look.palette === park.palette))) {
      park.ac.abort();
      parked.current = null;
    }
    // the parked want goes once this effect has wanted the same job again
    const unpark = () => {
      parked.current?.ac.abort();
      parked.current = null;
    };
    const imgs = [a, b];
    const ni = 1 - front.current;
    const cur = imgs[front.current];
    const next = imgs[ni];
    if (next.classList.contains('is-under')) {
      // the last fade has not finished (quick stepping): finish it at once, so
      // hiding the layer underneath never shows a half drawn slide
      box.setAttribute('data-instant', '');
      void getComputedStyle(cur).opacity;
      box.removeAttribute('data-instant');
    }
    const ar = slideAspect(k);
    const applyAspect = () => {
      const v = String(Math.round(ar * 1e5) / 1e5);
      if (box.style.getPropertyValue('--sl-ar') !== v) box.style.setProperty('--sl-ar', v);
      aspectCb.current?.(ar);
    };
    // nothing on screen yet: take the slide's shape at once
    if (mount) applyAspect();
    next.className = 'sl-img';
    const hold = (i: number, url: string) => {
      const old = held.current[i];
      if (old === url) return;
      if (url) retain(url);
      if (old) release(old);
      held.current[i] = url;
    };
    const load = (url: string) => {
      const dk = !!url;
      hold(ni, url);
      // intrinsic size first, so nothing reflows while the image decodes
      next.width = info.w;
      next.height = info.h;
      if (dk) next.setAttribute('data-dk', '');
      else next.removeAttribute('data-dk');
      next.src = dk ? url : info.src;
      const swap = () => {
        if (t !== token.current) return;
        // the box takes the incoming slide's shape in the same frame as the swap
        if (!mount) applyAspect();
        // the incoming layer starts from its hidden style, so the fade runs
        void getComputedStyle(next).opacity;
        if (instant) box.setAttribute('data-instant', '');
        else box.removeAttribute('data-instant');
        // the box's data-dk lifts a light look's tint overlay, which covers both
        // layers: a dark slide fading in over a creamed original takes it off
        // only once the fade is over (else the outgoing original flashes pure
        // white); an original coming in puts it back at once
        if (!dk) box.removeAttribute('data-dk');
        else if (instant) box.setAttribute('data-dk', '');
        // print shows the original under a dark slide (slides.css)
        const p = pRef.current;
        if (p) {
          if (dk) p.src = info.src;
          else p.removeAttribute('src');
        }
        cur.className = 'sl-img is-under';
        next.className = 'sl-img is-front';
        const ci = front.current;
        front.current = front.current === 0 ? 1 : 0;
        const done = () => {
          if (t !== token.current) return;
          cur.className = 'sl-img';
          box.removeAttribute('data-instant');
          if (dk) box.setAttribute('data-dk', '');
          // the layer underneath is hidden now: it no longer shows its dark image
          hold(ci, '');
        };
        if (instant) requestAnimationFrame(() => requestAnimationFrame(done));
        else motionTimeout(done, FADE_MS + 40);
      };
      if (typeof next.decode === 'function') next.decode().then(swap, swap);
      else swap();
    };
    if (!look.dk) load('');
    else {
      const hit = peekDarkUrl(k, look.palette, 'full');
      if (hit) load(hit);
      else {
        const ac = new AbortController();
        asked.current = { ac, palette: look.palette };
        void darkUrl(k, look.palette, 'full', ac.signal).then((url) => {
          // a null result (dark slides unavailable) shows the original
          if (t === token.current) load(url || '');
        });
      }
      unpark();
    }
    warmAround(k);
  }, [k, look.dk, look.palette]);

  // the layers' dark images are released with the element; a dark image still
  // being made for it is never put on a layer (the token guard)
  useLayoutEffect(
    () => () => {
      token.current++;
      asked.current?.ac.abort();
      asked.current = null;
      parked.current?.ac.abort();
      parked.current = null;
      for (const url of held.current) if (url) release(url);
      held.current = ['', ''];
    },
    [],
  );

  return (
    <div className={'sl-imgbox' + (className ? ' ' + className : '')} ref={boxRef}>
      <img ref={aRef} className="sl-img" alt="" aria-hidden="true" decoding="async" draggable={false} />
      <img ref={bRef} className="sl-img" alt="" aria-hidden="true" decoding="async" draggable={false} />
      <img ref={pRef} className="sl-print" alt="" aria-hidden="true" />
    </div>
  );
}

/* --------------------------------------------------------------- scrubber
   One row of thin ticks, one per slide of the lecture. The shown slide is an
   accent tick, the reading position (when it differs) a hollow one, slides of
   the section being read are a little taller. Hover shows a thumbnail, a click
   shows that slide (a hold). One tab stop: a slider, Left and Right step. */

// Exported for the separate window (S4), which mirrors the state it shows.
export function Scrubber({ shown, read, sec }: { shown: string; read: string; sec: string }) {
  const deck = deckOf(shown || read || SLIDE_ORDER[0] || '');
  const inSec = sectionSlides(sec);
  const rowRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ i: number; x: number } | null>(null);
  const n = deck.length;
  if (!n) return null;
  const at = Math.max(0, deck.indexOf(shown));
  const lec = slideLecture(deck[0]);

  const indexAt = (clientX: number) => {
    const r = rowRef.current?.getBoundingClientRect();
    if (!r || !r.width) return { i: -1, x: 0 };
    const i = Math.min(n - 1, Math.max(0, Math.floor(((clientX - r.left) / r.width) * n)));
    return { i, x: ((i + 0.5) / n) * r.width };
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const h = indexAt(e.clientX);
    if (h.i === -1) return;
    if (!hover || hover.i !== h.i) setHover(h);
  };
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    let k = '';
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') k = deck[Math.min(n - 1, at + 1)];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') k = deck[Math.max(0, at - 1)];
    else if (e.key === 'Home') k = deck[0];
    else if (e.key === 'End') k = deck[n - 1];
    else if (e.key === 'Enter') {
      e.preventDefault();
      openSlidePeek();
      return;
    }
    if (!k) return;
    e.preventDefault();
    showSlide(k);
  };
  const hk = hover ? deck[hover.i] : '';
  const width = rowRef.current?.clientWidth || 0;
  const thumbLeft = hover ? Math.max(0, Math.min(width - 200, hover.x - 100)) : 0;

  return (
    <div className="sl-scrub-wrap">
      <div
        ref={rowRef}
        className="sl-scrub"
        role="slider"
        tabIndex={0}
        aria-label={`Slides of ${lectureLabel(lec)}`}
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={at + 1}
        aria-valuetext={shown ? slideLabel(shown) : undefined}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => {
          const h = indexAt(e.clientX);
          if (h.i !== -1) showSlide(deck[h.i]);
        }}
        onKeyDown={onKey}
      >
        {deck.map((k) => (
          <span
            key={k}
            className="sl-tick"
            data-cur={k === shown || undefined}
            data-read={(k === read && read !== shown) || undefined}
            data-sec={inSec?.has(k) || undefined}
            aria-hidden="true"
          />
        ))}
      </div>
      {hk && SLIDES[hk] && (
        <div className="sl-thumb" style={arStyle(SLIDES[hk].ar, { left: thumbLeft })} aria-hidden="true">
          {/* its own box, so a light slide colour tints the thumbnail alone (slides.css) */}
          <span className="sl-thumb-img">
            <SlideThumb k={hk} alt="" decoding="async" />
          </span>
          <span className="sl-thumb-n">Slide {slideNumber(hk)}</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- card */

// The two states read as a pair (UX round 1, finding 10; finesse SP1): a
// filled dot and "Following your reading" while the slide follows the
// reading, a hollow dot and "Held on slide 14. You are reading slide 8." with
// Follow again once the reader has stepped away from it.
export function StateLine({ view, mode, none, shown, read }: { view: string; mode: string; none: boolean; shown: string; read: string }) {
  let text = '';
  let follow = false;
  let dot: 'on' | 'off' | '' = '';
  if (view !== 'notes') text = 'Following your reading in Notes';
  else if (mode === 'held') {
    follow = true;
    dot = 'off';
    text = heldText(shown, read, none);
  } else if (none) text = 'Not on the slides. Showing the slide before this part.';
  else if (shown) {
    dot = 'on';
    text = 'Following your reading';
  }
  return (
    <div className="sl-state" data-on={text ? '' : undefined} data-follow={dot || undefined}>
      {dot && <span className="sl-state-dot" aria-hidden="true" />}
      {text && (
        <span className="sl-state-text" title={text}>
          {text}
        </span>
      )}
      {follow && (
        <button type="button" className="sl-follow" title={`Follow again (${altKey('.')})`} onClick={followReading}>
          Follow again
        </button>
      )}
    </div>
  );
}

/** "Held on slide 9. You are reading slide 8.": the held state, here and in the slides window (SP1). */
export function heldText(shown: string, read: string, none: boolean): string {
  const where = none || !read
    ? 'You are reading a part that is not on the slides.'
    : slideLecture(read) !== slideLecture(shown)
      ? `You are reading ${lectureShort(slideLecture(read))} slide ${slideNumber(read)}.`
      : `You are reading slide ${slideNumber(read)}.`;
  return `Held on slide ${slideNumber(shown)}. ${where}`;
}

/** A side panel message under the slide's state row (finesse SP2, lib/panelHint.ts). */
function SlideHint() {
  const msg = useStore(panelHints, (s) => s.slide);
  if (!msg) return null;
  return (
    <p className="sl-hint" role="status">
      {msg}
    </p>
  );
}

/** The slide card (in the side panel, lib/panel.ts and components/SidePanel.tsx). */
export function SlideCard() {
  const key = useStore(slideState, (s) => s.key);
  const read = useStore(slideState, (s) => s.readKey);
  const mode = useStore(slideState, (s) => s.mode);
  const none = useStore(slideState, (s) => s.none);
  const sec = useStore(slideTrack, (s) => s.sec);
  const tick = useStore(slideTrack, (s) => s.readTick);
  const i = useStore(slideState, (s) => s.i);
  const setLen = useStore(slideState, (s) => s.set.length);
  const inSet = useStore(slideState, (s) => s.set[s.i] === s.key);
  const view = useStore(ui, (s) => s.view);
  // the fold chevron shows only while pinned diagrams share the panel
  const row = useStore(panel, (s) => s.row);
  const bar = useStore(panelPrefs, (s) => s.bar) && row;

  const shown = key;
  const deck = deckOf(shown || SLIDE_ORDER[0] || '');
  const at = deck.indexOf(shown);
  const dim = view !== 'notes' || (mode === 'follow' && none);
  const multi = mode === 'follow' && !none && setLen > 1 && inSet;
  const atStart = SLIDE_ORDER.indexOf(shown) <= 0 && !(multi && i > 0);
  const atEnd = SLIDE_ORDER.indexOf(shown) === SLIDE_ORDER.length - 1 && !(multi && i < setLen - 1);
  const lec = slideLecture(shown || deck[0] || SLIDE_ORDER[0] || '');

  return (
    <section className="sl-card" aria-label="Lecture slide">
      <button
        type="button"
        className={'sl-stage' + (dim ? ' is-dim' : '') + (shown ? '' : ' is-empty')}
        // the empty stage takes the first deck's shape; with a slide shown the
        // image layer's own --sl-ar (set at the swap) decides the height
        style={arStyle(slideAspect(shown || deck[0] || ''))}
        aria-label={shown ? `${slideLabel(shown)}. Open large` : 'Lecture slide'}
        title={`Open large (${altKey('O')})`}
        onClick={() => openSlidePeek(shown || undefined)}
      >
        {shown ? <SlideImage k={shown} /> : null}
      </button>
      <div className="sl-meta">
        <span className="sl-num">
          <span className="sl-lec" title={lectureLabel(lec)}>
            {lectureShort(lec)}
          </span>
          {at !== -1 ? (
            <span>
              {at + 1}
              <span className="sl-of"> / {deck.length}</span>
            </span>
          ) : null}
          <button type="button" className="sl-large" aria-label="Open large" title={`Open large (${altKey('O')})`} onClick={() => openSlidePeek(shown || undefined)} disabled={!shown}>
            <IconExpand />
            <span className="sl-large-text">Open large</span>
          </button>
          {multi && (
            <span className="sl-pips" aria-label={`${i + 1} of ${setLen} slides for this passage`}>
              {Array.from({ length: setLen }, (_, j) => (
                <span key={j} className="sl-pip" data-on={j === i || undefined} aria-hidden="true" />
              ))}
              <span className="sl-pips-text" aria-hidden="true">
                {i + 1} of {setLen}
              </span>
            </span>
          )}
        </span>
        <span className="sl-tools">
          {shown ? <SlideOrigToggle k={shown} /> : null}
          <button type="button" className="sl-tool" aria-label="Previous slide" title={`Previous slide (${altKey('[')})`} disabled={atStart} onClick={() => stepSlide(-1)}>
            <IconPrev />
          </button>
          <button type="button" className="sl-tool" aria-label="Next slide" title={`Next slide (${altKey(']')})`} disabled={atEnd} onClick={() => stepSlide(1)}>
            <IconNext />
          </button>
          <button type="button" className="sl-tool" aria-label="Open in a separate window" title={`Open in a separate window (${altKey('L', true)})`} onClick={openSlidesWindow}>
            <IconWindow />
          </button>
          {row && (
            <button
              type="button"
              className="sl-tool sl-fold"
              aria-pressed={bar}
              aria-label={bar ? 'Show the slide picture' : 'Hide the slide picture'}
              title={bar ? `Show the slide picture (${altKey('\u2193', true)})` : 'Hide the slide picture'}
              onClick={toggleSlideBar}
            >
              <IconChevron size={16} />
            </button>
          )}
        </span>
      </div>
      <Scrubber shown={shown} read={tick} sec={sec} />
      <StateLine view={view} mode={mode} none={none} shown={shown} read={read} />
      <SlideHint />
    </section>
  );
}

/** The one line that says the slides are in a separate window. */
export function OutLine() {
  return (
    <section className="sl-out" aria-label="Lecture slides">
      <span className="sl-out-text">The slides are in their own window</span>
      <button type="button" className="sl-follow" onClick={bringSlidesBack}>
        Bring them back
      </button>
    </section>
  );
}

/** Practice and Revise with pinned diagrams: the one line that says the slide is folded, and brings it back (UX round 1, finding 7). */
export function AwayLine({ pinsToo = false }: { pinsToo?: boolean }) {
  return (
    <section className="sl-out sl-away" aria-label="Lecture slide">
      <span className="sl-out-text">The slide follows your reading in Notes.</span>
      <button type="button" className="sl-follow" title={`Show the slide (${altKey('L')})`} onClick={() => setStudySlide(true)}>
        Show slide
      </button>
      {pinsToo && <FoldPinsButton />}
    </section>
  );
}

/* Pinned diagrams in Practice and Revise (UX round 3, item F) */

function FoldPinsButton() {
  return (
    <button type="button" className="sl-follow sl-foldpins" title="Fold the pinned diagrams away while you practise. Notes keeps them." onClick={() => setStudyPins(true)}>
      Fold pins
    </button>
  );
}

/** Practice or Revise with the slide shown: the line above the pinned diagrams that folds them away. */
export function PinFoldLine() {
  return (
    <section className="sl-out sl-away sl-pinfold" aria-label="Pinned diagrams">
      <span className="sl-out-text">Pinned diagrams stay in Notes.</span>
      <FoldPinsButton />
    </section>
  );
}

/** Pinned diagrams folded away in Practice or Revise: the button that brings them back. */
export function PinsFoldedChip() {
  const study = useStore(ui, (s) => s.view !== 'notes');
  const folded = useStore(studyPins, (s) => s.folded);
  const n = useStore(pins, (s) => s.list.length);
  if (!study || !folded || n === 0) return null;
  return (
    <button type="button" className="pins-folded-chip" onClick={() => setStudyPins(false)}>
      Pinned diagrams <span className="pins-folded-n">{n}</span>
    </button>
  );
}

/** The slide card, or the one line that says the slides are in a separate window. */
export function SlideRail() {
  const on = useStore(settings, (s) => s.slides);
  const out = useStore(slideState, (s) => s.out);
  if (!HAS_SLIDES || !on) return null;
  return out ? <OutLine /> : <SlideCard />;
}
