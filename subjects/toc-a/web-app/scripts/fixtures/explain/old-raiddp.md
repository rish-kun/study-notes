## RAID-DP: Row Parity Plus Diagonal Parity {slides:L9-49} {#raid-dp}

Standard RAID 6 requires expensive finite-field (Reed-Solomon) multiplications to compute $Q$. **RAID-DP** (Dual Parity, popularized by NetApp) is an ingenious RAID 6 scheme that tolerates **any two simultaneous disk failures** using **only simple parity (XOR)** operations, no finite-field algebra required.

### How RAID-DP Lays Out Row and Diagonal Parity {#p3-raiddp-layout-sec}

Consider the lecture's $6$-disk RAID-DP group consisting of four data disks ($D_0, D_1, D_2, D_3$), one **row parity disk ($P$)**, and one **diagonal parity disk ($DP$)**, organized in $4$-row stripe sets. (In general, for a prime $p$, RAID-DP uses $p-1$ data disks plus $P$ and $DP$ across $p-1$ rows; here $p = 5$.)

**Row parity ($P$)** stores the sum of the four data blocks in each horizontal row (the slides add ordinary integers so each sum can be checked by eye; real RAID-DP arrays compute both $P$ and $DP$ with bitwise XOR so blocks never overflow, and the recovery order is the same). **Diagonal parity ($DP$)** partitions the five columns ($D_0, D_1, D_2, D_3$, and $P$) across the four rows into five wrapping diagonals, storing four of them on disk $DP$ while leaving one unshaded diagonal unstored so that every diagonal skips a different column.

:::diagram p3-raiddp-layout
RAID-DP layout ($4$ data disks + $P$ + $DP$) from the lecture slides, with colour-coded wrapping diagonals and row/diagonal sums.
:::

:::explain
Each cell belongs to one row and one wrapping diagonal, marked by its colour and corner letter (G, B, A, R). The panel on the right lists every row sum, every diagonal sum, and the column each diagonal skips; the unshaded diagonal is not stored.
:::

### Step-by-Step Recovery from Two Simultaneous Disk Failures {slides:L9-50} {#raid-dp-recovery}

Suppose **Disk $D_0$ and Disk $D_1$ both fail simultaneously** (losing all $8$ blocks in columns $D_0$ and $D_1$). Initially, every single row is missing $2$ blocks, so row parity $P$ cannot solve any row on its own. Look instead at the four stored diagonals in $DP$:

- Grey misses $2$ blocks: $(0, D_0)$ and $(1, D_1)$ (blocked).
- **Blue misses only $1$ block**: $(0, D_1)$, because the blue diagonal skips $D_0$!
- **Amber misses only $1$ block**: $(3, D_0)$, because the amber diagonal skips $D_1$!
- Red misses $2$ blocks: $(2, D_0)$ and $(3, D_1)$ (blocked).

:::diagram p3-raiddp-recovery
RAID-DP dual-failure recovery when $D_0$ and $D_1$ both fail: initial loss (left) and the alternating diagonal-then-row recovery chain, steps (1) through (8) (right).
:::

:::explain
Panel (a) marks the eight lost blocks across $D_0$ and $D_1$ with solid dots. In panel (b), each badge shows that block's place in the recovery order worked out in the steps: blue-ringed badges belong to the chain starting on the Blue diagonal, and red-ringed badges to the chain starting on Amber.
:::

Once a diagonal misses only $1$ block, $DP$ recovers it immediately, leaving its row with only $1$ missing block; row parity $P$ then recovers the partner block in that row, which in turn unlocks the next diagonal.

{slides:L9-51..58}

:::steps Recovering D0 and D1 in eight alternating steps {#p3-raiddp-steps}
1. **Blue DP ($12$):** recovers $(0, D_1) = 12 - (2 + 2 + 7) = \mathbf{1}$.
2. **Row 0 ($P = 9$):** now has only $(0, D_0)$ missing, giving $(0, D_0) = 9 - (1 + 2 + 3) = \mathbf{3}$.
3. **Grey DP ($7$):** now has only $(1, D_1)$ missing, giving $(1, D_1) = 7 - (3 + 1 + 2) = \mathbf{1}$.
4. **Row 1 ($P = 5$):** now has only $(1, D_0)$ missing, giving $(1, D_0) = 5 - (1 + 2 + 1) = \mathbf{1}$. (The top chain stops here because $(1, D_0)$ lies on the unshaded diagonal, which is not stored, so we launch the second chain from Amber.)
5. **Amber DP ($12$):** recovers $(3, D_0) = 12 - (2 + 1 + 8) = \mathbf{1}$.
6. **Row 3 ($P = 7$):** now has only $(3, D_1)$ missing, giving $(3, D_1) = 7 - (1 + 3 + 2) = \mathbf{1}$.
7. **Red DP ($11$):** now has only $(2, D_0)$ missing, giving $(2, D_0) = 11 - (3 + 5 + 1) = \mathbf{2}$.
8. **Row 2 ($P = 8$):** finally recovers $(2, D_1) = 8 - (2 + 1 + 2) = \mathbf{3}$, which restores all $8$ lost blocks.
:::

:::widget raid-dp step=0
Replay the eight steps: each press lights the diagonal or row that is used.
:::

{slides:L9-49}

:::question RAID-DP recovery for a different pair of failed disks {#p3-q-raiddp-recovery}
In the lecture's $6$-disk RAID-DP array ({{fig:p3-raiddp-layout}}), suppose **Disk $D_2$ and Disk $D_3$** fail simultaneously instead of $D_0$ and $D_1$. Identify which diagonal parity unlocks recovery first, and trace the first four recovery steps (showing the exact equations and recovered values).
:::

:::solution
When $D_2$ and $D_3$ fail, every row misses $2$ blocks. Check how many blocks each stored diagonal in [RAID-DP](#raid-dp) misses:

- Grey (skips $P$): misses $(2, D_2)$ and $(3, D_3) \to 2$ missing.
- Blue (skips $D_0$): misses $(1, D_2)$ and $(2, D_3) \to 2$ missing.
- Amber (skips $D_1$): misses $(0, D_2)$ and $(1, D_3) \to 2$ missing.
- **Red (skips $D_2$)**: misses **only $1$ block**, $(0, D_3)$!

Therefore, the **Red diagonal ($DP_3 = 11$)** unlocks recovery first, starting one continuous alternating chain:

1. **Red DP ($11$):** $(0, D_3) = 11 - (5 + 2 + 1) = \mathbf{3}$.
2. **Row 0 ($P = 9$):** $(0, D_2) = 9 - (3 + 1 + 3) = \mathbf{2}$.
3. **Amber DP ($12$):** now misses only $(1, D_3)$, so $(1, D_3) = 12 - (2 + 8 + 1) = \mathbf{1}$.
4. **Row 1 ($P = 5$):** now misses only $(1, D_2)$, so $(1, D_2) = 5 - (1 + 1 + 1) = \mathbf{2}$.

(Continuing the same chain recovers $(2, D_3)=2$ via Blue DP, $(2, D_2)=1$ via Row $2$, $(3, D_3)=2$ via Grey DP, and $(3, D_2)=3$ via Row $3$, restoring all $8$ blocks.)
:::
