# Outline: part13, L25 slides 1 to 43 (prefix `l25-`)

Writer: read `outlines/READABILITY.md`, this outline, then the brief (sections 3, 4, 4a, 5, 6, 7, 8, 9). Topics: t46 to t50. Fixed ids to create exactly: `l25-two-bit-predictor` (slide 7), `l25-correlating-predictors` (slides 11 to 21). Part12 already curates control hazard, predict branch-not-taken, flush, branch misprediction penalty, IF.Flush: link `l21b-pipelined-hazards` or `l21b-branch-in-id` and name them in a clause; do not define them again.

Deck: `Lec-25-27 Branch Predictors.pdf`. Read from the images: slide 7 (state diagram), 8, 9, 20, 37 to 39 (charts), 14, 15 (tables), 17 to 19, 23 (selector diagram), 26 to 36 (tournament walk), 41, 42 (BTB). In the text file the multiplication signs of slide 21 and the `≤`, `≥` of slide 10 are lost.

Page A is not linkable. Restate where used: the delayed branch of Lecture 18 (the instruction after a branch always runs), and the 5 stage pipeline. From page B part12 (linkable): the branch is decided in ID with one cycle of penalty (`l21b-branch-in-id`).

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Branch Predictors | `l25-branch-predictors` | 1 (heading), 2 (lone before the second opening paragraph) | t46 |
| `##` Static Techniques | `l25-static-techniques` | 3 | t46 |
| `###` The Delayed Branch | `l25-delayed-branch` | 3 | t46 |
| `###` Static Prediction | `l25-static-prediction` | 4 | t46 |
| `##` The 1-bit Predictor and the Branch History Table | `l25-one-bit-predictor` | 5 (heading), 6 (lone) | t47 |
| `##` The 2-bit Predictor | `l25-two-bit-predictor` (fixed) | 7 | t47 |
| `###` How Well a 2-bit Buffer Predicts | `l25-two-bit-accuracy` | 8 (heading), 9 (lone) | t47 |
| `###` n-bit Counters | `l25-n-bit-counters` | 10 | t47 |
| `##` Correlating Predictors | `l25-correlating-predictors` (fixed) | 11 | t48 |
| `###` Why Branches Correlate | `l25-why-correlate` | 11 (heading), 12 (lone) | t48 |
| `###` Ignoring the Correlation | `l25-ignoring-correlation` | 13 (heading), 14 (lone) | t48 |
| `###` A (1,1) Predictor | `l25-one-one-predictor` | 15 | t48 |
| `###` (m,n) Predictors and the Global History Register | `l25-mn-predictors` | 16 (heading), 17, 18, 19 (lone each) | t48 |
| `###` Accuracy of Correlating Predictors | `l25-correlating-accuracy` | 20 | t48, t49 |
| `###` Counting the Bits of a BHT | `l25-bht-size` | 21 | t48 |
| `##` Tournament Predictors | `l25-tournament-predictors` | 22 | t49 |
| `###` The Alpha 21264 Tournament Predictor | `l25-alpha-21264` | 23 (heading), 24, 25 (lone each) | t49 |
| `###` A Worked Tournament Example | `l25-tournament-example` | 26 (heading), 27 to 36 (lone markers per branch, see plan) | t49 |
| `###` Which Predictor Wins, and How Accurate | `l25-prediction-accuracy` | 37 (heading), 38, 39 (lone each) | t49 |
| `##` The Branch Target Buffer | `l25-branch-target-buffer` | 40 (heading), 41, 42 (lone each) | t50 |
| `##` Quick Revision: Branch Predictors | `l25-rev-branch-predictors` | none | |

- Skips: none new (L25-43 is in notes.json).

## Section plans

### `#` l25-branch-predictors (slides 1, 2)

- Question for the reader: part12 showed that a branch costs a cycle whenever the guess is wrong; how can the guess be made better?
- Opening (C1): one sentence on the cost (link `l21b-branch-in-id`), one on the idea: remember what each branch did before.
- Lone `{slides:L25-2}`: the agenda in words: static techniques, dynamic predictors (1-bit, 2-bit, n-bit), correlating predictors, tournament predictors, the branch target buffer.

### `##` l25-static-techniques, `###` l25-delayed-branch (slide 3)

- Question: can the compiler hide the branch delay instead of guessing?
- Restate (page A, Lecture 18) in two sentences: the instruction after a branch always runs; the compiler fills that **branch delay slot** with an independent instruction.
- Slide 3 points: the compiler schedules statically; the delay slot instruction always executes, taken or not (slide's wording "is always executes" is a slip for "always executes").
- Answer the slide's question "How many branch delay slots for MIPS?": one, because the branch is decided in ID and one instruction has been fetched behind it by then (link `l21b-branch-in-id`).
- Addition (labelled; the brief's must-exist diagram): the three places a filler can come from: (a) from before the branch (always safe if the branch does not depend on it); (b) from the branch target (useful when the branch is usually taken; safe only if the moved instruction's result is not needed on the fall-through path); (c) from the fall-through path (useful when usually not taken; safe only if harmless on the taken path).
- Small case for (a): `add $s1, $s2, $s3` then `beq $s4, $zero, L`: `add` writes `$s1`, the branch reads `$s4`: move `add` into the slot. Contrast: `add $s4, ...` could not move, because `beq` needs its result.
- Diagram `l25-delay-slot-choices`: three small code panels (from before, from target, from fall-through) with the moved instruction and the slot marked. Label as the notes' drawing (slide 3 has no figure).

### `###` l25-static-prediction (slide 4)

- Question: what can be guessed with no run-time information?
- Ideas: static prediction ignores the branch's run-time history. Simplest: always taken, or always not taken (part12's predict not taken is the second; reference). More complex: decided at compile time by analysing the program (slide 38 later calls a version of it "profile-based": the branch's behaviour in an earlier run).
- Small case: a loop branch at the bottom of a loop taken 9 times then not taken: always taken guesses 9 of 10 right; always not taken 1 of 10.
- Takeaway for `##`: static methods fix the guess before the program runs; dynamic ones change it as the program runs.

### `##` l25-one-bit-predictor (slides 5, 6)

- Question: how can hardware remember what each branch did last time?
- Define **branch history table** (BHT, also branch prediction buffer, slide's terms): a small memory indexed by low bits of the branch's address. Slide 5: 1K entries, 10-bit index from address bits $a_{11}$ to $a_2$. Derive: $2^{10} = 1024$ = 1K. Why skip $a_1 a_0$: instructions are 4 bytes, word aligned, so those two bits are always 0.
- Define **prediction bit** (history bit): 1 = last taken, 0 = last not taken; predict the same again; if wrong, invert the bit.
- Slide 6 note kept: the bit may have been set by another branch with the same low address bits; it is only a hint. Small case with numbers: 0x0040 0010 and 0x0040 1010 have the same bits 11 to 2 (index 4): both use one entry. Keep the full trace for question l25-q-aliasing.
- Lone `{slides:L25-6}`: worked example (Recipe N), slide's own: loop branch taken 9 times, then not taken once; only this branch uses its bit.
  - Given: the outcome list; bit 0 at the start (left by the previous exit).
  - Working: iteration 1: predict 0, actual taken: miss, bit becomes 1. Iterations 2 to 9: predict 1, taken: hit (8 hits, written as one line each or a grid row per iteration). Iteration 10: predict 1, not taken: miss, bit becomes 0.
  - Collected: 2 misses, 8 hits; accuracy $8 / 10 = 80\%$ (slide's answer).
  - Why (slide asks "Why?"): the exit flips the bit to 0, so the next run's first iteration is wrong too.
  - Check: the next run starts with bit 0 again, so every run repeats the same 2 misses.
- Diagram `l25-bht-indexing`: the branch address bits, bits 11 to 2 feeding a 1K-entry table of 1-bit entries. Redraws slide 5.
- Widget: `:::widget branch-predictor preset=l25-6`. Try-line idea: watch the two misses in each run and where the bit flips.

### `##` l25-two-bit-predictor (slide 7)

- Question: can one unusual outcome (the loop exit) be kept from spoiling the next guess?
- Key idea (slide): the prediction must be wrong twice before it changes.
- Define the four states on slide 7 by their labels: 11 and 10 predict taken; 01 and 00 predict not taken. Then the arrows exactly as the slide draws them (a table: state, on taken, on not taken): 11: taken stays 11, not taken to 10; 10: taken to 11, not taken to **00**; 01: taken to **11**, not taken to 00; 00: taken to 01, not taken stays 00.
- Warning in place: this is not a plain up-down counter. A counter would go 10 to 01 on not taken and 01 to 10 on taken. The slide's figure jumps 10 to 00 and 01 to 11. These notes follow the slide's figure (the widget's `fsm=slide`); question l25-q-fsm-vs-counter shows a case where the two differ.
- Worked example (slide asks it): the same loop, state 11 at the start of a run.
  - Iterations 1 to 9: predict taken, taken: hits, state stays 11.
  - Iteration 10: predict taken, not taken: miss, state 10.
  - Next run, iteration 1: state 10 predicts taken: hit, state 11.
  - Collected: 1 miss per run; accuracy $9 / 10 = 90\%$.
  - Check: against the 1-bit result, the one miss saved is the first iteration, because state 10 still predicts taken.
- Diagram `l25-two-bit-fsm`: the four states with the slide's arrows (the 10 to 00 and 01 to 11 arrows drawn as on the slide). Redraws slide 7.
- Widget: `:::widget branch-predictor preset=l25-7`. Try-line idea: switch `fsm` to `counter` and check that this loop gives the same 2 misses.

### `###` l25-two-bit-accuracy (slides 8, 9)

- Question: how good is a 2-bit buffer on real programs, and does a bigger one help?
- Given (Markdown table, SPEC89, misprediction frequency in %): nasa7 1, matrix300 0, tomcatv 1, doduc 5, spice 9, fpppp 9, gcc 12, espresso 5, eqntott 18, li 10 (4096 entries); unlimited entries: 0, 0, 0, 5, 9, 9, 11, 5, 18, 10.
- Wording note: slide 8's caption says "prediction accuracy" but its bars are misprediction frequencies (axis label). Accuracy is 100% minus the bar.
- Slide claim "accuracy is lower for integer programs (gcc, espresso, eqntott, li) than for FP": hold it to the data. Average misprediction integer $(12 + 5 + 18 + 10)/4 = 45/4 = 11.25\%$; FP $(1 + 0 + 1 + 5 + 9 + 9)/6 = 25/6 = 4.17\%$. Not every pair: espresso (5%) equals doduc and beats spice and fpppp (9%). Say "on average".
- Lone `{slides:L25-9}`: going from 4096 entries to unlimited changes at most 1 point (nasa7, tomcatv, gcc): a bigger buffer does not help much. Reason (C2 level): the misses come from branch behaviour a 2-bit counter cannot follow, not from lack of space.
- Diagram `l25-accuracy-2bit`: grouped bar chart of the two series. Redraws slides 8 and 9 (slide 8 is the 4096 series).

### `###` l25-n-bit-counters (slide 10)

- Question: would more bits per entry help further?
- Define **n-bit counter**: a value $X$ with $0 \le X \le 2^n - 1$; taken adds 1, not taken subtracts 1, both saturating; predict taken when $X \ge 2^{n-1}$.
- Instance: $n = 3$: $X$ from 0 to 7, threshold $2^{2} = 4$: values 4 to 7 predict taken.
- Erratum in place: slide 10 says "increment ... to a max of $2^n$". The counter holds at most $2^n - 1$ (its own first line), so the maximum is $2^n - 1$: for $n = 3$, 7, not 8.
- Note: a 2-bit counter is the $n = 2$ case (threshold 2); the slide 7 figure differs from it only on the two arrows named above.
- Slide's last point, kept at its strength: studies show no significant gain for $n > 2$, so most systems use 2 bits.
- Diagram `l25-n-bit-counter`: a number line 0 to 7 for $n = 3$, the threshold at 4, the taken half shaded. Notes' drawing for slide 10.

### `##` l25-correlating-predictors, `###` l25-why-correlate (slides 11, 12)

- Question: what if a branch's outcome depends on other branches, not on its own past?
- Slide 11 ideas: 2-bit predictors use one branch's own recent behaviour; often one branch depends on others; define **correlating predictor** (also two-level predictor): uses the behaviour of other branches, global information; example of 3 earlier branches B1 to B3: $2^3 = 8$ possibilities, 000 to 111.
- Lone `{slides:L25-12}`: the eqntott code and its MIPS64 version (code block; say the deck writes MIPS64 names `DSUBUI`, `BNEZ`, `BEQZ`; `aa` in R1, `bb` in R2). Branches b1 (taken when `aa != 2`), b2 (`bb != 2`), b3 (`aa == bb`). Key idea: if b1 and b2 are both not taken, both `aa` and `bb` became 0, so b3 is taken. Show it with values: `aa` = 2, `bb` = 2: b1 not taken, `aa` = 0; b2 not taken, `bb` = 0; `aa - bb` = 0, so `BEQZ` b3 is taken.

### `###` l25-ignoring-correlation (slides 13, 14)

- Given: slide 13's code: `if (d == 0) d = 1; if (d == 1) ...`; MIPS: b1 `BNEZ R1, L1` (taken when `d != 0`), b2 `BNEZ R3, L2` with `R3 = d - 1` (taken when `d != 1`). Slide 13's table (initial d, b1, d before b2, b2) as a Markdown table: 0: not taken, 1, not taken; 1: taken, 1, not taken; 2: taken, 2, taken.
- Lone `{slides:L25-14}`: worked trace, 1-bit predictor per branch, both start not taken, d alternating 2, 0, 2, 0. Table columns: d, b1 prediction, b1 action, b1 new, b2 prediction, b2 action, b2 new, as on slide 14. Narrate the first two rows: d = 2: b1 predicts NT, is T: miss, bit T; b2 predicts NT, is T: miss, bit T. d = 0: b1 predicts T, is NT: miss; b2 predicts T, is NT: miss.
  - Collected: 8 predictions, 8 misses: 100% misprediction (slide).
  - Check: each branch alternates T, NT, so a "same as last time" guess is always wrong.
- Widget: `:::widget branch-predictor preset=l25-14`.

### `###` l25-one-one-predictor (slide 15)

- Define the slide's notation X/Y before the table: each branch has two 1-bit predictors; X is used when the previous branch in the program was not taken, Y when it was taken. The contents belong to the branch; the previous branch's outcome only chooses which one is read.
- Worked trace (slide 15's table; start NT/NT; assume the branch before the first b1 was not taken, as the slide's first row implies). Columns as slide 15 plus "previous branch" and "used". Narrate rows 1 and 2:
  - d = 2, b1: previous NT, uses X = NT; actual T: miss; new T/NT. b2: previous (b1) T, uses Y = NT; actual T: miss; new NT/T.
  - d = 0, b1: previous (b2) T, uses Y = NT; actual NT: hit. b2: previous (b1) NT, uses X = NT; actual NT: hit.
  - d = 2: b1 uses X = T, hit; b2 uses Y = T, hit. d = 0: b1 uses Y = NT, hit; b2 uses X = NT, hit.
  - Collected: misses only in the first iteration (2 of 8), as the slide says. The slide marks the used half in red.
- Diagram `l25-one-one-predictor`: one branch's two 1-bit predictors, X and Y, with the previous outcome choosing one. Redraws the idea of slide 15.
- Widget: `:::widget branch-predictor preset=l25-15`. Try-line idea: compare the misses with the `l25-14` run.
- Pitfall: "the correlation bit is this branch's own last outcome": no, it is the previous branch in the program (for b1, that is b2 of the previous iteration).

### `###` l25-mn-predictors (slides 16 to 19)

- Define **(m,n) predictor** (slide 16): uses the outcomes of the last $m$ branches to choose one of $2^m$ predictors, each an $n$-bit predictor. The (1,1) above is $m = 1$, $n = 1$. Define **global history register** (GHR): an $m$-bit shift register; the newest outcome shifts in, the oldest shifts out. Index: low address bits joined with the $m$ history bits select one $n$-bit entry.
- Lone `{slides:L25-17}`: a (2,2) predictor: four 2-bit tables (one column each), $2^k$ rows selected by $k$ address bits; the 2-bit history picks the column.
- Lone `{slides:L25-18}`: (2,1): $2^2 = 4$ predictions, each 1 bit.
- Lone `{slides:L25-19}`: (2,2) with 64 total entries: 6-bit index = 2 history bits + 4 address bits; $2^4 = 16$ rows; $16 \times 4 = 64$ entries. Names note (brief): "entries" here counts 2-bit counters (64); on slide 21 "entries" counts rows selected by the address. These notes say **rows** for the address-selected entries (slide 21's sense) and **counters** for the total; say so once here.
- Diagram `l25-mn-predictor`: $2^m$ columns, rows selected by address bits, the GHR choosing the column, drawn for (2,2) with 16 rows. Redraws slides 17 and 19.

### `###` l25-correlating-accuracy (slide 20)

- Given (table): the three series per benchmark (same order as slide 9): 4096-entry 2-bit 1, 0, 1, 5, 9, 9, 12, 5, 18, 10; unlimited 2-bit 0, 0, 0, 5, 9, 9, 11, 5, 18, 10; 1024-entry (2,2) 1, 0, 1, 5, 6, 6, 11, 4, 6, 5 (% mispredictions).
- Equal size check: $4096 \times 2 = 8192$ bits; $1024 \times 4 \times 2 = 8192$ bits.
- Slide claim: the (2,2) beats the 2-bit with the same bits and "often" beats the unlimited one: eqntott 18 to 6, li 10 to 5, spice and fpppp 9 to 6; ties on nasa7 to doduc. Keep "often".
- Note: the slide's title legend and the bottom legend give the red and green bars opposite meanings; the numbers above follow the bottom legend, which agrees with slide 9.
- Diagram `l25-accuracy-correlating`: the three-series bar chart. Redraws slide 20.

### `###` l25-bht-size (slide 21)

- Formula first stated in words, then: total bits $= 2^m \times n \times$ (rows selected by the address).
- Worked example (three cases, verified, brief section 7):
  1. (0,2), 4K rows: $2^0 \times 2 \times 4096 = 1 \times 2 \times 4096 = 8192$ bits = 8K. (Derive $4\text{K} = 4 \times 1024 = 4096$.)
  2. (2,2), 16 rows: counters $2^2 \times 16 = 4 \times 16 = 64$; bits $64 \times 2 = 128$. Erratum: the slide writes "64 × 2 = 128" without the $4 \times 16 = 64$ step; show it.
  3. (2,2), 8K bits: rows $= 8192 / (2^2 \times 2) = 8192 / 8 = 1024$ = 1K; address bits $\log_2 1024 = 10$.
  - Check: case 2 equals slide 19's 64 counters, so 128 bits; case 3 times back: $4 \times 2 \times 1024 = 8192$.
- Widgets: `:::widget branch-predictor preset=l25-21a` (one placement; the try-line names `l25-21b` and `l25-21c` as inline links `#try:branch-predictor?preset=l25-21c`).
- Takeaway for `##`: correlation spends bits on history instead of more rows, and on these benchmarks it wins.

### `##` l25-tournament-predictors (slide 22), `###` l25-alpha-21264 (slides 23 to 25)

- Question (slide 22): local 2-bit predictors fail on some important branches and global ones help; why not keep both and pick per branch? Define **tournament predictor**: one global and one local predictor, and a selector.
- Slide 23: selector = 4K 2-bit counters; global predictor 4K entries indexed by the last 12 branch outcomes ($2^{12} = 4096$), each a 2-bit predictor; the 12-bit pattern's bit i is 1 when the i-th prior branch was taken.
- Selector diagram (slide 23) read with names defined first: the pair on each arrow is (predictor 1 correct, predictor 2 correct), 1 = correct. Strong "use 1" stays on 00, 10, 11, moves to weak on 01; weak "use 1" goes back on 10, crosses to weak "use 2" on 01; and the mirror. Plain rule: the selector moves toward the predictor that was right when the other was wrong; when both are right or both wrong it stays.
- Lone `{slides:L25-24}`: local predictor: two levels. Define **local history table** (1K entries of 10 bits, the last 10 outcomes of the branches that map there, indexed by the branch address) and the table of 1K 3-bit saturating counters it indexes ($2^{10} = 1024$).
- Lone `{slides:L25-25}`: total size, one hop per line: $4\text{K} \times 2 = 8\text{K}$; $4\text{K} \times 2 = 8\text{K}$; $1\text{K} \times 10 = 10\text{K}$; $1\text{K} \times 3 = 3\text{K}$; sum $8 + 8 + 10 + 3 = 29\text{K}$ bits; in bits $29 \times 1024 = 29\,696$. Slide adds "about 180K transistors": keep as the slide's figure.
- Diagram `l25-alpha-tournament`: two panels: (a) the structure (local history table to local counters, GHR to global table and selector, a multiplexor); (b) the selector state diagram. Redraws slides 23 and 24.

### `###` l25-tournament-example (slides 26 to 36)

- Warning first (brief section 7): the slides show the tables changing in some places that no stated rule explains. Walk them as drawn; at each such place say what the rule used everywhere else would give and that the slide shows something else. Do not invent a rule.
- Define the slide's table names (expansions are the notes' readings; the slides print only the short forms): **LHT** 8 × 3 local history table; **LPT** 8 × 2 local prediction table (2-bit counters); **GPT** 8 × 2 global prediction table; **CPT** 8 × 2 choice prediction table (the selector); **GHR** 3 bits. The low 3 bits of the branch address ("add bits") pick the LHT row; the LHT entry picks the LPT row; the GHR picks the GPT row and the CPT row. A 2-bit entry predicts taken when its first bit is 1.
- CPT meaning, read from the slides (state it as derived, not stated): 01 selects the global prediction (slide 28, "GP"); 11 and 10 select the local one (slides 31 and 34, "LP"). So a first bit of 1 means "use local". With predictor 1 = local and 2 = global in slide 23's diagram, 11 and 10 are strong and weak "use local", 01 and 00 weak and strong "use global".
- Note on slide 26: the black arrows are a fixed drawing and do not point at the rows each branch uses; the red entries on slides 28 to 36 mark the rows used.
- Given: the initial tables (slide 26), as one Markdown table with rows 0 to 7: LHT 010, 100, 001, 000, 011, 110, 000, 100; LPT 01, 01, 11, 10, 00, 00, 10, 01; GPT 01, 11, 10, 11, 00, 01, 10, 01; CPT 00, 11, 10, 10, 01, 11, 01, 10; GHR 110.
- Update rules as the slides use them: LPT and GPT entries count up on taken, down on not taken, saturating; GHR shifts left and the new outcome enters on the right (110 to 101 on slide 30, 101 to 010 on slide 33, 010 to 101 on slide 36); the CPT follows slide 23.
- Branch 1 (lone `{slides:L25-27..30}` before its block): address 100100, row 4.
  1. LHT[4] = 011, so LPT[3] = 10: local predicts taken.
  2. GHR 110 = 6, so GPT[6] = 10: global predicts taken; CPT[6] = 01: use global. Prediction taken (slide 28).
  3. Outcome taken (slide 29). Updates (slide 30): LHT[4] 011 to 111; LPT[3] 10 to 11; GPT[6] 10 to 11; GHR 101; CPT[6] stays 01 (both right).
- Branch 2 (`{slides:L25-31..33}`): address 100010, row 2.
  1. LHT[2] = 001, so LPT[1] = 01: local not taken.
  2. GHR 101 = 5: GPT[5] = 01: global not taken; CPT[5] = 11: use local. Prediction not taken (slide 31).
  3. Outcome not taken (slide 32). Updates (slide 33): LPT[1] 01 to 00; GPT[5] 01 to 00; GHR 010; CPT[5] stays 11 (both right).
  4. Inconsistency: LHT[2] becomes 000 on slide 33. The shift used for the GHR and for LHT[4] on slide 30 gives $001 \to 010$ (drop the oldest bit, the new 0 enters on the right).
- Branch 3 (`{slides:L25-34..36}`): address 110100, row 4 again (same low bits as branch 1, so it shares branch 1's local history: say so).
  1. LHT[4] = 111, so LPT[7] = 01: local not taken.
  2. GHR 010 = 2: GPT[2] = 10: global taken; CPT[2] = 10: use local. Prediction not taken (slide 34).
  3. Outcome taken (slide 35): a misprediction. Updates (slide 36): LHT[4] stays 111; LPT[7] 01 to 10; GPT[2] 10 to 11; GHR 101; CPT[2] 10 to 01 (local wrong, global right: the selector moves to weak "use global").
  4. Inconsistencies: GPT[7] reads 00 on slide 34 though it was 01 on slide 33 and no branch used it; CPT[3] reads 11 on slide 36 though it was 10 and branch 3 updated CPT[2], not CPT[3].
- Collected: predictions T, NT, NT against outcomes T, NT, T: 2 right, 1 wrong; final tables (slide 36) as a Markdown table.
- Check: every updated entry moved by exactly one counter step or one shift, and each table changed only in the row its branch used. This is the test that finds the three inconsistencies; fails if a lookup row was misread.
- Diagram `l25-tournament-example`: slide 26's layout with the initial contents and branch 1's lookups marked in blue (rows LHT[4], LPT[3], GPT[6], CPT[6]). One figure only; the later states are Markdown tables.
- No widget (brief).

### `###` l25-prediction-accuracy (slides 37 to 39)

- Slide 37 (table): share of predictions taken from the local predictor: nasa7 98%, matrix300 100%, tomcatv 94%, doduc 90%, spice 55%, fpppp 76%, gcc 72%, espresso 63%, eqntott 37%, li 69%. Reading: FP programs lean on local history; eqntott (whose correlated branches are slide 12) uses global most.
- Lone `{slides:L25-38}`: accuracy of profile-based, 2-bit counter and tournament (table): tomcatv 99, 99, 100; doduc 95, 84, 97; fpppp 86, 82, 98; li 88, 77, 98; espresso 86, 82, 96; gcc 88, 70, 94. Define profile-based (slide's footnote): a static prediction from a branch profile of an earlier run. Claim check: the tournament is highest on all six.
- Lone `{slides:L25-39}`: misprediction rate against total size (0 to 128 Kbits): local 2-bit flattens near 7%, correlating (2,2) near 4% at 32 Kbits and about 3.7% at 128, tournament about 3.4% at 32 Kbits and about 2.7% at 128 (read from the chart: say "about").
- Diagrams `l25-accuracy-tournament` (grouped bars, slide 38) and `l25-accuracy-size` (three curves, slide 39).
- Takeaway for `##`: a selector lets each branch use the history type that predicts it best.

### `##` l25-branch-target-buffer (slides 40 to 42)

- Question: a correct "taken" guess still needs the target address in IF, before decode; where does it come from?
- Slide 40: define **branch target buffer** (BTB): it supplies the target address for a predicted branch; fetch continues from it.
- Lone `{slides:L25-41}`: a cache-like structure storing the last seen target for a branch: each entry has a tag (from the branch address) and a target; the tags are compared in parallel, an OR gives "BTB hit"; a multiplexor picks the target; a final multiplexor, driven by the direction predictor, chooses between the taken target and the not-taken target (PC plus the instruction size).
- Lone `{slides:L25-42}`: the penalty table (Markdown, as the slide): in buffer, predicted taken, taken: 0; in buffer, predicted taken, not taken: 2; not in buffer, taken: 2; not in buffer, not taken: 0. Explain each row in one line (what was fetched, what was wrong). Note: the 2 cycles are the slide's figure for its pipeline; in the Lecture 21 pipeline a wrong fetch costs 1 (say the table's value is the slide's assumption).
- Diagram `l25-btb`: two panels: (a) the structure of slide 41; (b) a fetch flow (PC to instruction memory and BTB; hit? yes: fetch from the predicted target; no: fetch PC + 4; then the four outcomes of slide 42). Panel (b) is the notes' drawing.
- Takeaway: the BTB removes the wait for the target; the direction predictor decides whether to use it.

## Questions of the writer's own (10)

| Id | Placed after (marker) | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l25-q-delay-slot` | `l25-static-prediction` (L25-3) | `add $s4, $s2, $s3`, `beq $s4, $zero, L`, `or $t7, $t8, $t9`, ..., `L: sub $t4, $t5, $t6`. Which filler can go into the delay slot, and when is each choice legal? | Branch depends on the instruction before it, so "from before" fails (text's case: it works). | `add` cannot move (beq reads `$s4`). From the target, `sub`: legal if `$t4` is not read on the fall-through path before it is written; best when usually taken. From fall-through, `or`: legal if `$t7` is not needed on the taken path; best when usually not taken. |
| `l25-q-short-loop` | `l25-two-bit-predictor` (L25-7) | A loop branch taken 3 times then not taken, the loop run 3 times. Misses and accuracy for 1-bit (start 0) and 2-bit (slide figure, start 11). | Short loop: the 1-bit predictor misses half. | 1-bit: 2 misses per run, $6 / 12$ wrong, accuracy $6/12 = 50\%$. 2-bit: 1 miss per run (the exit), $3 / 12$ wrong, accuracy $9 / 12 = 75\%$. |
| `l25-q-fsm-vs-counter` | `l25-n-bit-counters` (L25-10) | From state 11, outcomes N, N, T, T. Predictions and misses with the slide 7 figure and with a 2-bit saturating counter. | The two arrows where the figure and the counter differ. | Figure: 11 predicts T, miss, to 10; 10 T, miss, to 00; 00 N, miss, to 01; 01 N, miss, to 11: 4 misses. Counter (value 3 = 11): predicts T, N comes, miss, value 2; 2 predicts T, miss, 1; 1 predicts N, T comes, miss, 2; 2 predicts T, hit, 3: 3 misses. |
| `l25-q-three-bit-counter` | `l25-n-bit-counters` (L25-10) | 3-bit counter at $X = 5$; outcomes N, N, T, N, N, N. Each prediction and $X$; then from $X = 7$ one T. | Counter crossing the threshold both ways and saturating at the top. | Threshold 4. 5: T, miss, 4; 4: T, miss, 3; 3: N, miss, 4; 4: T, miss, 3; 3: N, hit, 2; 2: N, hit, 1. 4 misses. From 7, T: stays 7 (not 8: the slide 10 erratum). |
| `l25-q-aliasing` | `l25-one-bit-predictor` (L25-6) | 1K-entry 1-bit BHT indexed by bits 11 to 2. Branch A at 0x0040 0010 always taken, B at 0x0040 1010 never taken, executed A, B, A, B, A, B; bit starts 0. Index of each, and misses; misses if they had separate entries. | Two branches sharing one entry. | Both index 4 (low 12 bits are 0x010 in both; $0x010 / 4 = 4$). Shared: A miss (bit 1), B miss (0), and so on: 6 misses of 6. Separate: A misses once, B never: 1 miss. |
| `l25-q-correlation-useless` | `l25-one-one-predictor` (L25-15) | Slide 13's code with d alternating 1, 2, 1, 2. Trace 1-bit per branch (start NT) and (1,1) (start NT/NT, branch before the first b1 not taken). | Correlation that carries no information (b1 is always taken). | Outcomes b1 T, b2 NT, b1 T, b2 T, repeated. 1-bit: misses at b1 (1st), b2 (2nd, 3rd, 4th): 4 of 8. (1,1): misses at b1 1st, b2 2nd, b1 3rd (uses its cold Y half), b2 3rd, b2 4th: 5 of 8. |
| `l25-q-bht-size` | `l25-bht-size` (L25-21) | (a) Bits in a (3,2) predictor with 1K rows. (b) Rows and address bits for a (1,2) with 4K bits. (c) Index width of a (2,2) with 1K rows. | m = 3, m = 1 and the total index width (slide uses m = 0 and 2 only). | (a) $2^3 \times 2 \times 1024 = 8 \times 2048 = 16\,384$ bits = 16K. (b) $4096 / (2 \times 2) = 1024$ rows, 10 address bits. (c) $10 + 2 = 12$ bits. |
| `l25-q-alpha-variant` | `l25-alpha-21264` (L25-25) | If the local history entries were 12 bits long (1K of them), how big must the local counter table be, and what is the total? | Counter table size follows the history length. | Counters: $2^{12} = 4096$ of 3 bits = 12K. Total $8\text{K} + 8\text{K} + 1\text{K} \times 12 + 12\text{K} = 8 + 8 + 12 + 12 = 40\text{K}$ bits. |
| `l25-q-tournament-next` | `l25-tournament-example` (L25-36) | From slide 36's tables, a fourth branch at address 101010 is taken. Prediction, which predictor is used, and every update (using the slides' rules). | Both predictors wrong: the selector does not move. | Row 2: LHT[2] = 000, LPT[0] = 01: local N. GHR 101 = 5: GPT[5] = 00: global N; CPT[5] = 11: local; prediction N, wrong. Updates: LHT[2] 001; LPT[0] 10; GPT[5] 01; GHR 011; CPT[5] stays 11. |
| `l25-q-btb-penalty` | `l25-branch-target-buffer` (L25-42) | With slide 42's penalties: BTB hit rate 90%, predictions for hits 90% right, 60% of the branches that miss in the BTB are taken. (a) Average penalty per branch. (b) CPI if 20% of instructions are branches and the base CPI is 1. | Applies the table to rates (text explains the rows one by one). | (a) Hit and wrong: $0.9 \times 0.1 = 0.09$; miss and taken: $0.1 \times 0.6 = 0.06$; penalty $(0.09 + 0.06) \times 2 = 0.15 \times 2 = 0.30$ cycles. (b) $1 + 0.2 \times 0.30 = 1 + 0.06 = 1.06$. |

## Diagrams (14)

`l25-delay-slot-choices` (s3, notes' drawing), `l25-bht-indexing` (s5), `l25-two-bit-fsm` (s7), `l25-accuracy-2bit` (s8, s9), `l25-n-bit-counter` (s10), `l25-one-one-predictor` (s15), `l25-mn-predictor` (s17, s19), `l25-accuracy-correlating` (s20), `l25-alpha-tournament` (s23, s24), `l25-tournament-example` (s26 to s28), `l25-accuracy-tournament` (s38), `l25-accuracy-size` (s39), `l25-btb` (s41, s42), plus `l25-one-bit-loop` (s6: the loop's 10 iterations with prediction, outcome and bit per iteration, after the collected result) if the writer wants the trace drawn; otherwise 13. Hues, said once: green = correct prediction, red = misprediction, blue = the entry being read.

## Quick Revision `l25-rev-branch-predictors`

- Card 1 "Simple predictors": MIPS delay slots ==1==; 1-bit on the 10-iteration loop ==80%==; 2-bit ==90%==; n-bit range ==0 to $2^n - 1$==, taken when ==$X \ge 2^{n-1}$==; links.
- Card 2 "Correlating": (m,n) uses the last ==m== branches to choose one of ==$2^m$== n-bit predictors; total bits ==$2^m \times n \times$ rows==; the three slide 21 answers ==8K==, ==128==, ==1K rows and 10 bits==.
- Card 3 "Tournament and BTB": Alpha 21264 ==29K== bits; selector moves toward the predictor that was ==right when the other was wrong==; BTB stores the ==last seen target==; penalties ==0, 2, 2, 0==.

## Terms to curate (about 20)

branch delay slot; delayed branch; static prediction; dynamic prediction; branch history table (BHT; branch prediction buffer); prediction bit (history bit); 2-bit predictor; n-bit counter (saturating counter); correlating predictor (two-level predictor); global history register (GHR); (m,n) predictor; tournament predictor; local history table (LHT); local prediction table (LPT); global prediction table (GPT); choice prediction table (CPT); profile-based prediction; branch target buffer (BTB).
Do not curate: control hazard, predict branch-not-taken, flush, branch misprediction penalty (part12). Hide rows for bold step labels such as "Branch 1".

## Links within page B

`l21b-pipelined-hazards`, `l21b-branch-in-id`. Later parts link here: `l25-two-bit-predictor`, `l25-correlating-predictors`.

## Slide issues to report (not in the brief)

- L25-10: "increment X ... to a max of $2^n$" contradicts its own $0 \le X \le 2^n - 1$; the maximum is $2^n - 1$.
- L25-7: the figure is not a saturating counter (10 goes to 00 on not taken, 01 to 11 on taken); the widget's `fsm=slide` matches it.
- L25-8: captioned "prediction accuracy" but plots misprediction frequency.
- L25-20: the top legend and the bottom legend swap red and green.
- L25-26 to L25-36, the three unexplained changes, exactly: LHT[2] 001 to 000 on slide 33 (the rule gives 010); GPT[7] 01 to 00 on slide 34 (no branch used it); CPT[3] 10 to 11 on slide 36 (branch 3 used CPT[2]). The black arrows on slide 26 do not point at the rows used. The CPT encoding (first bit 1 = local) is derived from slides 28, 31, 34, not stated.
- L25-3 has no figure; the brief's "delayed branch scheduling choices" diagram is a labelled addition.
