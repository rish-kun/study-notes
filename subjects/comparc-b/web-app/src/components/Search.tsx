import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { LECTURE_GROUPS, SEARCH, scriptChars } from '../lib/searchIndex';
import { isSymbolic, lectureNumbers, lectureQuery, normSearch, rangeQuery, rankGroups, slideQuery } from '../lib/searchNorm';
import type { SearchEntry, SearchKind } from '../lib/searchIndex';
import { settings, ui, useStore } from '../lib/store';
import { goTo, startsWord } from '../lib/nav';
import { CHAPTER_BY_ID, COURSE, CURATED_TERMS, DOC, FIRST_LECTURE, LECTURES, partHref } from '../lib/content';
import { showInPractice } from './Practice';
import type { CoursePartInfo } from '../lib/content';
import { markJump, openSlidePeek } from '../lib/slideSync';
import { Modal, afterDialogsClosed } from './Modal';
import { IconClose, IconSearch } from './Icons';

/* ------------------------------------------------------------------ search */

const KIND_LABEL: Record<SearchKind, string> = {
  heading: 'Section',
  term: 'Term',
  formula: 'Formula',
  figure: 'Figure',
  question: 'Question',
  recap: 'Recap',
  text: 'Text',
  solution: 'Solution',
  slide: 'Slide',
};

const KIND_SCORE: Record<SearchKind, number> = {
  heading: 60,
  term: 45,
  formula: 40,
  figure: 30,
  question: 22,
  recap: 18,
  text: 10,
  solution: 6,
  slide: 26,
};

type GroupId = 'heading' | 'term' | 'formula' | 'figure' | 'slide' | 'question' | 'text';
type Chip = 'all' | GroupId;

// Results are shown grouped, in this order.
const GROUPS: { id: GroupId; label: string; kinds: SearchKind[] }[] = [
  { id: 'heading', label: 'Sections', kinds: ['heading'] },
  { id: 'term', label: 'Terms', kinds: ['term'] },
  { id: 'formula', label: 'Formulas', kinds: ['formula'] },
  { id: 'figure', label: 'Figures', kinds: ['figure'] },
  { id: 'slide', label: 'Slides', kinds: ['slide'] },
  { id: 'question', label: 'Questions', kinds: ['question', 'solution'] },
  { id: 'text', label: 'Text', kinds: ['recap', 'text'] },
];
const GROUP_OF = {} as Record<SearchKind, GroupId>;
for (const g of GROUPS) for (const k of g.kinds) GROUP_OF[k] = g.id;
// A short symbolic query ("IC × CPI", "CPI_i") is most likely after a
// formula: its group comes first and its hits score higher (UX round 1).
const SYMBOLIC_GROUPS = [GROUPS.find((g) => g.id === 'formula')!, ...GROUPS.filter((g) => g.id !== 'formula')];
const SYMBOLIC_BOOST = 30;

const PER_GROUP_ALL = 8; // under "All", longer groups end in a "Show all" row
const PER_GROUP_ONE = 100;

interface Hit {
  e: SearchEntry;
  score: number;
  order: number;
}

// "fig 8", "figure 8", "q 12", "question 12" (also "fig8", "q12", "fig. 8"),
// "slide 17" (in the lecture being read, else another one)
const JUMP = /^(fig|figure|q|question|slide)\.?\s*(\d{1,3})$/;
// "L7-30", "l7 30", "L7 slide 30" for any lecture of the project config
// (query text is lower case here; the key keeps the configured id's case)
const LEC_BY_LOWER: Record<string, string> = {};
for (const l of LECTURES) LEC_BY_LOWER[l.id.toLowerCase()] = l.id;
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LEC_ALT = Object.keys(LEC_BY_LOWER)
  .sort((a, b) => b.length - a.length)
  .map(reEsc)
  .join('|');
const SLIDE_JUMP = LEC_ALT ? new RegExp(`^(${LEC_ALT})\\s*[-:.]?\\s*(?:slide\\s*)?(\\d{1,3})$`) : null;

/** The lecture being read (the scrollspy's active section), else the first. */
function readingLecture(active: string): string {
  return CHAPTER_BY_ID[active]?.lecture || FIRST_LECTURE;
}

// Question and solution hits by their Notes target: the question's key, so a
// search started in Practice can land on the Practice card (UX round 4).
const QKEY_BY_TARGET: Record<string, string> = {};
for (const q of DOC.questions) if (q.block.bid) QKEY_BY_TARGET[q.block.bid] = q.key;
const practiceKey = (e: SearchEntry): string =>
  (e.kind === 'question' || e.kind === 'solution') && QKEY_BY_TARGET[e.target] ? QKEY_BY_TARGET[e.target] : '';

// The lecture ids of this page, for the slide aliases (lib/searchNorm.ts slideQuery).
const LECTURE_IDS = LECTURES.map((l) => l.id);
const slideIndex = (key: string) => SEARCH.findIndex((e) => e.kind === 'slide' && e.slide === key);

/** A slide named with its lecture id written apart from the number ("L1 8", "L1-8", "L1 slide 8"): its entry, else -1. */
function separatedSlide(q: string): number {
  const sq = slideQuery(q, LECTURE_IDS);
  return sq && sq.sep ? slideIndex(`${sq.id}-${sq.n}`) : -1;
}

export function slideJump(q: string, here: string = readingLecture(ui.get().active)): number {
  const sq = slideQuery(q, LECTURE_IDS);
  if (sq) return slideIndex(`${sq.id}-${sq.n}`);
  const lm = SLIDE_JUMP ? SLIDE_JUMP.exec(q) : null;
  if (lm) return slideIndex(`${LEC_BY_LOWER[lm[1]]}-${parseInt(lm[2], 10)}`);
  const jm = JUMP.exec(q);
  if (!jm || jm[1] !== 'slide') return -1;
  const n = parseInt(jm[2], 10);
  const mine = SEARCH.findIndex((e) => e.kind === 'slide' && e.lecture === here && e.n === n);
  return mine !== -1 ? mine : SEARCH.findIndex((e) => e.kind === 'slide' && e.n === n);
}

// A short curated term of the notes as the example in the empty state
// (", such as moore's law"), or nothing when there is none.
const NO_MATCH_EXAMPLE: string = (() => {
  const pick = CURATED_TERMS.filter((t) => !t.hide && t.term.length <= 18 && /^[a-z][a-z' ]*$/i.test(t.term))
    .map((t) => (/^[A-Z][a-z]/.test(t.term) ? t.term.toLowerCase() : t.term))[0];
  return pick ? `, such as ${pick}` : '';
})();

// A lecture named in the query ("Lecture 19", "L19", "18 to 20"): the
// groups on this page that hold it, best first (lib/searchNorm.ts
// rankGroups: the group that starts at it, UX round 4), else the other part
// of the course that does (config.course), else nothing.
function lectureJump(q: string): { order: number; also: number[] } | { part: CoursePartInfo; n: number; what: string } | null {
  const one = lectureQuery(q);
  const range = one === null ? rangeQuery(q) : null;
  if (one === null && !range) return null;
  const [a, b] = one !== null ? [one, one] : range!;
  const orders = rankGroups(LECTURE_GROUPS, a, b)
    .map((i) => SEARCH.findIndex((e) => e.kind === 'heading' && e.target === LECTURE_GROUPS[i].target))
    .filter((o) => o !== -1);
  if (orders.length) return { order: orders[0], also: orders.slice(1) };
  if (!COURSE) return null;
  const part = COURSE.parts.find((p, i) => i !== COURSE!.index && lectureNumbers(p.title).includes(a));
  return part ? { part, n: a, what: a === b ? `Lecture ${a}` : `Lectures ${a} to ${b}` } : null;
}

// "lecture 18" in the hint: the last lecture group's first number on this page
const LECTURE_HINT = `lecture ${LECTURE_GROUPS[LECTURE_GROUPS.length - 1]?.nums[0] ?? 1}`;

function runSearch(query: string, withSolutions: boolean, here: string) {
  // matched in the normal form of lib/searchNorm.ts, as the index is; the
  // marks (what the snippets and the landing highlight) also take the words
  // as typed, since the shown text keeps its own symbols
  const raw = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const q = normSearch(raw);
  const terms = q.split(' ').filter(Boolean);
  const marks = Array.from(new Set([...raw.split(' '), ...terms].filter(Boolean)));
  const symbolic = isSymbolic(raw);
  const empty = {
    jump: null as Hit | null,
    // the other lecture groups that hold the lecture asked for, under the jump
    also: [] as Hit[],
    other: null as { part: CoursePartInfo; n: number; what: string } | null,
    byGroup: {} as Record<GroupId, Hit[]>,
    terms: marks,
    symbolic,
    total: 0,
  };
  for (const g of GROUPS) empty.byGroup[g.id] = [];
  if (!terms.length || raw.length < 2) return empty;

  let jump: Hit | null = null;
  const jm = JUMP.exec(q);
  // a slide written with a separator ("L1-8", "L1 8") is read before any
  // lecture or range reading (UX round 3: "L1-8" is not Lectures 1 to 8)
  const ss = separatedSlide(q);
  const lj = ss !== -1 ? null : lectureJump(q);
  const sj = ss !== -1 ? ss : lj ? -1 : slideJump(q, here);
  if (ss !== -1) jump = { e: SEARCH[ss], score: Infinity, order: ss };
  else if (lj && 'order' in lj) {
    jump = { e: SEARCH[lj.order], score: Infinity, order: lj.order };
    empty.also = lj.also.map((o) => ({ e: SEARCH[o], score: Infinity, order: o }));
  }
  else if (lj) empty.other = lj;
  else if (sj !== -1) jump = { e: SEARCH[sj], score: Infinity, order: sj };
  else if (jm && jm[1] !== 'slide') {
    const kind: SearchKind = jm[1].startsWith('f') ? 'figure' : 'question';
    const n = parseInt(jm[2], 10);
    const order = SEARCH.findIndex((e) => e.kind === kind && e.n === n);
    if (order !== -1) jump = { e: SEARCH[order], score: Infinity, order };
  }

  const res = empty;
  res.jump = jump;
  SEARCH.forEach((e, order) => {
    if (e.kind === 'solution' && !withSolutions) return;
    if (jump && order === jump.order) return;
    if (res.also.some((h) => h.order === order)) return;
    for (const t of terms) if (!e.lower.includes(t)) return;
    let score = KIND_SCORE[e.kind];
    if (terms.length > 1 && e.lower.includes(q)) score += 8; // the exact phrase
    if (symbolic && e.kind === 'formula') score += SYMBOLIC_BOOST;
    if (e.kind === 'heading' || e.kind === 'term') {
      if (e.lower === q) score += 25;
      else if (e.lower.startsWith(q)) score += 15;
    }
    res.byGroup[GROUP_OF[e.kind]].push({ e, score, order });
    res.total++;
  });
  for (const g of GROUPS) res.byGroup[g.id].sort((a, b) => b.score - a.score || a.order - b.order);
  return res;
}

// Cuts the text to about `len` characters around the first match, on word
// boundaries, and marks every match that starts a word ("use" marks "use
// bit", not the middle of "Because"). Positions are taken on the plain text
// (what the query was matched against); the marked runs of the search index
// are drawn as real subscripts, superscripts and the XOR sign.
export function Snippet({ text, terms, len = 160 }: { text: string; terms: string[]; len?: number }) {
  const sc = scriptChars(text);
  const plain = sc.plain;
  const lower = plain.toLowerCase();
  // the first match at a word start, else the first match anywhere
  let first = -1;
  let firstAny = -1;
  for (const t of terms) {
    if (!t) continue;
    let at = lower.indexOf(t);
    if (at !== -1 && (firstAny === -1 || at < firstAny)) firstAny = at;
    while (at !== -1 && !startsWord(lower, at)) at = lower.indexOf(t, at + 1);
    if (at !== -1 && (first === -1 || at < first)) first = at;
  }
  if (first === -1) first = firstAny;
  let start = 0;
  let end = plain.length;
  if (plain.length > len) {
    start = Math.max(0, first - 50);
    if (start > 0) {
      const sp = plain.indexOf(' ', start);
      if (sp !== -1 && sp - start < 24 && sp < Math.max(first, start + 1)) start = sp + 1;
    }
    end = Math.min(plain.length, start + len);
    if (end < plain.length) {
      const sp = plain.lastIndexOf(' ', end);
      if (sp > start + len / 2) end = sp;
    }
    // after the opening ellipsis, no leading punctuation or list joint (SE3)
    if (start > 0) {
      const lead = /^[\s.,;:\u2026)\]-]+/.exec(plain.slice(start, first > start ? first : end));
      if (lead) start += lead[0].length;
    }
  }
  // one ellipsis character, never two together: the text's own "..." at a cut
  // end stands for the cut (SE3)
  const ELL = /(\.\.\.|\u2026)\s*$/;
  const openCut = start > 0;
  let closeCut = end < plain.length;
  if (closeCut && ELL.test(plain.slice(start, end))) closeCut = false;
  const marked = new Uint8Array(Math.max(0, end - start));
  const sl = lower.slice(start, end);
  for (const t of terms) {
    if (!t) continue;
    let from = 0;
    let at: number;
    while ((at = sl.indexOf(t, from)) !== -1) {
      if (!startsWord(lower, start + at)) {
        from = at + 1;
        continue;
      }
      marked.fill(1, at, at + t.length);
      from = at + t.length;
    }
  }
  // runs of characters drawn the same way: style x 2 + marked
  const out: ReactNode[] = [];
  let buf = '';
  let kind = -1;
  const flush = () => {
    if (!buf) return;
    const st = kind >> 1;
    let node: ReactNode = buf;
    if (st === 1) node = <sub>{buf}</sub>;
    else if (st === 2) node = <sup>{buf}</sup>;
    if (kind & 1) node = <mark>{node}</mark>;
    out.push(<Fragment key={out.length}>{node}</Fragment>);
    buf = '';
  };
  for (let i = start; i < end; i++) {
    const d = sc.disp[i];
    if (!d) continue;
    const k = sc.style[i] * 2 + marked[i - start];
    if (k !== kind) {
      flush();
      kind = k;
    }
    buf += d;
  }
  flush();
  return (
    <>
      {openCut && '\u2026'}
      {out}
      {closeCut && '\u2026'}
    </>
  );
}

/** A string from the search index (a title, a key term, its definition), drawn whole. */
export function ScriptText({ text }: { text: string }) {
  return <Snippet text={text} terms={[]} len={Infinity} />;
}

type Row =
  | { t: 'head'; label: string; key: string }
  | { t: 'part'; label: string; href: string; i: number }
  | { t: 'hit'; h: Hit; i: number; jump?: boolean }
  | { t: 'more'; g: GroupId; label: string; i: number }
  | { t: 'rest'; label: string; i: number };

export function SearchDialog() {
  const open = useStore(ui, (s) => s.search);
  const revealAll = useStore(settings, (s) => s.revealAll);
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState<Chip>('all');
  const [withSol, setWithSol] = useState(false); // session only
  const [sel, setSel] = useState(0);
  // "fig 8", "q 12": only the jump row, until "Show N other matches" is picked
  const [showRest, setShowRest] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const solutions = revealAll || withSol;
  // "slide 17" means the slide of the lecture being read: a remembered query
  // is answered again for the lecture of the moment each time the dialog opens
  // (the lecture cannot change while it is open)
  const here = useStore(ui, (s) => readingLecture(s.active));
  // the view the search was opened from: a question picked in Practice stays there
  const view = useStore(ui, (s) => s.view);
  const res = useMemo(() => runSearch(query, solutions, here), [query, solutions, here]);

  // rows in display order, and the selectable ones among them
  const { rows, items } = useMemo(() => {
    const rows: Row[] = [];
    const items: (Row & { t: 'hit' | 'more' | 'rest' | 'part' })[] = [];
    const push = (r: Row & { t: 'hit' | 'more' | 'rest' | 'part' }) => {
      rows.push(r);
      items.push(r);
    };
    // a lecture held by another part of the course: a link to that part
    if (res.other) {
      const p = res.other.part;
      rows.push({ t: 'head', label: 'Go to', key: 'part' });
      // the hash carries the lecture asked for; that page lands on it over its saved place (scrollspy.ts)
      push({ t: 'part', label: `${res.other.what} is in ${p.label} · ${p.title}. Open ${p.label}`, href: `${partHref(p)}#lecture-${res.other.n}`, i: items.length });
    }
    if (res.jump) {
      rows.push({ t: 'head', label: 'Go to', key: 'jump' });
      push({ t: 'hit', h: res.jump, i: items.length, jump: true });
      for (const h of res.also) push({ t: 'hit', h, i: items.length, jump: true });
      if (chip === 'all' && !showRest) {
        if (res.total > 0) {
          push({ t: 'rest', label: `Show ${res.total} other ${res.total === 1 ? 'match' : 'matches'}`, i: items.length });
        }
        return { rows, items };
      }
    }
    for (const g of res.symbolic ? SYMBOLIC_GROUPS : GROUPS) {
      if (chip !== 'all' && chip !== g.id) continue;
      const list = res.byGroup[g.id];
      if (!list.length) continue;
      const cap = chip === 'all' ? PER_GROUP_ALL : PER_GROUP_ONE;
      rows.push({ t: 'head', label: g.label, key: g.id });
      list.slice(0, cap).forEach((h) => push({ t: 'hit', h, i: items.length }));
      if (chip === 'all' && list.length > cap) {
        push({ t: 'more', g: g.id, label: `Show all ${list.length} in ${g.label}`, i: items.length });
      }
    }
    return { rows, items };
  }, [res, chip, showRest]);

  const shownHits = items.filter((r) => r.t === 'hit').length;
  const counts = useMemo(() => {
    // direct hits (the Go to rows) count in their type too (UX round 4: an
    // exact "L1-8" no longer shows under a disabled "Slides 0")
    const direct = [...(res.jump ? [res.jump] : []), ...res.also];
    const c = { all: res.total + direct.length } as Record<Chip, number>;
    for (const g of GROUPS) c[g.id] = res.byGroup[g.id].length + direct.filter((h) => GROUP_OF[h.e.kind] === g.id).length;
    return c;
  }, [res]);

  useEffect(() => {
    if (open) {
      setSel(0);
      setShowRest(false);
      // select the previous query so typing replaces it
      requestAnimationFrame(() => inputRef.current?.select());
    }
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel, chip]);

  const close = () => ui.set({ search: false });
  const pickChip = (c: Chip) => {
    setChip(c);
    setSel(0);
  };
  const activate = (r: (typeof items)[number] | undefined, inNotes = false) => {
    if (!r) return;
    if (r.t === 'part') {
      close();
      window.location.href = r.href;
      return;
    }
    if (r.t === 'more') {
      pickChip(r.g);
      inputRef.current?.focus();
      return;
    }
    if (r.t === 'rest') {
      setShowRest(true);
      inputRef.current?.focus();
      return;
    }
    close();
    const slide = r.h.e.slide;
    if (slide) {
      // the large slide view opens once the search has gone
      afterDialogsClosed(() => openSlidePeek(slide));
      return;
    }
    const pk = view === 'practice' && !inNotes ? practiceKey(r.h.e) : '';
    if (pk) {
      // focus moves to the card once the search dialog has handed it back
      afterDialogsClosed(() => showInPractice(pk, !!r.h.e.qid));
      return;
    }
    markJump();
    goTo(r.h.e.target, { terms: r.jump ? [] : res.terms, qid: r.h.e.qid, focus: true });
  };

  // only the chips that can filter: All, the pressed one, and groups with matches (SE1)
  const chips: [Chip, string][] = [['all', 'All'], ...GROUPS.map((g) => [g.id, g.label] as [Chip, string])].filter(
    ([c]) => c === 'all' || c === chip || counts[c] > 0,
  );
  const short = query.trim().length < 2;
  // The chip row never strands one chip on a second line: when the chips do
  // not fit on one row, the row's right padding grows until the first line
  // holds about half of them, so they wrap into two balanced rows (the rule
  // under the row keeps its full width) (finesse fix round, SE1).
  const chipsRef = useRef<HTMLDivElement>(null);
  const chipKey = chips.map(([c]) => `${c}${counts[c]}`).join(' ');
  useLayoutEffect(() => {
    const row = chipsRef.current;
    if (!row) return;
    row.style.paddingRight = '';
    const items = Array.from(row.children) as HTMLElement[];
    if (items.length < 2) return;
    const top = items[0].offsetTop;
    if (!items.some((el) => el.offsetTop > top)) return; // one row: nothing to do
    const cs = getComputedStyle(row);
    const gap = parseFloat(cs.columnGap) || 0;
    const padL = parseFloat(cs.paddingLeft) || 0;
    const padR = parseFloat(cs.paddingRight) || 0;
    const widths = items.map((el) => el.getBoundingClientRect().width);
    const total = widths.reduce((a, w) => a + w, 0) + gap * (items.length - 1);
    // the first row takes chips until it holds half the total, never less
    let first = 0;
    for (const w of widths) {
      if (first > 0 && first + gap + w / 2 > total / 2) break;
      first += (first > 0 ? gap : 0) + w;
    }
    // the wider of the two halves, so the rest never wraps to a third line
    const cap = Math.max(first, total - first - gap);
    const room = row.clientWidth - padL - padR;
    if (cap >= room) return;
    row.style.paddingRight = `${Math.floor(padR + room - cap - 1)}px`;
  }, [chipKey, open]);
  // nothing at all: the empty state in the results area, key hints only in the footer (SE2)
  const none = !short && counts.all === 0 && !res.other;

  let status: string;
  if (short) status = SEARCH.some((e) => e.kind === 'slide')
    ? `Type two letters or more. To jump, try "${LECTURE_HINT}", "fig 8", "q 12" or "slide 17".`
    : `Type two letters or more. To jump, try "${LECTURE_HINT}", "fig 8" or "q 12".`;
  else if (res.other && res.total === 0) status = `${res.other.what} is in ${res.other.part.label} of the course`;
  else if (none) status = `No matches for "${query.trim()}"`;
  else if (chip !== 'all' && counts[chip] === 0) {
    const label = GROUPS.find((g) => g.id === chip)!.label.toLowerCase();
    status = `No ${label} ${label === 'text' ? 'matches' : 'match'}. All shows the other ${counts.all}.`;
  } else {
    const total = chip === 'all' ? counts.all : counts[chip];
    status = shownHits < total ? `${shownHits} of ${total} matches` : `${total} ${total === 1 ? 'match' : 'matches'}`;
  }

  return (
    <Modal open={open} onClose={close} label="Search the notes" className="search-modal">
      <div className="search-box">
        <div className="search-input-row">
          <IconSearch />
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            placeholder="Search the notes"
            aria-label="Search the notes"
            aria-controls="search-results"
            aria-activedescendant={items[sel] ? `hit-${sel}` : undefined}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSel(0);
              setShowRest(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSel((s) => Math.min(s + 1, items.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSel((s) => Math.max(s - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                activate(items[sel], e.shiftKey); // Shift Enter: a question in Notes, from Practice
              }
            }}
          />
          <button type="button" className="icon-btn" aria-label="Close search" onClick={close}>
            <IconClose />
          </button>
        </div>
        {!short && !none && (
          <div className="search-chips" role="group" aria-label="Show results of one type" ref={chipsRef}>
            {chips.map(([c, label]) => (
              <button
                key={c}
                type="button"
                className="search-chip"
                aria-pressed={chip === c}
                onClick={() => pickChip(c)}
              >
                {label}
                <span className="search-chip-n">{counts[c]}</span>
              </button>
            ))}
          </div>
        )}
        {none && (
          <div className="search-empty">
            <p className="search-empty-title">No matches for &ldquo;{query.trim()}&rdquo;</p>
            <p className="search-empty-hint">Try fewer letters or another word{NO_MATCH_EXAMPLE}.</p>
          </div>
        )}
        <ul id="search-results" className="search-results" role="listbox" aria-label="Search results" ref={listRef}>
          {rows.map((r) => {
            if (r.t === 'head') {
              return (
                <li key={`h-${r.key}`} role="presentation" className="hit-group" aria-hidden="true">
                  {r.label}
                </li>
              );
            }
            const selected = r.i === sel;
            if (r.t === 'part') {
              return (
                <li
                  key="part"
                  id={`hit-${r.i}`}
                  role="option"
                  aria-selected={selected}
                  className="search-hit search-more is-jump"
                  onMouseMove={() => !selected && setSel(r.i)}
                  onClick={() => activate(r)}
                >
                  {r.label}
                </li>
              );
            }
            if (r.t === 'more' || r.t === 'rest') {
              return (
                <li
                  key={r.t === 'more' ? `m-${r.g}` : 'rest'}
                  id={`hit-${r.i}`}
                  role="option"
                  aria-selected={selected}
                  className="search-hit search-more"
                  onMouseMove={() => !selected && setSel(r.i)}
                  onClick={() => activate(r)}
                >
                  {r.label}
                </li>
              );
            }
            const e = r.h.e;
            // the kind is said once: a group heading names it, so a row shows its
            // kind only in the mixed "Go to" group or when it differs from the
            // group's own (a solution among questions, a recap among text) (SE4)
            const g = GROUPS.find((x) => x.id === GROUP_OF[e.kind])!;
            const showKind = !!r.jump || e.kind !== g.kinds[0];
            const alsoNotes = view === 'practice' && !!practiceKey(e);
            return (
              <li
                key={`${r.jump ? 'j' : 'r'}-${r.h.order}`}
                id={`hit-${r.i}`}
                role="option"
                aria-selected={selected}
                className={'search-hit' + (r.jump ? ' is-jump' : '')}
                onMouseMove={() => !selected && setSel(r.i)}
                onClick={() => activate(r)}
              >
                <span className="hit-meta">
                  {showKind && <span className={`hit-kind hit-kind-${e.kind}`}>{KIND_LABEL[e.kind]}</span>}
                  <span className="hit-sec">
                    {e.lecture} · <ScriptText text={e.secTitle} />
                  </span>
                  {alsoNotes && (
                    // Enter opens the Practice card; this is the explicit Notes destination
                    <button
                      type="button"
                      className="hit-alt"
                      tabIndex={-1}
                      title="Show this question in Notes (Shift Enter)"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        activate(r, true);
                      }}
                    >
                      Show in notes
                    </button>
                  )}
                </span>
                <span className="hit-text">
                  {r.jump && e.kind === 'slide' && (
                    <>
                      {/* the interpretation of a slide alias: "L1 · Slide 8" */}
                      <strong className="hit-title">
                        {e.lecture} · Slide {e.n}
                      </strong>
                      <span className="sr-only">: </span>
                    </>
                  )}
                  {e.title && !(r.jump && e.kind === 'slide') && (
                    <>
                      <strong className="hit-title">
                        <Snippet text={e.title} terms={r.jump ? [] : res.terms} len={80} />
                      </strong>
                      {/* read and copied as "use bit: Because ..." */}
                      <span className="sr-only">: </span>
                    </>
                  )}
                  <Snippet text={r.jump && e.kind === 'slide' ? e.title || e.text : e.text} terms={r.jump ? [] : res.terms} />
                </span>
              </li>
            );
          })}
        </ul>
        <div className="search-foot">
          <p className={'search-status' + (none ? ' sr-only' : '')} role="status">
            {status}
          </p>
          <div className="search-foot-row">
            <span className="search-keys" aria-hidden="true">
              <kbd>&uarr;</kbd>
              <kbd>&darr;</kbd> move, <kbd>Enter</kbd> open, <kbd>Esc</kbd> close
              {view === 'practice' && (
                <>
                  , <kbd>Shift Enter</kbd> question in Notes
                </>
              )}
            </span>
            {revealAll ? (
              <span className="search-sol-note">Solutions are included because Solutions is on</span>
            ) : (
              <label className="search-sol">
                <input type="checkbox" checked={withSol} onChange={(ev) => setWithSol(ev.target.checked)} />
                Include solutions
              </label>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
