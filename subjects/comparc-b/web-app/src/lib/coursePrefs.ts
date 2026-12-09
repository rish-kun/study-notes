// Course-wide reader settings in the browser (UX round 5, item B; the rules
// are in lib/courseCore.ts). With `course` configured, each preference store
// reads its shared fields through sharedLoad() and writes them through
// sharedSave(); without a course both do nothing and every page keeps its own
// keys exactly as before. The part's own keys are still written too, so an
// older build of a page, or the theme bootstrap of a page whose course blob
// is missing, still finds them.
//
// Shared: theme and the reader's last light and dark theme (Option T's
// pair), text size, Focus, Slides, the Notes Solutions switch, the one time
// hints (settings); the side panel width, row share and fold
// (panel); the diagram style in the dark theme (fig); the slide colours and
// their one time line (slides: lib/slideTone.ts); Revise "Hide answers"
// (revise); the Practice slide hint (hints). Per part: reading position,
// open solutions, grades, the review queue, pins, widget inputs, the folded
// contents groups, the slides switched back to the original.
//
// Imports only the project config and the pure core, so store.ts can use it.

import project from '../../project.config.ts';
import { courseDeckKey, courseIdOf, coursePrefsKey, parseBlob, readSection, writeSection } from './courseCore';

export const COURSE_ID: string | null = courseIdOf((project as { course?: unknown }).course as never);
const KEY = COURSE_ID ? coursePrefsKey(COURSE_ID) : '';

function readBlob() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return parseBlob(raw ? JSON.parse(raw) : null);
  } catch {
    return parseBlob(null);
  }
}

function writeBlob(b: ReturnType<typeof parseBlob>) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(b));
  } catch {
    /* storage blocked or full: the settings last for this page */
  }
}

/**
 * The course's values of a section's shared fields, migrating them from the
 * part's own saved values the first time. Returns {} without a course, so
 * `{ ...part, ...sharedLoad(...) }` is the part's values unchanged.
 */
export function sharedLoad(name: string, part: Record<string, unknown> | null | undefined, fields: readonly string[]): Record<string, unknown> {
  if (!KEY) return {};
  const r = readSection(readBlob(), name, part, fields);
  if (r.changed) writeBlob(r.blob);
  return r.values;
}

/** Saves a section's shared fields for every part of the course (read, merge, write: another part may have written other sections). */
export function sharedSave(name: string, values: Record<string, unknown>, fields: readonly string[]): void {
  if (!KEY) return;
  writeBlob(writeSection(readBlob(), name, values, fields));
}

/* ------------------------------------------- slides in a separate window */

const DECK_KEY = COURSE_ID ? courseDeckKey(COURSE_ID) : '';

/** This tab's course-wide "slides are in a separate window" flag: true, false, or null when no part of the course has said yet (or no course). */
export function loadCourseDeckOut(): boolean | null {
  if (!DECK_KEY) return null;
  try {
    const v = window.sessionStorage.getItem(DECK_KEY);
    return v === '1' ? true : v === '0' ? false : null;
  } catch {
    return null;
  }
}

export function saveCourseDeckOut(out: boolean): void {
  if (!DECK_KEY) return;
  try {
    window.sessionStorage.setItem(DECK_KEY, out ? '1' : '0');
  } catch {
    /* storage blocked: the next part starts with the slide in the panel until the window links */
  }
}
