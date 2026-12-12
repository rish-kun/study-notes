// The large view of a slide (proposal 1.7): the slide fitted to the viewport
// at its deck's own aspect (up to 780 px tall: 1040 x 780 for a 4:3 deck,
// about 1103 x 780 for an A4 landscape deck), previous and next, a filmstrip
// of the whole lecture (fixed height, width from the aspect), and
// "Explained in the notes": one link per place the slide is mapped, which is
// the reverse direction of the feature ("I remember this slide, where do the
// notes explain it?").
//
// Built on the shared Modal, styled like the figure Expand overlay. Left and
// Right step, Enter goes to the first place in the notes, Esc closes and
// returns focus to the slide card. Stepping here holds the card on the slide
// shown (when the slides are on). Following pauses while it is open.
//
// A page of a source document (instructor notes, config.sources) opens here
// from its "#slide:N3-4" link: the header names the document ("Module 3
// notes, page 4"), Previous and Next and the filmstrip stay inside that
// document, the side panel is never changed, and a portrait page is fitted to
// the stage width and scrolls (UI_DECISIONS.md, "Source pages").
//
// Dark slides (ratings/pdf-dark/final/SPEC.md, 3.4 and 2.4): the stage is a
// SlideImage and the filmstrip items are SlideThumbs, so both follow the
// slide colours; the bar carries the per slide Original toggle. Each
// thumbnail passes its place in the strip, so the dark ones on screen are
// made left to right, after the stage's slide (ratings/pdf-dark/impl/
// FILMSTRIP-FIX.md); the ones scrolled away are not made.

import { useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { PLACES, SLIDES } from '../lib/slides';
import { settings, ui, useStore } from '../lib/store';
import {
  FIRST_SLIDE_LECTURE,
  SLIDE_ORDER,
  deckOf,
  goToSlideInNotes,
  isSourcePage,
  lectureLabel,
  lectureShort,
  showSlide,
  slideLecture,
  slideNumber,
  slideState,
} from '../lib/slideSync';
import { Modal } from './Modal';
import { SlideImage, arStyle } from './SlideRail';
import { SlideThumb } from './SlideThumb';
import { SlideOrigToggle } from './SlideTone';
import { IconClose, IconLeft, IconRight } from './Icons';

const plain = (t: string) => t.replace(/\$/g, '');

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
}

export function SlidePeek() {
  const key = useStore(ui, (s) => s.slidePeek);
  const info = key ? SLIDES[key] : undefined;
  const stripRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const isOpen = !!info;

  // focus the slide itself, so Left, Right and Enter work at once (the Modal
  // child has already called showModal when this parent effect runs)
  useEffect(() => {
    if (isOpen) stageRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  const close = () => ui.set({ slidePeek: null });
  const doc = !!key && isSourcePage(key);
  const show = (k: string | undefined) => {
    if (!k || !SLIDES[k]) return;
    ui.set({ slidePeek: k });
    if (!isSourcePage(k) && (settings.get().slides || slideState.get().out)) showSlide(k);
  };
  const deck = key ? deckOf(key) : [];
  // a deck slide steps on into the next deck; a source page stays inside its document
  const order = doc ? deck : SLIDE_ORDER;
  const at = key ? order.indexOf(key) : -1;
  const prev = at > 0 ? order[at - 1] : undefined;
  const next = at !== -1 && at < order.length - 1 ? order[at + 1] : undefined;
  const unitWord = doc ? 'page' : 'slide';
  const UnitWord = doc ? 'Page' : 'Slide';
  const places = key ? PLACES[key] || [] : [];

  // keep the current thumbnail in view, without scrolling anything else
  useEffect(() => {
    const strip = stripRef.current;
    const cur = strip?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!strip || !cur) return;
    const l = cur.offsetLeft;
    const r = l + cur.offsetWidth;
    if (l < strip.scrollLeft + 8) strip.scrollLeft = Math.max(0, l - 8);
    else if (r > strip.scrollLeft + strip.clientWidth - 8) strip.scrollLeft = r - strip.clientWidth + 8;
  }, [key]);

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      show(prev);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      show(next);
    } else if (e.key === 'Enter') {
      const t = e.target as Element | null;
      if (t && t.closest('button, a')) return; // the control's own action
      if (!key || !places.length) return;
      e.preventDefault();
      goToSlideInNotes(key, 0);
    }
  };

  const lec = key ? slideLecture(key) : FIRST_SLIDE_LECTURE;
  const n = key ? slideNumber(key) : 0;

  return (
    <Modal open={!!info} onClose={close} label={key ? `${lectureLabel(lec)}, ${unitWord} ${n}` : 'Slide'} className="peek sl-peek">
      {key && info && (
        <div className="peek-panel" onKeyDown={onKey}>
          <header className="peek-bar">
            <h2 className="peek-title">
              {doc ? (
                <>
                  <span className="sl-peek-lec">{lectureLabel(lec)}</span>, page {n} <span className="peek-of">of {deck.length}</span>
                </>
              ) : (
                <>
                  <span className="sl-peek-lec" title={lectureLabel(lec)}>
                    {lectureShort(lec)}
                  </span>{' '}
                  Slide {n} <span className="peek-of">of {deck.length}</span>
                </>
              )}
            </h2>
            <div className="peek-nav">
              <SlideOrigToggle k={key} />
              <button type="button" className="icon-btn" aria-label={`Previous ${unitWord}`} title={`Previous ${unitWord} (Left)`} disabled={!prev} onClick={() => show(prev)}>
                <IconLeft />
              </button>
              <button type="button" className="icon-btn" aria-label={`Next ${unitWord}`} title={`Next ${unitWord} (Right)`} disabled={!next} onClick={() => show(next)}>
                <IconRight />
              </button>
            </div>
            <button type="button" className="icon-btn" aria-label="Close" title="Close (Esc)" onClick={close}>
              <IconClose />
            </button>
          </header>
          <div className="sl-peek-body">
            <div
              className={info.ar < 1 ? 'sl-peek-stage sl-peek-doc' : 'sl-peek-stage'}
              tabIndex={0}
              role="img"
              aria-label={info.title ? `${UnitWord} ${n}: ${info.title}` : `${UnitWord} ${n}`}
              ref={stageRef}
            >
              <SlideImage k={key} className="sl-peek-img" />
            </div>
            <aside className="sl-peek-side" aria-label={`Where the notes explain this ${unitWord}`}>
              {info.title && <p className="sl-peek-name">{info.title}</p>}
              <p className="sl-peek-label">Explained in the notes</p>
              {places.length ? (
                <ul className="sl-places">
                  {places.map((p, i) => (
                    <li key={p.bid + i}>
                      <button type="button" className="sl-place" onClick={() => goToSlideInNotes(key, i)}>
                        <span className="sl-place-sec">{plain(p.secTitle || 'In the notes')}</span>
                        {p.excerpt && <span className="sl-place-ex">{p.excerpt}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sl-places-none">This {unitWord} is not mapped to a place in the notes.</p>
              )}
              <p className="sl-peek-keys">
                <kbd>&larr;</kbd> <kbd>&rarr;</kbd> step{places.length ? <>, <kbd>Enter</kbd> shows it in the notes</> : null}
              </p>
            </aside>
          </div>
          <div className="sl-strip" ref={stripRef} role="group" aria-label={`All ${unitWord}s of ${lectureLabel(lec)}`}>
            {deck.map((k, i) => {
              const cur = k === key;
              const s = SLIDES[k];
              return (
                <button
                  key={k}
                  type="button"
                  className="sl-strip-item"
                  aria-current={cur || undefined}
                  aria-label={s && s.title ? `${UnitWord} ${slideNumber(k)}: ${s.title}` : `${UnitWord} ${slideNumber(k)}`}
                  tabIndex={cur ? 0 : -1}
                  style={s ? arStyle(s.ar) : undefined}
                  onClick={() => show(k)}
                >
                  {s && <SlideThumb k={k} order={i} alt="" loading="lazy" decoding="async" draggable={false} />}
                  <span className="sl-strip-n" aria-hidden="true">
                    {slideNumber(k)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
}
