// The pure core of a programmatic jump that must land and stay (lib/jump.ts
// does the DOM work). No DOM, no timers: the caller feeds it the clock and
// what each observation found, so plain node can test it
// (scripts/test-jump-settle.ts).
//
// Why a jump needs holding: the notes render lazily (lib/units.ts). A section
// that has never been drawn holds an estimated height, and it gets its real
// height in the frames after the jump, when it comes near the viewport. A
// section above the target that grows or shrinks moves the target, and scroll
// anchoring does not correct it. So after the jump the target is put back at
// its place on every frame (and on every size change of the notes) until it
// has stayed there for a while.
//
// The rules, per landing:
//   correction  the scroll position that puts the target back at its place,
//               clamped to the page; none when it is already there (within
//               EPS px) or when the clamp leaves nothing to change
//   settled     no correction was needed for QUIET_MS and for MIN_FRAMES
//               frames in a row, and at least that long since the jump; the
//               slide tracker, the scrollspy and the saved position wait for
//               this moment, so they never commit a place the page is still
//               moving away from
//   hold        after settling, corrections may go on quietly until holdMs
//               (the restore on load keeps its place while fonts and late
//               layout arrive); 0 ends the landing when it settles
//   timeout     MAX_MS after the jump the landing settles whatever happens
//               (the hold, when longer, still runs)
// The reader's own wheel, touch, key or pointer input ends a landing at once
// (lib/jump.ts).

export interface SettleConfig {
  quietMs: number; // ms without a correction before the landing counts as settled
  minFrames: number; // frames without a correction, as well
  maxMs: number; // settled at the latest this long after the jump
  holdMs: number; // keep correcting (quietly) until this long after the jump; 0: stop when settled
  eps: number; // px of difference that count as "in place"
}

export const SETTLE: SettleConfig = { quietMs: 180, minFrames: 6, maxMs: 700, holdMs: 0, eps: 0.5 };

/** The scroll position (px from the top) that puts the target back at its place, or null when nothing has to change. `delta`: px the page must scroll down (null: the target is gone). `maxY`: the largest scroll position the page allows. */
export function correctionFor(delta: number | null, y: number, maxY: number, eps = SETTLE.eps): number | null {
  if (delta === null || !Number.isFinite(delta)) return null;
  if (Math.abs(delta) < eps) return null;
  const want = Math.max(0, Math.min(Math.max(0, maxY), y + delta));
  return Math.abs(want - y) < eps ? null : want;
}

export type SettlePhase = 'settling' | 'holding' | 'done';

export interface Settle {
  /** One observation. `moved`: a correction changed the scroll position. `frame`: the observation is an animation frame (size change callbacks pass false). Returns the phase after it. */
  tick(now: number, moved: boolean, frame: boolean): SettlePhase;
  readonly phase: SettlePhase;
  /** Why the landing settled: 'quiet' (in place for long enough) or 'timeout'; '' while settling. */
  readonly why: '' | 'quiet' | 'timeout';
}

export function createSettle(start: number, over: Partial<SettleConfig> = {}): Settle {
  const cfg: SettleConfig = { ...SETTLE, ...over };
  let lastMove = start;
  let calmFrames = 0;
  let phase: SettlePhase = 'settling';
  let why: '' | 'quiet' | 'timeout' = '';
  return {
    get phase() {
      return phase;
    },
    get why() {
      return why;
    },
    tick(now, moved, frame) {
      if (phase === 'done') return phase;
      if (moved) {
        lastMove = now;
        calmFrames = 0;
      } else if (frame) calmFrames++;
      if (phase === 'settling') {
        if (calmFrames >= cfg.minFrames && now - lastMove >= cfg.quietMs) {
          phase = 'holding';
          why = 'quiet';
        } else if (now - start >= cfg.maxMs) {
          phase = 'holding';
          why = 'timeout';
        }
      }
      if (phase === 'holding' && now - start >= cfg.holdMs) phase = 'done';
      return phase;
    },
  };
}
