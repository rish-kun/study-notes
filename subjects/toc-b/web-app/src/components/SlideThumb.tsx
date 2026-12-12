// One slide thumbnail that follows the slide colours (ratings/pdf-dark/final/
// SPEC.md, 3.4): the scrubber's hover thumbnail, the filmstrip of the large
// view and the slide link hover card. Original: the slide's own image, as
// before. Dark: no source at all until the dark thumbnail is made
// (lib/slideDarkUrl.ts, 384 px wide), then that image with data-dk, so a
// white original never flashes in as a placeholder. The box behind it is the
// dark paper meanwhile (slides.css, --sl-paper).
//
// Where the element is decides whether and how urgently its dark image is
// made (ratings/pdf-dark/impl/FILMSTRIP-FIX.md). Two IntersectionObservers per
// scrolling box (the filmstrip, or the viewport) tell three states apart:
//
//   in view   on screen: the job is wanted at TIER.inView, with the order
//             prop (its place in the strip) so the strip fills in left to right;
//   near      within 200 px of it: wanted at TIER.near, after every one on screen;
//   away      further: not wanted. The want is aborted, so a thumbnail swept
//             past is dropped before it is decoded (or stopped if it runs).
//
// A change of state wants the job again at the new rank, then aborts the old
// want, so the job is never let go in between. Once the image is there the
// element stops watching and holds the URL while it is mounted (retain,
// release). Unmount, a new slide or a new palette abort the want too.
//
// An original asked for with loading="lazy" (the filmstrip) gets its source
// only once it is near, the same way: the slides are data URIs, which a
// browser may load at once whatever loading says.

import { useLayoutEffect, useRef, useState } from 'react';
import type { ImgHTMLAttributes } from 'react';
import { SLIDES } from '../lib/slides';
import { TIER, darkUrl, peekDarkUrl, release, retain, useSlideLook } from '../lib/slideDarkUrl';

/* ------------------------------------------------------------ where it is */

const MARGIN = '200px';
type Seen = 'away' | 'near' | 'in';

// per scrolling box: an observer for near (the margin) and one for on screen,
// and how many elements they still watch (observers that watch nothing are
// dropped, so a closed filmstrip is not kept alive through its root)
interface Watcher { near: IntersectionObserver; view: IntersectionObserver; n: number }
const observers = new Map<Element | null, Watcher>();
// heard: which observers have reported on the element (1 near, 2 on screen);
// it is told nothing until both have, so a thumbnail on screen is never first
// asked for as near
interface Watch { near: boolean; view: boolean; heard: number; seen: Seen | null; fn: (s: Seen) => void }
const watched = new Map<Element, Watch>();

function unwatch(root: Element | null, el: Element): void {
  if (!watched.delete(el)) return;
  const o = observers.get(root);
  if (!o) return;
  o.near.unobserve(el);
  o.view.unobserve(el);
  if (--o.n > 0) return;
  o.near.disconnect();
  o.view.disconnect();
  observers.delete(root);
}

// The nearest ancestor that scrolls (the filmstrip), or null for the viewport.
function scroller(el: Element): Element | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const cs = getComputedStyle(p);
    if (/(auto|scroll)/.test(cs.overflowX + cs.overflowY)) return p;
  }
  return null;
}

// One observer's entries: update each element's flags, then tell the ones
// whose state changed, in the order the entries came (document order).
function seenChanged(entries: IntersectionObserverEntry[], which: 'near' | 'view'): void {
  const changed: Watch[] = [];
  for (const e of entries) {
    const w = watched.get(e.target);
    if (!w) continue;
    w[which] = e.isIntersecting;
    w.heard |= which === 'near' ? 1 : 2;
    if (w.heard !== 3) continue;
    const seen: Seen = w.view ? 'in' : w.near ? 'near' : 'away';
    if (seen !== w.seen) {
      w.seen = seen;
      if (!changed.includes(w)) changed.push(w);
    }
  }
  for (const w of changed) w.fn(w.seen!);
}

// Calls fn with el's state now (once the observers have looked) and at each
// change, until the returned stop function is called.
function watch(el: Element, fn: (s: Seen) => void): () => void {
  if (typeof IntersectionObserver !== 'function') {
    fn('in');
    return () => undefined;
  }
  const root = scroller(el);
  let o = observers.get(root);
  if (!o) {
    o = {
      near: new IntersectionObserver((es) => seenChanged(es, 'near'), { root, rootMargin: MARGIN }),
      view: new IntersectionObserver((es) => seenChanged(es, 'view'), { root }),
      n: 0,
    };
    observers.set(root, o);
  }
  watched.set(el, { near: false, view: false, heard: 0, seen: null, fn });
  o.n++;
  o.near.observe(el);
  o.view.observe(el);
  return () => unwatch(root, el);
}

/* ---------------------------------------------------------------- thumb */

export function SlideThumb(p: { k: string; order?: number } & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
  const { k, order = 0, ...rest } = p;
  const s = SLIDES[k];
  const look = useSlideLook(k);
  const ref = useRef<HTMLImageElement>(null);
  // the dark result for one slide and palette: a URL, or null (show the original)
  const [got, setGot] = useState<{ id: string; url: string | null } | null>(null);
  // an original asked for lazily: the slide whose source may be set (it came near)
  const [nearKey, setNearKey] = useState<string | null>(null);
  const lazy = rest.loading === 'lazy';
  const id = `${k}|${look.palette}`;

  // a layout effect: a thumbnail already in the cache is shown in the first
  // frame, not after one frame of empty paper (the scrubber's hover thumb)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!s || !el) return;
    if (!look.dk) {
      if (!lazy) return;
      let stop: () => void = () => undefined;
      stop = watch(el, (seen) => {
        if (seen === 'away') return;
        stop();
        setNearKey(k);
      });
      return () => stop();
    }
    let live = true;
    let mine = '';
    let stop: () => void = () => undefined;
    let ac: AbortController | null = null;
    let tier = -1; // the tier asked for, -1 when not wanted
    let took = false;
    const take = (url: string | null) => {
      // once only: a cache hit found on a change of state and the want still
      // out for the same job both bring the URL, which is held once
      if (!live || took) return;
      took = true;
      stop();
      ac = null; // whatever came, this want is done (its job settled)
      if (url) {
        retain(url);
        mine = url;
      }
      setGot({ id, url });
    };
    const ask = (seen: Seen) => {
      const t = seen === 'in' ? TIER.inView : seen === 'near' ? TIER.near : -1;
      if (!live || t === tier) return;
      const hit = peekDarkUrl(k, look.palette, 'thumb');
      if (hit) {
        take(hit);
        return;
      }
      const old = ac;
      tier = t;
      ac = null;
      if (t >= 0) {
        // the new want first, then the old one goes: the job is never let go in between
        const mineAc = new AbortController();
        ac = mineAc;
        void darkUrl(k, look.palette, 'thumb', mineAc.signal, { tier: t, order }).then((url) => {
          // a want given up (the thumbnail moved on) ignores its result: a
          // dropped job's null is not a slide that could not be made
          if (!mineAc.signal.aborted) take(url);
        });
      }
      old?.abort();
    };
    const hit = peekDarkUrl(k, look.palette, 'thumb');
    if (hit) take(hit);
    else stop = watch(el, ask);
    return () => {
      live = false;
      ac?.abort();
      stop();
      if (mine) release(mine);
      // a released URL may be revoked: never show it again from state
      setGot(null);
    };
  }, [k, look.dk, look.palette, order, lazy]);

  if (!s) return null;
  const ready = look.dk && got && got.id === id ? got : null;
  // dark: no source until the dark image is there; a null result falls back to the original.
  // original: its source, once near when it is lazy
  const src = !look.dk ? (!lazy || nearKey === k ? s.src : undefined) : ready ? ready.url || s.src : undefined;
  const dk = !!(ready && ready.url);
  // src, width and height first: the original's markup is the one it had before this component
  return <img ref={ref} src={src} width={s.w} height={s.h} {...rest} data-dk={dk ? '' : undefined} />;
}
