// Link navigation: the Back chip stack and the peek for internal links.
//
// noteJump() is called by nav.ts goTo() right before every programmatic jump
// (links, search results, sidebar rows, "Go to in notes", "In context",
// practice source links, "Continue reading"), but not for sequential stepping
// with j and k, which calls goTo(id, { back: false }). It remembers the place being left as an element and
// its offset from the top of the viewport, not as a pixel scroll value, so the
// place survives a text size or layout change in between. Once the jump has
// settled, the place is pushed on the Back stack only if the reader really
// moved (more than one viewport, or to another view).

import { createStore, ui } from './store';
import type { UI } from './store';
import { TITLE_BY_ID, resolveHref } from './content';
import { anchorAim, captureAnchor } from './anchor';
import { aimAt, land, whenLanded } from './jump';
import type { ScrollAnchor } from './anchor';
import { quietHover, setView } from './nav';
import { syncHashNow } from './scrollspy';

export interface BackEntry {
  key: number;
  el: HTMLElement | null; // the block being read when the jump started
  top: number; // its top relative to the viewport then
  anchor: ScrollAnchor | null; // the same, as captured by the anchor guard
  scrollY: number; // fallback when the element is gone or hidden
  view: UI['view'];
  title: string; // "Key Idea", "Practice", ...
  focus: HTMLElement | null; // the control that started the jump, focused again on return
}

export interface LinkNavState {
  back: BackEntry[]; // newest last
  // The "Back to <section>" chip shows in the top bar right after a jump. It
  // retires (LinkLayer.tsx decides when) to a small round button beside "Back
  // to top", which stays until the stack is empty.
  wide: boolean;
  peek: string[]; // href bodies shown in the link peek, newest last
}

export const linkNav = createStore<LinkNavState>({ back: [], wide: false, peek: [] });

const MAX_BACK = 8;
let seq = 0;
let pending: BackEntry | null = null;
let restoring = false;

function frames(n: number, fn: () => void) {
  if (n <= 0) fn();
  else requestAnimationFrame(() => frames(n - 1, fn));
}

function titleOf(view: UI['view'], el: HTMLElement | null): string {
  if (view === 'practice') return 'Practice';
  if (view === 'revise') return 'Revision';
  const sec = el?.closest('section[aria-labelledby]');
  const id = sec?.getAttribute('aria-labelledby') || ui.get().active;
  return (id && TITLE_BY_ID[id]) || 'where you were';
}

function visible(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected || el.closest('[hidden]')) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 || r.height > 0;
}

/** How far the remembered place is from where it was, in px (Infinity when it is not in view). */
export function distanceFrom(e: BackEntry): number {
  if (ui.get().view !== e.view) return Infinity;
  if (visible(e.el)) return Math.abs(e.el.getBoundingClientRect().top - e.top);
  return Math.abs(window.scrollY - e.scrollY);
}

export function noteJump(): void {
  if (restoring || pending || typeof document === 'undefined') return;
  const view = ui.get().view;
  const a = captureAnchor();
  const el = a ? a.el : null;
  const active = document.activeElement;
  const focus =
    active instanceof HTMLElement && active !== document.body && !active.closest('dialog') ? active : null;
  const entry: BackEntry = {
    key: ++seq,
    el,
    top: a ? a.top : 0,
    anchor: a,
    scrollY: window.scrollY,
    view,
    title: titleOf(view, el),
    focus,
  };
  pending = entry;
  // goTo() scrolls two frames after it is called; look one frame after that
  frames(3, () => {
    pending = null;
    if (distanceFrom(entry) <= window.innerHeight) return;
    linkNav.set((s) => ({ back: [...s.back, entry].slice(-MAX_BACK), wide: true }));
  });
}

export function goBack(): boolean {
  const stack = linkNav.get().back;
  if (!stack.length) return false;
  const e = stack[stack.length - 1];
  // after Back, any older places stay behind the small round button
  linkNav.set({ back: stack.slice(0, -1), wide: false });
  // no hover card under the still pointer, nor on the link focused again below
  quietHover(e.focus);
  restoring = true;
  if (ui.get().view !== e.view) setView(e.view, false);
  ui.set({ drawer: false });
  frames(2, () => {
    restoring = false;
    // lands and stays (lib/jump.ts): the block being read goes back to the
    // same place on screen, held there while the layout around it settles
    if (visible(e.el)) land(e.anchor ? anchorAim(e.anchor) : aimAt(e.el, e.top), { el: e.el });
    else window.scrollTo(0, e.scrollY);
    // the address bar names the place returned to (once the landing has
    // settled and the scrollspy has seen the final position)
    if (e.view === 'notes') whenLanded(() => frames(1, syncHashNow));
    if (e.focus && visible(e.focus)) {
      try {
        e.focus.focus({ preventScroll: true });
      } catch {
        /* not focusable any more */
      }
    }
  });
  return true;
}

/** Drops the remembered places (the close button of the chip). */
export function clearBack(): void {
  linkNav.set({ back: [], wide: false });
}

/** The chip gives way to the small round button. */
export function retireBack(): void {
  if (linkNav.get().wide) linkNav.set({ wide: false });
}

/** Drops the newest place: the reader scrolled back to it by hand. */
export function dropBack(key: number): void {
  linkNav.set((s) => ({ back: s.back.filter((e) => e.key !== key), wide: false }));
}

// Opens the target of an internal link ("belady", "fig:p1-belady-graph", ...)
// in a peek overlay without leaving the current paragraph. When a peek is
// already open the new target is stacked on it, and the peek's back arrow
// returns to the previous one.
export function openPeek(hrefBody: string): void {
  const body = hrefBody.replace(/^#/, '');
  if (!body || body.startsWith('try:')) return;
  const r = resolveHref(body);
  if (!r || !r.anchor) return;
  linkNav.set((s) => {
    if (s.peek[s.peek.length - 1] === body) return {};
    return { peek: [...s.peek, body].slice(-20) };
  });
}

export function peekBack(): void {
  linkNav.set((s) => ({ peek: s.peek.slice(0, -1) }));
}

export function closePeek(): void {
  if (linkNav.get().peek.length) linkNav.set({ peek: [] });
}
