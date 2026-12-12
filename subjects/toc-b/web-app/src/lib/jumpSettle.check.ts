// Node test for the jump settle rules (lib/jumpSettle.ts), the pure core of
// lib/jump.ts. Run with plain node (v23.6 or newer strips the types):
//
//   node web-app/src/lib/jumpSettle.check.ts
//
// A simulated page: the target sits at document y `T(t)`, which grows when a
// section above it gets its real height (the drift of report R1); the page
// scrolls to `y`; the target should stay `D` px below the top of the
// viewport. Frames come every 16.7 ms and a size change callback arrives at
// each drift, as in the browser. Exits 1 if any case fails.

import { SETTLE, correctionFor, createSettle } from './jumpSettle.ts';
import type { SettleConfig } from './jumpSettle.ts';

let failed = 0;
let passed = 0;
function ok(name: string, cond: boolean, info = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `\n  ${info}` : ''}`);
  }
}

interface Drift {
  at: number; // ms after the jump
  by: number; // px the target moves down the document
}

interface Result {
  offsets: number[]; // the target's offset from the top of the viewport at each painted frame
  settledAt: number; // ms after the jump when the landing settled (-1: never)
  doneAt: number; // ms after the jump when the landing ended
  why: string;
  finalOffset: number;
  corrections: number;
}

// One landing: the jump at t = 0 scrolls the target to D, then frames and
// size change callbacks correct it until the settle rules end the landing.
function simulate(drifts: Drift[], opts: { D?: number; T0?: number; maxY?: number; frameMs?: number; cfg?: Partial<SettleConfig>; until?: number } = {}): Result {
  const D = opts.D ?? 74;
  const T0 = opts.T0 ?? 200000;
  const maxY = opts.maxY ?? 1e9;
  const frameMs = opts.frameMs ?? 1000 / 60;
  const until = opts.until ?? 5000;
  const T = (t: number) => T0 + drifts.filter((d) => d.at <= t).reduce((s, d) => s + d.by, 0);
  let y = 0;
  let corrections = 0;
  const fix = (t: number): boolean => {
    const want = correctionFor(T(t) - y - D, y, maxY);
    if (want === null) return false;
    const before = y;
    y = want;
    corrections++;
    return Math.abs(y - before) >= 0.5;
  };
  // the jump itself
  fix(0);
  const s = createSettle(0, opts.cfg);
  let settledAt = -1;
  let doneAt = -1;
  const offsets: number[] = [];
  // events in time order: frames, and a size change callback at each drift
  // (it runs after layout, before that frame is painted)
  const events: { t: number; frame: boolean }[] = [];
  for (let t = frameMs; t <= until; t += frameMs) events.push({ t, frame: true });
  for (const d of drifts) events.push({ t: d.at, frame: false });
  events.sort((a, b) => a.t - b.t || (a.frame ? 1 : -1));
  for (const e of events) {
    const phase = s.tick(e.t, fix(e.t), e.frame);
    if (e.frame) offsets.push(T(e.t) - y);
    if (phase !== 'settling' && settledAt < 0) settledAt = e.t;
    if (phase === 'done') {
      doneAt = e.t;
      break;
    }
  }
  return { offsets, settledAt, doneAt, why: s.why, finalOffset: T(doneAt) - y, corrections };
}

const near = (a: number, b: number) => Math.abs(a - b) < 0.5;

/* correctionFor */
ok('correction: in place', correctionFor(0.2, 1000, 5000) === null);
ok('correction: target gone', correctionFor(null, 1000, 5000) === null);
ok('correction: NaN', correctionFor(NaN, 1000, 5000) === null);
ok('correction: down', correctionFor(103, 1000, 5000) === 1103);
ok('correction: up', correctionFor(-40, 1000, 5000) === 960);
ok('correction: clamped at the end', correctionFor(900, 4500, 5000) === 5000);
ok('correction: clamped and already there', correctionFor(900, 5000, 5000) === null);
ok('correction: clamped at the top', correctionFor(-300, 100, 5000) === 0);
ok('correction: negative max scroll', correctionFor(10, 0, -20) === null);

/* No drift: settles after the quiet time, target exactly in place throughout. */
{
  const r = simulate([]);
  ok('still page: settles', r.why === 'quiet', r.why);
  ok('still page: settles after quietMs', r.settledAt >= SETTLE.quietMs && r.settledAt < SETTLE.quietMs + 40, String(r.settledAt));
  ok('still page: every frame in place', r.offsets.every((o) => near(o, 74)));
  ok('still page: one scroll only (the jump)', r.corrections === 1, String(r.corrections));
}

/* The R1 repro: sections above the target get their real heights 60 to 100
   ms after the jump (measured drifts of +103, +319 and +143 px). The
   size change callback corrects before paint: no painted frame is off. */
for (const [name, drifts] of [
  ['one late section', [{ at: 70, by: 103 }]],
  ['two late sections', [{ at: 60, by: 120 }, { at: 85, by: 199 }]],
  ['one later section', [{ at: 95, by: 143 }]],
  ['shrink', [{ at: 75, by: -60 }]],
] as [string, Drift[]][]) {
  const r = simulate(drifts);
  const last = Math.max(...drifts.map((d) => d.at));
  ok(`${name}: lands at 74 and stays`, near(r.finalOffset, 74), String(r.finalOffset));
  ok(`${name}: no painted frame off its place`, r.offsets.every((o) => near(o, 74)), JSON.stringify(r.offsets.filter((o) => !near(o, 74))));
  ok(`${name}: settles only after the last drift plus quietMs`, r.settledAt >= last + SETTLE.quietMs, `${r.settledAt} vs ${last}`);
  ok(`${name}: settled by the quiet rule`, r.why === 'quiet', r.why);
}

/* A drift seen only at the next frame (no size change callback): one frame
   off at most, then back in place; settles after it. */
{
  const frameMs = 1000 / 60;
  const T = (t: number) => 200000 + (t >= 70 ? 200 : 0);
  let y = 0;
  const fix = (t: number) => {
    const want = correctionFor(T(t) - y - 74, y, 1e9);
    if (want === null) return false;
    y = want;
    return true;
  };
  fix(0);
  const s = createSettle(0);
  let settledAt = -1;
  for (let t = frameMs; t < 2000; t += frameMs) {
    const phase = s.tick(t, fix(t), true);
    if (phase !== 'settling') {
      settledAt = t;
      break;
    }
  }
  ok('frame only: back in place', near(T(settledAt) - y, 74));
  ok('frame only: settles after the drift', settledAt >= 70 + SETTLE.quietMs, String(settledAt));
}

/* Long tasks: frames 120 ms apart. Settles only after MIN_FRAMES calm frames. */
{
  const r = simulate([{ at: 130, by: 90 }], { frameMs: 120, cfg: { maxMs: 5000 } });
  ok('slow frames: in place', near(r.finalOffset, 74));
  ok('slow frames: waits for minFrames calm frames', r.why === 'quiet' && r.settledAt >= 130 + SETTLE.minFrames * 120 - 120, `${r.why} ${r.settledAt}`);
  // with the default cap the landing settles at maxMs, still in place
  const c = simulate([{ at: 130, by: 90 }], { frameMs: 120 });
  ok('slow frames: capped at maxMs, in place', c.settledAt >= SETTLE.maxMs && near(c.finalOffset, 74), `${c.why} ${c.settledAt}`);
}

/* A page that keeps moving: settles at maxMs (timeout), still in place. */
{
  const drifts: Drift[] = [];
  for (let t = 50; t < 3000; t += 100) drifts.push({ at: t, by: 30 });
  const r = simulate(drifts);
  ok('restless: times out', r.why === 'timeout', r.why);
  ok('restless: at maxMs', r.settledAt >= SETTLE.maxMs && r.settledAt < SETTLE.maxMs + 20, String(r.settledAt));
  ok('restless: in place when it ends', near(r.finalOffset, 74), String(r.finalOffset));
}

/* Target near the end of the page: the clamp leaves it above its place; that
   is final (no endless corrections), and it settles. */
{
  const r = simulate([{ at: 70, by: 50 }], { T0: 4000, maxY: 3700 });
  ok('clamped: settles', r.why === 'quiet', r.why);
  ok('clamped: ends at the page end', near(r.finalOffset, 4050 - 3700), String(r.finalOffset));
}

/* The restore on load: settles (the tracker and the scrollspy go on) but
   keeps correcting until holdMs, so a late change (fonts, a diagram) is
   still corrected. Without the hold the late change is not. */
{
  const drifts = [{ at: 60, by: 80 }, { at: 1500, by: 40 }];
  const held = simulate(drifts, { cfg: { holdMs: 2500 } });
  ok('restore hold: settles early', held.settledAt > 0 && held.settledAt < 400, String(held.settledAt));
  ok('restore hold: runs until holdMs', held.doneAt >= 2500 && held.doneAt < 2520, String(held.doneAt));
  ok('restore hold: late change corrected', near(held.finalOffset, 74), String(held.finalOffset));
  const plain = simulate(drifts);
  ok('no hold: ends when settled', plain.doneAt === plain.settledAt);
}

/* createSettle bookkeeping */
{
  const s = createSettle(1000);
  ok('phase starts settling', s.phase === 'settling' && s.why === '');
  s.tick(1016, false, true);
  ok('one calm frame is not enough', s.phase === 'settling');
  let t = 1016;
  while (s.phase === 'settling' && t < 3000) s.tick((t += 16), false, true);
  ok('settles, then done (no hold)', s.phase === 'done' && s.why === 'quiet');
  ok('done stays done', s.tick(t + 16, true, true) === 'done');
  const s2 = createSettle(0);
  for (let k = 1; k <= 30; k++) s2.tick(k * 16, false, false);
  ok('size change callbacks alone do not count as calm frames', s2.phase === 'settling');
}

console.log(`jump settle: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
