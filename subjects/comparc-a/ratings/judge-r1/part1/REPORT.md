# Judge report: part1, round 1, version A

Section scored: `## CPI, the Second Performance Equation and the MIPS Rate` (`A/part1.md` lines 5 to 345, with its seven `###` subsections, three worked examples, two questions, two figures and three widget lines).
Recap checked: `## Quick Revision: CPI, Performance Equation II and the MIPS Rate` (lines 347 to 379).
Pilot range: slides L1-28 to L1-34. Slides outside that range are not written yet and are not counted against the section.

What I opened: the model explanation (README and four screenshots), `RUBRIC.md`, `EXPLANATION_SPEC.md`, `ASSIGNMENT.md`, `sources/SLIDES.md`, the slide images L1-28 to L1-34 (converted to PNG in `render/`), and both drawings (rendered to `render/l1-perf-eq-breakdown.svg.png` and `render/l1-cpi-seq-compare.svg.png`). The key file and the subject folder were not opened. The recompute script is `render/recompute.py`.

## Verdict

**Not a pass.**

| | Value |
| :- | :- |
| Section score before limits | 7.9 |
| Section score after limits (E and F limited to 7) | 7.9 |
| Cap applied | Wrong fact: 5.0 |
| **Section score after caps** | **5.0** |
| Lowest criterion | E and F, both 7 |
| Blocks a pass | the cap; the average under 9.0; E and F under 8 |
| Quick Revision recap line | pass |

The cap comes from one phrase (line 15, "wall-clock time"). Without it the section would stand at 7.9 and would still not pass, because E and F are at 7 and the average is under 9.0. Every number in the section is right (69 of 69 recomputed values match), every slide point of L1-28 to L1-34 is present, and both questions take new paths. The work left is in names and terms, repeats, figure placement and a few thin spots.

## Scores by criterion

| Criterion | Score | One-line reason |
| :- | :-: | :- |
| A. Idea before formalism | 8 | Problem, small case, mechanism, formula in that order for all three ideas; the order slips in four places. |
| B. Worked numbers are complete | 8 | All labels present and all arithmetic right; a few check lines join operations, one check runs a step backwards, Example 1 has no collected result. |
| C. Reasons and questions | 8 | Both questions take new paths and every card branch fires; one solution step has no reason, one "Common wrong answer" restates the Answer, the same-IC MIPS case is never shown in numbers. |
| D. Source points explained | 9 | Every slide point is present with a reason or an instance; three small reporting slips. |
| E. Language | 7 | Limit applies: terms used before or without definition in more than three places, and `IC_1` has two meanings. |
| F. Prose economy | 7 | Limit applies: the repeat scan finds more than three repeats. |
| G. Figures walk with the text | 8 | Notes have three parts and a thing to find; Figure 2 shows results before the working builds them, and each note has one line that does not match its drawing. |

Average: (8 + 8 + 8 + 9 + 7 + 7 + 8) / 7 = 55 / 7 = 7.86, so 7.9.

### A. Idea before formalism: 8

Evidence of what works (lines 23, 101, 190): each of the three ideas has a small case in numbers before its formula. "Suppose a program executes $1000$ instructions, each instruction takes $2$ clock cycles on average, and each clock cycle lasts $1\text{ ns}$."

Where the order slips:

- Line 10, the first idea box, comes before the terms it uses: "A program's execution time is the product of three factors: instruction count, average cycles per instruction and clock cycle time." The three terms are defined at lines 17 to 21.
- Line 135 gives the result of the worked example before the working: "where the sequence with more instructions finishes in fewer clock cycles". The figure at line 137 then shows "10 cycles", "9 cycles" and "faster" before step 1.
- Lines 213 and 259 open a heading with a sentence about the slide, not the topic: "[Slide 33] tests the Slide 32 claim directly." and "[Slide 34] returns to the two sequences from [Slide 31] and puts **particular computer** in bold".
- Line 66 gives the relative performance formula with no case in numbers before it.

Smallest change to raise it: move the first idea box below the small case of line 23; remove the result from the sentence of line 135; open lines 213 and 259 with a sentence about the problem (for example "A higher MIPS rate looks like a faster computer. Here is a case where it is not.").

### B. Worked numbers are complete: 8

Evidence of what works (lines 228 to 234): one labelled chain per line, units carried. "**Computer B execution time:** $(8.8 \times 10^9\text{ cycles}) / (4 \times 10^9\text{ cycles/s}) = 8.8 / 4 = \mathbf{2.2\text{ s}}$."

What keeps it from 10:

- Line 88, the check of Example 1, puts three chains in one paragraph. The standard asks for one sum per line under **Check.**
- Line 244 skips a hop: "$T_c = 1 / (4 \times 10^9\text{ cycles/s}) = 0.25\text{ ns}$" (the value $0.25 \times 10^{-9}\text{ s}$ is not shown). Line 245 does three multiplications in one `=`: "$10 \times 10^9 \times 1.0 \times 0.25 \times 10^{-9}\text{ s} = 2.5\text{ s}$". Line 246 shows the same work with its middle value, so the two lines are not written the same way.
- Line 175 is a check that cannot fail: "Sequence 1 cycles from that CPI: $5 \times 2.0 = 10\text{ cycles}$" is step 3 ($10 / 5 = 2.0$) run backwards.
- The check of Example 2 tests the CPI of Sequence 1 by fractions, but never tests the CPI of Sequence 2 ($1.5$).
- Example 1 has no collected result between its steps and its check.
- Line 290, the Given of the first solution, is one sentence of 38 words with six brackets, not a table or a list.
- Line 250 does new arithmetic inside the Answer: "$10 - 8 = 2$ billion fewer instructions".

Smallest change: write the check of Example 1 as three lines; give lines 244 and 245 their middle values; replace line 175 by the fraction check of Sequence 2 ($1 \times 4/6 + 2 \times 1/6 + 3 \times 1/6 = 9/6 = 1.5$); make the Given of line 290 a table.

### C. Reasons at every step, and questions that teach something new: 8

Evidence of what works: the two questions change the path. Question 1 runs the fractions branch and then solves Performance Equation II backwards for the clock rate. Question 2 asks for an argument the text has not made, on a fresh case (lines 340 to 341, Code P and Code Q). Decisions show both candidates (line 82): "Because $\text{IC} > 0$, we have $20 \times \text{IC}\text{ ns} < 24 \times \text{IC}\text{ ns}$, so Computer A finishes first."

What keeps it from 10:

- Line 307 has no reason: "**Target execution time on Y:** $T_{\text{CPU},Y} = 3.6\text{ s} / 1.8 = \mathbf{2.0\text{ s}}$". The solution never says that "1.8 times faster" means $T_{\text{CPU},X} / T_{\text{CPU},Y} = 1.8$, so it does not stand alone.
- Line 344, the "Common wrong answer" of Question 2, says the Answer again (see repeat R3). It does not say why the wrong answer tempts.
- The text claims that with the same instruction count the faster computer has the higher MIPS rate (line 202), and no block shows that case in numbers. Example 1 has the same IC on both computers and would show it.

Smallest change: add one clause at line 303 ("1.8 times faster means $T_{\text{CPU},X} / T_{\text{CPU},Y} = 1.8$"); rewrite line 344 to give the reason it tempts (on Slide 34 the sequence with the lower CPI, so the higher MIPS rate, was also the faster one).

### D. Source points are explained, not restated: 9

Evidence of what works (line 196): the slide's sentence is quoted in its own words and then tested. "The slide writes: **Faster computer have higher MIPS rating.** To see when that statement holds and when it fails, substitute..." The conflict listed in `ASSIGNMENT.md` is handled as the plan asks: the bare bullet of L1-32 is named, the condition (same instruction count) is stated at lines 193 and 202, and L1-33 is presented as the test of it (line 213).

What keeps it from 10:

- Line 25: "[Slide 28] derives this three-factor rule from Performance Equation I." The slide does not derive it. It says "Derive the above equation from Performance Equation I" and prints only Equation I. The notes do the derivation; say so.
- Line 107 reads as if $F_i$ were the slide's symbol: "is written **Instruction Count**$_i$ (shortened to $\text{IC}_i$ here), and its fraction of all executed instructions is $F_i = \text{IC}_i / \text{IC}$." The slide writes the fraction as Instruction Count$_i$ over Instruction Count. $F_i$ is the notes' own short form and is not marked as one.
- Line 188 restates a bullet in the slide's own words with nothing added in that sentence: "specifies an instruction execution rate". The idea box of line 193 then gives the plain meaning, so this is small.

Smallest change: "Slide 28 asks you to derive this rule from Performance Equation I. Here is the derivation."; add "(these notes call it $F_i$)".

### E. Language a first-time reader can follow: 7 (limit applies)

The limit "a term is used before its definition in three or more places" applies, and the anchor at 7 names the other fault found here, "a label is used with two meanings".

Terms used before or without a definition:

1. Line 10: "instruction count, average cycles per instruction and clock cycle time", defined at lines 17 to 21.
2. Line 15: "wall-clock time", never defined, and the wrong term (see the cap).
3. Line 193: "how quickly a processor retires instructions". "Retires" is never explained.
4. Lines 64 and 69: "instruction set", with no reminder of what it is.
5. Line 107: "mix percentages", a new word for $F_i$ in the sentence that follows its definition as a "fraction".
6. Line 7: "clock ticks", never tied to "clock cycle" in the text (only the term card says "clock tick").

One name with two meanings:

- $\text{IC}_i$ is the count of class $i$ at lines 107, 114 and 130 ("$\text{IC}_1 = 3$" is the count of class 1). At lines 158 and 161 it is the total of a sequence: "$\text{IC}_1 = 2 + 1 + 2 = \mathbf{5}$" and "$\text{IC}_2 = 4 + 1 + 1 = \mathbf{6}$". The Method line just above (line 156) says "sum $\text{IC}_i$ for total $\text{IC}$", so a reader takes $\text{IC}_1$ as the count of Class A, which is $2$.

One thing with several names:

- share (line 104), fraction (line 107), mix percentage (line 107), "Share of instructions" (line 278), "mix" (line 286) for $F_i$.
- "run time" (line 7), "wall-clock time" (line 15), "CPU execution time" (line 17), "execution time" (line 196).
- "machine" and "computer" (lines 66 to 78).

Dense sentences (soft target 25 words): the pitfall bullets at lines 268 to 270 (30 to 33 words each, with brackets), the Method at line 78 (three clauses), step 2 of the card at line 114 (three operations in one bullet), the Given at line 290.

Other wording stops: line 196 "instruction count divided by execution time times $10^6$" can be read as $(\text{IC} / T) \times 10^6$; line 176 "Trade-off to Sequence 2 removes $1$ Class C instruction" has no subject; line 15 "we split total clock cycles into two pieces" does not say which two until line 31.

Smallest change: fix the six terms, rename the sequence totals (the slide writes "Sequence 1: IC = 5"; write "Sequence 1: $\text{IC} = 5$"), and choose one of share or fraction.

### F. Prose economy, both ways: 7 (limit applies)

The limit "three or more repeats" applies. The repeats are listed in the repeat scan below (R1 to R5). In the sample of ten sentences one fails the delete test, and four places lack a sentence the reader needs (thin spots below).

Smallest change: cut R1 to R5 as described and use the space for the four thin spots.

### G. Figures walk with the text: 8

Evidence of what works (line 142): the note of Figure 2 gives one thing to find and it matches the drawing. "Check the red Class C block in Panel (b). Cutting Class C from $6$ cycles to $3$ saves $3$ cycles, while the blue Class A block grows from $2$ to $4$ cycles. That leaves a net saving of $1$ cycle." All three widget lines sit inside their blocks, say what to try and what to watch, and are not said again in the prose.

What keeps it from 10:

- Figure 2 (line 137) sits before the example whose numbers it shows. The drawing carries "5 instructions", "6 instructions (more)", "10 cycles (CPI = 2.0)" and "9 cycles (CPI = 1.5, faster)". None of these is computed until lines 158 to 163. The standard places a chart that the working builds "where it is complete". The note also uses Class A, Class B, Class C, Sequence 1 and Sequence 2 before the Given table of line 148 introduces them.
- Figure 1 note, line 50: "Multiply $1000$ instructions in the blue box by $2$ cycles per instruction in the amber box to get $2000$ cycles under the brace." The drawing shows no "2000 cycles". The brace sits under the top row and its label reads "CPU clock cycles = IC × CPI (cycles/program)". The bottom row has no brace.
- Figure 2 note, line 142: "Sequence 2 shrinks to $9$ cycles in green". In the drawing no bar is green; only the label "9 cycles (CPI = 1.5, faster)" is green. The bar of Sequence 2 does not shrink either: it is longer in Panel (b) than in Panel (a). It is shorter than the bar of Sequence 1, which is what the sentence means.
- No step of Example 2 points to a panel of the figure.

Smallest change: move Figure 2 to just after the collected table of line 167, and have step 2 and step 5 name Panel (b); reword the two note lines or add "= 2000 cycles" under the brace in the drawing.

Figure notes read against the drawings: both drawings were opened. Everything else in both notes matches (colours of the four boxes, the two dashed arcs "instructions cancel" and "cycles cancel", the brace, $1000$, $2$ cycles, $1\text{ ns}$, $2000\text{ ns}$ and $2\ \mu\text{s}$ in Figure 1; the bar values $2, 1, 2$ and $4, 1, 1$ in Panel (a) and $2, 2, 6$ and $4, 2, 3$ in Panel (b) in Figure 2).

## Limits and caps

Limits on single criteria:

| Condition | Fires? | Effect |
| :- | :- | :- |
| A solution replays a worked trace or reruns a case with the same numbers | No. Both solutions use new inputs and new paths. | none |
| A branch or exit of a steps card is never fired with numbers | No. All four branches of the card fire (branch table below). | none |
| The repeat scan finds three or more repeats | Yes, five. | F at most 7 |
| A figure comes after the lines that read from it, or is cited before it is shown | No. Figure 2 comes too early, not too late. | none |
| A term is used before its definition in three or more places | Yes, six places. | E at most 7 |

Caps:

| Condition | Fires? |
| :- | :- |
| Any wrong number, wrong step order or wrong fact | **Yes, one wrong fact. Cap 5.0.** |
| Any source point missing | No |
| Criterion B at 4 or below | No |
| Redo test failed with the original inputs | No |
| Any criterion at 6 or below | No |

**The wrong fact (line 15).** Both sides quoted:

- Notes, line 15: "To connect software instructions to wall-clock time, we split total clock cycles into two pieces."
- Notes, line 17: "**CPU execution time** ($T_{\text{CPU}}$): the time the processor spends running a program's instructions, in seconds."
- Notes, term card, line 363: "Time the processor spends running a program's instructions, excluding I/O waits and other programs."
- Slide L1-20: "Elapsed time: Total response time including all aspects. Includes CPU time + Memory access time + Wait time (I/O, other programs, etc.)" and "CPU time ... Does not count waiting for I/O or time spent running other programs".

Performance Equation II gives CPU execution time. Wall-clock time is the elapsed time that the deck sets apart from it, and that the notes' own term card excludes. The sentence is about the section's own content (what its equation measures), so the cap is in scope. Repair: "To turn a count of instructions into CPU execution time in seconds, ..." Under rubric rule 8 the repair is checked by a fresh judge.

Sentences I looked at for the cap and classed as wording stops, not wrong facts (two natural readings, one of them true): line 25 "Slide 28 derives" (D), line 50 "$2000$ cycles under the brace" (G), line 142 "shrinks to $9$ cycles in green" (G). The orchestrator may rule otherwise; the score after caps would not change.

## Source points

Slides L1-28 to L1-34, images checked.

| # | Slide | Source point | Verdict | Where |
| :-: | :- | :- | :- | :- |
| 1 | L1-28 | Title "Performance Equation - II" | explained | lines 13, 37 |
| 2 | L1-28 | CPU execution time for a program = Instruction count for a program × average CPI × Clock cycle time | explained (small case, units, formula) | lines 23 to 62 |
| 3 | L1-28 | "Derive the above equation from Performance Equation I" | explained; reported loosely as "Slide 28 derives" | lines 25 to 41 |
| 4 | L1-28 | seconds/program = cycles/program × seconds/cycle | explained | lines 25 to 29 |
| 5 | L1-29 | "For a program": Computer A, 10 ns, CPI 2.0 | explained | lines 69 to 80 |
| 6 | L1-29 | Computer B, 20 ns, CPI 1.2 | explained | lines 69 to 81 |
| 7 | L1-29 | "Same Instruction Set" | explained (reason: same IC, so IC cancels) | line 69 |
| 8 | L1-29 | "Which machine is faster for this program, and by how much?" | explained (A, by 1.2) | lines 82 to 90 |
| 9 | L1-30 | "If different instruction classes take different numbers of cycles" | explained | lines 99 to 101 |
| 10 | L1-30 | Clock Cycles = sum of (CPI$_i$ × Instruction Count$_i$), $i = 1$ to $n$ | explained; token mapped | lines 107, 114, 125 |
| 11 | L1-30 | "Weighted average CPI" | explained (tiny program, wrong plain average shown) | lines 101 to 104 |
| 12 | L1-30 | CPI = Clock Cycles / Instruction Count = sum of (CPI$_i$ × Instruction Count$_i$ / Instruction Count) | explained | lines 115, 128 |
| 13 | L1-31 | Compiler designer, two code sequences, classes A, B, C, "a particular computer" | explained | lines 135, 146 |
| 14 | L1-31 | Table: CPI 1, 2, 3; sequence 1: 2, 1, 2; sequence 2: 4, 1, 1 | explained, given as a table | lines 148 to 152 |
| 15 | L1-31 | Sequence 1: IC = 5; Clock Cycles = 2×1 + 1×2 + 2×3 = 10; Avg. CPI = 10/5 = 2.0 | explained | lines 158 to 160 |
| 16 | L1-31 | Sequence 2: IC = 6; Clock Cycles = 4×1 + 1×2 + 1×3 = 9; Avg. CPI = 9/6 = 1.5 | explained | lines 161 to 163 |
| 17 | L1-32 | "MIPS: Million of instructions per second" | explained; token quoted; two meanings of MIPS told apart | line 188 |
| 18 | L1-32 | "Specifies instruction execution rate" | restated at line 188, then explained by the idea box | lines 188, 193 |
| 19 | L1-32 | MIPS = Instruction count / (Execution time × $10^6$) | explained (small case, second form derived) | lines 190 to 208 |
| 20 | L1-32 | "Faster computer have higher MIPS rating." | explained; quoted, condition given, L1-33 named as its test | lines 196 to 202, 213 |
| 21 | L1-33 | "Which computer is faster for a given program?" | explained (B, by about 1.14) | lines 224 to 250 |
| 22 | L1-33 | Table: IC 10 billion and 8 billion; clock rate 4 GHz and 4 GHz; CPI 1.0 and 1.1 | explained, given as a table | lines 218 to 222 |
| 23 | L1-34 | Problem and table again, "particular computer." in bold | explained ($T_c$ is shared) | line 259 |
| 24 | L1-34 | "Which code sequence executes the most instructions?" | answered | line 261 |
| 25 | L1-34 | "Which will be faster?" | explained ($T_c$ cancels; 10/9) | line 262 |
| 26 | L1-34 | "What is the CPI for each sequence?" | answered | line 263 |

Missing: none. All slide numbers match the slide images.

Conflict from `ASSIGNMENT.md` (L1-32 bullet against the condition "same instruction count"): the section follows the condition and names the bare bullet (line 196) and its counterexample (lines 213 and 269). Handled as the plan asks.

## Recomputation

`render/recompute.py` recomputes 69 values: every final answer, every line of all three worked examples, both solutions, every check line, the small cases, the pitfall numbers and the three widget lines. **69 of 69 match. No number failed.**

Each check, with a mistake that would make it fail:

| Check | Fails if | Counts? |
| :- | :- | :- |
| Example 1 (ratio of the two factors, $2.0 / (5/3) = 1.2$) | a product in step 1 or 2 is wrong (for example $1.2 \times 20 = 22$) | yes |
| Example 2, lines 173 to 174 (CPI of Sequence 1 by fractions) | a product or the sum in step 2 is wrong | yes |
| Example 2, line 175 ($5 \times 2.0 = 10$) | nothing: it is step 3 run backwards | no |
| Example 2, lines 176 to 177 (change from Sequence 1 to Sequence 2) | step 4 or step 5 is wrong | yes |
| MIPS example, lines 244 to 246 (times by way of $T_c$) | a division in step 2 or 4 is wrong; it does not catch a wrong IC or CPI | yes, weak |
| MIPS example, lines 247 to 248 (MIPS rate from $f / (\text{CPI} \times 10^6)$) | a time or a MIPS division is wrong | yes, strong |
| Question 1 (a), lines 311 to 313 | a weight or the division by $f_X$ is wrong | yes |
| Question 1 (b), lines 314 to 317 | the CPI of Y, the target time or the last division is wrong | yes |

The widget lines also hold: at line 94 the times cross at $T_c = 20 / 1.2 = 16.67\text{ ns}$, between 20 and 15; at line 183 a Class A count of 5 gives $5 + 2 + 3 = 10$ cycles, a tie with Sequence 1; at line 254 the times flip at $2.5 \times 4 / 1.1 = 9.09$ billion instructions while both MIPS rates stay fixed.

## Claim check

| Line | Sentence, with its strong word | Verdict |
| :-: | :- | :- |
| 10 | "the product of three factors"; "Improving one factor can still slow a program down" | holds (Example 1, MIPS example) |
| 15 | "To connect software instructions to wall-clock time" | **contradicted** by lines 17 and 363 and by L1-20 (the cap) |
| 15 | "the five quantities this section uses" | holds for this subsection (five bullets) |
| 25 | "[Slide 28] derives this three-factor rule" | needs rewording: the slide asks for the derivation |
| 53 | "shortening the clock cycle often changes the hardware design, which can change how many cycles instructions need" | holds; the hedge "often" of L1-25 is kept |
| 55 | "Both forms of the equation appear in exam problems." | not backed by anything on the page |
| 69 | "same program compiled for the same instruction set, so both execute the same instruction count" | holds, with its condition written |
| 99 | "every instruction in class $i$ takes $\text{CPI}_i$ clock cycles" | holds (it is the definition of a class) |
| 101 | "adds run three times as often as multiplies" | holds ($3$ against $1$) |
| 117 | "compare total clock cycles directly, because $T_c$ cancels in the ratio" | holds, condition written (same computer) |
| 188 | "hardware vendors often report millions of instructions per second" | not backed by a slide; an addition that is not labelled as one |
| 188 | "From Lecture 4 onward, MIPS also names the processor instruction set architecture we study." | pointer outside the range; I could not check it from the files given |
| 188 | "so the two never mix" | holds in this section: every use of the metric is written "MIPS rate" or as a unit after a number |
| 193 | "A higher MIPS rate reliably identifies the faster computer only when both computers execute the same number of instructions." | holds as the condition the plan gives. Strictly, a higher MIPS rate with fewer instructions also means faster; "from the MIPS rates alone" would make it exact. |
| 202 | "$\text{IC}$ cancels out completely" | holds (line 199) |
| 202 | "a shorter $T_{\text{CPU}}$ always makes $\text{IC} / (T_{\text{CPU}} \times 10^6)$ larger" | holds, condition written (same IC); not shown in numbers |
| 202 | "Whenever two computers ... execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option." | holds; "can" keeps it true |
| 213 | "at the same $4\text{ GHz}$ clock rate, but with different instruction counts and CPIs" | holds (slide table) |
| 250 | "Computer B is faster by a factor of about 1.14" | holds ($25/22 = 1.136$) |
| 259 | "puts **particular computer** in bold" | holds (slide image) |
| 262 | "$T_c$ cancels in the execution-time ratio, so total clock cycles decide the winner" | holds |
| 265 | "no single factor in Performance Equation II decides speed alone" | holds (Example 1: clock; Example 2: CPI; MIPS example: IC) |
| 265 | "its average CPI falls more sharply"; "its instruction count falls more sharply" | true, not shown: CPI $2.0 / 1.5 = 1.33$ against IC $6/5 = 1.2$; IC $10/8 = 1.25$ against CPI $1.1 / 1.0 = 1.1$ |
| 267 | "Three mistakes to avoid" | holds (three bullets, each a mistake with a case) |
| 268 | "that wrong CPI predicts $6 \times 2.0 = 12\text{ cycles}$ instead of $9\text{ cycles}$, making Sequence 1 ... look faster" | holds |
| 269, 270 | the two cases from Slides 33 and 34 | hold |
| 337 | "raising the MIPS rate means only one thing: lowering the average CPI" | holds, condition written ($f$ fixed) |
| 342 | "three times higher"; "slower on the exact same computer" | holds ($3000$ against $1000$; $3.0\text{ s}$ against $2.0\text{ s}$) |
| Answers | Example 1 "1.2 times faster"; Example 2 the six values; MIPS example; Question 1 "2.25", "3.6 s", "3.5 GHz" | all hold against the last lines of their working |

Slide hedges: the only hedge in the range that matters is the L1-25 one quoted at line 53, and it is kept. L1-32 has no hedge; the notes add the condition the plan asks for.

## Repeat scan

| # | Main idea | Home | Other places | Mark |
| :-: | :- | :- | :- | :- |
| 1 | Time = IC × CPI × $T_c$ | lines 23 to 62 | idea box line 10 (plain); figure note (ties to picture); recap | views |
| 2 | Unit cancelling | line 43 | figure note line 50 | view (place in the picture) |
| 3 | Relative performance | line 66 | Method lines of the examples | references |
| 4 | Weighted average, both forms | card lines 112 to 118 | formula box lines 123 to 131 | **repeat R1** |
| 5 | A problem gives counts or percentages | card step 2 | line 107, line 110, line 112 | **repeat R2** |
| 6 | Example 2 results (5, 10, 2.0; 6, 9, 1.5) | steps lines 158 to 163 | lead-in line 135; figure; table line 167; Answer line 179; Revisit lines 261 to 263; pitfalls lines 268 and 270 | **repeat R4** |
| 7 | MIPS rate misleads when IC differs | lines 196 to 202 | idea box line 193 (plain); MIPS example (shown); Revisit line 265; pitfall line 269 (mistake); Question 2 (practice) | views, and **repeat R5** |
| 8 | Same computer: $T_c$ cancels, fewer cycles win | card step 3, line 117 | Revisit line 262 (shown) | view |
| 9 | No single factor decides | idea box line 10 | Revisit line 265 | second plain telling; kept because it is tied to the two examples |
| 10 | Question 2 argument | Answer line 333 and chain lines 337 to 342 | "Common wrong answer" line 344 | **repeat R3** |

The repeats, quoted, with what to keep:

- **R1.** Card step 2 (lines 114 to 115): "compute $\text{Clock Cycles} = \sum_{i=1}^{n} (\text{CPI}_i \times \text{IC}_i)$, and divide $\text{CPI} = \text{Clock Cycles} / \text{IC}$" and "compute $\text{CPI} = \sum_{i=1}^{n} (\text{CPI}_i \times F_i)$". Formula box (lines 125 to 128): the same two formulas. Keep the formula box as the one formal statement, and write the card steps in words ("multiply each class's cycles by its count and add the products").
- **R2.** Line 107: "Exam problems supply either raw counts $\text{IC}_i$ or mix percentages $F_i$." Line 110: "Use this sequence whether the problem gives raw instruction counts or mix percentages." Line 112: "either its executed count $\text{IC}_i$ or its fraction $F_i$". Keep the two branch labels of step 2; cut lines 107 (second sentence) and 110.
- **R3.** Line 333: "Fixing the hardware still lets a compiler trade a few slow instructions for many fast ones, raising the MIPS rate while lengthening run time." Line 344: "A compiler can emit many fast instructions that lower CPI and raise the MIPS rate while increasing total clock cycles." Keep line 333. Rewrite line 344 as the reason the wrong answer tempts.
- **R4.** The six results of Example 2 appear in the steps, the collected table and the Answer (the three allowed places), and then a fourth time at lines 261 and 263: "**Sequence 2** executes $6$ instructions against Sequence 1's $5$." and "Sequence 1 has an average CPI of **2.0**, and Sequence 2 has an average CPI of **1.5**." Line 135 also tells the result before the working. Keep the steps, the table and the Answer. Either let the Find of the example ask the three questions of Slide 34 and move the "which is faster" working into it, or keep the Revisit and let it carry only the new answer (which is faster, $10/9$), with items 1 and 3 as one clause that points at the collected table.
- **R5.** Line 250 (Answer): "Yet Computer A has the higher MIPS rate at **4000 MIPS** against Computer B's **3636.36 MIPS**. Computer B wins because it needs $10 - 8 = 2$ billion fewer instructions". Line 269 (pitfall): "Computer A reaches $4000\text{ MIPS}$ against Computer B's $3636.36\text{ MIPS}$, yet Computer A finishes slower ($2.5\text{ s}$ against $2.2\text{ s}$) because it executes $10$ billion instructions instead of $8$ billion." Line 265 says it a third time in words. The pitfall could be made from the Answer by reordering. Keep the Answer; let the pitfall name the wrong move and why it tempts, and point to the example in one clause. The same holds for pitfall 3 (line 270) against line 262.

Not counted as repeats: the Given tables of the examples and the solution, the Method lines, the collected tables with their Answers, the figure notes, the three widget lines, the recap.

## Branch table (path check)

The section has one steps card (lines 109 to 119).

| Id | Branch or exit | Worked example or text that fires it | Question that fires it |
| :- | :- | :- | :- |
| B1 | Step 2, counts given | Tiny program (line 101); Example 2 (lines 158 to 163) | none as a main path (Question 1 uses counts only in its check, line 311) |
| B2 | Step 2, fractions given | Example 2 check, Sequence 1 only (line 174) | Question 1 (a) and (b) |
| B3 | Step 3, same computer: compare cycles | Revisit (line 262) | Question 2 (one computer; it computes both times) |
| B4 | Step 3, different computers or clocks: compute each time | Example 1 (IC cancels); MIPS example (IC differs) | Question 1 (b), solved backwards for $f_Y$ |

Every branch fires with numbers. No solution replays a worked path.

Paths, in page order:

| Block | Path, or the argument asked for | New against the rows above |
| :- | :- | :- |
| Example 1 | B4, IC unknown and cancelled | first row |
| Tiny program | B1 | counts |
| Example 2 | B1, twice | two sequences |
| MIPS example | B4 with different IC, then the MIPS rate | IC differs; a second measure that disagrees |
| Revisit | B3 | $T_c$ cancels |
| Question 1 | B2, B4, then B2 again and the equation solved for $f$ | fractions as the main path; an unknown clock rate |
| Question 2 (conceptual) | On one computer the MIPS rate depends only on CPI, so more instructions at a lower CPI can raise it and still take longer | The text says only "or two compiler outputs" (line 202) and its one same-computer case (Slide 34) points the other way. Fresh case: Code P and Code Q. |

Not fired anywhere with numbers (not branches of the card, so no limit): the same-IC case in which the higher MIPS rate does pick the faster computer (line 202); what to do when the shares do not add up to $100\%$ (line 115).

## Cold read: where I stopped

1. Line 10: three terms in the idea box before their definitions.
2. Line 15: "wall-clock time"; and "two pieces" with no hint which two.
3. Line 25: "Slide 28 derives", while the slide beside me says "Derive".
4. Line 50: looked for "2000 cycles" under the brace in the drawing; it is not there.
5. Lines 64 to 69: "instruction set" with no reminder; "Machine 1", "rival machine", "Computer A".
6. Line 107: is $F_i$ on the slide? "mix percentages" is a new word.
7. Line 114: three operations in one bullet.
8. Line 135: the result is told before the example; the figure shows numbers not yet computed.
9. Line 142: "shrinks to $9$ cycles in green".
10. Lines 158 and 161: $\text{IC}_1 = 5$, after $\text{IC}_1$ was the count of class 1.
11. Line 176: "Trade-off to Sequence 2 removes..." has no subject.
12. Line 193: "retires".
13. Line 196: "divided by execution time times $10^6$".
14. Line 265: "falls more sharply", with no numbers to compare.
15. Line 290: a Given of 38 words.
16. Line 307: why divide by $1.8$?

## Redo test

- **Original inputs.** Covered the solution of Example 1 and solved it from lines 57 to 66 alone: $20 \times \text{IC}$ ns against $24 \times \text{IC}$ ns, A faster by $24/20 = 1.2$. **Passed.** Covered the MIPS example and solved it from lines 57 to 62 and 204 to 208: $2.5\text{ s}$, $2.2\text{ s}$, $4000$ and $3636.36$. **Passed.**
- **Changed inputs, so that other rules fire** (different clock rates and a tie). Computer A: $6 \times 10^9$ instructions, $3\text{ GHz}$, CPI $1.5$. Computer B: $5 \times 10^9$ instructions, $2\text{ GHz}$, CPI $1.2$. From the notes alone: $T_A = (6 \times 1.5) / 3 = 9 / 3 = 3.0\text{ s}$ and $T_B = (5 \times 1.2) / 2 = 6 / 2 = 3.0\text{ s}$; MIPS rates $6000 / 3.0 = 2000$ and $5000 / 3.0 = 1666.67$, confirmed by $f / (\text{CPI} \times 10^6)$: $3000 / 1.5 = 2000$ and $2000 / 1.2 = 1666.67$. **Passed.** The notes do not say what to report for equal times (relative performance $1.0$), which is easy to supply, and here the MIPS rates differ although the times are equal, which the notes would let a student explain.
- **A third change:** a mix whose shares add to $90\%$. The card says "check that all $F_i$ add to $1$" and does not say what to do when they do not.

## Delete test: sample of ten, by position

| # | Line | Sentence | What is lost if removed | Verdict |
| :-: | :-: | :- | :- | :- |
| 1 | 7 | "Counting how many clock ticks a program needs tells you its run time once you know how long one tick lasts." | their place (where Equation I left off) | stays |
| 2 | 43 | "Check the units across the right-hand side." | their place | stays |
| 3 | 55 | "Since $T_c = 1 / f$, multiplying by $T_c$ is the same as dividing by clock rate $f$." | a fact | stays |
| 4 | 66 | "A computer with a shorter clock cycle can still need more cycles per instruction than a rival machine." | the problem | stays |
| 5 | 99 | "Inside a real program, simple operations such as integer addition finish faster than multiplications or memory loads." | a fact and an instance | stays |
| 6 | 121 | "Putting both forms from [Slide 30] together gives the **weighted average CPI** formulas." | nothing: it announces a block that has its own title | **goes** |
| 7 | 135 | "A compiler can translate the same source program into different sequences of machine instructions on one computer." | the problem | stays |
| 8 | 188 | "Instead of reporting execution time in seconds, hardware vendors often report millions of instructions per second (MIPS)." | the problem; not backed by a slide | stays, label it as an addition |
| 9 | 202 | "Notice that $\text{IC}$ cancels out completely." | a fact, and the turn to the condition | stays |
| 10 | 265 | "Placed side by side, [Slide 33] and [Slide 34] show why no single factor in Performance Equation II decides speed alone." | a reason that joins two examples | stays |

One of ten fails.

## Lists asked for

### Useless prose or repeats that could be cut without losing explanation

- Line 121: "Putting both forms from [Slide 30] together gives the **weighted average CPI** formulas."
- Line 110: "Use this sequence whether the problem gives raw instruction counts or mix percentages."
- Line 107, second sentence: "Exam problems supply either raw counts $\text{IC}_i$ or mix percentages $F_i$."
- Line 55, second sentence: "Both forms of the equation appear in exam problems."
- Lines 114 to 115: the formulas inside the card, given again in the box that follows (R1).
- Line 135, the clause "where the sequence with more instructions finishes in fewer clock cycles".
- Line 175: "Sequence 1 cycles from that CPI: $5 \times 2.0 = 10\text{ cycles}$."
- Lines 261 and 263: the instruction counts and the two CPIs, a fourth time (R4).
- Line 344: "A compiler can emit many fast instructions that lower CPI and raise the MIPS rate while increasing total clock cycles." (R3)
- Lines 269 and 270: the numbers of the two examples run again inside the pitfall box (R5).

### Passages still too thin or skipping steps

1. Line 202: "In that case, the faster computer has the higher MIPS rate." No case in numbers. Example 1 gives one: $f_A = 1 / 10\text{ ns} = 100\text{ MHz}$, so $100 / 2.0 = 50\text{ MIPS}$; $f_B = 1 / 20\text{ ns} = 50\text{ MHz}$, so $50 / 1.2 = 41.67\text{ MIPS}$. A is faster and has the higher rate, and $50 / 41.67 = 1.2$ is the speedup of that example. This would show both halves of the plan's condition.
2. Line 265: "falls more sharply", twice, with no working. Show $2.0 / 1.5 = 1.33$ against $6 / 5 = 1.2$, and $10 / 8 = 1.25$ against $1.1 / 1.0 = 1.1$, or drop the two clauses.
3. Line 307: no reason for dividing by $1.8$.
4. Line 115: "check that all $F_i$ add to $1$" names a test and never says what follows when it fails.
5. Line 31: "Total clock cycles equal the number of executed instructions multiplied by the average cycles per instruction" has no reason and is not tied to the small case of line 23 ($1000 \times 2 = 2000$).
6. Line 196: no sentence says why $10^6$ is in the denominator (it turns instructions per second into millions of them); the small case of line 190 does it without saying so.
7. Example 1 has no collected result, and Example 2 has no last line that says what the example showed.

### Confusing order, or terms used before definition

- Line 10: the idea box before the definitions of lines 17 to 21.
- Lines 135 to 143: the result and the figure of results before the working of lines 158 to 163.
- Lines 158 and 161: $\text{IC}_1$ and $\text{IC}_2$ as sequence totals, after $\text{IC}_i$ as class counts at lines 107, 114, 130 and 156.
- Line 15 "wall-clock time"; line 193 "retires"; lines 64 and 69 "instruction set"; line 107 "mix percentages"; line 7 "clock ticks": used with no definition.
- Share, fraction and mix percentage for one thing; machine and computer for one thing.
- Lines 213 and 259: headings that open on the slide.
- The pitfall box (line 267) sits after the last subsection. Its first bullet belongs after Example 2, its second after the MIPS example.

## Quick Revision recap line

`## Quick Revision: CPI, Performance Equation II and the MIPS Rate`: **pass.**

- *Recall:* all six rows are facts the section taught (lines 59, 66, 125 to 128, 262, 206, 193). Nothing new.
- *Correctness:* all five formulas and the rule of row 6 are right.
- *Links:* `#l1-perf-eq-2`, `#l1-cpi-example-1`, `#l1-weighted-cpi`, `#l1-cpi-example-2-revisit`, `#l1-mips-rate` and `#l1-mips-example` each land on the subsection that teaches the row. Row 6 lands on the example that shows the failure; the rule itself is stated under `#l1-mips-rate`, which would be the closer target.

The term cards were read with the teaching section. They are right. The card for CPU execution time ("excluding I/O waits and other programs") is the sentence that line 15 contradicts.

## Short checklist

| # | Question | Answer |
| :-: | :- | :- |
| 1 | Every heading opens with a plain sentence about the topic | No: lines 213, 259 |
| 2 | Problem before definition | Yes |
| 3 | Small case before the rule and before every steps card | Yes, except relative performance (line 66) |
| 4 | Formal statement last, in one place | No: card and formula box (R1) |
| 5 | Steps card is a real sequence, alternatives inside one step | Yes |
| 6 | Every example and solution has all labels | Yes; Example 1 lacks a collected result |
| 7 | One chain per line, one operation per `=` | No: lines 88, 244, 245 |
| 8 | Every number traceable | Yes |
| 9 | Repeated work written every time | Yes |
| 10 | Each step says why, where the reason changes | No: line 307 |
| 11 | Decisions list the candidates | Yes |
| 12 | Every check could fail | No: line 175 |
| 13 | Every question takes a new path | Yes |
| 14 | Every branch of the card fired with numbers | Yes |
| 15 | Parts lettered once, questions after their methods | Yes |
| 16 | Every slide point adds a reason, consequence, instance or contrast | Yes |
| 17 | Every change of notation mapped once | No: $F_i$ at line 107 |
| 18 | Every term defined at first use | No: six places |
| 19 | One label, one meaning | No: $\text{IC}_1$, $\text{IC}_2$ |
| 20 | One idea per sentence, about 25 words | No: lines 78, 114, 268 to 270, 290 |
| 21 | Sample passes the delete test, nothing missing | No: line 121; seven thin spots |
| 22 | One home per idea | No: R1 to R5 |
| 23 | Every case once, every result at most three times | No: R4, R5 |
| 24 | Strong sentences hold, hedges kept | No: line 15 |
| 25 | Figures placed before the first line that reads them, three-part notes, widget line inside the block | Yes for those; Figure 2 sits before its numbers are built |
| 26 | Same names in text, tables and figures | No: lines 50, 142 |
| 27 | Every number recomputed and correct | Yes, 69 of 69 |

## Top 5 fixes that would bring it to 10

1. **Remove the cap and the three loose reports (lines 15, 25, 50, 142).** Line 15: write "CPU execution time in seconds", not "wall-clock time", and name the two pieces at once (instructions, and cycles per instruction). Line 25: "Slide 28 asks you to derive this rule from Performance Equation I." Line 50: add "= 2000 cycles" under the brace in the drawing, or write "to get $2000$ cycles, the quantity the brace names". Line 142: "Sequence 2 ends at $9$ cycles (its label is green), one short of Sequence 1's $10$."
2. **One name, one meaning; every term at first use (criterion E).** Write the sequence totals as the slide does ("Sequence 1: $\text{IC} = 5$"), so $\text{IC}_i$ stays the count of class $i$. Choose "share" or "fraction" for $F_i$ and say that $F_i$ is the notes' own symbol. Say once that a clock tick is a clock cycle. Replace "retires" by "finishes". Give "instruction set" five words ("the set of machine instructions a processor understands"). Move the idea box of line 10 below the small case of line 23. Split the pitfall bullets, the Method of line 78, step 2 of the card and the Given of line 290 (make that one a table).
3. **Tell each thing once (criterion F).** Keep the two weighted CPI formulas in the formula box only and write the card's step 2 in words. Cut lines 110 and 121 and the second sentences of lines 55 and 107. Answer the three questions of Slide 34 once: either inside Example 2 (Find: which runs more instructions, which is faster, the CPI of each) or in the Revisit with only "which is faster, $10/9 \approx 1.11$" as new working. Let each pitfall bullet name the wrong move and why it tempts, with one clause that points to its example, and place it after that example. Rewrite line 344 as the reason the wrong answer tempts: on Slide 34 the sequence with the lower CPI, so the higher MIPS rate, was also the faster one, because its IC grew by less than its CPI fell.
4. **Put Figure 2 where its numbers are built (criteria G and A).** Move the figure and its note to just after the collected table of line 167, drop the result from the sentence of line 135, and let steps 2 and 5 name Panel (b) ("the $6$ in the red block of Sequence 1"). Open lines 213 and 259 with a sentence about the problem.
5. **Fill the thin spots and tighten the checks (criteria B and C).** Show the same-IC case of the MIPS rule on Example 1 ($50\text{ MIPS}$ against $41.67\text{ MIPS}$, ratio $1.2$). Put the two ratios behind "falls more sharply" at line 265. Say at line 303 that "1.8 times faster" means $T_{\text{CPU},X} / T_{\text{CPU},Y} = 1.8$. Say what to do when the shares do not add up to $100\%$. Write the check of Example 1 as three lines, give lines 244 and 245 their middle values, replace line 175 by the fraction check of Sequence 2 ($9/6 = 1.5$), give Example 1 a collected line, and move "$10 - 8 = 2$" out of the Answer of line 250 into a step.
