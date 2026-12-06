// The keyboard route into the side panel and back (acceptance report problem 2).
//
// The panel comes after the notes in the DOM (so Tab reaches its divider only
// after the last link of the notes), which keeps the reading order but makes
// the panel far away for a keyboard reader. So:
//
//   Option Shift P (lib/shortcuts.ts)  focus the panel: the slide (its stage,
//                                       or its first control when the slide
//                                       is folded to its bar), else the
//                                       selected pin tab
//   the same chord, or Escape, in the panel
//                                       back to the reading position
//   Shift Tab from the column divider   back to the reading position (not to
//                                       the last link of the notes, which
//                                       made the page jump to the end)
//
// "Back to the reading position" focuses what had focus before the chord when
// it is in the notes and still on screen; otherwise the block on the reading
// line (lib/anchor.ts), made focusable for the moment with tabindex -1, so
// that the next Tab continues from where the reader is. Focus moves with
// preventScroll: the page never scrolls.

import { captureAnchor } from './anchor';
import { panelOpen } from './panel';
import { toast } from './store';
import { altKey } from './keys';

let before: HTMLElement | null = null; // focus before the chord took it to the panel

function visible(el: Element | null): el is HTMLElement {
  if (!(el instanceof HTMLElement) || el.closest('[hidden]')) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

function onScreen(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  const bar = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0;
  return r.bottom > bar && r.top < window.innerHeight;
}

/** True when keyboard focus is inside the side panel or on its column divider. */
export function focusInPanel(): boolean {
  const a = document.activeElement;
  return !!a && !!a.closest('.side, .sp-div-col');
}

/** The control the chord focuses: the slide, else the selected pin tab, else the column divider. */
function panelTarget(): HTMLElement | null {
  const side = document.querySelector('.side');
  if (!side) return null;
  const tries = [
    side.querySelector('.sl-stage'),
    ...Array.from(side.querySelectorAll('.sl-card button, .sl-card [role="slider"]')),
    side.querySelector('.pin-tab[data-active]'),
    side.querySelector('.pin-board button'),
    document.querySelector('.sp-div-col'),
  ];
  for (const el of tries) if (visible(el)) return el;
  return null;
}

/** Option Shift P: into the panel, or back to the reading position when focus is already there. */
export function togglePanelFocus(): void {
  if (focusInPanel()) {
    returnToReading();
    return;
  }
  if (!panelOpen()) {
    toast(`The side panel is closed. ${altKey('L')} shows the slides, ${altKey('D')} pins a diagram.`);
    return;
  }
  const t = panelTarget();
  if (!t) return;
  const cur = document.activeElement;
  before = cur instanceof HTMLElement && cur !== document.body ? cur : null;
  t.focus({ preventScroll: true });
}

let tempStop: HTMLElement | null = null;

function clearTempStop() {
  if (!tempStop) return;
  const el = tempStop;
  tempStop = null;
  if (el.getAttribute('data-read-stop') !== null) {
    el.removeAttribute('tabindex');
    el.removeAttribute('data-read-stop');
  }
}

/** Focus back to the reading position, without scrolling. */
export function returnToReading(): void {
  const prev = before;
  before = null;
  if (prev && prev.isConnected && visible(prev) && prev.closest('.main') && onScreen(prev)) {
    prev.focus({ preventScroll: true });
    return;
  }
  const a = captureAnchor('line');
  const el = a?.el;
  if (!el || !el.isConnected) {
    document.getElementById('main')?.focus({ preventScroll: true });
    return;
  }
  clearTempStop();
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
    el.setAttribute('data-read-stop', '');
    tempStop = el;
    el.addEventListener('blur', clearTempStop, { once: true });
  }
  el.focus({ preventScroll: true });
}

/**
 * Key handling inside the panel (SidePanel.tsx, on the divider and the
 * aside): Escape returns to the reading position; Shift Tab from the column
 * divider (the panel's first stop) does too. Returns true when handled.
 */
export function panelKey(e: KeyboardEvent, onDivider: boolean): boolean {
  if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return false;
  if (document.querySelector('dialog[open]')) return false;
  if (e.key === 'Escape' || (onDivider && e.key === 'Tab' && e.shiftKey)) {
    e.preventDefault();
    returnToReading();
    return true;
  }
  return false;
}
