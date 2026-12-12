// Shared motion helpers and the page level motion that is driven from script:
// the theme fade and the focus mode column slide.
//
// Every piece of motion here is skipped when the reader asks for reduced
// motion, except in the motion debug mode (?motion=debug), which forces motion
// on so that it can be inspected. Timers are stretched by the debug slow
// factor, so slowed animations are not cut short.

import { settings } from './store';
import { captureAnchor } from './anchor';

function root(): HTMLElement {
  return document.documentElement;
}

function debugOn(): boolean {
  return typeof document !== 'undefined' && root().hasAttribute('data-motion-debug');
}

/** True when motion may play: no reduced motion request, or the debug mode is on. */
export function motionOK(): boolean {
  if (typeof window === 'undefined') return false;
  if (debugOn()) return true;
  try {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
}

/** The debug mode slow factor (1 outside the debug mode). */
export function slowFactor(): number {
  if (!debugOn()) return 1;
  const n = parseFloat(root().style.getPropertyValue('--motion-slow'));
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

/** A timeout that is stretched by the debug slow factor. */
export function motionTimeout(fn: () => void, ms: number): number {
  return window.setTimeout(fn, ms * slowFactor());
}

/**
 * Resolves when the CSS animations and transitions that run on `el` itself
 * (including its ::backdrop) have finished, or after `ms` (scaled by the debug
 * slow factor) plus a margin, whichever comes first. Call it right after the
 * attribute or class that starts the motion has been set.
 */
export function waitForMotion(el: Element, ms: number): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(end, ms * slowFactor() + 150);
    let anims: Animation[] = [];
    try {
      // getAnimations flushes styles, so the motion just started is included
      anims = el
        .getAnimations({ subtree: true })
        .filter((a) => (a.effect as KeyframeEffect | null)?.target === el && a.playState !== 'finished');
    } catch {
      anims = [];
    }
    if (!anims.length) {
      requestAnimationFrame(end);
      return;
    }
    Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(end, end);
  });
}

/* ------------------------------------------------------------- theme fade
   html[data-theme-fade] is set for 220ms around a theme change; motion.css
   gives the main surfaces a 150ms colour transition only while it is there,
   so ordinary interaction never pays for it. */

let fadeTimer: number | undefined;

function startThemeFade() {
  if (!motionOK()) return;
  root().setAttribute('data-theme-fade', '');
  window.clearTimeout(fadeTimer);
  fadeTimer = motionTimeout(() => root().removeAttribute('data-theme-fade'), 220);
}

/* --------------------------------------------------- focus mode column slide
   FLIP: the reading column's left edge is read before the class change and
   after it; the main column is then moved back by the difference with no
   transition and slid to its new place over --dur-3. Transform only, so the
   long page is not laid out again on every frame. */

let flipAnim: Animation | null = null;
let railAnim: Animation | null = null;

// Switching focus mode lays out the whole (very tall) page again, which can
// stall a frame or two; an animation started at once would spend most of its
// time inside that stall and look like a jump. So it is held at its first
// frame (the old place) and only played once two frames have been drawn.
function holdThenPlay(a: Animation) {
  a.pause();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (a.playState === 'paused') a.play();
    }),
  );
}

// With the side panel open (slides or pinned diagrams), focus mode can move
// the panel too (lib/panelLayout.ts centres notes and panel as one group in
// two columns). It is animated the same way as the column: its left edge is
// measured before and after the class change, then it is played from the old
// place, so the long layout of the switch cannot swallow the motion.
function railLeft(): number | null {
  const app = document.querySelector('.app');
  const side = document.querySelector<HTMLElement>('.side');
  if (!app || !side || !app.classList.contains('has-side')) return null;
  return side.getBoundingClientRect().left;
}

function flipRail(before: number | null) {
  if (railAnim) {
    railAnim.cancel();
    railAnim = null;
  }
  const after = railLeft();
  if (before === null || after === null) return;
  const side = document.querySelector<HTMLElement>('.side');
  if (!side || Math.abs(before - after) < 2) return;
  try {
    railAnim = side.animate([{ transform: `translateX(${Math.round(before - after)}px)` }, { transform: 'none' }], {
      duration: 220,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      id: 'focus-rail-slide',
    });
    holdThenPlay(railAnim);
    const mine = railAnim;
    mine.finished.then(
      () => {
        if (railAnim === mine) railAnim = null;
      },
      () => undefined,
    );
  } catch {
    railAnim = null;
  }
}

function columnProbe(): HTMLElement | null {
  const a = captureAnchor();
  if (a) return a.el;
  return document.querySelector<HTMLElement>('.main .flow');
}

function flipMain(probe: HTMLElement, before: number) {
  const main = document.querySelector<HTMLElement>('.main');
  if (!main || !probe.isConnected) return;
  if (flipAnim) {
    flipAnim.cancel();
    flipAnim = null;
  }
  const after = probe.getBoundingClientRect().left;
  const dx = Math.round(before - after);
  if (Math.abs(dx) < 2) return;
  try {
    flipAnim = main.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], {
      duration: 220,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      id: 'focus-column-slide',
    });
    holdThenPlay(flipAnim);
    const mine = flipAnim;
    mine.finished.then(
      () => {
        if (flipAnim === mine) flipAnim = null;
      },
      () => undefined,
    );
  } catch {
    flipAnim = null;
  }
}

function slideColumn(focus: boolean) {
  if (!motionOK()) return;
  const probe = columnProbe();
  if (!probe) return;
  // where the column is now, as drawn (an unfinished slide included)
  const before = probe.getBoundingClientRect().left;
  const railBefore = railLeft();
  const app = document.querySelector('.app');
  if (!app) return;
  let ran = false;
  const run = () => {
    if (ran) return;
    ran = true;
    mo.disconnect();
    flipMain(probe, before);
    flipRail(railBefore);
  };
  // the class changes when React commits; run right then, before a paint
  // (is-focus and is-folded change in the same commit)
  const mo = new MutationObserver(() => {
    if (app.classList.contains('is-focus') === focus) run();
  });
  mo.observe(app, { attributes: true, attributeFilter: ['class'] });
  requestAnimationFrame(run); // fallback: the commit happened in the same task
}

/* ------------------------------------------------------------------ install */

/** Installs the theme fade and the focus slide. Returns the uninstall function. */
export function installMotion(): () => void {
  let prev = settings.get();
  const unsub = settings.subscribe(() => {
    const next = settings.get();
    if (next.theme !== prev.theme) startThemeFade();
    if (next.focus !== prev.focus) slideColumn(next.focus);
    prev = next;
  });
  // the resolved theme can also change on its own (system theme), and the
  // attribute is what the CSS follows: fade on any later change of it
  const themeObserver = new MutationObserver((records) => {
    for (const r of records) {
      if (r.oldValue !== null && r.oldValue !== root().getAttribute(r.attributeName || 'data-theme')) {
        if (!root().hasAttribute('data-theme-fade')) startThemeFade();
        return;
      }
    }
  });
  themeObserver.observe(root(), { attributes: true, attributeFilter: ['data-theme', 'data-tone'], attributeOldValue: true });
  return () => {
    unsub();
    themeObserver.disconnect();
    window.clearTimeout(fadeTimer);
    root().removeAttribute('data-theme-fade');
    if (flipAnim) flipAnim.cancel();
    flipAnim = null;
  };
}
