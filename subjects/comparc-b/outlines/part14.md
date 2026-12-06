# Outline: part14, L30 slides 1 to 34 (prefix `l30a-`)

Writer: read `outlines/READABILITY.md`, this outline, then the brief (sections 3, 4, 4a, 5, 6, 7, 8, 9). Topics: t51, t52, t53, t54. Fixed ids to create exactly: `l30a-direct-mapped-cache` (slides 11 to 21), `l30a-cache-performance` (slides 30 to 34). Part15 (slides 35 to 69) is written in the same wave and links to both; it teaches associativity, multilevel caches, AMAT, the 3Cs: do not start any of that here.

Memory is new on this page: teach SRAM, DRAM and caches from zero. CPI and the performance equation are known from page A (restate in words: CPU time = instruction count × CPI × clock cycle time). Brief section 5 names: say once that the slides use "block" and "line" for the same thing (slide 10 "cache line", slide 12 "block") and use **block** for the data unit and **line** only when quoting a slide's field name; say "miss penalty in cycles" or "in ns" every time, converting on its own line.

Verified results (brief section 7) for slides 19, 28, 29, 31 to 34 are fixed; recompute them yourself, keep the L30-34 erratum.

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Memory Hierarchy (slides 1 to 34) | `l30a-memory-hierarchy` | 1 (heading), 2 (lone before the agenda paragraph) | t51 |
| `##` The Memory Hierarchy and Locality | `l30a-hierarchy` | 3 | t51 |
| `###` Why a Hierarchy | `l30a-why-hierarchy` | 3 | t51 |
| `###` Locality | `l30a-locality` | 4 | t51 |
| `###` DRAM and SRAM | `l30a-dram-sram` | 5 (heading), 6 (lone) | t51 |
| `##` Caches and Mapping | `l30a-cache-basics` | 7 | t52 |
| `###` The Cache and Its Design Parameters | `l30a-cache-parameters` | 7 (heading), 8 (lone) | t52 |
| `###` Why a Mapping Function | `l30a-mapping-function` | 9 (heading), 10 (lone) | t52 |
| `##` The Direct Mapped Cache | `l30a-direct-mapped-cache` (fixed) | 11 | t52 |
| `###` Block Address Modulo Number of Blocks | `l30a-modulo-mapping` | 11 | t52 |
| `###` Tracing an 8-Block Cache | `l30a-dm-trace` | 12 (heading), range `L30-13..17` alone before the trace table | t52, t53 |
| `###` Splitting the Address: Tag, Line, Word | `l30a-address-split` | 18 (heading), 19 (lone) | t52 |
| `###` MIPS-Style Address Subdivision | `l30a-mips-subdivision` | 20 (heading), 21 (lone) | t52 |
| `##` Hits, Misses and Write Policies | `l30a-hits-misses` | 22 | t53 |
| `###` Hit and Miss Terms | `l30a-hit-miss-terms` | 22 | t53 |
| `###` Handling a Read Miss | `l30a-read-miss` | 23 | t53 |
| `###` Write Through and Write Back | `l30a-write-policies` | 24 | t53 |
| `##` Larger Blocks | `l30a-larger-blocks` | 25 | t53 |
| `###` Multiword Blocks | `l30a-multiword-blocks` | 25 (heading), 26 (lone) | t53 |
| `###` Miss Rate against Block Size | `l30a-block-size-miss-rate` | 27 | t53 |
| `###` Counting the Bits of a Cache | `l30a-cache-bits` | 28 | t52 |
| `###` Memory Organisation and the Miss Penalty | `l30a-memory-bandwidth` | 29 | t54 |
| `##` Cache Performance | `l30a-cache-performance` (fixed) | 30 | t54 |
| `###` Memory Stall Cycles | `l30a-stall-cycles` | 30 | t54 |
| `###` Worked Example: Perfect Cache, Lower CPI, Faster Clock | `l30a-performance-example` | 31 (heading), 32, 33, 34 (lone each) | t54 |
| `##` Quick Revision: Memory Hierarchy and Direct Mapped Caches | `l30a-rev-memory-hierarchy` | none | |

- No skips in 1 to 34.

## Section plans

### `#` l30a-memory-hierarchy (slides 1, 2)

- Question for the reader: the pipeline assumed every memory access takes one cycle; real main memory takes tens of cycles. How does the processor still get data fast?
- Opening (C1): one small case: main memory of 100 cycles against a 1-cycle pipeline stage (label the numbers as an illustration), so every load would stall.
- Lone `{slides:L30-2}`: the agenda in words: the hierarchy, cache organisation and mapping, cache performance (hit ratio, access time, write policy), multilevel caches (the last is part15: link `l30b-memory-hierarchy`).

### `##` l30a-hierarchy, `###` l30a-why-hierarchy (slide 3)

- Question: why not one big fast memory?
- Ideas: users want memory large and fast; fast memory is expensive; the hierarchy makes it seem they have both. Define **memory hierarchy**: levels from small, fast and costly near the CPU to large, slow and cheap far away (slide's box: it balances speed, cost and capacity). The unit copied between levels is a block (slide's left picture).
- Slide points kept at strength: "Hierarchy is inclusive, every level is a subset of the lower level" (true of the hierarchy as the slide presents it; part15, slide 68, shows exclusive levels: link `l30b-memory-hierarchy`); "Performance depends on hit rates" (hit rate is defined at slide 22: give a one-clause gloss here: the fraction of accesses found in the faster level).
- Diagram `l30a-hierarchy-pyramid`: the pyramid with Level 1 to Level n, an arrow "distance from the CPU in access time" and the width "size". Add per level only qualitative labels (faster, smaller, costlier per bit at the top); any typical numbers are an addition and labelled so. Redraws slide 3.

### `###` l30a-locality (slide 4)

- Question: why does keeping a small copy help at all?
- Define **temporal locality** (an item used now will tend to be used again soon) and **spatial locality** (items near it will tend to be used soon); locality is the principle that makes the hierarchy a good idea.
- Small case with an access trace (notes' own): a loop `for (i = 0; i < 4; i++) sum += a[i];` touches the loop instructions every iteration (temporal) and `a[0]`, `a[1]`, `a[2]`, `a[3]` at consecutive addresses (spatial).
- Diagram `l30a-locality-trace`: addresses against time for that loop: a horizontal band of instruction addresses repeated (temporal) and a staircase of data addresses (spatial). Notes' drawing (brief must-exist).

### `###` l30a-dram-sram (slides 5, 6)

- Question: what are the two memory technologies and which goes where?
- Table (slide 5): technology, how a bit is stored, transistors per bit, speed, use: DRAM: charge on a capacitor, must be refreshed (hence "dynamic"), 1 transistor, 5 to 10 times slower than SRAM, main memory; SRAM: a pair of inverting gates, keeps its value while powered (hence "static"), 6 transistors, very fast, cache.
- Lone `{slides:L30-6}`: the SRAM cell: two cross-connected inverters form a latch (a 1-bit memory: page A's flip-flop idea, restate); transistors T1, T2 connect nodes X and Y to the bit lines b and b' when the word line is high. Word line at ground: T1, T2 off, the latch keeps its state. Read: raise the word line; the sense/write circuits watch b and b'. Write (one clause, addition if the slide's text stops at read): drive b and b' to the new value and raise the word line.
- Diagram `l30a-sram-cell`: the six transistors as two inverters plus T1, T2, word line, b, b'. Redraws slide 6.
- Takeaway for `##`: the fast, small level is SRAM; the big level is DRAM; locality decides what to keep in the small one.

### `##` l30a-cache-basics, `###` l30a-cache-parameters (slides 7, 8)

- Question: where does the cache sit and what must a designer choose?
- Define **cache**: a small amount of fast memory between the CPU and main memory (slide 7); words move between CPU and cache, blocks between cache and memory.
- Diagram `l30a-cache-position`: CPU, cache, main memory, with "word" and "block" arrows. Redraws slide 7.
- Lone `{slides:L30-8}`: the six design parameters as a table (parameter, the question it answers, where these notes treat it): mapping function (where may a block go: this part and part15), total size (small enough for cost, large enough for a low average access time), block size (`l30a-larger-blocks`), number of caches (part15, multilevel), replacement algorithm (part15), write policy (`l30a-write-policies`).

### `###` l30a-mapping-function (slides 9, 10)

- Question: memory has far more blocks than the cache has places; which place does a block get?
- Slide 9: the cache makes memory appear faster; we need a mapping because the cache is smaller, and the processor does not know the cache exists. Define **mapping function** (the rule that says which cache place a memory block may use).
- Lone `{slides:L30-10}`: the three questions (is the item in the cache, where, what if not); the table: with $m$ lines and $2^s$ memory blocks, line 0 holds blocks $0, m, 2m, \dots, 2^s - m$; line 1 holds $1, m + 1, \dots, 2^s - m + 1$; line $m - 1$ holds $m - 1, 2m - 1, \dots, 2^s - 1$. Instance: $m = 8$: line 1 holds blocks 1, 9, 17, ... State the slide's "line" here once (block and line are the same thing).

### `##` l30a-direct-mapped-cache, `###` l30a-modulo-mapping (slide 11)

- Question: what is the simplest mapping?
- Define **direct mapped cache**: each block has exactly one place: (block address) modulo (number of blocks in the cache).
- Instance from slide 11 (checked on the image): an 8-block cache (000 to 111) and 32 memory blocks. The grey blocks 00001, 01001, 10001, 11001 (1, 9, 17, 25) go to cache block 001: $1 \bmod 8 = 1$, $9 \bmod 8 = 1$, $17 \bmod 8 = 1$, $25 \bmod 8 = 1$. The orange blocks 00101, 01101, 10101, 11101 (5, 13, 21, 29) go to 101: $5 \bmod 8 = 5$, $13 \bmod 8 = 5$, $21 \bmod 8 = 5$, $29 \bmod 8 = 5$.
- The modulo shortcut: with $2^k$ blocks, the modulo is the low $k$ bits of the block address (here the last 3 bits: 001 or 101). Then the high bits (00, 01, 10, 11) are what tells the four grey blocks apart: the tag, defined in the next subsection.
- Diagram `l30a-modulo-mapping`: the 8-block cache and the 32 memory blocks, grey arrows into 001 and orange arrows into 101. Redraws slide 11. Hue note: grey and amber (the slide's orange) as on the slide.

### `###` l30a-dm-trace (slides 12 to 17)

- Given: 8 blocks, 1 word per block, direct mapped, all invalid at first (slide 12's table: Index, V, Tag, Data). Define **valid bit** (V: does this entry hold real data?) and **tag** (the high address bits stored with the block, telling which memory block is there) before the trace.
- Method: index = low 3 bits of the word address; tag = the 2 high bits; hit if V = Y and the tags match; on a miss, load the block and set V and the tag.
- Trace table (one row per reference; columns: word address, binary, index, tag, hit or miss, why, and the changed entry): narrate rows 1 and 2.
  1. 22 = 10 110: index 110 invalid: miss; entry 110 gets tag 10, Mem[10110] (slide 13).
  2. 26 = 11 010: index 010 invalid: miss; tag 11 (slide 14).
  3. 22: index 110 valid, tag 10 = 10: hit (slide 15).
  4. 26: hit (slide 15).
  5. 16 = 10 000: miss (slide 16).
  6. 3 = 00 011: miss (slide 16).
  7. 16: hit (slide 16).
  8. 18 = 10 010: index 010 holds tag 11: miss; replace with tag 10, Mem[10010] (slide 17).
  - Collected: 5 misses (22, 26, 16, 3, 18), 3 hits; hit rate $3 / 8 = 37.5\%$. Final table as on slide 17.
  - Check: count compulsory first touches: 22, 26, 16, 3, 18 are five different blocks, so at least 5 misses; no other miss happened, so no block was replaced before reuse except 26 by 18 (after 26's last use).
- Diagram `l30a-dm-trace`: the cache table after the last reference with each entry's arrival step marked. Place after the collected result.
- Widget: `:::widget cache-trace preset=l30-13`. Try-line idea: step to reference 8 and watch entry 010 change its tag.
- Pitfall: "26 and 18 both end in 10, so 18 hits": the index matches, the tag does not.

### `###` l30a-address-split (slides 18, 19)

- Question: how is an address cut into fields in general?
- Slide 18: least significant $w$ bits name the word (or byte) inside a block; the most significant $s$ bits name the memory block; the $s$ bits split into a line field of $r$ bits and a tag of $s - r$ bits. Define **offset** (here: word field), **line field** (index), **tag**.
- Lone `{slides:L30-19}`: Exercise 1 worked (Recipe N). Given: $2^{16}$ bytes, byte addressable, 8-byte blocks, 32 lines, direct mapped.
  1. Address width: $2^{16}$ bytes, so 16 bits.
  2. Offset: $2^3 = 8$, so 3 bits.
  3. Line: $2^5 = 32$, so 5 bits.
  4. Tag: $16 - 5 - 3 = 8$ bits.
  5. 0001 0001 0001 1011: tag 0001 0001 = 0x11; line 00011 = 3; byte 011 = 3.
  6. 1100 0011 0011 0100: tag 0xC3; line 00110 = 6; byte 100 = 4.
  7. 1110 0011 0011 0101: tag 0xE3; line 00110 = 6; byte 101 = 5.
  - Check: re-join each tag, line and byte and compare with the address (for example 1100 0011 | 00110 | 100).
  - Answer: the format is 8 / 5 / 3; lines 3, 6, 6. The last two share line 6 with different tags: they cannot both be in the cache at once (brief's point; the slide gives no answer).
- Widget: `:::widget cache-address preset=l30-19`. Try-line idea: type the other two addresses with `addr` and compare their lines.

### `###` l30a-mips-subdivision (slides 20, 21)

- Question: what does the hardware of a real direct mapped cache look like?
- Slide 20 (MIPS style, 1024 one-word blocks, 32-bit address): bits 1 to 0 byte offset (ignored: the cache returns whole words); bits 11 to 2 index ($2^{10} = 1024$); bits 31 to 12 tag ($32 - 10 - 2 = 20$). The index selects one entry; its stored tag is compared with the address tag; hit = valid AND equal. Data 32 bits.
- Answer the slide's question "what kind of locality are we taking advantage of?": temporal only, because each block holds one word, so a neighbour word is never brought in with it.
- Lone `{slides:L30-21}`: DECStation 3100 (MIPS R2000): 16K one-word blocks: $16\text{K} = 2^{14} = 16384$, so index 14 bits (15 to 2), tag $32 - 14 - 2 = 16$ bits (31 to 16). Data capacity $16384 \times 4 = 65536$ bytes = 64 KB.
- Comparison table (slide 20 against slide 21): blocks, index bits, tag bits, data capacity, bits per entry ($32 + 20 + 1 = 53$ and $32 + 16 + 1 = 49$).
- Diagram `l30a-mips-subdivision`: address fields, the indexed table (Valid, Tag, Data), the comparator and the AND giving Hit. Redraws slide 20 (slide 21 differs only in the widths: say so in the note).
- Widgets: `:::widget cache-address preset=l30-20`; inline `#try:cache-address?preset=l30-21`.
- Takeaway for `##`: a direct mapped address is tag | index | offset; one comparator decides the hit.

### `##` l30a-hits-misses, `###` l30a-hit-miss-terms (slide 22)

- Question: what words describe a cache's behaviour and its cost?
- Define, in a table (term, meaning, instance from the slide 13 to 17 trace): **block** (the unit moved between two adjacent levels), **hit**, **miss**, **hit rate** (3/8), **miss rate** ($1 - $ hit rate $= 5/8$), **hit time** (time to find it is a hit plus deliver), **miss penalty** (time to find it is a miss, replace the block from the lower level, deliver it). Slide's framing: always two adjacent levels, upper and lower.
- Note: miss penalty can be counted in clock cycles or in ns; these notes always say which.

### `###` l30a-read-miss (slide 23)

- Question: what happens on a read miss?
- Read hit: nothing special. Instruction cache read miss as a steps card (slide's four steps): send PC − 4 to memory (the PC was already incremented in fetch), read and wait (stall on read), write the cache entry, restart the instruction at fetch. Small case: the instruction at 0x0040 0010 misses; the PC already holds 0x0040 0014; the address sent is $0x0040\,0014 - 4 = 0x0040\,0010$.
- Data cache read miss: similar; to cut the penalty the processor may continue until the word is actually used: "stall on use" (contrast with "stall on read").

### `###` l30a-write-policies (slide 24)

- Question: when the CPU writes, memory and cache can disagree; how is that handled?
- Define **write through**: on a write hit, write cache and memory; on a write miss, write the word into cache and memory, no read needed (1-word blocks). It is slow because every write goes to memory. Define **write buffer**: words wait there to be written; the processor continues until the buffer is full; a slot frees when its word reaches memory; the DEC 3100 buffer holds 4 words.
- Define **write back**: write only the cache; write the block to memory when it is replaced; more efficient, more complex.
- Small case with numbers (notes' own): a program writes the same word 10 times, then the block is replaced: write through sends 10 words to memory, write back 1 block. (Keep the full traffic count for question l30a-q-write-traffic: here state only the 10 against 1 block.)
- Diagram `l30a-write-policies`: two panels: write through with a 4-entry write buffer between cache and memory; write back with the block going to memory only on replacement. Redraws the content of slide 24 (brief must-exist).
- Takeaway for `##`: misses cost the miss penalty; writes cost memory traffic, softened by a write buffer or avoided by write back.

### `##` l30a-larger-blocks, `###` l30a-multiword-blocks (slides 25, 26)

- Question: how does a cache use spatial locality?
- Slide 25: 4K blocks of 4 words: bits 1 to 0 byte offset, bits 3 to 2 **block offset** (which word of the block, $2^2 = 4$), bits 15 to 4 index ($2^{12} = 4096$), bits 31 to 16 tag ($32 - 12 - 2 - 2 = 16$). A multiplexor picks the word. Data $4096 \times 16 = 65536$ bytes = 64 KB (same capacity as the DECStation).
- Diagram `l30a-multiword-cache`: slide 25 redrawn (four 32-bit words per entry and the multiplexor).
- Widget: `:::widget cache-address preset=l30-25`.
- Lone `{slides:L30-26}`: replacement with multiword blocks: a read miss reads the whole block. A write miss cannot just write the word and the tag. Answer the slide's "Why?": the block has one tag and one valid bit; writing one word with the new tag would label the other three old words as belonging to the new block. Write through with multiword blocks: write hit as before; write miss: fetch the block, replace the word, write the block to cache and memory. So, unlike 1-word blocks, a write miss causes a memory read.

### `###` l30a-block-size-miss-rate (slide 27)

- Question: is a bigger block always better?
- Given (table, read from the chart; say "about"): miss rate for block sizes 4, 16, 64, 256 bytes: 1 KB about 37.5%, 22%, 18.5%, 27%; 8 KB about 16%, 10%, 7.5%, 8%; 16 KB about 11.5%, 6%, 5%, 6%; 64 KB about 5.5%, 3%, 2%, 2%; 256 KB about 2.5%, 1%, 1%, 1%.
- Slide's reasoning, each with its because: miss rate first falls (spatial locality); then, when a block is a large fraction of the cache, it may rise: few blocks, more competition, blocks thrown out before most of their words are used (thrashing). Instance: 1 KB with 256-byte blocks has $1024 / 256 = 4$ blocks. Larger blocks also mean a larger miss penalty; early restart and critical word first help (part15 teaches them: link `l30b-memory-hierarchy`).
- Diagram `l30a-block-size-chart`: the five curves. Redraws slide 27.

### `###` l30a-cache-bits (slide 28)

- Question: how many bits does a cache really need, beyond the data?
- Worked example, Exercise 2 (three parts, Recipe N lettered, values from brief section 7):
  - (a) 128 KB data, 1-word blocks, 32-bit address: blocks $128\text{K} / 4 = 32\text{K} = 2^{15}$; index 15; byte offset 2; tag $32 - 15 - 2 = 15$; bits per block $32 + 15 + 1 = 48$; total $2^{15} \times 48 = 32768 \times 48 = 1\,572\,864$ bits = 1.5 Mbit.
  - (b) 4-word blocks: blocks $128\text{K} / 16 = 8\text{K} = 2^{13}$; index 13; offset 4; tag $32 - 13 - 4 = 15$; bits per block $128 + 15 + 1 = 144$; total $8192 \times 144 = 1\,179\,648$ bits = 1.125 Mbit.
  - (c) 64 blocks of 16 bytes, byte address 1200: block address $\lfloor 1200 / 16 \rfloor = 75$; cache block $75 \bmod 64 = 11$.
  - Check: (a) data alone is $128 \times 1024 \times 8 = 1\,048\,576$ bits, and the overhead $32768 \times 16 = 524\,288$ makes the total; (b) larger blocks cut the overhead because there are fewer tags.
- Widgets: `:::widget cache-address preset=l30-28a`; inline links to `l30-28b` and `l30-28c` in the same try-line.

### `###` l30a-memory-bandwidth (slide 29)

- Question: the miss penalty depends on how fast memory delivers a block; how can the memory be organised to deliver it faster?
- Given: 4-word block; 1 cycle to send the address; 15 cycles per memory access; 1 cycle per bus transfer.
- Working (three organisations, one line each, values from brief section 7):
  1. One word wide: $1 + 4 \times 15 + 4 \times 1 = 1 + 60 + 4 = 65$ cycles.
  2. Four words wide memory and bus: $1 + 1 \times 15 + 1 \times 1 = 17$ cycles.
  3. Interleaved (four banks, one-word bus): the banks read at the same time, the bus moves the words one by one: $1 + 1 \times 15 + 4 \times 1 = 20$ cycles.
  - Check (addition, labelled): bytes per cycle $16 / 65 = 0.25$, $16 / 17 = 0.94$, $16 / 20 = 0.80$: the ranking matches.
- Define **interleaved memory** (several banks accessed in parallel, sharing a narrow bus).
- Diagram `l30a-memory-organisations`: the three organisations. Redraws slide 29.

### `##` l30a-cache-performance, `###` l30a-stall-cycles (slide 30)

- Question: how much do misses slow the program?
- Slide 30 model (reads and writes have the same miss penalty): CPU time = (execution cycles + memory stall cycles) × cycle time; hits are part of normal execution cycles; memory stall cycles = memory accesses × miss rate × miss penalty (in cycles). Define **memory stall cycles**. Two ways to improve: lower miss rate, lower miss penalty.
- Small case before the formula box: READABILITY section 4's instance (100 instructions, 2 I-misses of 40 cycles: 80 stall cycles, 0.8 per instruction) may be used here as C3, then the formula.

### `###` l30a-performance-example (slides 31 to 34)

- Given (slide 31): I-cache miss rate 2%, D-cache miss rate 4%, miss penalty 40 cycles, CPI 2 without stalls, loads and stores 36% of instructions; instruction count $I$.
- Find: (1) speedup of a perfect cache; (2) effect of CPI 1 at the same clock; (3) effect of a doubled clock with the same miss time.
- (1), lone `{slides:L30-32}`: per instruction: I-stalls $0.02 \times 40 = 0.8$; D-stalls $0.36 \times 0.04 \times 40 = 0.0144 \times 40 = 0.576$; total $0.8 + 0.576 = 1.376$; CPI $2 + 1.376 = 3.376$; ratio $3.376 / 2 = 1.688$.
- (2), lone `{slides:L30-33}`: stall cycles per instruction unchanged (same clock, same penalty in cycles): CPI $1 + 1.376 = 2.376$; ratio $2.376 / 1 = 2.376$. Slide's conclusion: the lower the CPI, the larger the share of stalls ($1.376 / 3.376 = 41\%$ against $1.376 / 2.376 = 58\%$: label as the notes' figures).
- (3), lone `{slides:L30-34}`: the penalty in ns stays the same, the cycle halves, so the penalty in cycles doubles: $2 \times 40 = 80$ cycles; stalls $0.02 \times 80 = 1.6$ and $0.36 \times 0.04 \times 80 = 1.152$; total $1.6 + 1.152 = 2.752$; CPI $2 + 2.752 = 4.752$; ratio $4.752 / 2 = 2.376$.
- Erratum right after (3) (brief section 7): slide 34 writes "Stall cycles per instruction = (I × 2% × 80) + (I × 36% × 4% × 80) = 2.752"; with the factor I that is total stall cycles; per instruction, drop I.
- Warning (claims): the 2.376 of part 3 compares the doubled-clock machine with a perfect cache at the same doubled clock; it is not the gain from doubling the clock. Do not compute the comparison with the original machine here (question l30a-q-faster-clock does it on other numbers).
- Check (1) by total cycles for $I = 1000$: $1000 \times 2 = 2000$ execution cycles; $1000 \times 0.02 = 20$ I-misses and $1000 \times 0.36 \times 0.04 = 14.4$ D-misses; stalls $(20 + 14.4) \times 40 = 34.4 \times 40 = 1376$; ratio $(2000 + 1376) / 2000 = 3376 / 2000 = 1.688$. Fails if the 36% factor is dropped or a miss rate is misapplied. (3) checks itself against (2): doubling every stall cycle doubles 1.376 to 2.752.
- Widgets: `:::widget cache-performance preset=l30-31`; inline links to `l30-33` and `l30-34`.
- Pitfall: "per instruction, data misses are 4% × 40": only 36% of instructions access data; forgetting it gives 1.6 instead of 0.576.

## Questions of the writer's own (11)

| Id | Placed after (marker) | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l30a-q-fields-to-size` | `l30a-mips-subdivision` (L30-20) | A 32-bit direct mapped cache has tag 18 bits, index 10, offset 4. Block size, number of blocks, data capacity, total bits. | Reverse direction: fields to sizes. | Block $2^4 = 16$ bytes; $2^{10} = 1024$ blocks; data $16 \times 1024 = 16$ KB; check tag $32 - 10 - 4 = 18$; total $1024 \times (128 + 18 + 1) = 1024 \times 147 = 150\,528$ bits. |
| `l30a-q-same-cache-block` | `l30a-cache-bits` (L30-28) | 64 blocks of 16 bytes. (a) Which bytes share a block with byte 1200? (b) The first three memory blocks that use cache block 11, with their byte ranges. (c) Tag of byte 1200. | Mapping read backwards from the cache block. | (a) block 75: $75 \times 16 = 1200$ to 1215. (b) 11: 176 to 191; 75: 1200 to 1215; 139: 2224 to 2239 ($139 \times 16 = 2224$). (c) $75 \div 64$: tag 1. |
| `l30a-q-pingpong-trace` | `l30a-dm-trace` (L30-13) | Word addresses 4, 12, 4, 5, 6, 5, 12, 6. (a) 8-block direct mapped, 1-word blocks: hits and misses. (b) Same capacity as 4 blocks of 2 words. | Two blocks fighting over one entry, then larger blocks catching spatial locality. | (a) M, M, M, M, M, H, M, H: 2 hits. (b) blocks 2, 6, 2, 2, 3, 2, 6, 3 at indices 2, 2, 2, 2, 3, 2, 2, 3: M, M, M, H, M, H, M, H: 3 hits. |
| `l30a-q-loop-locality` | `l30a-multiword-blocks` (L30-26) | `sum += a[i]` for i = 0 to 99, 4-byte ints, `a[0]` at a block start, cache empty and large enough. Misses on `a` with 1-word and with 4-word blocks; which locality each case uses. | Counts spatial locality (text only names it). | 1-word: 100 misses, hit rate 0% on `a`. 4-word: $100 / 4 = 25$ misses, hit rate $75 / 100 = 75\%$. Loop instructions and `sum`: temporal. |
| `l30a-q-write-traffic` | `l30a-write-policies` (L30-24) | 4-word blocks, write hit case: the program writes word 2 of one block 10 times, then reads word 3 twice, then the block is replaced. Words written to memory under write through and write back. | Write policy traffic with reads mixed in. | Write through: 10 words (one per write; the reads add none). Write back: 4 words, once, at replacement. |
| `l30a-q-write-buffer` | `l30a-write-policies` (L30-24) | 4-word write buffer; each memory write takes 20 cycles. (a) Stores arrive every 10 cycles: does the buffer prevent stalls? (b) Every 25 cycles? | Buffer filling when the arrival rate is too high. | (a) No: in 20 cycles 2 arrive and 1 leaves, so it gains 1 word per 20 cycles and fills within about $4 \times 20 = 80$ cycles; after that each store waits about $20 - 10 = 10$ cycles. (b) Yes: each write finishes before the next arrives. |
| `l30a-q-multiword-write-miss` | `l30a-multiword-blocks` (L30-26) | Write through, 4-word blocks: write to address 64 (a miss), then read address 68. Memory reads and writes, and hit or miss for the read. Compare with 1-word blocks. | Write miss on a multiword block followed by a neighbour read. | 4-word: read the block 64 to 76 (1 block read), write it to cache and memory, then 68 hits. 1-word: write the word to cache and memory (no read); 68 is another block: miss, 1 word read. |
| `l30a-q-organisations` | `l30a-memory-bandwidth` (L30-29) | 8-word block; 1 cycle address, 10 cycles access, 1 cycle per transfer. Penalty for one-word-wide, two-word-wide, and four interleaved one-word banks (assume a bank's second access starts after its first). Bytes per cycle. | More words than banks; a two-word width. | $1 + 8 \times 10 + 8 \times 1 = 89$; $1 + 4 \times 10 + 4 \times 1 = 45$; $1 + 2 \times 10 + 8 \times 1 = 29$. 32 bytes: $32/89 = 0.36$, $32/45 = 0.71$, $32/29 = 1.10$. |
| `l30a-q-which-improvement` | `l30a-performance-example` (L30-31) | Base CPI 1.2, I-miss 1%, D-miss 5%, loads and stores 30%, penalty 50 cycles. (a) CPI and perfect-cache speedup. (b) Better option: penalty 40 cycles, or D-miss 3%? | Choosing between a miss-rate and a miss-penalty fix. | (a) $0.01 \times 50 = 0.5$; $0.3 \times 0.05 \times 50 = 0.75$; CPI $1.2 + 1.25 = 2.45$; $2.45 / 1.2 = 2.04$. (b) penalty 40: $0.4 + 0.6 = 1.0$, CPI 2.2; D-miss 3%: $0.5 + 0.45 = 0.95$, CPI 2.15: the miss-rate fix wins. |
| `l30a-q-faster-clock` | `l30a-performance-example` (L30-34) | The (a) machine above at double the clock, memory time unchanged. New CPI, and how much faster than the original machine? | Compares with the original machine (the slide compares only with a perfect cache). | Penalty $2 \times 50 = 100$ cycles; stalls $1.0 + 1.5 = 2.5$; CPI 3.7; time ratio $(2.45 \times T) / (3.7 \times T / 2) = 4.9 / 3.7 = 1.32$ times faster, not 2. |
| `l30a-q-sram-dram` | `l30a-dram-sram` (L30-6) | (a) Transistors for the data bits of a 64 KB SRAM cache. (b) How many bytes of DRAM the same transistor count gives. (c) Why main memory is DRAM. | Uses the per-bit costs on numbers. | (a) $64 \times 1024 \times 8 = 524\,288$ bits, $\times 6 = 3\,145\,728$ transistors. (b) $3\,145\,728$ bits $= 393\,216$ bytes $= 384$ KB. (c) 6 times denser, cheaper per bit; slower by 5 to 10 times, which the cache hides. |

## Diagrams (13)

`l30a-hierarchy-pyramid` (s3), `l30a-locality-trace` (s4, notes' drawing), `l30a-sram-cell` (s6), `l30a-cache-position` (s7), `l30a-modulo-mapping` (s11), `l30a-dm-trace` (s12 to s17), `l30a-address-split` (s18: tag | line | word with widths $s - r$, $r$, $w$, and slide 19's 8 | 5 | 3 underneath), `l30a-mips-subdivision` (s20, s21), `l30a-write-policies` (s23, s24), `l30a-multiword-cache` (s25), `l30a-block-size-chart` (s27), `l30a-memory-organisations` (s29). That is 12; add `l30a-stall-breakdown` (a bar for each of the three cases of slides 32 to 34: base CPI and stall cycles stacked, placed after the collected results) for 13. Hues, said once: green = hit, red = miss or replacement, blue = the field or entry being read.

## Quick Revision `l30a-rev-memory-hierarchy`

- Card 1 "Technologies and locality": DRAM ==1== transistor per bit, SRAM ==6==; temporal: ==used again soon==; spatial: ==neighbours used soon==.
- Card 2 "Direct mapped address" (table): exercise 1 ==8 / 5 / 3==; slide 20 ==20 / 10 / 2==; DECStation ==16 / 14 / 2==; slide 25 ==16 / 12 / 2 / 2==; exercise 2 totals ==1.5 Mbit== and ==1.125 Mbit==, byte 1200 to cache block ==11==.
- Card 3 "Penalty and performance": organisations ==65==, ==17==, ==20== cycles; stalls per instruction ==1.376==, CPI ==3.376==, ratios ==1.688==, ==2.376==, ==2.376==.

## Terms to curate (about 22)

memory hierarchy; temporal locality; spatial locality; DRAM; SRAM; cache; block (cache line; line); mapping function; direct mapped cache; tag; index (line field); offset (byte offset; block offset; word field); valid bit; hit; miss; hit rate; miss rate; hit time; miss penalty; write through; write buffer; write back; interleaved memory; memory stall cycles. Part15 must not curate these again.

## Links within page B

`l30b-memory-hierarchy` (for slide 3's inclusion, slide 8's later parameters, slide 27's early restart). Earlier: `l21a-pipelined-hazards` only if a stall is mentioned.

## Slide issues to report (not in the brief)

- L30-3: "every level is a subset of the lower level" is the inclusive case; slide 68 later shows exclusive levels.
- L30-27: the chart has no printed values; all values are read from the chart (say "about").
