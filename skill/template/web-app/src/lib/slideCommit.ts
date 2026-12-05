// The commit rule of the slide that follows the reader, as a pure function
// (no imports, no DOM) so scripts/test-slide-markers.ts can test it with
// plain node. lib/slides.ts applies it in commitReading().
//
// The tracker reports the slide set at the reading position whenever the
// committed run changes, and at once after a jump or on load. Rules
// (proposal 1.5):
// - Following: a new set shows its first slide; the same set again keeps the
//   slide the reader stepped to inside it; notes only shows the nearest
//   earlier slide of the passage's own lecture (`back`, the UI dims it), or
//   keeps the shown slide when it belongs to that earlier passage (`keep`:
//   the reader stepped there and read on). After a jump the shown slide is
//   never one of another lecture or of a passage further on.
// - Held: the shown slide stays; the reading position still updates, and
//   holding ends by itself when the reading position reaches the shown slide.

export interface SlideCommitState {
  key: string;
  set: string[];
  i: number;
  mode: 'follow' | 'held';
  none: boolean;
  readKey: string;
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((k, j) => k === b[j]);

/** The fields that change when the run with slides `set` is committed (`back` and `keep` from notesOnlyFallbacks in parser.ts). */
export function commitRule(s: SlideCommitState, set: string[], back = '', keep: string[] = []): Partial<SlideCommitState> {
  const none = set.length === 0;
  const readKey = none ? back || s.readKey : set[0];
  if (s.mode === 'held') {
    const at = none ? -1 : set.indexOf(s.key);
    if (at !== -1) return { mode: 'follow', set, i: at, none, readKey };
    return { set, i: -1, none, readKey };
  }
  if (none) return { set, i: -1, none, readKey, key: back && !keep.includes(s.key) ? back : s.key || readKey };
  if (same(set, s.set) && s.key && set.includes(s.key)) return { set, i: set.indexOf(s.key), none, readKey };
  return { set, key: set[0], i: 0, none, readKey };
}
