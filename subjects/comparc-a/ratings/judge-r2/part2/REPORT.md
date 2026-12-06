# Judge report: part2, version A, round 2

Scored section: `## R-Type and I-Type Instruction Encoding` (`A/part2.md` lines 5 to 391, with its six `###` subsections, three examples, three questions, two figures and one widget). The chapter opener (lines 1 to 3) and the term cards are read in context. `## Quick Revision: MIPS Instruction Set` gets the recap line only.

Sources used: slide images L4-14 to L4-18 (looked at as pictures), `sources/SLIDES.md`, `ASSIGNMENT.md` (no source conflicts listed), the model explanation, `RUBRIC.md` v3, `EXPLANATION_SPEC.md` v3. Both drawings were opened and rendered to `render/l4-r-encoding-bits.svg.png` and `render/l4-r-vs-i-layout.svg.png`, so criterion G is scored on the drawings themselves. Line numbers below are lines of `A/part2.md`.

## Verdict

**Not a pass. Section score 8.4 (before limits 8.4, after limits and caps 8.4). Lowest criterion: E (language) at 7.**

No cap applies: every number recomputes, no slide point of L4-14 to L4-18 is missing, the redo test succeeds. The section is blocked by two things only: the overall score is below 9.0, and criterion E is below 8.

| Criterion | Score | Limit applied |
| :- | :-: | :- |
| A. Idea before formalism | 8 | none |
| B. Worked numbers complete | 9 | none |
| C. Reasons, and questions that teach something new | 9 | none |
| D. Source points explained | 9 | none |
| E. Language | 7 | "term used before its definition in three or more places" (E at most 7); my own score was 7 as well |
| F. Prose economy | 8 | "one or two repeats" (F at most 8); my own score was 8 as well |
| G. Figures walk with the text | 9 | none |

Average: (8 + 9 + 9 + 9 + 7 + 8 + 9) / 7 = 59 / 7 = 8.43, so **8.4**.

Recap line for the Quick Revision section: **pass** (details near the end).

## Criteria, with evidence and the smallest change

### A. Idea before formalism: 8

Good: the section opens with the problem in plain words ("A processor cannot read assembly names such as `add` or register names such as `$t0`. Its circuits read only binary 0s and 1s."), the R-type subsection counts the bit budget before any field name ("Three register numbers take $3 \times 5 = 15$ bits, leaving $32 - 15 = 17$ bits"), the I-type subsection shows the offset problem with numbers before the format (31, 63, an 80-byte array), and both steps cards come after a case run in numbers.

What holds it at 8:

- Line 130, the heading "Encoding I-Type Instructions and Signed Immediates" opens with a sentence about the slide's picture, not about the problem: "[Slide 17] repeats the three-row encoding picture for `lw $5, 3000($2)`."
- Lines 105 to 117: the I-type format is stated in general ("It keeps `opcode`, `rs`, and `rt` in bits 31 to 16 ... merge into one 16-bit field") before its concrete case, `lw $t0, 1002($s2)`, which only arrives after the figure.
- Line 101: the definitions of **unsigned** and **signed** are dropped between the first sentence of the argument and its continuation. "Signed" is not needed until line 189.
- Line 199: the general encoding card, which also covers R-type, sits at the end of the I-type subsection under a heading that names only I-type and signed immediates.
- No "Think of it like this" (C5) anywhere, although the fixed-boxes idea (a form with fixed boxes) is an easy one to map.

Smallest change: open line 130 with the problem ("An I-type instruction is encoded the same way, with one thing easier: the 16-bit immediate already ends on a hex digit border"), move the `lw $t0, 1002($s2)` table directly after the sentence that says three fields are traded for one, and move the signed definition to line 189.

### B. Worked numbers are complete: 9

Evidence: every example and worked solution has Given, Find, Method, numbered working, a collected result, Check and Answer. Repeated work is written every time, for example all eight nibbles of each instruction ("Bits 27 to 24: `1100` $= 8 + 4 = 12 = \mathbf{\text{C}}$") and all seven subtractions of the 3000 conversion ("$952 - 512 = \mathbf{440}$ (sets bit 9, since $2^9 = 512$)"). Every number was recomputed by script and is right. The redo test succeeds.

What holds it below 10:

- Every Check opens with one sentence that carries four to seven equations, against "one sum per line under Check too": "Upper halfword weights: `opcode` starts $26 - 16 = 10$ bits up ($2^{10} = 1024$), `rs` starts $21 - 16 = 5$ bits up ($2^5 = 32$), and `rt` has weight $1$."
- The `sw $5, 3000($2)` case (lines 182 to 187) is worked by difference and never collects its 32-bit row. The slide prints that row; the notes print only the new opcode and the new first nibble.
- Step 3 of the `lw` example never says why $2^{10}$ and $2^6$ are skipped ($1024 > 952$, $64 > 56$).
- The `add` example has two checks in one ("Both halfwords match, and the hexadecimal string matches Slide 15").

Smallest change: turn each weight sentence into a three-line list (one weight per line), print the collected `sw` row `1010 1100 0100 0101 0000 1011 1011 1000`, and add "1024 does not fit in 952, so bit 10 stays 0".

### C. Reasons at every step, questions that teach something new: 9

Evidence: all branches of both steps cards are fired with numbers (table below). No solution replays a worked path: Question 1 fires the negative-immediate branch inside a full encoding, Question 2 fires I-type `sw` with a negative immediate in decoding, Question 3 asks for an argument the text never makes (64 registers) on fresh numbers and names the common wrong answer ("Doubling from 32 to 64 registers adds only 1 extra bit, so I-type keeps a 15-bit immediate and R-type needs only 33 bits.").

What holds it below 10: several solution steps say what, not why. Question 1, step 4: "**Join the four `sw` fields.** Placing bits 31 down to 0 side by side gives ..." and step 5 "Regroup into eight 4-bit nibbles" carry no reason, although a solution must stand alone. No step anywhere says why a field is padded to its width.

Smallest change: one reason clause in each such step ("the fields are 6, 5, 5 and 16 bits wide and a hex digit is 4 bits, so only the joined row can be cut in fours").

### D. Source points are explained, not restated: 9

Evidence: every point of L4-14 to L4-18 is in the notes (list below), each with a reason or an instance. Slide phrases stand in their own sentence ("[Slide 18] states this rule in one line: **The immediate value is signed**."). Notation changes are mapped (`op` and `opcode`; `16 bit offset` and `Immediate Value`; `0x0062 2020` "printed without a space as `0x00622020`").

What holds it below 10:

- The first bullet of Slide 14 is close to a rewording: "Every MIPS instruction is 32 bits long, the same width as a register and a data word." No reason for the equal width is given.
- Slide 16's "regularity principle" is explained ("keeping one layout for every instruction") but not tied by name to Design Principle 1 on Slide 6, which is what the slide's wording points at.
- The whole decoding subsection and the two's complement mechanics are additions. Only the `sub` code is labelled as one ("This code is not on the slides").
- The middle (filled) row of Slide 15 is never described on its own; it is only mentioned as "above the filled bit row".

Smallest change: one clause each: "the slide's **regularity principle** is Design Principle 1 from [Slide 6]", and "decoding is not drawn on the slides; it is the same picture read backwards".

### E. Language: 7 (limit applies)

Terms used with no definition at first use, four places, so the limit "E at most 7" applies:

1. "halfword", first at line 77 ("Upper halfword weights:") and about thirty times after. No sentence says a halfword is 16 bits.
2. "register file", line 376, in a question title ("Doubling the MIPS register file inside a 32-bit instruction").
3. "datapath", line 105 ("an addition from datapath design later in this course").
4. "memory dump", line 218 ("In a raw memory dump").

Also: `0x` is used from line 75 and explained only at line 213; the digits A to F are used at line 156 ("$12 = \mathbf{\text{C}}$") and the list `A` to `F` appears only at line 213.

One thing with several names: "base register" (line 101), "Base address register" (line 122), "base pointer" (line 189), "the base address always sits in `rs`" (line 182). Also "function field" (line 30) and "function code" (line 209).

Dense sentences (more than one claim, two or more brackets):

- Line 193: "Inverting every bit (`0` to `1`, `1` to `0`) subtracts $4$ from all-ones, giving $65535 - 4 = 65531$ (`1111 1111 1111 1011`)."
- Line 280: "On `add $7, $5, $1` (`0, 5, 1, 7, 0, 32`), field-by-field hex writes `0517020` (seven digits, wrong bits) instead of `0x00A1 3820`, missing the nibble `1010` (`A`) shared by `rs` and `rt`."
- Line 77, quoted under B.

Tone: stiff next to the model the student sent. There is no "Think of it like this", no turn marker of the kind "Now imagine", and phrases such as "Yellow callout boxes route `$4`, `$3`, and `$2` into `rd`, `rs`, and `rt`" and "invites mistakes" are not basic English.

Wording stops (two readings, no cap): line 42 and line 126, listed under the claim check.

Smallest change: define the four terms where they first appear (or replace "halfword" by "upper 16 bits" and "register file" by "set of registers"), keep one name for the base register, and split the three quoted sentences.

### F. Prose economy: 8 (limit applies)

The repeat scan finds two repeats (limit: F at most 8), the sample of ten has one sentence that fails the delete test, and there are thin spots. Details in the repeat scan and the sample below.

Smallest change: cut the two repeats and the alignment aside at line 126, and use the space for the missing sentences listed under "Thin spots".

### G. Figures walk with the text: 9

Both notes were read against the drawings and are accurate in every statement (checked: arrow targets, colours, which outline is violet, the one field border that meets a nibble border, the label `16-bit offset (Immediate Value)`). Each note says what the figure shows, where to start, what to follow and one thing to find ("Find the third nibble from the left, outlined in violet across bits 23 to 20. It joins `011` from `rs` with `0` from `rt` to make `0110`, giving `6`."). Each figure has an introducing sentence. The slide grids are also given as tables. The widget has one line inside its block that says what to try and what to watch, and the prose does not say it again.

What holds it below 10:

- `l4-r-encoding-bits` comes after the whole `add` example (line 89). The idea it draws is first stated at line 42, and the working it draws is step 4 at line 62. No line reads a value off the figure before it is shown, so the limit does not apply, but the figure would do more work at step 4.
- The steps of the three examples never say where on the slide the result can be seen (the filled row, the orange-boxed row).
- The widget line names presets by internal ids: "Load presets `l4-15`, `l4-17`, and `l4-18`".

Smallest change: write the `add` example in the flow so the figure can sit right after step 3, and add "this is the middle row on [Slide 15]" to step 3 and "the bottom row" to step 4.

## Source points of L4-14 to L4-18

| Slide | Point | Status |
| :- | :- | :- |
| L4-14 | Instructions, like registers and words of data, are 32 bits long | Present, lightly explained (near rewording, consequence added) |
| L4-14 | Example `add $t0, $s1, $s2` | Explained (used as the concrete case) |
| L4-14 | Registers are numbered: `$t0` 8, `$s1` 17, `$s2` 18 | Explained ($2^5 = 32$, so 5 bits) |
| L4-14 | Format name R-type, "R" for aRithmetic | Explained |
| L4-14 | Bit row `000000 10001 10010 01000 00000 100000` | Explained (table, each value decomposed) |
| L4-14 | Labels `op rs rt rd shamt funct` and their six descriptions | Explained (Role column; why `op` is 0 and `funct` picks the variant) |
| L4-14 | Widths 6, 5, 5, 5, 5, 6 | Explained (sum to 32) |
| L4-15 | Ruler with bit positions 31..26, 25..21, 20..16, 15..11, 10..6, 5..0 | Explained (table) |
| L4-15 | `add $4, $3, $2` with callouts `rd`, `rs`, `rt` | Explained (step 1 and figure) |
| L4-15 | Filled bit row | Explained (steps 2 and 3) |
| L4-15 | Bottom row grouped in fours by orange boxes | Explained (step 4, nibble rule) |
| L4-15 | Encoding = 0x00622020 | Explained and recomputed |
| L4-16 | Consider load-word and store-word; regularity would leave 5 or 6 bits for the offset, too little | Explained with numbers (31, 63, 80 bytes) |
| L4-16 | Design Principle 3: Good design demands a compromise | Explained (the trade is named) |
| L4-16 | New format I-type, "I" for Immediate, for data transfer instructions | Explained |
| L4-16 | Example `lw $t0, 1002($s2)` and its bit row | Explained (table, offset bits summed) |
| L4-16 | Labels `op rs rt 16 bit offset`, widths 6, 5, 5, 16, second layout row | Explained (table and figure) |
| L4-17 | Ruler with `Immediate Value` in bits 15 to 0 | Explained |
| L4-17 | `lw $5, 3000($2)` with callouts `rt`, `Immediate`, `rs` | Explained |
| L4-17 | Filled bit row and nibble row | Explained (steps 2 to 5) |
| L4-17 | Encoding = 0x8C450BB8 | Explained and recomputed |
| L4-18 | `sw $5, 3000($2)`, same picture | Explained by difference from `lw` |
| L4-18 | Filled bit row for `sw` | Explained by difference; the full row is not printed (listed under B) |
| L4-18 | Encoding = 0xAC450BB8 | Explained and recomputed |
| L4-18 | The immediate value is signed | Explained (two's complement on $-4$, range) |

Missing: none. Restated only: none; the 32-bit bullet is the weakest.

## Recomputation

Every final answer and every line of every example and solution was recomputed with a script (field packing, nibble grouping, both halves of every check, the seven subtractions for 3000, the two's complement lines, the four pitfall encodings, the 64-register arithmetic).

**Numbers that failed: none.**

Confirmed values: `add $t0, $s1, $s2` fields match Slide 14; `add $4, $3, $2` = 0x00622020; `lw $t0, 1002($s2)` row matches Slide 16; `lw $5, 3000($2)` = 0x8C450BB8; `sw $5, 3000($2)` = 0xAC450BB8 (bit 29 is the only bit that changes); `0x8C22 0008` = `lw $2, 8($1)`; `0x012A 8022` = `sub $s0, $t1, $t2`; pitfalls 0x00613020, 0x00C30820, 0x00A13820, 0x8D240010, 0x8C890010, and 0xFFF4 = -12; `sw $t5, -24($s2)` = 0xAE4DFFE8; `0xAFB0 FFF8` = `sw $s0, -8($sp)`; $6+6+6+6+5+6 = 35$, $32 - 18 = 14$, range $-8192$ to $+8191$.

Checks, by the fail test:

| Check | A mistake that would make it fail |
| :- | :- |
| `add` example | Converting field by field (third nibble wrong) changes the hex half to something other than 98. The match with Slide 15 also catches swapped registers. |
| `lw` example | A wrong bit in the 3000 conversion makes `0x0BB8` differ from 3000; a wrong nibble in the upper half breaks 35909. |
| `sw` bullets | Changing the wrong nibble breaks 44101. |
| Decode example (`sub`) | Cutting `rs` or `rt` one bit off changes $9 \times 32 + 10$ away from 298. |
| Question 1 | Forgetting the "add 1" gives `0xFFE7`, and $65511 - 65536 = -25$, not $-24$. |
| Question 2 | Reading the immediate as unsigned leaves 65528, not $-8$; a wrong field cut breaks 44976. |

All six can fail, so all count.

## Facts that are not on the slides

| Statement | Verdict |
| :- | :- |
| "Six bits can name at most $2^6 = 64$ basic operations" and `op` 0 plus `funct` for register arithmetic | Correct |
| `lw` opcode 35, `sw` opcode 43, `add` funct 32, `sub` funct 34 | Correct (35, 43 and 32 can also be read off the slides' bit rows) |
| "Keeping `opcode`, `rs`, and `rt` aligned lets hardware start reading both registers while decoding the format" | Correct, labelled as an addition |
| Two's complement: invert and add 1, bit 15 has weight $-2^{15}$, range $-32768$ to $+32767$ | Correct |
| "a 4-byte word must sit at a byte address divisible by 4" | Correct, labelled as from Slide 11 |
| "the usual expansion is Microprocessor without Interlocked Pipeline Stages" (opener) | Correct |
| Register numbers `$t1` 9, `$t2` 10, `$s0` 16, `$t5` 13, `$sp` 29 | Correct (Slide 9) |
| 64 registers: 6-bit register fields, 35-bit R-type, 14-bit immediate | Correct |

No wrong fact found.

## Claim check

| Line | Claim (strong word) | Verdict |
| :- | :- | :- |
| 7 | "Its circuits read **only** binary 0s and 1s." | Holds |
| 10 | "**Every** MIPS instruction is 32 bits long" | Holds (Slide 14) |
| 13 | "selecting **any** one register takes 5 bits because $2^5 = 32$" | Holds |
| 19 | "**Every** instruction begins with a 6-bit operation code" | Holds |
| 19 | "Six bits can name **at most** $2^6 = 64$ basic operations." | Holds |
| 21 | "six fields whose widths sum to ... 32 bits" (count) | Holds: six fields, sum 32 |
| 42 | "the 4-bit nibble boundaries do **not** match the field borders" | Needs a condition. One border does match: the section's own figure note says "the guide between bit 16 and bit 15 is the only field border that lands cleanly on a nibble border", and line 130 says "the border between bits 16 and 15 sits on a nibble border". Two natural readings (not all match, or none match), so this is a wording stop under E, no cap. Repair: "five of the six field borders fall inside a nibble". |
| 42 | "You **cannot** convert each field directly to hexadecimal." | Holds, backed by pitfall 2 |
| 44 | "three horizontal rows" (count) | Holds against the slide |
| 96 | "the **only** field border that lands cleanly on a nibble border" | Holds (borders at 26, 21, 16, 11, 6; nibble borders at multiples of 4) |
| 101 | "holds zero or positive integers **only**" | Holds |
| 101 | "reach **at most** $2^5 - 1 = 31$ ... **at most** $2^6 - 1 = 63$" | Holds |
| 101 | "spans $20 \times 4 = 80$ bytes, which overflows **both** widths" | Holds loosely: the last word starts at byte 76, above 63. Better said that way. |
| 103 | "MIPS keeps **every** instruction 32 bits long" | Holds |
| 105 | "matching R-type bit for bit" | Holds for the positions (figure) |
| 126 | "1002 is not a multiple of 4, **so** a running program would need `$s2 + 1002` to be a multiple of 4" | The conclusion is true, but it follows from the alignment rule, not from the "since" clause. What follows from 1002 not being a multiple of 4 is that `$s2` itself cannot be one. Wording stop, no cap. |
| 126 | "still encodes **any** 16-bit integer directly" | Holds |
| 130 | "**only** `opcode`, `rs`, and `rt` in bits 31 to 16 cross nibble borders" | Holds (borders at 28, 24, 20) |
| 182 | "the **exact same** three-row diagram and callouts" | Holds against Slide 18 |
| 182 | "the base address **always** sits in `rs`" | Holds for `lw` and `sw`; it is the base register that sits there |
| 182, 184 | "**Only** `opcode` changes", "flipping **only** bit 29" | Holds |
| 189 | "holds **only** $0$ and positive offsets, so it could **never** step backward" | Holds |
| 191 | "**all** sixteen `1`-bits ... equal $2^{16} - 1 = 65535$" | Holds |
| 197 | "covers integers from $-32768$ through $+32767$" | Holds |
| 200, 223 | Scope lines of the two steps cards ("three-register R-type arithmetic ... I-type load or store") | Holds; the condition is written |
| 211 | "invert **every** bit to get $65535 - m$, and add 1 to get $65536 - m$. Bit 15 is `1`." | Holds for $m$ from 1 to 32768 |
| 278 | "**Four** encoding and decoding mistakes" (count) | Holds: four bullets |
| 281 | "**Every** other field in R-type and I-type is unsigned" | Holds |
| 381 | Answer: "grows to 35 bits ... 14 bits ... one quarter" | Holds |
| 385 | "**Every** register field in an instruction grows by 1 bit." | Holds |

Slide hedges: the five slides carry no "may", "can" or "usually" that the notes dropped. Slide 14's "e.g." before the register numbers is kept as "For example".

Contradictions: none. Needs a condition: line 42. Muddled reason: line 126.

## Repeat scan

| Main idea | Home | Other places | Verdict |
| :- | :- | :- | :- |
| Fixed 32-bit instructions cut into fields | Key idea box, line 10 | line 103 (one clause) | Reference |
| A register number takes 5 bits | Line 13 | Question 3 (new case, 64 registers) | Practice view |
| `op` and `opcode` are the same field | Line 19 | Line 36 | **Repeat**: "While [Slide 14] and [Slide 16] write `op`" says again "labelled `op` on [Slide 14] and [Slide 16]". Keep line 36 (it adds the three slides that write `opcode` and the choice), cut the clause in line 19. |
| Assembly order `rd, rs, rt`, machine order `rs, rt, rd` | Line 32 (plain) | Example step 1 (shown), figure note (tied to the picture), card step 2 (formal), pitfall 1 (mistake), decode card step 4 | One view each, no repeat |
| Join all 32 bits, then cut in fours | Line 42 (plain) | Example step 4 (shown), card step 4 (formal), pitfall 2 (mistake), questions (practice) | No repeat |
| I-type layout: top 16 bits kept, three fields merge | Line 105 | Figure note and figure label | Figure tie, allowed |
| In I-type, `rt` takes the other register and `rs` the base | Line 117 ("Because I-type has no `rd` field") | Line 182 ("Because I-type has only two register fields ...") | Borderline. Line 182 gives the same reason again but for the new case (source, not destination). Not counted; could shrink to "By the same rule". |
| Halfword weights for the check | `add` example, line 77 | Lines 169, 262 (in-text examples), 323, 362 (solutions), 186 (label) | Not counted: each block has to show the source of its weights, and solutions stand alone. The same two sentences still come back five times; a small table of the six weights once in the text would let the in-text examples refer to it. |
| Bit 15 has weight $-2^{15}$ | Line 194 | Line 197 | **Repeat**: "Because bit 15 carries weight $-2^{15} = -32768$" comes three lines after "bit 15 carries weight $-2^{15} = -32768$ instead of $+32768$". Keep the first; start line 197 with "Because of that negative weight". |
| Negate: invert, add 1 | Line 193 (shown) | Cards (formal), pitfall 3 (mistake), Questions 1 and 2 (practice) | No repeat |
| Signed range $-32768$ to $+32767$ | Line 197 | Card step 3 (uses it as branch labels), Question 3 (one clause, for comparison) | References |

Repeats: **two**, both small. No case is worked twice and no result appears more than three times.

## Path check

Branches of the encoding card (line 199) and the decoding card (line 222):

| Id | Branch or exit | Fired in the text | Fired in a question |
| :- | :- | :- | :- |
| E1 | Encode, R-type (opcode 0, `shamt` 0, `funct`) | `add $4, $3, $2` example; `add $t0, $s1, $s2` table | |
| E2 | Encode, I-type `lw` | `lw $t0, 1002($s2)` table; `lw $5, 3000($2)` example | |
| E3 | Encode, I-type `sw` | `sw $5, 3000($2)` by difference | Question 1 |
| E4 | Immediate not negative | 1002, 3000 | |
| E5 | Immediate negative | $-4$ (immediate only) | Question 1 ($-24$, inside a full encoding) |
| D1 | Decode, opcode 0, R-type | `0x012A 8022` example | |
| D2 | Decode, opcode 35 | `0x8C22 0008` small case | |
| D3 | Decode, opcode 43 | | Question 2 |
| D4 | Bit 15 of the immediate is 0 | `0x8C22 0008` | |
| D5 | Bit 15 of the immediate is 1 | `0xFFFC` (immediate only) | Question 2 |

Every branch is fired with numbers. Paths: `add` example E1; `lw` example E2, E4; `sw` case E3, E4; Question 1 E3, E5 (new); small decode D2, D4; `sub` example D1; Question 2 D3, D5 (new). No two rows are the same and no solution replays a worked path. Question 3 is conceptual: the text never argues what a wider register field costs, the solution uses numbers the notes have not used, and it names the common wrong answer.

One exit is named and not followed: decode card step 2, "Later in this chapter you will meet other I-type opcodes and the J-type jump format." Those slides are outside L4-14 to L4-18, so this is not a finding for the pilot.

## Cold read: where I stopped

1. Line 19: one paragraph defines `opcode`, the count 64, `op` 0, `funct`, `shamt` and shifts before the table shows any of them.
2. Line 36: `op` and `opcode` explained a second time.
3. Line 42: "do not match the field borders", then later one border does match.
4. Line 44: the middle row of Slide 15 is never described; "route" and "callout" needed a second look.
5. Line 75: `0x` and a hex number with a space, with no word on `0x` yet.
6. Line 77: "halfword", and "starts $26 - 16 = 10$ bits up" with no sentence on why a field's value times its weight gives the 16-bit number.
7. Line 89: the figure that shows the nibble crossing comes after the example is over.
8. Line 101: two definitions in the middle of the argument; "Under regularity" with no pointer to the principle the slide means.
9. Line 105: "datapath".
10. Line 126: the alignment aside; I had to work out what the "so" was claiming.
11. Line 130: a heading that opens on the slide's picture.
12. Line 145 to 148: why bit 10 is skipped is left to the reader.
13. Line 189: "base pointer" for what was the base register.
14. Line 193: one bullet with two brackets and three results.
15. Line 199: a card for R-type and I-type under an I-type heading.
16. Line 218: "memory dump".
17. Lines 279 to 282: four long bullets with two or three brackets each.
18. Line 376: "register file".

## Redo test

**Original inputs.** I covered the solution of the `lw $5, 3000($2)` example and worked it from the notes above it: opcode 35 and the `rs`/`rt` mapping from lines 117 to 124, the nibble rule from line 42. Result `0x8C450BB8`. Success.

**Changed inputs, so that another rule fires.** `lw $t0, -4($s1)`, which the text names at line 189 and never encodes in full (negative branch, register numbers above 15): opcode `100011`; `rs` = 17 = `10001`; `rt` = 8 = `01000`; immediate `1111 1111 1111 1100` from line 193. Joined and cut in fours: `1000 1110 0010 1000 1111 1111 1111 1100` = `0x8E28FFFC`. Check: $35 \times 1024 + 17 \times 32 + 8 = 36392$ and $8 \times 4096 + 14 \times 256 + 2 \times 16 + 8 = 36392$. Success, from the notes alone (script agrees).

**Decoding with changed inputs.** `0x02328020` with the decode card: opcode 0, `rs` 17, `rt` 18, `rd` 16, `shamt` 0, `funct` 32, so `add $s0, $s1, $s2`. Success.

Where the notes did not tell me what to do: nothing blocked. Two things I had to bring myself: how to turn a small decimal into 5 bits (shown only by instance, "$3 = 2 + 1$"), and the digits A to F.

## Sample of ten sentences (delete test), chosen by position

| # | Line | Sentence | What the reader loses | Verdict |
| :-: | :-: | :- | :- | :- |
| 1 | 7 | "Hardware then splits those bits apart at fixed positions." | A fact that sets up fields | Stays |
| 2 | 19 | "Six bits can name at most $2^6 = 64$ basic operations." | The reason `funct` exists | Stays |
| 3 | 36 | "Reading 32 raw binary digits by eye invites mistakes, so programmers write machine instructions as eight hexadecimal digits." | The reason for hex | Stays |
| 4 | 44 | "The top row is an empty 32-bit ruler." | A place on the slide | Stays |
| 5 | 84 | "Both halfwords match, and the hexadecimal string matches [Slide 15]." | A checkpoint | Stays |
| 6 | 105 | "Keeping `opcode`, `rs`, and `rt` aligned lets hardware start reading both registers while decoding the format (an addition ...)." | A reason for the shared top half | Stays, with "datapath" removed or explained |
| 7 | 126 | "Since $4 \times 250 + 2 = 1000 + 2 = 1002$, 1002 is not a multiple of 4, so a running program would need `$s2 + 1002` to be a multiple of 4." | Nothing the encoding needs; the reasoning is muddled | **Fails** |
| 8 | 182 | "[Slide 18] shows the exact same three-row diagram and callouts for `sw $5, 3000($2)`." | Their place | Stays |
| 9 | 197 | "[Slide 18] states this rule in one line: **The immediate value is signed**." | The slide's wording | Stays |
| 10 | 218 | "To recover the assembly instruction, run the bit slicing in reverse." | The plain idea of decoding | Stays |

Nine of ten stay.

## Useless prose and repeats that could be cut

- Line 126, the alignment aside: "In MIPS, a 4-byte word must sit at a byte address divisible by 4, a rule called **word alignment** (an addition here from [Slide 11]). Since $4 \times 250 + 2 = 1000 + 2 = 1002$, 1002 is not a multiple of 4, so a running program would need `$s2 + 1002` to be a multiple of 4. The bit format itself still encodes any 16-bit integer directly into bits 15 to 0." Cut, or keep one clear sentence: "1002 is not a multiple of 4; that is fine for the format, which stores any 16-bit number, as long as `$s2` plus 1002 is a multiple of 4 when the program runs."
- Line 19: "labelled `op` on [Slide 14] and [Slide 16]" (said again at line 36).
- Line 197: "Because bit 15 carries weight $-2^{15} = -32768$" (said at line 194).
- Line 228, inside the card: "Later in this chapter you will meet other I-type opcodes and the J-type jump format." A pointer forward; one clause in the card's scope line would do.
- Line 212: "Verify that the field widths sum to 32" inside step 4, when the widths are fixed by the format and the sum was shown at lines 21 and 126.
- Lines 169 and 262: the weight sentences of the two later in-text examples, once a small weight table exists (see the repeat scan).

## Passages that are thin or skip a step

1. Line 77: no sentence says why value times weight gives the half. One line is enough: "Inside the upper 16 bits, `rt` fills the lowest 5 places, so `rs` begins 5 places up and each 1 of `rs` is worth $2^5 = 32$."
2. Lines 54 to 60: why each field is padded to its width (hardware cuts at fixed positions, so a short field would shift every bit after it).
3. Lines 145 to 148: the two skipped powers in the 3000 conversion.
4. Lines 182 to 187: the full `sw` row and its eight nibbles are not written; the slide prints them.
5. Line 26 to 28: what the letters `rs`, `rt` and `rd` stand for is never said, though a first-time reader will ask.
6. Line 103: what is given up in the compromise (one layout for all instructions) is clearer in the term card ("trading format uniformity for fixed length") than in the text.
7. Lines 156 to 161: the digits A to F are used with no line that lists 10 = A up to 15 = F before them.
8. Question 1, steps 4 and 5; Question 2, step 1: steps with no reason.

## Confusing order, and terms used before their definition

- "unsigned" and "signed" at line 101, before the sentence that needs only one of them; "signed" is needed at line 189.
- The I-type concrete case (line 117) after the general layout (line 105).
- The general encoding card at the end of the I-type subsection (line 199).
- `l4-r-encoding-bits` after the example it draws (line 89).
- "halfword" (line 77), "datapath" (line 105), "memory dump" (line 218), "register file" (line 376): never defined.
- `0x` used at line 75, explained at line 213.
- "base register", "Base address register", "base pointer": one thing, three names.

## Quick Revision: MIPS Instruction Set (recap line only)

**Recap line: pass.**

- *Recall:* all eight rows are facts the section taught (width and 5-bit register numbers; R-type fields; operand order; I-type fields; `lw` 35 and `sw` 43; signed range; nibble rule; read `opcode` first). Nothing new.
- *Correctness:* every cloze answer and number is right (32 bits, 5 bits, 6/5/5/5/5/6, `000000`, `add` 32, `rs, rt, rd`, 16 bits, `100011`, `101011`, $-32768$ to $+32767$, eight 4-bit nibbles, bits 31 to 26).
- *Links:* all six targets exist and land on a section that teaches the row. One could be better: "R-type operand order" links to `#l4-encode-r-type`, where the rule is applied in step 1; the sentence that states it is in `#l4-r-type-format`.

## Short checklist (only the "no" answers)

1. Heading opens with a plain sentence: no at line 130.
3. Concrete case before the general rule: no for I-type (lines 105 and 117).
7. One equation chain per line: no in the opening sentence of every Check (lines 77, 169, 262, 323, 362) and at line 193.
10. Reason wherever it changes: no at Question 1 steps 4 and 5.
18. Every term defined at first use: no (halfword, register file, datapath, memory dump).
19. One name per thing: no (base register and base pointer; function field and function code).
20. One idea per sentence at about 25 words: no at lines 77, 193, 279 to 282.
21. Every sampled sentence passes: no at line 126.
22. One home per idea: no, two repeats (lines 36 and 197).
24. Every strong sentence holds: one wording stop at line 42.

All other items: yes. Item 27 (every number recomputed and correct): yes.

## Top 5 fixes that would bring it to 10

1. **Define or replace the four undefined terms, and keep one name per thing (E, lifts the limit).** Say once "the upper 16 bits (bits 31 to 16) and the lower 16 bits (bits 15 to 0)" and use those words, or define "halfword" there. Write "set of registers" for "register file", drop "datapath", write "a listing of memory contents" for "memory dump". Use "base register" everywhere. Explain `0x` and list A to F at their first use in line 75 and line 156.
2. **Split the dense sentences and add the plain, friendly layer the student's model has (E, A).** One weight per line in each Check; one result per line in the $-4$ bullets; pitfall bullets as "the wrong move / why it tempts / the case" in three short sentences. Add one "Think of it like this:" for fields (a form with fixed boxes: the box, not the label, tells the machine what a number means) and plain turn markers ("Now look at where the boxes end").
3. **Repair the order (A, G).** Open "Encoding I-Type Instructions" with the problem, not the slide. Put the `lw $t0, 1002($s2)` case straight after the trade is stated and before the general I-type layout sentence. Move the signed and unsigned definitions to line 189. Give the general encoding card its own heading after both formats. Write the `add` example in the flow so `l4-r-encoding-bits` sits at step 4, and tie steps 3 and 4 to the middle and bottom rows of the slide.
4. **Cut the two repeats and the alignment aside, and fix the one overstated sentence (F, E).** Remove the `op` clause from line 19 and the second "bit 15 carries weight" at line 197. Cut or rewrite line 126. Change line 42 to "five of the six field borders fall inside a nibble; only the border between bits 16 and 15 does not".
5. **Fill the thin spots with the freed space (B, C, D).** Why value times weight gives the upper 16 bits; why fields are padded; "1024 does not fit in 952" and "64 does not fit in 56"; the full `sw` row and nibbles; a reason clause in each bare solution step; what `rs`, `rt`, `rd` stand for; "the slide's regularity principle is Design Principle 1"; one clause that marks decoding as an addition to the slides.
