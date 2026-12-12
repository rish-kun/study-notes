// Self-check of lib/sectionPinsCore.ts, the rules of the section pins
// (subjects/comparc-a/ratings/section-pins/SPEC.md 3.2 to 3.5): one case or
// more per rule. Run: node src/lib/sectionPinsCore.check.ts
import {
  BAND,
  DWELL,
  FAST,
  REST_PANEL,
  SELF_HOLD,
  applyWhen,
  bandOf,
  decide,
  extentsOf,
  seenNext,
  sectionPinMode,
  shownFig,
  stretchAt,
  togglesPanel,
  visibleShare,
} from './sectionPinsCore.ts';
import type { Extent } from './sectionPinsCore.ts';

let passed = 0;
let failed = 0;
function ok(cond: boolean, name: string) {
  if (cond) passed++;
  else {
    failed++;
    console.log('FAIL', name);
  }
}

// three stretches: 0 at 1000 to 2000; 1 and 2 neighbours (2000 to 3000, 3000 to 3600);
// 3 short (5000 to 5060, 60px)
const ext: Extent[] = [
  { i: 0, top: 1000, bottom: 2000 },
  { i: 1, top: 2100, bottom: 3000 },
  { i: 2, top: 3000, bottom: 3600 },
  { i: 3, top: 5000, bottom: 5060 },
];

/* ------------------------------------------------------------ stretchAt */
ok(stretchAt(999, ext) === -1, 'stretchAt: above the first, none');
ok(stretchAt(1000, ext) === 0 && stretchAt(2000, ext) === 0, 'stretchAt: both edges are inside');
ok(stretchAt(2050, ext) === -1, 'stretchAt: in a gap, none');
ok(stretchAt(3000, ext) === 2, 'stretchAt: a shared edge belongs to the lower stretch');
ok(stretchAt(9000, ext) === -1, 'stretchAt: below the last, none');
ok(stretchAt(10, []) === -1, 'stretchAt: no extents');

/* ------------------------------------------------------------ bandOf */
ok(bandOf(ext[0]) === BAND, 'band: BAND for a long stretch');
ok(bandOf(ext[3]) === 15, 'band: a quarter of a stretch shorter than 96px');
ok(bandOf({ i: 9, top: 0, bottom: 96 }) === BAND, 'band: continuous at 96px');

/* ------------------------------------------------------------ decide, rule 1 (fresh) */
ok(decide(-1, 1005, ext, true) === 0, 'fresh: inside, no band');
ok(decide(0, 2010, ext, true) === -1, 'fresh: the committed stretch gets no band');
ok(decide(2, 1500, ext, true) === 0, 'fresh: a jump far away lands on its stretch');

/* ------------------------------------------------------------ rule 2 (stay) */
ok(decide(0, 2000 + BAND, ext, false) === 0, 'stay: exactly BAND outside the bottom');
ok(decide(0, 1000 - BAND, ext, false) === 0, 'stay: exactly BAND outside the top');
ok(decide(0, 2000 + BAND + 1, ext, false) === -1, 'leave: more than BAND outside, in a gap');
ok(decide(3, 5060 + 15, ext, false) === 3, 'stay: a short stretch keeps its quarter band');
ok(decide(3, 5060 + 16, ext, false) === -1, 'leave: a short stretch, past its quarter band');
ok(decide(1, 3010, ext, false) === 1, 'stay: the band holds against a neighbour');

/* ------------------------------------------------------------ rule 3 (enter) */
ok(decide(-1, 1000 + BAND - 1, ext, false) === -1, 'enter from none: not before BAND inside');
ok(decide(-1, 1000 + BAND, ext, false) === 0, 'enter from none: at BAND inside');
ok(decide(-1, 2000 - BAND + 1, ext, false) === -1, 'enter from none, from below: not before BAND inside');
ok(decide(-1, 2000 - BAND, ext, false) === 0, 'enter from none, from below: at BAND inside');
ok(decide(1, 3000 + BAND + 1, ext, false) === 2, 'neighbour: taken as it is once the band of the old one is passed');
ok(decide(0, 2100 + 1, ext, false) === 1, 'from another stretch: taken at once, no band inside');
ok(decide(-1, 5030, ext, false) === 3, 'short stretch: entered in its middle half');
ok(decide(-1, 5010, ext, false) === -1, 'short stretch: not in its first quarter');
// the 48px dead zone of a boundary: enter 24px inside, leave 24px outside
{
  let c = -1;
  const path = [990, 1010, 1023, 1024, 1010, 990, 977, 975, 1010];
  const got = path.map((y) => (c = decide(c, y, ext, false)));
  ok(JSON.stringify(got) === JSON.stringify([-1, -1, -1, 0, 0, 0, 0, -1, -1]), `dead zone: ${JSON.stringify(got)}`);
}

/* ------------------------------------------------------------ rule 4 (none) */
ok(decide(-1, 4000, ext, false) === -1, 'none: no stretch contains the line');
ok(decide(2, 4000, ext, false) === -1, 'none: the committed stretch is far behind');

/* ------------------------------------------------------------ seen (3.4) */
ok(seenNext(null, 0.6) === true && seenNext(null, 0.59) === false, 'seen: first look, SEEN_OFF decides');
ok(seenNext(false, 0.84) === false && seenNext(false, 0.85) === true, 'seen: from SEEN_ON');
ok(seenNext(true, 0.6) === true && seenNext(true, 0.59) === false, 'seen: until under SEEN_OFF');
{
  // between the two values the state does not change, in either direction
  let s: boolean | null = false;
  const up = [0.5, 0.7, 0.8, 0.84, 0.85, 0.8, 0.7, 0.6, 0.59, 0.7];
  const got = up.map((f) => (s = seenNext(s, f)));
  ok(JSON.stringify(got) === JSON.stringify([false, false, false, false, true, true, true, true, false, false]), `seen: hysteresis ${JSON.stringify(got)}`);
}
ok(visibleShare(100, 300, 56, 900) === 1, 'share: wholly between the bar and the bottom');
ok(visibleShare(-100, 300, 56, 900) === 244 / 400, 'share: under the top bar');
ok(visibleShare(800, 1000, 56, 900) === 0.5, 'share: past the bottom of the window');
ok(visibleShare(-500, 40, 56, 900) === 0, 'share: wholly under the bar');
ok(visibleShare(10, 10, 56, 900) === 0, 'share: an empty box');

/* ------------------------------------------------------------ shown (3.5) */
const base = { fig: 'fx-a', on: true, wide: true, notes: true, seen: false, hidden: false };
ok(shownFig(base) === 'fx-a', 'shown: every condition holds');
ok(shownFig({ ...base, fig: '' }) === '', 'shown: no stretch');
ok(shownFig({ ...base, on: false }) === '', 'shown: the switch is off');
ok(shownFig({ ...base, wide: false }) === '', 'shown: narrower than MIN_WIDTH');
ok(shownFig({ ...base, notes: false }) === '', 'shown: Practice or Revise');
ok(shownFig({ ...base, seen: true }) === '', 'shown: the inline copy is seen');
ok(shownFig({ ...base, hidden: true }) === '', 'shown: the chain is hidden');

/* ------------------------------------------------------------ when (3.3) */
ok(togglesPanel('', 'fx-a', false) && togglesPanel('fx-a', '', false), 'toggles: opens and closes an empty panel');
ok(!togglesPanel('fx-a', 'fx-b', false), 'toggles: a swap keeps the panel');
ok(!togglesPanel('', 'fx-a', true), 'toggles: the slide or a pin keeps the panel open');
const w = { fresh: false, jump: false, rest: false, speed: 0, held: 0, toggles: false, still: 0, selfAgo: 1e9, userSinceSelf: false };
ok(applyWhen({ ...w, fresh: true, toggles: true }) === 'now', 'when: fresh is at once, even opening the panel');
ok(applyWhen({ ...w, jump: true, speed: 9000 }) === 'now', 'when: after markJump, at once');
ok(applyWhen({ ...w, speed: FAST + 1 }) === 'wait', 'when: a fast scroll applies nothing');
ok(applyWhen({ ...w, speed: FAST + 1, rest: true }) === 'now', 'when: at rest');
ok(applyWhen({ ...w, speed: 600, held: 50 }) === DWELL - 50, 'when: slow, after the dwell');
ok(applyWhen({ ...w, speed: 600, held: DWELL }) === 'now', 'when: slow, the dwell has passed');
ok(applyWhen({ ...w, toggles: true, rest: true, still: 130 }) === REST_PANEL - 130, 'when: the idle look still waits for REST_PANEL of stillness to change the panel');
ok(applyWhen({ ...w, toggles: true, speed: 600, held: 999, still: 10 }) === REST_PANEL - 10, 'when: the panel never changes under a scroll in progress');
ok(applyWhen({ ...w, toggles: true, still: REST_PANEL }) === 'now', 'when: the panel after REST_PANEL of stillness');
ok(applyWhen({ ...w, toggles: true, still: 999, selfAgo: 100 }) === SELF_HOLD - 100, 'when: no second panel change within SELF_HOLD of our own');
ok(applyWhen({ ...w, toggles: true, still: 999, selfAgo: 100, userSinceSelf: true }) === 'now', 'when: the reader scrolled since our own change');

/* ------------------------------------------------------------ extents (3.1) */
ok(JSON.stringify(extentsOf([{ i: 0, top: 100, bottom: 200, adj: false }])) === JSON.stringify([{ i: 0, top: 100, bottom: 200 }]), 'extent: first top to last bottom');
{
  const e = extentsOf([
    { i: 0, top: 100, bottom: 200, adj: false },
    { i: 1, top: 230, bottom: 300, adj: true },
    { i: 2, top: 400, bottom: 500, adj: false },
  ]);
  ok(e[0].bottom === 230 && e[1].bottom === 300, 'extent: a neighbour reaches the next top, a stretch after a gap does not');
}
ok(extentsOf([{ i: 0, top: 500, bottom: 600, adj: false }, { i: 1, top: 400, bottom: 450, adj: false }]).length === 1, 'extent: out of order is skipped');
ok(JSON.stringify(extentsOf([{ i: 0, top: 100, bottom: 200, adj: false, lead: 150, next: 180 }])) === JSON.stringify([{ i: 0, top: 100, bottom: 200 }]), 'extent: a lead below the top or a next above the bottom changes nothing');
{
  // the figure of stretch 1 lies inside stretch 0 (another figure): stretch 0 ends where stretch 1 begins
  const e = extentsOf([
    { i: 0, top: 100, bottom: 600, adj: false, next: 640 },
    { i: 1, top: 640, bottom: 900, adj: true, lead: 400 },
  ]);
  ok(e.length === 2 && e[0].bottom === 400 && e[1].top === 400, `extent: never reaches into the next one ${JSON.stringify(e)}`);
}

/* ---------------------------------------------- the QA1 paths (fixture, 1440 by 900) */
// Own Figure of the section pin fixture in document y, with a top bar of 52px
// and the reading line at 315px: the figure (group with its note) from 1000,
// its picture 1010 to 1574 (564px tall), the note to 1700; the first pinned
// block (own-3) at 1740, the last (own-12) ends at 3000, and the next heading
// (Lone Marker) starts at 3042.
const VH = 900;
const BAR = 52;
const LINE = Math.round(VH * 0.35);
const ownExt = extentsOf([{ i: 0, top: 1740, bottom: 3000, adj: false, lead: 1000, next: 3042 }]);
ok(ownExt[0].top === 1000 && ownExt[0].bottom === 3042, `extent: an own figure directly above starts it, the next element ends it ${JSON.stringify(ownExt)}`);

// check 99: the next heading 30px above the reading line, stop (gone); back 60px, stop (back)
{
  let c = decide(-1, 2500, ownExt, true);
  for (let line = 2500; line <= 3042 + 30; line++) c = decide(c, line, ownExt, false);
  ok(c === -1, 'check 99: the next heading 30px above the line: the pane is gone');
  for (let line = 3042 + 30; line >= 3042 + 30 - 60; line--) c = decide(c, line, ownExt, false);
  ok(c === 0, 'check 99: back 60px, the heading 30px below the line: the pane returns');
}

// check 105: the hand over at the inline figure, frame by frame (scrollY in 1px steps)
{
  let c = -1;
  let seen: boolean | null = null;
  let seenFig = '';
  const at = (y: number) => {
    c = decide(c, y + LINE, ownExt, false);
    const fig = c >= 0 ? 'fx-a' : '';
    if (fig !== seenFig) {
      seenFig = fig;
      seen = null;
    }
    const f = visibleShare(1010 - y, 1574 - y, BAR, VH);
    seen = fig ? seenNext(seen, f) : null;
    return { y, f, shown: shownFig({ fig, on: true, wide: true, notes: true, seen: !!seen, hidden: false }) };
  };
  type Frame = ReturnType<typeof at>;
  const down: Frame[] = [];
  for (let y = 600; y <= 1400; y++) down.push(at(y));
  const up: Frame[] = [];
  for (let y = 1400; y >= 600; y--) up.push(at(y));
  const bad = (list: Frame[], want: (x: Frame, k: number) => string) => list.filter((x, k) => x.shown !== want(x, k)).map((x) => `${x.y}:${x.f.toFixed(3)}`);
  const d = bad(down, (x) => (x.f >= 0.6 ? '' : 'fx-a'));
  ok(d.length === 0, `check 105 down: no pane while 60 percent or more is visible, the pane under 60 percent; wrong at ${d.slice(0, 4).join(' ')}`);
  const firstOn = up.findIndex((x) => x.f >= 0.85);
  const u = bad(up, (_x, k) => (k < firstOn ? 'fx-a' : ''));
  ok(firstOn > 0 && u.length === 0, `check 105 up: the pane stays under 85 percent and goes at 85; wrong at ${u.slice(0, 4).join(' ')}`);
  ok(down.some((x) => Math.abs(x.f - 0.581) < 0.002 && x.shown === 'fx-a'), 'check 105: at 58.1 percent going down, the pane');
  ok(up.some((x) => Math.abs(x.f - 0.482) < 0.002 && x.shown === 'fx-a'), 'check 105: at 48.2 percent going up, still the pane');
}
for (const [saved, want] of [
  [undefined, 'auto'], [true, 'auto'], [false, 'off'], ['auto', 'auto'], ['writer', 'writer'], ['off', 'off'], ['unknown', 'auto'],
]) {
  ok(sectionPinMode(saved) === want, `section pin mode for ${String(saved)} is ${want}`);
}

console.log(`sectionPinsCore: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
