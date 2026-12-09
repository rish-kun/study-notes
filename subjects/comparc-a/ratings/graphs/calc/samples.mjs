// Three sample graphs, all with numbers from the Comparc notes (SPEC.md
// section 8.4 says why each is a good graph). Shared by the mockup and by
// graph-render.check.mjs.

// Part 1, "Amdahl's Law" (l1-amdahls-law). The notes work f = 0.8: P = 16
// gives 4.0 and the limit is 5.0 (Example 2 from slide 45).
export const amdahl = {
  id: 'l1-amdahl-curve',
  caption: 'Overall speedup against the improvement factor $P$ of the affected part.',
  rule: 'Speedup = 1 / ((1 - f) + f / P)',
  note: 'The improvement factor runs along the bottom, doubling at each step; the overall speedup runs up the side. Follow the curve to the right: it climbs quickly at first and then flattens under the dashed limit line. Find the speedup at $P$ = 16, then move the slider for $f$ and watch the limit move.',
  spec: {
    why: 'The curve flattens under 1 / (1 - f) however large P gets; the two worked examples give single values and do not show that there is a ceiling or how early the curve bends.',
    from: 'own',
    x: { var: 'P', label: 'Improvement factor $P$', min: 1, max: 64, scale: 'log2', snap: 1 },
    y: { label: 'Overall speedup', min: 1, max: 6 },
    params: [{ name: 'f', label: 'Affected fraction $f$', min: 0.1, max: 0.95, step: 0.05, value: 0.8 }],
    series: [{ id: 's', label: 'Speedup', fn: '1 / ((1 - f) + f / P)' }],
    marks: [
      { kind: 'hline', y: '1 / (1 - f)', label: 'limit', color: 'grey' },
      { kind: 'point', series: 's', x: 16, label: 'P = 16' },
    ],
    readouts: [{ label: 'Limit 1 / (1 - f)', expr: '1 / (1 - f)', digits: 2 }],
    presets: [{ label: 'f = 0.1 (slide 44)', set: { f: 0.1 } }, { label: 'f = 0.8 (slide 45)', set: { f: 0.8 } }],
    digits: 2,
  },
};

// Part 14, "Larger Blocks" (l30a-larger-blocks): the chart of slide 27, today
// a pgfplots drawing (l30a-block-size-chart). Cache size is an ordered
// quantity, so the five lines take one hue in five steps.
export const blocks = {
  id: 'l30a-block-size-chart',
  caption: 'Miss rate against block size for five cache sizes, with values read from the chart on slide 27.',
  note: 'Block size runs along the bottom, 4 to 256 bytes, with each step four times the last; miss rate in percent runs up the side. Each line is one cache size, named at its right end, and a stronger line is a larger cache. Start with the 1 KB line: it falls to its lowest point at 64 bytes, then climbs again. Find the block size where the 8 KB line is lowest.',
  spec: {
    why: 'Each line falls and then rises again, and the rise is steep for a small cache and absent for a large one; the table gives the 20 numbers but not that shape.',
    from: 'L30-27',
    x: { label: 'Block size', unit: 'bytes', min: 4, max: 256, scale: 'log2', ticks: [4, 16, 64, 256] },
    y: { label: 'Miss rate', unit: '%', min: 0, max: 40 },
    colors: 'ramp',
    series: [
      { id: 'k1', label: '1 KB', data: [[4, 37.5], [16, 22], [64, 18.5], [256, 27]] },
      { id: 'k8', label: '8 KB', data: [[4, 16], [16, 10], [64, 7.5], [256, 8]] },
      { id: 'k16', label: '16 KB', data: [[4, 11.5], [16, 6], [64, 5], [256, 6]] },
      { id: 'k64', label: '64 KB', data: [[4, 5.5], [16, 3], [64, 2], [256, 2]] },
      { id: 'k256', label: '256 KB', data: [[4, 2.5], [16, 1], [64, 1], [256, 1]] },
    ],
  },
};

// Part 14, "Cache Performance" (l30a-performance-example, slides 31 to 34):
// the three machines of the worked example. CPI with stalls: 3.376, 2.376,
// 4.752, as in the notes' collected results table.
export const stalls = {
  id: 'l30a-stall-share',
  caption: 'Clock cycles per instruction for the three machines of slide 31, split into execution and memory stalls.',
  note: 'Each bar is one machine, and its full height is the CPI with stalls. The bottom part is the CPI without stalls; the two parts above it are the stall cycles of the instruction cache and of the data cache. Compare how much of each bar is stall: it is the smallest share for the machine as given and the largest for the doubled clock. Find the bar whose stall parts add up to 2.752.',
  spec: {
    why: 'The stall parts stay the same height when the base CPI halves, and double when the clock doubles, so the share of the bar that is waiting grows; the results table lists the totals but not the shares side by side.',
    from: 'own',
    x: { label: 'Machine', categories: ['As given', 'CPI 1', 'Doubled clock'] },
    y: { label: 'Cycles per instruction', min: 0, max: 5 },
    stack: true,
    series: [
      { id: 'base', label: 'Execution', data: [2, 1, 2], color: 'grey' },
      { id: 'ic', label: 'Instruction cache stalls', data: [0.8, 0.8, 1.6], color: 'blue' },
      { id: 'dc', label: 'Data cache stalls', data: [0.576, 0.576, 1.152], color: 'amber' },
    ],
    digits: 3,
  },
};

export const SAMPLES = [amdahl, blocks, stalls];
