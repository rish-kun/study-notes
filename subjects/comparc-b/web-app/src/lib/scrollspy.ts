// Scrollspy, reading progress, back to top visibility, and the reading
// position: saved continuously while reading (throttled), restored on load,
// and used by "Continue reading" in the document head.
//
// The position is the block at the top of the screen (a paragraph, a figure,
// a question card), not just the section, plus how far into it the reader
// was. Restoring puts that block back at the same place on screen.

import { useEffect } from 'react';
import type { RefObject } from 'react';
import { CHAPTER_BY_ID, DOC, LECTURES, NAV_IDS, TITLE_BY_ID } from './content';
import { clearScroll, createStore, loadLecturePos, loadScroll, saveLecturePos, saveScroll, ui } from './store';
import type { ReadPos } from './store';
import { hashId, quietHover, setHash, setView } from './nav';
import { captureAnchor } from './anchor';
import { noteJump } from './linkNav';
import { UNIT_CLASS } from './units';
import { cancelLanding, isLanding, land, landAtStart, onLanded } from './jump';

// The active heading is the last one whose top is above this share of the
// viewport height (a reading line, not a fixed pixel offset). The slide
// tracker (slideSync.ts) reads the same line, so the crumb and the slide
// never disagree.
export const SPY_LINE = 0.35;
const SAVE_EVERY = 400; // ms between saves while scrolling
const SAVE_AFTER = 300; // ms after the last scroll, so the final place is kept

const EMPTY: ReadPos = { id: '', off: 0 };

// The saved reading position, shared with "Continue reading" in the document
// head. It also works for the session when storage is blocked.
export const resume = createStore<ReadPos>(loadScroll() || EMPTY);

// The "Back where you left off" note shown after a restore on load.
export const resumeNote = createStore<{ on: boolean }>({ on: false });

// A position worth offering to continue from: past the first screen.
export function isDeep(p: ReadPos): boolean {
  if (!p.id || !TITLE_BY_ID[p.id]) return false;
  if (typeof p.y === 'number') return p.y > window.innerHeight * 0.8;
  return NAV_IDS.indexOf(p.id) > 1 || p.off >= 400; // older saves without y
}

function afterPaint(fn: () => void) {
  requestAnimationFrame(() => requestAnimationFrame(fn));
}

// The chapter or section a block sits in (its <section aria-labelledby>).
function sectionOf(el: Element): string {
  return el.closest('section[aria-labelledby]')?.getAttribute('aria-labelledby') || '';
}

// The block at the top of the screen, as a position. Null in the document
// head (above the first chapter), so going back to the top keeps the place.
function capturePos(): ReadPos | null {
  const a = captureAnchor();
  if (!a || !a.el.id || !a.el.closest('.article')) return null;
  const id = sectionOf(a.el);
  if (!id) return null;
  const r = a.el.getBoundingClientRect();
  const p: ReadPos = { id, bid: a.el.id, off: Math.round(-r.top), y: Math.round(window.scrollY) };
  if (r.top < 0 && r.height > 0) p.frac = Math.round((-r.top / r.height) * 10000) / 10000;
  const h = window.location.hash;
  if (h) p.h = h;
  return p;
}

// Scrolls so the saved block sits where it was, and keeps it there while the
// layout around it settles (lib/jump.ts). Falls back to the section heading
// when the block is gone or has moved to another section (the notes changed
// since the place was saved). Returns false when nothing matched.
//
// The restore on load passes holdMs: late layout (fonts, diagrams loading,
// equation fitting, simulators settling) can move the block long after the
// first frames, so it is put back on every frame and size change for that
// long, and the reader's first wheel, key, touch or pointer input stops it.
export const RESTORE_HOLD_MS = 2500;

export function scrollToPos(p: ReadPos, holdMs = 0): boolean {
  let el = p.bid ? document.getElementById(p.bid) : null;
  if (el && sectionOf(el) !== p.id && el.id !== p.id) el = null;
  if (el) {
    const block = el;
    // the block's top goes `into` px above the top of the viewport (by share
    // when the block straddled the top, so a block whose height changed keeps
    // the same reading line)
    land(
      () => {
        if (!block.isConnected || block.closest('[hidden]')) return null;
        const r = block.getBoundingClientRect();
        const into = p.frac != null && r.height > 0 ? p.frac * r.height : p.off;
        return r.top + into;
      },
      { el: block, holdMs },
    );
    return true;
  }
  const head = p.id ? document.getElementById(p.id) : null;
  if (!head) return false;
  landAtStart(head, { holdMs });
  return true;
}

/* ---------------------------------------------------------------- the hash
   The address bar names the section the sidebar marks as active, so a reload,
   a copied URL and Back all agree. Written with history.replaceState (no
   history entries), about 300ms after the active section changes, never while
   a dialog is open. In the document head, above the first chapter, the hash
   is removed, so a reload there still offers the saved place. */
const HASH_AFTER = 300;
let hashTimer: number | undefined;
let hashWant: string | null = null;

function dialogOpen(): boolean {
  return !!document.querySelector('dialog[open]');
}

function writeHash() {
  window.clearTimeout(hashTimer);
  hashTimer = undefined;
  if (hashWant === null) return;
  if (ui.get().view !== 'notes') return;
  if (dialogOpen()) {
    // try again once the overlay has gone
    hashTimer = window.setTimeout(writeHash, HASH_AFTER);
    return;
  }
  setHash(hashWant);
  hashWant = null;
}

function wantHash(id: string) {
  if (hashId() === id) {
    hashWant = null;
    window.clearTimeout(hashTimer);
    hashTimer = undefined;
    return;
  }
  if (hashWant === id && hashTimer !== undefined) return;
  hashWant = id;
  window.clearTimeout(hashTimer);
  hashTimer = window.setTimeout(writeHash, HASH_AFTER);
}

/** Writes the pending hash now (before the page is left, after Back). */
export function flushHash(): void {
  if (hashTimer !== undefined) writeHash();
}

// What the hash should say for the current scroll position ('' in the
// document head), as last computed by the scrollspy; null before the first run.
let spyHash: string | null = null;

/** The section the sidebar marks as active, written to the hash now. */
export function syncHashNow(): void {
  if (ui.get().view !== 'notes' || spyHash === null) return;
  hashWant = spyHash;
  writeHash();
}

// "Continue reading": back to the exact saved block.
export function continueReading() {
  const p = resume.get();
  if (!p.id) return;
  resumeNote.set({ on: false });
  setView('notes', false);
  ui.set({ drawer: false });
  quietHover();
  afterPaint(() => scrollToPos(p));
}

// Where the reader left a lecture: its own saved place, else the overall
// saved place when that lies in the lecture (saves from before per-lecture
// places existed), else null.
export function lecturePos(lec: string): ReadPos | null {
  const own = loadLecturePos(lec);
  if (own && CHAPTER_BY_ID[own.id]?.lecture === lec) return own;
  const all = resume.get();
  return all.id && CHAPTER_BY_ID[all.id]?.lecture === lec ? all : null;
}

// The sidebar's lecture name: back to where the reader left that lecture
// (a jump the Back chip can undo), or its first chapter when it has not been
// read yet.
export function resumeLecture(lec: string, firstId: string) {
  const p = lecturePos(lec);
  noteJump();
  quietHover();
  setView('notes', false);
  ui.set({ drawer: false });
  afterPaint(() => {
    if (p && scrollToPos(p)) return;
    const first = document.getElementById(firstId);
    if (first) landAtStart(first);
  });
}

// "Start from top": forget the saved place and go to the top.
export function startFromTop() {
  resumeNote.set({ on: false });
  clearScroll();
  resume.set({ ...EMPTY, bid: undefined, frac: undefined, y: undefined, h: undefined });
  setView('notes', false);
  quietHover();
  cancelLanding('user'); // a restore still holding the old place lets go
  window.scrollTo(0, 0);
}

export function useScrollSpy(
  progressRef: RefObject<HTMLDivElement | null>,
  topRef: RefObject<HTMLButtonElement | null>,
): void {
  useEffect(() => {
    // What is measured for a heading: its rendering unit (lib/units.ts) when
    // the heading opens one. The unit's top is the heading's top, and reading
    // it never lays out a unit that is far from the screen (the heading itself
    // sits inside the unit, so measuring it would).
    const box = (el: HTMLElement): HTMLElement => {
      const u = el.parentElement;
      return u && u.classList.contains(UNIT_CLASS) && u.firstElementChild === el ? u : el;
    };
    let els: HTMLElement[] = [];
    let tops: HTMLElement[] = []; // what to measure for each of els
    // the first chapter heading of each lecture, in page order (the progress
    // line measures the lecture being read when the page holds several)
    let lecEls: HTMLElement[] = [];
    const collect = () => {
      els = NAV_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
      tops = els.map(box);
      lecEls = LECTURES.map((l) => {
        const ch = DOC.chapters.find((c) => c.lecture === l.id);
        const el = ch ? document.getElementById(ch.id) : null;
        return el ? box(el) : null;
      }).filter(Boolean) as HTMLElement[];
    };

    // Share of the current lecture read: from the scroll offset where its
    // first heading reaches the reading line to the one where the next
    // lecture's does (the page end for the last lecture). The current lecture
    // is the one the reading line is in, as for the crumb.
    const lectureProgress = (y: number, max: number): number => {
      const line = window.innerHeight * SPY_LINE;
      const starts = lecEls.map((el) => el.getBoundingClientRect().top + y - line);
      let i = -1;
      if (y >= max - 2) i = starts.length - 1;
      else for (let k = 0; k < starts.length; k++) if (starts[k] <= y) i = k;
      if (i < 0) return 0; // the document head, above the first lecture
      if (y >= max - 2 && i === starts.length - 1) return 1;
      const end = i + 1 < starts.length ? starts[i + 1] : max;
      const span = end - starts[i];
      return span > 0 ? (y - starts[i]) / span : 1;
    };
    collect();

    // restore position: an explicit #hash wins over the remembered position
    // (a shared link), unless it names the saved place itself: the section
    // the saved block sits in, or the hash that was in the address bar when
    // the place was saved. The hash follows the reading position, so a plain
    // reload always has one of those. The motion debug parameters are ignored.
    const hash = hashId();
    const saved = loadScroll();
    quietHover(); // the page opens at a place the pointer did not choose
    const ownHash = !!saved && !!hash && (hash === saved.id || (!!saved.h && hash === hashId(saved.h)));
    if (hash === 'practice' || hash === 'revise') {
      setView(hash, false);
    } else if (hash && !ownHash && document.getElementById(hash)) {
      landAtStart(document.getElementById(hash)!);
    } else if (saved && scrollToPos(saved, RESTORE_HOLD_MS)) {
      if (isDeep(saved)) resumeNote.set({ on: true });
    }

    let ticking = false;
    let lastSave = 0;
    let saveTimer: number | undefined;

    // `now`: leaving the page saves even while a jump is still landing
    const save = (now?: unknown) => {
      window.clearTimeout(saveTimer);
      saveTimer = undefined;
      if (ui.get().view !== 'notes') return;
      // a jump that is still landing saves once it has settled (onLanded below)
      if (now !== true && isLanding()) return;
      lastSave = Date.now();
      flushHash(); // the saved hash is the one a reload will see
      const pos = capturePos();
      if (!pos) return; // in the document head: keep the last place
      saveScroll(pos);
      const lec = CHAPTER_BY_ID[pos.id]?.lecture;
      if (lec) saveLecturePos(lec, pos);
      const r = resume.get();
      if (r.id !== pos.id || r.bid !== pos.bid || r.y !== pos.y) resume.set(pos);
    };

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        let p = max > 0 ? y / max : 0;
        if (ui.get().view === 'notes' && lecEls.length > 1) p = lectureProgress(y, max);
        progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
      }
      topRef.current?.classList.toggle('is-on', y > 900);
      if (ui.get().view !== 'notes') return;
      // the crumb, the active row and the hash wait until a jump has settled
      // (lib/jump.ts), so they never name a section the page is moving past
      if (isLanding()) return;
      const line = window.innerHeight * SPY_LINE;
      let cur: HTMLElement | null = null;
      if (max > 0 && y >= max - 2 && els.length) {
        // at the very bottom the last section wins, even when its heading
        // never reaches the reading line
        cur = els[els.length - 1];
      } else {
        for (let k = 0; k < els.length; k++) {
          if (tops[k].getBoundingClientRect().top <= line) cur = els[k];
          else break;
        }
      }
      const id = cur ? cur.id : els[0]?.id || '';
      if (id !== ui.get().active) ui.set({ active: id });
      spyHash = cur ? cur.id : '';
      wantHash(spyHash);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    const onUserScroll = () => {
      onScroll();
      // throttled save while moving, and one more once the page comes to rest
      if (Date.now() - lastSave > SAVE_EVERY) save();
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(save, SAVE_AFTER);
    };
    const onHide = () => {
      if (document.visibilityState === 'hidden') save(true);
    };
    const onPageHide = () => save(true);
    // A jump has settled: the crumb, the active row and the hash follow now,
    // and the place is saved. A landing replaced by a new jump waits for that one.
    const unsubLanded = onLanded((why) => {
      if (why === 'replaced') return;
      update();
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(save, SAVE_AFTER);
    });
    // A hash change the browser scrolled to itself (an edited address, Back
    // or Forward between hashes): the target is held in place like any jump.
    const onHashChange = () => {
      const id = hashId();
      const el = id ? document.getElementById(id) : null;
      if (el && el.closest('.article') && ui.get().view === 'notes') landAtStart(el);
    };

    update();
    window.addEventListener('scroll', onUserScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('visibilitychange', onHide);
    const unsub = ui.subscribe(onScroll); // view switches change the page height
    return () => {
      window.clearTimeout(saveTimer);
      window.removeEventListener('scroll', onUserScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('visibilitychange', onHide);
      unsubLanded();
      unsub();
    };
  }, []);
}
