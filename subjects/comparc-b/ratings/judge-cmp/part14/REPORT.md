# Judge report: part14 (Lecture 30 Memory Hierarchy, slides 1 to 34), versions A and B

Judged against `RUBRIC.md` v3, `EXPLANATION_SPEC.md` v3, the student's model explanation (four RAID DP screenshots) and the 34 slides of `sources/`. Both files were read in full. Every slide image was opened (converted to PNG with `sips` in `render/slides/`). All 26 drawings were rendered with `qlmanage` into `render/A/` and `render/B/` and each figure note was read against its own drawing, so criterion G is scored on the drawings, not only on the notes. Every number in both versions was recomputed with a script (trace replays, field cuts, bit totals, miss penalties, CPI figures, a cycle-by-cycle write buffer simulation). Nothing was installed and no subagent was used.

Section keys used below:

| Key | `##` section | Slides |
| :- | :- | :- |
| S1 | The Memory Hierarchy and Locality (with the chapter opener) | L30-1 to L30-6 |
| S2 | Caches and Mapping | L30-7 to L30-10 |
| S3 | The Direct Mapped Cache | L30-11 to L30-21 |
| S4 | Hits, Misses and Write Policies | L30-22 to L30-24 |
| S5 | Larger Blocks | L30-25 to L30-29 |
| S6 | Cache Performance | L30-30 to L30-34 |
| QR | Quick Revision: Memory Hierarchy and Direct Mapped Caches | none |

Criteria: A idea before formalism, B worked numbers, C reasons and questions, D source points, E language, F economy, G figures.

## Findings that hold for both versions

- **Numbers.** No number failed recomputation in either version. Checked values include: trace M M H H M M H M (5 misses, 3 hits); question trace M M M M M H M H and M M M H M H M H; Exercise 1 fields 8, 5, 3 and lines 3, 6, 6; index 141 and 291 for 0x0000 1234; 150 528 bits; 1 572 864 and 1 179 648 bits; entry 11; penalties 65, 17, 20 and 89, 45, 29; 1.376, 3.376, 1.688, 2.376, 2.752, 4.752; 2.45, 2.04, 2.2, 2.15, 3.7, 1.32.
- **Coverage.** No slide point is missing from either version. The differences are in how far a point is explained (listed per section and in the head-to-head part).
- **Slide 34.** Both versions point out that "Stall cycles per instruction = (I x 2% x 80) + (I x 36% x 4% x 80) = 2.752" is total stall cycles with the factor I, and both give the correction beside the working. Both are right.
- **Same question plan.** Both versions carry the same ten questions by id. Two of them ask, in one part, for an argument the text has already made (the DRAM against SRAM split, the locality of the array loop), so neither version reaches 10 on criterion C there.
- **Figure placement.** In both versions most redrawn slide pictures come after the paragraphs that read from the slide's picture. The rubric limit (G at most 8) is applied wherever that happens, in both versions alike.

## Version A, section by section

### A / S1 The Memory Hierarchy and Locality

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 9 | Problem, plain idea box, then terms; in Locality the slide wording comes just before the loop case | "A small copy helps only if the processor keeps using what is in it." |
| B | 9 | The one numerical is full Recipe N with a check by a second route | "(b) by a second route: DRAM needs 6 times fewer transistors per bit, so it stores 6 times the data, and $64 \times 6 = 384$ KB." |
| C | 8 | Steps carry reasons, but part (c) asks for the split the text has already argued, and has no common wrong answer | Text: "So the large, slow level, main memory, is DRAM." Question: "say why main memory is DRAM and the cache is SRAM" |
| D | 9 | Every point of slides 2 to 6 has a reason or an instance; additions are labelled | "As an illustration, if 95 of every 100 accesses find their data in Level 1, only 5 pay for the slow trip to Level 2." |
| E | 9 | Short sentences, every term defined at first use (inverter, latch, bit line, word line) | "An inverter is a gate whose output is the opposite of its input: 1 in gives 0 out, and 0 in gives 1 out." |
| F | 9 | One filler sentence, no repeat | "That is how this slide presents the hierarchy." |
| G | 8 (9 before the limit) | Notes are three-part and match the drawings, but the pyramid and the SRAM cell come after the lines that read the slide's picture | "The slide's left picture shows this." stands three paragraphs before the figure |

- **Source points.** Slide 2 agenda: explained (one slip, see claims). Slide 3: users want large and fast, pay, hierarchy, block as unit of copy, inclusive, hit rates, both pictures: all explained. Slide 4: both kinds, "tend to" kept: explained. Slide 5: all six facts: explained with the 6 to 1 reason. Slide 6: inverters, T1, T2, word line at ground, read, sense/write: explained step by step.
- **Recompute.** $64 \times 1024 = 65\,536$; $\times 8 = 524\,288$; $\times 6 = 3\,145\,728$; $/8/1024 = 384$. All right. The check fails if the per-bit counts are swapped: valid.
- **Path check.** No procedure with branches. The question has no worked example to replay. Part (c) repeats a text argument.
- **Claim check.** "anything in Level 1 is also in Level 2 ... That is how this slide presents the hierarchy": given its condition. "the slide words both with 'tend to'": holds. Chapter opener: "The fourth part, multilevel caches and the average access time, is taught in the second half": on slide 2 "Average access time" sits under Cache Memory Performance, the third part; the sentence can also be read as a note on where it is taught. Wording stop, listed for repair, no cap.
- **Repeat scan.** Ideas: why a hierarchy (home: idea box), block, inclusive, hit rate, two localities (home: loop case), 6 against 1 transistors (table, prose reason, question as practice), SRAM loop. No repeat.
- **Cold-read stops.** None on wording. One on order: the figure after the picture is described.
- **Delete test (4 by position).** "These are three competing factors: more speed costs more, and more capacity at the same cost means less speed." reason, stays. "That is how this slide presents the hierarchy." nothing lost. "Each time round the loop, the processor fetches the same four instructions from the same four addresses." picture, stays. "The strong drive forces the latch into the new state." reason, stays.
- **Figures.** Pyramid: note matches (amber block in both grids, blue and grey labels named as additions). Locality: four blue dots per iteration match "take four, as an illustration". SRAM: loop direction, circles, blue T1 and T2, amber word line all match.
- **Score.** 8.9 before limits, **8.7** after. No cap. Lowest: C and G at 8. **Not a pass** (below 9.0).

### A / S2 Caches and Mapping

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 9 | Definition, then a hit and a miss on one `lw`, then the need for a rule, then the tag by need | "So each entry also needs a label that says which of its blocks is there now. That label is the **tag**" |
| B | not scored | No numerical example or question in this section | |
| C | 9 | Each design choice and each slide reason has its why | "It should be small enough to keep its cost low, because SRAM is costly per bit." |
| D | 9 | Slides 7 to 10 complete, with the slide's three names for one place mapped once | "Slides 9, 10, 18 and 19 call an entry a 'cache line'. Slides 13 to 17 and 28 call it a 'cache block'." |
| E | 9 | One name per thing from here on | "These notes keep 'block' for the data that moves and 'entry' for the place in the cache that holds it." |
| F | 8 (9 before) | One repeat: the closing sentence lists the three questions a second time | "Every cache design starts from the same three questions: is the block here, where is it, and what happens if it is not." |
| G | 8 (9 before) | Good note with a thing to find, figure after the description of both pictures | "Find the link that the drawing labels 'less fast'." |

- **Source points.** Slide 7: definition, word and block transfer, fast and slow, three levels: explained. Slide 8: six parameters each with its question; total size with both reasons: explained. Slide 9: quote, two reasons, mapping function: explained. Slide 10: three questions (listed, lightly explained), table with $m = 8$ instance, drawing ($t$, $b$, first $m$ blocks): explained.
- **Recompute.** Blocks 1, 9, 17, 25; $32 - 8 = 24$, $24 + 1 = 25$; $32/8 = 4$. Right.
- **Claim check.** "The mapping function answers the first two.": needs a condition, since "is it here" also needs the stored tag that the paragraph above introduces. Listed for repair. Slide 28 is quoted as saying "cache block"; it says "64 blocks" and "block number". Loose quote, listed.
- **Repeat scan.** Three questions: home is the numbered list; the closing sentence is a repeat (cut it or keep only "The mapping function answers where"). Tag: one home.
- **Delete test.** "Two kinds of traffic cross it." place, stays. "The table gives each one with the question it answers." announcement, nothing lost. "Each entry is shared by $32 / 8 = 4$ blocks, but it holds only one of them at a time." fact, stays. Closing sentence: repeat.
- **Figures.** Braces, fast and slow labels, three green caches, "less fast": all match.
- **Score.** 9.0 before limits, **8.7** after (six criteria). No cap. **Not a pass.**

### A / S3 The Direct Mapped Cache

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 8 | In the modulo subsection the slide's formula arrives before any numbers; the address split starts from the trace, which is the right order | "The slide writes the rule as: $\text{entry} = (\text{block address}) \bmod (\ldots)$" comes before "$17 \bmod 8 = 1$" |
| B | 9 | Trace has Given, Find, Method, two narrated rows, a Why column and a check that can fail; Exercise 1 is checked by a second method | "Use decimal division, a route that does not cut bits." |
| C | 9 | Every branch of the lookup fires, and both questions take new paths | "Access 8 is the first miss on a valid entry." Question: "4 entries of 2 words each" |
| D | 9 | Slides 11 to 21 all explained, colour change and line/index mapped | "The drawing shows the slide's orange in amber." |
| E | 8 | "div" is used 21 times and never named as a sign; one $\log_2$; 0x before the hex note | "Index = word mod 8, tag = word div 8." |
| F | 9 | No repeat found; the 0x1234 run here and in S5 are two different caches | |
| G | 8 (9 before) | The grid of the cache after each access is the best drawing of either version; modulo and MIPS drawings follow the text that reads the slide; the grid says "Reference" where the text says "Access" | "Tag 11 arrives at access 2, hits at access 4, and is replaced by tag 10 at access 8." |

- **Source points.** Slide 11: rule, grey and orange groups, "only one choice": explained. Slides 12 to 17: one table row per access with a link to each slide, final table: explained. Slide 18: three fields, compare, 1 and 0, $B_j$ and $W(4j)$: explained. Slide 19: worked in full. Slide 20: widths from counts, four lookup steps, the locality question answered with its reason: explained. Slide 21: 16K, 14, 16, table: explained.
- **Recompute.** Trace replay matches every row. $4379$, $49\,972$, $58\,165$; blocks 547, 6246, 7270; entries 3, 6, 6; tags 17, 195, 227. Index 141, $1165 \bmod 1024 = 141$. $53$ and $49$ bits per entry. $1024 \times 147 = 150\,528$. All right.
- **Path check.**

| Branch | Worked example | Question |
| :- | :- | :- |
| Hit (valid, tags equal) | accesses 3, 4, 7 | ping-pong (a) 6, 8 |
| Miss on an invalid entry | accesses 1, 2, 5, 6 | (a) 1, 4, 5 |
| Miss on a valid entry, replacement | access 8 | (a) 2, 3, 7 |
| Hit on a word that came with its neighbour (2-word block) | none | (b) access 4 |
| Sizes to fields, cut an address | Exercise 1 | |
| Fields back to sizes and total bits | none | fields-to-size |

No branch unfired, no replay.
- **Claim check.** "This is a shortcut that always holds when the number of entries is a power of 2.": holds, condition written. "The answer is **temporal locality only**.": backed by the reason that follows. "A hit needs both a valid entry and equal tags": backed by access 8. "Each must miss the first time it is used, because the cache starts empty": holds.
- **Repeat scan.** Low bits are the index: home in the modulo subsection, references after. Access 8: table row, one explaining paragraph, pitfall as the mistake view, figure note tied to the row. No repeat.
- **Cold-read stops.** "div" at the first question; "$\log_2$" in the Method of Exercise 1.
- **Redo test (changed inputs).** Trace with words 1, 9, 1, 17, 9: the Method's two rules give M, M, M, M, M with three replacements. Exercise 1 with $2^{20}$ bytes, 16-byte blocks, 64 lines: offset 4, index 6, tag 10 from steps 1 to 4. Both succeed from the section alone.
- **Delete test.** "No division is needed in hardware." consequence, stays. "It is the best way to see a direct mapped cache work, and exam questions often ask for one." half praise, borderline. "So word 26 is thrown out to make room for word 18." fact, stays. "The larger cache has a shorter tag." consequence, stays.
- **Figures.** Modulo, trace grid, address split (placed with the general split, before the exercise: correct), MIPS: every note matches its drawing. "[Load the DECStation 3100 cache] ... to compare the field widths." is a try-line outside its widget block.
- **Score.** 8.7 before limits, **8.6** after. No cap. Lowest: A, E, G at 8. **Not a pass.**

### A / S4 Hits, Misses and Write Policies

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 9 | Small case before the steps card; the write problem before the two policies | "If only the cache's copy changes, main memory still holds the old value, and the two copies disagree." |
| B | 9 | The write buffer is a real trace table with a check by totals | "That leaves $8 - 3 = 5$ words that want to be in a 4-word buffer, so store 8 cannot enter at cycle 70." |
| C | 9 | Stall on read and stall on use both run with numbers; questions fire a clean replaced block and a full buffer | "The fourth instruction must wait for the rest: $40 - 3 = \mathbf{37}$ cycles." |
| D | 9 | Each term of slide 22 has an instance from the trace; every bullet of slides 23 and 24 has a reason | "It is more efficient because many writes to one block cost one memory write." |
| E | 9 | Plain throughout | "The processor puts the word into the buffer and carries on at once." |
| F | 8 (9 before) | Two repeats of the "10 writes" case: the table row, and part (a) of the question with the same number | Table: "Memory writes for 10 writes to one word: 10, 1". Question: "$10 \times 1 = 10$ words" |
| G | 9 | The one drawing is a synthesis placed after the complete description; note says what to follow and what to find | "Find the part of the left panel that lets the CPU carry on without waiting for memory." |

- **Source points.** Slide 22: upper and lower, six terms: explained with instances. Slide 23: read hit, four steps, data miss, stall on use: explained with a code case. Slide 24: write hit, write miss, slow, write buffer, slot freed, 4 words, write back, more efficient and more complex: all explained.
- **Recompute.** $3/8$, $5/8$; $0.10 \times 100 = 10$; 40 and 37 stall cycles (cycle counts 45 and 42); 10, 2, 1 words; buffer simulation: full at cycle 50, store 8 waits from 70 to 80, every later store waits 10. All right.
- **Path check.** Instruction miss: steps card and the PC case. Data miss stall on read: (a). Stall on use: code case and (b). Write through hit: question. Write back at replacement, changed and unchanged block: question (b) and (c). Buffer never full and buffer full: write buffer question. Write through miss with one-word blocks fires in S5 question (b). No replay.
- **Claim check.** "The processor has to stop only when the buffer is full.": matches the slide. "A read never writes memory": holds. "every later store waits 10 cycles too": confirmed by simulation. "Stall on use helps only as far as there is independent work before the first use.": backed by (b).
- **Repeat scan.** The 10 writes case: home in the prose; second collection in the table row; rerun in question part (a). Keep the prose and change the question's count.
- **Redo test (changed inputs).** Write buffer with a store every 15 cycles: the table method gives a first full buffer at cycle 135 and a first wait at cycle 195 (5 cycles), matching the simulation. Succeeds. One place to tighten: the Method says "add the arriving store, remove a word whose write has just finished", while the rows remove first.
- **Delete test.** "It looks at two levels at a time because every block copy happens between two neighbouring levels." reason, stays. "These notes always say which." about the document, borderline. "With stall on read, the processor would have stalled at the `lw` itself, and the `add` would also have waited." contrast, stays. "It is more complex because main memory is out of date for a while." reason, stays.
- **Score.** 9.0 before limits, **8.9** after. No cap. Lowest: F at 8. **Not a pass** (8.9 is below 9.0).

### A / S5 Larger Blocks

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 9 | Opens with the wasted neighbour, then the fix | "With one-word blocks, a miss on `a[0]` brings in `a[0]` alone. The next access, to `a[1]`, misses again" |
| B | 9 | Exercise 2 checked by a data and overhead split; the slide 29 check only reorders its own results, but the slide's printed values are cited | "Collected: 65, 17 and 20 cycles, the values the slide prints." |
| C | 9 | Four questions, each on a new path (two block sizes, a write miss then a neighbour read, the mapping run backwards, more words than banks) | "With more words than banks, interleaving pays one access time per round of banks" |
| D | 9 | The slide's "Why?" is answered with real addresses; every reason of slide 27 has an instance; but the slide's own word "bandwidth" never appears in the prose | "A later load from 0x0001 0014 has index 1, tag 1 and block offset 01. It would hit and return the old word from 0x0000 0014, which is wrong." |
| E | 9 | Multiplexor, bus, interleaved memory, thrashing all defined where first used | "The cache and memory are joined by a **bus**: a set of wires that carries an address or data between them." |
| F | 9 | No repeat found | |
| G | 8 (9 before) | The multiword drawing follows the text that reads slide 25; the three organisations are drawn before the worked example, which is right | "Find the organisation in which four words can be read at once but must cross the bus one after another." |

- **Source points.** Slide 25: four fields, 16 and 128 bits, Mux: explained. Slide 26: read miss, write miss with the why, write hit and write miss rules, the memory read: explained. Slide 27: chart as a table, "may" kept, three reasons each with a reason or a number, larger penalty, early restart and critical word first (one clause and a pointer): explained. Slide 28: all three parts worked. Slide 29: three organisations, both slide labels quoted, "compete for the bus", three penalties: explained. Slide title word "bandwidth": absent (restated as "rate at which each organisation delivers data").
- **Recompute.** Index 291, word 1; 145 bits per entry; 100 and 25 misses, 75%; 8 and 2 words moved; $32\,768 \times 48$, $8192 \times 144$, 1.5 and 1.125 Mbit; 75, 11; 176 to 191, 2224 to 2239, tag 1; 65, 17, 20; 0.25, 0.94, 0.80; 89, 45, 29; 0.36, 0.71, 1.10. All right.
- **Path check.** Read miss of a multiword block: loop question. Write miss multiword: question (a). Write miss one-word: question (b). Bits for one-word and 4-word blocks, byte to entry: Exercise 2. Entry back to blocks and tag: question. One access time for all banks: slide 29. Two rounds of banks: question (c). Not fired with numbers: a write hit on a multiword block (prose bullet, no steps card, so no limit).
- **Claim check.** "The cache cannot simply write the word and the new tag.": backed by the address case. "the miss rate **may** go up": hedge kept. "the 64 KB and 256 KB rows do not rise at all between 64 and 256 bytes": holds against the table. "Interleaving gets close to the wide organisation while keeping a one-word bus, which is cheaper.": "cheaper" is true but nothing on the page backs it (thin spot).
- **Repeat scan.** Bytes per cycle: once in the check, once as practice in question (d). No repeat.
- **Delete test.** "Spatial locality is wasted." consequence, stays. "The chart prints no values, so every number below is read from it, and 'about' applies to each one." precision, stays. "That is spatial locality at work: each miss brings in more useful neighbours." reason, stays. "Collected: 65, 17 and 20 cycles, the values the slide prints." checkpoint, stays.
- **Figures.** Multiword cache (amber block offset wire to the Mux, "Data (32 bits)"), chart (amber 1 KB lowest at 64 bytes, violet 8 KB lowest at 64), three organisations: all notes match. The two "Load part" links stand outside the widget block.
- **Score.** 9.0 before limits, **8.9** after. No cap. Lowest: G at 8. **Not a pass.**

### A / S6 Cache Performance

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 10 | Problem, a small case in numbers, the two kinds of cycles, then the formula box last | "The misses add $10 \times 30 = 300$ waiting cycles. Spread over the program, that is $300 / 1000 = 0.3$ extra cycles per instruction." |
| B | 9 | One operation per line, sources named across parts, check by a whole-program count; no Answer line after the collected table | "$0.0144 \times 80 = 1.152$ cycles, with 0.0144 from step 2 of part (1)." |
| C | 9 | Reasons at each part; both questions end on a decision or a comparison the example did not make | "$2.15 < 2.2$, so option B, the lower data miss rate, gives the lower CPI." |
| D | 10 | Slide 32's form with I is quoted and mapped, the slide 34 slip is corrected beside the working with the reason, both conclusions get a reason | "That is a slip. With the factor $I$ in front, each bracket counts the stall cycles of the whole program, so the sum is $2.752 \times I$, not 2.752." |
| E | 9 | Plain, with CPI, IF, MEM and perfect cache defined | "A **perfect cache** is one that never misses." |
| F | 8 (9 before) | Two repeats: 80 cycles derived in a paragraph and again in step 1; both questions drill the base stall sum again in their part (a) | "the penalty is $40T / (T / 2) = 80$ cycles." then "$2 \times 40 = 80$ cycles." |
| G | 9 | Bars placed after the collected table, note compares the right pairs | "Compare bars (1) and (2): the red parts are equal, but in (2) red takes the larger share of the bar." |

- **Source points.** Slide 30: simplified model, CPU time, hits inside execution cycles, stall formula, two ways: explained (each way linked to an instance in S5). Slide 31: Given complete. Slides 32 to 34: every line present, both conclusions explained, slide 33's "Processor is made faster, but the memory system is not" kept.
- **Recompute.** Every line of the worked example and both questions recomputed. $1.376/3.376 = 0.41$, $1.376/2.376 = 0.58$. All right.
- **Path check.** Penalty unchanged, base CPI changed: part (2). Penalty rescaled by the clock: part (3) and question 2. Choice between a penalty cut and a miss rate cut: question 1 (b). New machine against the original, not against a perfect cache: question 2 (b). Parts (a) of both questions follow parts (1) and (3) with new numbers; each question as a whole takes a new path, so these are repeat candidates under F, not replays.
- **Claim check.** "Miss penalty: 40 clock cycles, for every miss": the slide says "always". "It says nothing about how the doubled-clock machine compares with the original one.": backed by question 2 (1.32). Closing line "the larger the share of time lost to misses": backed (41%, 58%, and $2.752/4.752 = 58\%$).
- **Redo test (changed inputs).** Clock tripled with memory unchanged: the paragraph "$40T / (T/2)$" generalises to $40T/(T/3) = 120$ cycles; stalls $0.0344 \times 120 = 4.128$, CPI 6.128. A penalty given in ns: "is first divided by the clock cycle time". Succeeds.
- **Delete test.** "A miss adds cycles in which the processor only waits, so it raises the CPI." reason, stays. "In the second line, the miss penalty must be in clock cycles." fact, stays. "The stall cycles per instruction are therefore still the 1.376 of step 4." place, stays. "Each miss costs the same time, but that time now holds twice as many cycles in which the processor could have worked." reason, stays.
- **Score.** 9.3 before limits, **9.1** after. No criterion below 8, no cap. **Pass.**

### A / QR recap line

Recall: every cloze is a fact a section taught (including the word line item). Correctness: all 30 blanks right. Links: all 12 anchors resolve to the section that teaches the item. **Pass.**

### Version A table

| Section | Score after limits and caps | Lowest criterion | Caps | Verdict |
| :- | :-: | :- | :- | :- |
| S1 Memory Hierarchy and Locality | 8.7 | C 8, G 8 | none | not a pass |
| S2 Caches and Mapping | 8.7 | F 8, G 8 | none | not a pass |
| S3 Direct Mapped Cache | 8.6 | A 8, E 8, G 8 | none | not a pass |
| S4 Hits, Misses and Write Policies | 8.9 | F 8 | none | not a pass |
| S5 Larger Blocks | 8.9 | G 8 | none | not a pass |
| S6 Cache Performance | 9.1 | F 8 | none | pass |
| QR | recap passes | | | pass |

The part as a whole does not pass (five teaching sections are below 9.0).

## Version B, section by section

### B / S1 The Memory Hierarchy and Locality

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 8 | Hierarchy and hit rate get no small case; the SRAM subsection opens with the two names | "Two circuit technologies build electronic memory: Dynamic Random Access Memory (**DRAM**) and Static Random Access Memory (**SRAM**)." |
| B | 9 | Full Recipe N; check by powers of two is a second route | "$64 = 2^6$, $1024 = 2^{10}$ and $8 = 2^3$, so bits $= 2^{6+10+3} = 2^{19} = 524\,288$." |
| C | 8 | Part (c) has Why and a common wrong answer (good form) but re-asks a text argument | "Saying 'SRAM is too expensive to use anywhere' ignores why both exist" |
| D | 8 | All points present; hit rates get a meaning and no instance; one causal addition is not labelled | "Refreshing leaked charge and sensing a tiny capacitor make DRAM 5 to 10 times slower than SRAM." |
| E | 8 | "inverter" never defined; rarer words; a pointer with no link | "holding one bit at opposite voltage nodes $X$ and $Y$" |
| F | 8 | Two sentences about the document or another page; two thin spots | "this is the same 1-bit storage principle taught in the sequential logic lectures on the page for Lectures 1 to 20" |
| G | 8 | All three drawings follow their description; the locality note counts "three instruction addresses", a number the text never gives; green here marks array reads, against the chapter's own hue code | "Green marks a hit or a newly loaded valid block" |

- **Source points.** Slide 2: explained. Slide 3: all present; "performance depends on hit rates" restated with a meaning only. Slide 4: explained with the loop. Slide 5: table and reasons, explained. Slide 6: hold, read, write (labelled addition): explained; the 4 of 6 transistors is an unlabelled addition.
- **Recompute.** Same four values as A, all right. "99 cycles" in the opener has no arithmetic ($100 - 1$).
- **Path check.** As for A: part (c) repeats the text.
- **Claim check.** "Real programs are not random.": loose, harmless. The causal sentence on DRAM speed: not backed by slide 5, unlabelled. Terms table: "block" lists "cache line; line; cache block" as other spellings, while S2 says "[Slide 10] calls a slot in the cache a **cache line**". Contradiction inside the version, listed for repair.
- **Repeat scan.** 6 against 1: table, prose, question. No repeat. Thin: no instance for hit rate; no number for the 6 times density until the question.
- **Cold-read stops.** "cross-coupled", "inverters", "complement", "overpower the latch".
- **Delete test.** "The figures in this chapter share one hue code." about the document, and two drawings break the code. "Slow memory is cheap and spacious, yet it cannot keep up with a fast central processing unit (CPU)." fact, stays. The "sequential logic lectures" pointer: nothing lost. "SRAM avoids refresh and switches rapidly, so processors use it for caches, where small capacity keeps the 6-transistor cost manageable." reason, stays.
- **Figures.** Pyramid, locality (three dots per iteration), SRAM (violet word line, green sense box): notes match the drawings.
- **Score.** 8.1 before and **8.1** after limits. No cap. **Not a pass.**

### B / S2 Caches and Mapping

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 8 | The cache is defined with no hit or miss case; the general table comes before the numbers | "A **cache** is a small amount of fast SRAM memory sitting between the CPU and main memory." |
| B | not scored | No numerical example or question | |
| C | 8 | The mapping gets a reason; the tag gets none | "each cache entry stores a $t$-bit tag beside its data" |
| D | 7 | Four points are rewordings: total size (in a table cell), slide 9's first bullet, the three questions, the tag. The slide 10 superscript note is a real plus | "small enough to cut cost, yet large enough to cut average access time." |
| E | 7 (8 before the limit) | "set", "tag" and split caches used before any definition | "When a set is full, which existing block is replaced?" |
| F | 8 | Not padded, but thin where the reader needs help (why a tag, why the size balance) | |
| G | 8 (9 before) | Note is good and names a label to find; the drawing follows the description | "Find the label 'Block transfer' in panel (a) to see which boundary moves full blocks." |

- **Source points.** Slide 7: explained, thinly. Slide 8: six parameters with a question each; total size restated. Slide 9: first bullet restated word for word; the two reasons explained. Slide 10: questions restated; table explained with $m = 8$; "Slide 10 prints `2s-m` ... They mean $2^s - m$" is a correct erratum that A handles silently; tag restated, not explained.
- **Recompute.** Entry 0: 0, 8, 16, 24; entry 7: 7, 15, 23, 31. Right.
- **Claim check.** "[Slide 12] calls the data unit a **block** and a slot a **cache block** or **entry**": slide 12 says "8-blocks, 1 word/block"; "Cache block" is on slides 13 to 17 and "entries" on slides 21 and 25. Wrong attribution to a slide outside this section's range: listed for repair, no cap (rubric scope ruling). "Every cache designer must set six design parameters": count holds.
- **Repeat scan.** Closing sentence says the opening again. One repeat candidate, within the F score.
- **Cold-read stops.** "set", "$t$-bit tag", "transparently", "split instruction and data caches".
- **Delete test.** "Those multi-level caches are studied in [second half]." pointer. "Cache memory is an architectural arrangement that makes main memory appear faster to the processor than it really is." the slide's sentence with nothing added. "Entry $7$ can hold blocks $7, 15, 23, 31$." instance, stays. Closing sentence: repeat.
- **Score.** 8.0 before limits, **7.7** after (six criteria). No cap. Lowest: D 7, E 7. **Not a pass.**

### B / S3 The Direct Mapped Cache

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 8 | The modulo subsection is in the right order (numbers, then the formula box, better than A), but the lookup steps card comes before any hit or miss in numbers | ":::steps Direct mapped cache lookup" stands above the trace |
| B | 8 | Trace complete with Answer; hops are one operation each; but the Exercise 1 check re-joins its own split and would pass with wrong field widths | "Re-join each split into 4-bit groups and compare with the input" |
| C | 9 | All three card branches fire; both questions take new paths | "Entry `010` valid, stored tag `11` $\ne$ `10`" |
| D | 9 | Slides 11 to 21 explained; Exercise 1 steps tied to $w$, $r$, $s - r$; orange is called amber with no word | "**Line field ($r$).** The cache has 32 lines and $2^5 = 32$" |
| E | 7 (8 before) | The floor sign is used 20 times and never said in words; "evicted", "collide", "ping-pong" undefined; a nested bracket in a bullet | "(called **index** in Microprocessor without Interlocked Pipelined Stages (MIPS) notation)" |
| F | 8 (9 before) | Exercise 1 results appear in the steps, a collected table, the check, the Answer and the drawing | "**Collected results.**" table then the same three splits under **Check.** |
| G | 7 | The address split drawing, with Slide 18's general bar, comes after the Answer of Exercise 1, about 55 lines after the split is taught; the MIPS note gives nothing to find; the trace drawing is only the final table | "{{fig:l30a-address-split}} places [Slide 18]'s general split above Exercise 1's 8 / 5 / 3 split." |

- **Source points.** Slide 11: explained. Slide 12: initial table given. Slides 13 to 17: one row per step with slide links. Slide 18: explained in detail. Slide 19: worked. Slides 20 and 21: explained, with a comparator definition; no address is run through the circuit.
- **Recompute.** Trace and both question traces match the replay. Exercise 1, DECStation, $1024 \times 19 = 19\,456$, $150\,528$: all right.
- **Path check.** Same branch table as A; all fired, no replay.
- **Claim check.** "Assigning each memory block to a single fixed entry eliminates searching altogether.": holds. "exploits **temporal locality** only, not spatial locality": backed. Pitfall: backed by step 8.
- **Repeat scan.** Exercise 1: steps (home), collected table, check (third listing), Answer, drawing. One repeat (the check). Trace: within limits.
- **Redo test (changed inputs).** Trace 1, 9, 1, 17, 9 from the steps card: succeeds. Exercise 1 with new sizes: succeeds.
- **Delete test.** "Assigning each memory block to a single fixed entry eliminates searching altogether." reason, stays. "Let us trace the eight word references across [Slide 13] through [Slide 17]." announcement. "The index only selects which entry to inspect." reason, stays. "Let us work it in full." announcement.
- **Figures.** Modulo: matches. Trace: final table with a history column, matches its note. Address split: matches, placed late. MIPS: matches.
- **Score.** 8.3 before limits, **8.0** after. No cap. Lowest: E 7, G 7. **Not a pass.**

### B / S4 Hits, Misses and Write Policies

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 9 | Small case before the card; the write problem first | "Writes change data, creating a risk that the cache and main memory disagree." |
| B | 7 | The write buffer answer states four exact cycles with no rows or arithmetic, and its estimate does not agree with them; the write traffic check restates the answer | "the buffer fills within about $4 \times 20 = \mathbf{80\text{ cycles}}$. Tracing exact cycles: ... store 6 fills the fourth slot at cycle 50" |
| C | 7 | Stall on use is named and never run with numbers; the first question uses 4-word blocks before S5 teaches them | "That strategy is called **stall on use**, in contrast to **stall on read**." (no case, no question) |
| D | 8 | Slides 22 to 24 present; "more complex" has no reason; one unlabelled addition | "Allocate entry and write cache only" |
| E | 8 | "controller", "enqueue", "drain rate", "steady-state" | "Write cache and enqueue in buffer" |
| F | 8 (9 before) | The 10 writes case returns in question part (a); thin spots where A has a case | "Ten write hits to word 2: each write sends 1 word to memory, giving $10 \times 1 = 10$ words." |
| G | 9 | Drawing after the complete description, note says what to compare | "Compare the two red arrows to see why write back sends fewer writes to memory." |

- **Source points.** Slide 22: explained with instances. Slide 23: card explained; stall on use has a reason and a contrast, no instance. Slide 24: all bullets present; write back's "more complex" restated.
- **Recompute.** 10 and 4 words; buffer: full at cycle 50, store 8 waits 70 to 80, then 10 cycles per store. The stated cycles are right, but nothing on the page derives them.
- **Path check.** Stall on use: not fired. Write through hit and write back at replacement: question 1. Buffer full and not full: question 2. Question 1 comes before the method it uses (4-word blocks, word 2 and word 3 of a block).
- **Claim check.**
  - "memory writes equal the CPU store count ($10$), independent of reads or block size" and "each write sends 1 word to memory" on a 4-word block. Against B's own S5: "replace the modified word and write the block to both cache and main memory", and its S5 solution "does **1 block write**". Under slide 24 the answer is 10 words; under slide 26 it is 40. Two readings from two slides: listed for repair, no cap.
  - "Write back cuts memory write traffic whenever a program modifies the same block repeatedly.": needs a condition. By B's own question a replaced 4-word block costs 4 words, so two writes cost 2 words under write through and 4 under write back.
  - "so they never disagree": holds only without the write buffer the next paragraph adds. Needs a condition.
  - "fills within about 80 cycles" against "store 6 fills the fourth slot at cycle 50": true only as an upper bound. Wording stop.
- **Repeat scan.** 10 writes: prose, then question (a). One repeat.
- **Redo test.** Original inputs: the rate argument answers "does it prevent stalls". Changed inputs (a store every 15 cycles): the solution gives no method for the first stalling store (the true values are full at cycle 135, first wait at cycle 195); the estimate "4 slots at one net word per 20 cycles" has no rule that produces them. Partly fails with changed inputs.
- **Delete test.** "Finding a block is only half the job; the cache must also handle missing blocks and processor writes." place, stays. "Because a faster clock changes the cycle count even when memory time in ns stays fixed, these notes always state which unit is used." reason, stays (better than A's version of this sentence). "Designers therefore add a **write buffer**, a small queue holding words waiting to be written to memory." fact, stays. "Thus the buffer does **not** prevent stalls." checkpoint, stays.
- **Score.** 8.1 before limits, **8.0** after. No cap (no criterion at 6 or below; the three claims above are wording stops). Lowest: B 7, C 7. **Not a pass.**

### B / S5 Larger Blocks

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 8 | Opens with the answer, not the wasted neighbour; "the third design" is named before the three designs are listed | "The third design uses **interleaved memory**" directly after "compares three memory and bus organisations" |
| B | 9 | Exercise 2 and slide 29 are complete with one-operation hops; the slide 29 check by differences is strong | "moving from one-word-wide to interleaved removes 3 memory accesses, saving $3 \times 15 = 45$ cycles, and $65 - 45 = 20$." |
| C | 9 | Same four questions; the conceptual part has Why and a common wrong answer | "each `a[i]` is read once, so temporal locality gives 0 hits on `a`." |
| D | 8 | The "Why?" of slide 26 is answered with letters, not addresses; two of slide 27's three reasons are rewordings; early restart is named only | "Competition for those few cache entries grows sharply." |
| E | 7 (8 before) | Multiplexor, bus, bandwidth and "evicted" are never defined; symbols $T_A$, $A_0$, $B_0$ where $B_0$ was a memory block in S2 | "hardware adds a 4-to-1 multiplexor driven by the 2-bit block offset" |
| F | 8 | Announcements; the three organisations never set out before the working | "Let us compute the miss penalty in clock cycles for all three designs" |
| G | 7 | The three organisations are drawn after the Answer that depends on them; in the chart the legend box covers the 1 KB point at 256 bytes, the very point the note sends the reader to | "then climbs back to about 27.0% at 256 bytes" |

- **Source points.** Slide 25: explained. Slide 26: explained (symbolic case). Slide 27: table, "may" kept, first reason with $1024/256 = 4$, second and third nearly restated, penalty with a reason, the two techniques named with a pointer. Slide 28: worked. Slide 29: explained; (a) and (b) only inside the steps.
- **Recompute.** All values as in A, all right. Check line "(1 x 64 + 11) x 16": the tag 1 has no source inside this example (it is computed in the next question).
- **Path check.** As A. Multiword write hit: fired only in the S4 question, with the one-word rule.
- **Claim check.** "[Slide 25] keeps the DECStation 3100's 64 KB data capacity": the slide does not say so; step 5 shows the two are equal. Loose, harmless. "miss rate may rise": hedge kept. "All four words in a cache entry share a single valid bit and a single tag.": holds.
- **Redo test (changed inputs).** Exercise 2 with 64 KB and 8-word blocks: 2048 entries, index 11, offset 5, tag 16, $2048 \times 273 = 559\,104$ bits from the steps. Succeeds.
- **Delete test.** "Derive the 32-bit byte address fields for this 4K-entry, 4-word-block cache:" a noun stack. "Unlike 1-word blocks ([Slide 24]), a write miss with multiword blocks causes a **memory read**." fact, stays. "Competition for those few cache entries grows sharply." rewording, no reason. "Let us compute ..." announcement.
- **Figures.** Multiword: matches. Chart: values match, last amber point hidden under the legend in the render. Organisations: matches, placed after the Answer.
- **Score.** 8.1 before limits, **8.0** after. No cap. Lowest: E 7, G 7. **Not a pass.**

### B / S6 Cache Performance

| Crit. | Score | Reason | Evidence |
| :-: | :-: | :- | :- |
| A | 9 | Small case, then the formula box tied to it | "In the 100-instruction case, $\text{Number of memory accesses} = 100$, $\text{Miss rate} = 0.02$ and $\text{Miss penalty} = 40$" |
| B | 9 | Complete with Answer; the slide's form with I kept beside the per-instruction form; part (2) has no check of its own | "$I \times 0.36 \times 0.04 \times 40 = 0.576 \times I$ cycles, or $0.36 \times 0.04 \times 40 = 0.0144 \times 40 = \mathbf{0.576}$" |
| C | 9 | Same two questions with strong checks | "Option 2 cuts D-stalls by $2 / 5 = 40\%$, saving $0.40 \times 0.75 = 0.30$ CPI." |
| D | 9 | Erratum placed after part (3) with the correction; slide 30's hit sentence and its two ways are restated with nothing added | "That equation points to two direct ways to improve cache performance" |
| E | 8 | "L/S", $\text{CPI}_{\text{stall}}$, "latency" not defined | "(L/S fraction)" |
| F | 8 (9 before) | The small case uses the slide's own 2% and 40, so step 1 of the example computes 0.8 a third time; both questions drill the base sum again | "$2 \times 40 = 80$ stall cycles" then "$0.02 \times 40 = \mathbf{0.800}$" |
| G | 9 | Stacked bars after the Answer, note compares the right pair | "the amber and red stall segments stay equal in height while the blue base shrinks in half" |

- **Source points.** Slides 30 to 34: all present. The trap of reading 2.376 as the gain of the faster clock is a prose paragraph (A has it as a pitfall with the same content).
- **Recompute.** All right, including $49/24$ and $4.90/3.70 = 1.32$.
- **Claim check.** "Cutting the miss rate or miss penalty then becomes essential.": "essential" is more than the page shows; cut down.
- **Redo test.** Clock tripled: "Halving the clock cycle time ... doubles the miss penalty in cycles" generalises. Succeeds.
- **Score.** 8.9 before limits, **8.7** after. No cap. Lowest: E 8, F 8. **Not a pass** (below 9.0).

### B / QR recap line

Recall: every item was taught. Correctness: all blanks right. Links: all 8 anchors resolve. **Pass.** For repair, outside the recap line: the undefined short forms "L/S" and "B" for bytes, and the terms table (cache line listed under "block"; "tag" defined at the trace although first used in S2; "entry" hidden).

### Version B table

| Section | Score after limits and caps | Lowest criterion | Caps | Verdict |
| :- | :-: | :- | :- | :- |
| S1 Memory Hierarchy and Locality | 8.1 | A, C, D, E, F, G at 8 | none | not a pass |
| S2 Caches and Mapping | 7.7 | D 7, E 7 | none | not a pass |
| S3 Direct Mapped Cache | 8.0 | E 7, G 7 | none | not a pass |
| S4 Hits, Misses and Write Policies | 8.0 | B 7, C 7 | none | not a pass |
| S5 Larger Blocks | 8.0 | E 7, G 7 | none | not a pass |
| S6 Cache Performance | 8.7 | E 8, F 8 | none | not a pass |
| QR | recap passes | | | pass |

The part as a whole does not pass (no teaching section reaches 9.0).

## Head-to-head summary

### Section scores

| Section | A | B | Better |
| :- | :-: | :-: | :- |
| S1 Memory Hierarchy and Locality | 8.7 | 8.1 | A |
| S2 Caches and Mapping | 8.7 | 7.7 | A |
| S3 Direct Mapped Cache | 8.6 | 8.0 | A |
| S4 Hits, Misses and Write Policies | 8.9 | 8.0 | A |
| S5 Larger Blocks | 8.9 | 8.0 | A |
| S6 Cache Performance | 9.1 (pass) | 8.7 | A |
| QR | pass | pass | tie |

### Readability: A wins, clearly

1. **Names.** A fixes them once: "These notes keep 'block' for the data that moves and 'entry' for the place in the cache that holds it." B uses "tag" in S2 ("each cache entry stores a $t$-bit tag beside its data") about 60 lines before it defines the tag, uses "set" with no definition ("When a set is full"), writes the floor sign 20 times without saying it in words, and never defines multiplexor, bus, inverter or "evicted".
2. **Problem first, in a case the reader can see.** A opens larger blocks with "With one-word blocks, a miss on `a[0]` brings in `a[0]` alone. The next access, to `a[1]`, misses again, even though it sits right next to `a[0]`." B opens with the answer: "Multiword blocks capture spatial locality by loading several consecutive words on each miss."
3. **Order.** A lists the three memory organisations, shows the drawing, then computes. B writes "The third design uses **interleaved memory**" before any design has been named, and shows the drawing after the Answer. A answers slide 26's "Why?" with addresses ("A store to 0x0001 0010 has index 1 and tag 1, so it misses."); B answers it with letters ("old words $A_1, A_2, A_3$ sitting under tag $T_B$").

Where B reads better: the modulo subsection runs the eight remainders first and gives the formula box last; hops are strictly one operation ("$16 - 5 - 3 = 11 - 3 = \mathbf{8}$"); two conceptual parts carry a **Common wrong answer**; "Because a faster clock changes the cycle count even when memory time in ns stays fixed, these notes always state which unit is used."

### Correctness: A wins, slightly

Every number is right in both. The gap is in sentences and checks.

1. B, S4: "memory writes equal the CPU store count ($10$), independent of reads or block size" for a 4-word block, against B's own S5: "replace the modified word and write the block to both cache and main memory". A sets the same question on one-word blocks and so stays inside slide 24.
2. B, S4: "the buffer fills within about $4 \times 20 = \mathbf{80\text{ cycles}}$" and, in the next sentence, "store 6 fills the fourth slot at cycle 50". A gives one table row per event ("store 6 enters: $3 + 1 = 4$, so the buffer is full") and checks it by totals.
3. Checks that can fail. A, Exercise 1: "Use decimal division, a route that does not cut bits ... This check fails if a field width was wrong, for example 4 offset bits." B, Exercise 1: "Re-join each split into 4-bit groups and compare with the input", which passes for any field widths.

### Coverage: A wins, slightly (nothing is missing in either; A explains more of what is there)

1. Slide 23, stall on use. A: a three-instruction code case ("The `add` does not use `$t0`, so with stall on use it can run during the wait.") and a question (40 against 37 cycles). B: one sentence, no case, no question.
2. Slide 10, the tag in the drawing. A: "each entry also needs a label that says which of its blocks is there now. That label is the **tag**". B: the tag is named with its width and explained only in the next section.
3. Slides 8 and 27, reasons. A: "small enough to keep its cost low, because SRAM is costly per bit" and "With 4 entries, many parts of memory share each entry, so blocks throw each other out more often." B: "small enough to cut cost, yet large enough to cut average access time" and "Competition for those few cache entries grows sharply."

Where B covers better: the missing superscripts of slide 10 ("[Slide 10] prints `2s-m`, `2s-m+1` and `2s-1` without superscripts"), the initial table of slide 12, the slide's form with I kept in the steps of slide 32, and the word "bandwidth" from slide 29's title, which A never uses.

### Every factual or numerical error found

No wrong number in either version. Sentences that are wrong, contradicted or need a condition:

| Version | Line | Text | What is wrong |
| :- | :-: | :- | :- |
| A | 7 | "The fourth part, multilevel caches and the average access time, is taught in the second half" | Slide 2 lists average access time under Cache Memory Performance, the third part |
| A | 193 | "Slides 13 to 17 and 28 call it a 'cache block'." | Slide 28 says "64 blocks" and "block number" |
| A | 209 | "The mapping function answers the first two." | "Is it here" also needs the stored tag |
| A | 668 | "add the arriving store, remove a word whose write has just finished" | The table rows remove first (cycles 20, 40, 60) |
| B | 74 | "Refreshing leaked charge and sensing a tiny capacitor make DRAM 5 to 10 times slower than SRAM." | Cause not on slide 5 and not labelled as an addition |
| B | 185 | "[Slide 12] calls the data unit a **block** and a slot a **cache block** or **entry**" | Slide 12 has neither "cache block" nor "entry" |
| B | 587 | "so they never disagree" | Not true while words wait in the write buffer of the next paragraph |
| B | 591 | "Write back cuts memory write traffic whenever a program modifies the same block repeatedly." | With 4-word blocks, two writes cost 2 words under write through and 4 under write back (B's own question counts 4 per block) |
| B | 626, 638 | "each write sends 1 word to memory" on a 4-word block; "independent of reads or block size" | Slide 26 and B's S5 write the block on a write hit |
| B | 662, 674 | "fills within about $4 \times 20 = 80$ cycles" | B's own trace fills the buffer at cycle 50 |
| B | 685 | "[Slide 25] keeps the DECStation 3100's 64 KB data capacity" | Slide 25 does not say this; the notes derive the equality |
| B | 1244 | terms: block, also written as "cache line; line; cache block" | B's line 185 says a cache line is the slot, not the data |

None of these triggers the wrong-fact cap: each has a true reading, sits in a pointer to a slide outside its section's range, or is an unlabelled addition. All are listed for repair.

### Every slide point missing or left unexplained

| Version | Slide | Point | State |
| :- | :- | :- | :- |
| A | L30-29 | The title word "bandwidth" | Idea explained, slide's token absent |
| A | L30-26 | Write hit on a multiword block | Stated, never run with numbers |
| A | L30-27 | Early restart, critical word first | One clause and a pointer |
| B | L30-3 | Performance depends on hit rates | Meaning only, no instance |
| B | L30-8 | Total cache size balance | Restated in a table cell |
| B | L30-9 | "architectural arrangement" sentence | Restated word for word |
| B | L30-10 | $t$, the tag in the drawing | Named, explained only in the next section |
| B | L30-11 | Orange blocks | Called amber with no word |
| B | L30-23 | Stall on use | No instance, no question |
| B | L30-24 | Write back "more complex to implement" | No reason |
| B | L30-27 | Competition for blocks; thrashing; early restart, critical word first | Reworded; named only |
| B | L30-29 | Organisations (a) and (b) | Described only inside the working |

No slide and no slide point is absent from either version.

### Verdict

**A is the version the student learns from better, by a clear margin.** It is ahead in every teaching section (by 0.4 to 1.0 points), one of its sections passes (S6, 9.1) and two more stand at 8.9, while B's best section is 8.7 and four of B's sections sit at or near 8.0. Both versions get every number right and neither misses a slide point, so the difference is the one the student asked for: A says each thing in plain words with a small case first and defines every word before using it, and its checks and traces can be redone with new inputs. B is tighter in its arithmetic hops and has two things worth carrying over (formula after the example in the modulo subsection, common wrong answers), but it leans on undefined terms, announces blocks, states several results without working and places three drawings after the text that needs them. Neither part passes as a whole: A has five sections between 8.6 and 8.9 that need small repairs.

### Top 5 fixes for A

1. **Move each redrawn slide picture up to where the text first reads it** (pyramid before "The slide's left picture shows this"; SRAM cell before the X and Y loop; cache position; modulo mapping; MIPS circuit; multiword cache), each after one sentence that says what it is for. This removes the G limit in five sections and by itself lifts S5 to 9.0. Put the three "Load ..." link lines inside their widget blocks, and rename the trace grid's "Reference" row to "Access".
2. **Cut the named repeats.** S2: the closing sentence that lists the three questions again. S4: the table row "Memory writes for 10 writes to one word", and use a count other than 10 in the question. S6: keep the $40T/(T/2)$ derivation and let step 1 of part (3) refer to it. This lifts F in S2, S4 and S6, and S4 reaches 9.0.
3. **S3 order and signs.** Run 1, 9, 17, 25 mod 8 before the slide's formula (B's order). Say once that "div" means divide and drop the remainder, replace $\log_2$ by "the power of 2 that gives", and explain 0x where it first appears.
4. **Make the two conceptual parts ask for something new and give each a common wrong answer.** S1 (c): for example, a classmate proposes a 384 KB DRAM cache in place of the 64 KB SRAM cache at the same transistor count; why is that worse. S5 loop (c): for example, what changes if the loop runs twice over the array.
5. **Small repairs to sources.** Use the slide's word "bandwidth" once in S5 with its plain meaning. Reword the agenda sentence so average access time stays under cache performance while saying it is taught in the second half. Quote slide 28 as "blocks". Run one write hit on a 4-word block with numbers under slide 26's rule. Reorder the write buffer Method to "remove a finished word, then add the arriving store". Take from B the note that slide 10 prints `2s-m` without the superscript.
