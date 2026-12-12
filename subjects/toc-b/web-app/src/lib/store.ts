import { useSyncExternalStore } from 'react';
import { DOC } from './content';
import project from '../../project.config.ts';
import { sharedLoad, sharedSave } from './coursePrefs';
import { sectionPinMode } from './sectionPinsCore';
import type { SectionPinMode } from './sectionPinsCore';
import { THEME_KIND, isThemeChoice, isThemeId, toggledTheme } from './themes';
import type { ThemeChoice, ThemeId, ThemeKind } from './themes';

export interface Store<T> {
  get(): T;
  set(patch: Partial<T> | ((s: T) => Partial<T>)): void;
  subscribe(fn: () => void): () => void;
}

export function createStore<T extends object>(initial: T): Store<T> {
  let state = initial;
  const subs = new Set<() => void>();
  return {
    get: () => state,
    set(patch) {
      const p = typeof patch === 'function' ? patch(state) : patch;
      state = { ...state, ...p };
      subs.forEach((fn) => fn());
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}

// The selector must return a primitive or a stable reference.
export function useStore<T, R>(store: Store<T>, selector: (s: T) => R): R {
  const snap = () => selector(store.get());
  return useSyncExternalStore(store.subscribe, snap, snap);
}

/* ------------------------------------------------------------ persistence */

// Namespaced per project (config.storagePrefix), so two notes files opened
// from the same origin never overwrite each other's saved state.
export const STORE_PREFIX = project.storagePrefix;
const KEY = `${STORE_PREFIX}:v1`;
const SCROLL_KEY = `${STORE_PREFIX}:scroll`;
const SOL_KEY = `${STORE_PREFIX}:sol`;
/** Pinned diagrams (lib/pins.ts), in this project's own namespace. */
export const PINS_KEY = `${STORE_PREFIX}:pins`;

export function readJSON(key: string): any {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked or full: the page keeps working without persistence */
  }
}

// The themes (lib/themes.ts, ratings/themes/SPEC.md 5 and 6): Light, Paper
// and Sepia are the light kind, Dark, Dusk, Night and Contrast the dark kind.
// Every theme but plain Light and Dark is a tone on top of its base
// (html[data-theme] light or dark, html[data-tone]), so every rule written
// for the dark theme also applies to Dusk, Night and Contrast.
export type { ThemeChoice, ThemeId, ThemeKind, ThemeTone } from './themes';
export { isThemeChoice, themeTone } from './themes';

export interface Settings {
  theme: ThemeChoice;
  // the reader's last theme of each kind (Option T switches between them);
  // unset until the reader picks a theme of that kind
  themeLight?: ThemeId;
  themeDark?: ThemeId;
  fs: 1 | 2 | 3;
  revealAll: boolean;
  focus: boolean;
  collapsed: Record<string, true>;
  // Lecture groups in the contents the reader opened by hand (UX round 1):
  // by default only the group being read is open; `collapsed` closes even that.
  opened: Record<string, true>;
  slides: boolean; // the lecture slide follows the reader in the left rail (default off)
  slidesHint: boolean; // the first use toast has been shown
  pinsHint: boolean; // the first pin toast has been shown (lib/pins.ts, side panel copy)
  secPins: SectionPinMode; // "Diagrams beside the text" (default Automatic)
  secPinsHint: boolean; // the first section pin's one line has been shown
}

// Course-wide (UX round 5): with `course` configured, these fields come from
// the course's shared preferences (migrated from this part's key the first
// time); the folded and opened contents groups stay with the part.
const SHARED_SETTINGS = ['theme', 'themeLight', 'themeDark', 'fs', 'revealAll', 'focus', 'slides', 'slidesHint', 'pinsHint', 'secPins', 'secPinsHint'] as const;
const ownSaved = readJSON(KEY) || {};
const saved = { ...ownSaved, ...sharedLoad('settings', ownSaved, SHARED_SETTINGS) };

// a stored theme of the given kind, else undefined
const themeOfKind = (v: unknown, kind: ThemeKind): ThemeId | undefined => (isThemeId(v) && THEME_KIND[v] === kind ? v : undefined);

export const settings = createStore<Settings>({
  theme: isThemeChoice(saved.theme) ? saved.theme : 'system',
  themeLight: themeOfKind(saved.themeLight, 'light'),
  themeDark: themeOfKind(saved.themeDark, 'dark'),
  fs: saved.fs === 1 || saved.fs === 3 ? saved.fs : 2,
  revealAll: saved.revealAll === true,
  focus: saved.focus === true,
  collapsed: saved.collapsed && typeof saved.collapsed === 'object' ? saved.collapsed : {},
  opened: saved.opened && typeof saved.opened === 'object' ? saved.opened : {},
  slides: saved.slides === true,
  slidesHint: saved.slidesHint === true,
  pinsHint: saved.pinsHint === true,
  secPins: sectionPinMode(saved.secPins),
  secPinsHint: saved.secPinsHint === true,
});

let saveTimer: number | undefined;
const saveSettings = () => {
  saveTimer = undefined;
  const s = settings.get();
  writeJSON(KEY, s);
  sharedSave('settings', s as unknown as Record<string, unknown>, SHARED_SETTINGS);
};
settings.subscribe(() => {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(saveSettings, 150);
});
// a change in the last moment before the reader leaves for the other part
window.addEventListener('pagehide', () => {
  if (saveTimer !== undefined) {
    window.clearTimeout(saveTimer);
    saveSettings();
  }
});

// The reading position: the block at the top of the screen (bid), how far
// past its top the screen starts (off, px; frac, share of its height when it
// straddles the top), the section it sits in (id), the page offset when saved
// (y) and the URL hash at that time (h). Older saves hold only id and off.
export interface ReadPos {
  id: string;
  bid?: string;
  off: number;
  frac?: number;
  y?: number;
  h?: string;
  // Inside an open solution (UX round 1): the step at the top of the screen,
  // as its index among the solution's steps (scrollspy.ts solSteps) and how
  // far past its top the screen starts. Restored when the solution is open
  // again; otherwise the question's heading is the place.
  sub?: { i: number; off: number };
}

export function loadScroll(): ReadPos | null {
  const v = readJSON(SCROLL_KEY);
  return v && typeof v.id === 'string' && v.id && typeof v.off === 'number' ? v : null;
}

export function saveScroll(v: ReadPos) {
  writeJSON(SCROLL_KEY, v);
}

export function clearScroll() {
  try {
    window.localStorage.removeItem(SCROLL_KEY);
    window.localStorage.removeItem(LEC_SCROLL_KEY);
  } catch {
    /* storage blocked */
  }
  lecPos = {};
}

// The reading position per lecture, saved alongside the overall one, so the
// lecture name in the sidebar takes the reader back to where they left that
// lecture. Kept in memory too, so it also works for the session when storage
// is blocked.
const LEC_SCROLL_KEY = `${SCROLL_KEY}-lec`;
let lecPos: Record<string, ReadPos> = (() => {
  const v = readJSON(LEC_SCROLL_KEY);
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, ReadPos>) : {};
})();

export function loadLecturePos(lec: string): ReadPos | null {
  const v = lecPos[lec];
  return v && typeof v.id === 'string' && v.id && typeof v.off === 'number' ? v : null;
}

export function saveLecturePos(lec: string, v: ReadPos) {
  lecPos = { ...lecPos, [lec]: v };
  writeJSON(LEC_SCROLL_KEY, lecPos);
}

/* ------------------------------------------------------------ session UI */

export interface UI {
  view: 'notes' | 'practice' | 'revise';
  active: string; // id of the heading currently being read
  solOpen: Record<string, boolean>; // Notes: per-question overrides of revealAll (persisted, keyed by question key)
  // Practice: its own per-question overrides, never persisted and never read
  // by Notes, so a solution opened in Notes does not show in Practice and the
  // other way round (UX round 1). QA.tsx picks the map by its `prefix`.
  practiceOpen: Record<string, boolean>;
  lightbox: number | null; // figure number
  search: boolean;
  help: boolean;
  drawer: boolean;
  options: boolean;
  toast: string;
  slidePeek: string | null; // slide key open in the large view (SlidePeek.tsx)
}

// Open (or closed) solutions are remembered with the reading position, so a
// reload inside an open solution comes back to the same line. They are stored
// by the question's stable key (its explicit id or the slug of its title),
// since the session map is keyed by "q<n>", which changes when questions are
// added. Read here, before the first render, so a question card mounts at its
// saved height.
function loadSolOpen(): Record<string, boolean> {
  const v = readJSON(SOL_KEY);
  const out: Record<string, boolean> = {};
  if (!v || typeof v !== 'object') return out;
  for (const q of DOC.questions) if (typeof v[q.key] === 'boolean') out[q.key] = v[q.key];
  return out;
}

// The session map holds a question under its stable key (the toggle in
// QA.tsx) or under "q<n>" (a search jump into a solution, lib/nav.ts); both
// are saved under the key. Before UX round 1 only "q<n>" was read here, so a
// solution opened with its own button was never saved and a reload closed it.
function saveSolOpen(open: Record<string, boolean>) {
  const out: Record<string, boolean> = {};
  for (const q of DOC.questions) {
    const v = typeof open[q.key] === 'boolean' ? open[q.key] : open[q.qid];
    if (typeof v === 'boolean') out[q.key] = v;
  }
  writeJSON(SOL_KEY, out);
}

export const ui = createStore<UI>({
  view: 'notes',
  active: '',
  solOpen: loadSolOpen(),
  practiceOpen: {},
  lightbox: null,
  search: false,
  help: false,
  drawer: false,
  options: false,
  toast: '',
  slidePeek: null,
});

// written on change ("Hide all solutions" clears the stored map with the session one)
let lastSol = ui.get().solOpen;
ui.subscribe(() => {
  const cur = ui.get().solOpen;
  if (cur === lastSol) return;
  lastSol = cur;
  saveSolOpen(cur);
});

let toastTimer: number | undefined;
let toastTopic = '';
/**
 * Show a status message in the top bar slot (Chrome.tsx TopMessage) for ms milliseconds: 2.8 s, 4 s when it names a shortcut. One at a time; a new one replaces the old.
 * `topic` names the state the message describes ("slides-hidden", "panel-closed"); clearToast(topic) takes it down as soon as that state ends.
 */
export function toast(msg: string, ms = 2800, topic = '') {
  ui.set({ toast: msg });
  toastTopic = topic;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastTopic = '';
    ui.set({ toast: '' });
  }, ms);
}

/** Clears the status message now if it is about `topic` (a message about a state that no longer holds). */
export function clearToast(topic: string) {
  if (!topic || toastTopic !== topic || !ui.get().toast) return;
  window.clearTimeout(toastTimer);
  toastTopic = '';
  ui.set({ toast: '' });
}

export function toggleRevealAll() {
  const next = !settings.get().revealAll;
  settings.set({ revealAll: next });
  ui.set({ solOpen: {}, practiceOpen: {} }); // the switch shows the state; no status message (4.6)
}

// Focus mode on or off: the Focus button in the top bar, the Aa panel switch
// and the keys. Only the keyboard routes toast; a button's pressed state is
// its own feedback.
export function toggleFocus(via: 'button' | 'alt' | 'key' = 'button') {
  const next = !settings.get().focus;
  settings.set({ focus: next });
  ui.set({ drawer: false });
  // no status message: the Focus button's pressed state and the contents say it (4.6)
}

// The kind of theme actually shown: "system" follows the operating system.
export function resolveTheme(theme: ThemeChoice = settings.get().theme): ThemeKind {
  if (theme !== 'system') return THEME_KIND[theme];
  try {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

// The field of Settings that remembers the last theme of a kind.
const kindField = (t: ThemeId) => (THEME_KIND[t] === 'dark' ? 'themeDark' : 'themeLight');

/** The theme picker: the theme, and for a theme that is not System also the reader's last theme of its kind. */
export function setTheme(v: ThemeChoice) {
  settings.set(v === 'system' ? { theme: v } : { theme: v, [kindField(v)]: v });
}

// Option T: switch between the reader's light theme and dark theme (the
// last one of each kind they used), starting from whatever is on screen now;
// until they pick another, Light pairs with Dark, Paper with Night and Sepia
// with Dusk (lib/themes.ts toggledTheme). "System" and every theme stay
// available in the Aa panel.
export function toggleTheme() {
  const s = settings.get();
  const cur = s.theme;
  const next = toggledTheme(cur, resolveTheme(), { light: s.themeLight, dark: s.themeDark });
  const patch: Partial<Settings> = { theme: next, [kindField(next)]: next };
  if (cur !== 'system') patch[kindField(cur)] = cur;
  settings.set(patch); // the page itself shows it (4.6)
}

// A message that the slides are hidden goes as soon as they show again.
settings.subscribe(() => {
  if (settings.get().slides) clearToast('slides-hidden');
});
