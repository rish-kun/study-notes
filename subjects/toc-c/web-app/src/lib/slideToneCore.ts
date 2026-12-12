// Slide colours, the reader's choice: the pure parts (ratings/pdf-dark/final
// SPEC.md 2 and 5.2, ratings/themes/SPEC.md 6.3). No DOM and no app imports,
// so slideTone.check.ts runs it with plain node. lib/slideTone.ts holds the
// store, the storage and the html[data-slide-look] and html[data-slides]
// attributes and imports everything from here.
//
//   match     the slide colour that goes with the theme on screen (Light:
//             Original, every other theme its namesake)
//   original  the slides as the lecturer made them, in every theme
//   paper, sepia                  light looks: a tint multiplied over the
//                                 original (styles/slides.css)
//   dark, dusk, night, contrast   dark looks: the transform of
//                                 lib/slideDark.ts, a palette of that name
//
// The per slide list of originals ("Original" on a slide) is a JSON array of
// slide keys, newest last, capped so an old list never grows without end.
// index.html keeps its own copy of the looks; themes.check.ts compares them.

import type { ThemeId } from './themes';

export type SlideLook = 'original' | 'paper' | 'sepia' | 'dark' | 'dusk' | 'night' | 'contrast';
export type SlideTone = 'match' | SlideLook;
export type DarkLook = 'dark' | 'dusk' | 'night' | 'contrast';

/** The picker's order after Match: the light looks, then the dark ones. */
export const SLIDE_LOOKS: readonly SlideLook[] = ['original', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast'];
export const SLIDE_TONES: readonly SlideTone[] = ['match', ...SLIDE_LOOKS];

export const LOOK_NAME: Record<SlideTone, string> = {
  match: 'Match theme',
  original: 'Original',
  paper: 'Paper',
  sepia: 'Sepia',
  dark: 'Dark',
  dusk: 'Dusk',
  night: 'Night',
  contrast: 'Contrast',
};

/** At most this many slides in the list of originals; the oldest go first. */
export const ORIG_MAX = 400;

/** A dark look is a palette of lib/slideDark.ts by the same name. */
export const isDarkLook = (l: SlideLook): l is DarkLook => l === 'dark' || l === 'dusk' || l === 'night' || l === 'contrast';
export const isSlideLook = (v: unknown): v is SlideLook => typeof v === 'string' && (SLIDE_LOOKS as readonly string[]).includes(v);
export const isSlideTone = (v: unknown): v is SlideTone => v === 'match' || isSlideLook(v);

/** Match theme: the slide colour of a theme (Light gives Original, every other theme its namesake). */
export function matchLook(theme: ThemeId): SlideLook {
  return theme === 'light' ? 'original' : theme;
}

/** The choice resolved against the theme on screen. */
export function resolveLook(tone: SlideTone, theme: ThemeId): SlideLook {
  return tone === 'match' ? matchLook(theme) : tone;
}

/**
 * Shift T: the look to go to from the one on screen, of the other kind.
 * `last` holds the look of each kind used this session: that one, else the
 * theme's own look when it is of that kind, else Dark or Original. It leaves
 * "Match theme", like Option T for the site theme.
 */
export function toggledLook(onScreen: SlideLook, theme: ThemeId, last: { light?: SlideLook; dark?: SlideLook }): SlideLook {
  const toDark = !isDarkLook(onScreen);
  const l = toDark ? last.dark : last.light;
  if (isSlideLook(l) && isDarkLook(l) === toDark) return l;
  const m = matchLook(theme);
  if (isDarkLook(m) === toDark) return m;
  return toDark ? 'dark' : 'original';
}

/** A stored list of originals: slide keys only, duplicates dropped (the later one stays), capped. */
export function parseOrigList(v: unknown, max = ORIG_MAX): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const k of v) {
    if (typeof k !== 'string' || !/^[A-Za-z0-9-]{1,24}$/.test(k)) continue;
    const at = out.indexOf(k);
    if (at !== -1) out.splice(at, 1);
    out.push(k);
  }
  return out.length > max ? out.slice(out.length - max) : out;
}

/** The list with `key` switched on (moved to the newest end) or off, capped at `max` by dropping the oldest. */
export function withOrig(list: readonly string[], key: string, on: boolean, max = ORIG_MAX): string[] {
  const out = list.filter((k) => k !== key);
  if (on) out.push(key);
  return out.length > max ? out.slice(out.length - max) : out;
}

/** The list as the store's lookup record. */
export function origRecord(list: readonly string[]): Record<string, true> {
  const out: Record<string, true> = {};
  for (const k of list) out[k] = true;
  return out;
}

/**
 * The project's starting choice, from `slideDark` of the config (read
 * defensively: an older config has no such field). 'off' when the project
 * turned dark slides off with `slideDark: false`.
 */
export function projectTone(slideDark: unknown): SlideTone | 'off' {
  if (slideDark === false) return 'off';
  if (slideDark && typeof slideDark === 'object') {
    const d = (slideDark as { default?: unknown }).default;
    if (isSlideTone(d)) return d;
  }
  return 'match';
}
