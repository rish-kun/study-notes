# REPORT: part13 (Lectures 25 to 27, Branch Predictors), version A against version B

Judge: blind, both versions scored with `RUBRIC.md` v3 against `EXPLANATION_SPEC.md` v3 and the model explanation. Pass line for a section: 9.0 or more, no criterion below 8, no cap.

## 0. What was done

- Read: the model explanation (README and four screenshots), `RUBRIC.md`, `EXPLANATION_SPEC.md`, `ASSIGNMENT.md`, `sources/SLIDES.md`, and slides L25-2 to L25-42 as images (L25-1 and L25-43 are the title and the closing slide and carry no point). No conflicts are listed for this part.
- Read `A/part13.md` (1347 lines) and `B/part13.md` (1287 lines) in full.
- Rendered all 28 drawings with macOS `qlmanage` into `render/A/` and `render/B/` and read every figure note against its own drawing. Two B thumbnails (`l25-accuracy-correlating`, `l25-alpha-tournament`) are cut at the bottom edge by the thumbnailer (an axis title, the lowest loop labels); everything the notes point at is visible. Criterion G was scored with the drawings open.
- Recomputed every traced number with a script (1-bit, slide 7 machine, saturating counters, the (1,1) predictor, the three-branch tournament example, all sizes, the BTB average, the benchmark averages). **No number failed in either version.**
- Both versions have the same seven `##` blocks: six teaching sections and one Quick Revision. Both carry the same nine question ids, so the path check compares like with like.

Key facts taken from the slide images (used as the answer key):

- Slide 7 machine: 11 on T stays, 11 on NT to 10, 10 on T to 11, **10 on NT to 00**, **01 on T to 11**, 01 on NT to 00, 00 on T to 01, 00 on NT stays. It is not a saturating counter.
- Slide 15: X is used after a not taken branch, Y after a taken branch; misses only in the first iteration (2 of 8).
- Slides 26 to 36: three slide oddities. Slide 33 prints LHT row 2 as 000 (left shift gives 010). Slide 34 prints GPT row 7 as 00 (was 01, never used). Slide 36 prints CPT row 3 as 11 (was 10, never used). Slide 36 also moves LPT row 7 from 01 to 10 on taken, which is a counter step, not the slide 7 arrow.
- Slide 20: the large legend swaps the colours of the 4096-entry and unlimited series; the small legend under the chart is the right one.
- Slide 10: "to a max of 2^n" is a slip for 2^n - 1.

Ruling used for the wrong-fact cap (applied the same way to both versions): a sentence caps a section when it is false against a slide or against the section's own tables with no natural true reading. A general sentence that has a natural true reading, and whose exception the section itself supplies beside it, is listed as a wording stop under E for repair, with no cap. Three sentences of this second kind are listed in section 7.4 (two in A, one in B) so that a stricter reader can see them.

## 1. Source points and where each version stands

"explained" = present with a reason, instance, consequence or contrast; "restated" = present in the slide's words only; "missing" = absent.

| Slide | Source point | A | B |
| :- | :- | :- | :- |
| 2 | Agenda: static, dynamic, correlating, tournament, BTB | explained | explained |
| 3 | Compiler statically schedules an independent instruction in the delay slot | explained | explained |
| 3 | How many delay slots for MIPS (answer 1) | explained | explained, with the contrast "decided in MEM, three slots" |
| 3 | Slot instruction always executes | explained | explained |
| 4 | Static prediction ignores run-time history | explained | explained |
| 4 | Always taken, always not taken | explained (90% and 10% on the loop) | explained (same) |
| 4 | More complex: compile-time analysis | explained | explained (backward-branch rule, labelled addition) |
| 5 | BHT or branch prediction buffer, a cache indexed by low address bits | explained | explained |
| 5 | Picture: 1K entries, 10-bit index, bits a11 to a2 | explained | explained (adds why a1 a0 would waste three of four entries) |
| 5 | Prediction bit, also history bit; "do the same again" | explained | explained |
| 6 | Meaning of 1 and 0; index and predict; invert when wrong | explained | explained |
| 6 | Bit may be set by another branch; only a hint | explained (two addresses, index 4) | explained (same two addresses) |
| 6 | Loop example 80% and "Why?" | explained | explained |
| 7 | Two bits per entry; figure; wrong twice | explained | explained (and says from which states it holds) |
| 7 | 2-bit accuracy on the loop (90%) | explained | explained |
| 8 | 4K 2-bit buffer on SPEC89; integer worse than FP | explained (averages) | explained (averages) |
| 9 | 4K against infinite buffer | explained | explained |
| 10 | n-bit counter, range, increment, decrement, threshold | explained | explained |
| 10 | n > 2 gives no significant gain | restated | explained (likely reason, labelled) |
| 11 | All six bullets (single branch, correlation, two-level, global, any number, 8 patterns) | explained | explained (defines local and global side by side) |
| 12 | eqntott code and key idea | explained (one case) | explained (line table and two cases) |
| 13 | d fragment and its table | explained | explained |
| 14 | 1-bit, 100% misprediction | explained | explained |
| 15 | X/Y, who owns the bits, who chooses; table; picture T1/T2 | explained | explained, but the slide tokens T1 and T2 are not in the text |
| 16 | (1,1), (m,n), global history register, index by concatenation | explained | explained (shift example 01 to 11) |
| 17 | (2,2) picture | explained | explained |
| 18 | (2,1) A/B/C/D | explained | explained |
| 19 | 64 entries, 6-bit index | explained | explained |
| 20 | (2,2) against 2-bit, chart | explained | explained |
| 21 | Three size questions | explained | explained |
| 22 | Motivation: 2-bit local failed on important branches, global helped | not placed in this section (substance is in A's Correlating section) | explained |
| 22 | Tournament definition; "hopes to select" | explained | explained (with an analogy) |
| 23 | Selector 4K 2-bit; global 4K indexed by 12 branches; selector machine | explained | explained |
| 23 | 12-bit pattern, bit i | restated | restated |
| 24 | Local predictor, two levels | explained | explained (loop instance for the 10-bit history) |
| 25 | Total 29K bits | explained | explained |
| 25 | About 180K transistors | restated | restated |
| 26 to 36 | Tournament example, slide by slide | explained, three oddities flagged | explained, three oddities flagged, counter step noted |
| 37 | Share of predictions from the local predictor | explained | explained |
| 38 | Accuracy of three schemes; profile footnote | explained | explained |
| 39 | Accuracy against size | explained (also gives the start of each curve) | explained (three sizes; start values not given) |
| 40 | BTB supplies the address; fetch and proceed | explained | explained |
| 41 | Cache like structure, last seen target; drawing | explained (six parts) | explained (fields and three paths) |
| 42 | Penalty table | explained; the 2 cycles are not derived | explained; says the slide does not derive the 2 cycles |

No source point is missing in either version. Syllabus topics t46 to t50 are all taught in both.

---

## 2. Version A, section by section

### A1. Static Techniques (lines 11 to 84)

| Criterion | Score | Reason and evidence | Smallest change that raises it |
| :- | :-: | :- | :- |
| A Idea first | 7 | The three-row rule table comes before any case: "Each source has its own safety condition and best use case." then the table, and only then "Take a small case of moving an instruction from before the branch." The lost cycle (the problem) is one clause. | Put the `add`/`beq` case before the table and open with what is lost without the slot. |
| B Numbers | 8 | Small cases are shown: "$9 / 10 = 90\%$", "$1 / 10 = 10\%$". The solution's case "If `$s2 = 5`, `$s3 = -5`, and old `$s4 = 1`, the original code sets `$s4 = 0`" does not write the sum. | Write $5 + (-5) = 0$. |
| C Reasons, questions | 8 | Reasons are given. Part (a) asks back the text's own contrast case: text "if the first instruction were `add $s4, $s2, $s3`, it could not move into the slot", question "Can the compiler move `add $s4, $s2, $s3` into the delay slot". | Change the instruction in (a), or drop the sentence from the text. |
| D Source points | 9 | Every point of slides 3 and 4 has a reason or instance; the slide slip is noted: "Slide 3 prints \"is always executes\"". Additions are labelled. | Give "statically" and "independent" a plain meaning each. |
| E Language | 7 | Terms used with no definition: "fall-through path", "data dependence", "unwanted exception"; "ID stage" is used in the opener before "Instruction Decode" is spelled out. One table cell runs 37 words: "Running the moved instruction is harmless when the branch is not taken: its destination register is overwritten before being read on the fall-through path, and it raises no unwanted exception." | Define the three terms in a sentence each before the table. |
| F Economy | 8 | Two repeats (below). "Each source has its own safety condition and best use case." announces the table and fails the delete test. | Cut the announcement and the closing echo. |
| G Figures | 8 | Note matches the drawing and has a thing to find ("find the safety note at the bottom of panel (b)"), but then says what it states. The drawing prints "NT" and "T", which A defines only in the next section. | Spell "not taken" in the drawing or define NT first. |

- **Limits:** E at most 7 (three terms with no definition); F at most 8 (two repeats). **Score before caps: 55/7 = 7.9. Caps: none. After: 7.9. Not a pass** (below 9.0; A and E below 8).
- **Numbers:** $9/10$, $1/10$, the `$s4` case: all right.
- **Path check:** filler from before, legal (text); from before, illegal (text, then question (a), same instruction); from target and from fall-through (question (b), as conditions only, no register case). Nothing unfired, one branch drilled twice.
- **Claim check:** "The answer is **1**" backed by the ID-stage argument. "Always useful, whether the branch is taken or not" holds. "More accurate than one global rule" (table, compile-time row) is true but nothing on the page backs it: thin spot.
- **Repeat scan:** (1) the opening "Static techniques decide everything at compile time, before the program runs." and the closing "Static techniques fix the schedule or the guess before the program runs" are one idea in one form: repeat. (2) Question (a) reruns the text's contrast case: repeat. Three filler sources: table (formal), figure (shown), question (practice): three views, fine.
- **Cold-read stops:** "fall-through path", "data dependence", "unwanted exception", "target adder".
- **Delete test (10 sampled, 1 fails):** "Each source has its own safety condition and best use case." Thin spot: why the cycle is lost without a slot is never shown on a case.
- **Figure note against drawing (`l25-delay-slot-choices`):** panels, colours, the arrow and the panel (b) text "safe if harmless when NT" all match.

### A2. The 1-bit Predictor and the Branch History Table (lines 86 to 220)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Problem first: "A static guess never learns from the program while it runs." The table definition is technical at once: "is a small cache-like memory indexed by a fixed lower portion of the branch instruction's address". | One plain sentence before the definition. |
| B | 9 | Full example with Given, Find, Method, two narrated rows, ten rows with Why, Collected, Check, Answer. "$\frac{8}{10} = 0.80 = \mathbf{80\%}$". The check uses the loop closure and the slide's printed value. | Check by a second route (count direction changes). |
| C | 9 | Every row carries its reason ("Wrong guess (`N` vs `T`), so invert `0` to `1`"). The question fires the shared entry, which no example fired. | Do not recompute index 4 in part (a). |
| D | 9 | All points of slides 5 and 6 explained; "Why?" is answered: "The loop exit on iteration 10 flips the bit from `1` to `0`". | Say why a table with low address bits is cheap. |
| E | 8 | Two names for one thing: "not taken (NT)" in the slide-6 paragraph, then "not taken (`N`)" in the Method and every table. "steady-state run" is not a common word. | One short form for not taken. |
| F | 8 | Two repeats (below). | Cut the closing echo; refer to index 4 by name. |
| G | 9 | Both notes match their drawings and give a thing to find ("Follow the dashed red arrow at the bottom from Iteration 10's `Bit after` (`0`) back to Iteration 1"). The widget line sits in its block. | Define NT before the first drawing prints it. |

- **Limits:** F at most 8. **Score: 61/7 = 8.7. Caps: none. After: 8.7. Not a pass** (below 9.0).
- **Numbers:** index of `0x0040 0010` and `0x0040 1010` is 4; 2 misses, 80%; shared entry 6 of 6; separate entries 1: all right. $\text{0x1000} = 4096 = 1024 \times 4$: right.
- **Path check:** hit keeps (rows 2 to 9), miss 0 to 1 (row 1), miss 1 to 0 (row 10): example. Shared entry and separate entries: question. Nothing unfired. Question part (a) reruns the text's own two addresses (line 108).
- **Claim check:** "this sharing (called aliasing) never breaks correctness because the prediction bit is only a hint" holds (slide: "does not matter"). "Two addresses separated by an exact multiple of $1024 \times 4$ bytes always share the same 10-bit index" holds.
- **Repeat scan:** (1) "so both index row 4" (text) and the same two computations in solution (a): repeat. (2) "causes two misses on every loop run" (closing line) repeats the "Why does the 1-bit predictor suffer two misses" paragraph in the same form: repeat. The 80% appears in the collection, the display line, the Check and the Answer (four places).
- **Redo test (changed input):** loop taken 4 times then not taken, start bit 1: hit, hit, hit, hit, miss; next run starts at 0 and misses twice. The Method line is enough. Succeeds.
- **Delete test (10 sampled, 0 fail).** Thin spot: none needed.
- **Figure notes:** `l25-bht-indexing` (three-part address box, grey a1 a0, blue index arrow, top cell labelled) matches. `l25-one-bit-loop` (five rows, red cells at 1 and 10, dashed arrow) matches.

### A3. The 2-bit Predictor (lines 222 to 522)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 8 | Problem, idea box, table, figure, example in order. The n-bit rules come as three formal bullets before the case "Take $n = 3$ as a concrete instance". | Run n = 3 first. |
| B | 8 | Examples are complete, but the main check re-tells the working: "Compare against the 1-bit predictor's 2 misses per run ... That reduces misses from 2 to $2 - 1 = 1$". No mistake in the trace would make it fail. | Check by a route the trace did not take. |
| C | 7 | The short-loop question replays both worked traces with a shorter loop: same rules in the same order (11 stays, 11 to 10, 10 to 11). Its tables repeat "Taken in `11` stays `11`" row for row. Arrows 00 on NT and 01 on NT, and a counter stopping at 0, are never fired. | Start the question from 00 (a cold entry) so new arrows fire. |
| D | 9 | Slide 7 machine set against a counter; caption slip of slides 8 and 9 noted ("the caption says \"prediction accuracy\", while the horizontal axis plots **frequency of mispredictions**"); slide 10 erratum corrected with a reason. | Add a reason to "no significant improvement". |
| E | 7 | Terms used with no definition: "the strong state on the opposite side" (line 249), "strong not-taken (`00`)" and "weak not-taken" (lines 474 and 475), "SPEC89 benchmarks". `N` here, `NT` elsewhere. | Define strong and weak where the four states are listed. |
| F | 7 | Limit: a solution replays a worked trace. Further repeats below. | Replace the replay; cut the echoes. |
| G | 9 | All three notes match; each has a thing to find ("Find the self-loop under `7` (`111`)"). | None needed. |

- **Limits:** C at most 7 and F at most 7 (replay); C at most 8 (unfired arrows); E at most 7. **Score: 55/7 = 7.9. Caps: none. After: 7.9. Not a pass** (C, E, F below 8).
- **Numbers:** 1 miss, 90%; short loop 6 of 12 and 3 of 12; averages $45/4 = 11.25$ and $25/6 \approx 4.17$; figure against counter 4 and 3 misses; 3-bit trace 4 misses, ends at 1: all right.
- **Branch table:**

| Arrow or rule | Worked example | Question |
| :- | :- | :- |
| 11 on T, 11 on NT, 10 on T | loop example | short loop (again) |
| 10 on NT, 00 on T, 01 on T | | figure against counter |
| 00 on NT, 01 on NT | | **never fired** |
| Counter up, down, across the threshold | | 3-bit question |
| Counter stops at 7 | | 3-bit question (b) |
| Counter stops at 0 | | **never fired** |

- **Claim check:** "the prediction must be wrong twice in a row before the predicted direction changes" holds for the slide 7 machine when the entry did not start in 10 or 01 (the weak states are entered only by a miss); the section's own traces agree. "cuts mispredictions by at most 1 percentage point, and only on three benchmarks" backed by the table. "though not for every single pair" backed.
- **Repeat scan:** (1) short-loop solution replays the two worked traces: repeat. (2) The counter and figure difference is told at line 249 and again at line 425 ("differs from this 2-bit counter only on the not-taken arrow out of `10` and the taken arrow out of `01`"): reference with detail, borderline. (3) 90% in the collection, the display line, the Check and the Answer. (4) The closing line re-tells the section. Three or more.
- **Redo test (changed input):** the loop from state 00: 00 to 01 (miss), 01 to 11 (miss), then as before. The table at line 232 is enough. Succeeds.
- **Cold-read stops:** "strong state", "weak not-taken", `{{q:l25-q-fsm-vs-counter}} tests a sequence where the two designs produce different miss counts` (a forward pointer that also gives the result away).
- **Figure notes:** `l25-two-bit-fsm` (green and red ovals, the two vertical jump arrows), `l25-accuracy-2bit` (blue and grey bars, gcc 12 to 11, eqntott 18), `l25-n-bit-counter` (threshold line at 4, loop under 7): all match.

### A4. Correlating Predictors (lines 524 to 905)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Each subsection starts from the failure it fixes: "To break that 100% miss rate, give each branch two separate 1-bit prediction entries". (m,n) is tied back to (1,1). | State (m,n) from the (1,1) case first. |
| B | 9 | Slide 14 and slide 15 traces complete, one row per branch execution with Why: "Prev `NT` picks `X`; miss flips `X` to `T`". Size cases one operation per line. The case 3 check runs the formula backwards. | Replace the put-back check. |
| C | 7 | The "no useful signal" question takes a new path (a cold Y half). The size question reruns slide 21's three paths with other numbers: (a) is case 2 with m = 3, (b) is case 3 with m = 1, (c) is slide 19's sum. | Ask for something the cases did not: m from a budget, or two designs at one budget. |
| D | 8 | Good errata (the `DSUB` comment, the slide 20 legend, the two meanings of "entries"). But the slide's hedge "many a times" becomes "branches rarely act in isolation", and one sentence mislabels a benchmark (below). | Fix the two sentences. |
| E | 8 | "cold `Y = NT`", "cold miss" and "warm up" are not defined. "concatenates" is the slide's word with no plain one beside it. | "joins" and one line on what cold means. |
| F | 8 | Two repeats (below). | Refer to the 8K result by name. |
| G | 9 | Notes match; things to find are concrete ("Find the blue-highlighted cell `10` in that third column"). Widget lines in their blocks. | None needed. |

- **Limits:** F at most 8. **Score before caps: 58/7 = 8.3.**
- **Cap applied: wrong fact, score cannot be above 5.0.**
  - Line 803: "The biggest wins occur on integer and circuit programs with correlated branches: `eqntott` drops from 18% to 6%, `li` from 10% to 5%, `spice` and `fpppp` from 9% to 6%". Against slide 8 ("integer programs (gcc, espresso, eqntott, li)", the rest FP) and against A's own tables (line 372 and line 1156 both list `fpppp` as FP): `fpppp` is neither an integer nor a circuit program.
  - Line 526: "so it misses whenever one branch's outcome is decided by other branches that just ran." The section's own slide 13 table breaks it: with `d` = 0 every time, `b2` is decided by `b1` and is not taken every time, so a 1-bit or 2-bit entry never misses it. The sentence needs "can miss".
- **After caps: 5.0. Not a pass.**
- **Numbers:** 8 of 8; 2 of 8, $2/8 = 25\%$, $6/8 = 75\%$; question 4 and 5 misses; $64/4 = 16$; 8192, 128, 1024 rows, 10 bits; 16 384, 1024, 12: all right. Slide 20 table matches the chart.
- **Path check:** X chosen, Y chosen, hit, miss: example and question. Y read before it was ever written: question only (new). Size forward, size backward, address bits: example and question (same paths).
- **Claim check, other sentences:** "matches or beats the 4096-row 2-bit predictor on all ten benchmarks" backed by the table. "**often** beats even an unlimited 2-bit predictor" keeps the slide's hedge. "`b3` (`BEQZ`) is guaranteed to be **taken**" backed by the trace. "In real programs, branches rarely act in isolation." is stronger than the slide's "many a times" and nothing on the page backs it.
- **Repeat scan:** (1) "$4096 \times 2 = 8192$ bits" at line 785 and again as case 1 at line 841: one case worked twice. (2) The size question is the same drill as the example. Pitfall box uses the worked trace's Step 2 (mistake view, allowed).
- **Redo test (changed input):** `d` = 0, 2, 0, 2 with NT/NT: hits on the first run, two misses on the second, none after. The Method line is enough. Succeeds.
- **Figure notes:** `l25-one-one-predictor` (T1, T2, amber "1-bit global history" box), `l25-mn-predictor` (GHR = 10 picks the third column), `l25-accuracy-correlating` (red, green, blue; eqntott 18, 18, 6): all match.

### A5. Tournament Predictors (lines 907 to 1207)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 8 | The selector's 4-by-3 state table comes before its plain rule ("In plain words, the selector steps one state toward whichever predictor was right"). The slide warning stands before anything it warns about. No small case shows why a local history helps. | Plain rule first; one loop instance for the 10-bit history. |
| B | 9 | Alpha size example complete: "$8\text{K} + 8\text{K} + 10\text{K} + 3\text{K} = \mathbf{29\text{K}}\text{ bits}$", "$29 \times 1024 = \mathbf{29\,696\text{ bits}}$". Tournament trace: one update per line ("`LPT[3]`: increment `10` $\to$ **`11`**"), start and end tables, Check, Answer. | None needed. |
| C | 8 | Each lookup gives its reason. The question fires the both-wrong tie. A move toward local (pair 10) and a counter stopping at 00 or 11 are never fired. | Add a branch where only local is right. |
| D | 8 | The three slide oddities are flagged with the rule's value. But slide 22's first bullet (why correlating predictors came) is not placed here, and the switch from the slide 7 machine to counters is asserted, not shown: "update LPT and GPT as 2-bit saturating counters" (line 249 had said "These notes follow Slide 7's figure whenever tracing the 2-bit predictor"). | One sentence: slide 36 moves LPT row 7 from 01 to 10, a counter step. |
| E | 8 | "Strong `Use 1`" and "Weak `Use 1`" are used with no word on what strong and weak mean. One Method sentence uses both short forms: "subtract 1 on `N`" and "`0` for `NT`". | Define strong and weak; one short form. |
| F | 9 | Each idea has one home; the three oddities are announced, told in place and collected once. | None needed. |
| G | 8 | The example drawing shows branch 1's lookups but comes after branch 1's three steps. Notes match their drawings. | Move the drawing above "Branch 1". |

- **Limits:** C at most 8 (unfired branch); G at most 8 (figure after the lines it draws). **Score: 58/7 = 8.3. Caps: none. After: 8.3. Not a pass.**
- **Numbers:** 29K and 29 696; question 4K entries, 12K, 40K, 40 960; every lookup and update of the three branches matches slides 27 to 36; the final table matches slide 36 cell by cell; the fourth branch (`LHT[2] = 001`, `LPT[0] = 10`, `GPT[5] = 01`, `GHR = 011`, `CPT[5] = 11`): all right. Slide 37, 38 and 39 values match the slides.
- **Branch table:** pair 11 (branches 1 and 2), pair 01 with a move (branch 3), pair 00 (question). Pair 10: never fired. Counter stop: never fired.
- **Claim check:** "in three places across Slides 33 to 36" counted: three. "Whenever both predictors are right (`11`) or both are wrong (`00`), the selector stays" backed by the table. "achieves the highest accuracy on all six benchmarks" backed. "across the full range of predictor sizes shown" backed by the curve values.
- **Redo test (changed input):** branch 1 with outcome not taken: prediction taken (global), a miss, both wrong, so `CPT[6]` stays 01; `LHT[4] = 110`, `LPT[3] = 01`, `GPT[6] = 01`, `GHR = 100`. The Method paragraph is enough. Succeeds.
- **Cold-read stops:** "Strong", "Weak", the warning paragraph before the tables exist.
- **Figure notes:** `l25-alpha-tournament` (violet, blue, amber tables; arrow 01 from weak Use 1 to weak Use 2), `l25-tournament-example` (row 4, row 3, row 6, "selects GP"), `l25-accuracy-tournament`, `l25-accuracy-size`: all match.

### A6. The Branch Target Buffer (lines 1209 to 1286)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Problem first: "Knowing that a branch will be taken is only half the problem." | A two-address case (branch at one address, target at another). |
| B | 9 | The question's solution is complete; the check lists all four cases and their probabilities: "$0.81 + 0.09 + 0.06 + 0.04 = 1.00$". | None needed. |
| C | 9 | Every row of the penalty table says what happened; the question fires all four cases. | None needed. |
| D | 9 | Slides 40 to 42 covered; six hardware parts each with its job. The 2 cycles are called "Slide 42's assumption" with no reason. | Say the slide gives no derivation. |
| E | 8 | "direction predictor" is never tied to the predictors of the earlier sections. | "any of the predictors above". |
| F | 8 | The closing line re-tells the section and says too much (below). | Cut it or add "correctly". |
| G | 8 | The drawing comes after both tables that describe it. The note matches. | Move the drawing up. |

- **Limits:** G at most 8. **Score: 60/7 = 8.6. Caps: none. After: 8.6. Not a pass.**
- **Numbers:** 0.09, 0.06, 0.15, 0.30, 1.06: right.
- **Claim check:** closing line 1286, "so predicted-taken branches pay zero penalty": its own table row "yes, taken, not taken, 2" shows a predicted-taken branch paying 2. Read as "correctly predicted" it is true. Two readings: wording stop under E and F, listed for repair, no cap.
- **Figure note:** `l25-btb` panels (a) and (b) match ("Find the `No` branch leading to `Actual T` (red box, `2 cycles`)").

### A7. Quick Revision: Branch Predictors (line 1288)

**Recap line: pass.** Recall: all 13 items were taught (1 slot; 10 index bits; 80%; 90%; counter range and threshold; (m,n); bit formula; slide 21 answers; X and Y; 29K; selector rule; last seen target; 0, 2, 2, 0). Correctness: all right. Links: all nine anchors exist and land on the teaching section.

### Version A table

| Section | Score after caps | Lowest criterion | Caps and limits | Verdict |
| :- | :-: | :- | :- | :- |
| Static Techniques | 7.9 | A and E at 7 | E limit 7, F limit 8 | not a pass |
| 1-bit Predictor and BHT | 8.7 | E and F at 8 | F limit 8 | not a pass |
| 2-bit Predictor | 7.9 | C, E, F at 7 | replay limit (C, F 7), E limit 7 | not a pass |
| Correlating Predictors | 5.0 (8.3 before) | C at 7 | **wrong-fact cap 5.0** | not a pass |
| Tournament Predictors | 8.3 | A, C, D, E, G at 8 | C limit 8, G limit 8 | not a pass |
| Branch Target Buffer | 8.6 | E, F, G at 8 | G limit 8 | not a pass |
| Quick Revision | recap: pass | | | pass |

---

## 3. Version B, section by section

### B1. Static Techniques (lines 9 to 104)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Problem, idea, case, rule in that order: "When the branch is taken, part 12 throws that instruction away, so the cycle spent fetching it is lost. The delayed branch makes that cycle useful instead." The `add`/`beq` case comes before the three-source table. | None needed. |
| B | 9 | "$9 / 10 = 90\%$", "$1 / 10 = 10\%$". The solution has Given, Find, Method, lettered parts, Check and Answer; the check runs numbers: "let `$s2` = 1 and `$s3` = -1, with `$s4` = 5 before the code. The `add` makes `$s4` = 0". | Write the sum $1 + (-1) = 0$. |
| C | 8 | Reasons at each step ("In the slot, `add` would run after `beq` has read `$s4`"). Part (a) asks back the text's own contrast case ("Now suppose the first line were `add $s4, $s2, $s3`."). | Change the instruction in (a). |
| D | 9 | Slide wording in its own sentence with each word explained: "\"Statically\" means at compile time, before the program runs. \"Independent\" means the branch does not need that instruction's result." The MIPS answer gets a contrast (decision in MEM, three slots). | None needed. |
| E | 8 | Two stops: "part 12 throws that instruction away" (what is part 12?) and "ID" with no reminder of what it stands for. The slide slip sits in a bracket. | Name the stage once; drop "part 12". |
| F | 8 | Two repeats (below). | Cut the closing pair of sentences. |
| G | 9 | Note matches and asks for something real: "Find the two panels where the moved instruction now also runs on a path where it did not run before." | None needed. |

- **Limits:** F at most 8. **Score: 60/7 = 8.6. Caps: none. After: 8.6. Not a pass** (below 9.0).
- **Numbers:** all right.
- **Path check:** same as A1: from before legal and illegal (text), illegal again in question (a), target and fall-through in (b).
- **Claim check:** "exactly one instruction behind it has been fetched" backed (decision in ID). "Three instructions would then be fetched behind the branch" right (IF, ID, EX hold three). Idea box, "So the compiler puts an instruction there that must run on both paths anyway.": true for slide 3's case; the table that follows adds two sources that do not have to run on both paths, introduced as "When no instruction from before the branch fits" and labelled an addition. Holds with the condition the text gives.
- **Repeat scan:** (1) "Static methods fix the guess, or the delay slot filler, before the program runs." repeats the section opening. (2) Question (a) reruns the text's contrast case.
- **Delete test (10 sampled, 1 fails):** "The dynamic methods that follow let the hardware change its guess while the program runs." (a pointer forward).
- **Figure note against drawing:** amber dashed slot, amber arrows, `add`, `sub` at `L`, `or`: match.

### B2. The 1-bit Predictor and the Branch History Table (lines 106 to 171)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | "A static guess cannot follow a branch whose behaviour changes while the program runs." Then the table in plain words: "It is a small memory inside the processor with one entry per index." | Move the colour key out of the 1-bit paragraph. |
| B | 10 | Given, Find, Method, two narrated rows, ten rows with Why, one collected line ("$8 / 10 = 0.8 = 80\%$"), and a check by another route: "A 1-bit predictor misses exactly when a branch's outcome differs from its own previous outcome ... Two changes mean 2 misses". | None needed. |
| C | 8 | Reasons in every row ("miss: invert 0 to 1"). The section has no question; the shared entry is shown only as an index and is traced first in the next section. | Put a 1-bit question here. |
| D | 10 | Each point gains something: "Using those two bits would leave three of every four entries unused."; "A wrong hint costs one misprediction, but never a wrong result". Slide phrases stand in their own sentences. | None needed. |
| E | 8 | Two wording stops: "So the bit always equals the branch's last outcome." (see claim check) and "hit" and "miss" appear in the Method before any sentence says what they are. | "the last outcome recorded at that entry". |
| F | 9 | One home per idea; the closing line gives the general rule in a form the flow had not used. | None needed. |
| G | 8 | `l25-bht-indexing` note says "Start at the address bits above the branch" and "the blue bracket over $a_{11}$ to $a_2$"; in the drawing the bits are beside the branch and the bracket is under them. The loop note matches. | Fix the two position words. |

- **Limits:** C at most 8 (the shared-entry case is not fired with numbers in this section). **Score: 62/7 = 8.9. Caps: none. After: 8.9. Not a pass** (below 9.0).
- **Numbers:** index 4 for both addresses; 2 misses, 80%: right.
- **Path check:** hit, miss 0 to 1, miss 1 to 0: example. Shared entry: no trace here.
- **Claim check:** line 114, "So the bit always equals the branch's last outcome." The next paragraph gives the exception itself ("the bit **may have been set by a different branch instruction**"). Read as "the last outcome recorded at that entry" it is true and is what the inversion rule gives; read as "this branch's own last outcome" it fails for a shared entry. Two readings: wording stop under E, listed for repair, no cap. (A reader who takes only the second reading would cap this section at 5.0.) "three of every four entries unused" right. "never a wrong result" backed by the flush.
- **Redo test (changed input):** loop taken 4 times then not taken, start bit 1: one miss in the first run, two in each later run. Succeeds from the Method line.
- **Delete test (10 sampled, 0 fail).**
- **Figure notes:** `l25-one-bit-loop` (two rows, the bit before each iteration, red cells at 1 and 10 in both rows) matches. `l25-bht-indexing`: the two position words above.

### B3. The 2-bit Predictor (lines 173 to 474)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Problem ("One is at the exit and one at the start of the next run."), the slide's key idea, then the idea read on the table: "From 11, one not taken branch only moves the state to 10, which still predicts taken." The n-bit rules still come before n = 3. | Run n = 3 before the three rules. |
| B | 9 | Loop example with a check that names its own failure: "This fails if the exit arrow were misread as 11 to 01: the next run would then start with a miss." Counter question in grid form ("$5 - 1 = 4$"). The combined trace cells hold three items ("0, NT, miss") and the 1-bit side has no Why. | Split the combined table or add the 1-bit reason. |
| C | 8 | Every question takes a new path: the cold entry fires 00 to 01 and 01 to 11; the shared entry fires 00 on NT and 01 on NT. All eight arrows of the slide 7 machine are fired. A counter stopping at 0 is never fired. | One outcome that holds a counter at 0. |
| D | 10 | The key idea is tested, not copied: "The key idea holds from the two outer states, 11 and 00. From 10 or 01 a single miss is enough to change the guess." Caption slip, slide 10 slip and the slide's claim on averages all handled; the reason for n > 2 is labelled as not the slide's. | None needed. |
| E | 9 | Short sentences, one short form (NT) throughout. "warming up" and "cold entry" are explained only by context. | One clause for "cold". |
| F | 8 | Two repeats (below). | Keep the first telling of the two arrows; refer to index 4. |
| G | 9 | Notes match; things to find are tasks ("Find the loop arrow on 00 and name the outcome that keeps the state there."). Dashed arrows in the machine drawing are not explained. | Say dashed means taken. |

- **Limits:** C at most 8 (unfired exit); F at most 8. **Score: 62/7 = 8.9. Caps: none. After: 8.9. Not a pass** (below 9.0).
- **Numbers:** 1 miss, 90%; cold entry 4 and 4, then 2 and 1 per run, 50% and 75%; shared entry 5 of 6 (1-bit), 3 of 6 (2-bit), 1 separate; averages 11.25 and about 4.17; 4 against 3; 3-bit 4 misses, ends at 1: all right. The pitfall's case (10, NT, T: figure 10, 00, 01; counter 10, 01, 10) is right.
- **Branch table:**

| Arrow or rule | Worked example | Question |
| :- | :- | :- |
| 11 on T, 11 on NT, 10 on T | loop example | |
| 00 on T, 01 on T | | short loop, cold entry |
| 00 on NT, 01 on NT | | shared entry (c) |
| 10 on NT | pitfall box | figure against counter |
| Counter up, down, across the threshold, stop at 7 | | 3-bit question |
| Counter stops at 0 | | **never fired** |

- **Claim check:** "this loop never uses the two arrows where the counter differs" backed by the trace. "No program gains more than 1 point." backed by the change table. "A 2-bit entry changes its guess only after a run of outcomes against it" agrees with the earlier sentence about 10 and 01, since those states are entered by one outcome against.
- **Repeat scan:** (1) the two arrows where counter and figure differ are told at line 196 and again at line 403 in the same form ("The counter moves 10 to 01 and 01 to 10, where the figure jumps to 00 and 11."). (2) Index 4 of the two addresses is worked in the text of the section before and again in question (a). The pitfall is the mistake view and the question the practice view.
- **Redo test (changed input):** figure and counter on T, T, NT from 00: figure 01, 11, 10 (2 misses, then a miss on NT); counter 01, 10, 01. The table and the three rules are enough. Succeeds.
- **Figure notes:** `l25-two-bit-fsm` (amber arrows 10 to 00 and 01 to 11), `l25-accuracy-2bit` (violet and grey, three benchmarks one point shorter), `l25-n-bit-counter` (amber boxes 4 to 7, loop on 7): all match.

### B4. Correlating Predictors (lines 476 to 848)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | (m,n) grows out of the case just run: "For the (1,1) predictor, $m = 1$ gives $2^1 = 2$ predictors, X and Y, each of $n = 1$ bit." The bit rule is derived in words before the formula box. | None needed. |
| B | 9 | Checks take another route: "Argue from the code instead of the table ... So b2's Y half only ever sees T, and its X half only ever sees NT." The slide 14 and slide 15 tables have no Why column, and the slide 15 table is 13 columns wide. | One row per branch execution with a Why column. |
| C | 7 | The first question adds a "why" part with a chain and a wrong answer ("Adding a correlation bit can only help."). The size question reruns slide 21's three paths with other numbers, as in A. | New-path size question. |
| D | 9 | The eqntott code gets a line table and two runs ("Now start with `aa` = 5 and `bb` = 2 ... so b3 is not taken."). Legend slip, `DSUB` comment and the two meanings of "entries" handled. Slide 15's own labels T1 and T2 are not in the text. | Name T1 and T2 once. |
| E | 9 | Plain: "The BHT is then indexed by joining two things". "warmed up" is not defined; $\log_2$ first appears in a solution's Method. | One clause each. |
| F | 8 | Two repeats (below). | Refer to the 8K result. |
| G | 9 | Notes match; "Find the one cell where the blue row and the blue column meet". | None needed. |

- **Limits:** F at most 8. **Score: 60/7 = 8.6. Caps: none. After: 8.6. Not a pass** (C below 8).
- **Numbers:** 8 of 8; 2 misses; question 4 and 5; 8 patterns; 64 counters; 8192, 128, 1024, 10; 16 384, 1024, 12; $18 - 6 = 12$: all right.
- **Path check:** as A4. The "why" part (d) asks for an argument the text has not made.
- **Claim check:** "It is never worse." (against the 4096-entry column) backed by the table. "**often** outperforms" keeps the hedge and names the two exceptions. "Once Y has been set to T, b2 cannot miss." backed by the argument before it. "Some branches cannot be predicted from their own past" is an existence claim and holds for b3 of slide 12.
- **Repeat scan:** (1) "$4096 \times 2 = 8192$ bits" at line 736 and again as step 1 of the size card. (2) Size question, same drill.
- **Redo test (changed input):** `d` = 0, 2, 0, 2 from NT/NT, previous branch not taken: two hits, two misses, then all hits; 2 misses. The Method line is enough. Succeeds.
- **Figure notes:** `l25-one-one-predictor` (Table X, Table Y, "last branch result"), `l25-mn-predictor` (16 rows, GHR 10), `l25-accuracy-correlating` (violet, grey, amber; matrix300 all 0): all match.

### B5. Tournament Predictors (lines 850 to 1131)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Slide 22's motivation, the idea, then "Think of it like this: two advisers each give a guess for every branch." The 10-bit history gets a case: "Each of its 10 positions in the loop has a different 10-bit history, so each picks its own counter." The selector table still comes before its plain rule. | Plain rule before the table. |
| B | 8 | Sizes one operation per line. In the trace, one step line holds five results: "LHT row 4: shift 011 left and append 1, giving 111. LPT row 3: 10 counts up to 11. GPT row 6: 10 counts up to 11. GHR: 110 shifted, with 1 appended, gives 101. CPT row 6: ... stays 01." The check is strong: "The last column shows 11 changes. Nine of them sit in rows a branch used". | One update per line. |
| C | 8 | Question (b) changes one input and fires a counter stop and a pair-10 result: "LPT row 2: 11 is already the top, so it stays 11." A selector move toward local is never fired. | A branch that moves the selector on pair 10. |
| D | 9 | The oddities are analysed, not only flagged: "A right shift with the new bit entering on the left would give 000 here, but 101, not 111, on slide 30. So no single shift explains both slides." And: "With the slide 7 figure, 01 on a taken branch would jump to 11, not 10." Slide 23's "bit i" and "180K transistors" are restated only. | An instance for bit i. |
| E | 9 | One stop: "one strong and one weak of each" with no word on what strong and weak mean. "From slide 28 on, the rows used are printed in red." (slide 27 already prints three of them in red). | Define strong and weak; say slide 27. |
| F | 9 | One home per idea. | None needed. |
| G | 9 | The example drawing stands before the walk; every state-changing step links its slide; the end table has a Why column. Text, table and drawing use several names for one table ("selector", "choice table", "choice counters", "Choice predict", CPT). | One name, mapped once. |

- **Limits:** C at most 8 (unfired branch). **Score: 61/7 = 8.7. Caps: none. After: 8.7. Not a pass** (below 9.0).
- **Numbers:** 29K, 29 696; 12K, 40K, 40 960; all three branches and the end table match slides 27 to 36; question (a) and (b) (`LHT` 101, `LPT` row 2 stays 11, `GPT` row 5 = 01, GHR 011, `CPT` row 5 = 11); the 11, 9 and 2 of the check; slide 37, 38 and 39 values: all right.
- **Branch table:** pair 11 (branches 1, 2), pair 01 with a move (branch 3), pair 00 (question a), pair 10 at the strong state (question b), counter stop at 11 (question b). A pair-10 move and a stop at 00: never fired.
- **Claim check:** "in three places" counted: three. "eqntott is the only program that uses the global predictor most" backed (63%; next is spice at 45%). "At every size shown, the tournament predictor has the lowest misprediction rate." backed. "The black arrows on slide 26 ... do not point at the rows any branch uses": loose; two of the fixed lines happen to start at rows branch 3 uses. Wording, no cap (A has the same sentence in other words).
- **Redo test:** question (b) reworked by script from the section's rules: matches.
- **Figure notes:** `l25-alpha-tournament` (panel a left to right, arrow 01 leaving weak "use 1"), `l25-tournament-example` (row 4, 011 to row 3, GHR 110 to row 6, CPT 01 to the multiplexor), `l25-accuracy-tournament` (amber and grey equal on tomcatv), `l25-accuracy-size` (2.7% at 128 Kbits): all match.

### B6. The Branch Target Buffer (lines 1133 to 1221)

| Criterion | Score | Reason and evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | "A correct \"taken\" guess is not enough on its own ... Every predictor so far gives only a direction: taken or not taken." | A two-address case. |
| B | 9 | Given as a table; "$0.9 \times (1 - 0.9) = 0.9 \times 0.1 = 0.09$"; a check by counting: "Count per 1000 branches ... $90 + 60 = 150$ penalised branches at 2 cycles". | Write $900 \times 0.1 = 90$ and $100 \times 0.6 = 60$. |
| C | 9 | The drawing is walked as three paths with a reason each; the question fires all four cases. | None needed. |
| D | 9 | Honest about what the slide leaves out: "The slide gives 2 cycles without saying how they arise"; "That timing point is a standard fact the slide's drawing implies rather than states." | None needed. |
| E | 8 | "The BTB is read in IF" and "before ID has decoded": IF and ID are never spelled out in this part. | Spell both once. |
| F | 9 | No repeat found. | None needed. |
| G | 8 | The drawing comes after the lines that describe it and after the penalty table. The note matches. | Move the drawing up. |

- **Limits:** G at most 8. **Score: 61/7 = 8.7. Caps: none. After: 8.7. Not a pass.**
- **Numbers:** 0.09, 0.06, 0.30, 1.06, 150, 300: right.
- **Claim check:** "The two 2 rows are the cases where the wrongly fetched instructions must be flushed." backed by the table. Closing line holds.
- **Figure note:** `l25-btb` (comparators under each tag, OR gate, two red ends in panel b) matches; the drawing does not show the comparators driving the target multiplexor, which the text says they do.

### B7. Quick Revision: Branch Predictors (line 1223)

**Recap line: pass.** Recall: all 12 items were taught. Correctness: all right. Links: all eight anchors exist. One note for repair, not a failure: the item with 80% and 90% links only to the 2-bit section, which states both numbers but teaches only the 90%.

### Version B table

| Section | Score after caps | Lowest criterion | Caps and limits | Verdict |
| :- | :-: | :- | :- | :- |
| Static Techniques | 8.6 | C, E, F at 8 | F limit 8 | not a pass |
| 1-bit Predictor and BHT | 8.9 | C, E, G at 8 | C limit 8 | not a pass |
| 2-bit Predictor | 8.9 | C, F at 8 | C limit 8, F limit 8 | not a pass |
| Correlating Predictors | 8.6 | C at 7 | F limit 8 | not a pass |
| Tournament Predictors | 8.7 | B, C at 8 | C limit 8 | not a pass |
| Branch Target Buffer | 8.7 | E, G at 8 | G limit 8 | not a pass |
| Quick Revision | recap: pass | | | pass |

Neither part passes: no teaching section of either version reaches 9.0.

---

## 4. Head-to-head

### 4.1 Section by section

| Section | A | B | Better |
| :- | :-: | :-: | :- |
| Static Techniques | 7.9 | 8.6 | B |
| 1-bit Predictor and BHT | 8.7 | 8.9 | B |
| 2-bit Predictor | 7.9 | 8.9 | B |
| Correlating Predictors | 5.0 (8.3 before the cap) | 8.6 | B |
| Tournament Predictors | 8.3 | 8.7 | B |
| Branch Target Buffer | 8.6 | 8.7 | B, by a hair |
| Quick Revision | pass | pass | tie |

### 4.2 Readability: B wins, clearly

1. **Order.** B meets the problem before the rule. B line 15: "When the branch is taken, part 12 throws that instruction away, so the cycle spent fetching it is lost. The delayed branch makes that cycle useful instead." and its `add`/`beq` case comes before the table. A puts the rule table first, with cells such as "Running the moved instruction is harmless when the branch is not taken: its destination register is overwritten before being read on the fall-through path, and it raises no unwanted exception." (A line 28).
2. **Plain words and one name.** B line 112: "Every MIPS instruction is 4 bytes long and starts at a multiple of 4, so $a_1 a_0$ is always 00. Using those two bits would leave three of every four entries unused." A line 92: "Bits $a_1$ and $a_0$ are skipped because MIPS instructions are 4 bytes long and word-aligned". A also writes not taken two ways (`N` 55 times, `NT` 44 times), once inside one Method: "subtract 1 on `N`" and "`0` for `NT`" (A line 1039). B uses NT only.
3. **Turns the reader can follow.** B line 854: "Think of it like this: two advisers each give a guess for every branch. You keep a score of which adviser has been right for that branch lately." A line 911 gives the slide's sentence: "it uses two predictors, one based on global information and one based on local information, and combines them with a **selector** (choice predictor)."

Where A reads better: its slide 15 trace has one row per branch execution with a Why column ("Prev `T` picks `Y = NT`; hit", A lines 657 to 666) against B's 13-column table (B lines 606 to 611); and A writes each tournament update on its own line (A lines 1048 to 1052) where B packs five into one step (B line 986).

### 4.3 Correctness: B wins, clearly

Every number is right in both. The difference is in sentences.

1. A line 803 mislabels a benchmark: "integer and circuit programs with correlated branches: ... `spice` and `fpppp` from 9% to 6%". `fpppp` is FP on slide 8 and in A's own tables. B line 755 states only what the table shows: "It is never worse." and "The biggest gain is eqntott: $18 - 6 = 12$ points".
2. A line 526 says too much: "so it misses whenever one branch's outcome is decided by other branches that just ran." B line 478 keeps to an existence claim: "Some branches cannot be predicted from their own past".
3. B tests the slides where A asserts. B line 1010: "The LPT update in step 5 also shows that the slides count here. With the slide 7 figure, 01 on a taken branch would jump to 11, not 10." A line 1039 only says "update LPT and GPT as 2-bit saturating counters" after promising at line 249 to "follow Slide 7's figure whenever tracing the 2-bit predictor". B's checks also name what would make them fail (B line 222); A's 2-bit check re-tells the working (A line 285).

### 4.4 Coverage: B wins, slightly

Neither version misses a source point. B explains more of them; A has a little more raw detail in two places.

1. Slide 22's first bullet. B line 852: "Correlating predictors were introduced because the 2-bit local predictor failed on some important branches, and adding global information improved them." A's tournament section does not place it.
2. Slide 24's "patterns of 10 branches". B line 880 runs it on the loop: "the history \"nine taken\" picks a counter that has learned \"not taken next\", and the exit is predicted too." A line 937 restates: "which lets the predictor discover repeating local patterns up to 10 branches long."
3. Slide 12. B gives a line table and a second run ("Now start with `aa` = 5 and `bb` = 2", B line 523); A runs one case.

For A: it names slide 15's T1 and T2 (A lines 628 and 629; B does not), lists six parts of slide 41's drawing (A lines 1219 to 1226), and gives the start of each slide 39 curve ("starts near 9% at very small sizes", A line 1193).

### 4.5 Every factual or numerical error

No numerical error in either version.

**Version A**

| Line | Sentence | Verdict |
| :-: | :- | :- |
| 803 | "The biggest wins occur on integer and circuit programs with correlated branches: ... `spice` and `fpppp` from 9% to 6%" | Wrong fact (`fpppp` is FP). Caps A4. |
| 526 | "so it misses whenever one branch's outcome is decided by other branches that just ran" | Needs a condition ("can miss"). Counts with the cap on A4. |
| 530 | "In real programs, branches rarely act in isolation." | Stronger than the slide's "many a times"; not backed. Repair. |
| 1286 | "so predicted-taken branches pay zero penalty" | Two readings; the literal one is contradicted by the table row "yes, taken, not taken, 2". Wording stop, repair. |
| 227 | "must be wrong twice in a row before the predicted direction changes" | Holds unless the entry starts in 10 or 01. Add the condition. |
| 51 | "More accurate than one global rule" | True, not backed on the page. Thin spot. |

**Version B**

| Line | Sentence | Verdict |
| :-: | :- | :- |
| 114 | "So the bit always equals the branch's last outcome." | Two readings; false for a shared entry, which the next paragraph introduces. Wording stop, repair. |
| 966 | "From slide 28 on, the rows used are printed in red." | Imprecise: slide 27 already prints three of the four in red. Repair. |
| 966 | "they do not point at the rows any branch uses" | Loose: two fixed lines start at rows branch 3 uses. Repair. |
| 121 | "Start at the address bits above the branch" (figure note) | The bits are beside the branch in the drawing. Repair. |

### 4.6 Slide points missing or unexplained

Missing: none in either version.

| Point | A | B |
| :- | :- | :- |
| Slide 22, motivation for correlating predictors | not placed in the tournament section | explained |
| Slide 15, labels T1 and T2 | given | not in the text |
| Slide 23, "ith bit is 0" | restated | restated |
| Slide 25, "~180K transistors" | restated | restated |
| Slide 10, "no significant improvement" for n > 2 | restated | reason given, labelled as not the slide's |
| Slide 42, where the 2 cycles come from | called an assumption, no reason | says the slide gives none |
| Slides 30 to 36, counter step in the LPT | used, not pointed out | pointed out |
| Slide 41, "Branch Direction Predictor" | never tied to the earlier predictors | "any of the predictors above" |
| Slide 39, start of each curve | given | not given |

### 4.7 Verdict

**Version B is the one the student learns from better, by a clear margin.** It is ahead in all six teaching sections (by 0.1 to 1.0 before caps, and by 3.6 in Correlating Predictors, where A carries a wrong-fact cap). B puts the problem and a small case before each rule, keeps one short form for each thing, explains the slide's own words, tests the slides where they are odd, and writes checks that could fail. A's numbers are just as right and its long traces are sometimes laid out better, but it reads closer to the slides, uses terms before defining them, replays a worked trace as a question, and has one false label and three sentences that say more than its own tables show. Neither version passes: no section of either reaches 9.0, so B needs another round before any section is called passing.

**Top 5 fixes for B**

1. **Give the size question a new path (Correlating, C is 7).** Parts (a), (b), (c) rerun slide 21's three cases with other numbers. Ask instead for something the cases did not do, for example "an 8K-bit budget and 9 address bits: how large can m be?", or two designs compared at one budget.
2. **Fire the branches nothing fires.** A counter that stops at 0 (2-bit section); a selector that moves on pair 10 (Tournament); and one 1-bit question inside the 1-bit section, which now has none.
3. **Repair the four wording stops.** Line 114: "So the bit always equals the last outcome recorded at that entry." Line 966: red starts on slide 27. Line 121: the address bits are beside the branch. Lines 15 and 1154: drop "part 12" and spell out IF and ID once; say what strong and weak mean at line 862.
4. **Cut the three repeats.** The two arrows where counter and figure differ (told at line 196 and again at line 403); index 4 of the two addresses (text, then question (a)); $4096 \times 2 = 8192$ (line 736, then step 1 of the size card). Keep the first telling and refer to it by name.
5. **Lay the long traces out one result per line.** Split the update steps of the tournament walk (line 986 and its two partners) into one line per table; turn the 13-column slide 15 table into one row per branch execution with a Why column, as A does; add a Why column to the slide 14 table; move the BTB drawing above the lines that describe it, and put the selector's plain rule before its table.
