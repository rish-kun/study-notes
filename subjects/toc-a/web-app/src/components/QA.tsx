// A question with its solution toggle and the self test: the mark beside
// "Question N" shows the grade, and once the solution is open a row asks
// "How did it go?" with Got it and Review again.

import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import type { Block } from '../lib/parser';
import { motionOK, waitForMotion } from '../lib/motion';
import { settings, ui, useStore } from '../lib/store';
import { setGrade, study } from '../lib/study';
import { practiceReveal } from '../lib/practiceReveal';
import type { Grade } from '../lib/study';
import { Blocks, Inl } from './Render';

/* ------------------------------------------------------------- grade mark */

const MARK_TEXT: Record<'none' | Grade, string> = {
  none: 'Not graded yet',
  again: 'Graded Review again',
  got: 'Graded Got it',
};

// Hollow ring (not graded), amber half (review again), green tick (got it).
export function GradeMark({ grade, className = '' }: { grade?: Grade; className?: string }) {
  const g = grade || 'none';
  return (
    <svg className={`grade-mark is-${g} ${className}`} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {g === 'got' ? (
        <>
          <circle cx="8" cy="8" r="7" fill="currentColor" />
          <path className="grade-tick" d="M4.7 8.3l2.2 2.2 4.4-4.8" fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          {g === 'again' && <path d="M1.75 8a6.25 6.25 0 0 0 12.5 0z" fill="currentColor" />}
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

/* ---------------------------------------------------------- solution reveal */

/** Length of the height and fade transition of .sol-reveal (--dur-2, study.css). */
const REVEAL_MS = 160;

// closed: hidden (display none, as before, so print rules and search skip it)
// enter:  shown at 0fr, one synchronous frame before the transition starts
// open:   growing to 1fr; settled: open, transition done, overflow visible
// leave:  shrinking to 0fr, then closed
type Phase = 'closed' | 'enter' | 'open' | 'settled' | 'leave';

function SolutionReveal({
  open,
  animate,
  id,
  children,
}: {
  open: boolean;
  animate: RefObject<boolean>;
  id: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Open at mount (a solution restored on reload, L6): the panel is born
  // settled, at full height with its final classes, so nothing transitions
  // and there is no zero-height first frame for the scroll restore to hit.
  const [phase, setPhase] = useState<Phase>(open ? 'settled' : 'closed');

  useLayoutEffect(() => {
    // Only a click on this card's own toggle animates. Reveal all, a search
    // jump or the other view's copy of the question switch at once, so long
    // pages never animate dozens of heights together.
    const anim = !!animate.current && motionOK();
    animate.current = false;
    setPhase((p) => {
      if (open) {
        if (p === 'closed') return anim ? 'enter' : 'settled';
        if (p === 'leave') return anim ? 'open' : 'settled';
        return p;
      }
      if (p === 'closed') return p;
      return anim ? 'leave' : 'closed';
    });
  }, [open]);

  useLayoutEffect(() => {
    if (phase === 'enter') {
      // flush the 0fr style so the class change below transitions from it
      ref.current?.getBoundingClientRect();
      setPhase('open');
      return;
    }
    if (phase !== 'open' && phase !== 'leave') return;
    const next: Phase = phase === 'open' ? 'settled' : 'closed';
    const el = ref.current;
    let live = true;
    const done = () => {
      if (live) setPhase((p) => (p === phase ? next : p));
    };
    // Waits for every transition on the panel itself (height and fade) to
    // finish, stretched by the motion debug slow factor, so the collapse is
    // never cut short and never snaps.
    if (el) waitForMotion(el, REVEAL_MS).then(done);
    else done();
    return () => {
      live = false;
    };
  }, [phase]);

  const expanded = phase === 'open' || phase === 'settled';
  return (
    <div
      id={id}
      ref={ref}
      className={'sol-reveal' + (expanded ? ' is-open' : '') + (phase === 'settled' ? ' is-settled' : '')}
      hidden={phase === 'closed'}
      inert={!open}
      aria-hidden={open ? undefined : true}
    >
      <div className="sol-reveal-inner">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------ grade row */

function GradeRow({ gradeKey, grade }: { gradeKey: string; grade?: Grade }) {
  const pick = (g: Grade) => setGrade(gradeKey, grade === g ? null : g);
  return (
    <div className="qa-grade" role="group" aria-label="How did it go?">
      <span className="qa-grade-label" aria-hidden="true">
        How did it go?
      </span>
      <button
        type="button"
        className="grade-btn grade-got"
        aria-pressed={grade === 'got'}
        title={grade === 'got' ? 'Graded Got it. Click again to clear' : 'I could answer this'}
        onClick={() => pick('got')}
      >
        <GradeMark grade="got" />
        Got it
      </button>
      <button
        type="button"
        className="grade-btn grade-again"
        aria-pressed={grade === 'again'}
        title={grade === 'again' ? 'Graded Review again. Click again to clear' : 'I should try this again'}
        onClick={() => pick('again')}
      >
        <GradeMark grade="again" />
        Review again
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- question */

export function QA({
  b,
  id,
  prefix = '',
  footer,
}: {
  b: Extract<Block, { t: 'qa' }>;
  id?: string;
  prefix?: string;
  footer?: ReactNode;
}) {
  const qid = b.qid || 'q0';
  const key = b.key || qid;
  // Open state is stored under the stable key, so a remembered open solution
  // (persisted with the reading position, round 3 plan L6) still names the
  // same question after questions are added or moved. "q<n>" is still read:
  // a search jump into a solution opens it under that name (lib/nav.ts).
  // Notes (no prefix) and Practice ("p-") keep separate open maps (store.ts).
  const scope: 'solOpen' | 'practiceOpen' = prefix ? 'practiceOpen' : 'solOpen';
  const override = useStore(ui, (s) => s[scope][key] ?? s[scope][qid]);
  // Practice has its own reveal-all switch, off on every entry (lib/practiceReveal.ts)
  const notesReveal = useStore(settings, (s) => s.revealAll);
  const practiceAll = useStore(practiceReveal, (s) => s.on);
  const revealAll = prefix ? practiceAll : notesReveal;
  const grade = useStore(study, (s) => s.grades[key]);
  const open = override ?? revealAll;
  const animate = useRef(false);
  const panelId = `${prefix}sol-${qid}`;
  const hasQuestion = b.question.length > 0;
  return (
    <section id={id} className="qa" data-grade={grade || 'none'} aria-label={b.n ? `Question ${b.n}` : 'Question'}>
      {hasQuestion && (
        <div className="qa-q">
          <p className="callout-label">
            <span className="callout-kind has-mark" title={MARK_TEXT[grade || 'none']}>
              <GradeMark grade={grade} className="qa-mark" />
              Question{b.n ? ` ${b.n}` : ''}
              <span className="sr-only">, {MARK_TEXT[grade || 'none'].toLowerCase()}</span>
            </span>
            {b.titleInl.length > 0 && (
              <span className="callout-title">
                <Inl nodes={b.titleInl} />
              </span>
            )}
          </p>
          <Blocks blocks={b.question} nested />
        </div>
      )}
      {b.solution && (
        <div className={'qa-s' + (open ? ' is-open' : '')}>
          <button
            type="button"
            className="sol-toggle"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => {
              animate.current = true;
              ui.set((s) => {
                const next = { ...s[scope], [key]: !open };
                if (qid !== key) delete next[qid];
                return { [scope]: next };
              });
            }}
          >
            <span className="sol-caret" aria-hidden="true" />
            {open ? 'Hide solution' : 'Show solution'}
          </button>
          <SolutionReveal open={open} animate={animate} id={panelId}>
            <div className="sol-body">
              <p className="callout-label">
                <span className="callout-kind">Solution</span>
              </p>
              <Blocks blocks={b.solution} nested />
            </div>
            <GradeRow gradeKey={key} grade={grade} />
          </SolutionReveal>
        </div>
      )}
      {footer}
    </section>
  );
}
