// The link layer: behaviour for internal links (a.xref, rendered by Render.tsx
// to the DOM contract of PLAN.md 2.4), handled through one set of delegated
// listeners on document, plus the three pieces of UI that go with it:
//
//   hover card  hover or keyboard focus on a link for 300ms shows a compact
//               preview next to it (title and the first sentences), with
//               "Go to section" and "Peek"; hover on a marked key term
//               (span.gloss, lib/glossary.ts) shows the term's short
//               definition with "Show in notes";
//   link peek   Shift+click (or "Peek") opens the target in an overlay without
//               leaving the paragraph; links inside it replace its content;
//   slide links "#slide:L7-17": hover shows the slide as a thumbnail (SlideThumb.tsx,
//               which follows the slide colours), a click opens the large
//               slide view (SlidePeek.tsx);
//   Back chip   after any jump that moved the reader, "Back to <section>"
//               in the top bar, beside the crumb, returns to the exact place
//               (linkNav.ts keeps the stack). After a while it shrinks to a
//               compact "Back" chip in the same place (UX round 1: one
//               predictable place while a return destination exists; it no
//               longer moves to a round button by Back to top). The same top
//               bar slot holds the "Back where you left off" note after a
//               restore on load (TopNotice, rendered by Chrome.tsx), so
//               nothing floats over the text.
//
// Hover cards open only after the pointer has really moved since the last
// programmatic scroll (nav.ts hoverGate), so a jump never lands a card under a
// still cursor.
//
// Mounted once, beside the toast. It also installs the script driven page
// motion (theme fade, focus mode slide) from lib/motion.ts.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { LECTURES, WIDGET_SLOTS, resolveHref, trySlotCandidates, tryPresetFor } from '../lib/content';
import type { AnchorInfo } from '../lib/content';
import type { Block, Inline } from '../lib/parser';
import { GLOSSARY, curatedTermForLink } from '../lib/glossary';
import type { GlossTerm } from '../lib/glossary';
import { ui, useStore } from '../lib/store';
import { goTo, hoverGate } from '../lib/nav';
import { whenLanded } from '../lib/jump';
import { resumeNote, startFromTop } from '../lib/scrollspy';
import { parseParams, sendPreset } from '../lib/widgetBus';
import { clearBack, closePeek, distanceFrom, dropBack, goBack, linkNav, openPeek, peekBack, retireBack } from '../lib/linkNav';
import { markTone, useDiagramTone, useDiagramUrl } from '../lib/figPrefs';
import { GraphThumb, graphLink } from 'virtual:notes-graphs';
import { installMotion, motionOK, motionTimeout } from '../lib/motion';
import { SLIDES } from '../lib/slides';
import { SlideThumb } from './SlideThumb';
import { markJump, openSlidePeek, slideLecture, slideNumber } from '../lib/slideSync';
import { Modal, afterDialogsClosed } from './Modal';
import { Blocks, Inl } from './Render';
import { ScriptText } from './Search';
import { IconClose, IconLeft } from './Icons';

const OPEN_DELAY = 300;
const CLOSE_DELAY = 150;
const SCROLL_CLOSE = 40;
const TRY_TIP = 'Open this example in the widget';
// The Back chip retires this long after landing, or once the reader has
// scrolled this many viewports away from the landing point.
const RETIRE_MS = 10000;
const RETIRE_VIEWPORTS = 1.5;
// The "Back where you left off" note hides after this long.
const RESUME_MS = 7000;
// A pointer move longer than this (px) after a programmatic scroll arms hover cards again.
const ARM_MOVE = 3;

/* ---------------------------------------------------------------- targets */

// "slide:L7-17" names a lecture slide; the key, or '' for any other target.
function slideKeyOf(body: string): string {
  if (!body.startsWith('slide:')) return '';
  const k = body.slice(6).trim();
  return SLIDES[k] ? k : '';
}

function isTry(a: HTMLElement): boolean {
  return a.dataset.kind === 'try' || a.classList.contains('xref-try') || (a.dataset.xref || '').startsWith('try:');
}

function linkFrom(t: EventTarget | null): HTMLAnchorElement | null {
  const el = t instanceof Element ? t : null;
  const a = el?.closest<HTMLAnchorElement>('a.xref');
  return a && a.dataset.xref ? a : null;
}

// A marked key term in running text.
function termFrom(t: EventTarget | null): HTMLElement | null {
  const el = t instanceof Element ? t : null;
  const g = el?.closest<HTMLElement>('.gloss');
  return g && g.dataset.gloss && GLOSSARY[g.dataset.gloss] ? g : null;
}

// Anything that opens a hover card: a link, else a key term.
function cardTargetFrom(t: EventTarget | null): HTMLElement | null {
  return linkFrom(t) || termFrom(t);
}

// The heading an explanation sits under: the target itself when it is a
// heading, else the last section heading (h2 to h4) above it in its section.
function focusHeadingOf(domId: string) {
  const el = document.getElementById(domId);
  if (!el) return;
  let h: HTMLElement | null = el.matches('h2, h3, h4') ? el : null;
  if (!h) {
    const box = el.closest<HTMLElement>('section.sec, section.chapter') || document.querySelector<HTMLElement>('.article');
    const all = box ? Array.from(box.querySelectorAll<HTMLElement>('h2, h3, h4')) : [];
    for (const x of all) if (x.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) h = x;
  }
  const t = h || el;
  if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
  t.focus({ preventScroll: true });
}

function focusTarget(domId: string) {
  const el = document.getElementById(domId);
  if (!el) return;
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

// Jump to a place in the notes. From inside an overlay, the overlays close
// first (their exit plays while the page scrolls underneath) and the target is
// focused once they are gone, since focus cannot leave an open modal dialog.
function jump(domId: string, from: Element | null) {
  markJump(); // the slide for the landing place shows at once
  if (from && from.closest('dialog')) {
    closePeek();
    ui.set({ lightbox: null, search: false, help: false });
    goTo(domId);
    afterDialogsClosed(() => focusTarget(domId));
  } else {
    goTo(domId, { focus: true });
  }
}

// "#try:<widget>?<preset>": scroll to a placed instance and load the preset.
// Several instances: among those that can show the request (same tab first,
// else an instance whose `algos` lock allows the link's algorithm; see
// trySlotCandidates), the nearest one after the link in document order, else
// the first of them.
function openTry(link: Element, body: string) {
  const r = resolveHref(body);
  if (!r) return;
  const q = body.indexOf('?');
  const widget = (q === -1 ? body.slice(4) : body.slice(4, q)).trim();
  const asked = q === -1 ? {} : parseParams(body.slice(q + 1));
  const slots = trySlotCandidates(widget, asked);
  // the "Open the simulator in the notes" chip of a placed instance shown in a
  // peek names its own instance
  const own = link instanceof HTMLElement ? link.dataset.slot : undefined;
  const slot =
    (own ? WIDGET_SLOTS.find((s) => s.domId === own) : undefined) ||
    slots.find((s) => {
      const el = document.getElementById(s.domId);
      return !!el && !!(link.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    }) || slots[0];
  const domId = slot ? slot.domId : r.domId;
  jump(domId, link);
  sendPreset(domId, tryPresetFor(slot, asked));
}

// Click (or Enter) on a link. Inside the peek a link replaces the peek's
// content; Shift opens the peek from anywhere.
function activate(link: HTMLElement, mode: 'go' | 'peek') {
  const body = link.dataset.xref || '';
  if (!body) return;
  if (body.startsWith('slide:')) {
    // a slide opens in the large view, from the page or from inside a peek
    const k = slideKeyOf(body);
    if (!k) return;
    if (link.closest('dialog')) {
      closePeek();
      afterDialogsClosed(() => openSlidePeek(k));
    } else openSlidePeek(k);
    return;
  }
  if (body.startsWith('try:') || isTry(link)) {
    openTry(link, body);
    return;
  }
  const r = resolveHref(body);
  if (!r) return;
  if (r.anchor && (mode === 'peek' || link.closest('.peek-doc'))) {
    openPeek(body);
    return;
  }
  // "#fig:<id>?name=value": set the graph's sliders; the page moves only when the graph is not mostly on screen
  if (r.gset && r.anchor?.fig && graphLink(r.anchor.fig.id, r.gset)) return;
  jump(r.domId, link);
}

/* ------------------------------------------------------------- describing */

function blockKind(b: Block | undefined): string {
  switch (b?.t) {
    case 'steps':
      return 'Steps';
    case 'recap':
      return 'Quick revision';
    case 'table':
      return 'Table';
    case 'math':
      return 'Formula';
    case 'figure':
      return 'Figure';
    case 'qa':
      return 'Question';
    default:
      return 'Passage';
  }
}

interface Described {
  kicker: string; // "Section", "Figure 8", "Formula"
  title: ReactNode;
  plain: string; // for labels
  showTitle: boolean; // the peek shows a large title (sections only: blocks carry their own)
}

function describe(a: AnchorInfo): Described {
  const first = a.full[0];
  switch (a.kind) {
    case 'figure':
      return {
        kicker: a.label,
        title: a.fig ? <Inl nodes={a.fig.caption} /> : a.label,
        plain: a.fig?.captionText ? `${a.label}: ${a.fig.captionText}` : a.label,
        showTitle: false,
      };
    case 'question':
      if (first && first.t === 'qa') {
        return { kicker: a.label, title: <Inl nodes={first.titleInl} />, plain: `${a.label}: ${first.title}`, showTitle: false };
      }
      return { kicker: a.label, title: a.label, plain: a.label, showTitle: false };
    case 'chapter':
      return { kicker: 'Chapter', title: a.label, plain: a.label, showTitle: true };
    case 'section':
    case 'sub':
      return { kicker: 'Section', title: a.label, plain: a.label, showTitle: true };
    case 'widget':
      return { kicker: 'Try it', title: a.label, plain: a.label, showTitle: false };
    default: {
      // "Formula: Inclusion property ..." for titled blocks; a paragraph's
      // label is its own opening words, so it is not split
      const m = first && first.t !== 'p' ? /^([^:]{1,40}):\s+(.+)$/.exec(a.label) : null;
      if (m) return { kicker: m[1], title: m[2], plain: a.label, showTitle: false };
      return { kicker: blockKind(first), title: a.label, plain: a.label, showTitle: false };
    }
  }
}

function crumb(a: AnchorInfo, d: Described): string {
  const lec = LECTURES.find((l) => l.id === a.lecture);
  // the lecture as its short id, so the line reaches the section (LK2)
  const parts = [lec ? lec.id : ''];
  if (a.secTitle && a.secTitle !== d.plain && a.kind !== 'chapter') parts.push(a.secTitle);
  return parts.filter(Boolean).join(' · ');
}

/* ---------------------------------------------------------------- snippet
   The hover card shows a title and the first one or two sentences of the
   target, not whole blocks. */

const SNIP_MAX = 230;

// The first run of prose in the blocks (a paragraph, a list item, the body of
// a callout or question), or a lone equation.
function leadInline(blocks: Block[]): Inline[] | null {
  for (const b of blocks) {
    switch (b.t) {
      case 'p':
        if (b.inl.length) return b.inl;
        break;
      case 'list':
        if (b.items[0]) return b.items[0].inl;
        break;
      case 'callout':
      case 'steps':
      case 'recap': {
        const r = leadInline(b.body);
        if (r) return r;
        break;
      }
      case 'qa': {
        const r = leadInline(b.question);
        if (r) return r;
        break;
      }
      case 'math':
        return [{ t: 'math', v: b.v }];
      default:
        break;
    }
  }
  return null;
}

function plainLen(n: Inline): number {
  switch (n.t) {
    case 'text':
    case 'code':
      return n.v.length;
    case 'math':
      return Math.min(24, n.v.length);
    case 'ref':
      return 10;
    default:
      return n.c.reduce((k, c) => k + plainLen(c), 0);
  }
}

// The first `n` sentences of an inline run, cut at a word near `max`
// characters when the sentences run long.
function firstSentences(inl: Inline[], n = 2, max = SNIP_MAX): Inline[] {
  const out: Inline[] = [];
  let len = 0;
  let count = 0;
  for (const node of inl) {
    if (node.t !== 'text') {
      out.push(node);
      len += plainLen(node);
      if (len > max) {
        out.push({ t: 'text', v: '...' });
        return out;
      }
      continue;
    }
    const v = node.v;
    const re = /[.!?](?=\s|$)/g;
    let end = -1;
    let m: RegExpExecArray | null;
    while ((m = re.exec(v))) {
      if (len + m.index > max) break;
      if (++count >= n) {
        end = m.index + 1;
        break;
      }
    }
    if (end !== -1) {
      out.push({ t: 'text', v: v.slice(0, end) });
      return out;
    }
    if (len + v.length > max) {
      const room = Math.max(0, max - len);
      let at = v.lastIndexOf(' ', room);
      if (at < room * 0.5) at = room;
      out.push({ t: 'text', v: v.slice(0, at).trimEnd() + '...' });
      return out;
    }
    out.push(node);
    len += v.length;
  }
  return out;
}

/* ------------------------------------------------------------- hover card */

interface CardState {
  key: number;
  link: HTMLElement;
  body: string;
  anchor: AnchorInfo | null;
  term: GlossTerm | null; // a key term card instead of a link preview
  slide: string; // a slide link: the slide key ('' otherwise)
  named: GlossTerm | null; // a link that names a curated term at its target: show its card text
  host: Element; // the dialog the link sits in, or document.body
  y: number; // the link's top when the card opened (closes on scroll)
  closing: boolean;
}

// Places a card above its link when it fits between the top bar and the link
// with 12px to spare (what is above has been read, what is below is next:
// finesse LK1), else below it, or on the side with more room; always inside
// the viewport (and below the top bar on the page). 8px from the link.
function usePlacement(ref: RefObject<HTMLDivElement | null>, card: CardState) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rects = Array.from(card.link.getClientRects());
    const first = rects[0] || card.link.getBoundingClientRect();
    const last = rects[rects.length - 1] || first;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;
    const gap = 8;
    const bar = card.host === document.body ? document.querySelector('.topbar') : null;
    const barBottom = bar ? bar.getBoundingClientRect().bottom : 0;
    const minTop = barBottom + margin;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const roomBelow = vh - margin - (last.bottom + gap);
    const roomAbove = first.top - gap - minTop;
    const fitsAbove = first.top - barBottom >= h + 12;
    const below = !fitsAbove && (h <= roomBelow || roomBelow >= roomAbove);
    const ref0 = below ? last : first;
    let top = below ? last.bottom + gap : first.top - gap - h;
    top = Math.max(minTop, Math.min(top, vh - margin - h));
    let left = ref0.left - 12;
    left = Math.max(margin, Math.min(left, vw - margin - w));
    // never over the round Back button (or Back to top) in the corner
    if (card.host === document.body) {
      for (const sel of ['.back-mini.is-on', '.to-top.is-on']) {
        const b = document.querySelector(sel)?.getBoundingClientRect();
        if (!b) continue;
        const hit = left < b.right + gap && left + w > b.left - gap && top < b.bottom + gap && top + h > b.top - gap;
        if (!hit) continue;
        if (b.left - gap - w >= margin) left = b.left - gap - w;
        else top = Math.max(minTop, b.top - gap - h);
      }
    }
    el.style.top = `${Math.round(top)}px`;
    el.style.left = `${Math.round(left)}px`;
    el.dataset.side = below ? 'below' : 'above';
    el.style.visibility = '';
  }, [card.key]);
}

function TermCard({ card, onGo }: { card: CardState; onGo: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const t = card.term!;
  usePlacement(ref, card);
  const lec = LECTURES.find((l) => l.id === t.lecture);
  // opened from the keyboard: the term itself keeps focus, so say the keys
  const kb = typeof document !== 'undefined' && document.activeElement === card.link;
  return createPortal(
    <div
      ref={ref}
      className={'xcard xcard-term' + (card.closing ? ' is-closing' : '')}
      role="group"
      aria-label={`Key term: ${t.term}`}
      style={{ visibility: 'hidden' }}
    >
      <p className="xcard-head">
        <span className="xcard-kind">Key term</span>
        <span className="xcard-sec">
          {lec ? `${lec.id} · ` : ''}
          <ScriptText text={t.secTitle} />
        </span>
      </p>
      <p className="xcard-title">
        <ScriptText text={t.term} />
      </p>
      <p className="xcard-text">{t.defInl ? <Inl nodes={t.defInl} /> : <ScriptText text={t.def} />}</p>
      <div className="xcard-foot">
        <button type="button" className="xcard-btn xcard-go" onClick={onGo}>
          Show in notes
        </button>
        {kb && (
          <span className="xcard-keys" aria-hidden="true">
            Enter opens it, Esc closes
          </span>
        )}
      </div>
    </div>,
    card.host,
  );
}

function HoverCard({ card, onGo, onPeek }: { card: CardState; onGo: () => void; onPeek: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const a = card.anchor!;
  const d = describe(a);
  // the thumbnail follows the theme and the diagram style, like the figure
  const tone = useDiagramTone();
  // a graph's thumbnail is drawn by the page, in the current Graph colours look
  const gfig = a.kind === 'figure' && a.fig && a.fig.graph ? a.fig : null;
  const url = useDiagramUrl(a.kind === 'figure' && a.fig && !gfig ? a.fig.id : '');
  const pic = !!url || !!gfig;
  usePlacement(ref, card);
  const named = pic ? null : card.named;
  const lead = pic || named ? null : leadInline(a.preview);
  // a paragraph target's label is its own opening words: no separate title;
  // a figure's caption goes under its thumbnail
  const showTitle = !pic && (named || a.kind !== 'block' || !lead || a.preview[0]?.t !== 'p');

  return createPortal(
    <div
      ref={ref}
      className={'xcard' + (pic ? ' xcard-fig' : '') + (card.closing ? ' is-closing' : '')}
      role="group"
      aria-label={`Preview: ${d.plain}`}
      style={{ visibility: 'hidden' }}
    >
      <p className="xcard-head">
        <span className="xcard-kind">{d.kicker}</span>
        {crumb(a, d) && <span className="xcard-sec">{crumb(a, d)}</span>}
      </p>
      {showTitle && <p className="xcard-title">{d.title}</p>}
      {pic && a.fig ? (
        <>
          <div className="xcard-thumb">
            {gfig ? <GraphThumb fig={gfig} /> : <img className="fig-art" src={url!} alt="" onLoad={markTone(tone)} />}
          </div>
          <p className="xcard-cap">{d.title}</p>
        </>
      ) : named && named.defInl ? (
        <p className="xcard-text">
          <Inl nodes={named.defInl} />
        </p>
      ) : lead ? (
        <p className="xcard-text">
          <Inl nodes={firstSentences(lead)} />
        </p>
      ) : null}
      <div className="xcard-foot">
        <button type="button" className="xcard-btn xcard-go" onClick={onGo}>
          {a.kind === 'chapter' ? 'Go to chapter' : a.kind === 'section' || a.kind === 'sub' ? 'Go to section' : 'Show in notes'}
        </button>
        <button type="button" className="xcard-btn" onClick={onPeek} title="Peek without leaving this place (Shift click the link)">
          Peek
        </button>
      </div>
    </div>,
    card.host,
  );
}

// A slide link: the slide as a thumbnail, with a way to open it large.
function SlideLinkCard({ card, onGo }: { card: CardState; onGo: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const k = card.slide;
  const info = SLIDES[k];
  usePlacement(ref, card);
  const lec = LECTURES.find((l) => l.id === slideLecture(k));
  return createPortal(
    <div
      ref={ref}
      className={'xcard xcard-fig xcard-slide' + (card.closing ? ' is-closing' : '')}
      role="group"
      aria-label={`Preview: slide ${slideNumber(k)}${info && info.title ? `, ${info.title}` : ''}`}
      style={{ visibility: 'hidden' }}
    >
      <p className="xcard-head">
        <span className="xcard-kind">Slide {slideNumber(k)}</span>
        {lec && <span className="xcard-sec">{lec.label} slides</span>}
      </p>
      {/* width and height from the slide entry, so a non 4:3 deck (L7) holds its box while the image decodes */}
      <div className="xcard-thumb xcard-slide-thumb" style={info ? ({ ['--sl-ar' as string]: String(Math.round(info.ar * 1e5) / 1e5) } as CSSProperties) : undefined}>
        {info && <SlideThumb k={k} alt="" decoding="async" />}
      </div>
      {info && info.title && <p className="xcard-cap">{info.title}</p>}
      <div className="xcard-foot">
        <button type="button" className="xcard-btn xcard-go" onClick={onGo}>
          Open large
        </button>
      </div>
    </div>,
    card.host,
  );
}

/* ------------------------------------------------- top bar notice, Back */

function IconBack() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

// Mounted while `on`, and for the length of the exit fade after it: 'in',
// 'out' (fading, still showing its last text) or null (gone, takes no width).
const NOTE_EXIT_MS = 160;
function usePresence(on: boolean): 'in' | 'out' | null {
  const [state, setState] = useState<'in' | 'out' | null>(on ? 'in' : null);
  if (on && state !== 'in') setState('in');
  else if (!on && state === 'in') setState(motionOK() ? 'out' : null);
  useEffect(() => {
    if (state !== 'out') return;
    const t = motionTimeout(() => setState((s) => (s === 'out' ? null : s)), NOTE_EXIT_MS + 40);
    return () => window.clearTimeout(t);
  }, [state]);
  if (on) return 'in';
  return state === 'in' ? (motionOK() ? 'out' : null) : state;
}

const plainTitle = (t: string) => t.replace(/\$/g, '');

// Right after a jump: "Back to <section>" in the top bar. It retires RETIRE_MS
// after landing or once the reader has scrolled RETIRE_VIEWPORTS away from the
// landing point (not while the pointer or focus is on it) to a compact "Back"
// chip in the same place, which stays until the stack is empty.
function BackChip() {
  const back = useStore(linkNav, (s) => s.back);
  const wide = useStore(linkNav, (s) => s.wide);
  const top = back[back.length - 1];
  const on = !!top;
  const compact = !wide;
  const p = usePresence(on);
  // the last place and depth stay in the chip while it fades out
  const last = useRef({ title: '', n: 0 });
  if (top) last.current = { title: plainTitle(top.title), n: back.length };
  const ref = useRef<HTMLDivElement>(null);
  const topKey = top ? top.key : 0;

  useEffect(() => {
    if (!on || !wide) return; // compact already: nothing left to retire
    const el = ref.current;
    const landY = window.scrollY;
    let expired = false;
    let far = false;
    const held = () => !!el && (el.matches(':hover') || el.contains(document.activeElement));
    const tryRetire = () => {
      if ((expired || far) && !held()) retireBack();
    };
    const timer = window.setTimeout(() => {
      expired = true;
      tryRetire();
    }, RETIRE_MS);
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (Math.abs(window.scrollY - landY) > window.innerHeight * RETIRE_VIEWPORTS) {
          far = true;
          tryRetire();
        }
      });
    };
    // once the pointer or focus leaves, a condition met meanwhile applies
    const onLeave = () => requestAnimationFrame(tryRetire);
    window.addEventListener('scroll', onScroll, { passive: true });
    el?.addEventListener('pointerleave', onLeave);
    el?.addEventListener('focusout', onLeave);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      el?.removeEventListener('pointerleave', onLeave);
      el?.removeEventListener('focusout', onLeave);
    };
  }, [on, wide, topKey]);

  // The section title in the top bar comes first (UX round 3): when the
  // named chip would cut the title short, the chip starts compact.
  const active = useStore(ui, (s) => s.active);
  useEffect(() => {
    if (!on || !wide) return;
    const crumb = document.querySelector<HTMLElement>('.topbar .crumb');
    if (!crumb) return;
    let r1 = 0;
    let r2 = 0;
    // two frames: the crumb fits itself first (Chrome.tsx Crumb drops the chapter)
    const check = () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      r1 = requestAnimationFrame(() => {
        r2 = requestAnimationFrame(() => {
          if (crumb.clientWidth > 0 && crumb.scrollWidth > crumb.clientWidth + 1) retireBack();
        });
      });
    };
    check();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    ro?.observe(crumb);
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      ro?.disconnect();
    };
  }, [on, wide, topKey, active]);

  if (!p) return null;
  const { title, n } = last.current;
  const label = `Back to ${title} (b)`;
  return (
    <div
      ref={ref}
      className={'topnote-chip topnote-back' + (compact ? ' is-compact' : '') + (p === 'out' ? ' is-closing' : '')}
      role="group"
      aria-label="Return to your place"
      inert={p === 'out'}
    >
      <button
        type="button"
        className="topnote-go"
        title={label}
        aria-label={n > 1 ? `${label}, ${n} places to go back to` : label}
        onClick={() => {
          markJump();
          goBack();
        }}
      >
        <IconBack />
        {compact ? (
          <span className="topnote-text">Back</span>
        ) : (
          <span className="topnote-text">
            Back to <span className="topnote-title">{title}</span>
          </span>
        )}
        {n > 1 && (
          <span className="topnote-n" aria-hidden="true">
            {n}
          </span>
        )}
      </button>
      <button type="button" className="topnote-x" aria-label="Dismiss" title="Dismiss" onClick={clearBack}>
        <IconClose />
      </button>
    </div>
  );
}

// After the page reopens at the saved place: a short, quiet note with a way
// back to the start. It hides by itself unless the pointer or focus is on it,
// and keeps its text while it fades out.
function ResumeChip({ on }: { on: boolean }) {
  const p = usePresence(on);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (!on) {
      setHold(false);
      return;
    }
    if (hold) return;
    const t = window.setTimeout(() => resumeNote.set({ on: false }), RESUME_MS);
    return () => window.clearTimeout(t);
  }, [on, hold]);
  if (!p) return null;
  return (
    <div
      className={'topnote-chip topnote-resume' + (p === 'out' ? ' is-closing' : '')}
      role="status"
      inert={p === 'out'}
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <span className="topnote-text topnote-plain">Resumed where you left off</span>
      <button type="button" className="topnote-btn" onClick={startFromTop}>
        Start from the top
      </button>
      <button type="button" className="topnote-x" aria-label="Dismiss" title="Dismiss" onClick={() => resumeNote.set({ on: false })}>
        <IconClose />
      </button>
    </div>
  );
}

// The notice slot in the top bar, between the crumb and the spacer. It takes
// its width from the crumb only (the crumb truncates); the buttons on the
// right stay where they are. A jump replaces the resume note.
export function TopNotice() {
  const backOn = useStore(linkNav, (s) => s.back.length > 0);
  const resumeOn = useStore(resumeNote, (s) => s.on);
  useEffect(() => {
    if (backOn && resumeNote.get().on) resumeNote.set({ on: false });
  }, [backOn]);
  return (
    <div className="topnote">
      <BackChip />
      <ResumeChip on={resumeOn && !backOn} />
    </div>
  );
}

/* ---------------------------------------------------------------- link peek */

function LinkPeek() {
  const stack = useStore(linkNav, (s) => s.peek);
  const body = stack.length ? stack[stack.length - 1] : '';
  const r = body ? resolveHref(body) : null;
  const a = r ? r.anchor : null;
  const d = a ? describe(a) : null;
  const bodyRef = useRef<HTMLDivElement>(null);

  // a new target starts at the top
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [body]);

  return (
    <Modal open={!!a} onClose={closePeek} label={d ? `Peek: ${d.plain}` : 'Peek'} className="peek peek-doc">
      {a && d && (
        <div className="peek-panel">
          <header className="peek-bar">
            {stack.length > 1 && (
              <button
                type="button"
                className="icon-btn"
                aria-label="Back to the previous preview"
                title="Back to the previous preview"
                onClick={peekBack}
              >
                <IconLeft />
              </button>
            )}
            <p className="peek-doc-crumb">
              <span className="peek-doc-kind">{d.kicker}</span>
              {crumb(a, d) && <span className="peek-doc-sec">{crumb(a, d)}</span>}
            </p>
            <button type="button" className="peek-chip peek-go" onClick={(e) => jump(a.id, e.currentTarget)}>
              Show in notes
            </button>
            <button type="button" className="icon-btn" aria-label="Close" title="Close (Esc)" onClick={closePeek} autoFocus>
              <IconClose />
            </button>
          </header>
          <div className="peek-doc-body" ref={bodyRef} tabIndex={0} role="document" aria-label={d.plain}>
            <div className="flow" key={body}>
              {d.showTitle && <h2 className="peek-doc-title">{d.title}</h2>}
              <Blocks blocks={a.full} nested />
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ------------------------------------------------------------------ layer */

export function LinkLayer() {
  const [card, setCard] = useState<CardState | null>(null);
  // the controller lives in the effect; the card's buttons reach it here
  const ctl = useRef<{ go: () => void; peek: () => void } | null>(null);

  useEffect(() => installMotion(), []);

  useEffect(() => {
    let cur: CardState | null = null;
    let keySeq = 0;
    let openTimer: number | undefined;
    let closeTimer: number | undefined;
    let removeTimer: number | undefined;
    let pendingLink: HTMLElement | null = null;

    const commit = (c: CardState | null) => {
      cur = c;
      setCard(c);
    };
    const clearOpen = () => {
      window.clearTimeout(openTimer);
      openTimer = undefined;
      pendingLink = null;
    };
    const clearClose = () => {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    };

    const hide = (now: boolean) => {
      clearOpen();
      clearClose();
      if (!cur) return;
      if (now || !motionOK()) {
        window.clearTimeout(removeTimer);
        commit(null);
        return;
      }
      if (cur.closing) return;
      const key = cur.key;
      commit({ ...cur, closing: true });
      window.clearTimeout(removeTimer);
      removeTimer = motionTimeout(() => {
        if (cur && cur.key === key) commit(null);
      }, 120);
    };

    const show = (link: HTMLElement) => {
      pendingLink = null;
      openTimer = undefined;
      if (!link.isConnected) return;
      const term = link.dataset.gloss ? GLOSSARY[link.dataset.gloss] || null : null;
      const body = term ? '' : link.dataset.xref || '';
      const slide = term ? '' : slideKeyOf(body);
      const r = body && !slide && !body.startsWith('slide:') && !isTry(link) ? resolveHref(body) : null;
      if (!term && !slide && (!r || !r.anchor)) {
        hide(false);
        return;
      }
      window.clearTimeout(removeTimer);
      clearClose();
      const named = !term && r && r.anchor ? curatedTermForLink(link.textContent || '', r.anchor.id) : null;
      commit({
        key: ++keySeq,
        link,
        body,
        anchor: r ? r.anchor : null,
        term,
        slide,
        named,
        host: link.closest('dialog') || document.body,
        y: link.getBoundingClientRect().top,
        closing: false,
      });
    };

    // the pointer or focus is on a link: open after a pause
    const want = (link: HTMLElement, delay = OPEN_DELAY) => {
      if (isTry(link)) {
        if (!link.title) link.title = TRY_TIP;
        unwant();
        return;
      }
      clearClose();
      if (cur && cur.link === link && !cur.closing) return;
      if (pendingLink === link) return;
      clearOpen();
      pendingLink = link;
      openTimer = window.setTimeout(() => show(link), delay);
    };
    // the pointer or focus left: close after a short grace period, so the
    // pointer can travel from the link to the card
    const unwant = () => {
      clearOpen();
      if (cur && !cur.closing && closeTimer === undefined) {
        closeTimer = window.setTimeout(() => {
          closeTimer = undefined;
          hide(false);
        }, CLOSE_DELAY);
      }
    };
    const keep = () => clearClose();

    const inCard = (t: EventTarget | null) => t instanceof Element && !!t.closest('.xcard');

    // after a programmatic scroll, hover waits for a real pointer move
    const gate = hoverGate;
    gate.onClose = () => {
      clearOpen();
      if (cur && !cur.closing) hide(false);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      gate.px = e.clientX;
      gate.py = e.clientY;
      if (gate.armed) return;
      if (Number.isNaN(gate.bx)) {
        // no position known when the gate closed: measure from here
        gate.bx = e.clientX;
        gate.by = e.clientY;
        return;
      }
      if (Math.abs(e.clientX - gate.bx) + Math.abs(e.clientY - gate.by) <= ARM_MOVE) return;
      gate.armed = true;
      // open the card for whatever is under the pointer now
      const a = cardTargetFrom(e.target);
      if (a && !e.buttons && !inCard(e.target)) want(a);
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (inCard(e.target)) {
        keep();
        return;
      }
      if (!gate.armed) return;
      const a = cardTargetFrom(e.target);
      if (a && !e.buttons) want(a);
      else if (a) clearOpen();
      else unwant();
    };
    const onOut = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (!e.relatedTarget) unwant(); // left the window
    };
    const onFocusIn = (e: FocusEvent) => {
      if (inCard(e.target)) {
        keep();
        return;
      }
      // the link goBack focuses again: no card
      const skip = gate.skipFocus;
      gate.skipFocus = null;
      if (skip && e.target instanceof Node && skip.contains(e.target)) {
        if (cur || pendingLink) unwant();
        return;
      }
      const a = cardTargetFrom(e.target);
      let kb = false;
      try {
        kb = !!a && a.matches(':focus-visible');
      } catch {
        kb = !!a;
      }
      if (a && kb) want(a);
      // a click on a key term focuses it: the click itself opens or keeps its card
      else if (a && termFrom(a)) return;
      else if (cur || pendingLink) unwant();
    };
    const onFocusOut = (e: FocusEvent) => {
      const to = e.relatedTarget;
      if (inCard(to)) return;
      if (to instanceof Element && cur && cur.link.contains(to)) return;
      if (cardTargetFrom(e.target) || inCard(e.target)) unwant();
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const a = linkFrom(e.target);
      if (!a) {
        // a click on a key term opens its card at once
        const g = termFrom(e.target);
        if (g && !(cur && cur.link === g && !cur.closing)) {
          clearOpen();
          want(g, 0);
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return; // new tab, download: leave to the browser
      e.preventDefault();
      hide(true);
      activate(a, e.shiftKey ? 'peek' : 'go');
    };
    const onKey = (e: KeyboardEvent) => {
      // Enter or Space on a focused key term: its card at once, and from an
      // open card, Enter goes to the explanation (UX round 1, finding 4)
      // Round 3, item D: Enter always does what Show in notes does
      // (goTerm), whether or not the card is open yet; Space opens the card.
      if ((e.key === 'Enter' || e.key === ' ') && !e.altKey && !e.metaKey && !e.ctrlKey) {
        const g = termFrom(e.target);
        if (!g || g !== document.activeElement) return;
        e.preventDefault();
        if (e.repeat) return;
        const term = g.dataset.gloss ? GLOSSARY[g.dataset.gloss] : undefined;
        if (e.key === 'Enter' && term) goTerm(term, g);
        else if (!(cur && cur.link === g && !cur.closing)) {
          clearOpen();
          want(g, 0);
        }
        return;
      }
      if (e.key !== 'Escape' || !cur || cur.closing) return;
      // the first Esc closes only the card, not the dialog under it
      e.preventDefault();
      e.stopPropagation();
      hide(false);
    };

    // the card closes once the link has scrolled away; the Back chip hides
    // when the reader scrolls back to the remembered place by hand
    let ticking = false;
    const checkBack = () => {
      ticking = false;
      const st = linkNav.get().back;
      const e = st[st.length - 1];
      if (e && distanceFrom(e) < window.innerHeight / 2) dropBack(e.key);
    };
    const onScroll = (e: Event) => {
      if (cur && !cur.closing && Math.abs(cur.link.getBoundingClientRect().top - cur.y) > SCROLL_CLOSE) hide(false);
      if (e.target === document && !ticking) {
        ticking = true;
        requestAnimationFrame(checkBack);
      }
    };
    const onResize = () => hide(true);

    // A key term's explanation (the card's button and Enter on the term):
    // close the card, take focus off the term so no card follows it, jump,
    // and once the jump has landed move focus to the heading the explanation
    // sits under (inside an overlay, jump() hands focus over itself).
    const goTerm = (term: GlossTerm, link: HTMLElement) => {
      hide(true);
      const inDialog = !!link.closest('dialog');
      if (document.activeElement === link) link.blur();
      jump(term.target, link);
      if (inDialog) return;
      requestAnimationFrame(() => requestAnimationFrame(() => whenLanded(() => focusHeadingOf(term.target))));
    };

    ctl.current = {
      go: () => {
        const c = cur;
        if (!c) return;
        if (c.term) {
          goTerm(c.term, c.link);
          return;
        }
        hide(true);
        if (c.slide) {
          activate(c.link, 'go');
          return;
        }
        const r = resolveHref(c.body);
        if (r) jump(r.domId, c.link);
      },
      peek: () => {
        const c = cur;
        if (!c) return;
        hide(true);
        if (c.slide) {
          activate(c.link, 'go');
          return;
        }
        openPeek(c.body);
      },
    };

    // a view switch, a peek change or an overlay closing: drop a card whose
    // link is gone or whose overlay is no longer the one in front
    const recheck = () => {
      if (!cur) return;
      const gone = !cur.link.isConnected || !!cur.link.closest('[hidden]');
      const hostShut = cur.host !== document.body && (!(cur.host as HTMLDialogElement).open || cur.host.hasAttribute('data-closing'));
      if (gone || hostShut) hide(true);
    };
    const unsubUi = ui.subscribe(recheck);
    const unsubNav = linkNav.subscribe(recheck);

    const opts = { capture: true, passive: true } as const;
    document.addEventListener('pointermove', onMove, opts);
    document.addEventListener('pointerover', onOver, opts);
    document.addEventListener('pointerout', onOut, opts);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('scroll', onScroll, opts);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove, opts);
      document.removeEventListener('pointerover', onOver, opts);
      document.removeEventListener('pointerout', onOut, opts);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', onFocusOut, true);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('scroll', onScroll, opts);
      window.removeEventListener('resize', onResize);
      unsubUi();
      unsubNav();
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
      window.clearTimeout(removeTimer);
      if (gate.onClose) gate.onClose = null;
      ctl.current = null;
    };
  }, []);

  return (
    <>
      {card &&
        (card.term ? (
          <TermCard key={card.key} card={card} onGo={() => ctl.current?.go()} />
        ) : card.slide ? (
          <SlideLinkCard key={card.key} card={card} onGo={() => ctl.current?.go()} />
        ) : (
          <HoverCard key={card.key} card={card} onGo={() => ctl.current?.go()} onPeek={() => ctl.current?.peek()} />
        ))}
      <LinkPeek />
    </>
  );
}
