// Dark slides, the reader's choice (ratings/pdf-dark/final/SPEC.md 2 and
// 5.2): "Slide colours" in the Aa panel (Match theme, Original, Dark), the
// per slide "Original" list, and html[data-slides='dark'], which
// styles/slides.css reads for the dark slide box. No pixels here: the images
// come from lib/slideDarkUrl.ts, which reads this store.
//
// Storage follows lib/figPrefs.ts: the choice under `<prefix>:slidetone` (a
// bare string) and in the course's shared preferences as section `slides`
// (fields `tone` and `hint`, lib/coursePrefs.ts), so part 2 opens with the
// choice made in part 1. Nothing is written until the reader picks: a stored
// choice is what `touched` means. The originals list is per part (slide keys
// are per part) under `<prefix>:slideorig`, newest last, at most 400.
//
// The choice is resolved against the theme on screen (html[data-theme] and
// html[data-tone], watched with a MutationObserver as figPrefs.ts does), so
// "Match theme" follows System live. The palette is 'night' while the site is
// in Night: a slide brighter than the page around it would undo that choice.
//
// The slides window (`?deck=1`) never reads or writes any of it: storage
// events between windows are unreliable on file://. The notes window sends
// its resolved variant and the shown slide's flag with every state
// (lib/slideLink.ts), and setRemoteTone is the only writer there.
//
// The first time a slide is shown dark because of Match theme (the reader
// has never picked in the row), one line under the slide says so, once per
// course (the `hint` field).

import { STORE_PREFIX, createStore, settings, toast, ui } from './store';
import type { Store } from './store';
import type { Palette } from './slideDark';
import { HAS_SLIDES, slideState } from './slides';
import { COURSE_ID, sharedLoad, sharedSave } from './coursePrefs';
import { panelBusy, panelSay } from './panelHint';
import { isDeckUrl } from './slideLink';
import project from '../../project.config.ts';
import { isSlideTone, origRecord, parseOrigList, projectTone, resolveDark, toggledTone, withOrig } from './slideToneCore';
import type { SlideTone } from './slideToneCore';

export type { SlideTone } from './slideToneCore';
export { resolveDark } from './slideToneCore';

export interface SlideToneState {
  tone: SlideTone; // the reader's choice
  dark: boolean; // the choice resolved against the theme on screen
  palette: Palette; // 'night' while html[data-tone='night']
  orig: Record<string, true>; // slides the reader switched back
  ok: boolean; // false once the pixel canaries failed (no exact decoder, canvas unusable)
  touched: boolean; // the reader has pressed a button of the row
}

// The project's starting choice, or 'off' (`slideDark: false` in the config).
const START = projectTone((project as unknown as { slideDark?: unknown }).slideDark);

/** The page has slides and the project has not turned dark slides off. */
export const SLIDE_DARK_ON: boolean = HAS_SLIDES && START !== 'off';

const KEY = `${STORE_PREFIX}:slidetone`;
const ORIG_KEY = `${STORE_PREFIX}:slideorig`;
// Only without a course: with one, the flag lives in the course's shared
// preferences (a per part copy would be migrated into them and outlive a
// reset of the course preferences).
const HINT_KEY = `${STORE_PREFIX}:slidehint`;
const FIELDS = ['tone', 'hint'] as const;

const IS_DECK = (() => {
  try {
    return isDeckUrl(window.location.search, window.location.hash);
  } catch {
    return false;
  }
})();

function getItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setItem(key: string, v: string): void {
  try {
    window.localStorage.setItem(key, v);
  } catch {
    /* storage blocked or full: the choice lasts for this page */
  }
}

/* ------------------------------------------------------- what is on screen */

function attr(name: string): string | null {
  try {
    return document.documentElement.getAttribute(name);
  } catch {
    return null;
  }
}

const themeDark = () => attr('data-theme') === 'dark';
// html[data-slides] through dataset: publish.ts reads a quoted name ending in
// "-slides" as a storage key of another prefix, so the attribute name is
// never written as a string here or in index.html
function slidesAttr(): string | undefined {
  try {
    return document.documentElement.dataset.slides;
  } catch {
    return undefined;
  }
}
const paletteNow = (): Palette => (attr('data-tone') === 'night' ? 'night' : 'dark');

/* ----------------------------------------------------------------- reading */

interface Saved {
  tone: SlideTone;
  touched: boolean;
  hint: boolean;
  orig: string[];
}

function read(): Saved {
  const start: SlideTone = START === 'off' ? 'match' : START;
  if (!SLIDE_DARK_ON || IS_DECK) return { tone: start, touched: false, hint: false, orig: [] };
  const own = getItem(KEY);
  const ownHint = getItem(HINT_KEY) === '1';
  const part: Record<string, unknown> = {};
  if (isSlideTone(own)) part.tone = own;
  if (ownHint) part.hint = true;
  const shared = sharedLoad('slides', part, FIELDS);
  const tone = isSlideTone(shared.tone) ? shared.tone : isSlideTone(own) ? own : null;
  let orig: string[] = [];
  try {
    const raw = getItem(ORIG_KEY);
    orig = parseOrigList(raw ? JSON.parse(raw) : null);
  } catch {
    /* a damaged list: start empty */
  }
  return { tone: tone ?? start, touched: tone !== null, hint: shared.hint === true || ownHint, orig };
}

const saved = read();
let origList = saved.orig;
let hintDone = saved.hint;

export const slideTone: Store<SlideToneState> = createStore<SlideToneState>({
  tone: saved.tone,
  // the slides window starts from what the page's first paint set (index.html), until the first state
  dark: IS_DECK ? slidesAttr() === 'dark' : resolveDark(saved.tone, themeDark()),
  palette: paletteNow(),
  orig: origRecord(origList),
  ok: true,
  touched: saved.touched,
});

/* ------------------------------------------------------- html[data-slides] */

function apply(): void {
  const s = slideTone.get();
  try {
    const d = document.documentElement.dataset;
    if (SLIDE_DARK_ON && s.dark && s.ok) {
      if (d.slides !== 'dark') d.slides = 'dark';
    } else if (d.slides !== undefined) delete d.slides;
  } catch {
    /* no document (node checks) */
  }
}

if (SLIDE_DARK_ON) {
  apply();
  slideTone.subscribe(apply);
  try {
    new MutationObserver(() => {
      const s = slideTone.get();
      const palette = paletteNow();
      // the slides window takes the variant from the wire; only the palette follows its theme here
      const dark = IS_DECK ? s.dark : resolveDark(s.tone, themeDark());
      if (palette !== s.palette || dark !== s.dark) slideTone.set({ palette, dark });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-tone'] });
  } catch {
    /* no document (node checks) */
  }
} else apply(); // a page built with slideDark: false never carries the attribute (index.html leaves it off too)

/* ----------------------------------------------------------------- writing */

export function setSlideTone(t: SlideTone): void {
  if (!SLIDE_DARK_ON || IS_DECK) return;
  const s = slideTone.get();
  if (s.tone === t && s.touched) return;
  slideTone.set({ tone: t, touched: true, dark: resolveDark(t, themeDark()) });
  setItem(KEY, t);
  sharedSave('slides', { tone: t }, FIELDS);
}

/** Shift T: Original and Dark, starting from what is on screen. */
export function toggleSlideTone(): void {
  if (!SLIDE_DARK_ON || IS_DECK) return;
  const s = slideTone.get();
  if (!s.ok) {
    toast('Dark slides are not available in this browser.');
    return;
  }
  setSlideTone(toggledTone(s.dark));
}

/** The reader's "Original" on one slide (notes window only; the slides window sends it over the wire). */
export function setSlideOriginal(key: string, on: boolean): void {
  if (!SLIDE_DARK_ON || IS_DECK || !key) return;
  if (!!slideTone.get().orig[key] === on) return;
  origList = withOrig(origList, key, on);
  setItem(ORIG_KEY, JSON.stringify(origList));
  slideTone.set({ orig: origRecord(origList) });
}

/** Whether this slide is shown dark now: s.dark, s.ok, SLIDE_DARK_ON, and not in s.orig. */
export function isDarkSlide(key: string, s: SlideToneState = slideTone.get()): boolean {
  return SLIDE_DARK_ON && s.dark && s.ok && !s.orig[key];
}

/** The pixel canaries failed (lib/slideDarkUrl.ts: no exact decoder and no usable canvas): originals from now on, and the Aa row says so. */
export function setDarkUnavailable(): void {
  if (!slideTone.get().ok) return;
  slideTone.set({ ok: false });
}

/** The slides window: take the variant and the shown slide's flag from the notes window. */
export function setRemoteTone(dark: boolean, key: string, orig: boolean): void {
  const s = slideTone.get();
  const keys = Object.keys(s.orig);
  const same = orig ? keys.length === 1 && s.orig[key] === true : keys.length === 0;
  if (s.dark === dark && same) return;
  slideTone.set({ dark, ...(same ? {} : { orig: orig && key ? { [key]: true as const } : {} }) });
}

/* ------------------------------------------------------ the one time line */

const HINT = 'Slides are dark to match the theme. Aa, Slide colours changes this.';
let hintT: number | undefined;
let hintTries = 0;

// Whether a slide in the panel is shown dark only because of Match theme.
function hintDue(): boolean {
  const s = slideTone.get();
  if (hintDone || s.touched || s.tone !== 'match' || !s.dark || !s.ok) return false;
  const st = slideState.get();
  return settings.get().slides && !st.out && !!st.key && !s.orig[st.key];
}

function hintSoon(): void {
  if (hintT !== undefined || !hintDue()) return;
  // after the panel has drawn the slide, and after any message on screen (Slides on, a first run hint)
  hintT = window.setTimeout(() => {
    hintT = undefined;
    if (!hintDue()) return;
    if ((panelBusy() || ui.get().toast) && hintTries++ < 12) return hintSoon();
    hintDone = true;
    panelSay(HINT, 6000);
    if (COURSE_ID) sharedSave('slides', { hint: true }, FIELDS);
    else setItem(HINT_KEY, '1');
  }, hintTries ? 1500 : 900);
}

if (SLIDE_DARK_ON && !IS_DECK && !hintDone && typeof window !== 'undefined') {
  slideTone.subscribe(hintSoon);
  settings.subscribe(hintSoon);
  slideState.subscribe(hintSoon);
  hintSoon();
}
