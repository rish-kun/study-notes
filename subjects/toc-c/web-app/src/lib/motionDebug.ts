/* ------------------------------------------------------------ motion debug
   A tool for people and agents who review the page through screenshots.
   Turned on with ?motion=debug (or motion=debug in the #hash), optionally
   with slow=N (1 to 20, default 8) and outline=1.

   - Slow motion: every CSS transition, CSS animation and Web Animation is
     played at 1/N speed (Animation.playbackRate), which stretches both the
     duration and the delay by N. The root gets data-motion-debug and the
     custom property --motion-slow: N.
   - Motion is forced on: rules inside @media (prefers-reduced-motion: reduce)
     are switched off for this page view, so the motion can be inspected.
   - A log panel (bottom right) lists every transition and animation with its
     real (1x) timing, and a "Running now" list with progress bars.
   - outline=1 draws a dashed outline on every element that is moving.
   - window.__motionLog holds the entries, window.__motionLogText() returns
     them as plain text.

   This module has no side effects until startMotionDebug() is called, so it
   costs nothing when the flag is off. */

export interface MotionEntry {
  /** ms since page load when the motion started */
  t: number;
  /** tag#id.class1.class2, plus ::before or ::after for pseudo elements */
  el: string;
  kind: 'transition' | 'animation' | 'web-animation';
  /** transition property, animation name, or Web Animation id or properties */
  name: string;
  /** transitioned property, null for animations */
  property: string | null;
  /** real duration in ms (before the slowdown) */
  duration: number;
  /** real delay in ms (before the slowdown) */
  delay: number;
  easing: string;
  iterations: number | 'infinite';
  /** how many firings of the same element and property were grouped (within 50 ms) */
  count: number;
  state: 'running' | 'finished' | 'cancelled';
  /** ms since page load when it ended or was cancelled */
  end: number | null;
  /** measured wall clock time from start to end, in ms (slowed) */
  elapsed: number | null;
  /** the same, divided by the slow factor: what it would have taken at 1x */
  elapsedAt1x: number | null;
}

export interface MotionOptions {
  slow: number;
  outline: boolean;
}

function param(name: string): string | null {
  const src = window.location.search + '&' + window.location.hash;
  const m = new RegExp('(?:^|[?#&])' + name + '=([^&#]*)', 'i').exec(src);
  return m ? decodeURIComponent(m[1]) : null;
}

export function readMotionOptions(): MotionOptions {
  const n = Number(param('slow'));
  const slow = Number.isFinite(n) && n >= 1 ? Math.min(20, n) : 8;
  const o = (param('outline') || '').toLowerCase();
  return { slow, outline: o === '1' || o === 'true' || o === 'yes' || o === 'on' };
}

const MAX_ENTRIES = 1000;
const MAX_ROWS = 40;
const GROUP_MS = 50;

interface Group {
  entry: MotionEntry;
  startWall: number;
  live: number;
  anyFinished: boolean;
}

interface Track {
  anim: Animation;
  group: Group;
  target: Element | null;
  ended: boolean;
}

let started = false;

export function startMotionDebug(opts: MotionOptions = readMotionOptions()): void {
  if (started || typeof document === 'undefined' || typeof document.getAnimations !== 'function') return;
  started = true;
  const factor = opts.slow;
  const root = document.documentElement;
  const log: MotionEntry[] = [];
  const tracked = new WeakSet<Animation>();
  const running = new Map<Animation, Track>();
  const lastGroup = new WeakMap<Element, Map<string, Group>>();
  const moving = new Map<Element, number>();
  const w = window as unknown as Record<string, unknown>;

  root.setAttribute('data-motion-debug', '');
  root.style.setProperty('--motion-slow', String(factor));
  if (opts.outline) root.setAttribute('data-motion-outline', '');

  /* ---- force motion on: switch off prefers-reduced-motion rules ---- */
  const reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reducedRules = 0;
  const walk = (rules: CSSRuleList) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSMediaRule && /prefers-reduced-motion\s*:\s*reduce/i.test(r.media.mediaText)) {
        try {
          r.media.mediaText = 'not all';
          reducedRules++;
        } catch {
          /* read-only media list: leave it */
        }
        continue;
      }
      const inner = (r as CSSGroupingRule).cssRules;
      if (inner) walk(inner);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      walk(sheet.cssRules);
    } catch {
      /* cross origin sheet: not readable */
    }
  }

  /* ---- panel ---- */
  const style = document.createElement('style');
  style.id = 'motion-debug-style';
  style.textContent = PANEL_CSS;
  document.head.appendChild(style);

  const panel = document.createElement('div');
  panel.id = 'motion-debug';
  panel.className = 'md-panel';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Motion debug log');
  const usePopover = typeof (panel as HTMLElement & { showPopover?: unknown }).showPopover === 'function';
  if (usePopover) panel.setAttribute('popover', 'manual');

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const head = el('div', 'md-head');
  const title = el('strong', 'md-title', 'Motion debug');
  const badge = el('span', 'md-badge', `slow x${factor}`);
  const headCount = el('span', 'md-count', '');
  const btnToggle = el('button', 'md-btn', 'Collapse');
  const btnClear = el('button', 'md-btn', 'Clear');
  const btnCopy = el('button', 'md-btn', 'Copy as text');
  for (const b of [btnToggle, btnClear, btnCopy]) b.type = 'button';
  btnToggle.setAttribute('aria-expanded', 'true');
  head.append(title, badge, headCount, btnToggle, btnClear, btnCopy);

  const body = el('div', 'md-body');
  const note = el('p', 'md-note');
  const reducedOn = !!reducedQuery?.matches;
  note.textContent =
    `Playback is ${factor}x slower; logged durations are real (1x). ` +
    `Motion forced on: ${reducedRules} reduced-motion rule${reducedRules === 1 ? '' : 's'} switched off` +
    (reducedOn ? ' (this device asks for reduced motion).' : '.') +
    (opts.outline ? ' Moving elements have a dashed outline.' : '');
  const runHead = el('p', 'md-run-head', 'Running now: 0');
  const runList = el('ul', 'md-run');
  const logHead = el('p', 'md-log-head', 'Log, newest first (time since page load)');
  const logList = el('ol', 'md-log');
  body.append(note, runHead, runList, logHead, logList);
  panel.append(head, body);
  document.body.appendChild(panel);
  if (usePopover) {
    try {
      panel.showPopover();
    } catch {
      /* not supported after all: it is still a fixed panel */
    }
  }

  let collapsed = false;
  btnToggle.addEventListener('click', () => {
    collapsed = !collapsed;
    panel.classList.toggle('is-collapsed', collapsed);
    btnToggle.textContent = collapsed ? 'Expand' : 'Collapse';
    btnToggle.setAttribute('aria-expanded', String(!collapsed));
    renderLog();
    renderRunning();
  });
  btnClear.addEventListener('click', () => {
    log.length = 0;
    renderLog();
  });
  btnCopy.addEventListener('click', () => {
    const text = logText();
    const done = (ok: boolean) => {
      btnCopy.textContent = ok ? 'Copied' : 'Copy failed';
      window.setTimeout(() => (btnCopy.textContent = 'Copy as text'), 1400);
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      panel.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
      btnCopy.focus();
      done(ok);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  });

  /* ---- describing animations ---- */
  const describe = (target: Element | null, pseudo: string | null): string => {
    if (!target) return '(no target)';
    let s = target.tagName.toLowerCase();
    if (target.id) s += '#' + target.id;
    const cls = target.getAttribute('class') || '';
    for (const c of cls.split(/\s+/).filter(Boolean).slice(0, 2)) s += '.' + c;
    return pseudo ? s + pseudo : s;
  };

  const fmt = (ms: number | null) => (ms === null ? '?' : `${Math.round(ms)}ms`);

  const entryText = (e: MotionEntry): string => {
    const what = e.kind === 'transition' ? `transition ${e.name}` : `${e.kind} ${e.name}`;
    const iter = e.iterations === 1 ? '' : ` iterations ${e.iterations}`;
    const grp = e.count > 1 ? ` [x${e.count}]` : '';
    let tail: string;
    if (e.state === 'running') tail = 'running';
    else tail = `${e.state === 'finished' ? 'end' : 'CANCEL'} +${fmt(e.end)}, ${fmt(e.elapsed)} wall (${fmt(e.elapsedAt1x)} at 1x)`;
    return `+${fmt(e.t)}  ${e.el}  ${what}  dur ${fmt(e.duration)}  delay ${fmt(e.delay)}  ${e.easing}${iter}${grp}  -> ${tail}`;
  };

  interface Progress {
    pct: number;
    phase: string;
  }
  const progressOf = (anim: Animation): Progress => {
    const ct = anim.effect?.getComputedTiming();
    if (!ct) return { pct: 0, phase: '?' };
    const local = typeof ct.localTime === 'number' ? ct.localTime : 0;
    const delay = ct.delay || 0;
    const active = typeof ct.activeDuration === 'number' ? ct.activeDuration : Number(ct.activeDuration) || 0;
    const paused = anim.playState === 'paused' ? ' paused' : '';
    if (local < delay) return { pct: 0, phase: 'delay' + paused };
    if (!Number.isFinite(active)) {
      return { pct: Math.round((ct.progress || 0) * 100), phase: `iteration ${(ct.currentIteration || 0) + 1}${paused}` };
    }
    if (active <= 0) return { pct: 100, phase: 'running' + paused };
    return { pct: Math.round(Math.min(1, Math.max(0, (local - delay) / active)) * 100), phase: 'running' + paused };
  };

  const runningText = (): string[] =>
    [...running.values()].map((tr) => {
      const p = progressOf(tr.anim);
      const e = tr.group.entry;
      return `${String(p.pct).padStart(3)}%  ${p.phase}  ${e.el}  ${e.kind === 'transition' ? 'transition' : e.kind} ${e.name}`;
    });

  const logText = (): string => {
    const lines = [
      `Motion log: slow x${factor}, outline ${opts.outline ? 'on' : 'off'}, ` +
        `reduced-motion rules switched off: ${reducedRules}${reducedOn ? ' (device asks for reduced motion)' : ''}.`,
      'Times are ms since page load. Durations and delays are real (1x); "wall" is measured at the slowed speed.',
      `Running now: ${running.size}`,
      ...runningText().map((l) => '  ' + l),
      `Entries (${log.length}, oldest first):`,
      ...log.map((e) => '  ' + entryText(e)),
    ];
    return lines.join('\n');
  };

  /* ---- rendering ---- */
  let logDirty = false;
  const renderLog = () => {
    logDirty = false;
    if (collapsed) return;
    const rows = log.slice(-MAX_ROWS).reverse();
    const frag = document.createDocumentFragment();
    for (const e of rows) {
      const li = el('li', 'md-row md-' + e.state);
      const a = el('div', 'md-l1');
      a.append(el('span', 'md-t', `+${fmt(e.t)}`), el('span', 'md-el', e.el));
      if (e.count > 1) a.append(el('span', 'md-x', `x${e.count}`));
      const what = e.kind === 'transition' ? `transition ${e.name}` : `${e.kind} ${e.name}`;
      const iter = e.iterations === 1 ? '' : `, iterations ${e.iterations}`;
      const b = el('div', 'md-l2', `${what}  ${fmt(e.duration)} delay ${fmt(e.delay)}  ${e.easing}${iter}`);
      const c = el(
        'div',
        'md-l3',
        e.state === 'running'
          ? 'running'
          : `${e.state === 'finished' ? 'end' : 'cancel'} +${fmt(e.end)}, took ${fmt(e.elapsed)} (${fmt(e.elapsedAt1x)} at 1x)`,
      );
      li.append(a, b, c);
      frag.append(li);
    }
    logList.replaceChildren(frag);
    if (log.length === 0) logList.append(el('li', 'md-empty', 'Nothing has moved yet.'));
  };
  const queueLog = () => {
    if (logDirty) return;
    logDirty = true;
    requestAnimationFrame(renderLog);
  };

  const renderRunning = () => {
    const n = running.size;
    runHead.textContent = `Running now: ${n}`;
    headCount.textContent = n ? `${n} running` : '';
    if (collapsed) return;
    const frag = document.createDocumentFragment();
    for (const tr of running.values()) {
      const p = progressOf(tr.anim);
      const e = tr.group.entry;
      const li = el('li', 'md-run-row');
      const label = el('div', 'md-run-label');
      label.append(
        el('span', 'md-pct', `${p.pct}%`),
        el('span', 'md-el', e.el),
        el('span', 'md-what', `${e.kind === 'transition' ? '' : e.kind + ' '}${e.name} (${p.phase})`),
      );
      const bar = el('div', 'md-bar');
      const fill = el('div', 'md-fill');
      fill.style.width = p.pct + '%';
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-valuenow', String(p.pct));
      bar.append(fill);
      li.append(label, bar);
      frag.append(li);
    }
    runList.replaceChildren(frag);
  };

  let ticking = false;
  const tick = () => {
    renderRunning();
    if (running.size > 0) requestAnimationFrame(tick);
    else ticking = false;
  };
  const startTicking = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(tick);
  };

  /* ---- outline marks ---- */
  const mark = (t: Element | null, d: number) => {
    if (!opts.outline || !t) return;
    const n = (moving.get(t) || 0) + d;
    if (n > 0) {
      moving.set(t, n);
      if (d > 0 && n === 1) t.setAttribute('data-motion-moving', '');
    } else {
      moving.delete(t);
      t.removeAttribute('data-motion-moving');
    }
  };

  /* ---- tracking ---- */
  const finish = (tr: Track, how: 'finished' | 'cancelled') => {
    if (tr.ended) return;
    tr.ended = true;
    running.delete(tr.anim);
    mark(tr.target, -1);
    const g = tr.group;
    if (how === 'finished') g.anyFinished = true;
    g.live--;
    if (g.live <= 0) {
      const now = performance.now();
      const e = g.entry;
      e.state = g.anyFinished ? 'finished' : 'cancelled';
      e.end = now;
      e.elapsed = now - g.startWall;
      e.elapsedAt1x = e.elapsed / factor;
    }
    queueLog();
    renderRunning();
  };

  const register = (anim: Animation) => {
    if (tracked.has(anim)) return;
    tracked.add(anim);
    const effect = anim.effect as KeyframeEffect | null;
    if (!effect) return;
    const target = effect.target ?? null;
    if (target && panel.contains(target)) return; // the panel itself
    if (anim.playState === 'finished' || anim.playState === 'idle') return; // already over (fill: forwards)

    try {
      anim.playbackRate = anim.playbackRate / factor;
    } catch {
      /* ignore: logging still works */
    }

    const a = anim as Animation & { transitionProperty?: string; animationName?: string };
    let kind: MotionEntry['kind'];
    let name: string;
    let property: string | null = null;
    let frames: ComputedKeyframe[] = [];
    try {
      frames = effect.getKeyframes();
    } catch {
      frames = [];
    }
    // an element can name its CSS motion for the log (data-motion-id, for
    // example the side panel's reset transitions, lib/panel.ts)
    const named = target instanceof Element ? target.getAttribute('data-motion-id') : null;
    if (typeof a.transitionProperty === 'string') {
      kind = 'transition';
      property = a.transitionProperty;
      name = named || property;
    } else if (typeof a.animationName === 'string') {
      kind = 'animation';
      name = named || a.animationName;
    } else {
      kind = 'web-animation';
      const props = new Set<string>();
      for (const f of frames) for (const k of Object.keys(f)) if (!/^(offset|computedOffset|easing|composite)$/.test(k)) props.add(k);
      name = anim.id || [...props].join(',') || '(keyframes)';
    }

    const timing = effect.getTiming();
    const duration = typeof timing.duration === 'number' ? timing.duration : 0;
    const delay = timing.delay || 0;
    let easing = timing.easing || 'linear';
    if (easing === 'linear' && frames[0]?.easing && frames[0].easing !== 'linear') easing = frames[0].easing;
    const iterations = timing.iterations === Infinity ? 'infinite' : (timing.iterations ?? 1);
    const pseudo = effect.pseudoElement || null;
    const desc = describe(target, pseudo);
    const now = performance.now();

    // group the same element and property firing again within 50 ms
    const key = kind + '|' + name + '|' + (pseudo || '');
    let group: Group | undefined;
    if (target) {
      let byKey = lastGroup.get(target);
      if (!byKey) lastGroup.set(target, (byKey = new Map()));
      const prev = byKey.get(key);
      if (prev && now - prev.startWall <= GROUP_MS && log.includes(prev.entry)) {
        group = prev;
        group.entry.count++;
        group.live++;
        group.entry.state = 'running';
        group.entry.end = group.entry.elapsed = group.entry.elapsedAt1x = null;
      }
    }
    if (!group) {
      const entry: MotionEntry = {
        t: now,
        el: desc,
        kind,
        name,
        property,
        duration,
        delay,
        easing,
        iterations,
        count: 1,
        state: 'running',
        end: null,
        elapsed: null,
        elapsedAt1x: null,
      };
      group = { entry, startWall: now, live: 1, anyFinished: false };
      log.push(entry);
      if (log.length > MAX_ENTRIES) log.splice(0, log.length - MAX_ENTRIES);
      if (target) lastGroup.get(target)!.set(key, group);
    }

    const tr: Track = { anim, group, target, ended: false };
    running.set(anim, tr);
    mark(target, 1);
    anim.addEventListener('finish', () => finish(tr, 'finished'));
    anim.addEventListener('cancel', () => finish(tr, 'cancelled'));
    // a CSS animation or transition removed with its element sends no event
    anim.finished.then(
      () => finish(tr, 'finished'),
      () => finish(tr, 'cancelled'),
    );
    queueLog();
    startTicking();
  };

  const scan = () => {
    let list: Animation[];
    try {
      list = document.getAnimations();
    } catch {
      return;
    }
    for (const anim of list) register(anim);
  };
  let scanQueued = false;
  const queueScan = () => {
    if (scanQueued) return;
    scanQueued = true;
    queueMicrotask(() => {
      scanQueued = false;
      scan();
    });
  };

  // CSS transitions and animations announce themselves; hover and focus can start
  // them without any DOM change, so those events also trigger a look
  for (const type of ['transitionrun', 'transitionstart', 'animationstart', 'pointerover', 'pointerout', 'focusin', 'focusout']) {
    document.addEventListener(type, queueScan, { capture: true, passive: true });
  }

  // class, style and attribute changes start most motion: look right away, before
  // a frame has played at full speed
  const mo = new MutationObserver((records) => {
    let relevant = false;
    let dialogOpened = false;
    for (const r of records) {
      const t = r.target as Element;
      if (panel === t || panel.contains(t)) continue;
      if (r.type === 'attributes') {
        if (r.attributeName === 'data-motion-moving') continue;
        if (r.attributeName === 'open' && t.tagName === 'DIALOG' && t.hasAttribute('open')) dialogOpened = true;
      }
      relevant = true;
    }
    if (relevant) scan();
    // a modal dialog goes to the top layer above the panel: lift the panel back on top.
    // It stays inert while the dialog is open, so the dialog keeps its focus trap.
    if (dialogOpened && usePopover && panel.matches(':popover-open')) {
      try {
        panel.hidePopover();
        panel.showPopover();
      } catch {
        /* keep it where it is */
      }
    }
  });
  mo.observe(root, { subtree: true, childList: true, attributes: true });

  // Web Animations made from script
  const origAnimate = Element.prototype.animate;
  Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
    const anim = origAnimate.apply(this, args);
    // after the caller's own statements, so an id set with anim.id right
    // after animate() is the logged name (still before any frame)
    queueMicrotask(() => register(anim));
    return anim;
  } as Element['animate'];

  w.__motionLog = log;
  w.__motionLogText = logText;
  w.__motionDebug = { slow: factor, outline: opts.outline, reducedMotionRulesDisabled: reducedRules };

  scan();
  renderLog();
  renderRunning();
}

/* Styles for the panel and the outline marks. Injected only in debug mode.
   The panel uses the page's theme tokens, with fallbacks, so it reads in the
   light and the dark theme. */
const PANEL_CSS = `
.md-panel {
  position: fixed;
  inset: auto max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) auto;
  z-index: 2147483000;
  box-sizing: border-box;
  width: 460px;
  max-width: calc(100vw - 16px);
  max-height: min(62vh, 640px);
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--text-muted, #777);
  border-radius: 8px;
  background: var(--surface, #fff);
  color: var(--text, #111);
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
  font: 12px/1.4 ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  text-align: left;
}
.md-panel, .md-panel * {
  transition: none !important;
  animation: none !important;
}
.md-panel.is-collapsed {
  width: auto;
}
.md-panel.is-collapsed .md-body {
  display: none;
}
.md-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  padding: 6px 8px;
  border-bottom: 1px solid var(--border, #ccc);
  background: var(--surface-2, #f2f2f2);
}
.md-panel.is-collapsed .md-head {
  border-bottom: 0;
}
.md-title {
  font-weight: 700;
}
.md-badge {
  padding: 0 5px;
  border-radius: 4px;
  background: var(--amber-soft, #f8efdb);
  color: var(--text, #111);
  border: 1px solid var(--amber, #b7791f);
}
.md-count {
  color: var(--accent, #1f5f8b);
  font-weight: 700;
}
.md-btn {
  margin: 0;
  padding: 2px 8px;
  min-height: 24px;
  border: 1px solid var(--border, #ccc);
  border-radius: 5px;
  background: var(--surface, #fff);
  color: var(--text, #111);
  font: inherit;
  cursor: pointer;
}
.md-head .md-btn:first-of-type {
  margin-left: auto;
}
.md-btn:hover {
  background: var(--accent-soft, #e5eef5);
}
.md-btn:focus-visible {
  outline: 2px solid var(--accent, #1f5f8b);
  outline-offset: 1px;
}
.md-body {
  overflow: auto;
  padding: 6px 8px 8px;
  overscroll-behavior: contain;
}
.md-note {
  margin: 0 0 6px;
  color: var(--text-muted, #555);
}
.md-run-head,
.md-log-head {
  margin: 6px 0 4px;
  font-weight: 700;
}
.md-run,
.md-log {
  margin: 0;
  padding: 0;
  list-style: none;
}
.md-run-row {
  margin: 0 0 5px;
}
.md-run-label {
  display: flex;
  flex-wrap: wrap;
  gap: 0 8px;
}
.md-pct {
  min-width: 4ch;
  font-weight: 700;
  color: var(--accent, #1f5f8b);
}
.md-bar {
  height: 6px;
  margin-top: 2px;
  border-radius: 3px;
  background: var(--surface-2, #eee);
  border: 1px solid var(--border, #ccc);
  overflow: hidden;
}
.md-fill {
  height: 100%;
  background: var(--accent, #1f5f8b);
}
.md-row {
  padding: 4px 0;
  border-top: 1px solid var(--border, #ddd);
  overflow-wrap: anywhere;
}
.md-l1 {
  display: flex;
  flex-wrap: wrap;
  gap: 0 8px;
}
.md-t {
  color: var(--text-muted, #555);
}
.md-el {
  font-weight: 700;
}
.md-x {
  padding: 0 4px;
  border-radius: 3px;
  background: var(--violet-soft, #eeebf7);
}
.md-l2 {
  color: var(--text, #111);
}
.md-l3 {
  color: var(--text-muted, #555);
}
.md-running .md-l3 {
  color: var(--accent, #1f5f8b);
  font-weight: 700;
}
.md-finished .md-l3 {
  color: var(--ok, #2e7d4f);
}
.md-cancelled .md-l3 {
  color: var(--warn, #b23b3b);
  font-weight: 700;
}
.md-empty {
  color: var(--text-muted, #555);
}
[data-motion-outline] [data-motion-moving] {
  outline: 1px dashed #d6247a !important;
  outline-offset: 0 !important;
}
@media print {
  .md-panel {
    display: none !important;
  }
  [data-motion-outline] [data-motion-moving] {
    outline: none !important;
  }
}
`;
