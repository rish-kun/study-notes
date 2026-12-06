# Outline: part15, L30 slides 35 to 69 (prefix `l30b-`)

Writer: read `outlines/READABILITY.md`, this outline, then the brief (sections 3, 4, 4a, 5, 6, 7, 8, 9). Topics: t55, t56, t57. Fixed ids to create exactly: `l30b-set-associative-mapping` (slides 39 to 41), `l30b-multilevel-caches` (slides 52 to 55).

Part14 (slides 1 to 34) is written in the same wave: you cannot read it. It teaches (do not teach again; link its fixed ids or name it in a clause): the hierarchy and locality, SRAM and DRAM, the direct mapped cache (`l30a-direct-mapped-cache`) with tag, index, offset and valid bit, hit, miss, hit rate, miss rate, hit time, miss penalty, write through, write buffer, write back, block size and miss rate, memory organisations, memory stall cycles and CPI with stalls (`l30a-cache-performance`). Part14 curates those terms; do not curate them again. Brief: say "miss penalty in cycles" or "in ns" every time, converting on its own line.

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Memory Hierarchy (slides 35 to 69) | `l30b-memory-hierarchy` | 35 | t55 |
| `##` Fully Associative Mapping | `l30b-fully-associative` | 35 | t55 |
| `###` The Limitation of Direct Mapping | `l30b-dm-limitation` | 35 | t55 |
| `###` Any Block in Any Line | `l30b-fa-mapping` | 36 (heading), 37, 38 (lone each) | t55 |
| `##` Set Associative Mapping | `l30b-set-associative-mapping` (fixed) | 39 | t55 |
| `###` Sets and Ways | `l30b-sets-and-ways` | 39 | t55 |
| `###` The 2-Way Address Split | `l30b-two-way-split` | 40 | t55 |
| `###` The k-Way Organisation | `l30b-k-way-organisation` | 41 | t55 |
| `##` Associativity and Miss Rate | `l30b-associativity` | 42 | t55 |
| `###` Where Block 12 Can Go | `l30b-placement-spectrum` | 42 (heading), 43, 44 (lone each) | t55 |
| `###` Associativity Example: Blocks 0, 8, 0, 6, 8 | `l30b-associativity-example` | 45 (heading), 46, 47, 48 (lone each) | t55 |
| `###` A 4-Way Set Associative Cache in Hardware | `l30b-four-way-hardware` | 49 | t55 |
| `###` Miss Rate against Associativity | `l30b-associativity-chart` | 50 | t55 |
| `###` Replacement Policy | `l30b-replacement` | 51 | t55 |
| `##` Multilevel Caches | `l30b-multilevel-caches` (fixed) | 52 | t56 |
| `###` Why a Second Level | `l30b-why-l2` | 52 (heading), 53 (lone) | t56 |
| `###` Two-Level Example | `l30b-two-level-example` | 54 (heading), 55 (lone) | t56 |
| `###` Local and Global Miss Rates, and AMAT | `l30b-local-global` | 56 | t56 |
| `###` Real Three-Level Caches | `l30b-real-caches` | 57 (heading), 58 (lone) | t56 |
| `##` Sources of Misses and Design Trade-offs | `l30b-three-cs` | 59 (heading), 60 (lone) | t57 |
| `##` Reducing Misses and the Miss Penalty | `l30b-optimisations` | 61 | t57 |
| `###` Victim Cache | `l30b-victim-cache` | 61 (heading), 62 (lone) | t57 |
| `###` Hardware Prefetching | `l30b-prefetching` | 63 | t57 |
| `###` Read Priority over Writes | `l30b-read-priority` | 64 | t57 |
| `###` Early Restart and Critical Word First | `l30b-early-restart` | 65 | t57 |
| `###` Non-blocking Caches | `l30b-non-blocking` | 66 | t57 |
| `###` Way Prediction | `l30b-way-prediction` | 67 | t57 |
| `###` Inclusive and Exclusive Caches | `l30b-inclusive-exclusive` | 68 | t57 |
| `##` Quick Revision: Associativity, Multilevel Caches and Optimisations | `l30b-rev-associativity` | none | |

- Skips: L30-69 (notes.json already). The chapter heading and the first `##` both start at slide 35: put `{slides:L30-35}` on the `#` and on the `##` (a heading's own marker is allowed to repeat the same slide).

## Section plans

### `#` l30b-memory-hierarchy (slide 35)

- Opening (C1), two or three sentences: the direct mapped cache of part14 (link `l30a-direct-mapped-cache`) gives each block one place; this half asks what happens when two busy blocks want the same place, and how designers cut misses and their cost.

### `##` l30b-fully-associative, `###` l30b-dm-limitation (slide 35)

- Question: when does "one place per block" hurt?
- Small case (notes' own, 8-block direct mapped, 1-word blocks): a loop that alternates blocks 0 and 8: both map to entry 0 ($0 \bmod 8 = 0$, $8 \bmod 8 = 0$); every access misses although 7 entries stay empty. Slide words: misses are very high and utilisation is low.
- Slide's question: can a block go to any empty line, so nothing is replaced until the cache is full? Yes: fully associative mapping.
- Diagram `l30b-dm-conflict`: the 8-entry cache with blocks 0 and 8 both arrowed at entry 0, the other entries empty. Brief must-exist (slide 35 has no figure: notes' drawing).

### `###` l30b-fa-mapping (slides 36 to 38)

- Define **fully associative cache**: a block may load into any line; the address is just tag and word (offset); the tag names the memory block.
- Lone `{slides:L30-37}`: worked address split (slide gives only the question; brief section 7 answer). Given: cache 2K words of data, memory 64K words (word addressed), 4-word blocks.
  1. Address width: $64\text{K} = 2^{16} = 65536$ words, so 16 bits.
  2. Word offset: $2^2 = 4$, so 2 bits.
  3. Lines: $2\text{K} / 4 = 2048 / 4 = 512 = 2^9$.
  4. Tag: $16 - 2 = 14$ bits (no line field).
  - Check: $2^{14}$ tags $= 16384$ memory blocks, and $16384 \times 4 = 65536$ words: the whole memory.
- Lone `{slides:L30-38}`: the organisation: every line's tag is compared with the address tag at the same time, so a fully associative cache needs one comparator per line: 512 comparators of 14 bits here.
- Diagram `l30b-fa-organisation`: address (14 | 2), 512 lines each with its comparator, an OR giving hit. Redraws slides 36 and 38.
- Widget: `:::widget cache-address preset=l30-37`.

### `##` l30b-set-associative-mapping, `###` l30b-sets-and-ways (slide 39)

- Question: can we keep most of the flexibility with only a few comparators?
- Define **set** (a group of lines), **way** (one line position inside every set), **n-way set associative cache** (n lines per set; a block maps to one set and may use any line in it). Slide's instance: 2 lines per set, 2-way: a block can be in one of 2 lines of its set.
- Rule (slide 42 states it formally later; give the plain form here): set = (block address) mod (number of sets).

### `###` l30b-two-way-split (slide 40)

- Worked (brief section 7): same cache, 2-way.
  1. Sets: $512 / 2 = 256 = 2^8$, so set field 8 bits.
  2. Tag: $16 - 8 - 2 = 6$ bits.
  - Check: $6 + 8 + 2 = 16$.
- Comparison table (one home for the field comparison of this machine): mapping, tag, set or line, offset, comparators: direct mapped (addition, labelled) 5 / 9 / 2, 1 comparator; 2-way 6 / 8 / 2, 2 comparators; fully associative 14 / none / 2, 512 comparators.
- Widget: `:::widget cache-address preset=l30-40`.

### `###` l30b-k-way-organisation (slide 41)

- The k-way organisation: the set field selects one set; its k tags are compared at once (k comparators); a multiplexor picks the data of the way that hit.
- Diagram `l30b-sa-organisation`: address (tag | set | offset), the sets as rows of k ways, k comparators, OR, multiplexor. Redraws slides 39 and 41.
- Takeaway for `##`: direct mapped and fully associative are the two ends of set associative: 1 way, or one set.

### `##` l30b-associativity, `###` l30b-placement-spectrum (slides 42 to 44)

- Slide 42 as a table (scheme, where a block may go, what is searched): direct mapped (block mod cache size, one place); set associative (block mod number of sets, all n entries of the set searched in parallel); fully associative (anywhere, all entries searched in parallel). Slide's effect line: more associativity reduces the miss rate and increases the hit time (parallel search, then fetch).
- Lone `{slides:L30-43}`: block 12 in an 8-block cache: direct mapped $12 \bmod 8 = 4$; 2-way (4 sets) $12 \bmod 4 = 0$; fully associative: any of 8.
- Lone `{slides:L30-44}`: the 8-block cache at 1-way (8 sets), 2-way (4 sets), 4-way (2 sets), 8-way (1 set = fully associative).
- Diagram `l30b-associativity-spectrum`: the four configurations of slide 44 with block 12's possible places shaded (combining slides 43 and 44).

### `###` l30b-associativity-example (slides 45 to 48)

- Given: four 1-word blocks; block addresses 0, 8, 0, 6, 8. Define **LRU** (least recently used: replace the block unused for the longest time) before the 2-way case; slide 45's note: in a 2-way cache one bit per set can record the most recently used block.
- Lone `{slides:L30-46}`: direct mapped: places $0 \bmod 4 = 0$, $6 \bmod 4 = 2$, $8 \bmod 4 = 0$. Trace table (reference, hit or miss, contents of blocks 0 to 3, why): narrate the first two rows; 0 M, 8 M (replaces 0), 0 M, 6 M, 8 M: **5 misses**.
- Lone `{slides:L30-47}`: 2-way (2 sets, LRU): sets $0 \bmod 2 = 0$, $6 \bmod 2 = 0$, $8 \bmod 2 = 0$: all in set 0. 0 M; 8 M; 0 H; 6 M (replaces 8, the LRU); 8 M (replaces 0): **4 misses**.
- Lone `{slides:L30-48}`: fully associative: 0 M, 8 M, 0 H, 6 M, 8 H: **3 misses**.
  - Collected: 5, 4, 3 misses.
  - Check: 0, 8, 6 are three different blocks, so at least 3 misses anywhere; fully associative reaches that minimum because 4 blocks hold all three.
- Erratum in place (brief section 7): slides 47 and 48 say "red indicates new entry added" while the new entries are drawn in green, as slide 46 says. Follow the drawing.
- Diagram `l30b-associativity-traces`: three small tables (final contents with the step each block arrived) side by side. Place after the collected result.
- Widgets: `:::widget cache-trace preset=l30-46`; inline links `#try:cache-trace?preset=l30-47` and `#try:cache-trace?preset=l30-48` in the same try-line.

### `###` l30b-four-way-hardware (slide 49)

- Given: 4-way, 1K one-word blocks, 32-bit byte address.
  1. Sets: $1024 / 4 = 256 = 2^8$, so index 8 bits (9 to 2).
  2. Byte offset: 2 bits (1 to 0).
  3. Tag: $32 - 8 - 2 = 22$ bits (31 to 10).
  4. Hardware: 4 comparators of 22 bits and one 4-to-1 multiplexor.
  - Check: slide 49 prints 22 and 8.
- Diagram `l30b-four-way-hardware`: slide 49 redrawn.
- Widget: `:::widget cache-address preset=l30-49`.

### `###` l30b-associativity-chart (slide 50)

- Given (table, read from the chart, say "about"; SPEC92, 32-byte blocks): miss rate for one-, two-, four-, eight-way: 1 KB about 13, 11, 10, 9%; 2 KB about 10, 8, 6, 5%; 4 KB about 7, 6, 5, 4%; 8 KB about 5, 4, 4, 3%; 16 KB about 3, 2, 2, 2%; 32 KB about 2, 1, 1, 1%; 64 KB and 128 KB about 1% throughout.
- Reading: the biggest gain is from one-way to two-way, and it is larger for small caches; large caches gain little.
- Diagram `l30b-associativity-chart`: the eight curves. Redraws slide 50.

### `###` l30b-replacement (slide 51)

- Ideas (table: cache kind, choice): direct mapped: no choice; set associative: an invalid entry first, else choose within the set. Policies: LRU (simple for 2-way, manageable for 4-way, too hard beyond); random (about the same as LRU at high associativity). Keep the slide's hedges.
- Addition (labelled, one line): FIFO (replace the oldest arrival) is another simple policy; question `l30b-q-fifo-lru` shows a trace where it beats LRU.
- Takeaway for `##`: associativity removes conflict misses at the cost of comparators and hit time.

### `##` l30b-multilevel-caches, `###` l30b-why-l2 (slides 52, 53)

- Question: the miss penalty to DRAM is large; can another level shrink it?
- Slide 52: define **primary cache** (L1: small, fast, at the CPU), **second-level cache** (L2: larger, slower, still faster than memory, serves L1 misses); main memory serves L2 misses; L3 is common, some systems have L4.
- Lone `{slides:L30-53}`: an L1 miss that hits in L2 pays only the L2 access time; an L2 miss pays the memory access. Design goals as a two-row table: L1 optimises hit time (to keep the clock short); L2 optimises miss rate (to cut memory accesses). Slide's line: L2 lets L1 "go for speed".
- Diagram `l30b-two-level-cache`: CPU, L1, L2, memory with the two penalties (10 cycles and 100 cycles from the example) on the arrows. Place after the example's collected result, or label penalties only by name if placed here.

### `###` l30b-two-level-example (slides 54, 55)

- Given: 500 MHz, base CPI 1.0, memory access 200 ns, miss rate 5% (per instruction); L2 access 20 ns, miss rate to memory 2% (global).
- Working (brief section 7):
  1. Clock cycle: $1 / 500\,\text{MHz} = 2$ ns.
  2. Memory penalty: $200 / 2 = 100$ cycles.
  3. One level: CPI $1.0 + 0.05 \times 100 = 1.0 + 5.0 = 6.0$.
  4. L2 penalty: $20 / 2 = 10$ cycles.
  5. Two levels: CPI $1 + 0.05 \times 10 + 0.02 \times 100 = 1 + 0.5 + 2.0 = 3.5$.
  6. Speedup $6.0 / 3.5 = 1.71$.
  - Check (the slide's second route): $1 + (0.05 - 0.02) \times 10 + 0.02 \times (100 + 10) = 1 + 0.3 + 2.2 = 3.5$. It counts the L2 access inside the memory penalty for the 2% that miss in L2; both routes agree because $0.05 \times 10 = 0.03 \times 10 + 0.02 \times 10$.
- Widget: `:::widget cache-performance preset=l30-54`.
- Pitfall: using 5% for the L2 term (it must be the 2% that miss in both levels).

### `###` l30b-local-global (slide 56)

- Define **local miss rate** (misses in this cache / accesses to this cache) and **global miss rate** (misses in this cache / accesses made by the CPU). Slide: the global rate matters for overall performance; the local rate judges the L2. Define **AMAT** (average memory access time): hit time (L1) + miss rate (L1) × miss penalty (L1), where miss penalty (L1) = hit time (L2) + miss rate (L2) × miss penalty (L2) (local rate in the inner term).
- Worked (brief section 7): 1000 references, 40 L1 misses, 20 L2 misses; L1 hit 1 cycle, L2 hit 10 cycles, L2 miss 100 cycles.
  1. L1 local = global: $40 / 1000 = 4\%$.
  2. L2 local: $20 / 40 = 50\%$.
  3. L2 global: $20 / 1000 = 2\%$.
  4. AMAT $= 1 + 0.04 \times (10 + 0.5 \times 100) = 1 + 0.04 \times (10 + 50) = 1 + 0.04 \times 60 = 1 + 2.4 = 3.4$ cycles.
  - Check: $0.04 \times 0.5 = 0.02$, the global L2 rate.
- Wording note: slide 56 says "For 1000 instructions" but divides by 1000 to get a miss rate per access; read it as 1000 memory references (one access per instruction would make the two the same).
- Widget: `:::widget cache-performance preset=l30-56`.

### `###` l30b-real-caches (slides 57, 58)

- Slide 57: Intel Nehalem, 4 cores; per core 32 KB L1 I-cache, 32 KB L1 D-cache, 512 KB L2.
- Lone `{slides:L30-58}`: the comparison as a Markdown table (brief: "as a table"; no diagram): level, Nehalem, AMD Opteron X4: L1 I 32 KB, 64-byte blocks, 4-way, approx LRU, hit time n/a; 32 KB, 64-byte, 2-way, LRU, 3 cycles. L1 D 32 KB, 64-byte, 8-way, approx LRU, write-back/allocate, n/a; 32 KB, 64-byte, 2-way, LRU, write-back/allocate, 9 cycles. L2 (per core) 512 KB, 64-byte, 8-way, approx LRU, write-back/allocate, n/a; 512 KB, 64-byte, 16-way, approx LRU, write-back/allocate, n/a. L3 (shared) 8 MB, 64-byte, 16-way, n/a, write-back/allocate, n/a; 2 MB, 64-byte, 32-way, replaces the block shared by fewest cores, write-back/allocate, 32 cycles. Say "n/a means the slide gives no data". Define write-allocate in one clause (on a write miss the block is brought into the cache: addition, labelled).
- One computed line to tie it to set associativity: Nehalem L1 D: $32\text{K} / 64 = 512$ blocks, $512 / 8 = 64$ sets (keep the full field split for question `l30b-q-real-split`).

### `##` l30b-three-cs (slides 59, 60)

- Question: why does a miss happen, and which design change cures which kind?
- Define the **3Cs** with the slide's tests in brackets: **compulsory** (first reference, cold start; misses even an infinite cache would have); **capacity** (the cache is too small, blocks are thrown out and fetched again; misses of a fully associative cache of the same size); **conflict** (too many blocks map to one set; also collision or interference misses; the extra misses of an N-way cache over a fully associative one of the same size). Fourth C, **coherence**: multiprocessors, not in this course part.
- Small case (reuse slide 45 to 48 results, no new trace): the 3 misses of the fully associative run are compulsory (three distinct blocks); direct mapped had 5, so its 2 extra misses are conflict misses; 2-way had 4, so 1 conflict miss.
- Lone `{slides:L30-60}`: the trade-off table, as on the slide: increase cache size: fewer capacity misses, may increase access time; increase associativity: fewer conflict misses, may increase access time; increase block size: fewer compulsory misses, larger miss penalty.

### `##` l30b-optimisations, `###` l30b-victim-cache (slides 61, 62)

- Question: can a direct mapped cache keep its fast hit and still avoid conflict misses?
- Define **victim cache**: a small fully associative buffer that holds blocks recently thrown out of the cache; on a miss, check it before going down. Slide numbers: Jouppi (1990): a 4-entry victim cache removed 20% to 95% of conflict misses for a 4 KB direct mapped data cache; used in Alpha and HP machines.
- Lone `{slides:L30-62}`: the architecture: CPU address to the tag and data arrays and to the victim cache's comparator; write buffer; lower level memory.
- Diagram `l30b-victim-cache`: slide 62 redrawn (victim cache beside the data array, its comparator).

### `###` l30b-prefetching (slide 63)

- Define **hardware prefetching**: fetch blocks before they are asked for. Alpha 21064 fetches 2 blocks on a miss; the extra block goes into a **stream buffer**; on a miss, check the stream buffer. Data too: Jouppi: 1 data stream buffer caught 25% of the misses of a 4 KB cache, 4 streams 43%; Palacharla and Kessler: 8 streams caught 50% to 70% of the misses of two 64 KB 4-way caches (scientific programs). Condition (slide): prefetching relies on spare memory bandwidth.

### `###` l30b-read-priority (slide 64)

- Ideas: with write through and a write buffer, a read miss may want a word that is still waiting in the buffer (a RAW conflict with memory). Waiting for the buffer to empty can raise the read miss penalty (old MIPS 1000: by 50%). Better: check the buffer's contents; if no conflict, let the read go first.
- Define **dirty block** (a block changed in a write-back cache and not yet written to memory: the slide uses the word without defining it). Write back: on a read miss that replaces a dirty block, copy the dirty block to a write buffer, do the read, then the write: the CPU restarts sooner.
- Small case: write buffer holds address 0x100 (new value 7); a read miss on 0x100 must take 7 from the buffer, not the old memory value.

### `###` l30b-early-restart (slide 65)

- Define **early restart** (send the requested word to the CPU as soon as it arrives) and **critical word first** (fetch the requested word first; also wrapped fetch, requested word first). Slide hedges: generally useful only for large blocks; with spatial locality the next word is often wanted soon, so the benefit of early restart is "not clear".
- Small case for the timeline (notes' own; question `l30b-q-critical-word` uses other numbers): 4-word block, first word after 10 cycles, then one word per cycle; requested word 2: normal 13, early restart 12, critical word first 10. Show: words arrive at 10, 11, 12, 13.
- Diagram `l30b-critical-word-first`: three timelines of the block fill with the CPU restart point marked. Notes' drawing (brief must-exist).

### `###` l30b-non-blocking (slide 66)

- Define **non-blocking cache** (lockup-free): it keeps serving hits during a miss. Needs: F/E bits on registers or out-of-order execution (addition, one clause: full/empty bits that mark whether a register's value has arrived), multi-bank memories. **Hit under miss** lowers the effective penalty; **miss under miss** (hit under multiple miss) overlaps misses, which makes the controller much more complex and needs multiple banks. Pentium Pro: 4 outstanding misses.
- Diagram `l30b-hit-under-miss`: a timeline: a load misses at cycle 0 and waits; two later loads hit and complete during the wait. Notes' drawing.

### `###` l30b-way-prediction (slide 67)

- Define **way prediction**: in a set associative cache, guess which way holds the block and check only that tag first; right: fast hit; wrong: a second access checks the other ways. Goals: lower access time and power, hit rate kept.
- Diagram `l30b-way-prediction`: a 4-way set with the predicted way's comparator active and the other three idle; a second-cycle arrow for a wrong guess.

### `###` l30b-inclusive-exclusive (slide 68)

- Define **inclusive** (every block in L1 is also in L2) and **exclusive** (a block is in L1 or L2, not both).
- Walk the slide's two panel rows as steps:
  - Inclusive: (a) empty; (b) read X misses: X installed in L1 and L2; (c) read Y misses: Y in both; (d) evict X from L1: X stays in L2; (e) evict Y from L2: **back invalidation** removes Y from L1 too.
  - Exclusive: (a) empty; (b) X installed in L1 only; (c) Y in L1 only; (d) evict X from L1: X is placed in L2.
- Tie to part14's slide 3 statement ("every level is a subset of the lower level"): that is the inclusive case.
- Diagram `l30b-inclusive-exclusive`: the two step rows. Redraws slide 68.
- Takeaway for `##` (a short table, one home): technique, what it reduces (miss rate, miss penalty or hit time), its cost.

## Questions of the writer's own (12)

| Id | Placed after (marker) | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l30b-q-four-way-split` | `l30b-k-way-organisation` (L30-40) | The slide 37 machine (2K words, 64K words, 4-word blocks) as 4-way and as 8-way: fields, comparators, total tag storage; compare with 2-way and fully associative. | Two new degrees, plus tag storage. | 4-way: $512 / 4 = 128$ sets, set 7, tag $16 - 7 - 2 = 7$; 4 comparators; $512 \times 7 = 3584$ tag bits. 8-way: 64 sets, set 6, tag 8; 8 comparators; $512 \times 8 = 4096$. (2-way $512 \times 6 = 3072$; fully associative $512 \times 14 = 7168$.) |
| `l30b-q-real-split` | `l30b-real-caches` (L30-58) | 32-bit byte addresses. Field split of the Nehalem L1 D-cache (32 KB, 64-byte blocks, 8-way) and the Opteron L1 D-cache (2-way). | Byte addresses with real parameters. | Nehalem: offset $2^6 = 64$: 6; blocks $32768 / 64 = 512$; sets $512 / 8 = 64$: 6; tag $32 - 6 - 6 = 20$. Opteron: sets $512 / 2 = 256$: 8; tag $32 - 8 - 6 = 18$. |
| `l30b-q-fifo-lru` | `l30b-replacement` (L30-51) | Slide 45's trace 0, 8, 0, 6, 8 on the 2-way cache with FIFO instead of LRU. Misses, and why it differs. | FIFO against LRU (the slides use LRU only). | 0 M; 8 M; 0 H (FIFO order unchanged, 0 still oldest); 6 M replaces 0; 8 H: 3 misses against LRU's 4. LRU kept 0 because it was just used, and lost 8, which came back. |
| `l30b-q-three-cs` | `l30b-three-cs` (L30-59) | Four 1-word blocks; block addresses 1, 5, 9, 1, 5, 13, 9. Misses for direct mapped, 2-way LRU and fully associative LRU; classify the direct mapped misses. | All four blocks fall in one entry and one set. | Direct mapped (all mod 4 = 1): 7 misses. 2-way (all mod 2 = 1, one set): 7 misses. Fully associative: 1, 5, 9 M, 1 H, 5 H, 13 M, 9 H: 4 misses. Direct mapped: 4 compulsory, 0 capacity, 3 conflict. |
| `l30b-q-capacity` | `l30b-three-cs` (L30-59) | Four-block fully associative cache, LRU; blocks 0, 1, 2, 3, 4, 0, 1. Misses and their classes. | Capacity misses (none in the text). | All 7 miss: 4 evicts 0, 0 evicts 1, 1 evicts 2. Compulsory 5 (blocks 0 to 4), capacity 2 (the second 0 and 1), conflict 0 (it is fully associative). |
| `l30b-q-local-to-global` | `l30b-two-level-example` (L30-55) | 1 GHz, base CPI 1.2, memory 100 ns, L1 misses 4% per instruction; an L2 of 10 ns whose local miss rate is 25%. CPI with one and with two levels; speedup. | Local L2 rate converted to global first. | Cycle 1 ns; penalty 100 cycles; one level $1.2 + 0.04 \times 100 = 5.2$. L2 10 cycles; global $0.04 \times 0.25 = 0.01$; CPI $1.2 + 0.04 \times 10 + 0.01 \times 100 = 1.2 + 0.4 + 1.0 = 2.6$; speedup $5.2 / 2.6 = 2.0$. |
| `l30b-q-amat-three-levels` | `l30b-local-global` (L30-56) | L1 hit 1 cycle, miss 5%; L2 hit 10, local miss 40%; L3 hit 30, local miss 25%; memory 200 cycles. AMAT and the global miss rates of L2 and L3. | Three levels, nested. | Inner: $30 + 0.25 \times 200 = 80$; $10 + 0.4 \times 80 = 42$; AMAT $1 + 0.05 \times 42 = 1 + 2.1 = 3.1$ cycles. Global L2 $0.05 \times 0.4 = 2\%$; L3 $0.02 \times 0.25 = 0.5\%$. |
| `l30b-q-block-size-tradeoff` | `l30b-three-cs` (L30-60) | 1 KB cache: miss rate 22% with 16-byte blocks, 18.5% with 64-byte blocks. Memory as part14's one-word-wide model: 1 cycle address, 15 cycles per word access, 1 cycle per transfer, 4-byte words. Stall cycles per access for each block size. | Block-size gain against penalty growth. | 16 bytes: penalty $1 + 4 \times 15 + 4 \times 1 = 65$; $0.22 \times 65 = 14.3$. 64 bytes: $1 + 16 \times 15 + 16 \times 1 = 257$; $0.185 \times 257 = 47.5$. The larger block is worse here. |
| `l30b-q-victim-trace` | `l30b-victim-cache` (L30-62) | 4-block direct mapped cache with a 1-entry victim cache; blocks 0, 4, 0, 4, 0. Misses to memory with and without the victim cache. | Victim cache swapping (text describes it only). | Without: 5 misses (0 and 4 share entry 0). With: 0 M; 4 M (0 moves to the victim cache); 0 victim hit (swap); 4 victim hit; 0 victim hit: 2 memory misses. |
| `l30b-q-critical-word` | `l30b-early-restart` (L30-65) | 8-word block; first word 20 cycles after the request, then one word every 2 cycles; the CPU wants word 5 (counting from 0). When does the CPU restart: normal, early restart, critical word first? | Timeline with a mid-block word. | Words arrive at $20 + 2k$ for the k-th word, k = 1 to 8: 22 to 36. Normal 36; early restart (in order, word 5 is the 6th) $20 + 2 \times 6 = 32$; critical word first 22. |
| `l30b-q-way-prediction` | `l30b-way-prediction` (L30-67) | 4-way cache with way prediction: right guesses 85% of hits take 1 cycle; wrong guesses take 2. Average hit time, and tag comparisons per hit. | Way prediction in numbers. | $0.85 \times 1 + 0.15 \times 2 = 0.85 + 0.30 = 1.15$ cycles. Comparisons: 1 on a right guess, $1 + 3 = 4$ on a wrong one; average $0.85 \times 1 + 0.15 \times 4 = 0.85 + 0.6 = 1.45$, against 4 without prediction. |
| `l30b-q-inclusive-capacity` | `l30b-inclusive-exclusive` (L30-68) | Nehalem per core: 32 KB L1 I, 32 KB L1 D, 512 KB L2. Distinct data the L1s and L2 can hold together if L2 is inclusive, and if exclusive. What happens to a block in L1 when an inclusive L2 evicts it? | Capacity consequence of the policy. | Inclusive: 512 KB (L1 contents are copies). Exclusive: $32 + 32 + 512 = 576$ KB. Back invalidation removes it from L1. |

## Diagrams (13)

`l30b-dm-conflict` (s35, notes' drawing), `l30b-fa-organisation` (s36, s38), `l30b-sa-organisation` (s39, s41), `l30b-associativity-spectrum` (s43, s44), `l30b-associativity-traces` (s45 to s48), `l30b-four-way-hardware` (s49), `l30b-associativity-chart` (s50), `l30b-two-level-cache` (s52 to s55), `l30b-victim-cache` (s61, s62), `l30b-critical-word-first` (s65, notes'), `l30b-hit-under-miss` (s66, notes'), `l30b-way-prediction` (s67), `l30b-inclusive-exclusive` (s68). Slides 57 and 58 are a Markdown table. Hues, said once: green = hit or new entry (as on slides 46 to 48), red = miss or eviction, blue = searched entries.

## Quick Revision `l30b-rev-associativity`

- Card 1 "Address splits for 2K words, 64K words, 4-word blocks": fully associative ==14 / 2==; 2-way ==6 / 8 / 2==; slide 49's 4-way ==22 / 8 / 2==.
- Card 2 "Associativity example": misses direct mapped ==5==, 2-way LRU ==4==, fully associative ==3==; more associativity: ==fewer conflict misses==, ==longer hit time==.
- Card 3 "Two levels": CPI ==6.0== against ==3.5==, speedup ==1.71==; L2 local ==50%==, global ==2%==, AMAT ==3.4== cycles.
- Card 4 "3Cs and fixes" (table): compulsory: ==larger blocks== (cost: miss penalty); capacity: ==larger cache==; conflict: ==more associativity== or a ==victim cache==.

## Terms to curate (about 22)

fully associative cache; set associative cache (n-way set associative); set; way; associativity; LRU (least recently used); random replacement; primary cache (L1); second-level cache (L2); local miss rate; global miss rate; AMAT (average memory access time); compulsory miss (cold start miss); capacity miss; conflict miss (collision miss); coherence miss; victim cache; hardware prefetching (stream buffer); dirty block; early restart; critical word first; non-blocking cache (lockup-free cache); hit under miss; way prediction; inclusive cache; exclusive cache; back invalidation. Pick the 25 most used; do not curate part14's terms.

## Links within page B

`l30a-direct-mapped-cache`, `l30a-cache-performance`, `l30a-memory-hierarchy`. Later parts may link `l30b-set-associative-mapping`, `l30b-multilevel-caches`.

## Slide issues to report (not in the brief)

- L30-56: "For 1000 instructions" is used as 1000 memory references (miss rate per access).
- L30-55: the slide's second route counts the L2 access inside the memory penalty; it agrees with the first route by algebra, not by a second measurement.
- L30-45 to L30-48: with FIFO the same trace gives 3 misses on the 2-way cache, fewer than LRU's 4 (a useful contrast; not an error).
- L30-64 uses "dirty block" without a definition; L30-66's "F/E bits" are not explained on the slides.
