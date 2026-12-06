# Judge report: part2, round 1, version A

Scored section: `## R-Type and I-Type Instruction Encoding` (`A/part2.md` lines 5 to 379, all six `###` subsections, three questions). Slides in scope: L4-14 to L4-18 (pilot). Recap check only: `## Quick Revision: MIPS Instruction Set`.

How it was judged: the model explanation (README and four screenshots), `RUBRIC.md` v3, `EXPLANATION_SPEC.md` v3, `ASSIGNMENT.md` (no source conflicts listed), `sources/SLIDES.md` and the slide images L4-14 to L4-18 opened as pictures. Both drawings were opened (rendered to `render/l4-r-encoding-bits.svg.png` and `render/l4-r-vs-i-layout.svg.png`), so criterion G is scored on the drawings themselves. The widget is not built; only its one line was judged. The key file and the subject folder were not opened.

## Verdict

**Not a pass. Score 7.9 (before limits 7.9, after limits and caps 7.9). Lowest criterion: E and F, both 7.**

No cap applies: every number recomputes, no wrong fact was found, no source point of L4-14 to L4-18 is missing, the redo test succeeds. The section fails on the pass line only: the average is below 9.0 and two criteria are below 8. What blocks it is repeats (the closing box and four other places), three terms used before or without a definition, and thin working around signed immediates.

| Criterion | Score | Limit applied |
| :- | :-: | :- |
| A. Idea before formalism | 8 | none |
| B. Worked numbers are complete | 8 | none |
| C. Reasons at every step, questions that teach | 9 | none |
| D. Source points explained, not restated | 8 | none |
| E. Language | 7 | at most 7 (term used before definition in three or more places) |
| F. Prose economy | 7 | at most 7 (three or more repeats) |
| G. Figures walk with the text | 8 | none |
| **Average** | **55 / 7 = 7.9** | |

Caps checked: wrong number, step order or fact (none found); missing source point (none); B at 4 or below (no); redo failed (no); criterion at 6 or below (no).

## Criteria

### A. Idea before formalism: 8

Evidence for: every heading opens with a plain sentence about the problem. "Reading 32 raw binary digits by eye is error-prone, so programmers write machine instructions as eight hexadecimal digits." The I-type subsection states the problem in numbers before the format: "Five unsigned bits reach at most $2^5 - 1 = 31$ ... Even a small array of 20 four-byte words spans $20 \times 4 = 80$ bytes". Both steps cards come after cases run in numbers, and their branches are sub-bullets of one step.

Evidence against:
- Signed immediates run formal first. "For a 16-bit immediate, the leftmost bit (bit 15) carries weight $-2^{15} = -32768$ instead of $+32768$." comes before any reason to want a negative offset and before any case. The use ("A negative offset lets `lw` and `sw` access words at addresses *below* the base register") arrives after the range.
- The formal statement is given twice (flow and closing box), against C6 "one place". See the repeat scan.

Smallest change: open the signed part with the need (a word 4 bytes below the base, `lw $t0, -4($s1)`), then show $-4$, then the range and the slide's sentence. Drop the box bullets the flow already gave.

### B. Worked numbers are complete: 8

Evidence for: all five blocks (two encode examples, one decode example, two worked solutions) carry Given, Find, Method, numbered working, one collection, Check and Answer. One nibble per line with its sum: "Bits 27 to 24: `1100` $= 8 + 4 = 12 = \mathbf{\text{C}}$". All 82 equation chains and all 12 hex words recompute.

Evidence against:
- A number with no source: $65536$ appears six times ("Equivalently, encode $65536 - m$ as an unsigned 16-bit number") and $2^{16} = 65536$ is never written.
- The weights have no source inside blocks that must stand alone. The decode example writes "$0 \times 1024 + 9 \times 32 + 10$" and "$16 \times 2048 + 0 \times 64 + 34$", and both solutions write "$43 \times 1024 + 18 \times 32 + 13$", with no line that says where 1024, 32, 2048 and 64 come from. Only the first example derives them. The weight 1 of `rt` and of `funct` is never stated.
- Decimal to binary is one hop with no method: "`Immediate Value` (16 bits, $3000 = 2048 + 512 + 256 + 128 + 32 + 16 + 8$): `0000 1011 1011 1000`." The reader is not told how the powers were found or which power sets which bit. The rule "pad with zeros on the left up to the field width" is only implied by "at its exact width".
- The Slide 18 case (`sw $5, 3000($2)`) is one paragraph of ten sentences with two check chains in one sentence.

Smallest change: write $2^{16} = 65536$ once; add one line of weights to each stand-alone Check; show 3000 once by subtracting powers with the bit number beside each; state the padding rule in step 2 of the first example.

### C. Reasons at every step, and questions that teach something new: 9

Evidence for: every branch of both cards is fired with numbers (branch table below). The three questions take paths no worked example took: a full `sw` with a negative offset, a decode of `sw` with a negative offset, and a new argument (64 registers). The conceptual solution has Answer, a numbered Why with numbers, and a real Common wrong answer: "That forgets that *every* register field grows by 1 bit."

Evidence against: the two's complement rule is what, not why: "write $+m$ in 16-bit binary, invert every bit (`0` to `1`, `1` to `0`), and add 1." No line says why this equals $65536 - m$. The `sw` paragraph says "Even so, `$5` still occupies `rt`" with no reason.

Smallest change: one line of reason (inverting 16 bits gives $65535 - m$, adding 1 gives $65536 - m$), and one clause for `sw` (I-type has only two register fields, and the base is always `rs`).

### D. Source points are explained, not restated: 8

Evidence for: every point of L4-14 to L4-18 is present (list below). The slide's "too little…" becomes a calculation. Label changes are mapped: "Slide 14 writes `op`, while Slide 15, Slide 17, and Slide 18 write `opcode`" and "Slide 16 calls bits 15 to 0 the `16 bit offset`".

Evidence against:
- Role cells are the slide's words plus an instance: "First register source operand (`$s1`)", "Register destination operand (`$t0`)". `shamt` gets "Shift amount; `0` for `add` because no bits are shifted" and nothing on what a shift is or when the field is used.
- "I" for Immediate is given but the word is never said in plain words (a constant stored inside the instruction itself).
- Slides 15, 17 and 18 are picture slides with three rows (empty ruler, bits by field, the same bits in orange boxes of four) and yellow callouts. The notes use their own figure and never tell the reader how to read the slide's rows or that the orange boxes are the groups of four.
- The `op` map leaves out Slide 16, which also prints `op`.

Smallest change: one sentence per picture slide on its three rows and the orange boxes; a plain sentence for "immediate" and one for `shamt`; add Slide 16 to the `op` map.

### E. Language a first-time reader can follow: 7 (limit: at most 7)

Evidence for: mostly short sentences, exact numbers and bit ranges, no dashes.

Evidence against (terms used before or without a definition, four places, so the limit applies):
1. "unsigned" at line 98 ("Five unsigned bits reach at most") is never defined; "signed" arrives at line 173.
2. "Immediate" at line 102 and "the 16-bit immediate field", "`Immediate Value` box" in the caption and figure note at lines 107 and 111. The map to the slide's "16 bit offset" comes at line 127, after the figure. The plain meaning is never given.
3. `op` has two meanings: the Slide 14 field ("labelled `op` on Slide 14") and the instruction name in "*R-type (`op rd, rs, rt`):*" (steps card) and "assembly `op rd, rs, rt` reorders" (closing box). For R-type the field `op` is 0, so the clash misleads.
4. "magnitude $m$" (line 175) and "word alignment" (line 123) are used with no meaning given here.

Other stops: three names for one act ("join" 11 times, "concatenate" 4 times, plus "blend"); "machine instruction", "machine word", "instruction word" and "32-bit binary instruction" for one thing; "Compare the upper 16 bits and lower 16 bits by base-10 positional weights, without binary." is dense; "Notice" opens five sentences; the pitfall title says "Three ... mistakes" and its third bullet holds two ("Reading a negative I-type immediate as unsigned, or swapping `rs` and `rt`").

Smallest change: define unsigned, signed and immediate at first use; move the label map before the figure; write `add rd, rs, rt` (or "name") in place of `op rd, rs, rt`; keep "join" and "machine instruction" only.

### F. Prose economy, both ways: 7 (limit: at most 7)

The repeat scan finds five repeats and the sample of ten has two failures and one half failure. Details in the repeat scan and the delete test below. There are also thin spots (listed below), so the section is both padded and thin in places.

Smallest change: cut the five repeats named below and spend the space on the thin spots.

### G. Figures walk with the text: 8

Evidence for: both figures sit before the lines that read from them, each after an introducing sentence. Both notes have the three parts and match the drawings: "Find the third nibble from the left, outlined in blue across bits 23 to 20. It joins the last three bits `011` of `rs` with the first bit `0` of `rt` to form `0110`" is exactly what the drawing shows. The widget line is inside its block and is not said again above it.

Evidence against:
- Names differ at the place of use. The second drawing labels the field "Immediate Value (signed offset)" while the text above it says "one 16-bit offset field" and the table below it says "`16 bit offset`". "Signed" is not taught until line 173.
- In the first drawing blue means two things, and the note carries both: "Blue shades the operation fields" and "the alternating blue and grey nibble boxes".
- "Drop down the dashed vertical guides to see field borders cross the ... nibble boxes": in the drawing the guides stop at the top edge of the nibble row, and the guide between bits 16 and 15 lands on a nibble border, which the note does not say (it is the reason the immediate fills four hex digits).

Smallest change: label the amber box "16-bit offset (Immediate Value on Slides 17 and 18)", or move the label map above the figure; say in the note that the outline colours of the bottom row only alternate; add the bit 16 and 15 observation.

## Source points (slides L4-14 to L4-18)

| # | Slide point | Verdict |
| :- | :- | :- |
| 1 | L4-14: instructions, like registers and words of data, are 32 bits long | explained (key idea, line 13) |
| 2 | L4-14: example `add $t0, $s1, $s2` | explained |
| 3 | L4-14: registers are numbered; `$t0` 8, `$s1` 17, `$s2` 18 | explained (5 bits because $2^5 = 32$) |
| 4 | L4-14: R-type, "R" for aRithmetic | explained, slide token kept |
| 5 | L4-14: bits `000000 10001 10010 01000 00000 100000` | explained (table and joined string) |
| 6 | L4-14: `op`, opcode, operation | explained |
| 7 | L4-14: `rs`, first register source operand | restated plus instance |
| 8 | L4-14: `rt`, second register source operand | restated plus instance |
| 9 | L4-14: `rd`, register destination operand | restated plus instance; the reorder is explained at line 30 |
| 10 | L4-14: `shamt`, shift amount | restated plus one reason; what it is for is not said |
| 11 | L4-14: `funct`, selects variant of operation | explained (`op` 0, `funct` 32 is `add`) |
| 12 | L4-14: widths 6, 5, 5, 5, 5, 6 | explained (sum 32) |
| 13 | L4-15: bit positions 31 to 26, 25 to 21, 20 to 16, 15 to 11, 10 to 6, 5 to 0; label `opcode` | explained, label change mapped |
| 14 | L4-15: `add $4, $3, $2` with callouts `rd`, `rs`, `rt` | explained (figure, step 1); the yellow callouts are not named |
| 15 | L4-15: bit row by field | explained (steps 2 and 3) |
| 16 | L4-15: third row, bits in orange boxes of four | content explained (step 4); the slide's row and boxes are not described |
| 17 | L4-15: Encoding = 0x00622020 | explained and checked |
| 18 | L4-16: consider load word and store word | explained |
| 19 | L4-16: regularity would leave 5 or 6 bits for the offset, too little | explained with 31, 63 and the 80-byte array |
| 20 | L4-16: Design Principle 3, good design demands a compromise | explained (what is traded) |
| 21 | L4-16: new format, I-type, "I" for Immediate, for data transfer instructions | present; "immediate" not explained in plain words |
| 22 | L4-16: `lw $t0, 1002($s2)`, bits `100011 10010 01000 0000001111101010`, labels and widths 6, 5, 5, 16 | explained (table, 1002 summed) |
| 23 | L4-16: second row "op rs rt 16 bits offset" | explained by the same table; Slide 16's `op` not in the label map |
| 24 | L4-17: ruler with `opcode`, `rs`, `rt`, Immediate Value, bits 15 to 0 | explained, label mapped |
| 25 | L4-17: `lw $5, 3000($2)` with callouts `rt`, Immediate, `rs` | explained |
| 26 | L4-17: bit row and nibble row | explained |
| 27 | L4-17: Encoding = 0x8C450BB8 | explained and checked |
| 28 | L4-18: `sw $5, 3000($2)`, same callouts | explained by difference from `lw` |
| 29 | L4-18: bit row, Encoding = 0xAC450BB8 | explained and checked |
| 30 | L4-18: The immediate value is signed | explained (range, two-way rule, $-4$) |

Missing: none. Hedges on the slides in range: "too little…" (kept as a calculation). No hedge was dropped.

## Numbers recomputed

A script rebuilt every word from its fields and evaluated every equation chain in lines 5 to 379.

- Words: `add $t0, $s1, $s2` bits; `add $4, $3, $2` = 0x00622020; `lw $t0, 1002($s2)` bits; `lw $5, 3000($2)` = 0x8C450BB8; `sw $5, 3000($2)` = 0xAC450BB8; 0x8C220008 = `lw $2, 8($1)`; 0x012A8022 = `sub $s0, $t1, $t2`; pitfall word 0x00831020 = `add $2, $4, $3`; `sw $t5, -24($s2)` = 0xAE4DFFE8; 0xAFB0FFF8 = `sw $s0, -8($sp)`. All match the notes and the slide images.
- 82 equation chains checked, 0 wrong. Halfword values 98, 8224, 35909, 3000, 44101, 298, 32802, 44621, 65512, 44976, 65528 and 65532 all correct. Bit 29 is the one bit that differs between `100011` and `101011`. $6 + 6 + 6 + 6 + 5 + 6 = 35$, $32 - 18 = 14$, range $-8192$ to $+8191$: correct.
- Facts not on the slides, checked: `sub` has `funct` 34 (correct, and labelled as an addition); `$t1` 9, `$t2` 10, `$t5` 13, `$s0` 16, `$sp` 29 (correct against Slide L4-9); signed range $-32768$ to $+32767$ (correct); invert and add 1, and $65536 - m$ (correct, also for $m = 32768$); `$s2 + 1002` must be a multiple of 4 (correct); registers are read while the format is decoded (correct, not labelled as an addition).

**Errors: none.**

Every Check can fail: the two encode checks fail if a field is written at the wrong width or the bits are cut at the wrong place; the decode check fails if a field is sliced at the wrong border; the signed checks fail on a slip in invert and add 1.

## Claim check

| Claim | Verdict |
| :- | :- |
| "Every MIPS instruction is 32 bits long, the same width as a register and a data word." | Holds (Slide 14). |
| "Because instructions share the 32-bit word size of data and registers, they sit in the same memory as data." | The fact is true; the "because" is not backed by the slide or the page. Thin spot, listed for repair, no cap. |
| "selecting any one register takes 5 bits because $2^5 = 32$" | Holds. |
| "Every instruction begins with an operation code" | Holds (bits 31 to 26 in both formats). |
| "`op` is `000000` for `add` and other R-type operations" | Holds for the formats taught here. |
| "You cannot convert each field directly to hexadecimal." | Holds for 5-bit and 6-bit fields; shown on the third nibble. |
| "matching R-type bit for bit" (`opcode`, `rs`, `rt` positions) | Holds (second drawing). |
| "The bit format itself still encodes any 16-bit integer" | Holds. |
| "In I-type, only `opcode`, `rs`, and `rt` in bits 31 to 16 cross nibble boundaries." | Holds (borders at 26, 21, 16; only 16 is a multiple of 4). |
| "Only `opcode` changes", "That flips one bit, bit 29" | Holds (recomputed). |
| Signed range "$-32768$ through $+32767$", "$1 \le m \le 32768$" | Holds, extreme $m = 32768$ tested. |
| Slide report: Slide 14 writes `op`; Slides 15, 17, 18 write `opcode` | Holds; incomplete (Slide 16 writes `op`). |
| Count: "six fields", "four fields", "five-step", "four-step", "eight nibbles" | Hold. |
| Count: "Three encoding and decoding mistakes" | Three bullets, four mistakes. Wording stop under E, no cap. |
| Steps card step 3 "Fill bits 15 to 0", R-type bullet sets only `shamt` and `funct` | `rd` (bits 15 to 11) was placed in step 2. Loose title, wording stop. |
| Pitfall 1: wrong placement "encodes `add $2, $4, $3` (`0x0083 1020`)" | Holds (recomputed). |
| Pitfall 2: "`rs = 3` and `rt = 2` share the third nibble (`0110` $= 6$)" | Holds. |
| Pitfall 3: "`0xFFFC` as unsigned gives $+65532$ instead of $-4$" | Holds. |
| Closing box, three bullets | Hold. |
| Q3 Answer: "grows to 35 bits and overflows a 32-bit word by 3 bits", "one quarter ($-8192$ to $+8191$)" | Hold. |
| Answers of both decode blocks against their collected fields | Hold. |
| Figure notes against the drawings | Hold, with the two wording points under G. |

Contradictions: none.

Outside the scored range, for the record: the chapter opener expands MIPS as "Microcomputer without Interlocked Pipeline Stages". That is Slide L4-4's wording. The usual expansion is "Microprocessor without Interlocked Pipelined Stages". It follows the slide and lies outside L4-14 to L4-18, so no cap; add an erratum line when L4-4 is written.

## Repeat scan

| Idea | Home | Other places | Verdict |
| :- | :- | :- | :- |
| Instructions are 32 bits | key idea, line 10 | line 7 "packed into a fixed 32-bit pattern"; line 13 "Because instructions share the 32-bit word size"; line 100; closing box | **Repeat 1**: three tellings in the first four paragraphs. Keep the key idea. |
| R-type fields, widths, operand reorder | lines 19 to 30 | figure (shown), example step 1 (shown), encode card (formal), pitfall 1 (mistake); closing box bullet 1 "six fields across 32 bits ... with widths $6, 5, 5, 5, 5, 6$ ... assembly `op rd, rs, rt` reorders to `rs, rt, rd`" | **Repeat 2**: the closing bullet is the flow again. Also the Width row of the bit-position table (line 39) repeats the Width column of the field table. |
| I-type layout, signed range | lines 102 and 173 | figure (shown), table, cards; closing box bullet 2 "four fields ... widths $6, 5, 5, 16$ ... covering $-32768$ to $+32767$" | **Repeat 3**. |
| Design Principle 3 | line 100 | closing box bullet 3 "MIPS keeps every instruction 32 bits wide ... while adding I-type for wide offsets"; Q3 step 4 (reference) | **Repeat 4** (the box). Inside line 100 itself: "without making load and store instructions wider than 32 bits. Instead, it keeps every instruction 32 bits long". |
| Negative immediate rule | lines 175 to 178 | decode card step 3: "invert all 16 bits and add 1 for the magnitude $m$, then write $-m$. Equivalently, subtract $65536$ from the unsigned 16-bit value" against line 178 "Invert all 16 bits and add 1 to find the magnitude $m$ ... Equivalently, subtract $65536$ from the unsigned 16-bit value"; encode card step 3 against line 177 | **Repeat 5**: the general rule twice in the same form. Keep the rule in the cards and keep only the $-4$ working at lines 177 and 178. |
| Join, then regroup in fours | line 41 | figure note (place in picture), example step 4 (shown), Answer line 93 "Notice how `rs` and `rt` blend into the third nibble", pitfall 2 (mistake) | Views; the third-nibble case is told four times, the Answer line is the weakest. |
| `lw` puts destination in `rt`, base in `rs` | line 114 | example step 1, `sw` paragraph, cards, pitfall 3 | Views and references. |
| Opcode read first picks the layout | line 201 | decode card step 2 | Plain, then formal. |
| Halfword check | first example | each later Check | Checks, not repeats. |

Five repeats: F is at most 7.

## Branch table

| Id | Branch or exit | Worked example or text | Question |
| :- | :- | :- | :- |
| E1 | Encode, R-type, `opcode` 0, `shamt` 0, `funct` | `add $4, $3, $2`; `add $t0, $s1, $s2` | none |
| E2 | Encode, I-type `lw`, non-negative immediate | `lw $5, 3000($2)`; `lw $t0, 1002($s2)` | none |
| E3 | Encode, I-type `sw` | `sw $5, 3000($2)` by difference | Q1 |
| E4 | Encode, negative immediate | $-4$, immediate alone | Q1 ($-24$, whole word) |
| D1 | Decode, `opcode` 0, name from `funct` | 0x012A8022 (`sub`) | none |
| D2 | Decode, `opcode` 35, bit 15 is 0 | 0x8C220008 | none |
| D3 | Decode, `opcode` 43 | none | Q2 |
| D4 | Decode, bit 15 is 1 | $65532 - 65536 = -4$, immediate alone | Q2 ($-8$) |
| D5 | Decode, any other opcode | named as later content ("Later in this chapter") | none, outside the pilot |

Every branch in scope is fired with numbers. No question replays a worked trace: Q1 is E3 with E4 in a whole word, Q2 is D3 with D4, Q3 asks for an argument the text has not made (the text computes $3 \times 5 = 15$ for 32 registers; it never changes the register count). Small note on Q2: its Given lists exactly `$s0` and `$sp`, which tells the reader which two registers the answer holds.

## Redo test

- Original inputs: `sw $t5, -24($s2)` solved from the cards alone gives 0xAE4DFFE8. Matches.
- Changed inputs, other branches: decode 0x8E30FFFC gives `opcode` 35, `rs` 17, `rt` 16, immediate $65532 - 65536 = -4$, so `lw $16, -4($17)`. Encode `sub $t0, $s1, $s2` gives 0x02324022. Extreme $m = 32768$ gives 0x8000. All three succeed from the section alone (confirmed by script).
- Where the notes did not tell me what to do: how to turn a new decimal number (say 1500) into 16 bits; the register number of a name the section does not list; where 1024 and 32 come from when reading a solution on its own.

Result: passed.

## Cold-read stops

1. Line 13: why would equal width put instructions in the same memory as data?
2. Line 23: "`0` selects the R-type group" before the reader knows there are groups; why two fields name one operation is never said.
3. Line 27: "no bits are shifted": what is shifted, and when?
4. Line 50: blue shading and blue outlines mean different things.
5. Line 84: "by base-10 positional weights, without binary"; the weight of `rt` is missing.
6. Line 98: "unsigned".
7. Lines 102 to 111: "Immediate", "immediate field", "signed offset" in the drawing, against "16-bit offset field" in the text.
8. Line 123: "for word alignment".
9. Line 171: ten sentences and four chains in one paragraph.
10. Line 173: the weight $-2^{15}$ is stated and never used on a number.
11. Line 175: "magnitude $m$"; line 177: where does 65536 come from?
12. Line 189: `op` now means the instruction name.
13. Line 221: "outside Slides 14 to 18" is a remark about the pilot, not for the student.
14. Line 264: one bullet, two mistakes.

## Delete test (ten sentences by position) and thin spots

| # | Sentence | Loses |
| :- | :- | :- |
| 1 | "So every assembly instruction is packed into a fixed 32-bit pattern called a **machine instruction**." | a fact and a term: keep |
| 2 | "Because instructions share the 32-bit word size of data and registers, they sit in the same memory as data." | half fails: the width is a repeat, the reason is unbacked |
| 3 | "Notice two design details right away." | nothing: **fails** |
| 4 | "You cannot convert each field directly to hexadecimal." | a fact: keep |
| 5 | "Both halfwords match, and the hexadecimal string matches Slide 15." | a checkpoint: keep |
| 6 | "MIPS solves this without making load and store instructions wider than 32 bits." | nothing, the next sentence says it: **fails** |
| 7 | "In a running MIPS program, `$s2` would have to hold an address that makes `$s2 + 1002` a multiple of 4 for word alignment." | a fact: keep, label it as an addition and define the term |
| 8 | "Only `opcode` changes: `sw` uses `opcode` $= 43$ ..." | a fact: keep |
| 9 | "Use this five-step sequence to encode a three-register R-type arithmetic instruction or an I-type load or store instruction." | the scope only: keep the scope, cut "Use this five-step sequence" |
| 10 | "That exceeds a 32-bit word by $35 - 32 = 3$ bits, so R-type cannot fit unless `opcode`, `shamt`, or `funct` gives up 3 bits." | a reason: keep |

Other useless prose that can go with no loss: "Notice one label change across slides:" and "Notice one label change on the slides:" (keep the facts, drop the announcements); "Notice two design details right away. First, ... Second, ..."; "a key rule stands out"; "Use this four-step sequence to decode ..." (keep the scope).

Thin spots (a sentence is missing):
1. What an immediate is, in plain words, where "I for Immediate" is given.
2. $2^{16} = 65536$, and why invert and add 1 equals $65536 - m$.
3. The weight $-2^{15}$ shown on a case: `0xFFFC` is $-32768 + 32764 = -4$.
4. What `shamt` is for, and why `op` is 0 with the name in `funct`.
5. Pitfall 2 names the mistake but never shows the wrong hex it produces; pitfalls 2 and 3 do not say why the mistake tempts.
6. The padding rule and the decimal to binary method (under B).

Confusing order: the label map for bits 15 to 0 (line 127) comes after the figure that uses "Immediate Value" (line 111); "unsigned" (line 98) comes before "signed" (line 173); the encode card covers R-type but sits under the I-type heading (acceptable, it follows both cases).

## Short checklist: the "no" answers

- 4 (formal statement in one place): no, flow and closing box.
- 8 (every number traceable): no, 65536 and the weights in stand-alone blocks.
- 10 (reason at each step): no, invert and add 1.
- 16 (every slide point adds something): partly, `rs`, `rt`, `rd`, `shamt` role cells.
- 17 (notation mapped once): partly, Slide 16's `op`, the slides' orange boxes.
- 18 (terms defined at first use): no, unsigned, immediate, magnitude.
- 19 (one name, one meaning): no, `op`; join and concatenate; machine instruction and machine word.
- 21, 22 (delete test, one home): no, see above.
- 24 (strong sentences hold): yes, except the count in the pitfall title.
- 26 (same names in text, table, figure): no, second drawing.
- 27 (numbers correct): yes.

## Quick Revision: MIPS Instruction Set (recap line only)

**Pass.** Recall: all eight rows are facts the section taught, nothing new. Correctness: every cloze and number is right (32 bits, 5 bits, widths 6, 5, 5, 5, 5, 6, `000000`, 32, `rs, rt, rd`, 16 bits signed, $-32768$ to $+32767$, 35 `100011`, 43 `101011`, eight 4-bit nibbles, bits 31 to 26). Links: every link lands on a subsection that teaches its row. One note, not a failure: the "I-type fields" row links to `#l4-i-type-format`, where "signed" appears only in the drawing and "source for `sw`" not at all; both are taught in `#l4-encode-i-type`.

## Top 5 fixes to reach 10

1. **Cut the five repeats.** Drop the closing box bullets the flow already gave (or drop the box and keep the two cards as the formal statement); keep one statement of the 32-bit width in the opening; merge the two sentences of line 100; leave only the $-4$ working at lines 177 and 178 and let the cards hold the general rule; drop the Width row of the bit-position table.
2. **Define the three terms where they first appear and fix `op`.** Say what an immediate is (a constant stored in the instruction itself) beside "I for Immediate"; say unsigned and signed in plain words at line 98; move the "16 bit offset" and "Immediate Value" map above the second figure, or relabel the amber box; write `add rd, rs, rt` in place of `op rd, rs, rt`; keep one of join and concatenate, and one of machine instruction and machine word; split pitfall 3 into two bullets and fix the count.
3. **Rebuild the signed immediate passage problem first, with reasons.** Start from a need (a word below the base, such as `-4($s1)`), work $-4$ in full, show the weight view once ($-32768 + 32764 = -4$), write $2^{16} = 65536$, give the one-line reason for invert and add 1, then quote the slide's sentence and the range.
4. **Close the working gaps.** State the pad-with-zeros rule; convert 3000 once step by step with bit numbers; give each stand-alone Check its weights line (1024, 32, 1 for the upper half; 2048, 64, 1 for the lower half); set the `sw $5, 3000($2)` case as lines, one chain per line; add the reason `$5` stays in `rt`.
5. **Tie the text to the slides' pictures and finish the figure notes.** One sentence each for Slides 15, 17 and 18 on their three rows, the yellow callouts and the orange boxes of four; add Slide 16 to the `op` map; say what `shamt` is for and why `funct` exists; in the first figure note say the outline colours of the bottom row only alternate, and point out that the border between bits 16 and 15 is the one field border on a nibble border; show the wrong hex in pitfall 2; replace "outside Slides 14 to 18" with "this code is not on the slides".
