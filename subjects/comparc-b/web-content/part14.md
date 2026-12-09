# Memory Hierarchy (slides 1 to 34) {slides:L30-1} {#l30a-memory-hierarchy}

The five stage pipeline gives instruction fetch one clock cycle and the memory stage one clock cycle. That plan works only if memory answers within one cycle. Real main memory is much slower. As an illustration (these numbers are not on the slides), say main memory needs 100 cycles to answer. Then every instruction fetch and every load word (`lw`) would hold up the pipeline for about 100 cycles. That is far worse than the one cycle stalls of the [hazard notes](#l21a-pipelined-hazards). This lecture shows how a processor still gets most of its instructions and data in about one cycle. The trick is to keep a small, fast copy of whatever the program is using right now.

{slides:L30-2}

The lecture's agenda has four parts, and these notes follow it. The first part explains why memory is built as a hierarchy of levels. The second shows how a cache is organised, and in particular the rule that decides where a piece of memory may sit in the cache. The third measures cache performance: the hit ratio, the write policy and how misses slow a program down. The fourth part, multilevel caches and the average access time, is taught in the [second half of the lecture](#l30b-memory-hierarchy).

## The Memory Hierarchy and Locality {slides:L30-3} {#l30a-hierarchy}

No single kind of memory is both large and fast at a price people will pay. This section shows how several kinds are stacked so that the whole feels large and fast, and why that works for real programs.

### Why a Hierarchy {#l30a-why-hierarchy}

Fast memory costs much more per bit than slow memory. A memory that is both very large and very fast would cost more than users will pay. The slide puts it plainly: users want large and fast memories, but those are expensive, and users do not like to pay.

:::keyidea The idea of a memory hierarchy
Keep a small, fast memory close to the processor and a large, slow, cheap memory further away. Copy the data in use right now into the small one. If most accesses find their data there, the whole system feels almost as fast as the small memory and almost as large as the big one.
:::

This stack of memories is the **memory hierarchy**. Level 1 sits nearest the central processing unit (CPU). It is the smallest, the fastest and the most costly per bit. Each level further from the CPU is larger, slower and cheaper per bit, down to Level n. The slide's box gives the purpose in one sentence. The slide writes: "The memory hierarchy in a computing system exists primarily to balance speed, cost, and capacity." These are three competing factors: more speed costs more, and more capacity at the same cost means less speed.

Data moves between two neighbouring levels in pieces of a fixed size. Such a piece is a **block**, the slide's "unit of data copy". Suppose the processor needs one byte that only Level 2 holds. Then the whole block around that byte is copied into Level 1, not the byte alone. The slide's left picture shows this. One block is marked in the lower level, and its copy is marked in the upper level.

The slide says the hierarchy is **inclusive**: every level holds a subset of the level below it. So anything in Level 1 is also in Level 2, and so on down to Level n. That is how this slide presents the hierarchy. The [second half of the lecture](#l30b-memory-hierarchy) also shows exclusive levels, where a block sits in only one level at a time.

The slide's last point is that performance depends on the hit rate. The hit rate of a level is the fraction of accesses that find their data in that level. [The hit and miss terms](#l30a-hit-miss-terms) define it fully. As an illustration, if 95 of every 100 accesses find their data in Level 1, only 5 pay for the slow trip to Level 2. The higher the hit rate of the fast level, the closer the whole system comes to that level's speed.

{{fig:l30a-hierarchy-pyramid}} redraws both pictures of slide 3.

:::diagram l30a-hierarchy-pyramid
The memory hierarchy: a block is copied between two neighbouring levels (left), and the levels grow larger and slower away from the CPU (right) (slide 3).
:::

:::explain
The left panel shows the processor above an upper level and a lower level, each drawn as a grid of blocks. Follow the amber block. It sits in the lower level, and its copy sits in the upper level, because a whole block is the unit that moves. The right panel is the pyramid of levels, with the CPU at the top. Read it from top to bottom. The arrow on the right says each level is further from the CPU in access time. The arrow at the bottom says the levels get wider, which means larger. The labels in blue and grey at the left of the pyramid are the notes' addition. Find the level that is fastest and smallest.
:::

### Locality {slides:L30-4} {#l30a-locality}

A small copy helps only if the processor keeps using what is in it. If every access went to a new, random address, the copy would almost never hold the next item needed. Real programs are not like that. They reuse what they have just used, and they use what sits next to it.

The slide calls **locality** the principle that makes a memory hierarchy a good idea. It comes in two kinds, and the slide words both with "tend to", because they describe what usually happens, not a rule.

- **Temporal locality**: if an item is referenced, it will tend to be referenced again soon. "Temporal" means "in time".
- **Spatial locality**: if an item is referenced, items at nearby addresses will tend to be referenced soon. "Spatial" means "in space", here the space of addresses.

Here is a small case. This loop adds four integers:

```c
sum = 0;
for (i = 0; i < 4; i++)
    sum += a[i];
```

The loop body compiles to a few instructions; take four, as an illustration. Each time round the loop, the processor fetches the same four instructions from the same four addresses. That is temporal locality. The variables `sum` and `i` are also used in every iteration, which is temporal locality again. The loop reads `a[0]`, `a[1]`, `a[2]` and `a[3]`. With 4-byte integers, these sit at four neighbouring addresses, each 4 bytes above the one before. That is spatial locality.

A hierarchy uses each kind in its own way. For temporal locality, it keeps a recently used item in the fast level, so the next use finds it there. For spatial locality, it copies a whole block, so the neighbours arrive together with the item asked for. {{fig:l30a-locality-trace}} plots the addresses of this loop against time.

:::diagram l30a-locality-trace
The addresses used by the loop sum += a[i] over time: the loop instructions repeat (temporal locality) and a[0] to a[3] climb through neighbouring addresses (spatial locality) (notes' drawing).
:::

:::explain
Time runs to the right, one group of accesses per iteration, and the address grows upward. The blue dots near the top are the four instruction fetches of each iteration. Look across the four iterations: the blue pattern sits at the same heights every time, which is temporal locality. The amber squares near the bottom are the reads of the array. Follow the dashed amber line: each square is one step higher than the one before, because each element is 4 bytes above the last. Find the square for `a[2]`.
:::

### DRAM and SRAM {slides:L30-5} {#l30a-dram-sram}

The levels of the hierarchy are built from different kinds of memory chip. The slide reviews the two kinds used for main memory and for caches. In both names, "random access" means any address can be read directly, without reading the ones before it.

| | DRAM (Dynamic Random Access Memory) | SRAM (Static Random Access Memory) |
| :- | :- | :- |
| How one bit is stored | as an electric charge on a capacitor | on a pair of inverting gates |
| Why the name | the charge leaks away, so it must be refreshed (read and written back) every so often: "dynamic" | the value stays as long as there is power: "static" |
| Transistors per bit | 1 | 6 |
| Speed | 5 to 10 times slower than SRAM | very fast |
| Space | very small | takes more space than DRAM |
| Used for | main memory | cache |

The transistor counts explain the uses. One SRAM bit takes 6 transistors where one DRAM bit takes 1. Counting transistors alone, the same chip area holds about 6 times as many bits of DRAM. So the large, slow level, main memory, is DRAM. The small, fast level, the cache, is SRAM.

{slides:L30-6}

Slide 6 shows how one SRAM cell stores one bit. It is built from two **inverters**. An inverter is a gate whose output is the opposite of its input: 1 in gives 0 out, and 0 in gives 1 out. Each inverter here is made of transistors, which is why the slide calls them "transistor inverters".

The two inverters are connected in a loop: the output of each one feeds the input of the other. Call the two points of the loop X and Y, as the slide does. Suppose X is 1. The upper inverter turns it into Y = 0. The lower inverter turns that 0 back into X = 1. So the loop holds itself in that state and remembers one bit. Such a loop is a **latch**, the "basic flip-flop" of the slide: a circuit that keeps one bit for as long as it has power. That is the "static" of SRAM.

The cell talks to the outside through two more transistors, T1 and T2, used as switches. T1 connects X to the **bit line** b, and T2 connects Y to the second bit line b′. Both switches are controlled by the **word line**, a wire that runs along a whole row of cells.

- **Idle.** When the word line is at ground level (0 volts), T1 and T2 are off. The cell is cut off from the bit lines, so the latch keeps its state.
- **Read.** The word line is raised, which closes T1 and T2. Now X drives b, and Y drives b′. The sense/write circuits at the bottom of the bit lines watch b and b′. For example, b = 1 and b′ = 0 can be read as "the cell holds 1".
- **Write.** The slide describes only the read. To write (an addition from standard practice), the sense/write circuits drive b to the new value and b′ to its opposite. Then the word line is raised. The strong drive forces the latch into the new state.

Each inverter uses two transistors (an addition that explains the count). Two inverters use $2 \times 2 = 4$ transistors, and the two switches bring the count to $4 + 2 = 6$, the 6 per bit of slide 5. {{fig:l30a-sram-cell}} redraws the cell.

:::diagram l30a-sram-cell
One SRAM cell: two cross-connected inverters hold the bit, and T1 and T2 connect it to the bit lines b and b' when the word line is raised (slide 6).
:::

:::explain
The two long vertical lines are the bit lines b and b′, and the amber line along the bottom is the word line. Start at X and follow the loop up through the upper inverter, which points right, to Y. Then follow it back through the lower inverter, which points left, to X. The small circle at the tip of each triangle marks the inversion. T1 and T2, the blue boxes, sit between the loop and the bit lines. Follow the amber wires down from them to the word line that switches them. Find the box at the bottom that a read uses to watch b and b′.
:::

{slides:L30-5}

:::question Transistor budgets of SRAM and DRAM {#l30a-q-sram-dram}
A cache holds 64 kilobytes (KB) of data in SRAM. Count only the data bits, not tags or support circuits.

- **(a)** How many transistors do the data bits use?
- **(b)** How many bytes of DRAM could the same number of transistors store?
- **(c)** Use the two results to say why main memory is DRAM and the cache is SRAM.
:::

:::solution
**Given.** 64 KB of data; KB means 1024 bytes; 8 bits per byte. SRAM uses 6 transistors per bit and DRAM 1 transistor per bit (slide 5). DRAM is 5 to 10 times slower than SRAM.

**Find.** (a) Transistors for 64 KB of SRAM. (b) DRAM bytes for the same transistors. (c) The reason for the split.

**Method.** Transistors = bits $\times$ transistors per bit.

**(a) SRAM transistors.**

1. **Bytes.** $64 \times 1024 = 65\,536$ bytes.
2. **Bits.** $65\,536 \times 8 = 524\,288$ bits.
3. **Transistors.** Each SRAM bit uses 6: $524\,288 \times 6 = \mathbf{3\,145\,728}$ transistors.

**(b) DRAM with the same transistors.**

1. **Bits.** Each DRAM bit uses 1 transistor, so $3\,145\,728$ transistors store $3\,145\,728$ bits.
2. **Bytes.** $3\,145\,728 / 8 = 393\,216$ bytes.
3. **In KB.** $393\,216 / 1024 = \mathbf{384}$ KB.

**(c) Why the split.**

1. From (a) and (b), the same transistors hold $384 / 64 = 6$ times as much data as DRAM. So DRAM is far cheaper per bit, which suits the large level.
2. DRAM is 5 to 10 times slower, so main memory alone would make every access slow.
3. A small SRAM cache is fast and, thanks to locality, serves most accesses. It hides most of DRAM's slowness.

**Check.** (b) by a second route: DRAM needs 6 times fewer transistors per bit, so it stores 6 times the data, and $64 \times 6 = 384$ KB. This fails if the per-bit counts were swapped or a factor of 8 was dropped in only one part.

**Answer.** (a) The 64 KB SRAM cache uses **3 145 728 transistors** for its data. (b) The same transistors store **384 KB** of DRAM, 6 times as much. (c) DRAM gives the most bits per transistor for the large main memory; SRAM gives the speed for the small cache, and locality lets the small cache serve most accesses.
:::

The fast, small levels near the CPU are SRAM, and the large level is DRAM. Locality is what lets a small fast level serve most of the accesses.

## Caches and Mapping {slides:L30-7} {#l30a-cache-basics}

The level just above main memory has a name of its own, the cache. This section says where the cache sits and what a designer must choose for it. It also says why the cache needs a rule for where each piece of memory goes.

### The Cache and Its Design Parameters {#l30a-cache-parameters}

Slide 7 defines it. A **cache** is a small amount of fast memory that sits between the CPU and normal main memory. Two kinds of traffic cross it. Between the CPU and the cache, single words move fast. Between the cache and main memory, whole blocks move slowly.

Take a `lw` that asks for one 4-byte word. If the cache holds the block with that word, the cache hands the word over at once. That is a **hit**. If the cache does not hold it, that is a **miss**. The cache then brings the whole block from main memory, keeps it, and hands over the word. The next access to any word of that block can then hit.

The slide's second picture shows three levels of cache between the CPU and main memory. Level 1 (L1) is the fastest, then Level 2 (L2), then Level 3 (L3), with main memory slowest of all. The [second half of the lecture](#l30b-memory-hierarchy) treats caches with several levels. {{fig:l30a-cache-position}} redraws both pictures.

:::diagram l30a-cache-position
Where the cache sits: words move between the CPU and the cache, blocks between the cache and main memory (a); some machines use three levels of cache (b) (slide 7).
:::

:::explain
Panel (a) has three boxes: the CPU, the cache in green, and main memory. Read the two braces above the arrows. The left one says words move between the CPU and the cache. The right one says blocks move between the cache and main memory. The labels under the arrows say which link is fast and which is slow. Panel (b) puts three green caches in a row. Find the link that the drawing labels "less fast".
:::

{slides:L30-8}

A designer of a cache must choose six things, which slide 8 lists. The table gives each one with the question it answers.

| Design parameter | The question it answers | Where these notes treat it |
| :- | :- | :- |
| Mapping function | Where in the cache may a block of memory go? | [Why a mapping function](#l30a-mapping-function), the [direct mapped cache](#l30a-direct-mapped-cache), and the [second half of the lecture](#l30b-memory-hierarchy) |
| Total cache size | How many bytes of data does the cache hold? | This section |
| Block size | How many bytes move on each miss? | [Larger blocks](#l30a-larger-blocks) |
| Number of caches | One cache, or several levels? | The [second half of the lecture](#l30b-memory-hierarchy) |
| Replacement algorithm | When a new block needs room, which old block leaves? | The [second half of the lecture](#l30b-memory-hierarchy) |
| Write policy | When the CPU writes, when does main memory get the new value? | [Write through and write back](#l30a-write-policies) |

For the total size, the slide gives a balance. The cache should be small enough to keep its cost low, because SRAM is costly per bit. It should be large enough to keep the average access time low. A larger cache holds more of the data in use, so fewer accesses miss and go to slow memory.

### Why a Mapping Function {slides:L30-9} {#l30a-mapping-function}

Main memory holds far more blocks than the cache has room for. So the hardware needs a rule that says where in the cache a given block may go. It also needs a fast way to find that block again.

Slide 9 first says what a cache achieves. The slide writes: "Cache memory is an architectural arrangement which makes the main memory appear faster to the processor than it really is." It then gives two reasons why a mapping is needed.

- The cache is smaller than main memory, so blocks must share the places in the cache.
- The processor does not need to know the cache exists. A program simply issues main memory addresses. So the cache hardware must work out, from the address alone, whether the data is in the cache and where.

The rule that does this is the **mapping function**: it says which places in the cache each block of main memory may use. The slide calls it "the correspondence between the main memory blocks and the cache lines".

A word on names before going on. A cache has a fixed number of places, and each place holds one block at a time. These notes call such a place an **entry**, as slides 21 and 25 do when they count "entries". The entries are numbered from 0. Slides 9, 10, 18 and 19 call an entry a "cache line". Slides 13 to 17 and 28 call it a "cache block". All three names mean the same place. These notes keep "block" for the data that moves and "entry" for the place in the cache that holds it.

{slides:L30-10}

Slide 10 lists the three questions every cache must answer, whatever its mapping.

1. How do we know if a data item is in the cache?
2. If it is, how do we find it?
3. If it is not, what do we do?

The slide says the answers depend on the mapping scheme. Its table shows one scheme. The cache has $m$ entries, and memory has $2^s$ blocks, numbered 0 to $2^s - 1$. Entry 0 holds blocks $0, m, 2m, 3m, \dots, 2^s - m$. Entry 1 holds blocks $1, m + 1, 2m + 1, \dots, 2^s - m + 1$. The last entry, $m - 1$, holds blocks $m - 1, 2m - 1, 3m - 1, \dots, 2^s - 1$.

Put numbers in: $m = 8$ entries and $2^5 = 32$ blocks of memory. Entry 1 then holds blocks 1, 9, 17 and 25: each is 8 more than the one before. The last is $2^s - m + 1$, where $32 - 8 = 24$ and $24 + 1 = 25$. Each entry is shared by $32 / 8 = 4$ blocks, but it holds only one of them at a time.

So each entry also needs a label that says which of its blocks is there now. That label is the **tag**: a few high bits of the block's address, stored in the entry beside the block. The slide's drawing shows it. Each entry stores a tag of $t$ bits next to a block of $b$ bits. The first $m$ blocks of memory go one each to the $m$ entries.

Every cache design starts from the same three questions: is the block here, where is it, and what happens if it is not. The mapping function answers the first two.

## The Direct Mapped Cache {slides:L30-11} {#l30a-direct-mapped-cache}

The simplest mapping gives every block exactly one entry it may use. This section builds that cache, traces it on a list of accesses, and then splits real addresses into the fields the hardware reads.

### Block Address Modulo Number of Blocks {#l30a-modulo-mapping}

The **block address** of a byte is the number of the block it lies in. It is the byte address divided by the block size, with the remainder dropped. On slide 11 each block is one word, so the block address is simply the word address.

A **direct mapped cache** gives each block exactly one entry, found from its address. The slide writes the rule as:

$$
\text{entry} = (\text{block address}) \bmod (\text{number of blocks in the cache})
$$

"Number of blocks in the cache" is the number of entries, because each entry holds one block. "Mod" means the remainder after division. For example, $17 \bmod 8 = 1$, because $17 = 2 \times 8 + 1$.

Slide 11 draws a cache of 8 entries, numbered 000 to 111 in binary, below which sits a memory of 32 blocks. Two groups of memory blocks are coloured.

- **The grey blocks** are 00001, 01001, 10001 and 11001, which are 1, 9, 17 and 25. Each goes to entry 001: $1 \bmod 8 = 1$, $9 \bmod 8 = 1$, $17 \bmod 8 = 1$ and $25 \bmod 8 = 1$.
- **The orange blocks** are 00101, 01101, 10101 and 11101, which are 5, 13, 21 and 29. Each goes to entry 101: $5 \bmod 8 = 5$, $13 \bmod 8 = 5$, $21 \bmod 8 = 5$ and $29 \bmod 8 = 5$.

Look at the binary forms. Each grey block ends in 001, its entry number. Each orange block ends in 101. This is a shortcut that always holds when the number of entries is a power of 2. With $2^k$ entries, the remainder mod $2^k$ is just the low $k$ bits of the block address. Here $8 = 2^3$, so the entry is the last 3 bits. No division is needed in hardware.

The high bits are what is left: 00, 01, 10 and 11 for the four grey blocks. They are exactly what tells the four grey blocks apart, so they are the tag of each block. The slide's words "Direct mapped: only one choice" sum it up: a block may sit in one entry and nowhere else. {{fig:l30a-modulo-mapping}} redraws slide 11.

:::diagram l30a-modulo-mapping
A direct mapped cache of 8 blocks and a memory of 32 blocks: blocks 1, 9, 17 and 25 (grey) all map to entry 001, and blocks 5, 13, 21 and 29 (amber) to entry 101 (slide 11).
:::

:::explain
The short row at the top is the cache, with its 8 entries labelled 000 to 111; the long row is memory, with 32 blocks. The drawing shows the slide's orange in amber. Start at memory block 00001 and follow its grey arrow up to entry 001. Then follow the other three grey arrows. All four land in the same entry, so at most one of them can be in the cache at a time. Find the four amber blocks and the entry their arrows reach.
:::

### Tracing an 8-Block Cache {slides:L30-12} {#l30a-dm-trace}

A trace follows the cache through a list of accesses and records whether each one hits. It is the best way to see a direct mapped cache work, and exam questions often ask for one.

One more field is needed first. When the computer starts, the entries hold leftover bits that mean nothing. So each entry has a **valid bit**, V. V = Y (yes, 1) means the entry holds a real block. V = N (no, 0) means it holds nothing useful, so its tag must be ignored. Slide 12 starts with V = N in every entry.

**Given.** A direct mapped cache of 8 entries, indexed 000 to 111, with 1 word per block. Every entry starts with V = N. The word addresses are accessed in this order (slides 13 to 17): 22, 26, 22, 26, 16, 3, 16, 18. Each address fits in 5 bits, since $2^5 = 32$.

**Find.** Hit or miss for each access, the cache contents at the end, and the number of hits.

**Method.** Split each 5-bit word address into two fields. The high 2 bits are the tag. The low 3 bits are the **index**. The index is the entry number, because $8 = 2^3$ entries take the low 3 bits. Then apply one of two rules.

- *Hit:* the indexed entry has V = Y and its tag equals the address tag. The word is read from the cache.
- *Miss:* otherwise. The word is copied from memory into the entry, V becomes Y, and the address tag is stored. Whatever the entry held before is thrown out.

Read the first two rows like this. Access 1 is word 22, which is 10 110 in binary: tag 10, index 110. Entry 110 has V = N, so this is a miss; entry 110 gets V = Y, tag 10 and the word Mem[10110]. Access 2 is word 26, which is 11 010: tag 11, index 010. Entry 010 has V = N, so it misses too, and entry 010 gets tag 11.

{slides:L30-13..17}

| Access | Word address | Binary (tag, index) | Entry before the access | Slide | Result | Why |
| :-: | :-: | :-: | :- | :- | :- | :- |
| 1 | 22 | 10, 110 | 110: V = N | [Slide 13](#slide:L30-13) | miss | invalid; 110 gets tag 10 |
| 2 | 26 | 11, 010 | 010: V = N | [Slide 14](#slide:L30-14) | miss | invalid; 010 gets tag 11 |
| 3 | 22 | 10, 110 | 110: V = Y, tag 10 | [Slide 15](#slide:L30-15) | hit | valid, and 10 equals 10 |
| 4 | 26 | 11, 010 | 010: V = Y, tag 11 | [Slide 15](#slide:L30-15) | hit | valid, and 11 equals 11 |
| 5 | 16 | 10, 000 | 000: V = N | [Slide 16](#slide:L30-16) | miss | invalid; 000 gets tag 10 |
| 6 | 3 | 00, 011 | 011: V = N | [Slide 16](#slide:L30-16) | miss | invalid; 011 gets tag 00 |
| 7 | 16 | 10, 000 | 000: V = Y, tag 10 | [Slide 16](#slide:L30-16) | hit | valid, and 10 equals 10 |
| 8 | 18 | 10, 010 | 010: V = Y, tag 11 | [Slide 17](#slide:L30-17) | miss | valid, but tag 11 is not 10; 010 now gets tag 10 and Mem[10010] |

Access 8 is the first miss on a valid entry. Entry 010 held word 26, whose tag is 11. Word 18 has the same index, 010, but tag 10. So word 26 is thrown out to make room for word 18. This is a **replacement**.

The cache at the end, as on slide 17:

| Index | V | Tag | Data |
| :-: | :-: | :-: | :- |
| 000 | Y | 10 | Mem[10000] |
| 001 | N | | |
| 010 | Y | 10 | Mem[10010] |
| 011 | Y | 00 | Mem[00011] |
| 100 | N | | |
| 101 | N | | |
| 110 | Y | 10 | Mem[10110] |
| 111 | N | | |

Collected over the eight accesses: the misses are at 22, 26, 16, 3 and 18, which makes **5 misses**. The hits are the second 22, the second 26 and the second 16, which makes **3 hits**.

**Check.** Count by a different route. The list names five different words: 22, 26, 16, 3 and 18. Each must miss the first time it is used, because the cache starts empty, so there are at least 5 misses. The other three accesses reuse 22, 26 and 16. Between each first use and its reuse, no other word with the same index was accessed. Word 22 is the only word with index 110, and word 16 the only one with index 000. Word 18 reaches index 010 only after the reuse of 26. So those three reuses hit, giving $8 - 5 = 3$ hits. This check fails if a tag was compared wrongly, for example if access 8 was called a hit.

{{fig:l30a-dm-trace}} shows the whole trace as one grid, with the cache after each access.

:::diagram l30a-dm-trace
The 8-block direct mapped cache after each of the eight references of slides 13 to 17: the tag held by each entry, with the entry used by each reference marked green for a hit and red for a miss.
:::

:::explain
Each column is the cache just after one access; the word address is at the top of the column. Each row is one entry, and an empty cell means V = N. In these figures green marks a hit, red a miss or a replacement, and blue the field or entry being read. In each column, one cell is coloured: the entry that access used. Follow the row for index 010 from left to right. Tag 11 arrives at access 2, hits at access 4, and is replaced by tag 10 at access 8. Find the column where entry 011 is first filled.
:::

:::widget cache-trace preset=l30-13
Step through the eight accesses. Before each step, name the index and say hit or miss, then watch entry 010 at the last step.
:::

:::pitfall A matching index is not a hit
- **Calling access 8 a hit because entry 010 is valid.** Words 26 and 18 both end in 010, so they share an entry, and V = Y makes it look ready. But the stored tag is 11 and word 18's tag is 10. A hit needs both a valid entry and equal tags; here it is a miss and a replacement.
- **Comparing the whole address with the tag.** The entry stores only the 2 high bits. The low 3 bits are already known, because they chose the entry.
:::

{slides:L30-13}

:::question Two words that share an entry, then larger blocks {#l30a-q-pingpong-trace}
The word addresses 4, 12, 4, 5, 6, 5, 12, 6 are accessed in this order. The cache starts empty and is direct mapped.

- **(a)** The cache has 8 entries of 1 word each. Give hit or miss for each access and count the hits.
- **(b)** The cache keeps the same capacity, 8 words, as 4 entries of 2 words each. Give hit or miss for each access and count the hits.
:::

:::solution
**Given.** Word addresses in order: 4, 12, 4, 5, 6, 5, 12, 6. The cache starts empty. (a) 8 entries, 1 word per block. (b) 4 entries, 2 words per block.

**Find.** Hit or miss for each access, and the number of hits, for (a) and for (b).

**Method.** Block address = word address divided by words per block, remainder dropped. Index = block address mod number of entries; tag = block address divided by number of entries, remainder dropped. Hit only if the entry is valid and holds that tag; on a miss, the block replaces whatever the entry held.

**(a) 8 entries of 1 word.** The block address is the word address. Index = word mod 8, tag = word div 8.

Read the first two rows like this. Access 1 is word 4: index $4 \bmod 8 = 4$, tag 0. Entry 4 is empty, so it misses and gets tag 0. Access 2 is word 12: index $12 \bmod 8 = 4$, tag $12 \text{ div } 8 = 1$. Entry 4 holds tag 0, so it misses, and word 12 replaces word 4.

| Access | Word | Index | Tag | Entry before | Result | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | 4 | 4 | 0 | 4: empty | miss | $4 \bmod 8 = 4$; empty |
| 2 | 12 | 4 | 1 | 4: tag 0 | miss, replaces word 4 | $12 \bmod 8 = 4$; tag 0 is not 1 |
| 3 | 4 | 4 | 0 | 4: tag 1 | miss, replaces word 12 | $4 \bmod 8 = 4$; tag 1 is not 0 |
| 4 | 5 | 5 | 0 | 5: empty | miss | $5 \bmod 8 = 5$; empty |
| 5 | 6 | 6 | 0 | 6: empty | miss | $6 \bmod 8 = 6$; empty |
| 6 | 5 | 5 | 0 | 5: tag 0 | hit | valid, and 0 equals 0 |
| 7 | 12 | 4 | 1 | 4: tag 0 | miss, replaces word 4 | $12 \bmod 8 = 4$; tag 0 is not 1 |
| 8 | 6 | 6 | 0 | 6: tag 0 | hit | valid, and 0 equals 0 |

Collected: M, M, M, M, M, H, M, H, so **2 hits** and 6 misses.

**(b) 4 entries of 2 words.** Block address = word div 2. Index = block mod 4, tag = block div 4.

Read the first two rows like this. Access 1 is word 4: block $4 \text{ div } 2 = 2$, index $2 \bmod 4 = 2$, tag 0. Entry 2 is empty, so it misses, and the block of words 4 and 5 comes in. Access 2 is word 12: block 6, index $6 \bmod 4 = 2$, tag $6 \text{ div } 4 = 1$. Entry 2 holds tag 0, so it misses and block 6 replaces block 2.

| Access | Word | Block | Index | Tag | Entry before | Result | Why |
| :-: | :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | 4 | 2 | 2 | 0 | 2: empty | miss, words 4 and 5 arrive | $4 \text{ div } 2 = 2$; empty |
| 2 | 12 | 6 | 2 | 1 | 2: tag 0 | miss, replaces block 2 | $12 \text{ div } 2 = 6$, $6 \bmod 4 = 2$; tag 0 is not 1 |
| 3 | 4 | 2 | 2 | 0 | 2: tag 1 | miss, words 4 and 5 arrive again | tag 1 is not 0 |
| 4 | 5 | 2 | 2 | 0 | 2: tag 0 | hit, word 5 came with word 4 | $5 \text{ div } 2 = 2$; valid, and 0 equals 0 |
| 5 | 6 | 3 | 3 | 0 | 3: empty | miss, words 6 and 7 arrive | $6 \text{ div } 2 = 3$; empty |
| 6 | 5 | 2 | 2 | 0 | 2: tag 0 | hit | valid, and 0 equals 0 |
| 7 | 12 | 6 | 2 | 1 | 2: tag 0 | miss, replaces block 2 | tag 0 is not 1 |
| 8 | 6 | 3 | 3 | 0 | 3: tag 0 | hit | valid, and 0 equals 0 |

Collected: M, M, M, H, M, H, M, H, so **3 hits** and 5 misses.

**Check.** (a): words 4 and 12 alternate in entry 4 at accesses 1, 2, 3 and 7, so each of those four misses; words 5 and 6 miss once each at first use and hit on reuse. That is $4 + 2 = 6$ misses and $8 - 6 = 2$ hits. (b): the one new hit is access 4, word 5, which arrived with word 4 at access 3; the other two hits match (a). So $2 + 1 = 3$ hits. This fails if word 5 had been put in a different block from word 4.

**Answer.** (a) **2 hits**: words 4 and 12 keep throwing each other out of entry 4. (b) **3 hits**: the 2-word block brings word 5 in with word 4, so spatial locality gives one more hit, while words 4 and 12 still fight over one entry.
:::

### Splitting the Address: Tag, Line, Word {slides:L30-18} {#l30a-address-split}

The trace used 5-bit word addresses and blocks of one word. Real addresses are longer, they usually count bytes, and blocks hold several bytes. So the split must be stated in general.

Start from the trace. There, the 2 high bits of each word address were the tag and the 3 low bits the index. With one word per block, no bits were left over. Slide 18 adds a third field, at the low end, for a block that holds several words. An address of $s + w$ bits then splits like this.

- **The low $w$ bits** pick one word (or one byte) inside the block. The slide calls them the word field. These notes call this field the **offset**. A block of $2^w$ words needs $w$ offset bits.
- **The high $s$ bits** name one memory block: they are the block address. With $s$ bits there are $2^s$ blocks.
- **The $s$ bits split again.** The low $r$ of them are the line field, the index of the trace: they pick one of the $2^r$ entries. The top $s - r$ bits are the tag.

The slide's drawing shows the lookup. The line field selects one entry. The $s - r$ tag bits of the address are compared with the tag stored there. A match (1) means a hit, and the word field picks the word. No match (0) means a miss, and the block is fetched from main memory. The slide numbers the memory blocks $B_0, B_1, \dots$ and the words W0, W1, and so on. Its block number $j$, called $B_j$, holds the four words $W(4j)$ to $W(4j + 3)$, so there $w = 2$. {{fig:l30a-address-split}} shows the three fields.

:::diagram l30a-address-split
A direct mapped address in three fields: the tag (s minus r bits), the line field or index (r bits) and the word field or offset (w bits) (slide 18).
:::

:::explain
The bar is one address, with its most significant bit on the left. The grey field is the tag, the blue field the line field (index) and the amber field the offset. Read the two braces above: the lower one groups tag and line as the $s$ bits of the block address, the upper one spans all $s + w$ bits. The notes under each field say what the hardware does with it. Find the field that selects the entry.
:::

{slides:L30-19}

Exercise 1 on slide 19 uses this split with byte addresses.

**Given.** Byte addressable main memory of $2^{16}$ bytes. Block size 8 bytes. A direct mapped cache of 32 entries (the slide says 32 lines). Three byte addresses: 0001 0001 0001 1011, 1100 0011 0011 0100 and 1110 0011 0011 0101.

**Find.** The address format, and the entry each of the three bytes goes to.

**Method.** Offset bits $= \log_2(\text{block size})$, index bits $= \log_2(\text{entries})$, tag bits = address bits minus the other two. Then cut each address into tag, index and offset from the left.

1. **Address width.** Memory has $2^{16}$ bytes and each byte has its own address, so an address needs **16** bits.
2. **Offset.** A block has 8 bytes and $2^3 = 8$, so the offset needs **3** bits.
3. **Index.** The cache has 32 entries and $2^5 = 32$, so the index needs **5** bits.
4. **Tag.** The rest of the 16 bits: $16 - 5 - 3 = \mathbf{8}$ bits.
5. **First address,** 0001 0001 0001 1011. Tag: the first 8 bits, 0001 0001 = 0x11. Index: the next 5 bits, 00011 = **3**. Offset: the last 3 bits, 011 = 3.
6. **Second address,** 1100 0011 0011 0100. Tag: 1100 0011 = 0xC3. Index: 00110 = **6**. Offset: 100 = 4.
7. **Third address,** 1110 0011 0011 0101. Tag: 1110 0011 = 0xE3. Index: 00110 = **6**. Offset: 101 = 5.

Collected: the format is tag 8 bits, index 5 bits, offset 3 bits. The three bytes go to entries 3, 6 and 6.

**Check.** Use decimal division, a route that does not cut bits. First turn each address into decimal. In hexadecimal the digit weights are 4096, 256, 16 and 1, and the digits B, C and E stand for 11, 12 and 14. Then the block address is the value divided by 8. The entry is the block address mod 32, and the tag is the block address divided by 32.

| Address | Digits times weights | Value = sum | Block = value div 8 | Offset (remainder) | Entry = block mod 32 | Tag = block div 32 |
| :- | :- | :- | :- | :-: | :- | :- |
| 0x111B | $1 \times 4096 = 4096$; $1 \times 256 = 256$; $1 \times 16 = 16$; $11 \times 1 = 11$ | $4096 + 256 + 16 + 11 = 4379$ | $4379 \text{ div } 8 = 547$ | 3 | $547 \bmod 32 = 3$ | $547 \text{ div } 32 = 17$, which is 0x11 |
| 0xC334 | $12 \times 4096 = 49\,152$; $3 \times 256 = 768$; $3 \times 16 = 48$; $4 \times 1 = 4$ | $49\,152 + 768 + 48 + 4 = 49\,972$ | $49\,972 \text{ div } 8 = 6246$ | 4 | $6246 \bmod 32 = 6$ | $6246 \text{ div } 32 = 195$, which is 0xC3 |
| 0xE335 | $14 \times 4096 = 57\,344$; $3 \times 256 = 768$; $3 \times 16 = 48$; $5 \times 1 = 5$ | $57\,344 + 768 + 48 + 5 = 58\,165$ | $58\,165 \text{ div } 8 = 7270$ | 5 | $7270 \bmod 32 = 6$ | $7270 \text{ div } 32 = 227$, which is 0xE3 |

All three rows agree with the bit cuts. This check fails if a field width was wrong, for example 4 offset bits.

**Answer.** Each 16-bit address splits into a tag of **8** bits, an index of **5** bits and an offset of **3** bits. The three bytes go to entries **3, 6 and 6**. The slide gives no answer, but notice the last two: they share entry 6 with different tags, 0xC3 and 0xE3. So in a direct mapped cache they cannot both be in the cache at the same time.

:::widget cache-address preset=l30-19
Type the second and third addresses into the address box and watch which entry each lands in and which tag it carries.
:::

### MIPS-Style Address Subdivision {slides:L30-20} {#l30a-mips-subdivision}

Slide 20 draws the hardware of a real direct mapped cache, in the style of the MIPS (Microprocessor without Interlocked Pipeline Stages) processors. Here the address is a 32-bit byte address, and the cache has 1024 entries of one word (4 bytes) each.

The address splits into three fields, and each width comes from a count.

- **Byte offset, bits 1 to 0.** A word has $4 = 2^2$ bytes, so 2 bits pick the byte inside it. The **byte offset** is the field that picks a byte inside a word. This cache always returns a whole word, so these 2 bits are ignored when looking up the cache.
- **Index, bits 11 to 2.** The cache has $1024 = 2^{10}$ entries, so the index has **10** bits.
- **Tag, bits 31 to 12.** What is left: $32 - 10 - 2 = \mathbf{20}$ bits.

Each entry holds a valid bit, a 20-bit tag and 32 bits of data. A lookup runs in four steps.

1. The 10 index bits select one entry.
2. Its valid bit, stored tag and data are read out together.
3. A comparator, the circle marked "=", checks whether the stored tag equals the 20 tag bits of the address. It outputs 1 when they are equal.
4. An AND gate combines the comparator's output with the valid bit. Hit is 1 only when the entry is valid and the tags are equal. The 32 data bits go out to the CPU.

Here is one address run through it. Take the byte address 0x0000 1234, which is 0000 0000 0000 0000 0001 0010 0011 0100 in binary. Bits 1 to 0 are 00, the byte offset. Bits 11 to 2 are 00 1000 1101, which is index 141. Bits 31 to 12 are 0x00001, which is tag 1. As a quick test, 0x1234 is 4660 in decimal, the word address is $4660 / 4 = 1165$, and $1165 \bmod 1024 = 141$.

The slide asks: what kind of locality are we taking advantage of? The answer is **temporal locality only**. Each block is a single word. So a miss brings in only the word that was asked for, and its neighbours are not brought in with it. A word is found in the cache only if it was used before and is still there.

{slides:L30-21}

Slide 21 shows a real machine of this design: the cache of the DECStation 3100, which uses the MIPS R2000 processor. It has 16K one-word entries. Here K means 1024, so $16\text{K} = 16 \times 1024 = 16\,384 = 2^{14}$ entries. The index is therefore 14 bits, bits 15 to 2. The tag is $32 - 14 - 2 = 16$ bits, bits 31 to 16. The byte offset is still bits 1 to 0, and still ignored.

| | Slide 20 cache | DECStation 3100 (slide 21) |
| :- | :-: | :-: |
| Entries | $1024 = 2^{10}$ | $16\,384 = 2^{14}$ |
| Index bits (positions) | 10 (11 to 2) | 14 (15 to 2) |
| Tag bits (positions) | 20 (31 to 12) | 16 (31 to 16) |
| Data capacity | $1024 \times 4 = 4096$ bytes = 4 KB | $16\,384 \times 4 = 65\,536$ bytes = 64 KB |
| Bits in one entry: data + tag + valid | $32 + 20 + 1 = 53$ | $32 + 16 + 1 = 49$ |

The larger cache has a shorter tag. Its index takes 4 more address bits, so the tag keeps $20 - 4 = 16$. {{fig:l30a-mips-subdivision}} redraws slide 20.

:::diagram l30a-mips-subdivision
A direct mapped cache with 1024 one-word blocks: the index selects one entry, a comparator checks its tag, and Hit needs the valid bit as well (slide 20).
:::

:::explain
The bar at the top is the address, with the bit positions above it. Follow the blue index wire, which carries 10 bits, from the index field down to the blue entry it selects. From that entry, three wires drop. The valid bit goes to the AND gate, the 20-bit stored tag goes to the circle marked "=", and the 32 data bits go out on the right. The address's own 20 tag bits come round the left side to the same circle. The green wire from the AND gate is Hit. Slide 21 has the same drawing with 16 tag bits, 14 index bits and 16K entries. Find the field the drawing leaves unconnected.
:::

:::widget cache-address preset=l30-20
Enter any 32-bit address and watch which bits form the index and which form the tag.
:::

[Load the DECStation 3100 cache](#try:cache-address?preset=l30-21) to compare the field widths.

{slides:L30-20}

:::question From field widths back to the cache size {#l30a-q-fields-to-size}
A direct mapped cache for 32-bit byte addresses uses a tag of 18 bits, an index of 10 bits and an offset of 4 bits. Each entry also has one valid bit.

- **(a)** Find the block size, the number of entries and the data capacity.
- **(b)** Find the total number of bits the cache stores.
:::

:::solution
**Given.** 32-bit byte addresses. Tag 18 bits, index 10 bits, offset 4 bits. One valid bit per entry.

**Find.** (a) Block size, entries and data capacity. (b) Total bits.

**Method.** Run the address split backwards: $w$ offset bits mean $2^w$ bytes per block, and $r$ index bits mean $2^r$ entries.

**(a) Sizes from the fields.**

1. **Block size.** 4 offset bits pick one of $2^4 = \mathbf{16}$ bytes, so a block is 16 bytes, which is 4 words.
2. **Entries.** 10 index bits pick one of $2^{10} = \mathbf{1024}$ entries.
3. **Data capacity.** $1024 \times 16 = 16\,384$ bytes $= 16\,384 / 1024 = \mathbf{16}$ KB.

**(b) Total bits.**

1. **Data bits per entry.** $16$ bytes $\times 8 = 128$ bits.
2. **Bits per entry.** Data, tag and valid bit: $128 + 18 + 1 = 147$ bits.
3. **Total.** $1024 \times 147 = \mathbf{150\,528}$ bits.

**Check.** The three fields must fill the address: $18 + 10 + 4 = 32$ bits. And the tag must be what the other two leave: $32 - 10 - 4 = 18$. This fails if the block size had been read as 4 words giving 2 offset bits.

**Answer.** (a) Blocks of **16 bytes**, **1024 entries**, **16 KB** of data. (b) The cache stores **150 528 bits** in all, data, tags and valid bits together.
:::

A direct mapped address splits into tag, index and offset. The index picks the one entry the block may use, one comparator checks the tag, and the valid bit must be set for a hit.

## Hits, Misses and Write Policies {slides:L30-22} {#l30a-hits-misses}

Every access either finds its data in the cache or does not, and each outcome has a cost. This section names those costs, then says what the cache does on a read miss and on a write.

### Hit and Miss Terms {#l30a-hit-miss-terms}

Slide 22 gives the terms for any two neighbouring levels of the hierarchy, not only cache and main memory. It looks at two levels at a time because every block copy happens between two neighbouring levels. The **upper level** is the one closer to the CPU, and the **lower level** is the one further away. For the cache, the upper level is the cache and the lower level is main memory.

The table gives each term with the slide's meaning and an instance from the [8-block trace](#l30a-dm-trace), which made 8 accesses with 3 hits.

| Term | Meaning (slide 22) | Instance |
| :- | :- | :- |
| block | the smallest unit of data that moves between two levels | one word in the trace |
| hit | the data asked for is in the upper level | the second access to word 22 |
| miss | the data asked for is not in the upper level | the first access to word 22 |
| **hit rate** | the fraction of memory accesses that are hits | $3 / 8 = 0.375$, so 37.5% |
| **miss rate** | the fraction of memory accesses that are not hits: miss rate = 1 minus hit rate | $1 - 0.375 = 0.625$, so 62.5%, which is $5 / 8$ |
| **hit time** | the time to find out that the access is a hit, plus the time to read the data from the upper level and deliver it to the CPU | as an illustration, 1 clock cycle |
| **miss penalty** | the time to find out that the access is a miss, plus the time to replace the block in the upper level with the block from the lower level, plus the time to deliver it to the CPU | 40 clock cycles in the [worked example](#l30a-performance-example) |

A miss penalty can be counted in clock cycles or in nanoseconds. These notes always say which. To convert, multiply by the clock cycle time. For example, with a 1 ns clock cycle (an illustration), a miss penalty of 40 cycles is $40 \times 1 = 40$ ns.

### Handling a Read Miss {slides:L30-23} {#l30a-read-miss}

A read hit is easy: the slide says no action is needed beyond reading the cache. On a read miss, the instruction that asked for the data cannot finish until the data arrives. Slide 23 lists what happens for the instruction cache, the cache that holds instructions, and then for the data cache.

Start with a small case. Suppose the instruction at address 0x0040 0010 misses in the instruction cache. During the fetch, the program counter (PC) was already incremented by 4, so it now holds 0x0040 0014. The address that must go to memory is the original one: $\text{0x0040 0014} - 4 = \text{0x0040 0010}$.

:::steps An instruction cache read miss {#l30a-read-miss-steps}
1. **Send the original PC to memory.** Send the current PC minus 4, because the PC was already incremented in the first step of the instruction cycle.
2. **Read and wait.** Tell main memory to read, and wait for it to finish. The processor stops completely while it waits: the slide calls this **stall on read**.
3. **Write the cache entry.** When the read completes, put the block in the entry its index selects, store the tag from the address, and set the valid bit.
4. **Restart the instruction.** Begin the instruction again at its first step, so it is fetched again. This time the fetch hits.
:::

A data cache read miss is handled in a similar way. The slide adds one way to cut the cost. To reduce the data miss penalty, the processor can be allowed to keep executing instructions while it waits for the read. It stops only when an instruction needs the word that is still on its way. The slide calls this **stall on use**.

For example, take this code, where the `lw` misses in the data cache:

```text
lw  $t0, 0($s0)
add $t1, $t2, $t3
sub $t4, $t0, $t1
```

The `add` does not use `$t0`, so with stall on use it can run during the wait. The `sub` reads `$t0`, so the processor stalls there until the word arrives. With stall on read, the processor would have stalled at the `lw` itself, and the `add` would also have waited.

:::question How much stall on use saves {#l30a-q-stall-on-use}
A `lw` misses in the data cache, and the miss penalty is 40 clock cycles. The three instructions after the `lw` do not use the loaded register; the fourth one does. Without misses, each instruction takes 1 cycle. Assume that, under stall on use, independent instructions can run while the miss is served.

- **(a)** How many stall cycles does the miss cause under stall on read?
- **(b)** How many under stall on use?
:::

:::solution
**Given.** Miss penalty 40 clock cycles. Five instructions: the `lw` that misses, three instructions that do not use its register, then one that does. 1 cycle per instruction without misses.

**Find.** (a) Stall cycles with stall on read. (b) Stall cycles with stall on use.

**Method.** A stall cycle is a cycle in which no instruction makes progress. Stall cycles = penalty minus the cycles of useful work done while the miss is served.

**(a) Stall on read.** The processor stops at the `lw` and does nothing until the word arrives. No useful work overlaps the penalty, so the stall is $40 - 0 = \mathbf{40}$ cycles.

**(b) Stall on use.** The three independent instructions run during the wait, at 1 cycle each: $3 \times 1 = 3$ cycles of useful work. The fourth instruction must wait for the rest: $40 - 3 = \mathbf{37}$ cycles.

**Check.** Count the cycle in which the last instruction runs. Let the `lw` start in cycle 1, so its word is ready after cycle $1 + 40 = 41$.

- Stall on read: the three independent instructions run in cycles 42, 43 and 44, and the user runs in cycle 45. The five instructions take 45 cycles, which is $5 + 40$.
- Stall on use: the independent instructions run in cycles 2, 3 and 4, and the user runs in cycle 42. The five instructions take 42 cycles, which is $5 + 37$.

The difference, $45 - 42 = 3$ cycles, is the work that stall on use overlapped. This fails if the overlapped work was counted twice or not at all.

**Answer.** (a) **40** stall cycles with stall on read. (b) **37** with stall on use, because the 3 independent instructions fill 3 cycles of the wait. Stall on use helps only as far as there is independent work before the first use.
:::

### Write Through and Write Back {slides:L30-24} {#l30a-write-policies}

A store changes a word. If only the cache's copy changes, main memory still holds the old value, and the two copies disagree. The slide calls this an inconsistency. A **write policy** is the rule that decides when main memory gets the new value. Slide 24 gives two.

**Write through** keeps main memory up to date by sending every write to it as well.

- On a write hit, the word is written into the cache and into main memory, on every write.
- On a write miss, the word is written into the cache and into main memory. With one-word blocks, nothing needs to be read from memory first. The block is that single word, and the store overwrites all of it.

Without help, write through is slow, because every store waits for a memory write. As an illustration, suppose a memory write takes 100 cycles and 10% of instructions are stores. Then each instruction waits $0.10 \times 100 = 10$ cycles on average for stores alone.

The fix is a **write buffer**: a small queue between the cache and main memory where words wait to be written. The processor puts the word into the buffer and carries on at once. Memory takes words out of the buffer one at a time. When a word finishes writing into main memory, its slot in the buffer is freed for a later write. The processor has to stop only when the buffer is full. The DECStation 3100 of slide 21 has a write buffer of 4 words.

**Write back** writes only into the cache. A changed block goes to main memory only when it is replaced in the cache. The slide calls write back more efficient than write through but more complex to implement. It is more efficient because many writes to one block cost one memory write. It is more complex because main memory is out of date for a while. The cache must write a block back before it reuses the block's entry. One common way to save even more (an addition: the slides do not describe it) is a **dirty bit** in each entry. A write sets it, and at replacement only a block whose dirty bit is set is written back.

Here is the difference on numbers, with one-word blocks. A program writes the same word 10 times, and then its block is replaced. Write through sends a word to memory on each write, so 10 words. Write back sends the block once, at the replacement, so 1 word.

| | Write through | Write back |
| :- | :- | :- |
| Write hit | write cache and memory | write cache only |
| When memory gets the new value | at every write | when the block is replaced |
| Memory writes for 10 writes to one word | 10 | 1 |
| Cost | slow without a write buffer | more complex hardware |

{{fig:l30a-write-policies}} shows where the data goes under each policy.

:::diagram l30a-write-policies
Write through sends every write to memory through a 4-word write buffer (left); write back keeps writes in the cache and sends a block to memory only when it is replaced (right) (slide 24).
:::

:::explain
The left panel is write through. Follow a write from the CPU: one arrow goes into the green cache, and another goes into the blue write buffer of 4 slots. From the buffer, words reach main memory one at a time. The right panel is write back. The write goes only into the cache; the dashed red arrow to memory is used only when the block is replaced. Find the part of the left panel that lets the CPU carry on without waiting for memory.
:::

:::question Memory writes under each policy, with a block that is only read {#l30a-q-write-traffic}
A direct mapped cache has one-word blocks. Words X and Y sit in different entries, and both are in the cache at the start, so every access below hits. The program writes X 10 times, then reads Y 3 times. Then both X and Y are replaced.

- **(a)** How many words are written to main memory under write through?
- **(b)** How many under write back as slide 24 states it?
- **(c)** How many under write back with a dirty bit?
:::

:::solution
**Given.** One-word blocks. X and Y are in the cache at the start. 10 writes to X, then 3 reads of Y, then both blocks are replaced.

**Find.** Words written to main memory under (a) write through, (b) write back as slide 24 states it, (c) write back with a dirty bit.

**Method.** Count the memory writes each policy makes: on each write, at each replacement, or never.

**(a) Write through.**

1. Each write to X also writes main memory: $10 \times 1 = 10$ words.
2. A read never writes memory, so the reads of Y add 0.
3. At replacement, memory already holds the current X and Y, so nothing more is written.
4. Total: $10 + 0 + 0 = \mathbf{10}$ words.

**(b) Write back, as stated on slide 24.**

1. The writes to X go to the cache only: 0 words.
2. The reads of Y write nothing: 0 words.
3. The slide writes a block back when it is replaced, with no test of whether it changed. So both X and Y are written back: 2 words.
4. Total: $0 + 0 + 2 = \mathbf{2}$ words.

**(c) Write back with a dirty bit.**

1. The writes to X set X's dirty bit. Y is only read, so its dirty bit stays 0.
2. At replacement, only X is written back: 1 word.
3. Total: **1** word.

**Check.** Count by blocks. Only X ever changes, so memory needs at least 1 write to end up correct; (c) reaches that least value. Write through pays once per write, $10$, and write back as the slide states it pays once per replaced block, $2$. This fails if the reads of Y had been counted as writes.

**Answer.** (a) **10 words** under write through. (b) **2 words** under write back as slide 24 states it. (c) **1 word** with a dirty bit, because Y was never changed and need not be written back.
:::

:::question When a write buffer stops helping {#l30a-q-write-buffer}
A write through cache has a write buffer of 4 words. Writing one word into main memory takes 20 clock cycles, and memory writes one word at a time, in order. A word keeps its slot in the buffer until its memory write finishes.

- **(a)** Stores arrive every 10 cycles, starting at cycle 0. Does the processor ever stall on the buffer? If so, at which store, and for how long?
- **(b)** Stores arrive every 25 cycles instead. Does the processor ever stall?
:::

:::solution
**Given.** Buffer of 4 words. 20 cycles per memory write, one at a time. A slot is freed when its write finishes. (a) A store every 10 cycles from cycle 0. (b) A store every 25 cycles.

**Find.** (a) and (b): whether a store finds the buffer full, which store, and how long it waits.

**Method.** Track the buffer: at each event, add the arriving store, remove a word whose write has just finished, and start the next write. A store that finds 4 words in the buffer must wait for a slot.

**(a) A store every 10 cycles.**

Read the first two rows like this. At cycle 0, store 1 enters the empty buffer and memory starts writing it; it will finish at cycle 20. At cycle 10, store 2 enters, so the buffer holds 2 words while store 1 is still being written.

| Cycle | Event | Words in buffer after it | Why |
| :-: | :- | :-: | :- |
| 0 | store 1 arrives; its write starts | 1 | empty buffer; write of store 1 ends at $0 + 20 = 20$ |
| 10 | store 2 arrives | 2 | store 2 enters: $1 + 1 = 2$ |
| 20 | write 1 ends; store 3 arrives; write of store 2 starts | 2 | 1 word leaves and 1 enters: still 2; write 2 ends at $20 + 20 = 40$ |
| 30 | store 4 arrives | 3 | store 4 enters: $2 + 1 = 3$ |
| 40 | write 2 ends; store 5 arrives; write of store 3 starts | 3 | 1 word leaves and 1 enters: still 3; write 3 ends at $40 + 20 = 60$ |
| 50 | store 6 arrives | 4 | store 6 enters: $3 + 1 = 4$, so the buffer is full |
| 60 | write 3 ends; store 7 arrives; write of store 4 starts | 4 | 1 word leaves and 1 enters: still 4; write 4 ends at $60 + 20 = 80$ |
| 70 | store 8 arrives | 4 | full: store 8 must wait |
| 80 | write 4 ends; store 8 enters; write of store 5 starts | 4 | 1 word leaves and store 8 enters: still 4; store 8 waited $80 - 70 = 10$ cycles |

So the first stall is at **store 8**, and it lasts **10 cycles**. The buffer is still full afterwards. The processor resumes at cycle 80, its next store comes 10 cycles later at cycle 90, and the next slot frees at cycle 100. So each later store also waits $100 - 90 = 10$ cycles.

**(b) A store every 25 cycles.** Store 1 enters at cycle 0, and its write ends at cycle 20. Store 2 arrives at cycle 25, after that write has ended, so it finds the buffer empty. The same happens to every store: each write ends 20 cycles after it starts, and the next store comes 25 cycles after the last. The buffer never holds more than 1 word, so the processor **never stalls**.

**Check.** (a) by totals, without the table. By cycle 70, 8 stores have arrived. Writes have ended at cycles 20, 40 and 60, so 3 words have left. That leaves $8 - 3 = 5$ words that want to be in a 4-word buffer, so store 8 cannot enter at cycle 70. This fails if a slot were freed when its write starts instead of when it ends. Then 4 words would have left by cycle 70, and store 8 would fit.

**Answer.** (a) **Yes.** Store 8, at cycle 70, waits **10 cycles**, and every later store waits 10 cycles too. Stores arrive twice as fast as memory can write them, so the buffer only delays the problem. (b) **No stall**: each write ends before the next store arrives.
:::

Misses cost the miss penalty, and writes cost memory traffic. A write buffer hides the cost of write through until stores come faster than memory can take them; write back avoids most of the traffic.

## Larger Blocks {slides:L30-25} {#l30a-larger-blocks}

The caches so far hold one word per block, so they never bring in a neighbour. This section makes blocks larger to use spatial locality, then looks at what larger blocks cost.

### Multiword Blocks {#l30a-multiword-blocks}

With one-word blocks, a miss on `a[0]` brings in `a[0]` alone. The next access, to `a[1]`, misses again, even though it sits right next to `a[0]`. Spatial locality is wasted.

The fix is a block of several words. One miss then brings the neighbours too, and the next few accesses hit. Slide 25 shows a cache of 4K entries, each holding a block of 4 words, which is 16 bytes. The 32-bit byte address now has four fields.

- **Byte offset, bits 1 to 0**: the byte in the word, ignored as before.
- **Block offset, bits 3 to 2**: which of the 4 words of the block, since $2^2 = 4$. The **block offset** is the field that picks a word inside a block.
- **Index, bits 15 to 4**: $4\text{K} = 4 \times 1024 = 4096 = 2^{12}$ entries need **12** bits.
- **Tag, bits 31 to 16**: $32 - 12 - 2 - 2 = \mathbf{16}$ bits.

Each entry holds a valid bit, a 16-bit tag and 4 words of 32 bits, which is 128 data bits. The tag check works as before: a comparator and an AND gate give Hit. The new part is a **multiplexor** (Mux): a switch that passes one of several inputs to its output, chosen by its select bits. Here the 2 block offset bits select one of the 4 words. The data capacity is $4096 \times 16 = 65\,536$ bytes $= 64$ KB, the same as the DECStation 3100. Each entry has $128 + 16 + 1 = 145$ bits.

Run the address 0x0000 1234 through this cache: 0000 0000 0000 0000 0001 0010 0011 0100. Bits 1 to 0 are 00. Bits 3 to 2 are 01, so it is word 1 of its block. Bits 15 to 4 are 0001 0010 0011 = 0x123, which is index 291. Bits 31 to 16 are all 0, so the tag is 0. As a quick test, $4660 \text{ div } 16 = 291$ with remainder 4, and byte 4 of a block is in word 1. {{fig:l30a-multiword-cache}} redraws slide 25.

:::diagram l30a-multiword-cache
A direct mapped cache with 4K entries of 4 words: the index selects an entry, the tag check gives Hit, and a multiplexor uses the block offset to pick one word (slide 25).
:::

:::explain
The address bar now has four fields: tag, index in blue, block offset in amber and byte offset. Follow the blue index wire to the selected blue entry. Its valid bit and 16-bit tag go to the AND gate and the "=" circle, as in the one-word cache, and the green wire gives Hit. The four 32-bit words of the entry all drop into the multiplexor. Follow the amber wire from the block offset round the right side to the multiplexor: it chooses which word goes out. Find the width of the data that leaves the multiplexor.
:::

:::widget cache-address preset=l30-25
Change the block size from 16 to 32 or 64 bytes, keeping 4K entries, and watch which field gains bits and which field loses them.
:::

{slides:L30-26}

Multiword blocks change what a miss must do. Slide 26 gives the rules.

- **Word read miss.** Read the entire block from main memory, not just the word asked for.
- **Word write miss.** The cache cannot simply write the word and the new tag. The slide asks why. The reason is that one tag and one valid bit cover all 4 words of the entry. Suppose only the new word and the new tag were written. The other 3 words would still be left over from the old block, but now labelled with the new tag. A later read of one of them would hit and return the wrong data.

Here is that failure with real addresses, in the slide 25 cache. Entry 1 holds the block of bytes 0x0000 0010 to 0x0000 001F, with tag 0. A store to 0x0001 0010 has index 1 and tag 1, so it misses. Suppose the cache wrote just that word and set the tag to 1. A later load from 0x0001 0014 has index 1, tag 1 and block offset 01. It would hit and return the old word from 0x0000 0014, which is wrong.

So in a write through cache with multiword blocks, the slide gives these rules.

- **Write hit** (the address tag equals the entry's tag): carry on as for one-word blocks. Replace the word, and write the block to both the cache and memory.
- **Write miss** (the tags are not equal): fetch the block from memory and replace the word that caused the miss. Then write the block to both the cache and memory.

So, unlike one-word blocks, a write miss with a multiword block causes a memory read.

:::question Misses on an array with two block sizes {#l30a-q-loop-locality}
A loop runs `sum += a[i]` for `i` from 0 to 99. Each `a[i]` is a 4-byte integer, and `a[0]` starts at the first byte of a block. The cache starts empty and is large enough that no block of `a` is replaced during the loop.

- **(a)** How many misses does the loop cause on `a` with one-word blocks? What is the hit rate on `a`?
- **(b)** The same with 4-word blocks.
- **(c)** Which kind of locality does each case use, and what does the loop show of the other kind?
:::

:::solution
**Given.** 100 accesses, `a[0]` to `a[99]`, each 4 bytes, at consecutive addresses. `a[0]` is at the start of a block. No replacements. (a) One-word blocks. (b) 4-word blocks.

**Find.** (a) and (b): misses and hit rate on `a`. (c) The locality used.

**Method.** An access misses only when its block is not yet in the cache. With no replacements, each block misses once, at its first word. Hit rate = hits / accesses.

**(a) One-word blocks.**

1. **Blocks.** Each element is one word, so it is a block of its own: 100 blocks.
2. **Misses.** Each block is touched once, at its only word, so each access misses: **100** misses.
3. **Hit rate.** $(100 - 100) / 100 = \mathbf{0\%}$.

**(b) 4-word blocks.**

1. **Blocks.** Each block holds 4 elements: $100 / 4 = 25$ blocks.
2. **Misses.** Each block misses once, at its first element: `a[0]`, `a[4]`, `a[8]`, up to `a[96]`. That gives **25** misses.
3. **Hits.** $100 - 25 = 75$ hits.
4. **Hit rate.** $75 / 100 = \mathbf{75\%}$.

**(c) Locality.** With one-word blocks, no element of `a` is ever reused, and no neighbour comes in with it, so `a` gets no help at all. With 4-word blocks, the first element of each block brings the next three in with it: that is spatial locality. The loop instructions, `sum` and `i` are used again in every iteration: that is temporal locality, and both block sizes use it.

**Check.** Count the hits in (b) by blocks: in each block of 4, the first access misses and the other 3 hit, so $25 \times 3 = 75$ hits, matching step 3. This fails if `a[0]` did not start a block, because then the first block would hold fewer elements.

**Answer.** (a) **100 misses**, hit rate **0%** on `a`. (b) **25 misses**, hit rate **75%**. (c) Larger blocks use spatial locality on `a`; the instructions and the variables `sum` and `i` show temporal locality with either block size.
:::

:::question A write miss on a 4-word block, then a neighbouring read {#l30a-q-multiword-write-miss}
A write through, direct mapped cache uses 4-word blocks (16 bytes). Neither address below is in the cache at the start. The program writes the word at byte address 64, then reads the word at byte address 68.

- **(a)** What does the cache do for each access, and how many words move between the cache and memory?
- **(b)** Repeat (a) for a cache with one-word blocks.
:::

:::solution
**Given.** Write through, direct mapped. Writes to byte 64, then reads byte 68. Neither is cached at the start. (a) 4-word blocks of 16 bytes. (b) One-word blocks of 4 bytes.

**Find.** For each block size: hit or miss for each access, and the words moved between cache and memory.

**Method.** Block address = byte address divided by block size, remainder dropped. For one-word blocks, apply the write through rules of slide 24. For multiword blocks, apply those of slide 26.

**(a) 4-word blocks.**

1. **Write to 64.** Block address $64 / 16 = 4$. It is not in the cache: a write miss.
2. **Bytes of block 4.** It starts at byte $4 \times 16 = 64$ and ends at byte $64 + 15 = 79$.
3. **Slide 26's rule for a write miss.** Fetch the block from memory: 4 words read. Replace the word at 64. Write the block to the cache and to memory: 4 words written.
4. **Read 68.** Block address $68 \text{ div } 16 = 4$, with remainder 4. That is the block step 3 brought in, so this is a **hit**: nothing moves.
5. **Words moved.** $4 + 4 + 0 = \mathbf{8}$ words.

**(b) One-word blocks.**

1. **Write to 64.** Block address $64 / 4 = 16$. Not in the cache: a write miss.
2. **Slide 24's rule for a write miss.** Write the word into the cache and memory: 1 word written. Nothing is read, because the store overwrites the whole one-word block.
3. **Read 68.** Block address $68 / 4 = 17$, a different block that is not in the cache: a **miss**. Read 1 word from memory.
4. **Words moved.** $1 + 1 = \mathbf{2}$ words.

**Check.** Count the memory reads only. With 4-word blocks, the one read happens at the write miss, and it is what turns the later read into a hit. With one-word blocks, the write causes no read and the later read causes one. Either way there is 1 memory read, at a different access each time. This fails if the one-word write miss had been given a memory read.

**Answer.** (a) The write misses and causes a block read and a block write; the read of 68 then **hits**: **8 words** move. (b) The write misses with no read; the read of 68 **misses**: **2 words** move. The 4-word block turns the second access into a hit, at the price of more traffic on the write miss under the slide's rule of writing the whole block.
:::

### Miss Rate against Block Size {slides:L30-27} {#l30a-block-size-miss-rate}

If larger blocks bring in neighbours, should blocks be as large as possible? Slide 27 answers with a chart of measured miss rates for five cache sizes and four block sizes. The chart prints no values, so every number below is read from it, and "about" applies to each one.

| Cache size | 4-byte blocks | 16-byte blocks | 64-byte blocks | 256-byte blocks |
| :- | :-: | :-: | :-: | :-: |
| 1 KB | 37.5% | 22% | 18.5% | 27% |
| 8 KB | 16% | 10% | 7.5% | 8% |
| 16 KB | 11.5% | 6% | 5% | 6% |
| 64 KB | 5.5% | 3% | 2% | 2% |
| 256 KB | 2.5% | 1% | 1% | 1% |

Read the 1 KB row from left to right. The miss rate first falls, from 37.5% to 22% to 18.5%. That is spatial locality at work: each miss brings in more useful neighbours. Then it rises, to 27% at 256-byte blocks.

The slide says that once a block is a large fraction of the total cache size, the miss rate **may** go up, for three reasons.

- **There are few blocks.** A 1 KB cache with 256-byte blocks has only $1024 / 256 = 4$ entries.
- **Competition for blocks increases.** With 4 entries, many parts of memory share each entry, so blocks throw each other out more often.
- **Blocks get thrown out before most of their words are used.** The slide calls this **thrashing** in the cache: blocks are brought in and replaced again before they pay off.

Larger caches suffer much less. In the table, the 64 KB and 256 KB rows do not rise at all between 64 and 256 bytes.

Larger blocks also lead to a larger miss penalty, because more words must move on each miss. The slide names two ideas that can help: **early restart** and **critical word first**. Both let the processor continue before the whole block has arrived; the [second half of the lecture](#l30b-memory-hierarchy) explains them. {{fig:l30a-block-size-chart}} redraws the chart.

:::graph l30a-block-size-chart
Miss rate against block size for five cache sizes, with values read from the chart on slide 27.

```graph
{
  "why": "The 1 KB line falls to its minimum at 64 bytes and then climbs steeply, while the larger caches flatten out and the 64 KB and 256 KB lines never rise; the table gives the 20 numbers but not those shapes side by side.",
  "from": "L30-27",
  "x": { "label": "Block size", "unit": "bytes", "min": 4, "max": 256, "scale": "log2", "ticks": [4, 16, 64, 256] },
  "y": { "label": "Miss rate", "unit": "%", "min": 0, "max": 40, "ticks": [0, 5, 10, 15, 20, 25, 30, 35, 40] },
  "colors": "ramp",
  "series": [
    { "id": "k1", "label": "1 KB", "data": [[4, 37.5], [16, 22], [64, 18.5], [256, 27]] },
    { "id": "k8", "label": "8 KB", "data": [[4, 16], [16, 10], [64, 7.5], [256, 8]] },
    { "id": "k16", "label": "16 KB", "data": [[4, 11.5], [16, 6], [64, 5], [256, 6]] },
    { "id": "k64", "label": "64 KB", "data": [[4, 5.5], [16, 3], [64, 2], [256, 2]] },
    { "id": "k256", "label": "256 KB", "data": [[4, 2.5], [16, 1], [64, 1], [256, 1]] }
  ],
  "digits": 1
}
```
:::

:::explain
Block size runs along the bottom, 4 to 256 bytes, with each step four times the last; miss rate in percent runs up the side. Each line is one cache size, named in the legend, and the lines are drawn in one hue that gets stronger as the cache gets larger. Start with the 1 KB line: it falls to its lowest point at 64 bytes, then climbs again. Then compare the 256 KB line, which stays near 1% from 16 bytes on. Point at a block size, or focus the graph and press the arrow keys, and the line above the plot gives the miss rate of all five caches there. Find the block size where the 8 KB line is lowest, and read its miss rate.
:::

### Counting the Bits of a Cache {slides:L30-28} {#l30a-cache-bits}

A cache advertised as "128 KB" holds 128 KB of data, but it also stores a tag and a valid bit in every entry. Exercise 2 on slide 28 asks how many bits the whole cache needs, and where a given byte goes.

**Given.**

| Part | Data size | Block size | Address | Other |
| :- | :- | :- | :- | :- |
| (a) | 128 KB | 1 word (4 bytes, 32 bits) | 32-bit byte address | direct mapped, 1 valid bit per entry |
| (b) | 128 KB | 4 words (16 bytes) | 32-bit byte address | direct mapped, 1 valid bit per entry |
| (c) | 64 blocks | 16 bytes | byte address 1200 | direct mapped |

**Find.** (a) and (b): the total number of bits. (c) The entry that byte 1200 maps to.

**Method.** Entries = data size / block size. Bits per entry = data bits + tag bits + 1 valid bit, with tag = $32 -$ index $-$ offset. Total = entries $\times$ bits per entry.

**(a) 128 KB of data, one-word blocks.**

1. **Data bytes.** $128 \times 1024 = 131\,072$ bytes.
2. **Entries.** $131\,072 / 4 = 32\,768$, and $32\,768 = 2^{15}$.
3. **Index.** $2^{15}$ entries need **15** bits.
4. **Offset.** A 4-byte block needs **2** bits, since $2^2 = 4$.
5. **Tag.** $32 - 15 - 2 = \mathbf{15}$ bits.
6. **Bits per entry.** $32 + 15 + 1 = 48$ bits.
7. **Total.** $32\,768 \times 48 = \mathbf{1\,572\,864}$ bits.
8. **In Mbit.** One Mbit here is $2^{20} = 1\,048\,576$ bits, so $1\,572\,864 / 1\,048\,576 = 1.5$ Mbit.

**(b) 128 KB of data, 4-word blocks.**

1. **Entries.** $131\,072 / 16 = 8192$, and $8192 = 2^{13}$.
2. **Index.** **13** bits.
3. **Offset.** A 16-byte block needs **4** bits, since $2^4 = 16$: 2 for the word and 2 for the byte.
4. **Tag.** $32 - 13 - 4 = \mathbf{15}$ bits.
5. **Bits per entry.** $4 \times 32 = 128$ data bits, so $128 + 15 + 1 = 144$ bits.
6. **Total.** $8192 \times 144 = \mathbf{1\,179\,648}$ bits.
7. **In Mbit.** $1\,179\,648 / 1\,048\,576 = 1.125$ Mbit.

**(c) Byte address 1200.**

1. **Block address.** $1200 / 16 = 75$, with remainder 0, so byte 1200 is the first byte of block 75.
2. **Entry.** $75 \bmod 64 = 75 - 64 = \mathbf{11}$.

Collected: (a) 1 572 864 bits, (b) 1 179 648 bits, (c) entry 11.

**Check.** Split each total into data and overhead, a route the working did not take.

- (a), data: $131\,072 \times 8 = 1\,048\,576$ bits.
- (a), overhead: a tag and a valid bit are $15 + 1 = 16$ bits per entry, so $32\,768 \times 16 = 524\,288$ bits.
- (a), sum: $1\,048\,576 + 524\,288 = 1\,572\,864$.
- (b), overhead: again $15 + 1 = 16$ bits per entry, so $8192 \times 16 = 131\,072$ bits; the data is the same 1 048 576 bits.
- (b), sum: $1\,048\,576 + 131\,072 = 1\,179\,648$.
- (c): block 75 runs from byte $75 \times 16 = 1200$ to $1200 + 15 = 1215$, so it does contain 1200.

These checks fail if a tag width or an entry count was wrong, since the overhead would change.

**Answer.** (a) One-word blocks need **1 572 864 bits**, which is 1.5 Mbit. (b) 4-word blocks need **1 179 648 bits**, which is 1.125 Mbit. (c) Byte 1200 maps to entry **11**. The slide gives no answers. Note what (a) and (b) show: the same data needs fewer bits with larger blocks, because there are 4 times fewer tags and valid bits.

:::widget cache-address preset=l30-28a
Read off the tag, index and offset widths and the total bits for part (a), then switch to parts (b) and (c) with the links below.
:::

[Load part (b)](#try:cache-address?preset=l30-28b) or [load part (c)](#try:cache-address?preset=l30-28c).

:::question Which bytes share entry 11 {#l30a-q-same-cache-block}
A direct mapped cache has 64 entries of 16 bytes each, as in part (c) of Exercise 2.

- **(a)** Which byte addresses are in the same block as byte 1200?
- **(b)** Give the first three memory blocks that map to entry 11, with the byte addresses each one covers.
- **(c)** What tag is stored with byte 1200's block?
:::

:::solution
**Given.** 64 entries, 16 bytes per block, direct mapped. Byte address 1200.

**Find.** (a) The bytes of byte 1200's block. (b) The first three blocks that map to entry 11, with their bytes. (c) The tag of byte 1200's block.

**Method.** Call a block address $n$. Block $n$ covers bytes $16n$ to $16n + 15$. Block $n$ maps to entry $n \bmod 64$, and its tag is $n$ divided by 64, remainder dropped. Going backwards, each block of entry 11 is 64 more than the one before it.

**(a) The block of byte 1200.**

1. **Block address.** $1200 / 16 = 75$, remainder 0.
2. **First byte.** $75 \times 16 = 1200$.
3. **Last byte.** $1200 + 15 = 1215$.
4. So the block is bytes **1200 to 1215**.

**(b) The first three blocks of entry 11.**

1. **Block 11.** $11 \bmod 64 = 11$. Bytes $11 \times 16 = 176$ to $176 + 15 = \mathbf{191}$.
2. **Block 75.** $11 + 64 = 75$, and $75 \bmod 64 = 11$. Bytes 1200 to **1215**, from (a).
3. **Block 139.** $75 + 64 = 139$, and $139 \bmod 64 = 139 - 128 = 11$.
4. **Bytes of block 139.** $139 \times 16 = 2224$ to $2224 + 15 = \mathbf{2239}$.

**(c) The tag.** $75 \text{ div } 64 = 1$, with remainder 11. The remainder is the entry, and the quotient is the tag: **1**.

**Check.** Rebuild the block address from the tag and the entry: $1 \times 64 + 11 = 64 + 11 = 75$, which is the block of (a). And the three blocks of (b) differ by 64, so their tags are 0, 1 and 2, all different, as they must be to tell them apart. This fails if the entry had been taken as 1200 mod 64 on the byte address.

**Answer.** (a) Bytes **1200 to 1215**. (b) Block **11** covers bytes 176 to 191, block **75** covers bytes 1200 to 1215, and block **139** covers bytes 2224 to 2239. (c) The tag is **1**.
:::

### Memory Organisation and the Miss Penalty {slides:L30-29} {#l30a-memory-bandwidth}

Larger blocks raise the miss penalty, because every word of the block must come from memory. So the speed at which memory can deliver a block matters. Slide 29 compares three ways to build the path between the cache and memory.

The cache and memory are joined by a **bus**: a set of wires that carries an address or data between them. One crossing of the bus is a bus trip. The three organisations differ in how many words memory reads at once and how many words the bus carries at once.

- **(a) One word wide.** Memory reads one word at a time, and the bus carries one word at a time.
- **(b) Wide.** Memory and bus are both 4 words wide. A multiplexor between the cache and the CPU picks the word the CPU wants.
- **(c) Interleaved.** Memory is split into 4 banks, each one word wide. All 4 banks can read at the same time, but they share a one-word bus. The slide notes that the interleaved memory units compete for the bus. **Interleaved memory** is memory split into banks that work in parallel and share a narrow bus.

The slide labels (b) "4 word wide memory and bus" and (c) "4 word wide memory only". The 4 banks of (c) together read 4 words at once, but the bus is still one word wide. {{fig:l30a-memory-organisations}} redraws the three organisations.

:::diagram l30a-memory-organisations
Three ways to connect main memory to the cache: one word wide (a), four words wide (b), and four interleaved one-word banks sharing a one-word bus (c) (slide 29).
:::

:::explain
Each column runs from the CPU at the top down to memory, drawn in amber. In (a) every box is one word wide. In (b) the cache, bus and memory are drawn four times as wide, with four arrows between them, and a multiplexor sits below the CPU. In (c) the bus is narrow again, and a single line connects it to four amber banks. Find the organisation in which four words can be read at once but must cross the bus one after another.
:::

**Given.** A block of 4 words. 1 clock cycle to send the address (1 bus trip). 15 clock cycles for each memory access. 1 clock cycle to send one bus-width of data (1 bus trip).

**Find.** The miss penalty in clock cycles for each organisation.

**Method.** Miss penalty = address trip + memory accesses $\times$ 15 + data trips $\times$ 1. The organisations differ in the number of accesses and data trips.

1. **(a) One word wide.** 4 words need 4 accesses, one after another, and 4 data trips: $1 + 4 \times 15 + 4 \times 1 = 1 + 60 + 4 = \mathbf{65}$ cycles.
2. **(b) Wide.** One access reads all 4 words, and one trip carries them: $1 + 1 \times 15 + 1 \times 1 = 1 + 15 + 1 = \mathbf{17}$ cycles.
3. **(c) Interleaved.** The 4 banks read at the same time, so one access time covers all 4 words. The one-word bus then needs 4 trips: $1 + 1 \times 15 + 4 \times 1 = 1 + 15 + 4 = \mathbf{20}$ cycles.

Collected: 65, 17 and 20 cycles, the values the slide prints.

**Check.** Compare the rate at which each organisation delivers data, a measure the working did not use (an addition). The block is $4 \times 4 = 16$ bytes. Bytes per cycle: (a) $16 / 65 = 0.25$; (b) $16 / 17 = 0.94$; (c) $16 / 20 = 0.80$. The order, (b) fastest and (a) slowest, matches the penalties. It also shows that most of (a)'s time is the $4 \times 15 = 60$ cycles of separate accesses, which (b) and (c) both remove. This fails if (c) had been charged 4 access times, which would make it slower than (b) by far more than 3 cycles.

**Answer.** The miss penalty is **65 cycles** one word wide, **17 cycles** wide and **20 cycles** interleaved. Interleaving gets close to the wide organisation while keeping a one-word bus, which is cheaper.

:::question Miss penalties for an 8-word block {#l30a-q-organisations}
A cache uses blocks of 8 words. Sending the address takes 1 clock cycle, each memory access takes 10 clock cycles, and each bus trip of data takes 1 clock cycle.

- **(a)** Find the miss penalty for a one-word-wide memory and bus.
- **(b)** Find it for a memory and bus 2 words wide.
- **(c)** Find it for 4 interleaved one-word banks on a one-word bus. Assume each bank's second access starts only after all banks finish their first, and that data trips do not overlap accesses.
- **(d)** Give the bytes delivered per cycle for each, with 4-byte words.
:::

:::solution
**Given.** 8 words per block, 4 bytes per word. 1 cycle for the address, 10 cycles per memory access, 1 cycle per data trip. (a) One word wide. (b) Two words wide. (c) 4 one-word banks, one-word bus, with the stated assumptions.

**Find.** The miss penalty in cycles for (a), (b) and (c); (d) bytes per cycle.

**Method.** Miss penalty = 1 + accesses $\times$ 10 + data trips $\times$ 1. Accesses = words per block / words read at once. Data trips = words per block / bus width in words.

**(a) One word wide.**

1. **Accesses.** $8 / 1 = 8$.
2. **Data trips.** $8 / 1 = 8$.
3. **Penalty.** $1 + 8 \times 10 + 8 \times 1 = 1 + 80 + 8 = \mathbf{89}$ cycles.

**(b) Two words wide.**

1. **Accesses.** Each access reads 2 words: $8 / 2 = 4$.
2. **Data trips.** Each trip carries 2 words: $8 / 2 = 4$.
3. **Penalty.** $1 + 4 \times 10 + 4 \times 1 = 1 + 40 + 4 = \mathbf{45}$ cycles.

**(c) Four interleaved banks.**

1. **Accesses.** The 4 banks together read 4 words per access time, so $8 / 4 = 2$ access times; each bank is read twice.
2. **Data trips.** The bus is one word wide: $8 / 1 = 8$.
3. **Penalty.** $1 + 2 \times 10 + 8 \times 1 = 1 + 20 + 8 = \mathbf{29}$ cycles.

**(d) Bytes per cycle.** The block is $8 \times 4 = 32$ bytes.

1. **(a)** $32 / 89 = \mathbf{0.36}$ bytes per cycle.
2. **(b)** $32 / 45 = \mathbf{0.71}$ bytes per cycle.
3. **(c)** $32 / 29 = \mathbf{1.10}$ bytes per cycle.

**Check.** Count the words each bank delivers in (c): $8 / 4 = 2$ words per bank, so each bank needs 2 accesses, which is the 2 access times of step 1. And every word crosses the one-word bus once, which is the 8 trips of step 2. This fails if the 8-word block had been treated like slide 29's 4-word block, with one access time.

**Answer.** (a) **89 cycles**, (b) **45 cycles**, (c) **29 cycles**. In bytes per cycle, (a) 0.36, (b) 0.71 and (c) 1.10. With more words than banks, interleaving pays one access time per round of banks, yet it still beats the two-word-wide memory here. It saves 2 access times of 10 cycles and pays only 4 extra trips of 1 cycle.
:::

Larger blocks use spatial locality and need fewer tag bits, but past a point they raise the miss rate. They also take longer to move, unless memory is organised to deliver more words per cycle.

## Cache Performance {slides:L30-30} {#l30a-cache-performance}

A hit costs no more than the normal pipeline cycle, but a miss makes the processor wait. This section turns miss rates and miss penalties into the number that decides speed: the clock cycles per instruction.

### Memory Stall Cycles {#l30a-stall-cycles}

Recall the performance equation from the notes for Lectures 1 to 20. The clock cycles per instruction (CPI) is the average number of clock cycles an instruction takes. Then CPU time = instruction count $\times$ CPI $\times$ clock cycle time. A miss adds cycles in which the processor only waits, so it raises the CPI.

Here is a small case, with numbers chosen as an illustration. A program runs 1000 instructions. Its instruction cache misses on 10 of the fetches, and each miss waits 30 cycles. The misses add $10 \times 30 = 300$ waiting cycles. Spread over the program, that is $300 / 1000 = 0.3$ extra cycles per instruction. If the CPI without misses is 1.5, the CPI with misses is $1.5 + 0.3 = 1.8$.

Slide 30 states this as a simplified model, which assumes that a read miss and a write miss have the same miss penalty. The cycles of a program split into two kinds.

- **Execution cycles**: the cycles the program would take if every access hit. The slide says the cost of hits is part of these normal execution cycles. A hit fits in the pipeline's normal cycle for instruction fetch (IF) or memory access (MEM).
- **Memory stall cycles**: the extra cycles spent waiting for misses to be served.

The number of memory stall cycles is the number of accesses that miss times the cycles each one waits. The number that miss is the number of accesses times the miss rate. In the small case, 1000 fetches with a miss rate of $10 / 1000 = 1\%$ give $1000 \times 0.01 = 10$ misses, and $10 \times 30 = 300$ stall cycles.

A machine with separate instruction and data caches adds the two kinds of stall. Every instruction is fetched once, so it makes 1 instruction cache access. Only loads and stores read or write data, so the data cache sees fewer accesses than there are instructions.

:::formula Memory stall cycles and CPI with stalls {#l30a-stall-formula}
$$
\text{CPU time} = (\text{execution cycles} + \text{memory stall cycles}) \times \text{clock cycle time}
$$

$$
\text{Memory stall cycles} = \text{memory accesses} \times \text{miss rate} \times \text{miss penalty in cycles}
$$

$$
\text{CPI with stalls} = \text{CPI without stalls} + \frac{\text{memory stall cycles}}{\text{instruction count}}
$$
:::

In the second line, the miss penalty must be in clock cycles. A miss penalty given in ns is first divided by the clock cycle time.

The formula shows the slide's conclusion. There are two ways to improve cache performance: **decrease the miss rate** or **decrease the miss penalty**. [Larger blocks](#l30a-block-size-miss-rate) are one way to lower the miss rate. [A faster memory organisation](#l30a-memory-bandwidth) is one way to lower the miss penalty.

### Worked Example: Perfect Cache, Lower CPI, Faster Clock {slides:L30-31} {#l30a-performance-example}

Slide 31 asks how much the misses of a real cache cost. It then asks how that cost changes when the processor gets faster but memory does not.

**Given.** For one machine and program (slide 31):

| Quantity | Value |
| :- | :- |
| Instruction cache miss rate | 2% |
| Data cache miss rate | 4% |
| Miss penalty | 40 clock cycles, for every miss |
| CPI without memory stalls | 2 |
| Loads and stores | 36% of instructions |

A **perfect cache** is one that never misses.

**Find.** (1) How much faster a machine with a perfect cache would be. (2) What happens if the CPI without stalls drops to 1 at the same clock rate. (3) What happens if the clock rate doubles while the miss penalty, measured in time, stays the same.

**Method.** Stall cycles per instruction = instruction cache part + data cache part. Each instruction makes 1 instruction access and, on average, 0.36 data accesses. The instruction count and clock rate are the same for the two machines compared, so the ratio of CPU times is the ratio of CPIs.

{slides:L30-32}

**(1) A perfect cache.** With a perfect cache the CPI is the base CPI, 2, because nothing ever stalls.

1. **Instruction cache stalls per instruction.** 1 access $\times$ 0.02 $\times$ 40 $= 0.02 \times 40 = 0.8$ cycles.
2. **Data cache misses per instruction.** 0.36 accesses $\times$ 0.04 $= 0.0144$ misses.
3. **Data cache stalls per instruction.** $0.0144 \times 40 = 0.576$ cycles.
4. **Total stalls per instruction.** $0.8 + 0.576 = \mathbf{1.376}$ cycles.
5. **CPI with stalls.** $2 + 1.376 = \mathbf{3.376}$.
6. **Ratio of CPU times.** $3.376 / 2 = \mathbf{1.688}$.

The slide works with the instruction count $I$ written in: "Instruction miss cycles = $I \times 2\% \times 40 = 0.8 \times I$" and "Data miss cycles = $I \times 36\% \times 4\% \times 40 = 0.576 \times I$". These are the stall cycles of the whole program. Their sum, $1.376 \times I$, is 1.376 stall cycles per instruction, as the slide then says.

{slides:L30-33}

**(2) CPI 1, same clock.** The slide puts it as: the processor is made faster, but the memory system is not. The clock has not changed, so the miss penalty is still 40 cycles. The stall cycles per instruction are therefore still the 1.376 of step 4.

1. **CPI with stalls.** $1 + 1.376 = \mathbf{2.376}$.
2. **Ratio of CPU times.** $2.376 / 1 = \mathbf{2.376}$.

The slide's conclusion: the lower the CPI, the more pronounced the impact of stall cycles. The share of time lost to stalls shows it (the notes' figures). With CPI 2 it is $1.376 / 3.376 = 0.41$, so 41%. With CPI 1 it is $1.376 / 2.376 = 0.58$, so 58%.

{slides:L30-34}

**(3) Doubled clock, same memory.** The memory system does not change, so a miss still takes the same time in ns. But each clock cycle now takes half as long. If the old cycle time is $T$, the penalty lasts $40 \times T$, and the new cycle is $T / 2$. In new cycles, the penalty is $40T / (T / 2) = 80$ cycles.

1. **Miss penalty in cycles.** $2 \times 40 = 80$ cycles.
2. **Instruction cache stalls per instruction.** $0.02 \times 80 = 1.6$ cycles.
3. **Data cache stalls per instruction.** $0.0144 \times 80 = 1.152$ cycles, with 0.0144 from step 2 of part (1).
4. **Total stalls per instruction.** $1.6 + 1.152 = \mathbf{2.752}$ cycles.
5. **CPI with stalls.** $2 + 2.752 = \mathbf{4.752}$.
6. **Ratio against a perfect cache at the same doubled clock.** $4.752 / 2 = \mathbf{2.376}$.

Slide 34 writes the stall line as "Stall cycles per instruction $= (I \times 2\% \times 80) + (I \times 36\% \times 4\% \times 80) = 2.752$". That is a slip. With the factor $I$ in front, each bracket counts the stall cycles of the whole program, so the sum is $2.752 \times I$, not 2.752. Per instruction, drop $I$: $0.02 \times 80 + 0.36 \times 0.04 \times 80 = 1.6 + 1.152 = 2.752$, as in steps 2 to 4.

The slide's conclusion: with a higher clock rate, cache misses "hurt more" than with a lower clock rate. Each miss costs the same time, but that time now holds twice as many cycles in which the processor could have worked.

Collected results:

| Machine | CPI without stalls | Miss penalty (cycles) | Stall cycles per instruction | CPI with stalls | Ratio to a perfect cache |
| :- | :-: | :-: | :-: | :-: | :-: |
| (1) as given | 2 | 40 | 1.376 | 3.376 | 1.688 |
| (2) CPI 1 | 1 | 40 | 1.376 | 2.376 | 2.376 |
| (3) doubled clock | 2 | 80 | 2.752 | 4.752 | 2.376 |

**Check.** Count whole-program cycles for $I = 1000$ instructions, a route that counts misses first.

- (1): instruction misses $1000 \times 0.02 = 20$; data misses $1000 \times 0.36 \times 0.04 = 14.4$; all misses $20 + 14.4 = 34.4$; stall cycles $34.4 \times 40 = 1376$; execution cycles $1000 \times 2 = 2000$; ratio $(2000 + 1376) / 2000 = 3376 / 2000 = 1.688$.
- (2): execution cycles $1000 \times 1 = 1000$; the same 1376 stall cycles; ratio $(1000 + 1376) / 1000 = 2376 / 1000 = 2.376$.
- (3): the same 34.4 misses at 80 cycles: $34.4 \times 80 = 2752$ stall cycles; ratio $(2000 + 2752) / 2000 = 4752 / 2000 = 2.376$.

This check fails if the 36% factor was dropped, which would give 40 data misses in place of 14.4. It also fails if the penalty in part (3) stayed at 40 cycles.

{{fig:l30a-stall-breakdown}} shows the three CPIs from the collected table as bars.

:::diagram l30a-stall-breakdown
CPI split into the base CPI (blue) and memory stall cycles per instruction (red) for the three machines of slides 32 to 34.
:::

:::explain
Each bar is one machine of the collected table, and its length is the CPI with stalls. The blue part is the CPI without stalls, and the red part is the stall cycles per instruction. Compare bars (1) and (2): the red parts are equal, but in (2) red takes the larger share of the bar. Compare bars (1) and (3): the blue parts are equal, and the red part of (3) is twice as long. Find the bar whose red part is 2.752.
:::

:::widget cache-performance preset=l30-31
Change the base CPI to 1 and the miss penalty to 80 cycles in turn, and watch the stall share of the CPI grow each time.
:::

[Load part (2)](#try:cache-performance?preset=l30-33) or [load part (3)](#try:cache-performance?preset=l30-34) to compare with the collected table.

:::pitfall Three ways to get this example wrong
- **Charging the data miss rate to every instruction.** It is tempting to write $0.04 \times 40 = 1.6$ for the data cache. But only the 36% of instructions that are loads or stores access data, so the right figure is $0.36 \times 0.04 \times 40 = 0.576$.
- **Keeping 40 cycles after the clock doubles.** The slide gives the penalty in cycles, so it is tempting to reuse it. But memory did not get faster: the penalty in ns stays fixed, so at twice the clock rate it is $2 \times 40 = 80$ cycles.
- **Reading part (3)'s 2.376 as the gain from doubling the clock.** That ratio compares the doubled-clock machine with a perfect cache at the same doubled clock. It says nothing about how the doubled-clock machine compares with the original one.
:::

{slides:L30-31}

:::question A miss rate fix or a miss penalty fix? {#l30a-q-which-improvement}
A machine has a CPI of 1.2 without memory stalls. Its instruction cache miss rate is 1%, its data cache miss rate is 5%, loads and stores are 30% of instructions, and every miss costs 50 clock cycles.

- **(a)** Find the CPI with stalls and how much faster a perfect cache would be.
- **(b)** Two changes are on offer: cut the miss penalty to 40 cycles, or cut the data cache miss rate to 3%. Which gives the lower CPI?
:::

:::solution
**Given.** CPI without stalls 1.2. Instruction cache miss rate 1%. Data cache miss rate 5%. Loads and stores 30% of instructions. Miss penalty 50 cycles. Option A: penalty 40 cycles. Option B: data cache miss rate 3%.

**Find.** (a) CPI with stalls and the speedup of a perfect cache. (b) The CPI under each option, and the better one.

**Method.** Stall cycles per instruction $= 1 \times$ instruction miss rate $\times$ penalty $+ 0.30 \times$ data miss rate $\times$ penalty. CPI with stalls = 1.2 + stall cycles per instruction. Same instruction count and clock, so time ratio = CPI ratio.

**(a) The machine as given.**

1. **Instruction stalls.** $0.01 \times 50 = 0.5$ cycles per instruction.
2. **Data misses per instruction.** $0.30 \times 0.05 = 0.015$.
3. **Data stalls.** $0.015 \times 50 = 0.75$ cycles per instruction.
4. **Total stalls.** $0.5 + 0.75 = 1.25$ cycles per instruction.
5. **CPI with stalls.** $1.2 + 1.25 = \mathbf{2.45}$.
6. **Perfect cache speedup.** $2.45 / 1.2 = \mathbf{2.04}$.

**(b) The two options.**

1. **Option A, instruction stalls.** $0.01 \times 40 = 0.4$.
2. **Option A, data stalls.** $0.015 \times 40 = 0.6$.
3. **Option A, CPI.** $1.2 + 0.4 + 0.6 = 1.2 + 1.0 = \mathbf{2.2}$.
4. **Option B, instruction stalls.** Unchanged: $0.01 \times 50 = 0.5$.
5. **Option B, data misses per instruction.** $0.30 \times 0.03 = 0.009$.
6. **Option B, data stalls.** $0.009 \times 50 = 0.45$.
7. **Option B, CPI.** $1.2 + 0.5 + 0.45 = 1.2 + 0.95 = \mathbf{2.15}$.
8. **Decision.** $2.15 < 2.2$, so option B, the lower data miss rate, gives the lower CPI.

**Check.** (b) by the stall cycles each option removes. Option A saves 10 cycles on every miss: $(0.01 + 0.015) \times 10 = 0.025 \times 10 = 0.25$, and $2.45 - 0.25 = 2.2$. Option B removes $0.30 \times 0.02 = 0.006$ misses per instruction at 50 cycles each: $0.006 \times 50 = 0.30$, and $2.45 - 0.30 = 2.15$. This fails if option A had been applied to the data misses only.

**Answer.** (a) The CPI is **2.45**, and a perfect cache would be **2.04 times** faster. (b) Cutting the data miss rate to 3% gives CPI **2.15**, better than the **2.2** of a 40-cycle penalty, because here the data misses carry more of the stall cycles.
:::

{slides:L30-34}

:::question The same machine at twice the clock rate {#l30a-q-faster-clock}
Take the machine of {{q:l30a-q-which-improvement}} as given there. It has CPI 1.2 without stalls, instruction cache miss rate 1%, data cache miss rate 5%, loads and stores 30% of instructions, and a miss penalty of 50 clock cycles. Its clock rate is now doubled, and the memory system is not changed.

- **(a)** Find the new CPI with stalls.
- **(b)** How many times faster is the new machine than the original one?
:::

:::solution
**Given.** Original machine: CPI without stalls 1.2; instruction miss rate 1%; data miss rate 5%; loads and stores 30%; miss penalty 50 cycles; clock cycle time $T$. New machine: clock cycle time $T / 2$; the same memory, so the same miss time in ns.

**Find.** (a) The new CPI with stalls. (b) Original CPU time divided by new CPU time.

**Method.** The penalty in ns is fixed, so the penalty in cycles doubles. CPU time per instruction = CPI with stalls $\times$ clock cycle time.

**(a) New CPI.**

1. **Penalty in new cycles.** $50 \times T$ of time divided by $T / 2$ per cycle: $2 \times 50 = 100$ cycles.
2. **Instruction stalls.** $0.01 \times 100 = 1.0$ cycle per instruction.
3. **Data misses per instruction.** $0.30 \times 0.05 = 0.015$.
4. **Data stalls.** $0.015 \times 100 = 1.5$ cycles per instruction.
5. **Total stalls.** $1.0 + 1.5 = 2.5$ cycles per instruction.
6. **CPI with stalls.** $1.2 + 2.5 = \mathbf{3.7}$.

**(b) Compared with the original machine.**

1. **Original stalls.** Instruction stalls $0.01 \times 50 = 0.5$ and data stalls $0.015 \times 50 = 0.75$ cycles per instruction.
2. **Original CPI with stalls.** $1.2 + 0.5 + 0.75 = 2.45$.
3. **Original time per instruction.** $2.45 \times T$.
4. **New time per instruction.** $3.7 \times T / 2 = 1.85\,T$.
5. **Ratio.** $2.45\,T / 1.85\,T = \mathbf{1.32}$.

**Check.** Split each time into work and waiting, a route that keeps ns throughout. Take $T = 1$ ns.

- Original: work $1.2 \times 1 = 1.2$ ns and waiting $1.25 \times 1 = 1.25$ ns.
- Original total: $1.2 + 1.25 = 2.45$ ns.
- New: work $1.2 \times 0.5 = 0.6$ ns and waiting $2.5 \times 0.5 = 1.25$ ns.
- New total: $0.6 + 1.25 = 1.85$ ns.

The waiting time is 1.25 ns in both, as it must be when memory is unchanged; only the work halves. The ratio $2.45 / 1.85 = 1.32$ agrees. This fails if the penalty had stayed at 50 cycles, which would halve the waiting time.

**Answer.** (a) The new CPI is **3.7**. (b) The new machine is only **1.32 times** faster than the original, not 2 times, because the waiting for memory does not shrink when the clock speeds up.
:::

Memory stall cycles per instruction add to the base CPI. The lower the base CPI, or the faster the clock with the same memory, the larger the share of time lost to misses.

## Quick Revision: Memory Hierarchy and Direct Mapped Caches {slides:none} {#l30a-rev-memory-hierarchy}

:::recap Technologies and locality {#l30a-rev-technologies}
- DRAM stores a bit as a charge on a capacitor and uses ==1== transistor per bit; SRAM uses ==6==. [DRAM and SRAM](#l30a-dram-sram)
- Main memory is ==DRAM== and the cache is ==SRAM==. [DRAM and SRAM](#l30a-dram-sram)
- Temporal locality: an item used now will tend to be ==used again soon==. [Locality](#l30a-locality)
- Spatial locality: items ==at nearby addresses== will tend to be used soon. [Locality](#l30a-locality)
- In an SRAM cell, raising the ==word line== connects the latch to the bit lines b and b′. [DRAM and SRAM](#l30a-dram-sram)
:::

:::recap Direct mapped addresses {#l30a-rev-addresses}
| Cache | Tag | Index | Offset | Where |
| :- | :-: | :-: | :-: | :- |
| Exercise 1: $2^{16}$ bytes, 8-byte blocks, 32 entries | ==8== | ==5== | ==3== | [Address split](#l30a-address-split) |
| Slide 20: 1024 one-word entries | ==20== | ==10== | ==2== | [MIPS style](#l30a-mips-subdivision) |
| DECStation 3100: 16K one-word entries | ==16== | ==14== | ==2== | [MIPS style](#l30a-mips-subdivision) |
| Slide 25: 4K entries of 4 words | ==16== | ==12== | ==2 + 2== | [Multiword blocks](#l30a-multiword-blocks) |

- Entry = block address ==mod== number of entries. [Direct mapped cache](#l30a-modulo-mapping)
- The 8-block trace of slides 13 to 17 gives ==5== misses and ==3== hits. [Trace](#l30a-dm-trace)
- Exercise 2 needs ==1 572 864== bits with one-word blocks and ==1 179 648== bits with 4-word blocks; byte 1200 maps to entry ==11==. [Counting bits](#l30a-cache-bits)
:::

:::recap Policies, penalties and performance {#l30a-rev-performance}
- Write through writes ==the cache and memory== on every write; write back writes memory only when ==the block is replaced==. [Write policies](#l30a-write-policies)
- With multiword blocks, a write miss in a write through cache causes a ==memory read==. [Multiword blocks](#l30a-multiword-blocks)
- Slide 29's miss penalties: one word wide ==65==, wide ==17==, interleaved ==20== cycles. [Memory organisation](#l30a-memory-bandwidth)
- Memory stall cycles = memory accesses $\times$ ==miss rate== $\times$ ==miss penalty==. [Memory stall cycles](#l30a-stall-cycles)
- Slide 31's machine: ==1.376== stall cycles per instruction, CPI ==3.376==, perfect cache ==1.688== times faster. [Worked example](#l30a-performance-example)
- With CPI 1 the ratio is ==2.376==; with the clock doubled the penalty becomes ==80== cycles and the ratio is ==2.376==. [Worked example](#l30a-performance-example)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| memory hierarchy | | #l30a-why-hierarchy | Levels of memory from small, fast and costly per bit near the CPU to large, slow and cheap per bit further away. |
| block | blocks | #l30a-why-hierarchy | The fixed-size piece of data copied between two neighbouring levels of the hierarchy. |
| hit rate | hit ratio | #l30a-hit-miss-terms | The fraction of memory accesses that find their data in the upper level. |
| temporal locality | | #l30a-locality | If an item is referenced, it will tend to be referenced again soon. |
| spatial locality | | #l30a-locality | If an item is referenced, items at nearby addresses will tend to be referenced soon. |
| cache | caches | #l30a-cache-parameters | A small amount of fast memory between the CPU and main memory. |
| hit | hits | #l30a-cache-parameters | An access whose data is found in the cache, or in general in the upper level. |
| miss | misses | #l30a-cache-parameters | An access whose data is not in the cache, so its block must come from the level below. |
| mapping function | | #l30a-mapping-function | The rule that says which cache entries each block of main memory may use. |
| entry | entries; cache line; line | #l30a-mapping-function | One place in a cache that holds one block, with its tag and valid bit; the slides also say cache line or cache block. |
| tag | tags | #l30a-mapping-function | The high address bits stored with a block, which say which of the blocks sharing an entry is there now. |
| direct mapped cache | direct mapped | #l30a-modulo-mapping | A cache in which each block may go to exactly one entry: the block address mod the number of entries. |
| valid bit | V | #l30a-dm-trace | A bit in each entry that says whether the entry holds a real block. |
| index | line field | #l30a-dm-trace | The address bits that select the one entry a block may use in a direct mapped cache. |
| offset | word field | #l30a-address-split | The low address bits that pick a word or byte inside a block. |
| byte offset | | #l30a-mips-subdivision | The low address bits that pick a byte inside a word; 2 bits for 4-byte words. |
| block offset | | #l30a-multiword-blocks | The address bits that pick one word inside a multiword block. |
| miss rate | | #l30a-hit-miss-terms | The fraction of memory accesses that are not hits: 1 minus the hit rate. |
| hit time | | #l30a-hit-miss-terms | The time to find out an access is a hit plus the time to deliver the data from the upper level. |
| miss penalty | | #l30a-hit-miss-terms | The time to find out an access is a miss, replace the block from the lower level and deliver it; given in cycles or in ns. |
| write through | write-through | #l30a-write-policies | A write policy that writes every store into both the cache and main memory. |
| write buffer | | #l30a-write-policies | A small queue where written words wait for main memory, so the processor need not wait unless it is full. |
| write back | write-back | #l30a-write-policies | A write policy that writes only the cache and sends a block to memory when it is replaced. |
| interleaved memory | | #l30a-memory-bandwidth | Memory split into banks that are read in parallel and share a narrow bus. |
| memory stall cycles | | #l30a-stall-cycles | The extra clock cycles a program spends waiting for cache misses to be served. |
| upper level | | | hide |
| lower level | | | hide |
| inverters | | | hide |
| bit line | | | hide |
| replacement | | | hide |
| stall on read | | | hide |
| stall on use | | | hide |
| write policy | | | hide |
| dirty bit | | | hide |
| multiplexor | | | hide |
| thrashing | | | hide |
| bus | | | hide |
| decrease the miss rate | | | hide |
| decrease the miss penalty | | | hide |
| perfect cache | | | hide |
:::
