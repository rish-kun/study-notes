// Node test for the side panel's layout function (lib/panelLayout.ts): the
// tables of sections b.3 and c.2 of the UI proposal, every row, plus the
// clamps and the three column thresholds for the three text sizes. Run with
// plain node (v23.6 or newer strips the types):
//
//   node web-app/src/lib/panel.check.ts
//
// Exits 1 if any case fails.

import { BAR_H, autoWidth, dragHeight, dragWidth, panelLayout, pickLineBlock, rowLayout, squeezeForStack, threeFrom, wheelPx } from './panelLayout.ts';

let failed = 0;
let passed = 0;
function eq(name: string, got: unknown, want: unknown) {
  if (got === want) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
  }
}

const SMALL = 16;
const MED = 17.5;
const LARGE = 19.5;
const AR43 = 4 / 3;

/* ------------------------------------------- b.3 two columns, medium text */
// window, panel, slide image w, h, left pad, right margin, reading area, cards
const TWO: [number, number, number, number, number, number, number, number][] = [
  [1280, 390, 356, 267, 28, 0, 834, 834],
  [1440, 439, 405, 304, 28, 0, 945, 945],
  [1470, 434, 400, 300, 28, 0, 980, 980],
  [1680, 644, 610, 458, 28, 0, 980, 980],
  [1920, 880, 846, 635, 28, 0, 984, 980],
];
for (const [W, p, iw, ih, padL, right, read, cards] of TWO) {
  const L = panelLayout(W, MED, true, null);
  const n = `two columns ${W}`;
  eq(`${n} three`, L.three, false);
  eq(`${n} folded`, L.folded, true);
  eq(`${n} tight (Focus on)`, L.tight, false);
  eq(`${n} panel`, L.p, p);
  eq(`${n} slide image width`, L.p - 34, iw);
  eq(`${n} slide image height`, Math.round((L.p - 34) / AR43), ih);
  eq(`${n} left pad`, L.padL, padL);
  eq(`${n} right margin`, L.right, right);
  eq(`${n} reading area`, L.read, read);
  eq(`${n} cards`, Math.min(L.read, 56 * MED), cards);
  // the same window with Focus off below 1512 is the automatic fold, same rects
  if (W < 1512) {
    const F = panelLayout(W, MED, false, null);
    eq(`${n} Focus off: tight`, F.tight, true);
    eq(`${n} Focus off: same panel`, F.p, p);
    eq(`${n} Focus off: same reading area`, F.read, read);
  }
}
// two columns leave no outer margins, and the notes never grow past full
// cards beside the panel: the panel takes the rest (user decision 2026-12-07)
for (const W of [1470, 1680, 1920, 2054]) {
  const L = panelLayout(W, MED, true, null);
  eq(`two columns ${W} flush right`, L.right, 0);
  eq(`two columns ${W} extra`, L.extra, 0);
  eq(`two columns ${W} cards stay full width`, L.read >= 56 * MED, true);
  eq(`two columns ${W} no spare beside cards below the cap`, L.p === L.max || L.read - 56 * MED < 1, true);
}

/* ----------------------------------------- b.3 three columns, medium text */
const THREE: [number, number, number, number, number, number][] = [
  [1512, 360, 326, 245, 788, 788],
  [1680, 512, 478, 359, 804, 804],
  [1920, 576, 542, 407, 980, 980],
];
for (const [W, p, iw, ih, read, cards] of THREE) {
  const L = panelLayout(W, MED, false, null);
  const n = `three columns ${W}`;
  eq(`${n} three`, L.three, true);
  eq(`${n} folded`, L.folded, false);
  eq(`${n} panel`, L.p, p);
  eq(`${n} slide image width`, L.p - 34, iw);
  eq(`${n} slide image height`, Math.round((L.p - 34) / AR43), ih);
  eq(`${n} left pad`, L.padL, 28);
  eq(`${n} flush right`, L.right, 0);
  eq(`${n} reading area`, Math.round(L.read), read);
  eq(`${n} cards`, Math.round(Math.min(L.read, 56 * MED)), cards);
}

/* ----------------------------------------------------- b.3 width limits */
const MAX2: [number, number][] = [
  [1280, 611],
  [1440, 771],
  [1680, 880],
  [1920, 880],
];
for (const [W, max] of MAX2) eq(`two column max ${W}`, panelLayout(W, MED, true, null).max, max);
eq('three column max 1680', panelLayout(1680, MED, false, null).max, 528);
eq('three column max 1920', panelLayout(1920, MED, false, null).max, 768);
for (const [W, m] of [[1280, 320], [1440, 404], [1680, 644], [1920, 880]] as const) eq(`min ${W} (full cards or P_MIN)`, panelLayout(W, MED, true, null).min, m);

/* ------------------------------------------------------------ clamps */
eq('saved width above max shows max (1280)', panelLayout(1280, MED, true, 700).p, 611);
eq('saved width below min shows min', panelLayout(1440, MED, true, 100).p, 404);
eq('saved width below min shows min (1280, P_MIN)', panelLayout(1280, MED, true, 100).p, 320);
eq('saved 700 at 1920 two columns is lifted to full cards', panelLayout(1920, MED, true, 700).p, 880);
eq('saved 800 at 1920 three columns is clamped, contents stay', panelLayout(1920, MED, false, 800).p, 768);
eq('saved 800 at 1920 three columns keeps three', panelLayout(1920, MED, false, 800).three, true);
eq('saved width at 1680 three columns', panelLayout(1680, MED, false, 600).p, 528);
eq('saved width at 1680 in Focus is lifted to full cards', panelLayout(1680, MED, true, 600).p, 644);
// (f.15) drag 100px left at 1440 in Focus: panel 539, cards 845
{
  const L = panelLayout(1440, MED, true, 539);
  eq('drag 100 at 1440: panel', L.p, 539);
  eq('drag 100 at 1440: cards', Math.min(L.read, 56 * MED), 845);
}
// the prose column still fits at the two column maximum (f.16)
eq('prose fits at max 1440', panelLayout(1440, MED, true, 9999).read >= 35 * MED, true);
for (const W of [1280, 1440, 1600, 1680, 1920, 2560]) {
  for (const fs of [SMALL, MED, LARGE]) {
    for (const focus of [true, false]) {
      const L = panelLayout(W, fs, focus, null);
      const n = `invariants ${W} fs ${fs} focus ${focus}`;
      eq(`${n} p within limits`, L.p >= L.min && L.p <= Math.max(L.min, L.max), true);
      eq(`${n} auto within max`, L.auto <= L.max, true);
      eq(`${n} reading keeps the measure`, L.read >= 35 * fs - 1 || L.p === L.min, true);
      eq(`${n} fills the window`, (L.three ? 308 : 0) + L.padL + L.read + 28 + L.p + L.right, W);
    }
  }
}

/* ------------------------------------------------ three column thresholds */
eq('threshold small', threeFrom(SMALL), 1444);
eq('threshold medium', threeFrom(MED), 1512);
eq('threshold large', threeFrom(LARGE), 1602);
for (const [fs, t] of [
  [SMALL, 1444],
  [MED, 1512],
  [LARGE, 1602],
] as const) {
  eq(`fs ${fs} at threshold: three`, panelLayout(t, fs, false, null).three, true);
  eq(`fs ${fs} one below: two`, panelLayout(t - 1, fs, false, null).three, false);
  eq(`fs ${fs} Focus on: never three`, panelLayout(t + 400, fs, true, null).three, false);
}
// (f.9) small text at 1470: three, panel 386, cards 720; large at 1512: two; at 1680: three, panel 438, cards 878
{
  const s = panelLayout(1470, SMALL, false, null);
  eq('small 1470 three', s.three, true);
  eq('small 1470 panel', s.p, 386);
  eq('small 1470 cards', Math.round(Math.min(s.read, 56 * SMALL)), 720);
  eq('large 1512 two', panelLayout(1512, LARGE, false, null).three, false);
  const l = panelLayout(1680, LARGE, false, null);
  eq('large 1680 three', l.three, true);
  eq('large 1680 panel', l.p, 438);
  eq('large 1680 cards', Math.round(Math.min(l.read, 56 * LARGE)), 878);
}
eq('autoWidth floor 360', autoWidth(1000, 0, MED) >= 360, true);
eq('autoWidth cap 720', autoWidth(3000, 0, MED), 720);

/* ------------------------------------------------ c.2 automatic split */
// window w by h, panel (two columns, Focus on), slide region, board
const SPLIT: [number, number, number, number][] = [
  [1280, 765, 367, 293],
  [1440, 865, 404, 356],
  [1680, 965, 504, 356],
  [1920, 995, 521, 369],
];
for (const [W, H, slide, board] of SPLIT) {
  const L = panelLayout(W, MED, true, null);
  const R = rowLayout(H - 52, L.p, AR43, null, false);
  eq(`split ${W}x${H} slide`, R.slideH, slide);
  eq(`split ${W}x${H} board`, R.inner - 9 - R.slideH, board);
}
{
  // 1680 by 965: slide image 539 by 404 (the stage is as wide as the height allows)
  const R = rowLayout(965 - 52, 592, AR43, null, false);
  eq('split 1680 stage height', R.slideH - 100, 404);
  eq('split 1680 stage width', Math.round((R.slideH - 100) * AR43), 539);
}
{
  const R = rowLayout(813, 439, AR43, null, false);
  eq('row min', R.min, 196);
  eq('row max is the natural height at 1440x865', R.max, 404);
  eq('row share clamps up', rowLayout(813, 439, AR43, 0.99, false).slideH, 404);
  eq('row share clamps down', rowLayout(813, 439, AR43, 0.01, false).slideH, 196);
  eq('row share 0.4', rowLayout(813, 439, AR43, 0.4, false).slideH, Math.round(0.4 * 769));
  eq('row bar', rowLayout(813, 439, AR43, 0.4, true).slideH, BAR_H);
  // a short window: the board keeps 150px
  const S = rowLayout(600 - 52, 720, AR43, 1, false);
  eq('row max keeps 150 for the board', S.inner - 9 - S.max, 150);
}

/* -------------------------------------------------- drag and wheel helpers */
{
  const L = panelLayout(1440, MED, true, null);
  eq('drag snaps within 8 of auto', dragWidth(L.auto + 7, L).w, L.auto);
  eq('drag snap flag', dragWidth(L.auto - 8, L).snapped, true);
  eq('drag no snap at 9', dragWidth(L.auto + 9, L).snapped, false);
  eq('drag clamps to max', dragWidth(5000, L).w, 771);
  eq('drag clamps to min (full cards at 1440)', dragWidth(0, L).w, 404);
  const R = rowLayout(813, 439, AR43, null, false);
  eq('row drag clamps at min', dragHeight(R.min - 30, R).h, 196);
  eq('row drag folds past 40', dragHeight(R.min - 41, R).bar, true);
  eq('row drag clamps at max', dragHeight(2000, R).h, R.max);
  eq('wheel line mode', wheelPx(3, 1), 48);
  eq('wheel clamp', wheelPx(500, 0), 64);
  eq('wheel clamp negative', wheelPx(-500, 0), -64);
}

/* ------------------------- All view beside the slide (acceptance problem 5) */
{
  // 1280 by 765, Slides on, three pins in All view: the slide at its natural
  // 367, the board 310 for a stack that wants 490 (acceptance report)
  const R = rowLayout(765 - 52, 390, AR43, null, false);
  eq('squeeze: natural slide at 1280x765', R.slideH, 367);
  const room = 310 + R.slideH;
  const S = squeezeForStack(R, room, 490);
  eq('squeeze: the slide gives height down to its minimum', S.slideH, 196);
  eq('squeeze: flagged', S.squeezed, true);
  eq('squeeze: the board gains', room - S.slideH, 481);
  eq('squeeze: just enough when the minimum is not reached', squeezeForStack(R, room, 420).slideH, room - 420);
  eq('squeeze: a stack that fits leaves the slide alone', squeezeForStack(R, room, 300).slideH, 367);
  eq('squeeze: not flagged when it fits', squeezeForStack(R, room, 300).squeezed, false);
  eq('squeeze: the bar state is left alone', squeezeForStack(rowLayout(713, 390, AR43, null, true), room, 490).slideH, BAR_H);
  // the reader's split is an input, never changed: the same R in One view
  eq('squeeze: the saved split is not touched', R.slideH, 367);
  // stable: after the slide gave height the room is the same, so is the answer
  eq('squeeze: stable on the next measure', squeezeForStack(R, (room - S.slideH) + S.slideH, 490).slideH, 196);
}

/* ------------------- reading line anchor (acceptance problem 1, check f.12) */
{
  const bar = 52;
  const line = 0.35 * 865; // 302.75
  // a card at the top and the paragraph on the line under it: keep the paragraph
  const p1 = pickLineBlock([{ top: 70, bottom: 230 }, { top: 257, bottom: 420 }], bar, line, 865);
  eq('line: the block on the line', p1?.i, 1);
  eq('line: its top is kept', p1?.keep, 'top');
  // a tall block over the bar and the line keeps the share above the line
  const p2 = pickLineBlock([{ top: -100, bottom: 500 }], bar, line, 865);
  eq('line: straddling the bar keeps a share', p2?.keep, 'share');
  eq('line: the share', p2 && p2.keep === 'share' ? Math.round(p2.frac * 1000) : -1, Math.round(((line + 100) / 600) * 1000));
  // the line in a gap between blocks: the next block
  const p3 = pickLineBlock([{ top: 60, bottom: 290 }, { top: 310, bottom: 500 }], bar, line, 865);
  eq('line: gap picks the next block', p3?.i, 1);
  eq('line: nothing on screen', pickLineBlock([{ top: 60, bottom: 290 }, { top: 900, bottom: 1200 }], bar, line, 865), null);
  eq('line: no blocks', pickLineBlock([], bar, line, 865), null);
}

console.log(`panel layout: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
