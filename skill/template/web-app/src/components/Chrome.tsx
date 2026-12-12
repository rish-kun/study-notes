import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BRAND, CHAPTER_BY_ID, COURSE, DOC, LECTURES, TITLE_BY_ID, partHref } from '../lib/content';
import type { Section } from '../lib/content';
import type { Inline } from '../lib/parser';
import { resolveTheme, setTheme, settings, toggleFocus, toggleRevealAll, ui, useStore } from '../lib/store';
import { toggleSolutions, useRevealAll } from '../lib/practiceReveal';
import type { ThemeChoice } from '../lib/store';
import { THEME_IDS, THEME_NAME } from '../lib/themes';
import { goTo, setView } from '../lib/nav';
import { lecturePos, resumeLecture, subSpy } from '../lib/scrollspy';
import { LANDMARKS_BY_SEC } from '../lib/landmarks';
import { gradeCounts, study } from '../lib/study';
import { figPrefs, setFigDark } from '../lib/figPrefs';
import type { FigDark } from '../lib/figPrefs';
import { MOD_CMD } from '../lib/shortcuts';
import { altKey } from '../lib/keys';
import { HAS_SLIDES, markJump, toggleSlides, useSlidesShown } from '../lib/slideSync';
import { HAS_PIN_STRETCHES, SECTION_PIN_WIDTH_MESSAGE, stretchesForMode, useSectionPinsWide } from '../lib/sectionPins';
import type { SectionPinMode } from '../lib/sectionPinsCore';
import { Inl } from './Render';
import { TopNotice } from './LinkLayer';
import { QueueChip } from './Practice';
import { WIDGETS_SHOWN, widgetDomId } from './Widgets';
import { OutLine } from './SlideRail';
import { SlideColoursRow } from './SlideTone';
import { SwatchPicker } from './SwatchPicker';
import { AskAiRow } from './AskAI';
import type { SwatchItem } from './SwatchPicker';
import { panel } from '../lib/panel';
import { cancelLanding } from '../lib/jump';
import { IconChevron, IconClose, IconFocus, IconMenu, IconSearch, IconSlides } from './Icons';
import { GraphColoursRow } from 'virtual:notes-graphs';

const INL_BY_ID: Record<string, Inline[]> = {};
for (const ch of DOC.chapters) {
  INL_BY_ID[ch.id] = ch.inl;
  for (const s of ch.sections) INL_BY_ID[s.id] = s.inl;
}

/* ----------------------------------------------------------------- top bar */

function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="switch" onClick={onChange}>
      <span className="switch-track" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
      <span className="switch-label">{label}</span>
    </button>
  );
}

// The kind of theme on screen, following the operating system while the choice is "system".
function useResolvedTheme(theme: ThemeChoice): 'light' | 'dark' {
  const [, bump] = useState(0);
  useEffect(() => {
    if (theme !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => bump((n) => n + 1);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [theme]);
  return resolveTheme(theme);
}

const THEME_TIPS: Record<ThemeChoice, string> = {
  system: 'Follow the system setting',
  light: 'Light',
  paper: 'Paper: warm cream page',
  sepia: 'Sepia: tan page, brown ink',
  dark: 'Dark',
  dusk: 'Dusk: warm dark page, softer text',
  night: 'Night: near black, softer text',
  contrast: 'Contrast: black page, white text, strong borders',
};

const SECTION_PIN_OPTIONS: [SectionPinMode, string][] = [
  ['off', 'Off'],
  ['writer', 'Writer only'],
  ['auto', 'Automatic'],
];

function SectionPinOptions() {
  const wide = useSectionPinsWide();
  const mode = useStore(settings, (s) => s.secPins);
  const passages = stretchesForMode(mode === 'off' ? 'auto' : mode);
  const first = passages[0];
  return (
    <div className="opt-themes">
      <span className="opt-label" id="opt-section-pins">Diagrams beside the text</span>
      <div className="seg" role="group" aria-labelledby="opt-section-pins">
        {SECTION_PIN_OPTIONS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={mode === value} onClick={() => settings.set({ secPins: value })}>
            {label}
          </button>
        ))}
      </div>
      <div className="opt-pin-passages">
        <span>{passages.length} {passages.length === 1 ? 'passage' : 'passages'} with diagrams</span>
        {first && (
          <button
            type="button"
            aria-label="Go to first passage with a diagram"
            onClick={() => {
              ui.set({ options: false });
              goTo(first.first, { readingLine: true, focus: true });
            }}
          >
            Go to first
          </button>
        )}
      </div>
      {!wide && <p className="opt-pin-width">{SECTION_PIN_WIDTH_MESSAGE}</p>}
    </div>
  );
}

function OptionsPanel() {
  const open = useStore(ui, (s) => s.options);
  const theme = useStore(settings, (s) => s.theme);
  const fs = useStore(settings, (s) => s.fs);
  const revealAll = useRevealAll(); // Practice: its own switch (lib/practiceReveal.ts)
  const focus = useStore(settings, (s) => s.focus);
  const slides = useSlidesShown(); // off while the slide is folded in Practice or Revise (UX round 1)
  const figDark = useStore(figPrefs, (s) => s.dark);
  const shown = useResolvedTheme(theme);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) ui.set({ options: false });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        ui.set({ options: false });
        ref.current?.querySelector<HTMLElement>('.options-btn')?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // the Theme picker (ratings/themes/SPEC.md 3): eight swatches in two rows,
  // the light kinds on top, each in its own page and ink colours (styles.css)
  const themes: SwatchItem<ThemeChoice>[] = (['system', ...THEME_IDS] as ThemeChoice[]).map((v) => ({
    v,
    label: THEME_NAME[v],
    tip: THEME_TIPS[v],
    swatch: (
      <span className={`pick-swatch theme-swatch-${v}`} aria-hidden="true">
        Aa
      </span>
    ),
  }));
  // how diagrams look in the dark theme (lib/figPrefs.ts)
  const figStyles: [FigDark, string, string][] = [
    ['invert', 'Dark', 'Light lines on the dark page'],
    ['paper', 'Paper', 'Dark lines on paper'],
  ];
  const sizes: [1 | 2 | 3, string][] = [
    [1, 'Small'],
    [2, 'Medium'],
    [3, 'Large'],
  ];

  return (
    <div className="options" ref={ref}>
      <button
        type="button"
        className="icon-btn options-btn"
        aria-label="Reading options"
        aria-expanded={open}
        aria-controls="options-panel"
        title="Reading options"
        onClick={() => ui.set({ options: !open })}
      >
        <span className="aa" aria-hidden="true">
          Aa
        </span>
      </button>
      {open && (
        <div id="options-panel" className="options-panel" role="group" aria-label="Reading options">
          <div className="opt-row">
            <span className="opt-label" id="opt-size">
              Text size
            </span>
            <div className="seg" role="group" aria-labelledby="opt-size">
              {sizes.map(([v, label], i) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={fs === v}
                  aria-label={`${label} text`}
                  onClick={() => settings.set({ fs: v })}
                >
                  <span style={{ fontSize: `${0.8 + i * 0.14}rem` }} aria-hidden="true">
                    A
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="opt-themes">
            <div className="opt-head">
              <span className="opt-label" id="opt-theme">
                Theme
              </span>
              <span className="opt-value" aria-hidden="true">
                {theme === 'system' ? `${THEME_NAME.system} (${shown === 'dark' ? THEME_NAME.dark : THEME_NAME.light})` : THEME_NAME[theme]}
              </span>
            </div>
            <SwatchPicker labelId="opt-theme" value={theme} items={themes} onPick={setTheme} />
          </div>
          {/* slide colours (lib/slideTone.ts): a choice of its own in every theme */}
          <SlideColoursRow />
          {/* graph colours (components/Graph.tsx): only on a page with graphs */}
          <GraphColoursRow />
          {shown === 'dark' && (
            <div className="opt-row">
              <span className="opt-label" id="opt-figs">
                Diagram style
              </span>
              <div className="seg" role="group" aria-labelledby="opt-figs">
                {figStyles.map(([v, label, tip]) => (
                  <button key={v} type="button" aria-pressed={figDark === v} title={tip} onClick={() => setFigDark(v)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Solutions lives only here (the bar keeps the controls used while reading) */}
          <div className="opt-row">
            <Switch checked={revealAll} onChange={toggleSolutions} label="Show all solutions" />
          </div>
          {HAS_PIN_STRETCHES && <SectionPinOptions />}
          {/* TB4: these two repeat top bar controls; shown only where the bar hides them */}
          <div className="opt-row opt-row-dup">
            <Switch checked={focus} onChange={() => toggleFocus('button')} label="Focus" />
          </div>
          {HAS_SLIDES && (
            <div className="opt-row opt-row-dup">
              <Switch checked={slides} onChange={() => toggleSlides()} label="Slides" />
            </div>
          )}
          {/* Ask AI (components/AskAI.tsx): the assistant for the whole site */}
          <AskAiRow />
          <button type="button" className="opt-link" onClick={() => ui.set({ options: false, help: true })}>
            Keyboard shortcuts
            <kbd>?</kbd>
          </button>
          <button
            type="button"
            className="opt-link"
            onClick={() => {
              ui.set({ options: false });
              window.print();
            }}
          >
            Print or save as PDF
          </button>
        </div>
      )}
    </div>
  );
}

// "L7  Chapter > Section" when it fits the bar, otherwise "L7  Section"
// (the lecture id of the project config).
function Crumb() {
  const active = useStore(ui, (s) => s.active);
  const view = useStore(ui, (s) => s.view);
  const ref = useRef<HTMLSpanElement>(null);
  const ch = view === 'notes' ? CHAPTER_BY_ID[active] : undefined;
  const isSection = !!ch && ch.id !== active;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !isSection) return;
    const fit = () => {
      el.classList.remove('is-tight');
      if (el.scrollWidth > el.clientWidth + 1) el.classList.add('is-tight');
    };
    fit();
    // the notice beside the crumb takes its width from the crumb: fit again
    // when the crumb's own box changes, not only on a window resize. From the
    // observer the fit waits for the next frame: fit() changes the crumb's own
    // width (is-tight drops the chapter), and changing an observed box inside
    // its own callback is the browser error "ResizeObserver loop completed
    // with undelivered notifications" (themes QA2: the crumb coming back
    // after a message in the status slot, tight again)
    let raf = 0;
    const fitLater = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fitLater) : null;
    ro?.observe(el);
    window.addEventListener('resize', fit);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [active, view, isSection]);

  if (view === 'practice') return <span className="crumb">Practice</span>;
  if (view === 'revise') return <span className="crumb">Revise</span>;
  if (!ch) return null;
  return (
    <span className="crumb" ref={ref} title={isSection ? `${ch.title} > ${TITLE_BY_ID[active]}`.replace(/\$/g, '') : undefined}>
      <span className="crumb-lec">{ch.lecture}</span>
      {isSection && (
        <span className="crumb-ch">
          <Inl nodes={ch.inl} />
          <span className="crumb-sep" aria-hidden="true">
            &rsaquo;
          </span>
        </span>
      )}
      <span className="crumb-sec">
        <Inl nodes={INL_BY_ID[active] || []} />
      </span>
    </span>
  );
}

/* --------------------------------------------- the status slot (OV1) */

// Status messages (ui.toast, set by toast() in lib/store.ts) take the crumb's
// place in the top bar for their duration, so nothing floats over the notes.
// The visible line is aria-hidden; a separate polite live region, always in
// the page, announces the same text.
function TopMessage() {
  const msg = useStore(ui, (s) => s.toast);
  return (
    <>
      <span className="topmsg" title={msg || undefined} aria-hidden="true" key={msg}>
        {msg}
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {msg}
      </span>
    </>
  );
}

/* ------------------------------------------- UX round 1: parts and help */

// The parts of a split course beside the brand (config.course): "Part 1",
// "Part 2", the current one marked and not a link. Same link rule as the
// continue button at the end of the notes (partHref).
// Compact (UX round 3), so the section title beside it keeps its room:
// "Part 1 2", the shared word once and each part as its number. A label
// that does not end in a number is shown whole.
const PART_SPLIT = COURSE ? COURSE.parts.map((p) => /^(.*?)\s*(\d+)$/.exec(p.label)) : [];
const PART_WORD = PART_SPLIT.every((m, i) => m && m[1] === PART_SPLIT[0]?.[1]) ? PART_SPLIT[0]?.[1] || '' : '';

function PartSwitch() {
  if (!COURSE) return null;
  const short = (i: number) => (PART_WORD ? PART_SPLIT[i]![2] : COURSE!.parts[i].label);
  return (
    <nav className="part-switch" aria-label={`${COURSE.name}: course parts`}>
      {PART_WORD && (
        <span className="part-switch-word" aria-hidden="true">
          {PART_WORD}
        </span>
      )}
      {COURSE.parts.map((p, i) =>
        i === COURSE.index ? (
          <span
            key={i}
            className="part-switch-item is-current"
            aria-current="page"
            aria-label={`${p.label}: ${p.title}, this page`}
            title={`${p.label}: ${p.title} (this page)`}
          >
            {short(i)}
          </span>
        ) : (
          <a key={i} className="part-switch-item" href={partHref(p)} aria-label={`${p.label}: ${p.title}`} title={`Open ${p.label}: ${p.title}`}>
            {short(i)}
          </a>
        ),
      )}
    </nav>
  );
}

export function TopBar({ progressRef }: { progressRef: React.RefObject<HTMLDivElement | null> }) {
  const view = useStore(ui, (s) => s.view);
  const drawer = useStore(ui, (s) => s.drawer);
  const focus = useStore(settings, (s) => s.focus);
  const slides = useSlidesShown(); // off while the slide is folded in Practice or Revise (UX round 1)
  const hasMsg = useStore(ui, (s) => !!s.toast);
  return (
    <header className={'topbar' + (hasMsg ? ' has-msg' : '')}>
      <button
        type="button"
        className="icon-btn menu-btn"
        aria-label="Table of contents"
        aria-expanded={drawer}
        aria-controls="sidebar"
        onClick={() => ui.set({ drawer: !drawer })}
      >
        <IconMenu />
      </button>
      <a
        className="brand"
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          setView('notes', false);
          cancelLanding('user'); // a jump still holding its place lets go
          window.scrollTo(0, 0);
        }}
      >
        {BRAND}
      </a>
      <PartSwitch />
      <Crumb />
      <TopMessage />
      <TopNotice />
      <QueueChip />
      <div className="topbar-space" />
      <div className="seg view-seg" role="group" aria-label="View">
        <button type="button" aria-pressed={view === 'notes'} onClick={() => setView('notes')}>
          Notes
        </button>
        <button type="button" aria-pressed={view === 'practice'} onClick={() => setView('practice')}>
          Practice
        </button>
        <button type="button" aria-pressed={view === 'revise'} onClick={() => setView('revise')}>
          Revise
        </button>
      </div>
      <button type="button" className="search-btn" aria-label="Search the notes" onClick={() => ui.set({ search: true })}>
        <IconSearch size={16} />
        <span className="search-btn-text">Search</span>
        <kbd>{MOD_CMD} K</kbd>
      </button>
      <button
        type="button"
        className="focus-btn"
        aria-pressed={focus}
        title={focus ? `Show the contents (${altKey('F')})` : `Hide the contents (${altKey('F')})`}
        onClick={() => toggleFocus('button')}
      >
        <IconFocus />
        <span className="focus-btn-text">Focus</span>
      </button>
      {HAS_SLIDES && (
        <button
          type="button"
          className="slides-btn"
          aria-pressed={slides}
          title={`${slides ? 'Hide the slides' : 'Show the slides'} (${altKey('L')})`}
          onClick={() => toggleSlides()}
        >
          <IconSlides />
          <span className="slides-btn-text">Slides</span>
        </button>
      )}
      <OptionsPanel />
      <div className="progress" aria-hidden="true">
        <div className="progress-fill" ref={progressRef} />
      </div>
    </header>
  );
}

/* ----------------------------------------------------------------- sidebar */

// Keeping the active row in view is the Sidebar's job (one effect for the
// whole list), not each link's.
function TocLink({ id, level, children }: { id: string; level: 1 | 2; children: React.ReactNode }) {
  const active = useStore(ui, (s) => s.active === id && s.view === 'notes');
  return (
    <a
      href={`#${id}`}
      className={`toc-link toc-l${level}` + (active ? ' is-active' : '')}
      aria-current={active ? 'location' : undefined}
      onClick={(e) => {
        e.preventDefault();
        markJump();
        goTo(id);
      }}
    >
      <span className="toc-text">{children}</span>
    </a>
  );
}

// "In this section" (UX round 1): the ### sub headings of each section that
// has at least two, listed under the section's row while it is the active
// one; the sub heading being read is marked (scrollspy.ts subSpy).
// The list, with a closing "Worked questions" landmark (UX round 3), comes
// from lib/landmarks.ts, which the scrollspy reads too.

function SubLink({ id, inl }: { id: string; inl: Inline[] }) {
  const on = useStore(subSpy, (s) => s.id === id);
  return (
    <a
      href={`#${id}`}
      className={'toc-link toc-l3' + (on ? ' is-sub-active' : '')}
      aria-current={on ? 'location' : undefined}
      onClick={(e) => {
        e.preventDefault();
        markJump();
        goTo(id);
      }}
    >
      <span className="toc-text">
        <Inl nodes={inl} />
      </span>
    </a>
  );
}

function InThisSection({ sec }: { sec: Section }) {
  const show = useStore(ui, (s) => s.view === 'notes' && s.active === sec.id);
  const subs = LANDMARKS_BY_SEC[sec.id];
  if (!show || !subs) return null;
  return (
    <div className="toc-sub" role="group" aria-label="In this section">
      <p className="toc-sub-label" aria-hidden="true">
        In this section
      </p>
      <ul className="toc-sub-list">
        {subs.map((h) => (
          <li key={h.id}>
            <SubLink id={h.id} inl={h.inl} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function LectureGroup({ id, label, title }: { id: string; label: string; title: string }) {
  // Open by default only while it holds the place being read (UX round 1, so
  // the reader sees where they are and the other groups read as a short
  // lecture index); the reader's own choice (opened, collapsed) wins.
  const choice = useStore(settings, (s) => (s.collapsed[id] ? 'closed' : s.opened?.[id] ? 'open' : ''));
  const reading = useStore(ui, (s) => CHAPTER_BY_ID[s.active]?.lecture === id);
  const collapsed = choice === 'closed' || (choice === '' && !reading);
  const active = useStore(ui, (s) => (s.view === 'notes' ? s.active : ''));
  const chapters = DOC.chapters.filter((c) => c.lecture === id);
  if (!chapters.length) return null;
  const secs = chapters.flatMap((c) => c.sections);
  // CR2: an open group whose only chapter carries the group's own title
  // prints the title once, on the chapter row
  const titleOnce = !collapsed && chapters.length === 1 && chapters[0].title.trim() === title.trim();
  // the reader's place stays visible under a collapsed lecture
  const activeChapter = collapsed ? chapters.find((c) => c.id === active) : undefined;
  const activeSection = collapsed && !activeChapter ? secs.find((s) => s.id === active) : undefined;
  const toggle = () =>
    settings.set((s) => {
      const c = { ...s.collapsed };
      const o = { ...(s.opened || {}) };
      delete c[id];
      delete o[id];
      // store only what differs from the default (open while being read)
      if (!collapsed && reading) c[id] = true;
      if (collapsed && !reading) o[id] = true;
      return { collapsed: c, opened: o };
    });
  // The name takes the reader back to where they left this lecture; inside
  // the lecture being read there is nothing to go back to, so it folds the
  // list as the caret does.
  const here = !!active && CHAPTER_BY_ID[active]?.lecture === id;
  const left = here ? null : lecturePos(id);
  const goTitle = here
    ? `${collapsed ? 'Expand' : 'Collapse'} ${label}`
    : left
      ? `Back to where you stopped in ${label}: ${(TITLE_BY_ID[left.id] || '').replace(/\$/g, '')}`
      : `Go to the start of ${label}`;
  const go = () => {
    if (here) {
      toggle();
      return;
    }
    markJump();
    resumeLecture(id, chapters[0].id);
  };
  return (
    <div className="toc-group">
      <div className="toc-group-head">
        <button
          type="button"
          className="toc-group-btn"
          aria-expanded={!collapsed}
          aria-controls={`toc-${id}`}
          aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${label}`}
          onClick={toggle}
        >
          <span className={'toc-caret' + (collapsed ? '' : ' is-open')}>
            <IconChevron size={14} />
          </span>
        </button>
        <button type="button" className="toc-group-go" title={goTitle} onClick={go}>
          <span className="toc-group-text">
            <span className="toc-group-label">{label}</span>
            {!titleOnce && <span className="toc-group-title">{title}</span>}
          </span>
        </button>
      </div>
      {activeChapter && (
        <div className="toc-here" key={`here-${activeChapter.id}`}>
          <TocLink id={activeChapter.id} level={1}>
            <Inl nodes={activeChapter.inl} />
          </TocLink>
        </div>
      )}
      {activeSection && (
        <ul className="toc-list toc-here" key={`here-${activeSection.id}`}>
          <li>
            <TocLink id={activeSection.id} level={2}>
              <Inl nodes={activeSection.inl} />
            </TocLink>
          </li>
        </ul>
      )}
      <div id={`toc-${id}`} hidden={collapsed}>
        {chapters.map((ch) => (
          <div key={ch.id} className="toc-chapter">
            <TocLink id={ch.id} level={1}>
              <Inl nodes={ch.inl} />
            </TocLink>
            <ul className="toc-list">
              {ch.sections.map((s) => (
                <li key={s.id}>
                  <TocLink id={s.id} level={2}>
                    <Inl nodes={s.inl} />
                  </TocLink>
                  <InThisSection sec={s} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

// Always one line, so grading the first question does not move the rows below.
function PracticeScore() {
  useStore(study, (s) => s.grades); // re-render when a grade changes
  const c = gradeCounts();
  // CR5: only the parts that are not zero
  if (!c.got && !c.again) return <span className="toc-score is-empty">Not started</span>;
  const parts = [c.got ? `${c.got} got it` : '', c.again ? `${c.again} to review` : ''].filter(Boolean);
  return <span className="toc-score">{parts.join(', ')}</span>;
}

// The active row is kept inside this band of the list (px from its top and
// bottom edges); outside it, the list scrolls so the row is centred.
const FOLLOW_BAND = 56;
// While the reader is using the list (pointer inside and moved, wheel or keys
// within this many ms), the list is not moved under them.
const FOLLOW_HOLD = 1500;

export function Sidebar() {
  const drawer = useStore(ui, (s) => s.drawer);
  const view = useStore(ui, (s) => s.view);
  const active = useStore(ui, (s) => s.active);
  const collapsed = useStore(settings, (s) => s.collapsed);
  const opened = useStore(settings, (s) => s.opened);
  const subActive = useStore(subSpy, (s) => s.id);
  const focus = useStore(settings, (s) => s.focus);
  // the slides are in the separate window and no pin keeps the side panel
  // open: the "separate window" line stays at the top of the contents
  const outHere = useStore(panel, (s) => s.out && !s.open);
  const navRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const followRef = useRef<() => void>(() => {});
  // CR6: the next follow glides (set when the view changes)
  const smoothRef = useRef(false);
  const lastView = useRef(view);

  // The sidebar follows the reader: two frames after the place, the view, a
  // lecture's collapsed state or the drawer changes, and whenever the list or
  // the window changes size, the highlighted row is brought back inside the
  // band. It measures the row on screen, so it works the same for a row under
  // a collapsed lecture, after a jump, after Back and after a reload.
  useEffect(() => {
    const box = scrollRef.current;
    const nav = navRef.current;
    if (!box || !nav) return;
    let inside = false;
    let usedAt = 0;
    let r1 = 0;
    let r2 = 0;
    let retry: number | undefined;

    const activeRow = (): HTMLElement | null => {
      // the marked "In this section" row first (UX round 1), else the active row
      for (const sel of ['.toc-link.is-sub-active', '.toc-link.is-active']) {
        for (const el of Array.from(box.querySelectorAll<HTMLElement>(sel))) {
          if (el.getClientRects().length) return el; // not inside a collapsed lecture
        }
      }
      return null;
    };
    const follow = () => {
      window.clearTimeout(retry);
      retry = undefined;
      const since = Date.now() - usedAt;
      if (inside && since < FOLLOW_HOLD) {
        retry = window.setTimeout(schedule, FOLLOW_HOLD - since + 40);
        return;
      }
      const glide = smoothRef.current && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      smoothRef.current = false;
      const row = activeRow();
      if (!row || !box.clientHeight) return;
      const r = row.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const band = Math.min(FOLLOW_BAND, Math.max(0, (b.height - r.height) / 2));
      if (r.top >= b.top + band && r.bottom <= b.bottom - band) return;
      const want = box.scrollTop + (r.top - b.top) - (b.height - r.height) / 2;
      const top = Math.max(0, Math.min(want, box.scrollHeight - box.clientHeight));
      if (glide) box.scrollTo({ top, behavior: 'smooth' });
      else box.scrollTop = top;
    };
    const schedule = () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      r1 = requestAnimationFrame(() => {
        r2 = requestAnimationFrame(follow);
      });
    };
    followRef.current = schedule;

    const onEnter = () => {
      inside = true;
    };
    const onLeave = () => {
      inside = false;
    };
    const onUse = () => {
      usedAt = Date.now();
    };
    // the Contents header shows its soft edge once rows scroll under it (the
    // class sits on the header, whose className React never rewrites)
    const head = nav.querySelector('.sidebar-head');
    const onScroll = () => head?.classList.toggle('is-scrolled', box.scrollTop > 1);

    nav.addEventListener('pointerenter', onEnter);
    nav.addEventListener('pointerleave', onLeave);
    nav.addEventListener('pointermove', onUse, { passive: true });
    nav.addEventListener('wheel', onUse, { passive: true });
    nav.addEventListener('keydown', onUse);
    box.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(schedule);
      ro.observe(box);
      // the list's inner height: the lecture groups and the extras below them
      for (const child of Array.from(box.children)) ro.observe(child);
    }
    schedule();
    onScroll();
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      window.clearTimeout(retry);
      followRef.current = () => {};
      nav.removeEventListener('pointerenter', onEnter);
      nav.removeEventListener('pointerleave', onLeave);
      nav.removeEventListener('pointermove', onUse);
      nav.removeEventListener('wheel', onUse);
      nav.removeEventListener('keydown', onUse);
      box.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
      ro?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (lastView.current !== view) smoothRef.current = true;
    lastView.current = view;
    followRef.current();
  }, [active, subActive, view, collapsed, opened, drawer, focus]);

  // After a click on a contents link the list scrolls under a still pointer,
  // which would leave a grey hover row behind. Hover stays off until the
  // pointer really moves.
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    let x = 0;
    let y = 0;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.('.toc-link')) return;
      x = e.clientX;
      y = e.clientY;
      box.classList.add('no-hover');
    };
    const onMove = (e: PointerEvent) => {
      if (!box.classList.contains('no-hover')) return;
      if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 3) box.classList.remove('no-hover');
    };
    box.addEventListener('click', onClick);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      box.removeEventListener('click', onClick);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <>
      <div className={'scrim' + (drawer ? ' is-open' : '')} onClick={() => ui.set({ drawer: false })} aria-hidden="true" />
      <nav id="sidebar" ref={navRef} className={'sidebar' + (drawer ? ' is-open' : '')} aria-label="Table of contents">
        {outHere && <OutLine />}
        <div className="sidebar-head">
          <span className="sidebar-title">Contents</span>
          <button type="button" className="icon-btn drawer-close" aria-label="Close table of contents" onClick={() => ui.set({ drawer: false })}>
            <IconClose />
          </button>
        </div>
        <div className="toc-scroll" ref={scrollRef}>
          {LECTURES.map((l) => (
            <LectureGroup key={l.id} id={l.id} label={l.label} title={l.title} />
          ))}
          <div className="toc-extra">
            <a
              href="#practice"
              className={'toc-link toc-l1' + (view === 'practice' ? ' is-active' : '')}
              aria-current={view === 'practice' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setView('practice', false);
                window.scrollTo(0, 0);
              }}
            >
              <span className="toc-text">
                Practice
                <PracticeScore />
              </span>
              <span className="toc-num">{DOC.questions.length}</span>
            </a>
            <a
              href="#revise"
              className={'toc-link toc-l1' + (view === 'revise' ? ' is-active' : '')}
              aria-current={view === 'revise' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setView('revise', false);
                window.scrollTo(0, 0);
              }}
            >
              <span className="toc-text">Revise</span>
            </a>
            {WIDGETS_SHOWN.length > 0 && (
              <>
                <button
                  type="button"
                  className="toc-extra-toggle"
                  aria-expanded={!collapsed.playground}
                  aria-controls="toc-playground"
                  onClick={() =>
                    settings.set((s) => {
                      const c = { ...s.collapsed };
                      if (c.playground) delete c.playground;
                      else c.playground = true;
                      return { collapsed: c };
                    })
                  }
                >
                  <span className={'toc-caret' + (collapsed.playground ? '' : ' is-open')}>
                    <IconChevron size={14} />
                  </span>
                  <span className="toc-extra-toggle-text">Playground</span>
                  <span className="toc-num">{WIDGETS_SHOWN.length}</span>
                </button>
                <ul className="toc-list" id="toc-playground" hidden={!!collapsed.playground}>
                  {WIDGETS_SHOWN.map((w) => (
                    <li key={w.id}>
                      <a
                        href={`#${widgetDomId(w)}`}
                        className="toc-link toc-l2"
                        onClick={(e) => {
                          e.preventDefault();
                          markJump();
                          goTo(widgetDomId(w));
                        }}
                      >
                        <span className="toc-text">{w.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
