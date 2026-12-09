# Graphs: the user's answers to the spec's open questions (2026-12-09)

1. Slide charts, future courses: **redraw as graphs.** A chart on a lecturer's slide becomes a `:::graph` when it fits the limits (5 series, 40 points each); a bigger one stays TikZ.
2. Current notes: **convert the L30 block size chart** (`l30a-block-size-chart`, part B) to a graph; it frees about 45 KB of part B. Leave `l30b-associativity-chart` (8 series) as TikZ. No other content change to the published notes.
3. Decided without asking and not objected to: shared figure numbering; Graph colours is a look per theme; no zoom; sliders reset on reload; own graphs need the second reader's keep verdict.

Numbering: browser checks follow the themes checks (121 to 144) and the Ask AI checks (renumbered after the themes); renumber this spec's checks to start after the last Ask AI check.

Order: implemented last, after the themes work and Ask AI ship.

## Later decision (2026-12-09): no second reader

The user removed every write-then-review step from the skill: "Getting an agent to write, getting another to review it, that should not be there. The framework should be there and it should have a good execution rate and a low error rate." So the graph module has **no second reader**: drop G18, `web-content/graphs.json` and its keep verdicts, and REVIEW.md. An own graph is gated only by its `why` and `from` fields, the mechanical rules G1 to G17, and the writer's own check (the writer answers, in its report, the spec's "what does the reader see that the text cannot show" question for each graph it adds).
