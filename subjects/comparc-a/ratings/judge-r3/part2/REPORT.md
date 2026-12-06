# Judge report: part2, round 3, version A

Scored section: `## R-Type and I-Type Instruction Encoding` (lines 5 to 421 of `A/part2.md`, with its seven `###` subsections, three questions, two figures and one widget). The chapter opener (line 3) and the term cards were read in context. The Quick Revision section gets its recap line only. Pilot range: slides L4-14 to L4-18.

Line numbers below are lines of `A/part2.md`.

## Verdict in one line

**Not a pass.** Section score **8.6** before and after limits and caps (no cap applies). Lowest criterion: **F (prose economy) at 7**, below the floor of 8; the average is also below 9.0. Every number is right, every slide point of L4-14 to L4-18 is present, every branch of both steps cards is fired, and the redo test succeeds. What blocks the pass is small: two repeats, one announcement sentence, three places where a needed reason is missing, and about five wording stops.

| Criterion | Score | Limit applied |
| :- | :-: | :- |
| A. Idea before formalism | 9 | none |
| B. Worked numbers complete | 9 | none |
| C. Reasons and questions | 9 | none |
| D. Source points explained | 9 | none |
| E. Language | 8 | none (fewer than three terms used before definition) |
| F. Prose economy | 7 | two repeats would limit F to 8; the anchor at 7 is met by the thin spots |
| G. Figures | 9 | none |
| **Average** | **60 / 7 = 8.57, so 8.6** | |
| Caps | none | no wrong number, no missing source point, B above 4, redo test passed, no criterion at 6 or below |

Quick Revision recap line: **pass** (one wording note, below).

## What I did

- Read the model explanation (README and four screenshots), `RUBRIC.md`, `EXPLANATION_SPEC.md`, `ASSIGNMENT.md`, `sources/SLIDES.md`, and the slide images L4-14 to L4-18 as images.
- Rendered both drawings (`render/l4-r-encoding-bits.svg.png`, `render/l4-r-vs-i-layout.svg.png`) and read each figure note against its own drawing.
- Recomputed every encoding, every check line and every count with a script (`render/recompute.py`): 14 encodings and 40 arithmetic lines, all correct.
- Ran the project checker from the skill template on the file: 0 errors, 0 warnings, 7 judge candidates (R1), 0 sentences over 25 words. Each R1 candidate is decided below.
- `ASSIGNMENT.md` lists no conflicts between sources, so there is nothing to check under item 5.

## Scores, with evidence and the smallest change that raises each

### A. Idea before formalism: 9

Reason: every concept runs problem, plain idea, concrete case, mechanism, formal statement; both steps cards follow a case run in numbers.

Evidence: the I-type subsection opens with the problem in numbers before any format: "In a 20-word array, each word takes 4 bytes, so the 20th word starts at byte $19 \times 4 = 76$, which already overflows both 31 and 63." The signed immediate is built on $-4$ first, and the slide wording comes last: "[Slide 18] states this rule in one line: **The immediate value is signed**."

What keeps it from 10:
- The rule "Join all 32 bits first, then cut them left to right into eight nibbles" (line 46) arrives before any case in numbers; it rests on the bit position table only.
- "Because I-type has no `rd` field, the destination register `$t0` goes into `rt`" (line 120) uses the layout one block before the table shows it.
- The heading "General Procedure for Encoding R-Type and I-Type" opens with a sentence partly about the document: "Now that you have seen both formats in numbers, one five-step procedure encodes both..."

Smallest change: move the "no `rd` field" sentence below the I-type table, and open the procedure heading with what the procedure is for ("In an exam you get one assembly line and must produce eight hex digits.").

### B. Worked numbers are complete: 9

Reason: Given, Find, Method, working, one collection, Check and Answer are present in the R-type example, the `lw` example, the decode example and both worked solutions; every `=` does one kind of operation; every check can fail.

Evidence: "Upper 16 bits from fields: $35 \times 1024 + 2 \times 32 + 5 \times 1 = 35840 + 64 + 5 = 35909$." and "Upper 16 bits from `0x8C45`: $8 \times 4096 + 12 \times 256 + 4 \times 16 + 5 \times 1 = 32768 + 3072 + 64 + 5 = 35909$." The check takes another route (field values against hex digits) and fails if a field is padded short, joined in the wrong order or a nibble is misread.

What keeps it from 10:
- Line 38 prints the answer of the worked example before it is derived: "(such as `0x0062 2020`)". A number with no source at that point.
- Step 3 of the `lw` example never says why the chain starts at $2^{11}$ and that bits 15 to 12 stay `0` (it does say so for bits 10, 6 and 2 to 0).
- Line 127 gives `0000 0011 1110 1010` for 1002 and line 129 checks the sum, but no line says which bits are set.
- Pitfall 3 uses "$+65524$" for `0xFFF4` with no working.

Smallest change: add "$2^{12} = 4096$ is larger than $3000$, so bits 15 to 12 stay `0`" as the first bullet of step 3, and use a neutral value in line 38.

### C. Reasons at every step, and questions that teach something new: 9

Reason: steps carry their reason, all branches of both cards are fired with numbers, and each question takes a path no worked example took.

Evidence: Question 1 fires the negative immediate inside a full instruction ("Invert every bit (giving $65535 - 24$): `1111 1111 1110 0111`."), Question 2 decodes `sw` with bit 15 set, and Question 3 asks for an argument the text has not made and names the wrong answer: "That forgets that *every* register field grows by 1 bit."

What keeps it from 10: the solutions state the operand placement without its rule. Question 1, step 1: "Base register `$s2` goes to `rs` $= 18$, store source `$t5` goes to `rt` $= 13$" says what, not why (the rule "the register inside the parentheses is the base and always goes to `rs`" is in the text, and a solution stands alone).

Smallest change: one clause in step 1 of each worked solution naming the rule.

### D. Source points are explained, not restated: 9

Reason: every bullet, label, number and picture element of L4-14 to L4-18 is in the notes with a reason or an instance; the three picture slides are told row by row with links; notation changes are mapped; additions are labelled.

Evidence: "While [Slide 14] and [Slide 16] write `op`, [Slide 15], [Slide 17], and [Slide 18] write `opcode` for bits 31 to 26. From here on we use `opcode`." and "[Slide 16] labels bits 15 to 0 as `16 bit offset`, while [Slide 17] and [Slide 18] label the same field **Immediate Value**."

What keeps it from 10:
- Slide 16's "We would have only 5 or 6 bits" is given an instance but not its reason. The notes say "Then the offset would have to fit inside a 5-bit or 6-bit field" and never say which fields those are (`rs` and `rt` are taken by the two registers, so the offset would have to sit in `rd` or `shamt`, 5 bits, or `funct`, 6 bits).
- "the slide's **regularity principle**" appears before its plain meaning, and the gloss "That is Design Principle 1 from [Slide 6]: keeping one layout for every instruction" replaces Slide 6's own words, "Simplicity favors regularity". This points outside the slide range, so it is a wording item, not a cap.
- Two additions are not labelled: "lets the processor fetch every instruction in a single 4-byte read" and the 64-operation reason for `funct`.

Smallest change: one sentence naming the 5-bit and 6-bit fields, and quote "Simplicity favors regularity".

### E. Language a first-time reader can follow: 8

Reason: short plain sentences, friendly turn markers, checker finds no sentence over 25 words; but the cold read stopped on wording five times.

Evidence of the stops:
1. Line 93: "each `1` in `rs` is worth $2^5 = 32$ and each `1` in `opcode` is worth $2^{10} = 1024$." Two readings. Read as "each 1 bit", it is false (in `rs` = `00011` the two 1 bits are worth 32 and 64 inside the upper half). Read as "each unit of the field's value", it is true and matches the lines below ($3 \times 32$). Ruled a wording stop under the rubric's two-readings rule, no cap, but it must be repaired.
2. Line 131: "(added from hardware design later)". Unclear who added what.
3. Line 207: "We add the 16-bit **two's complement** rule here". The term is introduced by name and never given one plain sentence in the text; only the term card defines it.
4. Lines 120 and 201: "$\texttt{100011}_2$". The subscript 2 is used only here and is not explained; elsewhere binary is plain code font.
5. Lines 93, 186, 284, 345: "base 10" beside "decimal" (lines 59, 251, 274) for the same thing.

Smaller items: "Hardware slices fixed bit widths" (line 155); "a program holds a base register `$s1`" (line 207); "Yellow labels point from `$4`, `$3`, and `$2` to `rd`, `rs`, and `rt`" (the labels on the slide point at the operands, not from them).

Smallest change: rewrite stop 1 as "Inside the upper 16 bits `rt` is the lowest field, so its value counts as it is. `rs` sits 5 places higher, so its value counts 32 times. `opcode` sits 10 places higher, so its value counts 1024 times."

### F. Prose economy, both ways: 7

Reason: little padding sentence by sentence, but two repeats, one sampled sentence that fails the delete test with a second that is weak, and three places where the reader needed a sentence that is not there. The rubric's anchor at 7 names "two or three places lack scaffolding the reader needed".

Evidence, repeats:
- Line 207 "Slide 18 states only that the immediate is signed." and line 217 "[Slide 18] states this rule in one line: **The immediate value is signed**." The same slide statement twice within ten lines.
- Line 116 "An **unsigned** binary number holds zero or positive integers only" and line 207 "An unsigned number holds zero or positive integers only, so it can never store $-4$." The definition is told again in full; a reference would be "Unsigned bits cannot store $-4$."

Evidence, thin spots: listed under "Thin spots" below.

Smallest change: cut line 207's first slide sentence to "The slide does not say how negative values are stored; the rule below is the standard one, added here", turn the unsigned sentence into a clause, delete line 50, and add the three missing sentences.

### G. Figures walk with the text: 9

Reason: both figures have an introducing sentence, a three-part note that matches the drawing, and names the text uses; the widget has its one line inside the block and nowhere else.

Evidence: "Find the third nibble from the left, outlined in violet across bits 23 to 20. It joins `011` from `rs` with `0` from `rt` to make `0110`, giving `6`." Checked on the drawing: the third nibble is violet, reads `0110`, and the digit below it is 6.

What keeps it from 10:
- `l4-r-vs-i-layout` comes after the paragraph that already tells the whole comparison (line 131), so the figure note says it a second time in the same order. Placing the figure before "Now compare the general I-type layout with R-type" would let the paragraph read from the picture.
- The "one thing to find" in the first note is told with its answer; and the drawing prints the eight hex digits and `0x0062 2020` before step 4 derives them.

Smallest change: move the second figure up one paragraph, and make the first note ask for a nibble it does not answer ("find the seventh nibble, bits 7 to 4: which two fields does it join?").

## Figure notes against the drawings

| Figure | Statement in the note | In the drawing |
| :- | :- | :- |
| `l4-r-encoding-bits` | "follow the green arrows. Destination `$4` moves right into `rd`, while `$3` and `$2` land in `rs` and `rt`" | Correct. Three green arrows: `$4` to the `rd` field (labelled rd = 4), `$3` to `rs` (rs = 3), `$2` to `rt` (rt = 2). |
| | "blue shades the operation fields (`opcode` and `funct`), green shades the three 5-bit register fields, and grey shades `shamt`" | Correct. |
| | "alternating violet and grey outlines only separate adjacent 4-bit nibbles" | Correct. Nibbles 1, 3, 5, 7 violet; 2, 4, 6, 8 grey. |
| | "the guide between bit 16 and bit 15 is the only field border that lands cleanly on a nibble border" | Correct. Five dashed guides; only the third meets a nibble edge. |
| | "third nibble ... bits 23 to 20 ... `0110`, giving `6`" | Correct. |
| `l4-r-vs-i-layout` | "R-type directly above I-type on a shared bit ruler from bit 31 on the left to bit 0 on the right" | Correct. Ruler 31, 26, 25, 21, 20, 16, 15, 11, 10, 6, 5, 0. |
| | "Blue marks operation fields, green marks 5-bit register fields, grey marks `shamt`, and amber marks the 16-bit offset field" | Correct. |
| | "one 16-bit amber box labelled `16-bit offset (Immediate Value)`" | Correct, the box reads "16-bit offset (Immediate Value), 16 bits". The slide token is `16 bit offset` without a hyphen; trivial. |
| | not mentioned | Two boxes between the rows: "Bits 31 to 16: same field positions" and "Bits 15 to 0: 5 + 5 + 6 = 16 bits merged". Self-explaining; no finding. |

Widget line (judged alone): "Try the `add`, `lw`, and `sw` presets from Slides 15, 17, and 18, or enter a hex machine instruction to decode. Predict each 4-bit nibble before checking the output." It says what to try and what to watch, sits inside the block, is not said again in prose and gives away no question. Fine.

## Source points, L4-14 to L4-18

| Slide | Point | Verdict |
| :- | :- | :- |
| 14 | Instructions, like registers and words of data, are 32 bits long | Explained (key idea, reason: one 4-byte fetch) |
| 14 | Example `add $t0, $s1, $s2` | Explained (table of six fields with values) |
| 14 | Registers are numbered: `$t0` 8, `$s1` 17, `$s2` 18 | Explained (5 bits because $2^5 = 32$) |
| 14 | R-type, "R" for aRithmetic | Explained |
| 14 | Bit row `000000 10001 10010 01000 00000 100000` | Explained, each field converted |
| 14 | `op`: opcode, operation | Explained (64 codes, 0 for register arithmetic) |
| 14 | `rs`, `rt`: first and second register source operand | Explained with the instance |
| 14 | `rd`: register destination operand | Explained, with the order catch |
| 14 | `shamt`: shift amount | Explained (0 for `add`, used by shifts later) |
| 14 | `funct`: function field, selects variant of operation | Explained (32 for `add`) |
| 14 | Widths 6, 5, 5, 5, 5, 6 | Explained, sum to 32 |
| 15 | Bit positions 31 to 26, 25 to 21, 20 to 16, 15 to 11, 10 to 6, 5 to 0 | Explained (table) |
| 15 | Field name `opcode` in place of `op` | Mapped once |
| 15 | `add $4, $3, $2` with labels `rd`, `rs`, `rt` | Explained (step 1 and the figure) |
| 15 | Filled 32-bit row | Explained (step 3) |
| 15 | Bottom row grouped in fours with orange boxes | Explained (step 4, one line per nibble) |
| 15 | Encoding = `0x00622020` | Explained; the added space is mapped |
| 16 | Consider load-word and store-word | Explained |
| 16 | What would the regularity principle have us do? | Explained, term before its plain meaning |
| 16 | Only 5 or 6 bits for the offset, too little | Instance given (76 against 31 and 63); the reason for "5 or 6" is missing |
| 16 | Design Principle 3: Good design demands a compromise | Explained (what is given up, what is kept) |
| 16 | I-type, "I" for Immediate, for data transfer instructions | Explained |
| 16 | Example `lw $t0, 1002($s2)` and its bit row | Explained, offset bits checked by sum |
| 16 | Labels `op`, `rs`, `rt`, `16 bit offset`; widths 6, 5, 5, 16 | Explained, sum to 32 |
| 17 | Bit positions 31 to 26, 25 to 21, 20 to 16, 15 to 0 | Explained (table) |
| 17 | Label `Immediate Value` | Mapped once |
| 17 | `lw $5, 3000($2)` with labels `rt`, `rs`, Immediate | Explained |
| 17 | Filled row, nibble row, Encoding = `0x8C450BB8` | Explained in full |
| 18 | `sw $5, 3000($2)`, same picture | Explained as what changed (opcode, bit 29, first hex digit) |
| 18 | Filled row, Encoding = `0xAC450BB8` | Explained and checked |
| 18 | The immediate value is signed | Explained, with a labelled addition (two's complement on $-4$) |

No source point is missing. Slide erratum handled in the opener (Slide 4 prints "microcomputer").

## Recomputation

Every number was recomputed with `render/recompute.py`. **No number failed.**

- Encodings: `add $t0,$s1,$s2` fields; `0x00622020`; `lw $t0,1002($s2)` bit row; `0x8C450BB8`; `0xAC450BB8`; `0x8C220008`; `0x012A8022`; `0x00613020` and `0x00C30820`; `0x00A13820`; `0x8D240010` and `0x8C890010`; `0xAE4DFFE8`; `0xAFB0FFF8`. All correct against the slides and against standard MIPS codes (`lw` 35, `sw` 43, `add` funct 32, `sub` funct 34; register numbers against Slide 9).
- Check lines: 98, 8224, 35909, 3000, 44101, 298, 32802, 44621, 65512, 44976, 65528. All correct on both routes.
- Two's complement: 65531, 65532, 32764, `0xFFFC`, `0xFFF4` = 65524, $-12$, $-24$, $-8$. All correct.
- Other: $19 \times 4 = 76$; 1002 from its seven powers; the 3000 subtraction chain; 35 bits and 14 bits for 64 registers; $-8192$ to $+8191$; `lw` and `sw` differ in bit 29 only; of the five R-type field borders only 16/15 is a nibble border. All correct.

Each **Check.** and the mistake that makes it fail:

| Check | Fails if |
| :- | :- |
| R-type example (halves from fields against halves from hex) | a field is padded to the wrong width, the fields are joined in the wrong order, or a nibble is converted wrongly |
| `lw` example | the same, and the lower half fails if a bit of 3000 is wrong |
| `sw` passage | the first hex digit is not changed to `A` |
| Decode example | a field is sliced at the wrong bit position |
| Question 1 | the same as the `lw` example; the signed line fails if the invert or the add 1 is wrong |
| Question 2 | a slice is wrong; the signed line ($65528 - 65536$) is a second method for the immediate |

None of the checks catches a swap of `rs` and `rt`, because both routes use the same assignment. The rubric asks for one nameable mistake per check, so this is not a finding; a sentence saying so would be honest.

## Claim check

| Line | Claim | Verdict |
| :- | :- | :- |
| 7 | "Its circuits read only binary 0s and 1s." | Holds |
| 10 | "Every MIPS instruction is 32 bits long, the same width as a register and a data word." | Holds (Slide 14) |
| 10 | "lets the processor fetch every instruction in a single 4-byte read" | True; not backed on the page and not labelled as an addition |
| 15 | "selecting any one register takes 5 bits because $2^5 = 32$" | Holds |
| 32 | "Six bits of `op` can name at most $2^6 = 64$ basic operations." | Holds |
| 32 | "So MIPS sets `op` to `0` for register arithmetic and uses `funct` to pick the exact variant" | True; the "So" skips a link (thin spot 2) |
| 40 | Slides 14 and 16 write `op`; Slides 15, 17 and 18 write `opcode` | Holds against the images |
| 46 | "Four of the five internal field borders in R-type fall inside a nibble. Only the border between bits 16 and 15 lands on a nibble border." | Holds (borders 26/25, 21/20, 16/15, 11/10, 6/5 against 28/27, 24/23, 20/19, 16/15, 12/11, 8/7, 4/3) |
| 46 | "So you cannot convert each field directly to hexadecimal." | Holds |
| 48 | Slide 15: three rows, yellow labels, alternating orange boxes | Holds against the image |
| 93 | "each `1` in `rs` is worth $2^5 = 32$" | Two readings, one false; wording stop (E), no cap |
| 116 | "5 unsigned bits reach at most $2^5 - 1 = 31$, and 6 unsigned bits reach at most $2^6 - 1 = 63$" | Holds |
| 116 | "which already overflows both 31 and 63" | Holds ($76 > 63$) |
| 116 | "Design Principle 1 from [Slide 6]: keeping one layout for every instruction" | Slide 6 says "Simplicity favors regularity"; a gloss on a slide outside the range, listed for repair, no cap |
| 118 | "all instructions stay 32 bits long while offsets get 16 bits" | Holds |
| 131 | "I-type keeps `opcode`, `rs`, and `rt` in bits 31 to 16, matching R-type bit for bit." | Holds |
| 131 | "lets hardware start reading both registers while decoding the format" | True; labelled as an addition, in unclear words |
| 145 | "In I-type, only `opcode`, `rs`, and `rt` in bits 31 to 16 cross nibble borders." | Holds |
| 199 | "`rs` always holds the base register" | Holds for `lw` and `sw`, the stated scope |
| 199 | "Only `opcode` changes" | Holds (Slides 17 and 18 differ in bit 29 only) |
| 201 | "flipping only bit 29 from `0` to `1`" | Holds |
| 207 | "it can never store $-4$" | Holds |
| 207 | "Slide 18 states only that the immediate is signed." | Holds against the image |
| 209 | "$2^{16} = 65536$ patterns, and all sixteen `1`-bits ... equal $65535$" | Holds |
| 217 | "the 16-bit `Immediate Value` covers $-32768$ through $+32767$" | Holds for the loads and stores of this section |
| 224 to 235 | Encode card: ranges $0$ to $+32767$ and $-32768$ to $-1$; "invert every bit to get $65535 - m$, and add 1 to get $65536 - m$" | Holds at the extremes ($m = 1$ gives `0xFFFF`, $m = 32768$ gives `0x8000`) |
| 240 | "Because `opcode` sits in bits 31 to 26 for both formats" | Holds |
| 245 to 257 | Decode card: opcode 0 is R-type; bit 15 decides the sign; "subtract $2^{16} = 65536$" | Holds inside the scope the card states |
| 260 | "Standard MIPS assigns `funct` $= 34$ to `sub`." | Correct, labelled as not on the slides |
| 301 to 304 | Pitfall box, four bullets with their encodings | All hold |
| 303 | "Every other field in R-type and I-type is unsigned" | Holds |
| 411 to 420 | Question 3: 35 bits, 3 bits over, 14 bits, $-8192$ to $+8191$, one quarter | Holds |
| 454 (term card) | "Immediate Value: The signed 16-bit constant in bits 15 to 0 of an I-type instruction" | Follows Slide 18's own unhedged line. It will need the condition "of a load or store" when Slide 33 (`andi`, zero-extended) is written. Listed for repair, no cap (it concerns slides outside the range) |

Slide hedges: Slides 14 to 18 carry no hedge word (may, can, usually), so none was dropped. No sentence is contradicted by the slides or by the section's own tables.

## Repeat scan

### The seven R1 candidates of the checker

| Lines | Text | Decision |
| :- | :- | :- |
| 56 against 46 | Method line "Map `add rd, rs, rt` into the six R-type fields, pad each field on the left, join all 32 bits, and cut into eight nibbles." | Not a repeat. The one Method line of a worked example; line 46 is the home of the rule with its reason. |
| 171 against 78 | "Each nibble matches one ... box in the bottom row of [Slide 17]" | Not a repeat. Each ties its step to a row of a different slide, which the rubric asks for. |
| 284 against 186 | "Recompute both 16-bit halves in base 10 using the field and hex weights from the weight table above." | Not a repeat. The lead line of the check of two different examples, with different numbers under it. |
| 318 against 152 | Method line of Question 1 against the Method line of the `lw` example | Not a repeat. A solution stands alone and has its one Method line. |
| 321 against 155 | "Hardware slices fixed bit widths, so pad each binary number on the left to its exact width" | Not a repeat in the solution (line 321), which stands alone. Line 155 itself tells again, with its reason, what line 59 told; I did not count it, because the rubric wants a reason on every step line, but it can shrink to "Pad each field to its exact width, as in the `add` example." |
| 372 against 269 | "Each hex digit encodes 4 bits, so expand all eight digits first to rebuild the 32-bit row" | Not a repeat. Step 1 of a solution that stands alone. |
| 393 against 350 | "Hex digit weights (left to right): ..." in the checks of Questions 1 and 2 | Not a repeat. Each solution carries the numbers its own check uses. |

Result: none of the seven is a repeat.

### Main ideas, their home and their views

| Idea | Home | Other places | Repeats |
| :- | :- | :- | :- |
| Fixed 32 bits split into fields | Key idea, line 10 | Analogy line 13 (plain); R-type table (shown) | none |
| Registers are numbers, 5 bits each | Line 15 | Line 21 bracket (reference); Question 3 (practice) | none |
| R-type operand order: `rd` written first, stored third | Line 34 | Example step 1 (shown); figure note (place in picture); card step 2 (formal); pitfall 1 (mistake) | none |
| Join all 32 bits, then cut into nibbles | Line 46 | Method lines; step 4; card step 4 (formal); pitfall 2 (mistake); line 145 (new consequence for I-type) | none |
| Pad each field to its width | Line 59 | Line 155 (borderline, see above); line 321 (solution); card step 2 (formal) | none counted |
| I-type keeps three fields and merges three | Line 131 | Figure and note (picture); Question 3 (practice) | none |
| Base register to `rs`, the other register to `rt` | Line 120 | Table (shown); `lw` step 1; line 199 (`sw`, new point: `rt` is the source); card step 2; pitfall 4 (mistake) | none |
| The immediate is signed; two's complement | Lines 207 to 217 | Card step 3 and decode step 3 (formal); pitfall 3 (mistake); Questions 1 and 2 (practice) | **Repeat 1:** the slide's statement at line 207 and again at line 217. **Repeat 2:** the definition of unsigned at line 116 and again at line 207. |
| Read `opcode` first to pick the layout | Line 240 | Small case line 242 (shown); decode card step 2 (formal); decode example; Question 2 | none |
| The halves check and its weights | Lines 93 to 110 | Later checks refer to "the weight table above"; both solutions restate their weights (stand alone) | none |

Two repeats, both one sentence long. The rubric's limit for one or two repeats is F at most 8.

Result counts: `0x0062 2020` appears at line 38 (before it is derived), in the collection, in the check as `0x0062` and `0x2020`, in the Answer, and in the drawing. The appearance at line 38 is one more than the three allowed.

## Branch table (path check)

Encode card (`#l4-encode-steps`):

| Id | Branch | Worked example that fires it | Question that fires it |
| :- | :- | :- | :- |
| E1 | Step 1, R-type: opcode `000000` | `add $4, $3, $2` (line 52) | |
| E2 | Step 1, I-type `lw`: opcode 35 | `lw $5, 3000($2)` (line 147) | |
| E3 | Step 1, I-type `sw`: opcode 43 | `sw $5, 3000($2)` (line 199) | Question 1 |
| E4 | Step 2, R-type order `rs`, `rt`, `rd` | `add $4, $3, $2`, step 1 | |
| E5 | Step 2, I-type: base to `rs`, other register to `rt` | `lw` example, step 1 | Question 1, step 1 |
| E6 | Step 3, R-type: `shamt` 0 and `funct` | `add` example, step 2 | |
| E7 | Step 3, I-type, non-negative immediate | `lw` example, step 3 (3000) | |
| E8 | Step 3, I-type, negative immediate | The $-4$ walk (immediate only) | Question 1, step 3 ($-24$, whole instruction) |

Decode card (`#l4-decode-steps`):

| Id | Branch | Worked example that fires it | Question that fires it |
| :- | :- | :- | :- |
| D1 | Step 2, opcode 0: R-type | `0x012A 8022` | |
| D2 | Step 2, opcode 35: I-type `lw` | Small case `0x8C22 0008` | |
| D3 | Step 2, opcode 43: I-type `sw` | | Question 2 |
| D4 | Step 3, R-type fields and `funct` to name | `0x012A 8022` (`funct` 34) | |
| D5 | Step 3, bit 15 is `0` | Small case (8) | |
| D6 | Step 3, bit 15 is `1` | $-4$ walk, step 5 (immediate only) | Question 2, step 4 ($-8$) |
| D7 | Step 4, R-type order and I-type order | Both | Question 2, step 5 |

Paths:

| Block | Path | New against the rows above |
| :- | :- | :- |
| `add $4, $3, $2` | E1, E4, E6 | first row |
| `lw $5, 3000($2)` | E2, E5, E7 | I-type |
| `sw $5, 3000($2)` | E3, E5, E7 | told as what differs from `lw`, not reworked |
| Small case `0x8C22 0008` | D2, D5, D7 | first decode |
| `0x012A 8022` | D1, D4, D7 | R-type decode, `funct` other than `add` |
| Question 1 | E3, E5, E8 | E8 in a full instruction |
| Question 2 | D3, D6, D7 | D3 and D6 |
| Question 3 (conceptual) | What 6-bit register fields do to both formats | The text counts bits for 32 registers only; the argument for 64 is new, with fresh numbers and a named wrong answer |

No branch is unfired. No solution replays a worked trace. Opcodes outside 0, 35 and 43 are excluded by the decode card's own first line ("other I-type opcodes and J-type jumps come later in this chapter"), so no exit is left hanging. No limit applies.

## Cold read: where I stopped

1. Line 32: "Six bits of `op` can name at most 64 basic operations. So MIPS sets `op` to `0` for register arithmetic". I had to supply the link between the two sentences myself.
2. Line 38: `0x0062 2020` appears as a spacing example before I know what it is.
3. Line 93: "each `1` in `rs` is worth 32". I read it as each 1 bit, saw that this cannot be right, and reread. I also had to work out why the check splits the row at bit 16 (the only place where a field border and a hex digit border meet).
4. Line 116: "a 5-bit or 6-bit field". Which field? Why not all 17 spare bits?
5. Line 120: "Because I-type has no `rd` field" before the I-type layout is shown.
6. Line 131: "(added from hardware design later)".
7. Line 159: the chain starts at $2^{11}$ with no word on $2^{12}$ to $2^{15}$.
8. Line 207: "the 16-bit **two's complement** rule" with no plain sentence saying what the name means.

Not counted as stops: "assembly", "word", "byte offset" and "base register" belong to slides L4-4 to L4-13, which are not written yet in this pilot.

## Redo test

- **Original inputs.** Covered the solution of the `lw $5, 3000($2)` example and encoded it from the text above it (line 120 for the placement rule, the R-type example for padding, joining and regrouping). Result `0x8C45 0BB8`. Passed.
- **Changed inputs, another rule (R-type with `sub`, all three registers above 8).** `sub $19, $12, $15` with the encode card: `000000 01100 01111 10011 00000 100010`, regrouped `0000 0001 1000 1111 1001 1000 0010 0010`, so `0x018F 9822`. Halves check: $12 \times 32 + 15 = 399$ and `0x018F` $= 256 + 128 + 15 = 399$; $19 \times 2048 + 34 = 38946$ and `0x9822` $= 36864 + 2048 + 32 + 2 = 38946$. Confirmed by script. Passed.
- **Changed inputs, decode with a negative immediate on `lw`.** `0x8E0A FFFC` with the decode card: opcode `100011` $= 35$, `rs` $= 16$, `rt` $= 10$, immediate `0xFFFC`, bit 15 set, so $-4$: `lw $10, -4($16)`. Confirmed by script. Passed.
- Where the notes did not tell me what to do: the R-type line of step 3 says "put the 6-bit value in the function field `funct`" without saying where that value comes from (the question's Given, or 32 and 34 from this section). An offset outside $-32768$ to $+32767$ has no branch; that belongs to later slides (`lui`), so no finding.

## Delete test: ten sentences by position

| # | Line | Sentence | What the reader loses |
| :-: | :-: | :- | :- |
| 1 | 7 | "Hardware then splits those bits apart at fixed positions." | A fact (sets up fields). Stays. |
| 2 | 34 | "Here is a catch that trips many students." | Their place (a turn marker). Stays. |
| 3 | 50 | "Now walk through `add $4, $3, $2` from [Slide 15] to turn it into binary and hex." | Nothing: **Given.** and **Find.** on the next lines say the same. **Fails.** |
| 4 | 93 | "The lower 16 bits work the same way:" | Their place. Stays. |
| 5 | 118 | "MIPS gives up having one layout for every instruction so that all instructions stay 32 bits long while offsets get 16 bits." | A fact and its reason. Stays. |
| 6 | 145 | "The bottom row's orange boxes slice the 32 bits into eight hex digits." | Little: line 48 said this of Slide 15, and Slide 17's row is the same. **Weak.** Keep only what differs on Slide 17 (the blue Immediate label). |
| 7 | 199 | "So `$5` stays in `rt` even though `sw` reads `$5` as its **source** instead of writing to it." | A fact and a contrast. Stays. |
| 8 | 221 | "Now that you have seen both formats in numbers, one five-step procedure encodes both ..." | The scope of the card. Stays, reworded. |
| 9 | 260 | "This code is not on the slides, and we supply it here so you can decode an operation other than `add`." | The label of an addition. Stays, but the Given three lines below says "(standard MIPS code, not on the slides)" again; one of the two can go. |
| 10 | 329 | "Because the fields are 6, 5, 5, and 16 bits wide while a hex digit is 4 bits, we join all 32 bits first" | A reason inside a solution that stands alone. Stays. |

One clear failure, one weak sentence.

### Thin spots (a needed sentence is missing)

1. **Why "5 or 6 bits" (line 116).** The slide's central step is restated: "Then the offset would have to fit inside a 5-bit or 6-bit field." Missing: `lw` needs two registers, which take `rs` and `rt`; what is left in R-type is `rd` and `shamt` at 5 bits each and `funct` at 6 bits.
2. **Why `funct` exists (line 32).** "at most 64 basic operations. So MIPS sets `op` to `0`". Missing: the same 6 bits must also name `lw`, `sw`, the branches and the jump, so all register arithmetic shares the one code 0 and gets 64 more names from `funct`.
3. **What the halves check is and why it splits at bit 16 (line 93).** Missing: bit 16/15 is the one place where a field border and a hex digit border meet, so each half holds whole fields and whole hex digits and can be valued by both routes.
4. Smaller: bits 15 to 12 of 3000 (line 159); which bits of 1002 are set (line 129); $15 \times 4096 + 15 \times 256 + 15 \times 16 + 4 = 65524$ for `0xFFF4` in pitfall 3.

## Lists asked for in the brief

### Useless prose or repeats that could be cut without losing explanation

- Line 50: "Now walk through `add $4, $3, $2` from [Slide 15] to turn it into binary and hex."
- Line 207: "Slide 18 states only that the immediate is signed." (said again at line 217; keep the quoted one)
- Line 207: "An unsigned number holds zero or positive integers only, so it can never store $-4$." (cut to a clause)
- Line 145: "The bottom row's orange boxes slice the 32 bits into eight hex digits." (same as Slide 15)
- Line 155: "Hardware slices fixed bit widths, so pad each field on the left to its exact width:" (shrink to a reference to the `add` example)
- Line 260 or the bracket in line 263: the label "not on the slides" for `funct` 34, given twice in three lines.
- Line 38: "(such as `0x0062 2020`)" (use a value that is not the coming answer).

### Passages still too thin or skipping steps

- Line 116, "a 5-bit or 6-bit field" (thin spot 1).
- Line 32, the "So" between 64 operations and `funct` (thin spot 2).
- Line 93, the lead of the check (thin spot 3).
- Line 159, step 3 of the `lw` example: no line for $2^{12}$ to $2^{15}$.
- Line 231: "put the 6-bit value in the function field `funct`" (which value, from where).
- Question 1 step 1 and Question 2 step 5: the placement is stated without its rule.

### Confusing order or terms used before definition

- Line 120: "Because I-type has no `rd` field" comes before the I-type table.
- Line 207: "two's complement" named before, and never given, a plain one-sentence meaning in the text.
- Lines 120 and 201: the subscript in $\texttt{100011}_2$.
- Line 116: "the slide's **regularity principle**" before its meaning; Slide 6's own words "Simplicity favors regularity" never appear.
- Line 131: "(added from hardware design later)".
- "base 10" and "decimal" for one thing.
- The second figure comes after the paragraph that tells its whole content.

## Short checklist

Yes on items 2, 5, 6, 7, 9, 11, 12, 13, 14, 15, 17, 20, 23 (except line 38), 26, 27. The "no" answers:

| # | Item | Location |
| :-: | :- | :- |
| 1 | Heading opens with a plain sentence about the topic | "General Procedure" (line 221) opens partly about the document |
| 3 | Concrete case before the general rule | Line 46, the join-then-cut rule before any number |
| 4 | Formal statement once, last | Slide 18's line at 207 and 217 |
| 8 | Every number traceable | Line 38 (`0x0062 2020`), pitfall 3 (65524) |
| 10 | Reason wherever it changes | Lines 32 and 116 |
| 16 | Every slide point adds a reason or instance | "5 or 6 bits" has an instance, no reason |
| 18 | Every term defined at first use | two's complement, subscript 2, base 10 |
| 19 | One name per thing | base 10 and decimal |
| 21 | Sample passes the delete test, nothing missing | Line 50; three thin spots |
| 22 | One home per idea | Two repeats |
| 24 | Every strong sentence holds | Line 93 has a false reading |
| 25 | Figure before the lines that read from it, three-part note | Second figure sits after its paragraph |

## Quick Revision: MIPS Instruction Set (recap line only)

**Pass.** Recall: all eight rows are facts the section taught, nothing new. Correctness: every cloze and number is right (32 bits, 5 bits, widths 6/5/5/5/5/6, `000000`, 32, order `rs, rt, rd`, 35 and 43, $-32768$ to $+32767$, eight nibbles, bits 31 to 26). Links: all six targets exist and land on the subsection that teaches the row. One wording note for repair, not a failure: "each of the 32 registers takes ==5 bits==" can be read as the width of a register; write "choosing one of the 32 registers takes 5 bits".

Term cards, read in context: no wrong definition for this slide range. The "Immediate Value" card ("of an I-type instruction") needs "of a load or store" once Slide 33 is written.

## Section score

- Before limits and caps: A 9, B 9, C 9, D 9, E 8, F 7, G 9. Average $60 / 7 = 8.57$, so **8.6**.
- Limits: two repeats limit F to at most 8; F is already 7. No other limit fires (no replayed trace, no unfired branch, no figure cited before it is shown, fewer than three terms used before definition).
- Caps: none. No wrong number, step order or fact; no missing source point; B is not at 4 or below; the redo test passed with the original inputs; no criterion is at 6 or below.
- After limits and caps: **8.6**.

**Verdict: not a pass.** Score after caps 8.6 (pass line 9.0). Lowest criterion F = 7 (floor 8). E = 8 is at the floor. This is round 3 for the part; under rubric item 9 the orchestrator takes the scores and the open problems to the user.

## Top 5 fixes to reach 10

1. **Add the three missing reasons (F, D, A).** Line 116: name the fields ("the two registers take `rs` and `rt`, so the offset would have to sit in `rd` or `shamt`, 5 bits, or in `funct`, 6 bits"). Line 32: say why 64 codes are not enough ("the same 6 bits must also name `lw`, `sw`, branches and jumps, so all register arithmetic shares code 0 and `funct` gives it 64 names of its own"). Line 159: add the $2^{12}$ line for bits 15 to 12.
2. **Rewrite the lead of the halves check (E, B).** Replace "each `1` in `rs` is worth $2^5 = 32$" with a sentence about the field's value ("`rs` sits 5 places above `rt`, so its value counts 32 times"), and say first why the row is split at bit 16 and which slips the check catches. Consider giving the weight table a name so later checks can point at it by name instead of "the weight table above".
3. **Remove the two repeats and the announcement (F).** Keep the slide's line once, at line 217; change line 207 to say only that the rule for negative values is an addition. Turn the second definition of unsigned into a clause. Delete line 50. Shrink line 155 to a reference, tell Slide 17 only by what differs from Slide 15, give the "not on the slides" label for `funct` 34 once, and use a neutral value for the spacing example in line 38.
4. **Clear the wording stops (E, D).** Give two's complement one plain sentence at its first use ("the usual way to store negative numbers: the top bit counts as minus $32768$"); drop or explain the subscript 2; use "decimal" throughout; rewrite "(added from hardware design later)" as its own sentence ("This reason comes from the hardware lectures, not from this slide."); move "Because I-type has no `rd` field" below the I-type table; quote Slide 6 as "Simplicity favors regularity"; scope the term card and the recap row noted above.
5. **Let the figures and solutions carry a little more (G, C).** Move `l4-r-vs-i-layout` above the comparison paragraph so the paragraph reads from it. In the first figure note, ask for a nibble the note does not answer (the seventh, bits 7 to 4, which joins the last two bits of `shamt` with the first two of `funct`: `0010`, so 2). In step 1 of both worked solutions add the placement rule in a clause, and in card step 3 say where the `funct` value comes from.
