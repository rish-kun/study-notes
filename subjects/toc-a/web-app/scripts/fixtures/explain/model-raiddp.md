## RAID-DP: Row Parity Plus Diagonal Parity {slides:L9-49} {#raid-dp}

[RAID 5](#raid-5) stores one extra value for each row, the parity, so it can rebuild one failed disk. Rebuilding a large disk takes hours. If a second disk fails during those hours, the data is lost. [RAID 6](#raid-6) survives two failures by adding a second parity $Q$, but $Q$ needs harder maths. **RAID-DP** (RAID Double Parity) survives two failed disks using only the simple parity you already know.

### Why One Parity Disk Is Not Enough {#p3-raiddp-why}

Imagine four disks that hold data, called $D_0$ to $D_3$, with one number per row on each disk. A fifth disk, $P$, stores the sum of each row. Here is the first row of the lecture's example:

| | $D_0$ | $D_1$ | $D_2$ | $D_3$ | $P$ |
| :- | :-: | :-: | :-: | :-: | :-: |
| Row 0 | $3$ | $1$ | $2$ | $3$ | $9$ |

Now imagine one disk fails, say $D_0$. The row reads $? + 1 + 2 + 3 = 9$. The three numbers we still have add up to $1 + 2 + 3 = 6$, so the missing one is $9 - 6 = 3$. One missing number, one sum: solved.

Now imagine two disks fail, $D_0$ and $D_1$. The row reads $? + ? + 2 + 3 = 9$. The two numbers we still have add up to $2 + 3 = 5$, so the two missing numbers together are $9 - 5 = 4$. That could be $3 + 1$, or $2 + 2$, or $1 + 3$. We cannot tell which.

:::keyidea The idea behind RAID-DP
One sum can find one missing number. To find two missing numbers we need a second sum that groups the same numbers in a different way.
:::

### The Six Columns on the Slide {#p3-raiddp-layout-sec}

[Slide 49](#slide:L9-49) shows six disks side by side: four for data and two for parity.

| Column | What it stores |
| :- | :- |
| $D_0$, $D_1$, $D_2$, $D_3$ | The actual data, one number in each row |
| $P$ | **Row parity**: for each row, the sum of the four data numbers in that row |
| $DP$ | **Diagonal parity**: for each coloured diagonal, the sum of the four numbers on that diagonal |

The slide labels every data disk just "D". Here they are called $D_0$ to $D_3$ from left to right, and the rows are numbered 0 to 3 from the top. One cell of the grid is called a **block**, so every block has a name, such as "Row 2 of $D_1$". This is the full grid on the slide:

| | $D_0$ | $D_1$ | $D_2$ | $D_3$ | $P$ | $DP$ |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| Row 0 | $3$ | $1$ | $2$ | $3$ | $9$ | $7$ |
| Row 1 | $1$ | $1$ | $2$ | $1$ | $5$ | $12$ |
| Row 2 | $2$ | $3$ | $1$ | $2$ | $8$ | $12$ |
| Row 3 | $1$ | $1$ | $3$ | $2$ | $7$ | $11$ |

Think of it like this: $P$ checks the grid along rows, and $DP$ checks the same grid again along diagonals. A block that cannot be found from its row may still be found from its diagonal.

One note about the numbers. The slides add ordinary numbers so that you can check every sum in your head. A real disk array stores bits and uses XOR (exclusive OR, from [the XOR primer](#xor-primer)) in place of both adding and subtracting. The layout and the order of the steps are exactly the same. For an exam question with numbers like these, add and subtract as shown here.

### Computing P, Row by Row {#p3-raiddp-p}

The $P$ column is the easy one. Each row gives one number, so there are four small sums.

:::steps Row parity for the four rows {#p3-raiddp-p-steps}
$P$ of a row $= D_0 + D_1 + D_2 + D_3$ in that row.

1. **Row 0:** $P = 3 + 1 + 2 + 3 = \mathbf{9}$.
2. **Row 1:** $P = 1 + 1 + 2 + 1 = \mathbf{5}$.
3. **Row 2:** $P = 2 + 3 + 1 + 2 = \mathbf{8}$.
4. **Row 3:** $P = 1 + 1 + 3 + 2 = \mathbf{7}$.
:::

So the $P$ column, read from top to bottom, is

$$
P = [9, 5, 8, 7]
$$

These are exactly the four numbers in the $P$ column of the slide. Easy, right?

**Check.** All the data numbers together must equal all the $P$ numbers together, because each data number is counted once in both. The steps added along rows, so add the data along columns this time:

- $D_0$: $3 + 1 + 2 + 1 = 7$.
- $D_1$: $1 + 1 + 3 + 1 = 6$.
- $D_2$: $2 + 2 + 1 + 3 = 8$.
- $D_3$: $3 + 1 + 2 + 2 = 8$.
- All the data: $7 + 6 + 8 + 8 = 29$.
- The $P$ column: $9 + 5 + 8 + 7 = 29$.

The two totals match.

### Computing DP, Diagonal by Diagonal {#p3-raiddp-dp}

Now comes the interesting part: do the same thing in a different direction. A **diagonal** starts at a block in Row 0 and moves one row down and one column to the right at each step. Five columns take part: $D_0$, $D_1$, $D_2$, $D_3$ and $P$. The $DP$ column is never part of a diagonal. When a diagonal steps past $P$ on the right, it wraps around and continues at $D_0$.

The slide gives each diagonal its own colour. Take the amber diagonal as an example (it is yellow on the slide). It starts at Row 0 of $D_2$ and goes to Row 1 of $D_3$, then to Row 2 of $P$. Then it wraps around to Row 3 of $D_0$. {{fig:p3-raiddp-layout}} shows the same grid with every block in the colour of its diagonal.

:::diagram p3-raiddp-layout
RAID-DP layout ($4$ data disks + $P$ + $DP$) from the lecture slides, with colour-coded wrapping diagonals and row/diagonal sums.
:::

:::explain
The grid is the one on the slide, with each block coloured by its diagonal and marked with a corner letter (G, B, A, R). Follow amber first, from Row 0 of $D_2$, and watch it wrap from $P$ back to $D_0$ in Row 3. Then start at the grey block in Row 0 of $D_0$ and follow grey down and to the right: $3$, $1$, $1$, $2$. Their sum is $7$, the top entry of the $DP$ column. The blocks with no colour form a fifth diagonal, called unshaded here. The panel on the right lists the row sums and the diagonal sums that the two step lists compute.
:::

There are five starting columns, so there are five diagonals. Each diagonal has four blocks, one in every row. Four blocks cannot touch five columns, so **every diagonal skips exactly one column**, and each diagonal skips a different one.

| Diagonal | Row 0 | Row 1 | Row 2 | Row 3 | Column it skips |
| :- | :-: | :-: | :-: | :-: | :-: |
| Grey | $D_0 = 3$ | $D_1 = 1$ | $D_2 = 1$ | $D_3 = 2$ | $P$ |
| Blue | $D_1 = 1$ | $D_2 = 2$ | $D_3 = 2$ | $P = 7$ | $D_0$ |
| Amber | $D_2 = 2$ | $D_3 = 1$ | $P = 8$ | $D_0 = 1$ | $D_1$ |
| Red | $D_3 = 3$ | $P = 5$ | $D_0 = 2$ | $D_1 = 1$ | $D_2$ |
| Unshaded | $P = 9$ | $D_0 = 1$ | $D_1 = 3$ | $D_2 = 3$ | $D_3$ |

The $DP$ disk has four rows, so it has room for four sums. It stores the sums of the grey, blue, amber and red diagonals. These four are the **stored diagonals**. The unshaded diagonal gets no stored sum.

:::steps Diagonal parity for the four stored diagonals {#p3-raiddp-dp-steps}
The four blocks of each diagonal come from the diagonal table, Row 0 to Row 3.

1. **Grey:** $DP = 3 + 1 + 1 + 2 = \mathbf{7}$.
2. **Blue:** $DP = 1 + 2 + 2 + 7 = \mathbf{12}$.
3. **Amber:** $DP = 2 + 1 + 8 + 1 = \mathbf{12}$.
4. **Red:** $DP = 3 + 5 + 2 + 1 = \mathbf{11}$.
:::

So the $DP$ column, read from top to bottom, is

$$
DP = [7, 12, 12, 11]
$$

Notice that the blue, amber and red sums each include one number from the $P$ column ($7$, $8$ and $5$). Diagonal parity protects the row parity disk as well as the data.

**Check.** Every block in columns $D_0$ to $P$ lies on exactly one of the five diagonals. So the four stored sums plus the unshaded diagonal must equal the total of all those blocks.

- All the blocks, from the data total $29$ and the $P$ total $29$: $29 + 29 = 58$.
- The four stored sums: $7 + 12 + 12 + 11 = 42$.
- The unshaded diagonal, from its row of the diagonal table: $9 + 1 + 3 + 3 = 16$.
- Stored plus unshaded: $42 + 16 = 58$.

The two totals match.

### Recovery from Two Failed Disks {slides:L9-50} {#raid-dp-recovery}

[Slide 50](#slide:L9-50) shows two data disks failing at the same time: $D_0$ and $D_1$. Eight blocks are gone (the solid dots on the slide). This is what is left:

| | $D_0$ | $D_1$ | $D_2$ | $D_3$ | $P$ | $DP$ |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| Row 0 | ? | ? | $2$ | $3$ | $9$ | $7$ |
| Row 1 | ? | ? | $2$ | $1$ | $5$ | $12$ |
| Row 2 | ? | ? | $1$ | $2$ | $8$ | $12$ |
| Row 3 | ? | ? | $3$ | $2$ | $7$ | $11$ |

Remember the rule: one sum can find one missing number. So we look for a sum with exactly one missing block. From here on a missing block is called a **hole**.

The rows do not help yet. Every row has two holes, one in $D_0$ and one in $D_1$.

The diagonals are different. Count the holes on each stored diagonal:

| Diagonal | Blocks it lost | Holes | Usable now? |
| :- | :- | :-: | :-: |
| Grey | Row 0 of $D_0$, Row 1 of $D_1$ | $2$ | No |
| Blue | Row 0 of $D_1$ | $1$ | Yes |
| Amber | Row 3 of $D_0$ | $1$ | Yes |
| Red | Row 2 of $D_0$, Row 3 of $D_1$ | $2$ | No |

Blue has only one hole because blue skips $D_0$. It never had a block on that disk, so losing $D_0$ costs it nothing. In the same way amber skips $D_1$. The last column of the diagonal table shows that this works for any two data disks. Each failed disk is skipped by one diagonal, and that diagonal loses a single block, the one on the other failed disk. Only the unshaded diagonal has no stored sum, so at least one of those two diagonals is stored.

Here is the trick that keeps recovery going. When a diagonal gives us a block, the row of that block has only one hole left. So the row sum gives us the other block of that row. That block lies on another diagonal, which now has only one hole left. So we zigzag: diagonal, row, diagonal, row. One such run of steps is a **chain**. Blue and amber can both start a chain. The slides start with blue, so we do too. {{fig:p3-raiddp-recovery}} shows the order in which the eight blocks come back.

:::diagram p3-raiddp-recovery
RAID-DP dual-failure recovery when $D_0$ and $D_1$ both fail: initial loss (left) and the alternating diagonal-then-row recovery chain, steps (1) through (8) (right).
:::

:::explain
Panel (a) is the grid right after the failure, with a solid dot on each of the eight lost blocks. Panel (b) puts a numbered badge on each lost block: the number is the step that recovers it. Follow the blue-ringed badges 1 to 4, which start on the blue diagonal in Row 0 of $D_1$. Then follow the red-ringed badges 5 to 8, which start on the amber diagonal in Row 3 of $D_0$. Badge 1 sits on a blue block and badge 2 beside it in the same row: that is one zig and one zag.
:::

{slides:L9-51..58}

:::steps Recovering D0 and D1 in eight steps {#p3-raiddp-steps}
Every step uses the same rule: missing block = stored sum minus the blocks we still have. Slides 51 to 58 show the grid after each step.

1. **Blue diagonal** ([Slide 51](#slide:L9-51)). Its one hole is Row 0 of $D_1$: $? + 2 + 2 + 7 = 12$, so $? = 12 - (2 + 2 + 7) = 12 - 11 = \mathbf{1}$.
2. **Row 0** ([Slide 52](#slide:L9-52)). Step 1 filled $D_1$, so Row 0 has one hole left, at $D_0$: $? + 1 + 2 + 3 = 9$, so $? = 9 - (1 + 2 + 3) = 9 - 6 = \mathbf{3}$.
3. **Grey diagonal** ([Slide 53](#slide:L9-53)). Row 0 of $D_0$ is a grey block, so grey now has one hole left, at Row 1 of $D_1$: $3 + ? + 1 + 2 = 7$, so $? = 7 - (3 + 1 + 2) = 7 - 6 = \mathbf{1}$.
4. **Row 1** ([Slide 54](#slide:L9-54)). One hole left, at $D_0$: $? + 1 + 2 + 1 = 5$, so $? = 5 - (1 + 2 + 1) = 5 - 4 = \mathbf{1}$. This block is on the unshaded diagonal, which has no stored sum, so this chain stops here.
5. **Amber diagonal** ([Slide 55](#slide:L9-55)). Start again from the other diagonal that had one hole, at Row 3 of $D_0$: $2 + 1 + 8 + ? = 12$, so $? = 12 - (2 + 1 + 8) = 12 - 11 = \mathbf{1}$.
6. **Row 3** ([Slide 56](#slide:L9-56)). One hole left, at $D_1$: $1 + ? + 3 + 2 = 7$, so $? = 7 - (1 + 3 + 2) = 7 - 6 = \mathbf{1}$.
7. **Red diagonal** ([Slide 57](#slide:L9-57)). Row 3 of $D_1$ is a red block, so red now has one hole left, at Row 2 of $D_0$: $3 + 5 + ? + 1 = 11$, so $? = 11 - (3 + 5 + 1) = 11 - 9 = \mathbf{2}$.
8. **Row 2** ([Slide 58](#slide:L9-58)). One hole left, at $D_1$: $2 + ? + 1 + 2 = 8$, so $? = 8 - (2 + 1 + 2) = 8 - 5 = \mathbf{3}$. This block is on the unshaded diagonal too, and nothing is missing any more.
:::

Put the eight recovered numbers back into their columns, from Row 0 to Row 3:

$$
D_0 = [3, 1, 2, 1] \qquad D_1 = [1, 1, 3, 1]
$$

**Check.** The full grid from Slide 49 still shows the true columns. From Row 0 to Row 3, $D_0$ reads $3, 1, 2, 1$ and $D_1$ reads $1, 1, 3, 1$. The recovered columns are the same in every row. In an exam the true columns are not printed. There, add each of the eight sums again with your values in place, which catches a slip in a subtraction.

:::widget raid-dp step=0
Replay the eight recovery steps and name the diagonal or row each one uses before it lights.
:::

:::pitfall Three mistakes to avoid
- **Starting with a row.** Row parity is the parity you already know, so it is tempting. Right after two data disks fail every row has two holes. Start with a diagonal that has one hole.
- **Leaving the $P$ column out of a diagonal.** It is tempting because $P$ is not data. But then blue would come to $1 + 2 + 2 = 5$, not the stored $12$, and step 1 would give a wrong block.
- **Thinking a stopped chain means recovery failed.** After step 4 no row or diagonal follows on, and four blocks are still missing. That is not a dead end: step 5 starts a second chain from amber.
:::

:::keyidea RAID-DP in exam words
- **Disks:** $N$ data disks, one **row parity** disk $P$ and one **diagonal parity** disk $DP$, so $N + 2$ disks. The lecture example has $N = 4$, so $6$ disks. It survives two disks failing at the same time.
- **Recovery of two data disks:** start from a stored diagonal that has one missing block, then alternate diagonal and row. When a chain reaches the diagonal that is not stored, start again from another stored diagonal with one missing block.
:::

{slides:L9-49}

:::question RAID-DP recovery for a different pair of failed disks {#p3-q-raiddp-recovery}
In the lecture's grid ({{fig:p3-raiddp-layout}}), suppose disks $D_2$ and $D_3$ fail at the same time, in place of $D_0$ and $D_1$.

- **(a)** Which stored diagonal lets recovery start, and why that one?
- **(b)** Recover all eight lost blocks in order, showing every sum.
:::

:::solution
**Given.** The grid with $D_2$ and $D_3$ missing:

| | $D_0$ | $D_1$ | $D_2$ | $D_3$ | $P$ | $DP$ |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| Row 0 | $3$ | $1$ | ? | ? | $9$ | $7$ |
| Row 1 | $1$ | $1$ | ? | ? | $5$ | $12$ |
| Row 2 | $2$ | $3$ | ? | ? | $8$ | $12$ |
| Row 3 | $1$ | $1$ | ? | ? | $7$ | $11$ |

**Find.** (a) The diagonal to start from. (b) The eight missing values.

**Method.** A sum with exactly one missing block gives that block: missing block = stored sum minus the blocks we still have. Find a diagonal like that, then alternate diagonal and row.

**(a) Where to start.** Every row has two holes, so no row works yet. Count the holes on each stored diagonal:

| Diagonal | Blocks it lost | Holes |
| :- | :- | :-: |
| Grey | Row 2 of $D_2$, Row 3 of $D_3$ | $2$ |
| Blue | Row 1 of $D_2$, Row 2 of $D_3$ | $2$ |
| Amber | Row 0 of $D_2$, Row 1 of $D_3$ | $2$ |
| Red | Row 0 of $D_3$ | $1$ |

Red is the only stored diagonal with one hole, because red skips $D_2$. The diagonal that skips $D_3$ is the unshaded one, and it has no stored sum. So recovery starts with the **red diagonal**.

**(b) The eight steps.**

1. **Red diagonal.** Its one hole is Row 0 of $D_3$: $? + 5 + 2 + 1 = 11$, so $? = 11 - (5 + 2 + 1) = 11 - 8 = \mathbf{3}$.
2. **Row 0.** One hole left, at $D_2$: $3 + 1 + ? + 3 = 9$, so $? = 9 - (3 + 1 + 3) = 9 - 7 = \mathbf{2}$.
3. **Amber diagonal.** Row 0 of $D_2$ is an amber block, so amber now has one hole left, at Row 1 of $D_3$: $2 + ? + 8 + 1 = 12$, so $? = 12 - (2 + 8 + 1) = 12 - 11 = \mathbf{1}$.
4. **Row 1.** One hole left, at $D_2$: $1 + 1 + ? + 1 = 5$, so $? = 5 - (1 + 1 + 1) = 5 - 3 = \mathbf{2}$.
5. **Blue diagonal.** Row 1 of $D_2$ is a blue block, so blue now has one hole left, at Row 2 of $D_3$: $1 + 2 + ? + 7 = 12$, so $? = 12 - (1 + 2 + 7) = 12 - 10 = \mathbf{2}$.
6. **Row 2.** One hole left, at $D_2$: $2 + 3 + ? + 2 = 8$, so $? = 8 - (2 + 3 + 2) = 8 - 7 = \mathbf{1}$.
7. **Grey diagonal.** Row 2 of $D_2$ is a grey block, so grey now has one hole left, at Row 3 of $D_3$: $3 + 1 + 1 + ? = 7$, so $? = 7 - (3 + 1 + 1) = 7 - 5 = \mathbf{2}$.
8. **Row 3.** One hole left, at $D_2$: $1 + 1 + ? + 2 = 7$, so $? = 7 - (1 + 1 + 2) = 7 - 4 = \mathbf{3}$. This block is on the unshaded diagonal, so the chain ends here, with nothing left to find.

Collected, from Row 0 to Row 3:

$$
D_2 = [2, 2, 1, 3] \qquad D_3 = [3, 1, 2, 2]
$$

**Check.** In the full grid on Slide 49, column $D_2$ reads $2, 2, 1, 3$ and column $D_3$ reads $3, 1, 2, 2$ from Row 0 to Row 3. The recovered columns are the same in every row.

**Answer.** (a) Recovery starts with the **red diagonal**, the only stored diagonal that lost a single block. (b) $D_2 = [2, 2, 1, 3]$ and $D_3 = [3, 1, 2, 2]$. One chain was enough this time, because it did not reach the unshaded diagonal until the last block.
:::

:::question Why the diagonals run through the P column {#p3-q-raiddp-why-diagonal}
A classmate wants a simpler layout: leave $P$ out of the diagonals. Each diagonal then runs over the four data columns only and wraps from $D_3$ back to $D_0$. With the lecture's data, the classmate's four diagonals are:

| Diagonal | Row 0 | Row 1 | Row 2 | Row 3 |
| :- | :-: | :-: | :-: | :-: |
| First | $D_0 = 3$ | $D_1 = 1$ | $D_2 = 1$ | $D_3 = 2$ |
| Second | $D_1 = 1$ | $D_2 = 2$ | $D_3 = 2$ | $D_0 = 1$ |
| Third | $D_2 = 2$ | $D_3 = 1$ | $D_0 = 2$ | $D_1 = 1$ |
| Fourth | $D_3 = 3$ | $D_0 = 1$ | $D_1 = 3$ | $D_2 = 3$ |

Suppose $D_0$ and $D_1$ fail. Explain why recovery cannot start in this layout, and what the $P$ column does for the real diagonals.
:::

:::solution
**Answer.** Recovery cannot start, because each of the classmate's diagonals has one block on each failed disk and so has two holes, like every row. The $P$ column gives each real diagonal a column to skip, and a diagonal that skips a failed disk has only one hole.

**Why.**

1. Each of the classmate's diagonals has four blocks and only four columns to put them in, so it has one block on every data disk. The table in the question shows it: each row names $D_0$, $D_1$, $D_2$ and $D_3$ once.
2. So when $D_0$ and $D_1$ fail, each diagonal loses two blocks. Take the second diagonal. Its stored sum would be $1 + 2 + 2 + 1 = 6$. It loses Row 0 of $D_1$ and Row 3 of $D_0$, so it reads $? + 2 + 2 + ? = 6$.
3. That is one sum with two holes, and one sum can find only one missing number. The first, third and fourth diagonals have two holes each as well, and so do the four rows. No sum is left to start from.
4. In the real layout the fifth column, $P$, is what lets a diagonal miss a disk. Blue skips $D_0$. After the same failure blue has lost only Row 0 of $D_1$, and that is where the worked recovery starts.

**Common wrong answer.** "$DP$ gives every block a second sum, and two sums per block are enough." A second sum helps only when it has a single hole. Here the row and the diagonal of every lost block have two holes each.
:::
