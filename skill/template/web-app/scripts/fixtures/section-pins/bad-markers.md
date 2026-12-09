%%part fp1.md
# Chapter One {pin:fx-a} {#c1} %%FP1

Opening paragraph of chapter one.

:::diagram fx-a
Figure A.
:::
:::explain
Its note.
:::

## On Directives {#c1-dirs}

:::keyidea A key idea {pin:fx-a} %%FP1
Body of the key idea.
:::

:::steps Inside a body
{pin:fx-a} %%FP1

1. A step.
:::

- a list item {pin:fx-a} %%FP1
- another item

A paragraph with a marker {pin:fx-a} in its running text. %%FP1

| Column | Other {pin:fx-a} | %%FP1
| :- | :- |
| a | b |

$$
x = 1 {pin:fx-a} %%FP1
$$

```text
{pin:fx-a} %%FP1
```

:::diagram fx-b
Figure B.
:::

{pin:fx-a} %%FP1

:::explain
Its note, after a marker that splits the pair.
:::

:::question A question
Its body.
:::

{pin:fx-a} %%FP1

:::solution
Its solution, after a marker that splits the pair.
:::

{pin:fx-a} %%FP1

### Directly Below A Marker {#c1-below}

{pin:fx-a,fx-b} %%FP1

A comma list.

{pin: fx-a} %%FP1

A space inside the braces.

{pin:NONE} %%FP1

Upper case.

   {pin:fx-a} %%FP1

Not at the first column.

{pin:fx-a} %%FP1
No blank line after the marker.

### Two Markers {pin:fx-a} {pin:fx-b} {#c1-two} %%FP1

Text.

### Wrong Order {pin:fx-a} {slides:L1-2} {#c1-order} %%FP1

Text.

## Skipped {pin:fx-nope} {#c1-skipped}

An unknown id in a file with an FP1 error: FP2 is not reported here.

{pin:fx-a} %%FP1

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| Pin | | #c1-dirs | A figure kept beside the text. |
:::
%%part rules.md
# Chapter Two {#c2}

Opening paragraph of chapter two, which keeps nothing.

:::diagram fx-c
Figure C.
:::
:::explain
Its note.
:::

## Unknown Id {pin:fx-zz} {#c2-unknown} %%FP2

One paragraph under an unknown id.

## Forward {pin:fx-late} {#c2-forward} %%FP4

One paragraph that would read a figure the reader has not reached.

## Heading Then Heading {#c2-hh}

A paragraph that keeps nothing.

### Only A Heading {pin:fx-c} {#c2-hh-only} %%FP3

### The Next Heading {#c2-hh-next}

A paragraph after it.

## Two Lines {#c2-two-lines}

A paragraph that keeps nothing.

{pin:fx-c} %%FP5

A short paragraph that names {{fig:fx-c}}.

Another short one.

### Ends Here {#c2-two-lines-end}

A paragraph after the end.

## Lone Then Lone {#c2-lone-lone}

A paragraph that keeps nothing.

{pin:fx-c} %%FP3

{pin:fx-c}

The first of three blocks names {{fig:fx-c}} and reads it at length, so the stretch is long enough to hold the figure beside it while the reader works through every one of its steps.

The second block.

The third block.

## Far And Never Named {pin:fx-c} {#c2-far} %%FP6

The first block says nothing of the figure.

The second block says nothing either.

The third block is silent too.

The fourth block names {{fig:fx-c}}, too late.

## Nothing In Force {pin:none} {#c2-none} %%FP8

A paragraph under a marker that changes nothing.

## Repeated Id {pin:fx-c} {#c2-repeated}

The first block names {{fig:fx-c}}.

The second block.

The third block.

{pin:fx-c} %%FP8

The fourth block, under a marker that repeats the id in force.

## Late {#c2-late}

:::diagram fx-late
The late figure.
:::
:::explain
Its note.
:::
