# Instruction Level Parallelism I: Dependences and Loop Unrolling {slides:L37-1} {#l37a-instruction-level-parallelism-i}

The five stage pipeline of the earlier chapters overlaps up to five instructions, one in each stage. It still loses cycles. An instruction stalls when it needs a result that is not ready ([load-use stalls](#l21a-hazard-detection-unit)), and cycles are lost after a branch ([the branch decided in ID](#l21b-branch-in-id)). This chapter asks two questions. How much more overlap can a program offer? And who finds it, the hardware or the compiler?

{slides:L37-2}

Slide 2 lists what Lectures 37 to 41 cover. The first topic is instruction level parallelism itself: what it is and what limits it. The second is a compiler technique that finds more of it, **loop unrolling**. The third is dynamic scheduling with Tomasulo's algorithm, in which the hardware reorders instructions while the program runs. This chapter covers the first two. The third is the subject of [Dynamic Scheduling with Tomasulo's Algorithm](#l37b-instruction-level-parallelism-i).

## Instruction Level Parallelism {slides:L37-3} {#l37a-ilp}

Before looking for more overlap, we need to see where a pipeline's lost cycles go. Then the rest of the section says what kind of overlap removes them, and where in a program it can be found.

### Pipeline CPI as a Sum {#l37a-pipeline-cpi}

A perfect pipeline finishes one instruction in every clock cycle. A real one does not, because each stall is a cycle in which no instruction finishes. The measure of this is **clock cycles per instruction** (CPI): the number of clock cycles a program takes, divided by the number of instructions it runs.

Take a program of 100 instructions on the five stage pipeline, and ignore the 4 cycles it takes to fill the pipeline at the start. With no stall, it would take 100 cycles. Suppose that instructions wait 30 cycles in total for results of earlier instructions, and that 15 cycles are lost after branches. No two instructions ever need the same hardware in the same cycle. Then the program takes $100 + 0 + 30 + 15 = 145$ cycles, so its CPI is $145 / 100 = 1.45$.

Slide 3 writes the same sum per instruction. Divide each count by the 100 instructions: the stalls for data are $30 / 100 = 0.3$ cycles per instruction, and the stalls after branches are $15 / 100 = 0.15$. The slide writes: **Pipeline CPI = Ideal pipeline CPI + Structural Stalls + Data Hazard Stalls + Control Stalls**. Each stall term counts stall cycles per instruction. Here it reads $1 + 0 + 0.3 + 0.15 = 1.45$.

| Term | What slide 3 says | In plain words | In the case |
| :- | :- | :- | :- |
| Ideal pipeline CPI | the maximum performance the implementation can reach | the CPI with no stall at all; for the five stage pipeline it is 1 | 1 |
| Structural stalls | the hardware cannot support this combination of instructions | two instructions need the same unit in the same cycle, so one waits | 0 |
| Data hazard stalls | an instruction depends on the result of an earlier instruction still in the pipeline | an instruction waits for a value, as in a [load-use stall](#l21a-hazard-detection-unit) | 0.3 |
| Control stalls | the delay between fetching instructions and deciding where a branch or jump goes | cycles lost because the [branch decision](#l21b-branch-in-id) comes after the next fetch | 0.15 |

The slide calls the ideal CPI the "maximum performance", because a lower CPI means a faster program. No stall term can be below 0, so the CPI can never go below the ideal. {{fig:l37a-pipeline-cpi}} draws the case as one bar.

:::diagram l37a-pipeline-cpi
Pipeline CPI as a sum: the ideal CPI of 1 plus the stall cycles per instruction of the small case (structural 0, data 0.3, control 0.15).
:::

:::explain
The bar is one instruction's average cost in clock cycles, read along the axis from 0. The green part is the ideal CPI of 1. The grey part is the data hazard stalls, and the hatched grey part is the control stalls. The structural stalls are 0, so they have no width and are only named in the note above the bar. Find where the hatched part ends: at 1.45, the CPI of the case.
:::

The rest of this lecture works on the stall terms of this sum, above all the data hazard stalls.

### Two Ways to Find Parallelism {slides:L37-4} {#l37a-two-approaches}

Some instructions do not need each other's results at all. Take `DADDU R1,R2,R3` and `DSUBU R4,R5,R6`, which add and subtract registers and share no register. They can be in the pipeline at the same time in any order, and neither ever waits for the other. Overlapping the execution of such instructions is called **instruction level parallelism** (ILP). The slide writes: **overlap the execution of instructions to improve performance**. The more of it a pipeline finds, the closer its CPI comes to the ideal.

Slide 4 gives two ways to find it. They differ in who looks for the independent instructions, and when.

| Approach | Who finds the parallelism | When | Slide 4's examples |
| :- | :- | :- | :- |
| 1 | the hardware | dynamically: while the program runs | Intel's Pentium 4; the Opteron of Advanced Micro Devices (AMD); the Power of International Business Machines (IBM) |
| 2 | the software, that is, the compiler | statically: at compile time, before the program runs | Itanium 2 |

The two see different things. The hardware sees the real values and the real branch outcomes, but only a few instructions ahead. The compiler sees the whole program, but not the values it will run on. This chapter follows the compiler, approach 2. Tomasulo's algorithm, in [the next chapter](#l37b-instruction-level-parallelism-i), is approach 1.

### Basic Blocks and Loop-Level Parallelism {slides:L37-5} {#l37a-basic-blocks}

To overlap instructions, someone must reorder them, and a branch gets in the way. Until the branch is decided, nobody knows which instruction comes after it. So the safe place to look for independent instructions is a stretch of code with no branch in it.

Such a stretch is a **basic block**: a run of instructions that is always entered at its first instruction and always left after its last one. The slide writes: **a straight-line code sequence with no branches in except to the entry and no branches out except at the exit**. To cut a program into basic blocks, start a new block at the first instruction, at every branch target (a label), and right after every branch or jump. {{fig:l37a-basic-blocks}} cuts a short program of eight instructions this way. The instruction `J L2` there is a jump: it always goes to `L2`.

:::diagram l37a-basic-blocks
A short program cut into four basic blocks: a block starts at a label or right after a branch or jump, and ends at a branch, a jump or just before a label (notes' drawing).
:::

:::explain
Each blue box is one basic block, with its instructions inside. Start at the top: block B1 ends with `BEQZ R1,L1`, because a branch ends a block. The two arrows that leave B1 are the two ways the branch can go. The arrow from B2 is the jump, and B3 simply falls through into B4. Find the block that holds only one instruction: B4, which starts at the label `L2`. Count the instructions per block: 2, 3, 2 and 1.
:::

Basic blocks are short. Slide 5 says the **average dynamic branch frequency** is 15% to 25%. "Dynamic" means counted over the instructions as they run, not as they are written. At 25%, one instruction in every $1 / 0.25 = 4$ is a branch. At 15%, one in every $1 / 0.15 = 6.67$, about 7, is a branch. So, as the slide says, 4 to 7 instructions run between a pair of branches. The instructions in one block are also likely to depend on each other. So there is little parallelism inside one basic block.

To get much more, we must overlap instructions from different basic blocks. The simplest place to do that is a loop: overlap one iteration with the next. This is **loop-level parallelism**. The slide's loop is

```c
for (i=1; i<=1000; i=i+1)
    x[i] = x[i] + y[i];
```

Iteration 5 reads `x[5]` and `y[5]` and writes `x[5]`. No other iteration reads or writes these two elements. So any two of the 1000 iterations can overlap. Inside one iteration, though, the add needs both loads and the store needs the add: that part stays in order.

{slides:L37-6}

Slide 6 names two ways to overlap iterations. Both amount to "unrolling the loop", that is, working on several iterations as if they were written out one after another.

- **Dynamic, by branch prediction.** The hardware guesses that the loop branch is taken, as a [2-bit predictor](#l25-two-bit-predictor) does. So it fetches the next iteration before the branch is decided.
- **Static, by the compiler.** The compiler writes several iterations out as one longer loop body. The last section of this chapter does this.

Either way, the instructions of different iterations must not get in each other's way. So the slide says that finding out which instructions depend on each other is the critical step. It sorts every pair of instructions into one of two kinds.

| Two instructions are | What a pipeline can do with them | Example |
| :- | :- | :- |
| **parallel** | run them at the same time, in a pipeline with any number of stages, with no stall, as long as no structural hazard gets in the way | `DADDU R1,R2,R3` and `DSUBU R4,R5,R6`: no shared register |
| **dependent** | run them in order only; they may often still overlap in part | `DADDU R1,R2,R3`, then `DSUBU R4,R1,R6`: the second needs `R1`, but with forwarding it is fetched and decoded while the first one executes |

So a basic block holds about 4 to 7 instructions and little parallelism. The parallelism of a loop is usable only once we know which instructions depend on which.

## Data Dependences and Hazards {slides:L37-7} {#l37a-data-dependences}

To move or overlap two instructions safely, you must know whether one of them needs the other. This section names the three ways two instructions can be tied together, and the hazard each one can cause. In each case I is the earlier instruction and J the later one, as on the slides.

### True Dependence and RAW {#l37a-true-dependence}

Suppose `sub` uses the value that `add` writes into a register. Then `sub` cannot compute anything before `add` has computed that value. This is the strongest tie between two instructions, because a value flows from one to the other. Slides 7 to 10 write registers as `r1`, `r2`, and so on, for the registers numbered 1, 2, ... of the earlier chapters.

J is **data dependent** on I, also called a **true dependence**, in one of two cases. The first: J reads a register that I writes.

```text
I: add r1,r2,r3
J: sub r4,r1,r3
```

With `r2` = 4 and `r3` = 1, I writes $4 + 1 = 5$ into `r1`, and J computes $5 - 1 = 4$. If J read `r1` before I wrote it, J would use whatever `r1` held before, and get a wrong result.

The second case is a chain: J depends on an instruction K, and K depends on I.

```text
I: add r2,r3,r4
K: add r1,r2,r3
J: sub r4,r1,r3
```

J reads `r1` from K, and K reads `r2` from I. J never names `r2`, but a change in I's result changes K's result and so J's result. So J depends on I through K.

Slide 7 draws the consequence: data dependent instructions **cannot execute simultaneously or be completely overlapped**. The reason is that J's calculation takes I's result as an input. They can still overlap in part: J can be fetched and decoded while I computes.

When a true dependence causes a hazard in the pipeline, it is a **Read After Write** (RAW) hazard: J must read the register after I writes it. Every data hazard of the earlier chapters is a RAW hazard. The pipeline removes most of them by [forwarding](#l21a-forwarding-unit), and stalls when forwarding is not enough.

{slides:L37-8}

Slide 8 separates two things. **Dependences are a property of programs**: they come from which registers the instructions name. Whether a dependence becomes a hazard, and how long it stalls, is a property of the pipeline. Take I: `add r1,r2,r3` followed at once by J: `sub r4,r1,r3`.

| Pipeline | What the same dependence costs |
| :- | :- |
| five stages with forwarding | 0 stall cycles: the sum is forwarded from the EX/MEM pipeline register, between execute (EX) and memory access (MEM) |
| five stages without forwarding | 2 stall cycles: J must be 3 places after I, [as the earlier chapter showed](#l21a-pipelined-hazards) |
| five stages with forwarding, but I is a load `lw r1,0(r2)` | 1 stall cycle: the [load-use stall](#l21a-hazard-detection-unit) |

The slide gives three reasons why dependences matter.

1. **A dependence shows that a hazard is possible.** Two instructions with no dependence cannot interfere with each other, so they never cause a data hazard.
2. **A dependence fixes the order in which results must be calculated.** J's result is made from I's, so I's result must come first.
3. **Dependences set an upper bound on the parallelism.** A chain of 3 dependent instructions produces its 3 results one after another, however many units the hardware has.

Slide 8 says that the hardware (HW) and the software (SW) must keep program order. Its words are "HW/SW must preserve program order". Its last line says how far: **exploit parallelism by preserving program order only where it affects the outcome of the program**. Everywhere else, the instructions may be reordered.

### Anti-dependence and WAR {slides:L37-9} {#l37a-anti-dependence}

Sometimes two instructions share a register only because the compiler used the same register twice. No value passes between them, yet their order still matters. Slides 9 and 10 call the register or memory location they share a **name**. A **name dependence** is when two instructions use the same name, but no data flows between them through it.

The first kind is an **anti-dependence**: J writes a name that I reads before it.

```text
I: sub r4,r1,r3
J: add r1,r2,r3
K: mul r6,r1,r7
```

`sub` must read the old `r1`; `add` then writes a new `r1`, and `mul` reads that new one. Here is what goes wrong if the order of I and J flips. Take `r1` = 5, `r2` = 1 and `r3` = 2. In program order, `sub` computes $5 - 2 = 3$. If `add` wrote first, `r1` would hold $1 + 2 = 3$, and `sub` would compute $3 - 2 = 1$.

No data flows from I to J: `add` does not read `r1` at all. They are tied only because both use the name `r1`. The slide writes: **This results from reuse of the name "r1"**. "Anti-dependence" is the compiler writers' word for it.

When an anti-dependence causes a hazard in the pipeline, it is a **Write After Read** (WAR) hazard: J must write after I reads. An addition from outside the slides: the five stage pipeline of the earlier chapters cannot have a WAR hazard. Every instruction reads its registers in instruction decode (ID), stage 2, and writes them in write back (WB), stage 5, in program order. So I always reads before J writes. A WAR hazard needs instructions that run out of order, as when the compiler reorders them or in Tomasulo's algorithm.

### Output Dependence and WAW {slides:L37-10} {#l37a-output-dependence}

The second kind of name dependence is an **output dependence**: J writes a name that I also writes.

```text
I: sub r1,r4,r3
J: add r1,r2,r3
K: mul r6,r1,r7
```

The final `r1` must be the one `add` writes, because `mul` reads it. Take `r4` = 9, `r3` = 2 and `r2` = 1. `sub` writes $9 - 2 = 7$ and `add` writes $1 + 2 = 3$. In program order `r1` ends as 3, and `mul` uses 3. If `add` finished first and `sub` after it, `r1` would end as 7, and `mul` would use 7. This too comes from the reuse of the name `r1`.

When an output dependence causes a hazard, it is a **Write After Write** (WAW) hazard: J must write after I writes.

**Slide 10 erratum.** Slide 10 writes: "If anti-dependence caused a hazard in the pipeline, called a Write After Write (WAW) hazard". It should say output dependence. Slide 9 already ties anti-dependence to WAR, and a WAW hazard is about two writes, which is what slide 10 itself defines as an output dependence.

A name dependence goes away if one of the two instructions uses another name. Slide 10 says that instructions in a name dependence **can execute simultaneously** once the name is changed so that they no longer conflict. Doing this for registers is **register renaming**, and either the compiler or the hardware can do it. In slide 10's code, give `add` the register `r9` and let `mul` read `r9`:

```text
I: sub r1,r4,r3
J: add r9,r2,r3
K: mul r6,r9,r7
```

Now I and J share no register, so they may run in either order or at once. One condition: every later instruction that reads `add`'s result must be changed to read `r9` too, as `mul` was here. The same change removes the anti-dependence of slide 9. Tomasulo's algorithm renames registers in hardware ([next chapter](#l37b-instruction-level-parallelism-i)).

Here are the three dependences side by side.

| Dependence | I, the earlier instruction | J, the later instruction | Does data flow from I to J? | Hazard it can cause | Removed by renaming? |
| :- | :- | :- | :- | :- | :- |
| true | writes the name | reads it | yes | RAW | no |
| anti | reads the name | writes it | no | WAR | yes |
| output | writes the name | writes it | no | WAW | yes |

{{fig:l37a-dependence-graph}} draws the code fragments of slides 7, 9 and 10 as dependence graphs.

:::diagram l37a-dependence-graph
The fragments of slides 7, 9 and 10 as dependence graphs: solid blue arrows are true dependences (RAW), dashed amber arrows anti-dependences (WAR), dashed violet arrows output dependences (WAW).
:::

:::explain
Each panel is one fragment, with one box per instruction from top to bottom in program order. An arrow goes from the earlier instruction to the later one, and its label names the register and the hazard. Start with panel (a), slide 7's chain: two solid blue arrows lead from I to K to J. Then find the dashed amber arrow in panel (a) as well: J writes `r4`, which I reads, so the chain also holds an anti-dependence the slide does not mention. In panel (c), notice that no arrow joins I to K: K reads the `r1` that J wrote, not the one I wrote.
:::

Only a true dependence carries a value. The other two are reuses of a name, and renaming removes them.

{slides:L37-10}

:::question Classifying every dependence in a fragment {#l37a-q-classify}
A compiler produced this fragment. `MUL.D`, `ADD.D` and `SUB.D` multiply, add and subtract doubles; `L.D` loads a double from memory and `S.D` stores one.

```text
1  L.D   F0,0(R1)
2  MUL.D F2,F0,F4
3  ADD.D F0,F6,F8
4  S.D   F2,0(R1)
5  SUB.D F2,F10,F12
```

- **(a)** List every dependence: the two instructions, the name they share, the kind of dependence, and the hazard it could cause.
- **(b)** Rename registers to remove every dependence that renaming can remove, and say which dependences are left.
:::

:::solution
**Given.** Each instruction with the names it reads and writes. A load reads a memory location and a store writes one.

| Instruction | Reads | Writes |
| :- | :- | :- |
| 1 `L.D F0,0(R1)` | `R1`, memory at `0(R1)` | `F0` |
| 2 `MUL.D F2,F0,F4` | `F0`, `F4` | `F2` |
| 3 `ADD.D F0,F6,F8` | `F6`, `F8` | `F0` |
| 4 `S.D F2,0(R1)` | `F2`, `R1` | memory at `0(R1)` |
| 5 `SUB.D F2,F10,F12` | `F10`, `F12` | `F2` |

**Find.** (a) Every dependence with its kind and hazard. (b) A renaming, and what is left after it.

**Method.** Take each pair of an earlier and a later instruction that share a name. Earlier writes and later reads: true (RAW). Earlier reads and later writes: anti (WAR). Both write: output (WAW). Two reads of one name are no dependence, because reading changes nothing.

**(a) Every dependence.** Go through the names one at a time.

1. **`F0`, written by 1 and 3, read by 2.** 1 writes and 2 reads: **true, RAW**. 2 reads and 3 writes: **anti, WAR**. 1 and 3 both write: **output, WAW**.
2. **`F2`, written by 2 and 5, read by 4.** 2 writes and 4 reads: **true, RAW**. 4 reads and 5 writes: **anti, WAR**. 2 and 5 both write: **output, WAW**.
3. **Memory at `0(R1)`, read by 1 and written by 4.** `R1` does not change between them, so both use the same address. 1 reads and 4 writes: **anti, WAR**, through memory.
4. **`R1`, read by 1 and 4.** Nobody writes it: no dependence. `F4`, `F6`, `F8`, `F10` and `F12` are each read once and never written: no dependence.

So there are 7 dependences: 2 true, 3 anti and 2 output.

**(b) Renaming.** Give instruction 3 a free register for its result, `F14`, and instruction 5 the free register `F16`. Any later instruction that reads those results must read `F14` and `F16` too; this fragment has none.

1. **Instruction 3 becomes `ADD.D F14,F6,F8`.** It no longer writes `F0`, so the anti-dependence 2 to 3 and the output dependence 1 to 3 are gone.
2. **Instruction 5 becomes `SUB.D F16,F10,F12`.** It no longer writes `F2`, so the anti-dependence 4 to 5 and the output dependence 2 to 5 are gone.
3. **Left over.** The true dependences 1 to 2 and 2 to 4 stay, because a value flows along them. The anti-dependence 1 to 4 through memory also stays: register renaming changes register names, not memory addresses. So the store must not move above the load.

**Check.** Each true dependence must pair a read with the latest earlier write of the same name. Instruction 2 reads `F0`: the latest earlier write is instruction 1, not 3, which comes later. Instruction 4 reads `F2`: the latest earlier write is instruction 2, not 5. Every other register read in the fragment has no earlier writer. This fails if a true dependence was drawn from the wrong writer, for example from 3 to 2.

**Answer.**

- (a) The seven dependences:

| Pair | Name | Kind | Hazard |
| :- | :- | :- | :- |
| 1 to 2 | `F0` | true | RAW |
| 2 to 3 | `F0` | anti | WAR |
| 1 to 3 | `F0` | output | WAW |
| 2 to 4 | `F2` | true | RAW |
| 4 to 5 | `F2` | anti | WAR |
| 2 to 5 | `F2` | output | WAW |
| 1 to 4 | memory `0(R1)` | anti | WAR |

- (b) After renaming to `ADD.D F14,F6,F8` and `SUB.D F16,F10,F12`, **3** dependences are left. They are the two true ones and the anti-dependence through memory.
:::

## Keeping the Program Correct {slides:L37-11} {#l37a-correctness}

The compiler and the hardware both want to move instructions, and the riskiest moves are the ones past a branch. Slide 11 names the two things any change of order must keep, because a program is correct only if both stay as they were: **exception behaviour** and **data flow**. Each one forbids a different kind of move.

### Exception Behaviour {slides:L37-12} {#l37a-exception-behaviour}

An **exception** is an event that stops the normal run of a program, for example a load from an address the program is not allowed to read. The operating system then usually stops the program. A program that ran fine must not start to fail because its instructions were reordered.

So the first rule is about **exception behaviour**: any change in the order of instructions must not change how exceptions are raised. In particular, it must cause **no new exceptions**. Slide 12's example uses three new instructions. `DADDU R2,R3,R4` puts `R3` + `R4` into `R2`. `BEQZ R2,L1` jumps to the label `L1` when `R2` is 0. `LW R1,0(R2)` loads the word at address `R2` + 0 into `R1`.

```text
    DADDU R2,R3,R4
    BEQZ  R2,L1
    LW    R1,0(R2)
L1:
```

The branch guards the load: the load runs only when `R2` is not 0, so the program never reads address 0. The slide asks what goes wrong if `LW` moves above `BEQZ`. Try two sets of values.

- **`R3` = 5 and `R4` = $-5$.** `R2` = $5 + (-5) = 0$, so the branch is taken and `LW` never runs. Moved above the branch, `LW` runs anyway and reads address $0 + 0 = 0$. That may raise a memory protection exception that the original program never raised.
- **`R3` = 8 and `R4` = 4.** `R2` = $8 + 4 = 12$, so the branch falls through and `LW` reads address 12 in both orders. Nothing changes.

So the move does harm only on the path that skipped the load, and there it adds an exception. That is enough to forbid it. The moved load also changes `R1` on the taken path, which matters if code after `L1` reads `R1`.

{slides:L37-12}

:::question A load moved above the loop branch {#l37a-q-hoist-load}
This loop adds `F2` to each double of an array. `R1` starts at the address of the last element, and the lowest element is at address 8.

```text
Loop: L.D    F0,0(R1)
      DADDUI R1,R1,-8
      ADD.D  F4,F0,F2
      S.D    F4,8(R1)
      BNEZ   R1,Loop
```

To save time, a compiler starts the next iteration's `L.D F0,0(R1)` before `BNEZ`, right after `S.D`. When can this raise an exception that the original loop never raises? Use an array of two elements.
:::

:::solution
**Answer.** It can on the last iteration only. There `R1` has become 0 and the branch falls through, but the moved load still reads address 0, which is not part of the array. That may raise a memory protection exception the original loop never raises.

**Why.**

1. In the moved version the load uses the `R1` that `DADDUI` has just made, so it reads the element the next iteration would read. Whether there is a next iteration is decided only afterwards, by `BNEZ`.
2. Take an array of two elements at addresses 16 and 8, so `R1` starts at 16.
3. First iteration: `DADDUI` makes `R1` = $16 - 8 = 8$. The moved load reads address $0 + 8 = 8$, a real element, and `BNEZ` loops back because 8 is not 0. The next iteration needs exactly that value.
4. Second iteration: `DADDUI` makes `R1` = $8 - 8 = 0$. The moved load reads address $0 + 0 = 0$, and then `BNEZ` falls through. No iteration ever needed this value.
5. The original loop never touches address 0, because its only load is at the top of an iteration that runs. So the moved load can add an exception, which breaks the rule of [exception behaviour](#l37a-exception-behaviour), even though the value it loads is never used.

**Common wrong answer.** "The extra load is harmless, because its value is thrown away." Throwing the value away keeps the data correct, but the load itself may still raise the exception, and an exception is visible.
:::

### Data Flow {slides:L37-13} {#l37a-data-flow}

The second property is about which instruction gives each value to which. **Data flow** is the actual flow of values from the instructions that produce results to the instructions that use them. Branches make it change from run to run: they decide which instruction supplies a value.

Slide 13's example uses `DSUBU`, a subtract, and `OR R7,R1,R8`, which writes the bitwise OR of `R1` and `R8` into `R7`. The slide writes `L:…` for the label line before `OR`.

```text
    DADDU R1,R2,R3
    BEQZ  R4,L
    DSUBU R1,R5,R6
L:  OR    R7,R1,R8
```

The slide asks: does `OR` depend on `DADDU` or on `DSUBU`? It depends on the branch. Take `R2` = 3, `R3` = 4, `R5` = 10 and `R6` = 6.

- **`R4` = 0: the branch is taken.** `DSUBU` is skipped, so `OR` reads the `R1` = $3 + 4 = 7$ that `DADDU` wrote.
- **`R4` is not 0: the branch falls through.** `DSUBU` overwrites `R1` with $10 - 6 = 4$, and `OR` reads 4.

So `OR` gets its `R1` from `DADDU` on one path and from `DSUBU` on the other. Now move `DSUBU` above `BEQZ`. On the taken path, `OR` would read 4 where the original program gives it 7. No exception is involved; the value is simply wrong. The rule is that every instruction must get each value from the same producer as in the original program, on every path. The slide writes: **Must preserve data flow on execution**.

### Control Dependence {slides:L37-14} {#l37a-control-dependence}

Some instructions run only when a branch goes one way. Such an instruction has a **control dependence** on the branch: the branch decides whether it runs. In slide 14's code, `DSUBU` and the second `DADDU` are control dependent on `BEQZ`. The first `DADDU` and the `OR` at `skip` are not, because they run on both paths.

```text
      DADDU R1,R2,R3
      BEQZ  R12,skip
      DSUBU R4,R5,R6
      DADDU R5,R4,R9
skip: OR    R7,R8,R9
```

The slide asks: can we move `DSUBU` before `BEQZ`? The move makes `DSUBU` run on the taken path too, where the original program skips it. That breaks its control dependence, which is why the slide calls this a control dependence violation. The question is whether anything visible changes. Check the two properties.

1. **Data flow.** `DSUBU` writes `R4`. On the fall-through path, `DSUBU` still runs before `DADDU R5,R4,R9`, so `DADDU` reads the same `R4`. On the taken path, the next instruction is `OR R7,R8,R9`, which reads `R8` and `R9` but not `R4`. Suppose also that nothing after `skip` reads `R4` before writing it. A register whose value will be overwritten before anyone reads it is **dead**. Then the extra value in `R4` is never used.
2. **Exception behaviour.** An addition from MIPS (Microprocessor without Interlocked Pipeline Stages, the instruction set of this course): the unsigned forms `DSUBU` and `DADDU` never raise an overflow exception. So the moved `DSUBU` cannot add an exception.

So the answer is yes, on one condition: `R4` is dead after `skip`. The slide shows nothing after `skip`, so the condition cannot be checked on the slide itself. {{fig:l37a-control-dependence}} shows the two paths and the move.

:::diagram l37a-control-dependence
Slide 14's code with its two paths: the branch skips the two dashed instructions when taken; the amber arrow moves the subtract above the branch, and the green mark shows the only read of the register it writes.
:::

:::explain
The instructions run from top to bottom. The arrow on the right is the taken path of `BEQZ`, which jumps over the two dashed boxes to `skip`; the fall-through path goes straight down. Follow the amber arrow: it lifts `DSUBU R4,R5,R6` above the branch. Then look for the green mark: the only read of `R4` is in `DADDU R5,R4,R9`, on the fall-through path. Find the box at `skip` and check that it names no `R4`.
:::

{slides:L37-15}

Slide 15 draws the general lesson: **control dependence need not be preserved**. The slide writes: "The processor may execute instructions early even ones that might not be needed, if doing so does not change the correct outcome of the program." Note the "may": this is allowed, not required. What must match the original program is its observable behaviour, which the slide lists as the final visible state, the outputs and the exceptions. In slide 14's move, `R4` changes on the taken path, but a dead `R4` is not part of the visible outcome.

:::pitfall Two mistakes about moving past a branch
- **"A branch fixes the order of every instruction after it."** It is tempting because a branch decides what runs. Slide 15 says control dependence need not be preserved. The `DSUBU` of slide 14 may move above `BEQZ` when `R4` is dead after `skip`.
- **"A move is safe when the moved result is overwritten or unused on the other path."** That checks data flow only. Slide 12's `LW` changes no value the program reads after `L1` if `R1` is dead there, yet moving it can still raise a new exception at address 0.
:::

{slides:L37-14}

:::question When the register is not dead {#l37a-q-move-violates}
Change the last line of slide 14's code to `skip: OR R7,R4,R9`, so that `OR` now reads `R4`. Before the code runs, `R4` = 1, `R5` = 10, `R6` = 4, `R9` = 2 and `R12` = 0. Find `R7` at the end, first in the original order and then with `DSUBU R4,R5,R6` moved above `BEQZ`. Is the move legal here?
:::

:::solution
**Given.** The code below, in the original order, and the starting values `R4` = 1, `R5` = 10, `R6` = 4, `R9` = 2, `R12` = 0.

```text
      DADDU R1,R2,R3
      BEQZ  R12,skip
      DSUBU R4,R5,R6
      DADDU R5,R4,R9
skip: OR    R7,R4,R9
```

**Find.** `R7` in both orders, and whether the move is legal.

**Method.** Run each version with the given values; `BEQZ` jumps when its register is 0. A bitwise OR works on the binary digits: a digit of the result is 1 when either input has a 1 there.

1. **The branch.** `R12` = 0, so `BEQZ` is taken in both versions.
2. **Original order, `R4`.** `DSUBU` is skipped, so `R4` keeps its starting value **1**.
3. **Original order, `R7`.** $1 = 01_2$ and $2 = 10_2$, so $01_2 \text{ OR } 10_2 = 11_2 = \mathbf{3}$.
4. **Moved, `R4`.** `DSUBU` now runs before the branch: `R4` = $10 - 4 = \mathbf{6}$.
5. **Moved, `R7`.** $6 = 110_2$ and $2 = 010_2$, so $110_2 \text{ OR } 010_2 = 110_2 = \mathbf{6}$.

So `R7` is 3 in the original order and 6 after the move.

**Check.** By data flow, without the bit work. On the taken path in the original order, `OR` gets `R4` from whatever set it before the code, with the value 1. After the move it gets `R4` from `DSUBU`, with the value 6. Two different producers give two different values, so `R7` must differ, as the steps found. This fails if a step used the wrong `R4`.

**Answer.** `R7` is **3** in the original order and **6** after the move. The move is **not legal** here, because `R4` is no longer dead after `skip`: the move breaks the data flow on the taken path.
:::

A change of order is legal when, on every path, each instruction gets its values from the same producers as before and no new exception can appear. Whether a branch guarded an instruction matters only through these two.

## Scheduling a Floating Point Loop {slides:L37-16} {#l37a-loop-scheduling}

Now the compiler's side. A simple loop over an array of doubles wastes almost half of its cycles in stalls. This section counts them, then removes some by reordering the instructions, which is called **scheduling** the code.

### The Loop and Its Latencies {#l37a-loop-latencies}

The loop of slide 16 adds a scalar, one single number `s`, to every element of an array of 1000 doubles. The slide calls the array a vector. Each iteration touches only its own `x[i]`, so the iterations are independent.

```c
for (i=1000; i>0; i=i-1)
    x[i] = x[i] + s;
```

Floating point (FP) operations take several cycles to compute. So a user of an FP result must wait longer than the one cycle of a load-use stall. Slide 16 gives the waits to assume in all the examples. In its rows, an FP ALU op is an FP arithmetic instruction such as an add, and ALU stands for arithmetic logic unit (ALU). A store double or load double moves one double between a register and memory. An integer op is an integer arithmetic instruction.

| Instruction producing the result | Instruction using the result | Required stall cycles |
| :- | :- | :-: |
| FP ALU op | another FP ALU op | 3 |
| FP ALU op | store double | 2 |
| load double | FP ALU op | 1 |
| load double | store double | 0 |
| integer op | integer op | 0 |

A word about the name. Slide 16's column says "stalls between in cycles", and slides 18 and 19 call the same number "Latency in clock cycles". These notes call it **required stall cycles**: the number of empty cycles that must sit between a producer and an instruction that uses its result. The [next chapter](#l37b-instruction-level-parallelism-i) uses "latency" for something else, the number of cycles an operation takes to execute, so keep the two apart.

Here is how to read one row. Each instruction is listed in the cycle in which it starts, at most one per cycle. "FP ALU op to store double: 2" means: if an add starts in cycle 3, a store of its result can start in cycle $3 + 2 + 1 = 6$ at the earliest. Cycles 4 and 5 are stalls, unless independent instructions fill them.

Slide 16 also says to **ignore the delayed branch**. A delayed branch always runs the instruction right after the branch (see [the branch predictors chapter](#l25-branch-predictors)). These examples have no such slot: after the branch comes the next iteration or the code after the loop.

{slides:L37-17}

Slide 17 translates the loop into MIPS64, the 64-bit version of MIPS (Microprocessor without Interlocked Pipeline Stages). Integer registers `R0` to `R31` hold 64 bits, and the FP registers `F0`, `F2`, ... hold doubles. The slide assumes that `x[1]` is at address 8, the lowest address of the array, so `x[1000]` is at $8 \times 1000 = 8000$.

```text
Loop: L.D    F0,0(R1)    ;F0=vector element
      ADD.D  F4,F0,F2    ;add scalar from F2
      S.D    0(R1),F4    ;store result
      DADDUI R1,R1,-8    ;decrement pointer 8B (DW)
      BNEZ   R1,Loop     ;branch R1!=zero
```

Before the loop starts, `R1` holds 8000, the address of `x[1000]`, and `F2` holds `s`. The label `Loop:` marks the top.

| Line | What it does | Why it is there |
| :- | :- | :- |
| `L.D F0,0(R1)` | loads the double at address `R1` + 0 into `F0`; the `.D` means double | reads `x[i]` |
| `ADD.D F4,F0,F2` | puts `F0` + `F2` into `F4` | computes `x[i] + s` |
| `S.D 0(R1),F4` | stores `F4` at address `R1` + 0 | writes the new `x[i]` back |
| `DADDUI R1,R1,-8` | adds the immediate $-8$ to `R1` | a double is 8 bytes, so `R1` now points at `x[i-1]`; the comment's "8B (DW)" means 8 bytes, one doubleword |
| `BNEZ R1,Loop` | jumps back to `Loop` when `R1` is not 0 | after `x[1]` at address 8, `R1` becomes $8 - 8 = 0$, and the loop ends |

So the loop body runs $8000 / 8 = 1000$ times, once per element. Slide 17 writes the store as `S.D 0(R1),F4` and slide 18 as `S.D F4, 0(R1)`: the same store, with the value and the address in a different order. These notes use slide 18's order from here on. Later slides also write an immediate with a `#`, as in `#-32`; `-8` and `#-8` mean the same.

### The Loop with Its Stalls {slides:L37-18} {#l37a-loop-stalls}

Run the loop on the pipeline in the order it is written, and count the cycles of one iteration. Slide 18 does this.

**Given.** The loop of slide 17 and the required stall cycles of slide 16; slide 18 repeats only the three FP rows of that table. Slide 18's comment "assumes can forward to branch" adds one more pair: an integer op followed by a branch that uses its result needs **1** stall cycle.

That last pair is not in slide 16's table, which gives integer op to integer op as 0. It is slide 18's own assumption, and it fits the earlier chapters: the branch is [decided in ID](#l21b-branch-in-id), one stage before an ALU instruction would need the value. So even with forwarding into ID, the branch waits one cycle for `DADDUI`.

**Find.** The clock cycles of one iteration.

**Method.** Instructions start in program order, at most one per cycle. Take a user whose producer starts in cycle $p$, the producer's start cycle, with $s$, the required stall cycles of the pair. The user starts in cycle $p + s + 1$ or later. A cycle in which nothing can start is a stall.

:::steps One iteration in program order {#l37a-loop-stalls-steps}
1. **Cycle 1.** `L.D F0,0(R1)` starts; it waits for nothing.
2. **Cycle 2: stall.** `ADD.D` uses `F0` from the load. Load double to FP ALU op needs 1 stall cycle, so `ADD.D` can start in cycle $1 + 1 + 1 = 3$ at the earliest.
3. **Cycle 3.** `ADD.D F4,F0,F2` starts.
4. **Cycles 4 and 5: stalls.** `S.D` stores `F4` from the add. FP ALU op to store double needs 2 stall cycles, so `S.D` can start in cycle $3 + 2 + 1 = 6$ at the earliest.
5. **Cycle 6.** `S.D F4,0(R1)` starts.
6. **Cycle 7.** `DADDUI R1,R1,-8` starts. It writes `R1`, which `S.D` reads, so it must not start before `S.D`; it waits for no result.
7. **Cycle 8: stall.** `BNEZ` uses `R1` from `DADDUI`. Integer op to branch needs 1 stall cycle, so `BNEZ` can start in cycle $7 + 1 + 1 = 9$ at the earliest.
8. **Cycle 9.** `BNEZ R1,Loop` starts.
:::

So one iteration takes **9 clock cycles**: 5 instructions and 4 stalls, as slide 18 prints.

**Check.** Count the stalls by pairs instead of by cycles. Three pairs sit next to each other in the listing: load to add needs 1, add to store needs 2, `DADDUI` to branch needs 1. That gives $1 + 2 + 1 = 4$ stalls, and $5 + 4 = 9$ cycles. This fails if a stall was counted for a pair that has no dependence, such as `S.D` to `DADDUI`.

:::widget loop-stalls preset=l37-18
Set FP ALU op to store double to 0 and watch the two stalls after `ADD.D` disappear. Then set it back to 2 and set Load double to FP ALU op to 2.
:::

{slides:L37-18}

:::question Stalls in a two-load loop {#l37a-q-count-stalls}
This loop computes `Y[i] = a * X[i] + Y[i]` for arrays of doubles. `R1` points at `X[i]`, `R2` at `Y[i]`, and `F2` holds `a`. `MUL.D` multiplies doubles; count it as an FP ALU op.

```text
Loop: L.D    F0,0(R1)
      MUL.D  F0,F0,F2
      L.D    F4,0(R2)
      ADD.D  F0,F0,F4
      S.D    F0,0(R2)
      DADDUI R1,R1,#-8
      DADDUI R2,R2,#-8
      BNEZ   R1,Loop
```

Use slide 16's required stall cycles and 1 stall cycle from an integer op to a branch. Run the loop in the order written and find the clock cycles of one iteration.
:::

:::solution
**Given.** The eight instructions above, in order. Required stall cycles: FP ALU op to FP ALU op 3; FP ALU op to store double 2; load double to FP ALU op 1; load double to store double 0; integer op to integer op 0; integer op to branch 1. `MUL.D` and `ADD.D` are FP ALU ops.

**Find.** The clock cycles of one iteration.

**Method.** Instructions start in program order, one per cycle at most. A user whose producer started in cycle $p$, with $s$ required stall cycles, starts in cycle $p + s + 1$ or later. An instruction with two producers waits for the later of its two earliest cycles.

1. **Cycle 1.** `L.D F0,0(R1)` starts.
2. **`MUL.D`.** It uses `F0` from the load (1 stall): earliest cycle $1 + 1 + 1 = \mathbf{3}$. Cycle 2 is a stall.
3. **`L.D F4,0(R2)`.** It uses nothing computed in the loop, so it starts right after `MUL.D`, in cycle **4**.
4. **`ADD.D`, first producer.** `F0` from `MUL.D`, FP to FP (3 stalls): earliest $3 + 3 + 1 = 7$.
5. **`ADD.D`, second producer.** `F4` from the load in cycle 4 (1 stall): earliest $4 + 1 + 1 = 6$.
6. **`ADD.D` starts.** The later of 7 and 6 is cycle **7**, so cycles 5 and 6 are stalls.
7. **`S.D F0,0(R2)`.** It stores `F0` from `ADD.D` (2 stalls): earliest $7 + 2 + 1 = \mathbf{10}$. Cycles 8 and 9 are stalls.
8. **The two `DADDUI`s.** They wait for no result, so they start in cycles **11** and **12**.
9. **`BNEZ`.** It uses `R1` from the `DADDUI` of cycle 11 (1 stall): earliest $11 + 1 + 1 = \mathbf{13}$. The second `DADDUI` already fills cycle 12, so no stall is needed.

Collected: the instructions start in cycles $[1, 3, 4, 7, 10, 11, 12, 13]$, with stalls in cycles 2, 5, 6, 8 and 9.

**Check.** Count by pairs. Load to `MUL.D` costs 1 stall. `MUL.D` to `ADD.D` needs 3 empty cycles, but the second load fills one, so it costs $3 - 1 = 2$. `ADD.D` to `S.D` costs 2. `DADDUI R1` to `BNEZ` costs $1 - 1 = 0$, because the other `DADDUI` fills the slot. Stalls: $1 + 2 + 2 + 0 = 5$, and $8 + 5 = 13$ cycles. This fails if the second load was not counted as filling a stall slot.

**Answer.** One iteration takes **13 clock cycles**: 8 instructions and 5 stalls.
:::

### The Scheduled Loop {slides:L37-19} {#l37a-scheduled-loop}

A stall is an empty cycle, and an instruction that waits for nothing could start in it. The idea of scheduling is to move such an instruction into the gap. In the 9-cycle loop, `DADDUI` waits for no result. So it can move up into the stall slot after the load.

The move has one cost. `DADDUI` writes `R1`, and `S.D` reads `R1` for its address: `S.D` to `DADDUI` is an [anti-dependence](#l37a-anti-dependence). Once `DADDUI` runs first, `R1` is already 8 smaller when `S.D` uses it. So the store's offset must grow by 8, from 0 to 8, to reach the same address. Slide 19 says it in its own words: "Swap `DADDUI` and `S.D` by changing address of `S.D`". `DADDUI` must still come after the load, which also reads `R1`.

**Given.** The loop of slide 17 in a new order, with the same required stall cycles and 1 stall from an integer op to a branch.

**Find.** The cycles of one iteration of the scheduled loop.

**Method.** The same rule: a user starts in cycle $p + s + 1$ or later.

:::steps The scheduled iteration {#l37a-scheduled-steps}
1. **Cycle 1.** `L.D F0,0(R1)` starts.
2. **Cycle 2.** `DADDUI R1,R1,-8` starts in the slot that was a stall. It comes after the load, so the load still uses the old `R1`.
3. **Cycle 3.** `ADD.D F4,F0,F2` starts. The load started in cycle 1, so its earliest cycle is $1 + 1 + 1 = 3$; `DADDUI` filled the one required stall.
4. **Cycles 4 and 5: stalls.** The store's earliest cycle is $3 + 2 + 1 = 6$, and no other instruction is left to fill the gap.
5. **Cycle 6.** `S.D F4,8(R1)` starts, with its offset raised from 0 to $0 + 8 = 8$, because `R1` is already 8 smaller.
6. **Cycle 7.** `BNEZ R1,Loop` starts. `DADDUI` started in cycle 2, so the branch could start as early as $2 + 1 + 1 = 4$. It goes in cycle 7 only because it must stay the last instruction of the loop.
:::

So the scheduled loop takes **7 clock cycles** per iteration, as slide 19 prints.

**Check.** The store must still write `x[i]`. Take `R1` = 8000 at the top. `DADDUI` makes it $8000 - 8 = 7992$, and `S.D F4,8(R1)` writes to $7992 + 8 = 8000$, the address the original store used. This fails if the offset was left at 0: the store would write 7992, which is `x[i-1]`.

Slide 19 adds that only 3 of the 7 cycles do the work on the element: `L.D`, `ADD.D` and `S.D`. The other 4 are loop overhead: `DADDUI`, `BNEZ` and the 2 stalls. The 2 stalls cannot be filled here: `BNEZ` must stay last, and no other instruction of the iteration is free to move into them. {{fig:l37a-loop-schedules}} sets the two schedules side by side. In this figure and the next ones, green marks work on an element, blue marks loop overhead and grey marks a stall.

:::diagram l37a-loop-schedules
One iteration of the add-a-scalar loop before scheduling (9 cycles, slide 18) and after (7 cycles, slide 19): green is work on the element, blue is loop overhead, grey is a stall.
:::

:::explain
Each column is one iteration, read from top to bottom, one row per clock cycle. Start with the left column and count its grey stall rows: cycle 2, cycles 4 and 5, and cycle 8. Then follow the blue `DADDUI` box to the right column, where it sits in cycle 2, in the slot the first stall used to take. Find the two grey rows that the right column still has, in cycles 4 and 5, and notice the store's offset 8 in cycle 6.
:::

:::widget loop-stalls preset=l37-19
Move `DADDUI` back below `S.D` and watch the cycle count return to 9; then restore the order and try to place `BNEZ` earlier.
:::

:::pitfall Two mistakes when scheduling
- **Moving `DADDUI` and keeping the old offset.** The listing still looks right, which is why it tempts. With `R1` = 8000, the store then writes to $7992 + 0 = 7992$, so `x[i-1]` gets `x[i]` + `s` and `x[i]` keeps its old value.
- **Counting required stall cycles from the cycle after the producer.** With an add in cycle 3 and 2 stall cycles, the store goes in cycle 6, not 5 or 7. First comes the producer's own cycle, then the 2 empty cycles, then the user.
:::

{slides:L37-19}

:::question Scheduling the two-load loop {#l37a-q-schedule-daxpy}
Take the loop of {{q:l37a-q-count-stalls}} again:

```text
Loop: L.D    F0,0(R1)
      MUL.D  F0,F0,F2
      L.D    F4,0(R2)
      ADD.D  F0,F0,F4
      S.D    F0,0(R2)
      DADDUI R1,R1,#-8
      DADDUI R2,R2,#-8
      BNEZ   R1,Loop
```

With the same stall cycles, reorder it without unrolling to take as few cycles as possible, adjusting any offsets. Give the listing with its cycle numbers, and explain why no order does better.
:::

:::solution
**Given.** The listing above. Required stall cycles: load double to FP ALU op 1, FP ALU op to FP ALU op 3, FP ALU op to store double 2, integer op to integer op 0, integer op to branch 1. `MUL.D` and `ADD.D` are FP ALU ops. `BNEZ` must stay last.

**Find.** A schedule with the fewest cycles, with offsets adjusted, and the reason it is the fewest.

**Method.** Fill each stall slot with an instruction that waits for nothing still being computed; a user starts in cycle $p + s + 1$ or later. When a `DADDUI` moves above a memory instruction that uses the same register, that instruction's offset grows by 8.

1. **Cycle 1.** `L.D F0,0(R1)`.
2. **Cycle 2.** `L.D F4,0(R2)` moves up: it waits for nothing.
3. **Cycle 3.** `MUL.D F0,F0,F2`: earliest $1 + 1 + 1 = 3$ after the first load.
4. **Cycle 4.** `DADDUI R1,R1,#-8` fills a slot; both loads that read `R1` and `R2` have already started.
5. **Cycle 5.** `DADDUI R2,R2,#-8` fills the next slot.
6. **Cycle 6: stall.** `ADD.D` needs `F0` from `MUL.D`: earliest $3 + 3 + 1 = \mathbf{7}$. Its other source, `F4`, was ready at $2 + 1 + 1 = 4$. Nothing is left to fill cycle 6.
7. **Cycle 7.** `ADD.D F0,F0,F4`.
8. **Cycles 8 and 9: stalls.** `S.D` needs `F0` from `ADD.D`: earliest $7 + 2 + 1 = \mathbf{10}$.
9. **Cycle 10.** `S.D F0,8(R2)`. `R2` was lowered by 8 in cycle 5, so the offset becomes $0 + 8 = 8$.
10. **Cycle 11.** `BNEZ R1,Loop`. Its producer `DADDUI R1` started in cycle 4, so it was ready from $4 + 1 + 1 = 6$.

Collected: 11 cycles, with stalls left in cycles 6, 8 and 9.

**Check.** A lower bound by another route: the chain load, `MUL.D`, `ADD.D`, `S.D`, `BNEZ` must keep its required gaps in any order. The load starts in cycle 1 at the earliest, so `MUL.D` in $1 + 1 + 1 = 3$ at the earliest. Then `ADD.D` in $3 + 3 + 1 = 7$, `S.D` in $7 + 2 + 1 = 10$, and `BNEZ` after it in 11. So no order of these instructions takes fewer than 11 cycles. This fails if the schedule above had broken a gap to reach fewer cycles.

**Answer.** The best schedule takes **11 cycles**: `L.D F0` (1), `L.D F4` (2), `MUL.D` (3), `DADDUI R1` (4), `DADDUI R2` (5), `ADD.D` (7), `S.D F0,8(R2)` (10), `BNEZ` (11). Three stalls remain, because the chain through `MUL.D` and `ADD.D` is longer than the other work of one iteration.
:::

Scheduling fills stall cycles with instructions that wait for nothing, and fixes the offsets the moves disturb. One iteration of this loop has too few such instructions to fill every stall.

## Loop Unrolling {slides:L37-20} {#l37a-loop-unrolling}

In the 7-cycle loop, `DADDUI`, `BNEZ` and two stalls are paid once for every element. If the loop body handled four elements, the decrement and the branch would be paid once for four. The four copies of the work would also give the compiler independent instructions to put into the stall slots.

### Unrolling Four Times {#l37a-unroll-four}

**Loop unrolling** means copying the loop body several times, say $k$ times, into one longer body. Each copy works on its own element. The copies keep one decrement and one branch between them, and the memory offsets are adjusted so that copy $j$ reaches the right element. Slide 20 unrolls the add-a-scalar loop $k = 4$ times, in the straightforward way: the copies stay in order, with no scheduling.

Three changes turn four copies of slide 17's body into slide 20's loop.

- **Offsets.** Copy 0 uses offset 0, copy 1 uses $-8$, copy 2 uses $-16$ and copy 3 uses $-24$. Copy 1 thus reaches the element 8 bytes below copy 0's, which is the next element down.
- **One decrement.** The first three copies lose their decrement and branch: the comment `drop DSUBUI & BNEZ` marks each place. The one `DADDUI R1,R1,#-32` at the end subtracts $4 \times 8 = 32$, the slide's "alter to 4*8".
- **New registers.** Each copy uses its own pair: `F0` and `F4`, then `F6` and `F8`, then `F10` and `F12`, then `F14` and `F16`. With one pair for all copies, copy 1's `L.D F0` would have an [output dependence](#l37a-output-dependence) on copy 0's `L.D F0`, and an [anti-dependence](#l37a-anti-dependence) on copy 0's `ADD.D`, which reads `F0`. Those name dependences would forbid moving the copies past each other later.

The comment says `DSUBUI` while the code subtracts with `DADDUI R1,R1,#-32`. Slide 22 writes the same step as `DSUBUI R1,R1,#32`: subtracting 32 and adding $-32$ are the same step written two ways. Slide 20 also says **(Assumes R1 is multiple of 4)**. It means that the number of elements is a multiple of 4, so that the loop ends exactly at `R1` = 0. `R1` itself then steps by 32: with 1000 elements, `R1` starts at 8000, and $8000 / 32 = 250$ trips end exactly at 0.

**Given.** Slide 20's listing below, the required stall cycles of slide 16, and 1 stall from an integer op to a branch.

```text
Loop: L.D    F0,0(R1)
      ADD.D  F4,F0,F2
      S.D    F4,0(R1)
      L.D    F6,-8(R1)
      ADD.D  F8,F6,F2
      S.D    F8,-8(R1)
      L.D    F10,-16(R1)
      ADD.D  F12,F10,F2
      S.D    F12,-16(R1)
      L.D    F14,-24(R1)
      ADD.D  F16,F14,F2
      S.D    F16,-24(R1)
      DADDUI R1,R1,#-32
      BNEZ   R1,Loop
```

**Find.** The cycles of one trip through the unrolled loop, and the cycles per element.

**Method.** Instructions start in program order; a user starts in cycle $p + s + 1$ or later, where $p$ is its producer's cycle and $s$ the pair's required stall cycles.

| Cycle | Instruction | Why this cycle |
| :- | :- | :- |
| 1 | `L.D F0,0(R1)` | first instruction |
| 3 | `ADD.D F4,F0,F2` | load in cycle 1, 1 stall: $1 + 1 + 1 = 3$ |
| 6 | `S.D F4,0(R1)` | add in cycle 3, 2 stalls: $3 + 2 + 1 = 6$ |
| 7 | `L.D F6,-8(R1)` | waits for nothing: the cycle after the store |
| 9 | `ADD.D F8,F6,F2` | load in cycle 7, 1 stall: $7 + 1 + 1 = 9$ |
| 12 | `S.D F8,-8(R1)` | add in cycle 9, 2 stalls: $9 + 2 + 1 = 12$ |
| 13 | `L.D F10,-16(R1)` | waits for nothing: the cycle after the store |
| 15 | `ADD.D F12,F10,F2` | load in cycle 13, 1 stall: $13 + 1 + 1 = 15$ |
| 18 | `S.D F12,-16(R1)` | add in cycle 15, 2 stalls: $15 + 2 + 1 = 18$ |
| 19 | `L.D F14,-24(R1)` | waits for nothing: the cycle after the store |
| 21 | `ADD.D F16,F14,F2` | load in cycle 19, 1 stall: $19 + 1 + 1 = 21$ |
| 24 | `S.D F16,-24(R1)` | add in cycle 21, 2 stalls: $21 + 2 + 1 = 24$ |
| 25 | `DADDUI R1,R1,#-32` | waits for nothing: the cycle after the store |
| 27 | `BNEZ R1,Loop` | `DADDUI` in cycle 25, 1 stall: $25 + 1 + 1 = 27$ |

These are the cycle numbers slide 20 prints; its arrows mark the 1 cycle stall after the first load and the 2 cycles stall after the first add. One trip takes 27 cycles and handles 4 elements, so it costs $27 / 4 = 6.75$ cycles per element. Slide 20 says "6.75 per iteration", meaning per iteration of the original loop, which is one element.

**Check.** Count by kinds instead of by rows. There are 14 instructions. Each of the 4 copies has 1 stall after its load and 2 after its add, and the branch adds 1 more: $4 \times (1 + 2) + 1 = 4 \times 3 + 1 = 12 + 1 = 13$ stalls. So one trip takes $14 + 13 = 27$ cycles. This fails if a stall was dropped or added in one of the copies.

Unrolling alone saved only the overhead. Four trips of the 9-cycle loop take $4 \times 9 = 36$ cycles, and the unrolled trip saves $36 - 27 = 9$ of them: three `DADDUI`s, three `BNEZ`s and their three stalls. The stalls inside each copy are all still there.

:::widget loop-stalls preset=l37-20
Step through the 27 cycles and find the 13 stalls; then set Original iterations in the listing to 2 and compare the cycles per element.
:::

### When n Is Not a Multiple of k {slides:L37-21} {#l37a-n-mod-k}

Slide 20 could unroll four times because the loop ran 1000 times, a multiple of 4. Usually the compiler does not know the number of iterations, which slide 21 calls the upper bound of the loop. It is often known only when the loop starts. Call it $n$, and the number of copies $k$. Take $n = 10$ and $k = 4$: after two trips of the unrolled body, 8 elements are done and 2 are left, and a body that does 4 at a time cannot do 2.

So the compiler makes a pair of loops, one after the other. The first loop runs $n \bmod k$ times, the remainder of $n$ divided by $k$, with the original body. The second runs the unrolled body $n / k$ times, where $n / k$ is rounded down. For $n = 10$ and $k = 4$, the first loop runs $10 \bmod 4 = 2$ times, since $10 = 4 \times 2 + 2$. The second runs $10 / 4 = 2$ times, rounded down, with 4 elements each time. Together they handle $2 + 2 \times 4 = 2 + 8 = 10$ elements.

The first loop never runs more than $k - 1$ times, because a remainder is always less than $k$. So for large $n$, most of the time is spent in the unrolled loop, as slide 21 says. With $n = 1002$ and $k = 4$, the unrolled loop handles $4 \times 250 = 1000$ of the 1002 elements. {{fig:l37a-unroll-loop-pair}} shows the pair of loops.

:::diagram l37a-unroll-loop-pair
The pair of loops for n iterations unrolled k times: the original body runs n mod k times, then the unrolled body of k copies runs n / k times, rounded down.
:::

:::explain
Read from top to bottom. The upper green box is the first loop, with the original body. The back arrow on its right is labelled with its trip count, n mod k. The lower green box holds the k copies of the unrolled body, and its back arrow runs n / k times, rounded down. Follow the small case written in grey to the left of each box. With n = 10 and k = 4, find the 2 trips of the first loop and the 2 trips of the second.
:::

{slides:L37-21}

:::question Splitting a loop of 1003 iterations {#l37a-q-loop-pair}
The add-a-scalar loop must run $n = 1003$ times, unrolled $k = 4$ times. One trip of the original scheduled body takes 7 cycles, and one trip of the unrolled and scheduled body takes 14 cycles. Ignore the few cycles spent going from one loop to the other.

- **(a)** How many times does each of the two loops run?
- **(b)** How many cycles do the two loops take in total, and how many per element?
- **(c)** How many cycles would 1003 trips of the scheduled loop alone take?
:::

:::solution
**Given.** $n = 1003$ iterations; $k = 4$ copies; 7 cycles per trip of the original scheduled body; 14 cycles per trip of the unrolled body; no cycles counted between the loops.

**Find.** (a) The trip counts of the two loops. (b) The total cycles and the cycles per element. (c) The cycles of the scheduled loop alone.

**Method.** The first loop runs $n \bmod k$ times with the original body, the second runs $n / k$ times, rounded down, with the unrolled body.

**(a) Trip counts.**

1. **Division.** $4 \times 250 = 1000$, and $1003 - 1000 = 3$.
2. **Write $n$ as quotient and remainder.** So $1003 = 4 \times 250 + 3$.
3. **First loop.** $1003 \bmod 4 = \mathbf{3}$ trips.
4. **Second loop.** $1003 / 4$ rounded down is **250** trips.

**(b) Cycles.**

1. **First loop.** $3 \times 7 = \mathbf{21}$ cycles.
2. **Second loop.** $250 \times 14 = \mathbf{3500}$ cycles.
3. **Total.** $21 + 3500 = \mathbf{3521}$ cycles.
4. **Per element.** $3521 / 1003 = \mathbf{3.51}$ cycles, to two decimals.

**(c) Scheduled loop alone.** $1003 \times 7 = \mathbf{7021}$ cycles.

**Check.**

- (a) The two loops must handle every element once: $3 + 250 \times 4 = 3 + 1000 = 1003$. This fails if the remainder or the quotient was wrong.
- (b) The 3 short trips cost 7 cycles per element, and the rest cost $14 / 4 = 3.5$ per element, as on slide 22. So the average must be just above 3.5, as 3.51 is. This fails if a trip count was swapped: $250 \times 7 = 1750$ cycles for the short loop alone would already be too many.

**Answer.**

- (a) The first loop runs **3** times and the second **250** times.
- (b) Together they take **3521 cycles**, about **3.51 cycles per element**.
- (c) The scheduled loop alone takes **7021 cycles**, about twice as many.
:::

### The Unrolled and Scheduled Loop {slides:L37-22} {#l37a-unrolled-scheduled}

The 27-cycle loop still has 13 stalls, because each copy waits for itself. But the four copies do not depend on each other. So the compiler can start all four loads first, then the four adds, then the four stores: while one copy waits, another copy's instruction fills the slot. Slide 22 does exactly this.

**Given.** Slide 22's listing below, slide 16's required stall cycles, and 1 stall from an integer op to a branch. A store uses `R1` for its address; these notes count `DSUBUI` to a store's address as integer op to integer op, 0 stalls, as slide 22's own timing does.

```text
 1 Loop: L.D    F0,0(R1)
 2       L.D    F6,-8(R1)
 3       L.D    F10,-16(R1)
 4       L.D    F14,-24(R1)
 5       ADD.D  F4,F0,F2
 6       ADD.D  F8,F6,F2
 7       ADD.D  F12,F10,F2
 8       ADD.D  F16,F14,F2
 9       S.D    F4,0(R1)
10       S.D    F8,-8(R1)
11       S.D    F12,-16(R1)
12       DSUBUI R1,R1,#32
13       S.D    F16,8(R1)  ; 8-32 = -24
14       BNEZ   R1,Loop
```

The last store comes after `DSUBUI`, so `R1` is already 32 smaller when it runs. Its offset must therefore be $-24 + 32 = 8$. That is what the slide's comment "8-32 = -24" says: 8 above the new `R1` is 24 below the old one. With `R1` = 8000, `DSUBUI` makes it $8000 - 32 = 7968$, and the store writes $7968 + 8 = 7976$, which is $8000 - 24$.

The reordering also moves loads above the stores of earlier copies, for example `L.D F6,-8(R1)` above `S.D F4,0(R1)`. That is safe only because the two touch different addresses, `R1` $- 8$ and `R1` $+ 0$, so no value flows between them through memory.

**Find.** Whether any instruction must wait, and the cycles per element.

**Method.** For every producer and user pair, the user's cycle must be at least $p + s + 1$. If every pair meets it, the 14 instructions take 14 cycles with no stall.

| Pair: producer, then user | Producer cycle $p$ | Required stall cycles $s$ | Earliest user cycle $= p + s + 1$ | User's cycle on the slide |
| :- | :-: | :-: | :-: | :-: |
| `L.D F0`, then `ADD.D F4` | 1 | 1 | $1 + 1 + 1 = 3$ | 5 |
| `L.D F6`, then `ADD.D F8` | 2 | 1 | $2 + 1 + 1 = 4$ | 6 |
| `L.D F10`, then `ADD.D F12` | 3 | 1 | $3 + 1 + 1 = 5$ | 7 |
| `L.D F14`, then `ADD.D F16` | 4 | 1 | $4 + 1 + 1 = 6$ | 8 |
| `ADD.D F4`, then `S.D F4` | 5 | 2 | $5 + 2 + 1 = 8$ | 9 |
| `ADD.D F8`, then `S.D F8` | 6 | 2 | $6 + 2 + 1 = 9$ | 10 |
| `ADD.D F12`, then `S.D F12` | 7 | 2 | $7 + 2 + 1 = 10$ | 11 |
| `ADD.D F16`, then `S.D F16` | 8 | 2 | $8 + 2 + 1 = 11$ | 13 |
| `DSUBUI`, then `S.D F16` (address) | 12 | 0 | $12 + 0 + 1 = 13$ | 13 |
| `DSUBUI`, then `BNEZ` | 12 | 1 | $12 + 1 + 1 = 14$ | 14 |

In every row the user's cycle is at least the earliest cycle. So no instruction waits: one trip takes 14 cycles for 4 elements, which is $14 / 4 = 3.5$ cycles per element.

**Check.** Slide 22 prints "14 clock cycles, or 3.5 per iteration", and 14 instructions with no stall need exactly 14 cycles. A second test: the tightest rows are the last two, where the user starts in its earliest cycle. Had `DSUBUI` been placed after the last store, the branch would need cycle $13 + 1 + 1 = 15$. This check fails if any row had an earliest cycle above the slide's cycle.

{{fig:l37a-unrolled-schedules}} sets slide 20's straightforward trip beside slide 22's scheduled one.

:::diagram l37a-unrolled-schedules
One trip of the loop unrolled four times: in program order (27 cycles, slide 20) and scheduled (14 cycles, slide 22); green is work on an element, blue is loop overhead, grey is a stall.
:::

:::explain
Each column is one trip, one row per clock cycle from the top. Start with the left column and follow the repeating pattern of load, grey stall, add, two grey stalls, store. Then compare the right column, which has no grey row at all: its four loads come first, then the four adds, then the stores. Find the blue `DSUBUI` in cycle 12 of the right column, one row above the last store with its offset 8.
:::

:::widget loop-stalls preset=l37-22
Swap `DSUBUI` with the store after it and watch a stall appear before `BNEZ`; then raise FP ALU op to store double to 4 and see where stalls come back.
:::

The four versions of the loop now give four costs per element: 9, 7, 6.75 and 3.5 cycles. {{fig:l37a-cycles-per-element}} compares them.

:::diagram l37a-cycles-per-element
Clock cycles per element for the four versions of the add-a-scalar loop: as written 9, scheduled 7, unrolled four times 6.75, unrolled and scheduled 3.5.
:::

:::explain
Each bar is one version of the loop, and its height is the clock cycles it spends on one element, with the value written above it. Read the bars from left to right in the order the versions were built. Compare the second and third bars: unrolling alone, 6.75, is barely better than scheduling alone, 7. Find the last bar, 3.5, which needs both together.
:::

{slides:L37-22}

:::question Unrolling twice {#l37a-q-unroll-two}
Unroll slide 17's add-a-scalar loop $k = 2$ times. Use slide 16's required stall cycles and 1 stall from an integer op to a branch.

- **(a)** Write the straightforward unrolled loop, in the style of slide 20, and find its cycles per element.
- **(b)** Schedule it to take as few cycles as possible, with adjusted offsets, and find its cycles per element.
:::

:::solution
**Given.** The loop body `L.D F0,0(R1)`, `ADD.D F4,F0,F2`, `S.D F4,0(R1)`, `DADDUI R1,R1,-8`, `BNEZ R1,Loop`. Required stall cycles: load double to FP ALU op 1; FP ALU op to store double 2; integer op to integer op 0; integer op to branch 1. Two copies: copy 0 at offset 0 with `F0` and `F4`, copy 1 at offset $-8$ with `F6` and `F8`; one decrement of $2 \times 8 = 16$.

**Find.** (a) The straightforward loop and its cycles per element. (b) A best schedule and its cycles per element.

**Method.** A user starts in cycle $p + s + 1$ or later. Cycles per element are the cycles of one trip divided by 2.

**(a) Straightforward.**

| Cycle | Instruction | Why this cycle |
| :- | :- | :- |
| 1 | `L.D F0,0(R1)` | first instruction |
| 3 | `ADD.D F4,F0,F2` | $1 + 1 + 1 = 3$ |
| 6 | `S.D F4,0(R1)` | $3 + 2 + 1 = 6$ |
| 7 | `L.D F6,-8(R1)` | waits for nothing |
| 9 | `ADD.D F8,F6,F2` | $7 + 1 + 1 = 9$ |
| 12 | `S.D F8,-8(R1)` | $9 + 2 + 1 = 12$ |
| 13 | `DADDUI R1,R1,#-16` | waits for nothing |
| 15 | `BNEZ R1,Loop` | $13 + 1 + 1 = 15$ |

One trip takes 15 cycles, so $15 / 2 = \mathbf{7.5}$ cycles per element.

**(b) Scheduled.**

1. **Cycles 1 and 2.** `L.D F0,0(R1)` and `L.D F6,-8(R1)`: both loads first.
2. **Cycle 3.** `ADD.D F4,F0,F2`: earliest $1 + 1 + 1 = 3$.
3. **Cycle 4.** `ADD.D F8,F6,F2`: earliest $2 + 1 + 1 = 4$.
4. **Cycle 5.** `DADDUI R1,R1,#-16` fills the slot before the first store can start.
5. **Cycle 6.** `S.D F4,16(R1)`: earliest $3 + 2 + 1 = 6$. `R1` is already 16 smaller, so the offset is $0 + 16 = 16$.
6. **Cycle 7.** `S.D F8,8(R1)`: earliest $4 + 2 + 1 = 7$. The offset is $-8 + 16 = 8$.
7. **Cycle 8.** `BNEZ R1,Loop`: earliest $5 + 1 + 1 = 7$; it goes last, in cycle 8.

One trip takes 8 cycles, so $8 / 2 = \mathbf{4}$ cycles per element.

**Check.** (a) By kinds: 8 instructions, and stalls $2 \times (1 + 2) + 1 = 2 \times 3 + 1 = 6 + 1 = 7$, so $8 + 7 = 15$ cycles. This fails if a copy lost a stall. (b) The offsets: with `R1` = 8000, `DADDUI` makes $8000 - 16 = 7984$. The stores write $7984 + 16 = 8000$ and $7984 + 8 = 7992$, the addresses of copies 0 and 1. And 8 instructions with no stall cannot take fewer than 8 cycles. This fails if an offset was left unchanged.

**Answer.**

- (a) The straightforward loop takes 15 cycles per trip, **7.5 cycles per element**.
- (b) The scheduled loop takes 8 cycles per trip, **4 cycles per element**. Its stores are `S.D F4,16(R1)` and `S.D F8,8(R1)`.
:::

:::question Longer stalls, same unrolled loop {#l37a-q-latency-change}
A new FP unit is slower. Load double to FP ALU op now needs 2 stall cycles and FP ALU op to store double needs 3. The other pairs stay as on slide 16, and an integer op to a branch still needs 1.

- **(a)** Find the cycles of one iteration of slide 17's loop in the order written.
- **(b)** Find the cycles per element of slide 22's unrolled and scheduled loop, in slide 22's order.
:::

:::solution
**Given.** Required stall cycles: load double to FP ALU op **2**; FP ALU op to store double **3**; integer op to integer op 0; integer op to branch 1. Slide 17's loop has 5 instructions. Slide 22's loop has 14, in the cycles listed there: loads in 1 to 4, adds in 5 to 8, stores in 9, 10, 11 and 13, `DSUBUI` in 12 and `BNEZ` in 14.

**Find.** (a) Cycles per iteration of the loop as written. (b) Cycles per element of slide 22's loop with the new stalls.

**Method.** A user starts in cycle $p + s + 1$ or later; in (b), check every pair against the cycle slide 22 gives the user.

**(a) The loop as written.**

1. **`L.D F0,0(R1)`** starts in cycle **1**.
2. **`ADD.D`**: $1 + 2 + 1 = \mathbf{4}$; cycles 2 and 3 are stalls.
3. **`S.D`**: $4 + 3 + 1 = \mathbf{8}$; cycles 5 to 7 are stalls.
4. **`DADDUI`** waits for nothing: cycle **9**.
5. **`BNEZ`**: $9 + 1 + 1 = \mathbf{11}$; cycle 10 is a stall.

So one iteration takes 11 cycles.

**(b) Slide 22's order.**

| Pair: producer, then user | $p$ | $s$ | Earliest $= p + s + 1$ | User's cycle |
| :- | :-: | :-: | :-: | :-: |
| `L.D F0`, then `ADD.D F4` | 1 | 2 | $1 + 2 + 1 = 4$ | 5 |
| `L.D F6`, then `ADD.D F8` | 2 | 2 | $2 + 2 + 1 = 5$ | 6 |
| `L.D F10`, then `ADD.D F12` | 3 | 2 | $3 + 2 + 1 = 6$ | 7 |
| `L.D F14`, then `ADD.D F16` | 4 | 2 | $4 + 2 + 1 = 7$ | 8 |
| `ADD.D F4`, then `S.D F4` | 5 | 3 | $5 + 3 + 1 = 9$ | 9 |
| `ADD.D F8`, then `S.D F8` | 6 | 3 | $6 + 3 + 1 = 10$ | 10 |
| `ADD.D F12`, then `S.D F12` | 7 | 3 | $7 + 3 + 1 = 11$ | 11 |
| `ADD.D F16`, then `S.D F16` | 8 | 3 | $8 + 3 + 1 = 12$ | 13 |
| `DSUBUI`, then `S.D F16` (address) | 12 | 0 | $12 + 0 + 1 = 13$ | 13 |
| `DSUBUI`, then `BNEZ` | 12 | 1 | $12 + 1 + 1 = 14$ | 14 |

Every user's cycle is at least its earliest cycle, so there is still no stall: 14 cycles for 4 elements, $14 / 4 = \mathbf{3.5}$ cycles per element.

**Check.**

- (a) By pairs: $2 + 3 + 1 = 6$ stalls and $5 + 6 = 11$ cycles. This fails if a stall count was taken from the old table.
- (b) Count instructions: 14 instructions with no stall need exactly 14 cycles, and fewer is impossible at one instruction per cycle. The stores in cycles 9, 10 and 11 now start in their earliest cycle, so they have no slack left. This fails if a row's earliest cycle was computed with the old stall counts.

**Answer.**

- (a) The loop as written now takes **11 cycles** per iteration, up from 9.
- (b) Slide 22's loop still takes **3.5 cycles per element**. The four copies give enough independent work to hide the longer stalls.
:::

:::question The loops as CPI sums {#l37a-q-cpi-of-loops}
Use slide 3's sum, with an ideal CPI of 1 and only data and branch stalls, on the four versions of the add-a-scalar loop.

- **(a)** For each version, find the CPI and write it as 1 plus the stall cycles per instruction.
- **(b)** The straightforward unrolled loop has a higher CPI than the loop as written, yet it spends fewer cycles on each element. Explain how.
:::

:::solution
**Given.** One trip of each version, from slides 18 to 22.

| Version | Cycles per trip | Instructions per trip | Stall cycles per trip | Elements per trip |
| :- | :-: | :-: | :-: | :-: |
| as written (slide 18) | 9 | 5 | 4 | 1 |
| scheduled (slide 19) | 7 | 5 | 2 | 1 |
| unrolled (slide 20) | 27 | 14 | 13 | 4 |
| unrolled and scheduled (slide 22) | 14 | 14 | 0 | 4 |

**Find.** (a) The CPI of each version and its split. (b) Why a higher CPI can still mean fewer cycles per element.

**Method.** CPI = cycles per trip divided by instructions per trip; the stall part is stall cycles divided by instructions.

**(a) CPI and its split.**

| Version | CPI $=$ cycles $/$ instructions | Stalls per instruction $=$ stalls $/$ instructions | Sum $= 1 +$ stalls per instruction |
| :- | :-: | :-: | :-: |
| as written | $9 / 5 = 1.8$ | $4 / 5 = 0.8$ | $1 + 0.8 = 1.8$ |
| scheduled | $7 / 5 = 1.4$ | $2 / 5 = 0.4$ | $1 + 0.4 = 1.4$ |
| unrolled | $27 / 14 = 1.93$ | $13 / 14 = 0.93$ | $1 + 0.93 = 1.93$ |
| unrolled and scheduled | $14 / 14 = 1.0$ | $0 / 14 = 0$ | $1 + 0 = 1.0$ |

**(b) Higher CPI, fewer cycles per element.** The unrolled loop does less work per element, at a slightly higher cost per instruction.

**Why.**

1. Cycles per element are CPI times instructions per element.
2. The loop as written runs 5 instructions per element. The unrolled loop runs $14 / 4 = 3.5$, because three decrements and three branches are gone.
3. The unrolled loop's CPI is higher because its stalls stay while its instructions get fewer: 13 stalls over 14 instructions against 4 over 5.
4. As written: $1.8 \times 5 = 9$ cycles per element. Unrolled: $(27 / 14) \times 3.5 = 27 / 4 = 6.75$. Fewer instructions win over the higher CPI.

**Common wrong answer.** "A lower CPI always means a faster loop." CPI counts cycles per instruction, and unrolling changes the number of instructions. Compare cycles per element, or total cycles, never CPI alone across programs with different instruction counts.

**Check.** CPI times instructions per element must give back slide 18 to 22's results. As written: $1.8 \times 5 = 9$. Scheduled: $1.4 \times 5 = 7$. Unrolled and scheduled: $1.0 \times 3.5 = 3.5$. The unrolled loop is done in (b), step 4. This fails if a CPI was computed with the wrong instruction count.

**Answer.**

- (a) The CPIs are **1.8**, **1.4**, **1.93** and **1.0**, in the order of the table. They are 1 plus 0.8, 0.4, 0.93 and 0 stall cycles per instruction.
- (b) The unrolled loop runs only 3.5 instructions per element instead of 5. So its higher CPI still gives 6.75 cycles per element, fewer than 9.
:::

### Five Decisions and Three Limits {slides:L37-23} {#l37a-unrolling-limits}

Unrolling and scheduling took the loop from 9 to 3.5 cycles per element, but each step needed a judgement about dependences. Slide 23 lists the five decisions the compiler made. Each one rests on knowing how one instruction depends on another and how instructions can be changed or reordered.

:::steps The five loop unrolling decisions {#l37a-unrolling-decisions}
1. **Check that the iterations are independent.** Apart from the loop maintenance code (`DADDUI` and `BNEZ`), no iteration may use another's result. Here each iteration touches only its own `x[i]`, so unrolling is useful.
2. **Use different registers for different copies.** Reusing `F0` and `F4` in every copy would add name dependences that forbid reordering. Slide 20 gives each copy its own pair.
3. **Remove the extra tests and branches.** Keep one decrement and one branch, and adjust the loop end and the offsets: one `DADDUI R1,R1,#-32` and offsets 0, $-8$, $-16$ and $-24$.
4. **Check that loads and stores of different iterations can swap places.** This needs an analysis of the memory addresses, showing that they never refer to the same address. On slide 22, `L.D F6,-8(R1)` can move above `S.D F4,0(R1)` because $-8$ and 0 are different offsets from the same `R1`.
5. **Schedule the code, keeping every dependence the result needs.** Each true dependence keeps its required stall cycles, and moved stores get new offsets, as the last store of slide 22 did.
:::

{slides:L37-24}

The gain from unrolling does not grow without limit. Slide 24 names three effects that limit it.

1. **The overhead saved shrinks with each extra copy.** As written, the loop runs 2 overhead instructions, `DADDUI` and `BNEZ`, per element. With 4 copies that is $2 / 4 = 0.5$ per element; with 8 copies, $2 / 8 = 0.25$. Going from 1 to 4 copies saves $2 - 0.5 = 1.5$ overhead instructions per element, but going from 4 to 8 saves only $0.5 - 0.25 = 0.25$.
2. **The code grows.** The body grew from 5 instructions to 14 for 4 copies. The slide says that for larger loops this increases the instruction cache miss rate. The instruction cache is the small fast memory that holds recently used instructions ([the memory hierarchy chapter](#l30a-memory-hierarchy)). A bigger loop may no longer fit, and each miss makes the processor wait.
3. **Register pressure.** This is the potential shortfall in registers created by aggressive unrolling and scheduling. A **live value** is one that has been computed and is still needed later. Slide 22 keeps 8 FP values live at once, plus `s` in `F2`. With more copies, the registers may run out. The slide says it "may not be possible to allocate all live values to registers". The loop may then lose some or all of its advantage.

The slide's last line puts unrolling beside another technique. Unrolling reduces the effect of branches on the pipeline, because there is one branch per 4 elements instead of one per element. The other way to reduce it is [branch prediction](#l25-two-bit-predictor), which guesses each branch so that fetching need not wait.

{slides:L37-24}

:::question Unrolling eight times {#l37a-q-unroll-eight}
Unroll the add-a-scalar loop $k = 8$ times and schedule it as slide 22 does: all 8 loads, then the 8 adds, then the stores. One `DSUBUI` goes just before the last store, and `BNEZ` comes last. Use slide 16's required stall cycles and 1 stall from an integer op to a branch. Assume, as a rule of this question, that only the even registers `F0` to `F30` may hold doubles. Each copy uses one register for its loaded value and another for its sum, as on slide 22.

- **(a)** Find the cycles per element.
- **(b)** How many FP registers does the loop need, and are there enough?
:::

:::solution
**Given.** 8 copies at offsets 0, $-8$, ..., $-56$; one `DSUBUI R1,R1,#64` (since $8 \times 8 = 64$); the order loads, adds, 7 stores, `DSUBUI`, last store, `BNEZ`. Required stall cycles: load double to FP ALU op 1; FP ALU op to store double 2; integer op to integer op 0; integer op to branch 1. Even registers `F0` to `F30` only; `F2` holds `s`; two registers per copy.

**Find.** (a) The cycles per element. (b) The FP registers needed, against those available.

**Method.** Give each instruction the next cycle, then check every producer and user pair: the user's cycle must be at least $p + s + 1$.

**(a) Cycles per element.**

1. **Instructions.** $8 + 8 + 8 = 24$ loads, adds and stores, plus `DSUBUI` and `BNEZ`: $24 + 2 = \mathbf{26}$ instructions.
2. **Cycles given.** Loads go in cycles 1 to 8 and adds in 9 to 16. The first 7 stores take cycles 17 to 23, `DSUBUI` 24, the last store 25 and `BNEZ` 26.

| Copy | Load cycle $p$ | Add cycle | Earliest add $= p + 1 + 1$ | Store cycle | Earliest store $=$ add $+ 2 + 1$ |
| :- | :-: | :-: | :-: | :-: | :-: |
| 0 | 1 | 9 | $1 + 1 + 1 = 3$ | 17 | $9 + 2 + 1 = 12$ |
| 1 | 2 | 10 | $2 + 1 + 1 = 4$ | 18 | $10 + 2 + 1 = 13$ |
| 2 | 3 | 11 | $3 + 1 + 1 = 5$ | 19 | $11 + 2 + 1 = 14$ |
| 3 | 4 | 12 | $4 + 1 + 1 = 6$ | 20 | $12 + 2 + 1 = 15$ |
| 4 | 5 | 13 | $5 + 1 + 1 = 7$ | 21 | $13 + 2 + 1 = 16$ |
| 5 | 6 | 14 | $6 + 1 + 1 = 8$ | 22 | $14 + 2 + 1 = 17$ |
| 6 | 7 | 15 | $7 + 1 + 1 = 9$ | 23 | $15 + 2 + 1 = 18$ |
| 7 | 8 | 16 | $8 + 1 + 1 = 10$ | 25 | $16 + 2 + 1 = 19$ |

3. **The last store's address.** `DSUBUI` in cycle 24 gives `R1` to the store in cycle 25: $24 + 0 + 1 = 25$, met. Its offset becomes $-56 + 64 = 8$.
4. **`BNEZ`.** `DSUBUI` in cycle 24: earliest $24 + 1 + 1 = 26$, met in cycle 26.
5. **Result.** Every pair is met, so there is no stall: 26 cycles for 8 elements, $26 / 8 = \mathbf{3.25}$ cycles per element.

**(b) Registers.**

1. **Needed.** 2 per copy for 8 copies, plus `F2`: $8 \times 2 + 1 = 16 + 1 = \mathbf{17}$.
2. **Available.** The even registers from `F0` to `F30`: $30 / 2 + 1 = 15 + 1 = \mathbf{16}$.
3. **Shortfall.** $17 - 16 = 1$ register short. Writing each sum back over its loaded value, as in `ADD.D F0,F0,F2`, would need only $8 + 1 = 9$ registers; this question's rule forbids that.

**Check.**

- (a) By a general count: with no stall, $k$ copies take $3k + 2$ cycles, one per instruction. For $k = 8$ that is $3 \times 8 + 2 = 24 + 2 = 26$ cycles.
- (a) The same count gives slide 22's $3 \times 4 + 2 = 12 + 2 = 14$ for $k = 4$. This fails if an instruction was left out of the listing.
- (b) Count by name: the even registers other than `F2` are `F0` and `F4` to `F30`, which is $16 - 1 = 15$ registers for 16 values. This fails if `F2` was counted as free.

**Answer.**

- (a) **3.25 cycles per element**, only $3.5 - 3.25 = 0.25$ better than unrolling four times.
- (b) The loop needs **17** FP registers and only **16** are available. It is one short: register pressure, as slide 24 warns.
:::

:::keyidea Loop unrolling in exam words
- **Unroll by $k$:** copy the body $k$ times with offsets $0, -8, \ldots, -8(k - 1)$, one decrement of $8k$, one branch, and new registers per copy.
- **Then schedule:** loads first, then the operations, then the stores; a store moved below the decrement gets its offset raised by $8k$.
- **For an unknown $n$:** run the original body $n \bmod k$ times, then the unrolled body $n / k$ times, rounded down.
:::

## Quick Revision: Dependences and Loop Unrolling {slides:none} {#l37a-rev-dependences-unrolling}

:::recap Dependences {#l37a-rev-dependences}
| Dependence | I, then J | Hazard | Removed by renaming? | Where |
| :- | :- | :- | :- | :- |
| true | I writes, J reads | ==RAW== | ==no== | [True dependence](#l37a-true-dependence) |
| anti | I reads, J writes | ==WAR== | ==yes== | [Anti-dependence](#l37a-anti-dependence) |
| output | I writes, J writes | ==WAW== | ==yes== | [Output dependence](#l37a-output-dependence) |

- Any change of order must keep ==exception behaviour== and ==data flow==. [Keeping the program correct](#l37a-correctness)
- Control dependence ==need not== be preserved, as long as the observable outcome stays the same. [Control dependence](#l37a-control-dependence)
:::

:::recap The add-a-scalar loop {#l37a-rev-loop}
| Version | Cycles per element | Where |
| :- | :-: | :- |
| as written | ==9== | [The loop with its stalls](#l37a-loop-stalls) |
| scheduled | ==7== | [The scheduled loop](#l37a-scheduled-loop) |
| unrolled four times | ==6.75== | [Unrolling four times](#l37a-unroll-four) |
| unrolled and scheduled | ==3.5== | [Unrolled and scheduled](#l37a-unrolled-scheduled) |

- Required stall cycles: load double to FP ALU op ==1==, FP ALU op to store double ==2==, FP ALU op to FP ALU op ==3==. [The loop and its latencies](#l37a-loop-latencies)
- A user of a result from cycle $p$ with $s$ required stall cycles starts in cycle ==$p + s + 1$== or later. [The loop with its stalls](#l37a-loop-stalls)
:::

:::recap Unrolling {#l37a-rev-unrolling}
- For an unknown $n$: first loop ==$n \bmod k$== times with the original body, then ==$n / k$== times, rounded down, with the unrolled body. [When n is not a multiple of k](#l37a-n-mod-k)
- Three limits: the overhead saved ==shrinks with each extra copy==, the ==code grows==, and ==register pressure==. [Five decisions and three limits](#l37a-unrolling-limits)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| clock cycles per instruction | CPI; pipeline CPI | #l37a-pipeline-cpi | The clock cycles a program takes divided by the instructions it runs; for a pipeline, the ideal CPI plus the stall cycles per instruction. |
| instruction level parallelism | ILP; instruction-level parallelism | #l37a-two-approaches | Overlapping the execution of instructions that do not need each other's results, found by the hardware while the program runs or by the compiler before. |
| basic block | basic blocks | #l37a-basic-blocks | A run of instructions entered only at its first instruction and left only after its last one; with 15% to 25% branches it holds about 4 to 7 instructions. |
| loop-level parallelism | | #l37a-basic-blocks | Overlapping different iterations of a loop whose iterations do not use each other's results. |
| parallel | | #l37a-basic-blocks | Two instructions that can run at the same time in a pipeline of any depth with no stall, structural hazards aside. |
| dependent | | #l37a-basic-blocks | Two instructions that must run in order, though they may often overlap in part. |
| true dependence | data dependent; true dependences | #l37a-true-dependence | J reads a value that I writes, directly or through a chain of other instructions; a value flows from I to J. |
| Read After Write | RAW | #l37a-true-dependence | The hazard a true dependence can cause: J must read the register after I writes it. |
| name dependence | name dependences | #l37a-anti-dependence | Two instructions use the same register or memory location, the name, but no value flows between them through it. |
| anti-dependence | anti-dependences | #l37a-anti-dependence | A name dependence in which J writes a name that I reads before it. |
| Write After Read | WAR | #l37a-anti-dependence | The hazard an anti-dependence can cause: J must write the name after I reads it. |
| output dependence | output dependences | #l37a-output-dependence | A name dependence in which J writes a name that I also writes, so the final value must be J's. |
| Write After Write | WAW | #l37a-output-dependence | The hazard an output dependence can cause: J must write the name after I writes it. |
| register renaming | renaming; rename | #l37a-output-dependence | Giving one of two instructions in a name dependence a different register, so that the dependence disappears; done by the compiler or by the hardware. |
| exception behaviour | | #l37a-exception-behaviour | A change of instruction order must not change how exceptions are raised, and in particular must cause no new exception. |
| data flow | | #l37a-data-flow | Which instruction actually supplies each value to each user; branches decide it while the program runs. |
| control dependence | control dependent | #l37a-control-dependence | An instruction whose running is decided by a branch; slide 15 says this need not be preserved if the observable outcome stays the same. |
| dead | | #l37a-control-dependence | A register whose value will be overwritten before any instruction reads it. |
| required stall cycles | latency in clock cycles; stalls between in cycles | #l37a-loop-latencies | The empty cycles that must sit between a producer and a user of its result; slides 16 to 22 call this latency. |
| scheduling | scheduled; schedule | #l37a-loop-scheduling | Reordering instructions so that independent ones fill the stall cycles, adjusting any offsets the moves disturb. |
| loop unrolling | unrolling; unrolled; unroll | #l37a-unroll-four | Copying a loop body several times into one body with one decrement and one branch, adjusted offsets and new registers. |
| register pressure | | #l37a-unrolling-limits | A shortfall in registers caused by aggressive unrolling and scheduling, when there are more live values than registers. |
| live value | live values | #l37a-unrolling-limits | A value that has been computed and is still needed later. |
| exception | exceptions | #l37a-exception-behaviour | An event that stops the normal run of a program, such as a load from an address the program may not read. |
| average dynamic branch frequency | | | hide |
| overlap the execution of instructions to improve performance | | | hide |
| cannot execute simultaneously or be completely overlapped | | | hide |
| Dependences are a property of programs | | | hide |
| exploit parallelism by preserving program order only where it affects the outcome of the program | | | hide |
| name | | | hide |
| can execute simultaneously | | | hide |
| no new exceptions | | | hide |
| ignore the delayed branch | | | hide |
| control dependence need not be preserved | | | hide |
:::
