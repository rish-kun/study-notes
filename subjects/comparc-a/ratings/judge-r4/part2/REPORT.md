# Judge report: part2-r4, version A

Section scored: `## R-Type and I-Type Instruction Encoding` (`A/part2.md` lines 5 to 420, with its six `###` subsections, three questions and two figures). The chapter opener (lines 1 to 3) and the term cards (lines 437 to 461) were read in context with it. `## Quick Revision: MIPS Instruction Set` gets the recap line only.

Verdict in one line: **not a pass. Score 8.7 after limits, no cap, lowest criterion 8 (E and F).** Every number is right, no source point is missing and the redo test succeeds. What blocks the pass is wording and economy, mostly in one passage (the first **Check.**), not content.

How it was judged: slides L4-14 to L4-18 read as images; both drawings rendered to `render/l4-r-encoding-bits.svg.png` and `render/l4-r-vs-i-layout.svg.png` and read against their notes; every encoding, sum and conversion recomputed by script (14 encodings, 42 arithmetic lines, the 3000 and 1002 conversions, the two's complement chains); the project checker run for its R1 list (0 errors, 0 warnings, 7 judge candidates).

## 1. Scores

| Criterion | Score | Evidence | Smallest change that would raise it |
| :- | :-: | :- | :- |
| A. Idea before formalism | 9 | Good order throughout: "Three register numbers take $3 \times 5 = 15$ bits, leaving $32 - 15 = 17$ bits" comes before the R-type table, and "the 20th word starts at byte $19 \times 4 = 76$, which already overflows both 31 and 63" comes before I-type is named. Slips are in block placement: the pitfall box (line 299) sits a whole subsection after the encoding examples it speaks of, and the encode card uses "`34` for `sub`" (line 230) before line 259 introduces it. | Put the three encoding mistakes right after the encode card, keep the decoding one after the decode example; introduce `funct` 34 before the card or drop it from the card. |
| B. Worked numbers complete | 9 | Given, Find, Method, working, collection, Check and Answer are present in the `add`, `lw` and `sub` examples and in both worked solutions; "$3000 - 2048 = \mathbf{952}$ (sets bit 11, since $2^{11} = 2048$)" is the standard of every line. The gap: five results in the pitfall box have no visible source, for example "The machine then runs `add $1, $6, $3` (`0x00C3 0820`) instead of `0x0061 3020`." | Give each pitfall result its field values and joined bits in one line, or state the consequence at field level without a hex result. |
| C. Reasons and questions | 9 | Steps carry their reason ("Hardware cuts the 32 bits at fixed positions, so a short field would shift every bit after it"). All three questions take a new path (table in section 6). Decisions do not list the candidates: "The first six bits are `000000` $= \mathbf{0}$, which identifies an **R-type** instruction." | In the two decode steps that pick a format or an instruction, name the losers in one clause ("not 35 or 43, so not `lw` or `sw`"; "34, not 32, so `sub` and not `add`"). |
| D. Source points explained | 9 | All 37 points found (section 2). Slide 18 is told as what changed: "Only `opcode` changes, so we update the top bits". Notation changes are mapped ("From here on we use `opcode`"). One slide term has no plain meaning: "for data transfer instructions" (line 118). The R-type table header promises "Role (name and slide label)" but gives the slide's six labels reworded, not quoted. | Gloss "data transfer" in five words (moves between memory and a register); rename the column "Role" or quote the slide labels. |
| E. Language | 8 | Mostly short and plain. The cold read stopped eight times (section 7), three of them in one paragraph: "So each 16-bit half holds whole fields and whole hex digits, letting us value both halves in decimal by two routes." A caveat that matters sits in a bracket: "(both routes share the initial register assignment)". Two sentences have a true and a false reading. Bits 15 to 0 keep five names after the mapping sentence. | Rewrite the check paragraph in one-idea sentences, give the caveat its own sentence, fix the two double-reading sentences, pick one name for the field as was done for `opcode`. |
| F. Prose economy | 8 | Sample of ten: nine pass, one mild fail. Repeat scan: two repeats (section 5), which sets the limit of 8. Four thin spots (section 9). | Cut the two repeats and fill the four thin spots. |
| G. Figures | 9 | Both notes match their drawings on every colour, arrow, guide and label. Figure 1 gives a real thing to find: "Find the seventh nibble from the left, outlined in violet across bits 7 to 4. Check which two fields it joins". Figure 2's note leaves nothing to find (it gives both answers), and the prose directly after it says the note again. Figure 1 shows the eight hex digits before Step 4 computes them. | Turn figure 2's last two sentences into a question; keep only the hardware reason in the prose after it; say in figure 1's lead sentence that its bottom row is what Step 4 will produce, or place it after Step 4. |

**Section score before limits and caps:** (9 + 9 + 9 + 9 + 8 + 8 + 9) / 7 = 61 / 7 = **8.7**.

**Limits:** two repeats, so F is at most 8 (already 8). No replay, no unfired branch, no figure after its reading lines, fewer than three terms used before definition. No other limit applies.

**Caps:** none. No wrong number, step order or fact; no source point missing; criterion B is above 4; the redo test passed with the original inputs; no criterion at 6 or below.

**Section score after limits and caps: 8.7. Not a pass** (below 9.0).

## 2. Source points (slides L4-14 to L4-18, read from the images)

| # | Slide | Point | Verdict |
| :-: | :- | :- | :- |
| 1 | 14 | Instructions, like registers and words of data, are 32 bits long | explained (key idea, with the fetch reason, labelled as an addition) |
| 2 | 14 | Example `add $t0, $s1, $s2` | explained |
| 3 | 14 | Registers are numbered: `$t0` 8, `$s1` 17, `$s2` 18 | explained ("takes 5 bits because $2^5 = 32$") |
| 4 | 14 | R-type, "R" for aRithmetic | explained |
| 5 | 14 | Bits `000000 10001 10010 01000 00000 100000` | explained (table, each value decomposed) |
| 6 | 14 | `op`: opcode, operation | explained (why 0, why two fields) |
| 7 | 14 | `rs`: first register source operand | explained |
| 8 | 14 | `rt`: second register source operand | explained |
| 9 | 14 | `rd`: register destination operand | explained (with the order catch) |
| 10 | 14 | `shamt`: shift amount | explained ("For `add`, no bits slide") |
| 11 | 14 | `funct`: function field, selects variant of operation | explained |
| 12 | 14 | Widths 6, 5, 5, 5, 5, 6 | explained (sum to 32) |
| 13 | 15 | Bit ruler 31..26, 25..21, 20..16, 15..11, 10..6, 5..0 | explained (table, and the nibble border argument) |
| 14 | 15 | `add $4, $3, $2` with yellow `rd`, `rs`, `rt` labels | explained (Step 1, figure 1) |
| 15 | 15 | Filled 32-bit row | explained (Step 3; bits match the slide) |
| 16 | 15 | Bottom row in orange groups of four | explained (Step 4) |
| 17 | 15 | Encoding = 0x00622020 | explained (the spacing change is mapped) |
| 18 | 16 | Consider load-word and store-word | explained |
| 19 | 16 | What would the regularity principle have us do? | explained (tied to Design Principle 1 on Slide 6) |
| 20 | 16 | Only 5 or 6 bits for the offset, too little | explained (which fields, 31 and 63, the 20-word array) |
| 21 | 16 | Design Principle 3: Good design demands a compromise | explained (what is given up, what is kept) |
| 22 | 16 | Introduce a new type of instruction format | explained |
| 23 | 16 | I-type, "I" for Immediate, for data transfer instructions | explained, but "data transfer" has no plain meaning (wording, criterion D) |
| 24 | 16 | Example `lw $t0, 1002($s2)` | explained |
| 25 | 16 | Bits `100011 10010 01000 0000001111101010` | explained (1002 rebuilt from its 1-bits) |
| 26 | 16 | Labels `op rs rt 16 bit offset`, widths 6, 5, 5, 16 | explained |
| 27 | 16 | Second box, the general layout | explained (table and figure 2) |
| 28 | 17 | Ruler with `Immediate Value` at 15..0 | explained (label change mapped at line 129) |
| 29 | 17 | `lw $5, 3000($2)` with `rt`, `Immediate`, `rs` labels | explained |
| 30 | 17 | Filled row | explained (Step 4) |
| 31 | 17 | Nibble row | explained (Step 5) |
| 32 | 17 | Encoding = 0x8C450BB8 | explained |
| 33 | 18 | `sw $5, 3000($2)`, same labels | explained ("`$5` stays in `rt` even though `sw` reads `$5` as its **source**") |
| 34 | 18 | Filled row, `1010 11..` | explained (bit 29 flips) |
| 35 | 18 | Nibble row | explained |
| 36 | 18 | Encoding = 0xAC450BB8 | explained |
| 37 | 18 | The immediate value is signed | explained (own bold sentence, the -4 case, the range) |

Missing: none. Restated only: none. Slide hedges in this range: none to keep. Additions beyond the slides are each labelled (the fetch reason, the `op` plus `funct` design reason, the register-read reason, two's complement, decoding, `funct` 34 for `sub`).

## 3. Recomputation

Recomputed by script, all correct:

- Encodings: `add $t0, $s1, $s2` (field row, and "bits 23 to 20 ... `0011`"); `add $4, $3, $2` = 0x00622020; `lw $t0, 1002($s2)` field row; `lw $5, 3000($2)` = 0x8C450BB8; `sw $5, 3000($2)` = 0xAC450BB8; 0x8C220008 = `lw $2, 8($1)`; 0x012A8022 = `sub $s0, $t1, $t2`; pitfall values 0x00613020, 0x00C30820, 0x00A13820, 0x8D240010, 0x8C890010; 0xAE4DFFE8 = `sw $t5, -24($s2)`; 0xAFB0FFF8 = `sw $s0, -8($sp)`.
- Every line of the `lw` worked example: the seven subtractions 952, 440, 184, 56, 24, 8, 0; bits 11, 9, 8, 7, 5, 4, 3; eight nibbles; 35909 twice; 3000.
- All check lines: 98, 98, 8224, 8224; 44101 twice; 298, 298, 32802, 32802; 44621 twice, 65512, -24; 44976 twice, 65528, -8; 65524 and -12.
- Two's complement of -4: 65531, 65532, `0xFFFC`, 32764, -4, and the decode back.
- 1002 from bits 9, 8, 7, 6, 5, 3, 1; "flipping only bit 29"; "Four of the five internal field borders".
- Question 3: 35, 3, 18, 14, -8192 to +8191, factor 4.

**Numbers that failed recomputation: none.**

Each **Check.** against the fail test:

| Check | A mistake that makes it fail | Counts? |
| :- | :- | :-: |
| `add $4, $3, $2` (two routes per half) | `rs` padded to 6 bits, or nibble `0110` read as 5 | yes |
| `lw $5, 3000($2)` | a wrong bit in the 3000 conversion (lower half is no longer 3000) | yes |
| `sw $5, 3000($2)` (upper half) | flipping bit 28 in place of bit 29 | yes |
| `sub` decode | slicing `rs` one bit too far right | yes |
| Question 1 | forgetting the "add 1" (signed check gives -25) | yes |
| Question 2 | reading `rs` as `11011`; or a slip in invert and add 1, caught by the subtract route | yes |

No check catches `rs` and `rt` swapped at Step 1. The notes say so, but only inside a bracket (section 7).

## 4. Claim check

| Line | Claim (strong word) | Verdict |
| :-: | :- | :- |
| 7 | "Its circuits read only binary 0s and 1s." | holds |
| 10 | "Every MIPS instruction is 32 bits long" | holds (Slide 14) |
| 10 | "lets hardware fetch every instruction in a single 4-byte read" | holds, labelled addition |
| 15 | "selecting any one register takes 5 bits" | holds ($2^5 = 32$ shown) |
| 32 | "can name at most $2^6 = 64$ basic operations" | holds |
| 32 | "Then `funct` provides 64 arithmetic variants of its own" | needs a condition. True as 64 code slots, false as 64 defined arithmetic instructions. Two readings: wording stop under E, no cap. Repair: "room for up to 64 variants". |
| 46 | "Four of the five internal field borders in R-type fall inside a nibble. Only the border between bits 16 and 15 lands on a nibble border." | holds (borders after bits 26, 21, 16, 11, 6; only 16 is a multiple of 4) |
| 46 | "So you cannot convert each field directly to hexadecimal." | holds for R-type; line 143 states the I-type exception with its condition |
| 91 | "Bit 16 and bit 15 form the only place where a field border and a hex digit border meet." | holds |
| 73 | figure note: "the only field border that lands cleanly on a nibble border" | holds against the drawing |
| 114 | "5 unsigned bits reach at most $2^5 - 1 = 31$ ... 6 ... at most ... 63" | holds |
| 114 | "That leaves only the 5-bit `rd` or `shamt` field, or the 6-bit `funct` field" | holds, matches the slide's "5 or 6 bits" |
| 114 | "[Slide 16] calls this the **regularity principle**, referring to Design Principle 1 on [Slide 6]" | holds (Slide 6: "Design Principle 1: Simplicity favors regularity.") |
| 143 | "In I-type, only `opcode`, `rs`, and `rt` in bits 31 to 16 cross nibble borders." | holds |
| 198 | "`rs` always holds the base register" | holds for `lw` and `sw`, which is the stated scope |
| 198, 200 | "Only `opcode` changes"; "flipping only bit 29" | holds |
| 206 | "Unsigned bits cannot store $-4$." | holds |
| 206 | "A **signed** binary number can hold negative integers by reserving one bit for the sign." | two readings (a separate sign bit, which is not two's complement, or the top bit showing the sign). The next sentence gives the right meaning. Wording stop under E, no cap. |
| 216 | "covers $-32768$ through $+32767$" | holds |
| 220 | "One five-step procedure" | holds (five steps) |
| 239 | "`opcode` sits in bits 31 to 26 for both formats" | holds |
| 248 | card: "`opcode` is `000000` ($0$): the instruction is **R-type**" | holds |
| 259 | "Standard MIPS assigns `funct` $= 34$ to `sub`" | holds, labelled addition |
| 299 | "Four encoding and decoding mistakes" | holds (four bullets) |
| 300 | "The machine then runs `add $1, $6, $3` (`0x00C3 0820`) instead of `0x0061 3020`." | holds (recomputed), but not shown |
| 301 | "gives `0517020`, only seven digits and wrong bits" | holds (32 is hex 20) |
| 302 | "Every other field in R-type and I-type is unsigned" | holds |
| 303 | "gives `0x8C89 0010` (`lw $9, 16($4)`) instead of `0x8D24 0010`" | holds (recomputed), but not shown |
| 410 to 419 | Question 3: "grows to 35 bits", "overflows ... by 3 bits", "every register field grows by 1 bit", "leaves only ... 14 bits", "cannot fit unless `opcode`, `shamt`, or `funct` gives up 3 bits" | all hold |
| 110, 193, 292, 357, 400 | Answer lines | each matches its collected result |
| 136 | figure note: "`opcode`, `rs`, and `rt` keep identical positions in both formats" | holds against the drawing |

**Contradictions: none. Claims not backed and false: none.**

Facts not on the slides, checked: `lw` opcode 35 and `sw` opcode 43; `funct` 32 for `add` and 34 for `sub`; register numbers `$t1` 9, `$t2` 10, `$t5` 13, `$s0` 16, `$sp` 29 (agree with Slide 9); two's complement and its 16-bit range; "Microprocessor without Interlocked Pipeline Stages" as the usual expansion; registers read while the format is decoded. All correct.

## 5. Repeat scan

### The checker's seven R1 candidates

| # | Lines | Pair | Decision |
| :-: | :- | :- | :- |
| 1 | 54 and 46 | Method line of the `add` example against "Join all 32 bits first, then cut them left to right into eight nibbles." | Not a repeat: the one Method line of a worked example. |
| 2 | 170 and 76 | "Each nibble matches one ... box in the bottom row of [Slide 17]" against the same for Slide 15 | Not a repeat: the lead sentence of the same step in two examples, each tying its step to its own slide. |
| 3 | 283 and 185 | "Recompute both 16-bit halves in decimal using the 16-bit check weight table." | Not a repeat: a reference by name, one clause, no numbers rerun. |
| 4 | 317 and 150 | Method line of Question 1 against the Method line of the `lw` example | Not a repeat: the one Method line of a solution. |
| 5 | 371 and 268 | "Each hex digit encodes 4 bits, so expand all eight digits first to rebuild the 32-bit row" | Not a repeat: a solution stands alone and gives its step its reason. |
| 6 | 383 and 228 | "I-type load and store syntax puts `rt` before the comma and base register `rs` inside parentheses" against step 2 of the encode card | Not a repeat: the reason of a solution step (practice view) against the card (formal view). |
| 7 | 392 and 349 | "Hex digit weights (left to right): ..." in both solutions' checks | Not a repeat: each solution must hold every number its check uses. It would read better with the weights inside the equation lines. |

All seven stand. None counts against F.

### The judge's own scan

| Idea | Home | Views and references | Repeat? |
| :- | :- | :- | :- |
| 32 bits, cut into fields | key idea (line 10) | plain: the paper form (13); recap | Line 7's last sentence, "Hardware then splits those bits apart at fixed positions", says it one block early. One sentence, counted under the delete test, not here. |
| Registers by number, 5 bits | line 15 | table cells (26 to 28) | "(`$t0 = 8`, `$s1 = 17`, `$s2 = 18`)" at line 21 reruns the three numbers six lines after line 15 and one line before the table gives them. A clause to cut, not counted. |
| Six R-type fields and widths | table (23 to 30) | positions table (42 to 44), figure 1, card, recap | none |
| Destination first in assembly, third in bits | "Here is a catch" (34) | shown: Step 1 (56) and figure note; formal: card step 2; mistake: pitfall 1 | none |
| Field borders miss nibble borders, so join first | line 46 | shown: Step 4, figure 1 note; formal: card step 4; mistake: pitfall 2; reference at 328 | **Repeat 1.** Line 91 opens "Bit 16 and bit 15 form the only place where a field border and a hex digit border meet." That is line 46's "Only the border between bits 16 and 15 lands on a nibble border" as a full sentence in the same form. Keep line 46; at line 91 use a clause ("Because that border is also a hex digit border, ..."). |
| Check weights | weight table (93 to 101) | used by name at 185 and 283; restated in both solutions (allowed) | **Repeat 2.** The prose just above the table gives the same three rows with the same arithmetic: "Field `rs` sits 5 bit places higher, so its value counts $2^5 = 32$ times. Field `opcode` sits 10 bit places higher, so its value counts $2^{10} = 1024$ times", then the rows "`opcode` (10 bits above bit 16) / $2^{10} = 1024$" and "`rs` (5 bits above bit 16) / $2^5 = 32$". Keep the table; keep one sentence of reason for one row. |
| I-type keeps the upper 16 bits and merges the lower 16 | line 139 | figure 2 and its note | The note (136) and line 139 say the same two facts back to back. The rubric exempts a note that ties a fact to a place, so it is not counted. It still reads twice (section 8). |
| Base register in `rs`, the other register in `rt` | line 127 | shown: 152; contrast for `sw`: 198; formal: card; mistake: pitfall 4; practice: both questions | none |
| Two's complement | the -4 steps (210 to 214) | formal: both cards; mistake: pitfall 3; practice: Question 1 (encode), Question 2 (decode) | none |
| Signed range | line 216 | card step 3 (as branch conditions), Question 3 (as a comparison), recap | none |

**Repeats found: 2.** F is at most 8. No case is worked twice. No result appears more than three times (step, collection, Answer).

## 6. Path check

### Branches of the encode card (`#l4-encode-steps`)

| Id | Branch | Worked example that fires it | Question that fires it |
| :- | :- | :- | :- |
| E1 | Step 1, R-type, `opcode` 0 | `add $4, $3, $2` | none (pitfalls 1 and 2 give results only) |
| E2 | Step 1, I-type, `lw` 35 or `sw` 43 | `lw $5, 3000($2)`; `sw` on Slide 18 | Question 1 (`sw`) |
| E3 | Step 2, R-type operand placement | `add $4, $3, $2` | none |
| E4 | Step 2, I-type operand placement | `lw $5, 3000($2)` | Question 1 |
| E5 | Step 3, R-type `shamt` and `funct` | `add $4, $3, $2` | none |
| E6 | Step 3, I-type, non-negative immediate | `lw $5, 3000($2)` | none |
| E7 | Step 3, I-type, negative immediate | the -4 steps (immediate only) | Question 1 (-24, whole instruction) |

### Branches of the decode card (`#l4-decode-steps`)

| Id | Branch | Worked example that fires it | Question that fires it |
| :- | :- | :- | :- |
| D1 | Step 2, `opcode` 0, R-type | `0x012A 8022` | none |
| D2 | Step 2, `opcode` 35, `lw` | small case `0x8C22 0008` | none |
| D3 | Step 2, `opcode` 43, `sw` | none | Question 2 |
| D4 | Step 3, R-type, name from `funct` | `0x012A 8022` (34, `sub`) | none |
| D5 | Step 3, bit 15 is 0 | small case (8) | none |
| D6 | Step 3, bit 15 is 1 | step 5 of the -4 steps; pitfall 3 by the subtract route | Question 2 (-8) |
| D7 | Step 4, operand order, R-type and I-type | `0x012A 8022`; small case | Question 2 |

Every branch fires with numbers somewhere. Other opcodes are outside the card and it says so ("other I-type opcodes and J-type jumps come later in this chapter"), which is right for this pilot range.

### Paths

| Block | Path, or the argument asked for | What is new |
| :- | :- | :- |
| `add $4, $3, $2` | E1, E3, E5 | first row |
| `lw $5, 3000($2)` | E2 (`lw`), E4, E6 | I-type, a 16-bit conversion |
| `sw $5, 3000($2)` | E2 (`sw`), told as one changed bit | the other opcode, no rerun |
| small case `0x8C22 0008` | D2, D5, D7 | first decode |
| `0x012A 8022` | D1, D4, D7 | R-type decode, `funct` other than 32 |
| Question 1, `sw $t5, -24($s2)` | E2 (`sw`), E4, E7 | a whole instruction with a negative immediate; no worked example ran E7 past the immediate |
| Question 2, `0xAFB0 FFF8` | D3, D6, D7 | D3 is new; D6 inside a whole instruction is new |
| Question 3 (conceptual) | what 64 registers do to both formats | the text counts bits for 32 registers only; the argument and its numbers (35, 14, -8192 to +8191) are new |

**Replays: none.** No table row or run of steps in a solution copies one from the text. Question 3 asks for an argument the text has not made, uses a fresh case and names the common wrong answer. No question drills R-type encoding; the rules do not require it, but two of the four pitfalls are about it.

## 7. Where the cold read stopped

1. Line 32: "Then `funct` provides 64 arithmetic variants of its own". 64 instructions, or room for 64?
2. Line 91: "letting us value both halves in decimal by two routes." Read twice. Which two routes is clear only after the four lines under the table.
3. Line 91: "Field `rs` sits 5 bit places higher, so its value counts $2^5 = 32$ times." The reason is missing: each place to the left doubles the value.
4. Line 91: "(both routes share the initial register assignment)". The one thing this check cannot catch is in a bracket and in five abstract words. It means: a swap of `rs` and `rt` in Step 1 passes this check.
5. Lines 93 to 101: the row labels change form: "`opcode` (10 bits above bit 16)" but "`rd` (bit 11 of lower 16 bits)".
6. Line 118: "for data transfer instructions". The slide's term, with no plain meaning beside it.
7. Line 206: "by reserving one bit for the sign". Reads as a separate sign bit; the next sentence corrects the picture.
8. Line 216: "[Slide 18] states this rule in one line". Which rule? Ten lines earlier: "The slide does not say how negative values are stored."

Names. Bits 15 to 0 are called "`16 bit offset`" (125), "16-bit offset field" (139), "the 16-bit immediate" (143), "`Immediate Value`" (150), "the offset" (152) and "signed immediate" (410). Line 129 maps the two slide labels but, unlike line 40 for `opcode`, picks neither. The 32 bits are a "row" (64), a "string" (271) and a "pattern" (239). Line 91 says "hex digit border" for what line 46 called a "nibble border".

Terms before definition inside the pilot range: "`34` for `sub`" (line 230, introduced at 259). `lw`, `sw`, "data word" and "byte offset" belong to slides L4-10 to L4-12, which are not yet written, so they are not findings. Fewer than three: no limit on E.

## 8. Figure notes against their drawings

**`l4-r-encoding-bits`** (render: `render/l4-r-encoding-bits.svg.png`). The drawing: the assembly line `add $4, $3, $2` with three green arrows labelled `rd = 4`, `rs = 3`, `rt = 2`; a top strip of 32 bits by field, blue for `opcode (6)` and `funct (6)`, green for `rs`, `rt`, `rd`, grey for `shamt`; five dashed guides from the field borders to the nibble row; a bottom strip of eight nibbles outlined violet and grey in turn, with the digits 0 0 6 2 2 0 2 0 and "Grouped in fours: 0x0062 2020".

- Every sentence of the note agrees with the drawing: `$4` goes right into `rd`; the colours; the guide between bits 16 and 15 is the only one that meets a nibble edge; the seventh nibble is violet, covers bits 7 to 4 and joins `shamt` and `funct`.
- Three parts present: what it shows, where to start, one thing to find. Names match the text.
- Placement: after Step 3, before Step 4, with a lead sentence. One flaw: the drawing already prints all eight hex digits and the final encoding that Step 4 then derives.

**`l4-r-vs-i-layout`** (render: `render/l4-r-vs-i-layout.svg.png`). The drawing: R-type row above I-type row on one bit ruler; blue `opcode` and `funct`, green `rs`, `rt`, `rd`, grey `shamt`, amber "16-bit offset (Immediate Value) 16 bits"; dashed guides; two labels, "Bits 31 to 16: same field positions" and "Bits 15 to 0: $5 + 5 + 6 = 16$ bits merged".

- Every sentence of the note agrees with the drawing.
- The note asks the reader to "Locate the dashed guide between bit 16 and bit 15" and then tells both things there are to see, so nothing is left to find.
- The two labels inside the drawing are not mentioned in the note. They are plain text, so nothing is lost.
- The paragraph after the figure (line 139) says the note again: note, "To its left, `opcode`, `rs`, and `rt` keep identical positions in both formats. To its right, green `rd`, grey `shamt`, and blue `funct` merge into one 16-bit amber box"; prose, "bits 31 to 16 keep `opcode`, `rs`, and `rt` in fixed positions ... Bits 15 to 0 merge `rd`, `shamt`, and `funct` ($5 + 5 + 6 = 16$ bits) into one 16-bit offset field."
- Placement: before the first line that reads from it, with a lead sentence.

**Widget** (line 295): one note inside the block, says what to try and what to watch ("Predict each 4-bit nibble before checking the output"), is not said again in the prose and gives away no question result. Good.

## 9. Redo test

- **Original inputs.** Covered the solution of `lw $5, 3000($2)` and solved it from lines 5 to 144: fields from line 127 (base register in `rs`, the other register in `rt`), opcode 35 from line 118, padding and joining from the `add` example. Result `0x8C45 0BB8`. **Passed.** One note: converting a four-digit decimal number to binary is first taught inside this example's own Step 3, so a reader with the solution covered must already know it.
- **Changed inputs, another rule fires.** `sw $s3, -100($t1)`, with `$s3` 19 and `$t1` 9 supplied as the questions supply them. Card step 3, negative branch: $+100$ is `0000 0000 0110 0100`; inverted `1111 1111 1001 1011`; plus 1 `1111 1111 1001 1100`. Joined: `101011 01001 10011 1111111110011100`, in fours `1010 1101 0011 0011 1111 1111 1001 1100`, so `0xAD33 FF9C`. Check by the weight table: $43 \times 1024 + 9 \times 32 + 19 = 44339$, and `0xAD33` is $40960 + 3328 + 48 + 3 = 44339$; `0xFF9C` is $65436$, and $65436 - 65536 = -100$. **Passed from the notes alone.**
- Edge of the card: $-32768$ goes through both the encode and the decode negative branch correctly.
- Not told anywhere: where a student gets a register's number or an instruction's `opcode` and `funct` when the problem does not print them. The card says "from the problem data", which is enough for this pilot; the register table is Slide 9, outside the range.

## 10. Delete test and thin spots

Ten sentences by position (about every 41 lines):

| Line | Sentence | The reader loses |
| :-: | :- | :- |
| 7 | "Hardware then splits those bits apart at fixed positions." | nothing: the key idea box says it in the next block. **Fails (mild).** |
| 48 | "The top row is an empty 32-bit ruler." | a picture (how to read the slide) |
| 91 | "This check catches a wrong field width, a misread nibble, or a wrong hex digit ..." | a fact (what the check is good for) |
| 129 | "[Slide 16] labels bits 15 to 0 as `16 bit offset`, while ... **Immediate Value**." | a fact (the notation map) |
| 170 | "Each nibble matches one orange-outlined or unshaded box in the bottom row of [Slide 17]" | their place on the slide |
| 212 | "Add 1 to reach $2^{16} - 4$: $65531 + 1 = 65532$ ..." | a step |
| 253 | "Equivalently, subtract $2^{16} = 65536$ from the unsigned 16-bit value." | a fact (the second route, used in two checks) |
| 300 | "Assembly writes `rd` first, so it is tempting to copy operands straight into `rs`, `rt`, and `rd`." | a reason (why the mistake tempts) |
| 328 | "Because the fields are 6, 5, 5, and 16 bits wide while a hex digit is 4 bits, we join all 32 bits first" | a reason |
| 375 | "The top six bits are `101011` ... which selects the **I-type** instruction `sw`." | a step |

Nine of ten pass.

Other prose that could go without loss of explanation:

- Line 220: "One five-step procedure handles both three-register R-type arithmetic instructions and I-type load or store instructions." It announces a card that has its own title. Keep only the scope, as a phrase.
- Line 21: "(`$t0 = 8`, `$s1 = 17`, `$s2 = 18`)", said at line 15 and again in the table.
- The two repeats of section 5.
- Line 139, first two sentences, if figure 2's note keeps its present wording.

Thin spots (a needed sentence is missing or a step is skipped):

1. Line 38: the notes never say that hexadecimal is base 16, yet the check table uses "$16^3 = 4096$; $16^2 = 256$; $16^1 = 16$; $1$". One sentence where `0x` is introduced.
2. Line 91: why a field 5 places higher counts 32 times (stop 3 above), and "The lower 16 bits work the same way", which leaves $2^{11}$ for `rd` and $2^6$ for `shamt` to the table.
3. Line 211: "That subtracts $4$ from all-ones" has no reason. One clause: each bit $b$ becomes $1 - b$, so the value becomes $65535$ minus the old value.
4. Lines 206 to 216: the case `lw $t0, -4($s1)` is set up and never collected. One sentence: its last four hex digits are `FFFC`.
5. Lines 300 to 303: five hex results with no working (criterion B).

Order and placement:

- "`34` for `sub`" in the encode card before it is introduced.
- The pitfall box comes after the decode example and the widget; three of its four mistakes belong to encoding, two subsections up.
- The weight table is defined inside the **Check.** of the first example and then used by name in two later examples. A check should test, not teach a new tool; the two paragraphs fit better just before **Check.**
- Figure 1 prints the result of Step 4 before Step 4.

## 11. Short checklist

Yes to all except:

- 8 (every number traceable): no. Pitfall box, lines 300 to 303.
- 11 (decisions list candidates): partly. Lines 272 and 375.
- 18 (defined at first use): no. "data transfer instructions" (118); "`34` for `sub`" (230).
- 19 (one name per thing): no. Bits 15 to 0, and row, string, pattern.
- 20 (one idea per sentence, short bracket): no. Line 91 (caveat in a bracket); line 118, "Look first at its concrete example ... (`100011` in binary)".
- 21 (delete test, nothing missing): no. One sample sentence fails; five thin spots.
- 22 (one home per idea): no. Two repeats, both at line 91.
- 24 (strong sentences hold): yes, with two wording stops (lines 32 and 206).
- 25 (figure note in three parts): partly. Figure 2 leaves nothing to find.

## 12. Quick Revision: MIPS Instruction Set (recap line only)

- **Recall:** all eight rows are facts the section taught. Nothing new.
- **Correctness:** all right. 32 bits and 5 bits; widths 6, 5, 5, 5, 5, 6; `000000`; `add` is 32; binary order `rs, rt, rd`; I-type 6, 5, 5, 16; `lw` 35 (`100011`) with `rt` as destination; `sw` 43 (`101011`) with `rt` as source; $-32768$ to $+32767$; eight 4-bit nibbles; `opcode` in bits 31 to 26.
- **Links:** all six anchors exist and each lands on the subsection that teaches the row (`#l4-instruction-encoding`, `#l4-r-type-format`, `#l4-i-type-format`, `#l4-encode-i-type`, `#l4-encode-r-type`, `#l4-decode-instruction`).

**Recap verdict: pass.**

## 13. Verdict

| Section | Score after caps | Lowest criterion | Caps | Result |
| :- | :-: | :- | :- | :- |
| R-Type and I-Type Instruction Encoding | 8.7 | E = 8, F = 8 | none | **not a pass** |
| Quick Revision: MIPS Instruction Set | recap line | | | pass |

The part does not pass, because its one teaching section is at 8.7. Nothing is capped: the content is correct and complete. The distance to 9.0 is in criteria E and F.

## 14. Top five fixes toward 10

1. **Rewrite the first Check (lines 91 to 108) and move its tool out of it.** Put the weight idea just before **Check.** in three short sentences: hexadecimal is base 16; each bit place to the left doubles a value, so a field whose lowest bit is 5 places above bit 16 counts $2^5 = 32$ times; the table lists all six. Use one form for every row label. Replace the opening sentence with a clause that refers to line 46. Delete the prose that the table repeats. Give the limit its own sentence: "This check cannot catch `rs` and `rt` swapped in Step 1, because both routes start from the same assignment." This removes both repeats, three cold-read stops and two thin spots (E, F, A).
2. **One name per thing, and the two double-reading sentences.** After line 129 choose one name for bits 15 to 0 and say so, as line 40 does for `opcode`; use it in the tables, both cards and the solutions. Use "nibble border" only. Use one of row, string, pattern. Line 32: "Then `funct` has room for up to 64 variants of its own". Line 206: "A **signed** number can also be negative; its top bit tells the sign." Line 118: gloss "data transfer". Line 216: name the rule that Slide 18 states (E, D).
3. **Show the working behind the pitfall results, and put each pitfall where its mistake can be made.** For each of the five hex values give the field values and the joined bits in one line, or state the consequence at field level. Move pitfalls 1, 2 and 4 to just after the encode card, and keep pitfall 3 after the decode example (B, A).
4. **Fill the remaining thin spots and fix the one order slip.** One clause on why inverting gives $65535 - m$ (line 211); collect the `lw $t0, -4($s1)` case with its last four hex digits `FFFC` (after line 214); introduce `funct` 34 for `sub` before line 230 or drop it from the card; in the two decode steps that choose, name the losing candidates (lines 272 to 278, 375) (F, C, A).
5. **Figures and the last useless sentences.** Figure 2: end the note with something to find ("Which three R-type fields sit above the amber box, and what do their widths add up to?") and keep in line 139 only the sentences the note does not have (the hardware reason). Figure 1: say in the lead sentence that the bottom row shows what Step 4 will produce, or move the figure after Step 4. Cut "Hardware then splits those bits apart at fixed positions" (line 7), the bracket "(`$t0 = 8`, `$s1 = 17`, `$s2 = 18`)" (line 21) and the announcement at line 220 (G, F).
