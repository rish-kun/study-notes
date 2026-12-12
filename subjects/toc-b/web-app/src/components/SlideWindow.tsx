// The separate slides window (package S4, proposal 1.8 and 2.3), and the
// notes window's end of the link.
//
// SlideWindow is what `?deck=1` renders instead of the notes: the slide, as
// large as the window allows at its deck's own aspect (4:3, A4 landscape, ...)
// with whole pixel edges, on the page
// background; under it one quiet bar with the deck scrubber, the lecture and
// slide number, the state line and a few tools. Built for a second screen,
// usually full screen (the button, Option F or f). Every key has an Option
// (Alt) form, matched on event.code, because Vimium and similar extensions
// take the single keys (f shows its link hints).
//
// It shows a copy of the notes window's slide state. The notes window owns
// it: stepping here ([, ], arrows, the scrubber) moves the copy at once and
// sends the intent to the notes window, which applies it and answers with
// its state; "." follows the reading again; "In the notes" (g) scrolls the
// notes window to the passage. This window never writes the reader's place
// or settings: it mounts no tracker, no scrollspy and no settings control.
//
// startNotesLink() runs in the notes window (main.tsx): it registers the
// window's open and close with lib/slideSync.ts and sends the slide state on
// every change. SyncDebug is the `debug=sync` overlay of both windows.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ALL_SECTIONS, COURSE, DOC as CONTENT, LECTURES } from '../lib/content';
import { DECK, PLACES, SLIDES } from '../lib/slides';
import { createStore, toast, ui, useStore } from '../lib/store';
import { panelSay } from '../lib/panelHint';
import {
  FIRST_SLIDE_LECTURE,
  HAS_SLIDES,
  SLIDE_ORDER,
  deckOf,
  followReading,
  goToSlideInNotes,
  registerDeckWindow,
  setSlidesOut,
  lectureLabel,
  lectureShort,
  showSlide,
  slideAspect,
  slideLecture,
  slideNumber,
  slideState,
  slideTrack,
  stepSlide,
} from '../lib/slideSync';
import {
  browserDeckEnv,
  browserNotesEnv,
  createDeckLink,
  createNotesLink,
  saveOutFlag,
  shortHash,
} from '../lib/slideLink';
import type { DeckLink, DeckStatus, LinkStats, Via, WireLook, WireState, WireTone } from '../lib/slideLink';
import { COURSE_ID } from '../lib/coursePrefs';
import { decodeHop, hopDeckUrl, hopGo, hopHere } from '../lib/courseCore';
import { Scrubber, SlideImage, heldText, slideLabel } from './SlideRail';
import { SlideOrigToggle } from './SlideTone';
import { SLIDE_DARK_ON, setRemoteTone, setSlideOriginal, slideTone } from '../lib/slideTone';
import type { SlideLook } from '../lib/slideTone';
import { themeOnScreen, themeTone } from '../lib/themes';
import { IconNext, IconPrev } from './Icons';
import { IS_MAC, MOD_CMD, altKey, keyHint } from '../lib/keys';
import { inFullscreen, toggleFullscreen } from '../lib/fullscreen';
// slides.css comes with App (imported first in main.tsx); this one is scoped to .sw
import '../styles/slides.css';
import '../styles/slide-window.css';

/* ------------------------------------------------------------- shared bits */

/** Same file, same lectures: the id that keeps two different note files (both file://) apart. */
function docId(): string {
  const lecs = Object.keys(DECK).join('+') || 'none';
  let path = '';
  try {
    path = window.location.pathname;
  } catch {
    /* no location */
  }
  return `${lecs}:${shortHash(path)}`;
}

// the link of this window, for the debug overlay
let activeStats: (() => LinkStats) | null = null;

const plain = (t: string) => t.replace(/\$/g, '').replace(/\\[a-zA-Z]+\s*/g, '').trim();

const SEC_TITLE: Record<string, string> = {};
for (const ch of CONTENT.chapters) SEC_TITLE[ch.id] = plain(ch.title);
for (const s of ALL_SECTIONS) SEC_TITLE[s.id] = plain(s.title);

function lectureTitle(lec: string): string {
  return LECTURES.find((l) => l.id === lec)?.title || '';
}

/* ------------------------------------------------------ the notes window */

/** Called once in the notes window, before the first render (a reload with the slides out keeps the rail collapsed from the first frame). */
export function startNotesLink(): void {
  if (!HAS_SLIDES || typeof window === 'undefined') return;
  // the popup is sized for the slide shown when it opens (its deck's aspect)
  const { env, listen } = browserNotesEnv(docId(), () => {
    const s = slideState.get();
    return slideAspect(s.key || s.readKey || SLIDE_ORDER[0] || '');
  });
  const theme = (): 'light' | 'dark' => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  // the tone of the theme on screen (lib/themes.ts), so a stray attribute is never sent
  const tone = (): WireTone | undefined => {
    const root = document.documentElement;
    return themeTone(themeOnScreen(root.getAttribute('data-theme'), root.getAttribute('data-tone'))) ?? undefined;
  };

  // remember in this tab whether the slides are out (the reload case)
  let lastOut = slideState.get().out;
  slideState.subscribe(() => {
    const out = slideState.get().out;
    if (out === lastOut) return;
    lastOut = out;
    saveOutFlag(out);
  });

  const link = createNotesLink(env, {
    snapshot(): WireState {
      const s = slideState.get();
      const t = slideTrack.get();
      const d = slideTone.get();
      return {
        key: s.key,
        set: s.set,
        i: s.i,
        mode: s.mode,
        none: s.none,
        readKey: s.readKey,
        sec: t.sec,
        readTick: t.readTick,
        view: ui.get().view,
        theme: theme(),
        ...(tone() ? { tone: tone() } : {}),
        // slide colours (lib/slideTone.ts): the look this window resolved, whether
        // it shows slides dark, and the shown slide's "Original"
        ...(SLIDE_DARK_ON && d.dark ? { slides: 'dark' as const } : {}),
        look: d.look as WireLook, // always, Original too (lib/slideLink.ts)
        ...(SLIDE_DARK_ON && s.key && d.orig[s.key] ? { orig: true as const } : {}),
      };
    },
    step: (d) => stepSlide(d),
    show: (key) => {
      if (SLIDES[key]) showSlide(key);
    },
    follow: () => followReading(),
    goto: (key) => {
      if (!SLIDES[key]) return;
      if (!goToSlideInNotes(key)) toast(`The notes do not cover slide ${slideNumber(key)}`);
    },
    // this window owns the list of originals; its next state carries the result
    orig: (key, on) => {
      if (SLIDES[key]) setSlideOriginal(key, on);
    },
    isOut: () => slideState.get().out,
    setOut: (out) => setSlidesOut(out),
    // in the slide's state row for 8s (finesse 4.6), the top bar slot when no slide is shown
    blocked: () => panelSay(`Pop-up blocked. Allow pop-ups for this page, then press ${altKey('L', true)} again`, 8000),
  });
  activeStats = link.stats;

  registerDeckWindow({ open: () => link.open(), close: () => link.close() });

  // everything the slides window shows: the slide state, the scrubber's
  // reading tick and section, the view, the theme and the slide colours
  slideState.subscribe(link.changed);
  slideTrack.subscribe(link.changed);
  slideTone.subscribe(link.changed);
  let view = ui.get().view;
  ui.subscribe(() => {
    const v = ui.get().view;
    if (v === view) return;
    view = v;
    link.changed();
  });
  try {
    new MutationObserver(link.changed).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-tone'] });
  } catch {
    /* no observer: the theme travels with the next state */
  }
  listen((raw, via, source) => link.receive(raw, via, source));
  window.addEventListener('pagehide', () => link.bye());

  // UX round 5 (lib/courseCore.ts, the course hop): a slides window of
  // another part of this course, opened from this tab, lost its notes page
  // because this tab moved here (a course link, the part switch, Back or
  // Forward). Send it to this part's slides, paired with this page; it loads
  // them itself and links as usual. Only the window that opened it hears it.
  if (COURSE && COURSE_ID) {
    const course = COURSE_ID;
    const here = COURSE.index;
    window.addEventListener('message', (e: MessageEvent) => {
      const h = decodeHop(e.data, course, COURSE.parts.length);
      if (!h || h.t !== 'here' || h.part === here || !e.source) return;
      try {
        (e.source as Window).postMessage(hopGo(course, here, link.sid()), '*');
      } catch {
        /* the window went away */
      }
    });
  }
}

/* ------------------------------------------------------ the slides window */

interface DeckUi {
  status: DeckStatus;
  fs: boolean; // the page is in full screen (the Fullscreen API)
  fsHint: boolean; // the browser refused full screen: say how else to get it
  keys: boolean; // the key list is open
}

const deckUi = createStore<DeckUi>({ status: 'connecting', fs: false, fsHint: false, keys: false });

let deckLink: DeckLink | null = null;
let quiet = 0; // > 0 while this window changes its own copy (not a reader action to send)

function quietly(fn: () => void) {
  quiet++;
  try {
    fn();
  } finally {
    quiet--;
  }
}

function deckStep(d: 1 | -1) {
  quietly(() => stepSlide(d));
  deckLink?.intent({ t: 'step', d });
}

function deckShow(key: string) {
  if (!SLIDES[key]) return;
  quietly(() => showSlide(key));
  deckLink?.intent({ t: 'show', key });
}

function deckFollow() {
  quietly(() => followReading());
  deckLink?.intent({ t: 'follow' });
}

// "Original" on the slide here: shown at once, and sent to the notes window,
// which owns the list (its state holds back until it has applied this)
function deckOrig(key: string, on: boolean) {
  if (!SLIDES[key] || deckUi.get().status !== 'linked') return;
  const d = slideTone.get();
  setRemoteTone(d.look, d.dark, key, on);
  deckLink?.intent({ t: 'orig', key, on });
}

function deckGoto(key: string) {
  if (!key || !PLACES[key]?.length || deckUi.get().status !== 'linked') return;
  deckLink?.intent({ t: 'goto', key });
}

function setTheme(t: 'light' | 'dark', tone?: WireTone) {
  const root = document.documentElement;
  if (root.getAttribute('data-theme') !== t) root.setAttribute('data-theme', t);
  if (tone) {
    if (root.getAttribute('data-tone') !== tone) root.setAttribute('data-tone', tone);
  } else root.removeAttribute('data-tone');
}

function applyRemote(st: WireState) {
  const set = st.set.filter((k) => SLIDES[k]);
  const cur = slideState.get();
  quietly(() => {
    slideState.set({
      key: SLIDES[st.key] ? st.key : cur.key,
      set,
      i: st.i < set.length ? st.i : -1,
      mode: st.mode,
      none: st.none,
      readKey: SLIDES[st.readKey] ? st.readKey : '',
    });
    const t = slideTrack.get();
    const readTick = SLIDES[st.readTick] ? st.readTick : '';
    if (t.sec !== st.sec || t.readTick !== readTick) slideTrack.set({ sec: st.sec, readTick });
    if (ui.get().view !== st.view) ui.set({ view: st.view });
  });
  setTheme(st.theme, st.tone);
  // a state without `look` (a notes page built before the eight slide
  // colours of ratings/themes/SPEC.md) gets that page's picture: Dark,
  // Night's paper in Night, cream in Paper, else the original
  const look: SlideLook = st.look ?? (st.slides === 'dark' ? (st.tone === 'night' ? 'night' : 'dark') : st.tone === 'paper' ? 'paper' : 'original');
  setRemoteTone(look, st.slides === 'dark', st.key, st.orig === true);
}

/**
 * The course hop, slides window side (UX round 5, lib/courseCore.ts). While
 * no notes page is linked, say "here, part N" to the window that opened this
 * one (the reader's tab) twice a second. When the tab now shows another part
 * of the course, that page answers with its part and session, and this window
 * loads that part's slides page itself, paired with it. No window is opened;
 * a window that was not opened from a notes tab has no opener and never hops.
 */
function startDeckHop(link: DeckLink): () => void {
  if (!COURSE || !COURSE_ID) return () => {};
  const course = COURSE_ID;
  const parts = COURSE.parts;
  const me = COURSE.index;
  let moving = false;
  const opener = (): Window | null => {
    try {
      const op = window.opener as Window | null;
      return op && !op.closed ? op : null;
    } catch {
      return null;
    }
  };
  const unlinked = () => {
    const s = link.status();
    return s === 'waiting' || s === 'alone' || s === 'connecting';
  };
  const say = () => {
    if (moving || !unlinked()) return;
    const op = opener();
    if (!op) return;
    try {
      op.postMessage(hopHere(course, me), '*');
    } catch {
      /* the tab is between pages: the next tick tries again */
    }
  };
  const onMessage = (e: MessageEvent) => {
    const h = decodeHop(e.data, course, parts.length);
    if (!h || h.t !== 'go' || h.part === me || moving || !unlinked()) return;
    const op = opener();
    if (!op || e.source !== op) return;
    moving = true;
    try {
      window.location.replace(hopDeckUrl(window.location.href, parts[h.part], h.k));
    } catch {
      moving = false;
    }
  };
  window.addEventListener('message', onMessage);
  const t = window.setInterval(say, 500);
  // at once when the notes page says bye (the tab is leaving for another page)
  const unsub = deckUi.subscribe(() => {
    if (unlinked()) say();
  });
  return () => {
    window.removeEventListener('message', onMessage);
    window.clearInterval(t);
    unsub();
  };
}

/** Starts this window's end of the link. Returns the uninstall function. */
function startDeckLink(): () => void {
  const { env, listen } = browserDeckEnv(docId());
  const link = createDeckLink(env, {
    apply: applyRemote,
    status(s) {
      deckUi.set({ status: s });
      // not linked and nothing shown yet: a plain deck viewer from slide 1
      if (s !== 'linked' && s !== 'connecting' && !slideState.get().key && SLIDE_ORDER[0]) {
        quietly(() => slideState.set({ key: SLIDE_ORDER[0], mode: 'held', i: -1 }));
      }
    },
  });
  deckLink = link;
  activeStats = link.stats;

  // the scrubber (shared with the rail) calls showSlide itself: send it on
  let lastKey = slideState.get().key;
  const unsub = slideState.subscribe(() => {
    const k = slideState.get().key;
    if (k === lastKey) return;
    lastKey = k;
    if (!quiet && k) link.intent({ t: 'show', key: k });
  });

  const unlisten = listen((raw, via: Via, source) => link.receive(raw, via, source));
  const onHide = () => link.bye();
  const onVis = () => {
    if (document.visibilityState === 'visible') link.wake();
  };
  window.addEventListener('pagehide', onHide);
  document.addEventListener('visibilitychange', onVis);
  link.start();
  const stopHop = startDeckHop(link);
  return () => {
    stopHop();
    unsub();
    unlisten();
    window.removeEventListener('pagehide', onHide);
    document.removeEventListener('visibilitychange', onVis);
    link.stop();
    deckLink = null;
  };
}

/* ------------------------------------------------------------ full screen
   lib/fullscreen.ts makes the request synchronously inside the click or key
   handler. The button's state comes only from the fullscreenchange event; a
   refusal shows a short hint with the browser's own way to fill the screen.
   The layout fills a maximised or OS full screen window the same way, because
   the slide is sized from the window (the ResizeObserver below). */

let fsHintT: number | undefined;

function hideFsHint() {
  window.clearTimeout(fsHintT);
  if (deckUi.get().fsHint) deckUi.set({ fsHint: false });
}

function fullscreenRefused() {
  if (inFullscreen()) return;
  deckUi.set({ fsHint: true });
  window.clearTimeout(fsHintT);
  fsHintT = window.setTimeout(() => deckUi.set({ fsHint: false }), 10000);
}

/** The fullscreenchange (and webkit) event: the one source of the button's state. */
function syncFullscreen() {
  const fs = inFullscreen();
  if (fs) hideFsHint();
  if (deckUi.get().fs !== fs) deckUi.set({ fs });
}

/** Full screen on or off, from the button or Option F (f). */
function toggleFs(): void {
  toggleFullscreen(fullscreenRefused);
}

const FS_HINT = IS_MAC
  ? "Your browser blocked full screen here. Use the window's green button or press Control+Command+F."
  : "Your browser blocked full screen here. Use the browser's own full screen (often F11) or maximise the window.";

/** The window fills the whole screen without the Fullscreen API (the green button, F11, a maximised popup). */
function fillsScreen(): boolean {
  try {
    return window.innerWidth >= window.screen.width - 2 && window.innerHeight >= window.screen.height - 2;
  } catch {
    return false;
  }
}

function toggleKeys(open = !deckUi.get().keys) {
  if (deckUi.get().keys !== open) deckUi.set({ keys: open });
}

function isTyping(el: HTMLElement | null): boolean {
  return !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
}

/* ---------------------------------------------------------------- pieces */

const IconFull = ({ on }: { on: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {on ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
  </svg>
);

const IconNotes = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M6 3.5h8.5L19 8v12.5H6z" />
    <path d="M14 3.5V8h5M9 12h7M9 15.5h7M9 19h4" />
  </svg>
);

const IconKeys = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <rect x="2.5" y="6" width="19" height="12" rx="2" />
    <path d="M6.5 10h1M10.5 10h1M14.5 10h1M17.5 10h.5M8 14h8" />
  </svg>
);

// the window's key list: [Option (Alt) form first, then the other keys], what it does
const WINDOW_KEYS: [string[], string][] = [
  [[altKey('F'), 'f'], 'Full screen on or off (Esc leaves it)'],
  [[altKey(']'), 'Right'], 'Next slide'],
  [[altKey('['), 'Left'], 'Previous slide'],
  [[altKey('.')], 'Follow your reading again'],
  [[altKey('G'), 'g', 'Enter'], 'Show this slide in the notes'],
  [['Home', 'End'], 'First or last slide of the lecture'],
  [[altKey('/'), `${MOD_CMD} /`, '?'], 'Show or hide this list'],
];

function KeyList() {
  const open = useStore(deckUi, (s) => s.keys);
  if (!open) return null;
  return (
    <div className="sw-keys" id="sw-keys" role="dialog" aria-label="Keys in this window">
      <table>
        <tbody>
          {WINDOW_KEYS.map(([keys, what]) => (
            <tr key={what}>
              <td className="sw-keys-k">
                {keys.map((k, j) => (
                  <span key={k}>
                    {j > 0 && <span className="sw-keys-or"> or </span>}
                    <kbd>{k}</kbd>
                  </span>
                ))}
              </td>
              <td>{what}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sw-keys-note">
        Vimium and similar extensions take single keys such as f. The {IS_MAC ? 'Option (\u2325)' : 'Alt'} forms always reach this window.
      </p>
    </div>
  );
}

function FsHint() {
  const on = useStore(deckUi, (s) => s.fsHint);
  if (!on) return null;
  return (
    <div className="sw-hint" role="status">
      <span>{FS_HINT}</span>
      <button type="button" className="sl-follow" onClick={hideFsHint}>
        OK
      </button>
    </div>
  );
}

const STATUS_TEXT: Record<DeckStatus, string> = {
  connecting: 'Linking to the notes',
  linked: 'Linked to the notes',
  waiting: 'Waiting for the notes',
  alone: 'Not linked to the notes',
  released: 'Not linked to the notes',
};

function Banner({ status }: { status: DeckStatus }) {
  // "Linking" stays quiet for a moment: a normal open links well within it
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (status !== 'connecting') return;
    setLate(false);
    const t = window.setTimeout(() => setLate(true), 900);
    return () => window.clearTimeout(t);
  }, [status]);
  if (status === 'linked' || (status === 'connecting' && !late)) return null;
  let title = '';
  let body = '';
  let action = '';
  if (status === 'connecting') {
    title = 'Linking to the notes';
  } else if (status === 'waiting') {
    title = 'Waiting for the notes';
    body = 'It links again when the notes tab is back. Until then, step through the slides here.';
  } else if (status === 'alone') {
    title = 'Not linked to the notes';
    body = `Open the slides window from the notes: the window button under the slide, or ${altKey('L', true)}. You can still step through the slides here.`;
    action = 'Try again';
  } else {
    title = 'The slides are back in the notes tab';
    body = 'This window has stopped following your reading.';
    action = 'Link again';
  }
  return (
    <div className="sw-banner" role="status" data-status={status}>
      <span className="sw-banner-dot" aria-hidden="true" />
      <span className="sw-banner-text">
        <strong>{title}</strong>
        {body && <span>{body}</span>}
      </span>
      {action && (
        <button type="button" className="sl-follow" onClick={() => deckLink?.relink()}>
          {action}
        </button>
      )}
    </div>
  );
}

// the same words as the slide card in the notes (SlideRail.tsx StateLine, finesse SP1)
function stateText(view: string, mode: string, none: boolean, shown: string, read: string): string {
  if (view !== 'notes') return 'Following your reading in Notes';
  if (mode === 'held') return heldText(shown, read, none);
  if (none) return 'Not on the slides. Showing the slide before this part.';
  return '';
}

/* ---------------------------------------------------------------- window */

const PAD = 24; // px around the slide (12 in a small window)

/**
 * The slide box in whole pixels: the largest box of aspect `ar` inside W x H
 * less the padding, width even, height round(width / ar), centred on whole
 * pixels. When the next even width down gives an exact aspect and the widest
 * does not (a 4:3 deck: a width divisible by 4), that one is taken.
 */
function fitSlideBox(W: number, H: number, ar: number): { w: number; h: number; x: number; y: number } {
  const a = ar > 0 && Number.isFinite(ar) ? ar : 4 / 3;
  const pad = W < 720 || H < 480 ? 12 : PAD;
  const maxH = Math.max(0, H - 2 * pad);
  let w = Math.floor(Math.min(W - 2 * pad, maxH * a));
  w = Math.max(0, w - (w % 2));
  const exact = (c: number) => c > 0 && Math.abs(c / Math.round(c / a) - a) < 1e-9;
  if (!exact(w) && exact(w - 2)) w -= 2;
  const h = w > 0 ? Math.min(maxH, Math.round(w / a)) : 0;
  return { w, h, x: Math.floor((W - w) / 2), y: Math.floor((H - h) / 2) };
}

export default function SlideWindow() {
  const key = useStore(slideState, (s) => s.key);
  const read = useStore(slideState, (s) => s.readKey);
  const mode = useStore(slideState, (s) => s.mode);
  const none = useStore(slideState, (s) => s.none);
  const i = useStore(slideState, (s) => s.i);
  const setLen = useStore(slideState, (s) => s.set.length);
  const inSet = useStore(slideState, (s) => s.set[s.i] === s.key);
  const sec = useStore(slideTrack, (s) => s.sec);
  const tick = useStore(slideTrack, (s) => s.readTick);
  const view = useStore(ui, (s) => s.view);
  const status = useStore(deckUi, (s) => s.status);
  const fs = useStore(deckUi, (s) => s.fs);
  const keysOpen = useStore(deckUi, (s) => s.keys);
  const areaRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, x: 0, y: 0, aw: 0 });
  // aspect of the slide on screen: the image layer reports it at mount and at
  // each swap, so the box changes shape together with the fade
  const [ar, setAr] = useState(() => slideAspect(slideState.get().key || SLIDE_ORDER[0] || ''));
  const arRef = useRef(ar);
  const fitRef = useRef<() => void>(() => undefined);
  const slideRef = useRef<HTMLDivElement>(null);
  // called by the image layer at the swap (a decode callback, outside React):
  // the box is resized in the same frame, React's state follows
  const onAspect = (a: number) => {
    if (a === arRef.current) return;
    arRef.current = a;
    const el = slideRef.current;
    const area = areaRef.current;
    if (el && area) {
      const b = fitSlideBox(area.clientWidth, area.clientHeight, a);
      el.style.width = `${b.w}px`;
      el.style.height = `${b.h}px`;
      el.style.left = `${b.x}px`;
      el.style.top = `${b.y}px`;
    }
    setAr(a);
  };

  useEffect(() => startDeckLink(), []);

  // the slide: the largest box of the slide's aspect that fits, whole pixels,
  // centred on whole pixels, so the image is scaled once and never lands
  // between pixels
  useLayoutEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const fit = () => {
      const W = area.clientWidth;
      const H = area.clientHeight;
      const next = { ...fitSlideBox(W, H, arRef.current), aw: W };
      setBox((b) => (b.w === next.w && b.h === next.h && b.x === next.x && b.y === next.y && b.aw === next.aw ? b : next));
    };
    fitRef.current = fit;
    fit();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(fit);
      ro.observe(area);
    }
    window.addEventListener('resize', fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  // a slide of another deck (another aspect) re-fits without a resize event
  useLayoutEffect(() => {
    arRef.current = ar;
    fitRef.current();
  }, [ar]);

  // keys, full screen, the key list, the pointer in full screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (isTyping(t)) return;
      const s = slideState.get();
      // Cmd or Ctrl + /: the key list, as the shortcut sheet in the notes window
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.code === 'Slash') {
        e.preventDefault();
        toggleKeys();
        return;
      }
      if (e.metaKey || e.ctrlKey) return;
      // Option or Alt forms, matched on e.code (Option changes the character on
      // a Mac). Extensions such as Vimium leave these to the page.
      if (e.altKey) {
        switch (e.code) {
          case 'KeyF':
            toggleFs(); // synchronous, inside the key gesture
            break;
          case 'BracketRight':
            deckStep(1);
            break;
          case 'BracketLeft':
            deckStep(-1);
            break;
          case 'Period':
            deckFollow();
            break;
          case 'KeyG':
            deckGoto(s.key);
            break;
          case 'Slash':
            toggleKeys();
            break;
          default:
            return;
        }
        e.preventDefault();
        return;
      }
      const inSlider = !!t?.closest?.('[role="slider"]');
      const onButton = !!t?.closest?.('button');
      // the bracket keys by position when the event names them otherwise (UX round 3, lib/shortcuts.ts plainChar)
      const key = e.key.length !== 1 && (e.code === 'BracketRight' || e.code === 'BracketLeft') && !e.shiftKey ? (e.code === 'BracketRight' ? ']' : '[') : e.key;
      switch (key) {
        case 'Escape':
          if (!deckUi.get().keys) return;
          toggleKeys(false);
          break;
        case '?':
          toggleKeys();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
          if (inSlider) return;
          deckStep(1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          if (inSlider) return;
          deckStep(-1);
          break;
        case ']':
          deckStep(1);
          break;
        case '[':
          deckStep(-1);
          break;
        case ' ':
          if (onButton) return;
          deckStep(e.shiftKey ? -1 : 1);
          break;
        case 'Home':
        case 'End': {
          if (inSlider) return;
          const deck = deckOf(s.key || SLIDE_ORDER[0] || '');
          const k = e.key === 'Home' ? deck[0] : deck[deck.length - 1];
          if (k) deckShow(k);
          break;
        }
        case '.':
          deckFollow();
          break;
        case 'f':
        case 'F':
          toggleFs();
          break;
        case 'g':
        case 'G':
          deckGoto(s.key);
          break;
        case 'Enter':
          if (onButton || inSlider) return;
          deckGoto(s.key);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    // a click outside the key list closes it
    const onDown = (e: PointerEvent) => {
      if (!deckUi.get().keys) return;
      const el = e.target as Element | null;
      if (el?.closest?.('.sw-keys, .sw-keys-btn')) return;
      toggleKeys(false);
    };
    // in full screen (or a window that fills the screen) the pointer hides over the slide after a moment of rest
    let idleT: number | undefined;
    const onMove = () => {
      const root = rootRef.current;
      if (!root) return;
      root.removeAttribute('data-idle');
      window.clearTimeout(idleT);
      if (inFullscreen() || fillsScreen()) idleT = window.setTimeout(() => root.setAttribute('data-idle', ''), 2500);
    };
    const onFs = () => {
      syncFullscreen();
      onMove();
    };
    syncFullscreen();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown, true);
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    document.addEventListener('fullscreenerror', fullscreenRefused);
    document.addEventListener('webkitfullscreenerror', fullscreenRefused);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('webkitfullscreenchange', onFs);
      document.removeEventListener('fullscreenerror', fullscreenRefused);
      document.removeEventListener('webkitfullscreenerror', fullscreenRefused);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onMove);
      window.clearTimeout(idleT);
    };
  }, []);

  const shown = key;
  const deck = deckOf(shown || SLIDE_ORDER[0] || '');
  const at = deck.indexOf(shown);
  const lec = slideLecture(shown || deck[0] || SLIDE_ORDER[0] || FIRST_SLIDE_LECTURE);
  const linked = status === 'linked';

  useEffect(() => {
    document.title = shown && at !== -1 ? `Slides ${lectureShort(lec)} ${at + 1}/${deck.length}` : 'Slides';
  }, [shown, at, lec, deck.length]);

  // OV1 (Engineer A): a status message replaces the state text for its duration
  const msg = useStore(ui, (s) => s.toast);

  if (!HAS_SLIDES) {
    return (
      <div className="sw sw-empty">
        <p>This copy of the notes has no lecture slides.</p>
      </div>
    );
  }

  const dim = linked && (view !== 'notes' || (mode === 'follow' && none));
  const multi = linked && mode === 'follow' && !none && setLen > 1 && inSet;
  const atStart = SLIDE_ORDER.indexOf(shown) <= 0 && !(multi && i > 0);
  const atEnd = SLIDE_ORDER.indexOf(shown) === SLIDE_ORDER.length - 1 && !(multi && i < setLen - 1);
  const text = msg || (linked && shown ? stateText(view, mode, none, shown, read) : '');
  const held = linked && view === 'notes' && mode === 'held';
  const secTitle = linked && !text ? SEC_TITLE[sec] || '' : !linked ? lectureTitle(lec) : '';
  const canGo = linked && !!shown && !!PLACES[shown]?.length;
  // the bar is as wide as the slide (at least 560, so the scrubber stays usable in a small window)
  const barW = Math.max(box.w, Math.min(560, box.aw - 24));

  return (
    <div className="sw" ref={rootRef} data-fs={fs || undefined}>
      <div className="sw-area" ref={areaRef}>
        {box.w > 0 && (
          <div
            ref={slideRef}
            className={'sw-slide' + (dim ? ' is-dim' : '')}
            style={{ width: box.w, height: box.h, left: box.x, top: box.y }}
            role="img"
            aria-label={shown ? `${lectureLabel(lec)}, ${slideLabel(shown)}` : 'Lecture slide'}
          >
            {shown ? <SlideImage k={shown} onAspect={onAspect} /> : linked ? <p className="sw-wait">A slide appears when you reach a part the slides cover</p> : null}
          </div>
        )}
        {box.w === 0 && (
          // SP5: before the window has a size, a frame of the deck's shape, so
          // the first paint is not an empty canvas
          <div className="sw-frame-box" aria-hidden="true">
            <div className="sw-slide sw-frame" style={{ ['--sw-ar' as string]: String(ar) } as CSSProperties} />
          </div>
        )}
        <Banner status={status} />
        <FsHint />
      </div>
      <KeyList />
      <footer className="sw-bar" style={box.aw ? { width: barW } : undefined}>
        <Scrubber shown={shown} read={linked ? tick : ''} sec={linked ? sec : ''} />
        <div className="sw-row">
          <span className="sw-num">
            <span className="sl-lec" title={lectureLabel(lec)}>
              {lectureShort(lec)}
            </span>
            {at !== -1 ? (
              <span>
                {at + 1}
                <span className="sl-of"> / {deck.length}</span>
              </span>
            ) : null}
            {multi && (
              <span className="sl-pips" aria-label={`${i + 1} of ${setLen} slides for this passage`}>
                {Array.from({ length: setLen }, (_, j) => (
                  <span key={j} className="sl-pip" data-on={j === i || undefined} aria-hidden="true" />
                ))}
              </span>
            )}
          </span>
          <span className="sw-mid" aria-live="polite">
            {text ? (
              <span className="sw-state" title={text}>
                {text}
              </span>
            ) : secTitle ? (
              <span className="sw-sec" title={secTitle}>
                {secTitle}
              </span>
            ) : null}
            {held && (
              <button type="button" className="sl-follow" title={`Follow again (${altKey('.')})`} onClick={deckFollow}>
                Follow again
              </button>
            )}
          </span>
          <span className="sw-tools">
            {linked && shown && <SlideOrigToggle k={shown} onToggle={(on) => deckOrig(shown, on)} />}
            <button
              type="button"
              className="sw-link"
              data-status={status}
              title={linked ? 'Linked to the notes' : 'Try to link again'}
              onClick={() => {
                if (!linked) deckLink?.relink();
              }}
            >
              <span className="sw-link-dot" aria-hidden="true" />
              {/* linked, it names the state in the panel's words (SP1): Following your reading, or Held */}
              <span className="sw-link-text">{linked ? (held ? 'Held' : 'Following your reading') : STATUS_TEXT[status]}</span>
            </button>
            <button type="button" className="sl-tool" aria-label="Previous slide" title={`Previous slide (${altKey('[')} or Left)`} disabled={atStart} onClick={() => deckStep(-1)}>
              <IconPrev />
            </button>
            <button type="button" className="sl-tool" aria-label="Next slide" title={`Next slide (${altKey(']')} or Right)`} disabled={atEnd} onClick={() => deckStep(1)}>
              <IconNext />
            </button>
            <button
              type="button"
              className="sl-tool"
              aria-label="Show this slide in the notes"
              title={canGo ? `Show this slide in the notes (${keyHint('g')})` : linked ? 'This slide is not mapped to the notes' : 'Not linked to the notes'}
              disabled={!canGo}
              onClick={() => deckGoto(shown)}
            >
              <IconNotes />
            </button>
            <button
              type="button"
              className="sl-tool sw-keys-btn"
              aria-label="Keys"
              aria-expanded={keysOpen}
              aria-controls="sw-keys"
              title={`Keys (${altKey('/')} or ?)`}
              onClick={() => toggleKeys()}
            >
              <IconKeys />
            </button>
            <button
              type="button"
              className="sl-tool"
              aria-label={fs ? 'Exit full screen' : 'Full screen'}
              title={fs ? `Exit full screen (Esc or ${keyHint('f')})` : `Full screen (${keyHint('f')})`}
              onClick={toggleFs}
            >
              <IconFull on={fs} />
            </button>
          </span>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------ debug view */

const VIA_ORDER: Via[] = ['window', 'channel', 'storage'];

/** `debug=sync`: which transports carried messages, in this window. */
export function SyncDebug() {
  const [s, setS] = useState<LinkStats | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => {
      setS(activeStats ? activeStats() : null);
      setNow(typeof performance !== 'undefined' ? performance.now() : 0);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, []);
  if (!s) return <div className="sw-debug">Slide link: not running (starting, or this build has no slides)</div>;
  return (
    <div className="sw-debug" aria-hidden="true">
      <div className="sw-debug-head">
        Slide link, {s.role === 'deck' ? 'slides window' : 'notes window'}: <b>{s.status}</b>
      </div>
      <div>
        me {s.from.slice(0, 6)}, session {s.k ? s.k.slice(0, 6) : 'none'}, peers {s.peers.length ? s.peers.map((p) => p.slice(0, 6)).join(' ') : 'none'}
        {s.bad ? `, rejected ${s.bad}` : ''}
      </div>
      <table>
        <thead>
          <tr>
            <th>via</th>
            <th>state</th>
            <th>sent</th>
            <th>got</th>
            <th>first</th>
            <th>dup</th>
            <th>last</th>
          </tr>
        </thead>
        <tbody>
          {VIA_ORDER.map((v) => {
            const x = s.via[v];
            return (
              <tr key={v} data-ok={x.fresh > 0 || undefined}>
                <td>{v}</td>
                <td>{x.state}</td>
                <td>{x.sent}</td>
                <td>{x.got}</td>
                <td>{x.fresh}</td>
                <td>{x.dup}</td>
                <td>{x.last ? `${Math.max(0, (now - x.last) / 1000).toFixed(1)}s` : 'never'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="sw-debug-log">
        {s.log.map((l, j) => (
          <div key={j}>{l}</div>
        ))}
      </div>
    </div>
  );
}
