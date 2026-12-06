# Judge report: part1, round 3, version A

Scored section: `## CPI, the Second Performance Equation and the MIPS Rate` (`#l1-cpi-performance-equation-mips`, lines 5 to 375 of `A/part1.md`, slides L1-28 to L1-34).
Recap only: `## Quick Revision: CPI, Performance Equation II and the MIPS Rate`.

Read: the model explanation (README and four screenshots), `RUBRIC.md` v3, `EXPLANATION_SPEC.md` v3, `ASSIGNMENT.md`, `sources/SLIDES.md`, the slide images L1-28 to L1-34 (and the text of L1-20 to L1-27 for context). Both drawings were rendered to `render/l1-perf-eq-breakdown.svg.png` and `render/l1-cpi-seq-compare.svg.png` and read against their notes, so criterion G is scored on the drawings themselves.

## Verdict in one line

**Not a pass. Section score 8.6 after limits, no cap applied. Lowest criterion: 8 (C, E and F).** Every number is right, every slide point is present and explained, and the redo test succeeds. What blocks the pass is the 9.0 line: one conceptual question that mostly reruns the text's own argument, two repeats in the MIPS subsection, one missing reason at the turning point of the section, and a handful of wording stops.

## Scores

| Criterion | Score | Reason in one line |
| :- | :-: | :- |
| A. Idea before formalism | 9 | Every concept runs problem, plain idea, small case, mechanism, formula box tied to the case; one order slip in the MIPS subsection. |
| B. Worked numbers complete | 9 | Three full Recipe N blocks and a full lettered solution, one operation per `=`; one five-step run has no labels and no collected line. |
| C. Reasons and questions | 8 | Steps carry reasons and Question 1 takes a new path; Question 2 asks for an argument the text and the worked example already make. |
| D. Source points explained | 9 | All 27 source points found, each with a reason or an instance; two small mapping gaps. |
| E. Language | 8 | Mostly short plain sentences with terms defined at first use; six wording stops in the cold read. |
| F. Prose economy | 8 | Sample of ten nearly clean; the repeat scan finds two repeats (limit: F at most 8) and three thin spots. |
| G. Figures | 9 | Both figures placed right, three-part notes that match the drawings, widget lines inside their blocks; one note sentence points at the wrong row. |

- Average before limits: (9 + 9 + 8 + 9 + 8 + 8 + 9) / 7 = 60 / 7 = 8.57, so **8.6**.
- Limits: "one or two repeats, F at most 8" applies; F is already 8. No other limit fires (no replay with the same numbers, every branch of the steps card is fired, no figure after its readers, no term used before its definition in three places).
- Caps: none. No wrong number, no missing source point, B well above 4, redo test passed, no criterion at 6 or below.
- **After limits and caps: 8.6. Not a pass** (below 9.0; no criterion below 8).

### Evidence and smallest change, per criterion

**A (9).** Evidence of the right order: "Imagine a program that executes $1000$ instructions, where each instruction takes $2$ clock cycles on average and each clock cycle lasts $1$ nanosecond" comes before the key idea box, the five definitions, the derivation and the formula box, and the box ends "In our small example, $\text{IC} = 1000$, $\text{CPI} = 2$ and $T_c = 1\text{ ns}$". The steps card follows its small case (3 adds and 1 multiply) and its alternatives are two sub-bullets of step 2. The slip: the MIPS key idea box gives the correction ("reliably identifies the faster computer only when both computers execute the same number of instructions") before the slide's claim it corrects has been shown; the spec puts a slide correction "directly after the block that first shows the thing". Smallest change: keep only the first sentence in the MIPS key idea box and let the condition live once, after the quoted slide bullet.

**B (9).** Evidence: "**Computer B execution time:** $(8.8 \times 10^9\text{ cycles}) / (4 \times 10^9\text{ cycles/s}) = 8.8 / 4 = \mathbf{2.2\text{ s}}$", one operation per `=`, units carried, source in Given. Gaps: (1) the run of CPI Example-1 through the MIPS formula (five numbered steps, lines 214 to 218) has no Find, no Method line of its own, no collected line and no sentence that says what it showed; (2) Question 1 (b) step 4 says "solve Performance Equation II for $f_Y$" but never writes $f = (\text{IC} \times \text{CPI}) / T_{\text{CPU}}$, and step 3 uses $3.6\text{ s}$ without "from part (a), step 4"; (3) the Check of the MIPS Rate Example has five lines with no phase names, and its first three lines are the step's own formula with $T_c = 1/f$ put in, which catches only a slip in division. Smallest change: add a lead-in and a closing line to the five-step run, and write the rearranged formula once in (b) step 4.

**C (8).** Evidence of reasons: "Because $\text{IC} > 0$, we have $20 \times \text{IC}\text{ ns} < 24 \times \text{IC}\text{ ns}$, so Computer A finishes first." Evidence of the problem: Question 2's case (one clock rate, Code Q with lower CPI and more instructions, higher MIPS rate, longer time) has the same shape as the MIPS Rate Example (one clock rate of $4\text{ GHz}$, Computer A with lower CPI and more instructions, higher MIPS rate, longer time), and the text has already said "Whenever two computers execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option." Only link 1 of the solution is new ("Because $f$ is fixed, raising the MIPS rate means only one thing: lowering the average CPI"). Also one reason is missing in the text itself: why two computers run "the same program" with 10 billion and 8 billion instructions, after CPI Example-1 argued that the same program means the same count. Smallest change: re-aim Question 2 at an argument the text has not made (see fix 1).

**D (9).** Evidence: "On [Slide 30], the executed count of class $i$ is written **Instruction Count**$_i$ (shortened to $\text{IC}_i$ here). Its fraction of all executed instructions is $\text{IC}_i / \text{IC}$, which these notes call $F_i$." Notation mapped once, slide token kept. Gaps: the slide's "MIPS rating" is quoted but never said to be the same thing as "MIPS rate"; the slide 31 table is turned (classes become rows) without a word. Smallest change: one clause for each.

**E (8).** Evidence of a stop: "Dividing every product in the total-cycles sum by total $\text{IC}$ turns $\text{Clock Cycles} / \text{IC}$ into a sum of class cycle counts weighted by class fractions." Three noun stacks in one sentence. The other stops are listed under "Cold read" below. Smallest change: rewrite that sentence in two short ones and fix the five listed wordings.

**F (8).** Evidence of a repeat: the display at line 209 ends "$= \frac{f}{\text{CPI} \times 10^6}$" and the formula box at line 224 prints "$\text{MIPS rate} = \frac{\text{IC}}{T_{\text{CPU}} \times 10^6} = \frac{f}{\text{CPI} \times 10^6}$" again. Smallest change: cut the two repeats named in the repeat scan and use the space for the three thin spots.

**G (9).** Evidence: "Check the red Class C block in Panel (b). Sequence 1 spends $6$ cycles there while Sequence 2 spends $3$, saving $3$ cycles." This matches the drawing (red blocks 6 and 3). The weak sentence: "In the bottom row, start at $1000$ instructions in the blue box and multiply by the amber box to check the blue brace's quantity." The brace is in the top row and the number $2000$ cycles is printed nowhere in the drawing. Smallest change: "multiply by the amber box: $1000 \times 2 = 2000$ cycles, the quantity the brace names in the top row".

## Source points (L1-28 to L1-34)

| # | Slide | Source point | Verdict | Where |
| :- | :- | :- | :- | :- |
| 1 | L1-28 | Title "Performance Equation - II" | explained | bold term, line 39 |
| 2 | L1-28 | CPU execution time = Instruction count × average CPI × Clock cycle time | explained | small case, derivation, formula box |
| 3 | L1-28 | "Derive the above equation from Performance Equation I" | explained | lines 27 to 45, three displayed steps |
| 4 | L1-28 | seconds/program = cycles/program × seconds/cycle | explained | line 30, with what the equation multiplies |
| 5 | L1-29 | Computer A: 10 ns, CPI 2.0 | explained | Given, step 1 |
| 6 | L1-29 | Computer B: 20 ns, CPI 1.2 | explained | Given, step 2 |
| 7 | L1-29 | "Same Instruction Set" | explained | "so both execute the same instruction count" |
| 8 | L1-29 | "Which machine is faster ..., and by how much?" | explained | steps 3 and 4, Answer 1.2 |
| 9 | L1-30 | "If different instruction classes take different numbers of cycles" | explained | lines 111 to 113 |
| 10 | L1-30 | Clock Cycles = Σ (CPI_i × Instruction Count_i) | explained | steps card, formula box, notation mapped |
| 11 | L1-30 | "Weighted average CPI" | explained | small case, key idea, wrong unweighted average shown |
| 12 | L1-30 | CPI = Clock Cycles / Instruction Count = Σ (CPI_i × Instruction Count_i / Instruction Count) | explained | line 128 and formula box |
| 13 | L1-31 | Compiler designer, two code sequences, classes A, B, C, a particular computer | explained | lines 142 to 144 |
| 14 | L1-31 | Table: CPI 1, 2, 3; sequence 1: 2, 1, 2; sequence 2: 4, 1, 1 | explained | Given table (turned, see D) |
| 15 | L1-31 | Sequence 1: IC = 5, 2×1 + 1×2 + 2×3 = 10, Avg. CPI = 10/5 = 2.0 | explained | steps 1 to 3 |
| 16 | L1-31 | Sequence 2: IC = 6, 4×1 + 1×2 + 1×3 = 9, Avg. CPI = 9/6 = 1.5 | explained | steps 4 to 6 |
| 17 | L1-32 | "MIPS: Million of instructions per second" | explained | line 198, slide wording in bold |
| 18 | L1-32 | "Specifies instruction execution rate" | explained | "meaning how fast instructions finish" |
| 19 | L1-32 | MIPS = Instruction count / (Execution time × 10^6) | explained | small case with the reason for 10^6, then derivation |
| 20 | L1-32 | "Faster computer have higher MIPS rating." | explained, with the condition and the other source named | line 206 (see claim 12 for its wording) |
| 21 | L1-33 | "Which computer is faster for a given program?" | explained | steps 1 to 5 |
| 22 | L1-33 | Table: 10 billion and 8 billion; 4 GHz and 4 GHz; CPI 1.0 and 1.1 | explained | Given table |
| 23 | L1-34 | "particular computer" in bold | explained | "to stress that $T_c$ stays the same" |
| 24 | L1-34 | Table again | explained | by reference to the collected table |
| 25 | L1-34 | "Which code sequence executes the most instructions?" | explained | Sequence 2 |
| 26 | L1-34 | "Which will be faster?" | explained | ratio 10/9, about 1.11 |
| 27 | L1-34 | "What is the CPI for each sequence?" | explained | 2.0 and 1.5 |

Missing: none. Restated only: none.

**Conflict of sources (ASSIGNMENT).** Handled as required. The passage quotes the slide ("The slide writes: **Faster computer have higher MIPS rating.**"), states the condition, and names the other source ("[Slide 33] is the deck's own counterexample when counts differ"). The pitfall box names the exam mistake (picking Computer A on L1-33).

## Recomputation

Every number in the section was recomputed by script (62 values: the small cases, both examples, the five-step MIPS run, the Revisit ratios, both solutions and all their checks, and the three widget lines), and CPI Example-1, CPI Example-2 and the MIPS Rate Example were also redone by hand line by line.

**Numbers that failed: none.** Checked against the slide images: 10 ns, 2.0, 20 ns, 1.2 (L1-29); the table and the totals 5, 10, 2.0, 6, 9, 1.5 (L1-31); 10 billion, 8 billion, 4 GHz, 1.0, 1.1 (L1-33). The widget lines also hold: the times of Slide 29 cross at $20 / 1.2 \approx 16.67\text{ ns}$, between 20 and 15; one more Class A instruction gives $5 + 2 + 3 = 10$ cycles, a tie; the times of Slide 33 flip at about $9.09$ billion instructions while both MIPS rates stay put.

**Checks, by the fail test.**

| Check | A mistake that would make it fail | Counts? |
| :- | :- | :- |
| CPI Example-1 (ratios of cycle time and CPI) | a slip in $2.0 \times 10$ or an inverted ratio in step 4 | yes |
| CPI Example-2 (fractions route) | a wrong cycle total in step 2 or 5 | yes; it reuses $\text{IC} = 5$ and $6$, so a wrong count would pass |
| MIPS Rate Example, times via $T_c$ | a slip in $10/4$ or $8.8/4$ only | weak: the step's formula with $1/f$ written as $T_c$ |
| MIPS Rate Example, rates via $f / (\text{CPI} \times 10^6)$ | a wrong execution time in step 2 or 4 | yes |
| Question 1 (a), counts route, then $T_c$ | a wrong product in step 2 | yes |
| Question 1 (b), CPI drop and factor $1.4$ | a wrong $\text{CPI}_Y$ or a wrong division in step 4 | yes |
| Revisit ($10/9$) | none written | no check (one ratio, small) |

## Claim check

| # | Sentence (strong word) | Verdict |
| :- | :- | :- |
| 1 | "Different instructions also take different numbers of cycles to finish." | Needs a hedge. Slide 30 says "If different instruction classes take different numbers of cycles". Write "can take". Background sentence, outside the slide range's own claims: wording repair, no cap. |
| 2 | "Improving one factor can still slow a program down if another factor grows by a larger proportion." | Holds; hedged, and backed later by the Revisit paragraph. |
| 3 | "name the five quantities this section uses" | Holds: five bullets. |
| 4 | "shortening the clock cycle often changes the hardware design, which can change how many cycles instructions need" | Holds; the hedge of Slide 25 ("often") is kept. |
| 5 | "If both execution times are equal, relative performance is $1.0$ and neither computer is faster." | Holds. |
| 6 | "so both execute the same instruction count $\text{IC}$" | Holds under its stated condition (same compiled program, same instruction set). |
| 7 | "which is wrong because adds run three times as often as multiplies" | Holds: 3 adds, 1 multiply. |
| 8 | "every instruction in class $i$ takes $\text{CPI}_i$ clock cycles" | Holds as the definition of a class. |
| 9 | "Two mistakes when comparing code sequences" | Holds: two bullets, both mistakes. "reversing the winner" holds: $12 > 10$. |
| 10 | "so the two never mix" | Holds in substance. Line 218 writes "MIPS ratio" and the unit "MIPS"; harmless. |
| 11 | Key idea: "a higher MIPS rate reliably identifies the faster computer only when both computers execute the same number of instructions" | Holds as written: "From the MIPS rates alone" and "reliably" carry the condition. |
| 12 | "That claim holds only when both computers execute the same instruction count" | **Two readings.** True as "is guaranteed only when". False as "is true only when": the section's own Slide 34 case has different counts (5 and 6) and, as Question 2 says, "the sequence with the lower CPI, and therefore the higher MIPS rate, really was the faster one". It follows the wording of the ASSIGNMENT's conflict note and line 220 hedges correctly ("can point to the slower option"), so it is a wording stop under E, listed for repair, no cap. Repair: "That claim is safe only when ...; with different counts it may hold or fail." |
| 13 | "a shorter $T_{\text{CPU}}$ always makes $\text{IC} / (T_{\text{CPU}} \times 10^6)$ larger" | Holds: same numerator, smaller denominator. |
| 14 | "$\text{IC}$ cancels out completely ... Whenever two computers execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option." | Holds; backed by the displayed chain and by the MIPS Rate Example. |
| 15 | Answer: "Computer B is faster by a factor of about 1.14 ... Yet Computer A has the higher MIPS rate" | Holds against the collected table. |
| 16 | "Computer B wins because it finishes the same program in $8$ billion instructions instead of $10$ billion." | Half the reason. B also has the higher CPI; it wins because the count falls by $1.25$ and the CPI rises by only $1.1$. The full reason comes 21 lines later. Thin spot, no cap. |
| 17 | "It asks three questions" | Holds: three bullets on Slide 34. |
| 18 | "no single factor in Performance Equation II decides speed alone" | Holds; backed by the two cases with their four ratios. |
| 19 | "raising the MIPS rate means only one thing: lowering the average CPI" | Holds, with its condition "Because $f$ is fixed". |
| 20 | "On one fixed computer, whenever instruction count grows by a larger factor than CPI falls, the sequence with the higher MIPS rate finishes slower." | Holds: then $\text{IC} \times \text{CPI}$ grows. |
| 21 | Figure note 1 (colours, arcs, brace, bottom row) | Matches the drawing, except "the blue brace's quantity" (see G). |
| 22 | Figure note 2 (6 past 5; 9 in green against 10; red 6 and 3; blue 2 to 4; net 1) | Matches the drawing in every value. |

Contradictions that trigger the wrong-fact cap: none. Slide hedges dropped inside L1-28 to L1-34: none (only Slide 30's "If", see claim 1).

Facts that are not on the slides, checked for correctness: $1\text{ ns} = 10^{-9}\text{ s}$, $1\text{ ps} = 10^{-12}\text{ s}$, MHz and GHz, $f = 1/T_c$ (right); "instruction set (the list of machine instructions a processor understands)" (right); "relative performance (also called speedup)" with performance $= 1 / T_{\text{CPU}}$ (right, and matches Slide 21); $\text{MIPS rate} = f / (\text{CPI} \times 10^6)$ (right, derived on the page); the walk analogy (maps correctly: steps × heartbeats per step × seconds per heartbeat); "MIPS instruction set architecture" as a second meaning of the word (right).

## Repeat scan

| Idea | Home | Views and references | Repeats |
| :- | :- | :- | :- |
| Time = instructions × cycles each × cycle length | derivation, lines 27 to 45 | plain: key idea; shown: small case; formal: units form, then symbols in the box; picture: figure; analogy: the walk | none |
| Relative performance | line 68 | used in Example-1, MIPS example, Question 1 | none |
| CPI Example-1, A is 1.2 times faster | example, steps 1 to 4 | collected table, Answer; one reference at line 218 | none |
| Weight by frequency, never a plain average | small case, line 113 | plain: key idea; formal: card and box; mistake: pitfall bullet 1 on Example-2 numbers | none |
| CPI Example-2 results (5, 10, 2.0; 6, 9, 1.5) | steps 1 to 6 | collected table, Answer, figure; Revisit refers to them because Slide 34 asks again | none (the Revisit sentence is forced by the slide and stays one sentence) |
| MIPS rate definition and its second form | derivation, line 209 | shown: small case and the Example-1 run | **Repeat 1.** The formula box prints the same two forms the derivation just displayed. Keep the chain; let the box hold the two forms only if the display above stops at the substitution, or drop the display from the box and keep its example line. |
| A higher MIPS rate is safe only for equal counts | lines 206 to 220, with the reasons | shown: MIPS Rate Example; mistake: pitfall; practice: Question 2 | **Repeat 2.** Key idea, second sentence ("a higher MIPS rate reliably identifies the faster computer only when both computers execute the same number of instructions") and line 206 ("That claim holds only when both computers execute the same instruction count") are one sentence in two wordings, three lines apart. Keep line 206, where the slide's bullet stands. |
| The product decides, not one factor | Revisit paragraph, line 289 | plain: first key idea box; shown: the Answers of the three examples | candidate only: Question 2's "Common wrong answer" reruns the ratios $1.2$ and $1.33$ of line 289. It explains why the wrong answer tempts, so it is not counted. |

Two repeats, so F is at most 8.

## Branch table and paths

| Id | Branch | Worked example or small case | Question |
| :- | :- | :- | :- |
| W1 | Weighted CPI card, counts given | small case (3 adds, 1 multiply); CPI Example-2 | Question 1, inside its Check |
| W2 | Weighted CPI card, fractions given, with the sum-to-1 test | small case; Check of Example-2 | Question 1 (a) and (b), step 1 runs the test |
| C1 | Compare two computers, same count: IC cancels | CPI Example-1 | |
| C2 | Compare with one clock rate, counts and CPIs differ | MIPS Rate Example | Question 2 |
| C3 | Compare on one computer: $T_c$ cancels, cycles decide | Revisit | |
| C4 | Solve the equation backwards for a clock rate | | Question 1 (b) |
| M1 | MIPS rate from $\text{IC} / (T_{\text{CPU}} \times 10^6)$ | small case; MIPS Rate Example | Question 2 |
| M2 | MIPS rate from $f / (\text{CPI} \times 10^6)$ | Example-1 run; Check of MIPS Rate Example | |
| M3 | Same counts: MIPS rate agrees with speed | Example-1 run | |
| M4 | Different counts: MIPS rate disagrees with speed | MIPS Rate Example | Question 2 |

Branches that nothing fires: none.

| Block | Path, or the argument asked for | New against the rows above |
| :- | :- | :- |
| CPI Example-1 | C1 | first row |
| CPI Example-2 | W1 | W1 |
| Example-1 run in the MIPS subsection | M2, M3 | both |
| MIPS Rate Example | C2, M1, M4 | all three |
| Revisit | C3 | C3 |
| Question 1 | W2, time, W2, C4 | W2 as the main route, and C4 |
| Question 2 (conceptual) | "A fixed computer does not make the MIPS rate safe." Its case runs C2, M1, M4. | **Little.** Same shape as the MIPS Rate Example with code sequences in place of computers. New: with $f$ fixed the MIPS rate depends on CPI alone. |

No solution replays a worked example with the same numbers, so the replay limit (C and F at most 7) does not fire. Question 2 fails the weaker test of the anchor at 10 ("Conceptual questions ask for an argument the text has not made") and is the reason C is 8.

## Cold read: where I stopped

1. Line 68, one paragraph of eight sentences: instruction set, the trade, the 5 s and 10 s case, the definition of relative performance, its formula and the equal case. I had to reread to find where the definition starts.
2. Line 128: "Dividing every product in the total-cycles sum by total $\text{IC}$ turns ..." (noun stacks; quoted under E).
3. Figure note 1: "to check the blue brace's quantity". The brace is in the other row and no $2000$ cycles is drawn.
4. Line 206: "holds only when" (two readings, claim 12).
5. Line 231 and the Given at line 234: "two computers run the same program ... yet execute different numbers of instructions". CPI Example-1 taught that the same program gives the same count. No sentence says what differs here (the instruction set or the compiler).
6. Line 319: "the fractions branch of the weighted CPI formula". The steps card has branches; the formula has two forms.
7. Small ones, no stop on meaning: "our small case" (lines 33 and 45) against "our small example" (formula boxes and the label in the drawing); $F_i$ for a fraction next to $f$ for the clock rate in Question 1; "the deck's own counterexample" (uncommon word for a second-language reader); Load, Store and Branch used as class names with no gloss.

Terms used before their definition: none that stop the reader (so no E limit). "Weighted average CPI" is bold only in the last line of its formula box, after the heading and the card title use it; the small case has made its meaning clear by then.

Names with two meanings: "Computer A" and "Computer B" mean two different pairs. The second meaning is flagged where it starts ("The slides reuse the names Computer A and Computer B, so these are not the pair from CPI Example-1"), as the spec asks. Class A and Computer A are always written with their noun.

## Redo test

- **Original inputs.** With the MIPS Rate Example covered, I solved Slide 33 from the text above it (the formula box of Performance Equation II with $f$, the MIPS definition, the relative performance rule of line 68): $2.5\text{ s}$, $2.2\text{ s}$, factor $1.14$, $4000$ and $3636.36$ MIPS. **Passed.**
- **Changed inputs, another rule fires.** (1) Both counts set to 10 billion: B takes $11 / 4 = 2.75\text{ s}$, A is faster and has the higher rate; line 212 tells me this is the safe case. (2) Cycle times given in place of the clock rate: line 214 shows the conversion. (3) Inputs chosen so the times are equal: line 68 says what to answer ("neither computer is faster"). **Passed.**
- **Where the notes did not tell me what to do.** The steps card says "confirm that all fractions sum to $1$" and does not say what to do when they do not (a class left out of the table). Slide 30 is silent too; one clause would close it.

## Delete test on a sample of ten

| # | Sentence | The reader loses |
| :- | :- | :- |
| 1 | "That count is awkward for a programmer or compiler writer, because software is written in instructions, not raw clock cycles." | the problem: stays |
| 2 | "Check the units across the right-hand side." | their place: stays |
| 3 | "The analogy breaks at one point." | nothing; the next sentence says where. Fails. |
| 4 | "If both execution times are equal, relative performance is $1.0$ and neither computer is faster." | a fact for the tie case: stays |
| 5 | "Having a lower CPI did not make Computer B faster because its clock cycle was twice as long." | the reason behind the Answer: stays |
| 6 | "A compiler can translate the same source program into different sequences of machine instructions on one computer." | the set-up of Slide 31: stays |
| 7 | "These notes write "MIPS rate" for the speed metric so the two never mix." | a naming rule: stays |
| 8 | "Notice that $\text{IC}$ cancels out completely in the second form, $f / (\text{CPI} \times 10^6)$." | the reason: stays |
| 9 | "A larger speed rating looks better at first glance." | why the mistake tempts: stays (weak) |
| 10 | "Placed side by side, [Slide 33] and [Slide 34] show why no single factor in Performance Equation II decides speed alone." | the conclusion of two examples: stays |

Nine of ten stay.

## What could be cut, what is thin, what is out of order

**Useless prose or repeats that could go with no loss of explanation.**

- Key idea box of the MIPS subsection, second sentence: "From the MIPS rates alone, a higher MIPS rate reliably identifies the faster computer only when both computers execute the same number of instructions." (Repeat 2; line 206 says it where the slide's bullet is.)
- The display inside the MIPS formula box, or the last hop of the chain at line 209 (Repeat 1).
- "The analogy breaks at one point." Join it to the next sentence: "The analogy breaks here: in a processor ...".
- Chapter opener: "This chapter introduces the main hardware performance trends and the basic parts of a computer. It then develops the equations ..." Two sentences about the document.
- The blank cell and the second column of the "Collected results" table of CPI Example-1; one line "$T_{\text{CPU},A} = 20 \times \text{IC}\text{ ns}$, $T_{\text{CPU},B} = 24 \times \text{IC}\text{ ns}$, ratio $1.2$" does the same job.

**Passages that are thin or skip a step.**

- Lines 231 to 234: no reason why the same program runs 10 billion instructions on one computer and 8 billion on the other. One sentence: the two computers have different instruction sets or compilers, so "Same Instruction Set" of Slide 29 no longer holds.
- Answer of the MIPS Rate Example: "Computer B wins because it finishes the same program in $8$ billion instructions instead of $10$ billion." It leaves out that B's CPI is higher and by how little ($1.1$ against $1.25$).
- Lines 212 to 218: the five-step run ends on "matching the relative performance of CPI Example-1" and never says in words that the faster computer has the higher rate here.
- Question 1 (b), step 4: the rearranged formula is not written; step 3 does not name the source of $3.6\text{ s}$.
- Steps card: no word on fractions that do not sum to 1.
- Revisit: $10 \times T_c$ and $9 \times T_c$ appear with no line that says they come from Performance Equation I (cycles times cycle time).

**Confusing order, and terms before their definition.**

- The correction of Slide 32's bullet (key idea box, line 203) comes before the bullet itself is quoted (line 206).
- Pitfall box at line 191: "reversing the winner". At that point the section has compared cycles only; that fewer cycles means the faster sequence on one computer is said in the Revisit, 90 lines later. "the lower cycle total" avoids the jump.
- CPI Example-2 writes its products as count times CPI ($2 \times 1$, as the slide does) while its Method and the formula say $\text{CPI}_i \times \text{IC}_i$. One clause would map the order.
- No term stops the reader for lack of a definition.

## Short checklist: the "no" answers

- 6 (every worked block has all seven parts): no, for the five-step Example-1 run in the MIPS subsection.
- 13 (every conceptual question asks for an argument the text has not made): no, Question 2.
- 20 (one idea per sentence, no noun stack): no, line 128; line 68 as a paragraph.
- 21 (no needed sentence missing): no, the three thin spots above.
- 22 (each view at most once): no, Repeats 1 and 2.
- 24 (every strong sentence holds as written): no for wording, claims 1 and 12 (neither triggers a cap).
- All others: yes, including 27 (every number recomputed and correct).

## Quick Revision: recap line

`## Quick Revision: CPI, Performance Equation II and the MIPS Rate`: **pass.**

- Recall: all six rows are facts the section taught (Performance Equation II, relative performance, weighted average CPI, $T_c$ cancelling for two sequences on one computer, the MIPS rate, when it can be trusted). Nothing new.
- Correctness: all six formulas and rules are right, and the weighted CPI row agrees with Slide 30.
- Links: `#l1-perf-eq-2`, `#l1-cpi-example-1`, `#l1-weighted-cpi`, `#l1-cpi-example-2-revisit` and `#l1-mips-rate` (twice) all exist and land on the subsection that teaches the row.
- Term cards (read with the section): every "Defined at" anchor holds the definition and every card text is right. The card for CPU execution time adds "excluding I/O waits and other programs", which is Slide 20's wording from a part not yet written; correct, no finding.

## Verdict

**Not a pass.** Score after limits and caps: **8.6** (no cap). Lowest criterion: **8**, shared by C, E and F. The 9.0 line blocks it; no cap and no criterion below 8 does.

| Section | Score after caps or recap verdict | Lowest criterion | Caps | Result |
| :- | :-: | :-: | :- | :- |
| CPI, the Second Performance Equation and the MIPS Rate | 8.6 | 8 (C, E, F) | none | not a pass |
| Quick Revision: CPI, Performance Equation II and the MIPS Rate | recap line | | | pass |

## Top 5 fixes to reach 10

1. **Give Question 2 an argument the text has not made (C).** Its case is the MIPS Rate Example with code sequences in place of computers. Ask for the exact rule in place of one more counterexample, for instance: "Computer P has a MIPS rate $1.25$ times that of Computer Q. By what factor may P's instruction count exceed Q's before P becomes the slower one? Then say when a higher MIPS rate is safe although the counts differ." The solution derives $T_P / T_Q = (\text{IC}_P / \text{IC}_Q) / (\text{MIPS}_P / \text{MIPS}_Q)$, finds the tie at $1.25$, and uses fresh numbers on each side of it. That fires the one case nothing fires now (different counts, and the MIPS rate still right).
2. **One home for the equal-count condition, and one display of the formula (F, A, E).** In the MIPS subsection: keep only the first sentence of the key idea box; state the condition once, after the quoted slide bullet, as "That claim is safe only when both computers execute the same instruction count. With different counts it may hold or fail; [Slide 33] is the deck's own case where it fails." Print the two forms of the MIPS rate once (the chain or the box, not both).
3. **Add the missing reason at Slide 33 (C, F).** One sentence before the example: the two computers have different instruction sets or compilers, so the same program becomes 10 billion instructions on one and 8 billion on the other, unlike CPI Example-1. Complete the Answer: B's CPI is higher by $1.1$, its count is lower by $1.25$, so its cycle total is lower.
4. **Finish the three unfinished pieces of working (B).** Give the five-step Example-1 run a lead-in that names what is found and a closing line ("A is faster and has the higher rate: with equal counts the slide's bullet holds"). In Question 1 (b) write $f_Y = (\text{IC} \times \text{CPI}_Y) / T_{\text{CPU},Y}$ before the numbers and name the source of $3.6\text{ s}$. Name the two phases in the Check of the MIPS Rate Example ("Times: ...", "MIPS rates: ...") and add "from Performance Equation I, time = cycles × $T_c$" in the Revisit.
5. **Clear the wording stops (E, G, D).** Rewrite line 128 as two sentences ("Divide each product by the total count. Each class then adds its cycle count times its fraction, $\text{CPI}_i \times F_i$."). Split the paragraph at line 68 after the 5 s and 10 s case. In figure note 1 write "$1000 \times 2 = 2000$ cycles, the quantity the brace names in the top row". Change "fractions branch of the weighted CPI formula" to "of the weighted CPI steps". Use one of "small case" and "small example". Write "Different instructions can take different numbers of cycles". Add "(the slide says rating; it is the same number)" at the quoted bullet, and one clause that the Slide 31 table is turned so that classes are rows and that the slide writes each product as count times CPI.
