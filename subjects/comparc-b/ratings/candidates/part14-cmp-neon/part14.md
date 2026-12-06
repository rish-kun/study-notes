# Memory Hierarchy (slides 1 to 34) {slides:L30-1} {#l30a-memory-hierarchy}

Earlier pipeline chapters assumed that every instruction fetch and every data load finishes in one clock cycle. Real main memory is far slower. As an illustration, suppose main memory needs 100 clock cycles to answer a read while each pipeline stage takes 1 cycle. Every fetch and every load would then stall the processor for 99 cycles. This chapter explains how computers keep active data in a small, fast memory near the processor while main memory stays large and affordable.

The figures in this chapter share one hue code. Green marks a hit or a newly loaded valid block, and red marks a miss or a replaced block. Blue marks the field, path or cache entry in focus, while amber marks a highlighted comparison group or secondary data.

{slides:L30-2}

[Slide 2](#slide:L30-2) lists four themes for this lecture: exploiting the memory hierarchy, cache memory organisation with its mapping functions, cache memory performance, and multi-level caches. Under performance, the agenda names hit ratio, average access time and write policy. This half covers the hierarchy, direct mapped caches, read and write handling, larger blocks and cache performance. Associative mapping, average memory access time and multi-level caches follow in [Memory Hierarchy (slides 35 to 69)](#l30b-memory-hierarchy).

## The Memory Hierarchy and Locality {slides:L30-3} {#l30a-hierarchy}

One giant memory that is also as fast as the processor would cost far too much. This section explains why computers stack memory levels of different speeds, why a small fast level helps, and which two circuit technologies build those levels.

### Why a Hierarchy {#l30a-why-hierarchy}

Users want memory that is both large and fast. Fast memory circuits cost too much per bit, and buyers do not want to pay for gigabytes of the fastest chips. Slow memory is cheap and spacious, yet it cannot keep up with a fast central processing unit (CPU).

A **memory hierarchy** arranges storage in levels from small, fast and costly near the CPU to large, slow and cheap far away. [Slide 3](#slide:L30-3) sums up this goal: the hierarchy exists primarily to balance speed, cost and capacity, which are three competing factors in memory design. Keeping active data in the fast top levels makes memory appear nearly as fast as the top level and nearly as large as the bottom level.

Data moves between adjacent levels in fixed-size chunks. When the processor asks for a word missing from the upper level, a whole **block** of data is copied up from the next level down.

[Slide 3](#slide:L30-3) notes two further properties of this classic hierarchy. First, the hierarchy shown here is inclusive, meaning every level holds a subset of the level beneath it. Later designs can also use exclusive levels, where a block sits in only one level at a time, as shown in [Memory Hierarchy (slides 35 to 69)](#l30b-memory-hierarchy). Second, performance depends on hit rates, meaning the fraction of accesses found in the faster upper level.

{{fig:l30a-hierarchy-pyramid}} shows both drawings from [Slide 3](#slide:L30-3): block transfer on the left and the multi-level pyramid on the right.

:::diagram l30a-hierarchy-pyramid
The memory hierarchy: blocks move between adjacent levels (left), and levels grow larger, slower and cheaper per bit with distance from the CPU (right; redraws Slide 3).
:::

:::explain
The left side shows the processor linked to a small upper level and a larger lower level. One amber square marks a block of data copied between them. The right side shows the hierarchy as a pyramid from green Level 1 down to amber Level $n$. Follow the right vertical arrow to see access time grow with distance from the CPU, and follow the bottom arrow to see capacity widen. Find the amber block in both left grids to see the upper level holding a copy of the lower level.
:::

### Locality {slides:L30-4} {#l30a-locality}

Keeping a tiny copy of memory near the CPU only helps if the program keeps asking for items inside that copy. If a program jumped randomly across gigabytes on every instruction, a small fast memory would miss almost every time.

Real programs are not random. They follow the principle of locality, which makes a memory hierarchy work. Locality takes two forms:

- **Temporal locality** (locality in time): if a program accesses an item now, it will tend to access that same item again soon.
- **Spatial locality** (locality in space): if a program accesses an item now, it will tend to access items at nearby addresses soon.

Consider a small loop that adds four elements of an array:

```c
for (i = 0; i < 4; i++) {
    sum += a[i];
}
```

The CPU fetches the same loop instructions four times in a row and updates `sum` four times in a row. That repetition is temporal locality. Meanwhile, `a[0]`, `a[1]`, `a[2]` and `a[3]` sit side by side in memory, and the loop visits them in order. That neighbour-by-neighbour sweep is spatial locality. {{fig:l30a-locality-trace}} plots those accesses over time.

:::diagram l30a-locality-trace
Addresses accessed over four iterations of a loop that sums an array: repeated instruction fetches show temporal locality (blue), and consecutive array reads show spatial locality (green; notes' drawing).
:::

:::explain
Time runs left to right across four loop iterations, and memory address rises vertically. The blue band near the top shows the exact same three instruction addresses repeating every iteration, which is temporal locality. The green staircase below it steps upward one array element per iteration from `a[0]` to `a[3]`, which is spatial locality. Find iteration 2 and trace upward to see both patterns happen in one pass.
:::

### DRAM and SRAM {slides:L30-5} {#l30a-dram-sram}

Two circuit technologies build electronic memory: Dynamic Random Access Memory (**DRAM**) and Static Random Access Memory (**SRAM**). They sit at opposite ends of the trade-off between speed and density.

| Property | DRAM | SRAM |
| :- | :- | :- |
| How one bit is stored | Electric charge on a tiny capacitor | A pair of cross-coupled inverting gates |
| Why it has its name | Charge leaks and must be refreshed (**dynamic**) | Value holds while power stays on (**static**) |
| Transistors per bit | 1 transistor (very small, high density) | 6 transistors (larger chip area) |
| Relative speed | 5 to 10 times slower than SRAM | Very fast |
| Role in the hierarchy | Main memory | Cache |

Because DRAM needs only 1 transistor per bit, a chip can pack gigabytes cheaply for main memory. Refreshing leaked charge and sensing a tiny capacitor make DRAM 5 to 10 times slower than SRAM. SRAM avoids refresh and switches rapidly, so processors use it for caches, where small capacity keeps the 6-transistor cost manageable.

{slides:L30-6}

Inside an SRAM chip, each 1-bit cell uses six transistors, shown on [Slide 6](#slide:L30-6). Two transistor inverters are cross-connected so each output feeds the other's input. That loop forms a basic flip-flop, or latch, holding one bit at opposite voltage nodes $X$ and $Y$. When $X$ is 1, $Y$ is 0, and vice versa; this is the same 1-bit storage principle taught in the sequential logic lectures on the page for Lectures 1 to 20. Each inverter takes 2 transistors, accounting for 4 of the 6 transistors.

Two access transistors, $T_1$ and $T_2$, act as switches linking nodes $X$ and $Y$ to vertical bit lines $b$ and $b'$. A horizontal wire called the word line controls both switches together.

1. **Hold state:** When the word line sits at ground level, switches $T_1$ and $T_2$ are off. The cell stays isolated from the bit lines, and the latch retains its stored bit while powered.
2. **Read operation:** Raising the word line closes switches $T_1$ and $T_2$. Nodes $X$ and $Y$ drive their voltages onto $b$ and $b'$, and sense and write circuits at the bottom monitor $b$ and $b'$ to read the bit.
3. **Write operation (addition):** [Slide 6](#slide:L30-6) stops at reading. To write a new bit, the sense and write circuits drive the new value onto $b$ and its complement onto $b'$, then raise the word line so the bit lines overpower the latch.

{{fig:l30a-sram-cell}} redraws the SRAM cell from [Slide 6](#slide:L30-6).

:::diagram l30a-sram-cell
A six-transistor SRAM cell: two cross-coupled inverters store one bit at nodes X and Y, while access transistors T1 and T2 connect the latch to bit lines b and b' when the word line is high (redraws Slide 6).
:::

:::explain
Start at the blue loop in the centre, where two inverters face opposite ways between nodes $X$ and $Y$ to hold one bit. Follow the amber switches $T_1$ and $T_2$ outward to bit lines $b$ and $b'$. Follow the violet word line along the bottom to the gates of both switches. When the word line is high, both switches close and the green sense and write box reads $b$ and $b'$. Find node $X$ and trace left through $T_1$ to bit line $b$.
:::

:::question Comparing SRAM and DRAM transistor counts {#l30a-q-sram-dram}
Use the per-bit transistor counts from [Slide 5](#slide:L30-5): 6 transistors per bit for SRAM and 1 transistor per bit for DRAM. Here 1 kilobyte (KB) equals 1024 bytes, and 1 byte equals 8 bits.

- **(a)** How many transistors are needed just for the data bits of a 64 KB SRAM cache?
- **(b)** How many KB of DRAM data can be built with that same number of transistors?
- **(c)** Why do computers build main memory from DRAM rather than SRAM?
:::

:::solution
**Given.** SRAM data capacity $= 64\text{ KB}$; $1\text{ KB} = 1024\text{ bytes}$; $1\text{ byte} = 8\text{ bits}$; SRAM uses $6$ transistors per bit; DRAM uses $1$ transistor per bit; DRAM is $5$ to $10$ times slower than SRAM.

**Find.** (a) Transistors for 64 KB of SRAM data; (b) DRAM capacity in KB using that transistor count; (c) why main memory uses DRAM.

**Method.** Convert KB to bytes, bytes to bits, then multiply or divide by transistors per bit.

**(a) Transistors for 64 KB of SRAM.**
1. Bytes in 64 KB: $64 \times 1024 = 65\,536\text{ bytes}$.
2. Bits in $65\,536$ bytes: $65\,536 \times 8 = 524\,288\text{ bits}$.
3. Transistors at 6 per bit: $524\,288 \times 6 = \mathbf{3\,145\,728}$ transistors.

**(b) DRAM capacity from the same transistors.**
1. Bits at 1 transistor per bit: $3\,145\,728 / 1 = 3\,145\,728\text{ bits}$.
2. Convert bits to bytes: $3\,145\,728 / 8 = 393\,216\text{ bytes}$.
3. Convert bytes to KB: $393\,216 / 1024 = \mathbf{384\text{ KB}}$.

**(c) Why main memory uses DRAM.**
Main memory uses DRAM because DRAM packs 6 times as many bits into the same transistor budget, keeping large memory affordable.

**Why.**
1. Each DRAM bit uses 1 transistor instead of 6, so the same budget holds $6 \times 64\text{ KB} = 384\text{ KB}$ of DRAM versus $64\text{ KB}$ of SRAM.
2. That 6-fold density advantage keeps cost per bit low when main memory needs gigabytes of space.
3. DRAM is 5 to 10 times slower than SRAM, yet the small SRAM cache absorbs most accesses through locality and hides most of that delay.

**Common wrong answer.** Saying "SRAM is too expensive to use anywhere" ignores why both exist: SRAM's speed is needed in the small cache, while DRAM's density is needed in large main memory.

**Check.**
- Part (a) via powers of two: $64 = 2^6$, $1024 = 2^{10}$ and $8 = 2^3$, so bits $= 2^{6+10+3} = 2^{19} = 524\,288$.
- Multiplying by $6 = 3 \times 2$ gives $3 \times 2^{20} = 3 \times 1\,048\,576 = 3\,145\,728$. Matches.
- Part (b) via ratio: 1 transistor per bit versus 6 gives $6 \times 64\text{ KB} = 384\text{ KB}$. Matches.

**Answer.** (a) A 64 KB SRAM cache needs **3,145,728 transistors** for its data bits. (b) Those transistors give **384 KB** of DRAM. (c) Main memory uses DRAM for its 6-fold density and low cost per bit, while the SRAM cache hides most of its slower speed.
:::

A memory hierarchy places fast, small SRAM near the CPU and dense, cheaper DRAM in main memory, relying on temporal and spatial locality to keep active data in SRAM.

## Caches and Mapping {slides:L30-7} {#l30a-cache-basics}

Placing a small SRAM buffer between the CPU and DRAM raises six core design choices. This section defines the cache, lists those six choices, and explains why hardware needs a mapping function.

### The Cache and Its Design Parameters {#l30a-cache-parameters}

A **cache** is a small amount of fast SRAM memory sitting between the CPU and main memory. On [Slide 7](#slide:L30-7), words move between the CPU and the cache over a fast link. Blocks move between the cache and main memory over a slower link. Many processors stack three cache levels (L1, L2 and L3) between the CPU and main memory, each larger and slightly slower than the one closer to the CPU. Those multi-level caches are studied in [Memory Hierarchy (slides 35 to 69)](#l30b-memory-hierarchy).

{{fig:l30a-cache-position}} redraws both organisations from [Slide 7](#slide:L30-7).

:::diagram l30a-cache-position
Position of the cache between the CPU and main memory: (a) a single cache with word and block transfers, and (b) a three-level cache organisation (redraws Slide 7).
:::

:::explain
Panel (a) shows one green cache between the blue CPU and grey main memory. Blue arrows mark fast word transfers on the left, while amber arrows mark slower block transfers on the right. Panel (b) expands the single cache into three green levels, L1, L2 and L3, growing taller with capacity as speed steps from Fastest down to Slow. Find the label "Block transfer" in panel (a) to see which boundary moves full blocks.
:::

{slides:L30-8}

Every cache designer must set six design parameters, listed on [Slide 8](#slide:L30-8).

| Design parameter | Question it answers | Where these notes cover it |
| :- | :- | :- |
| Mapping function | Which cache locations may hold a given memory block? | [Why a Mapping Function](#l30a-mapping-function), [The Direct Mapped Cache](#l30a-direct-mapped-cache), and [Set Associative Mapping](#l30b-set-associative-mapping) |
| Total cache size | How large should the cache be? [Slide 8](#slide:L30-8) sets the balance: small enough to cut cost, yet large enough to cut average access time. | [Counting the Bits of a Cache](#l30a-cache-bits) and [Miss Rate against Block Size](#l30a-block-size-miss-rate) |
| Block size | How many bytes or words move together as one block? | [Larger Blocks](#l30a-larger-blocks) |
| Number of caches | One cache, split instruction and data caches, or multiple levels? | [Multilevel Caches](#l30b-multilevel-caches) |
| Replacement algorithm | When a set is full, which existing block is replaced? | [Memory Hierarchy (slides 35 to 69)](#l30b-memory-hierarchy) |
| Write policy | When the CPU writes a word, when is main memory updated? | [Write Through and Write Back](#l30a-write-policies) |

### Why a Mapping Function {slides:L30-9} {#l30a-mapping-function}

Main memory holds far more blocks than the cache can store at once. Yet the processor issues ordinary memory addresses and does not need to know that a cache exists. Cache memory is an architectural arrangement that makes main memory appear faster to the processor than it really is.

Because the cache is smaller than main memory, hardware needs a fixed rule connecting main memory blocks to allowed slots in the cache. That rule is called a **mapping function**.

{slides:L30-10}

[Slide 10](#slide:L30-10) frames every cache lookup around three questions whose answers depend on the mapping scheme:
1. How do we know whether a data item is in the cache?
2. If it is in the cache, how do we find it?
3. If it is not in the cache, what do we do?

One naming convention needs to be clear here. [Slide 10](#slide:L30-10) calls a slot in the cache a **cache line** or **line**, while [Slide 12](#slide:L30-12) calls the data unit a **block** and a slot a **cache block** or **entry**. These notes use **block** for the data unit copied between levels and **entry** for a slot in the cache. We use **line** only when quoting a slide's field name, such as the line field on [Slide 18](#slide:L30-18) and [Slide 19](#slide:L30-19).

The drawing on [Slide 10](#slide:L30-10) shows a cache of $m$ entries, $L_0$ through $L_{m-1}$, beside the first $m$ memory blocks, $B_0$ through $B_{m-1}$. Each block has width $b$ bits (a bit width here, distinct from the bit line of [Slide 6](#slide:L30-6)), and each cache entry stores a $t$-bit tag beside its data. Because main memory holds $2^s$ blocks in total, the blocks wrap around the $m$ cache entries:

| Cache entry (slide: line) | Main memory blocks that map to it |
| :- | :- |
| $0$ | $0,\ m,\ 2m,\ 3m,\ \dots,\ 2^s - m$ |
| $1$ | $1,\ m + 1,\ 2m + 1,\ \dots,\ 2^s - m + 1$ |
| $\dots$ | $\dots$ |
| $m - 1$ | $m - 1,\ 2m - 1,\ 3m - 1,\ \dots,\ 2^s - 1$ |

[Slide 10](#slide:L30-10) prints `2s-m`, `2s-m+1` and `2s-1` without superscripts. They mean $2^s - m$, $2^s - m + 1$ and $2^s - 1$, where $2^s$ is the total count of memory blocks.

Take a concrete case with $m = 8$ cache entries and $2^5 = 32$ memory blocks numbered $0$ to $31$. Entry $0$ can hold blocks $0, 8, 16, 24$. Entry $1$ can hold blocks $1, 9, 17, 25$. Entry $7$ can hold blocks $7, 15, 23, 31$.

A cache sits transparently between the CPU and main memory, and a mapping function decides which cache entries may hold each memory block.

## The Direct Mapped Cache {slides:L30-11} {#l30a-direct-mapped-cache}

The simplest mapping function gives every memory block exactly one fixed home in the cache. This section builds the modulo rule, traces an 8-entry cache, splits an address into fields, and examines two real processor cache designs.

### Block Address Modulo Number of Blocks {#l30a-modulo-mapping}

If a block could sit anywhere in the cache, hardware would have to search many entries on every access. Assigning each memory block to a single fixed entry eliminates searching altogether.

In a **direct mapped cache**, each memory block has only one allowed place, determined by its address. Consider [Slide 11](#slide:L30-11): an 8-entry cache with entries `000` to `111`, paired with a 32-block memory using 5-bit block addresses `00000` to `11111`. Divide each block address by 8 and keep the remainder:

- Block `00001` (1): $1 \bmod 8 = 1$, so it maps to entry `001`.
- Block `01001` (9): $9 \bmod 8 = 1$, so it maps to entry `001`.
- Block `10001` (17): $17 \bmod 8 = 1$, so it maps to entry `001`.
- Block `11001` (25): $25 \bmod 8 = 1$, so it maps to entry `001`.

The same rule sends four other blocks to entry `101`:

- Block `00101` (5): $5 \bmod 8 = 5$, entry `101`.
- Block `01101` (13): $13 \bmod 8 = 5$, entry `101`.
- Block `10101` (21): $21 \bmod 8 = 5$, entry `101`.
- Block `11101` (29): $29 \bmod 8 = 5$, entry `101`.

Look at the binary patterns. Every grey block (`00001`, `01001`, `10001`, `11001`) ends in `001`, and every amber block (`00101`, `01101`, `10101`, `11101`) ends in `101`. When the cache has $2^k$ entries ($2^3 = 8$ here), taking the remainder modulo $2^k$ simply reads the lowest $k$ bits of the block address. No division hardware is needed. The upper bits (`00`, `01`, `10`, `11`) distinguish the four blocks sharing an entry.

{{fig:l30a-modulo-mapping}} redraws this mapping from [Slide 11](#slide:L30-11).

:::diagram l30a-modulo-mapping
Direct mapping of 32 memory blocks into an 8-entry cache: grey blocks (ending in 001) map to entry 001, and amber blocks (ending in 101) map to entry 101 (redraws Slide 11).
:::

:::explain
The bottom bar shows 32 memory blocks, and the top bar shows 8 cache entries numbered `000` to `111`. Follow the four grey arrows from `00001`, `01001`, `10001` and `11001`: all four land on grey entry `001`. Follow the four amber arrows from `00101`, `01101`, `10101` and `11101`: all four land on amber entry `101`. Pick block `10101` on the bottom bar and read its last three bits (`101`) to verify why its amber arrow points to entry `101`.
:::

:::formula Direct mapped placement rule {#l30a-modulo-formula}
$$
\text{Cache entry} = (\text{Block address}) \bmod (\text{Number of entries in cache})
$$
On [Slide 11](#slide:L30-11), the cache has $8 = 2^3$ entries, so the cache entry is the lowest 3 bits of the 5-bit block address.
:::

### Tracing an 8-Block Cache {slides:L30-12} {#l30a-dm-trace}

Because several memory blocks map to the same cache entry, hardware must know which block currently sits there. At startup, entries also hold meaningless junk bits rather than real memory data.

To handle both issues, each cache entry stores two control fields beside its data:

- **Valid bit** (`V`): a 1-bit flag (`Y` or `N` on the slides; `1` or `0` in hardware) showing whether the entry holds real data. At power-on, every entry starts with `V = N`.
- **Tag**: the upper bits of the block address stored in the entry, identifying which competing memory block is currently there.

[Slide 12](#slide:L30-12) sets up an 8-entry direct mapped cache with 1 word per block and 5-bit word addresses. Because each block holds 1 word, the word address equals the block address. Its lowest 3 bits form the **index** (selecting one of the $2^3 = 8$ entries), and its top 2 bits form the **tag**. Initially, every entry is invalid (`V = N`):

| Index | V | Tag | Data |
| :-: | :-: | :-: | :- |
| `000` | N | | |
| `001` | N | | |
| `010` | N | | |
| `011` | N | | |
| `100` | N | | |
| `101` | N | | |
| `110` | N | | |
| `111` | N | | |

:::steps Direct mapped cache lookup {#l30a-dm-lookup-steps}
Given a block address in a direct mapped cache with $2^r$ entries:

1. **Split the block address.** Take the lowest $r$ bits as the index and the remaining upper bits as the tag.
2. **Inspect the indexed entry.** Read its valid bit `V` and its stored tag.
3. **Decide hit or miss.**
   - *Hit:* if `V = Y` and the stored tag equals the address tag, return the data word; the cache stays unchanged.
   - *Miss:* if `V = N`, or if the stored tag differs from the address tag, fetch the block from main memory, write it into the entry, store the address tag and set `V = Y`. Any previous block in that entry is overwritten.
:::

{slides:L30-13..17}

Let us trace the eight word references across [Slide 13](#slide:L30-13) through [Slide 17](#slide:L30-17).

**Given.** The 8-entry, 1-word-per-block direct mapped cache of [Slide 12](#slide:L30-12), starting with all 8 entries invalid (`V = N`), and the reference list of word addresses: $22,\ 26,\ 22,\ 26,\ 16,\ 3,\ 16,\ 18$.

**Find.** Each reference's hit or miss outcome, the final cache contents, and the hit rate.

**Method.** Convert each address to 5-bit binary (`tag` = top 2 bits, `index` = low 3 bits) and apply the lookup steps.

First two rows narrated:
- **Step 1 (address 22, [Slide 13](#slide:L30-13)):** $22 = 16 + 4 + 2 = \texttt{10 110}_2$, giving tag `10` and index `110`. Entry `110` has `V = N`, so it misses; we load `Mem[10110]` with tag `10` and set `V = Y`.
- **Step 2 (address 26, [Slide 14](#slide:L30-14)):** $26 = 16 + 8 + 2 = \texttt{11 010}_2$, giving tag `11` and index `010`. Entry `010` has `V = N`, so it misses; we load `Mem[11010]` with tag `11` and set `V = Y`.

| Step | Slide | Word addr | Binary | Tag | Index | Outcome | Cache change | Why |
| :-: | :- | :-: | :-: | :-: | :-: | :-: | :- | :- |
| 1 | [Slide 13](#slide:L30-13) | 22 | `10 110` | `10` | `110` | Miss | `110`: `V=Y`, Tag `10`, `Mem[10110]` | Entry `110` has `V = N` |
| 2 | [Slide 14](#slide:L30-14) | 26 | `11 010` | `11` | `010` | Miss | `010`: `V=Y`, Tag `11`, `Mem[11010]` | Entry `010` has `V = N` |
| 3 | [Slide 15](#slide:L30-15) | 22 | `10 110` | `10` | `110` | Hit | No change | Entry `110` valid, tag `10 = 10` |
| 4 | [Slide 15](#slide:L30-15) | 26 | `11 010` | `11` | `010` | Hit | No change | Entry `010` valid, tag `11 = 11` |
| 5 | [Slide 16](#slide:L30-16) | 16 | `10 000` | `10` | `000` | Miss | `000`: `V=Y`, Tag `10`, `Mem[10000]` | Entry `000` has `V = N` |
| 6 | [Slide 16](#slide:L30-16) | 3 | `00 011` | `00` | `011` | Miss | `011`: `V=Y`, Tag `00`, `Mem[00011]` | Entry `011` has `V = N` |
| 7 | [Slide 16](#slide:L30-16) | 16 | `10 000` | `10` | `000` | Hit | No change | Entry `000` valid, tag `10 = 10` |
| 8 | [Slide 17](#slide:L30-17) | 18 | `10 010` | `10` | `010` | Miss | `010`: overwrite Tag `10`, `Mem[10010]` | Entry `010` valid, stored tag `11` $\ne$ `10` |

**Collected results.** Across 8 references there are **5 misses**, on addresses 22, 26, 16, 3 and 18, and **3 hits**, on the repeats of 22, 26 and 16. The hit rate is $3 / 8 = \mathbf{37.5\%}$. Four entries stay invalid (`001`, `100`, `101`, `111`), while entries `000`, `010`, `011` and `110` hold `Mem[10000]`, `Mem[10010]`, `Mem[00011]` and `Mem[10110]`.

**Check.** The reference list visits 5 distinct blocks: $\{22, 26, 16, 3, 18\}$. Starting from an empty cache, every distinct block must miss on its first touch, forcing at least 5 misses. Each repeated block (22, 26, 16) returns before anything else maps to its index, so all 3 repeats hit. Block 18 replaces 26 at index `010` only after 26's final use, confirming 5 misses and 3 hits.

**Answer.** The trace yields **5 misses and 3 hits** (**37.5%** hit rate), ending in the state of [Slide 17](#slide:L30-17) where address 18 replaced address 26 at entry `010`.

{{fig:l30a-dm-trace}} shows that final cache table with each entry's history.

:::diagram l30a-dm-trace
Final contents of the 8-entry direct mapped cache after all eight references of Slides 13 to 17, showing each valid entry's arrival step and the single replacement at entry 010.
:::

:::explain
Each row is one cache entry from index `000` down to `111`, showing its valid bit, stored tag, data block and history note. Green rows (`000`, `011`, `110`) were loaded once and never evicted. Grey rows (`001`, `100`, `101`, `111`) stayed invalid, and the red row (`010`) marks a replacement. Find row `010` to confirm that address 18 replaced address 26 at step 8 with tag `10`.
:::

:::widget cache-trace preset=l30-13
Step forward to reference 8 and watch entry `010` overwrite tag `11` with tag `10`.
:::

:::pitfall Matching index does not mean a hit {#l30a-pitfall-index-tag}
A common mistake at step 8 is thinking that address 18 (`10 010`) hits because address 26 (`11 010`) is already in entry `010`. The index only selects which entry to inspect. A hit requires both `V = Y` and equal tags. Here stored tag `11` differs from address tag `10`, so step 8 is a miss and replaces block 26.
:::

:::question Conflict ping-pong versus 2-word blocks {#l30a-q-pingpong-trace}
Trace the word address list $4,\ 12,\ 4,\ 5,\ 6,\ 5,\ 12,\ 6$ on two empty direct mapped caches holding 8 words of data each:

- **(a)** An 8-entry direct mapped cache with 1-word blocks ($\text{index} = \text{word} \bmod 8$, $\text{tag} = \lfloor \text{word} / 8 \rfloor$). List each hit or miss and the total hits.
- **(b)** A 4-entry direct mapped cache with 2-word blocks. Each block holds an aligned pair of consecutive words (words 0 and 1 form block 0, words 2 and 3 form block 1, and so on), so $\text{block} = \lfloor \text{word} / 2 \rfloor$, $\text{index} = \text{block} \bmod 4$, and $\text{tag} = \lfloor \text{block} / 4 \rfloor$. List each hit or miss and the total hits.
:::

:::solution
**Given.** Reference list of 8 word addresses: $4,\ 12,\ 4,\ 5,\ 6,\ 5,\ 12,\ 6$. Both caches start invalid (`V = N`) and hold 8 words of data.

**Find.** (a) Hit or miss per reference and total hits for 8 entries of 1 word; (b) hit or miss per reference and total hits for 4 entries of 2 words.

**Method.** Compute each access's block, index and tag, compare `V` and stored tag at that index, and load the full block on every miss.

**(a) 8 entries, 1-word blocks.**
Rule: $\text{index} = \text{word} \bmod 8$, $\text{tag} = \lfloor \text{word} / 8 \rfloor$.

First two rows narrated:
- Step 1 (word 4): $4 \bmod 8 = 4$ and $\lfloor 4 / 8 \rfloor = 0$. Entry 4 is invalid, so it misses and loads word 4 with tag 0.
- Step 2 (word 12): $12 \bmod 8 = 4$ and $\lfloor 12 / 8 \rfloor = 1$. Entry 4 holds tag 0 instead of 1, so it misses and replaces word 4 with word 12.

| Step | Word | Tag | Index | Outcome | Cache change | Why |
| :-: | :-: | :-: | :-: | :-: | :- | :- |
| 1 | 4 | 0 | 4 | Miss | Entry 4: tag 0, word 4 | Entry 4 invalid |
| 2 | 12 | 1 | 4 | Miss | Entry 4: tag 1, word 12 | Entry 4 tag $0 \ne 1$ |
| 3 | 4 | 0 | 4 | Miss | Entry 4: tag 0, word 4 | Entry 4 tag $1 \ne 0$ |
| 4 | 5 | 0 | 5 | Miss | Entry 5: tag 0, word 5 | Entry 5 invalid |
| 5 | 6 | 0 | 6 | Miss | Entry 6: tag 0, word 6 | Entry 6 invalid |
| 6 | 5 | 0 | 5 | Hit | No change | Entry 5 valid, tag $0 = 0$ |
| 7 | 12 | 1 | 4 | Miss | Entry 4: tag 1, word 12 | Entry 4 tag $0 \ne 1$ |
| 8 | 6 | 0 | 6 | Hit | No change | Entry 6 valid, tag $0 = 0$ |

Collected for (a): sequence M, M, M, M, M, H, M, H; **6 misses and 2 hits** (hit rate $2 / 8 = 25\%$).

**(b) 4 entries, 2-word blocks.**
Rule: $\text{block} = \lfloor \text{word} / 2 \rfloor$, $\text{index} = \text{block} \bmod 4$, $\text{tag} = \lfloor \text{block} / 4 \rfloor$.

First two rows narrated for the 2-word block rule:
- Step 1 (word 4): dividing by 2 gives block $\lfloor 4 / 2 \rfloor = 2$, so index $2 \bmod 4 = 2$ and tag $0$. Because entry 2 is empty, block 2 (both words 4 and 5) loads on a miss.
- Step 2 (word 12): dividing by 2 gives block $\lfloor 12 / 2 \rfloor = 6$, so index $6 \bmod 4 = 2$ and tag $1$. Because entry 2's tag is $0$ rather than $1$, block 6 (words 12 and 13) overwrites block 2 on a miss.

| Step | Word | Block | Tag | Index | Outcome | Cache change | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :- | :- |
| 1 | 4 | 2 | 0 | 2 | Miss | Entry 2: tag 0, block 2 (4, 5) | Entry 2 invalid |
| 2 | 12 | 6 | 1 | 2 | Miss | Entry 2: tag 1, block 6 (12, 13) | Entry 2 tag $0 \ne 1$ |
| 3 | 4 | 2 | 0 | 2 | Miss | Entry 2: tag 0, block 2 (4, 5) | Entry 2 tag $1 \ne 0$ |
| 4 | 5 | 2 | 0 | 2 | Hit | No change | Entry 2 valid, tag $0 = 0$ (word 5 arrived with 4) |
| 5 | 6 | 3 | 0 | 3 | Miss | Entry 3: tag 0, block 3 (6, 7) | Entry 3 invalid |
| 6 | 5 | 2 | 0 | 2 | Hit | No change | Entry 2 valid, tag $0 = 0$ |
| 7 | 12 | 6 | 1 | 2 | Miss | Entry 2: tag 1, block 6 (12, 13) | Entry 2 tag $0 \ne 1$ |
| 8 | 6 | 3 | 0 | 3 | Hit | No change | Entry 3 valid, tag $0 = 0$ |

Collected for (b): sequence M, M, M, H, M, H, M, H; **5 misses and 3 hits** (hit rate $3 / 8 = 37.5\%$).

**Check.**
- Part (a): 4 distinct words ($4, 12, 5, 6$) give 4 first-touch misses, and words 4 and 12 collide at index 4 ($4 \bmod 8 = 12 \bmod 8 = 4$) for 2 extra misses at steps 3 and 7. Total misses $= 4 + 2 = 6$, leaving $8 - 6 = 2$ hits. Matches.
- Part (b): 3 distinct 2-word blocks, namely blocks 2, 6 and 3, give 3 first-touch misses. Blocks 2 and 6 collide at index 2 on steps 3 and 7 for 2 more misses, giving $3 + 2 = 5$ misses and $8 - 5 = 3$ hits. Matches.

**Answer.** (a) With 1-word blocks, the trace gives **2 hits and 6 misses**: M, M, M, M, M, H, M, H. (b) With 2-word blocks, the trace gives **3 hits and 5 misses**: M, M, M, H, M, H, M, H, because loading word 4 brings word 5 in before step 4.
:::

### Splitting the Address: Tag, Line, Word {slides:L30-18} {#l30a-address-split}

When a block holds several bytes or words, the address needs a third field at its right end to select the exact byte or word inside the block.

[Slide 18](#slide:L30-18) divides any main memory address of width $s + w$ bits into three fields from left to right:

- **Offset** (called the **word field** on [Slide 18](#slide:L30-18)): the least significant $w$ bits. They select one byte or word inside a block of size $2^w$.
- **Line field** (called **index** in Microprocessor without Interlocked Pipelined Stages (MIPS) notation): the next $r$ bits. They pick one of the $m = 2^r$ cache entries.
- **Tag**: the most significant $s - r$ bits. Together with the $r$-bit line field, these top $s$ bits identify one unique memory block among all $2^s$ blocks in main memory.

On [Slide 18](#slide:L30-18)'s diagram, the $r$-bit line field selects cache entry $L_i$ and reads its stored $(s - r)$-bit tag. A compare circuit checks that stored tag against the address tag. On a match (hit in cache), the $w$-bit word field picks the requested word from entry $L_i$. On a mismatch (miss in cache), the full $(s + w)$-bit address goes to main memory to fetch block $B_j$, which holds words $W(4j)$ to $W(4j + 3)$ in the slide's 4-word drawing.

{slides:L30-19}

[Slide 19](#slide:L30-19) states Exercise 1 without a printed answer. Let us work it in full.

**Given.**
| Parameter | Value |
| :- | :- |
| Main memory size | $2^{16}$ bytes, byte addressable |
| Block size | 8 bytes |
| Cache organisation | Direct mapped, 32 lines (entries) |
| Test addresses | `0001 0001 0001 1011`, `1100 0011 0011 0100`, `1110 0011 0011 0101` |

**Find.** The bit widths of the tag, line and byte offset fields, and the cache line for each of the three given addresses.

**Method.** Find total width from memory size, offset from block size, line from cache entry count, and tag by subtraction; then slice each 16-bit address at those boundaries.

1. **Total address width.** Memory holds $2^{16}$ addressable bytes, so an address needs **16** bits ($s + w = 16$).
2. **Byte offset ($w$).** Each block holds 8 bytes and $2^3 = 8$, so the byte offset needs **3** bits (bits 2 to 0).
3. **Line field ($r$).** The cache has 32 lines and $2^5 = 32$, so the line field needs **5** bits (bits 7 to 3).
4. **Tag ($s - r$).** Subtract line and offset widths from 16: $16 - 5 - 3 = 11 - 3 = \mathbf{8}$ bits (bits 15 to 8).
5. **Address 1 (`0001 0001 0001 1011`):** split 8 / 5 / 3 as `0001 0001` | `00011` | `011`.
   - Tag: `0001 0001` $= \texttt{0x11}$.
   - Line: `00011` $= 2 + 1 = \mathbf{3}$.
   - Byte offset: `011` $= 2 + 1 = 3$.
6. **Address 2 (`1100 0011 0011 0100`):** split 8 / 5 / 3 as `1100 0011` | `00110` | `100`.
   - Tag: `1100 0011` $= \texttt{0xC3}$.
   - Line: `00110` $= 4 + 2 = \mathbf{6}$.
   - Byte offset: `100` $= 4$.
7. **Address 3 (`1110 0011 0011 0101`):** split 8 / 5 / 3 as `1110 0011` | `00110` | `101`.
   - Tag: `1110 0011` $= \texttt{0xE3}$.
   - Line: `00110` $= 4 + 2 = \mathbf{6}$.
   - Byte offset: `101` $= 4 + 1 = 5$.

**Collected results.**

| Address (binary) | Tag (8 bits) | Line (5 bits) | Byte offset (3 bits) |
| :- | :-: | :-: | :-: |
| `0001 0001 0001 1011` | `0001 0001` (`0x11`) | `00011` (**3**) | `011` (3) |
| `1100 0011 0011 0100` | `1100 0011` (`0xC3`) | `00110` (**6**) | `100` (4) |
| `1110 0011 0011 0101` | `1110 0011` (`0xE3`) | `00110` (**6**) | `101` (5) |

**Check.** Re-join each split into 4-bit groups and compare with the input:
- Address 1: `0001 0001` + `00011` + `011` = `0001 0001 0001 1011`. Matches.
- Address 2: `1100 0011` + `00110` + `100` = `1100 0011 0011 0100`. Matches.
- Address 3: `1110 0011` + `00110` + `101` = `1110 0011 0011 0101`. Matches.
- Sum of field widths: $8 + 5 + 3 = 13 + 3 = 16$ bits. Matches.

**Answer.** The address format is **8 tag bits, 5 line bits and 3 byte offset bits** (8 / 5 / 3). The three addresses map to cache lines **3, 6 and 6**. Because the second and third addresses share line 6 with different tags (`0xC3` and `0xE3`), they cannot both sit in this cache at once.

{{fig:l30a-address-split}} places [Slide 18](#slide:L30-18)'s general split above Exercise 1's 8 / 5 / 3 split.

:::diagram l30a-address-split
General direct mapped address split of Slide 18 (top, widths s - r, r and w) and the Exercise 1 format of Slide 19 (bottom, 8 tag bits, 5 line bits and 3 byte offset bits).
:::

:::explain
The top bar shows the general address of width $s + w$: amber tag, blue line field and green word or byte offset, with widths $s - r$, $r$ and $w$. A brace groups tag and line into the $s$-bit memory block number. The bottom bar fills in Exercise 1's widths: 8 tag bits, 5 line bits and 3 byte offset bits. Read the binary values beneath the bottom bar to confirm that `1100 0011 0011 0100` splits into tag `0xC3`, line 6 and byte 4.
:::

:::widget cache-address preset=l30-19
Type `0xC334` and `0xE335` into `addr` to verify that both addresses land on line 6 with different tags.
:::

### MIPS-Style Address Subdivision {slides:L30-20} {#l30a-mips-subdivision}

Real cache hardware wires those address bits straight to memory arrays and logic gates. [Slide 20](#slide:L30-20) shows a MIPS direct mapped cache with 1024 entries and 1-word (4-byte) blocks on a 32-bit byte-addressable machine.

MIPS addresses count bytes, yet each word access reads a full 4-byte word. Therefore, the lowest 2 bits (bits 1 to 0, since $2^2 = 4$) form the **byte offset** and are ignored by this cache. The next 10 bits, bits 11 to 2, form the **index** because $2^{10} = 1024$ entries are numbered 0 to 1023. The remaining $32 - 10 - 2 = 20$ bits, bits 31 to 12, form the **tag**.

Inside the hardware, the 10-bit index selects one row containing a 1-bit valid flag, a 20-bit stored tag and a 32-bit data word. A comparator is a circuit that outputs 1 when two bit patterns are equal. Here, one comparator tests the stored 20-bit tag against bits 31 to 12 of the address. An AND gate combines the comparator output with the valid bit to drive the `Hit` wire, while the 32-bit data word exits on the right.

[Slide 20](#slide:L30-20) asks what kind of locality this cache exploits. Because each block holds only one word, loading a word never brings any neighbour word along. Thus this 1-word-block cache exploits **temporal locality** only, not spatial locality.

{{fig:l30a-mips-subdivision}} redraws the lookup circuit of [Slide 20](#slide:L30-20).

:::diagram l30a-mips-subdivision
MIPS-style direct mapped cache with 1024 one-word entries (Slide 20): the 10-bit index picks one entry, the comparator checks the 20-bit tag and the AND gate checks the valid bit to assert Hit.
:::

:::explain
Start at the 32-bit address at the top, split into amber tag bits 31 to 12, blue index bits 11 to 2, and grey byte offset bits 1 to 0. Follow the blue index wire down to the blue shaded entry in the table. From that entry, the amber stored tag enters the amber `=` comparator to check against the address tag. Follow the valid wire and comparator output into the green AND gate that drives `Hit` on the left, while the green 32-bit `Data` wire exits on the right.
:::

{slides:L30-21}

[Slide 21](#slide:L30-21) applies this exact circuit to the DECStation 3100 workstation (MIPS R2000 processor), which has 16K one-word blocks ($\text{K} = 1024$):

1. **Entries and index.** $16\text{K} = 16 \times 1024 = 16\,384$, and $2^{14} = 16\,384$, so the index uses **14** bits (bits 15 to 2).
2. **Byte offset.** Still 4 bytes per word ($2^2 = 4$), so **2** bits (bits 1 to 0, ignored).
3. **Tag.** $32 - 14 - 2 = 18 - 2 = \mathbf{16}$ bits (bits 31 to 16).
4. **Data capacity.** $16\,384 \times 4 = 65\,536\text{ bytes} = 65\,536 / 1024 = \mathbf{64\text{ KB}}$.

The hardware matches {{fig:l30a-mips-subdivision}} with only the table height and field widths changed:

| Property | [Slide 20](#slide:L30-20) MIPS cache | [Slide 21](#slide:L30-21) DECStation 3100 |
| :- | :-: | :-: |
| Entries (1-word blocks) | $1024 = 2^{10}$ | $16\text{K} = 16\,384 = 2^{14}$ |
| Byte offset (ignored) | 2 bits (bits 1 to 0) | 2 bits (bits 1 to 0) |
| Index width | 10 bits (bits 11 to 2) | 14 bits (bits 15 to 2) |
| Tag width | 20 bits (bits 31 to 12) | 16 bits (bits 31 to 16) |
| Data capacity | $1024 \times 4 = 4096\text{ bytes} = 4\text{ KB}$ | $16\,384 \times 4 = 65\,536\text{ bytes} = 64\text{ KB}$ |
| Bits per entry ($\text{Data} + \text{Tag} + \text{V}$) | $32 + 20 + 1 = 53\text{ bits}$ | $32 + 16 + 1 = 49\text{ bits}$ |

:::widget cache-address preset=l30-20
Inspect the 20 / 10 / 2 split of [Slide 20](#slide:L30-20), or [try the DECStation 3100 cache](#try:cache-address?preset=l30-21) to see 4 bits shift from tag into index.
:::

:::question Reconstructing cache dimensions from address fields {#l30a-q-fields-to-size}
A byte-addressable machine with 32-bit addresses uses a direct mapped cache whose address splits into an 18-bit tag, a 10-bit index and a 4-bit offset. Find:

- **(a)** the block size in bytes,
- **(b)** the number of entries in the cache,
- **(c)** the total data capacity in KB, and
- **(d)** the total number of bits stored in the cache, including data, tags and 1 valid bit per entry.
:::

:::solution
**Given.** 32-bit byte addresses; direct mapped cache; tag $= 18$ bits; index $= 10$ bits; offset $= 4$ bits; 1 valid bit per entry; $1\text{ byte} = 8\text{ bits}$; $1\text{ KB} = 1024\text{ bytes}$.

**Find.** (a) Block size in bytes; (b) number of entries; (c) data capacity in KB; (d) total cache bits.

**Method.** Turn field widths into powers of two ($2^{\text{offset}}$ for block size, $2^{\text{index}}$ for entries), multiply for capacity, and add data, tag and valid bits per entry.

**(a) Block size.**
A 4-bit byte offset addresses $2^4 = \mathbf{16\text{ bytes}}$ per block.

**(b) Number of entries.**
A 10-bit index addresses $2^{10} = \mathbf{1024}$ entries.

**(c) Data capacity.**
1. Bytes of data: $1024 \times 16 = 16\,384\text{ bytes}$.
2. Convert to KB: $16\,384 / 1024 = \mathbf{16\text{ KB}}$.

**(d) Total bits in the cache.**
1. Data bits per entry: $16 \times 8 = 128\text{ bits}$.
2. Entry width summing data, tag and valid bit: $128 + 18 + 1 = 146 + 1 = 147\text{ bits}$.
3. Total across 1024 entries: $1024 \times 147 = \mathbf{150\,528\text{ bits}}$.

**Check.**
- Address width sum: $18 + 10 + 4 = 28 + 4 = 32$ bits, matching the 32-bit machine.
- Whole-cache data bits: $16\,384 \times 8 = 131\,072$ bits.
- Whole-cache overhead bits (tag plus valid): $1024 \times 19 = 19\,456$ bits.
- Combined total: $131\,072 + 19\,456 = 150\,528$ bits. Matches.

**Answer.** The cache has **(a) 16-byte blocks**, **(b) 1024 entries**, **(c) 16 KB of data**, and **(d) 150,528 total bits**.
:::

:::keyidea Direct mapped lookup in one line {#l30a-dm-takeaway}
A direct mapped cache splits every address into **tag | index | offset**: the index picks one entry, and one comparator plus the valid bit decides hit or miss.
:::

## Hits, Misses and Write Policies {slides:L30-22} {#l30a-hits-misses}

Finding a block is only half the job; the cache must also handle missing blocks and processor writes. This section defines standard cache terms, steps through read misses, and compares write through against write back.

### Hit and Miss Terms {#l30a-hit-miss-terms}

[Slide 22](#slide:L30-22) frames cache behaviour around any two adjacent levels of the hierarchy. The level closer to the CPU is the **upper** level, and the level farther from the CPU is the **lower** level. Every block copy moves between two adjacent levels.

| Term | Plain meaning ([Slide 22](#slide:L30-22)) | Instance from the [Slide 13 to 17](#l30a-dm-trace) trace |
| :- | :- | :- |
| **Block** | Minimum unit of data moved between the two adjacent levels | 1 word per block |
| **Hit** | Requested data is found in the upper level | Steps 3, 4 and 7 (addresses 22, 26, 16) |
| **Miss** | Requested data is not in the upper level | Steps 1, 2, 5, 6 and 8 (addresses 22, 26, 16, 3, 18) |
| **Hit rate** | Fraction of memory accesses that are hits | $3 / 8 = 37.5\%$ |
| **Miss rate** | Fraction of memory accesses that miss ($1 - \text{hit rate}$) | $1 - 3/8 = 5/8 = 62.5\%$ |
| **Hit time** | Time to detect a hit plus time to read and deliver the data to the CPU | Typically 1 clock cycle in our pipeline model |
| **Miss penalty** | Time to detect a miss, replace the upper-level block from the lower level, and deliver it to the CPU | For example, 40 clock cycles on [Slide 31](#slide:L30-31) |

Notice one unit rule: **miss penalty** can be counted in **clock cycles** or in real time (**ns**). Because a faster clock changes the cycle count even when memory time in ns stays fixed, these notes always state which unit is used.

### Handling a Read Miss {slides:L30-23} {#l30a-read-miss}

On a cache read hit, no special action is needed because the cache simply returns the word. On a read miss, the controller must fetch the missing block from main memory before the instruction can finish.

Take a concrete instruction fetch miss. Suppose the processor fetches an instruction at byte address `0x0040 0010` and misses in the instruction cache. During the first step of fetch, the processor has already incremented the program counter (`PC`) by 4 to `0x0040 0014`. To ask main memory for the missed instruction, the controller sends the original address `PC - 4`, which is `0x0040 0014 - 4 = 0x0040 0010`.

:::steps Handling an instruction cache read miss (Slide 23) {#l30a-icache-miss-steps}
1. **Send the original address.** Send `PC - 4` to main memory, because `PC` was already incremented in the first step of the instruction cycle.
2. **Read main memory and wait.** Instruct main memory to read the block and freeze the pipeline until the read finishes (called **stall on read**).
3. **Fill the cache entry.** Write the returned block into the cache entry, store its tag, and set its valid bit.
4. **Restart the instruction.** Return to the first step of the instruction cycle and re-fetch the instruction, which now hits.
:::

A data cache read miss follows the same basic steps. To cut the data miss penalty, however, [Slide 23](#slide:L30-23) notes that the processor may keep executing independent instructions while memory reads the block. It then freezes only when an instruction actually needs the loaded word. That strategy is called **stall on use**, in contrast to **stall on read**.

### Write Through and Write Back {slides:L30-24} {#l30a-write-policies}

Reads only copy data, so the cache and main memory stay identical. Writes change data, creating a risk that the cache and main memory disagree. [Slide 24](#slide:L30-24) describes two policies to manage writes.

The first policy is **write through**. On a write hit, the cache updates both the cache entry and main memory so they never disagree. On a write miss with 1-word blocks, the cache writes the new word straight into both the cache entry and main memory. Because the entire 1-word block is overwritten, there is no need to read the old word from memory first.

Plain write through is slow because every store must wait for slow main memory. Designers therefore add a **write buffer**, a small queue holding words waiting to be written to memory. The processor drops the written word into the buffer and keeps running unless the buffer is full. When a word finishes writing to main memory, its buffer slot becomes free. [Slide 24](#slide:L30-24) notes that the DECStation 3100 uses a 4-word write buffer.

The second policy is **write back**. On a write, the processor updates only the cache entry and leaves main memory alone for now. The modified block is written back to main memory only when another block replaces it in the cache. Write back cuts memory write traffic whenever a program modifies the same block repeatedly. It is more efficient than write through, though more complex to implement.

Take a small case: a program writes the same word 10 times before that block is replaced. Write through sends 10 words to main memory (one per store), whereas write back writes only 1 block to main memory at replacement.

| Policy | Action on write hit | Action on write miss (1-word block) | Memory traffic and hardware cost |
| :- | :- | :- | :- |
| **Write through** (no buffer) | Write cache and main memory | Write word to cache and main memory (no read) | High traffic; CPU stalls on every store; simple hardware |
| **Write through with write buffer** | Write cache and enqueue in buffer | Write cache and enqueue in buffer | Same traffic; CPU stalls only when buffer fills (4 words in DECStation 3100) |
| **Write back** | Write cache only | Allocate entry and write cache only | Lowest traffic (writes block only on replacement); more complex hardware |

{{fig:l30a-write-policies}} contrasts write through with a 4-word write buffer against write back.

:::diagram l30a-write-policies
Comparing write through with a 4-word write buffer (left) against write back (right), where modified blocks go to main memory only when replaced (redraws Slide 24).
:::

:::explain
The left box shows write through: blue CPU writes enter the green cache, and every write passes into the amber 4-word write buffer. The solid red arrow shows words draining slowly to grey main memory, so the CPU stalls only if all four buffer slots fill. The right box shows write back: blue writes stop at the green cache, and the dashed red arrow writes the block to main memory only on replacement. Compare the two red arrows to see why write back sends fewer writes to memory.
:::

:::question Counting memory write traffic with reads mixed in {#l30a-q-write-traffic}
A cache uses 4-word blocks, and a target block is already loaded in the cache so every access hits. A program writes word 2 of that block 10 times in a row, then reads word 3 twice, and finally another block replaces it. How many words are written to main memory under:

- **(a)** a write-through policy, and
- **(b)** a write-back policy?
:::

:::solution
**Given.** 4-word blocks; block is already in the cache; events are 10 write hits to word 2, 2 read hits to word 3, then 1 replacement.

**Find.** Total words written to main memory under (a) write through and (b) write back.

**Method.** Count words sent to memory at each event using the policy rules of [Slide 24](#slide:L30-24).

**(a) Write-through policy.**
1. Ten write hits to word 2: each write sends 1 word to memory, giving $10 \times 1 = 10$ words.
2. Two read hits to word 3: reads write $0$ words to memory.
3. Replacement: main memory is already current, adding $0$ words.
4. Total: $10 + 0 + 0 = \mathbf{10\text{ words}}$.

**(b) Write-back policy.**
1. Ten write hits to word 2: all 10 updates stay in the cache, sending $0$ words to memory.
2. Reading word 3 twice: both reads hit in the cache and trigger $0$ writes to main memory.
3. Replacement of the modified block: the entire 4-word block is written back once, sending $1 \times 4 = 4$ words.
4. Total: $0 + 0 + 4 = \mathbf{4\text{ words}}$.

**Check.**
- Part (a): under write through, memory writes equal the CPU store count ($10$), independent of reads or block size. Matches.
- Part (b): under write back, a modified block writes its full 4-word width once on eviction, saving $10 - 4 = 6$ words of memory traffic. Matches.

**Answer.** (a) Write through writes **10 words** to main memory. (b) Write back writes **4 words** to main memory (one 4-word block on replacement).
:::

:::question When a 4-word write buffer fills up {#l30a-q-write-buffer}
A write-through cache has an empty 4-word write buffer. Each memory write takes 20 clock cycles to finish and free its buffer slot.

- **(a)** If stores arrive every 10 clock cycles, does the write buffer prevent stalls? Show with numbers how fast it fills and what happens once it is full.
- **(b)** What happens if stores arrive every 25 clock cycles instead?
:::

:::solution
**Given.** Empty 4-word write buffer; main memory completes 1 write every $20$ cycles.

**Find.** Whether the buffer prevents stalls when stores arrive (a) every 10 cycles and (b) every 25 cycles.

**Method.** Compare store arrival rate against main memory's drain rate ($1$ word per $20$ cycles).

**(a) Stores every 10 cycles.**
1. Stores arriving in one 20-cycle write span: $20 / 10 = 2$ words arrive.
2. Words draining in 20 cycles: $1$ word finishes and frees a slot.
3. Net buffer growth per 20 cycles: $2 - 1 = \mathbf{1\text{ word}}$ gained every 20 cycles.
4. Time to fill 4 slots: at 1 net word per 20 cycles, the buffer fills within about $4 \times 20 = \mathbf{80\text{ cycles}}$. Tracing exact cycles: store 1 enters at cycle 0 and leaves at cycle 20, store 6 fills the fourth slot at cycle 50, store 7 takes the freed slot at cycle 60, and store 8 arrives at cycle 70 to a full buffer and stalls until cycle 80.
5. Steady-state stall once full: stores arrive 10 cycles apart while slots open 20 cycles apart, so each store stalls an average of $20 - 10 = \mathbf{10\text{ cycles}}$. Thus the buffer does **not** prevent stalls.

**(b) Stores every 25 cycles.**
1. Store 1 enters at cycle 0 and completes at cycle 20.
2. Store 2 arrives at cycle 25. Because $20 < 25$, slot 1 is already empty before store 2 arrives.
3. Every store finds an empty buffer, so the buffer never fills and causes **0 stall cycles**.

**Check.**
- Part (a): arrival rate is $1 / 10 = 0.10$ words/cycle and drain rate is $1 / 20 = 0.05$ words/cycle. Because $0.10 > 0.05$, any finite buffer must fill. Matches.
- Part (b): arrival rate is $1 / 25 = 0.04$ words/cycle, which is less than $0.05$ words/cycle, so no queue builds up. Matches.

**Answer.** (a) **No**: the 4-word buffer gains 1 word per 20 cycles, fills within about **80 cycles** (first stall at cycle 70), and forces about **10 stall cycles per store** thereafter. (b) **Yes**: every write finishes in 20 cycles before the next arrives at 25 cycles, giving **zero stalls**.
:::

Cache misses cost the miss penalty while a block comes from the lower level; write policies trade simple hardware against memory traffic, using a write buffer or write back to avoid stalling on every store.

## Larger Blocks {slides:L30-25} {#l30a-larger-blocks}

A 1-word block ignores spatial locality, leaving every neighbour word in slow main memory. This section examines multiword blocks, explains why oversized blocks hurt miss rates, counts total cache bits, and shows how main memory organisation cuts the miss penalty.

### Multiword Blocks {#l30a-multiword-blocks}

Multiword blocks capture spatial locality by loading several consecutive words on each miss. [Slide 25](#slide:L30-25) keeps the DECStation 3100's 64 KB data capacity ([Slide 21](#slide:L30-21)) but packs data into 4-word blocks (16 bytes, or 128 data bits per entry).

Derive the 32-bit byte address fields for this 4K-entry, 4-word-block cache:

1. **Byte offset:** each word holds 4 bytes and $2^2 = 4$, so bits 1 to 0 are the **byte offset** (ignored for full-word reads).
2. **Block offset:** each block holds 4 words and $2^2 = 4$, so bits 3 to 2 form the **block offset**, naming which of the 4 words is requested.
3. **Index:** $4\text{K} = 4 \times 1024 = 4096 = 2^{12}$ entries, so bits 15 to 4 form the **12-bit index**.
4. **Tag:** the remaining upper bits are $32 - 12 - 2 - 2 = 20 - 4 = \mathbf{16\text{ bits}}$ (bits 31 to 16).
5. **Data capacity:** $4096 \times 16 = 65\,536\text{ bytes} = 65\,536 / 1024 = \mathbf{64\text{ KB}}$, matching the DECStation 3100 with 4 times fewer entries.

Because each cache entry holds four 32-bit words, hardware adds a 4-to-1 multiplexor driven by the 2-bit block offset to pick the one word needed. {{fig:l30a-multiword-cache}} redraws [Slide 25](#slide:L30-25).

:::diagram l30a-multiword-cache
Direct mapped cache with 4K four-word blocks (Slide 25): the 12-bit index selects one entry, and the 2-bit block offset drives a multiplexor that chooses one of the four 32-bit words.
:::

:::explain
At the top, the 32-bit address splits into four coloured fields: amber tag on bits 31 to 16, and blue index on bits 15 to 4. To their right sit the violet block offset on bits 3 to 2 and the grey byte offset on bits 1 to 0. Follow the blue index to the shaded entry holding 1 valid bit, 16 tag bits and four 32-bit words. All four green word wires feed the violet 4-to-1 Mux at the bottom. Trace the violet block offset line around the right side to see how those 2 bits pick the 32-bit word sent to `Data`.
:::

:::widget cache-address preset=l30-25
Double the block size to 32 bytes (8 words) while keeping 64 KB of data, and watch 1 bit move from index into block offset.
:::

{slides:L30-26}

Multiword blocks change how a cache handles a write miss. On a word read miss, the cache simply reads the entire block from main memory. On a word write miss, [Slide 26](#slide:L30-26) warns that the cache cannot just write the one word and overwrite the tag, and asks why.

All four words in a cache entry share a single valid bit and a single tag. Suppose entry 5 currently holds block $A$, consisting of words $A_0$ to $A_3$ under tag $T_A$. Now the CPU writes word $B_0$ of a competing block $B$ with tag $T_B$ that maps to entry 5. Overwriting only word 0 with $B_0$ and changing the tag to $T_B$ would leave old words $A_1, A_2, A_3$ sitting under tag $T_B$. A later read of $B_1$ would then hit and return wrong data from block $A$.

[Slide 26](#slide:L30-26) therefore specifies the write-through rule for multiword blocks:

- **Write hit (tags match):** replace the modified word and write the block to both cache and main memory, as for 1-word blocks.
- **Write miss (tags differ):** fetch the whole block from main memory first, replace the missed word, and write the updated block to both cache and main memory.

Unlike 1-word blocks ([Slide 24](#slide:L30-24)), a write miss with multiword blocks causes a **memory read**.

:::question Counting spatial locality in an array sum loop {#l30a-q-loop-locality}
A program runs `for (i = 0; i < 100; i++) sum += a[i];` where each element of `a` is a 4-byte (1-word) integer and `a[0]` starts on a block boundary. The data cache starts empty and holds all of `a` without replacements.

- **(a)** How many misses and what hit rate occur on array `a` with 1-word blocks?
- **(b)** How many misses and what hit rate occur on `a` with 4-word blocks?
- **(c)** Which form of locality does the 4-word block use on `a`, and which form do the loop instructions and `sum` use in both caches?
:::

:::solution
**Given.** 100 consecutive 4-byte (1-word) elements `a[0]` to `a[99]`; `a[0]` is block-aligned; cache starts empty with no replacements.

**Find.** (a) Misses and hit rate on `a` with 1-word blocks; (b) misses and hit rate on `a` with 4-word blocks; (c) locality type used by `a`, loop instructions and `sum`.

**Method.** Divide 100 elements by words per block to count blocks; each block misses on its first element and hits on the rest.

**(a) 1-word blocks.**
1. Number of blocks: $100 / 1 = 100$ blocks.
2. Each block misses on its single access, giving **100 misses** and $100 - 100 = 0$ hits.
3. Hit rate on `a`: $0 / 100 = \mathbf{0\%}$.

**(b) 4-word blocks.**
1. Number of blocks: $100 / 4 = 25$ blocks (`a[0..3]` through `a[96..99]`).
2. The first read in each block misses and loads all 4 elements, giving **25 misses**.
3. The remaining 3 reads per block hit, giving $25 \times 3 = 75$ hits.
4. Hit rate on `a`: $75 / 100 = \mathbf{75\%}$.

**(c) Forms of locality.**
The 4-word block uses **spatial locality** on array `a`, while the loop instructions and `sum` use **temporal locality** in both caches.

**Why.**
1. Reading `a[0]` pulls in neighbours `a[1]`, `a[2]` and `a[3]`, turning 75 of 100 sequential reads into hits even though no element is visited twice.
2. The loop instructions and `sum` are accessed at the exact same addresses on every one of the 100 iterations, which is reuse over time.

**Common wrong answer.** Answering "temporal locality on `a` because the loop touches `a` 100 times" confuses the array name with an address: each `a[i]` is read once, so temporal locality gives 0 hits on `a`.

**Check.**
- Part (a): $100\text{ misses} + 0\text{ hits} = 100$ reads. Matches.
- Part (b): $25\text{ misses} + 75\text{ hits} = 100$ reads, and misses drop by the block-size factor $100 / 4 = 25$. Matches.

**Answer.** (a) With 1-word blocks, array `a` gets **100 misses** and a **0%** hit rate. (b) With 4-word blocks, `a` gets **25 misses** and a **75%** hit rate. (c) Array `a` benefits from **spatial locality**, while loop instructions and `sum` benefit from **temporal locality**.
:::

:::question Multiword write miss followed by a neighbour read {#l30a-q-multiword-write-miss}
An empty write-through cache receives two word accesses in order: a write to byte address 64 (a miss), then a read of byte address 68. Each word is 4 bytes.

- **(a)** Under [Slide 26](#slide:L30-26)'s rule for 4-word (16-byte) blocks, list the main memory reads and writes caused by both accesses, and say whether the read of 68 hits or misses.
- **(b)** Repeat for 1-word (4-byte) blocks under [Slide 24](#slide:L30-24)'s rule.
:::

:::solution
**Given.** Empty write-through cache; 4-byte words; access 1 writes byte 64; access 2 reads byte 68.

**Find.** Main memory reads, main memory writes, and hit or miss on byte 68 for (a) 4-word blocks and (b) 1-word blocks.

**Method.** Compute each address's block number ($\lfloor \text{byte address} / \text{block size} \rfloor$) and apply the write-through rules of [Slide 26](#slide:L30-26) and [Slide 24](#slide:L30-24).

**(a) 4-word (16-byte) blocks.**
1. Block number of byte 64: $\lfloor 64 / 16 \rfloor = 4$, holding bytes 64 to 79 (words at 64, 68, 72 and 76).
2. Write miss to 64: by [Slide 26](#slide:L30-26), the cache does **1 block read** from main memory, updates word 64, and does **1 block write** to cache and main memory.
3. Read of 68: block number $\lfloor 68 / 16 \rfloor = 4$, already valid from step 2. It **hits**, causing **0** memory reads and **0** memory writes.

**(b) 1-word (4-byte) blocks.**
1. Block number of byte 64: $\lfloor 64 / 4 \rfloor = 16$ (bytes 64 to 67).
2. Write miss to 64: by [Slide 24](#slide:L30-24), the cache does **0 memory reads** and **1 word write** to cache and main memory.
3. Read of 68: block number $\lfloor 68 / 4 \rfloor = 17 \ne 16$, not in the cache. It **misses**, causing **1 word read** from main memory.

**Check.**
- Part (a): block 4 starts at $4 \times 16 = 64$ and ends at $64 + 15 = 79$, which contains both 64 and 68, so 68 must hit. Matches.
- Part (b): 64 and 68 are 4 bytes apart, so in 4-byte blocks they belong to adjacent blocks and 68 must miss. Matches.

**Answer.** (a) With 4-word blocks, the write miss triggers **1 block read** and **1 block write** to memory. The read of 68 then **hits** with no extra traffic. (b) With 1-word blocks, the write miss triggers **0 memory reads** and **1 word write**. The read of 68 then **misses** and triggers **1 word read**.
:::

### Miss Rate against Block Size {slides:L30-27} {#l30a-block-size-miss-rate}

If 4-word blocks beat 1-word blocks, is a larger block always better? [Slide 27](#slide:L30-27) shows that oversized blocks hurt performance in two ways.

First, examine the miss rate chart on [Slide 27](#slide:L30-27). Because the slide prints no numeric labels on the curves, each value in the table is read from the plot and labelled "about":

| Cache size | 4-byte block | 16-byte block | 64-byte block | 256-byte block |
| :- | :-: | :-: | :-: | :-: |
| 1 KB | about 37.5% | about 22.0% | about 18.5% | about 27.0% |
| 8 KB | about 16.0% | about 10.0% | about 7.5% | about 8.0% |
| 16 KB | about 11.5% | about 6.0% | about 5.0% | about 6.0% |
| 64 KB | about 5.5% | about 3.0% | about 2.0% | about 2.0% |
| 256 KB | about 2.5% | about 1.0% | about 1.0% | about 1.0% |

{{fig:l30a-block-size-chart}} redraws these five curves from [Slide 27](#slide:L30-27).

:::diagram l30a-block-size-chart
Miss rate against block size for five cache sizes (about; redraws Slide 27). Miss rate first drops with spatial locality, then rises for small caches when blocks become too few.
:::

:::explain
Block size increases left to right across 4, 16, 64 and 256 bytes, while miss rate rises vertically in percent. Five curves span capacities from amber 1 KB at the top down to green 256 KB at the bottom. Follow the amber 1 KB curve from left to right: it drops from about 37.5% to about 18.5% at 64 bytes, then climbs back to about 27.0% at 256 bytes.
:::

[Slide 27](#slide:L30-27) explains this U-shaped curve. At first, larger blocks cut the miss rate through spatial locality. Once block size becomes a large fraction of total cache size, however, miss rate may rise for three reasons:

- There are very few blocks in the cache. A 1 KB cache ($1024$ bytes) with 256-byte blocks holds only $1024 / 256 = 4$ blocks.
- Competition for those few cache entries grows sharply.
- Blocks get evicted before most of their words are used, a condition called **thrashing** in the cache.

Second, larger blocks increase the **miss penalty** because more bytes must cross from main memory on each miss. [Slide 27](#slide:L30-27) notes that early restart and critical-word-first can help cut that wait; both are covered in [Memory Hierarchy (slides 35 to 69)](#l30b-memory-hierarchy).

### Counting the Bits of a Cache {slides:L30-28} {#l30a-cache-bits}

A cache's advertised capacity, such as 128 KB, counts data bytes alone. Every entry also needs tag bits and a valid bit. [Slide 28](#slide:L30-28) gives Exercise 2 without printed answers; let us work all three parts.

**Given.**
- Parts (a) and (b): direct mapped cache with $128\text{ KB}$ of data ($1\text{ KB} = 1024\text{ bytes}$, $1\text{ Mbit} = 2^{20} = 1\,048\,576\text{ bits}$) and a 32-bit byte address. Part (a) uses 1-word, 4-byte blocks; part (b) uses 4-word, 16-byte blocks.
- Part (c): direct mapped cache with 64 entries and 16-byte blocks; byte address 1200.

**Find.** (a) Total cache bits with 1-word blocks; (b) total cache bits with 4-word blocks; (c) the cache entry for byte address 1200.

**Method.** Divide data bytes by block size for entry count, derive index, offset and tag widths, then multiply entries by $(\text{data} + \text{tag} + 1)$ bits; for (c), compute $\lfloor 1200 / 16 \rfloor \bmod 64$.

**(a) 128 KB data, 1-word (4-byte) blocks.**
1. Data bytes: $128 \times 1024 = 131\,072\text{ bytes}$.
2. Number of entries: $131\,072 / 4 = 32\,768 = 2^{15}$ entries.
3. Index width: $2^{15} = 32\,768$, so **15** bits.
4. Byte offset width: 4 bytes per block and $2^2 = 4$, so **2** bits.
5. Tag width: $32 - 15 - 2 = 17 - 2 = \mathbf{15\text{ bits}}$.
6. Bits per entry (data + tag + valid): $32 + 15 + 1 = 47 + 1 = 48\text{ bits}$.
7. Total bits: $32\,768 \times 48 = \mathbf{1\,572\,864\text{ bits}}$.
8. In Mbit: $1\,572\,864 / 1\,048\,576 = \mathbf{1.5\text{ Mbit}}$.

**(b) 128 KB data, 4-word (16-byte) blocks.**
1. Number of entries: $131\,072 / 16 = 8192 = 2^{13}$ entries.
2. Index width: $2^{13} = 8192$, so **13** bits.
3. Combined offset: each 4-word block holds 16 bytes, and $2^4 = 16$, splitting into 2 block-offset bits plus 2 byte-offset bits for **4** offset bits total.
4. Tag width: $32 - 13 - 4 = 19 - 4 = \mathbf{15\text{ bits}}$.
5. Data bits per entry: $16 \times 8 = 128\text{ bits}$.
6. Bits per entry: $128 + 15 + 1 = 143 + 1 = 144\text{ bits}$.
7. Total bits: $8192 \times 144 = \mathbf{1\,179\,648\text{ bits}}$.
8. In Mbit: $1\,179\,648 / 1\,048\,576 = \mathbf{1.125\text{ Mbit}}$.

**(c) Cache entry for byte address 1200 (64 entries, 16-byte blocks).**
1. Memory block address: $\lfloor 1200 / 16 \rfloor = \mathbf{75}$ (since $75 \times 16 = 1200$).
2. Cache entry: $75 \bmod 64 = 75 - 64 = \mathbf{11}$.

**Collected results.**

| Part | Entries | Tag / Index / Offset | Bits per entry | Total bits (or mapped entry) |
| :- | :-: | :-: | :-: | :-: |
| (a) 1-word blocks | $32\,768$ | 15 / 15 / 2 | 48 | **1,572,864 bits (1.5 Mbit)** |
| (b) 4-word blocks | $8192$ | 15 / 13 / 4 | 144 | **1,179,648 bits (1.125 Mbit)** |
| (c) Byte 1200 | $64$ | block 75 | | **Cache entry 11** |

**Check.**
- Part (a) data alone: $131\,072 \times 8 = 1\,048\,576\text{ bits} = 1.0\text{ Mbit}$.
- Part (a) overhead per entry is $15 + 1 = 16$ bits, giving $32\,768 \times 16 = 524\,288\text{ bits} = 0.5\text{ Mbit}$.
- Part (a) sum: $1.0 + 0.5 = 1.5\text{ Mbit}$. Matches.
- Part (b) overhead drops fourfold to $524\,288 / 4 = 131\,072\text{ bits} = 0.125\text{ Mbit}$; adding $1.0\text{ Mbit}$ of data gives $1.125\text{ Mbit}$. Matches.
- Part (c) reverse check: $(1 \times 64 + 11) \times 16 = 75 \times 16 = 1200$. Matches.

**Answer.** (a) With 1-word blocks, the cache needs **1,572,864 bits**, or **1.5 Mbit**. (b) With 4-word blocks, fewer tags cut the total to **1,179,648 bits**, or **1.125 Mbit**. (c) Byte address 1200 maps to **cache entry 11**.

:::widget cache-address preset=l30-28a
Check the 1-word total of [Slide 28](#slide:L30-28), then [try 4-word blocks](#try:cache-address?preset=l30-28b) and [try byte address 1200](#try:cache-address?preset=l30-28c).
:::

:::question Reading a direct mapped cache backwards from an entry {#l30a-q-same-cache-block}
Using the cache from Exercise 2 part (c), which holds 64 entries of 16 bytes each:

- **(a)** Which byte addresses share the same memory block as byte 1200?
- **(b)** List the first three memory blocks (lowest block numbers) that map to cache entry 11, along with each block's byte range.
- **(c)** What is the decimal tag of byte address 1200?
:::

:::solution
**Given.** 64 cache entries, 16 bytes per block, direct mapped; byte address 1200 (memory block 75, cache entry 11 from Exercise 2(c)).

**Find.** (a) Byte range of byte 1200's block; (b) first three memory blocks mapping to entry 11 and their byte ranges; (c) decimal tag of byte 1200.

**Method.** Block $k$ covers bytes $16k$ through $16k + 15$; blocks mapping to entry 11 follow $11 + 64t$ for $t = 0, 1, 2$; the tag is $\lfloor \text{block} / 64 \rfloor$.

**(a) Bytes sharing a block with byte 1200.**
1. Memory block number: $\lfloor 1200 / 16 \rfloor = 75$.
2. First byte of block 75: $75 \times 16 = 1200$.
3. Last byte of block 75: $1200 + 16 - 1 = 1216 - 1 = 1215$.
So bytes **1200 to 1215** share that block.

**(b) First three memory blocks mapping to cache entry 11.**
1. For $t = 0$: block $11 + 0 \times 64 = 11 + 0 = \mathbf{11}$.
   - Byte range: $11 \times 16 = 176$ through $176 + 15 = 191$.
2. For $t = 1$: block $11 + 1 \times 64 = 11 + 64 = \mathbf{75}$.
   - Byte range: $75 \times 16 = 1200$ through $1200 + 15 = 1215$.
3. For $t = 2$: block $11 + 2 \times 64 = 11 + 128 = \mathbf{139}$.
   - Byte range: $139 \times 16 = 2224$ through $2224 + 15 = 2239$.

**(c) Decimal tag of byte 1200.**
Divide block number 75 by 64 entries: $\lfloor 75 / 64 \rfloor = \mathbf{1}$.

**Check.**
- Part (a): byte count in 1200 to 1215 is $1215 - 1200 + 1 = 15 + 1 = 16$ bytes, matching the block size.
- Part (b): remainders modulo 64 are $11 \bmod 64 = 11$, $75 \bmod 64 = 11$, and $139 \bmod 64 = 139 - 128 = 11$. Matches.
- Part (c): one full pass through the 64-entry cache covers $64 \times 16 = 1024$ bytes. Subtracting that pass from 1200 leaves $1200 - 1024 = 176$ bytes, which is block 11, confirming tag $= 1$. Matches.

**Answer.** (a) Bytes **1200 to 1215** share block 75 with byte 1200. (b) The first three blocks for entry 11 are **block 11** covering bytes 176 to 191, **block 75** covering bytes 1200 to 1215, and **block 139** covering bytes 2224 to 2239. (c) Byte 1200 has decimal tag **1**.
:::

### Memory Organisation and the Miss Penalty {slides:L30-29} {#l30a-memory-bandwidth}

Multiword blocks cut tag overhead and boost spatial locality, yet they can slow down misses if main memory sends only one word at a time. [Slide 29](#slide:L30-29) compares three memory and bus organisations designed to raise bandwidth and shrink the miss penalty.

The third design uses **interleaved memory**, where main memory is split into independent banks accessed in parallel while sharing a narrow one-word bus. Because all four banks read together and then take turns sending words over the bus, [Slide 29](#slide:L30-29) notes that interleaved memory units compete for the bus.

Let us compute the miss penalty in clock cycles for all three designs on [Slide 29](#slide:L30-29).

**Given.**
| Parameter | Value |
| :- | :- |
| Cache block size | 4 words (16 bytes) |
| Send address across bus | 1 clock cycle (1 bus trip) |
| Each main memory data access | 15 clock cycles |
| Send data across bus | 1 clock cycle per bus trip |

**Find.** The miss penalty in clock cycles for one-word-wide memory, 4-word-wide memory and bus, and 4-bank interleaved memory on a one-word bus.

**Method.** $\text{Miss penalty (cycles)} = 1\text{ (address)} + (\text{access rounds} \times 15) + (\text{bus transfers} \times 1)$.

1. **One-word-wide memory and bus:** memory reads one word at a time for 4 accesses of 15 cycles, then sends 4 words over 4 bus trips:
   $$1 + 4 \times 15 + 4 \times 1 = 1 + 60 + 4 = \mathbf{65\text{ cycles}}$$
2. **Wide memory and bus (4 words wide):** one 15-cycle access reads all 4 words and one wide bus trip delivers them to the cache, where a multiplexor selects words for the CPU:
   $$1 + 1 \times 15 + 1 \times 1 = 1 + 15 + 1 = \mathbf{17\text{ cycles}}$$
3. **Interleaved memory (4 one-word banks on a 1-word bus):** all 4 banks read in parallel in 1 access round of 15 cycles, then send the 4 words over 4 bus trips:
   $$1 + 1 \times 15 + 4 \times 1 = 1 + 15 + 4 = \mathbf{20\text{ cycles}}$$

**Collected results** (bandwidth in bytes per cycle is a labelled addition, using 4 words $= 16$ bytes):

| Memory organisation | Memory width | Bus width | Miss penalty (cycles) | Bandwidth (bytes/cycle, addition) |
| :- | :-: | :-: | :-: | :-: |
| (a) One-word-wide | 1 word | 1 word | **65** | $16 / 65 \approx 0.25$ |
| (b) Wide memory and bus | 4 words | 4 words | **17** | $16 / 17 \approx 0.94$ |
| (c) Interleaved (4 banks) | 4 words (4 banks) | 1 word | **20** | $16 / 20 = 0.80$ |

**Check.** Compare differences directly: moving from one-word-wide to interleaved removes 3 memory accesses, saving $3 \times 15 = 45$ cycles, and $65 - 45 = 20$. Moving from interleaved to wide removes 3 bus trips, saving $3 \times 1 = 3$ cycles, and $20 - 3 = 17$. The bandwidth ranking ($0.94 > 0.80 > 0.25$) matches the reverse of the cycle counts.

**Answer.** For a 4-word block, the miss penalties are **65 cycles** for one-word-wide memory, **17 cycles** for wide memory and bus, and **20 cycles** for four-bank interleaved memory. Interleaving captures nearly all the speed of wide memory without paying for a 4-word-wide bus.

{{fig:l30a-memory-organisations}} redraws the three memory organisations from [Slide 29](#slide:L30-29).

:::diagram l30a-memory-organisations
Three main memory organisations for a 4-word block and their miss penalties from Slide 29: one-word-wide (65 cycles), wide memory and bus (17 cycles), and four interleaved banks on a one-word bus (20 cycles).
:::

:::explain
Three columns compare the designs from left to right. Column (a) shows a narrow red one-word memory and 1-word bus (65 cycles). Column (b) widens the green memory, grey bus and cache to 4 words, adding a violet multiplexor below the blue CPU (17 cycles). Column (c) keeps a narrow 1-word bus feeding four amber banks in parallel (20 cycles). Compare the bus widths in columns (b) and (c) to see why interleaving pays 3 extra bus cycles while keeping the bus narrow.
:::

:::question Miss penalty for an 8-word block across three organisations {#l30a-q-organisations}
A system uses 8-word (32-byte) cache blocks. Sending an address takes 1 cycle, each memory access takes 10 cycles, and each bus transfer takes 1 cycle. Find the miss penalty in cycles and the transfer bandwidth in bytes per cycle for:

- **(a)** a one-word-wide memory and one-word bus,
- **(b)** a two-word-wide memory and two-word bus, and
- **(c)** four interleaved one-word banks sharing a one-word bus, assuming each bank starts its second access after its first finishes.
:::

:::solution
**Given.** Block size $= 8$ words $= 32$ bytes; address transfer $= 1$ cycle; memory access $= 10$ cycles; bus transfer $= 1$ cycle per bus trip.

**Find.** Miss penalty in cycles and bandwidth in bytes per cycle for (a) 1-word-wide, (b) 2-word-wide and (c) 4-bank interleaved.

**Method.** $\text{Miss penalty} = 1 + (\text{access rounds} \times 10) + (\text{bus transfers} \times 1)$, and $\text{Bandwidth} = 32 / \text{Miss penalty}$.

**(a) One-word-wide memory and bus.**
1. 8 words need 8 sequential accesses and 8 bus transfers: $1 + 8 \times 10 + 8 \times 1 = 1 + 80 + 8 = \mathbf{89\text{ cycles}}$.
2. Bandwidth: $32 / 89 \approx \mathbf{0.36\text{ bytes/cycle}}$.

**(b) Two-word-wide memory and bus.**
1. 8 words at 2 words per round need $8 / 2 = 4$ accesses and 4 bus transfers: $1 + 4 \times 10 + 4 \times 1 = 1 + 40 + 4 = \mathbf{45\text{ cycles}}$.
2. Bandwidth: $32 / 45 \approx \mathbf{0.71\text{ bytes/cycle}}$.

**(c) Four interleaved one-word banks on a one-word bus.**
1. Across 4 parallel banks, 8 words need $8 / 4 = 2$ rounds of 10-cycle accesses while all 8 words cross the 1-word bus one by one:
   $$1 + 2 \times 10 + 8 \times 1 = 1 + 20 + 8 = \mathbf{29\text{ cycles}}$$
2. Bandwidth: $32 / 29 \approx \mathbf{1.10\text{ bytes/cycle}}$.

**Check.**
- Compare (a) and (b): doubling width removes 4 accesses and 4 transfers, saving $4 \times (10 + 1) = 4 \times 11 = 44$ cycles; $89 - 44 = 45$. Matches.
- Compare (b) and (c): interleaving removes 2 memory accesses, saving $2 \times 10 = 20$ cycles, while adding 4 bus trips at $4 \times 1 = 4$ cycles.
- Net saving over (b): $20 - 4 = 16$ cycles, and $45 - 16 = 29$. Matches.

**Answer.** (a) One-word-wide takes **89 cycles** at **0.36 bytes/cycle**. (b) Two-word-wide takes **45 cycles** at **0.71 bytes/cycle**. (c) Four-bank interleaved takes **29 cycles** at **1.10 bytes/cycle**.
:::

Larger blocks capture spatial locality and shrink tag overhead, but oversized blocks cause thrashing and raise the miss penalty unless wide or interleaved memory boosts bandwidth.

## Cache Performance {slides:L30-30} {#l30a-cache-performance}

Every cache choice matters because it changes how fast a program runs. This section turns miss rates and miss penalties into cycles per instruction (CPI) and CPU execution time. It then works three scenarios showing why memory stalls grow more serious on faster processors.

### Memory Stall Cycles {#l30a-stall-cycles}

From the performance equation on the page for Lectures 1 to 20, CPU time equals instruction count times CPI times clock cycle time. With a cache, accesses that hit are already part of normal CPU execution cycles. Accesses that miss freeze the processor while the block is fetched from memory. Those extra waiting cycles are called **memory stall cycles**.

Start with a small case. Take 100 instructions where 2 instruction fetches miss (a 2% miss rate), and each miss waits 40 clock cycles. Those 100 instructions wait $2 \times 40 = 80$ stall cycles. Dividing by 100 instructions gives $80 / 100 = 0.8$ stall cycles per instruction.

[Slide 30](#slide:L30-30) puts this into a simplified model that assumes equal read and write miss penalties:

:::formula CPU time with memory stall cycles (Slide 30) {#l30a-cpu-time-formula}
$$
\text{CPU time} = (\text{CPU execution cycles} + \text{Memory stall cycles}) \times \text{Clock cycle time}
$$
$$
\text{Memory stall cycles} = \text{Number of memory accesses} \times \text{Miss rate} \times \text{Miss penalty (in cycles)}
$$
In the 100-instruction case, $\text{Number of memory accesses} = 100$, $\text{Miss rate} = 0.02$ and $\text{Miss penalty} = 40$ clock cycles, giving $100 \times 0.02 \times 40 = 80$ stall cycles.
:::

That equation points to two direct ways to improve cache performance: **decrease the miss rate**, or **decrease the miss penalty**.

### Worked Example: Perfect Cache, Lower CPI, Faster Clock {slides:L30-31} {#l30a-performance-example}

[Slide 31](#slide:L30-31) sets up a three-part example comparing cache stalls against two classic processor upgrades: lowering base CPI and raising clock rate.

**Given ([Slide 31](#slide:L30-31)).**

| Parameter | Value |
| :- | :- |
| Instruction count | $I$ |
| Base CPI (without memory stalls) | $2$ |
| Instruction cache (I-cache) miss rate | $2\%$ ($0.02$); every instruction fetches once |
| Data cache (D-cache) miss rate | $4\%$ ($0.04$) |
| Frequency of loads and stores | $36\%$ ($0.36$) of instructions access the D-cache |
| Miss penalty | $40$ clock cycles (same for reads and writes) |

**Find.**
1. How much faster is a machine with a perfect cache that never misses?
2. What happens if we cut base CPI to 1 without changing the clock rate?
3. What happens if we double the clock rate while the absolute miss penalty time in ns stays unchanged?

**Method.** Find instruction stalls and data stalls per instruction, add them to base CPI, and divide $\text{CPI}_{\text{stall}}$ by $\text{CPI}_{\text{base}}$ whenever two machines share $I$ and clock cycle time.

{slides:L30-32}

**(1) Speedup of a perfect cache ([Slide 32](#slide:L30-32)).**
1. Instruction stalls: every one of the $I$ instructions fetches once, giving $I \times 0.02 \times 40 = 0.8 \times I$ cycles, or $0.02 \times 40 = \mathbf{0.800}$ cycles per instruction.
2. Data stalls: only $36\%$ of instructions access data, giving $I \times 0.36 \times 0.04 \times 40 = 0.576 \times I$ cycles, or $0.36 \times 0.04 \times 40 = 0.0144 \times 40 = \mathbf{0.576}$ cycles per instruction.
3. Total memory stall cycles: $0.8 \times I + 0.576 \times I = 1.376 \times I$ cycles, or $0.800 + 0.576 = \mathbf{1.376}$ stall cycles per instruction.
4. CPI with memory stalls: $2 + 1.376 = \mathbf{3.376}$.
5. Speedup of a perfect cache (with $I$ and clock cycle time $T$ equal, both cancel):
   $$\frac{\text{CPU time with stalls}}{\text{CPU time with perfect cache}} = \frac{I \times 3.376 \times T}{I \times 2 \times T} = \frac{3.376}{2} = \mathbf{1.688}$$

{slides:L30-33}

**(2) Reducing base CPI from 2 to 1 at the same clock rate ([Slide 33](#slide:L30-33)).**
1. Because the clock rate and memory are unchanged, the miss penalty stays $40$ cycles and stalls stay **1.376** cycles per instruction.
2. New CPI with memory stalls: $1 + 1.376 = \mathbf{2.376}$.
3. Speedup of a perfect cache at base CPI 1:
   $$\frac{\text{CPU time with stalls}}{\text{CPU time with perfect cache}} = \frac{2.376}{1} = \mathbf{2.376}$$
4. [Slide 33](#slide:L30-33) concludes: the lower the base CPI, the larger the impact of stall cycles. As a labelled addition, stalls grow from $1.376 / 3.376 \approx 41\%$ of total time in part 1 to $1.376 / 2.376 \approx 58\%$ in part 2.

{slides:L30-34}

**(3) Doubling the clock rate with unchanged memory time in ns ([Slide 34](#slide:L30-34)).**
1. Halving the clock cycle time while real memory latency stays fixed doubles the miss penalty in cycles: $2 \times 40 = \mathbf{80\text{ clock cycles}}$.
2. Instruction stalls per instruction: $0.02 \times 80 = \mathbf{1.600}$ cycles.
3. Data stalls per instruction: $0.36 \times 0.04 \times 80 = 0.0144 \times 80 = \mathbf{1.152}$ cycles.
4. Total stall cycles per instruction: $1.600 + 1.152 = \mathbf{2.752}$ cycles.
5. New CPI with memory stalls: $2 + 2.752 = \mathbf{4.752}$.
6. Speedup of a perfect cache at that same doubled clock:
   $$\frac{\text{CPU time with stalls}}{\text{CPU time with perfect cache}} = \frac{4.752}{2} = \mathbf{2.376}$$
7. [Slide 34](#slide:L30-34) concludes: with a higher clock rate, cache misses hurt more than with a lower clock rate.

**Slide 34 erratum.** [Slide 34](#slide:L30-34) writes `Stall cycles per instruction = (I x 2% x 80) + (I x 36% x 4% x 80) = 2.752`. With $I$ in front, that expression gives total stall cycles for the whole program ($2.752 \times I$), not stall cycles per instruction. Per instruction, drop $I$ (or divide by $I$): $0.02 \times 80 + 0.36 \times 0.04 \times 80 = 1.600 + 1.152 = 2.752$.

Watch what the factor $2.376$ in part (3) measures. It compares the doubled-clock machine against a perfect cache at that same doubled clock. It is not the gain from doubling the clock over the original machine; {{q:l30a-q-faster-clock}} computes that machine-to-machine speedup on new numbers.

**Collected results.**

| Case | Base CPI | Miss penalty (cycles) | I-stalls / inst | D-stalls / inst | Total stalls / inst | CPI with stalls | Perfect-cache speedup |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| (1) Original | 2 | 40 | 0.800 | 0.576 | 1.376 | **3.376** | **1.688** |
| (2) Lower CPI | 1 | 40 | 0.800 | 0.576 | 1.376 | **2.376** | **2.376** |
| (3) 2x clock | 2 | 80 | 1.600 | 1.152 | 2.752 | **4.752** | **2.376** |

**Check.**
- Part (1) total cycles for $I = 1000$: execution $= 1000 \times 2 = 2000$ cycles; instruction misses $= 1000 \times 0.02 = 20$.
- Data misses for $I = 1000$: $1000 \times 0.36 \times 0.04 = 360 \times 0.04 = 14.4$, so total misses $= 20 + 14.4 = 34.4$.
- Total stalls $= 34.4 \times 40 = 1376$ cycles; ratio $(2000 + 1376) / 2000 = 3376 / 2000 = 1.688$. Matches.
- Part (3) against part (1): doubling penalty from 40 to 80 doubles stalls to $2 \times 1.376 = 2.752$.
- Ratio check: $(2 + 2.752) / 2 = 1 + 1.376 = 2.376$, matching part (2) because halving base CPI and doubling stalls both double the stall-to-base ratio. Matches.

**Answer.** (1) A perfect cache is **1.688** times faster than the original machine ($\text{CPI} = 3.376$). (2) Lowering base CPI to 1 raises perfect-cache speedup to **2.376** ($\text{CPI} = 2.376$). (3) Doubling the clock doubles the penalty to **80 cycles**, raises CPI to **4.752**, and again gives perfect-cache speedup **2.376**.

{{fig:l30a-stall-breakdown}} shows how stalls claim a larger share of CPI in cases (2) and (3).

:::diagram l30a-stall-breakdown
Stacked CPI breakdown for the three cases of Slides 32 to 34: base execution CPI (blue), instruction cache stalls (amber) and data cache stalls (red).
:::

:::explain
The three vertical bars plot [Slides 32 to 34](#slide:L30-32): Base CPI 2 at 1x clock on the left, Base CPI 1 in the middle, and Base CPI 2 at 2x clock on the right. Each bar stacks blue base CPI, amber instruction stalls and red data stalls, with total CPI on top. Compare the left and middle bars to verify that the amber and red stall segments stay equal in height while the blue base shrinks in half.
:::

:::widget cache-performance preset=l30-31
Inspect the baseline of [Slide 31](#slide:L30-31), then [try lowering base CPI to 1](#try:cache-performance?preset=l30-33) and [try doubling the clock rate](#try:cache-performance?preset=l30-34).
:::

:::pitfall Forgetting the load and store fraction on data misses {#l30a-pitfall-ls-fraction}
A frequent exam mistake is computing data stalls per instruction as $0.04 \times 40 = 1.600$. That assumes every instruction accesses the data cache. Only loads and stores ($36\%$ of instructions here) touch data memory, so data stalls per instruction are $0.36 \times 0.04 \times 40 = 0.576$, nearly three times smaller.
:::

:::question Choosing between a lower miss penalty and a lower miss rate {#l30a-q-which-improvement}
A processor has base CPI 1.2 without memory stalls, an I-cache miss rate of 1%, and a D-cache miss rate of 5%. Loads and stores make up 30% of instructions, and the miss penalty is 50 clock cycles.

- **(a)** Find the CPI with memory stalls and how many times faster a perfect cache would be.
- **(b)** At the same clock rate, which upgrade gives the lower CPI: cutting the miss penalty to 40 cycles, or cutting the D-cache miss rate to 3%?
:::

:::solution
**Given.** Base CPI $= 1.2$; I-cache miss rate $= 1\%$ ($0.01$); D-cache miss rate $= 5\%$ ($0.05$); loads and stores $= 30\%$ ($0.30$); miss penalty $= 50$ cycles.

**Find.** (a) Baseline CPI with stalls and perfect-cache speedup; (b) CPI for a 40-cycle penalty versus a 3% D-cache miss rate, and which wins.

**Method.** Compute $\text{stalls/inst} = \text{I-miss} \times \text{penalty} + (\text{L/S fraction}) \times \text{D-miss} \times \text{penalty}$, then add base CPI.

**(a) Baseline CPI and perfect-cache speedup.**
1. I-cache stalls per instruction: $0.01 \times 50 = 0.50$.
2. D-cache stalls per instruction: $0.30 \times 0.05 \times 50 = 0.015 \times 50 = 0.75$.
3. Total stalls per instruction: $0.50 + 0.75 = 1.25$.
4. CPI with stalls: $1.2 + 1.25 = \mathbf{2.45}$.
5. Perfect-cache speedup: $2.45 / 1.2 \approx \mathbf{2.04}$ (exact $49 / 24$).

**(b) Comparing the two upgrades.**
1. *Option 1 (miss penalty cut to 40 cycles):*
   - I-cache stalls: $0.01 \times 40 = 0.40$.
   - D-cache stalls: $0.30 \times 0.05 \times 40 = 0.015 \times 40 = 0.60$.
   - Total stalls: $0.40 + 0.60 = 1.00$.
   - New CPI: $1.2 + 1.00 = \mathbf{2.20}$.
2. *Option 2 (D-cache miss rate cut to 3%, penalty still 50 cycles):*
   - I-cache stalls: $0.01 \times 50 = 0.50$.
   - D-cache stalls: $0.30 \times 0.03 \times 50 = 0.009 \times 50 = 0.45$.
   - Total stalls: $0.50 + 0.45 = 0.95$.
   - New CPI: $1.2 + 0.95 = \mathbf{2.15}$.
3. Comparison: $2.15 < 2.20$ at the same clock rate, so **cutting the D-cache miss rate to 3%** wins.

**Check.**
- Part (a) for $I = 1000$ instructions: I-misses $= 10$ and D-misses $= 300 \times 0.05 = 15$, so total misses $= 10 + 15 = 25$.
- Part (a) stalls: $25 \times 50 = 1250$ cycles, giving $1200 + 1250 = 2450$ total cycles.
- Part (a) CPI: $2450 / 1000 = 2.45$. Matches.
- Part (b) Option 1 cuts the penalty by $10 / 50 = 20\%$, saving $0.20 \times 1.25 = 0.25$ CPI.
- Subtracting that saving gives $2.45 - 0.25 = 2.20$. Matches.
- Part (b) Option 2 cuts D-stalls by $2 / 5 = 40\%$, saving $0.40 \times 0.75 = 0.30$ CPI.
- Subtracting that saving gives $2.45 - 0.30 = 2.15$, and $0.30 > 0.25$ confirms Option 2 wins. Matches.

**Answer.** (a) Baseline CPI is **2.45**, and a perfect cache is **2.04 times faster**. (b) Cutting the D-cache miss rate to 3% wins with **CPI = 2.15**, beating the 40-cycle penalty at **CPI = 2.20**.
:::

:::question True speedup of doubling the clock over the original machine {#l30a-q-faster-clock}
Keep the baseline machine of {{q:l30a-q-which-improvement}} part (a): base CPI 1.2, I-miss 1%, D-miss 5%, 30% loads and stores, and 50-cycle penalty (original CPI 2.45). Now double the clock rate while main memory access time in ns stays unchanged.

- **(a)** Find the new CPI with memory stalls.
- **(b)** How many times faster is this doubled-clock machine than the **original** machine?
:::

:::solution
**Given.** Original machine: base CPI $= 1.2$, I-miss $= 1\%$, D-miss $= 5\%$, loads/stores $= 30\%$, penalty $= 50$ cycles, original $\text{CPI}_{\text{old}} = 2.45$, original clock cycle time $= T$. Upgraded machine: $T_{\text{new}} = T / 2$, real miss time in ns unchanged.

**Find.** (a) New CPI with stalls; (b) speedup over the original machine.

**Method.** Double the miss penalty in cycles when $T$ halves, recompute CPI, and form $\text{CPU time}_{\text{old}} / \text{CPU time}_{\text{new}}$.

**(a) New CPI with memory stalls.**
1. New miss penalty in cycles: $2 \times 50 = \mathbf{100\text{ cycles}}$.
2. I-cache stalls per instruction: $0.01 \times 100 = 1.00$.
3. D-cache stalls per instruction: $0.30 \times 0.05 \times 100 = 0.015 \times 100 = 1.50$.
4. Total stalls per instruction: $1.00 + 1.50 = 2.50$.
5. New CPI: $1.2 + 2.50 = \mathbf{3.70}$.

**(b) Speedup over the original machine.**
1. Original CPU time: $I \times 2.45 \times T$.
2. New CPU time: $I \times 3.70 \times (T / 2) = I \times 1.85 \times T$.
3. Speedup ($I$ and $T$ cancel):
   $$\frac{\text{CPU time}_{\text{old}}}{\text{CPU time}_{\text{new}}} = \frac{2.45 \times T}{3.70 \times (T / 2)} = \frac{4.90}{3.70} \approx \mathbf{1.32}$$

**Check.** Split CPU time into execution and stalls in units of $I \times T$. Originally, execution is $1.20$ and stalls are $1.25$ ($1.20 + 1.25 = 2.45$). Halving the cycle time cuts execution to $1.20 / 2 = 0.60$, while stalls stay fixed in real time at $1.25$. New time is $0.60 + 1.25 = 1.85$, giving speedup $2.45 / 1.85 \approx 1.324$. Matches.

**Answer.** (a) The doubled-clock machine has **CPI = 3.70**. (b) It is **1.32 times faster** than the original machine, not 2, because memory stalls stay fixed in real time while execution time halves.
:::

:::keyidea Memory stalls limit processor speedups {#l30a-perf-takeaway}
When base CPI drops or clock rate rises without faster memory, stall cycles take a larger share of CPU time. Cutting the miss rate or miss penalty then becomes essential.
:::

## Quick Revision: Memory Hierarchy and Direct Mapped Caches {slides:none} {#l30a-rev-memory-hierarchy}

:::recap Technologies and locality {#l30a-rev-tech-locality}
- DRAM stores a bit as charge on a capacitor, needs refresh, uses ==1== transistor per bit, and is 5 to 10 times slower than SRAM. [DRAM and SRAM](#l30a-dram-sram)
- SRAM stores a bit in cross-coupled inverters, keeps state while powered, uses ==6== transistors per bit, and builds caches. [DRAM and SRAM](#l30a-dram-sram)
- Temporal locality: an item accessed now will tend to be ==used again soon==. [Locality](#l30a-locality)
- Spatial locality: items near a referenced address will tend to be ==used soon==. [Locality](#l30a-locality)
:::

:::recap Direct mapped address splits and bit counts {#l30a-rev-address-splits}
| Cache example | Tag / Index / Offset (bits) | Extra result | Where |
| :- | :-: | :-: | :- |
| Exercise 1 ($2^{16}$ B, 32 lines, 8 B blocks) | ==8 / 5 / 3== | lines 3, 6, 6 | [Splitting the Address](#l30a-address-split) |
| Slide 20 MIPS (1024 entries, 1-word blocks) | ==20 / 10 / 2== | 4 KB data | [MIPS-Style Address Subdivision](#l30a-mips-subdivision) |
| DECStation 3100 (16K entries, 1-word blocks) | ==16 / 14 / 2== | 64 KB data | [MIPS-Style Address Subdivision](#l30a-mips-subdivision) |
| Slide 25 multiword (4K entries, 4-word blocks) | ==16 / 12 / 2 / 2== | 64 KB data | [Multiword Blocks](#l30a-multiword-blocks) |
| Exercise 2(a) and 2(b) (128 KB, 1-word vs 4-word) | 15 / 15 / 2 vs 15 / 13 / 4 | ==1.5 Mbit== vs ==1.125 Mbit== | [Counting the Bits of a Cache](#l30a-cache-bits) |
| Exercise 2(c) (64 entries, 16 B, byte 1200) | block 75 | cache entry ==11== | [Counting the Bits of a Cache](#l30a-cache-bits) |
:::

:::recap Miss penalties and cache performance {#l30a-rev-perf}
- 4-word block miss penalties (1 address, 15 access, 1 bus): one-word-wide ==65== cycles, wide memory and bus ==17== cycles, 4-bank interleaved ==20== cycles. [Memory Organisation and the Miss Penalty](#l30a-memory-bandwidth)
- Slide 31 to 34 example (I-miss 2%, D-miss 4%, 36% L/S, penalty 40 cycles, base CPI 2): stalls per instruction ==1.376==, CPI with stalls ==3.376==. [Worked Example](#l30a-performance-example)
- Perfect-cache speedup ratios: original ==1.688==, base CPI 1 ==2.376==, doubled clock (80-cycle penalty, CPI 4.752) ==2.376==. [Worked Example](#l30a-performance-example)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| memory hierarchy | | #l30a-why-hierarchy | Layers of memory arranged from small, fast and costly near the CPU to large, slow and cheap far away, balancing speed, cost and capacity. |
| temporal locality | | #l30a-locality | The tendency of a program to access the same memory item again soon after referencing it. |
| spatial locality | | #l30a-locality | The tendency of a program to access items at nearby memory addresses soon after referencing an item. |
| DRAM | Dynamic Random Access Memory | #l30a-dram-sram | Memory storing each bit as charge on a capacitor with 1 transistor per bit; needs periodic refresh and is used for main memory. |
| SRAM | Static Random Access Memory | #l30a-dram-sram | Fast memory storing each bit in cross-coupled inverters using 6 transistors per bit; keeps its value while powered and builds caches. |
| cache | cache memory | #l30a-cache-parameters | A small, fast SRAM memory sitting between the CPU and main memory to speed up typical accesses. |
| block | cache line; line; cache block | #l30a-why-hierarchy | The fixed-size minimum unit of data copied between two adjacent levels of the memory hierarchy. |
| mapping function | | #l30a-mapping-function | The rule that specifies which cache entries may hold a given block of main memory. |
| direct mapped cache | direct mapped; direct mapping | #l30a-modulo-mapping | A cache where each memory block maps to exactly one entry, given by block address modulo the number of cache entries. |
| tag | | #l30a-dm-trace | The upper address bits stored inside a cache entry to identify which competing memory block occupies that entry. |
| index | line field | #l30a-dm-trace | The middle address bits that select which entry of a direct mapped cache to inspect. |
| offset | byte offset; block offset; word field | #l30a-address-split | The lowest address bits that pick a specific byte or word inside a cache block. |
| valid bit | | #l30a-dm-trace | A 1-bit flag in each cache entry showing whether that entry currently holds valid data from memory. |
| hit | | #l30a-hit-miss-terms | A memory access whose requested data is found in the upper level of the hierarchy. |
| miss | | #l30a-hit-miss-terms | A memory access whose requested data is not in the upper level and must be fetched from the lower level. |
| hit rate | hit ratio | #l30a-hit-miss-terms | The fraction of memory accesses that are hits in the upper level. |
| miss rate | | #l30a-hit-miss-terms | The fraction of memory accesses that miss in the upper level, equal to $1 - \text{hit rate}$. |
| hit time | | #l30a-hit-miss-terms | Time to check whether an access hits plus the time to read and deliver the data to the CPU. |
| miss penalty | | #l30a-hit-miss-terms | Time to detect a miss, fetch and replace the block from the lower level, and deliver it to the CPU. |
| write through | write-through | #l30a-write-policies | A write policy that updates both the cache and main memory on every write so they stay consistent. |
| write buffer | | #l30a-write-policies | A small queue holding written words waiting for main memory so the CPU can continue unless the buffer fills. |
| write back | write-back | #l30a-write-policies | A write policy that updates only the cache on a store and writes the modified block to memory only on replacement. |
| interleaved memory | | #l30a-memory-bandwidth | Main memory split into independent banks accessed in parallel while sharing a narrower bus. |
| memory stall cycles | | #l30a-stall-cycles | Extra clock cycles the processor waits for cache misses, equal to memory accesses times miss rate times miss penalty in cycles. |
| dynamic | | | hide |
| static | | | hide |
| entry | | | hide |
| upper | | | hide |
| lower | | | hide |
| stall on read | | | hide |
| stall on use | | | hide |
| thrashing | | | hide |
| write miss | | | hide |
| memory read | | | hide |
| decrease the miss rate | | | hide |
| decrease the miss penalty | | | hide |
:::
