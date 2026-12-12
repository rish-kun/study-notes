// Global keyboard shortcuts.
//
// Every single key action also has a modifier form (Alt, or Option on a Mac),
// for readers whose browser extension (Vimium and similar) takes single keys.
// Modifier forms are matched on event.code, so the character that Option
// produces on a Mac keyboard does not matter.
//
// The section pins (lib/sectionPins.ts) add Option H (h): hide the diagram
// beside this passage, or show it again; and Option D (d), with no figure on
// screen and a section pin in the panel, keeps it pinned. A page without
// {pin:} markers has neither.
//
// Ask AI (lib/ask.ts) adds Option A (a): ask ChatGPT or Claude about the
// selected text. Option Shift A stays with the pinned diagrams.

import { useEffect } from 'react';
import { NAV_IDS } from './content';
import { settings, toast, toggleFocus, toggleRevealAll, toggleTheme, ui } from './store';
import { toggleSolutions } from './practiceReveal';
import type { UI } from './store';
import { clearHighlight, goTo, jumpGoal, quietHover, setView } from './nav';
import { goBack } from './linkNav';
import {
  HAS_SLIDES,
  followReading,
  markJump,
  openSlidePeek,
  slideState,
  stepSlide,
  toggleSlides,
  toggleSlidesWindow,
} from './slideSync';
import { IS_MAC, MOD_ALT, MOD_CMD, altKey, plainChar } from './keys';
import { figureOnLine, pinFigureOnLine, unpinAllOrRestore } from './pins';
import { HAS_PIN_STRETCHES, keepSectionPin, sectionPaneFig, toggleSectionPinHidden } from './sectionPins';
import { nudgeHeight, nudgeWidth, panelOpen, resetPanel } from './panel';
import { cancelLanding } from './jump';
import { togglePanelFocus } from './panelFocus';
import { SLIDE_DARK_ON, toggleSlideTone } from './slideTone';
import { askFromKey } from './ask';

export function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
}

// A control inside a "Try it" simulator, where single keys belong to the control.
const CONTROL = 'input, select, textarea, button, [role="slider"], [contenteditable]:not([contenteditable="false"])';
function inControl(target: EventTarget | null): boolean {
  const el = target instanceof Element ? target : null;
  if (!el || !el.closest('.tryit-body')) return false;
  return !!el.closest(CONTROL);
}

type Action =
  | 'next'
  | 'prev'
  | 'solutions'
  | 'practice'
  | 'revise'
  | 'focus'
  | 'theme'
  | 'back'
  | 'slides'
  | 'slideNext'
  | 'slidePrev'
  | 'slideFollow'
  | 'slideLarge'
  | 'slidesWindow'
  | 'pin'
  | 'pinsClear'
  | 'secPin'
  | 'ask';

const SINGLE: Record<string, Action> = {
  j: 'next',
  k: 'prev',
  s: 'solutions',
  p: 'practice',
  r: 'revise',
  f: 'focus',
  t: 'theme',
  b: 'back',
  l: 'slides',
  ']': 'slideNext',
  '[': 'slidePrev',
  '.': 'slideFollow',
  o: 'slideLarge',
  d: 'pin',
  h: 'secPin',
  a: 'ask',
};

const WITH_ALT: Record<string, Action> = {
  KeyJ: 'next',
  KeyK: 'prev',
  KeyS: 'solutions',
  KeyP: 'practice',
  KeyR: 'revise',
  KeyF: 'focus',
  KeyT: 'theme',
  KeyB: 'back',
  KeyL: 'slides',
  BracketRight: 'slideNext',
  BracketLeft: 'slidePrev',
  Period: 'slideFollow',
  KeyO: 'slideLarge',
  KeyD: 'pin',
  KeyH: 'secPin',
  KeyA: 'ask',
};

// The key trace (?keys=debug, or keys=debug in the #hash): every key event
// that reaches the window, newest first, on <html data-key-trace>, and the
// last shortcut run on <html data-key-action>. Attributes, so a browser check
// that cannot read the page's scripts can still tell a key the browser never
// delivered from one the page ignored (section pins QA1: the plain h and l).
const KEY_DEBUG =
  typeof window !== 'undefined' && /(?:^|[?#&])keys=debug(?:[&#]|$)/i.test(window.location.search + '&' + window.location.hash);
const keyTrace: string[] = [];
function traceKey(e: Event) {
  const k = e as KeyboardEvent;
  const t = e.target as Element | null;
  const mods = `${k.altKey ? 'A' : ''}${k.shiftKey ? 'S' : ''}${k.ctrlKey ? 'C' : ''}${k.metaKey ? 'M' : ''}` || '-';
  const where = t && t.tagName ? `${t.tagName.toLowerCase()}${t.id ? '#' + t.id : ''}` : '?';
  const what = e.type === 'beforeinput' ? `data=${JSON.stringify((e as InputEvent).data)}` : `key=${JSON.stringify(k.key)} code=${k.code || '-'} which=${k.keyCode || 0} mods=${mods}`;
  keyTrace.unshift(`${e.type} ${what} on=${where}${e.isTrusted ? '' : ' synthetic'}`);
  keyTrace.length = Math.min(keyTrace.length, 8);
  document.documentElement.dataset.keyTrace = keyTrace.join(' | ');
}

const SLIDE_ACTIONS = new Set<Action>(['slides', 'slideNext', 'slidePrev', 'slideFollow', 'slideLarge', 'slidesWindow']);

function toggleView(v: UI['view']) {
  setView(ui.get().view === v ? 'notes' : v);
}

function step(d: number) {
  if (ui.get().view !== 'notes') return;
  // from the section a jump is still heading to (the active section follows
  // only once it has settled), so a held j or k moves on each time
  const g = jumpGoal();
  const i = NAV_IDS.indexOf(g && NAV_IDS.includes(g) ? g : ui.get().active);
  const next = NAV_IDS[Math.min(NAV_IDS.length - 1, Math.max(0, i + d))];
  if (!next) return;
  markJump(); // the slide commits on arrival, not after the scroll settles
  goTo(next, { back: false }); // stepping in order is not a jump: no Back chip
}

// The slide keys act while the slides are shown (in the rail or the separate
// window); otherwise they say how to show them.
function slidesShown(viaAlt: boolean): boolean {
  if (settings.get().slides || slideState.get().out) return true;
  toast(`The slides are hidden. ${altKey('L')} shows them`, 4000, 'slides-hidden');
  return false;
}

function run(a: Action, viaAlt: boolean) {
  if (KEY_DEBUG) document.documentElement.dataset.keyAction = `${a}${viaAlt ? ' (Option)' : ''}`;
  switch (a) {
    case 'next':
      step(1);
      break;
    case 'prev':
      step(-1);
      break;
    case 'solutions':
      toggleSolutions(); // Practice: its own switch (lib/practiceReveal.ts)
      break;
    case 'practice':
      toggleView('practice');
      break;
    case 'revise':
      toggleView('revise');
      break;
    case 'theme':
      toggleTheme();
      break;
    case 'focus':
      toggleFocus(viaAlt ? 'alt' : 'key');
      break;
    case 'pin':
      // no figure on screen and a section pin in the panel: keep it (SPEC 4.3)
      if (HAS_PIN_STRETCHES && sectionPaneFig() && !figureOnLine()) keepSectionPin();
      else pinFigureOnLine();
      break;
    case 'secPin':
      toggleSectionPinHidden();
      break;
    case 'pinsClear':
      unpinAllOrRestore();
      break;
    case 'back':
      markJump();
      if (!goBack()) toast('Nothing to go back to');
      break;
    case 'slides':
      toggleSlides();
      break;
    case 'slideNext':
      if (slidesShown(viaAlt)) stepSlide(1);
      break;
    case 'slidePrev':
      if (slidesShown(viaAlt)) stepSlide(-1);
      break;
    case 'slideFollow':
      if (slidesShown(viaAlt)) followReading();
      break;
    case 'slideLarge':
      if (slidesShown(viaAlt)) openSlidePeek();
      break;
    case 'slidesWindow':
      toggleSlidesWindow();
      break;
    case 'ask':
      askFromKey(); // opens the new tab inside this key handler (a user gesture)
      break;
  }
}

export { IS_MAC, MOD_ALT, MOD_CMD };

export function useShortcuts(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      const cmd = e.metaKey || e.ctrlKey;

      // Ctrl or Cmd + K: search, from anywhere (also while typing)
      if (cmd && !e.altKey && !e.shiftKey && (k.toLowerCase() === 'k' || e.code === 'KeyK')) {
        e.preventDefault();
        ui.set({ search: !ui.get().search, help: false, lightbox: null });
        return;
      }
      // Ctrl or Cmd + /: the shortcut sheet
      if (cmd && !e.altKey && e.code === 'Slash') {
        if (isTyping(e.target)) return;
        const help = ui.get().help;
        if (!help && document.querySelector('dialog[open]')) return;
        e.preventDefault();
        ui.set({ help: !help, options: false });
        return;
      }
      if (cmd) return;
      if (isTyping(e.target)) return;
      if (document.querySelector('dialog[open]')) return; // dialogs handle their own keys

      // Alt or Option + letter
      if (e.altKey) {
        if (e.shiftKey) {
          // Option Shift L: the slides to a separate window and back
          if (e.code === 'KeyL' && HAS_SLIDES) {
            e.preventDefault();
            run('slidesWindow', true);
          }
          // Option Shift T: slide colours, a light and a dark one (lib/slideTone.ts)
          if (e.code === 'KeyT' && SLIDE_DARK_ON) {
            e.preventDefault();
            if (slidesShown(true)) toggleSlideTone();
            return;
          }
          // Option Shift D: unpin all pinned diagrams, or bring them back
          if (e.code === 'KeyD') {
            e.preventDefault();
            run('pinsClear', true);
          }
          // Option Shift P: keyboard focus into the side panel, and back to the reading position
          if (e.code === 'KeyP') {
            e.preventDefault();
            togglePanelFocus();
            return;
          }
          // Option Shift arrows and 0: the side panel's dividers (only while it is open)
          if (panelOpen()) {
            const act: Record<string, () => void> = {
              ArrowLeft: () => nudgeWidth(-32),
              ArrowRight: () => nudgeWidth(32),
              ArrowUp: () => nudgeHeight(-32),
              ArrowDown: () => nudgeHeight(32),
              Digit0: resetPanel,
            };
            const f = act[e.code];
            if (f) {
              e.preventDefault();
              f();
            }
          }
          return;
        }
        const a = WITH_ALT[e.code];
        if (!a) return;
        if (SLIDE_ACTIONS.has(a) && !HAS_SLIDES) return;
        if (a === 'secPin' && !HAS_PIN_STRETCHES) return; // a page without {pin:} markers keeps the key free
        e.preventDefault();
        run(a, true);
        return;
      }

      // leave single keys alone while a simulator control has focus (links
      // and plain text inside a simulator do not count)
      if (inControl(e.target) && k !== '?' && k !== '/') return;

      // letters match whatever the case (Caps Lock), but not with Shift held;
      // a key whose name is not its character falls back to its position
      // (plainChar, UX round 3: the plain ] did nothing in Helium while
      // Option ], matched on event.code, worked)
      const ch = plainChar(e);
      const a = ch && !e.shiftKey ? SINGLE[ch] : undefined;
      if (a) {
        if (SLIDE_ACTIONS.has(a) && !HAS_SLIDES) return;
        if (a === 'secPin' && !HAS_PIN_STRETCHES) return;
        run(a, false);
        return;
      }
      // Shift L: the slides to a separate window and back
      if (k === 'L' && e.shiftKey && HAS_SLIDES) {
        run('slidesWindow', false);
        return;
      }
      // Shift T: slide colours, a light and a dark one, starting from what is
      // on screen and returning to the one it left (the pair of t for the
      // site theme, which switches between the reader's light and dark
      // theme); only while slides are shown
      if (k === 'T' && e.shiftKey && SLIDE_DARK_ON) {
        if (slidesShown(false)) toggleSlideTone();
        return;
      }
      // Shift D: unpin all pinned diagrams, or bring them back
      if (k === 'D' && e.shiftKey) {
        run('pinsClear', false);
        return;
      }
      // Shift and the / key is "?" on a US layout even when a synthesized or
      // remapped event names it "/" (seen in Helium): the shortcut sheet
      if (e.shiftKey && e.code === 'Slash' && k !== '?') {
        e.preventDefault();
        ui.set({ help: true, options: false });
        return;
      }
      switch (k) {
        case '/':
          e.preventDefault();
          ui.set({ search: true });
          break;
        case '?':
          e.preventDefault();
          ui.set({ help: true, options: false });
          break;
        case 'g':
          markJump();
          quietHover();
          cancelLanding('user'); // a jump still holding its place lets go
          window.scrollTo(0, 0);
          break;
        case '+':
        case '=':
          settings.set((s) => ({ fs: Math.min(3, s.fs + 1) as 1 | 2 | 3 }));
          break;
        case '-':
          settings.set((s) => ({ fs: Math.max(1, s.fs - 1) as 1 | 2 | 3 }));
          break;
        case 'Escape':
          if (ui.get().drawer) ui.set({ drawer: false });
          else if (!ui.get().options) clearHighlight();
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    const traced = KEY_DEBUG ? ['keydown', 'keypress', 'keyup', 'beforeinput'] : [];
    for (const type of traced) window.addEventListener(type, traceKey, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      for (const type of traced) window.removeEventListener(type, traceKey, true);
    };
  }, []);
}
