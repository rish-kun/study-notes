# Graphs {slides:L1-1} {#gx-graphs}

Block intro-1. This page is a test fixture for graphs; it is built and checked, never published. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Curve {slides:L1-2} {#gx-curve-sec}

Block curve-1. The worked examples give single speedups; {{fig:gx-curve}} draws the law for one affected fraction. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-curve
Overall speedup against the improvement factor $P$ of the affected part.

$$
\text{Speedup} = \frac{1}{(1 - f) + f / P}
$$

```graph
{
  "why": "The curve flattens under 1 / (1 - f) however large P gets; the two worked examples give single values and do not show that there is a ceiling or how early the curve bends.",
  "from": "own",
  "x": {"var": "P", "label": "Improvement factor $P$", "min": 1, "max": 64, "scale": "log2", "snap": 1},
  "y": {"label": "Overall speedup", "min": 1, "max": 6},
  "params": [
    {"name": "f", "label": "Affected fraction $f$", "min": 0.1, "max": 0.95, "step": 0.05, "value": 0.8}
  ],
  "series": [
    {"id": "s", "label": "Speedup", "fn": "1 / ((1 - f) + f / P)"}
  ],
  "marks": [
    {"kind": "hline", "y": "1 / (1 - f)", "label": "limit", "color": "grey"},
    {"kind": "point", "series": "s", "x": 16, "label": "P = 16"}
  ],
  "readouts": [
    {"label": "Limit 1 / (1 - f)", "expr": "1 / (1 - f)", "digits": 2}
  ],
  "presets": [
    {"label": "f = 0.1 (small part)", "set": {"f": 0.1}},
    {"label": "f = 0.8 (as in the text)", "set": {"f": 0.8}}
  ],
  "digits": 2
}
```
:::
:::explain
The improvement factor runs along the bottom, doubling at each step; the overall speedup runs up the side. Follow the curve to the right: it climbs quickly at first and then flattens under the dashed limit line. Find the speedup at $P = 16$, then move the slider for $f$ and watch the limit move.
:::

Block curve-2. Raise the fraction and the limit leaves the frame: [raise $f$ to 0.95](#fig:gx-curve?f=0.95). Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Family {slides:L1-2} {#gx-family-sec}

Block family-1. {{fig:gx-family}} draws five fractions at once. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-family
Speedup against $P$ for five affected fractions, one line each.

```graph
{
  "why": "Each line flattens under its own ceiling, and the ceiling rises steeply as the fraction nears one, a gap that widens to the right.",
  "from": "own",
  "x": {"var": "P", "label": "Improvement factor $P$", "min": 1, "max": 64, "scale": "log2"},
  "y": {"label": "Overall speedup", "min": 0, "max": 16},
  "colors": "ramp",
  "series": [
    {"id": "f50", "label": "f = 0.5", "fn": "1 / (0.5 + 0.5 / P)"},
    {"id": "f70", "label": "f = 0.7", "fn": "1 / (0.3 + 0.7 / P)"},
    {"id": "f80", "label": "f = 0.8", "fn": "1 / (0.2 + 0.8 / P)"},
    {"id": "f90", "label": "f = 0.9", "fn": "1 / (0.1 + 0.9 / P)", "domain": [1, 32]},
    {"id": "f95", "label": "f = 0.95", "fn": "1 / (0.05 + 0.95 / P)"}
  ]
}
```
:::
:::explain
Each line is one affected fraction, named at its right end, and a stronger line is a larger fraction. Follow the f = 0.95 line: it keeps climbing long after the f = 0.5 line has flattened. The f = 0.9 line stops at $P = 32$. Find the speedup of the f = 0.8 line at $P = 16$.
:::

Block family-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## A Diagram Between {slides:L1-3} {#gx-between}

Block between-1. {{fig:gx-tikz}} is a TikZ diagram placed between graphs, so its number continues theirs and the graph after it continues its own. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::diagram gx-tikz
Diagram one: four blocks in a square.
:::
:::explain
The drawing labelled gx-tikz shows four blocks in a square, with arrows around it. Each box carries its own label, so the figure can be told apart from the graphs at a glance. Follow the arrows from the top left box.
:::

Block between-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Data {slides:L1-4} {#gx-data-sec}

Block data-1. {{fig:gx-data}} redraws the chart of slide 4 of this fixture, five cache sizes from 1 to 256 kilobytes (KB). Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-data
Five cache sizes, one line each, with values read from the chart on slide 4.

```graph
{
  "why": "Each line falls and then rises again, and the rise is steep for a small cache and absent for a large one; the 20 numbers alone do not show that shape.",
  "from": "L1-4",
  "x": {"label": "Block size", "unit": "bytes", "min": 4, "max": 256, "scale": "log2", "ticks": [4, 16, 64, 256]},
  "y": {"label": "Miss rate", "unit": "%", "min": 0, "max": 40},
  "series": [
    {"id": "k1", "label": "1 KB", "data": [[4, 37.5], [16, 22], [64, 18.5], [256, 27]]},
    {"id": "k8", "label": "8 KB", "data": [[4, 16], [16, 10], [64, 7.5], [256, 8]]},
    {"id": "k16", "label": "16 KB", "data": [[4, 11.5], [16, 6], [64, 5], [256, 6]]},
    {"id": "k64", "label": "64 KB", "data": [[4, 5.5], [16, 3], [64, 2], [256, 2]]},
    {"id": "k256", "label": "256 KB", "data": [[4, 2.5], [16, 1], [64, 1], [256, 1]]}
  ]
}
```
:::
:::explain
The horizontal axis runs from 4 to 256 bytes, each step four times the last; the vertical axis is in percent. Each line is one cache size. Start with the 1 KB line: it falls to its lowest point at 64 bytes, then climbs again. Find the size on the horizontal axis where the 8 KB line is lowest.
:::

Block data-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Hues {slides:L1-5} {#gx-hues-sec}

Block hues-1. {{fig:gx-hues}} has five series in five hues and a grey target line. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-hues
Five series in five hues, with a dashed bound and a grey target.

```graph
{
  "why": "The Alpha line climbs past the Gamma line near a count of 3 while the dashed Bound stays above every line, a crossing that a table of thirty numbers hides.",
  "from": "own",
  "x": {"label": "Count", "min": 1, "max": 6},
  "y": {"label": "Value", "min": 0, "max": 10},
  "series": [
    {"id": "a", "label": "Alpha", "data": [[1, 1], [2, 2.5], [3, 4], [4, 5], [5, 5.5], [6, 6]]},
    {"id": "b", "label": "Beta", "data": [[1, 3], [2, 3.2], [3, 3.6], [4, 4.4], [5, 5.6], [6, 7.2]]},
    {"id": "c", "label": "Gamma", "data": [[1, 5], [2, 4.4], [3, 3.9], [4, 3.6], [5, 3.4], [6, 3.3]]},
    {"id": "d", "label": "Delta", "data": [[1, 2], [2, 3.8], [3, 5], [4, 5.6], [5, 5.8], [6, 5.9]]},
    {"id": "e", "label": "Bound", "data": [[1, 6], [2, 6.5], [3, 7], [4, 7.5], [5, 8], [6, 8.5]], "dash": true}
  ],
  "marks": [
    {"kind": "hline", "y": 9, "label": "target", "color": "grey"}
  ]
}
```
:::
:::explain
Count runs along the bottom and the value up the side. Follow the Alpha line: it starts lowest and crosses the Gamma line near a count of 3. The dashed Bound line stays above every other line, and the grey target line above them all. Find the value of the Beta line at a count of 4, then press a name in the legend to hide that line.
:::

Block hues-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Log Scales {slides:L1-5} {#gx-log-sec}

Block log-1. {{fig:gx-log}} redraws a chart of slide 5 on two decimal log scales. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-log
Access time against capacity for seven levels of storage, read from the chart on slide 5.

```graph
{
  "why": "The access time climbs slowly through the caches and then jumps by orders of magnitude past main memory, a knee that only log scales on both axes can show.",
  "from": "L1-5",
  "x": {"label": "Capacity", "unit": "bytes", "min": 100, "max": 100000000000000, "scale": "log10", "ticks": [100, 10000, 1000000, 100000000, 10000000000, 1000000000000, 100000000000000]},
  "y": {"label": "Access time", "unit": "ns", "min": 0.1, "max": 100000000, "scale": "log10", "ticks": [0.1, 10, 1000, 100000, 10000000]},
  "series": [
    {"id": "lvl", "label": "Access time", "type": "points", "data": [[1000, 0.3], [65536, 1], [1048576, 4], [33554432, 12], [17179869184, 80], [1000000000000, 100000], [10000000000000, 10000000]]}
  ],
  "marks": [
    {"kind": "vline", "x": 17179869184, "label": "main memory"},
    {"kind": "point", "series": "lvl", "x": 65536, "label": "64 KB"}
  ]
}
```
:::
:::explain
Capacity runs along the bottom and access time up the side, and on both axes each grid line is a hundred times the last. Follow the points from the left: they climb gently through the caches, then leap past the main memory line. Find the access time at 64 KB, the ringed point.
:::

Block log-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Bars {slides:L1-6} {#gx-bars-sec}

Block bars-1. {{fig:gx-bars}} compares two predictors on four benchmarks. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-bars
Misprediction rate of two predictors on four benchmarks, read from the chart on slide 6.

```graph
{
  "why": "The two bars stay level on gcc and li and split apart on espresso, where the gap between the predictors is widest; a list of numbers hides that.",
  "from": "L1-6",
  "x": {"label": "Benchmark", "categories": ["gcc", "li", "eqntott", "espresso"]},
  "y": {"label": "Mispredictions", "unit": "%", "min": 0, "max": 20},
  "series": [
    {"id": "small", "label": "4096 entries", "data": [12, 10, 18, 11]},
    {"id": "big", "label": "Unlimited", "data": [11, 10, null, 5], "color": "grey"}
  ]
}
```
:::
:::explain
Each pair of bars is one benchmark: the 4096 entries bar first, the Unlimited bar beside it. Compare the pairs: level on gcc and li, far apart on espresso. The eqntott pair has one bar only, because the slide gives no Unlimited value there. Find the 4096 entries value on espresso.
:::

Block bars-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Stack {slides:L1-7} {#gx-stack-sec}

Block stack-1. {{fig:gx-stack}} splits the cycles per instruction (CPI) of each machine into its parts. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-stack
Clock cycles per instruction for three machines, split into execution and memory stalls.

```graph
{
  "why": "The stall parts stay the same height when the base CPI halves, and double when the clock doubles, so the share of the bar that is waiting grows.",
  "from": "own",
  "x": {"label": "Machine", "categories": ["As given", "CPI 1", "Doubled clock"]},
  "y": {"label": "Cycles per instruction", "min": 0, "max": 5},
  "stack": true,
  "series": [
    {"id": "base", "label": "Execution", "data": [2, 1, 2], "color": "grey"},
    {"id": "ic", "label": "Instruction cache stalls", "data": [0.8, 0.8, 1.6], "color": "blue"},
    {"id": "dc", "label": "Data cache stalls", "data": [0.576, 0.576, 1.152], "color": "amber"}
  ],
  "digits": 3
}
```
:::
:::explain
Each bar is one machine, and its full height is the CPI with stalls. The bottom part is the CPI without stalls; the two parts above it are the stall cycles of the instruction cache and of the data cache. Compare how much of each bar is stall, and find the bar whose stall parts add up to 2.752.
:::

Block stack-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Plain Pages {slides:L1-7} {#gx-plain}

Block plain-1. This section has no graph and no figure: a long run of text between graphs, so the graphs above and below are far from the window while the reader is here. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-3. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

| Row | Plain value |
| :- | -: |
| plain-a | 1 |
| plain-b | 2 |
| plain-c | 3 |

Block plain-4. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-5. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-6. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-7. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-8. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-9. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-10. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-11. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-12. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-13. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block plain-14. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Area {slides:L1-8} {#gx-area-sec}

Block area-1. {{fig:gx-area}} shows demand under a fixed capacity. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-area layout=stack
Demand over a day against a fixed capacity.

```graph
{
  "why": "Demand rises to a peak above the capacity line only in the middle of the day, and the band shows how long the excess lasts.",
  "from": "own",
  "x": {"label": "Hour", "min": 0, "max": 24, "snap": 1},
  "y": {"label": "Load", "unit": "%", "min": 0, "max": 100},
  "aspect": "wide",
  "series": [
    {"id": "demand", "label": "Demand", "type": "area", "fn": "20 + 60 * exp(-((x - 12) / 5) ^ 2)"},
    {"id": "cap", "label": "Capacity", "fn": "70", "dash": true, "color": "grey"}
  ],
  "marks": [
    {"kind": "band", "x": [9, 15], "label": "peak hours"},
    {"kind": "text", "x": 1, "y": 92, "label": "night"}
  ]
}
```
:::
:::explain
Hours run along the bottom and the load up the side. Follow the Demand area: it rises to its peak at hour 12 and crosses the dashed Capacity line on the way. Find the load of the Demand area at hour 12.
:::

Block area-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Step {slides:L1-8} {#gx-step-sec}

Block step-1. {{fig:gx-step}} counts passes against frames. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-step
Passes over the data against the number of frames.

```graph
{
  "why": "The count falls in steps rather than smoothly, and the steps shrink as frames are added, a floor that the formula alone hides.",
  "from": "own",
  "x": {"label": "Frames", "min": 1, "max": 12, "snap": 1},
  "y": {"label": "Passes", "min": 0, "max": 13},
  "aspect": "square",
  "series": [
    {"id": "p", "label": "Passes", "type": "step", "fn": "ceil(12 / x)"}
  ],
  "marks": [
    {"kind": "vline", "x": 4, "label": "four frames"}
  ]
}
```
:::
:::explain
Frames run along the bottom and passes up the side. Follow the staircase down: each step is one more frame. Find the number of passes at four frames, where the vertical line stands.
:::

Block step-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Points {slides:L1-9} {#gx-points-sec}

Block points-1. {{fig:gx-points}} sets twelve measured points beside the model line. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-points
Twelve measured times and the model line through them.

```graph
{
  "why": "The measured points scatter around the model line and drift above it at the largest sizes, a gap that grows; the table of twelve numbers hides it.",
  "from": "own",
  "x": {"label": "Size", "min": 0, "max": 13},
  "y": {"label": "Time", "unit": "ms", "min": 0, "max": 30},
  "series": [
    {"id": "m", "label": "Measured", "type": "points", "data": [[1, 3.2], [2, 5.1], [3, 7.3], [4, 8.8], [5, 11.2], [6, 13.1], [7, 14.6], [8, 17.4], [9, 19.8], [10, 22.5], [11, 25.1], [12, 27.9]]},
    {"id": "fit", "label": "Model", "fn": "1 + 2 * x"}
  ]
}
```
:::
:::explain
Size runs along the bottom and time up the side. Follow the Model line and compare the Measured points with it: they sit close at first and drift above it past a size of 8. Find the measured time at a size of 12.
:::

Block points-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Two Sliders {slides:L1-9} {#gx-two-sec}

Block two-1. Set both sliders of {{fig:gx-two}} from here: [a = 2 and b = 0.5](#fig:gx-two?a=2&b=0.5). Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-two
A power curve with two sliders and three readouts.

$$
y = a x^{b}
$$

```graph
{
  "why": "The curve bends down when the exponent is under one and climbs steeply above it, and the end value leaves the frame at the largest settings.",
  "from": "own",
  "x": {"label": "Input $x$", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "a", "label": "Scale $a$", "min": 1, "max": 4, "step": 0.5, "value": 1},
    {"name": "b", "label": "Exponent $b$", "min": 0.25, "max": 1.5, "step": 0.25, "value": 0.5}
  ],
  "series": [
    {"id": "y", "label": "Output", "fn": "a * x ^ b"}
  ],
  "marks": [
    {"kind": "hline", "y": "a * 10 ^ b", "label": "end value"}
  ],
  "readouts": [
    {"label": "End value", "expr": "a * 10 ^ b", "digits": 2},
    {"label": "Ratio", "expr": "10 ^ b", "digits": 2},
    {"label": "Value at x = 1", "expr": "a", "digits": 1}
  ],
  "presets": [
    {"label": "Square root", "set": {"a": 1, "b": 0.5}},
    {"label": "Straight", "set": {"a": 1, "b": 1}}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the curve: with $b = 0.5$ it bends down. Move the slider for $b$ above one and watch the curve climb; or raise $a$ to 4 alone and the end value line leaves the frame. Find the end value at $a = 2$ and $b = 0.5$.
:::

Block two-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## A Gap {slides:L1-9} {#gx-break-sec}

Block break-1. {{fig:gx-break}} has no value at one point. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-break
A function with no value at $x = 2$.

```graph
{
  "why": "The line falls toward minus infinity on the left of 2 and returns from plus infinity on its right, a break the formula hides.",
  "from": "own",
  "x": {"label": "Input $x$", "min": 0, "max": 5, "snap": 0.1},
  "y": {"label": "Output", "min": -5, "max": 5},
  "series": [
    {"id": "g", "label": "Output", "fn": "1 / (x - 2)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line from the left: it falls steeply near 2 and returns from the top on the other side. Find the output at an input of 3, then read the value at 2.
:::

Block break-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block break-3. {{fig:gx-tikz2}} is the second TikZ diagram, so pin boards can hold both kinds with {{fig:gx-curve}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::diagram gx-tikz2
Diagram two: two boxes and a diamond.
:::
:::explain
The drawing labelled gx-tikz2 shows two boxes and a diamond in a row. Each box carries its own label, so the figure can be told apart from the graphs at a glance. Follow the arrows from left to right.
:::

Block break-4. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Far Pin {slides:L1-10} {pin:gx-curve} {#gx-far}

Block far-1. This section keeps {{fig:gx-curve}} beside the text, from an earlier section. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block far-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block far-3. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block far-4. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block far-5. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block far-6. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block far-7. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Own Pin {slides:L1-10} {pin:gx-own} {#gx-own-sec}

Block own-1. The graph of this section is kept beside the text once it scrolls away: {{fig:gx-own}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-own
Hit time against cache size, with a slider for the base time.

```graph
{
  "why": "The time climbs slowly with size and then faster past a knee, and the knee moves when the base time changes; the text works one size.",
  "from": "own",
  "x": {"label": "Size", "unit": "KB", "min": 1, "max": 256, "scale": "log2", "snap": 1},
  "y": {"label": "Hit time", "unit": "ns", "min": 0, "max": 6},
  "params": [
    {"name": "t", "label": "Base time $t$", "min": 0.5, "max": 2, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "h", "label": "Hit time", "fn": "t + 0.002 * x ^ 1.3"}
  ]
}
```
:::
:::explain
Size runs along the bottom, doubling at each step, and the hit time up the side. Follow the line: it stays flat and bends up past 64 KB. Move the slider for $t$ and watch the whole line shift. Find the hit time at 128 KB.
:::

Block own-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block own-3. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block own-4. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block own-5. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block own-6. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block own-7. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Practice Link {slides:L1-10} {#gx-practice}

Block practice-1. The question below has no graph in it, since a question body holds no directive; its links open the graphs it names over Practice. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::question Read a speedup off the curve {#gx-q-speedup}
Use {{fig:gx-curve}} at its authored fraction $f = 0.8$. What overall speedup does an improvement factor of $P = 16$ give, and what is the limit as $P$ grows?
:::
:::solution
**Given.** The affected fraction $f = 0.8$ and the improvement factor $P = 16$.

**Find.** The overall speedup at $P = 16$, and its limit as $P$ grows.

**Method.** Put the values into $\text{Speedup} = 1 / ((1 - f) + f / P)$, then let $f / P$ go to zero.

1. The part left alone: $1 - 0.8 = 0.2$.
2. The improved part: $0.8 / 16 = 0.05$.
3. Their sum: $0.2 + 0.05 = 0.25$, so the speedup is $1 / 0.25 = 4$.
4. As $P$ grows, $0.8 / P$ goes to zero and the sum goes to $0.2$, so the limit is $1 / 0.2 = 5$.

**Check.** The ringed point of {{fig:gx-curve}} reads $4.00$ at $P = 16$, and the readout on the formula line gives the limit as $5.00$.

**Answer.** A speedup of $4$ at $P = 16$, and a limit of $5$.
:::

Block practice-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Quick Revision {slides:none} {#gx-rev}

:::recap The graphs
- A graph plots ==numbers== against numbers, and shares the figure numbers with the diagrams.
:::
