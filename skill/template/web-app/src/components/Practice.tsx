import { memo, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { DOC, LECTURES, SHORT_LECTURE_FILTER, UNIT_LABEL } from '../lib/content';
import type { Chapter, LectureId, QuestionInfo } from '../lib/content';
import { createStore, settings, toast, toggleRevealAll, ui, useStore } from '../lib/store';
import { goTo } from '../lib/nav';
import { resetGrades, study, studyPersistent } from '../lib/study';
import { practiceReveal, toggleSolutions } from '../lib/practiceReveal';
import type { Grade } from '../lib/study';
import { Inl } from './Render';
import { QA, GradeMark } from './QA';
import { groupEm, observeUnits } from '../lib/units';
import { landAtStart } from '../lib/jump';
import { PartKicker } from './DocHead';
import { IconClose } from './Icons';

/* ---------------------------------------------------------------- filters */

type Status = 'all' | 'none' | 'again' | 'got';

interface Filters {
  lecture: 'all' | LectureId;
  topic: 'all' | string; // chapter id
  status: Status;
}

// Module level, so the choice survives switching between views.
const filters = createStore<Filters>({ lecture: 'all', topic: 'all', status: 'all' });

const TOPICS: Chapter[] = DOC.chapters.filter((ch) => DOC.questions.some((q) => q.chapter === ch));
/** More topic chips than this, and they are listed only for a chosen lecture. */
const TOPIC_WALL = 12;

interface Group {
  ch: Chapter;
  items: QuestionInfo[];
}

function topicLabel(ch: Chapter): string {
  return ch.title.replace(/\s*\([^)]*\)\s*$/, '');
}

// Two chapters can share a title once the trailing "(slides 1 to 32)" is
// dropped (a long lecture split in parts). Such chips keep what tells them
// apart: the bracketed part of the title, else their part number in reading
// order (UX round 1, finding 7).
const LABEL_USES = new Map<string, Chapter[]>();
for (const ch of TOPICS) {
  const k = topicLabel(ch).toLowerCase();
  LABEL_USES.set(k, [...(LABEL_USES.get(k) || []), ch]);
}
function chipLabel(ch: Chapter): string {
  const base = topicLabel(ch);
  const same = LABEL_USES.get(base.toLowerCase()) || [];
  if (same.length < 2) return base;
  const m = /\(([^()]*)\)\s*$/.exec(ch.title);
  return m ? `${base}, ${m[1].trim()}` : `${base}, part ${same.indexOf(ch) + 1}`;
}

// The lecture summaries sit in a disclosure, closed at first; its state
// survives switching views.
let progressOpen = false;

function statusOf(grades: Record<string, Grade>, q: QuestionInfo): Exclude<Status, 'all'> {
  return grades[q.key] || 'none';
}

const STATUS: { v: Status; label: string }[] = [
  { v: 'all', label: 'All' },
  { v: 'none', label: 'Not graded' },
  { v: 'again', label: 'Review again' },
  { v: 'got', label: 'Got it' },
];

const EMPTY: Record<Status, string> = {
  all: 'No questions match these filters',
  none: 'Every question here is graded. Choose All to see them',
  again: 'Nothing to review. Questions you grade Review again appear here',
  got: 'Nothing graded Got it yet',
};

function Count({ n }: { n: number }) {
  return <span className="pr-count">{n}</span>;
}

/* ------------------------------------------------------------ score lines */

function ScoreLines({ grades }: { grades: Record<string, Grade> }) {
  return (
    <div className="pr-scores">
      {LECTURES.map((l) => {
        const qs = DOC.questions.filter((q) => q.chapter.lecture === l.id);
        if (qs.length === 0) return null;
        let got = 0;
        let again = 0;
        for (const q of qs) {
          if (grades[q.key] === 'got') got++;
          else if (grades[q.key] === 'again') again++;
        }
        const pct = (n: number) => `${(100 * n) / qs.length}%`;
        return (
          <div key={l.id} className="pr-score">
            <p className="pr-score-text">
              <span className="pr-score-lec">{l.label}:</span> {got} of {qs.length} got it
              {again > 0 && `, ${again} to review`}
            </p>
            <div className="pr-bar" aria-hidden="true">
              <span className="pr-bar-got" style={{ width: pct(got) }} />
              <span className="pr-bar-again" style={{ width: pct(again) }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- reset */

function ResetGrades({ count, onReset }: { count: number; onReset: () => void }) {
  const [asking, setAsking] = useState(false);
  if (count === 0) return null;
  if (!asking) {
    return (
      <button type="button" className="text-btn pr-reset" onClick={() => setAsking(true)}>
        Reset my grades
      </button>
    );
  }
  return (
    <span className="pr-confirm" role="group" aria-label="Confirm reset">
      <span>
        Clear all {count} {count === 1 ? 'grade' : 'grades'}?
      </span>
      <button
        type="button"
        className="pr-btn pr-btn-danger"
        autoFocus
        onClick={() => {
          setAsking(false);
          onReset();
        }}
      >
        Clear grades
      </button>
      <button type="button" className="text-btn" onClick={() => setAsking(false)}>
        Cancel
      </button>
    </span>
  );
}

/* ---------------------------------------------------------------- practice */

function questionDomId(q: QuestionInfo): string {
  return `practice-${q.key}`;
}

function scrollToQuestion(q: QuestionInfo) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const el = document.getElementById(questionDomId(q));
      if (!el) return;
      landAtStart(el); // lands and stays while the groups around it draw (lib/jump.ts)
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
      window.setTimeout(() => el.classList.remove('flash'), 3000);
    }),
  );
}

/* ---------------------------------------------------------- review queue
   UX round 3, item C. "Next to review" starts a bounded queue: the questions
   marked Review again at that moment, in reading order, and only those in
   the list. A queue question counts as reviewed once its grade changes
   (Got it, or Review again pressed again, which clears it). The queue
   reports from the top bar's notice slot (QueueChip, PR1): "Review queue
   2 of 3", then "Queue done"; the finished block sits at the end of the list. */

interface Queue {
  keys: string[];
  start: Record<string, Grade | undefined>;
  done: string[];
}
const queue = createStore<{ q: Queue | null }>({ q: null });

study.subscribe(() => {
  const st = queue.get().q;
  if (!st) return;
  const g = study.get().grades;
  const newly = st.keys.filter((k) => !st.done.includes(k) && g[k] !== st.start[k]);
  if (!newly.length) return;
  const done = [...st.done, ...newly];
  queue.set({ q: { ...st, done } });
});

// a filter change by the reader ends the queue (the list is no longer the queue)
let queueFilters = '';
filters.subscribe(() => {
  const f = filters.get();
  const k = `${f.lecture}|${f.topic}|${f.status}`;
  if (queue.get().q && k !== queueFilters) queue.set({ q: null });
});

function startQueue() {
  const g = study.get().grades;
  const due = DOC.questions.filter((q) => g[q.key] === 'again');
  if (!due.length) return;
  queueFilters = 'all|all|again';
  filters.set({ lecture: 'all', topic: 'all', status: 'again' });
  queue.set({ q: { keys: due.map((q) => q.key), start: Object.fromEntries(due.map((q) => [q.key, g[q.key]])), done: [] } });
  scrollToQuestion(due[0]);
}

function nextInQueue(): QuestionInfo | null {
  const st = queue.get().q;
  if (!st) return null;
  const k = st.keys.find((x) => !st.done.includes(x));
  return k ? DOC.questions.find((q) => q.key === k) || null : null;
}

function leaveQueue(status: Status = 'all') {
  queue.set({ q: null });
  filters.set({ status });
  requestAnimationFrame(() => document.querySelector('.practice .pr-filters')?.scrollIntoView({ block: 'start' }));
}

// UX round 4 (Engineer 1): a search started in Practice that picks a
// question lands on its card here instead of switching to Notes. When a
// filter hides the card, every question is shown first. `open` opens its
// solution (a match inside the solution). False when there is no such question.
export function showInPractice(key: string, open = false): boolean {
  const q = DOC.questions.find((x) => x.key === key);
  if (!q) return false;
  if (!document.getElementById(questionDomId(q))) {
    queue.set({ q: null });
    filters.set({ lecture: 'all', topic: 'all', status: 'all' });
    toast('Filters cleared to show this question');
  }
  if (open) ui.set((s) => ({ practiceOpen: { ...s.practiceOpen, [key]: true } }));
  scrollToQuestion(q);
  return true;
}

// PR1: the running queue reports in the top bar's notice slot (rendered by
// Chrome.tsx), built from the notice chip's parts, never over the reading column.
export function QueueChip() {
  const st = useStore(queue, (s) => s.q);
  const inPractice = useStore(ui, (s) => s.view === 'practice');
  if (!st || !inPractice) return null;
  const n = st.keys.length;
  const finished = st.done.length >= n;
  return (
    <div className="topnote">
      <div className="topnote-chip topnote-queue" role="group" aria-label="Review queue">
        {finished ? (
          <>
            <span className="topnote-text topnote-plain">Queue done</span>
            <button type="button" className="topnote-btn" onClick={() => leaveQueue('all')}>
              Show all questions
            </button>
          </>
        ) : (
          <>
            <span className="topnote-text topnote-plain">Review queue</span>
            <span className="topnote-n">
              {Math.min(st.done.length + 1, n)} of {n}
            </span>
            <button
              type="button"
              className="topnote-btn"
              onClick={() => {
                const q = nextInQueue();
                if (q) scrollToQuestion(q);
              }}
            >
              Next
            </button>
          </>
        )}
        <button type="button" className="topnote-x" aria-label="Leave the queue" title="Leave the queue" onClick={() => leaveQueue('all')}>
          <IconClose />
        </button>
      </div>
    </div>
  );
}

// The finished queue: a card at the end of the list, in the flow.
function QueueDone() {
  const st = useStore(queue, (s) => s.q);
  const ungraded = useStore(study, (s) => DOC.questions.some((q) => !s.grades[q.key]));
  if (!st) return null;
  const n = st.keys.length;
  if (st.done.length < n) return null;
  return (
    <div className="flow">
      <div className="pr-queuebar is-done" role="status">
        <span className="pr-queuebar-text">
          <strong>Queue done.</strong> You reviewed {n} {n === 1 ? 'question' : 'questions'}.
        </span>
        {ungraded && (
          <button type="button" className="pr-btn pr-btn-primary" onClick={() => leaveQueue('none')}>
            Try the ungraded questions
          </button>
        )}
        <button type="button" className="text-btn" onClick={() => leaveQueue('all')}>
          Show all questions
        </button>
      </div>
    </div>
  );
}

export const Practice = memo(function Practice() {
  const f = useStore(filters, (s) => s);
  const grades = useStore(study, (s) => s.grades);
  const revealAll = useStore(practiceReveal, (s) => s.on);
  const view = useStore(ui, (s) => s.view);
  const inQueue = useStore(queue, (s) => !!s.q);

  // The list is filtered by status on a snapshot of the grades, so grading a
  // question does not make it vanish under the reader's pointer. The snapshot
  // is refreshed when a filter changes, when the view is entered, and on reset.
  const fkey = `${f.lecture}|${f.topic}|${f.status}|${view === 'practice' ? 1 : 0}`;
  const [snapState, setSnapState] = useState({ key: fkey, grades });
  if (snapState.key !== fkey) setSnapState({ key: fkey, grades }); // derived state, applied before paint
  const snap = snapState.key === fkey ? snapState.grades : grades;
  const setSnap = (g: Record<string, Grade>) => setSnapState({ key: fkey, grades: g });

  const inLecture = useMemo(() => DOC.questions.filter((q) => f.lecture === 'all' || q.chapter.lecture === f.lecture), [f.lecture]);
  // With all lectures chosen, the topic chips (one per chapter, 25 in the
  // combined file) would form a tall wall above the questions: the row then
  // shows only "All topics" and the chosen topic, and the chapters of a
  // lecture appear once that lecture is chosen.
  const topics = f.lecture === 'all'
    ? TOPICS.length > TOPIC_WALL
      ? TOPICS.filter((ch) => ch.id === f.topic)
      : TOPICS
    : TOPICS.filter((ch) => ch.lecture === f.lecture);
  const topicHint = f.lecture === 'all' && TOPICS.length > TOPIC_WALL;
  const inTopic = useMemo(() => inLecture.filter((q) => f.topic === 'all' || q.chapter.id === f.topic), [inLecture, f.topic]);
  const list = useMemo(() => inTopic.filter((q) => f.status === 'all' || statusOf(snap, q) === f.status), [inTopic, f.status, f.status === 'all' ? null : snap]); // eslint-disable-line react-hooks/exhaustive-deps
  const stale = !inQueue && f.status !== 'all' && list.some((q) => statusOf(grades, q) !== f.status);

  const statusCount = (s: Status) => (s === 'all' ? inTopic.length : inTopic.filter((q) => statusOf(grades, q) === s).length);
  const gradedCount = DOC.questions.filter((q) => grades[q.key]).length;
  const dueCount = DOC.questions.filter((q) => grades[q.key] === 'again').length;
  const gotCount = DOC.questions.filter((q) => grades[q.key] === 'got').length;

  const groups = useMemo(() => {
    const out: Group[] = [];
    for (const q of list) {
      const last = out[out.length - 1];
      if (last && last.ch === q.chapter) last.items.push(q);
      else out.push({ ch: q.chapter, items: [q] });
    }
    return out;
  }, [list]);

  const setLecture = (lecture: Filters['lecture']) =>
    filters.set((s) => {
      const keepTopic = s.topic === 'all' || lecture === 'all' || TOPICS.some((ch) => ch.id === s.topic && ch.lecture === lecture);
      return { lecture, topic: keepTopic ? s.topic : 'all' };
    });

  // Next to review: the first Review again question, else the first ungraded
  // one; the current selection first, then the whole set (clearing filters).
  const pickNext = (qs: QuestionInfo[]) =>
    qs.find((q) => grades[q.key] === 'again') || qs.find((q) => !grades[q.key]) || null;
  const nextInList = pickNext(list);
  const nextAny = nextInList || pickNext(DOC.questions);
  const goNext = () => {
    if (!nextAny) return;
    if (!nextInList) {
      filters.set({ lecture: 'all', topic: 'all', status: 'all' });
      toast('Filters cleared to show this question');
    }
    scrollToQuestion(nextAny);
  };

  return (
    <div className="practice">
      <header className="doc-head flow">
        <PartKicker />
        <h1 className="doc-title">Practice</h1>
        <p className="doc-meta">
          Try each question before you open its solution, then grade yourself: Got it or Review again.{' '}
          {studyPersistent ? 'Grades are saved in this browser.' : 'This browser blocks storage, so grades last for this visit only.'}
        </p>

        {dueCount > 0 && !inQueue && (
          <div className="pr-queue">
            <button
              type="button"
              className="pr-btn pr-btn-primary"
              title="Only the questions graded Review again, one after another"
              onClick={startQueue}
            >
              Review the next one
            </button>
            <span className="pr-due">
              <GradeMark grade="again" className="pr-status-mark" />
              {dueCount} to review
            </span>
          </div>
        )}

        <details
          className="pr-progress"
          open={progressOpen}
          onToggle={(e) => {
            progressOpen = (e.currentTarget as HTMLDetailsElement).open;
          }}
        >
          <summary>
            <span className="pr-progress-title">Progress by {UNIT_LABEL.toLowerCase()}</span>{' '}
            <span className="pr-progress-sum">
              {gradedCount === 0
                ? 'None graded yet'
                : `${gotCount} of ${DOC.questions.length} got it${dueCount > 0 ? `, ${dueCount} to review` : ''}`}
            </span>
          </summary>
          <ScoreLines grades={grades} />
        </details>

        <div className="pr-filters">
          <span className="pr-filter-label" id="pr-f-lecture">
            {UNIT_LABEL}
          </span>
          <div className="seg" role="group" aria-labelledby="pr-f-lecture">
            <button type="button" aria-pressed={f.lecture === 'all'} onClick={() => setLecture('all')}>
              All <Count n={DOC.questions.length} />
            </button>
            {LECTURES.map((l) => (
              <button key={l.id} type="button" aria-pressed={f.lecture === l.id} onClick={() => setLecture(l.id)} title={SHORT_LECTURE_FILTER ? `${l.label}: ${l.title}` : undefined}>
                {SHORT_LECTURE_FILTER ? l.id : l.label} <Count n={DOC.questions.filter((q) => q.chapter.lecture === l.id).length} />
              </button>
            ))}
          </div>

          <span className="pr-filter-label pr-filter-label-top" id="pr-f-topic">
            Topic
          </span>
          <div className="pr-chips" role="group" aria-labelledby="pr-f-topic">
            <button type="button" className="pr-chip" aria-pressed={f.topic === 'all'} onClick={() => filters.set({ topic: 'all' })}>
              All topics <Count n={inLecture.length} />
            </button>
            {topics.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className="pr-chip"
                aria-pressed={f.topic === ch.id}
                title={chipLabel(ch) !== ch.title ? ch.title : undefined}
                onClick={() => filters.set({ topic: ch.id })}
              >
                {chipLabel(ch)} <Count n={inLecture.filter((q) => q.chapter === ch).length} />
              </button>
            ))}
            {topicHint && <span className="pr-chips-hint">Choose a lecture to filter by its topics</span>}
          </div>

          <span className="pr-filter-label" id="pr-f-status">
            Status
          </span>
          <div className="seg pr-status" role="group" aria-labelledby="pr-f-status">
            {STATUS.map((s) => (
              <button key={s.v} type="button" aria-pressed={f.status === s.v} onClick={() => filters.set({ status: s.v })}>
                {s.v !== 'all' && <GradeMark grade={s.v === 'none' ? undefined : s.v} className="pr-status-mark" />}
                {s.label} <Count n={statusCount(s.v)} />
              </button>
            ))}
          </div>
        </div>

        <div className="pr-actions">
          {dueCount === 0 && nextAny && (
            <button type="button" className="pr-btn pr-btn-primary" title={`Question ${nextAny.n}`} onClick={goNext}>
              Next ungraded question
            </button>
          )}
          <button type="button" className="text-btn" aria-pressed={revealAll} onClick={toggleSolutions}>
            {revealAll ? 'Hide all solutions' : 'Show all solutions'}
          </button>
          <ResetGrades
            count={gradedCount}
            onReset={() => {
              queue.set({ q: null });
              resetGrades();
              setSnap({});
              toast('Grades reset');
            }}
          />
        </div>
      </header>

      {(stale || list.length === 0) && (
        <div className="flow pr-notes">
          {stale && (
            <p className="pr-stale">
              Some questions here no longer match the filter.{' '}
              <button type="button" className="text-btn" onClick={() => setSnap(study.get().grades)}>
                Refresh the list
              </button>
            </p>
          )}
          {list.length === 0 && <p className="empty-note pr-empty">{EMPTY[f.status]}</p>}
        </div>
      )}
      <QuestionList groups={groups} />
      <QueueDone />
    </div>
  );
});

// The question cards. A separate memo, so that switching views or changing
// the header (score lines, counts) does not render all the cards again.
// Each chapter group is a rendering unit (lib/units.ts, styles/perf.css).
const QuestionList = memo(function QuestionList({ groups }: { groups: Group[] }) {
  useEffect(() => observeUnits(document.querySelector('.practice') || document), [groups]);
  return (
    <>
      {groups.map((g) => (
        <section
          key={g.ch.id}
          className="practice-group flow cv"
          aria-label={g.ch.title}
          style={{ '--cis': `${groupEm(g.items.map((q) => q.block), 2)}em` } as CSSProperties}
        >
          <h2 className="practice-chapter">
            <span className="crumb-lec">{g.ch.lecture}</span>
            <Inl nodes={g.ch.inl} />
          </h2>
          {g.items.map((q) => (
            <QA
              key={q.qid}
              b={q.block}
              id={questionDomId(q)}
              prefix="p-"
              footer={
                <p className="qa-source">
                  From{' '}
                  <a
                    href={`#${q.secId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(q.block.bid || q.secId);
                    }}
                  >
                    {q.secTitle}
                  </a>
                </p>
              }
            />
          ))}
        </section>
      ))}
    </>
  );
});
