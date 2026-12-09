// The notes themes, the pure lists (ratings/themes/SPEC.md 5.1 and 6.1). No
// DOM and no imports, so themes.check.ts runs it with plain node.
// lib/store.ts holds the setting and re-exports these names; App.tsx and the
// inline script of index.html write html[data-theme] (the kind: light or
// dark) and html[data-tone] (every theme that is not plain Light or Dark), so
// every rule written for the dark theme also applies to Dusk, Night and
// Contrast, and every light rule to Paper and Sepia. index.html keeps its own
// copy of the kinds; themes.check.ts compares the two.

export type ThemeId = 'light' | 'paper' | 'sepia' | 'dark' | 'dusk' | 'night' | 'contrast';
export type ThemeChoice = 'system' | ThemeId;
export type ThemeKind = 'light' | 'dark';
/** A theme drawn as a tone over its light or dark base (html[data-tone]). */
export type ThemeTone = Exclude<ThemeId, 'light' | 'dark'>;

/** The picker's order after System: the light kinds, then the dark kinds. */
export const THEME_IDS: readonly ThemeId[] = ['light', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast'];

export const THEME_KIND: Record<ThemeId, ThemeKind> = {
  light: 'light',
  paper: 'light',
  sepia: 'light',
  dark: 'dark',
  dusk: 'dark',
  night: 'dark',
  contrast: 'dark',
};

export const THEME_NAME: Record<ThemeChoice, string> = {
  system: 'System',
  light: 'Light',
  paper: 'Paper',
  sepia: 'Sepia',
  dark: 'Dark',
  dusk: 'Dusk',
  night: 'Night',
  contrast: 'Contrast',
};

/** The other kind's partner, used until the reader has used a theme of that kind. */
export const THEME_PAIR: Record<ThemeId, ThemeId> = {
  light: 'dark',
  dark: 'light',
  paper: 'night',
  night: 'paper',
  sepia: 'dusk',
  dusk: 'sepia',
  contrast: 'light',
};

export const isThemeId = (v: unknown): v is ThemeId => typeof v === 'string' && (THEME_IDS as readonly string[]).includes(v);
export const isThemeChoice = (v: unknown): v is ThemeChoice => v === 'system' || isThemeId(v);

/** html[data-tone] of a theme, or null (System, Light, Dark). */
export function themeTone(theme: ThemeChoice): ThemeTone | null {
  return theme === 'system' || theme === 'light' || theme === 'dark' ? null : theme;
}

/** The theme on screen from html[data-theme] and html[data-tone] (a tone of the other kind is ignored). */
export function themeOnScreen(dataTheme: string | null, dataTone: string | null): ThemeId {
  const kind: ThemeKind = dataTheme === 'dark' ? 'dark' : 'light';
  if (isThemeId(dataTone) && dataTone !== 'light' && dataTone !== 'dark' && THEME_KIND[dataTone] === kind) return dataTone;
  return kind;
}

/**
 * Option T: the theme to go to. `shown` is the kind on screen; `last` holds
 * the reader's last theme of each kind. The other kind's last theme, else the
 * pair of the current theme, else plain Light or Dark.
 */
export function toggledTheme(cur: ThemeChoice, shown: ThemeKind, last: { light?: ThemeId; dark?: ThemeId }): ThemeId {
  const target: ThemeKind = shown === 'dark' ? 'light' : 'dark';
  const l = last[target];
  if (isThemeId(l) && THEME_KIND[l] === target) return l;
  if (cur !== 'system' && THEME_KIND[THEME_PAIR[cur]] === target) return THEME_PAIR[cur];
  return target;
}
