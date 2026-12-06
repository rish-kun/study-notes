# Judge report: part1-r4, version A

Scored section: `## CPI, the Second Performance Equation and the MIPS Rate` (`A/part1.md` lines 5 to 406, seven `###` subsections, two questions). The Quick Revision section (lines 408 to 440) gets the recap line only.

Read before scoring: the model-explanation README and its four screenshots, `RUBRIC.md` (v3.3), `EXPLANATION_SPEC.md` (v3), `ASSIGNMENT.md`, `sources/SLIDES.md`, and the slide images L1-28 to L1-34 (plus the text of L1-19 to L1-27 for the terms this section borrows). Both drawings were opened: rendered with the system Quick Look tool to `render/l1-perf-eq-breakdown.svg.png` and `render/l1-cpi-seq-compare.svg.png`. Nothing was installed. No subagent was used.

## Verdict in one paragraph

**Not a pass. Section score 8.7, no cap, lowest criterion 8 (E and F).** Every number is right (68 values recomputed by script, 0 errors), every source point of L1-28 to L1-34 is present and explained, the L1-32 conflict is handled as the assignment asks, both questions take new paths, and both figure notes match their drawings. What keeps it under 9.0 is small and local: two repeats in the weighted CPI and MIPS subsections, four or five wording stops, one worked block without labels, and a derivation written as a prose sentence where the standard wants an equation chain.

## Scores

| | Criterion | Score | One-line reason |
| :- | :- | :-: | :- |
| A | Idea before formalism | 9 | Problem, small case, idea, mechanism, formula in that order almost everywhere; two blocks sit a little late. |
| B | Worked numbers complete | 9 | Three labelled examples are complete and right; one five-step block has no labels and one derivation is prose. |
| C | Reasons and new-path questions | 9 | Both questions fire new paths and the conceptual part asks for an argument the text has not made; one exit of the steps card and one decision are not written. |
| D | Source points explained | 9 | All 28 points present with reason or instance, notation mapped; two small silent changes. |
| E | Language | 8 | Short plain sentences, but five wording stops and three things with more than one name. |
| F | Prose economy | 8 | Two repeats (limit: F at most 8), one of ten sampled sentences fails the delete test, four thin spots. |
| G | Figures walk with the text | 9 | Both figures placed and introduced correctly, notes match the drawings; one new word and one unwritten hop in the second note. |

**Before limits and caps:** (9 + 9 + 9 + 9 + 8 + 8 + 9) / 7 = 61 / 7 = 8.71, so **8.7**.

**Limits:** the repeat scan finds two repeats, so F is at most 8. F is already 8. No other limit applies: no solution replays a worked path, every branch of the steps card is fired with numbers, no figure is read from before it is shown, no term is used before its definition in three places.

**Caps:** none. No wrong number, step order or fact; no missing source point; B is above 4; the redo test passed with the original inputs; no criterion is at 6 or below.

**After limits and caps: 8.7. Not a pass** (needs 9.0; the criteria at 8 are allowed, the average is what blocks it).

### Evidence and smallest change, per criterion

**A (9).** Evidence of the good order: "Imagine a program that executes $1000$ instructions, where each instruction takes $2$ clock cycles on average and each clock cycle lasts $1$ nanosecond" comes before any symbol, and the steps card follows the tiny 3 adds and 1 multiply program. Slips: the sentence that explains why the two branches of the card agree comes after the card ("Divide each product in total clock cycles by total $\text{IC}$."), and in the MIPS subsection the reason for the unequal-count failure ("Notice that $\text{IC}$ cancels out completely...") arrives after the Example-1 computation instead of with the derivation it belongs to. Smallest change: move the bridge sentence above the card, and put both consequences of the cancellation (equal counts: safe; unequal counts: blind to the difference) directly after the derivation.

**B (9).** Evidence of complete working: "$(2 \times 1) + (1 \times 2) + (2 \times 3) = 2 + 2 + 6 = \mathbf{10\text{ cycles}}$" and every other step line recomputes. Gaps: (1) the five numbered steps under "Check that equal-count case on CPI Example-1" have no **Given.**, **Find.**, **Method.**, **Check.** or **Answer.** labels, and step 5 is a check in disguise; (2) the second form of the MIPS formula is derived in one prose sentence, "puts $\text{IC}$ in both numerator and denominator, so $\text{IC}$ cancels to leave $f / (\text{CPI} \times 10^6)$", with the move of $f$ to the numerator not shown; (3) joined hops: "$2000\text{ ns}$, or $2\ \mu\text{s}$" (no $2000 / 1000$), "$2.0 / 1.2 = 5 / 3$", and the compound fraction in Question 2 step 1 that cancels $10^6$ and regroups in one `=`. Smallest change: write the derivation as a four-hop chain and add the labels to the five-step block.

**C (9).** Evidence: Question 2 asks "By what factor can Computer P's instruction count exceed Computer Q's before the two computers tie", a path no worked example takes, and its solution names the wrong answer "Whenever two computers have different instruction counts, the higher MIPS rate always picks the slower computer." Gaps: the card says "confirm that all fractions sum to $1$" and never says what to do when they do not; the MIPS example has no step that compares $4000$ with $3636.36$ (the decision appears only in the Answer); Question 2 picks $4.5 \times 10^9$ and $6 \times 10^9$ without saying the choice is free. Smallest change: one clause for the failed-sum exit, one step 8 "Higher MIPS rate: $4000 > 3636.36$, so Computer A", and "we pick".

**D (9).** Evidence: "On [Slide 30], the executed count of class $i$ is written **Instruction Count**$_i$ (shortened to $\text{IC}_i$ here)" and "The slide's table is turned here so that instruction classes appear as rows". Small silent changes: Slide 32 writes "Execution time" and the notes write "CPU execution time" with no word; Slide 31 prints its own answers (10, 2.0, 9, 1.5 in the green and blue boxes) and the notes never say the slide prints them; "(also called speedup)" and the form $f / (\text{CPI} \times 10^6)$ are not on L1-28 to L1-34 and carry no "addition" clause (the second is derived on the page, so this is minor). Smallest change: one clause each.

**E (8).** Evidence of a stop: "Divide each product in total clock cycles by total $\text{IC}$. Each class then adds its cycle count times its fraction, $\text{CPI}_i \times F_i$." reads as a further instruction after the card has ended; I had to work out that it explains the second `=` of the formula. The other stops are listed under "Cold read". Smallest change: rewrite that sentence as a reason ("The two branches agree because dividing the whole sum by $\text{IC}$ divides each product by $\text{IC}$, and $\text{IC}_i / \text{IC}$ is $F_i$") and settle the three double names.

**F (8).** Evidence of a repeat: line 205 "so $\text{IC}$ cancels to leave $f / (\text{CPI} \times 10^6)$" and line 217 "Notice that $\text{IC}$ cancels out completely in $f / (\text{CPI} \times 10^6)$." Second repeat: the plain-average mistake is told with numbers twice (line 110 and the first pitfall bullet). Smallest change: delete the first sentence of line 217 and keep one telling of the mistake.

**G (9).** Evidence: "{{fig:l1-perf-eq-breakdown}} puts the three factors, the unit cancellations and our small example side by side." sits directly before the figure, and the note gives a thing to find ("multiply the blue box by the amber box: $1000 \times 2 = 2000$ cycles"). Gaps in the second note: "each bar scales by cycle cost" uses a word the text never defined, and "leaving a net saving of $1$ cycle" skips that Class B stays at 2 and that $3 - 2 = 1$. Smallest change: "each block is its count times its class CPI" and "Class B stays at $2$, so the net saving is $3 - 2 = 1$ cycle".

## Source points (L1-28 to L1-34, from the slide images)

| # | Slide | Point | Verdict | Where |
| :- | :- | :- | :- | :- |
| 1 | L1-28 | Title "Performance Equation - II" | explained | line 39 |
| 2 | L1-28 | CPU execution time for a program = Instruction count for a program × average CPI × Clock cycle time | explained (plain idea, small case, derivation, figure, formula box) | lines 11 to 64 |
| 3 | L1-28 | "Derive the above equation from Performance Equation I" | explained, derivation done | lines 27 to 45 |
| 4 | L1-28 | seconds/program = cycles/program × seconds/cycle | explained, tied to $1000 \times 2 = 2000$ | lines 29 to 33 |
| 5 | L1-29 | "For a program", Computer A: 10 ns, CPI 2.0 | explained | Given table, line 77 |
| 6 | L1-29 | Computer B: 20 ns, CPI 1.2 | explained | line 78 |
| 7 | L1-29 | "Same Instruction Set" | explained with its consequence ("so both execute the same instruction count") | line 73 |
| 8 | L1-29 | "Which machine is faster for this program, and by how much?" | explained, answer 1.2 | lines 84 to 99 |
| 9 | L1-30 | "If different instruction classes take different numbers of cycles" | explained with instance | lines 108 to 110 |
| 10 | L1-30 | Clock Cycles = sum of (CPI_i × Instruction Count_i), i = 1 to n | explained, token mapped | lines 116, 129 |
| 11 | L1-30 | "Weighted average CPI" | explained, term given last | lines 112, 134 |
| 12 | L1-30 | CPI = Clock Cycles / Instruction Count = sum of (CPI_i × Instruction Count_i / Instruction Count) | explained, $F_i$ named as the notes' own | lines 116 to 134 |
| 13 | L1-31 | Compiler designer, two code sequences, classes A, B, C, "a particular computer" | explained | lines 139 to 141 |
| 14 | L1-31 | Table: CPI 1, 2, 3; sequence 1: 2, 1, 2; sequence 2: 4, 1, 1 | present as a table, turn of the table noted | lines 143 to 147 |
| 15 | L1-31 | Sequence 1: IC = 5, Clock Cycles = 2×1 + 1×2 + 2×3 = 10, Avg. CPI = 10/5 = 2.0 | explained, the slide's factor order noted; not said that the slide prints these answers | lines 153 to 155 |
| 16 | L1-31 | Sequence 2: IC = 6, Clock Cycles = 4×1 + 1×2 + 1×3 = 9, Avg. CPI = 9/6 = 1.5 | explained | lines 156 to 158 |
| 17 | L1-32 | "MIPS: Million of instructions per second" | explained, slide wording quoted, two meanings of MIPS separated | line 195 |
| 18 | L1-32 | "Specifies instruction execution rate" | explained, with the contrast in the idea box | lines 195, 200 |
| 19 | L1-32 | MIPS = Instruction count / (Execution time × 10^6) | explained with a small case; "Execution time" silently becomes "CPU execution time" | lines 197, 203, 221 |
| 20 | L1-32 | "Faster computer have higher MIPS rating." | explained, quoted, given its condition, counterexample named (see "Conflict") | line 203 |
| 21 | L1-33 | "Which computer is faster for a given program?" | explained, answered | lines 228 to 265 |
| 22 | L1-33 | Table: 10 billion and 8 billion; 4 GHz and 4 GHz; CPI 1.0 and 1.1 | present as a table with units | lines 233 to 237 |
| 23 | L1-34 | Same statement, "particular computer." in bold | explained (bold noted, reason given) | line 278 |
| 24 | L1-34 | The table again | reference to the Example-2 table, correct | line 280 |
| 25 | L1-34 | "Which code sequence executes the most instructions?" | explained, Sequence 2 | line 280 |
| 26 | L1-34 | "Which will be faster?" | explained, Sequence 2 by $10/9 \approx 1.11$, with the reason that $T_c$ cancels | lines 280 to 286 |
| 27 | L1-34 | "What is the CPI for each sequence?" | explained, 2.0 and 1.5 | line 280 |
| 28 | L1-29, L1-33 | The names Computer A and Computer B reused across slides | mapped once | line 231 |

Missing: none. Restated only: none.

**Conflict (ASSIGNMENT.md).** The section follows both sources with the stated condition. Line 203 quotes the bullet, says "That claim is safe only when both computers execute the same instruction count. With different counts it may hold or fail; [Slide 33] is the deck's own case where it fails." The pitfall at line 273 states the exam consequence (picking Computer A). The recap row agrees. Handled correctly, and the other version is named.

## Recomputation

A script recomputed 68 values: the small example, CPI Example-1 and its check, the tiny program, CPI Example-2 and its fraction check, both pitfall numbers, the MIPS small case, the MIPS rates of Example-1, the L1-33 example and all five check lines, the Revisit factors, every line of both solutions and both Check blocks, and the three widget lines. **Errors: none.**

Every line of the L1-33 example by hand: $10 \times 10^9 \times 1.0 = 10 \times 10^9$; $10/4 = 2.5$; $8 \times 10^9 \times 1.1 = 8.8 \times 10^9$; $8.8/4 = 2.2$; $2.5/2.2 = 25/22 = 1.136$; $10{,}000/2.5 = 4000$; $8000/2.2 = 40{,}000/11 = 3636.36$. All as printed.

Widget lines: B's time meets A's at $20/1.2 = 16.67\text{ ns}$, inside "from 20 ns toward 15 ns"; Sequence 2 with five Class A instructions needs $5 + 2 + 3 = 10$ cycles, a tie with Sequence 1; the L1-33 times flip at $10/1.1 = 9.09$ billion, inside "from 8 billion toward 10 billion", and the MIPS rates do not depend on the count. All three hold.

**Checks, by the fail test.**

| Check | A mistake it would catch | Counts? |
| :- | :- | :- |
| Example-1: ratio of cycle times over ratio of CPIs | a wrong product in step 1 or 2 | yes |
| Example-2: CPI from class fractions | a wrong product or sum of cycles; not a wrong total IC, since the fractions use the same 5 and 6 | yes, weak on IC |
| L1-33, execution times through $T_c$ | a slip in $8.8/4$ or $10/4$; same formula with $1/f$, so the weaker kind | yes, weak |
| L1-33, MIPS rates through $f / (\text{CPI} \times 10^6)$ | a wrong execution time or a wrong division | yes, strong |
| Question 1 (a): cycles from class counts, time through $T_{c,X}$ | a wrong weighted sum | yes |
| Question 1 (b): factor route $1.8 / (9/7) = 1.4$ | a wrong $\text{CPI}_Y$, target time or division | yes, strong |
| Question 2: tie count put back, ratios $0.9$ and $1.2$ | a wrong tie factor, a wrong time | yes |

Not checked anywhere: the relative performance $1.14$ of the L1-33 example, and the Revisit's $10$ and $9$ (a line $5 \times 2.0 = 10$, $6 \times 1.5 = 9$ would do it).

## Facts that are not on the slides

| Statement | Verdict |
| :- | :- |
| $1\text{ ns} = 10^{-9}\text{ s}$, $\text{ps} = 10^{-12}\text{ s}$, MHz $= 10^6$ cycles/s, GHz $= 10^9$ cycles/s, $f = 1/T_c$ | correct |
| $2000\text{ ns} = 2\ \mu\text{s}$; $T_c = 1\text{ ns}$ gives $f = 1\text{ GHz}$ | correct |
| "relative performance (also called speedup), where performance equals $1 / T_{\text{CPU}}$" | correct (L1-21 gives the definition; "speedup" is the notes' addition) |
| Same compiled program and same instruction set give the same instruction count | correct, and the condition is written |
| $\text{MIPS rate} = f / (\text{CPI} \times 10^6)$ | correct, derived on the page |
| "shortening the clock cycle often changes the hardware design, which can change how many cycles instructions need" | correct, and L1-25's "often" is kept |
| "Later lectures use MIPS for the MIPS instruction set architecture" | correct pointer outside the range |
| "two computers can use different instruction sets or compilers. The same program then becomes a different number of instructions" | correct as hedged ("can") |
| Higher MIPS rate picks the faster computer exactly when the count ratio is below the MIPS ratio (Question 2) | correct: $T_P / T_Q = (\text{IC}_P/\text{IC}_Q) / (\text{MIPS}_P/\text{MIPS}_Q)$ |
| Term card: CPU execution time "excluding I/O waits and other programs" | correct (L1-20) |

No wrong fact found.

## Claim check

| Line | Sentence (strong word) | Verdict |
| :- | :- | :- |
| 16 | "Improving one factor can still slow a program down if another factor grows by a larger proportion." | holds; backed only later (line 286), nothing at this spot shows it |
| 19 | "the five quantities this section uses" (count) | holds for the list (five items); the section later adds $F_i$, $n$, $S$ and the MIPS rate, so "this subsection" would be exact |
| 70 | "If both execution times are equal, relative performance is $1.0$ and neither computer is faster." | holds |
| 73 | "so both execute the same instruction count" | holds under its written condition |
| 110 | "wrong because adds run three times as often as multiplies" | holds (3 against 1) |
| 113 | idea box: weights by fraction, "not by averaging the class cycle counts equally" | holds |
| 116 | "every instruction in class $i$ takes $\text{CPI}_i$ clock cycles" | holds (definition of a class) |
| 182 | Answer: "Sequence 2 executes more instructions than Sequence 1, yet uses fewer total clock cycles." | holds against the collected table (6 > 5, 9 < 10) |
| 188 | "Two mistakes" (count) | holds, two bullets |
| 189 | "predicts $6 \times 2.0 = 12\text{ cycles}$, reversing which sequence has the lower cycle total" | holds (12 > 10, the truth is 9 < 10) |
| 190 | "Sequence 1 has fewer instructions, yet ... need more cycles than Sequence 2" | holds |
| 195 | "These notes write "MIPS rate" for the speed metric so the two never mix." | needs a wording repair, no cap: the notes also write "MIPS ratio" four times and "$50\text{ MIPS}$" as a unit. The two meanings do not mix, but the promise about the name is not kept. |
| 200 | idea box: "not how quickly it finishes a program" | holds |
| 203 | "That claim is safe only when both computers execute the same instruction count." | holds as the assignment's condition and with the next sentence ("With different counts it may hold or fail"). Sharper form, shown in Question 2: with unequal counts it still holds when the count ratio is below the MIPS ratio. Not a contradiction, because "safe" is not "true". |
| 205 | "a shorter $T_{\text{CPU}}$ always makes $\text{IC} / (T_{\text{CPU}} \times 10^6)$ larger" | holds with its written condition (same IC) |
| 215 | "so with equal counts the slide's bullet holds" | holds (argument at line 205, instance in steps 1 to 5) |
| 217 | "Whenever two computers execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option." | holds ("can") |
| 231 | "these are not the pair from CPI Example-1" | holds |
| 265 | Answer: B faster, A higher MIPS rate | holds against the collected table |
| 269 | widget: "the MIPS rates stay unchanged" | holds |
| 273 | pitfall: "that choice picks Computer A even though Computer B finishes the program sooner" | holds |
| 278 | "It asks three questions" (count); "puts **particular computer** in bold" | holds, both verified on the slide image |
| 280 | "**Sequence 2** executes the most instructions" | holds |
| 286 | "no single factor in Performance Equation II decides speed alone" | holds, backed for instruction count and CPI by the two cases named; for clock cycle time nothing on the page shows the shorter cycle losing (only the first widget does). Thin, not wrong. |
| 286 | "falls by a larger factor of $2.0 / 1.5$", "falls by a larger factor of $10 / 8$" | hold ($1.33 > 1.2$, $1.25 > 1.1$) |
| 392 | "holds whenever $\text{IC}_P / \text{IC}_Q < \text{MIPS}_P / \text{MIPS}_Q$" | holds |
| 396 | "Step 4 proves unequal counts alone are not enough." | holds |
| 403 | "can run up to **1.25** times as many instructions ... before they tie" | holds |
| 405 | "whenever its instruction-count ratio is strictly less than its MIPS-rate ratio" | holds |

Slide hedges in the range: none on L1-28 to L1-34. Contradictions: none.

## Repeat scan

| Main idea | Home | Other places | Verdict |
| :- | :- | :- | :- |
| Time = instructions × cycles per instruction × cycle time | lines 11 to 64 | plain (line 11, idea box), shown (line 13), units form (lines 29 to 43), figure, analogy, symbol box | views; the units form is the derivation the slide asks for and the box is the symbol form. No repeat. |
| The small example $1000 \times 2 \times 1\text{ ns}$ | line 13 | line 33 (one clause), figure and its note, formula box tie | reference, figure tie, C6 tie. No repeat. |
| Relative performance | lines 68 to 70 | Question 1 step 3 (one clause) | reference |
| Example-1: A wins by 1.2 | lines 72 to 100 | lines 213 and 215 (one clause) | reference |
| Weighted, not plain, average | lines 110 to 134 | **mistake view twice with numbers**: line 110 "$(1 + 5)/2 = 6/2 = 3.0$, which is wrong" and pitfall line 189 "$(1 + 2 + 3)/3 = 6/3 = 2.0$ ... $12\text{ cycles}$" | **repeat 1.** Keep the pitfall (it shows the mistake changing a decision); cut the plain-average sentence of line 110 to a clause, or the other way round. |
| Example-2 results (5, 10, 2.0; 6, 9, 1.5) | lines 153 to 165 | figure labels, Check, Answer, Revisit line 280 | step, collection, Answer, figure tie; the Revisit must answer the slide's three questions, and does it by name ("From the collected table"). Not counted. |
| More instructions, fewer cycles | Answer line 182 | figure note (tie), pitfall 2 (mistake), Revisit (factor form) | one view each |
| IC cancels out of the MIPS rate | line 205 | **line 217 first sentence** says it again; its second sentence says line 203's "With different counts it may hold or fail" again, now with the reason | **repeat 2.** Keep the reason ("the MIPS rate does not see the instruction count"), attach it to line 205, delete the rest. |
| A higher MIPS rate can lose | idea box line 200, line 203 | shown (L1-33 example), mistake (pitfall line 273), practice (Question 2) | one view each. The pitfall at line 273 is the Answer at line 265 turned round; allowed as the mistake view, but it adds nothing the Answer did not say. |
| No single factor decides | line 286 | idea box line 16 (plain) | views |

Two repeats, so F is limited to 8.

## Path check

Steps card "Computing weighted average CPI":

| Id | Branch or exit | Text or worked example | Question |
| :- | :- | :- | :- |
| B1 | Counts given: sum counts, sum products, divide | tiny program (line 110), CPI Example-2 | |
| B2 | Fractions given: fractions sum to 1, sum of $\text{CPI}_i \times F_i$ | tiny program, Check of Example-2 | Question 1 (a) and (b) |
| B3 | Fractions given and they do not sum to 1 | nothing: the card says "confirm" and names no next move | |

Comparisons (no card, the rule is "smaller time wins"):

| Id | Case | Text or worked example | Question |
| :- | :- | :- | :- |
| C1 | Same count, IC cancels, lower CPI loses to shorter cycle | CPI Example-1 | |
| C2 | Same count, higher MIPS rate is the faster computer | steps 1 to 5 at line 209 | |
| C3 | Different counts, same clock rate, higher MIPS rate loses | L1-33 example | Question 2 step 5 (reached from MIPS rates, not from CPI) |
| C4 | One computer, two sequences, $T_c$ cancels | Revisit | |
| C5 | Equation solved backwards for the clock rate, with a target ratio | | Question 1 (b) |
| C6 | Different counts, higher MIPS rate still wins | | Question 2 step 4 |
| C7 | Exact tie | line 70 states it | Question 2 (a), step 3 |

Paths: Example-1 (C1); Example-2 (B1); MIPS on Example-1 (C2); L1-33 (C3); Revisit (C4); Question 1 (B2, C5); Question 2 (C7, C6, C3). No two rows share a path. No solution replays a worked example. The conceptual part of Question 2 asks for the boundary rule; the text says only "it may hold or fail" and never shows a case where it holds with unequal counts, so the argument is new. Neither question comes from a practice sheet.

B3 is an unwritten exit, not a branch of the card's numbered steps, so the "never fired" limit is not applied; it is listed as a thin spot.

## Redo test

- **Original inputs, CPI Example-1, solution covered.** From the Method line alone: $\text{IC} \times 2.0 \times 10 = 20\,\text{IC}$, $\text{IC} \times 1.2 \times 20 = 24\,\text{IC}$, $24/20 = 1.2$, A faster. Passed.
- **Changed inputs, other winner.** B at 15 ns: $1.2 \times 15 = 18 < 20$, B faster by $20/18 = 1.11$. The notes say what to do ("Identify the smaller time as faster, then divide the slower time by the faster time"). Passed.
- **Changed inputs, tie.** B at $16.67\text{ ns}$: line 70 covers it ("relative performance is $1.0$ and neither computer is faster"). Passed.
- **L1-33 with B at 9.5 billion.** $9.5 \times 1.1 / 4 = 2.6125\text{ s} > 2.5\text{ s}$, so A is faster and also has the higher MIPS rate. The notes carry this case (times decide; Question 2 gives the rule). Passed.
- **Weighted CPI with fractions 40%, 25%, 20%.** The card stops at "confirm that all fractions sum to $1$". The notes do not say what to do next. This is the one place the notes left me without a move.

## Cold read: where I stopped

1. Line 13: "$2000\text{ ns}$, or $2\ \mu\text{s}$". No line says $1\ \mu\text{s} = 1000\text{ ns}$.
2. Line 55: "The analogy breaks here". The heartbeat picture does not break at that point (a faster heartbeat also means more beats per step), and a heartbeat does not drive steps the way a clock drives a processor. The fact in the sentence is right; the link to the analogy is loose.
3. Line 125: "Divide each product in total clock cycles by total $\text{IC}$." Reads as a step outside the card. (The main stop.)
4. Line 119 and after: $\text{CPI}_i$ is called "cycle count" (lines 113, 119, 125), "CPI for class" (table), "cycle cost" (figure note) and "Load CPI" (Question 1). "Cycle count" is also close to "total clock cycles" and "cycle total" (line 189).
5. Line 195 against lines 213, 377, 393, 396, 405: "MIPS rate" is promised as the one name, then "MIPS ratio" (four times) and "MIPS-rate ratio" (once) both appear, and "$50\text{ MIPS}$" uses MIPS as a unit with no word that it is one.
6. Line 205: the algebra in one sentence; I had to write the fraction out to see $f$ move up.
7. Line 217: "$\text{IC}$ cancels out completely in $f / (\text{CPI} \times 10^6)$". There is no IC in that expression; it cancelled on the way there.
8. Line 265: "its drop from $10$ billion to $8$ billion instructions". Computer B did not drop; it runs 8 billion where A runs 10 billion. Same pattern at line 286: "Sequence 2's instruction count grows by", "Computer B's average CPI rises by".
9. Lines 11, 15 against 21: "processor time", then "CPU execution time", then "execution time". The term table covers the last two; "processor time" is a third name in the idea box.

No term is used before its definition in three places. Sentences are short; the only parts longer than the guide are question parts (b) of both questions (three sentences each) and the Answer (b) of Question 2 (a semicolon joining two results).

## Delete test on ten sentences

| # | Line | Sentence | What the reader loses |
| :- | :- | :- | :- |
| 1 | 7 | "That count is awkward for a programmer or compiler writer, because software is written in instructions, not raw clock cycles." | reason; keep |
| 2 | 45 | "Check the units across the right-hand side." | place; keep |
| 3 | 70 | "If both execution times are equal, relative performance is $1.0$ and neither computer is faster." | fact (the tie); keep |
| 4 | 99 | "Having a lower CPI did not make Computer B faster because its clock cycle was twice as long." | reason; keep |
| 5 | 125 | "Divide each product in total clock cycles by total $\text{IC}$." | reason, badly worded; keep and rewrite |
| 6 | 167 | "{{fig:l1-cpi-seq-compare}} draws those instruction counts and cycle totals side by side." | place; keep |
| 7 | 195 | "These notes write "MIPS rate" for the speed metric so the two never mix." | place; keep, then keep the promise |
| 8 | 217 | "Notice that $\text{IC}$ cancels out completely in $f / (\text{CPI} \times 10^6)$." | **nothing** (line 205 said it); fails |
| 9 | 273 | "A larger speed rating looks better at first glance." | the "why it tempts" of the pitfall; keep |
| 10 | 286 | "Placed side by side, [Slide 33] and [Slide 34] show why no single factor in Performance Equation II decides speed alone." | fact; keep |

One of ten fails.

**Thin spots (a sentence is missing):**

1. Line 205: the derivation as a chain, for example $\frac{\text{IC}}{T_{\text{CPU}} \times 10^6} = \frac{\text{IC}}{\frac{\text{IC} \times \text{CPI}}{f} \times 10^6} = \frac{\text{IC} \times f}{\text{IC} \times \text{CPI} \times 10^6} = \frac{f}{\text{CPI} \times 10^6}$.
2. Line 122: what to do when the fractions do not sum to 1.
3. Line 189: on Sequence 1 the plain average also gives $2.0$, the right value, because classes A and C run equally often. A student who tests the pitfall on Sequence 1 will think the plain average works. One sentence calling this a coincidence is missing.
4. After step 7 of the L1-33 example: the comparison $4000 > 3636.36$ as a step, so the decision is not left to the Answer.

## Figures and widgets

| Figure | Note against the drawing | Placement |
| :- | :- | :- |
| `l1-perf-eq-breakdown` | Matches. Drawing: blue "Instruction count", amber "Average CPI", violet "Clock cycle time", green "CPU execution time"; grey dashed arcs labelled "instructions cancel" and "cycles cancel"; blue brace "CPU clock cycles = IC × CPI (cycles/program)"; bottom row $1000$ instructions × $2$ cycles per instruction × $1$ ns per cycle = $2000$ ns ($2\ \mu$s). Every colour, arc, brace and number the note names is there, in the place it says. | After the derivation, directly after its introducing sentence. Correct. |
| `l1-cpi-seq-compare` | Matches. Panel (a): 2, 1, 2 = 5 instructions; 4, 1, 1 = 6 instructions (more). Panel (b): 2, 2, 6 = 10 cycles (CPI = 2.0); 4, 2, 3 = 9 cycles (CPI = 1.5) with a green label. The note's 6 against 3 for Class C and 2 to 4 for Class A are the drawn values; net $3 - 2 = 1$ is right. Not said: Class B stays at 2 in both bars; "cycle cost" is new. | After the collected table and before **Check.**, after its introducing sentence. Correct. |

Names agree between text, tables and drawings (Sequence 1, Sequence 2, Class A, B, C, instruction count, average CPI, clock cycle time). Both slide tables are also Markdown tables.

Widget lines (the widgets themselves are not judged): each block has one line that says what to try and what to watch, none is repeated in the prose above, and none gives away a question's result. All three were checked with numbers (see "Recomputation").

## Lists asked for

**Useless prose or repeats that could be cut without losing explanation**

- Line 217: "Notice that $\text{IC}$ cancels out completely in $f / (\text{CPI} \times 10^6)$." (said at line 205).
- Line 110 or line 189: one of the two tellings of the plain-average mistake ("Taking a plain unweighted average of $1$ and $5$ would give $(1 + 5)/2 = 6/2 = 3.0$" and "Computing $(1 + 2 + 3)/3 = 6/3 = 2.0$ is tempting").
- Line 273, the whole one-bullet box: "In the MIPS Rate Example, that choice picks Computer A even though Computer B finishes the program sooner with fewer instructions." It is the Answer of the example, seven lines earlier, turned round. Either cut it or give it something new (the exam form of the trap: a question that prints only MIPS rates).
- Line 22: "nanoseconds ($\text{ns} = 10^{-9}\text{ s}$)" defines ns a second time (line 13 did).
- Line 92: "Collected: $T_{\text{CPU},A} = 20 \times \text{IC}\text{ ns}$, $T_{\text{CPU},B} = 24 \times \text{IC}\text{ ns}$, relative performance $1.2$ in favour of Computer A." then the Answer four lines later says the 1.2 again; allowed (step, collection, Answer) but the collection of a four-step example gives little.

**Passages still too thin or skipping steps**

- Line 205: "Substituting $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$ into $\text{IC} / (T_{\text{CPU}} \times 10^6)$ puts $\text{IC}$ in both numerator and denominator, so $\text{IC}$ cancels to leave $f / (\text{CPI} \times 10^6)$."
- Lines 207 to 215: five steps with a "Collected" line and no **Given.**, **Find.**, **Method.**, **Check.** labels.
- Line 13: "$2000\text{ ns}$, or $2\ \mu\text{s}$"; line 63: "(so $f = 1\text{ GHz}$)"; line 96: "$2.0 / 1.2 = 5 / 3$"; Question 2 step 1 (two operations in one `=`).
- Line 122: "confirm that all fractions sum to $1$ ($100\%$)" with no failed case.
- Lines 280 to 284: the Revisit answers three questions with no check.
- Line 286: "no single factor ... decides speed alone" with no case on the page for clock cycle time.
- Line 189: no word on the Sequence 1 coincidence.

**Confusing order, or terms used before definition**

- Line 125 comes after the card it explains.
- Lines 203 to 217: condition, derivation, equal-count reason, a five-step computation, then the unequal-count reason. The two reasons belong together, straight after the derivation.
- Line 120: the step is titled "Compute total cycles and average CPI", but its fractions branch computes no total cycles.
- Terms before definition: none that stopped me three times. Single cases: "$\mu\text{s}$" (line 13, spelled out but not sized), "MIPS" as a unit (line 210), "cycle cost" (line 174, figure note). The sum sign in the formula box is the slide's own and is said in words in the card ("add the products").
- The title of Question 2, "When a higher MIPS rate still wins with more instructions", tells the reader the result of part (b).

## Short checklist: the "no" answers

- 6 (labels on every worked example): no. Lines 207 to 215 and the Revisit, lines 280 to 286.
- 7 (one operation per `=`): no. Line 13, line 96, Question 2 step 1.
- 11 (every decision lists candidates): no. The higher MIPS rate in the L1-33 example is decided in the Answer only.
- 14 (every exit fired): no. The failed sum of fractions, line 122.
- 19 (one name per thing): no. $\text{CPI}_i$; MIPS ratio and MIPS-rate ratio; processor time and CPU execution time.
- 21 (delete test, nothing missing): no. Line 217; the four thin spots.
- 22 (one home, each view once): no. Two repeats.

All other items: yes.

## Quick Revision: recap line

**`## Quick Revision: CPI, Performance Equation II and the MIPS Rate`: pass.** Recall: all six rows are facts the section taught (lines 61, 70, 132, 280, 221, 203), nothing new. Correctness: all six formulas and rules are right; "Safe without checking counts only when $\text{IC}$ is the same" agrees with the assignment's condition. Links: `#l1-perf-eq-2`, `#l1-cpi-example-1`, `#l1-weighted-cpi`, `#l1-cpi-example-2-revisit` and `#l1-mips-rate` all exist and land on the subsection that teaches the row. Note for the writer, not a failure: the term card for CPU execution time adds "excluding I/O waits and other programs", which is right (L1-20) but belongs to a part not yet written.

## Verdict

**Not a pass.** Score after limits and caps: **8.7**. Lowest criterion: **8** (E, language, and F, prose economy). No cap applies. Nothing found is a wrong number or a wrong fact, so the repairs below are all local.

### Top 5 fixes to reach 10

1. **Rebuild the middle of the MIPS subsection (lines 203 to 217) so each thing is told once, in order.** Quote the bullet and its condition. Write the derivation as the four-hop chain. Directly under it give both consequences: with equal counts a shorter time gives a larger rate; with unequal counts the rate cannot see the count. Then the Example-1 computation with **Given.**, **Find.**, **Method.**, **Check.** (step 5, the ratio $1.2$, is the check) and **Answer.** Delete "Notice that $\text{IC}$ cancels out completely". This removes repeat 2, the failed delete-test sentence, the prose algebra and the unlabelled block (A, B, F).
2. **Repair the weighted CPI subsection.** Move the bridge sentence above the card and write it as a reason. Rename step 2 "Compute the average CPI". Add the failed case of the fraction test ("if they add to less than 1, a class is missing from the table; do not go on"). Tell the plain-average mistake once, in the pitfall, and add there that on Sequence 1 the plain average gives $2.0$ only because classes A and C run equally often (A, C, E, F).
3. **One name for each thing.** Call $\text{CPI}_i$ "class CPI" everywhere (not "cycle count" or "cycle cost"). Write "MIPS-rate ratio" everywhere, and say once that a number followed by MIPS is that rate ("$50\text{ MIPS}$ means a MIPS rate of 50"). Use "CPU execution time" in the idea box (E, G).
4. **Finish the two short examples.** L1-33: add step 8, "Higher MIPS rate: $4000 > 3636.36$, so Computer A", and change "its drop from $10$ billion to $8$ billion" to "it runs $8$ billion instructions where Computer A runs $10$ billion". Revisit: add a check ($5 \times 2.0 = 10$, $6 \times 1.5 = 9$), write "is $6/5 = 1.2$ times Sequence 1's" in place of "grows by", and back "no single factor" for the clock cycle with one line (B at $15\text{ ns}$: $1.2 \times 15 = 18 < 20$, the longer cycle wins) (B, C, E).
5. **Close the small hops and the small source gaps.** $2000\text{ ns} = 2000 / 1000\ \mu\text{s} = 2\ \mu\text{s}$; $2.0/1.2 = 20/12 = 5/3$; Question 2 step 1 in two hops; say the two test counts in Question 2 are our choice; rename Question 2 so its title does not give away part (b). Say that Slide 31 prints $10$, $2.0$, $9$ and $1.5$ and that Slide 32 writes "Execution time". In the second figure note write "Class B stays at $2$ cycles, so the net saving is $3 - 2 = 1$ cycle", and drop or fix "The analogy breaks here" (B, D, G).
