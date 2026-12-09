# Opening {slides:L8-12} {#opening}

Intro paragraph of the chapter. {#p-intro}

:::diagram p1-early
An early figure.
:::
:::explain
Its note.
:::

## Own Figure {slides:L8-13} {pin:p1-own} {#own}

First paragraph, before the figure. {#p-own-0}

{slides:L8-14}

:::diagram p1-own
The own figure.
:::
:::explain
Its note.
:::

After the figure, one. {#p-own-1}

After the figure, two. {#p-own-2}

### Inner {pin:none} {#own-inner}

Not pinned here. {#p-inner}

### Back {#own-back}

The outer pin applies again. {#p-back}

## Lone {slides:L8-15} {#lone}

Not pinned yet. {#p-lone-0}

{pin:p1-early}

{slides:L8-16}

Pinned by the lone marker, one. {#p-lone-1}

Pinned, two {pin:p1-own} in running text is removed. {#p-lone-2}

{pin:none}

Not pinned after none. {#p-lone-3}

{pin:p1-early}

Pinned again. {#p-lone-4}

### Sub {#lone-sub}

A heading ends the lone stretch. {#p-lone-5}

## Chain A {slides:L8-17} {pin:p1-early} {#chain-a}

Chain one. {#p-chain-1}

## Chain B {slides:L8-18} {pin:p1-early} {#chain-b}

Chain two. {#p-chain-2}

## Neighbours {slides:L8-19} {#nb}

Intro, not pinned. {#p-nb-0}

### N1 {pin:p1-early} {#nb-1}

Reads the early figure. {#p-nb-1}

### N2 {pin:p1-own} {#nb-2}

Reads the own figure. {#p-nb-2}

## Forward {slides:L8-20} {pin:p1-late} {#fwd}

The figure comes later. {#p-fwd}

## Late {slides:L8-21} {#late}

:::diagram p1-late
Late figure.
:::
:::explain
Its note.
:::

### Empty {pin:p1-own} {#empty}

### After {#after}

Text after. {#p-after}

## Unknown {slides:L8-22} {pin:p1-nothing} {#unknown}

Unknown id. {#p-unknown}

## Tolerant {slides:L8-23} {#tolerant}

{ pin : P1-EARLY }

Spaces and upper case are forgiven by the parser. {#p-tol-1}

:::keyidea Title {pin:p1-own}
A marker on a directive line is removed and changes nothing.
:::

```text
{pin:p1-own}
```

{pin:p1-early,p1-own}

A comma list is malformed and changes nothing. {#p-tol-2}
