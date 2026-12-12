import { memo, startTransition, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { BACK_TO, CONTINUE_TO, COURSE, DOC, LECTURES, partHref } from './lib/content';
import type { Chapter } from './lib/content';
import { resolveTheme, settings, ui, useStore, themeTone } from './lib/store';
import { Blocks, Heading, Inl } from './components/Render';
import { Sidebar, TopBar } from './components/Chrome';
import { SidePanel } from './components/SidePanel';
import { SearchDialog } from './components/Search';
import { HelpDialog } from './components/Help';
import { FigurePeek } from './components/FigurePeek';
import { SlidePeek } from './components/SlidePeek';
import { Practice } from './components/Practice';
import { Revise } from './components/Revise';
import { DocHead } from './components/DocHead';
import { LinkLayer } from './components/LinkLayer';
import { AskAI } from './components/AskAI';
import { WIDGETS_AT, WIDGETS_UNPLACED, WidgetPanels } from './components/Widgets';
import { IconUp } from './components/Icons';
import { startMathFit } from './lib/mathFit';
import { installAnchorGuard, useTextSizeAnchor } from './lib/anchor';
import { useScrollSpy } from './lib/scrollspy';
import { useShortcuts } from './lib/shortcuts';
import { useSlideSync } from './lib/slideSync';
import { useSectionPins } from './lib/sectionPins';
import { panel, usePanelLayout } from './lib/panel';
import { chapterHeadEm, observeUnits, sectionEm } from './lib/units';
import { cancelLanding } from './lib/jump';
// after the package stylesheets that main.tsx imports (App is imported last)
import './styles/slides.css';
import './styles/panel.css';
import './styles/pins.css';
import './styles/perf.css';
import './styles/ask.css';

/* ----------------------------------------------------------------- article */

// Each chapter head and each section is a rendering unit (lib/units.ts): the
// class "cv" and its placeholder height, used until the unit is first drawn.
const cis = (em: number) => ({ '--cis': `${em}em` }) as CSSProperties;

function ChapterView({ ch, opener }: { ch: Chapter; opener: boolean }) {
  const lec = LECTURES.find((l) => l.id === ch.lecture)!;
  // RC2: when the chapter carries the lecture's own title, the label stays
  // as a kicker over the h2 and the title is not printed twice
  const sameTitle = lec.title.trim() === ch.title.trim();
  return (
    <>
      {opener && (
        <div className={'lecture-open flow' + (sameTitle ? ' is-kicker' : '')} id={`lecture-${lec.id}`}>
          <p className="lecture-open-label">{lec.label}</p>
          {!sameTitle && <p className="lecture-open-title">{lec.title}</p>}
        </div>
      )}
      <section className="chapter" aria-labelledby={ch.id}>
        <div className="flow chapter-head cv" style={cis(chapterHeadEm(ch, WIDGETS_AT[ch.id]?.length || 0))}>
          <Heading as="h2" id={ch.id} title={ch.title} className="chapter-title">
            <Inl nodes={ch.inl} />
          </Heading>
          <Blocks blocks={ch.intro} />
          <WidgetPanels at={ch.id} />
        </div>
        {ch.sections.map((s) => (
          <section key={s.id} className="sec flow cv" aria-labelledby={s.id} style={cis(sectionEm(s.blocks, WIDGETS_AT[s.id]?.length || 0))}>
            <Heading as="h3" id={s.id} title={s.title} className="sec-title">
              <Inl nodes={s.inl} />
            </Heading>
            <Blocks blocks={s.blocks} />
            <WidgetPanels at={s.id} />
          </section>
        ))}
      </section>
    </>
  );
}

const Article = memo(function Article() {
  const empty = DOC.chapters.length === 0;
  return (
    <>
      <DocHead />
      {empty && (
        <p className="flow empty-note">No content parts were found when this page was built. Add web-content/part1.md and rebuild.</p>
      )}
      {DOC.chapters.map((ch, i) => (
        <ChapterView key={ch.id} ch={ch} opener={i === 0 || DOC.chapters[i - 1].lecture !== ch.lecture} />
      ))}
      {WIDGETS_UNPLACED.length > 0 && (
        <section className="chapter" aria-labelledby="playground">
          <div className="flow chapter-head cv" style={cis(Math.round(6 + WIDGETS_UNPLACED.length * 39))}>
            <Heading as="h2" id="playground" title="Playground" className="chapter-title">
              Playground
            </Heading>
            <p>Interactive simulators to experiment with the algorithms from these notes.</p>
            <WidgetPanels list={WIDGETS_UNPLACED} />
          </div>
        </section>
      )}
      {!empty && (
        <footer className={'doc-foot flow' + (CONTINUE_TO ? ' has-next' : '')}>
          {/* PT1: a handoff, not three competing exits */}
          {CONTINUE_TO ? (
            <>
              <p className="doc-foot-end">End of {COURSE ? COURSE.parts[COURSE.index].label : 'this part'}.</p>
              <ContinueLink to={CONTINUE_TO} />
              <p className="doc-foot-study">
                Before you go on: Revise has this part's recaps and formulas, Practice has its {DOC.questions.length} questions.
              </p>
            </>
          ) : (
            <p className="doc-foot-end">End of the notes. Revise has the recaps and formulas, Practice has every question.</p>
          )}
          {BACK_TO && <ContinueLink to={BACK_TO} back />}
        </footer>
      )}
    </>
  );
});

// The next (or, with `back`, the previous) page of a split course: on the
// site it is a sibling folder, and a saved or published copy sits in the same
// folder under its own file name (partHref).
function ContinueLink({ to, back = false }: { to: NonNullable<typeof CONTINUE_TO>; back?: boolean }) {
  return (
    <p className={'doc-next' + (back ? ' is-back' : '')}>
      <a className="doc-next-link" href={partHref(to)}>
        <span className="doc-next-label">{to.label}</span>
        {to.title && <span className="doc-next-title">{to.title}</span>}
      </a>
    </p>
  );
}

/* --------------------------------------------------------------------- app */
// Status messages show in the top bar's status slot (Chrome.tsx TopMessage, OV1).

export default function App() {
  const view = useStore(ui, (s) => s.view);
  const focus = useStore(settings, (s) => s.focus);
  const theme = useStore(settings, (s) => s.theme);
  const fs = useStore(settings, (s) => s.fs);
  // the side panel on the right (lib/panel.ts): open while the slide card or
  // at least one pinned diagram (a reader's pin or the section pin) is in it; is-folded while the contents are
  // not a permanent rail (Focus, or the automatic fold below three columns)
  const hasSide = useStore(panel, (s) => s.open);
  const panelSlides = useStore(panel, (s) => s.slide);
  const hasPins = useStore(panel, (s) => s.pinsIn);
  const folded = useStore(panel, (s) => s.folded);
  const [practiceSeen, setPracticeSeen] = useState(false);
  const [reviseSeen, setReviseSeen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (view === 'practice') setPracticeSeen(true);
    if (view === 'revise') setReviseSeen(true);
  }, [view]);

  // The Practice and Revise views are built ahead, one after the other, in
  // idle time after load and as transitions (React renders them in small
  // slices, no long task). They stay parked (styles/perf.css) until opened,
  // so the first switch only has to draw them.
  useEffect(() => {
    const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void, o?: { timeout: number }) => number);
    const cic = (window as any).cancelIdleCallback as undefined | ((h: number) => void);
    let h = 0;
    let t = 0;
    const idle = (fn: () => void, after: number) => {
      t = window.setTimeout(() => {
        if (ric) h = ric(fn, { timeout: 4000 });
        else fn();
      }, after);
    };
    idle(() => {
      startTransition(() => setPracticeSeen(true));
      idle(() => startTransition(() => setReviseSeen(true)), 800);
    }, 1500);
    return () => {
      window.clearTimeout(t);
      if (h && cic) cic(h);
    };
  }, []);

  // the notes units (lib/units.ts): which ones are near the viewport
  useEffect(() => observeUnits(document.querySelector('.article') || document), []);

  // theme: html[data-theme] is the kind (resolving "system" and following OS
  // changes), html[data-tone] the theme over its base (lib/themes.ts)
  useEffect(() => {
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const apply = () => {
      const root = document.documentElement;
      root.setAttribute('data-theme', resolveTheme(theme));
      const tone = themeTone(theme);
      if (tone) root.setAttribute('data-tone', tone);
      else root.removeAttribute('data-tone');
    };
    apply();
    if (theme !== 'system' || !mq) return;
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [theme]);

  // text size on the page; the anchor guard keeps the reader's place when the
  // text size, focus mode or the Solutions switch changes, and on resize
  useTextSizeAnchor(fs);
  useEffect(() => installAnchorGuard(), []);

  // shrink display equations that are wider than their box (down to a floor)
  useEffect(() => startMathFit(document.body), []);

  // scrollspy, reading progress, back-to-top visibility, scroll memory
  useScrollSpy(progressRef, topRef);

  // keyboard shortcuts
  useShortcuts();

  // the slide that follows the reader (after the scrollspy, so the restored
  // place is already on screen when it first looks)
  useSlideSync();

  // the figure the writer pinned beside a passage (lib/sectionPins.ts; no
  // tracker on a page without {pin:} markers)
  useSectionPins();

  // the side panel's layout, dividers and saved sizes
  usePanelLayout();

  return (
    <div
      className={
        'app' +
        (focus ? ' is-focus' : '') +
        (folded ? ' is-folded' : '') +
        (hasSide ? ' has-side' : '') +
        (panelSlides ? ' has-slides' : '') +
        (hasPins ? ' has-pins' : '')
      }
    >
      <a className="skip-link" href="#main">
        Skip to the notes
      </a>
      <TopBar progressRef={progressRef} />
      <Sidebar />
      <main id="main" className="main" tabIndex={-1}>
        {/* A view that is not shown stays in the page, parked (styles/perf.css):
            hidden, but its layout is kept, so coming back costs no rebuild. */}
        <article className="article view-pane" hidden={view !== 'notes'}>
          <Article />
        </article>
        {practiceSeen && (
          <div className="view-pane" hidden={view !== 'practice'}>
            <Practice />
          </div>
        )}
        {reviseSeen && (
          <div className="view-pane" hidden={view !== 'revise'}>
            <Revise />
          </div>
        )}
      </main>
      <SidePanel />
      <button
        type="button"
        ref={topRef}
        className="to-top"
        aria-label="Back to the top"
        title="Back to the top (g)"
        onClick={() => {
          cancelLanding('user'); // a jump still holding its place lets go
          window.scrollTo(0, 0);
        }}
      >
        <IconUp />
      </button>
      <LinkLayer />
      <AskAI />
      <SearchDialog />
      <HelpDialog />
      <FigurePeek />
      <SlidePeek />
    </div>
  );
}
