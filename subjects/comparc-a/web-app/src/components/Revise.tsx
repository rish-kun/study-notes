import { memo, useEffect } from 'react';
import type { CSSProperties } from 'react';
import { DOC, LECTURES, SHORT_LECTURE_FILTER, UNIT_LABEL } from '../lib/content';
import type { Chapter, LectureId } from '../lib/content';
import type { Block, Inline } from '../lib/parser';
import { createStore, useStore } from '../lib/store';
import { sharedLoad, sharedSave } from '../lib/coursePrefs';
import { goTo } from '../lib/nav';
import { Blocks, Inl } from './Render';
import { Figure } from './Figure';
import { groupEm, observeUnits } from '../lib/units';
import { landAtStart } from '../lib/jump';
import { PartKicker } from './DocHead'; // PR2 (Engineer A): the part kicker on all three views

// The revision view (third tab beside Notes and Practice): every recap card,
// formula, exam trap, key idea and figure (TikZ diagram or graph) of the
// notes, in reading order and grouped by chapter, each with a link back to
// its place in the notes. A figure is drawn as in the notes (Figure.tsx,
// `revise`): stacked, its note closed behind a toggle, a graph mounted only
// near the screen.

/* ------------------------------------------------------------------ items */

type Kind = 'recap' | 'formula' | 'trap' | 'keyidea' | 'figure';

const KINDS: { v: Kind; label: string }[] = [
  { v: 'recap', label: 'Recaps' },
  { v: 'formula', label: 'Formulas' },
  { v: 'trap', label: 'Exam traps' },
  { v: 'keyidea', label: 'Key ideas' },
  { v: 'figure', label: 'Diagrams' },
];

interface Item {
  b: Block;
  kind: Kind;
  ch: Chapter;
  secTitle: string;
  cloze: boolean;
}

function kindOf(b: Block): Kind | null {
  if (b.t === 'recap') return 'recap';
  if (b.t === 'figure') return 'figure';
  if (b.t !== 'callout') return null;
  if (b.kind === 'formula') return 'formula';
  if (b.kind === 'pitfall') return 'trap';
  if (b.kind === 'keyidea') return 'keyidea';
  return null;
}

function inlineHasCloze(nodes: Inline[]): boolean {
  return nodes.some((n) => n.t === 'cloze' || (('c' in n) && inlineHasCloze(n.c)));
}

function hasCloze(blocks: Block[]): boolean {
  return blocks.some((b) => {
    switch (b.t) {
      case 'p':
        return inlineHasCloze(b.inl);
      case 'list':
        return b.items.some((it) => inlineHasCloze(it.inl) || hasCloze(it.children));
      case 'table':
        return [...b.head, ...b.rows.flat()].some((c) => inlineHasCloze(c.inl));
      case 'recap':
      case 'callout':
      case 'steps':
        return hasCloze(b.body);
      default:
        return false;
    }
  });
}

const ITEMS: Item[] = [];
for (const ch of DOC.chapters) {
  const groups = [{ title: ch.title, blocks: ch.intro }, ...ch.sections.map((s) => ({ title: s.title, blocks: s.blocks }))];
  for (const g of groups) {
    for (const b of g.blocks) {
      const kind = kindOf(b);
      if (kind) ITEMS.push({ b, kind, ch, secTitle: g.title, cloze: kind === 'recap' && hasCloze([b]) });
    }
  }
}
const ANY_CLOZE = ITEMS.some((it) => it.cloze);

/* ----------------------------------------------------------------- state */

interface ReviseState {
  kinds: Record<Kind, boolean>;
  lecture: 'all' | LectureId;
  hide: boolean;
}

// Module level, so the choice survives switching between views.
const rev = createStore<ReviseState>({
  // not stored (the visit only), so there is no older saved filter to read
  kinds: { recap: true, formula: true, trap: true, keyidea: false, figure: true },
  lecture: 'all',
  // course-wide (UX round 5): the reader's "Hide answers" choice is kept for
  // every part of the course (lib/coursePrefs.ts; nothing without a course)
  hide: sharedLoad('revise', {}, ['hide']).hide === true,
});
let lastHide = rev.get().hide;
rev.subscribe(() => {
  const h = rev.get().hide;
  if (h === lastHide) return;
  lastHide = h;
  sharedSave('revise', { hide: h }, ['hide']);
});

function Count({ n }: { n: number }) {
  return <span className="pr-count">{n}</span>;
}

/* ------------------------------------------------------------------ view */

export const Revise = memo(function Revise() {
  const s = useStore(rev, (x) => x);
  // each chapter group is a rendering unit (lib/units.ts, styles/perf.css)
  useEffect(() => observeUnits(document.querySelector('.revise') || document), [s]);
  const inLecture = ITEMS.filter((it) => s.lecture === 'all' || it.ch.lecture === s.lecture);
  const list = inLecture.filter((it) => s.kinds[it.kind]);
  const noKind = !KINDS.some((k) => s.kinds[k.v]);

  // Recall order (UX round 3, item B): with answers hidden, every recap card
  // that has blanks comes first, then the formulas, exam traps, key ideas
  // and recaps without blanks, which could otherwise give a blank's answer
  // away before the reader reaches it. Both parts keep reading order.
  const recall = s.hide && list.some((it) => it.cloze) && list.some((it) => !it.cloze);
  const prompts = recall ? list.filter((it) => it.cloze) : list;
  const after = recall ? list.filter((it) => !it.cloze) : [];
  const groups = groupItems(prompts);
  const afterGroups = groupItems(after);

  const kindCount = (k: Kind) => inLecture.filter((it) => it.kind === k).length;
  const selectedOf = (pred: (it: Item) => boolean) => ITEMS.filter((it) => s.kinds[it.kind] && pred(it)).length;

  return (
    <div className="revise" data-hide-answers={s.hide ? '1' : undefined}>
      <header className="doc-head flow">
        <PartKicker />
        <h1 className="doc-title">Revise</h1>
        <p className="doc-meta">
          The recaps, formulas, exam traps, key ideas and diagrams of this part on one page, in reading order. Show in
          notes opens an item where it sits.
        </p>

        <div className="pr-filters">
          <span className="pr-filter-label" id="rv-f-kind">
            Show
          </span>
          <div className="pr-chips" role="group" aria-labelledby="rv-f-kind">
            {KINDS.map((k) => (
              <button
                key={k.v}
                type="button"
                className={`pr-chip rv-chip rv-chip-${k.v}`}
                aria-pressed={s.kinds[k.v]}
                onClick={() => rev.set((x) => ({ kinds: { ...x.kinds, [k.v]: !x.kinds[k.v] } }))}
              >
                <span className="rv-chip-dot" aria-hidden="true" />
                {k.label} <Count n={kindCount(k.v)} />
              </button>
            ))}
          </div>

          <span className="pr-filter-label" id="rv-f-lecture">
            {UNIT_LABEL}
          </span>
          <div className="seg" role="group" aria-labelledby="rv-f-lecture">
            <button type="button" aria-pressed={s.lecture === 'all'} onClick={() => rev.set({ lecture: 'all' })}>
              All <Count n={selectedOf(() => true)} />
            </button>
            {LECTURES.map((l) => (
              <button key={l.id} type="button" aria-pressed={s.lecture === l.id} onClick={() => rev.set({ lecture: l.id })} title={SHORT_LECTURE_FILTER ? `${l.label}: ${l.title}` : undefined}>
                {SHORT_LECTURE_FILTER ? l.id : l.label} <Count n={selectedOf((it) => it.ch.lecture === l.id)} />
              </button>
            ))}
          </div>

          <span className="pr-filter-label" aria-hidden="true">
            Answers
          </span>
          <div className="rv-answers">
            <button
              type="button"
              role="switch"
              aria-checked={s.hide}
              className="switch"
              disabled={!ANY_CLOZE}
              title={ANY_CLOZE ? undefined : 'No recap card has answers to hide yet'}
              onClick={() => rev.set((x) => ({ hide: !x.hide }))}
            >
              <span className="switch-track" aria-hidden="true">
                <span className="switch-thumb" />
              </span>
              <span className="switch-label">
                Hide recap answers
              </span>
            </button>
            {s.hide && <span className="rv-hint">Click a blank to check it</span>}
          </div>
        </div>
      </header>

      {list.length === 0 && (
        <div className="flow">
          <p className="empty-note">
            {noKind
              ? 'Nothing selected. Choose Recaps, Formulas, Exam traps, Key ideas or Diagrams above'
              : 'This lecture has none of these. Choose another type or lecture'}
          </p>
        </div>
      )}

      {recall && (
        <div className="flow rv-phase" id="rv-recall">
          <p className="rv-phase-title">
            Recall
            <PhaseJump to="rv-check">Go to Check</PhaseJump>
          </p>
          <p className="rv-phase-note">
            Blanks first. Answer them in your head before you read the formulas, exam traps, key ideas and diagrams
            below.
          </p>
        </div>
      )}
      <GroupList groups={groups} prefix="" />
      {recall && (
        <div className="flow rv-phase rv-phase-after" id="rv-check">
          <p className="rv-phase-title">
            Check
            <PhaseJump to="rv-recall">Back to Recall</PhaseJump>
          </p>
          <p className="rv-phase-note">The formulas, exam traps, key ideas, diagrams and the recaps without blanks.</p>
        </div>
      )}
      {recall && <GroupList groups={afterGroups} prefix="after-" />}
    </div>
  );
});

// An in-page jump between Recall and Check (UX round 4, item B). It lands
// like every other jump (lib/jump.ts: the rendering units above the target
// are drawn first and the target holds its place while they settle), and
// moves focus to the part it lands on.
function PhaseJump({ to, children }: { to: string; children: string }) {
  return (
    <a
      className="rv-phase-jump"
      href={`#${to}`}
      onClick={(e) => {
        e.preventDefault();
        const el = document.getElementById(to);
        if (!el) return;
        landAtStart(el);
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}

function groupItems(list: Item[]): { ch: Chapter; items: Item[] }[] {
  const groups: { ch: Chapter; items: Item[] }[] = [];
  for (const it of list) {
    const last = groups[groups.length - 1];
    if (last && last.ch === it.ch) last.items.push(it);
    else groups.push({ ch: it.ch, items: [it] });
  }
  return groups;
}

// A figure's note starts closed in Revise: its placeholder height is the
// figure without the note, plus the toggle's row.
const NOTE_TOGGLE_EM = 2.6;
function groupHeightEm(items: Item[]): number {
  let toggles = 0;
  const blocks = items.map((it) => {
    if (it.b.t !== 'figure' || !it.b.explain || !it.b.explain.length) return it.b;
    toggles++;
    return { ...it.b, explain: null };
  });
  return groupEm(blocks, 2) + Math.round(toggles * NOTE_TOGGLE_EM);
}

function GroupList({ groups, prefix }: { groups: { ch: Chapter; items: Item[] }[]; prefix: string }) {
  return (
    <>
      {groups.map((g) => (
        <section
          key={prefix + g.ch.id}
          className="practice-group rv-group flow cv"
          aria-label={g.ch.title}
          style={{ '--cis': `${groupHeightEm(g.items)}em` } as CSSProperties}
        >
          <h2 className="practice-chapter">
            <span className="crumb-lec">{g.ch.lecture}</span>
            <Inl nodes={g.ch.inl} />
          </h2>
          {g.items.map((it, i) => {
            const target = it.b.bid;
            // RV2: the section is named once per run of items from it
            const same = i > 0 && g.items[i - 1].secTitle === it.secTitle;
            return (
              <div key={target || it.secTitle} className={`rv-item rv-${it.kind}`}>
                <p className="rv-source">
                  <span className="rv-sec">{same ? '' : it.secTitle}</span>
                  {target && (
                    <a
                      className="rv-context"
                      href={`#${target}`}
                      onClick={(e) => {
                        e.preventDefault();
                        goTo(target, { focus: true });
                      }}
                    >
                      Show in notes<span className="sr-only">: {it.secTitle}</span>
                    </a>
                  )}
                </p>
                {it.b.t === 'figure' ? <Figure b={it.b} revise /> : <Blocks blocks={[it.b]} nested />}
              </div>
            );
          })}
        </section>
      ))}
    </>
  );
}
