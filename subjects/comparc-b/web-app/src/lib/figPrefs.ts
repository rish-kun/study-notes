// Figure preferences (WP-C). Today one setting: how diagrams look in the dark
// theme. "invert" (shown as "Dark") draws the diagram in the dark palette of
// lib/figTone.ts: light ink on the dark surface, every hue kept by name;
// "paper" keeps the cream paper, dimmed. The choice is written to
// html[data-fig-dark] (figures.css reads it) and kept under its own key. The
// stored value keeps its old name "invert".
//
// useDiagramUrl(id) gives the image URL for the current theme and style. An
// image showing the dark palette carries data-tone="dark" (set by
// markTone once it has loaded), so figures.css applies no filter to it.

import { diagramUrl } from './content';
import type { DiagramTone } from './content';
import { createStore, useStore } from './store';
import project from '../../project.config.ts';
import { sharedLoad, sharedSave } from './coursePrefs';

export type FigDark = 'invert' | 'paper';

// The default is on the visual QA list; switching it is this one line.
export const FIG_DARK_DEFAULT: FigDark = 'invert';

const KEY = `${project.storagePrefix}:figdark`;

// Course-wide (UX round 5): the diagram style is shared by every part of the
// course (lib/coursePrefs.ts), migrated from this key once.
function read(): FigDark {
  let own: string | null = null;
  try {
    own = window.localStorage.getItem(KEY);
  } catch {
    /* storage blocked: keep the default for this session */
  }
  const v = sharedLoad('fig', own === 'invert' || own === 'paper' ? { dark: own } : {}, ['dark']).dark ?? own;
  return v === 'invert' || v === 'paper' ? v : FIG_DARK_DEFAULT;
}

function apply(v: FigDark): void {
  try {
    document.documentElement.setAttribute('data-fig-dark', v);
  } catch {
    /* no document (node checks) */
  }
}

export const figPrefs = createStore<{ dark: FigDark }>({ dark: read() });
apply(figPrefs.get().dark);

export function setFigDark(v: FigDark): void {
  if (figPrefs.get().dark === v) return;
  figPrefs.set({ dark: v });
  apply(v);
  try {
    window.localStorage.setItem(KEY, v);
  } catch {
    /* storage blocked: the choice lasts for this session */
  }
  sharedSave('fig', { dark: v }, ['dark']);
}

/* ------------------------------------------------------- tone of diagrams */

function readThemeDark(): boolean {
  try {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  } catch {
    return false;
  }
}

// The theme actually on screen, read from html[data-theme] (index.html and
// App.tsx set it, also for the "system" choice).
const themeDark = createStore<{ dark: boolean }>({ dark: readThemeDark() });
try {
  new MutationObserver(() => {
    const dark = readThemeDark();
    if (dark !== themeDark.get().dark) themeDark.set({ dark });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
} catch {
  /* no document (node checks) */
}

/** The palette diagrams are drawn in right now. */
export function diagramTone(): DiagramTone {
  return themeDark.get().dark && figPrefs.get().dark === 'invert' ? 'dark' : 'light';
}

/** Follows the theme and the diagram style. */
export function useDiagramTone(): DiagramTone {
  const dark = useStore(themeDark, (s) => s.dark);
  const style = useStore(figPrefs, (s) => s.dark);
  return dark && style === 'invert' ? 'dark' : 'light';
}

/** The URL of a diagram for the current theme and diagram style (contract K9). */
export function useDiagramUrl(id: string): string | null {
  return diagramUrl(id, useDiagramTone());
}

/**
 * onLoad handler for a diagram <img> whose src was chosen for `tone`: marks
 * the image with data-tone="dark" once the dark palette is on screen, and
 * clears the mark otherwise. Doing it on load (not on render) means the old
 * picture keeps its look until the new one is ready, so a theme switch never
 * flashes an unfiltered or doubly filtered frame.
 */
export function markTone(tone: DiagramTone): (e: { currentTarget: HTMLImageElement }) => void {
  return (e) => {
    if (tone === 'dark') e.currentTarget.setAttribute('data-tone', 'dark');
    else e.currentTarget.removeAttribute('data-tone');
  };
}
