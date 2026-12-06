# Branch Predictors {slides:L25-1} {#l25-branch-predictors}

Every wrong guess on a branch wastes clock cycles while the pipeline flushes the instructions fetched behind it ([Moving the Branch Decision to ID and Flushing](#l21b-branch-in-id)). Even with the branch decided in the ID stage, each misprediction still costs one cycle. A hardware predictor cuts those losses by remembering what each branch did before and guessing that its pattern will repeat.

{slides:L25-2}

This chapter builds from compile-time methods up to modern hardware predictors ([Slide 2](#slide:L25-2)). We start with static techniques that make no use of run-time history, then move to dynamic 1-bit, 2-bit, and $n$-bit predictors. Next come correlating predictors that track other recent branches, tournament predictors that choose between local and global history, and the branch target buffer that supplies the target address during instruction fetch.

Throughout the diagrams of this chapter, colours keep fixed meanings. Green marks a correct prediction, called a hit, or a predict-taken state. Red marks a misprediction, called a miss, or a predict-not-taken state. Blue marks the table entry or path currently being read.

## Static Techniques {slides:L25-3} {#l25-static-techniques}

Before adding prediction hardware to the processor, a compiler can try to hide the branch delay or fix a guess ahead of time. Static techniques decide everything at compile time, before the program runs.

### The Delayed Branch {#l25-delayed-branch}

In a 5-stage pipeline (Instruction Fetch, Instruction Decode, Execute, Memory, Writeback), the processor fetches the instruction right after a branch before the branch outcome is known. In a **delayed branch**, first met in the Lecture 18 notes on the page for Lectures 1 to 20, hardware changes the rule of execution. The instruction immediately after the branch always runs, whether the branch is taken or not. That position right after the branch is called the **branch delay slot**.

[Slide 3](#slide:L25-3) states the compiler's job: the compiler statically schedules an independent instruction into the branch delay slot. Because the hardware always executes the delay slot instruction, taken or not, no cycle is wasted when the compiler finds useful work to put there. Slide 3 prints "is always executes", a minor slip for "always executes".

How many branch delay slots does the Microprocessor without Interlocked Pipelined Stages (MIPS) architecture need? The answer is **1**. In the optimised 5-stage MIPS pipeline ([Moving the Branch Decision to ID and Flushing](#l21b-branch-in-id)), the comparator and target adder sit in the ID stage. Therefore the branch decision finishes after just one instruction has been fetched behind the branch.

As an addition beyond [Slide 3](#slide:L25-3), a compiler looks in three places for an instruction to move into the delay slot. Each source has its own safety condition and best use case.

| Source of filler | When it is legal | When it helps most |
| :- | :- | :- |
| **From before the branch** | The branch does not depend on the moved instruction's result, and moving it breaks no earlier data dependence. | Always useful, whether the branch is taken or not. |
| **From the branch target** | Running the moved instruction is harmless when the branch is not taken: its destination register is overwritten before being read on the fall-through path, and it raises no unwanted exception. | Branches that are usually taken, such as loop-closing branches. |
| **From the fall-through path** | Running the moved instruction is harmless when the branch is taken: its destination register is not needed at the branch target, and it raises no unwanted exception. | Branches that are usually not taken. |

Take a small case of moving an instruction from before the branch. Suppose the code reads `add $s1, $s2, $s3` followed by `beq $s4, $zero, L`. Here `add` writes `$s1`, while `beq` reads only `$s4` and `$zero`. Because the branch does not depend on `$s1`, the compiler can safely move `add $s1, $s2, $s3` into the delay slot after `beq`. By contrast, if the first instruction were `add $s4, $s2, $s3`, it could not move into the slot, because `beq` needs the new `$s4` before deciding whether to branch.

{{fig:l25-delay-slot-choices}} shows all three filler choices side by side. This diagram is an addition drawn by these notes, because [Slide 3](#slide:L25-3) has no figure.

:::diagram l25-delay-slot-choices
Three ways to fill a branch delay slot: from before the branch, from the branch target, and from the fall-through path.
:::

:::explain
The figure shows three code panels for the three places a compiler can pull a delay-slot filler from. In each panel, the blue box is the instruction chosen to move, the dashed green box is the delay slot directly after `beq`, and the blue arrow shows the move. Look at panel (a) first: `add $s1, $s2, $s3` moves down past `beq $s4, $zero, L` because `$s1` is independent of `$s4`. Then find the safety note at the bottom of panel (b), which states that moving `sub $t4, $t5, $t6` from target `L` is safe only if executing it is harmless when the branch is not taken.
:::

### Static Prediction {slides:L25-4} {#l25-static-prediction}

When the pipeline uses prediction instead of delay slots, the simplest option guesses without tracking what the branch has done during execution. **Static prediction** fixes the guess for a branch without using its run-time history, ignoring whether it was recently taken, not taken, or how often it went each way ([Slide 4](#slide:L25-4)).

| Static scheme | How it chooses | Trade-off |
| :- | :- | :- |
| **Predict always taken** | Assumes every branch jumps to its target. | Fits loop-closing branches well, but misses branches that usually fall through. |
| **Predict always not taken** | Assumes every branch falls through to `PC + 4`. | Matches the fixed rule in [Control Hazards](#l21b-pipelined-hazards), with no target calculation in IF, but misses most loop iterations. |
| **Compile-time analysis** | Analyses program structure, or uses an earlier run's branch profile (called **profile-based prediction** on [Slide 38](#slide:L25-38)), to assign a fixed guess to each branch. | More accurate than one global rule, yet still unable to adapt when a branch changes behaviour mid-run. |

Test the two simplest rules on a small loop branch that is taken 9 times in a row and then not taken once, for 10 executions in total. Predicting always taken guesses 9 of the 10 outcomes right, for an accuracy of $9 / 10 = 90\%$. Predicting always not taken guesses only the final exit right, for an accuracy of $1 / 10 = 10\%$.

{slides:L25-3}

:::question Choosing a branch delay slot filler {#l25-q-delay-slot}
Consider this MIPS code fragment:

```text
    add  $s4, $s2, $s3
    beq  $s4, $zero, L
    or   $t7, $t8, $t9
    ...
L:  sub  $t4, $t5, $t6
```

- **(a)** Can the compiler move `add $s4, $s2, $s3` into the delay slot after `beq`? Explain why or why not.
- **(b)** Name the two remaining candidate instructions (`sub` and `or`), state the legality condition for moving each one into the delay slot, and say which branch behaviour favours each choice.
:::

:::solution
**Answer.** (a) No: `beq` reads `$s4`, which `add` writes, so moving `add` after `beq` makes the branch test the old value of `$s4`. (b) Moving `sub $t4, $t5, $t6` from target `L` is legal if `$t4` is not read before being overwritten on the fall-through path, and helps most when `beq` is usually taken. Moving `or $t7, $t8, $t9` from fall-through is legal if `$t7` is not needed on the taken path, and helps most when `beq` is usually not taken.

**Why.**

1. In a delayed branch, `beq` evaluates its condition before the delay-slot instruction writes its result. Here `add` writes `$s4`, and `beq $s4, $zero, L` reads `$s4`. If `$s2 = 5`, `$s3 = -5`, and old `$s4 = 1`, the original code sets `$s4 = 0` and takes the branch; moving `add` into the slot makes `beq` test old `$s4 = 1` and fall through wrongly.
2. Because the instruction in the delay slot always executes, moving `sub $t4, $t5, $t6` from target `L` runs `sub` even when `beq` is not taken. That is safe only if the fall-through code never reads `$t4` before overwriting it and `sub` raises no unwanted overflow exception. It avoids wasted work when `beq` is usually taken.
3. Moving `or $t7, $t8, $t9` from the fall-through path runs `or` even when `beq` is taken. That is safe only if the code at `L` never reads `$t7` before overwriting it. It avoids wasted work when `beq` is usually not taken.

**Common wrong answer.** "Move `add $s4, $s2, $s3` from before the branch because fillers from before the branch are always legal." A filler from before the branch is legal only when the branch does not depend on it. Here `beq` depends directly on `$s4`.
:::

Static techniques fix the schedule or the guess before the program runs, so they cannot react when a branch changes behaviour at run time.

## The 1-bit Predictor and the Branch History Table {slides:L25-5} {#l25-one-bit-predictor}

A static guess never learns from the program while it runs. **Dynamic prediction** fixes that limit by keeping a small hardware table that records what each branch actually did and updating it during execution.

A **branch history table** (**BHT**), which [Slide 5](#slide:L25-5) also calls a **branch prediction buffer**, is a small cache-like memory indexed by a fixed lower portion of the branch instruction's address. In a 1-bit predictor, each BHT entry holds one **prediction bit**, also called a **history bit**, that records whether the branch was last taken or not taken. The prediction is simply that the branch will do the same thing again.

Look at the sizing on [Slide 5](#slide:L25-5). A 1K-entry BHT holds $1\text{K} = 2^{10} = 1024$ entries, so it needs a 10-bit index. From a 32-bit branch address $a_{31} a_{30} \dots a_{11} \dots a_2 a_1 a_0$, the hardware takes bits $a_{11}$ through $a_2$ as those 10 index bits. Bits $a_1$ and $a_0$ are skipped because MIPS instructions are 4 bytes long and word-aligned, so their lowest two address bits are always `00`.

{{fig:l25-bht-indexing}} redraws the indexing path from instruction memory into the 1K-entry BHT.

:::diagram l25-bht-indexing
Indexing a 1K-entry 1-bit branch history table with address bits $a_{11}$ to $a_2$ of the branch instruction.
:::

:::explain
The figure maps a 32-bit branch address from instruction memory on the right to one row of the 1K-entry BHT on the left. Start at the blue-shaded instruction in instruction memory and follow its address left to the three-part address box. Notice that the grey bits $a_1 a_0$ are ignored because instructions are word-aligned, while the blue bits $a_{11} \dots a_2$ form the 10-bit index arrow into the blue highlighted BHT entry. Find the top BHT cell labelled `1`, whose pointer defines the prediction bit encoding (`1` = taken, `0` = not taken).
:::

{slides:L25-6}

[Slide 6](#slide:L25-6) gives the exact bit rule: `1` means the branch was last taken (T), and `0` means the branch was last not taken (NT). To predict a branch, the processor indexes the BHT with the low address bits and predicts taken if the bit is `1` or not taken if it is `0`. If the prediction turns out to be wrong, the processor inverts the prediction bit.

Two different branches can share the same low address bits and map to the same BHT row. For example, `0x0040 0010` and `0x0040 1010` have identical low 12 bits (`0x010`), so both index row 4. As [Slide 6](#slide:L25-6) notes, this sharing (called aliasing) never breaks correctness because the prediction bit is only a hint. A wrong guess triggers a flush and costs a penalty cycle, yet the right instruction still runs.

To see the weakness of a single prediction bit, trace the loop example on [Slide 6](#slide:L25-6).

:::example 1-bit predictor on a 10-iteration loop {#l25-ex-one-bit-loop}
**Given.** A loop branch is taken 9 times in a row and then not taken once, giving 10 outcomes per run: `T, T, T, T, T, T, T, T, T, N`. Only this branch ever modifies its BHT entry. At the start of a steady-state run, the prediction bit is `0`, left behind by the previous run's loop exit.

**Find.** The number of mispredictions and the prediction accuracy per loop run.

**Method.** Predict taken (`T`) when the bit is `1`, and not taken (`N`) when the bit is `0`. After each outcome, invert the bit if the prediction was wrong; otherwise keep it unchanged.

Trace the first two iterations in words:

- **Iteration 1:** The bit is `0`, so the predictor guesses `N`. The branch is actually `T`, which is a **miss**, so the bit flips from `0` to `1`.
- **Iteration 2:** The bit is now `1`, so the predictor guesses `T`. The branch is `T`, which is a **hit**, so the bit stays `1`.

The full 10-iteration trace follows:

| Iteration | Bit before | Prediction | Actual | Result | Bit after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | `0` | `N` | `T` | Miss | `1` | Wrong guess (`N` vs `T`), so invert `0` to `1` |
| 2 | `1` | `T` | `T` | Hit | `1` | Correct guess, bit stays `1` |
| 3 | `1` | `T` | `T` | Hit | `1` | Correct guess, bit stays `1` |
| 4 | `1` | `T` | `T` | Hit | `1` | Correct guess, bit stays `1` |
| 5 | `1` | `T` | `T` | Hit | `1` | Correct guess, bit stays `1` |
| 6 | `1` | `T` | `T` | Hit | `1` | Correct guess, bit stays `1` |
| 7 | `1` | `T` | `T` | Hit | `1` | Correct guess, bit stays `1` |
| 8 | `1` | `T` | `T` | Hit | `1` | Correct guess, bit stays `1` |
| 9 | `1` | `T` | `T` | Hit | `1` | Correct guess, bit stays `1` |
| 10 | `1` | `T` | `N` | Miss | `0` | Wrong guess (`T` vs `N`), so invert `1` to `0` |

**Collected.** Out of 10 branch executions, there are 8 hits on iterations 2 to 9 and 2 misses on iterations 1 and 10.

$$
\text{Accuracy} = \frac{8}{10} = 0.80 = \mathbf{80\%}
$$

Why does the 1-bit predictor suffer two misses when the branch changes direction only once? The loop exit on iteration 10 flips the bit from `1` to `0`, leaving the predictor guessing `N` when the loop starts again on the next run.

**Check.** Look at `Bit after` in Iteration 10: it is `0`, which equals `Bit before` in Iteration 1. Therefore every repeated run starts in the same state and repeats the same 2 misses out of 10, giving $(10 - 2)/10 = 8/10 = 80\%$, matching [Slide 6](#slide:L25-6)'s printed answer.

**Answer.** The 1-bit predictor achieves **80%** accuracy, with 8 hits and 2 misses per 10-iteration loop run.
:::

{{fig:l25-one-bit-loop}} visualises that 10-iteration trace and the wrap-around from iteration 10 back to the next run's first iteration.

:::diagram l25-one-bit-loop
The 1-bit predictor across one 10-iteration loop run, showing the two mispredictions (red) and eight hits (green).
:::

:::explain
The strip shows all 10 iterations of one loop run from left to right. Five rows give the iteration number, bit before, prediction and actual outcome, hit or miss result, and bit after. Read across the Result row: red cells mark the two misses at Iterations 1 and 10, while green cells mark the eight consecutive hits at Iterations 2 through 9. Follow the dashed red arrow at the bottom from Iteration 10's `Bit after` (`0`) back to Iteration 1 to see why the exit miss triggers the entry miss on the next run.
:::

:::widget branch-predictor preset=l25-6
Step through the two loop runs and watch the prediction bit flip at each loop exit and again on the next entry.
:::

:::question Two branches sharing one BHT entry {#l25-q-aliasing}
A 1K-entry 1-bit BHT is indexed by address bits $a_{11}$ to $a_2$. Branch A sits at address `0x0040 0010` and is always taken (`T`). Branch B sits at address `0x0040 1010` and is never taken (`N`). The program executes them in the alternating order A, B, A, B, A, B for 6 executions total, and every BHT entry starts at `0`.

- **(a)** Compute the BHT index of Branch A and the BHT index of Branch B.
- **(b)** Trace the 6 executions in the shared BHT and count the total mispredictions.
- **(c)** Count the total mispredictions if Branch A and Branch B had separate BHT entries, each starting at `0`.
:::

:::solution
**Given.** 1K-entry 1-bit BHT indexed by bits $a_{11}$ to $a_2$. Branch A is at `0x0040 0010` and is always `T`. Branch B is at `0x0040 1010` and is always `N`. Execution order is A, B, A, B, A, B, with initial bit `0`.

**Find.** (a) Index of A and index of B. (b) Mispredictions with the shared BHT. (c) Mispredictions with separate BHT entries.

**Method.** Extract bits 11 to 2 of each address, which equals taking the low 12 bits and dividing by 4. Predict `T` for `1` and `N` for `0`, and invert on a miss.

**(a) BHT indices.**

1. **Branch A (`0x0040 0010`):** The lowest three hex digits ($a_{11}$ to $a_0$) are `0x010`, or `0000 0001 0000` in binary. Dropping $a_1 a_0$ (`00`) leaves bits 11 to 2 equal to `00 0000 0100`, so index $= 16 / 4 = \mathbf{4}$.
2. **Branch B (`0x0040 1010`):** The lowest three hex digits ($a_{11}$ to $a_0$) are also `0x010`, or `0000 0001 0000` in binary. Dropping $a_1 a_0$ leaves bits 11 to 2 equal to `00 0000 0100`, so index $= 16 / 4 = \mathbf{4}$.

Both branches map to **entry 4** and overwrite each other's prediction bit.

**(b) Shared BHT trace (entry 4 starts at `0`).**

Narrating the first two steps:

- **Step 1, Branch A:** Entry 4 holds `0`, so the predictor guesses `N`. Branch A is `T` (miss), flipping entry 4 to `1`.
- **Step 2, Branch B:** Entry 4 now holds `1`, which A just wrote, so the predictor guesses `T`. Branch B is `N` (miss), flipping entry 4 back to `0`.

| Step | Branch | Bit before | Prediction | Actual | Result | Bit after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | A | `0` | `N` | `T` | Miss | `1` | Wrong guess; invert `0` to `1` |
| 2 | B | `1` | `T` | `N` | Miss | `0` | Wrong guess (bit set by A); invert `1` to `0` |
| 3 | A | `0` | `N` | `T` | Miss | `1` | Wrong guess (bit set by B); invert `0` to `1` |
| 4 | B | `1` | `T` | `N` | Miss | `0` | Wrong guess (bit set by A); invert `1` to `0` |
| 5 | A | `0` | `N` | `T` | Miss | `1` | Wrong guess (bit set by B); invert `0` to `1` |
| 6 | B | `1` | `T` | `N` | Miss | `0` | Wrong guess (bit set by A); invert `1` to `0` |

Collected: **6 mispredictions** out of 6 executions (0% accuracy).

**(c) Separate BHT entries (both start at `0`).**

- **Branch A's entry:** Execution 1 predicts `N` against `T` (miss, bit becomes `1`). Execution 2 predicts `T` against `T` (hit, stays `1`). Execution 3 predicts `T` against `T` (hit, stays `1`). Total for A: 1 miss.
- **Branch B's entry:** Execution 1 predicts `N` against `N` (hit, stays `0`). Execution 2 predicts `N` against `N` (hit, stays `0`). Execution 3 predicts `N` against `N` (hit, stays `0`). Total for B: 0 misses.
- **Total separate misses:** $1 + 0 = \mathbf{1\text{ miss}}$ out of 6 executions.

**Check.**
- (a) Notice the address difference: $\text{0x0040 1010} - \text{0x0040 0010} = \text{0x1000} = 4096 = 1024 \times 4$ bytes. Two addresses separated by an exact multiple of $1024 \times 4$ bytes always share the same 10-bit index in a 1K-entry BHT.
- (b) In the shared entry, every execution of A sets the bit to `1`, guaranteeing that the next B misses and sets it to `0`, which guarantees that the next A misses; so all 6 must miss.
- (c) With separate entries, each branch has a constant outcome (`T` for A and `N` for B), so each misses at most once on startup. A starts wrong for 1 miss, B starts right for 0 misses, and $1 + 0 = 1$.

**Answer.** (a) Both branches map to index **4**. (b) Sharing index 4 causes **6 mispredictions** out of 6. (c) Separate entries cause only **1 misprediction** out of 6.
:::

A 1-bit BHT remembers only the last outcome, so a single unusual outcome like a loop exit flips the bit and causes two misses on every loop run.

## The 2-bit Predictor {slides:L25-7} {#l25-two-bit-predictor}

A 1-bit predictor reacts too quickly because one unusual outcome erases a long streak of taken branches. Giving each BHT entry a second bit stops a single loop exit from changing the prediction.

:::keyidea The 2-bit predictor rule
In a **2-bit predictor**, each BHT entry holds two bits, and the prediction must be wrong twice in a row before the predicted direction changes ([Slide 7](#slide:L25-7)).
:::

[Slide 7](#slide:L25-7) labels the four states of a 2-bit entry as `11`, `10`, `01`, and `00`. Look at the leftmost bit of each state: states `11` and `10` predict **taken**, while states `01` and `00` predict **not taken**. The four transitions follow the exact arrows drawn on Slide 7:

| Current state | Prediction | Next state on Taken (`T`) | Next state on Not taken (`N`) |
| :-: | :- | :-: | :-: |
| `11` | Taken | `11` | `10` |
| `10` | Taken | `11` | `00` |
| `01` | Not taken | `11` | `00` |
| `00` | Not taken | `01` | `00` |

{{fig:l25-two-bit-fsm}} redraws Slide 7's state diagram with those exact four states and arrows.

:::diagram l25-two-bit-fsm
The four-state 2-bit predictor machine from Slide 7, where two wrong guesses in a row are needed to flip the predicted direction.
:::

:::explain
The diagram shows the four 2-bit states: the two green ovals at the top (`11` and `10`) predict taken, and the two red ovals at the bottom (`01` and `00`) predict not taken. Green arrows show transitions when the branch is actually taken, and red arrows show transitions when it is not taken. Follow `11` on a single not-taken outcome: the top red arrow moves it right to `10`, which still predicts taken. Then find the two vertical arrows on the left and right edges: on a second wrong guess, `10` jumps straight down to `00` instead of `01`, and `01` jumps straight up to `11` instead of `10`.
:::

Pay close attention to those two vertical arrows. Slide 7's state machine is **not** a plain 2-bit saturating up-down counter. A saturating counter would step `10` down by one to `01` on not taken, and step `01` up by one to `10` on taken. Slide 7 instead jumps across to the strong state on the opposite side: `10` moves directly to `00` on not taken, and `01` moves directly to `11` on taken. These notes follow Slide 7's figure whenever tracing the 2-bit predictor (the widget's `fsm=slide` mode); {{q:l25-q-fsm-vs-counter}} tests a sequence where the two designs produce different miss counts.

Now answer [Slide 7](#slide:L25-7)'s example question on the same 10-iteration loop.

:::example 2-bit predictor on the 10-iteration loop {#l25-ex-two-bit-loop}
**Given.** The same loop branch taken 9 times then not taken once (10 outcomes per run), starting in state `11` at the start of Run 1, followed into the first iteration of Run 2.

**Find.** The mispredictions per loop run and the prediction accuracy.

**Method.** Predict `T` in states `11` and `10`, and `N` in states `01` and `00`. After each outcome, update the state using Slide 7's transition table.

Narrating the first two rows of Run 1:

- **Run 1, Iteration 1:** State is `11`, so predict `T`. Actual is `T` (hit); state stays `11`.
- **Run 1, Iteration 2:** State is `11`, so predict `T`. Actual is `T` (hit); state stays `11`.

| Run, Iteration | State before | Prediction | Actual | Result | State after | Why |
| :- | :-: | :-: | :-: | :-: | :-: | :- |
| Run 1, Iter 1 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 2 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 3 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 4 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 5 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 6 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 7 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 8 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 9 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| Run 1, Iter 10 | `11` | `T` | `N` | Miss | `10` | Not taken in `11` moves to `10` |
| Run 2, Iter 1 | `10` | `T` | `T` | Hit | `11` | State `10` still predicts `T`; hit returns to `11` |

**Collected.** Run 1 has 9 hits and 1 miss on Iteration 10. Run 2 starts in `10`, hits on Iteration 1, returns immediately to `11`, and repeats the exact same pattern: 9 hits and 1 miss per run.

$$
\text{Accuracy} = \frac{9}{10} = 0.90 = \mathbf{90\%}
$$

**Check.** Compare against the 1-bit predictor's 2 misses per run: the 1 miss saved here is Iteration 1 of each new run, because state `10` still predicts taken after the single exit miss. That reduces misses from 2 to $2 - 1 = 1$, giving $(10 - 1)/10 = 9/10 = 90\%$.

**Answer.** The 2-bit predictor achieves **90%** accuracy, with 9 hits and 1 miss per 10-iteration loop run.
:::

:::widget branch-predictor preset=l25-7
Step through both runs to confirm 1 miss per run (2 misses across 20 branches), then switch `fsm` to `counter` and check that this loop still produces the same 2 misses.
:::

:::question 1-bit versus 2-bit predictor on a short loop {#l25-q-short-loop}
A short loop branch is taken 3 times and then not taken once, for 4 executions per loop run. The whole loop executes 3 times in a row (12 branch executions total). Find the total mispredictions and prediction accuracy for:

- **(a)** A 1-bit predictor starting at `0`.
- **(b)** A 2-bit predictor (Slide 7 figure) starting at `11`.
:::

:::solution
**Given.** Branch outcomes per run are `T, T, T, N`, repeated 3 times for 12 outcomes total. Part (a) uses a 1-bit predictor starting at `0`, and part (b) uses the 2-bit Slide 7 predictor starting at `11`.

**Find.** (a) Misses and accuracy for the 1-bit predictor. (b) Misses and accuracy for the 2-bit predictor.

**Method.** Trace all 12 executions in order, applying the 1-bit invert-on-miss rule in (a) and Slide 7's transition table in (b).

**(a) 1-bit predictor (initial bit `0`).**

Narrating the first two rows:
- **Run 1, Iter 1:** Bit is `0`, so predict `N`; actual is `T` (miss), bit flips to `1`.
- **Run 1, Iter 2:** Bit is `1`, so predict `T`; actual is `T` (hit), bit stays `1`.

| Exec | Run, Iter | Bit before | Pred | Actual | Result | Bit after | Why |
| :-: | :- | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | Run 1, Iter 1 | `0` | `N` | `T` | Miss | `1` | Wrong guess; invert `0` to `1` |
| 2 | Run 1, Iter 2 | `1` | `T` | `T` | Hit | `1` | Correct; bit stays `1` |
| 3 | Run 1, Iter 3 | `1` | `T` | `T` | Hit | `1` | Correct; bit stays `1` |
| 4 | Run 1, Iter 4 | `1` | `T` | `N` | Miss | `0` | Wrong guess; invert `1` to `0` |
| 5 | Run 2, Iter 1 | `0` | `N` | `T` | Miss | `1` | Wrong guess; invert `0` to `1` |
| 6 | Run 2, Iter 2 | `1` | `T` | `T` | Hit | `1` | Correct; bit stays `1` |
| 7 | Run 2, Iter 3 | `1` | `T` | `T` | Hit | `1` | Correct; bit stays `1` |
| 8 | Run 2, Iter 4 | `1` | `T` | `N` | Miss | `0` | Wrong guess; invert `1` to `0` |
| 9 | Run 3, Iter 1 | `0` | `N` | `T` | Miss | `1` | Wrong guess; invert `0` to `1` |
| 10 | Run 3, Iter 2 | `1` | `T` | `T` | Hit | `1` | Correct; bit stays `1` |
| 11 | Run 3, Iter 3 | `1` | `T` | `T` | Hit | `1` | Correct; bit stays `1` |
| 12 | Run 3, Iter 4 | `1` | `T` | `N` | Miss | `0` | Wrong guess; invert `1` to `0` |

Collected for (a): 2 misses per run $\times$ 3 runs = 6 misses and $12 - 6 = 6$ hits. Accuracy: $6 / 12 = 0.50 = \mathbf{50\%}$.

**(b) 2-bit Slide 7 predictor (initial state `11`).**

Narrating the first two rows:
- **Run 1, Iter 1:** State `11` predicts `T`; actual is `T` (hit), state stays `11`.
- **Run 1, Iter 2:** State `11` predicts `T`; actual is `T` (hit), state stays `11`.

| Exec | Run, Iter | State before | Pred | Actual | Result | State after | Why |
| :-: | :- | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | Run 1, Iter 1 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| 2 | Run 1, Iter 2 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| 3 | Run 1, Iter 3 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| 4 | Run 1, Iter 4 | `11` | `T` | `N` | Miss | `10` | Not taken in `11` moves to `10` |
| 5 | Run 2, Iter 1 | `10` | `T` | `T` | Hit | `11` | Taken in `10` returns to `11` |
| 6 | Run 2, Iter 2 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| 7 | Run 2, Iter 3 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| 8 | Run 2, Iter 4 | `11` | `T` | `N` | Miss | `10` | Not taken in `11` moves to `10` |
| 9 | Run 3, Iter 1 | `10` | `T` | `T` | Hit | `11` | Taken in `10` returns to `11` |
| 10 | Run 3, Iter 2 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| 11 | Run 3, Iter 3 | `11` | `T` | `T` | Hit | `11` | Taken in `11` stays `11` |
| 12 | Run 3, Iter 4 | `11` | `T` | `N` | Miss | `10` | Not taken in `11` moves to `10` |

Collected for (b): 1 miss per run $\times$ 3 runs = 3 misses and $12 - 3 = 9$ hits. Accuracy: $9 / 12 = 0.75 = \mathbf{75\%}$.

**Check.**
- (a) Each 4-iteration run starts at bit `0`, so every run misses twice (entry and exit): $3 \times 2 = 6$ misses, $(12 - 6)/12 = 50\%$.
- (b) Every run misses only on its single `N` exit (3 exits in 12 branches), because state `10` still predicts `T` on the next entry: $12 - 3 = 9$ hits, $9 / 12 = 75\%$.

**Answer.** (a) The 1-bit predictor has **6 misses** and **50%** accuracy, missing half of all branches on this short loop. (b) The 2-bit predictor has **3 misses** and **75%** accuracy.
:::

### How Well a 2-bit Buffer Predicts {slides:L25-8} {#l25-two-bit-accuracy}

Measuring a 2-bit prediction buffer on real programs shows both where it shines and where its accuracy hits a ceiling. [Slide 8](#slide:L25-8) and [Slide 9](#slide:L25-9) report measurements on ten SPEC89 benchmarks: six floating-point (FP) programs (`nasa7` through `fpppp`) and four integer programs (`gcc`, `espresso`, `eqntott`, `li`).

| Benchmark | Type | 4096-entry 2-bit misprediction | Unlimited 2-bit misprediction |
| :- | :- | :-: | :-: |
| `nasa7` | FP | 1% | 0% |
| `matrix300` | FP | 0% | 0% |
| `tomcatv` | FP | 1% | 0% |
| `doduc` | FP | 5% | 5% |
| `spice` | FP | 9% | 9% |
| `fpppp` | FP | 9% | 9% |
| `gcc` | Integer | 12% | 11% |
| `espresso` | Integer | 5% | 5% |
| `eqntott` | Integer | 18% | 18% |
| `li` | Integer | 10% | 10% |

Notice a wording slip on [Slide 8](#slide:L25-8) and [Slide 9](#slide:L25-9): the caption says "prediction accuracy", while the horizontal axis plots **frequency of mispredictions**. Actual prediction accuracy is $100\%$ minus the bar value; for instance, `eqntott`'s 18% misprediction frequency corresponds to $100\% - 18\% = 82\%$ accuracy.

[Slide 8](#slide:L25-8) states that accuracy is lower for integer programs than for floating-point programs. Check that claim against the 4096-entry data:

1. **Integer average misprediction:** $(12 + 5 + 18 + 10) / 4 = 45 / 4 = \mathbf{11.25\%}$.
2. **FP average misprediction:** $(1 + 0 + 1 + 5 + 9 + 9) / 6 = 25 / 6 \approx \mathbf{4.17\%}$.

The claim holds **on average**, at 11.25% versus 4.17% misprediction, though not for every single pair. The integer program `espresso` at 5% ties the FP program `doduc` at 5% and beats both `spice` and `fpppp` at 9%.

{slides:L25-9}

[Slide 9](#slide:L25-9) asks whether a larger table would remove the remaining misses by comparing a 4K-entry 2-bit buffer (4096 entries) against an unlimited, or "infinite", 2-bit buffer. Going to unlimited entries cuts mispredictions by at most 1 percentage point, and only on three benchmarks (`nasa7` 1% to 0%, `tomcatv` 1% to 0%, `gcc` 12% to 11%). Seven benchmarks show zero change. Most remaining misses come from branch patterns a local 2-bit counter cannot follow, not from branches colliding in a too-small table.

{{fig:l25-accuracy-2bit}} plots both series side by side across all ten benchmarks.

:::diagram l25-accuracy-2bit
Misprediction frequency of a 4096-entry 2-bit buffer (blue) versus an unlimited 2-bit buffer (grey) on SPEC89 benchmarks.
:::

:::explain
The horizontal bar chart compares misprediction rates across the ten SPEC89 benchmarks, with blue bars for the 4096-entry 2-bit buffer and grey bars for an unlimited 2-bit buffer. Shorter bars mean fewer mispredictions and higher accuracy. Start at the top six floating-point benchmarks and compare their short bars against the four integer benchmarks at the bottom. Find `gcc` and `eqntott`: `gcc` improves by only 1 percentage point (12% to 11%) with unlimited entries, and `eqntott` stays at 18% in both bars.
:::

### n-bit Counters {slides:L25-10} {#l25-n-bit-counters}

If increasing the number of BHT entries does not fix the remaining misses, a natural next question is whether using more bits per entry helps. [Slide 10](#slide:L25-10) generalises the entry to an **n-bit counter**, also called an **n-bit saturating counter**, which stores an unsigned integer $X$ in the range $0 \le X \le 2^n - 1$.

The update and prediction rules work as follows:

- When the branch is **taken**, increment $X$ by 1, saturating at the maximum value $2^n - 1$.
- When the branch is **not taken**, decrement $X$ by 1, saturating at the minimum value $0$.
- If $X \ge 2^{n-1}$, predict **taken**; otherwise ($X < 2^{n-1}$), predict **not taken**.

Take $n = 3$ as a concrete instance. Here $2^3 - 1 = 8 - 1 = 7$, so $X$ takes integer values from $0$ to $7$. The prediction threshold is $2^{3-1} = 2^2 = 4$: values $4, 5, 6, 7$ predict taken, and values $0, 1, 2, 3$ predict not taken.

Watch out for an erratum on [Slide 10](#slide:L25-10). The slide writes "Increment X if branch is taken (to a max of $2^n$)". The correct maximum is **$2^n - 1$**, not $2^n$. An $n$-bit unsigned counter holds $2^n$ values from $0$ to $2^n - 1$, as the slide's own first bullet states ($0 \le X \le 2^n - 1$). For $n = 3$, the largest value that fits in 3 bits is `111` = 7, not 8.

{{fig:l25-n-bit-counter}} draws this 3-bit saturating counter on a number line from 0 to 7. This diagram is an addition drawn by these notes for [Slide 10](#slide:L25-10).

:::diagram l25-n-bit-counter
A 3-bit saturating counter showing values 0 to 3 (predict not taken), the threshold at 4, and values 4 to 7 (predict taken).
:::

:::explain
The figure lines up all eight states of a 3-bit saturating counter from `0` (`000`) on the left to `7` (`111`) on the right. The dashed blue vertical line marks the threshold $2^{n-1} = 4$: the red region on the left predicts not taken and the green region on the right predicts taken. Green arrows step right by 1 on a taken branch, and red arrows step left by 1 on a not-taken branch. Find the self-loop under `7` (`111`): a taken branch at `7` saturates at $2^3 - 1 = 7$ rather than reaching 8.
:::

Setting $n = 2$ gives a 2-bit saturating counter with $0 \le X \le 3$ and threshold $2^1 = 2$, where `10` and `11` predict taken and `00` and `01` predict not taken. As noted earlier, [Slide 7](#slide:L25-7)'s figure differs from this 2-bit counter only on the not-taken arrow out of `10` and the taken arrow out of `01`.

Do larger counters improve performance? [Slide 10](#slide:L25-10) reports that studies show no significant improvement in performance for $n > 2$, so most systems implement 2-bit predictors.

:::question Comparing Slide 7's 2-bit machine with a 2-bit saturating counter {#l25-q-fsm-vs-counter}
Starting from state `11` (counter value $X = 3$), a branch produces the four outcomes `N, N, T, T`. Trace the predictions, next states, and total mispredictions using:

- **(a)** The 2-bit state machine drawn on [Slide 7](#slide:L25-7).
- **(b)** A 2-bit saturating counter ([Slide 10](#slide:L25-10) with $n = 2$).
:::

:::solution
**Given.** Starting state `11` ($X = 3$); four outcomes `N, N, T, T`.

**Find.** (a) Predictions, state sequence, and misses under Slide 7's machine. (b) Predictions, value sequence, and misses under a 2-bit saturating counter.

**Method.** Predict taken when the leftmost bit is `1` (equivalently $X \ge 2$). Update by Slide 7's table in (a), and by $+1$ on `T` or $-1$ on `N` clamped to $0$ and $3$ in (b).

**(a) Slide 7's 2-bit state machine.**

Narrating the first two rows:
- **Step 1 (`N`):** State `11` predicts `T`; actual is `N` (miss), moving to `10`.
- **Step 2 (`N`):** State `10` predicts `T`; actual is `N` (miss), jumping directly to `00`.

| Step | State before | Pred | Actual | Result | State after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | `11` | `T` | `N` | Miss | `10` | Not taken in `11` moves to `10` |
| 2 | `10` | `T` | `N` | Miss | `00` | Slide 7 jumps `10` directly to `00` on `N` |
| 3 | `00` | `N` | `T` | Miss | `01` | Taken in `00` moves to `01` |
| 4 | `01` | `N` | `T` | Miss | `11` | Slide 7 jumps `01` directly to `11` on `T` |

Collected for (a): **4 mispredictions** (all four branches miss).

**(b) 2-bit saturating counter ($n = 2$, threshold $2^1 = 2$).**

Narrating the first two rows:
- **Step 1 (`N`):** $X = 3$ (`11`) $\ge 2$, so predict `T`; actual is `N` (miss), $X = 3 - 1 = 2$ (`10`).
- **Step 2 (`N`):** $X = 2$ (`10`) $\ge 2$, so predict `T`; actual is `N` (miss), $X = 2 - 1 = 1$ (`01`).

| Step | Value before | Pred | Actual | Result | Value after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | `3` (`11`) | `T` | `N` | Miss | `2` (`10`) | Decrement: $3 - 1 = 2$ |
| 2 | `2` (`10`) | `T` | `N` | Miss | `1` (`01`) | Decrement: $2 - 1 = 1$ |
| 3 | `1` (`01`) | `N` | `T` | Miss | `2` (`10`) | Increment: $1 + 1 = 2$ |
| 4 | `2` (`10`) | `T` | `T` | Hit | `3` (`11`) | $2 \ge 2$ predicts `T` (hit); $2 + 1 = 3$ |

Collected for (b): **3 mispredictions** (1 hit on Step 4).

**Check.**
- (a) Because Step 2 jumps all the way to strong not-taken (`00`), it takes two `T` outcomes (Steps 3 and 4) to flip the prediction back to `T`, so both Steps 3 and 4 miss: $2 + 2 = 4$ misses.
- (b) Because Step 2 lands in weak not-taken (`1` = `01`), a single `T` in Step 3 crosses back to `2` (`10`), making Step 4 a hit: $3$ misses and $1$ hit.

**Answer.** On `N, N, T, T` from state `11`, Slide 7's machine suffers **4 misses**, while a 2-bit saturating counter suffers **3 misses**.
:::

:::question Tracing a 3-bit saturating counter {#l25-q-three-bit-counter}
A 3-bit saturating counter starts at $X = 5$.

- **(a)** Trace the counter through the six outcomes `N, N, T, N, N, N`, listing each prediction, hit or miss, and new value of $X$, and count the total mispredictions.
- **(b)** Separately, if the counter is at $X = 7$ and the next branch is taken (`T`), what is the prediction and what is the new value of $X$?
:::

:::solution
**Given.** 3-bit saturating counter ($n = 3$, range $0$ to $2^3 - 1 = 7$, threshold $2^{3-1} = 2^2 = 4$). Part (a): start $X = 5$, outcomes `N, N, T, N, N, N`. Part (b): start $X = 7$, outcome `T`.

**Find.** (a) Trace and total mispredictions. (b) Prediction and new $X$ from $X = 7$ on `T`.

**Method.** Predict `T` when $X \ge 4$ and `N` when $X < 4$. Add 1 on `T` up to a maximum of 7; subtract 1 on `N` down to a minimum of 0.

**(a) Six-outcome trace from $X = 5$.**

Narrating the first two rows:
- **Step 1 (`N`):** $X = 5 \ge 4$, so predict `T`; actual is `N` (miss), $X = 5 - 1 = 4$.
- **Step 2 (`N`):** $X = 4 \ge 4$, so predict `T`; actual is `N` (miss), $X = 4 - 1 = 3$.

| Step | $X$ before | Pred | Actual | Result | $X$ after | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | `5` | `T` | `N` | Miss | `4` | $5 \ge 4$ predicts `T`; $5 - 1 = 4$ |
| 2 | `4` | `T` | `N` | Miss | `3` | $4 \ge 4$ predicts `T`; $4 - 1 = 3$ |
| 3 | `3` | `N` | `T` | Miss | `4` | $3 < 4$ predicts `N`; $3 + 1 = 4$ |
| 4 | `4` | `T` | `N` | Miss | `3` | $4 \ge 4$ predicts `T`; $4 - 1 = 3$ |
| 5 | `3` | `N` | `N` | Hit | `2` | $3 < 4$ predicts `N`; $3 - 1 = 2$ |
| 6 | `2` | `N` | `N` | Hit | `1` | $2 < 4$ predicts `N`; $2 - 1 = 1$ |

Collected for (a): **4 mispredictions**, 2 hits, ending at $X = \mathbf{1}$.

**(b) Saturation at $X = 7$ on `T`.**

Since $7 \ge 4$, the counter predicts **taken (`T`)**, which is a hit. Because a 3-bit counter saturates at $2^3 - 1 = 7$ (not $2^3 = 8$, as noted in the Slide 10 erratum), $X$ stays at **7**.

**Check.**
- (a) None of the six steps hit 0 or 7, so total net change equals $(\text{number of } T) - (\text{number of } N) = 1 - 5 = -4$. Starting at $5$, $5 - 4 = 1$, matching final $X = 1$.
- (b) In binary, `111` is already all ones, so incrementing cannot go higher without overflowing 3 bits; saturating keeps `111` = 7.

**Answer.** (a) The counter finishes at **$X = 1$** with **4 mispredictions** (Steps 1 to 4). (b) From $X = 7$ on `T`, it predicts **taken** and saturates at **$X = 7$**.
:::

A 2-bit predictor resists single unusual outcomes and raises loop accuracy to 90%, while neither more table entries nor more counter bits per branch can fix misses caused by relationships between different branches.

## Correlating Predictors {slides:L25-11} {#l25-correlating-predictors}

A 2-bit predictor looks only at one branch's own recent behaviour, so it misses whenever one branch's outcome is decided by other branches that just ran. Tracking global branch history fixes that blind spot.

### Why Branches Correlate {#l25-why-correlate}

In real programs, branches rarely act in isolation. Often the outcome of one branch depends directly on whether earlier branches were taken or not taken ([Slide 11](#slide:L25-11)). A branch predictor that uses global information, meaning the behaviour of other recent branches, to predict the current branch is called a **correlating predictor** or **two-level predictor**.

Hardware can maintain this global history for any chosen number of earlier branches. For example, [Slide 11](#slide:L25-11) notes that tracking three earlier branches (`B1`, `B2`, and `B3`) produces $2^3 = 8$ possible outcome combinations, ranging from all three not taken (`000`) to all three taken (`111`). The current branch can then keep a separate prediction for each of those 8 histories.

{slides:L25-12}

[Slide 12](#slide:L25-12) shows a real example from the `eqntott` SPEC89 benchmark, paired with its MIPS64 assembly code. This deck uses MIPS64 instruction names such as `DSUBUI`, `DADD`, `DSUB`, `BNEZ`, and `BEQZ`; variable `aa` lives in `R1`, `bb` lives in `R2`, and `R0` always holds `0`.

```text
C fragment (eqntott)          Corresponding MIPS64 code (aa in R1, bb in R2)
if (aa == 2)                      DSUBUI  R3, R1, #2
    aa = 0;                       BNEZ    R3, L1        ; branch b1 (aa != 2)
if (bb == 2)                      DADD    R1, R0, R0    ; aa = 0
    bb = 0;                   L1: DSUBUI  R3, R2, #2
if (aa != bb) { ...               BNEZ    R3, L2        ; branch b2 (bb != 2)
                                  DADD    R2, R0, R0    ; bb = 0
                              L2: DSUB    R3, R2, R1    ; R3 = aa - bb
                                  BEQZ    R3, L3        ; branch b3 (aa == bb)
```

One small note on [Slide 12](#slide:L25-12)'s comment at `L2`: `DSUB R3, R2, R1` computes `R2 - R1`, which is `bb - aa`, whereas the comment writes `R3 = aa - bb`. Because `BEQZ R3, L3` only tests whether `R3` equals zero, both `bb - aa == 0` and `aa - bb == 0` branch on the exact same condition `aa == bb`.

| Branch | Condition to be taken | What happens if NOT taken |
| :- | :- | :- |
| `b1` (`BNEZ R3, L1`) | `aa != 2` (skips `aa = 0`) | Falls through and sets `aa = 0` |
| `b2` (`BNEZ R3, L2`) | `bb != 2` (skips `bb = 0`) | Falls through and sets `bb = 0` |
| `b3` (`BEQZ R3, L3`) | `aa == bb` (skips the `if` body) | Falls through into the `if (aa != bb)` body |

Now follow concrete values: start with `aa = 2` and `bb = 2`. First, `b1` tests `aa != 2`, which is false, so `b1` is **not taken** and `DADD` sets `aa = 0`. Next, `b2` tests `bb != 2`, which is false, so `b2` is **not taken** and `DADD` sets `bb = 0`. At `L2`, `R3 = 0 - 0 = 0`, so `b3` (`BEQZ`) is guaranteed to be **taken**. Thus knowing that `b1` and `b2` were both not taken determines `b3` completely, regardless of what `b3` did on previous runs.

### Ignoring the Correlation {slides:L25-13} {#l25-ignoring-correlation}

A smaller two-branch fragment on [Slide 13](#slide:L25-13) shows how badly an ordinary 1-bit predictor fails when it ignores the outcome of the preceding branch. Here variable `d` is stored in register `R1`, and `d` takes one of the values `0`, `1`, or `2`.

```text
Simple C fragment             Corresponding MIPS64 code (d in R1)
if (d == 0)                       BNEZ    R1, L1        ; branch b1 (d != 0)
    d = 1;                        DADDIU  R1, R0, #1    ; d == 0, so d = 1
if (d == 1) {                 L1: DADDIU  R3, R1, #-1
    ...                           BNEZ    R3, L2        ; branch b2 (d != 1)
}                                 ...
                              L2:
```

[Slide 13](#slide:L25-13) lists all three execution sequences for `d` = 0, 1, or 2:

| Initial value of `d` | `d == 0`? | `b1` action | Value of `d` before `b2` | `d == 1`? | `b2` action |
| :-: | :-: | :-: | :-: | :-: | :-: |
| `0` | yes | not taken (`NT`) | `1` | yes | not taken (`NT`) |
| `1` | no | taken (`T`) | `1` | yes | not taken (`NT`) |
| `2` | no | taken (`T`) | `2` | no | taken (`T`) |

Notice the correlation: whenever `b1` is not taken (`d` was 0), the code sets `d = 1`, so `b2` is always not taken.

{slides:L25-14}

Now trace what happens on [Slide 14](#slide:L25-14) when an ordinary 1-bit predictor predicts each branch on its own, ignoring that link.

:::example 1-bit predictor ignoring correlation {#l25-ex-ignore-corr}
**Given.** The Slide 13 code executed 4 times with initial `d` alternating `2, 0, 2, 0`. Branches `b1` and `b2` each have their own 1-bit predictor, both initialized to not taken (`NT`).

**Find.** Every prediction, outcome, update, and the overall misprediction rate across the 4 iterations (8 branch executions).

**Method.** Read each branch's actual action from the Slide 13 table (`d = 2` gives `b1 = T, b2 = T`; `d = 0` gives `b1 = NT, b2 = NT`). Predict each branch's stored bit, and flip it whenever the guess is wrong.

Narrating the first two rows:

- **Iteration 1 (`d = 2`):** `b1` predicts `NT` and is actually `T` (miss, new `b1` bit = `T`). Then `b2` predicts `NT` and is actually `T` (miss, new `b2` bit = `T`).
- **Iteration 2 (`d = 0`):** `b1` predicts `T` and is actually `NT` (miss, new `b1` bit = `NT`). Then `b2` predicts `T` and is actually `NT` (miss, new `b2` bit = `NT`).

| Iter (`d`) | `b1` pred | `b1` action | new `b1` | `b2` pred | `b2` action | new `b2` | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 (`2`) | `NT` | `T` | `T` | `NT` | `T` | `T` | Both miss (`NT` vs `T`); both flip to `T` |
| 2 (`0`) | `T` | `NT` | `NT` | `T` | `NT` | `NT` | Both miss (`T` vs `NT`); both flip to `NT` |
| 3 (`2`) | `NT` | `T` | `T` | `NT` | `T` | `T` | Both miss (`NT` vs `T`); both flip to `T` |
| 4 (`0`) | `T` | `NT` | `NT` | `T` | `NT` | `NT` | Both miss (`T` vs `NT`); both flip to `NT` |

**Collected.** Total predictions = 8; total mispredictions = $2 + 2 + 2 + 2 = 8$.

$$
\text{Misprediction rate} = \frac{8}{8} = \mathbf{100\%}
$$

**Check.** Look at each branch's own outcome stream: both `b1` and `b2` alternate `T, NT, T, NT`. Because a 1-bit predictor always guesses the previous outcome, every step flips the bit to the exact opposite of the next outcome, guaranteeing 100% misprediction (matching [Slide 14](#slide:L25-14)).

**Answer.** Ignoring correlation causes **8 mispredictions out of 8 (100% misprediction)**.
:::

:::widget branch-predictor preset=l25-14
Step through the alternating `d = 2, 0, 2, 0` sequence (`a` is `b1`, `b` is `b2`) and watch both 1-bit predictors miss every single branch.
:::

### A (1,1) Predictor {slides:L25-15} {#l25-one-one-predictor}

To break that 100% miss rate, give each branch two separate 1-bit prediction entries and let the outcome of the previous branch pick which one to use ([Slide 15](#slide:L25-15)).

Slide 15 writes a branch's pair of 1-bit predictors as **`X/Y`**:

- **`X`** (stored in table `T1`) is the prediction bit used when the **previous branch in the application was not taken (`NT`)**.
- **`Y`** (stored in table `T2`) is the prediction bit used when the **previous branch in the application was taken (`T`)**.

Keep the two roles clear: the values stored inside `X` and `Y` are set only by the branch to which they belong (`b1` updates `b1`'s pair, `b2` updates `b2`'s pair). The previous branch's outcome decides only **which** of the two bits (`X` or `Y`) is read and updated.

{{fig:l25-one-one-predictor}} redraws the hardware structure on [Slide 15](#slide:L25-15).

:::diagram l25-one-one-predictor
A (1,1) correlating predictor selecting between two 1-bit tables (T1 for not taken, T2 for taken) using the previous branch outcome.
:::

:::explain
The figure shows how a (1,1) predictor turns one branch address and one bit of global history into a prediction. Follow the branch address on the left into both tables: it reads the blue `X` bit from `T1` for a not-taken previous branch, and the violet `Y` bit from `T2` for a taken previous branch. Both bits enter the green multiplexor at the bottom. Find the amber box on the right labelled `1-bit global history`: its wire controls the multiplexor to pass either `X` or `Y` out as the final 1-bit branch prediction.
:::

Now trace [Slide 15](#slide:L25-15)'s table on the exact same `d = 2, 0, 2, 0` sequence.

:::example (1,1) correlating predictor on d alternating 2 and 0 {#l25-ex-one-one}
**Given.** The Slide 13 code with `d = 2, 0, 2, 0`. Both `b1` and `b2` start with `X/Y = NT/NT`. Assume the branch executed right before the first `b1` was not taken (`NT`), which is what Slide 15's first row uses.

**Find.** Every prediction, the bit selected (`X` or `Y`), each update, and the total mispredictions over the 4 iterations (8 branches).

**Method.** Check the previous branch's actual outcome: if `NT`, read and update the left half `X`; if `T`, read and update the right half `Y`. Invert only the used bit on a miss; leave the unused bit unchanged. Slide 15 highlights the used half in red.

Narrating the first two branch executions (Iteration 1, `d = 2`):

- **Step 1 (`d = 2`, `b1`):** Previous branch was `NT`, so `b1` selects `X` from `NT/NT`, predicting `NT`. Actual `b1` is `T` (miss), so `X` flips to `T`, giving new `b1` = `T/NT`.
- **Step 2 (`d = 2`, `b2`):** Previous branch (`b1`) was `T`, so `b2` selects `Y` from `NT/NT`, predicting `NT`. Actual `b2` is `T` (miss), so `Y` flips to `T`, giving new `b2` = `NT/T`.

| Step | Iter (`d`) | Branch | Prev branch | Pred (`X/Y`) | Used bit | Action | Result | New (`X/Y`) | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | 1 (`2`) | `b1` | `NT` | `NT/NT` | `X = NT` | `T` | Miss | `T/NT` | Prev `NT` picks `X`; miss flips `X` to `T` |
| 2 | 1 (`2`) | `b2` | `T` (`b1`) | `NT/NT` | `Y = NT` | `T` | Miss | `NT/T` | Prev `T` picks `Y`; miss flips `Y` to `T` |
| 3 | 2 (`0`) | `b1` | `T` (`b2`) | `T/NT` | `Y = NT` | `NT` | Hit | `T/NT` | Prev `T` picks `Y = NT`; hit |
| 4 | 2 (`0`) | `b2` | `NT` (`b1`) | `NT/T` | `X = NT` | `NT` | Hit | `NT/T` | Prev `NT` picks `X = NT`; hit |
| 5 | 3 (`2`) | `b1` | `NT` (`b2`) | `T/NT` | `X = T` | `T` | Hit | `T/NT` | Prev `NT` picks `X = T`; hit |
| 6 | 3 (`2`) | `b2` | `T` (`b1`) | `NT/T` | `Y = T` | `T` | Hit | `NT/T` | Prev `T` picks `Y = T`; hit |
| 7 | 4 (`0`) | `b1` | `T` (`b2`) | `T/NT` | `Y = NT` | `NT` | Hit | `T/NT` | Prev `T` picks `Y = NT`; hit |
| 8 | 4 (`0`) | `b2` | `NT` (`b1`) | `NT/T` | `X = NT` | `NT` | Hit | `NT/T` | Prev `NT` picks `X = NT`; hit |

**Collected.** There are **2 mispredictions** in Iteration 1 (Steps 1 and 2) and **6 hits** across Iterations 2, 3, and 4. Over these 8 branches, misprediction drops from 100% to $2 / 8 = 25\%$, and accuracy is $6 / 8 = 75\%$ (100% after the first iteration).

**Check.** After Iteration 1, `b1` holds `T/NT` to guess the opposite of `b2`, and `b2` holds `NT/T` to copy `b1`. Because the alternating stream is `b1 = T, b2 = T, b1 = NT, b2 = NT`, `b1` is indeed always opposite to the preceding `b2` and `b2` always matches the preceding `b1`, so zero misses occur after Iteration 1. Matches [Slide 15](#slide:L25-15).

**Answer.** With 1 bit of correlation, mispredictions happen **only in the first iteration** (2 misses out of 8; 0 misses on every later iteration).
:::

:::widget branch-predictor preset=l25-15
Compare this run against the uncorrelated run (`l25-14`) and watch the misses stop completely after Iteration 1.
:::

:::pitfall Confusing the correlating bit with a branch's own last outcome
A tempting mistake is reading `X` or `Y` based on what **this same branch** did last time. Instead, the correlating bit always records the **previous executed branch** in the program. For `b1`, that is `b2` from the previous iteration; for `b2`, that is `b1` from the current iteration. Notice in Step 2 (`d = 2`, `b2`), `b2` has never run yet, yet it selects `Y` because `b1` was just taken in Step 1.
:::

:::question When 1-bit correlation carries no useful signal {#l25-q-correlation-useless}
Run the Slide 13 code (`if (d == 0) d = 1; if (d == 1) ...`) for 4 iterations with `d` alternating `1, 2, 1, 2` (8 branch executions total). Trace the predictions, updates, and total mispredictions for:

- **(a)** A 1-bit predictor per branch, both initialized to `NT`.
- **(b)** A `(1,1)` correlating predictor, both branches initialized to `NT/NT`, assuming the branch right before the first `b1` was `NT`.
:::

:::solution
**Given.** Slide 13 outcomes: for `d = 1`, `b1 = T` and `b2 = NT`; for `d = 2`, `b1 = T` and `b2 = T`. Four iterations: `d = 1, 2, 1, 2`. (a) 1-bit per branch, initial `NT`. (b) `(1,1)` predictor, initial `NT/NT`, prior branch `NT`.

**Find.** (a) Trace and total misses for 1-bit. (b) Trace and total misses for `(1,1)`.

**Method.** Follow each branch's action from Slide 13; update the single bit on a miss in (a), or the half selected by the previous branch's outcome in (b).

**(a) 1-bit predictor per branch (initial `NT`).**

Narrating the first two rows:
- **Step 1 (`d = 1`, `b1`):** `b1` holds `NT`, predicts `NT`; actual is `T` (miss), new `b1` = `T`.
- **Step 2 (`d = 1`, `b2`):** `b2` holds `NT`, predicts `NT`; actual is `NT` (hit), new `b2` = `NT`.

| Step | Iter (`d`) | Branch | Bit before | Pred | Action | Result | New bit | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | 1 (`1`) | `b1` | `NT` | `NT` | `T` | Miss | `T` | Wrong guess; flip `NT` to `T` |
| 2 | 1 (`1`) | `b2` | `NT` | `NT` | `NT` | Hit | `NT` | Correct; stays `NT` |
| 3 | 2 (`2`) | `b1` | `T` | `T` | `T` | Hit | `T` | Correct; stays `T` |
| 4 | 2 (`2`) | `b2` | `NT` | `NT` | `T` | Miss | `T` | Wrong guess; flip `NT` to `T` |
| 5 | 3 (`1`) | `b1` | `T` | `T` | `T` | Hit | `T` | Correct; stays `T` |
| 6 | 3 (`1`) | `b2` | `T` | `T` | `NT` | Miss | `NT` | Wrong guess; flip `T` to `NT` |
| 7 | 4 (`2`) | `b1` | `T` | `T` | `T` | Hit | `T` | Correct; stays `T` |
| 8 | 4 (`2`) | `b2` | `NT` | `NT` | `T` | Miss | `T` | Wrong guess; flip `NT` to `T` |

Collected for (a): **4 mispredictions** out of 8 (`b1` in Step 1; `b2` in Steps 4, 6, 8).

**(b) `(1,1)` correlating predictor (initial `NT/NT`, prior branch `NT`).**

Narrating the first two rows:
- **Step 1 (`d = 1`, `b1`):** Prev `NT` selects `X` of `NT/NT` = `NT`; actual is `T` (miss), new `b1` = `T/NT`.
- **Step 2 (`d = 1`, `b2`):** Prev (`b1`) `T` selects `Y` of `NT/NT` = `NT`; actual is `NT` (hit), new `b2` = `NT/NT`.

| Step | Iter (`d`) | Branch | Prev | Pred (`X/Y`) | Used | Action | Result | New (`X/Y`) | Why |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- |
| 1 | 1 (`1`) | `b1` | `NT` | `NT/NT` | `X = NT` | `T` | Miss | `T/NT` | Prev `NT` picks `X`; miss flips `X` to `T` |
| 2 | 1 (`1`) | `b2` | `T` | `NT/NT` | `Y = NT` | `NT` | Hit | `NT/NT` | Prev `T` picks `Y = NT`; hit |
| 3 | 2 (`2`) | `b1` | `NT` | `T/NT` | `X = T` | `T` | Hit | `T/NT` | Prev `NT` picks `X = T`; hit |
| 4 | 2 (`2`) | `b2` | `T` | `NT/NT` | `Y = NT` | `T` | Miss | `NT/T` | Prev `T` picks `Y`; miss flips `Y` to `T` |
| 5 | 3 (`1`) | `b1` | `T` | `T/NT` | `Y = NT` | `T` | Miss | `T/T` | Prev `T` picks cold `Y = NT`; miss flips `Y` to `T` |
| 6 | 3 (`1`) | `b2` | `T` | `NT/T` | `Y = T` | `NT` | Miss | `NT/NT` | Prev `T` picks `Y = T`; miss flips `Y` to `NT` |
| 7 | 4 (`2`) | `b1` | `NT` | `T/T` | `X = T` | `T` | Hit | `T/T` | Prev `NT` picks `X = T`; hit |
| 8 | 4 (`2`) | `b2` | `T` | `NT/NT` | `Y = NT` | `T` | Miss | `NT/T` | Prev `T` picks `Y = NT`; miss flips `Y` to `T` |

Result for (b): the correlating predictor misses **5 times** (Steps 1, 4, 5, 6, and 8), one more miss than the plain 1-bit predictor.

**Check.**
- (a) `b1` is always `T`, so it misses only once on startup from `NT`. `b2` alternates `NT, T, NT, T`, hitting Step 2 from `NT` and missing Steps 4, 6, and 8: $1 + 3 = 4$ misses.
- (b) Because `b1` is always `T`, `b2` sees `prev = T` every single time and always uses its `Y` half, repeating the exact same 3 misses as 1-bit. Meanwhile `b1` sees `prev = T` for the first time in Step 5 and pays 1 extra cold miss to warm up its `Y` half: $4 + 1 = 5$ misses.

**Answer.** (a) The 1-bit predictor suffers **4 misses out of 8**. (b) The `(1,1)` predictor suffers **5 misses out of 8**, doing worse because `b1` is always taken and carries no information about `b2`.
:::

### (m,n) Predictors and the Global History Register {slides:L25-16} {#l25-mn-predictors}

The `(1,1)` predictor uses 1 bit of global history and 1-bit counters, and both numbers can be chosen freely. [Slide 16](#slide:L25-16) defines the general **(m,n) predictor**: it uses the outcomes of the last $m$ branches to choose from $2^m$ branch predictors, each of which is an $n$-bit predictor. In this notation, the `(1,1)` predictor has $m = 1, n = 1$, and an ordinary 2-bit BHT without correlation is a `(0,2)` predictor ($m = 0, n = 2$).

Hardware records the outcomes of the most recent $m$ branches in an $m$-bit shift register called the **global history register** (**GHR**). Each time a branch resolves, its outcome bit (`1` for taken, `0` for not taken) shifts into the register, and the oldest branch's bit shifts out. To access an $n$-bit counter in the BHT, the hardware concatenates the lower bits of the branch instruction's address with the $m$-bit GHR.

{slides:L25-17}

[Slide 17](#slide:L25-17) illustrates a **`(2,2)` correlating predictor**. Because $m = 2$, it keeps $2^2 = 4$ separate 2-bit BHT columns side by side. If $k$ low address bits index each column, each column holds $2^k$ rows, and the 2-bit global branch history controls a 4-to-1 multiplexor to pick one of the four 2-bit predictions.

{slides:L25-18}

[Slide 18](#slide:L25-18) shows a **`(2,1)` correlating predictor** ($m = 2, n = 1$). It uses the last 2 branch outcomes to choose among $2^2 = 4$ single-bit predictors, labelled `A/B/C/D`:

| 2-bit global history | Meaning of the last 2 branches | Predictor chosen |
| :-: | :- | :-: |
| `00` | Both of the previous 2 branches were not taken | `A` |
| `01` | Second-last not taken, last taken | `B` |
| `10` | Second-last taken, last not taken | `C` |
| `11` | Both of the previous 2 branches were taken | `D` |

{slides:L25-19}

[Slide 19](#slide:L25-19) gives a concrete size example: a `(2,2)` correlating predictor with **64 total entries**. Because $m = 2$, there are $2^2 = 4$ columns, leaving $64 / 4 = 16 = 2^4$ rows per column. The 6-bit index is therefore formed by concatenating the 2-bit global history with 4 low-order branch address bits ($2 + 4 = 6$, and $2^6 = 64$).

Notice one naming clash between slides. [Slide 19](#slide:L25-19) uses "entries" to mean total 2-bit counters, which is 64 here. [Slide 21](#slide:L25-21) instead uses "entries", or "branch-selected entries", to mean the 16 address-selected rows, where each row holds $2^m = 4$ counters. To keep one name per thing, these notes call the address-selected slots **rows** and the individual $n$-bit elements **counters**.

{{fig:l25-mn-predictor}} redraws the `(2,2)` predictor structure from Slides 17 and 19 for 16 rows (64 total 2-bit counters).

:::diagram l25-mn-predictor
A (2,2) correlating predictor with 16 rows selected by 4 address bits and 4 columns chosen by the 2-bit global history register.
:::

:::explain
The figure shows the four 2-bit BHT columns of a `(2,2)` predictor (`GHR = 00`, `01`, `10`, `11`), each with $2^4 = 16$ rows, totalling 64 counters. Start on the left at the 4 low-order branch address bits, which select the same shaded row across all four columns. Follow the amber `2-bit GHR` box (`10`) on the lower right into the green 4-to-1 multiplexor: it picks the third column (`GHR = 10`). Find the blue-highlighted cell `10` in that third column, which passes down the blue arrow to become the 2-bit prediction.
:::

### Accuracy of Correlating Predictors {slides:L25-20} {#l25-correlating-accuracy}

Does trading address rows for global history actually pay off on real programs? [Slide 20](#slide:L25-20) compares a 1024-row `(2,2)` correlating BHT against both a 4096-row 2-bit BHT and an unlimited 2-bit BHT on the same ten SPEC89 benchmarks.

First check that the two finite tables use the exact same number of bits:

- **4096-row `(0,2)` BHT:** $4096 \times 2 = 8192$ bits ($8\text{K}$ bits).
- **1024-row `(2,2)` BHT:** $1024 \times 2^2 = 4096$ counters, and $4096 \times 2 = 8192$ bits ($8\text{K}$ bits).

| Benchmark | 4096-row 2-bit (8K bits) | Unlimited 2-bit | 1024-row `(2,2)` (8K bits) |
| :- | :-: | :-: | :-: |
| `nasa7` | 1% | 0% | 1% |
| `matrix300` | 0% | 0% | 0% |
| `tomcatv` | 1% | 0% | 1% |
| `doduc` | 5% | 5% | 5% |
| `spice` | 9% | 9% | 6% |
| `fpppp` | 9% | 9% | 6% |
| `gcc` | 12% | 11% | 11% |
| `espresso` | 5% | 5% | 4% |
| `eqntott` | 18% | 18% | 6% |
| `li` | 10% | 10% | 5% |

Watch out for a legend erratum on [Slide 20](#slide:L25-20). The large legend at the top prints "4096 Entries 2-bit BHT" in green and "Unlimited Entries 2-bit BHT" in red. The small bottom legend swaps them to red for 4096 entries and green for unlimited entries. The bottom legend is the right one. The red bars match the 4096-entry values on [Slide 9](#slide:L25-9) (`nasa7` 1%, `tomcatv` 1%, `gcc` 12%). The green bars match the unlimited-entry values (`nasa7` 0%, `tomcatv` 0%, `gcc` 11%). Also, the benchmark names along the x-axis are blacked out on Slide 20, in the same left-to-right order as Slide 9.

With equal storage (8K bits), the `(2,2)` predictor matches or beats the 4096-row 2-bit predictor on all ten benchmarks, and as [Slide 20](#slide:L25-20) states, it **often** beats even an unlimited 2-bit predictor. The biggest wins occur on integer and circuit programs with correlated branches: `eqntott` drops from 18% to 6%, `li` from 10% to 5%, `spice` and `fpppp` from 9% to 6%, and `espresso` from 5% to 4%. It ties on `matrix300`, `doduc`, and `gcc`, and trails the unlimited table by 1 percentage point only on `nasa7` and `tomcatv`.

{{fig:l25-accuracy-correlating}} redraws Slide 20's three-series chart with corrected legend colours and legible benchmark names.

:::diagram l25-accuracy-correlating
Misprediction frequency of 4096-entry 2-bit (red), unlimited 2-bit (green), and 1024-row (2,2) correlating (blue) predictors on SPEC89 benchmarks.
:::

:::explain
The grouped bar chart plots misprediction frequency across all ten SPEC89 benchmarks for three predictors. Red bars show the 4096-row 2-bit BHT, green bars show the unlimited 2-bit BHT, and blue bars show the 1024-row `(2,2)` correlating BHT with its exact percentage printed above each bar. Compare the red and blue bars first, since both use 8K bits. Find `eqntott` near the right end: both local 2-bit predictors stay at 18%, whereas the blue `(2,2)` bar drops to 6%.
:::

### Counting the Bits of a BHT {slides:L25-21} {#l25-bht-size}

To find how much memory an `(m,n)` BHT needs, multiply the number of columns per row ($2^m$), the bits per counter ($n$), and the number of rows selected by the branch address.

:::formula Total bits of an (m,n) branch history table {#l25-bht-size-formula}
$$
\text{Total bits} = 2^m \times n \times (\text{number of rows selected by the branch address})
$$
When the table has $R$ rows (a power of 2), the number of low branch-address bits needed to index the rows is $\log_2 R$.
:::

Work through all three sizing problems from [Slide 21](#slide:L25-21). Remember that in memory sizes, $1\text{K} = 2^{10} = 1024$, so $4\text{K} = 4 \times 1024 = 4096$ and $8\text{K} = 8 \times 1024 = 8192$.

:::example Sizing three BHT configurations (Slide 21) {#l25-ex-bht-size}
**Given.** Three BHT configurations from [Slide 21](#slide:L25-21):
1. A `(0,2)` predictor with $4\text{K}$ ($4096$) rows.
2. A `(2,2)` predictor with $16$ rows.
3. A `(2,2)` predictor with a total budget of $8\text{K}$ ($8192$) bits.

**Find.** Total bits for Cases 1 and 2; number of branch-selected rows and address index bits for Case 3.

**Method.** Apply $\text{Total bits} = 2^m \times n \times \text{rows}$; for Case 3, divide the bit budget by $2^m \times n$ to find the rows, then take $\log_2(\text{rows})$.

1. **Case 1 (`(0,2)`, $4\text{K}$ rows):** Here $m = 0$, $n = 2$, and $\text{rows} = 4096$.
   - Columns per row: $2^0 = 1$.
   - Bits per row: $1 \times 2 = 2\text{ bits}$.
   - Total bits: $2 \times 4096 = \mathbf{8192\text{ bits}}$ ($8\text{K}$ bits).

2. **Case 2 (`(2,2)`, $16$ rows):** Here $m = 2$, $n = 2$, and $\text{rows} = 16$.
   - Columns per row: $2^2 = 4$.
   - Total counters: $4 \times 16 = 64\text{ counters}$.
   - Total bits: $64 \times 2 = \mathbf{128\text{ bits}}$.
   - Note on [Slide 21](#slide:L25-21): the slide writes `Total bits = 64 x 2 = 128` directly without showing the step $2^2 \times 16 = 4 \times 16 = 64$ counters.

3. **Case 3 (`(2,2)`, $8\text{K}$ total bits):** Here $m = 2$, $n = 2$, and $\text{Total bits} = 8192$.
   - Columns per row: $2^2 = 4$.
   - Bits per row: $4 \times 2 = 8\text{ bits}$.
   - Branch-selected rows: $8192 / 8 = \mathbf{1024\text{ rows}}$ ($1\text{K}$ rows).
   - Branch address bits to index 1024 rows: since $2^{10} = 1024$, $\log_2 1024 = \mathbf{10\text{ bits}}$.

**Check.**
- Case 2 matches [Slide 19](#slide:L25-19), which had 64 total 2-bit counters: $64 \times 2 = 128$ bits.
- Multiply Case 3 back into the formula: $2^2 \times 2 \times 1024 = 4 \times 2 \times 1024 = 8 \times 1024 = 8192$ bits ($8\text{K}$ bits).

**Answer.** Case 1 uses **8K bits (8192 bits)**, Case 2 uses **128 bits**, and Case 3 has **1K (1024) branch-selected rows** indexed by **10 address bits**.
:::

:::widget branch-predictor preset=l25-21a
Inspect Case 1 (`(0,2)` with 4K rows), then switch to [Case 2 (`(2,2)` with 16 rows)](#try:branch-predictor?preset=l25-21b) and [Case 3 (`(2,2)` with an 8K-bit budget)](#try:branch-predictor?preset=l25-21c).
:::

:::question Sizing BHTs with new history widths {#l25-q-bht-size}
Compute the following BHT dimensions ($1\text{K} = 1024$):

- **(a)** How many total bits are in a `(3,2)` correlating predictor with $1\text{K}$ branch-selected rows?
- **(b)** How many branch-selected rows and how many branch address bits does a `(1,2)` correlating predictor use if its total budget is $4\text{K}$ bits?
- **(c)** What is the total index width (branch address bits plus global history bits) of a `(2,2)` predictor with $1\text{K}$ branch-selected rows?
:::

:::solution
**Given.** $1\text{K} = 1024$, $4\text{K} = 4 \times 1024 = 4096$. (a) `(3,2)` with $1024$ rows. (b) `(1,2)` with $4096$ bits. (c) `(2,2)` with $1024$ rows.

**Find.** (a) Total bits. (b) Rows and address bits. (c) Total index width.

**Method.** Use $\text{Total bits} = 2^m \times n \times \text{rows}$, $\text{address bits} = \log_2(\text{rows})$, and $\text{total index width} = \text{address bits} + m$.

**(a) Total bits for `(3,2)` with 1K rows.**
1. Columns per row: $2^3 = 8$.
2. Bits per row: $8 \times 2 = 16\text{ bits}$.
3. Total bits: $16 \times 1024 = \mathbf{16\,384\text{ bits}}$ ($16\text{K}$ bits).

**(b) Rows and address bits for `(1,2)` with 4K bits.**
1. Columns per row: $2^1 = 2$.
2. Bits per row: $2 \times 2 = 4\text{ bits}$.
3. Branch-selected rows: $4096 / 4 = \mathbf{1024\text{ rows}}$ ($1\text{K}$ rows).
4. Branch address bits: since $2^{10} = 1024$, $\log_2 1024 = \mathbf{10\text{ bits}}$.

**(c) Total index width for `(2,2)` with 1K rows.**
1. Address bits for 1024 rows: $\log_2 1024 = 10\text{ bits}$.
2. Global history bits: $m = 2\text{ bits}$.
3. Total index width: $10 + 2 = \mathbf{12\text{ bits}}$.

**Check.**
- (a) Total counters $= 8 \times 1024 = 8192$; at 2 bits each, $8192 \times 2 = 16\,384$ bits.
- (b) Multiply back: $2^1 \times 2 \times 1024 = 2 \times 2 \times 1024 = 4 \times 1024 = 4096$ bits ($4\text{K}$).
- (c) A 12-bit index addresses $2^{12} = 4096$ counters, which equals $4 \text{ columns} \times 1024 \text{ rows} = 4096$ counters.

**Answer.** (a) **16K bits (16,384 bits)**. (b) **1K (1024) rows** using **10 address bits**. (c) **12 index bits** in total.
:::

Correlating predictors spend hardware bits on global branch history instead of extra address rows, and on these SPEC89 benchmarks that trade-off beats larger local tables.

## Tournament Predictors {slides:L25-22} {#l25-tournament-predictors}

Some branches follow their own local pattern best, while other branches depend heavily on recent global branches. Instead of forcing every branch to use only one style, a processor can keep both predictors and learn which one to trust for each branch.

[Slide 22](#slide:L25-22) defines a **tournament predictor**: it uses two predictors, one based on global information and one based on local information, and combines them with a **selector** (choice predictor). The goal is to select the right predictor for each branch, or even for the right context of a branch.

### The Alpha 21264 Tournament Predictor {slides:L25-23} {#l25-alpha-21264}

The Alpha 21264 processor implements this idea with four tables: a global predictor, a selector, and a two-level local predictor.

[Slide 23](#slide:L25-23) describes the global side and the selector:

- **Selector (choice predictor):** $4\text{K}$ ($4096$) entries of 2-bit counters that choose between the global predictor and the local predictor.
- **Global predictor:** $4\text{K}$ ($4096$) entries of standard 2-bit predictors, indexed by the history of the last 12 branches ($2^{12} = 4096$). In that 12-bit pattern, bit $i$ is `0` if the $i$-th prior branch was not taken and `1` if it was taken. Both the global predictor and the selector are indexed by this 12-bit global history.

The selector uses a 4-state machine to decide between Predictor 1 and Predictor 2 ([Slide 23](#slide:L25-23)). Before reading its arrows, define the 2-bit arrow label `(p1, p2)`. The first bit is `1` when Predictor 1 is right and `0` when it is wrong. The second bit is `1` when Predictor 2 is right and `0` when it is wrong. Thus `00` means both wrong, `11` means both right, `10` means only Predictor 1 was right, and `01` means only Predictor 2 was right.

| Selector state | Choice | On `00` or `11` (tie) | On `10` (only P1 right) | On `01` (only P2 right) |
| :- | :- | :- | :- | :- |
| Strong `Use 1` | Predictor 1 | Strong `Use 1` | Strong `Use 1` | Weak `Use 1` |
| Weak `Use 1` | Predictor 1 | Weak `Use 1` | Strong `Use 1` | Weak `Use 2` |
| Weak `Use 2` | Predictor 2 | Weak `Use 2` | Weak `Use 1` | Strong `Use 2` |
| Strong `Use 2` | Predictor 2 | Strong `Use 2` | Weak `Use 2` | Strong `Use 2` |

In plain words, the selector steps one state toward whichever predictor was right when the other was wrong. Whenever both predictors are right (`11`) or both are wrong (`00`), the selector stays in its current state.

{slides:L25-24}

[Slide 24](#slide:L25-24) describes the Alpha 21264's two-level local predictor:

- **Top level, local history table (LHT):** $1\text{K}$ ($1024$) entries, each 10 bits wide, indexed by the local branch address from the Program Counter (PC). Each 10-bit entry stores the most recent 10 outcomes for the branch mapping to that row, which lets the predictor discover repeating local patterns up to 10 branches long.
- **Next level, local prediction table:** the selected 10-bit local history indexes a table of $2^{10} = 1024$ ($1\text{K}$) entries, each a **3-bit saturating counter** that supplies the local prediction.

{{fig:l25-alpha-tournament}} redraws the four-table hardware structure from Slides 24 and 25 alongside the selector state machine from Slide 23.

:::diagram l25-alpha-tournament
The Alpha 21264 tournament predictor: (a) its four-table organisation and (b) its four-state selector machine.
:::

:::explain
Panel (a) maps the four tables of the Alpha 21264. On the left, the PC indexes the violet Local History Table (`1K x 10`), whose 10-bit output indexes the violet Local Predict table (`1K x 3`). On the right, the 12-bit Global History indexes both the blue Global Predict table (`4K x 2`) and the amber Choice Predict table (`4K x 2`), which drives the green multiplexor to pick the final prediction. Panel (b) shows the four-state selector machine, where green ovals pick Predictor 1 and amber ovals pick Predictor 2. Find the horizontal arrow from weak `Use 1` to weak `Use 2` labelled `01`, showing that the selector switches sides when Predictor 1 is wrong and Predictor 2 is right.
:::

{slides:L25-25}

Now compute the total storage of the Alpha 21264 tournament predictor on [Slide 25](#slide:L25-25).

:::example Total size of the Alpha 21264 tournament predictor {#l25-ex-alpha-size}
**Given.** Four tables ($1\text{K} = 1024$): Choice Predict $4\text{K} \times 2$ bits, Global Predict $4\text{K} \times 2$ bits, Local History Table $1\text{K} \times 10$ bits, Local Predict $1\text{K} \times 3$ bits.

**Find.** Total storage in Kbits and exact bits.

**Method.** Multiply entries by bits per entry for each table, then add the four sizes.

1. **Choice Predict (selector):** $4\text{K} \times 2 = \mathbf{8\text{K}}\text{ bits}$.
2. **Global Predict:** $4\text{K} \times 2 = \mathbf{8\text{K}}\text{ bits}$.
3. **Local History Table:** $1\text{K} \times 10 = \mathbf{10\text{K}}\text{ bits}$.
4. **Local Predict counters:** $1\text{K} \times 3 = \mathbf{3\text{K}}\text{ bits}$.
5. **Total in Kbits:** $8\text{K} + 8\text{K} + 10\text{K} + 3\text{K} = \mathbf{29\text{K}}\text{ bits}$.
6. **Total in exact bits:** $29 \times 1024 = \mathbf{29\,696\text{ bits}}$.

**Check.** Group the tables by side. The global side (Choice plus Global) is $8\text{K} + 8\text{K} = 16\text{K}$ bits. The local side (LHT plus Local Predict) is $10\text{K} + 3\text{K} = 13\text{K}$ bits. Adding both gives $16\text{K} + 13\text{K} = 29\text{K}$ bits, matching [Slide 25](#slide:L25-25).

**Answer.** The Alpha 21264 tournament predictor holds **29K bits (29,696 bits)**, which [Slide 25](#slide:L25-25) estimates at about 180K transistors.
:::

:::question Widening the local history in the Alpha 21264 predictor {#l25-q-alpha-variant}
Suppose the Alpha 21264 local history table still has $1\text{K}$ entries, but each local history entry is widened from 10 bits to 12 bits. The local prediction counters stay 3 bits wide, and the global and choice tables stay unchanged ($4\text{K} \times 2$ bits each).

- **(a)** How many entries and how many Kbits must the local prediction counter table now have?
- **(b)** What is the new total size of the tournament predictor in Kbits?
:::

:::solution
**Given.** Choice $4\text{K} \times 2$ bits; Global $4\text{K} \times 2$ bits; Local History Table $1\text{K} \times 12$ bits; local counters 3 bits wide ($1\text{K} = 1024$).

**Find.** (a) Entries and Kbits of the local prediction counter table. (b) New total size in Kbits.

**Method.** A $w$-bit local history indexes $2^w$ local counter entries; sum all four tables.

**(a) Local prediction counter table.**
1. Number of entries indexed by a 12-bit local history: $2^{12} = 4096 = \mathbf{4\text{K}}\text{ entries}$.
2. Size at 3 bits per counter: $4\text{K} \times 3 = \mathbf{12\text{K}}\text{ bits}$.

**(b) New total size.**
1. Choice Predict: $4\text{K} \times 2 = 8\text{K}$ bits.
2. Global Predict: $4\text{K} \times 2 = 8\text{K}$ bits.
3. Local History Table: $1\text{K} \times 12 = 12\text{K}$ bits.
4. Local Predict counters (from part a): $12\text{K}$ bits.
5. Total: $8\text{K} + 8\text{K} + 12\text{K} + 12\text{K} = \mathbf{40\text{K}}\text{ bits}$.

**Check.** Compare with the original 29K bits: widening LHT from 10 to 12 bits adds $1\text{K} \times 2 = 2\text{K}$ bits, and expanding the local counter table from $1\text{K} \times 3 = 3\text{K}$ to $4\text{K} \times 3 = 12\text{K}$ adds $12\text{K} - 3\text{K} = 9\text{K}$ bits. New total $= 29\text{K} + 2\text{K} + 9\text{K} = 40\text{K}$ bits.

**Answer.** (a) The local counter table must have **4K (4096) entries**, using **12K bits**. (b) The new total predictor size is **40K bits** (40,960 bits).
:::

### A Worked Tournament Example {slides:L25-26} {#l25-tournament-example}

[Slides 26 to 36](#slide:L25-26) walk through a miniature 8-row tournament predictor over three branches. Before starting, note an important slide warning: in three places across Slides 33 to 36, table entries change in ways that the update rules used everywhere else do not explain. We follow the slides as drawn and flag each inconsistency where it occurs. At each one we state what the rule gives and what the slide prints instead, without inventing a new rule.

First define the five short names printed on [Slide 26](#slide:L25-26). The slides print only the abbreviations, so the full expansions in the table are these notes' readings:

| Full name and short form | Dimensions | Indexed by |
| :- | :-: | :- |
| **Local history table (LHT)** | $8 \times 3$ bits | Lowest 3 bits of the branch address (`add bits`) |
| **Local prediction table (LPT)** | $8 \times 2$ bits | The 3-bit value read from LHT |
| **Global prediction table (GPT)** | $8 \times 2$ bits | The 3-bit GHR |
| **Choice prediction table (CPT)** | $8 \times 2$ bits | The 3-bit GHR (acts as the selector) |
| **Global history register (GHR)** | 3 bits | Single shift register of the last 3 branch outcomes |

Next establish the two bit-reading rules:

- **LPT and GPT entries:** A 2-bit entry predicts **taken (`1`)** when its first (leftmost) bit is `1` (`10`, `11`) and **not taken (`0`)** when its first bit is `0` (`00`, `01`).
- **CPT entries (derived from the slides, not explicitly printed on them):** On [Slide 28](#slide:L25-28), CPT value `01` selects the global prediction (`GP`); on [Slide 31](#slide:L25-31) and [Slide 34](#slide:L25-34), CPT values `11` and `10` select the local prediction (`LP`). So a first bit of `1` selects local, with `11` strong and `10` weak. A first bit of `0` selects global, with `01` weak and `00` strong. This matches [Slide 23](#slide:L25-23)'s selector diagram with Predictor 1 = local and Predictor 2 = global.

One drawing note on [Slide 26](#slide:L25-26): the solid connecting arrows drawn between tables stay fixed on the same rows across Slides 26 to 36. They do **not** point at the rows each branch actually uses; instead, the red entries on Slides 27 to 36 mark the active rows.

**Given.** Initial table contents from [Slide 26](#slide:L25-26), with rows numbered from `0` at the top to `7` at the bottom, and initial `GHR = 110`:

| Row (binary) | LHT | LPT | GPT | CPT |
| :-: | :-: | :-: | :-: | :-: |
| 0 (`000`) | `010` | `01` | `01` | `00` |
| 1 (`001`) | `100` | `01` | `11` | `11` |
| 2 (`010`) | `001` | `11` | `10` | `10` |
| 3 (`011`) | `000` | `10` | `11` | `10` |
| 4 (`100`) | `011` | `00` | `00` | `01` |
| 5 (`101`) | `110` | `00` | `01` | `11` |
| 6 (`110`) | `000` | `10` | `10` | `01` |
| 7 (`111`) | `100` | `01` | `01` | `10` |

**Find.** For three consecutive branches (`100100` outcome `T`, `100010` outcome `NT`, `110100` outcome `T`), determine each branch's local prediction, global prediction, chosen prediction, and every updated table entry.

**Method.** Look up `LHT[low 3 address bits]` to index LPT, and use `GHR` to index GPT and CPT. After the outcome arrives, update LPT and GPT as 2-bit saturating counters: add 1 on `T` and subtract 1 on `N`. Shift GHR and LHT left by 1 bit so the oldest bit drops off the left and the new outcome (`1` for `T`, `0` for `NT`) enters on the right. Update CPT by [Slide 23](#slide:L25-23): step toward the one predictor that was right when the other was wrong, and stay put if both agreed.

{slides:L25-27..30}

**Branch 1 (address `100100`, outcome `T`).** The lowest 3 address bits are `100` = row **4**.

1. **Local lookup ([Slide 27](#slide:L25-27)):** Read `LHT[4] = 011` (row 3), then read `LPT[3] = 10`. Its first bit is `1`, so the local predictor guesses **taken (`1`)**.
2. **Global and choice lookup ([Slide 28](#slide:L25-28)):** `GHR = 110` points to row 6. `GPT[6] = 10` starts with `1`, so global guesses **taken (`1`)**. `CPT[6] = 01` starts with `0`, so the selector picks global (`GP`), outputting **taken (`1`)**.
3. **Outcome and updates ([Slide 29](#slide:L25-29), [Slide 30](#slide:L25-30)):** The actual outcome is **taken (`T`)**, so the prediction is **correct** (both local and global were right).
   - `LHT[4]`: shift `011` left and insert `1` on the right $\to$ **`111`**.
   - `LPT[3]`: increment `10` $\to$ **`11`**.
   - `GPT[6]`: increment `10` $\to$ **`11`**.
   - `GHR`: shift `110` left and insert `1` on the right $\to$ **`101`**.
   - `CPT[6]`: both predictors were right (`11` on Slide 23), so `CPT[6]` stays **`01`**.

{{fig:l25-tournament-example}} maps Branch 1's four lookup rows on the initial Slide 26 tables before the updates take effect.

:::diagram l25-tournament-example
Initial tables of the worked tournament example (Slide 26) with Branch 1's four lookup entries shaded in blue.
:::

:::explain
The diagram reproduces the four 8-row tables from Slide 26 with row numbers `0` to `7` on the left of each pair and highlights Branch 1's four active entries in blue. Start on the far left at the blue box for Branch 1 (`100100`, row 4): follow the blue arrow into `LHT[4] = 011`, then up to `LPT[3] = 10`, which sends `LP bit = 1` to the green multiplexor. At the bottom right, follow the amber box `GHR = 110` (row 6) into `GPT[6] = 10` (`GP bit = 1`) and `CPT[6] = 01` (`selects GP`). Find the select arrow entering the right side of the multiplexor: it picks the global bit `1` as the final branch prediction.
:::

{slides:L25-31..33}

**Branch 2 (address `100010`, outcome `NT`).** The lowest 3 address bits are `010` = row **2**.

1. **Local lookup ([Slide 31](#slide:L25-31)):** Read `LHT[2] = 001` (row 1), then read `LPT[1] = 01`. Its first bit is `0`, so the local predictor guesses **not taken (`0`)**.
2. **Global and choice lookup ([Slide 31](#slide:L25-31)):** `GHR = 101` selects row 5. `GPT[5] = 01` gives a global guess of **not taken (`0`)**, and `CPT[5] = 11` selects local (`LP`). The multiplexor outputs **not taken (`0`)**.
3. **Result and updates ([Slide 32](#slide:L25-32), [Slide 33](#slide:L25-33)):** Branch 2 is **not taken (`NT`)**, making this a **hit** where both predictors agreed.
   - `LPT[1]`: decrement `01` $\to$ **`00`**.
   - `GPT[5]`: decrement `01` $\to$ **`00`**.
   - `GHR`: shift `101` left and insert `0` on the right $\to$ **`010`**.
   - `CPT[5]`: both predictors were right, so `CPT[5]` stays **`11`**.
   - **Slide inconsistency 1 (`LHT[2]` on [Slide 33](#slide:L25-33)):** Slide 33 prints `LHT[2] = 000`. The left-shift rule used for `GHR` and for `LHT[4]` on Slide 30 drops the leftmost bit of `001` and inserts `0` on the right. That rule gives **`010`** instead of `000`; we keep `000` to stay aligned with Slides 33 to 36.

{slides:L25-34..36}

**Branch 3 (address `110100`, outcome `T`).** The lowest 3 address bits are `100` = row **4** again. Because Branch 3 has the same low 3 bits as Branch 1, it shares Branch 1's local history row (`LHT[4]`).

1. **Local lookup ([Slide 34](#slide:L25-34)):** Read `LHT[4] = 111` (row 7, updated by Branch 1), then read `LPT[7] = 01`. Local guesses **not taken (`0`)**.
2. **Global and choice lookup ([Slide 34](#slide:L25-34)):** `GHR = 010` indexes row 2. Here `GPT[2] = 10` predicts **taken (`1`)**, while `CPT[2] = 10` chooses the local side (`LP`), so the final prediction is **not taken (`0`)**.
3. **Miss and updates ([Slide 35](#slide:L25-35), [Slide 36](#slide:L25-36)):** Branch 3 turns out **taken (`T`)**, causing a **misprediction** because local was wrong while global was right.
   - `LHT[4]`: shift `111` left and insert `1` on the right $\to$ **`111`** (unchanged).
   - `LPT[7]`: increment `01` $\to$ **`10`**.
   - `GPT[2]`: increment `10` $\to$ **`11`**.
   - `GHR`: shift `010` left and insert `1` on the right $\to$ **`101`**.
   - `CPT[2]`: local wrong and global right (`01` on Slide 23), so `CPT[2]` steps from weak local (`10`) to weak global (**`01`**).
   - **Slide inconsistencies 2 and 3 ([Slide 34](#slide:L25-34) and [Slide 36](#slide:L25-36)):** On [Slide 34](#slide:L25-34), `GPT[7]` changes from `01` to `00` even though no branch indexed `GPT[7]`; under the stated rules, it would stay `01`. On [Slide 36](#slide:L25-36), `CPT[3]` changes from `10` to `11` even though Branch 3 updated `CPT[2]`, not `CPT[3]`; under the stated rules, `CPT[3]` would stay `10`.

**Collected.** Against actual outcomes `T, NT, T`, the tournament predictor produced `T, NT, NT`: **2 hits and 1 misprediction**. The final tables printed on [Slide 36](#slide:L25-36) (with `GHR = 101`) are:

| Row (binary) | LHT | LPT | GPT | CPT |
| :-: | :-: | :-: | :-: | :-: |
| 0 (`000`) | `010` | `01` | `01` | `00` |
| 1 (`001`) | `100` | `00` | `11` | `11` |
| 2 (`010`) | `000` | `11` | `11` | `01` |
| 3 (`011`) | `000` | `11` | `11` | `11` |
| 4 (`100`) | `111` | `00` | `00` | `01` |
| 5 (`101`) | `110` | `00` | `00` | `11` |
| 6 (`110`) | `000` | `10` | `11` | `01` |
| 7 (`111`) | `100` | `10` | `00` | `10` |

**Check.** Under the stated rules, each branch changes at most one entry per table by a single counter step or single-bit shift, and untouched rows never change. Comparing Slide 26 against Slide 36 row by row verifies every intended update (`LHT[4]`, `LPT[3]`, `LPT[1]`, `LPT[7]`, `GPT[6]`, `GPT[5]`, `GPT[2]`, `CPT[2]`) and isolates the exact three unexplained slide edits (`LHT[2]`, `GPT[7]`, `CPT[3]`).

**Answer.** The three branches yield predictions **T, NT, NT** (2 correct, 1 miss), ending at `GHR = 101` and the final tables shown in the collected table.

:::question Extending the tournament trace by one more branch {#l25-q-tournament-next}
Starting from the final tables of [Slide 36](#slide:L25-36) (with `GHR = 101`), a fourth branch at address `101010` executes and its actual outcome is **taken (`T`)**. Using the stated update rules, find:

- **(a)** The local prediction, global prediction, selector choice, and final branch prediction.
- **(b)** Every updated table entry and the new `GHR` after the branch resolves.
:::

:::solution
**Given.** Slide 36 tables (`LHT[2] = 000`, `LPT[0] = 01`, `GPT[5] = 00`, `CPT[5] = 11`, `GHR = 101`); Branch 4 address `101010`; actual outcome `T`.

**Find.** (a) Local prediction, global prediction, chosen predictor, and final prediction. (b) Every updated entry and new `GHR`.

**Method.** Index LHT with the low 3 address bits, LPT with that LHT value, and both GPT and CPT with `GHR`. Update counters by $+1$ on `T`, shift history registers left inserting `1` on the right, and update CPT by Slide 23's rules.

**(a) Lookups and prediction.**
1. **Address index:** The lowest 3 bits of `101010` are `010` = row **2**.
2. **Local prediction:** `LHT[2] = 000` (row 0), so read `LPT[0] = 01`. First bit is `0`, so local predicts **not taken (`0`)**.
3. **Global prediction:** `GHR = 101` (row 5), so read `GPT[5] = 00`. First bit is `0`, so global predicts **not taken (`0`)**.
4. **Selector choice:** `CPT[5] = 11`. First bit is `1` (strong local), so the selector picks **local (`LP`)**.
5. **Final prediction:** **not taken (`0`)**.

**(b) Outcome and updates.**
The actual outcome is **taken (`T`)**, which is a **misprediction**. Both local and global predicted `0`, so **both predictors were wrong** (`00` on Slide 23).

1. **`LHT[2]`:** Shift `000` left and insert `1` on the right $\to$ **`001`**.
2. **`LPT[0]`:** Increment `01` by 1 $\to$ **`10`**.
3. **`GPT[5]`:** Increment `00` by 1 $\to$ **`01`**.
4. **`GHR`:** Shift `101` left and insert `1` on the right $\to$ **`011`**.
5. **`CPT[5]`:** Because both predictors were wrong (`00`), the selector does not move; `CPT[5]` stays **`11`**.

**Check.** Count the modified cells: one row in LHT (`LHT[2]`), one row in LPT (`LPT[0]`), one row in GPT (`GPT[5]`), `GHR`, and zero rows in CPT (consistent with a `00` tie). Every modified counter increased by exactly 1 for a taken branch.

**Answer.** (a) Local predicts **not taken**, global predicts **not taken**, the selector picks **local**, and the final prediction is **not taken** (a miss). (b) Updates: `LHT[2] = 001`, `LPT[0] = 10`, `GPT[5] = 01`, `GHR = 011`, and `CPT[5]` remains **`11`**.
:::

### Which Predictor Wins, and How Accurate {slides:L25-37} {#l25-prediction-accuracy}

Measurements across SPEC89 show how often the tournament selector prefers local versus global history, and how much accuracy it gains over simpler designs.

[Slide 37](#slide:L25-37) reports the percentage of predictions taken from the local predictor in a tournament scheme:

| Benchmark | Type | Predictions from local predictor | Implied share from global predictor ($100\% - \text{local}$) |
| :- | :- | :-: | :-: |
| `nasa7` | FP | 98% | 2% |
| `matrix300` | FP | 100% | 0% |
| `tomcatv` | FP | 94% | 6% |
| `doduc` | FP | 90% | 10% |
| `spice` | FP | 55% | 45% |
| `fpppp` | FP | 76% | 24% |
| `gcc` | Integer | 72% | 28% |
| `espresso` | Integer | 63% | 37% |
| `eqntott` | Integer | 37% | 63% |
| `li` | Integer | 69% | 31% |

Floating-point programs with regular loops (`nasa7`, `matrix300`, `tomcatv`, `doduc`) lean heavily on local history (90% to 100%). By contrast, `eqntott`, whose correlated `if` branches appeared on [Slide 12](#slide:L25-12), relies more on the global predictor (63% global, only 37% local).

{slides:L25-38}

[Slide 38](#slide:L25-38) compares branch prediction accuracy across six SPEC89 benchmarks for three schemes: **profile-based prediction**, a 2-bit counter, and a tournament predictor. As Slide 38's footnote explains, profile-based prediction is a static prediction built from a branch profile recorded during an earlier execution.

| Benchmark | Profile-based | 2-bit counter | Tournament |
| :- | :-: | :-: | :-: |
| `tomcatv` | 99% | 99% | 100% |
| `doduc` | 95% | 84% | 97% |
| `fpppp` | 86% | 82% | 98% |
| `li` | 88% | 77% | 98% |
| `espresso` | 86% | 82% | 96% |
| `gcc` | 88% | 70% | 94% |

The tournament predictor achieves the highest accuracy on all six benchmarks (94% to 100%), beating both the 2-bit counter and static profile-based prediction on every one.

{{fig:l25-accuracy-tournament}} redraws [Slide 38](#slide:L25-38)'s grouped bar chart.

:::diagram l25-accuracy-tournament
Prediction accuracy of profile-based (amber), 2-bit counter (red), and tournament (blue) predictors on six SPEC89 benchmarks.
:::

:::explain
The horizontal bar chart compares branch prediction accuracy across six SPEC89 benchmarks, where longer bars mean higher accuracy. Amber bars show profile-based static prediction, red bars show a 2-bit counter, and blue bars show a tournament predictor. Scan down the blue bars: every benchmark sits at 94% or higher. Find `gcc` at the bottom: the 2-bit counter reaches 70% and profile-based prediction reaches 88%, while the blue tournament bar climbs to 94%.
:::

{slides:L25-39}

Finally, [Slide 39](#slide:L25-39) plots conditional branch misprediction rate against total predictor size from 0 to 128 Kbits on SPEC89. Reading the three curves off the chart (values are approximate):

- **Local 2-bit counters:** starts near 9% at very small sizes, drops to about 7.2% at 8 Kbits, and flattens near **6.7%** from 32 Kbits out to 128 Kbits.
- **Correlating `(2,2)` scheme:** drops sharply to about 4.5% at 8 Kbits, reaches about **4.0%** at 32 Kbits, and eases to about **3.7%** at 128 Kbits.
- **Tournament predictor:** reaches about 3.7% at 8 Kbits, about **3.4%** at 32 Kbits, and continues improving to about **2.7%** at 128 Kbits.

{{fig:l25-accuracy-size}} redraws these three curves from [Slide 39](#slide:L25-39).

:::diagram l25-accuracy-size
Conditional branch misprediction rate versus total predictor size (0 to 128 Kbits) for local 2-bit (blue), correlating (2,2) (violet), and tournament (green) predictors.
:::

:::explain
The line chart plots conditional branch misprediction rate on the vertical axis (lower is better) against total predictor size in Kbits on the horizontal axis. Follow the blue curve (local 2-bit counters) first: it flattens just below 7% past 32 Kbits, showing that extra bits stop helping a pure local table. Then compare the violet `(2,2)` curve and the green tournament curve at 128 Kbits: the green curve keeps falling to about 2.7%, staying below both other curves across the whole range.
:::

A tournament selector lets each branch use whichever history type predicts it best, beating pure local and pure correlating predictors across the full range of predictor sizes shown.

## The Branch Target Buffer {slides:L25-40} {#l25-branch-target-buffer}

Knowing that a branch will be taken is only half the problem. During Instruction Fetch (IF), the processor has not even decoded the instruction yet, so it does not know the branch's target address. Without the target address in IF, even a correct "taken" prediction stalls the pipeline until ID computes the target.

[Slide 40](#slide:L25-40) solves this with a **branch target buffer** (**BTB**): a hardware buffer that supplies the target address for a predicted branch during IF. Using that predicted target address, the processor fetches the next instruction right away and proceeds without waiting for decode.

{slides:L25-41}

[Slide 41](#slide:L25-41) shows that a BTB is a cache-like structure storing the **last seen target address** for each branch. Its hardware components work in parallel during IF:

| Hardware component | What it holds or does |
| :- | :- |
| **Branch Address (PC)** | Sent at the same time to the BTB, the direction predictor, and the `PC + instruction size` adder. |
| **BTB entries (`tag`, `target`)** | Each entry stores a tag identifying a previously seen branch's PC along with its last seen `target` address. |
| **Comparators (`=`) and `OR` gate** | Compare the incoming PC against stored tags in parallel; the `OR` gate outputs **BTB Hit?** (`1` if any tag matches). |
| **Target multiplexor** | Selects the `taken-target` address from whichever BTB entry matched. |
| **Adder (`PC + size of instruction`)** | Computes the sequential `not-taken target` (`PC + 4` in 32-bit MIPS). |
| **Final multiplexor** | Controlled by the **Branch Direction Predictor**: picks `0` (`not-taken target`) when predicted not taken, or `1` (`taken-target`) when predicted taken, giving the next PC (**Branch Target**). |

{slides:L25-42}

[Slide 42](#slide:L25-42) lists the penalty cycles for the four combinations of BTB lookup and actual branch outcome. The table assumes that entries stored in the BTB are predicted taken, while instructions missing in the BTB are treated as not taken.

| Instruction in buffer | Prediction | Actual branch | Penalty cycles | What happened |
| :-: | :-: | :-: | :-: | :- |
| yes | taken | taken | `0` | BTB supplied the right target in IF and the branch was taken; no flush needed. |
| yes | taken | not taken | `2` | Fetched from the BTB target, which was wrong; must flush and restart at fall-through (`PC + 4`). |
| no | (not taken) | taken | `2` | Missed in BTB, so fetched `PC + 4`, which was wrong; must flush, fetch the real target, and add the branch to the BTB. |
| no | (not taken) | not taken | `0` | Missed in BTB, so fetched `PC + 4`, which turned out to be the right path. |

Note that the 2-cycle penalty is [Slide 42](#slide:L25-42)'s assumption for its pipeline. In the optimised 5-stage MIPS pipeline of [Moving the Branch Decision to ID and Flushing](#l21b-branch-in-id), a wrong fetch costs 1 cycle instead of 2.

{{fig:l25-btb}} combines the BTB hardware structure of [Slide 41](#slide:L25-41) with a fetch decision flow showing the four cases of [Slide 42](#slide:L25-42). Panel (b) is an addition drawn by these notes.

:::diagram l25-btb
The branch target buffer: (a) its cache-like tag and target hardware (Slide 41) and (b) the fetch decision flow leading to the four penalty cases (Slide 42).
:::

:::explain
Panel (a) redraws the BTB hardware from Slide 41: follow `Branch Address (PC)` from the top left into the violet Branch Direction Predictor, the blue Branch Target Buffer, and the `PC + instr. size` adder. Inside the BTB, tag comparators feed the amber `OR` gate (`BTB Hit?`) and steer the blue multiplexor to pick the matching `taken-target`. At the bottom, the green multiplexor chooses `not-taken` (`0`) or `taken-target` (`1`) under control of the direction predictor. Panel (b) traces the fetch flow from the amber `BTB hit?` diamond down to the four outcomes, where green boxes pay 0 penalty cycles and red boxes pay 2 penalty cycles. Find the `No` branch leading to `Actual T` (red box, `2 cycles`), representing a taken branch that missed in the BTB.
:::

:::question Average branch penalty and CPI with a BTB {#l25-q-btb-penalty}
A processor uses a BTB with the penalty table of [Slide 42](#slide:L25-42) (0 cycles when right, 2 cycles when wrong). On a benchmark, 90% of branches hit in the BTB, 90% of those BTB hits are predicted accurately, and 60% of the branches that miss in the BTB are actually taken.

- **(a)** Compute the average penalty cycles per branch.
- **(b)** If 20% of all instructions are branches and the base cycles per instruction (CPI) without branch stalls is $1.0$, compute the effective CPI.
:::

:::solution
**Given.** Penalty for a wrong fetch = $2$ cycles, right fetch = $0$ cycles; BTB hit rate = $90\% = 0.90$; prediction accuracy on BTB hits = $90\% = 0.90$; taken fraction among BTB misses = $60\% = 0.60$; branch frequency = $20\% = 0.20$; base CPI = $1.0$.

**Find.** (a) Average penalty per branch in cycles. (b) Effective CPI.

**Method.** A branch pays the 2-cycle penalty in two cases from Slide 42: BTB hit and predicted wrong, or BTB miss and actually taken. Multiply the combined penalty fraction by 2 cycles, then add $\text{branch frequency} \times \text{average penalty per branch}$ to the base CPI.

**(a) Average penalty per branch.**
1. **Hit and predicted wrong:** $1 - 0.90 = 0.10$ of hits are wrong, so $0.90 \times 0.10 = 0.09$.
2. **Miss and actually taken:** $1 - 0.90 = 0.10$ of branches miss in the BTB, so $0.10 \times 0.60 = 0.06$.
3. **Total fraction paying 2 cycles:** $0.09 + 0.06 = 0.15$.
4. **Average penalty per branch:** $0.15 \times 2 = \mathbf{0.30\text{ cycles}}$.

**(b) Effective CPI.**
1. **Branch stall cycles per instruction:** $0.20 \times 0.30 = 0.06\text{ cycles}$.
2. **Effective CPI:** $1.0 + 0.06 = \mathbf{1.06}$.

**Check.** List all four mutually exclusive cases from Slide 42 and sum their probabilities and weighted penalties:
- Hit and right: $0.90 \times 0.90 = 0.81$ (penalty $0$): $0.81 \times 0 = 0.00$.
- Hit and wrong: $0.90 \times 0.10 = 0.09$ (penalty $2$): $0.09 \times 2 = 0.18$.
- Miss and taken: $0.10 \times 0.60 = 0.06$ (penalty $2$): $0.06 \times 2 = 0.12$.
- Miss and not taken: $0.10 \times 0.40 = 0.04$ (penalty $0$): $0.04 \times 0 = 0.00$.
- Probability sum: $0.81 + 0.09 + 0.06 + 0.04 = 1.00$.
- Weighted penalty sum: $0.00 + 0.18 + 0.12 + 0.00 = 0.30$ cycles per branch, matching part (a).

**Answer.** (a) The average branch penalty is **0.30 cycles per branch**. (b) The effective CPI is **1.06**.
:::

The BTB supplies the target address right in the IF stage so predicted-taken branches pay zero penalty, while the direction predictor decides whether fetch jumps to that target or continues sequentially.

## Quick Revision: Branch Predictors {slides:none} {#l25-rev-branch-predictors}

:::recap Simple predictors {#l25-rev-simple}
- MIPS branch delay slots needed (branch decided in ID): ==1==. [The Delayed Branch](#l25-delayed-branch)
- 1K-entry BHT index bits: ==10 bits ($a_{11}$ to $a_2$, skipping word-aligned $a_1 a_0$)==. [1-bit Predictor](#l25-one-bit-predictor)
- 1-bit predictor accuracy on the 10-iteration loop (9 taken, 1 not taken): ==80% (2 misses: entry and exit)==. [1-bit Predictor](#l25-one-bit-predictor)
- 2-bit predictor accuracy on the same 10-iteration loop: ==90% (1 miss: exit only)==. [2-bit Predictor](#l25-two-bit-predictor)
- $n$-bit saturating counter range: ==$0$ to $2^n - 1$== (predict taken when ==$X \ge 2^{n-1}$==). [n-bit Counters](#l25-n-bit-counters)
:::

:::recap Correlating predictors {#l25-rev-correlating}
- An `(m,n)` predictor uses the last ==$m$== branches to choose one of ==$2^m$== predictors, each an ==$n$== bit predictor. [(m,n) Predictors](#l25-mn-predictors)
- Total bits in an `(m,n)` BHT: ==$2^m \times n \times \text{rows}$==. [Counting the Bits of a BHT](#l25-bht-size)
- Slide 21 sizing answers: `(0,2)` with 4K rows = ==8K bits==; `(2,2)` with 16 rows = ==128 bits==; `(2,2)` with 8K bits = ==1K rows and 10 address bits==. [Counting the Bits of a BHT](#l25-bht-size)
- In the `(1,1)` notation `X/Y`, `X` is used when the previous branch was ==not taken== and `Y` when it was ==taken==. [A (1,1) Predictor](#l25-one-one-predictor)
:::

:::recap Tournament predictors and BTB {#l25-rev-tournament-btb}
- Alpha 21264 total size ($4\text{K}\times 2 + 4\text{K}\times 2 + 1\text{K}\times 10 + 1\text{K}\times 3$): ==29K bits== (29,696 bits). [Alpha 21264](#l25-alpha-21264)
- Selector update rule: moves toward the predictor that was ==right when the other was wrong==, and stays unchanged on ties (`00` or `11`). [Alpha 21264](#l25-alpha-21264)
- Branch target buffer (BTB) stores the ==last seen target address== for each branch so fetch continues in IF. [Branch Target Buffer](#l25-branch-target-buffer)
- Slide 42 BTB penalty cycles (hit-T, hit-NT, miss-T, miss-NT): ==0, 2, 2, 0==. [Branch Target Buffer](#l25-branch-target-buffer)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| delayed branch | delayed branches | #l25-delayed-branch | A branch convention where the instruction directly after the branch always executes, taken or not. |
| branch delay slot | delay slot; branch delay slots | #l25-delayed-branch | The instruction slot right after a delayed branch that always executes and is filled statically by the compiler. |
| static prediction | static branch prediction | #l25-static-prediction | Branch prediction fixed before execution, using no run-time branch history. |
| dynamic prediction | dynamic branch prediction | #l25-one-bit-predictor | Branch prediction that records branch outcomes at run time and updates its guesses as the program runs. |
| branch history table | BHT; branch prediction buffer | #l25-one-bit-predictor | A small hardware table indexed by low branch-address bits that stores prediction bits for branches. |
| prediction bit | history bit; prediction bits | #l25-one-bit-predictor | A bit in a 1-bit BHT entry recording whether the branch was last taken (1) or not taken (0). |
| 2-bit predictor | 2-bit predictors | #l25-two-bit-predictor | A dynamic predictor using two bits per entry so the guess must be wrong twice in a row before flipping direction. |
| n-bit counter | n-bit saturating counter; saturating counter | #l25-n-bit-counters | A counter holding $0 \le X \le 2^n - 1$ that increments on taken, decrements on not taken, and predicts taken when $X \ge 2^{n-1}$. |
| correlating predictor | two-level predictor; correlating predictors | #l25-why-correlate | A predictor that uses the recent outcomes of other branches (global history) alongside the current branch to predict it. |
| global history register | GHR | #l25-mn-predictors | An $m$-bit shift register holding the outcomes of the most recent $m$ branches; new outcomes shift in and old ones shift out. |
| (m,n) predictor | (m,n) predictors | #l25-mn-predictors | A correlating predictor that uses the last $m$ branch outcomes to pick among $2^m$ separate $n$-bit predictors. |
| tournament predictor | tournament predictors | #l25-tournament-predictors | A predictor combining one global predictor and one local predictor with a selector that chooses which one to use. |
| local history table | LHT | #l25-alpha-21264 | A table indexed by branch address that stores each branch's recent outcomes to index a local counter table. |
| local prediction table | LPT | #l25-tournament-example | The table of saturating counters indexed by the local history table to produce the local prediction. |
| global prediction table | GPT | #l25-tournament-example | The table of saturating counters indexed by the global history register to produce the global prediction. |
| choice prediction table | CPT; selector | #l25-tournament-example | The table of 2-bit counters that picks between the local and global predictors in a tournament predictor. |
| profile-based prediction | profile-based | #l25-prediction-accuracy | A static prediction scheme that assigns branch guesses using a branch profile collected from an earlier run. |
| branch target buffer | BTB | #l25-branch-target-buffer | A cache-like buffer storing the last seen target address of a branch so instruction fetch can jump in IF. |
| From before the branch | | | hide |
| From the branch target | | | hide |
| From the fall-through path | | | hide |
| Predict always taken | | | hide |
| Predict always not taken | | | hide |
| Compile-time analysis | | | hide |
| Branch 1 | | | hide |
| Branch 2 | | | hide |
| Branch 3 | | | hide |
| Case 1 | | | hide |
| Case 2 | | | hide |
| Case 3 | | | hide |
| Slide inconsistency 1 | | | hide |
| Slide inconsistencies 2 and 3 | | | hide |
:::
