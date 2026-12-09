// Graph colours, the reader's choice (ratings/graphs/SPEC.md 7.1): Match
// theme (the default) or one of the seven looks, kept under
// `<prefix>:graphlook` (a bare string) and, with a course, in the course's
// shared preferences as section `graph` (field `look`, lib/coursePrefs.ts),
// so every part of the course draws graphs in the same look. Nothing is
// written until the reader picks. An unknown stored value reads as Match.
//
// The look on screen follows the theme live (html[data-theme] and
// html[data-tone], watched as lib/figPrefs.ts does), also under System.
// Imported only by components/Graph.tsx, so a page without graphs carries none of it.

import { STORE_PREFIX, createStore, useStore } from './store';
import { sharedLoad, sharedSave } from './coursePrefs';
import { themeOnScreen } from './themes';
import type { ThemeId } from './themes';
import { lookKind, readChoice, resolveGraphLook } from './graphLookCore';
import type { GraphChoice, GraphLook } from './graphLookCore';

const KEY = `${STORE_PREFIX}:graphlook`;

function attr(name: string): string | null {
  try {
    return document.documentElement.getAttribute(name);
  } catch {
    return null;
  }
}
const themeNow = (): ThemeId => themeOnScreen(attr('data-theme'), attr('data-tone'));

function read(): GraphChoice {
  let own: string | null = null;
  try {
    own = window.localStorage.getItem(KEY);
  } catch {
    /* storage blocked: Match theme for this page */
  }
  const ownChoice = own === null ? null : readChoice(own);
  const v = sharedLoad('graph', ownChoice ? { look: ownChoice } : {}, ['look']).look ?? ownChoice;
  return readChoice(v);
}

export interface GraphLookState {
  choice: GraphChoice;
  theme: ThemeId; // the theme on screen
}

export const graphLook = createStore<GraphLookState>({ choice: read(), theme: themeNow() });

try {
  new MutationObserver(() => {
    const t = themeNow();
    if (t !== graphLook.get().theme) graphLook.set({ theme: t });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-tone'] });
} catch {
  /* no document */
}

export function setGraphLook(v: GraphChoice): void {
  if (graphLook.get().choice === v) return;
  graphLook.set({ choice: v });
  try {
    window.localStorage.setItem(KEY, v);
  } catch {
    /* storage blocked: the choice lasts for this page */
  }
  sharedSave('graph', { look: v }, ['look']);
}

/** The look graphs are drawn in now, and its kind. */
export function useGraphLook(): { look: GraphLook; kind: 'light' | 'dark'; choice: GraphChoice; theme: ThemeId } {
  const choice = useStore(graphLook, (s) => s.choice);
  const theme = useStore(graphLook, (s) => s.theme);
  const look = resolveGraphLook(choice, theme);
  return { look, kind: lookKind(look), choice, theme };
}
