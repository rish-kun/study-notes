# Judge report: part1, round 2, version A

Section scored: `## CPI, the Second Performance Equation and the MIPS Rate` (`#l1-cpi-performance-equation-mips`, lines 5 to 369 of `A/part1.md`, all eight `###` subsections, two questions).
Recap checked: `## Quick Revision: CPI, Performance Equation II and the MIPS Rate`.
Pilot range: slides L1-28 to L1-34. Slides outside that range are not written yet and are not a finding.

Read: the model explanation (README and four screenshots), `RUBRIC.md`, `EXPLANATION_SPEC.md`, `ASSIGNMENT.md`, `sources/SLIDES.md`, slide images L1-28 to L1-34, and both drawings (rendered to `render/l1-perf-eq-breakdown.svg.png` and `render/l1-cpi-seq-compare.svg.png`).

## Verdict

**Not a pass.** Section score **8.4** after limits (8.6 before limits). No cap applies. Lowest criterion: **F (prose economy) at 7**. Blocking: the overall score is under 9.0, and F is under 8. C and E sit at 8.

The content is correct. Every number recomputes, no slide point is missing, no wrong fact was found, both figure notes match their drawings, and the redo test passes. What keeps it from 9 is repeats (six found), one exit of the steps card that nothing fires, and names that mean two things or come in threes.

| Criterion | Score | After limits | One-line reason |
| :- | :-: | :-: | :- |
| A. Idea before formalism | 9 | 9 | Problem, small case, idea, mechanism, formal in every subsection; small slips of order |
| B. Worked numbers complete | 9 | 9 | All seven parts present everywhere, every number traceable; a few double hops and unshown values |
| C. Reasons and questions | 9 | 8 | Both questions take new paths; one exit of the steps card is never fired (limit) |
| D. Source points explained | 9 | 9 | All 28 points present and explained; two are answered by a pointer or by implication |
| E. Language | 8 | 8 | Plain and exact; "Computer A/B" has two meanings with no sentence, one example has three names |
| F. Prose economy | 7 | 7 | Six repeats, three of ten sampled sentences fail the delete test (limit also fires) |
| G. Figures | 9 | 9 | Both notes true to the drawings and well placed; one drawing label runs ahead of the text |

Average before limits: (9 + 9 + 9 + 9 + 8 + 7 + 9) / 7 = 60 / 7 = 8.6.
Average after limits: (9 + 9 + 8 + 9 + 8 + 7 + 9) / 7 = 59 / 7 = 8.4.

Limits applied:

- "A branch or exit of a steps card is never fired with numbers": C at most 8. The exit is "if not, check for a missing class or a data error before continuing".
- "The repeat scan finds three or more repeats": F at most 7 (F is 7 on its merits too).

Caps checked, none applies: wrong number, step order or fact (none found); missing source point (none); B at 4 or below (no); redo test failed (no); a criterion at 6 or below (no).

## Top 5 fixes that would bring it to 10

1. **Cut the six repeats** (quotes in the repeat scan below). Keep the first telling each time: drop the opener of the MIPS example subsection and open with the slide's question; drop the opener of the Revisit; in the MIPS formula box write "giving a MIPS rate of 400" without rerunning the division; delete the second "Dividing by $10^6$ converts..." sentence; keep one check in CPI Example-2; make the lead of Question 1 part (b) one rule line.
2. **Fire or remove the unfired exit.** Either give a mix whose fractions sum to 0.9 and show with numbers what the reader does next (find the missing 10% class, then compute), or reword step 2 of the card so it names no exit it never follows.
3. **Fix the names.** At the MIPS Rate Example add one sentence: these are two new computers, not the A and B of CPI Example-1 (the slides reuse the letters). Give the Slide 31 example one name and put it in its heading ("CPI Example-2"), since the text later calls it "CPI Example-2", "the Slide 31 example" and "Worked Example: Comparing Two Code Sequences". Pick "relative performance" or "speedup" and say once that the other is the same number.
4. **Fill the thin spots.** In the Revisit write the ratio, $(10 \times T_c) / (9 \times T_c) = 10 / 9$, and state the CPIs ($2.0$ and $1.5$) in place, because Slide 34 asks for them. In the weighted CPI formula box show $3/4 = 0.75$, $1/4 = 0.25$ and $1 \times 0.75 + 5 \times 0.25 = 0.75 + 1.25 = 2.0$, and add one sentence for the middle hop of the formula (dividing every product by $\text{IC}$). Split $1 / (10 \times 10^{-9}) = 100 \times 10^6$ into two hops. Show the arithmetic of the four class counts in the Question 1 check.
5. **Tidy order and the conflict sentence.** Move "Notice that $\text{IC}$ cancels out completely" to just before the sentence that uses it ("...execute different instruction counts..."). Say in one sentence that the Slide 32 bullet is true only for equal instruction counts and that Slide 33 is the deck's own counterexample. Put $n$, $i$ and $\text{CPI}_i$ after the tiny program, not before it. Cut "Here is the derivation.", "Start with a small concrete case." and "(Addition: hardware marketing often used this metric.)". In the seq-compare drawing, drop "faster" from the Sequence 2 label or state "fewer cycles on one computer means faster" before the figure.

## Criteria, with evidence and the smallest change

### A. Idea before formalism: 9

Evidence (good): the section opens with the problem in everyday words, "That count is awkward for a programmer or compiler writer, because software is written in instructions, not raw ticks." Each subsection opens with a plain sentence, and each formula box comes last and ties its symbols to the small case ("In our small example, $\text{IC} = 1000$, $\text{CPI} = 2$ and $T_c = 1\text{ ns}$").

Evidence (slips):

- Symbols before the small case: "we group instructions into $n$ classes, where every instruction in class $i$ takes $\text{CPI}_i$ clock cycles" stands one paragraph before the tiny program.
- A five-item definition list with symbols and "$f = 1 / T_c$" comes before the first small case.
- The steps card "Computing weighted average CPI and comparing execution times" follows the tiny program, which runs only the counts branch. Its fractions branch and its step 3 ("Same computer (identical $T_c$)") have no case in numbers above the card; the first same-computer comparison is two subsections later.

Smallest change: move the $n$, $i$, $\text{CPI}_i$ sentence below the tiny program, and run the tiny program's fractions ($0.75$, $0.25$) before the card.

### B. Worked numbers are complete: 9

Evidence (good): CPI Example-1, CPI Example-2, the MIPS Rate Example and the Question 1 solution each carry Given, Find, Method, working, a collected result, Check and Answer. Two hops where two operations happen, for example "$(2 \times 1) + (1 \times 2) + (2 \times 3) = 2 + 2 + 6 = \mathbf{10\text{ cycles}}$". Every check could fail (see the recompute section).

Evidence (slips):

- "$f_A = 1 / (10 \times 10^{-9}\text{ s/cycle}) = 100 \times 10^6\text{ cycles/s}$": a reciprocal and a rescaling in one hop.
- "$8 \times 10^9 \times 1.1 \times 0.25 \times 10^{-9}\text{ s} = 8 \times 0.275\text{ s}$": the powers of ten and $1.1 \times 0.25$ in one hop.
- "Part (a) class counts out of $4 \times 10^9$: Arithmetic $1.6 \times 10^9$, Load $1.0 \times 10^9$, Store $0.8 \times 10^9$ and Branch $0.6 \times 10^9$": four values with no arithmetic.
- "$\text{CPI}_1 = 1$ with $\text{IC}_1 = 3$ ($F_1 = 0.75$)": $0.75$ and $0.25$ have no working, and the fraction form of the tiny program is never summed.
- The Revisit gives "faster by a factor of $10 / 9 \approx \mathbf{1.11}$" without writing the ratio in which $T_c$ cancels.

Smallest change: split the two double hops and show the three unshown values.

### C. Reasons at every step, questions that teach something new: 9, limited to 8

Evidence (good): decisions show their candidates, "Because $2.2\text{ s} < 2.5\text{ s}$, Computer B is faster". Question 1 fires the fractions branch and then solves backwards for a clock rate, which no worked example does. Question 2 asks about one fixed computer, uses a fresh case (Code P, Code Q) and names the wrong answer with the reason it tempts.

Evidence (limit): step 2 of the card says "verify that all fractions sum to $1$ ($100\%$); if not, check for a missing class or a data error before continuing". Nothing in the section has fractions that fail this test, so the exit is named and never followed.

Smaller point: the text already asserts the result Question 2 asks for, in a bracket: "Whenever two computers (or two compiler outputs) execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option." The chain of reasons is new, the conclusion is not.

Smallest change: fire the exit with numbers in one question part, or remove the "if not" clause.

### D. Source points are explained, not restated: 9

Evidence (good): "The slide writes: **Faster computer have higher MIPS rating.** To see when that statement holds and when it fails, substitute..." Plain words come first, the slide's wording stands in its own sentence, and the notation is mapped once ("written **Instruction Count**$_i$ (shortened to $\text{IC}_i$ here)", "which these notes call $F_i$").

Evidence (slips):

- Slide 34 asks "What is the CPI for each sequence?" The notes answer with a pointer: "both average CPIs are already recorded there."
- The conflict of `ASSIGNMENT.md` is handled with the right condition (key idea box, the "holds and when it fails" sentence, the pitfall), but no single sentence says that the Slide 32 bullet holds only for equal instruction counts and that Slide 33 is the deck's own counterexample.

Smallest change: state "$2.0$ for Sequence 1 and $1.5$ for Sequence 2" in the Revisit, and add the one conflict sentence after the Slide 32 quote.

### E. Language a first-time reader can follow: 8

Evidence (good): short sentences, units everywhere, terms defined at first use ("**instruction set** (the list of machine instructions a processor understands)"), and the two meanings of MIPS are separated at once.

Evidence (stops):

- "Computer A" and "Computer B" are the machines of Slide 29 ($10\text{ ns}$, $20\text{ ns}$) and then the machines of Slide 33 ($4\text{ GHz}$ both). The MIPS subsection ends on "Computer A ... $\mathbf{50\text{ MIPS}}$" and the next example reports "Computer A ... $\mathbf{4000\text{ MIPS}}$". No sentence says the letters are reused (spec section 7, names rule 4).
- One example, three names: the heading "Worked Example: Comparing Two Code Sequences", then "the Slide 31 example", then "From the collected table in CPI Example-2". The text never gives it the name "CPI Example-2"; only the figure caption does.
- "relative performance" and "speedup" are used for the same ratio ("Relative performance:" in step 4, "Speedup of A over B" in the table three lines later).
- "the slower computer can post the higher MIPS rate": "post" is an idiom; "show" is the common word.
- "which is three times higher": reads as three times as high or as four times; write "three times as high".
- "the higher MIPS rate finishes slower": a rate does not finish; "the sequence with the higher MIPS rate".
- "CPU execution time" is used in the section's second sentence, six lines before its definition.
- Tone is correct but stiffer than the model: turn markers are "Start with a small concrete case." and "Try a small concrete case first." where the model says "Imagine...".

The limit "a term used before its definition in three or more places" does not fire (one clear case).

Smallest change: the reuse sentence and one name for the example.

### F. Prose economy, both ways: 7

Evidence: six repeats (next section), three failures in the sample of ten, and four thin spots. Sentence by sentence the prose is lean; the loss is in ideas told twice in the same form.

Smallest change: fix 1 above.

### G. Figures walk with the text: 9

Both drawings were opened and each note was read against its drawing.

- `l1-perf-eq-breakdown`: the note says green for CPU execution time, blue for instruction count, amber for average CPI, violet for clock cycle time, grey dashed arcs for the cancellations, a blue brace under the blue and amber boxes, and a bottom row $1000$, $2$ cycles, $1\text{ ns}$, $2000\text{ ns}$ ($2\ \mu\text{s}$). All of it is in the drawing, including the arc labels "instructions cancel" and "cycles cancel". Every symbol in the drawing ($\text{IC}$, $\text{CPI}$, $T_c = 1/f$, $T_{\text{CPU}}$) is defined above it.
- `l1-cpi-seq-compare`: the note says blue Class A, amber Class B, red Class C, Panel (a) with $5$ and $6$ instructions, Panel (b) with $10$ and $9$ cycles, the Sequence 2 label in green, red blocks $6$ and $3$, blue blocks $2$ and $4$. All true. "saving $3$ cycles ... leaving a net saving of $1$ cycle" is right: $6 - 3 = 3$, $4 - 2 = 2$, $3 - 2 = 1$.

Placement is right: each figure follows a sentence that says what it is for, and the second sits where the working is complete, before **Check.** The three widget lines sit inside their blocks, are not said again in the prose, and are true: the times of Slide 29 cross at $T_c = 20 / 1.2 \approx 16.67\text{ ns}$ (between 20 and 15), the times of Slide 33 flip at about $9.09$ billion instructions while both MIPS rates stay fixed, and a Class A count of $5$ gives $5 + 2 + 3 = 10$ cycles, a tie.

Slips: the drawing labels Sequence 2 "$9$ cycles (CPI $= 1.5$, faster)", but the text does not conclude "faster" until the Revisit, three blocks later. The first note leaves nothing to find: it reads out the whole bottom row with its result.

Smallest change: remove "faster" from the label, or say before the figure that on one computer fewer cycles means faster.

## Source points (L1-28 to L1-34, from the slide images)

| # | Slide | Point | Verdict |
| :-: | :- | :- | :- |
| 1 | L1-28 | CPU execution time = Instruction count x average CPI x Clock cycle time | explained (small case, derivation, figure, formula box) |
| 2 | L1-28 | "Derive the above equation from Performance Equation I" | explained (the derivation is written out) |
| 3 | L1-28 | seconds/program = cycles/program x seconds/cycle | explained (stated, then extended; unit cancellation shown) |
| 4 | L1-29 | Computer A: $10\text{ ns}$, CPI $2.0$ | explained (Given table, step 1) |
| 5 | L1-29 | Computer B: $20\text{ ns}$, CPI $1.2$ | explained (Given table, step 2) |
| 6 | L1-29 | "Same Instruction Set" | explained ("so both execute the same instruction count") |
| 7 | L1-29 | "Which machine is faster for this program, and by how much?" | explained (A, by $1.2$) |
| 8 | L1-30 | "If different instruction classes take different numbers of cycles" | explained (opening of the subsection, tiny program) |
| 9 | L1-30 | Clock Cycles = sum of CPI$_i$ x Instruction Count$_i$ | explained (steps card, formula box, notation mapped) |
| 10 | L1-30 | "Weighted average CPI" | explained (key idea, bold term in the formula box) |
| 11 | L1-30 | CPI = Clock Cycles / Instruction Count = sum of CPI$_i$ x Instruction Count$_i$ / Instruction Count | explained, with one thin spot (the middle hop has no sentence) |
| 12 | L1-31 | Compiler designer, two code sequences, classes A, B, C, a particular computer | explained |
| 13 | L1-31 | Table: CPI $1, 2, 3$; sequence 1 counts $2, 1, 2$; sequence 2 counts $4, 1, 1$ | explained (Given table matches the image) |
| 14 | L1-31 | Sequence 1: IC $= 5$, cycles $2 \times 1 + 1 \times 2 + 2 \times 3 = 10$, CPI $10/5 = 2.0$ | explained (steps 1 to 3, same order of factors as the slide) |
| 15 | L1-31 | Sequence 2: IC $= 6$, cycles $4 \times 1 + 1 \times 2 + 1 \times 3 = 9$, CPI $9/6 = 1.5$ | explained (steps 4 to 6) |
| 16 | L1-32 | "MIPS: Million of instructions per second" | explained (plain words first, slide wording quoted) |
| 17 | L1-32 | "Specifies instruction execution rate" | explained ("meaning how fast instructions finish") |
| 18 | L1-32 | MIPS = Instruction count / (Execution time x $10^6$) | explained (small case, derivation of $f / (\text{CPI} \times 10^6)$) |
| 19 | L1-32 | "Faster computer have higher MIPS rating." | explained with its condition; the conflict sentence could be more direct (see D) |
| 20 | L1-33 | "Which computer is faster for a given program?" | explained (B, by about $1.14$) |
| 21 | L1-33 | Table: IC $10$ billion and $8$ billion; clock rate $4\text{ GHz}$ both; CPI $1.0$ and $1.1$ | explained (Given table matches the image) |
| 22 | L1-34 | "particular computer" in bold | explained ("to stress that $T_c$ stays the same") |
| 23 | L1-34 | The same table as Slide 31 | explained (by reference to the Given table) |
| 24 | L1-34 | "Which code sequence executes the most instructions?" | explained (Sequence 2) |
| 25 | L1-34 | "Which will be faster?" | explained (Sequence 2, by $10/9$; the ratio is not written out) |
| 26 | L1-34 | "What is the CPI for each sequence?" | present by pointer ("already recorded there"); values appear one paragraph later |

No point is missing. No number on the slides is copied wrongly.

**Conflict of `ASSIGNMENT.md`.** The passage follows both sources with the condition asked for: "a higher MIPS rate reliably identifies the faster computer only when both computers execute the same number of instructions". It quotes the L1-32 bullet and says it can fail. It does not name L1-33 as the counterexample in so many words; the next subsection and the pitfall show it.

## Recomputation

Every number in the section, both questions, the three widget lines and both figure notes was recomputed by script (67 values). **No error.**

One worked example line by line (MIPS Rate Example): $10 \times 10^9 \times 1.0 = 10 \times 10^9$; $10 / 4 = 2.5\text{ s}$; $8 \times 10^9 \times 1.1 = 8.8 \times 10^9$; $8.8 / 4 = 2.2\text{ s}$; $2.5 / 2.2 = 25/22 = 1.136$, about $1.14$; $10{,}000 / 2.5 = 4000$; $8000 / 2.2 = 40{,}000 / 11 = 3636.36$. All as printed.

Each check and a mistake that would make it fail:

| Check | Route | Fails if |
| :- | :- | :- |
| CPI Example-1 | clock ratio $2.0$ divided by CPI ratio $5/3$ | a product in step 1 or 2 is wrong ($1.2 \times 20$ taken as $22$ gives $1.1$, not $1.2$) |
| CPI Example-2, lines 1 to 3 | CPI from class fractions | a cycle total or a count is wrong |
| CPI Example-2, lines 4 and 5 | change from Sequence 1 to Sequence 2 | Sequence 2's count or cycles are wrong; this is a second check of a one-phase example (repeat R5) |
| MIPS Rate Example, times | $\text{IC} \times \text{CPI} \times T_c$ with $T_c = 0.25\text{ ns}$ | a cycle product or a division by $4$ is wrong |
| MIPS Rate Example, rates | $f / (\text{CPI} \times 10^6)$ | an execution time is wrong (it feeds the first route only) |
| Question 1 (a) | cycles from class counts, time through $T_c$ | the weighted sum or the division by $2.5$ is wrong |
| Question 1 (b) | CPI drop $2 \times 0.25$, then speedup factors $1.8 / (9/7)$ | $\text{CPI}_Y$, the target time or the final division is wrong |

## Facts that are not on the slides of the range

| Statement | Verdict |
| :- | :- |
| CPU execution time is "the time the processor spends running a program's instructions" (term card adds "excluding I/O waits and other programs") | correct; agrees with L1-20, CPU time is not elapsed time |
| $\text{ns} = 10^{-9}\text{ s}$, $\text{ps} = 10^{-12}\text{ s}$, MHz $= 10^6$, GHz $= 10^9$ cycles/s, $f = 1/T_c$ | correct |
| Performance $= 1 / T_{\text{CPU}}$; "$S$ times faster" means $T_{\text{CPU},2} / T_{\text{CPU},1} = S$ | correct; agrees with L1-21 |
| "shortening the clock cycle often changes the hardware design, which can change how many cycles instructions need" | correct; L1-25 says "often", and the hedge is kept |
| Same program and same instruction set, "so both execute the same instruction count" | correct |
| $\text{MIPS rate} = f / (\text{CPI} \times 10^6)$ | correct; the algebra is shown |
| "(Addition: hardware marketing often used this metric.)" | true, labelled as an addition, hedged; fails the delete test |
| "later lectures use MIPS for the instruction set architecture" | cannot be checked from the files in this folder; likely true for this course; "instruction set architecture" gets no defining clause |
| Slide 34 bolds "particular computer" "to stress that $T_c$ stays the same" | the bold is on the slide; the purpose is the notes' reading, and a fair one |

No wrong fact.

## Claim check

| Claim (strong word) | Verdict |
| :- | :- |
| "A program's CPU execution time is the product of three factors" (count) | holds: three factors in the formula box |
| "Improving one factor can still slow a program down if another factor grows by a larger proportion." | holds, hedged; shown by both examples in the Revisit |
| "First, name the five quantities this section uses" (count) | holds: five bullets |
| "so both execute the same instruction count" | holds under the stated condition (same compiled program, same instruction set) |
| "every instruction in class $i$ takes $\text{CPI}_i$ clock cycles" (every) | holds as the definition of a class |
| "verify that all fractions sum to $1$" (all) | holds; fired on the yes side only (Question 1) |
| "*Same computer (identical $T_c$):* compare total clock cycles directly, because $T_c$ cancels" | holds; fired in the Revisit |
| "Two mistakes when comparing code sequences" (count) | holds: two bullets, both mistakes |
| "that wrong CPI predicts $6 \times 2.0 = 12\text{ cycles}$, reversing the winner" | holds: $12 > 10$ where the true totals are $9 < 10$ |
| "a higher MIPS rate reliably identifies the faster computer only when both computers execute the same number of instructions" (only) | holds as hedged ("reliably", "from the MIPS rates alone"); Slide 34's pair is a case of unequal counts where the higher rate still wins, so the hedge is needed and is there |
| "Notice that $\text{IC}$ cancels out completely." | holds: shown in the display equation |
| "a shorter $T_{\text{CPU}}$ always makes $\text{IC} / (T_{\text{CPU}} \times 10^6)$ larger" (always) | holds for equal $\text{IC}$, the condition written in the same sentence |
| "Whenever two computers (or two compiler outputs) execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option." (whenever) | holds; "can" keeps it true |
| "the slower computer can post the higher MIPS rate" | holds; shown by the example |
| Answer: "Computer B wins because it finishes the same program in $8$ billion instructions instead of $10$ billion." | holds; the full reason (count down by $1.25$, CPI up by $1.1$) comes in the Revisit |
| "It asks three questions" (count) | holds: three bullets on Slide 34 |
| "no single factor in Performance Equation II decides speed alone" (no) | holds: backed by the four ratios in the same paragraph |
| "Running fewer instructions does not guarantee faster execution" (guarantee) | holds |
| "Because $f$ is fixed, raising the MIPS rate means only one thing: lowering the average CPI." (only) | holds, from $f / (\text{CPI} \times 10^6)$ |
| "so it is slower on the exact same computer" | holds: $3.0\text{ s}$ against $2.0\text{ s}$ |
| "Whenever instruction count grows by a larger factor than CPI falls, the higher MIPS rate finishes slower." (whenever) | holds for one fixed computer, which is the frame of the question; the sentence itself does not repeat the condition (wording stop, no cap) |
| "which is three times higher" | two readings; wording stop under E, no cap |

No claim is contradicted by the slides or by the section's own tables.

## Repeat scan

| Main idea | Home | Views | Repeats |
| :- | :- | :- | :- |
| Performance Equation II | Derivation subsection | plain (key idea), shown (small case), formal (formula box), figure, practice (Question 1) | none |
| No single factor decides alone | key idea, second sentence | shown (Answers of both examples), mistake (pitfall bullet 2), numbers (Revisit, third paragraph) | R2 |
| Relative performance | opening of the Example-1 subsection | shown (step 4), practice (Question 1 (b)) | R6 |
| Weighted average CPI | Weighted CPI subsection | shown (tiny program), plain (key idea), steps card, formal (formula box), mistake (pitfall bullet 1), practice (Question 1) | none |
| Results of CPI Example-2 | steps 1 to 6 | collected table, figure note (tied to places), Answer | R5 |
| MIPS rate definition and formula | MIPS subsection | plain, shown (small case), formal (derivation and box) | R3, R4 |
| MIPS rate ignores instruction count | key idea and the sentences after the derivation | shown (Slide 33 example), mistake (pitfall), practice (Question 2) | R1 |
| $T_c$ cancels on one computer | steps card, step 3 | shown (Revisit) | none |

The repeats, each with what to keep:

- **R1.** "When two computers run different instruction counts for the same program, however, the slower computer can post the higher MIPS rate." (opening of the Slide 33 subsection). It is this earlier sentence with other words: "Whenever two computers (or two compiler outputs) execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option." Keep the earlier one. Open the subsection with the slide's question.
- **R2.** "Running fewer instructions does not guarantee faster execution, even when both code sequences run on the same computer." (opening of the Revisit). Already said twice about the same two sequences: "Sequence 2 executes more instructions than Sequence 1, yet uses fewer total clock cycles." and the pitfall "**Assuming fewer instructions means faster execution.**" Keep the Answer line and the pitfall. Open the Revisit with what is new: the slide now asks which is faster.
- **R3.** "giving $\text{MIPS rate} = (200 \times 10^6) / (0.5 \times 10^6) = 200 / 0.5 = 400\text{ MIPS}$" (formula box). The same small case is worked a second time; it was computed eight blocks earlier ("Dividing $200 \times 10^6$ by $0.5\text{ s}$ gives..."). Keep the tie to the symbols, drop the arithmetic, as the Performance Equation II box does ("giving $T_{\text{CPU}} = 2000\text{ ns}$").
- **R4.** "Dividing by $10^6$ converts instructions per second into millions per second." comes four lines after "Dividing by $10^6$ converts that rate into millions per second". Keep the first.
- **R5.** The second check of CPI Example-2: "Moving from Sequence 1 to Sequence 2 removes $1$ Class C instruction and adds $2$ Class A instructions..." and "That swap removes $3$ cycles and adds $2$ cycles...". A one-phase example has one check, and the figure note directly above tells the same change ("saving $3$ cycles ... a net saving of $1$ cycle"). Keep the fraction check and the figure note.
- **R6.** Question 1 (b): the lead says "Running $1.8$ times faster than Computer X means $T_{\text{CPU},X} / T_{\text{CPU},Y} = 1.8$, so $T_{\text{CPU},Y} = T_{\text{CPU},X} / 1.8$." and step 3 says "Because $T_{\text{CPU},X} / T_{\text{CPU},Y} = 1.8$, we divide by $1.8$". Keep the step. The lead of part (a), "First verify the fractions sum to $1$, then weight each class CPI and divide total cycles by $f_X$", is a plan that the step labels repeat.

Not counted as repeats: the MIPS pitfall (its one bullet retells the Answer of the example, but it is the only mistake view of that idea); the factors $1.2$ and $1.33$ quoted again in the wrong answer of Question 2 (a short reference inside a solution that stands alone); the unweighted average shown once in the tiny program and once in the pitfall (different cases, and the pitfall adds a reversed winner).

## Branch table (path check)

| Id | Branch or exit | Worked example or small case | Question |
| :- | :- | :- | :- |
| B1 | Step 2, counts given | tiny program; CPI Example-2 | |
| B2 | Step 2, fractions given, they sum to $1$ | CPI Example-2, as its check only | Question 1 (a) and (b) |
| B3 | Step 2, fractions do not sum to $1$ | **not fired** | **not fired** |
| B4 | Step 3, same computer: compare cycles | Revisit ($9$ against $10$) | |
| B5 | Step 3, different computers or clocks: compute each time | CPI Example-1; MIPS Rate Example | Question 1 (b) |
| B6 | Higher MIPS rate with equal counts: it is the faster one | five numbered steps on CPI Example-1 | |
| B7 | Higher MIPS rate with unequal counts: it is the slower one | MIPS Rate Example | Question 2 (one fixed computer) |

| Block | Path, or the argument asked for | New against the rows above |
| :- | :- | :- |
| CPI Example-1 | B5 with $\text{IC}$ unknown, ratio | first row |
| CPI Example-2 | B1, B1 | counts branch on slide data |
| MIPS Rate Example | B5, B7 | unequal counts, the rate misleads |
| Revisit | B4 | $T_c$ cancels |
| Question 1 | B2, B5, then solve for $f$ | fractions as the working, and an unknown clock rate |
| Question 2 | Can the higher MIPS rate be slower on one fixed computer? | a chain the text does not write; its conclusion is asserted once in a bracket in the text |

No solution replays a worked trace and no solution reruns a case from the text with the same numbers. One exit (B3) is never fired. Step 3 has a small overlap: two different computers with the same clock (Slide 33) fit both "identical $T_c$" and "Different computers"; either route gives the right answer.

## Cold read: places where I stopped

1. "Counting how many ticks a program needs gives its CPU execution time...": the term comes before its definition, six lines later.
2. "Start with a small concrete case." A sentence about the notes; the case could simply start.
3. "we group instructions into $n$ classes, where every instruction in class $i$ takes $\text{CPI}_i$ clock cycles": three symbols before any numbers.
4. The formula $\text{CPI} = \text{Clock Cycles} / \text{IC} = \sum (\text{CPI}_i \times \text{IC}_i / \text{IC})$: the step from the first form to the second has no sentence.
5. "$F_1 = 0.75$": where from? ($3/4$, not written.)
6. "Notice that $\text{IC}$ cancels out completely." The next sentence is about equal counts and does not use the cancellation; its use comes seven lines later.
7. "(Addition: hardware marketing often used this metric.)": a whole sentence in a bracket, about nothing the slide or an exam needs.
8. "MIPS Rate Example: Computer A versus Computer B": is this the Computer A that had $50\text{ MIPS}$ four lines above? It is not, and nothing says so.
9. "From the collected table in CPI Example-2": the notes have not used that name for their example.
10. "both average CPIs are already recorded there": Slide 34 asks for them, so I had to scroll back.
11. "making **Sequence 2 faster** by a factor of $10 / 9$": the ratio of times is not written.
12. "the slower computer can post the higher MIPS rate": "post".

## Redo test

- **Original inputs** (CPI Example-2, solution covered, card and tiny program only): $2 + 1 + 2 = 5$; $2 + 2 + 6 = 10$; $10 / 5 = 2.0$; $4 + 1 + 1 = 6$; $4 + 2 + 3 = 9$; $9 / 6 = 1.5$. Matches. **Passed.**
- **Changed inputs, another branch** (a Sequence 3 of $10$ instructions given as fractions $0.5$, $0.3$, $0.2$ on the same computer): the fractions sum to $1.0$; $\text{CPI} = 0.5 + 0.6 + 0.6 = 1.7$; cycles $= 10 \times 1.7 = 17$, using "Total clock cycles therefore equal executed instructions times average cycles per instruction"; step 3, same computer: $17$ against $10$, so Sequence 1 is faster by $17 / 10 = 1.7$. **Passed** from the notes alone.
- **Changed inputs, the exit** (fractions $0.5$, $0.3$, $0.1$): the card says "check for a missing class or a data error before continuing". The notes do not say what to do with the missing $0.1$. **Not covered** (this is B3).
- **MIPS Rate Example with Computer B at $3\text{ GHz}$**: $T_B = 8.8 / 3 \approx 2.93\text{ s}$, so A is faster by $2.93 / 2.5 \approx 1.17$; MIPS rate of B $= 8000 / 2.93 \approx 2727$. Here the higher rate is the faster computer, which agrees with the notes' "can point to the slower option". **Passed.**

## Delete test: ten sentences by position

| # | Sentence | What the reader loses | Verdict |
| :-: | :- | :- | :- |
| 1 | "That count is awkward for a programmer or compiler writer, because software is written in instructions, not raw ticks." | the problem | keep |
| 2 | "Here is the derivation." | nothing | fails |
| 3 | "In a processor, shortening the clock cycle often changes the hardware design, which can change how many cycles instructions need." | a fact (where the analogy breaks) | keep |
| 4 | "If both execution times are equal, relative performance is $1.0$ and neither computer is faster." | a fact (the tie) | keep |
| 5 | "Taking a plain unweighted average of $1$ and $5$ would give $(1 + 5)/2 = 6/2 = 3.0$, which is wrong because adds run three times as often as multiplies." | a picture and a reason | keep |
| 6 | "A compiler can translate the same source program into different sequences of machine instructions on one computer." | the setting | keep |
| 7 | "(Addition: hardware marketing often used this metric.)" | nothing a slide or exam needs | fails |
| 8 | "Notice that $\text{IC}$ cancels out completely." | a fact | keep, but move it (see order) |
| 9 | "A higher MIPS rate looks like a faster computer." with the sentence after it | nothing new (R1) | fails |
| 10 | "Placed side by side, Slide 33 and Slide 34 show why no single factor in Performance Equation II decides speed alone." | a checkpoint that joins the two examples | keep |

Seven keep, three fail.

## Lists asked for in the brief

**Useless prose or repeats that could be cut without losing explanation**

- "Here is the derivation."
- "Start with a small concrete case." and "Try a small concrete case first."
- "(Addition: hardware marketing often used this metric.)"
- "A higher MIPS rate looks like a faster computer. When two computers run different instruction counts for the same program, however, the slower computer can post the higher MIPS rate." (R1)
- "Running fewer instructions does not guarantee faster execution, even when both code sequences run on the same computer." (R2)
- "$= (200 \times 10^6) / (0.5 \times 10^6) = 200 / 0.5$" inside the MIPS formula box (R3)
- "Dividing by $10^6$ converts instructions per second into millions per second." (R4)
- The last two lines of **Check.** in CPI Example-2 (R5)
- "Running $1.8$ times faster than Computer X means ... Then solve $f_Y = ...$" and "First verify the fractions sum to $1$, then weight each class CPI and divide total cycles by $f_X$." (R6)

**Passages still too thin or skipping steps**

- "Because both run on that particular computer, $T_c$ cancels in the execution-time ratio, so total clock cycles decide." The ratio $(10 \times T_c) / (9 \times T_c) = 10 / 9$ is not written.
- "both average CPIs are already recorded there." The values are not stated where Slide 34 asks for them.
- "($F_1 = 0.75$) ... ($F_2 = 0.25$), giving $8\text{ cycles}$ and **weighted average CPI** $2.0$." No $3/4$, no $1/4$, and the fraction sum is never run on the tiny program.
- The weighted CPI formula: no sentence for the step from $\text{Clock Cycles} / \text{IC}$ to the sum of $\text{CPI}_i \times \text{IC}_i / \text{IC}$.
- "if not, check for a missing class or a data error before continuing.": an exit that is named and never followed.
- "$f_A = 1 / (10 \times 10^{-9}\text{ s/cycle}) = 100 \times 10^6\text{ cycles/s}$" and "$= 8 \times 0.275\text{ s}$": two operations in one hop.
- "Part (a) class counts out of $4 \times 10^9$: Arithmetic $1.6 \times 10^9$, ...": no arithmetic.
- The five numbered MIPS steps on CPI Example-1 take $2.0$ and $1.2$ from that example without saying "from the Given table of CPI Example-1".

**Confusing order, or terms used before definition**

- "Notice that $\text{IC}$ cancels out completely." stands before the equal-count case and is used only after it.
- "$n$ classes", "class $i$", "$\text{CPI}_i$" before the tiny program.
- Step 3 of the steps card (comparing execution times) arrives before any comparison of two sequences has been seen.
- "CPU execution time" used before its definition; "instruction set architecture" used with no defining clause.
- "CPI Example-2" used as a name the text never gave; "Computer A" and "Computer B" reused for new machines with no sentence; "speedup" beside "relative performance".
- The drawing says Sequence 2 is "faster" before the text concludes it.

## Short checklist

| # | Question | Answer |
| :-: | :- | :- |
| 1 | Every heading opens with a plain sentence about the topic | yes |
| 2 | Problem before the definition | yes |
| 3 | Small case before the general rule and before every steps card | yes for the counts branch; no for the fractions branch and step 3 of the card |
| 4 | Formal statement last, in one place, tied to the example | yes for Performance Equation II and weighted CPI; no for the MIPS rate (flow and box, R3) |
| 5 | Steps of the card are a real sequence, alternatives inside one step | yes |
| 6 | All seven parts in every worked example and worked solution | yes |
| 7 | One chain per line, one operation per `=` | no: two double hops (see B) |
| 8 | Every number traceable | no: $F_1 = 0.75$, $F_2 = 0.25$, the four class counts in the Question 1 check |
| 9 | Repeated work written every time | yes |
| 10 | Each step says why, where the reason changes | yes |
| 11 | Every decision lists the candidates | yes |
| 12 | Every check could fail | yes |
| 13 | Every question takes a new path; conceptual question asks for a new argument | yes, with the note on Question 2 under C |
| 14 | Every branch and exit of the card fired with numbers | no: B3 |
| 15 | Parts lettered once, questions after their methods | yes |
| 16 | Every slide point adds a reason, consequence, instance or contrast | yes, except point 26 (pointer) |
| 17 | Every change of notation mapped once | yes |
| 18 | Every term and symbol defined at first use | no: "CPU execution time" in the section intro, "instruction set architecture", "speedup" |
| 19 | One name, one meaning | no: Computer A and B; three names for one example |
| 20 | One idea per sentence, about 25 words | yes, with a three-sentence part (b) in Question 1 |
| 21 | Every sampled sentence passes the delete test, nothing missing | no: three of ten fail, four thin spots |
| 22 | Each main idea has one home, each view once | no: R1 to R6 |
| 23 | Every case worked once, every result at most three times | no: the MIPS small case is worked twice (R3) |
| 24 | Every strong sentence holds, every slide hedge kept | yes |
| 25 | Figures before the lines that read them, three-part notes, widget lines inside blocks | yes |
| 26 | Same names in text, tables, figures and widgets | yes, apart from "faster" in the second drawing |
| 27 | Every number recomputed and correct | yes |

## Quick Revision: CPI, Performance Equation II and the MIPS Rate

**Recap line: pass.**

- *Recall:* all six rows are facts the section taught (Performance Equation II, relative performance, weighted average CPI, cycles decide on one computer, the MIPS rate formula, the equal-count condition). Nothing new.
- *Correctness:* every formula is right, including $(\text{IC} \times \text{CPI}) / f$ and $f / (\text{CPI} \times 10^6)$. The term cards are right; "excluding I/O waits and other programs" agrees with L1-20.
- *Links:* `#l1-perf-eq-2`, `#l1-cpi-example-1`, `#l1-weighted-cpi`, `#l1-cpi-example-2-revisit` and `#l1-mips-rate` all exist and each lands on the subsection that teaches its row.

One wording note, not a failure: the row labelled "When higher MIPS rate misleads" holds the opposite case ("Reliably ranks two computers only when $\text{IC}$ is the same"). Label it "When a higher MIPS rate can be trusted".

## Part table

| Section | Score after caps, or recap verdict | Lowest criterion | Caps | Result |
| :- | :-: | :- | :- | :- |
| CPI, the Second Performance Equation and the MIPS Rate | 8.4 | F at 7 | none | not a pass |
| Quick Revision: CPI, Performance Equation II and the MIPS Rate | recap line passes | | | pass |

The part does not pass, because its one teaching section does not pass.
