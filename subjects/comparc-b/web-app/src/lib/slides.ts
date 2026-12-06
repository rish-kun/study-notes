// Lecture slides that follow the reader: the public model
// (ratings/slides-proposal-fable.md, section 5.1).
//
// Data (built once at load, in content.ts, from web-content/slides/ and the
// {slides:...} markers that parser.ts reads):
//   SLIDES        every known slide by key ("L7-12"), with its size and aspect
//   DECK          keys of each deck in slide order
//   SLIDE_RUNS    stretches of the article that share one slide set
//   PLACES        slide key to the places in the notes that explain it
//
// State (one store, shared by the rail, the large view and the separate
// window): which slide is shown, whether it follows the reading position or is
// held by the reader, and whether the passage being read is notes only. The
// tracker (lib/slideSync.ts) reports the reading position with
// commitReading(); the controls call stepSlide, showSlide, followReading and
// goToSlideInNotes. Nothing here reads layout or touches the DOM, except
// goToSlideInNotes, which scrolls through nav.goTo.

import { createStore } from './store';
import type { Store } from './store';
import { goTo } from './nav';
import { DECK, PLACES, RUN_OF_BLOCK, SECTION_SLIDES, SLIDES, SLIDE_KEYS, SLIDE_RUNS, sourceOfKey } from './content';
import type { LectureId } from './content';
import { normSlideKey } from './parser';
import { commitRule } from './slideCommit';
import type { SlideSet } from './parser';

export { DECK, PLACES, RUN_OF_BLOCK, SECTION_SLIDES, SLIDES, SLIDE_KEYS, SLIDE_RUNS, normSlideKey };
export type { SlideInfo, SlidePlace, SlideRun } from './content';
export type { SlideSet };
export type SlideLec = LectureId;

/* ------------------------------------------------------------------ lookup */

// Index into SLIDE_RUNS of the run a top level element belongs to (DOM id of
// a heading or block), or -1.
export function runIndexOfBlock(domId: string): number {
  const i = RUN_OF_BLOCK[domId];
  return i === undefined ? -1 : i;
}

// The run a top level element belongs to, or null.
export function runOfBlock(domId: string): (typeof SLIDE_RUNS)[number] | null {
  const i = runIndexOfBlock(domId);
  return i === -1 ? null : SLIDE_RUNS[i];
}

// The slide set of a top level element: [] for notes only, null when the
// element is not in any run (unknown id, or nothing is mapped yet).
export function slidesOfBlock(domId: string): string[] | null {
  const r = runOfBlock(domId);
  return r ? r.set : null;
}

// Position of a slide in its deck: { lec, n, count } for "L7  16 / 93".
export function slidePos(key: string): { lec: LectureId; n: number; count: number } | null {
  const s = SLIDES[key];
  return s ? { lec: s.lec, n: s.n, count: (DECK[s.lec] || []).length } : null;
}

// The slide d steps away in deck order (each deck runs on into the next one
// of the project config), or null at either end.
export function neighbourSlide(key: string, d: number): string | null {
  const at = SLIDE_KEYS.indexOf(key);
  if (at === -1) return null;
  return SLIDE_KEYS[at + d] ?? null;
}

// Whether any slide is known and any passage is mapped (the UI can hide the
// Slides control otherwise).
export const HAS_SLIDES: boolean = SLIDE_KEYS.length > 0;
export const HAS_SLIDE_MAP: boolean = SLIDE_RUNS.some((r) => r.set.length > 0);

/* ------------------------------------------------------------------- state */

export interface SlideState {
  key: string; // slide shown; "" until the tracker first commits
  set: string[]; // set of the committed run (the reading position); [] in a notes only passage
  i: number; // index of `key` inside `set`; -1 when the shown slide is not in it (held elsewhere, or notes only)
  mode: 'follow' | 'held';
  none: boolean; // the reading position is in a notes only passage
  readKey: string; // primary slide at the reading position; in a notes only passage, the last one before it
  out: boolean; // shown in a separate window (set by lib/slideLink.ts)
}

export const slideState: Store<SlideState> = createStore<SlideState>({
  key: '',
  set: [],
  i: -1,
  mode: 'follow',
  none: false,
  readKey: '',
  out: false,
});

// The tracker reports the slide set at the reading position whenever the
// committed run changes, and at once after a jump or on load (rules in
// lib/slideCommit.ts). In a notes only passage `back` is the nearest earlier
// slide of the passage's own lecture and `keep` the slides of the passage it
// comes from (SlideRun.back and .keep).
export function commitReading(set: string[], back = '', keep: string[] = []): void {
  slideState.set((s) => commitRule(s, set, back, keep));
}

// Shows a slide chosen by the reader (scrubber, filmstrip, large view). A slide
// of the passage being read just moves inside its set; any other slide holds.
export function showSlide(key: string): void {
  const k = normSlideKey(key) || key;
  if (!SLIDES[k] || sourceOfKey(k)) return; // notes pages open in the large view only
  slideState.set((s) => {
    const at = s.none ? -1 : s.set.indexOf(k);
    if (at !== -1) return { key: k, i: at, mode: 'follow' };
    return { key: k, i: -1, mode: 'held' };
  });
}

// "]" and "[": inside a passage that maps to several slides, move inside that
// set first (still following); past its ends, or elsewhere, step through the
// deck and hold.
export function stepSlide(d: 1 | -1): void {
  const s = slideState.get();
  if (s.mode === 'follow' && !s.none && s.i !== -1) {
    const j = s.i + d;
    if (j >= 0 && j < s.set.length) {
      slideState.set({ key: s.set[j], i: j });
      return;
    }
  }
  const from = s.key || s.readKey;
  const next = from ? neighbourSlide(from, d) : SLIDE_KEYS[0];
  if (next) showSlide(next);
}

// "." and the Follow reading button: show the slide at the reading position
// (in a notes only passage, the last slide before it).
export function followReading(): void {
  slideState.set((s) => {
    if (s.none || !s.set.length) return { mode: 'follow', key: s.readKey || s.key, i: -1 };
    return { mode: 'follow', key: s.set[0], i: 0 };
  });
}

// Scrolls the notes to a place that explains the slide (place: index into
// PLACES[key], default the first) and shows the slide there, following.
// Records the Back chip like any jump. The passage lands on the 35 percent
// reading line, so the tracker commits the same run on arrival. Returns false
// when the slide is mapped nowhere.
export function goToSlideInNotes(key: string, place = 0): boolean {
  const k = normSlideKey(key) || key;
  const list = PLACES[k];
  const p = list ? list[Math.max(0, Math.min(place, list.length - 1))] : undefined;
  if (!p) return false;
  const run = SLIDE_RUNS[p.run];
  const set = run ? run.set : [k];
  const line = typeof window !== 'undefined' ? Math.round(window.innerHeight * 0.35) : 0;
  if (sourceOfKey(k)) {
    // a notes page never goes into the side panel: show the passage's own slide (or its dimmed fallback)
    const show = set[0] || (run ? run.back : '') || slideState.get().key;
    slideState.set({ mode: 'follow', key: show, set, i: set.length ? 0 : -1, none: !set.length, readKey: show });
  } else slideState.set({ mode: 'follow', key: k, set, i: set.indexOf(k), none: false, readKey: set[0] || k });
  goTo(p.bid, { focus: true, off: line > 8 ? -(line - 8) : undefined });
  return true;
}
