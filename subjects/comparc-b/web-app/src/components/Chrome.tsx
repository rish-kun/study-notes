import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BRAND, CHAPTER_BY_ID, DOC, LECTURES, TITLE_BY_ID } from '../lib/content';
import type { Inline } from '../lib/parser';
import { resolveTheme, settings, toggleFocus, toggleRevealAll, toggleTheme, ui, useStore } from '../lib/store';
import type { ThemeChoice } from '../lib/store';
import { goTo, setView } from '../lib/nav';
import { lecturePos, resumeLecture } from '../lib/scrollspy';
import { gradeCounts, study } from '../lib/study';
import { figPrefs, setFigDark } from '../lib/figPrefs';
import type { FigDark } from '../lib/figPrefs';
import { MOD_CMD } from '../lib/shortcuts';
import { altKey, keyHint } from '../lib/keys';
import { HAS_SLIDES, markJump, toggleSlides } from '../lib/slideSync';
import { Inl } from './Render';
import { TopNotice } from './LinkLayer';
import { WIDGETS_SHOWN, widgetDomId } from './Widgets';
import { OutLine } from './SlideRail';
import { panel } from '../lib/panel';
import { cancelLanding } from '../lib/jump';
import { IconChevron, IconClose, IconFocus, IconMenu, IconMoon, IconSearch, IconSlides, IconSun } from './Icons';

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

// The theme on screen, following the operating system while the choice is "system".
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

function OptionsPanel() {
  const open = useStore(ui, (s) => s.options);
  const theme = useStore(settings, (s) => s.theme);
  const fs = useStore(settings, (s) => s.fs);
  const revealAll = useStore(settings, (s) => s.revealAll);
  const focus = useStore(settings, (s) => s.focus);
  const slides = useStore(settings, (s) => s.slides);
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

  const themes: [ThemeChoice, string][] = [
    ['system', 'System'],
    ['light', 'Light'],
    ['dark', 'Dark'],
  ];
  // how diagrams look in the dark theme (lib/figPrefs.ts)
  const figStyles: [FigDark, string, string][] = [
    ['invert', 'Dark', 'Diagrams drawn in the dark theme colours'],
    ['paper', 'Paper', 'Diagrams on dimmed paper'],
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
          <div className="opt-row">
            <span className="opt-label" id="opt-theme">
              Theme
            </span>
            <div className="seg" role="group" aria-labelledby="opt-theme">
              {themes.map(([v, label]) => (
                <button key={v} type="button" aria-pressed={theme === v} onClick={() => settings.set({ theme: v })}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          {shown === 'dark' && (
            <div className="opt-row">
              <span className="opt-label" id="opt-figs">
                Diagrams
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
          <div className="opt-row">
            <Switch checked={revealAll} onChange={toggleRevealAll} label="Reveal all solutions" />
          </div>
          <div className="opt-row">
            <Switch checked={focus} onChange={() => toggleFocus('button')} label="Focus mode" />
          </div>
          {HAS_SLIDES && (
            <div className="opt-row">
              <Switch checked={slides} onChange={() => toggleSlides()} label="Slides" />
            </div>
          )}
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
    // when the crumb's own box changes, not only on a window resize
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    window.addEventListener('resize', fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [active, view, isSection]);

  if (view === 'practice') return <span className="crumb">Practice</span>;
  if (view === 'revise') return <span className="crumb">Revision</span>;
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

export function TopBar({ progressRef }: { progressRef: React.RefObject<HTMLDivElement | null> }) {
  const view = useStore(ui, (s) => s.view);
  const drawer = useStore(ui, (s) => s.drawer);
  const theme = useStore(settings, (s) => s.theme);
  const revealAll = useStore(settings, (s) => s.revealAll);
  const focus = useStore(settings, (s) => s.focus);
  const slides = useStore(settings, (s) => s.slides);
  const shown = useResolvedTheme(theme);
  const other = shown === 'dark' ? 'light' : 'dark';
  return (
    <header className="topbar">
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
      <Crumb />
      <TopNotice />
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
      <div className="topbar-solutions">
        <Switch checked={revealAll} onChange={toggleRevealAll} label="Solutions" />
      </div>
      <button
        type="button"
        className="focus-btn"
        aria-pressed={focus}
        title={focus ? `Leave focus mode (${keyHint('f')})` : `Focus mode: hide the contents and centre the notes (${keyHint('f')})`}
        onClick={() => toggleFocus('button')}
      >
        <IconFocus />
        <span className="focus-btn-text">Focus</span>
        <kbd className="focus-btn-kbd" aria-hidden="true">
          {altKey('F')}
        </kbd>
      </button>
      {HAS_SLIDES && (
        <button
          type="button"
          className="slides-btn"
          aria-pressed={slides}
          title={`${slides ? 'Hide the lecture slides' : 'Show the lecture slide beside the notes'} (${keyHint('l')})`}
          onClick={() => toggleSlides()}
        >
          <IconSlides />
          <span className="slides-btn-text">Slides</span>
        </button>
      )}
      <button
        type="button"
        className="icon-btn theme-btn"
        aria-label={`Theme: ${shown}. Switch to ${other}`}
        title={`Switch to ${other} theme (t)`}
        onClick={toggleTheme}
      >
        {shown === 'dark' ? <IconMoon /> : <IconSun />}
      </button>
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

function LectureGroup({ id, label, title }: { id: string; label: string; title: string }) {
  const collapsed = useStore(settings, (s) => !!s.collapsed[id]);
  const active = useStore(ui, (s) => (s.view === 'notes' ? s.active : ''));
  const chapters = DOC.chapters.filter((c) => c.lecture === id);
  if (!chapters.length) return null;
  const secs = chapters.flatMap((c) => c.sections);
  // the reader's place stays visible under a collapsed lecture
  const activeChapter = collapsed ? chapters.find((c) => c.id === active) : undefined;
  const activeSection = collapsed && !activeChapter ? secs.find((s) => s.id === active) : undefined;
  const toggle = () =>
    settings.set((s) => {
      const c = { ...s.collapsed };
      if (c[id]) delete c[id];
      else c[id] = true;
      return { collapsed: c };
    });
  // The name takes the reader back to where they left this lecture; inside
  // the lecture being read there is nothing to go back to, so it folds the
  // list as the caret does.
  const here = !!active && CHAPTER_BY_ID[active]?.lecture === id;
  const left = here ? null : lecturePos(id);
  const goTitle = here
    ? `${collapsed ? 'Expand' : 'Collapse'} ${label}`
    : left
      ? `Continue ${label} where you left it: ${(TITLE_BY_ID[left.id] || '').replace(/\$/g, '')}`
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
            <span className="toc-group-title">{title}</span>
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
  if (!c.got && !c.again) return <span className="toc-score is-empty">No questions graded yet</span>;
  return (
    <span className="toc-score">
      {c.got} got it, {c.again} to review
    </span>
  );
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
  const focus = useStore(settings, (s) => s.focus);
  // the slides are in the separate window and no pin keeps the side panel
  // open: the "separate window" line stays at the top of the contents
  const outHere = useStore(panel, (s) => s.out && !s.open);
  const navRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const followRef = useRef<() => void>(() => {});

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
      for (const el of Array.from(box.querySelectorAll<HTMLElement>('.toc-link.is-active'))) {
        if (el.getClientRects().length) return el; // not inside a collapsed lecture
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
      const row = activeRow();
      if (!row || !box.clientHeight) return;
      const r = row.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const band = Math.min(FOLLOW_BAND, Math.max(0, (b.height - r.height) / 2));
      if (r.top >= b.top + band && r.bottom <= b.bottom - band) return;
      const want = box.scrollTop + (r.top - b.top) - (b.height - r.height) / 2;
      box.scrollTop = Math.max(0, Math.min(want, box.scrollHeight - box.clientHeight));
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
    followRef.current();
  }, [active, view, collapsed, drawer, focus]);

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
