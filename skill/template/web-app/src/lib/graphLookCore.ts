// Graph colours, the pure parts (ratings/graphs/SPEC.md 7.1 and 7.2): the
// reader's choice (Match theme or one of the seven looks, which are the
// seven themes), how it resolves against the theme on screen, and the
// neutrals of each look. No DOM; graphLookCore.check.ts runs it with node.
// lib/graphLook.ts holds the store and the storage.

import { THEME_IDS, THEME_KIND, THEME_NAME, isThemeId } from './themes.ts';
import type { ThemeId, ThemeKind } from './themes.ts';

export type GraphLook = ThemeId;
export type GraphChoice = 'match' | GraphLook;

/** The picker's order: Match, then the looks in the places of the Theme grid. */
export const GRAPH_CHOICES: readonly GraphChoice[] = ['match', ...THEME_IDS];

export const GRAPH_LOOK_NAME: Record<GraphChoice, string> = { match: 'Match theme', ...(THEME_NAME as Record<ThemeId, string>) };

export const GRAPH_LOOK_TIP: Record<GraphChoice, string> = {
  match: 'Match theme: graphs in the colours of the theme',
  light: 'Light: white paper',
  paper: 'Paper: cream paper',
  sepia: 'Sepia: tan paper',
  dark: 'Dark: charcoal, light ink',
  dusk: 'Dusk: warm dark',
  night: 'Night: near black, softer ink',
  contrast: 'Contrast: black, white ink',
};

export const isGraphChoice = (v: unknown): v is GraphChoice => v === 'match' || isThemeId(v);

/** A stored value: a known choice, else Match theme. */
export const readChoice = (v: unknown): GraphChoice => (isGraphChoice(v) ? v : 'match');

/** The look a graph is drawn in. */
export function resolveGraphLook(choice: GraphChoice, theme: ThemeId): GraphLook {
  return choice === 'match' ? theme : choice;
}

export const lookKind = (look: GraphLook): ThemeKind => THEME_KIND[look];

/** Surface, ink, muted ink, grid and axis of each look (SPEC 7.2; styles/graphs.css has the same values). */
export const LOOK_NEUTRALS: Record<GraphLook, { surface: string; ink: string; muted: string; grid: string; axis: string }> = {
  light: { surface: '#fffefb', ink: '#1d1c1a', muted: '#5d5a53', grid: '#e6e5e2', axis: '#a09f9d' },
  paper: { surface: '#fbf6e8', ink: '#3a2e21', muted: '#6b5c48', grid: '#e6e0d2', axis: '#aaa294' },
  sepia: { surface: '#f3ead4', ink: '#2e2316', muted: '#594a36', grid: '#ddd4bf', axis: '#a09684' },
  dark: { surface: '#1c1f23', ink: '#e9e6e0', muted: '#a5a199', grid: '#333538', axis: '#727372' },
  dusk: { surface: '#26211c', ink: '#dcd2c2', muted: '#a69a88', grid: '#3a342e', axis: '#726b62' },
  night: { surface: '#131416', ink: '#d8d5ce', muted: '#918d85', grid: '#29292a', axis: '#666563' },
  contrast: { surface: '#000000', ink: '#ffffff', muted: '#cfcfcf', grid: '#383838', axis: '#999999' },
};

/** The series colours of each kind (SPEC 7.3 and 7.4). */
export const KIND_SERIES: Record<ThemeKind, Record<string, string>> = {
  light: { blue: '#00538f', red: '#91220f', green: '#0c794f', amber: '#ae7c02', violet: '#8e66c9', grey: '#878581', r0: '#59aaf8', r1: '#3e8fdc', r2: '#2075c0', r3: '#015ca0', r4: '#01457a', r5: '#012f56' },
  dark: { blue: '#129fe7', red: '#bc484f', green: '#1db77a', amber: '#cc8d02', violet: '#8158ba', grey: '#6f6d69', r0: '#0465af', r1: '#2c7fca', r2: '#4999e7', r3: '#69b4ff', r4: '#a0cefe', r5: '#d1e7ff' },
};
