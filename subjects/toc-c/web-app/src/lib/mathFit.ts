/* ---------------------------------------------------------- display math fit
   Safety net for long display equations. When an equation is wider than its
   box, its .katex element gets a smaller font-size (not a transform, so the
   line height follows) until it fits, down to FLOOR of the normal size. Only
   below that floor does the box scroll, and then it gets the class
   .is-overflow (a soft fade on the edge that has more to show, see
   styles.css). When there is room again the size is reset.

   Work is batched: a ResizeObserver marks boxes whose width changed, and one
   pass per animation frame (after a short debounce) does all writes, then all
   reads, then all writes again, so there is no read/write interleaving.

   Only boxes that are drawn are measured: a box in a notes unit far from the
   screen (lib/units.ts, content-visibility) or in a parked view waits in
   `pending` until its unit comes near or its view is shown, because reading
   its width would make the browser lay out that whole unit. */

import { settings, ui } from './store';
import { isRendered, onUnitsNear } from './units';

const FLOOR = 0.78;
const SLACK = 0.985; // stay a little under the exact fit so no 1px scrollbar appears
const SELECTOR = '.math-block, .math-inline-display';

interface State {
  width: number; // last observed content width
  scale: number; // 1 when not scaled
}

const state = new WeakMap<HTMLElement, State>();
const scrollWatched = new WeakSet<HTMLElement>();
const dirty = new Set<HTMLElement>();
const pending = new Set<HTMLElement>(); // waiting until the box is drawn
let timer: number | undefined;
let frame = 0;

function schedule(delay: number) {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(run);
  }, delay);
}

function updateEdges(box: HTMLElement) {
  const max = box.scrollWidth - box.clientWidth;
  box.classList.toggle('is-scrolled', box.scrollLeft > 1);
  box.classList.toggle('is-end', box.scrollLeft >= max - 1);
}

function watchScroll(box: HTMLElement) {
  if (scrollWatched.has(box)) return;
  scrollWatched.add(box);
  box.addEventListener('scroll', () => updateEdges(box), { passive: true });
}

function run() {
  const boxes: HTMLElement[] = [];
  for (const b of dirty) {
    if (!b.isConnected) continue;
    if (isRendered(b)) boxes.push(b);
    else pending.add(b);
  }
  dirty.clear();
  if (boxes.length === 0) return;

  // 1. write: undo earlier scaling so the natural width can be measured
  for (const box of boxes) {
    const st = state.get(box);
    if (st && st.scale !== 1) {
      const kx = box.querySelector<HTMLElement>('.katex');
      if (kx) kx.style.fontSize = '';
      st.scale = 1;
    }
  }

  // 2. read: natural width against the room available
  const plans: { box: HTMLElement; kx: HTMLElement | null; scale: number; em: number; over: boolean }[] = [];
  for (const box of boxes) {
    const avail = box.clientWidth;
    const kx = box.querySelector<HTMLElement>('.katex');
    if (avail === 0 || !kx) {
      // hidden for now (collapsed solution, other view): the observer fires again when shown
      plans.push({ box, kx: null, scale: 1, em: 1, over: false });
      continue;
    }
    const need = box.scrollWidth;
    if (need <= avail + 1) {
      plans.push({ box, kx, scale: 1, em: 1, over: false });
      continue;
    }
    const cs = getComputedStyle(box);
    const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const fit = (Math.max(1, avail - pad) / Math.max(1, need - pad)) * SLACK;
    const scale = Math.max(FLOOR, Math.min(1, fit));
    const own = parseFloat(getComputedStyle(kx).fontSize) || 16;
    const parent = kx.parentElement ? parseFloat(getComputedStyle(kx.parentElement).fontSize) || 16 : 16;
    plans.push({ box, kx, scale, em: own / parent, over: fit < FLOOR });
  }

  // 3. write: apply the scale (in em, so later text size steps keep the ratio)
  for (const p of plans) {
    const st = state.get(p.box);
    if (st) st.scale = p.scale;
    if (p.kx && p.scale < 1) p.kx.style.fontSize = `${(p.em * p.scale).toFixed(4)}em`;
    p.box.classList.toggle('is-overflow', p.over);
    if (p.over) {
      watchScroll(p.box);
      updateEdges(p.box);
    } else {
      p.box.classList.remove('is-scrolled', 'is-end');
    }
  }
}

let started = false;

export function startMathFit(root: HTMLElement): () => void {
  if (started || typeof ResizeObserver === 'undefined') return () => {};
  started = true;

  const ro = new ResizeObserver((entries) => {
    let any = false;
    for (const e of entries) {
      const box = e.target as HTMLElement;
      const w = Math.round(e.contentRect.width);
      const st = state.get(box);
      if (!st) continue;
      // height changes come from our own scaling: only width matters
      if (st.width === w) continue;
      st.width = w;
      // no width: hidden for now (collapsed solution, a unit or view that is
      // not drawn); the observer fires again once it has one
      if (w === 0) continue;
      dirty.add(box);
      any = true;
    }
    if (any) schedule(60);
  });

  const observe = (scope: ParentNode) => {
    scope.querySelectorAll<HTMLElement>(SELECTOR).forEach((box) => {
      if (state.has(box)) return;
      state.set(box, { width: -1, scale: 1 });
      ro.observe(box);
    });
  };
  observe(root);

  // new content (practice view, revealed solutions) brings new equations
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      r.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        const el = n as HTMLElement;
        if (el.matches(SELECTOR)) observe(el.parentElement || root);
        else if (el.querySelector(SELECTOR)) observe(el);
      });
    }
  });
  mo.observe(root, { childList: true, subtree: true });

  const refitAll = () => {
    root.querySelectorAll<HTMLElement>(SELECTOR).forEach((box) => {
      if (state.has(box)) dirty.add(box);
    });
    schedule(30);
  };

  // boxes that waited: their unit came near, or their view is shown again
  const flush = (inside: (box: HTMLElement) => boolean) => {
    let any = false;
    for (const box of pending) {
      if (!box.isConnected) {
        pending.delete(box);
        continue;
      }
      if (!inside(box)) continue;
      pending.delete(box);
      dirty.add(box);
      any = true;
    }
    if (any) schedule(30);
  };
  const unsubUnits = onUnitsNear((units) => {
    if (!pending.size) return;
    const set = new Set(units);
    flush((box) => {
      const u = box.closest('.cv');
      return !!u && set.has(u);
    });
  });
  let view = ui.get().view;
  const unsubView = ui.subscribe(() => {
    const v = ui.get().view;
    if (v === view) return;
    view = v;
    if (pending.size) requestAnimationFrame(() => flush((box) => isRendered(box)));
  });
  // text size steps and late web fonts change the natural width, not the box width
  let fs = settings.get().fs;
  const unsub = settings.subscribe(() => {
    if (settings.get().fs === fs) return;
    fs = settings.get().fs;
    refitAll();
  });
  document.fonts?.ready.then(refitAll).catch(() => {});

  return () => {
    ro.disconnect();
    mo.disconnect();
    unsub();
    unsubUnits();
    unsubView();
    window.clearTimeout(timer);
    cancelAnimationFrame(frame);
    started = false;
  };
}
