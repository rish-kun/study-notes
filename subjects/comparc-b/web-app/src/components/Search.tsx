import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { SEARCH, scriptChars } from '../lib/searchIndex';
import type { SearchEntry, SearchKind } from '../lib/searchIndex';
import { settings, ui, useStore } from '../lib/store';
import { goTo, startsWord } from '../lib/nav';
import { CHAPTER_BY_ID, CURATED_TERMS, FIRST_LECTURE, LECTURES } from '../lib/content';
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
  recap: 'Revision',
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

export function slideJump(q: string, here: string = readingLecture(ui.get().active)): number {
  const lm = SLIDE_JUMP ? SLIDE_JUMP.exec(q) : null;
  if (lm) return SEARCH.findIndex((e) => e.kind === 'slide' && e.slide === `${LEC_BY_LOWER[lm[1]]}-${parseInt(lm[2], 10)}`);
  const jm = JUMP.exec(q);
  if (!jm || jm[1] !== 'slide') return -1;
  const n = parseInt(jm[2], 10);
  const mine = SEARCH.findIndex((e) => e.kind === 'slide' && e.lecture === here && e.n === n);
  return mine !== -1 ? mine : SEARCH.findIndex((e) => e.kind === 'slide' && e.n === n);
}

// Two short curated terms of the notes as examples in the "No matches" line
// (', for example "safe state" or "frame"'), or nothing when there are none.
const NO_MATCH_EXAMPLES: string = (() => {
  const picks = CURATED_TERMS.filter((t) => !t.hide && t.term.length <= 18 && /^[a-z][a-z' ]*$/i.test(t.term))
    .map((t) => (/^[A-Z][a-z]/.test(t.term) ? t.term.toLowerCase() : t.term))
    .filter((t, i, a) => a.indexOf(t) === i)
    .slice(0, 2);
  if (picks.length === 0) return '';
  return `, for example ${picks.map((t) => `"${t}"`).join(' or ')}`;
})();

function runSearch(query: string, withSolutions: boolean, here: string) {
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const terms = q.split(' ').filter(Boolean);
  const empty = { jump: null as Hit | null, byGroup: {} as Record<GroupId, Hit[]>, terms, total: 0 };
  for (const g of GROUPS) empty.byGroup[g.id] = [];
  if (!terms.length || q.length < 2) return empty;

  let jump: Hit | null = null;
  const jm = JUMP.exec(q);
  const sj = slideJump(q, here);
  if (sj !== -1) jump = { e: SEARCH[sj], score: Infinity, order: sj };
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
    for (const t of terms) if (!e.lower.includes(t)) return;
    let score = KIND_SCORE[e.kind];
    if (terms.length > 1 && e.lower.includes(q)) score += 8; // the exact phrase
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
  }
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
      {start > 0 && '...'}
      {out}
      {end < plain.length && '...'}
    </>
  );
}

/** A string from the search index (a title, a key term, its definition), drawn whole. */
export function ScriptText({ text }: { text: string }) {
  return <Snippet text={text} terms={[]} len={Infinity} />;
}

type Row =
  | { t: 'head'; label: string; key: string }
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
  const res = useMemo(() => runSearch(query, solutions, here), [query, solutions, here]);

  // rows in display order, and the selectable ones among them
  const { rows, items } = useMemo(() => {
    const rows: Row[] = [];
    const items: (Row & { t: 'hit' | 'more' | 'rest' })[] = [];
    const push = (r: Row & { t: 'hit' | 'more' | 'rest' }) => {
      rows.push(r);
      items.push(r);
    };
    if (res.jump) {
      rows.push({ t: 'head', label: 'Go to', key: 'jump' });
      push({ t: 'hit', h: res.jump, i: items.length, jump: true });
      if (chip === 'all' && !showRest) {
        if (res.total > 0) {
          push({ t: 'rest', label: `Show ${res.total} other ${res.total === 1 ? 'match' : 'matches'}`, i: items.length });
        }
        return { rows, items };
      }
    }
    for (const g of GROUPS) {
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
    const c = { all: res.total + (res.jump ? 1 : 0) } as Record<Chip, number>;
    for (const g of GROUPS) c[g.id] = res.byGroup[g.id].length;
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
  const activate = (r: (typeof items)[number] | undefined) => {
    if (!r) return;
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
    markJump();
    goTo(r.h.e.target, { terms: r.jump ? [] : res.terms, qid: r.h.e.qid, focus: true });
  };

  const chips: [Chip, string][] = [['all', 'All'], ...GROUPS.map((g) => [g.id, g.label] as [Chip, string])];
  const short = query.trim().length < 2;

  let status: string;
  if (short) status = SEARCH.some((e) => e.kind === 'slide')
    ? 'Type at least two characters, or "fig 8", "q 12" or "slide 17" to jump.'
    : 'Type at least two characters, or "fig 8" or "q 12" to jump.';
  else if (res.total === 0 && !res.jump) status = `No matches. Try a shorter or different term${NO_MATCH_EXAMPLES}.`;
  else if (chip !== 'all' && counts[chip] === 0) status = `No matches among ${GROUPS.find((g) => g.id === chip)!.label.toLowerCase()}. Pick All to see the other ${counts.all}.`;
  else {
    const total = chip === 'all' ? counts.all : counts[chip];
    status = shownHits < total ? `Showing ${shownHits} of ${total} matches.` : `${total} ${total === 1 ? 'match' : 'matches'}.`;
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
            placeholder="Search sections, terms, formulas, figures and questions"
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
                activate(items[sel]);
              }
            }}
          />
          <button type="button" className="icon-btn" aria-label="Close search" onClick={close}>
            <IconClose />
          </button>
        </div>
        {!short && (
          <div className="search-chips" role="group" aria-label="Show results of one type">
            {chips.map(([c, label]) => (
              <button
                key={c}
                type="button"
                className="search-chip"
                aria-pressed={chip === c}
                disabled={c !== 'all' && counts[c] === 0 && chip !== c}
                onClick={() => pickChip(c)}
              >
                {label}
                <span className="search-chip-n">{counts[c]}</span>
              </button>
            ))}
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
                  <span className={`hit-kind hit-kind-${e.kind}`}>{KIND_LABEL[e.kind]}</span>
                  <span className="hit-sec">
                    {e.lecture} · <ScriptText text={e.secTitle} />
                  </span>
                </span>
                <span className="hit-text">
                  {e.title && (
                    <>
                      <strong className="hit-title">
                        <Snippet text={e.title} terms={r.jump ? [] : res.terms} len={80} />
                      </strong>
                      {/* read and copied as "use bit: Because ..." */}
                      <span className="sr-only">: </span>
                    </>
                  )}
                  <Snippet text={e.text} terms={r.jump ? [] : res.terms} />
                </span>
              </li>
            );
          })}
        </ul>
        <div className="search-foot">
          <p className="search-status" role="status">
            {status}
          </p>
          <div className="search-foot-row">
            <span className="search-keys" aria-hidden="true">
              <kbd>Enter</kbd> open <kbd>&uarr;</kbd>
              <kbd>&darr;</kbd> move <kbd>Esc</kbd> close
            </span>
            {revealAll ? (
              <span className="search-sol-note">Solutions are included while Solutions is on.</span>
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
