// Figure preferences (WP-C). Today one setting: how diagrams look in the dark
// theme. "invert" (shown as "Dark") draws the diagram in the dark palette of
// lib/figTone.ts: light ink on the dark surface, every hue kept by name;
// "paper" keeps the cream paper, dimmed. The choice is written to
// html[data-fig-dark] (figures.css reads it) and kept under its own key. The
// stored value keeps its old name "invert".
//
// useDiagramUrl(id) gives the image URL for the current theme and style: in
// a dark theme with the style "invert", the palette of that theme (Dusk and
// Contrast have their own, Dark and Night share Dark's; ratings/themes/
// SPEC.md 5.4). An image showing any dark palette carries data-tone="dark"
// (set by markTone once it has loaded), so figures.css applies no filter to it.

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

// The palette a dark theme draws diagrams in: Dusk and Contrast their own,
// Dark and Night Dark's.
type DarkTone = Exclude<DiagramTone, 'light'>;
function readTheme(): DarkTone | null {
  try {
    const root = document.documentElement;
    if (root.getAttribute('data-theme') !== 'dark') return null;
    const tone = root.getAttribute('data-tone');
    return tone === 'dusk' || tone === 'contrast' ? tone : 'dark';
  } catch {
    return null;
  }
}

// The theme actually on screen, read from html[data-theme] and
// html[data-tone] (index.html and App.tsx set them, also for the "system"
// choice): null in a light theme.
const themeDark = createStore<{ dark: DarkTone | null }>({ dark: readTheme() });
try {
  new MutationObserver(() => {
    const dark = readTheme();
    if (dark !== themeDark.get().dark) themeDark.set({ dark });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-tone'] });
} catch {
  /* no document (node checks) */
}

const toneOf = (dark: DarkTone | null, style: FigDark): DiagramTone => (dark && style === 'invert' ? dark : 'light');

/** The palette diagrams are drawn in right now. */
export function diagramTone(): DiagramTone {
  return toneOf(themeDark.get().dark, figPrefs.get().dark);
}

/** Follows the theme and the diagram style. */
export function useDiagramTone(): DiagramTone {
  const dark = useStore(themeDark, (s) => s.dark);
  const style = useStore(figPrefs, (s) => s.dark);
  return toneOf(dark, style);
}

/** The URL of a diagram for the current theme and diagram style (contract K9). */
export function useDiagramUrl(id: string): string | null {
  return diagramUrl(id, useDiagramTone());
}

/**
 * onLoad handler for a diagram <img> whose src was chosen for `tone`: marks
 * the image with data-tone="dark" once a dark palette is on screen, and
 * clears the mark otherwise. Doing it on load (not on render) means the old
 * picture keeps its look until the new one is ready, so a theme switch never
 * flashes an unfiltered or doubly filtered frame.
 */
export function markTone(tone: DiagramTone): (e: { currentTarget: HTMLImageElement }) => void {
  return (e) => {
    if (tone !== 'light') e.currentTarget.setAttribute('data-tone', 'dark');
    else e.currentTarget.removeAttribute('data-tone');
  };
}
