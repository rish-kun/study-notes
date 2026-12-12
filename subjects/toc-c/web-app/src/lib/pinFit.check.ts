// Node test for the pin board sizes (lib/pinFit.ts). Run with plain node
// (v23.6 or newer strips the types):
//
//   node web-app/src/lib/pinFit.check.ts
//
// The tables are those of the UI proposal (skill references/UI_PROPOSAL.md),
// section d.3 (One view) and d.4 (All view). Exits 1 if any case fails.
//
// Reading the d.3 table: its "Stage" column gives the picture box width
// (the stage minus its 12px of padding: panel width minus 46) and the stage
// height itself, so a row "393 by 292" is fitOne(393 + 12, 292, ...).

import { FILL_BELOW, HEAD_ALL, MAX_SCALE, MIN_PIC, MIN_SHARE, PAD, TOOL_ICON, TOOL_PAD, allocStack, fitOne, toolLabels, toolRowWidth } from './pinFit.ts';
import type { ToolLabels, ToolText } from './pinFit.ts';

let failed = 0;
let passed = 0;
function ok(name: string, cond: boolean, info = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `\n  ${info}` : ''}`);
  }
}
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

const MEDIAN = { w: 408, h: 159 };
const TALLEST = { w: 319, h: 290 };

/* ---------------------------------------------------------- d.3, One view */

const D3: { win: string; picW: number; stageH: number; med: [number, number, number]; tall: [number, number, number] }[] = [
  { win: '1280 by 765', picW: 344, stageH: 229, med: [344, 134, 0.84], tall: [239, 217, 0.75] },
  { win: '1440 by 865', picW: 393, stageH: 292, med: [393, 153, 0.96], tall: [308, 280, 0.97] },
  { win: '1680 by 965', picW: 546, stageH: 292, med: [546, 213, 1.34], tall: [308, 280, 0.97] },
  { win: '1920 by 995', picW: 674, stageH: 305, med: [674, 263, 1.65], tall: [322, 293, 1.01] },
];

for (const r of D3) {
  for (const [name, d, exp] of [
    ['median', MEDIAN, r.med],
    ['tallest', TALLEST, r.tall],
  ] as const) {
    const f = fitOne(r.picW + PAD, r.stageH, d.w, d.h);
    ok(
      `d.3 ${r.win} ${name} diagram`,
      near(f.w, exp[0], 1) && near(f.h, exp[1], 1) && near(f.scale, exp[2], 0.01),
      `got ${f.w.toFixed(1)} by ${f.h.toFixed(1)} (${f.scale.toFixed(3)}), want ${exp[0]} by ${exp[1]} (${exp[2]})`,
    );
    // always whole: inside the picture box in both directions, aspect kept
    ok(`d.3 ${r.win} ${name} inside the stage`, f.w <= r.picW + 1e-6 && f.h <= r.stageH - PAD + 1e-6);
    ok(`d.3 ${r.win} ${name} aspect`, near(f.w / f.h, d.w / d.h, 0.01 * (d.w / d.h)));
  }
  // the median diagram at 1680 and 1920 draws above 1.2 px per pt: no Fill height
  const fm = fitOne(r.picW + PAD, r.stageH, MEDIAN.w, MEDIAN.h);
  if (fm.scale >= FILL_BELOW) ok(`d.3 ${r.win} median: no Fill height above ${FILL_BELOW} px per pt`, fm.fill === null);
}

/* ------------------------------------------------- fit rules and the caps */

{
  // the 2 px per pt cap in a large stage
  const f = fitOne(900, 700, 100, 50);
  ok('cap: a small diagram draws at 2 px per pt at most', near(f.w, 200, 1e-6) && near(f.scale, MAX_SCALE, 1e-9), `got ${f.w}`);
  ok('cap: no Fill height when the cap already holds', f.fill === null);
}
{
  // a wide strip (aspect about 5.4) at 1440: Fill height is offered, as tall as
  // the stage allows but at most 2 x its natural height
  const f = fitOne(405, 292, 430, 80);
  ok('fill: wide strip fitted below 1.2 px per pt', f.scale < FILL_BELOW, `scale ${f.scale}`);
  ok('fill: offered for a wide strip', !!f.fill);
  if (f.fill) {
    ok('fill: at most 2 x natural height', near(f.fill.h, Math.min(292 - PAD, 2 * 80), 1e-6), `h ${f.fill.h}`);
    ok('fill: aspect kept', near(f.fill.w / f.fill.h, 430 / 80, 1e-6));
    ok('fill: at least 15 percent larger', f.fill.w >= 1.15 * f.w);
  }
  // a short stage: filling is limited by the stage height
  const g = fitOne(405, 120, 430, 80);
  ok('fill: limited by the stage height', !!g.fill && near(g.fill.h, 120 - PAD, 1e-6), JSON.stringify(g.fill));
}
{
  // a near square figure is height limited: filling gains nothing
  const f = fitOne(405, 292, 300, 280);
  ok('fill: none for a near square figure', f.fill === null, JSON.stringify(f));
  ok('fit: height limited', near(f.h, 292 - PAD, 1e-6));
}
{
  // gain just under 15 percent: not offered
  // stage 405 x 292, diagram 300 x 200: fit w = min(393, 600, 280 x 1.5 = 420) = 393; fill 420 x 280: gain 1.069
  const f = fitOne(405, 292, 300, 200);
  ok('fill: not offered below a 15 percent gain', f.fill === null, JSON.stringify(f));
}
{
  const f = fitOne(405, 292, 0, 100);
  ok('fit: a diagram without a size draws nothing', f.w === 0 && f.h === 0 && f.fill === null);
  const g = fitOne(10, 10, 400, 150);
  ok('fit: a stage smaller than its padding draws nothing', g.w === 0 && g.h === 0);
}

/* --------------------------------------------------------- d.4, All view */

{
  // 1440 by 865, Slides off: board 769 above the strip, stage 405 (picture 393)
  const one = allocStack(10000, 405, [MEDIAN]);
  ok('d.4 a median pane wants about 197px', near(one.panes[0], 197, 1), `got ${one.panes[0]}`);
  const four = [MEDIAN, MEDIAN, MEDIAN, MEDIAN];
  const wants = allocStack(10000, 405, four);
  ok('d.4 four median panes want about 789px', near(wants.total, 789, 2), `got ${wants.total}`);
  const s = allocStack(769, 405, four);
  const f = s.pics[0].h / wants.pics[0].h;
  ok('d.4 four medians in 769: each shrinks by about 3 percent', f > 0.95 && f < 0.99, `factor ${f.toFixed(3)}`);
  ok('d.4 four medians in 769: all visible, no scrolling', !s.scroll && s.total <= 769, `total ${s.total}`);
  ok('d.4 four medians in 769: aspect kept', s.pics.every((p) => near(p.w / p.h, MEDIAN.w / MEDIAN.h, 0.02)));

  // three pins, Slides off at 1440 by 865 (check 41): every picture complete at full width
  const three = allocStack(769, 405, [MEDIAN, MEDIAN, MEDIAN]);
  ok('d.4 three pins in 769 get what they want', !three.scroll && near(three.pics[0].w, 393, 1), JSON.stringify(three.pics));

  // Slides on (board 356): two medians draw at 0.84 px per pt instead of 0.96
  const two = allocStack(356, 405, [MEDIAN, MEDIAN]);
  ok('d.4 two medians in 356 draw at about 0.84 px per pt', near(two.pics[0].w / MEDIAN.w, 0.84, 0.01), `scale ${(two.pics[0].w / MEDIAN.w).toFixed(3)}`);
  ok('d.4 two medians in 356: no scrolling', !two.scroll && two.total <= 356);
}
{
  // eight pins in a short board: nobody below its minimum, the board scrolls
  const eight = Array.from({ length: 8 }, (_, i) => (i % 2 ? MEDIAN : TALLEST));
  const s = allocStack(356, 405, eight);
  const floors = eight.map((d) => Math.max(MIN_PIC, MIN_SHARE * d.h));
  ok('d.4 eight pins: every picture at or above max(72, 0.6 x natural)', s.pics.every((p, i) => p.h >= Math.floor(floors[i])), JSON.stringify(s.pics.map((p) => p.h)));
  ok('d.4 eight pins in 356: the board scrolls', s.scroll);
  // the same eight in a tall board: shrink without scrolling
  const t = allocStack(1500, 405, eight);
  const minTotal = eight.length * (HEAD_ALL + PAD) + floors.reduce((a, x) => a + x, 0);
  ok('d.4 eight pins: no scrolling while the minimums fit', minTotal <= 1500 && !t.scroll && t.total <= 1500, `total ${t.total}`);
  ok('d.4 eight pins: still at or above the minimums', t.pics.every((p, i) => p.h >= Math.floor(floors[i])));
}
{
  // a thin strip whose full width picture is under 72px keeps that height: a
  // minimum never makes a picture taller than it wants
  const strip = { w: 516, h: 63 };
  const s = allocStack(200, 405, [strip, MEDIAN, MEDIAN]);
  const want = (405 - PAD) / (strip.w / strip.h);
  ok('d.4 minimum never above the want', s.pics[0].h <= want + 1e-6, `h ${s.pics[0].h}, want ${want}`);
}
{
  // an open explanation adds its height to its pane
  const a = allocStack(10000, 405, [MEDIAN]);
  const b = allocStack(10000, 405, [{ ...MEDIAN, extra: 120 }]);
  ok('d.4 extra height is added to its pane', b.panes[0] === a.panes[0] + 120);
  // proportional shrink: equal diagrams stay equal
  const c = allocStack(400, 405, [MEDIAN, { ...MEDIAN, extra: 60 }]);
  ok('d.4 proportional shrink keeps equal pictures equal', c.pics[0].h === c.pics[1].h && c.total <= 400, JSON.stringify(c));
}

/* ------------------------------------------ the One view tool row (F3) */

{
  const ALL: ToolText[] = ['note', 'large', 'source'];
  // TOC C QA, F3: at 1280 by 800 the section pin of Figure 67 (Explanation,
  // Open large, Show in notes, Fill height, Keep, Hide) drew Keep at 1264 to
  // 1292 and Hide at 1292 to 1320 in a pane ending at 1280: the row wanted
  // about 440 px. Pane widths of the d.3 table: the picture box plus 46.
  const need = toolRowWidth(ALL, 3, 'long');
  ok('F3 the long section row is about 440 px', near(need, 440, 6), String(need));
  for (const [win, paneW] of [['1280', 344 + 46], ['1440', 393 + 46], ['1680', 546 + 46], ['1920', 674 + 46]] as [string, number][]) {
    for (const icons of [1, 2, 3]) {
      for (const texts of [ALL, ALL.slice(1)]) {
        const mode = toolLabels(paneW, texts, icons);
        ok(`F3 ${win}: ${texts.length} labelled buttons and ${icons} icon(s) fit the ${paneW} px pane (${mode})`, toolRowWidth(texts, icons, mode) <= paneW);
      }
    }
  }
  ok('F3 1280: the section pin with Fill height shortens its labels', toolLabels(390, ALL, 3) === 'short');
  ok('F3 1280: the reader pin with Fill height shortens its labels too', toolLabels(390, ALL, 2) === 'short');
  ok('F3 1280: the reader pin without Fill height keeps the long labels', toolLabels(390, ALL, 1) === 'long');
  ok('F3 1680: the section pin keeps the long labels', toolLabels(592, ALL, 3) === 'long');
  // every width from a phone to a wide window: the row fits whenever it can
  const order: ToolLabels[] = ['long', 'short', 'none'];
  let bad = '';
  let prev = 0;
  for (let w = 150; w <= 900 && !bad; w++) {
    for (const icons of [1, 2, 3]) {
      const mode = toolLabels(w, ALL, icons);
      const fits = toolRowWidth(ALL, icons, mode) <= w;
      const minimum = toolRowWidth(ALL, icons, 'none');
      if (!fits && w >= minimum) bad = `${w} px, ${icons} icons: ${mode} does not fit`;
      // a longer label set is chosen exactly when it fits
      const i = order.indexOf(mode);
      if (i > 0 && toolRowWidth(ALL, icons, order[i - 1]) <= w) bad = `${w} px, ${icons} icons: ${mode} although ${order[i - 1]} fits`;
    }
    const m = order.indexOf(toolLabels(w, ALL, 3));
    if (w > 150 && m > prev) bad = `${w} px: labels got longer then shorter as the pane widened`;
    prev = m;
  }
  ok('F3 the chosen labels always fit and are the longest that fit', !bad, bad);
  ok('F3 icons only still fits the narrowest panel', toolRowWidth(ALL, 3, 'none') <= 320 && toolRowWidth(ALL, 3, 'none') >= TOOL_PAD + 3 * TOOL_ICON);
  ok('F3 an unmeasured row keeps the long labels', toolLabels(0, ALL, 3) === 'long');
}

console.log(`pinFit: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
