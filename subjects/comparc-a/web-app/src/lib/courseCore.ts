// One course over several pages (UX round 5): the pure parts. No DOM and no
// app imports, so courseCore.check.ts runs it with node and vite.config.js can
// import it for the theme bootstrap.
//
// A. The slides window follows the part ("course hop"). A slides window is the
//    page itself opened with ?deck=1 (lib/slideLink.ts), so it holds only its
//    own part's slides. While it has no notes page linked (its notes page went
//    away: a course link, the part switch, Back or Forward in that tab), it
//    tells the window that opened it "here, part N" by postMessage. That
//    window is the reader's tab, whatever page it shows now. A page of another
//    part of the same course answers "go to part M, session k", and the slides
//    window loads that part's own slides page (?deck=1&k=...) by itself, then
//    links as usual. Nothing opens a window: the slides window navigates itself.
//
// B. Course-wide reader settings. With `course` configured, preferences
//    (theme, text size, Focus, Slides, Solutions, side panel sizes, diagram
//    style, Revise "Hide answers", one time hints) live under one course key,
//    `<course id>:course-prefs`, as named sections. A section missing there is
//    taken from the part's own key the first time (migration), so nobody loses
//    a setting. The key's ending is not one that publish.ts or site.ts read as
//    a storage prefix (":v1", ":scroll", ":sol", ":pins", ":panel",
//    ":figdark", ":study", ":slidelink", ":scroll-lec", "-slides").

export interface CourseLike {
  id?: unknown;
  name?: unknown;
  parts?: unknown;
}

const COURSE_ID = /^[a-z][a-z0-9_-]{1,40}$/;

/** The course id: `course.id` when valid, else a slug of the course name; null without a course of two parts or more. */
export function courseIdOf(course: CourseLike | null | undefined): string | null {
  if (!course || !Array.isArray(course.parts) || course.parts.length < 2) return null;
  if (typeof course.id === 'string' && COURSE_ID.test(course.id)) return course.id;
  const slug = String(course.name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return COURSE_ID.test(slug) ? slug : null;
}

/** localStorage key of the course's shared preferences. */
export const coursePrefsKey = (id: string) => `${id}:course-prefs`;
/** sessionStorage key (this tab): the slides are in a separate window. */
export const courseDeckKey = (id: string) => `${id}:course-deck`;

/* ----------------------------------------------------------- B. sections */

export interface PrefsBlob {
  v: 1;
  sections: Record<string, Record<string, unknown>>;
}

export function parseBlob(raw: unknown): PrefsBlob {
  const out: PrefsBlob = { v: 1, sections: {} };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const s = (raw as { sections?: unknown }).sections;
  if (!s || typeof s !== 'object' || Array.isArray(s)) return out;
  for (const [k, v] of Object.entries(s as Record<string, unknown>)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) out.sections[k] = { ...(v as Record<string, unknown>) };
  }
  return out;
}

/**
 * The shared values of one section: each field from the course blob when it
 * is there, else from the part's own saved values (migration: `changed` says
 * the blob gained fields and should be written). Fields neither has are left
 * out, so the caller's defaults apply.
 */
export function readSection(
  blob: PrefsBlob,
  name: string,
  part: Record<string, unknown> | null | undefined,
  fields: readonly string[],
): { values: Record<string, unknown>; blob: PrefsBlob; changed: boolean } {
  const cur = blob.sections[name] || {};
  const values: Record<string, unknown> = {};
  const next = { ...cur };
  let changed = false;
  for (const f of fields) {
    if (f in cur && cur[f] !== undefined) values[f] = cur[f];
    else if (part && f in part && part[f] !== undefined) {
      values[f] = part[f];
      next[f] = part[f];
      changed = true;
    }
  }
  return { values, blob: changed ? { v: 1, sections: { ...blob.sections, [name]: next } } : blob, changed };
}

/** The blob with one section's shared fields set from `values`. */
export function writeSection(blob: PrefsBlob, name: string, values: Record<string, unknown>, fields: readonly string[]): PrefsBlob {
  const next: Record<string, unknown> = { ...(blob.sections[name] || {}) };
  for (const f of fields) if (values[f] !== undefined) next[f] = values[f];
  return { v: 1, sections: { ...blob.sections, [name]: next } };
}

/* ---------------------------------------------------------- A. the hop */

export const HOP = 'study-notes-course-hop';

export type Hop = { hop: typeof HOP; v: 1; course: string; t: 'here'; part: number } | { hop: typeof HOP; v: 1; course: string; t: 'go'; part: number; k: string };

export const hopHere = (course: string, part: number): Hop => ({ hop: HOP, v: 1, course, t: 'here', part });
export const hopGo = (course: string, part: number, k: string): Hop => ({ hop: HOP, v: 1, course, t: 'go', part, k });

const SID = /^[A-Za-z0-9_-]{4,64}$/;

/** A hop message of this course, or null (another course, another app, malformed). */
export function decodeHop(raw: unknown, course: string, parts: number): Hop | null {
  if (!raw || typeof raw !== 'object') return null;
  const m = raw as Record<string, unknown>;
  if (m.hop !== HOP || m.v !== 1 || m.course !== course) return null;
  if (typeof m.part !== 'number' || !Number.isInteger(m.part) || m.part < 0 || m.part >= parts) return null;
  if (m.t === 'here') return hopHere(course, m.part);
  if (m.t === 'go' && typeof m.k === 'string' && SID.test(m.k)) return hopGo(course, m.part, m.k);
  return null;
}

/**
 * The slides page of another part: that part's address (its file name next to
 * this one from a file, its site address over http), resolved against this
 * page, with ?deck=1&k=<session>. Debug flags of this page are kept.
 */
export function hopDeckUrl(href: string, target: { site: string; file: string }, k: string): string {
  const isFile = /^file:/i.test(href);
  const rest = href.replace(/^[^?#]*/, '');
  const keep: string[] = [];
  if (/(?:^|[?#&])debug=sync(?:[&#]|$)/.test(rest)) keep.push('debug=sync');
  if (/(?:^|[?#&])motion=debug(?:[&#]|$)/i.test(rest)) keep.push('motion=debug');
  const base = new URL(isFile ? target.file : target.site, href);
  base.search = '';
  base.hash = '';
  return `${base.href}?deck=1&k=${encodeURIComponent(k)}${keep.length ? '&' + keep.join('&') : ''}`;
}
