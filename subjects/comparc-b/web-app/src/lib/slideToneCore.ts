// Dark slides, the reader's choice: the pure parts (ratings/pdf-dark/final
// SPEC.md 2 and 5.2). No DOM and no app imports, so slideTone.check.ts runs
// it with plain node. lib/slideTone.ts holds the store, the storage and the
// html[data-slides] attribute and imports everything from here.
//
//   match     dark slides in a dark theme, the original in a light one
//   original  the slides as the lecturer made them
//   dark      dark slides in every theme
//
// The per slide list of originals ("Original" on a slide) is a JSON array of
// slide keys, newest last, capped so an old list never grows without end.

export type SlideTone = 'match' | 'original' | 'dark';

export const SLIDE_TONES: readonly SlideTone[] = ['match', 'original', 'dark'];

/** At most this many slides in the list of originals; the oldest go first. */
export const ORIG_MAX = 400;

export const isSlideTone = (v: unknown): v is SlideTone => typeof v === 'string' && (SLIDE_TONES as readonly string[]).includes(v);

/** The choice resolved against the theme on screen: whether slides are shown dark. */
export function resolveDark(tone: SlideTone, themeDark: boolean): boolean {
  return tone === 'dark' || (tone === 'match' && themeDark);
}

/** Shift T: from what is on screen to the other one of Original and Dark (it leaves "Match theme", like T for the site theme). */
export function toggledTone(dark: boolean): SlideTone {
  return dark ? 'original' : 'dark';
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
