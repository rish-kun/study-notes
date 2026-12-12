%%part bad1.md
# Graph Rules {slides:L1-1} {#bx-top}

The cases of scripts/graph-checks.ts, read by scripts/graph-checks.check.ts and never built. A line that must raise rules ends with an annotation; every other line must raise nothing. Each case sits under its own heading, so the density rule speaks only where it is meant to.

## A Good Graph {#bx-good}

{{fig:bx-ok1}} is a graph every rule passes.

:::graph bx-ok1
A curve that every rule passes.

$$
r = \frac{k x}{x + k}
$$

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "own",
  "x": { "label": "Load $n$", "min": 1, "max": 10, "snap": 1 },
  "y": { "label": "Rate", "min": 0, "max": 3 },
  "params": [ { "name": "k", "label": "Cost $k$", "min": 1, "max": 3, "step": 1, "value": 2 } ],
  "series": [ { "id": "r", "label": "Rate", "fn": "k * x / (x + k)" } ],
  "marks": [ { "kind": "point", "series": "r", "x": 4, "label": "n = 4" } ]
}
```
:::
:::explain
The load runs along the bottom and the rate up the side. Follow the curve: it climbs and then flattens. Find the rate at a load of 4, then move the slider for $k$ and watch the curve rise.
:::

Links that set the slider: [two](#fig:bx-ok1?k=2) is fine, [q](#fig:bx-ok1?q=1) names no slider, %%G5
[nine](#fig:bx-ok1?k=9) is out of range, %%G5
[half](#fig:bx-ok1?k=1.5) is off a step, %%G5
and [a diagram](#fig:bx-diag?k=1) is not a graph. %%G5

:::diagram bx-diag
A diagram, not a graph.
:::
:::explain
A plain diagram with a note of its own.
:::

## The Opener {#bx-opener}

{{fig:bx-anchor}} carries an anchor.

:::graph bx-anchor {#bx-anchor} %%G1
A graph with an anchor.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## Wrong Prefix {#bx-prefix}

:::graph zz-prefix %%G1
A graph whose id has another file's prefix.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## An Alias and an Option {#bx-alias}

:::chart bx-alias layout=wide %%G1,G1
A chart written with the alias and an unknown layout.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## A Duplicate Id {#bx-dup}

:::graph bx-diag %%G1
A graph that reuses a diagram's id.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## The Body {#bx-body}

:::graph bx-list %%G1
A graph with a list in its body.

- a stray list item

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

:::graph bx-nofence %%G1
A graph with no fence at all.
:::
:::explain
Nothing can be drawn here; the note still reads as one.
:::

:::graph bx-lang
A fence with the wrong language word.

```json %%G1
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

:::graph bx-json
A fence that is not JSON.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
} %%G1
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## Fields {#bx-fields}

:::graph bx-fields
Unknown and malformed fields.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "colour": "blue", %%G2
  "x": { "label": "Load", "min": 10, "max": 1 }, %%G3
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)", "width": 3 } ] %%G2
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## Expressions {#bx-expr}

:::graph bx-expr
A formula with an unknown name and a label with a single backslash.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load $\frac{n}{2}$", "min": 1, "max": 10 }, %%G4
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + Q)" } ] %%G4
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## From {#bx-from}

:::graph bx-from
A graph that names a slide the index does not have.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L9-9", %%G5
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## Limits {#bx-limits}

:::graph bx-many
Six lines in hues, and a series of 41 points.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 0, "max": 40 },
  "y": { "label": "Rate" },
  "series": [ %%G6
    { "id": "a", "label": "A", "fn": "x" },
    { "id": "b", "label": "B", "fn": "x + 1" },
    { "id": "c", "label": "C", "fn": "x + 2" },
    { "id": "d", "label": "D", "fn": "x + 3" },
    { "id": "e", "label": "E", "fn": "x + 4" },
    { "id": "f", "label": "F", "data": [[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[9,9],[10,10],[11,11],[12,12],[13,13],[14,14],[15,15],[16,16],[17,17],[18,18],[19,19],[20,20],[21,21],[22,22],[23,23],[24,24],[25,25],[26,26],[27,27],[28,28],[29,29],[30,30],[31,31],[32,32],[33,33],[34,34],[35,35],[36,36],[37,37],[38,38],[39,39],[40,40]] } %%G6
  ]
}
```
:::
:::explain
Follow the lines as they climb; find the value of A at a load of 4.
:::

## Why {#bx-why}

:::graph bx-nowhy
A graph with no why.

```graph
{ %%G7
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

:::graph bx-short
A graph with a short why.

```graph
{
  "why": "It flattens out.", %%G7
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

:::graph bx-stock
A graph with a stock phrase and no feature of a shape.

```graph
{
  "why": "This graph is here as a visual aid for the reader, who can look at the rate of the system.", %%G7,G16
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## Sliders {#bx-sliders}

:::graph bx-unused
A slider wired to nothing.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate", "min": 0, "max": 10 },
  "params": [ { "name": "a", "label": "Unused $a$", "min": 0, "max": 1, "step": 0.5, "value": 0 } ], %%G8
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4, then move the slider for $a$.
:::

:::graph bx-tiny
A slider that changes almost nothing.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate", "min": 0, "max": 10 },
  "params": [ { "name": "t", "label": "Tiny $t$", "min": 0, "max": 1, "step": 0.5, "value": 0 } ], %%G10
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2) + 0.01 * t" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4, then move the slider for $t$.
:::

## Values {#bx-values}

:::graph bx-novalue
A root of a negative over half the range, a point above the frame and a line outside it.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate", "min": 0, "max": 5 },
  "series": [
    { "id": "r", "label": "Root", "fn": "sqrt(x - 6)" }, %%G9
    { "id": "d", "label": "Data", "data": [[1, 1], [5, 9], [10, 2]] } %%G9
  ],
  "marks": [ { "kind": "vline", "x": 12, "label": "past the end" } ] %%G9
}
```
:::
:::explain
Follow the root and the data line; find the value of the data line at a load of 10.
:::

## A Straight Line {#bx-straight}

:::graph bx-straight
A proportion drawn as a picture.

```graph
{ %%G12
  "why": "The time grows linear with the count, and doubles when the count doubles, which is the whole point of the line.",
  "from": "L1-1",
  "x": { "label": "Count", "min": 0, "max": 10 },
  "y": { "label": "Time" },
  "series": [ { "id": "t", "label": "Time", "fn": "2 * x" } ]
}
```
:::
:::explain
Follow the line from the origin; find the time for a count of 4.
:::

## Few Values {#bx-few}

{slides:L1-2}

:::graph bx-bars
Three bars for three numbers.

```graph
{ %%G11
  "why": "The middle bar is the highest of the three, a peak between two lower values that the sentence names in turn.",
  "from": "L1-2",
  "x": { "label": "Machine", "categories": ["A", "B", "C"] },
  "y": { "label": "Time", "min": 0, "max": 10 },
  "series": [ { "id": "t", "label": "Time", "data": [2, 8, 3] } ]
}
```
:::
:::explain
Each bar is one machine; compare the heights and find the bar for B.
:::

## Two Own Graphs {#bx-two}

:::graph bx-own1
The first own graph of the section.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "own",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

:::graph bx-own2 %%G13
The second own graph of the section.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "own",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "3 * x / (x + 3)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## The Note {#bx-note}

{slides:L1-1}

:::graph bx-silent %%G14,G14
A graph whose note names no slider and speaks of a red line.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate", "min": 0, "max": 4 },
  "params": [ { "name": "k", "label": "Cost", "min": 1, "max": 3, "step": 1, "value": 2 } ],
  "series": [ { "id": "r", "label": "Rate", "fn": "k * x / (x + k)" } ]
}
```
:::
:::explain
Follow the red line as it climbs and flattens; find the rate at a load of 4.
:::

:::graph bx-ramp %%G14
A ramp whose note speaks of green.

```graph
{
  "why": "Each line climbs and then flattens, and the ceiling is higher for a larger cost, a gap that widens to the right.",
  "from": "L1-1",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "colors": "ramp",
  "series": [
    { "id": "a", "label": "Cost 1", "fn": "x / (x + 1)" },
    { "id": "b", "label": "Cost 2", "fn": "2 * x / (x + 2)" }
  ]
}
```
:::
:::explain
Follow the green line as it climbs and flattens; find the rate of Cost 2 at a load of 4.
:::

## A Table and Its Graph {#bx-table}

{slides:L1-3}

| Size | Small | Large |
| :- | -: | -: |
| 4 | 30 | 12 |
| 16 | 20 | 8 |
| 64 | 18 | 6 |
| 256 | 25 | 5 |

:::graph bx-table %%G15
The values of the table above, as lines.

```graph
{
  "why": "The small line falls and then rises again while the large one keeps falling, a dip that only the small cache shows.",
  "from": "L1-3",
  "x": { "label": "Size", "min": 4, "max": 256, "scale": "log2" },
  "y": { "label": "Rate", "min": 0, "max": 40 },
  "series": [
    { "id": "s", "label": "Small", "data": [[4, 30], [16, 20], [64, 18], [256, 25]] },
    { "id": "l", "label": "Large", "data": [[4, 12], [16, 8], [64, 6], [256, 5]] }
  ]
}
```
:::
:::explain
Follow the Small line: it dips and rises again. Find the size where the Small line is lowest.
:::

## Away From Its Slide {#bx-away}

:::graph bx-away %%G17
A chart of slide 4 placed in the passage of slide 3.

```graph
{
  "why": "The small line falls and then rises again while the large one keeps falling, a dip that only the small cache shows.",
  "from": "L1-4",
  "x": { "label": "Size", "min": 4, "max": 256, "scale": "log2" },
  "y": { "label": "Rate", "min": 0, "max": 40 },
  "series": [
    { "id": "s", "label": "Small", "data": [[4, 31], [16, 21], [64, 17], [256, 24]] },
    { "id": "l", "label": "Large", "data": [[4, 13], [16, 9], [64, 7], [256, 4]] }
  ]
}
```
:::
:::explain
Follow the Small line: it dips and rises again. Find the size where the Small line is lowest.
:::

%%part bad2.md
# More Graph Rules {slides:L1-5} {#by-top}

## Many Own Graphs {#by-many-1}

:::graph by-g1 %%G13
The first of four own graphs in this file.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "own",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "2 * x / (x + 2)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## Second {#by-many-2}

:::graph by-g2
The second.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "own",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "3 * x / (x + 3)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## Third {#by-many-3}

:::graph by-g3
The third.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "own",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "4 * x / (x + 4)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::

## Fourth {#by-many-4}

:::graph by-g4
The fourth, one more than the file allows.

```graph
{
  "why": "The curve climbs quickly at first and then flattens under a ceiling, which the two single values in the text do not show.",
  "from": "own",
  "x": { "label": "Load", "min": 1, "max": 10 },
  "y": { "label": "Rate" },
  "series": [ { "id": "r", "label": "Rate", "fn": "5 * x / (x + 5)" } ]
}
```
:::
:::explain
Follow the curve as it climbs and flattens; find the rate at a load of 4.
:::
