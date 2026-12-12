
## Broken Graph {slides:L1-10} {#gx-broken-sec}

Block broken-1. The graph below has a fence that is not JSON (a missing comma after the from field), so the page must draw its fallback text and carry on. This section is appended to part1.md only for the variant build of README.md; the checker refuses it (G1), so that build runs vite directly. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.

:::graph gx-broken
A graph whose spec does not parse.

```graph
{
  "why": "The line climbs and then flattens under a ceiling, which no single value in the text can show to the reader.",
  "from": "own"
  "x": {"label": "Input", "min": 0, "max": 10},
  "y": {"label": "Output", "min": 0, "max": 2},
  "series": [
    {"id": "g", "label": "Output", "fn": "x / (x + 1)"}
  ]
}
```
:::
:::explain
Input runs along the bottom and output up the side. Follow the line: it climbs and then flattens. Find the output at an input of 9.
:::

Block broken-2. Filler for the graph fixture: this paragraph stands in for a passage of notes, so a tester can name the block on the reading line. It reads like its neighbours on purpose. Nothing here is a fact to learn; only the label at its start matters, and the label is unique on the page.
