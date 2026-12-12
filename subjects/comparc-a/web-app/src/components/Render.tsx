import katex from 'katex';
import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { plainInline, texToPlain } from '../lib/parser';
import type { Block, Cell, Inline } from '../lib/parser';
import { copyLink } from '../lib/nav';
import { ANCHORS, TRACE_FAULT_LABEL, TRACE_HIT_LABEL, resolveHref, warnOnce } from '../lib/content';
import type { AnchorInfo } from '../lib/content';
import { glossed } from '../lib/glossary';
import type { GlossInline } from '../lib/glossary';
import { rowEchoes } from '../lib/recapEcho';
import { IconLink } from './Icons';
import { Figure } from './Figure';
import { QA } from './QA';
import { WIDGETS_SHOWN, WidgetSlot } from './Widgets';

/* -------------------------------------------------------------------- math */

const mathCache = new Map<string, string>();

function renderMath(tex: string, display: boolean): string {
  const key = (display ? 'D' : 'I') + tex;
  let html = mathCache.get(key);
  if (html === undefined) {
    try {
      html = katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false });
    } catch {
      html = `<code>${tex.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c] as string)}</code>`;
    }
    mathCache.set(key, html);
  }
  return html;
}

/* ------------------------------------------------------------------- links
   DOM contract (PLAN.md 2.4), consumed by the link layer through event
   delegation on document:
     <a class="xref" href="#<domId>" data-xref="<href body>" data-kind="...">
     <a class="xref xref-try" ...>          #try: links
     <a class="xref xref-slide" href="#<first place, or slide:KEY>"
        data-xref="slide:L7-17" data-kind="slide" data-slide="L7-17">
                                            #slide: links (the slide UI opens
                                            the large view; href is the first
                                            place in the notes as a fallback)
     <span class="xref-missing">            unresolved target (warned once)  */

type XrefKind = 'section' | 'sub' | 'block' | 'figure' | 'question' | 'try' | 'slide';

const KIND_ATTR: Record<AnchorInfo['kind'], XrefKind> = {
  chapter: 'section',
  section: 'section',
  sub: 'sub',
  block: 'block',
  figure: 'figure',
  question: 'question',
  widget: 'block',
  slide: 'slide',
};

// The DOM id, kind and href body of an internal target, or null when it does
// not resolve (unknown id, or a simulator that is not in the page).
export function xrefTarget(body: string): { domId: string; kind: XrefKind; body: string } | null {
  const r = resolveHref(body);
  if (!r) return null;
  if (body.startsWith('try:')) {
    const q = body.indexOf('?');
    const widget = (q === -1 ? body.slice(4) : body.slice(4, q)).trim();
    if (!r.slot && !WIDGETS_SHOWN.some((w) => w.id === widget)) return null;
    return { domId: r.domId, kind: 'try', body };
  }
  if (!r.anchor) return null;
  // a slide link carries the normalized key ("slide:l7-017" reads "slide:L7-17")
  if (r.anchor.kind === 'slide' && r.anchor.slide) {
    const b = `slide:${r.anchor.slide}`;
    return { domId: r.domId || b, kind: 'slide', body: b };
  }
  return { domId: r.domId, kind: KIND_ATTR[r.anchor.kind], body };
}

export function Xref({ body, className, children }: { body: string; className?: string; children: ReactNode }) {
  const t = xrefTarget(body);
  if (!t) {
    warnOnce(`unresolved link target "#${body}"`);
    return <span className={'xref-missing' + (className ? ' ' + className : '')}>{children}</span>;
  }
  const cls =
    'xref' + (t.kind === 'try' ? ' xref-try' : t.kind === 'slide' ? ' xref-slide' : '') + (className ? ' ' + className : '');
  return (
    <a
      className={cls}
      href={'#' + t.domId}
      data-xref={t.body}
      data-kind={t.kind}
      data-slide={t.kind === 'slide' ? t.body.slice(6) : undefined}
    >
      {children}
    </a>
  );
}

// {{fig:id}} reads "Figure 8", {{q:id}} reads "Question 13".
function RefLink({ kind, id, className }: { kind: 'fig' | 'q'; id: string; className?: string }) {
  const body = `${kind}:${id}`;
  const a = ANCHORS[body];
  if (!a) {
    warnOnce(`unresolved reference "{{${body}}}"`);
    return <span className={'xref-missing' + (className ? ' ' + className : '')}>{kind === 'fig' ? 'Figure' : 'Question'}</span>;
  }
  return (
    <a
      className={'xref xref-auto' + (className ? ' ' + className : '')}
      href={'#' + a.id}
      data-xref={body}
      data-kind={a.kind === 'figure' ? 'figure' : 'question'}
    >
      {a.label}
    </a>
  );
}

/* ------------------------------------------------------------------- cloze */

// State of the recap card around a cloze: whether answers are hidden, and a
// generation that changes whenever the card hides or shows all answers (a
// single revealed answer is forgotten then).
const RecapCtx = createContext<{ hidden: boolean; gen: number } | null>(null);

// A recap table row whose answers repeat elsewhere in the row (UX round 1,
// finding 8, lib/recapEcho.ts): the row keeps which blanks were revealed one
// at a time, so a repeat (an echo) stays masked until its own blank is.
interface RowState {
  index: Map<Inline[], number>; // a cloze's content to its blank number
  on: (i: number) => boolean; // blank i revealed by itself
  hidden: (i: number) => boolean; // blank i is hidden now
  reveal: (i: number) => void;
}
const RowCtx = createContext<RowState | null>(null);

function Echo({ i, v }: { i: number; v: string }) {
  const row = useContext(RowCtx);
  if (!row || !row.hidden(i)) return <>{v}</>;
  return (
    <span className="cloze-echo">
      <span className="cloze-text" aria-hidden="true">
        {v}
      </span>
      <span className="sr-only">hidden</span>
    </span>
  );
}

function EchoLink({ i, href, c, label }: { i: number; href: string; c: Inline[]; label: string }) {
  const row = useContext(RowCtx);
  const hide = !!row && row.hidden(i);
  return <Xref body={href.slice(1)}>{hide ? label : <Inl nodes={c} />}</Xref>;
}

function Cloze({ c }: { c: Inline[] }) {
  const ctx = useContext(RecapCtx);
  const row = useContext(RowCtx);
  const [revealedAt, setRevealedAt] = useState(-1);
  const ri = row ? row.index.get(c) : undefined;
  const revealed = !!ctx && (ri !== undefined ? row!.on(ri) : revealedAt === ctx.gen);
  const hidden = !!ctx && ctx.hidden && !revealed;
  if (!hidden) {
    return (
      <span className={'cloze' + (revealed ? ' is-revealed' : '')}>
        <span className="cloze-text">
          <Inl nodes={c} />
        </span>
      </span>
    );
  }
  const reveal = () => (ri !== undefined ? row!.reveal(ri) : setRevealedAt(ctx!.gen));
  return (
    <span
      className="cloze is-hidden"
      role="button"
      tabIndex={0}
      aria-label="Hidden answer. Press Enter to show it."
      title="Show this answer"
      onClick={reveal}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          reveal();
        }
      }}
    >
      <span className="cloze-text" aria-hidden="true">
        <Inl nodes={c} />
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ inline */

type Piece = GlossInline | { t: 'nw'; c: GlossInline[] };

// Keeps inline math together with an opening parenthesis right before it and
// with closing punctuation right after it, so "(" and "," never start or end
// a line on their own.
const RE_TRAIL = /^[,.;:)!?]+/;
function withNowrap(nodes: GlossInline[]): Piece[] {
  const out: Piece[] = [];
  let carry: string | null = null; // text left after punctuation moved into a group
  for (let i = 0; i < nodes.length; i++) {
    let n: GlossInline = nodes[i];
    if (carry !== null && n.t === 'text') {
      n = { t: 'text', v: carry };
    }
    carry = null;
    if (n.t !== 'math' || n.d) {
      if (!(n.t === 'text' && n.v === '')) out.push(n);
      continue;
    }
    const group: GlossInline[] = [];
    const prev = out[out.length - 1];
    if (prev && prev.t === 'text' && prev.v.endsWith('(')) {
      const rest = prev.v.slice(0, -1);
      if (rest) out[out.length - 1] = { t: 'text', v: rest };
      else out.pop();
      group.push({ t: 'text', v: '(' });
    }
    group.push(n);
    const next = nodes[i + 1];
    if (next && next.t === 'text') {
      const m = RE_TRAIL.exec(next.v);
      if (m) {
        group.push({ t: 'text', v: m[0] });
        carry = next.v.slice(m[0].length);
      }
    }
    out.push(group.length > 1 ? { t: 'nw', c: group } : n);
  }
  return out;
}

// `grouped` marks the content of a no-wrap group, which is not grouped again.
export function Inl({ nodes, grouped }: { nodes: GlossInline[]; grouped?: boolean }): ReactNode {
  const pieces: Piece[] = grouped ? nodes : withNowrap(nodes);
  return pieces.map((n, i) => {
    switch (n.t) {
      case 'nw':
        return (
          <span key={i} className="nw">
            <Inl nodes={n.c} grouped />
          </span>
        );
      case 'text':
        return n.v;
      case 'gloss':
        // a later mention of a key term: lib/glossary.ts marks it, the link
        // layer shows its card on hover, keyboard focus or Enter (one mark
        // per term and section, so the extra tab stops stay few)
        return (
          <span key={i} className="gloss" data-gloss={n.key} tabIndex={0} role="button">
            {n.v}
          </span>
        );
      case 'code':
        return <code key={i}>{n.v}</code>;
      case 'math':
        return (
          <span
            key={i}
            className={n.d ? 'math-inline-display' : 'math-inline'}
            dangerouslySetInnerHTML={{ __html: renderMath(n.v, !!n.d) }}
          />
        );
      case 'strong':
        return (
          <strong key={i}>
            <Inl nodes={n.c} />
          </strong>
        );
      case 'em':
        return (
          <em key={i}>
            <Inl nodes={n.c} />
          </em>
        );
      case 'link': {
        if (n.href.startsWith('#') && n.href.length > 1) {
          return (
            <Xref key={i} body={n.href.slice(1)}>
              <Inl nodes={n.c} />
            </Xref>
          );
        }
        const external = /^https?:/i.test(n.href);
        return (
          <a key={i} href={n.href} {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}>
            <Inl nodes={n.c} />
          </a>
        );
      }
      case 'ref':
        return <RefLink key={i} kind={n.kind} id={n.id} />;
      case 'cloze':
        return <Cloze key={i} c={n.c} />;
      case 'echo':
        return <Echo key={i} i={n.i} v={n.v} />;
      case 'echolink':
        return <EchoLink key={i} i={n.i} href={n.href} c={n.c} label={n.label} />;
    }
  });
}

/* ---------------------------------------------------------------- headings */

export function Heading({
  as: Tag,
  id,
  className,
  title,
  children,
}: {
  as: 'h2' | 'h3' | 'h4';
  id?: string;
  className?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Tag id={id} className={'heading ' + (className || '')}>
      <span className="heading-text">{children}</span>
      {id && (
        <button
          type="button"
          className="anchor-btn"
          aria-label={`Copy link to "${title}"`}
          title="Copy link to this heading"
          onClick={() => copyLink(id)}
        >
          <IconLink />
        </button>
      )}
    </Tag>
  );
}

/* ------------------------------------------------------------------ blocks */

const CALLOUT_LABEL: Record<string, string> = {
  keyidea: 'Key idea',
  formula: 'Formula',
  pitfall: 'Pitfall',
  example: 'Example',
  explain: 'Reading the diagram',
  note: 'Note',
};

/** Body cells with at most this many characters of plain text never wrap
 *  ("CR0 to CR4", "N + 1 (min 3)", "N/(N + r)"); longer cells wrap between words. */
const SHORT_CELL = 18;
const shortCells = new WeakMap<Cell, boolean>();
function isShortCell(cell: Cell): boolean {
  let v = shortCells.get(cell);
  if (v === undefined) {
    v = plainInline(cell.inl).replace(/\s+/g, ' ').trim().length <= SHORT_CELL;
    shortCells.set(cell, v);
  }
  return v;
}

export function TableCell({ cell, head, align, inl }: { cell: Cell; head?: boolean; align: string | null; inl?: GlossInline[] }) {
  const Tag = head ? 'th' : 'td';
  const mark = cell.mark === 'fault' ? 'cell-fault' : cell.mark === 'hit' ? 'cell-hit' : '';
  const cls = [mark, !head && isShortCell(cell) ? 'cell-short' : ''].filter(Boolean).join(' ') || undefined;
  return (
    <Tag className={cls} style={align ? { textAlign: align as any } : undefined} scope={head ? 'col' : undefined}>
      <Inl nodes={inl || cell.inl} />
      {cell.mark === 'fault' && <span className="sr-only"> (fault)</span>}
    </Tag>
  );
}

// The words come from the project config (lib/content.ts, config.ui.traceFault
// and traceHit); the F line shows under every trace table, the H line only
// when the table has H cells. An empty label leaves its line out.
function TraceLegend({ b }: { b: Extract<Block, { t: 'table' }> }) {
  const hit = TRACE_HIT_LABEL !== '' && b.rows.some((r) => r.some((c) => c.mark === 'hit'));
  if (!TRACE_FAULT_LABEL && !hit) return null;
  return (
    <p className="trace-legend">
      {TRACE_FAULT_LABEL && (
        <>
          <span className="swatch cell-fault" aria-hidden="true" /> {TRACE_FAULT_LABEL}
        </>
      )}
      {hit && (
        <>
          <span className="swatch cell-hit" aria-hidden="true" /> {TRACE_HIT_LABEL}
        </>
      )}
    </p>
  );
}

export function DataTable({ b, id }: { b: Extract<Block, { t: 'table' }>; id?: string }) {
  const headEmpty = b.head.every((c) => c.inl.length === 0);
  return (
    <div id={id} className={'table-wrap' + (b.trace ? ' is-trace' : '')}>
      <div className="table-scroll" tabIndex={0} role="group" aria-label={b.trace ? 'Trace table' : 'Table'}>
        <table>
          {!headEmpty && (
            <thead>
              <tr>
                {b.head.map((c, i) => (
                  <TableCell key={i} cell={c} head align={b.align[i]} />
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {b.rows.map((r, ri) => (
              <TableRow key={ri} r={r} align={b.align} head={b.head} />
            ))}
          </tbody>
        </table>
      </div>
      {b.trace && <TraceLegend b={b} />}
    </div>
  );
}

const NO_BLANKS: number[] = [];

// One body row. Inside a recap card, answers that repeat in the row are
// masked with their blank (RowCtx above, lib/recapEcho.ts).
function TableRow({ r, align, head }: { r: Cell[]; align: (string | null)[]; head: Cell[] }) {
  const recap = useContext(RecapCtx);
  const inRecap = !!recap;
  const echo = useMemo(
    () => (inRecap ? rowEchoes(r.map((c) => c.inl), head.map((h) => plainInline(h.inl).replace(/\s+/g, ' ').trim())) : null),
    [inRecap, r, head],
  );
  const [rev, setRev] = useState<{ gen: number; on: number[] }>({ gen: -1, on: [] });
  const gen = recap ? recap.gen : 0;
  const hiddenAll = !!recap && recap.hidden;
  const on = rev.gen === gen ? rev.on : NO_BLANKS;
  const row = useMemo<RowState | null>(
    () =>
      echo
        ? {
            index: new Map(echo.answers.map((c, i) => [c, i] as [Inline[], number])),
            on: (i) => on.includes(i),
            hidden: (i) => hiddenAll && !on.includes(i),
            reveal: (i) => setRev({ gen, on: [...on, i] }),
          }
        : null,
    [echo, hiddenAll, gen, on],
  );
  const cells = r.map((c, i) => <TableCell key={i} cell={c} align={align[i]} inl={echo ? (echo.cells[i] as GlossInline[]) : undefined} />);
  return <tr>{row ? <RowCtx.Provider value={row}>{cells}</RowCtx.Provider> : cells}</tr>;
}

// Lettered parts (contract K2): an ordered list whose every item starts with
// "(a) ", "(b) ", ... in order shows the letter as its only marker. lettered()
// returns the index of the first letter (0 for "a"), or null when the list is
// not lettered that way; stripLetter() removes the prefix from an item.
const RE_LETTER = /^\(([a-z])\)\s+/;
const letteredCache = new WeakMap<object, number | null>();
function lettered(b: Extract<Block, { t: 'list' }>): number | null {
  const hit = letteredCache.get(b);
  if (hit !== undefined) return hit;
  let start: number | null = null;
  if (b.ordered && b.items.length > 0) {
    const idx = b.items.map((it) => {
      const first = it.inl[0];
      const m = first && first.t === 'text' ? RE_LETTER.exec(first.v) : null;
      return m ? m[1].charCodeAt(0) - 97 : -1;
    });
    if (idx[0] >= 0 && idx.every((v, k) => v === idx[0] + k)) start = idx[0];
  }
  letteredCache.set(b, start);
  return start;
}

// QS3: an unordered list whose every item starts with a plain or bold "(a)"
// style letter keeps the letters and drops the bullet ("• (a)" read as two markers).
const RE_LETTER_ANY = /^\(([a-z])\)(\s|$)/i;
function startsWithLetter(nodes: Inline[]): boolean {
  const first = nodes[0];
  if (!first) return false;
  if (first.t === 'text') return RE_LETTER_ANY.test(first.v);
  if (first.t === 'strong' || first.t === 'em') return startsWithLetter(first.c);
  return false;
}
function ulLettered(b: Extract<Block, { t: 'list' }>): boolean {
  return !b.ordered && b.items.length > 0 && b.items.every((it) => startsWithLetter(it.inl));
}

function stripLetter(nodes: GlossInline[]): GlossInline[] {
  const first = nodes[0];
  if (!first || first.t !== 'text') return nodes;
  const rest = first.v.replace(RE_LETTER, '');
  return rest ? [{ t: 'text', v: rest }, ...nodes.slice(1)] : nodes.slice(1);
}

export function ListBlock({ b, id }: { b: Extract<Block, { t: 'list' }>; id?: string }) {
  const alpha = lettered(b);
  const items = b.items.map((it, i) => (
    <li key={i}>
      <Inl nodes={alpha === null ? glossed(it.inl) : stripLetter(glossed(it.inl))} />
      {it.children.length > 0 && <Blocks blocks={it.children} nested />}
    </li>
  ));
  if (alpha !== null) {
    return (
      <ol id={id} className="ol-alpha" type="a" start={alpha !== 0 ? alpha + 1 : undefined}>
        {items}
      </ol>
    );
  }
  return b.ordered ? (
    <ol id={id} start={b.start !== 1 ? b.start : undefined}>
      {items}
    </ol>
  ) : (
    <ul id={id} className={ulLettered(b) ? 'ul-lettered' : undefined}>
      {items}
    </ul>
  );
}

/* ------------------------------------------------------------ new blocks */

// Whether an ancestor carries data-hide-answers="1" (set by the Revise view).
// One shared observer tells every recap card when that attribute changes.
let hideVersion = 0;
const hideSubs = new Set<() => void>();
let hideObserver: MutationObserver | null = null;
function subscribeHide(fn: () => void): () => void {
  hideSubs.add(fn);
  if (!hideObserver && typeof MutationObserver !== 'undefined') {
    hideObserver = new MutationObserver(() => {
      hideVersion++;
      hideSubs.forEach((f) => f());
    });
    hideObserver.observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-hide-answers'],
    });
  }
  return () => {
    hideSubs.delete(fn);
    if (hideSubs.size === 0 && hideObserver) {
      hideObserver.disconnect();
      hideObserver = null;
    }
  };
}
const getHide = () => hideVersion;

function hasCloze(blocks: Block[]): boolean {
  const inl = (nodes: Inline[]): boolean =>
    nodes.some((n) => n.t === 'cloze' || ((n.t === 'strong' || n.t === 'em' || n.t === 'link') && inl(n.c)));
  return blocks.some((b) => {
    switch (b.t) {
      case 'p':
      case 'heading':
        return inl(b.inl);
      case 'list':
        return b.items.some((it) => inl(it.inl) || hasCloze(it.children));
      case 'table':
        return [b.head, ...b.rows].some((r) => r.some((c) => inl(c.inl)));
      case 'callout':
      case 'steps':
      case 'recap':
        return hasCloze(b.body);
      default:
        return false;
    }
  });
}

// A revision card. "Hide answers" turns every ==cloze== into a blurred pill
// that a click or Enter reveals one at a time. The card follows an ancestor's
// data-hide-answers="1" until its own button is used; a change of that
// attribute resets the card.
function Recap({ b, id }: { b: Extract<Block, { t: 'recap' }>; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [own, setOwn] = useState<boolean | null>(null);
  const [inherited, setInherited] = useState(false);
  const [gen, setGen] = useState(0);
  const ver = useSyncExternalStore(subscribeHide, getHide, () => 0);
  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    const v = !!parent && !!parent.closest('[data-hide-answers="1"]');
    if (v !== inherited) {
      setInherited(v);
      setOwn(null);
      setGen((g) => g + 1);
    }
  }, [ver, inherited]);
  const cloze = hasCloze(b.body);
  const hidden = cloze && (own ?? inherited);
  // RV1: the button says what it will do, from a count of the card's blanks:
  // none open "Show answers", some open "Show the rest", all open "Hide
  // answers". A blank opened by itself changes its own span, so the count is
  // read from the body whenever it changes.
  const bodyRef = useRef<HTMLDivElement>(null);
  const [openInfo, setOpenInfo] = useState({ open: 0, total: 0 });
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body || !cloze) return;
    const count = () => {
      const total = body.querySelectorAll('.cloze').length;
      const shut = body.querySelectorAll('.cloze.is-hidden').length;
      setOpenInfo((o) => (o.open === total - shut && o.total === total ? o : { open: total - shut, total }));
    };
    count();
    const mo = new MutationObserver(count);
    mo.observe(body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, [cloze]);
  const allOpen = !hidden || (openInfo.total > 0 && openInfo.open >= openInfo.total);
  const label = allOpen ? 'Hide answers' : openInfo.open > 0 ? 'Show the rest' : 'Show answers';
  return (
    <section
      ref={ref}
      id={id}
      className="recap"
      data-answers={cloze ? (hidden ? 'hidden' : 'shown') : undefined}
      aria-label={b.title ? `Quick revision: ${b.title}` : 'Quick revision'}
    >
      <header className="recap-head">
        <p className="callout-label">
          <span className="callout-kind">Quick revision</span>
          {b.titleInl.length > 0 && (
            <span className="callout-title">
              <Inl nodes={b.titleInl} />
            </span>
          )}
        </p>
        {cloze && (
          <button
            type="button"
            className={'recap-toggle' + (allOpen ? '' : ' is-pending')}
            onClick={() => {
              // all open hides every blank again; otherwise every blank opens
              setOwn(allOpen);
              setGen((g) => g + 1);
            }}
          >
            {label}
          </button>
        )}
      </header>
      <div className="recap-body" ref={bodyRef}>
        <RecapCtx.Provider value={{ hidden, gen }}>
          <Blocks blocks={b.body} nested />
        </RecapCtx.Provider>
      </div>
    </section>
  );
}

// A procedure: lead in blocks, then the ordered list as a vertical stepper
// with the bold lead of each item as the step name.
function Steps({ b, id }: { b: Extract<Block, { t: 'steps' }>; id?: string }) {
  const at = b.body.findIndex((x) => x.t === 'list' && x.ordered);
  const list = at === -1 ? null : (b.body[at] as Extract<Block, { t: 'list' }>);
  const before = at === -1 ? b.body : b.body.slice(0, at);
  const after = at === -1 ? [] : b.body.slice(at + 1);
  return (
    <section id={id} className="steps" aria-label={b.title ? `Steps: ${b.title}` : 'Steps'}>
      <p className="callout-label">
        <span className="callout-kind">Steps</span>
        {b.titleInl.length > 0 && (
          <span className="callout-title">
            <Inl nodes={b.titleInl} />
          </span>
        )}
      </p>
      {before.length > 0 && (
        <div className="steps-lead">
          <Blocks blocks={before} nested />
        </div>
      )}
      {list && (
        <ol className="steps-list" role="list" start={list.start !== 1 ? list.start : undefined}>
          {list.items.map((it, k) => {
            const first = it.inl[0];
            const hasName = !!first && first.t === 'strong';
            let rest = hasName ? it.inl.slice(1) : it.inl;
            if (hasName && rest[0] && rest[0].t === 'text') {
              rest = [{ t: 'text', v: rest[0].v.replace(/^\s+/, '') }, ...rest.slice(1)];
            }
            const restEmpty = rest.every((n) => n.t === 'text' && n.v.trim() === '');
            return (
              <li key={k} className="step">
                <span className="step-n" aria-hidden="true">
                  {list.start + k}
                </span>
                <div className="step-body">
                  {hasName && (
                    <p className="step-name">
                      <Inl nodes={(first as Extract<Inline, { t: 'strong' }>).c} />
                    </p>
                  )}
                  {!restEmpty && (
                    <p className="step-text">
                      <Inl nodes={rest} />
                    </p>
                  )}
                  {it.children.length > 0 && <Blocks blocks={it.children} nested />}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {after.length > 0 && (
        <div className="steps-after">
          <Blocks blocks={after} nested />
        </div>
      )}
    </section>
  );
}

// Inside a peek or another nested view a placed simulator is not mounted a
// second time: a chip jumps to the instance in the notes instead.
function WidgetChip({ b }: { b: Extract<Block, { t: 'widget' }> }) {
  const q = Object.entries(b.params)
    .map(([k, v]) => `${k}=${v}`)
    .join('&');
  return (
    <p className="widget-chip">
      <Xref body={`try:${b.widget}${q ? '?' + q : ''}`}>Open the simulator in the notes</Xref>
    </p>
  );
}

// `nested` blocks (inside callouts, lists, solutions) carry no DOM ids.
export function Blocks({ blocks, nested }: { blocks: Block[]; nested?: boolean }): ReactNode {
  return blocks.map((b, i) => {
    const id = nested ? undefined : b.bid;
    switch (b.t) {
      case 'heading':
        return nested ? (
          <p key={i} className="mini-heading">
            <Inl nodes={b.inl} />
          </p>
        ) : (
          <Heading key={i} as="h4" id={b.id} title={b.text}>
            <Inl nodes={b.inl} />
          </Heading>
        );
      case 'p':
        return (
          <p key={i} id={id}>
            <Inl nodes={glossed(b.inl)} />
          </p>
        );
      case 'math':
        return (
          <div
            key={i}
            id={id}
            className="math-block"
            tabIndex={0}
            role="math"
            // the name a screen reader gives the formula: plain words, never
            // TeX (TOC C QA round 2); the TeX stays in data-tex for Ask AI
            aria-label={texToPlain(b.v)}
            data-tex={b.v}
            dangerouslySetInnerHTML={{ __html: renderMath(b.v, true) }}
          />
        );
      case 'code':
        return (
          <pre key={i} id={id} className="code-block" tabIndex={0} data-lang={b.lang || undefined}>
            <code>{b.v}</code>
          </pre>
        );
      case 'list':
        return <ListBlock key={i} b={b} id={id} />;
      case 'table':
        return <DataTable key={i} b={b} id={id} />;
      case 'hr':
        return <hr key={i} />;
      case 'callout':
        return (
          <aside key={i} id={id} className={`callout callout-${b.kind}`} aria-label={CALLOUT_LABEL[b.kind]}>
            <p className="callout-label">
              <span className="callout-kind">{CALLOUT_LABEL[b.kind]}</span>
              {b.titleInl.length > 0 && (
                <span className="callout-title">
                  <Inl nodes={b.titleInl} />
                </span>
              )}
            </p>
            <Blocks blocks={b.body} nested />
          </aside>
        );
      case 'figure':
        return <Figure key={i} b={b} id={id} />;
      case 'qa':
        return <QA key={i} b={b} id={id} />;
      case 'steps':
        return <Steps key={i} b={b} id={id} />;
      case 'recap':
        return <Recap key={i} b={b} id={id} />;
      case 'meta':
        return null; // :::overview and :::related are not shown: the notes read as one document
      case 'terms':
        return null; // :::terms feeds the key term cards only (content.ts lifts it out; this is a guard)
      case 'widget':
        return nested ? <WidgetChip key={i} b={b} /> : <WidgetSlot key={i} b={b} nested={false} />;
    }
  });
}
