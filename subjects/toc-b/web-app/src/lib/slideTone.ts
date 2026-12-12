// Slide colours, the reader's choice (ratings/pdf-dark/final/SPEC.md 2 and
// 5.2, ratings/themes/SPEC.md 4 and 6.3): "Slide colours" in the Aa panel
// (Match theme and the seven looks of lib/slideToneCore.ts), the per slide
// "Original" list, and two attributes on html that styles/slides.css reads:
// html[data-slide-look] is the look on screen after Match theme is resolved
// (paper, sepia, dark, dusk, night or contrast; absent for Original), and
// html[data-slides='dark'] means the slides are shown dark and the pipeline
// can make them. No pixels here: the dark images come from
// lib/slideDarkUrl.ts, which reads this store; the light looks are a CSS tint.
//
// Storage follows lib/figPrefs.ts: the choice under `<prefix>:slidetone` (a
// bare string) and in the course's shared preferences as section `slides`
// (fields `tone` and `hint`, lib/coursePrefs.ts), so part 2 opens with the
// choice made in part 1. Nothing is written until the reader picks: a stored
// choice is what `touched` means. The originals list is per part (slide keys
// are per part) under `<prefix>:slideorig`, newest last, at most 400. On a
// page built with `slideDark: false` a stored dark look reads as Match theme.
//
// The choice is resolved against the theme on screen (html[data-theme] and
// html[data-tone], watched with a MutationObserver as figPrefs.ts does), so
// "Match theme" follows System live. A dark look is also the palette of the
// transform (Dark, Dusk, Night, Contrast).
//
// Shift T switches between a light and a dark look, starting from the one on
// screen, and returns to the one it left: the last look of each kind is kept
// in this module for the page's lifetime (not stored).
//
// The slides window (`?deck=1`) never reads or writes any of it: storage
// events between windows are unreliable on file://. The notes window sends
// the look on screen, whether it shows slides dark, and the shown slide's
// flag with every state (lib/slideLink.ts), and setRemoteTone is the only
// writer there.
//
// The first time a slide is shown dark because of Match theme (the reader
// has never picked in the picker), one line under the slide says so, once
// per course (the `hint` field).

import { STORE_PREFIX, createStore, settings, toast, ui } from './store';
import type { Store } from './store';
import type { Palette } from './slideDark';
import { HAS_SLIDES, slideState } from './slides';
import { COURSE_ID, sharedLoad, sharedSave } from './coursePrefs';
import { panelBusy, panelSay } from './panelHint';
import { isDeckUrl } from './slideLink';
import project from '../../project.config.ts';
import { isDarkLook, isSlideLook, isSlideTone, origRecord, parseOrigList, projectTone, resolveLook, toggledLook, withOrig } from './slideToneCore';
import type { SlideLook, SlideTone } from './slideToneCore';
import { themeOnScreen } from './themes';

export type { SlideLook, SlideTone } from './slideToneCore';

export interface SlideToneState {
  tone: SlideTone; // the reader's choice
  look: SlideLook; // the choice resolved against the theme on screen
  dark: boolean; // isDarkLook(look): isDarkSlide, SlideOrigToggle and the hint read it
  palette: Palette; // the dark look when dark, else the last one (never read while light)
  orig: Record<string, true>; // slides the reader switched back
  ok: boolean; // false once the pixel canaries failed (no exact decoder, canvas unusable)
  touched: boolean; // the reader has chosen in the picker
}

// The project's starting choice, or 'off' (`slideDark: false` in the config).
const START = projectTone((project as unknown as { slideDark?: unknown }).slideDark);

/** The page has slides: the Slide colours picker is shown. */
export const SLIDE_TONE_ON: boolean = HAS_SLIDES;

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

const themeNow = () => themeOnScreen(attr('data-theme'), attr('data-tone'));
// html[data-slides] through dataset: publish.ts reads a quoted name ending in
// "-slides" as a storage key of another prefix, so the attribute name is
// never written as a string here or in index.html
function dataset(): DOMStringMap | null {
  try {
    return document.documentElement.dataset;
  } catch {
    return null;
  }
}

// The look, whether it is dark, and the palette, for a look (the palette
// stays the last dark one while the look is light).
function lookPatch(look: SlideLook, s: { palette: Palette } | null, canDark = true): Pick<SlideToneState, 'look' | 'dark' | 'palette'> {
  const dark = isDarkLook(look);
  return { look, dark: dark && canDark, palette: dark ? look : (s?.palette ?? 'dark') };
}

/* ----------------------------------------------------------------- reading */

interface Saved {
  tone: SlideTone;
  touched: boolean;
  hint: boolean;
  orig: string[];
}

// A choice this page can show: a dark look only where dark slides are on
// (`slideDark: false` reads a stored dark look as Match theme).
const valid = (v: unknown): v is SlideTone => isSlideTone(v) && (SLIDE_DARK_ON || v === 'match' || !isDarkLook(v));

function read(): Saved {
  const start: SlideTone = START === 'off' ? 'match' : START;
  if (!SLIDE_TONE_ON || IS_DECK) return { tone: start, touched: false, hint: false, orig: [] };
  const own = getItem(KEY);
  const ownHint = getItem(HINT_KEY) === '1';
  const part: Record<string, unknown> = {};
  if (valid(own)) part.tone = own;
  if (ownHint) part.hint = true;
  const shared = sharedLoad('slides', part, FIELDS);
  const tone = valid(shared.tone) ? shared.tone : valid(own) ? own : null;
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

// The slides window starts from what the page's first paint set
// (index.html), until the first state from the notes window.
function firstLook(): Pick<SlideToneState, 'look' | 'dark' | 'palette'> {
  if (!IS_DECK) return lookPatch(resolveLook(saved.tone, themeNow()), null);
  const d = dataset();
  const look = isSlideLook(d?.slideLook) ? d.slideLook : 'original';
  return lookPatch(look, null, d?.slides === 'dark');
}

export const slideTone: Store<SlideToneState> = createStore<SlideToneState>({
  tone: saved.tone,
  ...firstLook(),
  orig: origRecord(origList),
  ok: true,
  touched: saved.touched,
});

// Shift T's memory: the last look of each kind on screen this page's lifetime
const lastLook: { light?: SlideLook; dark?: SlideLook } = {};
function remember(look: SlideLook): void {
  if (isDarkLook(look)) lastLook.dark = look;
  else lastLook.light = look;
}

/* ------------------------------------- html[data-slide-look], [data-slides] */

function apply(): void {
  const s = slideTone.get();
  const d = dataset();
  if (!d) return; // no document (node checks)
  const look = SLIDE_TONE_ON && s.look !== 'original' ? s.look : undefined;
  if (look) {
    if (d.slideLook !== look) d.slideLook = look;
  } else if (d.slideLook !== undefined) delete d.slideLook;
  if (SLIDE_DARK_ON && s.dark && s.ok) {
    if (d.slides !== 'dark') d.slides = 'dark';
  } else if (d.slides !== undefined) delete d.slides;
}

apply(); // a page without slides never carries either attribute
if (SLIDE_TONE_ON) {
  slideTone.subscribe(apply);
  try {
    new MutationObserver(() => {
      // the slides window takes the look from the wire
      if (IS_DECK) return;
      const s = slideTone.get();
      const look = resolveLook(s.tone, themeNow());
      if (look !== s.look) slideTone.set(lookPatch(look, s));
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-tone'] });
  } catch {
    /* no document (node checks) */
  }
}

/* ----------------------------------------------------------------- writing */

/** The picker: the reader's choice, stored, and remembered for Shift T as the look it resolves to. */
export function setSlideTone(t: SlideTone): void {
  if (!SLIDE_TONE_ON || IS_DECK || !valid(t)) return;
  const s = slideTone.get();
  if (s.tone === t && s.touched) return;
  const look = resolveLook(t, themeNow());
  remember(look);
  slideTone.set({ tone: t, touched: true, ...lookPatch(look, s) });
  setItem(KEY, t);
  sharedSave('slides', { tone: t }, FIELDS);
}

/** Shift T: a light and a dark look, starting from the one on screen and returning to the one it left. */
export function toggleSlideTone(): void {
  if (!SLIDE_TONE_ON || IS_DECK) return;
  const s = slideTone.get();
  const next = toggledLook(s.look, themeNow(), lastLook);
  if (isDarkLook(next) && (!s.ok || !SLIDE_DARK_ON)) {
    toast('Dark slides are not available in this browser.');
    return;
  }
  remember(s.look);
  setSlideTone(next);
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

/**
 * The slides window: take the look on screen, whether the notes window shows
 * slides dark (canDark: it can make them), and the shown slide's flag from
 * the notes window.
 */
export function setRemoteTone(look: SlideLook, canDark: boolean, key: string, orig: boolean): void {
  const s = slideTone.get();
  const keys = Object.keys(s.orig);
  const same = orig ? keys.length === 1 && s.orig[key] === true : keys.length === 0;
  const p = lookPatch(look, s, canDark);
  if (s.look === p.look && s.dark === p.dark && s.palette === p.palette && same) return;
  slideTone.set({ ...p, ...(same ? {} : { orig: orig && key ? { [key]: true as const } : {} }) });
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
