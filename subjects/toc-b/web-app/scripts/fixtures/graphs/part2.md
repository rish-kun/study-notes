# Graphs Across Parts {slides:L2-1} {#gy-graphs-across-parts}

Block p2-intro. The second part file, lecture L2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Twelve Graphs {slides:L2-2} {#gy-twelve}

Block twelve-1. Twelve small graphs in a row, for the cost checks; they redraw the chart of slide 2 of lecture L2 twelve times, {{fig:gy-g1}} first. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g1
Small graph 1 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 1.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 1", "fn": "s * (x ^ 2 / 10)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 1 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-2. Next comes {{fig:gy-g2}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g2
Small graph 2 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 2.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 2", "fn": "s * (sqrt(x) * 3)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 2 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-3. Next comes {{fig:gy-g3}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g3
Small graph 3 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 3.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 3", "fn": "s * (10 / (x + 1))"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 3 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-4. Next comes {{fig:gy-g4}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g4
Small graph 4 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 4.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 4", "fn": "s * (ln(x + 1) * 4)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 4 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-5. Next comes {{fig:gy-g5}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g5
Small graph 5 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 5.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 5", "fn": "s * (exp(x / 5))"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 5 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-6. Next comes {{fig:gy-g6}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g6
Small graph 6 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 6.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 6", "fn": "s * (x ^ 3 / 100)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 6 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-7. Next comes {{fig:gy-g7}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g7
Small graph 7 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 7.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 7", "fn": "s * (10 - x ^ 2 / 10)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 7 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-8. Next comes {{fig:gy-g8}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g8
Small graph 8 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 8.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 8", "fn": "s * (abs(x - 5) * 2)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 8 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-9. Next comes {{fig:gy-g9}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g9
Small graph 9 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 9.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 9", "fn": "s * (min(x, 6))"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 9 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-10. Next comes {{fig:gy-g10}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g10
Small graph 10 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 10.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 10", "fn": "s * (max(2, x - 2))"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 10 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-11. Next comes {{fig:gy-g11}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g11
Small graph 11 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 11.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 11", "fn": "s * (x / (x + 2) * 10)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 11 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-12. Next comes {{fig:gy-g12}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-g12
Small graph 12 of twelve.

```graph
{
  "why": "The line bends where the formula changes its pace, a feature that a table of the same twelve values would hide, number 12.",
  "from": "L2-2",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 12},
  "params": [
    {"name": "s", "label": "Scale $s$", "min": 0.5, "max": 1.5, "step": 0.25, "value": 1}
  ],
  "series": [
    {"id": "g", "label": "Graph 12", "fn": "s * (10 * exp(-x / 3))"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line of graph 12 and find its output at an input of 5, then move the slider for $s$ and watch the line stretch.
:::


Block twelve-13. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

## Cross Part {slides:L2-3} {pin:gx-curve} {#gy-cross}

Block cross-1. This section of part 2 keeps {{fig:gx-curve}} of part 1 beside the text. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block cross-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block cross-3. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block cross-4. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

Block cross-5. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.


## Last Graph {slides:L2-4} {#gy-last}

Block last-1. The page ends with {{fig:gy-last}}. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gy-last
The last block of the page.

```graph
{
  "why": "The curve rises to a peak at the middle and falls back, a maximum that the two end values in the text do not show.",
  "from": "L2-4",
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 30},
  "series": [
    {"id": "g", "label": "Output", "fn": "x * (10 - x)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the curve up to its peak and down again. Find the output at its peak, at an input of 5.
:::
