// Node test for the URL cache and the job queue of the dark slides pipeline
// (lib/slideDarkCache.ts and lib/slideDarkQueue.ts, used by
// lib/slideDarkUrl.ts; ratings/pdf-dark/final/SPEC.md, 3.3 and WP3 acceptance
// 1; ratings/pdf-dark/impl/PERF-FIX.md). Run with plain node (v23.6 or newer
// strips the types):
//
//   node web-app/src/lib/slideDarkUrl.check.ts
//
// The pipeline itself (decode, canvas, pass, BMP) needs a browser and is left
// to the browser checks of the spec (section 8). This covers the cache:
// eviction order, no revoke while an element shows a URL, revoke on the last
// release after eviction, one shared promise per id in flight, a null result
// that is not cached, and forget. And the queue: one job at a time, newest
// urgent first, warm jobs only when idle and at most warmMax, a job nobody
// wants dropped before it runs or stopped while running, shared wants, and
// fast stepping that makes only the slide stepped to. And the ranks of the
// filmstrip (ratings/pdf-dark/impl/FILMSTRIP-FIX.md): a slide first, then the
// thumbnails on screen in strip order, then the near ones; the best rank of
// several wants; a thumbnail re-ranked without being dropped, swept away and
// dropped or stopped; warm jobs never ahead of a thumbnail; and a sweep of a
// 62 slide strip. Exits 1 if any case fails.

import { createUrlCache } from './slideDarkCache.ts';
import { TIER, createJobQueue } from './slideDarkQueue.ts';

let failed = 0;
let passed = 0;
function eq(name: string, got: unknown, want: unknown) {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  if (g === w) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}: got ${g}, want ${w}`);
  }
}

// A cache of max entries whose revoke calls are recorded, and a make() that
// hands out URLs "u1", "u2", ... in order.
function setup(max: number) {
  const revoked: string[] = [];
  const c = createUrlCache(max, (u) => revoked.push(u));
  let n = 0;
  const mk = () => () => Promise.resolve(`u${++n}`);
  return { c, revoked, mk };
}

/* ------------------------------------------------------- eviction order */
{
  const { c, revoked, mk } = setup(3);
  eq('a', await c.load('a', mk()), 'u1');
  eq('b', await c.load('b', mk()), 'u2');
  eq('c', await c.load('c', mk()), 'u3');
  // a hit does not make a new URL
  eq('a hit', await c.load('a', mk()), 'u1');
  eq('no revoke yet', revoked, []);
  // the hit moved a to the newest end, so b is the oldest
  eq('d', await c.load('d', mk()), 'u4');
  eq('LRU drops b (the oldest after a was used)', revoked, ['u2']);
  eq('b gone', c.peek('b'), null);
  // peek also counts as a use
  eq('peek c', c.peek('c'), 'u3');
  await c.load('e', mk());
  eq('then a goes (c was peeked)', revoked, ['u2', 'u1']);
  eq('stats', c.stats(), { entries: 3, live: 3 });
  // a request after eviction makes a new URL
  eq('b again is new', await c.load('b', mk()), 'u6');
}

/* --------------------------------------------- retained URLs and release */
{
  const { c, revoked, mk } = setup(2);
  const a = (await c.load('a', mk())) as string;
  eq('retain known', c.retain(a), true);
  eq('retain twice', c.retain(a), true);
  await c.load('b', mk());
  await c.load('c', mk()); // a leaves the map
  eq('evicted while shown: not revoked', revoked, []);
  eq('a not in the map', c.peek('a'), null);
  eq('live counts the shown one', c.stats(), { entries: 2, live: 3 });
  eq('first release', c.release(a), true);
  eq('still shown once: not revoked', revoked, []);
  eq('last release', c.release(a), true);
  eq('revoked on the last release', revoked, ['u1']);
  eq('released after revoke: unknown', c.release(a), false);
  eq('retain after revoke: unknown', c.retain(a), false);
  eq('retain foreign', c.retain('blob:other'), false);
  eq('release foreign', c.release('blob:other'), false);
  // release of a URL still in the map frees nothing
  const b = c.peek('b') as string;
  c.retain(b);
  c.release(b);
  eq('released but in the map: kept', revoked, ['u1']);
  eq('b still cached', c.peek('b'), b);
  // and when it leaves the map later with count 0, it is revoked at once
  await c.load('d', mk());
  await c.load('e', mk());
  eq('evicted with count 0: revoked at once', revoked.includes(b), true);
}

/* --------------------------------------------------- shared in flight */
{
  const { c } = setup(4);
  let calls = 0;
  let open: (u: string | null) => void = () => {};
  const slow = () => {
    calls++;
    return new Promise<string | null>((res) => (open = res));
  };
  const p1 = c.load('a', slow);
  const p2 = c.load('a', slow);
  eq('one job for two requests', calls, 1);
  eq('the same promise', p1 === p2, true);
  eq('pending', c.pending('a'), true);
  eq('nothing to peek yet', c.peek('a'), null);
  open('blob:a');
  eq('both get it', [await p1, await p2], ['blob:a', 'blob:a']);
  eq('not pending after', c.pending('a'), false);
  eq('cached after', c.peek('a'), 'blob:a');
  // a failed job is not cached and not left in flight
  let threw = false;
  try {
    await c.load('x', () => Promise.reject(new Error('decode')));
  } catch {
    threw = true;
  }
  eq('rejection passes through', threw, true);
  eq('rejected: not pending', c.pending('x'), false);
  eq('rejected: not cached', c.peek('x'), null);
}

/* ------------------------------------------------------- null results */
{
  const { c, revoked } = setup(2);
  let calls = 0;
  const none = () => {
    calls++;
    return Promise.resolve(null);
  };
  eq('null passes through', await c.load('a', none), null);
  eq('null not cached', c.peek('a'), null);
  eq('null takes no slot', c.stats(), { entries: 0, live: 0 });
  await c.load('a', none);
  eq('null asked again', calls, 2);
  eq('then a URL', await c.load('a', () => Promise.resolve('blob:a')), 'blob:a');
  eq('cached', c.peek('a'), 'blob:a');
  eq('nothing revoked', revoked, []);
}

/* -------------------------------------------- the same id made again
   (a URL replaced in its slot while shown stays alive until released) */
{
  const { c, revoked } = setup(3);
  const u = (await c.load('a', () => Promise.resolve('blob:1'))) as string;
  c.retain(u);
  // force a second job for the same id: evict, then load again
  await c.load('b', () => Promise.resolve('blob:b'));
  await c.load('c', () => Promise.resolve('blob:c'));
  await c.load('d', () => Promise.resolve('blob:d'));
  eq('old a not revoked while shown', revoked, []);
  eq('new a', await c.load('a', () => Promise.resolve('blob:2')), 'blob:2');
  c.release(u);
  eq('old a revoked on release', revoked.includes('blob:1'), true);
  eq('new a kept', c.peek('a'), 'blob:2');
}

/* ------------------------------------------------------------ forget */
{
  const { c } = setup(4);
  let open1: (u: string | null) => void = () => {};
  const p1 = c.load('a', () => new Promise((r) => (open1 = r)));
  c.forget('a');
  eq('forgotten: not pending', c.pending('a'), false);
  let open2: (u: string | null) => void = () => {};
  const p2 = c.load('a', () => new Promise((r) => (open2 = r)));
  eq('a new job after forget', p1 !== p2, true);
  open1(null);
  eq('the old job settles null', await p1, null);
  eq('the new job is still in flight', c.pending('a'), true);
  open2('blob:a2');
  eq('the new job gives its URL', await p2, 'blob:a2');
  eq('and it is cached', c.peek('a'), 'blob:a2');
  // a forgotten job that still makes a URL: cached, never lost
  const p3 = c.load('b', () => Promise.resolve('blob:b'));
  c.forget('b');
  eq('forgotten URL passes through', await p3, 'blob:b');
  eq('forgotten URL cached', c.peek('b'), 'blob:b');
}

/* ------------------------------------------------------------- the queue */

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

// A queue whose jobs end when the check says so: done(id, url) ends the
// running job; idle() runs the idle callback the queue asked for.
function q(warmMax = 4) {
  const started: string[] = [];
  const dropped: string[] = [];
  let idleFn: (() => void) | null = null;
  const ends = new Map<string, (u: string | null) => void>();
  const alives = new Map<string, () => boolean>();
  const jq = createJobQueue<{ id: string; throws?: boolean }>({
    make: (d, alive) => {
      started.push(d.id);
      alives.set(d.id, alive);
      if (d.throws) throw new Error('bad slide');
      return new Promise((r) => ends.set(d.id, r));
    },
    idle: (fn) => (idleFn = fn),
    warmMax,
    onDrop: (id) => dropped.push(id),
  });
  return {
    jq,
    started,
    dropped,
    alive: (id: string) => alives.get(id)?.() ?? null,
    async done(id: string, url: string | null = `blob:${id}`) {
      ends.get(id)?.(url);
      await tick();
    },
    async idle() {
      const f = idleFn;
      idleFn = null;
      f?.();
      await tick();
    },
    idleAsked: () => idleFn !== null,
  };
}
const add = (x: ReturnType<typeof q>, id: string, warm = false, signal?: AbortSignal) => {
  const p = x.jq.add(id, { id }, warm);
  if (!warm) x.jq.want(id, signal);
  return p;
};

{
  // one at a time, the newest urgent first
  const x = q();
  const pa = add(x, 'a');
  add(x, 'b');
  add(x, 'c');
  eq('the first runs at once, alone', x.started, ['a']);
  await x.done('a');
  eq('a resolves its URL', await pa, 'blob:a');
  eq('then the newest urgent', x.started, ['a', 'c']);
  await x.done('c');
  eq('then the next', x.started, ['a', 'c', 'b']);
  await x.done('b');
  eq('made 3', x.jq.stats().made, 3);
  eq('nothing left', x.jq.stats().queued, 0);
}
{
  // a waiting job nobody wants any more is dropped, never made
  const x = q();
  add(x, 'a');
  const ac = new AbortController();
  const pb = add(x, 'b', false, ac.signal);
  ac.abort();
  eq('dropped b resolves null', await pb, null);
  eq('onDrop told', x.dropped, ['b']);
  eq('b gone', x.jq.has('b'), false);
  await x.done('a');
  eq('b never started', x.started, ['a']);
  eq('counted dropped', x.jq.stats().dropped, 1);
}
{
  // a running job let go sees alive() false and stops; its null is a stop
  const x = q();
  const ac = new AbortController();
  const pa = add(x, 'a', false, ac.signal);
  eq('alive while wanted', x.alive('a'), true);
  ac.abort();
  eq('alive() false once let go', x.alive('a'), false);
  await x.done('a', null);
  eq('stopped job resolves null', await pa, null);
  eq('stopped counted', x.jq.stats().stopped, 1);
  eq('stopped job: onDrop told', x.dropped, ['a']);
}
{
  // two wanters: one letting go keeps it; a want with no signal keeps it for good
  const x = q();
  add(x, 'a');
  const a1 = new AbortController(), a2 = new AbortController();
  const pb = add(x, 'b', false, a1.signal);
  x.jq.want('b', a2.signal);
  a1.abort();
  eq('still wanted by the other', x.jq.has('b'), true);
  const pc = add(x, 'c', false, new AbortController().signal);
  x.jq.want('c');
  const c1 = new AbortController();
  x.jq.want('c', c1.signal);
  c1.abort();
  eq('kept by a want without a signal', x.jq.has('c'), true);
  await x.done('a');
  await x.done('c');
  await x.done('b');
  eq('both made', [await pb, await pc], ['blob:b', 'blob:c']);
  // an aborted signal adds no want
  const ab = new AbortController();
  ab.abort();
  const pd = x.jq.add('d', { id: 'd' }, false);
  x.jq.want('d', ab.signal);
  eq('an aborted signal: runs (it was added) but holds nothing', x.started.at(-1), 'd');
  await x.done('d');
  eq('d made', await pd, 'blob:d');
}
{
  // a running job let go and wanted again carries on
  const x = q();
  const a1 = new AbortController();
  const pa = add(x, 'a', false, a1.signal);
  a1.abort();
  x.jq.want('a', new AbortController().signal);
  eq('alive again', x.alive('a'), true);
  await x.done('a');
  eq('made after all', await pa, 'blob:a');
}
{
  // warm jobs: only when idle, at most warmMax, the oldest dropped
  const x = q(2);
  const w1 = add(x, 'w1', true);
  add(x, 'w2', true);
  eq('warm: nothing runs before idle', x.started, []);
  eq('an idle callback is asked for', x.idleAsked(), true);
  add(x, 'w3', true);
  eq('the oldest warm job dropped', await w1, null);
  eq('dropped w1', x.dropped, ['w1']);
  eq('two warm waiting', x.jq.stats().queued, 2);
  await x.idle();
  eq('idle runs the oldest left', x.started, ['w2']);
  await x.done('w2');
  eq('the next warm waits for idle again', x.started, ['w2']);
  await x.idle();
  eq('then w3', x.started, ['w2', 'w3']);
  await x.done('w3');
}
{
  // a warm job an element waits for jumps the queue; let go, it is warm again
  const x = q(4);
  add(x, 'a');
  add(x, 'w1', true);
  add(x, 'w2', true);
  const ac = new AbortController();
  x.jq.want('w2', ac.signal);
  eq('wanted warm job is urgent', x.jq.stats().urgent, 1);
  ac.abort();
  eq('let go: warm again, not dropped', [x.jq.has('w2'), x.jq.stats().urgent], [true, 0]);
  const ac2 = new AbortController();
  x.jq.want('w1', ac2.signal);
  await x.done('a');
  eq('the wanted one runs next, without idle', x.started, ['a', 'w1']);
  await x.done('w1');
  await x.idle();
  eq('then the warm one when idle', x.started, ['a', 'w1', 'w2']);
  await x.done('w2');
}
{
  // a make() that throws resolves null and the queue goes on
  const x = q();
  const pa = x.jq.add('a', { id: 'a', throws: true }, false);
  x.jq.want('a');
  const pb = add(x, 'b');
  eq('thrown: null', await pa, null);
  await tick();
  eq('next started', x.started, ['a', 'b']);
  await x.done('b');
  eq('b made', await pb, 'blob:b');
  eq('failed counted', x.jq.stats().failed, 1);
}
{
  // fast stepping over 60 slides: each step lets the last slide go, wants the
  // next and warms 4 neighbours, as SlideRail does. Only the slide stepped to
  // and the warm neighbours that survive are made.
  const x = q(4);
  let ac: AbortController | null = null;
  const N = 60;
  const results: Promise<string | null>[] = [];
  for (let i = 0; i < N; i++) {
    ac?.abort();
    ac = new AbortController();
    const id = `s${i}`;
    if (!x.jq.has(id)) results.push(x.jq.add(id, { id }, false));
    x.jq.want(id, ac.signal);
    for (const d of [1, -1, 2, -2]) {
      const n = `s${i + d}`;
      if (i + d >= 0 && i + d < N && !x.jq.has(n)) x.jq.add(n, { id: n }, true);
    }
  }
  eq('while stepping, only the first slide started', x.started, ['s0']);
  eq('stepping: the slide on screen waits first', x.jq.stats().urgent, 1);
  eq('stepping: at most 4 warm', x.jq.stats().queued - x.jq.stats().urgent <= 4, true);
  await x.done('s0', null); // s0 was let go: it stops
  eq('then the slide stepped to', x.started, ['s0', `s${N - 1}`]);
  await x.done(`s${N - 1}`);
  while (x.idleAsked()) {
    await x.idle();
    const r = x.jq.stats().running;
    if (r) await x.done(r);
  }
  eq('made: the last slide and at most 4 neighbours', x.jq.stats().made <= 5, true);
  eq('every other job dropped or stopped', x.jq.stats().dropped + x.jq.stats().stopped >= N - 5, true);
  eq('queue empty', x.jq.stats().queued, 0);
  eq('every promise settles', (await Promise.all(results)).length, results.length);
}
{
  // with the cache: a dropped job is forgotten, so the next request makes a new one
  const { c } = setup(4);
  let made = 0;
  const ends: ((u: string | null) => void)[] = [];
  const jq = createJobQueue<{ id: string }>({
    make: () => {
      made++;
      return new Promise((r) => ends.push(r));
    },
    idle: () => {},
    warmMax: 4,
    onDrop: (id) => c.forget(id),
  });
  const ask = (id: string, signal?: AbortSignal) => {
    const p = c.load(id, () => jq.add(id, { id }, false));
    jq.want(id, signal);
    return p;
  };
  ask('a');
  const ac = new AbortController();
  const pb = ask('b', ac.signal);
  ac.abort(); // b dropped while a runs
  const pb2 = ask('b'); // asked again at once: a new job, not the dropped null
  eq('dropped b gives null to the one that let go', await pb, null);
  ends[0]('blob:a');
  await tick();
  ends[1]('blob:b');
  eq('asked again: the URL', await pb2, 'blob:b');
  eq('two jobs made (a, then b once)', made, 2);
}

/* ------------------------------------- ranks: the filmstrip (FILMSTRIP-FIX.md) */

// A thumbnail as components/SlideThumb.tsx drives it: each change of state
// wants the job at the new rank, then aborts the old want; away wants nothing.
function thumb(x: ReturnType<typeof q>, id: string, order: number) {
  let ac: AbortController | null = null;
  let tier = -1;
  return {
    seen(s: 'in' | 'near' | 'away') {
      const t = s === 'in' ? TIER.inView : s === 'near' ? TIER.near : -1;
      if (t === tier) return;
      const old = ac;
      tier = t;
      ac = null;
      if (t >= 0) {
        ac = new AbortController();
        x.jq.add(id, { id }, false);
        x.jq.want(id, ac.signal, { tier: t, order });
      }
      old?.abort();
    },
  };
}
{
  // the tiers: a slide, then thumbnails on screen in strip order, then near ones
  const x = q();
  add(x, 'busy'); // something runs, so the rest wait and are ranked
  x.jq.add('n5', { id: 'n5' }, false);
  x.jq.want('n5', new AbortController().signal, { tier: TIER.near, order: 5 });
  for (const i of [7, 3, 5]) {
    x.jq.add(`t${i}`, { id: `t${i}` }, false);
    x.jq.want(`t${i}`, new AbortController().signal, { tier: TIER.inView, order: i });
  }
  x.jq.add('n1', { id: 'n1' }, false);
  x.jq.want('n1', new AbortController().signal, { tier: TIER.near, order: 1 });
  add(x, 'big', false, new AbortController().signal); // the large view's stage, asked last
  eq('rank order: the slide, on screen by order, then near by order', x.jq.order(), ['big', 't3', 't5', 't7', 'n1', 'n5']);
  await x.done('busy');
  eq('the slide runs first', x.started.at(-1), 'big');
  for (const id of ['big', 't3', 't5', 't7', 'n1']) await x.done(id);
  eq('then in that order', x.started, ['busy', 'big', 't3', 't5', 't7', 'n1', 'n5']);
  await x.done('n5');
}
{
  // ties: the newest want first (slides stepped through), also at the same order
  const x = q();
  add(x, 'busy');
  for (const id of ['a', 'b', 'c']) add(x, id, false, new AbortController().signal);
  eq('slides: newest first', x.jq.order(), ['c', 'b', 'a']);
  const ac = new AbortController();
  x.jq.add('t', { id: 't' }, false);
  x.jq.want('t', ac.signal, { tier: TIER.inView, order: 0 });
  eq('a thumbnail waits behind every slide', x.jq.order(), ['c', 'b', 'a', 't']);
  await x.done('busy');
  for (const id of ['c', 'b', 'a', 't']) await x.done(id);
}
{
  // a job wanted twice takes the better rank; when that want goes, the other's
  const x = q();
  add(x, 'busy');
  const near = new AbortController(), hover = new AbortController();
  x.jq.add('t9', { id: 't9' }, false);
  x.jq.want('t9', near.signal, { tier: TIER.near, order: 9 });
  x.jq.add('t2', { id: 't2' }, false);
  x.jq.want('t2', new AbortController().signal, { tier: TIER.inView, order: 2 });
  eq('near t9 after t2', x.jq.order(), ['t2', 't9']);
  x.jq.want('t9', hover.signal, { tier: TIER.inView, order: 0 }); // the scrubber's hover card shows it too
  eq('the better want moves t9 up', x.jq.order(), ['t9', 't2']);
  hover.abort();
  eq('the hover gone: near again, still wanted', [x.jq.order(), x.jq.has('t9')], [['t2', 't9'], true]);
  await x.done('busy');
  await x.done('t2');
  await x.done('t9');
}
{
  // a thumbnail scrolled into view: wanted again at the new rank, never dropped in between
  const x = q();
  add(x, 'busy');
  const a = thumb(x, 'a', 4), b = thumb(x, 'b', 1);
  a.seen('near');
  b.seen('in');
  eq('near a after b on screen', x.jq.order(), ['b', 'a']);
  a.seen('in');
  eq('a on screen: by order now, b first still (1 before 4)', x.jq.order(), ['b', 'a']);
  eq('a not dropped when its near want went', [x.jq.has('a'), x.dropped], [true, []]);
  b.seen('near');
  eq('b off screen: after a', x.jq.order(), ['a', 'b']);
  // away: cancelled, before it runs
  b.seen('away');
  eq('b swept away is dropped unrun', [x.jq.has('b'), x.dropped], [false, ['b']]);
  // away while running: stopped
  await x.done('busy');
  eq('a runs', x.jq.stats().running, 'a');
  a.seen('away');
  eq('a running, swept away: alive() false', x.alive('a'), false);
  await x.done('a', null);
  eq('a counted stopped', x.jq.stats().stopped, 1);
  // back into view: a new job
  a.seen('in');
  eq('a back: a new job runs', [x.jq.stats().running, x.started.filter((s) => s === 'a').length], ['a', 2]);
  await x.done('a');
}
{
  // warm neighbours never run ahead of a thumbnail waited for, even when the idle callback comes
  const x = q(4);
  add(x, 'busy');
  x.jq.add('w1', { id: 'w1' }, true);
  x.jq.add('w2', { id: 'w2' }, true);
  const t = thumb(x, 't0', 0);
  t.seen('in');
  eq('warm ones last in order()', x.jq.order(), ['t0', 'w1', 'w2']);
  await x.done('busy');
  eq('the thumbnail, not a warm job', x.jq.stats().running, 't0');
  await x.idle(); // an idle callback asked for earlier fires while t0 runs: nothing more starts
  eq('idle while busy starts nothing', x.started, ['busy', 't0']);
  t.seen('in');
  const u = thumb(x, 't1', 1);
  u.seen('in');
  await x.done('t0');
  eq('the next thumbnail before any warm job', x.started.at(-1), 't1');
  await x.done('t1');
  eq('then warm ones wait for idle', [x.jq.stats().running, x.idleAsked()], [null, true]);
  await x.idle();
  eq('warm when idle', x.started.at(-1), 'w1');
  await x.done('w1');
  await x.idle();
  await x.done('w2');
}
{
  // an idle callback that finds an urgent job waiting runs it, not the warm one
  const x = q(4);
  x.jq.add('w1', { id: 'w1' }, true);
  eq('warm waits', [x.started, x.idleAsked()], [[], true]);
  // an urgent job arrives and starts at once (nothing runs); a second one waits
  add(x, 'a');
  add(x, 'b');
  await x.done('a');
  eq('b next', x.jq.stats().running, 'b');
  await x.idle();
  eq('the old idle callback starts nothing while b runs', x.started, ['a', 'b']);
  await x.done('b');
  await x.idle();
  eq('then w1', x.started, ['a', 'b', 'w1']);
  await x.done('w1');
}
{
  // opening the large view on a deck of 62 and sweeping the strip: 10 on
  // screen, 2 near on each side; each step moves the window 4 to the right
  // and one job ends. Then the strip is held on 20 to 29.
  const x = q(4);
  const N = 62, VIEW = 10, NEAR = 2;
  const ts = Array.from({ length: N }, (_, i) => thumb(x, `t${i}`, i));
  const place = (first: number) => {
    for (let i = 0; i < N; i++) ts[i].seen(i >= first && i < first + VIEW ? 'in' : i >= first - NEAR && i < first + VIEW + NEAR ? 'near' : 'away');
  };
  add(x, 'big', false, new AbortController().signal); // the stage runs first
  place(0);
  eq('open: the slide runs, the thumbnails wait', x.jq.stats().running, 'big');
  eq('open: on screen 0..9 in order, then near 10, 11', x.jq.order(), [...Array.from({ length: 10 }, (_, i) => `t${i}`), 't10', 't11']);
  await x.done('big');
  eq('then the first on screen', x.jq.stats().running, 't0');
  for (let first = 4; first <= 40; first += 4) {
    place(first);
    eq(`sweep at ${first}: at most ${VIEW + 2 * NEAR} wait`, x.jq.stats().queued <= VIEW + 2 * NEAR, true);
    const r = x.jq.stats().running;
    if (r) await x.done(r, x.alive(r) ? `blob:${r}` : null);
  }
  place(20); // swept back and held on 20 to 29
  const head = x.jq.order();
  const view = Array.from({ length: VIEW }, (_, i) => `t${20 + i}`).filter((id) => head.includes(id));
  eq('held: the ones on screen first, in order', head.slice(0, view.length), view);
  eq('held: the near ones after them', head.slice(view.length).every((id) => ['t18', 't19', 't30', 't31'].includes(id)), true);
  eq('held: nothing away waits', head.every((id) => +id.slice(1) >= 18 && +id.slice(1) <= 31), true);
  // finish what is left: every one on screen is made within VIEW + 2 * NEAR + 1 jobs
  let n = 0;
  for (let r = x.jq.stats().running; r && n < 20; r = x.jq.stats().running, n++) await x.done(r, x.alive(r) ? `blob:${r}` : null);
  eq('held: the queue empties', x.jq.stats().queued, 0);
  eq('held: within 15 jobs', n <= VIEW + 2 * NEAR + 1, true);
  eq('swept past: most never made', x.jq.stats().dropped + x.jq.stats().stopped >= 20, true);
}

console.log(`slideDarkUrl cache and queue: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
