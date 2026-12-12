import { ALL_SECTIONS, BACK_TO, COURSE, DOC, LECTURES, partHref } from '../lib/content';
import project from '../../project.config.ts';
import type { Inline } from '../lib/parser';
import { useStore } from '../lib/store';
import { continueReading, isDeep, resume } from '../lib/scrollspy';
import { MOD_CMD } from '../lib/shortcuts';
import { Inl } from './Render';

const INL_BY_ID: Record<string, Inline[]> = {};
for (const ch of DOC.chapters) {
  INL_BY_ID[ch.id] = ch.inl;
  for (const s of ch.sections) INL_BY_ID[s.id] = s.inl;
}

// "Continue reading: <section>", shown when a saved place exists past the
// first screen. It returns to the exact block, not only the section.
function Continue() {
  const id = useStore(resume, (r) => r.id);
  const deep = useStore(resume, (r) => isDeep(r));
  if (!id || !deep) return null;
  return (
    <p className="doc-continue">
      <button type="button" className="continue-btn" onClick={continueReading}>
        <span className="continue-label">Continue reading:</span>{' '}
        <span className="continue-title">
          <Inl nodes={INL_BY_ID[id] || []} />
        </span>
        <span className="continue-arrow" aria-hidden="true">
          &rarr;
        </span>
      </button>
    </p>
  );
}

// "<subject>, Lecture 6" / "..., Lectures 6 and 7" / "..., Lectures 6, 7, 10 and 11",
// and a run of four or more consecutive lectures as "..., Lectures 3 to 9",
// from the lectures of the active project (project.config.ts). The subject
// and the unit words come from config.ui (subject, unit, units).
function kicker(): string {
  const ui = project.ui || {};
  const subject = ui.subject ?? project.docTitle;
  const unit = ui.unit ?? 'Lecture';
  const units = ui.units ?? `${unit}s`;
  const ns = LECTURES.map((l) => String(l.n));
  if (ns.length === 0) return subject;
  if (ns.length === 1) return `${subject}, ${unit} ${ns[0]}`;
  const run = LECTURES.every((l, i) => i === 0 || l.n === LECTURES[i - 1].n + 1);
  if (run && ns.length >= 4) return `${subject}, ${units} ${ns[0]} to ${ns[ns.length - 1]}`;
  return `${subject}, ${units} ${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}`;
}
// A page of a split course leads with its part (config.course, UX round 1):
// "Part 1 of 2 · Lectures 1 to 20", what a student with a lecture number
// looks for, instead of the list of decks.
const KICKER = COURSE
  ? `${COURSE.parts[COURSE.index].label} of ${COURSE.parts.length} · ${COURSE.parts[COURSE.index].title}`
  : kicker();

// PT2 and PR2: one kicker for Notes, Practice and Revise. The part ("Part 2
// of 2") in the accent colour, the lecture range after it in the muted one.
export function PartKicker({ className = 'doc-kicker' }: { className?: string }) {
  if (!COURSE) return <p className={className}>{KICKER}</p>;
  return (
    <p className={className}>
      <span className="doc-kicker-part">
        {COURSE.parts[COURSE.index].label} of {COURSE.parts.length}
      </span>
      <span className="doc-kicker-rest"> · {COURSE.parts[COURSE.index].title}</span>
    </p>
  );
}

// The header at the top of the notes: title, one line, Continue.
export function DocHead() {
  return (
    <header className="doc-head flow" id="top">
      <PartKicker />
      <h1 className="doc-title">{project.docTitle}</h1>
      <p className="doc-meta">
        {ALL_SECTIONS.length} sections, {DOC.figures.length} figures, {DOC.questions.length} worked questions. Press{' '}
        <kbd>{MOD_CMD} K</kbd> to search, <kbd>?</kbd> for shortcuts.
      </p>
      {BACK_TO && (
        <p className="doc-prev">
          <a className="doc-prev-link" href={partHref(BACK_TO)}>
            <span aria-hidden="true">&larr; </span>
            {BACK_TO.label}
          </a>
        </p>
      )}
      {COURSE && COURSE.refs.length > 0 && (
        <p className="doc-refs">
          Builds on{' '}
          {COURSE.refs.map((r, i) => (
            <span key={r.target}>
              {i > 0 && ', '}
              <a className="doc-prev-link" href={`${partHref(r.part)}#${encodeURIComponent(r.target)}`}>
                {r.label}
              </a>{' '}
              in {r.part.label}
            </span>
          ))}
        </p>
      )}
      <Continue />
    </header>
  );
}
