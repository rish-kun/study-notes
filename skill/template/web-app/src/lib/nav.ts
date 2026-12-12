import { ui, toast } from './store';
import type { UI } from './store';
import { noteJump } from './linkNav';
import { afterDialogsClosed } from '../components/Modal';
import { captureAnchor, restoreAnchor } from './anchor';
import type { ScrollAnchor } from './anchor';
import { aimAt, aimRange, cancelLanding, land, landAtStart, landingTarget } from './jump';
import { LANDMARKS_BY_SEC } from './landmarks';
import { SPY_LINE, subSpy } from './scrollspy';

const memo: Record<UI['view'], number> = { notes: 0, practice: 0, revise: 0 };

function afterPaint(fn: () => void) {
  requestAnimationFrame(() => requestAnimationFrame(fn));
}

// The block being read when the notes were left, so coming back puts it at
// the same place even when the text size or the window changed meanwhile.
let notesAnchor: ScrollAnchor | null = null;

export function setView(view: UI['view'], restore = true) {
  const cur = ui.get().view;
  if (cur === view) return;
  cancelLanding('view'); // a jump still landing in the view being left
  memo[cur] = window.scrollY;
  if (cur === 'notes') notesAnchor = captureAnchor();
  quietHover();
  ui.set({ view, drawer: false });
  if (!restore) return;
  // The notes keep their layout while parked (styles/perf.css), so their
  // place can be put back before the first frame is drawn; Practice and
  // Revise may still be mounting on their first visit.
  if (view === 'notes') {
    const a = notesAnchor;
    let tries = 0;
    const put = () => {
      if (ui.get().view !== 'notes') return;
      // React shows the notes in a microtask; wait a frame if it has not yet
      if (document.querySelector('.article[hidden]') && ++tries < 4) {
        requestAnimationFrame(put);
        return;
      }
      window.scrollTo(0, memo.notes);
      restoreAnchor(a);
    };
    requestAnimationFrame(put);
  } else afterPaint(() => window.scrollTo(0, memo[view]));
}

// The motion debug parameters (motion=, slow=, outline=) may sit in the hash;
// they are kept when the hash changes.
const DEBUG_PART = /^(motion|slow|outline)=/i;

function debugParts(): string[] {
  return window.location.hash
    .slice(1)
    .split('&')
    .filter((p) => DEBUG_PART.test(p));
}

/** The place named by the hash, without the motion debug parameters. */
export function hashId(hash: string = window.location.hash): string {
  let h = hash.replace(/^#/, '');
  try {
    h = decodeURIComponent(h);
  } catch {
    /* a malformed escape: use it as it is */
  }
  return h
    .split('&')
    .filter((p) => p && !DEBUG_PART.test(p))
    .join('&');
}

/** Writes #id into the address bar without a history entry; '' removes the place. */
export function setHash(id: string) {
  try {
    const parts = [id, ...debugParts()].filter(Boolean);
    const next = parts.length ? '#' + parts.join('&') : '';
    if (next === window.location.hash) return;
    const base = window.location.href.replace(/#.*$/, '');
    history.replaceState(history.state, '', next || base);
  } catch {
    /* some file:// contexts refuse history changes; navigation still works */
  }
}

/* ------------------------------------------------ hover cards after a jump
   A programmatic scroll (goTo, goBack, the restore on load, a search pick,
   j and k, g) moves the text under a pointer that has not moved, and the
   browser then reports the pointer as over whatever landed there. Hover
   cards stay off until the pointer really moves (more than 3px from where it
   was when the scroll started); LinkLayer.tsx tracks the pointer and reads
   the gate. Keyboard focus still opens cards, except the focus that goBack
   puts back on the link the reader left from. */

export const hoverGate = {
  armed: true,
  px: NaN, // last known pointer position (LinkLayer.tsx keeps it current)
  py: NaN,
  bx: NaN, // the position when the gate closed
  by: NaN,
  skipFocus: null as Element | null, // focus that must not open a card
  onClose: null as null | (() => void), // LinkLayer.tsx: drop a pending or open card
};

/** Hover cards wait for a real pointer move; `skipFocus` will not open one when focused. */
export function quietHover(skipFocus: Element | null = null): void {
  hoverGate.armed = false;
  hoverGate.bx = hoverGate.px;
  hoverGate.by = hoverGate.py;
  if (skipFocus) hoverGate.skipFocus = skipFocus;
  hoverGate.onClose?.();
}

/* ------------------------------------------------- search hit highlighting */

// A match counts only where it starts a word: "use" marks "use bit", not "Because".
const WORD_CHAR = /[\p{L}\p{N}]/u;
export function startsWord(text: string, at: number): boolean {
  return at === 0 || !WORD_CHAR.test(text[at - 1]);
}

let clearTimer: number | undefined;

export function clearHighlight() {
  window.clearTimeout(clearTimer);
  try {
    (CSS as any).highlights?.delete('search-hit');
  } catch {
    /* unsupported */
  }
  document.querySelectorAll('.flash').forEach((el) => el.classList.remove('flash'));
}

// Marks the search terms in `el`; returns the first hit (the caller decides
// whether it needs scrolling into view).
function highlight(el: HTMLElement, terms: string[]): Range | null {
  clearHighlight();
  el.classList.add('flash');
  const HighlightCtor = (window as any).Highlight;
  const registry = (CSS as any).highlights;
  let first: Range | null = null;
  if (HighlightCtor && registry && terms.length) {
    const ranges: Range[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const parent = (node as Text).parentElement;
      if (!parent || parent.closest('.katex, [hidden], button')) continue;
      const text = (node.nodeValue || '').toLowerCase();
      for (const term of terms) {
        let from = 0;
        let at: number;
        while ((at = text.indexOf(term, from)) !== -1) {
          if (!startsWord(text, at)) {
            from = at + 1;
            continue;
          }
          const r = document.createRange();
          r.setStart(node, at);
          r.setEnd(node, at + term.length);
          ranges.push(r);
          from = at + term.length;
        }
      }
    }
    if (ranges.length) {
      registry.set('search-hit', new HighlightCtor(...ranges));
      first = ranges[0];
    }
  }
  clearTimer = window.setTimeout(clearHighlight, 9000);
  return first;
}

export interface GoOpts {
  terms?: string[];
  qid?: string;
  focus?: boolean;
  readingLine?: boolean; // align a short passage with the reading line
  off?: number; // land this many pixels past the element's top (the saved reading position)
  // Remember the place being left for the Back chip (default). Sequential
  // stepping (j and k, Alt+J and Alt+K) passes false: the reader is moving
  // through the notes in order, not jumping away from a place.
  back?: boolean;
}

// Where a jump is heading: the id a goTo will scroll to (it scrolls two
// frames after it is called), else the target of a landing that has not
// settled yet (lib/jump.ts). Stepping with j and k counts from here, since the
// active section only follows once the landing has settled.
let pendingGoal: string | null = null;

/** The id a jump is still heading to (before and while it lands), else null. */
export function jumpGoal(): string | null {
  if (pendingGoal) return pendingGoal;
  const t = landingTarget();
  return t && t.id ? t.id : null;
}

// MO4: the section (or chapter) and the "In this section" landmark that hold
// an element, so the crumb and the contents can name the target as the jump
// starts; the scrollspy confirms them once the landing settles.
function placeOf(el: HTMLElement): { active: string; sub: string } | null {
  const sec = el.closest<HTMLElement>('section.sec');
  const active = sec
    ? sec.getAttribute('aria-labelledby') || ''
    : el.closest('.chapter-head')
      ? el.closest<HTMLElement>('section.chapter')?.getAttribute('aria-labelledby') || ''
      : '';
  if (!active) return null;
  let sub = '';
  for (const l of LANDMARKS_BY_SEC[active] || []) {
    const h = document.getElementById(l.id);
    if (!h) continue;
    // the last landmark at or before the target, in document order
    if (h === el || h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) sub = l.id;
    else break;
  }
  return { active, sub };
}

export function goTo(id: string, opts: GoOpts = {}) {
  pendingGoal = id;
  if (opts.back !== false) noteJump(); // remember the place being left, for the Back chip
  quietHover();
  if (opts.qid) ui.set((s) => ({ solOpen: { ...s.solOpen, [opts.qid!]: true } }));
  setView('notes', false);
  ui.set({ drawer: false });
  afterPaint(() => {
    if (pendingGoal === id) pendingGoal = null;
    const el = document.getElementById(id);
    if (!el) return;
    // MO4: the top bar and the rail arrive with the jump, not after it
    const at = placeOf(el);
    if (at && ui.get().view === 'notes') {
      if (at.active !== ui.get().active) ui.set({ active: at.active });
      if (at.sub !== subSpy.get().id) subSpy.set({ id: at.sub });
    }
    // lands and stays (lib/jump.ts): `off` puts the element's top that far
    // above the top of the viewport, else its top goes to its scroll margin
    if (opts.readingLine) land(aimAt(el, () => window.innerHeight * SPY_LINE - 1), { el });
    else if (opts.off) land(aimAt(el, -opts.off), { el });
    else landAtStart(el);
    setHash(id);
    if (opts.terms) {
      // a first hit far down the target (or above the top bar) is brought to
      // the reading line instead, and held there
      const hit = highlight(el, opts.terms);
      const rect = hit ? hit.getBoundingClientRect() : null;
      if (hit && rect && (rect.top > window.innerHeight * 0.7 || rect.top < 70)) {
        land(aimRange(hit, window.innerHeight * 0.35), { el });
      }
    }
    if (opts.focus) {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      const focusEl = () => el.focus({ preventScroll: true });
      // Called from inside an overlay (search, figure peek): focus cannot leave
      // a modal dialog, and the dialog hands focus back to its opener when its
      // exit has played. Move focus to the target only after that.
      if (document.querySelector('dialog.modal[open]')) afterDialogsClosed(focusEl);
      else focusEl();
    }
  });
}

export function copyLink(id: string) {
  // a shared link carries the place only, not the motion debug parameters
  const url = window.location.href.replace(/#.*$/, '') + '#' + id;
  const done = () => toast('Link copied');
  const fallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      toast(ok ? 'Link copied' : 'Could not copy the link');
    } catch {
      toast('Could not copy the link');
    }
  };
  setHash(id);
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(url).then(done, fallback);
  } else {
    fallback();
  }
}
