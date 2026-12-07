# Branch Predictors {slides:L25-1} {#l25-branch-predictors}

A conditional branch is **taken** when it jumps to its target. It is **not taken** when execution falls through to the next instruction. The pipeline must fetch the next instruction before it knows which one happens. In the [control hazard notes](#l21b-pipelined-hazards), the decision is moved into ID. So a wrong guess costs one cycle: the one instruction fetched behind the branch is flushed. Predict not taken makes the same guess for every branch, so every taken branch pays that cycle. This lecture is about guessing better. The main idea is to remember what each branch did before and to guess that it will do the same again.

{slides:L25-2}

The lecture's agenda has five parts, and these notes follow it. **Static** techniques fix the guess before the program runs, so it never changes. **Dynamic** predictors are hardware that changes its guess while the program runs: the 1-bit, 2-bit and n-bit predictors. Correlating predictors also look at what other branches did just before. Tournament predictors keep two predictors and choose between them for each branch. The branch target buffer supplies the address to fetch from when the guess is "taken".

## Static Techniques {slides:L25-3} {#l25-static-techniques}

Before any hardware remembers anything, the compiler can already help with a branch. The slides give two such ideas. The first hides the lost cycle behind useful work. The second fixes one guess for each branch when the program is compiled.

### The Delayed Branch {#l25-delayed-branch}

With the branch decided in ID, one instruction behind the branch has already been fetched when the decision is made. When the branch is taken, part 12 throws that instruction away, so the cycle spent fetching it is lost. The delayed branch makes that cycle useful instead.

:::keyidea The delayed branch
The hardware always runs the instruction right after a branch, taken or not. So the compiler puts an instruction there that must run on both paths anyway.
:::

The place right after the branch is called the **branch delay slot**. This is the delayed branch of Lecture 18, on the page for Lectures 1 to 20. The slide writes: **Compiler statically schedules an independent instruction in the branch delay slot**. "Statically" means at compile time, before the program runs. "Independent" means the branch does not need that instruction's result.

The slide's third point says the instruction in the slot always executes, whether the branch is taken or not. (The slide's wording "is always executes" is a slip for "always executes".) This is why the filler must be correct on both paths.

The slide asks how many branch delay slots MIPS (Microprocessor without Interlocked Pipeline Stages) has. The answer is **one**. The branch is decided in ID, and at that moment exactly one instruction behind it has been fetched. One slot therefore covers the whole delay. Suppose the decision were made in the memory access stage (MEM). Three instructions would then be fetched behind the branch, so three slots would be needed.

Here is the smallest case. The compiler starts from this code:

```text
add $s1, $s2, $s3
beq $s4, $zero, L
```

The `add` writes `$s1`. The `beq` reads `$s4` and `$zero`, so it does not need the `add`. The compiler can move the `add` into the slot after `beq`. The `add` still runs exactly once, on both paths, just as before. Now suppose the first line were `add $s4, $s2, $s3`. Then `beq` would need the new `$s4` to decide, so the `add` must stay before the branch.

When no instruction from before the branch fits, a compiler can look elsewhere. This list of three sources is an addition; slide 3 names only the first idea.

| Where the filler comes from | When it helps | When it is legal |
| :- | :- | :- |
| From before the branch | Always: the moved instruction was going to run anyway | The branch does not read its result |
| From the branch target | When the branch is usually taken | The fall-through path does not need the register it writes, or writes it before reading it |
| From the fall-through path | When the branch is usually not taken | The taken path does not need the register it writes, or writes it before reading it |

The last two choices can run an instruction on a path where it was not meant to run. That is safe only when its result does no harm there. {{fig:l25-delay-slot-choices}} shows the three choices side by side.

:::diagram l25-delay-slot-choices
The three places a compiler can take a delay slot filler from: before the branch, the branch target, or the fall-through path (notes' drawing; slide 3 has no figure).
:::

:::explain
Each panel shows one piece of code before scheduling, with the dashed amber box marking the branch delay slot right after the branch. Follow the amber arrow in each panel from the instruction that moves to the slot. In panel (a) the `add` comes from before the branch. In panel (b) the `sub` is copied from the target `L`, and in panel (c) the `or` comes from the fall-through path. Find the two panels where the moved instruction now also runs on a path where it did not run before.
:::

### Static Prediction {slides:L25-4} {#l25-static-prediction}

Often no instruction fits the delay slot, and the pipeline must still fetch something after the branch. So it guesses. A static guess is fixed for each branch before the program runs.

The slide's definition is that static prediction **does not take into account the run-time history of the particular branch instruction**. It ignores whether the branch was taken recently and how often it was taken. So a branch gets the same guess every time it runs, even when its behaviour changes.

The simplest static predictions are "always taken" and "always not taken". Predict not taken, from the [control hazard notes](#l21b-pipelined-hazards), is the second one. Take a loop branch at the bottom of a loop that runs 10 times. It is taken 9 times and then not taken once, at the exit. "Always taken" is right 9 times of 10, which is $9 / 10 = 90\%$. "Always not taken" is right once, which is $1 / 10 = 10\%$.

A more complex static prediction is **performed at compile time by analyzing the program**, in the slide's words. For example, a compiler can guess "taken" for a branch that jumps backwards, because such a branch usually closes a loop. That rule is an addition, given only as an instance.

Static methods fix the guess, or the delay slot filler, before the program runs. The dynamic methods that follow let the hardware change its guess while the program runs.

{slides:L25-3}

:::question Filling a delay slot when the branch needs the instruction before it {#l25-q-delay-slot}
A compiler must fill the delay slot of this `beq`. `L` is the branch target, and the dots stand for code that does not touch `$t4` or `$t7`.

```text
      add $s4, $s2, $s3
      beq $s4, $zero, L
      or  $t7, $t8, $t9
      ...
L:    sub $t4, $t5, $t6
```

- **(a)** Can the `add` move into the delay slot? Say why.
- **(b)** For each of the other two candidates, `or` and `sub`, say when moving it is legal and when it helps.
:::

:::solution
**Given.** The listing in the question. `add` writes `$s4` and `beq` reads `$s4`. `or` is the first instruction on the fall-through path, and `sub` is the first instruction at the target `L`.

**Find.** (a) Whether `add` can fill the slot. (b) The condition and the benefit for `or` and for `sub`.

**Method.** The filler runs on both paths, so it must not change anything the branch or either path still needs.

**(a) The instruction before the branch.**

1. `beq` compares `$s4` with `$zero`, so it needs the value of `$s4` that `add` writes.
2. In the slot, `add` would run after `beq` has read `$s4`, so `beq` would compare the old value.
3. So `add` **cannot** move into the slot.

**(b) The other two candidates.**

1. **`sub` from the target.** Copied into the slot, `sub` also runs when the branch is not taken, and it writes `$t4`. That is legal only if the fall-through path does not read the old `$t4` before writing it. It helps when the branch is usually taken, because then the slot holds useful work most of the time.
2. **`or` from the fall-through path.** Moved into the slot, `or` also runs when the branch is taken, and it writes `$t7`. That is legal only if the code at `L` does not read the old `$t7` before writing it. It helps when the branch is usually not taken.

**Check.** Run (a) with numbers: let `$s2` = 1 and `$s3` = −1, with `$s4` = 5 before the code. The `add` makes `$s4` = 0, so the branch should be taken. With `add` in the slot, `beq` compares the old 5 with 0 and falls through: the wrong path.

**Answer.** (a) No: `beq` needs the `$s4` that `add` writes. (b) `sub` from the target is legal if `$t4` is not needed on the fall-through path. It pays off when the branch is usually taken. `or` from the fall-through path is legal if `$t7` is not needed at `L`. It pays off when the branch is usually not taken.
:::

## The 1-bit Predictor and the Branch History Table {slides:L25-5} {#l25-one-bit-predictor}

A static guess cannot follow a branch whose behaviour changes while the program runs. **Dynamic prediction** solves this in hardware. The processor records what each branch did and guesses that it will do the same again.

The record is kept in a **branch history table** (BHT). The slides also call it a **branch prediction buffer**. It is a small memory inside the processor with one entry per index. The index is a fixed group of low bits of the branch instruction's address. The slide calls the BHT a cache, because it is looked up by address like one.

The slide's table has 1K entries. It uses the 10 address bits $a_{11}$ to $a_2$ as the index, and $2^{10} = 1024$, which is 1K. Bits $a_1$ and $a_0$ are skipped for a reason. Every MIPS instruction is 4 bytes long and starts at a multiple of 4, so $a_1 a_0$ is always 00. Using those two bits would leave three of every four entries unused.

In the **1-bit** scheme each entry holds one **prediction bit**, which the slide also calls the **history bit**. A 1 means the branch was taken the last time; a 0 means it was not taken. The prediction is that the branch will do the same again. When the prediction turns out wrong, the hardware inverts the bit. So the bit always equals the branch's last outcome. In the figures of this chapter, blue marks the entry being read, green a correct prediction and red a misprediction. Charts of measured data use violet, amber and grey for their series. {{fig:l25-bht-indexing}} redraws slide 5.

:::diagram l25-bht-indexing
A 1K-entry branch history table indexed by bits 11 to 2 of the branch address (slide 5).
:::

:::explain
The right side is instruction memory with one branch instruction in it, and the left side is the 1K-entry table of 1-bit entries. Start at the address bits above the branch and follow the blue bracket over $a_{11}$ to $a_2$: those 10 bits travel as the index to one entry. Notice that $a_1 a_0$ sit outside the bracket. Find the top entry, which holds 1 and is labelled as the prediction bit.
:::

{slides:L25-6}

The slide adds a note: the bit **may have been set by a different branch instruction with the same lower address bits**. Take two branches at 0x0040 0010 and 0x0040 1010. Both have the same low 12 bits, 0000 0001 0000. So bits 11 to 2 read 00 0000 0100, which is index 4, for both branches. They share one prediction bit. The slide says this does not matter, because **the history bit is simply a hint**. A wrong hint costs one misprediction, but never a wrong result: the branch is still decided in ID, and a wrong guess is flushed.

Now the slide's example. The tables from here on write T for taken and not taken (NT), as the slides do.

**Given.** A loop branch is taken 9 times in a row and then not taken once. Only this branch uses its prediction bit. The bit is 0 at the start of the run, because the previous run of the loop ended with a not taken exit.

**Find.** The number of mispredictions in one run of the loop, and the prediction accuracy.

**Method.** Predict T when the bit is 1 and NT when it is 0. After the outcome, keep the bit on a hit; on a miss, invert it.

Read the first two rows like this. In iteration 1 the bit is 0, so the prediction is NT. The branch is taken, so this is a miss, and the bit is inverted to 1. In iteration 2 the bit is 1, so the prediction is T. The branch is taken, so this is a hit, and the bit stays 1.

| Iteration | Bit before | Prediction | Outcome | Result | Bit after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | 0 | NT | T | miss | 1 | miss: invert 0 to 1 |
| 2 | 1 | T | T | hit | 1 | hit: keep 1 |
| 3 | 1 | T | T | hit | 1 | hit: keep 1 |
| 4 | 1 | T | T | hit | 1 | hit: keep 1 |
| 5 | 1 | T | T | hit | 1 | hit: keep 1 |
| 6 | 1 | T | T | hit | 1 | hit: keep 1 |
| 7 | 1 | T | T | hit | 1 | hit: keep 1 |
| 8 | 1 | T | T | hit | 1 | hit: keep 1 |
| 9 | 1 | T | T | hit | 1 | hit: keep 1 |
| 10 | 1 | T | NT | miss | 0 | miss: invert 1 to 0 |

So one run has **2 misses** (iterations 1 and 10) and **8 hits**. The accuracy is $8 / 10 = 0.8 = 80\%$, the slide's answer.

The slide asks why the first iteration is wrong too. The exit in iteration 10 sets the bit to 0. When the loop runs again, its first iteration reads that 0 and guesses NT, but the branch is taken.

**Check.** Count the misses another way. A 1-bit predictor misses exactly when a branch's outcome differs from its own previous outcome. Across runs the outcomes read NT (the last exit), then T nine times, then NT. The outcome changes twice: from NT to T at iteration 1 and from T to NT at iteration 10. Two changes mean 2 misses, as the table found.

{{fig:l25-one-bit-loop}} shows two runs in a row, to show that each run repeats the same two misses.

:::diagram l25-one-bit-loop
The 1-bit predictor on the loop branch of slide 6 over two runs: the bit before each iteration and whether the prediction was right.
:::

:::explain
Each row is one run of the loop, with one cell per iteration from 1 to 10. The number in a cell is the prediction bit before that iteration, and its colour says whether the prediction was right. Follow the top row to the red cell at iteration 10. Then drop to the second row: its first cell holds 0 and is red too. Count the red cells in each row; both rows have two.
:::

:::widget branch-predictor preset=l25-6
Step through the two runs and say the prediction before each step lights; watch where the bit flips.
:::

A 1-bit predictor guesses the last outcome. So it misses twice each time a branch changes direction once and then changes back.

## The 2-bit Predictor {slides:L25-7} {#l25-two-bit-predictor}

The loop exit is one unusual outcome, yet with one bit it costs two misses. One is at the exit and one at the start of the next run. A better predictor should not let one odd outcome change its next guess.

The slide's **key idea**: the prediction must be wrong twice before it changes. To do that, each BHT entry holds two bits instead of one. This is the **2-bit predictor**. Its two bits form one of four states. States 11 and 10 predict taken; states 01 and 00 predict not taken. The bits change as the arrows of the slide's figure show:

| State | Prediction | After a taken branch | After a not taken branch |
| :-: | :- | :-: | :-: |
| 11 | taken | 11 | 10 |
| 10 | taken | 11 | 00 |
| 01 | not taken | 11 | 00 |
| 00 | not taken | 01 | 00 |

Read the key idea on this table. From 11, one not taken branch only moves the state to 10, which still predicts taken. A second not taken branch in a row moves it to 00, and only then does the guess change. In the same way, 00 needs two taken branches in a row (00 to 01, then 01 to 11). The key idea holds from the two outer states, 11 and 00. From 10 or 01 a single miss is enough to change the guess. {{fig:l25-two-bit-fsm}} redraws the slide's figure.

:::diagram l25-two-bit-fsm
The 2-bit predictor as the slide 7 figure draws it: four states, with taken and not taken arrows.
:::

:::explain
The two top states predict taken and the two bottom states predict not taken. Start at 11 and follow the not taken arrow to 10, then the next not taken arrow down to 00. Notice the two amber arrows, which go straight from 10 to 00 and from 01 to 11. Find the loop arrow on 00 and name the outcome that keeps the state there.
:::

This figure is not a plain up and down counter. A counter would add 1 on taken and subtract 1 on not taken. It would go from 10 to 01 on a not taken branch, and from 01 to 10 on a taken branch. The figure jumps from 10 to 00 and from 01 to 11 instead. These notes follow the slide's figure here; the widget calls it `fsm=slide`.

The slide asks for the accuracy of the 2-bit predictor on the loop of slide 6.

**Given.** The same loop branch: taken 9 times, then not taken once, run again and again. Only this branch uses its entry. The entry is in state 11 at the start of the run.

**Find.** The mispredictions in one run and the accuracy.

**Method.** Predict taken in states 11 and 10. After the outcome, move along the arrow for that outcome in the state table.

| Iteration | State before | Prediction | Outcome | Result | State after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 2 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 3 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 4 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 5 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 6 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 7 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 8 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 9 | 11 | T | T | hit | 11 | 11 on taken stays 11 |
| 10 | 11 | T | NT | miss | 10 | 11 on not taken goes to 10 |
| Next run, 1 | 10 | T | T | hit | 11 | 10 on taken goes to 11 |

One run has **1 miss**, at the exit. The accuracy is $9 / 10 = 0.9 = 90\%$, against 80% with one bit. The miss saved is the first iteration of the next run: state 10 still predicts taken.

**Check.** The next run starts in state 10 and goes back to 11 on its first iteration. Its exit then moves 11 to 10 again. So every run starts in the same state and repeats the same single miss. This fails if the exit arrow were misread as 11 to 01: the next run would then start with a miss.

:::widget branch-predictor preset=l25-7
Step through both runs and watch the exit move the state only to 10. Then set 2-bit state machine to Saturating counter: this loop never uses the two arrows where the counter differs, so nothing changes.
:::

:::question A short loop and a cold entry {#l25-q-short-loop}
A loop branch is taken 3 times and then not taken once, and the loop runs twice. Its BHT entry has never been used: a 1-bit entry starts at 0 and a 2-bit entry (the slide 7 figure) starts at 00. No other branch uses the entry.

- **(a)** Count the mispredictions over the two runs for each predictor.
- **(b)** The loop then runs many more times. How many misses does each predictor make per run from then on, and what is each accuracy?
:::

:::solution
**Given.** Outcomes per run: T, T, T, NT. Two runs, so 8 branch executions. 1-bit entry starts at 0. 2-bit entry starts at 00 and follows the state table of the slide 7 figure.

**Find.** (a) Misses over two runs for each predictor. (b) Misses per run and accuracy after many runs.

**Method.** Predict from the entry, compare with the outcome, then update: the 1-bit entry takes the outcome; the 2-bit entry follows the arrow for the outcome.

**(a) Two runs from a cold entry.**

Read the first two rows of the 2-bit trace like this. In step 1 the state is 00, which predicts NT. The branch is taken: a miss, and 00 moves to 01. In step 2 the state 01 still predicts NT, so the taken branch is a second miss. The slide's arrow then moves 01 straight to 11.

| Step | Run, iteration | Outcome | 1-bit: bit, prediction, result | 2-bit: state, prediction, result | 2-bit state after | Why |
| :-: | :- | :-: | :- | :- | :-: | :- |
| 1 | run 1, 1 | T | 0, NT, miss | 00, NT, miss | 01 | 00 on T goes to 01 |
| 2 | run 1, 2 | T | 1, T, hit | 01, NT, miss | 11 | 01 on T goes to 11 |
| 3 | run 1, 3 | T | 1, T, hit | 11, T, hit | 11 | 11 on T stays 11 |
| 4 | run 1, 4 | NT | 1, T, miss | 11, T, miss | 10 | 11 on NT goes to 10 |
| 5 | run 2, 1 | T | 0, NT, miss | 10, T, hit | 11 | 10 on T goes to 11 |
| 6 | run 2, 2 | T | 1, T, hit | 11, T, hit | 11 | 11 on T stays 11 |
| 7 | run 2, 3 | T | 1, T, hit | 11, T, hit | 11 | 11 on T stays 11 |
| 8 | run 2, 4 | NT | 1, T, miss | 11, T, miss | 10 | 11 on NT goes to 10 |

1. 1-bit misses: steps 1, 4, 5 and 8, so **4** of 8.
2. 2-bit misses: steps 1, 2, 4 and 8, so **4** of 8.

Over these two runs the two predictors tie, because the 2-bit entry spends two misses warming up from 00.

**(b) Many runs later.**

1. 1-bit: every run starts with the bit at 0 (left by the exit) and misses at iteration 1 and at the exit: **2** misses per run. Accuracy $2 / 4 = 0.5 = 50\%$.
2. 2-bit: every run starts in 10 (left by the exit), which predicts taken, so only the exit misses: **1** miss per run. Accuracy $3 / 4 = 0.75 = 75\%$.

**Check.** For the 1-bit predictor, count outcome changes. Each run sees the last exit's NT, then T, T, T, NT, so the direction changes twice: 2 misses per run. For the 2-bit predictor, run 2 in the table is already the steady run, and it shows exactly one miss.

**Answer.** (a) Over the first two runs both predictors make 4 mispredictions. (b) From then on the 1-bit predictor misses twice per run, for 50% accuracy. The 2-bit predictor misses once per run, for 75% accuracy. The 2-bit gain appears only after its entry has warmed up.
:::

{slides:L25-6}

:::question Two branches sharing one entry {#l25-q-aliasing}
A 1K-entry BHT is indexed by address bits 11 to 2. Branch A at 0x0040 0010 is always taken. Branch B at 0x0040 1010 is never taken. They run in the order B, A, B, A, B, A.

- **(a)** Find the index of each branch.
- **(b)** With 1-bit entries that start at 0, count the mispredictions.
- **(c)** With 2-bit entries (the slide 7 figure) that start at 00, count the mispredictions.
- **(d)** How many mispredictions would the 1-bit predictor make if A and B had separate entries?
:::

:::solution
**Given.** Branch A at 0x0040 0010 is always T. Branch B at 0x0040 1010 is always NT. The index is bits 11 to 2. The order is B, A, B, A, B, A.

**Find.** (a) The two indexes. (b) Misses with a shared 1-bit entry. (c) Misses with a shared 2-bit entry. (d) Misses with separate 1-bit entries.

**Method.** The index is bits 11 to 2, the low 12 bits divided by 4. Then trace the entry over the six branches.

**(a) Indexes.**

1. A: the low 12 bits of 0x0040 0010 are 0x010, which is 16, and $16 / 4 = \mathbf{4}$.
2. B: the low 12 bits of 0x0040 1010 are also 0x010, so B's index is **4** too. A and B share entry 4.

**(b) Shared 1-bit entry.** Read the first two rows like this. B comes first with the bit at 0, so the guess is NT and B is not taken: a hit. Then A reads the same 0, guesses NT and is taken: a miss, and the bit becomes 1.

| Step | Branch | Bit before | Prediction | Outcome | Result | Bit after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | B | 0 | NT | NT | hit | 0 | hit: keep 0 |
| 2 | A | 0 | NT | T | miss | 1 | miss: invert 0 to 1 |
| 3 | B | 1 | T | NT | miss | 0 | miss: invert 1 to 0 |
| 4 | A | 0 | NT | T | miss | 1 | miss: invert 0 to 1 |
| 5 | B | 1 | T | NT | miss | 0 | miss: invert 1 to 0 |
| 6 | A | 0 | NT | T | miss | 1 | miss: invert 0 to 1 |

Misses: steps 2 to 6, so **5** of 6.

**(c) Shared 2-bit entry.** Step 1: B reads 00 (NT), is NT: hit, 00 stays 00. Step 2: A reads 00 (NT), is T: miss, 00 goes to 01.

| Step | Branch | State before | Prediction | Outcome | Result | State after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | B | 00 | NT | NT | hit | 00 | 00 on NT stays 00 |
| 2 | A | 00 | NT | T | miss | 01 | 00 on T goes to 01 |
| 3 | B | 01 | NT | NT | hit | 00 | 01 on NT goes to 00 |
| 4 | A | 00 | NT | T | miss | 01 | 00 on T goes to 01 |
| 5 | B | 01 | NT | NT | hit | 00 | 01 on NT goes to 00 |
| 6 | A | 00 | NT | T | miss | 01 | 00 on T goes to 01 |

Misses: steps 2, 4 and 6, so **3** of 6. One taken branch only moves 00 to 01, which still predicts NT, and B pulls it back to 00 each time.

**(d) Separate 1-bit entries.** A's own bit starts at 0, so A misses once and then holds 1. B's own bit starts at 0 and B is never taken, so B never misses. Total: $1 + 0 = \mathbf{1}$.

**Check.** For (a), write the low 12 bits in binary: 0000 0001 0000. Bits 11 to 2 are 0000 0001 00, which is 4. For (b), use the outcome-change rule: the shared bit sees NT, T, NT, T, NT, T, plus the start value 0. The first outcome matches the start, and each of the five later outcomes differs from the one before it, so 5 misses.

**Answer.**

- (a) Both branches use index 4.
- (b) The shared 1-bit entry mispredicts 5 times out of 6.
- (c) The shared 2-bit entry mispredicts 3 times, once for each A.
- (d) With separate entries, the 1-bit predictor would mispredict only once.
:::

### How Well a 2-bit Buffer Predicts {slides:L25-8} {#l25-two-bit-accuracy}

A loop is one branch; real programs have thousands. Slides 8 and 9 measure a 2-bit buffer on ten programs of the SPEC89 benchmark set. The slides mark four of them as integer programs (gcc, espresso, eqntott, li). The other six work mainly on floating point (FP) numbers.

The bars show the **frequency of mispredictions**: the share of branches guessed wrong, in percent.

**Given.** Misprediction frequency in percent, read from slides 8 and 9.

| Benchmark | Kind | 4096 entries, 2 bits each | Unlimited entries, 2 bits each |
| :- | :- | :-: | :-: |
| nasa7 | FP | 1 | 0 |
| matrix300 | FP | 0 | 0 |
| tomcatv | FP | 1 | 0 |
| doduc | FP | 5 | 5 |
| spice | FP | 9 | 9 |
| fpppp | FP | 9 | 9 |
| gcc | integer | 12 | 11 |
| espresso | integer | 5 | 5 |
| eqntott | integer | 18 | 18 |
| li | integer | 10 | 10 |

Slide 8's caption calls the chart "prediction accuracy", but its axis and bars show the frequency of mispredictions. Accuracy is 100% minus the bar. For gcc that is $100 - 12 = 88\%$.

The slide claims that **accuracy is lower for integer programs than for FP**. Test it on averages. The four integer programs mispredict $(12 + 5 + 18 + 10) / 4 = 45 / 4 = 11.25\%$ on average. The six FP programs mispredict $(1 + 0 + 1 + 5 + 9 + 9) / 6 = 25 / 6 \approx 4.17\%$. So the claim holds on average. It does not hold for every pair. espresso mispredicts 5%, the same as doduc and less than the 9% of spice and fpppp.

{slides:L25-9}

Slide 9 adds a second bar for a buffer with unlimited entries. That buffer gives every branch its own entry, so no two branches share one. The slide concludes that **increasing buffer size from 4K does not significantly improve performance**. Read the change for each program:

| Benchmark | Change from 4096 to unlimited entries |
| :- | :- |
| nasa7 | $1 - 0 = 1$ point better |
| tomcatv | $1 - 0 = 1$ point better |
| gcc | $12 - 11 = 1$ point better |
| the other seven | no change |

No program gains more than 1 point. If sharing entries caused the misses, unlimited entries would remove them. So the misses that remain come from how the branches behave, not from a lack of entries. {{fig:l25-accuracy-2bit}} redraws both series.

:::diagram l25-accuracy-2bit
Misprediction frequency of a 4096-entry and an unlimited 2-bit buffer on ten SPEC89 benchmarks (slides 8 and 9).
:::

:::explain
Each benchmark has two bars: violet for 4096 entries and grey for unlimited entries, with the misprediction percentage at the end of each bar. Look first at the bottom four benchmarks, the integer programs, which have the longest bars. Then compare each violet bar with the grey bar under it. Find the three benchmarks where the grey bar is one point shorter.
:::

### n-bit Counters {slides:L25-10} {#l25-n-bit-counters}

If two bits help, more bits might help more. Slide 10 generalises the idea to n bits, using a counter instead of the figure's arrows.

An **n-bit counter** holds a whole number $X$ with $0 \le X \le 2^n - 1$, which is every value n bits can hold. Each entry of the BHT is one such counter. It changes and predicts by three rules:

- A taken branch adds 1 to $X$, but $X$ stops at its largest value.
- A not taken branch subtracts 1 from $X$, but $X$ stops at 0.
- The counter predicts taken when $X \ge 2^{n-1}$, and not taken otherwise.

Because $X$ stops at both ends instead of wrapping round, it is also called a **saturating counter**. The threshold $2^{n-1}$ is half of $2^n$, so the upper half of the values predicts taken.

Take $n = 3$. $X$ runs from 0 to $2^3 - 1 = 8 - 1 = 7$. The threshold is $2^{3-1} = 2^2 = 4$. So the values 4, 5, 6 and 7 predict taken, and 0, 1, 2 and 3 predict not taken. {{fig:l25-n-bit-counter}} draws these eight values.

:::diagram l25-n-bit-counter
A 3-bit saturating counter: the values 0 to 7, the threshold at 4, and the moves on taken and not taken branches.
:::

:::explain
The eight boxes are the values of $X$ for $n = 3$, from 0 on the left to 7 on the right. Boxes 4 to 7 are amber because they predict taken; boxes 0 to 3 are grey because they predict not taken. Follow the arrows above the boxes, which move one step right on a taken branch, and the arrows below, which move one step left. Find the loop arrow on box 7 and say why the value does not become 8.
:::

The slide's first rule says to increment $X$ **to a max of $2^n$**. That is a slip. An n-bit counter cannot hold $2^n$: with $n = 3$, $2^3 = 8$ would need a fourth bit. The slide's own range, $0 \le X \le 2^n - 1$, gives the right maximum. So the maximum is $2^n - 1$, which is 7 for $n = 3$.

A 2-bit counter is the case $n = 2$. Its values are 0 to 3, written 00 to 11, and the threshold is $2^1 = 2$. So 10 and 11 predict taken, exactly as in the [2-bit predictor](#l25-two-bit-predictor). The counter and the slide 7 figure differ only on two arrows. The counter moves 10 to 01 and 01 to 10, where the figure jumps to 00 and 11.

The slide's last point: **studies show that there is no significant improvement in performance using n-bit predictors with n > 2**. So 2-bit predictors are implemented in most systems. A likely reason, which the slide does not give: more bits make the predictor slower to change its mind after a real change of behaviour.

:::pitfall Mistakes with counters
- **Using the counter's arrows on the slide 7 figure.** Both have four states with the same predictions, so they look the same. But start at 10 and let a not taken and then a taken branch come. The figure goes 10 to 00 to 01, so its next guess is NT. A counter goes 10 to 01 to 10, so its next guess is T.
- **Letting the counter reach $2^n$.** The slide's "max of $2^n$" tempts you to count to 8 with 3 bits. A 3-bit counter at 7 stays at 7 on a taken branch.
:::

:::question The slide's figure against a 2-bit counter {#l25-q-fsm-vs-counter}
A 2-bit entry starts in state 11. The branch then has the outcomes NT, NT, T, T. Give the prediction, the result and the new state for each outcome, once with the slide 7 figure and once with a 2-bit saturating counter. How many mispredictions does each make?
:::

:::solution
**Given.** Start state 11. Outcomes NT, NT, T, T. The figure follows the state table of slide 7. The counter holds the values 0 to 3, written 00 to 11. It adds 1 on T and subtracts 1 on NT, stopping at 0 and 3, and predicts taken when the value is at least 2.

**Find.** Predictions, results and states for both machines, and their miss counts.

**Method.** Predict from the state, compare with the outcome, then move: by the figure's arrow for the figure, by plus or minus 1 for the counter.

Read the first two rows like this. In step 1 both machines are in 11 and predict T. The branch is not taken, so both miss and both move to 10. In step 2 both are in 10, predict T and miss again. Here the figure jumps to 00, while the counter moves only to 01.

| Step | Outcome | Figure: state, prediction, result | Figure state after | Counter: state, prediction, result | Counter state after | Why |
| :-: | :-: | :- | :-: | :- | :-: | :- |
| 1 | NT | 11, T, miss | 10 | 11, T, miss | 10 | figure: 11 on NT goes to 10; counter: $3 - 1 = 2$ |
| 2 | NT | 10, T, miss | 00 | 10, T, miss | 01 | figure: 10 on NT jumps to 00; counter: $2 - 1 = 1$ |
| 3 | T | 00, NT, miss | 01 | 01, NT, miss | 10 | figure: 00 on T goes to 01; counter: $1 + 1 = 2$ |
| 4 | T | 01, NT, miss | 11 | 10, T, hit | 11 | figure: 01 on T jumps to 11; counter: $2 + 1 = 3$ |

1. Figure: misses at steps 1, 2, 3 and 4, so **4**.
2. Counter: misses at steps 1, 2 and 3, so **3**.

**Check.** Both machines end in 11, so they differ only on the way. The difference starts at step 2, where the figure jumps from 10 to 00. That jump costs the figure the extra miss at step 4.

**Answer.** The slide 7 figure mispredicts **4** times and the 2-bit counter **3** times. After two not taken branches, the figure sits at 00 and needs two taken branches to predict taken again. The counter sits at 01 and needs one.
:::

:::question A 3-bit counter crossing its threshold {#l25-q-three-bit-counter}
A 3-bit counter holds $X = 5$. The branch then has the outcomes NT, NT, T, NT, NT, NT.

- **(a)** Give the prediction, the result and the new $X$ for each outcome, and count the mispredictions.
- **(b)** Another 3-bit counter holds $X = 7$ and the branch is taken. What is the prediction, and what is $X$ afterwards?
:::

:::solution
**Given.** $n = 3$, so $X$ runs from 0 to $2^3 - 1 = 7$ and the threshold is $2^{3-1} = 4$. (a) Start $X = 5$, outcomes NT, NT, T, NT, NT, NT. (b) Start $X = 7$, outcome T.

**Find.** (a) Each prediction, result and new $X$, and the miss count. (b) The prediction and the new $X$.

**Method.** Predict T when $X \ge 4$. Then add 1 on T or subtract 1 on NT, staying between 0 and 7.

**(a) Six outcomes.** Read the first two rows like this. $X = 5$ is at least 4, so the counter predicts T; the branch is not taken, so it misses and $X$ drops to 4. $X = 4$ still meets the threshold, so the counter predicts T again and misses again.

| Step | $X$ before | Prediction | Outcome | Result | $X$ after $= X \pm 1$ |
| :-: | :-: | :-: | :-: | :-: | :- |
| 1 | 5 | T | NT | miss | $5 - 1 = 4$ |
| 2 | 4 | T | NT | miss | $4 - 1 = 3$ |
| 3 | 3 | NT | T | miss | $3 + 1 = 4$ |
| 4 | 4 | T | NT | miss | $4 - 1 = 3$ |
| 5 | 3 | NT | NT | hit | $3 - 1 = 2$ |
| 6 | 2 | NT | NT | hit | $2 - 1 = 1$ |

Misses: steps 1 to 4, so **4**.

**(b) At the top.** $X = 7 \ge 4$, so the prediction is **T**, a hit. Adding 1 would give 8, but 7 is the largest value 3 bits hold, so $X$ stays at **7**.

**Check.** For (a), add up the moves instead of stepping. The six outcomes hold 5 NT and 1 T. No row reached 0 or 7, so no stop was needed, and $X$ ends at $5 - 5 + 1 = 0 + 1 = 1$. That matches the last row.

**Answer.** (a) The counter mispredicts **4** times and ends at $X = 1$. In steps 3 and 4 it sits at the threshold and flips its guess on every outcome. (b) It predicts taken, and $X$ stays at 7, not 8.
:::

A 2-bit entry changes its guess only after a run of outcomes against it, and that is enough for loops. More bits per entry gain little, and the remaining misses come from branches whose own history does not show what they will do.

## Correlating Predictors {slides:L25-11} {#l25-correlating-predictors}

Some branches cannot be predicted from their own past, however many bits the entry has. Their outcome depends on what other branches did just before. A correlating predictor uses that.

### Why Branches Correlate {#l25-why-correlate}

The 2-bit schemes use only the recent behaviour of one branch to predict that same branch. The slide points out that, many times, **the behavior of one branch is dependent on the behavior of other branches**. When that happens, we say the branches are **correlated**.

A **correlating predictor**, also called a **two-level predictor**, uses the behaviour of other branches to make its prediction. Its information is **global**: the latest outcomes of all branches in the program, in the order they ran. The 2-bit predictor's information is **local**: the past of one branch only.

The predictor can keep the outcomes of any number of earlier branches. Say it keeps the last three, B1, B2 and B3, one bit each, with 1 for taken. Each bit has 2 values, so there are $2 \times 2 \times 2 = 2^3 = 8$ patterns. They run from 000, all three not taken, to 111, all three taken. The prediction for the current branch can then depend on which of the 8 patterns just happened.

{slides:L25-12}

Slide 12 shows a real case, from the eqntott program of SPEC89. In C:

```c
if (aa == 2)
    aa = 0;
if (bb == 2)
    bb = 0;
if (aa != bb) { ...
```

The slide's MIPS code keeps `aa` in `R1` and `bb` in `R2`. The deck uses MIPS64 names. `DSUBUI` subtracts an immediate, and `DADD` and `DSUB` add and subtract registers. `BNEZ` branches when a register is not zero, and `BEQZ` when it is zero. `R0` always holds 0.

```text
      DSUBUI  R3, R1, #2
      BNEZ    R3, L1        ; branch b1 (aa != 2)
      DADD    R1, R0, R0    ; aa = 0
L1:   DSUBUI  R3, R2, #2
      BNEZ    R3, L2        ; branch b2 (bb != 2)
      DADD    R2, R0, R0    ; bb = 0
L2:   DSUB    R3, R2, R1    ; R3 = aa - bb
      BEQZ    R3, L3        ; branch b3 (aa == bb)
```

| Line | What it does | Why it is there |
| :- | :- | :- |
| `DSUBUI R3, R1, #2` then `BNEZ R3, L1` (b1) | `R3` = `aa` minus 2; b1 is taken when that is not 0, that is when `aa` is not 2 | Taken skips the assignment, so `aa = 0` runs only when `aa` was 2 |
| `DADD R1, R0, R0` | `aa` = 0 + 0 = 0 | The body of the first `if` |
| `DSUBUI R3, R2, #2` then `BNEZ R3, L2` (b2) | b2 is taken when `bb` is not 2 | Taken skips `bb = 0` |
| `DADD R2, R0, R0` | `bb` = 0 | The body of the second `if` |
| `DSUB R3, R2, R1` then `BEQZ R3, L3` (b3) | `R3` = `bb` minus `aa`; b3 is taken when that is 0, that is when `aa` equals `bb` | Taken skips the body of `if (aa != bb)` |

The slide's comment says `R3 = aa - bb`, but `DSUB R3, R2, R1` computes `R2` minus `R1`, which is `bb` minus `aa`. For this branch the order does not matter: one difference is 0 exactly when the other is.

The slide's **key idea**: b3's behaviour is correlated with b1 and b2. Suppose b1 and b2 are both not taken. Then both assignments ran, so `aa` = 0 and `bb` = 0. So b3 is certainly taken. With numbers, start with `aa` = 2 and `bb` = 2. b1 is not taken, so `aa` becomes 0. b2 is not taken, so `bb` becomes 0. Then `R3` = 0 minus 0 = 0, so b3 is taken. Now start with `aa` = 5 and `bb` = 2. b1 is taken, so `aa` stays 5. b2 is not taken, so `bb` becomes 0. Then `R3` = 0 minus 5, which is not 0, so b3 is not taken. A predictor that looks only at b3's own past cannot see this; one that sees b1 and b2 can.

### Ignoring the Correlation {slides:L25-13} {#l25-ignoring-correlation}

A smaller code fragment shows how badly a predictor can do when it ignores the correlation. Slide 13 keeps a variable `d` in `R1`:

```c
if (d == 0)
    d = 1;
if (d == 1) { ...
```

```text
      BNEZ    R1, L1        ; branch b1 (d != 0)
      DADDIU  R1, R0, #1    ; d == 0, so d = 1
L1:   DADDIU  R3, R1, #-1   ; R3 = d - 1
      BNEZ    R3, L2        ; branch b2 (d != 1)
```

Branch b1 is taken when `d` is not 0. Branch b2 is taken when `d` is not 1. `DADDIU` adds an immediate, so `R3` holds `d` minus 1. The slide assumes `d` is 0, 1 or 2 and lists what happens:

| Initial `d` | `d == 0`? | b1 | `d` before b2 | `d == 1`? | b2 |
| :-: | :-: | :- | :-: | :-: | :- |
| 0 | yes | not taken | 1 | yes | not taken |
| 1 | no | taken | 1 | yes | not taken |
| 2 | no | taken | 2 | no | taken |

Notice the first row: when b1 is not taken, `d` becomes 1, so b2 is not taken too. b2 depends on b1.

{slides:L25-14}

Slide 14 runs a 1-bit predictor on this code, one entry per branch.

**Given.** `d` alternates 2, 0, 2, 0 over four runs of the fragment. b1 and b2 each have their own 1-bit entry. Both entries start at NT, and no other branch uses them.

**Find.** Every prediction and the misprediction rate.

**Method.** Each branch predicts its own last outcome. After the outcome its entry takes that outcome.

Read the first two rows like this. With `d` = 2, b1 predicts NT but is taken. That is a miss, so its entry becomes T. b2 also predicts NT, is taken and misses, so its entry becomes T too. With `d` = 0, b1 predicts T but is not taken: a miss, and its entry becomes NT. b2 does the same.

| `d` | b1 prediction | b1 action | b1 result | New b1 prediction | b2 prediction | b2 action | b2 result | New b2 prediction |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 2 | NT | T | miss | T | NT | T | miss | T |
| 0 | T | NT | miss | NT | T | NT | miss | NT |
| 2 | NT | T | miss | T | NT | T | miss | T |
| 0 | T | NT | miss | NT | T | NT | miss | NT |

All **8** predictions miss: 100% misprediction, as the slide says.

**Check.** Each branch alternates T, NT, T, NT, so every outcome differs from that branch's previous one. A predictor that repeats the last outcome is then wrong every time. The table should therefore show no hit, and it shows none.

:::widget branch-predictor preset=l25-14
Step through the eight branches and predict each one before it lights; note that b1's entry always holds the outcome it does not get next.
:::

### A (1,1) Predictor {slides:L25-15} {#l25-one-one-predictor}

The fix is to let the previous branch choose which guess to use. On slide 15 each branch gets two 1-bit predictors instead of one, written X/Y:

- X is used when the previous branch in the program was not taken.
- Y is used when the previous branch in the program was taken.

The contents of X and Y belong to the branch that owns them. The previous branch's outcome only chooses which one is read and updated. For b2 the previous branch is b1 of the same run. For b1 it is b2 of the run before. The slide marks the half used in each row in red.

{{fig:l25-one-one-predictor}} shows one branch's two predictors and the multiplexor that picks one.

:::diagram l25-one-one-predictor
One branch's two 1-bit predictors, X for "previous branch not taken" and Y for "previous branch taken", with the last branch's result choosing one (slide 15).
:::

:::explain
The branch address picks one row in both tables at once: table X on the left, table Y on the right. Follow the two outputs down into the multiplexor and find the line labelled "last branch result", which chooses between them. Watch the blue row in each table: both are read, but only one reaches the prediction.
:::

**Given.** The same code and the same `d` sequence: 2, 0, 2, 0. Every X and Y starts at NT, written NT/NT. The branch before the first b1 was not taken, as the slide's first row implies.

**Find.** Every prediction and the number of mispredictions.

**Method.** Pick X if the previous branch was not taken and Y if it was taken. Predict that half's value. After the outcome, write the outcome into that half only.

Read the first row like this. With `d` = 2, b1 follows a not taken branch, so it uses X = NT. It is taken, so it misses, and X becomes T: b1 now holds T/NT. Then b2 follows the taken b1, so it uses Y = NT. b2 is taken and misses too, and Y becomes T: b2 now holds NT/T. In the second row, b1 follows the taken b2, so it reads its Y half, NT, and hits.

| `d` | b1 holds | Previous branch | b1 uses | b1 action | b1 result | New b1 | b2 holds | Previous branch | b2 uses | b2 action | b2 result | New b2 |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 2 | NT/NT | NT | X = NT | T | miss | T/NT | NT/NT | b1 = T | Y = NT | T | miss | NT/T |
| 0 | T/NT | b2 = T | Y = NT | NT | hit | T/NT | NT/T | b1 = NT | X = NT | NT | hit | NT/T |
| 2 | T/NT | b2 = NT | X = T | T | hit | T/NT | NT/T | b1 = T | Y = T | T | hit | NT/T |
| 0 | T/NT | b2 = T | Y = NT | NT | hit | T/NT | NT/T | b1 = NT | X = NT | NT | hit | NT/T |

There are **2** misses, both in the first run. After that every prediction is right, as the slide says: **mis-predictions only on first iteration**.

**Check.** Argue from the code instead of the table. With `d` alternating 2 and 0, b2's outcome always equals b1's outcome just before it (both T when `d` = 2, both NT when `d` = 0). So b2's Y half only ever sees T, and its X half only ever sees NT. Once Y has been set to T, b2 cannot miss. b1 follows b2 of the run before, which went the other way. So b1's X half sees only T and its Y half only NT. After one write to b1's X in row 1, b1 cannot miss either.

:::widget branch-predictor preset=l25-15
Compare this run with the Slide 14 example; before each step, say which half, X or Y, the branch will read.
:::

:::pitfall Which branch sets the choice
- **Using the branch's own last outcome to choose X or Y.** It is tempting because a 1-bit predictor uses its own last outcome. But the choice comes from the previous branch in the program. Take `d` = 1 and then `d` = 2. Before the second b1, b1's own last outcome is T, but the previous branch, b2, was NT. So the second b1 must read X, not Y.
:::

:::question When the correlation carries no information {#l25-q-correlation-useless}
Use the code of slide 13 with `d` alternating 1, 2, 1, 2 (four runs).

- **(a)** Give the outcome of b1 and b2 in each run.
- **(b)** Trace a 1-bit predictor per branch, each starting at NT, and count the mispredictions.
- **(c)** Trace the (1,1) predictor, each branch starting at NT/NT, with the branch before the first b1 not taken. Count the mispredictions.
- **(d)** Explain why the (1,1) predictor does not help here.
:::

:::solution
**Given.** b1 is taken when `d` is not 0; b2 is taken when `d` before b2 is not 1. `d` = 1, 2, 1, 2. 1-bit entries start at NT; (1,1) entries start at NT/NT; the branch before the first b1 was not taken.

**Find.** (a) The outcomes. (b) The 1-bit misses. (c) The (1,1) misses. (d) The reason.

**Method.** 1-bit: predict the branch's own last outcome. (1,1): use X after a not taken branch and Y after a taken one, predict that half, and write the outcome into it.

**(a) Outcomes.**

1. `d` = 1: b1 is taken (1 is not 0), `d` stays 1, so b2 is not taken.
2. `d` = 2: b1 is taken, `d` stays 2, so b2 is taken.
3. So the eight branches run: b1 T, b2 NT, b1 T, b2 T, b1 T, b2 NT, b1 T, b2 T.

**(b) 1-bit per branch.** In run 1, b1 predicts NT and is taken: a miss, its entry becomes T. b2 predicts NT and is not taken: a hit.

| Run | `d` | b1 prediction | b1 action | b1 result | b2 prediction | b2 action | b2 result | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | 1 | NT | T | miss | NT | NT | hit | each entry takes its outcome: b1 T, b2 NT |
| 2 | 2 | T | T | hit | NT | T | miss | b1 stays T, b2 becomes T |
| 3 | 1 | T | T | hit | T | NT | miss | b1 stays T, b2 becomes NT |
| 4 | 2 | T | T | hit | NT | T | miss | b1 stays T, b2 becomes T |

Misses: b1 once, b2 three times, so **4** of 8.

**(c) The (1,1) predictor.** In run 1, b1 follows a not taken branch, so it reads X = NT. It is taken and misses, and b1 becomes T/NT. b2 follows the taken b1, so it reads Y = NT. It is not taken and hits, so b2 stays NT/NT.

| Run | b1 holds | b1 uses | b1 action | b1 result | New b1 | b2 holds | b2 uses | b2 action | b2 result | New b2 |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 1 | NT/NT | X = NT | T | miss | T/NT | NT/NT | Y = NT | NT | hit | NT/NT |
| 2 | T/NT | X = T | T | hit | T/NT | NT/NT | Y = NT | T | miss | NT/T |
| 3 | T/NT | Y = NT | T | miss | T/T | NT/T | Y = T | NT | miss | NT/NT |
| 4 | T/T | X = T | T | hit | T/T | NT/NT | Y = NT | T | miss | NT/T |

In run 2, b1 follows b2 of run 1 (NT), so it uses X. In run 3 it follows b2 of run 2 (T), so it uses Y, which has never been written. In run 4 it follows b2 of run 3 (NT) and uses X again.

Misses: run 1 b1, run 2 b2, run 3 b1, run 3 b2, run 4 b2, so **5** of 8.

**(d) Why it does not help.**

**Why.**

1. b2's previous branch is always b1, and b1 is always taken here, so b2 always reads its Y half.
2. So b2 uses one predictor, exactly like a plain 1-bit entry, and b2 itself alternates NT, T, NT, T. That costs a miss on every b2 after the first: runs 2, 3 and 4.
3. b1 is always taken, but its previous branch (b2) alternates, so b1's history is split over X and Y. Each half must be warmed up once: X in run 1 and Y in run 3. That is one more miss than the plain 1-bit entry, which warms up once.

**Common wrong answer.** "Adding a correlation bit can only help." It helps only when the previous branch's outcome tells you something about this branch. Here b1 tells nothing about b2 (always T), and splitting b1 over two halves costs one more warm-up miss: 5 misses against 4.

**Check.** In (c), b2 always reads Y, so it behaves like one 1-bit entry. Count its misses by the outcome-change rule. Its outcomes NT, T, NT, T change direction three times. The first matches the start value NT, so there are 3 misses. b1 adds its two warm-up misses: $3 + 2 = 5$.

**Answer.**

- (a) b1 is always taken. b2 is NT when `d` = 1 and T when `d` = 2.
- (b) The 1-bit predictor misses **4** times.
- (c) The (1,1) predictor misses **5** times.
- (d) The branch before b2 is always taken, so the correlation bit never separates b2's two behaviours. And b1 pays an extra warm-up miss.
:::

### (m,n) Predictors and the Global History Register {slides:L25-16} {#l25-mn-predictors}

The predictor of slide 15 uses one earlier branch and 1-bit entries. The slides call it a **(1,1) predictor**: 1 bit of correlation and 1 bit of prediction. Using more earlier branches, or more bits per entry, gives a whole family.

An **(m,n) predictor** uses the outcomes of the last $m$ branches to choose one of $2^m$ predictors, and each of them is an $n$-bit predictor. For the (1,1) predictor, $m = 1$ gives $2^1 = 2$ predictors, X and Y, each of $n = 1$ bit.

The last $m$ outcomes are kept in an $m$-bit shift register, the **global history register** (GHR). After each branch, the newest outcome is shifted in and the oldest is shifted out. For example, with $m = 2$, a GHR holding 01 followed by a taken branch drops its left bit and appends 1, giving 11.

The BHT is then indexed by joining two things: the low bits of the branch address and the $m$ bits of the GHR. Together they pick one $n$-bit entry.

{slides:L25-17}

Slide 17 draws a **(2,2)** predictor as four 2-bit BHTs side by side. $k$ address bits pick one of $2^k$ rows, the same row in all four tables. The 2-bit global history then chooses one of the four tables, and that entry gives a 2-bit prediction.

{slides:L25-18}

Slide 18 shows a **(2,1)** predictor. It uses the last 2 branches to choose from $2^2 = 4$ predictions, and each is 1 bit. The slide labels the four predictions A/B/C/D:

| GHR | Second last branch | Last branch | Prediction used |
| :-: | :- | :- | :-: |
| 00 | not taken | not taken | A |
| 01 | not taken | taken | B |
| 10 | taken | not taken | C |
| 11 | taken | taken | D |

The right bit of the GHR is the most recent branch, which matches the shift in on the right.

{slides:L25-19}

Slide 19 gives sizes. Its (2,2) predictor has **64 total entries**, indexed by **6 bits**. The 6 bits are 2 bits of global history and 4 low bits of the branch address. The 4 address bits pick one of $2^4 = 16$ rows. Each row holds $2^2 = 4$ entries, one per history pattern. So there are $16 \times 4 = 64$ entries, each a 2-bit counter. The index has $4 + 2 = 6$ bits, and $2^6 = 64$, one index per counter.

The slides use "entries" in two senses. Slide 19 counts every 2-bit counter (64). Slide 21 counts only the rows the branch address selects (16 for this predictor). These notes say **rows** for what the address selects and **counters** for all the $n$-bit predictors together. {{fig:l25-mn-predictor}} draws slide 19's predictor.

:::diagram l25-mn-predictor
A (2,2) predictor with 16 rows: 4 address bits pick a row, the 2-bit global history register picks a column (slides 17 and 19).
:::

:::explain
The grid has 16 rows and 4 columns, one column per history pattern from 00 to 11, and each cell is one 2-bit counter. Start at the 4 address bits on the left and follow them to the blue row. Then follow the global history register at the bottom, holding 10, to the blue column. Find the one cell where the blue row and the blue column meet: that counter gives the prediction.
:::

### Accuracy of Correlating Predictors {slides:L25-20} {#l25-correlating-accuracy}

A correlating predictor spends bits on history instead of on more rows. Slide 20 asks whether that is a good trade when the total number of bits is the same.

The three predictors on the slide have equal budgets. The 2-bit BHT with 4096 entries uses $4096 \times 2 = 8192$ bits. The (2,2) BHT with 1024 rows has $1024 \times 4 = 4096$ counters of 2 bits, which is $4096 \times 2 = 8192$ bits too. Both are 8K bits, since $8 \times 1024 = 8192$.

**Given.** Misprediction frequency in percent, read from slide 20. The slide's benchmark names are unreadable, so the rows follow the order of slide 9; the first two series match slide 9 in that order.

| Benchmark | 4096 entries, 2-bit | Unlimited entries, 2-bit | 1024 rows, (2,2) |
| :- | :-: | :-: | :-: |
| nasa7 | 1 | 0 | 1 |
| matrix300 | 0 | 0 | 0 |
| tomcatv | 1 | 0 | 1 |
| doduc | 5 | 5 | 5 |
| spice | 9 | 9 | 6 |
| fpppp | 9 | 9 | 6 |
| gcc | 12 | 11 | 11 |
| espresso | 5 | 5 | 4 |
| eqntott | 18 | 18 | 6 |
| li | 10 | 10 | 5 |

The slide's colour key at the top gives the 4096-entry series the colour of the unlimited bars and the reverse. The key under the chart, which matches slide 9's numbers, is the one followed here.

The slide claims the (2,2) predictor **outperforms the simple 2-bit predictor with the same number of total bits**. Against the 4096-entry column, it is better on spice, fpppp, gcc, espresso, eqntott and li, and equal on the other four. It is never worse. The slide also says it **often** outperforms the 2-bit predictor with unlimited entries. That happens on spice, fpppp, espresso, eqntott and li, but not on nasa7 or tomcatv (1 against 0). The biggest gain is eqntott: $18 - 6 = 12$ points, on the program whose correlated branches are slide 12's. {{fig:l25-accuracy-correlating}} redraws the chart.

:::diagram l25-accuracy-correlating
Misprediction frequency of a 4096-entry 2-bit BHT, an unlimited 2-bit BHT and a 1024-row (2,2) BHT on ten SPEC89 benchmarks (slide 20).
:::

:::explain
Each benchmark has three bars: violet for the 4096-entry 2-bit BHT, grey for the unlimited 2-bit BHT and amber for the (2,2) predictor. Start at eqntott and compare its amber bar with the other two. Then look for benchmarks where the amber bar is longer than the grey one. Find the benchmark where all three bars are 0.
:::

### Counting the Bits of a BHT {slides:L25-21} {#l25-bht-size}

Exams ask how big a BHT is, or how many rows fit a budget. One rule answers all of these.

Each row selected by the address holds $2^m$ counters, one per history pattern, and each counter has $n$ bits. So:

:::formula Bits in an (m,n) BHT {#l25-bht-size-formula}
$$
\text{total bits} = 2^m \times n \times \text{rows selected by the address}
$$
:::

The slide's three questions use it forwards and backwards.

**Given.** (1) A (0,2) predictor with 4K rows. (2) A (2,2) predictor with 16 rows. (3) A (2,2) predictor with 8K bits. Here 4K means $4 \times 1024 = 4096$ and 8K means $8 \times 1024 = 8192$.

**Find.** (1) and (2): the total bits. (3): the rows, and the address bits that index them.

**Method.** Use the formula; for (3), divide the budget by the bits per row.

:::steps The three BHT size questions of slide 21 {#l25-bht-size-steps}
1. **Bits of a (0,2) BHT with 4K rows.** $m = 0$, so each row has $2^0 = 1$ counter. Total bits $= 1 \times 2 \times 4096 = \mathbf{8192}$, which is 8K. This is a plain 2-bit BHT.
2. **Counters in 16 rows.** Each row has $2^2 = 4$ counters, so there are $4 \times 16 = \mathbf{64}$ counters.
3. **Bits in 16 rows.** Each counter has 2 bits: $64 \times 2 = \mathbf{128}$ bits.
4. **Rows in 8K bits.** One row has $2^2 \times 2 = 4 \times 2 = 8$ bits. Rows $= 8192 / 8 = \mathbf{1024}$, which is 1K.
5. **Address bits for 1K rows.** $2^{10} = 1024$, so the address must supply $\mathbf{10}$ bits to pick one of 1024 rows.
:::

Slide 21 writes the second answer as "64 × 2 = 128". The 64 is the number of counters, $2^2 \times 16 = 4 \times 16 = 64$, a step the slide does not show. Steps 2 and 3 above write it out.

**Check.**

- Case (2) is the predictor of slide 19: 16 rows and 64 counters, so $64 \times 2 = 128$ bits agrees.
- Case (3) put back into the formula: $2^2 \times 2 \times 1024 = 4 \times 2 \times 1024 = 8192$, the 8K budget.

:::widget branch-predictor preset=l25-21a
Change Global history bits (m) and Entries selected by the branch address and watch the total; then load [the 16-row (2,2) case](#try:branch-predictor?preset=l25-21b) and [the 8K bit budget](#try:branch-predictor?preset=l25-21c).
:::

:::question Sizing three more predictors {#l25-q-bht-size}
- **(a)** How many bits are in a (3,2) predictor with 1K rows?
- **(b)** A (1,2) predictor has 4K bits. How many rows does it have, and how many address bits index them?
- **(c)** A (2,2) predictor has 1K rows. How many bits wide is its whole index, address and history together?
:::

:::solution
**Given.** (a) $m = 3$, $n = 2$, 1024 rows. (b) $m = 1$, $n = 2$, $4 \times 1024 = 4096$ bits. (c) $m = 2$, $n = 2$, 1024 rows.

**Find.** (a) Total bits. (b) Rows and address bits. (c) Index width.

**Method.** Total bits $= 2^m \times n \times$ rows; the address bits are $\log_2$ of the rows; the index adds the $m$ history bits.

**(a) (3,2) with 1K rows.**

1. Counters per row: $2^3 = 8$.
2. Bits per row: $8 \times 2 = 16$.
3. Total: $16 \times 1024 = \mathbf{16384}$ bits, which is 16K.

**(b) (1,2) with 4K bits.**

1. Bits per row: $2^1 \times 2 = 2 \times 2 = 4$.
2. Rows: $4096 / 4 = \mathbf{1024}$.
3. Address bits: $2^{10} = 1024$, so $\mathbf{10}$ bits.

**(c) (2,2) with 1K rows.**

1. Address bits: $2^{10} = 1024$, so 10.
2. History bits: $m = 2$.
3. Index width: $10 + 2 = \mathbf{12}$ bits.

**Check.**

- (a) Count counters first: $8 \times 1024 = 8192$ counters, and $8192 \times 2 = 16384$ bits.
- (b) Put back: $2 \times 2 \times 1024 = 4 \times 1024 = 4096$ bits.
- (c) $2^{12} = 4096$ indexes, and the predictor has $4 \times 1024 = 4096$ counters, one per index.

**Answer.**

- (a) **16K bits**, which is 16384.
- (b) **1K rows**, indexed by **10** address bits.
- (c) The index is **12** bits wide: 10 address bits and 2 history bits.
:::

On these benchmarks, history bits buy more accuracy than extra rows, most of all for programs whose branches depend on each other.

## Tournament Predictors {slides:L25-22} {#l25-tournament-predictors}

Correlating predictors were introduced because the 2-bit local predictor failed on some important branches, and adding global information improved them. But many branches, such as loop branches, are still predicted best from their own past. Different branches want different kinds of history.

A **tournament predictor** keeps two predictors, one based on global information and one based on local information. A **selector** then chooses, for each branch, which one to believe. The slide's hope is to **select the right predictor for the right branch**, or for the right context of a branch. Think of it like this: two advisers each give a guess for every branch. You keep a score of which adviser has been right for that branch lately.

### The Alpha 21264 Tournament Predictor {slides:L25-23} {#l25-alpha-21264}

The Alpha 21264 processor has a tournament predictor. Slides 23 to 25 describe its three parts and their sizes.

The selector is a table of 4K 2-bit counters. The **global predictor** also has 4K entries. It is indexed by the outcomes of the last 12 branches, and $2^{12} = 4096$, so every 12-bit pattern has its own entry. Each entry is a standard 2-bit predictor. In the 12-bit pattern, bit $i$ is 1 when the $i$-th earlier branch was taken and 0 when it was not.

Each selector counter moves as slide 23's figure shows. Call the two predictors 1 and 2. Each arrow carries a pair of bits. The first bit is 1 when predictor 1 was right and 0 when it was wrong. The second bit says the same for predictor 2. The four states are two "use 1" and two "use 2", one strong and one weak of each:

| Selector state | Pair 00: both wrong | Pair 01: only 2 right | Pair 10: only 1 right | Pair 11: both right |
| :- | :- | :- | :- | :- |
| strong "use 1" | stays | weak "use 1" | stays | stays |
| weak "use 1" | stays | weak "use 2" | strong "use 1" | stays |
| weak "use 2" | stays | strong "use 2" | weak "use 1" | stays |
| strong "use 2" | stays | stays | weak "use 2" | stays |

In plain words: the selector moves one step toward the predictor that was right when the other was wrong. When both are right, or both wrong, it learns nothing and stays.

{slides:L25-24}

The **local predictor** has two levels:

- The top level is a **local history table** of 1K entries of 10 bits each, indexed by the branch's address. An entry holds the last 10 outcomes of the branches that map to it. The slide notes that **the 10-bit history allows patterns of 10 branches to be discovered and predicted**.
- The next level is a table of 1K **3-bit saturating counters**, which give the local prediction. The 10-bit history picks the counter, and $2^{10} = 1024$, so every history pattern has its own counter.

Take a loop branch that is taken 9 times and then not taken, with its own history entry. Each of its 10 positions in the loop has a different 10-bit history, so each picks its own counter. Once those counters have warmed up, the history "nine taken" picks a counter that has learned "not taken next", and the exit is predicted too. {{fig:l25-alpha-tournament}} draws the whole predictor and its selector.

:::diagram l25-alpha-tournament
The Alpha 21264 tournament predictor: (a) the local, global and choice tables feeding one multiplexor; (b) the selector's state diagram (slides 23 to 25).
:::

:::explain
Panel (a) runs from left to right. The program counter indexes the local history table, whose 10-bit entry indexes the local counters. The 12-bit global history indexes both the global table and the choice table. Follow the choice table's output to the multiplexor: it decides which prediction becomes the final one. Panel (b) is the selector for one choice counter, with the pair on each arrow written as (predictor 1 right, predictor 2 right). Find the arrow labelled 01 that leaves weak "use 1".
:::

{slides:L25-25}

Slide 25 adds up the storage. Each table's size is its entries times its bits per entry.

1. **Choice counters:** $4\text{K} \times 2 = 8\text{K}$ bits.
2. **Global predictor:** $4\text{K} \times 2 = 8\text{K}$ bits.
3. **Local history table:** $1\text{K} \times 10 = 10\text{K}$ bits.
4. **Local counters:** $1\text{K} \times 3 = 3\text{K}$ bits.
5. **Total:** $8 + 8 + 10 + 3 = \mathbf{29}$K bits, which is $29 \times 1024 = 29696$ bits.

**Check.** Group by kind instead: the two 4K tables of 2 bits are $2 \times 8 = 16$K, the two local tables are $10 + 3 = 13$K, and $16 + 13 = 29$K. The slide adds that this takes about 180K transistors.

:::question A longer local history {#l25-q-alpha-variant}
Suppose the Alpha 21264's local history entries were 12 bits long instead of 10, with still 1K of them. Each history pattern still needs its own 3-bit counter. How big is the local counter table, and what is the total size of the predictor?
:::

:::solution
**Given.** Choice table: 4K × 2 bits. Global table: 4K × 2 bits. Local history table: 1K × 12 bits. Local counters: 3 bits each, one per 12-bit history pattern.

**Find.** The local counter table's size and the total size.

**Method.** A table's size is its entries times its bits per entry; the counter table needs one entry per history pattern.

1. **Local counter entries:** $2^{12} = 4096$, which is 4K.
2. **Local counter table:** $4\text{K} \times 3 = \mathbf{12}$K bits.
3. **Local history table:** $1\text{K} \times 12 = 12$K bits.
4. **Choice and global tables:** $4\text{K} \times 2 = 8$K bits each.
5. **Total:** $8 + 8 + 12 + 12 = \mathbf{40}$K bits, which is $40 \times 1024 = 40960$ bits.

**Check.** Start from the 29K of slide 25 and add only what changed. The history table grows by $1\text{K} \times 2 = 2$K. The counters grow from 1K to 4K entries of 3 bits, which adds $3\text{K} \times 3 = 9$K. So the total is $29 + 2 + 9 = 40$K.

**Answer.** The local counter table needs **12K bits** (4K counters of 3 bits), and the whole predictor **40K bits**. Two more history bits make the counter table four times bigger.
:::

### A Worked Tournament Example {slides:L25-26} {#l25-tournament-example}

Slides 26 to 36 run a small tournament predictor on three branches. One warning before the walk: in three places the slides change a table in a way no stated rule explains. These notes follow the slides as drawn, and at each such place say what the rule used everywhere else would give.

The example has five parts. The slides print only the short names; the long names are the notes' readings.

| Part | Size | What it holds |
| :- | :- | :- |
| local history table (LHT) | 8 rows of 3 bits | The last 3 outcomes seen at that row |
| local prediction table (LPT) | 8 rows of 2 bits | 2-bit counters, picked by an LHT entry |
| global prediction table (GPT) | 8 rows of 2 bits | 2-bit counters, picked by the GHR |
| choice prediction table (CPT) | 8 rows of 2 bits | Selector counters, picked by the GHR |
| global history register (GHR) | 3 bits | The last 3 branch outcomes |

Rows are numbered 0 to 7 from the top. A prediction is looked up in four moves:

1. The low 3 bits of the branch address pick an LHT row. The slide labels them "add bits".
2. That LHT entry, read as a number, picks an LPT row: the local prediction.
3. The GHR, read as a number, picks a GPT row, which gives the global prediction. It also picks the same CPT row, which gives the choice.
4. A 2-bit entry predicts taken when its first bit is 1. The CPT entry chooses which of the two predictions is used.

The slides never say which CPT values mean "local". They can be read off the example. On slide 28 the CPT entry is 01, and the slide labels the choice GP (global prediction). On slides 31 and 34 the entries are 11 and 10, and the slide labels the choice LP (local prediction). So a CPT entry whose first bit is 1 chooses the local prediction. Take predictor 1 as local and predictor 2 as global. Then 11 is strong "use local", 10 weak "use local", 01 weak "use global" and 00 strong "use global".

After the outcome, the slides update the tables like this:

- The LHT entry and the GHR shift left by one place. The new outcome enters on the right: 1 for taken, 0 for not taken.
- The LPT and GPT entries used count up by 1 on taken and down by 1 on not taken, stopping at 00 and 11. This is the 2-bit counter of [slide 10](#l25-n-bit-counters).
- The CPT entry used moves by the selector table of slide 23.

**Given.** The tables on slide 26, before any branch:

| Row | LHT | LPT | GPT | CPT |
| :-: | :-: | :-: | :-: | :-: |
| 0 | 010 | 01 | 01 | 00 |
| 1 | 100 | 01 | 11 | 11 |
| 2 | 001 | 11 | 10 | 10 |
| 3 | 000 | 10 | 11 | 10 |
| 4 | 011 | 00 | 00 | 01 |
| 5 | 110 | 00 | 01 | 11 |
| 6 | 000 | 10 | 10 | 01 |
| 7 | 100 | 01 | 01 | 10 |

The GHR holds 110. The black arrows on slide 26 are a fixed drawing: they do not point at the rows any branch uses. From slide 28 on, the rows used are printed in red. {{fig:l25-tournament-example}} shows the slide 26 tables with the rows branch 1 reads marked.

:::diagram l25-tournament-example
The tournament example of slide 26 with the rows read by branch 1 (address 100100, GHR 110) marked.
:::

:::explain
The four tables stand from left to right: LHT, LPT, GPT and CPT, with the GHR above, between the GPT and the CPT. Start at the address 100100 on the left: its last three bits, 100, pick LHT row 4. The arrow from that blue entry, 011, leads to LPT row 3. Then follow the GHR, 110, to row 6 of both the GPT and the CPT. Find the blue CPT entry, 01, and follow its line to the multiplexor.
:::

**Find.** The prediction for each of the three branches, whether it was right, and the tables after each update.

**Method.** Look up with the four moves above, then update with the three rules.

{slides:L25-27..30}

:::steps Branch 1: address 100100, taken {#l25-tournament-branch1}
1. **Local lookup.** ([Slide 27](#slide:L25-27), [Slide 28](#slide:L25-28)) The low bits 100 = 4 pick LHT row 4, which holds 011. And 011 = 3 picks LPT row 3, which holds 10. Its first bit is 1, so the local prediction is **taken**.
2. **Global lookup.** ([Slide 28](#slide:L25-28)) GHR 110 = 6 picks GPT row 6, which holds 10: the global prediction is taken. CPT row 6 holds 01, which chooses global (the slide's GP). So the prediction is **taken**.
3. **Outcome.** ([Slide 29](#slide:L25-29)) The branch is taken, so the prediction is right. Both predictors were right too.
4. **Updates.** ([Slide 30](#slide:L25-30)) LHT row 4: shift 011 left and append 1, giving 111. LPT row 3: 10 counts up to 11. GPT row 6: 10 counts up to 11. GHR: 110 shifted, with 1 appended, gives 101. CPT row 6: both were right (pair 11), so it stays 01. Slide 30 shows every one of these values.
:::

{slides:L25-31..33}

:::steps Branch 2: address 100010, not taken {#l25-tournament-branch2}
1. **Local lookup.** ([Slide 31](#slide:L25-31)) The low bits 010 = 2 pick LHT row 2, which holds 001. And 001 = 1 picks LPT row 1, which holds 01. The first bit is 0, so the local prediction is **not taken**.
2. **Global lookup.** ([Slide 31](#slide:L25-31)) GHR 101 = 5 picks GPT row 5, which holds 01: global not taken. CPT row 5 holds 11, strong "use local" (the slide's LP). So the prediction is **not taken**.
3. **Outcome.** ([Slide 32](#slide:L25-32)) The branch is not taken, so the prediction is right, and both predictors were right.
4. **Updates.** ([Slide 33](#slide:L25-33)) LPT row 1: 01 counts down to 00. GPT row 5: 01 counts down to 00. GHR: 101 shifted, with 0 appended, gives 010. CPT row 5: pair 11, so it stays 11. These four match slide 33.
5. **LHT row 2, an unexplained change.** ([Slide 33](#slide:L25-33)) The shift rule gives 001 shifted left with 0 appended: **010**. Slide 33 shows **000**. Slide 30 used the left shift for LHT row 4 (011 to 111). A right shift with the new bit entering on the left would give 000 here, but 101, not 111, on slide 30. So no single shift explains both slides. These notes keep the slide's 000, because the later slides build on it.
:::

{slides:L25-34..36}

:::steps Branch 3: address 110100, taken {#l25-tournament-branch3}
1. **A change before the lookup.** ([Slide 34](#slide:L25-34)) GPT row 7 reads **00** on slide 34, but it was 01 on slide 33, and no branch has used row 7. No stated rule changes it. Branch 3 does not read row 7, so its prediction is not affected.
2. **Local lookup.** ([Slide 34](#slide:L25-34)) The low bits 100 = 4 pick LHT row 4 again. Branch 3 shares this local history with branch 1, because their addresses end in the same bits. Row 4 now holds 111, and 111 = 7 picks LPT row 7, which holds 01. The local prediction is **not taken**.
3. **Global lookup.** ([Slide 34](#slide:L25-34)) GHR 010 = 2 picks GPT row 2, which holds 10: global taken. CPT row 2 holds 10, weak "use local" (the slide's LP). So the prediction is **not taken**.
4. **Outcome.** ([Slide 35](#slide:L25-35)) The branch is taken, so this is a **misprediction**. Local was wrong and global was right.
5. **Updates.** ([Slide 36](#slide:L25-36)) LHT row 4: 111 shifted, with 1 appended, stays 111. LPT row 7: 01 counts up to 10. GPT row 2: 10 counts up to 11. GHR: 010 shifted, with 1 appended, gives 101. CPT row 2: pair 01 (only global right), so weak "use local" moves to weak "use global": 10 becomes 01. All five match slide 36.
6. **CPT row 3, an unexplained change.** ([Slide 36](#slide:L25-36)) CPT row 3 reads **11** on slide 36, but it was 10 and branch 3 updated row 2, not row 3. No stated rule changes it.
:::

The LPT update in step 5 also shows that the slides count here. With the [slide 7 figure](#l25-two-bit-predictor), 01 on a taken branch would jump to 11, not 10.

The three predictions were taken, not taken and not taken. The outcomes were taken, not taken and taken. So **2** predictions were right and **1** was wrong. The tables on slide 36, after the three branches:

| Row | LHT | LPT | GPT | CPT | Why |
| :-: | :-: | :-: | :-: | :-: | :- |
| 0 | 010 | 01 | 01 | 00 | no change |
| 1 | 100 | 00 | 11 | 11 | LPT: branch 2 counted down, 01 to 00 |
| 2 | 000 | 11 | 11 | 01 | LHT: branch 2, slide shows 000 (rule gives 010); GPT: branch 3 counted up, 10 to 11; CPT: branch 3, pair 01, 10 to 01 |
| 3 | 000 | 11 | 11 | 11 | LPT: branch 1 counted up, 10 to 11; CPT: 10 to 11 with no branch using row 3 |
| 4 | 111 | 00 | 00 | 01 | LHT: branch 1 shifted in 1, 011 to 111 (branch 3 kept 111) |
| 5 | 110 | 00 | 00 | 11 | GPT: branch 2 counted down, 01 to 00 |
| 6 | 000 | 10 | 11 | 01 | GPT: branch 1 counted up, 10 to 11 |
| 7 | 100 | 10 | 00 | 10 | LPT: branch 3 counted up, 01 to 10; GPT: 01 to 00 with no branch using row 7 |

The GHR holds 101.

**Check.** Test the tables against the rule without replaying the walk. The rule lets each branch change one row in each of the four tables. So three branches change at most three rows of each table. The last column shows 11 changes. Nine of them sit in rows a branch used, each by one counter step or one shift, except LHT row 2. The other two, GPT row 7 and CPT row 3, are in rows no branch used. So the test finds exactly the three places named in the walk. It would also catch a lookup row read wrongly, because the change would then sit in the wrong row.

:::question A fourth branch {#l25-q-tournament-next}
Start from the tables of slide 36, with the GHR at 101. A fourth branch at address 101010 is taken.

- **(a)** Using the tables as slide 36 prints them, give the local and global predictions, the choice, the final prediction, and every update.
- **(b)** Repeat the lookup if LHT row 2 held 010, the value the shift rule gives for branch 2. What changes?
:::

:::solution
**Given.** Slide 36's tables: LHT row 2 = 000, LPT row 0 = 01, LPT row 2 = 11, GPT row 5 = 00, CPT row 5 = 11, GHR 101. Branch address 101010, outcome taken.

**Find.** (a) The predictions, choice, result and updates with the printed tables. (b) The same with LHT row 2 = 010.

**Method.** The low address bits pick the LHT row, and its entry picks the LPT row. The GHR picks the GPT row and the CPT row. Afterwards, shift the LHT entry and the GHR, count the LPT and GPT entries, and move the CPT entry toward the predictor that alone was right.

**(a) With the printed tables.**

1. **Local.** Low bits 010 = 2 pick LHT row 2 = 000; 000 = 0 picks LPT row 0 = 01, so local predicts **not taken**.
2. **Global.** GHR 101 = 5 picks GPT row 5 = 00, so global predicts **not taken**.
3. **Choice.** CPT row 5 = 11, strong "use local", so the prediction is **not taken**.
4. **Result.** The branch is taken: a misprediction, and both predictors were wrong (pair 00).
5. **Updates.** LHT row 2: 000 shifted, 1 appended, gives 001. LPT row 0: 01 counts up to 10. GPT row 5: 00 counts up to 01. GHR: 101 shifted, 1 appended, gives 011. CPT row 5: pair 00, so it stays 11.

**(b) With LHT row 2 = 010.**

1. **Local.** 010 = 2 picks LPT row 2 = 11, so local predicts **taken**.
2. **Global and choice.** Unchanged: global not taken, CPT row 5 = 11 chooses local. The prediction is **taken**, which is right.
3. **Updates.** LHT row 2: 010 shifted, 1 appended, gives 101. LPT row 2: 11 is already the top, so it stays 11. GPT row 5: 00 to 01. GHR: 011. CPT row 5: only local was right (pair 10), and strong "use local" stays 11.

**Check.** In (a) the selector must not move, because neither predictor was right: with pair 00 every state in slide 23's table stays. In (b) a pair 10 moves the selector toward local, but it is already at strong "use local", so it stays too. Both cases leave CPT row 5 at 11, while the slide's one moving CPT update (branch 3, pair 01) is not repeated.

**Answer.**

- (a) Local and global both predict not taken, the CPT chooses local, and the branch is mispredicted. Afterwards LHT row 2 = 001, LPT row 0 = 10, GPT row 5 = 01, GHR = 011 and CPT row 5 = 11.
- (b) With LHT row 2 = 010, the local prediction comes from LPT row 2 = 11. So the predictor says taken and is right. The one unexplained slide change decides whether this branch is predicted correctly.
:::

### Which Predictor Wins, and How Accurate {slides:L25-37} {#l25-prediction-accuracy}

A tournament predictor only pays off if the two predictors really win on different branches. Slides 37 to 39 measure that on SPEC89.

Slide 37 gives, for each program, the share of predictions that the selector took from the local predictor:

| Benchmark | From the local predictor | From the global predictor |
| :- | :-: | :-: |
| nasa7 | 98% | $100 - 98 = 2\%$ |
| matrix300 | 100% | $100 - 100 = 0\%$ |
| tomcatv | 94% | $100 - 94 = 6\%$ |
| doduc | 90% | $100 - 90 = 10\%$ |
| spice | 55% | $100 - 55 = 45\%$ |
| fpppp | 76% | $100 - 76 = 24\%$ |
| gcc | 72% | $100 - 72 = 28\%$ |
| espresso | 63% | $100 - 63 = 37\%$ |
| eqntott | 37% | $100 - 37 = 63\%$ |
| li | 69% | $100 - 69 = 31\%$ |

The first four FP programs take 90% or more of their predictions from the local predictor. The slide gives no reason. A likely one is that their branches are mostly loop branches, which their own history predicts well. eqntott is the only program that uses the global predictor most. Its correlated branches are the ones of slide 12.

{slides:L25-38}

Slide 38 compares three predictors on six programs. One of them is static: **profile-based** prediction. The program is run once and the outcome of each branch is recorded; the slide calls this the **branch profile from last execution**. Each branch is then given the guess that was right most often in that run.

**Given.** Accuracy in percent, read from slide 38.

| Benchmark | Profile-based | 2-bit counter | Tournament |
| :- | :-: | :-: | :-: |
| tomcatv | 99 | 99 | 100 |
| doduc | 95 | 84 | 97 |
| fpppp | 86 | 82 | 98 |
| li | 88 | 77 | 98 |
| espresso | 86 | 82 | 96 |
| gcc | 88 | 70 | 94 |

The tournament predictor is the most accurate on all six. The 2-bit counter is the least accurate on five, and ties with profile-based on tomcatv. The biggest gap is gcc: the tournament is $94 - 70 = 24$ points above the 2-bit counter. {{fig:l25-accuracy-tournament}} redraws the chart.

:::diagram l25-accuracy-tournament
Prediction accuracy of profile-based, 2-bit counter and tournament predictors on six SPEC89 benchmarks (slide 38).
:::

:::explain
Each benchmark has three bars: amber for profile-based, grey for the 2-bit counter and violet for the tournament predictor. The accuracy is written at the end of each bar. Start at gcc and compare its grey bar with its violet bar. Then check that the violet bar is the longest in every group. Find the one group where the amber and grey bars have the same length.
:::

{slides:L25-39}

Slide 39 asks how accuracy depends on the total size of the predictor, from 0 to 128 Kbits. These values are read from the chart, so they are approximate.

| Predictor | About 8 Kbits | About 32 Kbits | 128 Kbits |
| :- | :-: | :-: | :-: |
| Local, 2-bit counters | 7.2% | 6.7% | 6.7% |
| Correlating, (2,2) | 4.5% | 4.0% | 3.7% |
| Tournament | 3.7% | 3.4% | 2.7% |

Every curve falls steeply over the first few Kbits and then flattens. The local predictor stops improving at about 32 Kbits, which agrees with slide 9: more entries no longer help it. At every size shown, the tournament predictor has the lowest misprediction rate. {{fig:l25-accuracy-size}} redraws the three curves.

:::diagram l25-accuracy-size
Conditional branch misprediction rate against total predictor size for local 2-bit, correlating (2,2) and tournament predictors (slide 39).
:::

:::explain
The horizontal axis is the total predictor size in Kbits and the vertical axis the misprediction rate. Follow the grey curve of the local predictor: it falls fast and then stays flat near 6.7%. Then compare the amber correlating curve and the violet tournament curve. Find the misprediction rate of the tournament predictor at 128 Kbits.
:::

A selector lets each branch use the kind of history that predicts it best. On these benchmarks that puts the tournament predictor ahead of both other kinds at every size.

## The Branch Target Buffer {slides:L25-40} {#l25-branch-target-buffer}

A correct "taken" guess is not enough on its own. To fetch from the target in the very next cycle, the pipeline needs the target address early. It needs it while the branch is still being fetched, before it is decoded. Every predictor so far gives only a direction: taken or not taken.

The **branch target buffer** (BTB) supplies that address. In the slide's words, it **is going to supply the address for a predicted branch**. The processor fetches the instruction at that address and carries on. If the guess was wrong, the usual flush repairs it later.

{slides:L25-41}

Slide 41 calls the BTB a **cache like structure to store the last seen target address for a given branch**. Each entry has two fields:

| Field | What it holds |
| :- | :- |
| tag | Bits of the branch's address, to check that this entry belongs to this branch |
| target | The target address the branch jumped to the last time it was taken |

The slide's drawing works like this. The address of the instruction being fetched goes to three places at once.

1. **The tags.** One comparator per entry compares the address with that entry's tag. An OR gate joins the comparator outputs into "BTB hit?": 1 when some entry matches.
2. **The targets.** A multiplexor, driven by the comparators, passes the target of the matching entry. This is the **taken target**.
3. **The adder.** The address plus the size of the instruction gives the **not taken target**, the next instruction in memory. For MIPS the size is 4 bytes.

A final multiplexor picks the branch target. The **branch direction predictor**, any of the predictors above, drives it: 1 selects the taken target and 0 the not taken target. The BTB is read in IF using only the fetch address. So it can steer fetch before ID has decoded the instruction. That timing point is a standard fact the slide's drawing implies rather than states.

{slides:L25-42}

Slide 42 gives the penalty for each case, in clock cycles:

| In the buffer? | Prediction | Actual branch | Penalty cycles | What happened |
| :- | :- | :- | :-: | :- |
| yes | taken | taken | 0 | Fetch went to the stored target, which was right |
| yes | taken | not taken | 2 | Fetch went to the target, but the next instruction was needed |
| no | (none) | taken | 2 | Fetch went on to the next instruction, but the target was needed |
| no | (none) | not taken | 0 | Fetch went on to the next instruction, which was right |

The two 0 rows are the cases where fetch already went the right way. The two 2 rows are the cases where the wrongly fetched instructions must be flushed. The slide gives 2 cycles without saying how they arise; they depend on the pipeline the table assumes. These notes use the slide's 2.

{{fig:l25-btb}} redraws the structure and adds the fetch flow behind the penalty table.

:::diagram l25-btb
The branch target buffer: (a) the structure of slide 41 with tag comparators, the hit signal and the target multiplexors; (b) the fetch flow and the four penalty cases of slide 42.
:::

:::explain
In panel (a), start at the branch address at the top and follow it to the comparators under each tag. Then follow their outputs to the OR gate that gives "BTB hit?". Follow the targets down to the multiplexor and on to the final multiplexor, where the direction predictor chooses 0 or 1. Panel (b) is a flow from the program counter (PC). On a BTB hit, fetch goes to the stored target; on a miss, it goes to PC + 4. Find the two red ends of panel (b), which cost 2 cycles each.
:::

:::question The average branch penalty with a BTB {#l25-q-btb-penalty}
A processor uses the BTB of slide 42 with its penalties. 90% of branches are found in the BTB, and the BTB's taken prediction is right for 90% of those. Of the branches not found in the BTB, 60% are taken.

- **(a)** Find the average penalty per branch.
- **(b)** Branches are 20% of all instructions, and the cycles per instruction (CPI) without branch penalties is 1. Find the CPI.
:::

:::solution
**Given.**

| Quantity | Value |
| :- | :- |
| Branches found in the BTB | 90% |
| Taken prediction right, among those found | 90% |
| Taken, among those not found | 60% |
| Penalty: found, predicted taken, not taken | 2 cycles |
| Penalty: not found, taken | 2 cycles |
| Penalty: the two other cases | 0 cycles |
| Branches among all instructions | 20% |
| CPI without branch penalties | 1 |

**Find.** (a) The average penalty per branch. (b) The CPI.

**Method.** For each case, multiply its share of branches by its penalty, and add the four products: that is the average penalty. Then CPI $=$ base CPI $+$ branch share $\times$ average penalty.

**(a) Average penalty.**

1. **Found and wrong:** $0.9 \times (1 - 0.9) = 0.9 \times 0.1 = 0.09$ of branches, at 2 cycles.
2. **Not found and taken:** $(1 - 0.9) \times 0.6 = 0.1 \times 0.6 = 0.06$ of branches, at 2 cycles.
3. **The two 0-cycle cases.** They add nothing.
4. **Average:** $(0.09 + 0.06) \times 2 = 0.15 \times 2 = \mathbf{0.30}$ cycles per branch.

**(b) CPI.**

1. **Penalty per instruction:** $0.2 \times 0.30 = 0.06$ cycles.
2. **CPI:** $1 + 0.06 = \mathbf{1.06}$.

**Check.** Count per 1000 branches. 900 are found, and 90 of those are wrong; 100 are not found, and 60 of those are taken. That is $90 + 60 = 150$ penalised branches at 2 cycles: $150 \times 2 = 300$ cycles, and $300 / 1000 = 0.30$ per branch.

**Answer.** (a) The average penalty is **0.30 cycles per branch**. (b) The CPI is **1.06**.
:::

The BTB removes the wait for the target address, and the direction predictor decides whether that target is used.

## Quick Revision: Branch Predictors {slides:none} {#l25-rev-branch-predictors}

:::recap Static, 1-bit, 2-bit and n-bit predictors {#l25-rev-simple}
- MIPS has ==one== branch delay slot, because the branch is decided in ID. [Delayed branch](#l25-delayed-branch)
- A BHT is indexed by ==low bits of the branch address== (bits 11 to 2 for 1K entries). [1-bit predictor](#l25-one-bit-predictor)
- On a loop taken 9 times then not taken once, a 1-bit predictor is right ==80%== of the time and a 2-bit predictor ==90%==. [2-bit predictor](#l25-two-bit-predictor)
- In the slide 7 figure, 10 on not taken goes to ==00== and 01 on taken goes to ==11==. [2-bit predictor](#l25-two-bit-predictor)
- An n-bit counter holds ==0 to $2^n - 1$== and predicts taken when ==$X \ge 2^{n-1}$==. [n-bit counters](#l25-n-bit-counters)
:::

:::recap Correlating predictors {#l25-rev-correlating}
- An (m,n) predictor uses the last ==m== branches to choose one of ==$2^m$== n-bit predictors. [(m,n) predictors](#l25-mn-predictors)
- Total bits $=$ ==$2^m \times n \times \text{rows}$==. [BHT size](#l25-bht-size)
- Slide 21's answers: (0,2) with 4K rows has ==8K== bits; (2,2) with 16 rows has ==128== bits; (2,2) with 8K bits has ==1K rows and 10 address bits==. [BHT size](#l25-bht-size)
:::

:::recap Tournament predictors and the BTB {#l25-rev-tournament}
- The Alpha 21264 predictor holds ==29K== bits: $8 + 8 + 10 + 3$. [Alpha 21264](#l25-alpha-21264)
- The selector moves toward the predictor that was ==right when the other was wrong==. [Alpha 21264](#l25-alpha-21264)
- A BTB entry stores a tag and the ==last seen target== of a branch. [BTB](#l25-branch-target-buffer)
- Slide 42's penalties, in the table's order: ==0, 2, 2, 0== cycles. [BTB](#l25-branch-target-buffer)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| branch delay slot | delay slot | #l25-delayed-branch | The place right after a branch; the instruction there always runs, whether the branch is taken or not. |
| dynamic prediction | | #l25-one-bit-predictor | Branch prediction in hardware that records what each branch did and guesses it will do the same again. |
| branch history table | BHT; branch prediction buffer | #l25-one-bit-predictor | A small memory of prediction entries indexed by low bits of the branch address. |
| prediction bit | history bit | #l25-one-bit-predictor | In a 1-bit BHT, the bit that records whether the branch was taken (1) or not taken (0) last time. |
| 2-bit predictor | 2-bit prediction | #l25-two-bit-predictor | A BHT whose entries have four states, so that from 11 or 00 the guess changes only after two wrong guesses in a row. |
| n-bit counter | n-bit counters | #l25-n-bit-counters | A counter $X$ from 0 to $2^n - 1$ that adds 1 on taken, subtracts 1 on not taken, and predicts taken when $X \ge 2^{n-1}$. |
| saturating counter | saturating counters | #l25-n-bit-counters | A counter that stops at its smallest and largest values instead of wrapping round. |
| correlating predictor | two-level predictor; correlating predictors | #l25-why-correlate | A predictor that also uses the recent outcomes of other branches, which is global information. |
| (m,n) predictor | (m,n) predictors | #l25-mn-predictors | A predictor that uses the last m branch outcomes to choose one of $2^m$ predictors, each an n-bit predictor. |
| global history register | GHR | #l25-mn-predictors | An m-bit shift register holding the last m branch outcomes; the newest shifts in on the right. |
| tournament predictor | tournament predictors | #l25-tournament-predictors | A predictor with a global and a local predictor and a selector that chooses one of them for each branch. |
| selector | | #l25-tournament-predictors | In a tournament predictor, the table of 2-bit counters that chooses which of the two predictors is used. |
| local history table | LHT | #l25-alpha-21264 | A table, indexed by branch address, whose entries hold the last few outcomes of the branches that map there. |
| global predictor | | #l25-alpha-21264 | In the Alpha 21264, 4K 2-bit predictors indexed by the outcomes of the last 12 branches. |
| local predictor | | #l25-alpha-21264 | In the Alpha 21264, a local history table whose entries pick one of 1K 3-bit saturating counters. |
| profile-based | profile-based prediction | #l25-prediction-accuracy | Static prediction that gives each branch the guess that was right most often in an earlier run of the program. |
| branch target buffer | BTB | #l25-branch-target-buffer | A cache-like table that stores, for each branch, a tag and the last seen target address, read during fetch. |
| branch direction predictor | | #l25-branch-target-buffer | Any predictor that says taken or not taken; in a BTB it chooses between the taken and not taken targets. |
| taken | | | hide |
| not taken | | | hide |
| static | | | hide |
| dynamic | | | hide |
| one | | | hide |
| cannot | | | hide |
| key idea | | | hide |
| correlated | | | hide |
| global | | | hide |
| local | | | hide |
| rows | | | hide |
| counters | | | hide |
| frequency of mispredictions | | | hide |
| misprediction | | | hide |
| often | | | hide |
| mis-predictions only on first iteration | | | hide |
| branch profile from last execution | | | hide |
| taken target | | | hide |
| not taken target | | | hide |
| T | | | hide |
:::
