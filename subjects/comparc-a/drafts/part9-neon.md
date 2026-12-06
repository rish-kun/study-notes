# Pipelined Architecture (slides 1 to 32) {slides:L18-1} {#l18a-pipelined-architecture}

The [single-cycle datapath](#l12-single-cycle-datapath-implementation) finishes one instruction in a single long clock cycle, so most of its hardware sits idle for most of that cycle. While the Arithmetic Logic Unit (ALU) computes an address, the instruction memory is idle; while data memory reads a word, the register file waits. The [multicycle datapath](#l14-multicycle-datapath-implementation) shortens the clock period by sharing one memory and one ALU across multiple cycles, yet it still executes only one instruction at a time. **Pipelining** is a third datapath design that keeps separate hardware for each step and overlaps several instructions at once so each unit stays busy.

{slides:L18-2}

This chapter introduces the overlap idea and its timing gains, then examines the conflicts (**hazards**) that can stall a pipeline. Next, it slices the single-cycle datapath into five stages separated by internal registers. Control signal design and full multi-instruction traces follow in the [second half of the lecture](#l18b-pipelined-architecture).

## The Pipelining Idea {slides:L18-3} {#l18a-pipelining-idea}

Overlapping work speeds up a stream of tasks even when no single task finishes any faster. An everyday laundry schedule shows how that gain happens and what hardware condition makes it possible.

### The Laundry Analogy {slides:L18-3} {#l18a-laundry}

Suppose you have four loads of laundry, labelled A, B, C, and D. Each load goes through four steps in order: wash, dry, fold, and store. Each step takes 30 minutes and uses its own separate resource: a washer, a dryer, a folding table, and a closet.

Without overlap, called the **not pipelined** schedule, you wait until load A finishes all four steps before putting load B into the washer. One load takes $4 \times 30 = 120\text{ min}$, which is $120 / 60 = 2\text{ hours}$. Running all four loads back to back takes $4 \times 120 = 480\text{ min}$, or $480 / 60 = 8\text{ hours}$. Starting at 6 p.m., you finish at 2 a.m.

Because the washer is free as soon as load A moves into the dryer, you can overlap the loads instead. In this **pipelined** schedule, load B starts washing at 6:30 p.m. while load A dries. Load A still finishes after $120\text{ min}$, at 8 p.m. After that, one load finishes every $30\text{ min}$: B at 8:30 p.m., C at 9 p.m., and D at 9:30 p.m. Total time is $120 + 3 \times 30 = 120 + 90 = 210\text{ min}$, or $210 / 60 = 3.5\text{ hours}$. Counting 30-minute slots confirms this: $4$ slots for load A plus $3$ more slots for B, C, and D gives $4 + 3 = 7$ slots, and $7 \times 30 = 210\text{ min}$.

Each separate step in an overlapped sequence is called a **pipeline stage** (or **stage**). Overlapping works here only because separate tasks use separate hardware: you could not wash and dry at the same time with a single combined machine.

:::keyidea What pipelining actually improves {#l18a-laundry-keyidea}
Load A still takes 2 hours in both schedules. Pipelining does not make one task finish faster; it increases how often tasks finish.
:::

{{fig:l18a-laundry}} compares the not-pipelined schedule and the pipelined schedule from [Slide 3](#slide:L18-3) on the same 6 p.m. to 2 a.m. time axis.

:::diagram l18a-laundry
Not-pipelined versus pipelined laundry schedules for loads A to D, each taking four 30-minute stages (wash, dry, fold, store).
:::

:::explain
The top panel runs the four loads one after another, and the bottom panel overlaps them. Read time left to right along the top axis of each panel, and follow rows A to D from top to bottom. Blue is wash, green is dry, amber is fold, and violet is store. Check the dashed finishing line at the right edge of row D: not pipelined ends at 2 AM, while pipelined ends at 9:30 PM.
:::

Think of a processor the same way: each laundry step is one hardware stage, and each load is one instruction. The analogy breaks when a later instruction needs a result that an earlier instruction has not finished computing yet. Laundry loads never depend on each other, whereas instructions often do.

A common mistake is assuming pipelining shortens the time of a single load. Look at row A in {{fig:l18a-laundry}}: load A runs from 6 PM to 8 PM in both panels, taking 120 minutes either way.

### Single-Cycle versus Pipelined Timing {slides:L18-4} {#l18a-single-vs-pipelined}

Applying the same overlap to instructions of the [MIPS instruction set](#l4-mips-instruction-set) shows how much time pipelining saves on real hardware delays. It also exposes one surprise about single-instruction time.

Each load-word (`lw`) instruction runs through five stages in order. These are **Instruction Fetch (IF)**, **Instruction Decode (ID)** for register read, **Execute (EX)** in the ALU, **Memory Access (MEM)** for data access, and **Write Back (WB)** for register write.

**Given.** [Slide 4](#slide:L18-4) gives three hardware delays and three independent `lw` instructions:

| Hardware unit | Delay |
| :- | :-: |
| Instruction memory or data memory access | $2\text{ ns}$ |
| ALU operation | $2\text{ ns}$ |
| Register file read or register file write | $1\text{ ns}$ |

Instructions: `lw $1, 100($0)`, `lw $2, 200($0)`, and `lw $3, 300($0)`.

**Find.** The clock cycle time of a single-cycle processor and a pipelined processor, the total time for the three loads on each, and the speedup on these three loads.

**Method.** The single-cycle clock must fit the slowest instruction (`lw`, which uses all five units; see [Single Cycle Control Unit](#l13-single-cycle-control-unit)). The pipelined clock must fit the longest single stage, because one shared clock advances every stage together.

1. **Single-cycle clock period.** Add all five unit delays along the `lw` path: $2 + 1 + 2 + 2 + 1 = \mathbf{8\text{ ns}}$.
2. **Pipelined clock period.** Take the largest single stage delay among $2\text{ ns}$, $1\text{ ns}$, $2\text{ ns}$, $2\text{ ns}$, and $1\text{ ns}$: $\mathbf{2\text{ ns}}$. Both $1\text{ ns}$ register stages still occupy a full $2\text{ ns}$ clock slot, because the clock period cannot change from stage to stage.
3. **Three loads, single-cycle.** Each load takes one $8\text{ ns}$ cycle, one after another: $3 \times 8\text{ ns} = \mathbf{24\text{ ns}}$.
4. **Three loads, pipelined.** The first load passes through 5 stages of $2\text{ ns}$ each, finishing at $5 \times 2\text{ ns} = 10\text{ ns}$. Each of the next 2 loads finishes one clock cycle ($2\text{ ns}$) after the load before it: $10\text{ ns} + 2 \times 2\text{ ns} = 10\text{ ns} + 4\text{ ns} = \mathbf{14\text{ ns}}$.
5. **Speedup for three loads.** Divide the single-cycle time by the pipelined time: $24\text{ ns} / 14\text{ ns} = 1.714\ldots \approx \mathbf{1.71}$.

Collected results: single-cycle uses an **$8\text{ ns}$** clock and takes **$24\text{ ns}$** for three loads; pipelining uses a **$2\text{ ns}$** clock and takes **$14\text{ ns}$** for three loads; speedup is **$1.71$**.

{{fig:l18a-single-vs-pipelined}} plots both schedules on the time axes of [Slide 4](#slide:L18-4).

:::diagram l18a-single-vs-pipelined
Single-cycle timing (8 ns clock, 24 ns total) versus pipelined timing (2 ns clock, 14 ns total) for three MIPS load instructions.
:::

:::explain
The top panel runs the three loads end to end in 8 ns cycles, and the bottom panel starts a new load every 2 ns. Read time along the horizontal axis and program order down the rows. Each row shows IF in blue, register read and write in green (labelled R), ALU in amber, and Data in violet; in the bottom panel, dashed outlines mark the full 2 ns slots around each 1 ns R box. Find `lw $3, 300($0)` in the bottom panel: it starts at 4 ns and ends at 14 ns, after five 2 ns slots.
:::

**Check.** Read the third load directly off the time axis in {{fig:l18a-single-vs-pipelined}}. In the top panel, `lw $3` starts at $16\text{ ns}$ and runs for $8\text{ ns}$, ending at $16 + 8 = 24\text{ ns}$. In the bottom panel, `lw $3` starts at $4\text{ ns}$ and runs through five $2\text{ ns}$ slots ($10\text{ ns}$), ending at $4 + 10 = 14\text{ ns}$. Both totals match steps 3 and 4.

**Answer.** Single-cycle needs an **$8\text{ ns}$** clock and **$24\text{ ns}$** for three loads. Pipelining needs a **$2\text{ ns}$** clock and **$14\text{ ns}$**, giving a speedup of **$1.71$** even on just three instructions.

:::widget datapath-timing preset=l18-4
Raise `reg` from 1 to 2 ns and watch the single-cycle clock grow while the pipelined clock stays at 2 ns.
:::

Notice one surprise in step 4: a single `lw` takes $8\text{ ns}$ on the single-cycle processor, yet it takes $5 \times 2 = 10\text{ ns}$ on the pipelined processor. It takes longer because both $1\text{ ns}$ register stages are padded out to the $2\text{ ns}$ clock slot.

### Throughput, Latency and the Slowest Stage {slides:L18-5} {#l18a-throughput-latency}

The Slide 4 numbers point to two general rules about what pipelining improves and what caps its gain. Recall from [CPU Performance Measurement](#l1-introduction-and-cpu-performance-measure) that **latency** (response time) is the time from start to finish for one task, while **throughput** is the number of tasks finished per unit time.

[Slide 5](#slide:L18-5) states the first rule: pipelining does not reduce the latency of a single task; it increases the throughput of the entire workload. In the Slide 4 example, single-instruction latency rose from $8\text{ ns}$ to $10\text{ ns}$. Throughput rose from one instruction every $8\text{ ns}$ to one instruction every $2\text{ ns}$ once the pipeline was full.

The second rule on [Slide 5](#slide:L18-5) is that the pipeline rate is limited by the longest stage. The **potential speedup** equals the number of pipeline stages, because in the best case each stage does an equal share of the work. Unbalanced stage lengths reduce that speedup, because every faster stage must wait for the slowest one.

Compare balanced and unbalanced stages using the $8\text{ ns}$ `lw` work from [Slide 4](#slide:L18-4):

1. **Balanced 5-stage ideal.** If the $8\text{ ns}$ of work were split into 5 equal stages, each stage would take $8\text{ ns} / 5 = 1.6\text{ ns}$. Over many instructions, one instruction finishes every $1.6\text{ ns}$ instead of every $8\text{ ns}$, giving a limiting speedup of $8 / 1.6 = \mathbf{5}$.
2. **Unbalanced Slide 4 stages.** Because the longest stage takes $2\text{ ns}$, one instruction finishes every $2\text{ ns}$ instead of every $8\text{ ns}$. Over many instructions, the speedup approaches $8 / 2 = \mathbf{4}$, not $5$.
3. **Concrete long run (notes' own choice of $1003$ loads).** Single-cycle takes $1003 \times 8\text{ ns} = 8024\text{ ns}$. Pipelined takes $10\text{ ns}$ for the first load plus $1002 \times 2\text{ ns}$ for the rest: $10 + 2004 = 2014\text{ ns}$. The speedup is $8024 / 2014 = 3.984\ldots \approx \mathbf{3.98}$, close to the limit of $4$.

In general, for $N$ independent instructions running without stalls on a $k$-stage pipeline with clock cycle time $T$, the first instruction finishes after $k \times T$ and each of the remaining $N - 1$ instructions finishes $T$ later:

$$
T_{\text{pipe}} = k \times T + (N - 1) \times T
$$

On [Slide 4](#slide:L18-4), $k = 5$ stages, $T = 2\text{ ns}$, and $N = 3$ loads, giving $5 \times 2 + 2 \times 2 = 10 + 4 = 14\text{ ns}$. A common mistake is claiming "5 stages means 5 times faster." That limit holds only when all 5 stages have equal delay, there are many instructions, and there are no stalls.

To carry away from this section: the slowest stage sets the pipeline clock cycle time, while the stage count sets only the best-case speedup.

{slides:L18-5}

:::question Unbalanced stages, latency and a balanced redesign {#l18a-q-unbalanced-stages}
A 5-stage processor has stage delays IF $= 250\text{ ps}$, ID $= 150\text{ ps}$, EX $= 200\text{ ps}$, MEM $= 250\text{ ps}$, and WB $= 150\text{ ps}$. Ignore pipeline register overhead and stalls.

- **(a)** Find the clock cycle time of a single-cycle design and of a pipelined design.
- **(b)** Find the latency of one instruction on each design.
- **(c)** Find the execution time and speedup for $4$ instructions and for $1000$ instructions.
- **(d)** If the same total work were redesigned into $5$ equal stages, what would the limiting speedup be over many instructions?
:::

:::solution
**Given.** Five stage delays: IF $= 250\text{ ps}$, ID $= 150\text{ ps}$, EX $= 200\text{ ps}$, MEM $= 250\text{ ps}$, WB $= 150\text{ ps}$; $k = 5$ stages; counts $N = 4$ and $N = 1000$.

**Find.** (a) Single-cycle and pipelined clock periods. (b) Single-instruction latency in each. (c) Total times and speedups for $N = 4$ and $N = 1000$. (d) Limiting speedup for 5 equal stages.

**Method.** Single-cycle clock is the sum of all 5 stages; pipelined clock is the maximum stage delay; pipelined time is $T_{\text{pipe}} = k \times T + (N - 1) \times T$.

**(a) Clock cycle times.**

1. **Single-cycle clock:** add all five stage delays: $250 + 150 + 200 + 250 + 150 = \mathbf{1000\text{ ps}}$.
2. **Pipelined clock:** take the longest stage delay ($\max(250, 150, 200, 250, 150)$): $\mathbf{250\text{ ps}}$.

**(b) Latency of one instruction.**

1. **Single-cycle latency:** one clock cycle $= \mathbf{1000\text{ ps}}$.
2. **Pipelined latency:** 5 stages at $250\text{ ps}$ each: $5 \times 250\text{ ps} = \mathbf{1250\text{ ps}}$.

**(c) Time and speedup for $4$ and $1000$ instructions.**

1. **$N = 4$, single-cycle:** $4 \times 1000\text{ ps} = \mathbf{4000\text{ ps}}$.
2. **$N = 4$, pipelined:** $1250 + (4 - 1) \times 250 = 1250 + 3 \times 250 = 1250 + 750 = \mathbf{2000\text{ ps}}$.
3. **$N = 4$, speedup:** $4000 / 2000 = \mathbf{2.00}$.
4. **$N = 1000$, single-cycle:** $1000 \times 1000\text{ ps} = \mathbf{1\,000\,000\text{ ps}}$.
5. **$N = 1000$, pipelined:** $1250 + (1000 - 1) \times 250 = 1250 + 999 \times 250 = 1250 + 249\,750 = \mathbf{251\,000\text{ ps}}$.
6. **$N = 1000$, speedup:** $1\,000\,000 / 251\,000 = 3.984\ldots \approx \mathbf{3.98}$.

**(d) Balanced 5-stage redesign.**

1. **Balanced stage delay:** $1000\text{ ps} / 5 = \mathbf{200\text{ ps}}$.
2. **Limiting speedup:** single-cycle clock divided by balanced pipeline clock: $1000 / 200 = \mathbf{5}$.

**Check.**

- (c) Slot count for $N = 4$: $5 + 3 = 8$ slots, giving $8 \times 250\text{ ps} = 2000\text{ ps}$.
- (c) Slot count for $N = 1000$: $5 + 999 = 1004$ slots, giving $1004 \times 250\text{ ps} = 251\,000\text{ ps}$.
- (c) Limit check for unbalanced stages: $1000 / 250 = 4$, and $3.98$ sits just below $4$ because of the 4 fill cycles.

**Answer.** (a) Single-cycle **$1000\text{ ps}$**, pipelined **$250\text{ ps}$**. (b) Single-cycle latency **$1000\text{ ps}$**, pipelined latency **$1250\text{ ps}$** (worse for one instruction). (c) For 4 instructions: **$4000\text{ ps}$** versus **$2000\text{ ps}$**, speedup **$2.00$**; for 1000 instructions: **$1\,000\,000\text{ ps}$** versus **$251\,000\text{ ps}$**, speedup **$3.98$**. (d) Five equal $200\text{ ps}$ stages raise the limiting speedup to **$5$**.
:::

## Why MIPS Is Easy to Pipeline {slides:L18-6} {#l18a-mips-for-pipelining}

Pipelining works smoothly only when every instruction fits neatly into the same small sequence of stages. The [MIPS instruction set](#l4-mips-instruction-set) has three regular 32-bit formats, shown at the bottom of [Slide 6](#slide:L18-6):

| Format | Fields (left to right) | Bit widths (sum $= 32$) |
| :- | :- | :-: |
| R | `op`, `rs`, `rt`, `rd`, `shamt`, `funct` | $6, 5, 5, 5, 5, 6$ |
| I | `op`, `rs`, `rt`, `16 bit address` | $6, 5, 5, 16$ |
| J | `op`, `26 bit address` | $6, 26$ |

[Slide 6](#slide:L18-6) lists four design choices that make a 5-stage pipeline straightforward, using the Program Counter (PC) to track the current instruction address:

| MIPS property | Why it helps the pipeline | Concrete instance |
| :- | :- | :- |
| All instructions have the same length (32 bits) | Instruction fetch does the same work for every instruction, and the next address is always `PC + 4` during fetch. | Fetching `add`, `lw`, or `beq` always reads 4 bytes and adds 4 to `PC`. |
| Just a few instruction formats | Source fields `rs` and `rt` sit in the same bit positions in R and I formats, so decode and register read fit in one stage. | Hardware reads `rs` (bits 25 to 21) and `rt` (bits 20 to 16) while decoding the opcode. |
| Memory operands appear only in loads and stores | Address calculation runs in EX, and memory access is deferred to exactly one later stage (MEM). | `add` never touches data memory; `lw` computes `$t1 + 20` in EX, then reads memory in MEM. |
| Operands are aligned in memory | Each data word sits at one aligned memory address, so MEM needs only one memory access stage. | A 32-bit `lw` at address `100` finishes in one read instead of stitching two reads together. |

By contrast (an addition outside the slides), an instruction set with variable-length instructions or arithmetic instructions that read memory directly would need extra or repeated stages. MIPS was designed from the start to be pipelined.

{slides:L18-6}

:::question Why a memory-operand arithmetic instruction breaks the 5-stage pipeline {#l18a-q-memory-operand-instruction}
Suppose someone proposes adding a new instruction `addm $t0, 8($t1)` to MIPS, defined to compute `$t0 = $t0 + Mem[$t1 + 8]`. Explain why `addm` does not fit the standard 5-stage pipeline (`IF`, `ID`, `EX`, `MEM`, `WB`).
:::

:::solution
**Answer.** `addm` does not fit the 5-stage pipeline because it needs the ALU twice with a data memory read in between: once to compute the memory address, and a second time to add the loaded word to `$t0`.

**Why.**

1. In the MIPS 5-stage pipeline, there is only one ALU stage (`EX`), and it comes before the data memory stage (`MEM`).
2. Take concrete values: `$t1 = 100`, the memory word at address `108` holds `5`, and `$t0 = 3`.
3. In `EX`, the ALU must compute the address $100 + 8 = \mathbf{108}$. At this moment the word `5` has not been read from memory yet, so the addition $3 + 5$ cannot run in `EX`.
4. In `MEM`, data memory reads the word `5` from address `108`. Only after `MEM` ends do both operands (`3` and `5`) exist.
5. Computing $3 + 5 = \mathbf{8}$ requires a second ALU stage after `MEM` (giving 6 stages: `IF`, `ID`, `EX` for address, `MEM` for read, second `EX` for add, and `WB`), or a second adder placed after `MEM`.

**Common wrong answer.** "Data memory can add `$t0` to the loaded word during the `MEM` stage." That is wrong because data memory only reads or writes a word at an address; it contains no adder.
:::

## Pipeline Hazards {slides:L18-7} {#l18a-hazards}

In an ideal pipeline, a new instruction enters on every clock cycle. A **hazard** is any situation that stops the next instruction from starting or advancing in its planned clock cycle.

[Slide 7](#slide:L18-7) divides hazards into three kinds:

| Hazard kind | What conflicts | Concrete example |
| :- | :- | :- |
| **structural hazard** | Two instructions at different stages want the same hardware unit in the same clock cycle. | One shared memory needed by both an instruction fetch and a data read. |
| **control hazard** | Which instruction to fetch next depends on the outcome of a branch still in the pipeline. | Fetching the instruction right after `beq` before the branch comparison finishes. |
| **data hazard** | An instruction needs a value that an earlier instruction still in the pipeline has not yet produced. | `sub` reading `$s0` right after `add` writes `$s0`. |

When hardware cannot resolve a conflict immediately, it inserts a **stall**: it holds the later instruction back for one or more cycles until the conflict clears. The empty, do-nothing slot that moves down the pipeline in place of that held instruction is called a **bubble**.

In all hazard and datapath diagrams from here on, red marks a conflict or wrong path, green marks a forwarding or fixed path, grey marks a bubble, and blue marks an active hardware unit.

### Structural Hazards {slides:L18-8} {#l18a-structural-hazards}

A structural hazard happens when the hardware lacks enough separate units to support all instructions in the pipeline during the same clock cycle. [Slide 8](#slide:L18-8) illustrates this with one shared memory that has only one read port for both instructions and data.

Trace four loads on that single memory with a $2\text{ ns}$ clock: `lw $1, 100($0)`, `lw $2, 200($0)`, `lw $3, 300($0)`, and `lw $4, 400($0)`. In the 6 to 8 ns slot, `lw $1` is in its 4th stage (`Data access`), reading data from memory. In the exact same 6 to 8 ns slot, `lw $4` is in its 1st stage (`Instruction fetch`), trying to read its instruction from memory. A single memory with one read port cannot serve both reads at once.

{{fig:l18a-structural-memory}} marks this clash on the four-load timeline of [Slide 8](#slide:L18-8).

:::diagram l18a-structural-memory
Four pipelined load instructions sharing one single-port memory, showing the structural hazard between the first load Data access and the fourth load Instruction fetch at 6 to 8 ns.
:::

:::explain
The four rows show `lw $1` through `lw $4` starting 2 ns apart on a 2 ns clock. Read vertically down the shaded red column from 6 to 8 ns. Both `lw $1` Data access and `lw $4` Instr. fetch are highlighted in red and joined by a red double arrow, because both need the single memory port at once. Look at the 8 to 10 ns column as well: `lw $2` enters Data access there, so a fifth instruction could not fetch in that slot either.
:::

As [Slide 8](#slide:L18-8) concludes, MIPS was designed to be pipelined, so structural hazards are easy to avoid. Giving instruction fetch and data access separate memories (just as in the [single-cycle datapath](#l12-single-cycle-datapath-implementation)) removes this memory clash completely.

### Control Hazards, Solution 1: Stall {slides:L18-9} {#l18a-control-stall}

When a branch enters the pipeline, the fetch stage needs the next instruction address right away. Yet the branch has not finished checking its condition, creating a control hazard.

[Slide 9](#slide:L18-9) shows the first solution, stalling the pipeline, on `add $4, $5, $6`, `beq $1, $2, 40`, and `lw $3, 300($0)`. Note the key condition printed in green on [Slide 9](#slide:L18-9): the branch outcome is computed in the **ID stage** with added hardware. Under that condition, `beq` learns whether `$1` equals `$2` by the end of its ID stage (at $6\text{ ns}$), one cycle after fetch. The basic pipelined datapath built later in this chapter ([Slide 17](#slide:L18-17)) still decides branches in MEM. The extra ID-stage branch comparator is added in a later lecture on pipeline hazards, covered on the next study page.

Trace the timing with a $2\text{ ns}$ clock. `beq` is fetched in 2 to 4 ns and decoded in 4 to 6 ns. At $4\text{ ns}$, the processor does not yet know whether to fetch `lw $3, 300($0)` or jump to the target. So the pipeline stalls and inserts one bubble in the 4 to 6 ns slot. At $6\text{ ns}$, `beq` finishes ID, and `lw` fetches in 6 to 8 ns. The gap between the fetches of `beq` and `lw` is $4\text{ ns}$ instead of $2\text{ ns}$.

{{fig:l18a-control-stall}} shows this one-cycle branch stall from [Slide 9](#slide:L18-9).

:::diagram l18a-control-stall
Control hazard handled by stalling: one bubble sits between beq and lw while beq computes its outcome in ID, creating a 4 ns fetch gap.
:::

:::explain
The three rows show `add`, `beq`, and `lw` on a 2 ns clock. Follow the 4 to 6 ns slot: `beq` is in its blue Reg box deciding the branch, while `lw` waits behind a grey bubble before starting Instr. fetch at 6 ns. Find the red double arrow under `beq` and the bubble: it spans 4 ns from 2 ns to 6 ns, showing 1 extra cycle lost on the branch.
:::

Stalling is simple, yet expensive: it loses 1 clock cycle on every branch, whether the branch is taken or not taken.

### Solution 2: Predict Branch Not Taken {slides:L18-10} {#l18a-predict-not-taken}

Waiting on every branch wastes a cycle whenever the branch is not taken. Instead of waiting, the processor can guess the outcome and keep fetching.

In **predict branch not taken** (written **predict branch-not-taken** on [Slide 10](#slide:L18-10)), the fetch stage assumes the branch will fall through and immediately fetches `PC + 4`. If the guess is right when `beq` finishes ID, execution continues with zero lost cycles. If the branch is actually taken, the hardware throws away (**flushes**, written "undo (=flush) lw" on [Slide 10](#slide:L18-10)) the wrongly fetched instruction by turning it into bubbles, and fetches the branch target instead.

[Slide 10](#slide:L18-10) compares both outcomes for `beq $1, $2, 40`, with fall-through instruction `lw $3, 300($0)` and branch target `or $7, $8, $9`:

| Outcome | Instruction fetched at $4\text{ ns}$ | Fetch gap after `beq` | Cycles lost |
| :- | :- | :-: | :-: |
| Prediction success (not taken) | `lw $3, 300($0)` runs normally | $2\text{ ns}$ | $0$ |
| Prediction failure (taken) | `lw` is flushed (five bubbles); `or $7, $8, $9` fetches at $6\text{ ns}$ | $4\text{ ns}$ | $1$ |

{{fig:l18a-predict-not-taken}} redraws both panels of [Slide 10](#slide:L18-10).

:::diagram l18a-predict-not-taken
Predict branch not taken: zero penalty when not taken (top), versus flushing lw into bubbles and fetching the target or when taken (bottom).
:::

:::explain
The top panel shows prediction success when the branch is not taken, and the bottom panel shows prediction failure when the branch is taken. Compare the 4 to 6 ns slot in both panels. In the top panel, `lw` fetches at 4 ns and continues cleanly; in the bottom panel, the flushed `lw` row becomes five grey bubbles, and the blue target `or $7, $8, $9` starts fetching at 6 ns. Check the fetch gap arrows: the green 2 ns arrow means 0 cycles lost, while the red 4 ns arrow means 1 cycle lost.
:::

:::widget pipeline-diagram preset=l18-10
Switch `taken` from 1 to 0 and watch the flushed row turn back into a normal `lw` with zero lost cycles.
:::

Do not assume prediction adds overhead when the guess is right: a right guess never flushes anything, so it costs 0 cycles. Only a misprediction pays the 1-cycle flush penalty.

### Solution 3: Delayed Branch {slides:L18-11} {#l18a-delayed-branch}

Both stalling and wrong-guess flushing leave an empty cycle right after a branch. A third approach turns that cycle into useful work by changing the instruction set rule.

In a **delayed branch**, the instruction sitting immediately after the branch always executes, and the branch takes effect one instruction later. That position right after the branch is called the **branch delay slot** (Slide 11 writes **delayed branch slot**). It is the compiler's job to move an instruction into that slot whose execution does not depend on the branch outcome. As [Slide 11](#slide:L18-11) notes, MIPS uses this rule.

On [Slide 11](#slide:L18-11), the compiler moves `add $4, $5, $6` from before the branch into the slot right after `beq $1, $2, 40`, followed by `lw $3, 300($0)`. Moving `add` there is legal for two reasons. First, `add` reads `$5` and `$6` and writes `$4`, whereas `beq` reads `$1` and `$2`, so they share no registers. Second, `add` originally ran before `beq`, so it must run whether the branch is taken or not. While `add` fetches in 2 to 4 ns, `beq` decides its outcome in ID, so the third instruction fetches at $4\text{ ns}$ with zero bubbles.

{{fig:l18a-delayed-branch}} shows this bubble-free schedule from [Slide 11](#slide:L18-11).

:::diagram l18a-delayed-branch
Delayed branch schedule: add fills the branch delay slot right after beq, keeping fetches 2 ns apart with no bubble.
:::

:::explain
The three rows show `beq`, `add` in the branch delay slot, and `lw` on a 2 ns clock. Follow the Instr. fetch boxes at 0 ns, 2 ns, and 4 ns: each green arrow between consecutive fetches spans 2 ns, with no grey bubble anywhere. Notice that `add`'s green Instr. fetch box runs while `beq` moves into its Reg stage, so `beq`'s outcome is ready before the third instruction fetches.
:::

The table below compares all three control-hazard solutions under the Slide 9 to 11 assumption (branch decided in ID):

| Solution | Cycles lost (taken) | Cycles lost (not taken) | Who does the work |
| :- | :-: | :-: | :- |
| Stall | $1$ | $1$ | Hardware |
| Predict branch not taken | $1$ | $0$ | Hardware |
| Delayed branch (slot filled) | $0$ | $0$ | Compiler and instruction set rule |

One addition outside the slides: if the compiler cannot find an independent instruction to fill the branch delay slot, it places a do-nothing `nop` instruction there, which costs 1 cycle just like a stall. With the branch decided in ID, each branch costs at most 1 cycle here, and a filled delay slot removes even that cycle.

### Data Hazards and Forwarding {slides:L18-12} {#l18a-data-forwarding}

Programs constantly pass results from one instruction to the next. A data hazard happens when an instruction needs a register value that an earlier instruction has not yet written back to the register file.

[Slide 12](#slide:L18-12) introduces a compact diagram notation for tracing data hazards. Each instruction passes left to right through five stage symbols: `IF` for instruction memory, `ID` for register read, `EX` for the ALU, `MEM` for data memory, and `WB` for register write. Shading indicates use: the **left half shaded** means a **write**, and the **right half shaded** means a **read**. For `add $s0, $t0, $t1`, the five symbols behave as follows:

| Stage symbol | Hardware action for `add $s0, $t0, $t1` | Shading |
| :- | :- | :- |
| `IF` | Reads instruction memory | Right half shaded |
| `ID` | Reads `$t0` and `$t1` from the register file | Right half shaded |
| `EX` | Computes `$t0 + $t1` in the ALU | Fully shaded |
| `MEM` | Does not access data memory | Unshaded |
| `WB` | Writes `$s0` into the register file | Left half shaded |

Now trace `add $s0, $t0, $t1` followed immediately by `sub $t2, $s0, $t3` on a $2\text{ ns}$ clock:

1. `add` computes the new sum for `$s0` during `EX` (4 to 6 ns), so the value exists at the ALU output at **$6\text{ ns}$**.
2. `add` does not write `$s0` into the register file until `WB` (8 to 10 ns).
3. `sub` starts one cycle later, so it needs `$s0` at the start of its `EX` stage at **$6\text{ ns}$**.
4. Waiting for `add`'s `WB` stage would require sending `$s0` backward in time from $8\text{ ns}$ to $6\text{ ns}$ (the red arrow on [Slide 12](#slide:L18-12)), which is impossible.

Hardware solves this without stalling because the sum already exists at the end of `add`'s `EX` stage at $6\text{ ns}$. Extra wires route that ALU output directly to the ALU input of `sub` at $6\text{ ns}$ (the green arrow). Passing a computed result straight from an earlier stage to a later instruction's ALU input instead of waiting for `WB` is called **forwarding** (also called **bypassing**, an addition to the slide's name).

{{fig:l18a-forwarding}} redraws [Slide 12](#slide:L18-12), contrasting the impossible backward path without forwarding against the valid forwarding path.

:::diagram l18a-forwarding
Data hazard between add and sub: waiting for WB requires a backward red arrow (8 ns to 6 ns), whereas green forwarding delivers the sum from EX to EX at 6 ns.
:::

:::explain
The two rows show `add $s0, $t0, $t1` above `sub $t2, $s0, $t3` on a 2 ns clock; right-half blue shading marks a read, left-half blue shading marks a write, and a fully shaded ALU marks execution. Look at the red arrow leaving `add`'s WB stage at 8 ns and pointing backward to `sub`'s EX input at 6 ns: data cannot travel backward in time. Now follow the green arrow leaving the right side of `add`'s EX stage at 6 ns straight down to `sub`'s EX input at 6 ns: forwarding delivers `$s0` right on time with zero stalls.
:::

:::widget pipeline-diagram preset=l18-12
Set `forward` to 0 and watch 2 stall cycles appear while `sub` waits for `add` to write `$s0` in WB. The widget assumes register writes finish in the first half of a cycle and reads happen in the second half.
:::

Notice the exact wording on [Slide 12](#slide:L18-12): "Forward data **if possible**." Forwarding eliminates stalls for ALU-to-ALU dependences, yet it cannot cure every data hazard.

### The Load-Use Data Hazard {slides:L18-13} {#l18a-load-use}

Some instructions produce their result later than `EX`. A load (`lw`) uses `EX` only to add the base register and offset; it does not read the loaded word from data memory until the end of `MEM`.

Trace [Slide 13](#slide:L18-13)'s pair on a $2\text{ ns}$ clock: `lw $s0, 20($t1)` followed immediately by `sub $t2, $s0, $t3`.

1. `lw` reads the word from data memory during `MEM` (6 to 8 ns), so the new value of `$s0` exists only at **$8\text{ ns}$**.
2. `sub` enters `EX` at **$6\text{ ns}$** and needs `$s0` at that moment.
3. Even forwarding directly from the end of `lw`'s `MEM` stage would have to travel backward in time from $8\text{ ns}$ to $6\text{ ns}$, which hardware cannot do.

When an instruction immediately after a load uses the register that the load is filling, the conflict is called a **load-use data hazard**. Forwarding alone is not enough to resolve it.

{slides:L18-14}

[Slide 14](#slide:L18-14) shows the hardware fix: insert a **one-stage stall** (a row of bubbles) between `lw` and `sub`. That 1-cycle delay pushes `sub`'s `EX` stage from 6 to 8 ns out to 8 to 10 ns. Now the loaded word is ready at the end of `lw`'s `MEM` stage ($8\text{ ns}$), and forwarding sends it straight into `sub`'s `EX` input at $8\text{ ns}$.

{{fig:l18a-load-use}} combines both panels of [Slide 14](#slide:L18-14), which builds directly on [Slide 13](#slide:L18-13).

:::diagram l18a-load-use
Load-use data hazard between lw and sub: impossible backward path without a stall (top), and valid MEM-to-EX forwarding after one bubble (bottom).
:::

:::explain
The top panel shows `lw` followed directly by `sub`, and the bottom panel inserts a grey bubble row between them. In the top panel, follow the red arrow from the right edge of `lw`'s MEM stage at 8 ns backward to `sub`'s EX input at 6 ns: no wire can send data backward in time. In the bottom panel, find `sub`'s EX stage shifted right to 8 to 10 ns: the green arrow now drops straight from `lw`'s MEM output at 8 ns to `sub`'s EX input at 8 ns.
:::

:::widget pipeline-diagram preset=l18-13
Find the clock cycle in which `sub` repeats its ID stage while the pipeline inserts one bubble into EX.
:::

:::pitfall Two common mistakes with data hazards {#l18a-data-hazard-pitfall}
- **Assuming every data dependence causes a stall.** Seeing `$s0` written by one instruction and read by the next tempts students to add a stall automatically. In `add $s0, $t0, $t1` followed by `sub $t2, $s0, $t3`, EX-to-EX forwarding handles the dependence with **0 stalls**.
- **Assuming every load causes a stall.** A load causes a load-use stall only when the **immediately following** instruction uses the loaded register. If an independent instruction sits between `lw` and the instruction that reads `$s0`, the loaded value is already ready when the reader reaches `EX`, so there are **0 stalls**.
:::

### Reordering Code to Avoid a Stall {slides:L18-15} {#l18a-reorder-code}

A load-use stall wastes 1 cycle whenever the consumer sits right after the load. When independent instructions are available nearby, the compiler can reorder the instructions to fill that slot with useful work instead of a bubble.

**Given.** [Slide 15](#slide:L18-15) gives four instructions that swap two adjacent words in memory at addresses `0($t1)` and `4($t1)`:

```mips
lw $t0, 0($t1)
lw $t2, 4($t1)
sw $t2, 0($t1)
sw $t0, 4($t1)
```

**Find.** Which pair causes a load-use hazard, a stall-free reordering that performs the same swap, and the total clock cycles before and after reordering (with forwarding).

**Method.** Check whether any instruction right after a `lw` uses that load's destination register, reorder independent instructions to separate the load from its use, and count clock cycles using $k + (N - 1) + \text{stalls}$ ($k = 5$, $N = 4$).

1. **Find the load-use hazard.** `lw $t0, 0($t1)` is followed by `lw $t2, 4($t1)`, which reads `$t1`, not `$t0`: no hazard. `lw $t2, 4($t1)` is followed immediately by `sw $t2, 0($t1)`, which uses `$t2`: this is a load-use data hazard (labelled **Data hazard** on [Slide 15](#slide:L18-15)) costing **1 stall cycle**. `sw $t0, 4($t1)` uses `$t0` two instructions after `lw $t0`, so it causes 0 stalls.
2. **Check independence for reordering.** The two `sw` instructions write to two distinct addresses (`0($t1)` and `4($t1)`), and neither modifies `$t0`, `$t1`, or `$t2`. Swapping them produces the exact same memory state.
3. **Write the reordered code.** Interchange the two stores ([Slide 15](#slide:L18-15)'s **Reordered code**):

```mips
lw $t0, 0($t1)
lw $t2, 4($t1)
sw $t0, 4($t1)
sw $t2, 0($t1)
```

   Now `$t0` is used two instructions after `lw $t0`, and `$t2` is used two instructions after `lw $t2`: **0 stalls**.
4. **Count total cycles (with forwarding).** Use $5 + (4 - 1) + \text{stalls} = 5 + 3 + \text{stalls} = 8 + \text{stalls}$:
   - Original order: $8 + 1 = \mathbf{9\text{ cycles}}$.
   - Reordered code: $8 + 0 = \mathbf{8\text{ cycles}}$.

One point to note about [Slide 15](#slide:L18-15): the slide counts `sw $t2` immediately after `lw $t2` as a 1-cycle stall, matching the standard forwarding hardware (covered on the next study page) that forwards values only into the `EX` stage.

{{fig:l18a-reorder-code}} (these notes' own drawing, since [Slide 15](#slide:L18-15) shows code only) compares the schedules of both sequences across clock cycles (CC).

:::diagram l18a-reorder-code
Cycle-by-cycle schedules for Slide 15: original code takes 9 cycles due to one load-use bubble between the second lw and first sw (top), while reordered code finishes in 8 cycles (bottom).
:::

:::explain
The top grid schedules the original four instructions across clock cycles CC 1 to CC 9, and the bottom grid schedules the reordered four instructions across CC 1 to CC 8. Follow row 3 (`sw $t2, 0($t1)`) in the top grid: a grey bubble occupies CC 5, pushing its EX stage to CC 6 and the fourth instruction's WB to CC 9. In the bottom grid, `sw $t0, 4($t1)` sits in row 3 with no grey bubble anywhere, so the fourth instruction finishes WB in CC 8.
:::

**Check.** First confirm that both orders perform the same swap: `0($t1)` receives `$t2`, the old word from `4($t1)`, and `4($t1)` receives `$t0`, the old word from `0($t1)`. Second check the last instruction's finishing cycle in {{fig:l18a-reorder-code}}. In the original order, `sw $t0` enters IF at CC 5 after the 1-cycle stall and finishes WB at $5 + 4 = 9$. In the reordered code, `sw $t2` enters IF at CC 4 and finishes WB at $4 + 4 = 8$.

**Answer.** Interchanging the two `sw` instructions eliminates the load-use stall and cuts total time from **$9\text{ cycles}$** to **$8\text{ cycles}$**.

:::widget pipeline-diagram preset=l18-15a
Compare this 9-cycle trace against [the reordered code](#try:pipeline-diagram?preset=l18-15b) and verify that the stall disappears and total cycles drop to 8.
:::

To carry away from this section: structural hazards are prevented by separate hardware, and control hazards cost at most 1 cycle here. Data hazards are resolved by forwarding except load-use, which costs one stall unless code reordering separates the load from its use.

{slides:L18-8}

:::question Structural stalls on a single-port memory {#l18a-q-single-memory}
Consider the four load instructions from [Slide 8](#slide:L18-8) (`lw $1, 100($0)`, `lw $2, 200($0)`, `lw $3, 300($0)`, `lw $4, 400($0)`) running on a 5-stage pipeline that has only one memory with a single read port shared between `IF` and `MEM`. Assume the hardware gives `MEM` priority and delays a conflicting `IF` until the memory is free.

- **(a)** In which clock cycles is the memory busy serving data accesses (`MEM`)?
- **(b)** In which clock cycle is `lw $4` finally fetched?
- **(c)** How many total clock cycles do the four loads take, and how does that compare with separate instruction and data memories?
- **(d)** How many clock cycles would four `add` instructions take on the same single-port memory?
:::

:::solution
**Given.** Four `lw` instructions starting at cycle 1; one shared single-port memory; `MEM` has priority over `IF`; ideal 5-stage pipeline otherwise.

**Find.** (a) Cycles when memory serves `MEM`. (b) Fetch cycle of `lw $4`. (c) Total cycles for four `lw` instructions versus separate memories. (d) Total cycles for four `add` instructions on the same single memory.

**Method.** Trace each instruction cycle by cycle, holding back any `IF` that falls in a cycle where an earlier `lw` is in `MEM`.

**(a) Cycles busy with data access.**

1. `lw $1` fetches in cycle 1, so its stages are IF 1, ID 2, EX 3, **MEM 4**, WB 5.
2. `lw $2` fetches in cycle 2 (no `lw` is in MEM yet), so its stages are IF 2, ID 3, EX 4, **MEM 5**, WB 6.
3. `lw $3` fetches in cycle 3 (no `lw` is in MEM yet), so its stages are IF 3, ID 4, EX 5, **MEM 6**, WB 7.
4. Thus the single memory is busy serving data reads in cycles **4, 5, and 6**.

**(b) Fetch cycle of `lw $4`.**

1. `lw $4` tries to fetch in cycles 4, 5, and 6, and is blocked in turn by `lw $1`, `lw $2`, and `lw $3` in `MEM`.
2. The first free cycle is **cycle 7**, so `lw $4` is fetched in **cycle 7**.

**(c) Total cycles for four loads versus separate memories.**

1. From cycle 7, `lw $4` proceeds without conflict: IF 7, ID 8, EX 9, MEM 10, WB 11. Total is **$11\text{ cycles}$**.
2. With separate instruction and data memories, there are 0 stalls: $5 + (4 - 1) = 5 + 3 = \mathbf{8\text{ cycles}}$.
3. The shared memory adds $11 - 8 = \mathbf{3\text{ stall cycles}}$.

**(d) Four `add` instructions on the same single memory.**

1. An `add` instruction never reads or writes data memory during `MEM`, so `MEM` never conflicts with `IF`.
2. The four `add` instructions fetch in cycles 1, 2, 3, and 4, and the fourth finishes WB in $5 + (4 - 1) = 5 + 3 = \mathbf{8\text{ cycles}}$.

**Check.** Count blocked cycles directly: `lw $4` is delayed in exactly 3 cycles (cycles 4, 5, and 6), and adding 3 stalls to the ideal 8 cycles gives $8 + 3 = 11$ cycles, matching part (c).

**Answer.** (a) Cycles **4, 5, and 6**. (b) **Cycle 7**. (c) **$11\text{ cycles}$** on the single memory versus **$8\text{ cycles}$** with separate memories (3 extra cycles). (d) **$8\text{ cycles}$**, because `add` never accesses data memory.
:::

{slides:L18-11}

:::question Comparing control-hazard schemes on a 10-iteration loop {#l18a-q-branch-loop}
A loop consists of 5 instructions: 4 body instructions followed by a `beq` that jumps back to the top of the loop. The loop runs 10 times (so `beq` is taken 9 times and not taken on the 10th iteration), and one `add` instruction follows the loop. Assume branches are decided in `ID` (1-cycle penalty on a stall or wrong prediction) and there are no data or structural hazards. Find the total clock cycles until the trailing `add` leaves `WB` under:

- **(a)** Stall on every branch.
- **(b)** Predict branch not taken.
- **(c)** Delayed branch, with one of the 4 loop-body instructions moved safely into the branch delay slot.
:::

:::solution
**Given.** 5 instructions per loop iteration; 10 iterations with 9 branches taken and 1 not taken; 1 trailing `add`; branch decided in `ID` with a 1-cycle penalty; 5-stage pipeline; no other hazards.

**Find.** Total clock cycles until the trailing `add` finishes `WB` for (a) stall, (b) predict not taken, and (c) delayed branch.

**Method.** Count total executed instructions $N$, compute the stall-free base cycles $5 + (N - 1)$, and add the control-hazard penalty cycles for each scheme.

1. **Executed instructions ($N$).** Ten iterations of 5 instructions plus 1 trailing `add`: $10 \times 5 + 1 = 50 + 1 = \mathbf{51\text{ instructions}}$.
2. **Stall-free base cycles.** $5 + (51 - 1) = 5 + 50 = \mathbf{55\text{ cycles}}$.

**(a) Stall on every branch.**

1. `beq` executes 10 times, costing 1 stall cycle each time: $10 \times 1 = 10\text{ stall cycles}$.
2. Total cycles: $55 + 10 = \mathbf{65\text{ cycles}}$.

**(b) Predict branch not taken.**

1. The 9 taken branches are wrong guesses costing 1 flush cycle each, and the 1 not-taken branch costs 0 cycles: $9 \times 1 + 1 \times 0 = 9 + 0 = 9\text{ penalty cycles}$.
2. Total cycles: $55 + 9 = \mathbf{64\text{ cycles}}$.

**(c) Delayed branch with filled slot.**

1. Moving one of the 4 loop instructions into the delay slot leaves the total instruction count unchanged at 51, because that instruction still executes once per iteration, including the exit iteration.
2. Every branch now incurs 0 stall cycles: $55 + 0 = \mathbf{55\text{ cycles}}$.

**Check.** Count the cycle when the trailing `add` enters `IF` iteration by iteration:

- Under stall (fetch): each of the 10 iterations takes $5 + 1 = 6$ fetch cycles, so `add` fetches in cycle $10 \times 6 + 1 = 60 + 1 = 61$.
- Under stall (completion): `add` finishes `WB` 4 cycles later, at $61 + 4 = 65$.
- Under predict not taken (fetch): 9 taken iterations take $9 \times 6 = 54$ fetch cycles and the 10th takes 5, so `add` fetches in cycle $54 + 5 + 1 = 60$.
- Under predict not taken (completion): `add` finishes `WB` at $60 + 4 = 64$.
- Under delayed branch (fetch): 10 iterations take $10 \times 5 = 50$ fetch cycles, so `add` fetches in cycle $50 + 1 = 51$.
- Under delayed branch (completion): `add` finishes `WB` at $51 + 4 = 55$.

All three match.

**Answer.** (a) **$65\text{ cycles}$** with stall. (b) **$64\text{ cycles}$** with predict branch not taken, because loop-back branches are taken on almost every iteration. (c) **$55\text{ cycles}$** with a filled delayed branch slot.
:::

{slides:L18-14}

:::question Tracing a mixed chain of data hazards with forwarding {#l18a-q-find-hazards}
Consider this four-instruction sequence running on a 5-stage pipeline with forwarding:

```mips
lw  $t1, 0($t0)
add $t2, $t1, $t3
sub $t4, $t2, $t5
sw  $t4, 8($t0)
```

- **(a)** List every register data dependence between instructions in the sequence.
- **(b)** State whether each dependence is solved by forwarding alone (0 stalls) or requires a 1-cycle stall plus forwarding.
- **(c)** Find the total number of clock cycles to finish all four instructions, and show the cycle of each stage for every instruction.
:::

:::solution
**Given.** Four instructions (`lw`, `add`, `sub`, `sw`) on a 5-stage pipeline with forwarding.

**Find.** (a) Every register data dependence. (b) Forwarding versus stall handling for each. (c) Total clock cycles and stage-by-cycle schedule.

**Method.** Match each register written by an earlier instruction against the registers read by later instructions, classify each pair as load-use or ALU-producer, and trace the schedule cycle by cycle.

**(a) Register data dependences.**

1. **`$t1` from `lw` to `add`:** `lw` writes `$t1`, and `add` reads `$t1` right after.
2. **`$t2` from `add` to `sub`:** `add` writes `$t2`, and `sub` reads `$t2` right after.
3. **`$t4` from `sub` to `sw`:** `sub` writes `$t4`, and `sw` reads `$t4` (the word to store) right after.
4. Note that `$t0` is only read, never written, so `$t0` creates no dependence.

**(b) Forwarding or stall for each dependence.**

1. **`lw` to `add` (`$t1`):** load-use data hazard, because `lw` produces `$t1` at the end of `MEM`, not `EX`. Requires **1 stall cycle plus MEM-to-EX forwarding**.
2. **`add` to `sub` (`$t2`):** ALU-to-ALU dependence. `add` produces `$t2` at the end of `EX`, so **EX-to-EX forwarding** resolves it with **0 stalls**.
3. **`sub` to `sw` (`$t4`):** ALU-to-store dependence. `sub` produces `$t4` at the end of `EX`, so **EX-to-EX forwarding** delivers `$t4` to `sw` with **0 stalls**.

**(c) Total cycles and stage schedule.**

Start `lw` in CC 1 (IF 1 to WB 5). Start `add` in CC 2; it enters ID in CC 3, repeats ID in CC 4 for the load-use stall, and enters EX in CC 5 to receive `$t1` forwarded from `lw`'s MEM stage. The full trace is:

| Instruction | IF | ID | EX | MEM | WB | Why |
| :- | :-: | :-: | :-: | :-: | :-: | :- |
| `lw $t1, 0($t0)` | 1 | 2 | 3 | 4 | 5 | No prior dependence; produces `$t1` at end of CC 4 |
| `add $t2, $t1, $t3` | 2 | 3, 4 | 5 | 6 | 7 | Load-use stall in CC 4; MEM-to-EX forward of `$t1` into CC 5 |
| `sub $t4, $t2, $t5` | 3, 4 | 5 | 6 | 7 | 8 | Held in IF during CC 4 stall; EX-to-EX forward of `$t2` into CC 6 |
| `sw $t4, 8($t0)` | 5 | 6 | 7 | 8 | 9 | Fetches after stall clears; EX-to-EX forward of `$t4` into CC 7 |

Total cycles from the count rule: $5 + (4 - 1) + 1 = 5 + 3 + 1 = \mathbf{9\text{ cycles}}$.

**Check.** Confirm every forwarding transfer moves forward in time: `$t1` leaves MEM at end of CC 4 and enters EX at start of CC 5; `$t2` leaves EX at end of CC 5 and enters EX at start of CC 6; `$t4` leaves EX at end of CC 6 and enters EX at start of CC 7. The last instruction (`sw`) leaves `WB` in CC 9, matching the formula.

**Answer.** (a) Three dependences: `$t1` (`lw` to `add`), `$t2` (`add` to `sub`), and `$t4` (`sub` to `sw`). (b) `$t1` needs **1 stall plus forwarding**; `$t2` and `$t4` need **forwarding only** (0 stalls). (c) **$9\text{ cycles}$** total.
:::

{slides:L18-15}

:::question Reordering a seven-instruction sequence to remove two stalls {#l18a-q-reorder-loads}
Consider the following 7-instruction sequence running on a 5-stage pipeline with forwarding (assume `$t0` is unchanged throughout):

```mips
lw  $t1, 0($t0)
lw  $t2, 4($t0)
add $t3, $t1, $t2
sw  $t3, 12($t0)
lw  $t4, 8($t0)
add $t5, $t1, $t4
sw  $t5, 16($t0)
```

- **(a)** Find all load-use stalls and the total cycles for the original sequence.
- **(b)** Reorder the instructions so that every load-use stall disappears while keeping the exact same program result.
- **(c)** Find the new cycle count and how many cycles the reordering saves.
:::

:::solution
**Given.** Seven instructions ($N = 7$) on a 5-stage pipeline ($k = 5$) with forwarding; five distinct memory offsets (`0`, `4`, `8`, `12`, `16`) from the fixed base register `$t0`.

**Find.** (a) Original stalls and cycles. (b) Stall-free valid reordering. (c) New cycles and cycles saved.

**Method.** Inspect every instruction directly after a `lw` for a load-use dependence, move an independent load upward across unrelated instructions, and compute $5 + (N - 1) + \text{stalls}$.

**(a) Original stalls and cycles.**

1. `lw $t1` is followed by `lw $t2` (no `$t1` use): 0 stalls.
2. `lw $t2` is followed directly by `add $t3, $t1, $t2` (uses `$t2`): **1 load-use stall**.
3. `add $t3` to `sw $t3`: ALU-to-store forwarding, 0 stalls.
4. `lw $t4` is followed directly by `add $t5, $t1, $t4` (uses `$t4`): **1 load-use stall**.
5. `add $t5` to `sw $t5`: ALU-to-store forwarding, 0 stalls.
6. Total stalls: $1 + 1 = \mathbf{2\text{ stalls}}$.
7. Total cycles: $5 + (7 - 1) + 2 = 5 + 6 + 2 = \mathbf{13\text{ cycles}}$.

**(b) Reordered code.**

Move `lw $t4, 8($t0)` upward into position 3, right after `lw $t2, 4($t0)`:

```mips
lw  $t1, 0($t0)
lw  $t2, 4($t0)
lw  $t4, 8($t0)
add $t3, $t1, $t2
sw  $t3, 12($t0)
add $t5, $t1, $t4
sw  $t5, 16($t0)
```

This move is legal for three reasons: `lw $t4, 8($t0)` reads address `8($t0)`, which `sw $t3, 12($t0)` never writes; it writes `$t4`, which neither `add $t3` nor `sw $t3` reads; and it reads `$t0`, which never changes.

**(c) New cycle count and savings.**

1. With 0 stalls, total cycles $= 5 + (7 - 1) + 0 = 5 + 6 = \mathbf{11\text{ cycles}}$.
2. Cycles saved $= 13 - 11 = \mathbf{2\text{ cycles}}$.

**Check.** Measure the instruction distance from each load to its first use in the reordered code: `$t1` moves from line 1 to line 4, distance 3; `$t2` moves from line 2 to line 4, distance 2; `$t4` moves from line 3 to line 6, distance 3. Every load-to-use distance is at least 2, confirming 0 load-use stalls.

**Answer.** (a) **2 load-use stalls** and **$13\text{ cycles}$**. (b) Move `lw $t4, 8($t0)` to line 3. (c) **$11\text{ cycles}$**, saving **$2\text{ cycles}$**.
:::

## Building the Pipelined Datapath {slides:L18-16} {#l18a-pipelined-datapath}

Turning pipelining into real hardware starts from the single-cycle datapath. We partition its components across five stages and place internal registers between those stages so five instructions can run at once.

### The Five Stages on the Single-Cycle Datapath {slides:L18-16} {#l18a-five-stages}

Recall from [Multicycle Datapath Implementation](#l14-multicycle-datapath-implementation) and [Slide 16](#slide:L18-16) that MIPS instruction execution divides into five steps in order:

1. `IF`: Instruction Fetch and PC Increment.
2. `ID`: Instruction Decode and Register Read.
3. `EX`: Execution or calculate address.
4. `MEM`: Memory access.
5. `WB`: Write result into register.

[Slide 16](#slide:L18-16) contrasts the single-cycle processor with the pipelined goal; adding the multicycle processor shows all three designs side by side:

| Design | Steps per clock cycle | Hardware per step | How often a new instruction starts |
| :- | :- | :- | :- |
| Single-cycle | All 5 steps in 1 cycle | Dedicated hardware per step | Once per long cycle |
| Multicycle | 1 step per cycle | Shared hardware (one memory, one ALU) | Only after the previous instruction finishes (3 to 5 cycles) |
| Pipelined | 1 step per cycle | Keeps the dedicated hardware per step | Aims for 1 new instruction every cycle |

{slides:L18-17}

[Slide 17](#slide:L18-17) takes the single-cycle datapath with control and slices it with vertical blue lines into the five stages. Each functional unit sits in the stage that uses it: `PC`, `Instruction memory`, and the `PC + 4` adder in `IF`; `Registers` and `Sign-extend` in `ID`; `Shift left 2`, the branch adder, `ALUSrc` multiplexer, and `ALU` in `EX`; `Data memory` in `MEM`; and the `MemtoReg` multiplexer in `WB`. Notice the red circle around the `PCSrc` multiplexer in `MEM` and the arrow moving it back to `IF`, where the `PC` input multiplexer belongs.

{slides:L18-18}

[Slide 18](#slide:L18-18) redraws this five-stage cut in simplified block form, dropping control wires to highlight the data flow. The table below maps Slide 18's short port labels to the full names used on earlier slides:

| Short label on Slide 18 | Full meaning |
| :- | :- |
| `ADDR`, `RD`, `WD` | Address, Read data, Write data (WD) |
| `RN1`, `RN2`, `WN` | Read register 1, Read register 2, Write register number (WN) |
| `RD1`, `RD2` | Read data 1, Read data 2 |
| `EXTND`, `<<2` | Sign-extend, Shift left 2 |

{{fig:l18a-five-stages}} redraws the five-stage partition of [Slide 17](#slide:L18-17) and [Slide 18](#slide:L18-18), highlighting the two wires that run right to left.

:::diagram l18a-five-stages
The single-cycle datapath sliced into five stages (IF, ID, EX, MEM, WB), with the two right-to-left feedback paths drawn in red.
:::

:::explain
The five vertical bands separate the datapath into IF, ID, EX, MEM, and WB from left to right. Follow the main data wires moving left to right from PC through Instr. Memory, Reg. File, ALU, Data Memory, and the WB multiplexer. Find the two red paths that run right to left. The top red wire carries the branch target from the EX branch adder back to the PC multiplexer in IF, and the bottom red wire carries the WB multiplexer output back to the Reg. File's WD input in ID.
:::

### Pipeline Registers {slides:L18-19} {#l18a-pipeline-registers}

Slicing the datapath into five bands lets five instructions run at once, yet it creates a storage problem. When instruction 1 moves from `IF` into `ID` on cycle 2, `IF` fetches instruction 2 and overwrites the outputs of Instruction Memory and the `PC + 4` adder. Without storage between stages, instruction 1 would lose its instruction word and `PC + 4` before `ID` could use them.

[Slide 19](#slide:L18-19) gives the answer: place a **pipeline register** between every pair of neighbouring stages. Each pipeline register captures all values produced by its left stage at the end of one cycle and holds them steady for its right stage during the next cycle. The four registers are named after the two stages they separate: **`IF/ID`**, **`ID/EX`**, **`EX/MEM`**, and **`MEM/WB`**.

Do not confuse pipeline registers with programmer-visible registers like `$t0` or `$s0`. Pipeline registers are internal hardware latches written automatically on every clock edge, just like `IR`, `MDR`, `A`, `B`, and `ALUOut` in the [multicycle datapath](#l14-multicycle-datapath-implementation).

{slides:L18-20}

Each pipeline register must be wide enough to hold every data signal crossing its stage boundary. [Slide 20](#slide:L18-20) prints the four data widths ($64$, $128$, $97$, and $64$ bits); the table below derives every one of them.

**Given.** Data values crossing each boundary on [Slide 20](#slide:L18-20): every data bus and address is $32$ bits wide, and the ALU `Zero` output is $1$ bit wide.

**Find.** The total data bit width of `IF/ID`, `ID/EX`, `EX/MEM`, and `MEM/WB`.

**Method.** Sum the widths of all data wires entering each pipeline register from its left stage.

| Pipeline register | Data fields held (with bit widths) | Width (bits) $= \text{sum of fields}$ |
| :- | :- | :-: |
| `IF/ID` | Instruction ($32$), `PC + 4` ($32$) | $32 + 32 = \mathbf{64}$ |
| `ID/EX` | `PC + 4` ($32$), `RD1` ($32$), `RD2` ($32$), sign-extended immediate ($32$) | $32 + 32 + 32 + 32 = \mathbf{128}$ |
| `EX/MEM` | Branch target ($32$), `Zero` ($1$), ALU result ($32$), `RD2` ($32$) | $32 + 1 + 32 + 32 = \mathbf{97}$ |
| `MEM/WB` | Data memory `RD` ($32$), ALU result ($32$) | $32 + 32 = \mathbf{64}$ |

**Check.** Compare the four totals against the printed widths on [Slide 20](#slide:L18-20): `IF/ID` $= 64$, `ID/EX` $= 128$, `EX/MEM` $= 97$, and `MEM/WB` $= 64$. Every width matches. These counts cover data wires only; control bits are added in the [second half of the lecture](#l18b-pipelined-architecture).

{{fig:l18a-pipeline-registers}} shows the pipelined datapath of [Slide 20](#slide:L18-20) with the four tall pipeline registers and their data widths.

:::diagram l18a-pipeline-registers
The five-stage pipelined datapath with tall pipeline registers IF/ID (64 bits), ID/EX (128 bits), EX/MEM (97 bits), and MEM/WB (64 bits) placed between stages.
:::

:::explain
The four tall blue-outlined vertical bars are the pipeline registers separating IF, ID, EX, MEM, and WB. Read each bar's green bit width printed near its top: 64 bits for IF/ID, 128 bits for ID/EX, 97 bits for EX/MEM, and 64 bits for MEM/WB. Count the four wires entering the left side of EX/MEM to confirm its 97-bit width. Three 32-bit buses (branch target, ALU result, and RD2) plus the 1-bit Zero flag, labelled Z, add up to 97 bits.
:::

{slides:L18-21}

[Slide 21](#slide:L18-21) highlights the two right-to-left wires in red and asks: *"Only data flowing right to left may cause hazard..., why?"*

Values flowing **left to right** move into the next pipeline register together with their own instruction. So left-to-right data never interferes with an older or younger instruction. By contrast, a wire flowing **right to left** sends a result from an **older** instruction (further right) back into an earlier stage where a **younger** instruction is already running:

1. **Bottom right-to-left wire (`WB` to Register File in `ID`):** causes **data hazards**. For example, `add $s0, $t0, $t1` does not write `$s0` back to the Register File until `WB`, while a younger `sub` reading `$s0` has already passed through `ID` one, two, or three cycles earlier.
2. **Top right-to-left wire (`EX/MEM` branch target to `PC` multiplexer in `IF`):** causes **control hazards**. The branch target updates `PC` only when the branch reaches `MEM`, after younger instructions have already entered `IF`, `ID`, and `EX`.

To carry away from this section: pipeline registers isolate the five stages so five instructions advance side by side. Meanwhile, the two right-to-left paths are the exact source of data and control hazards.

## Load and Store, Stage by Stage {slides:L18-22} {#l18a-load-store-stages}

Tracing one `lw` and one `sw` stage by stage shows how pipeline registers carry values forward. It also exposes a wiring bug that never existed in the single-cycle processor.

### A Load in Five Stages {slides:L18-22} {#l18a-load-stages}

Slides 22 to 26 show the hardware state of `lw` in each stage without concrete numbers. To make every wire concrete, we trace a specific load with our own values: `lw $s0, 20($t1)` at `PC = 0x0040 0000`. Here `$t1` is register 9 (`rs`) holding `1000`, the word at memory address `1020` holds `55`, and `$s0` is register 16 (`rt`).

Keep the half-shading rule from [Slide 12](#slide:L18-12) in mind as you read [Slides 22 to 26](#slide:L18-22). When a hardware unit or pipeline register is shaded on its right half, it is being read during that stage. When shaded on its left half, it is being written at the end of that stage.

{slides:L18-22..26}

:::steps Tracing lw $s0, 20($t1) across all five stages {#l18a-lw-steps}
Follow the active units and pipeline registers from cycle 1 to cycle 5.

1. **IF: fetch instruction and increment PC** ([Slide 22](#slide:L18-22), "IF for Load, Store, ..."). Instruction Memory is read at `PC = 0x0040 0000` (right half shaded) to fetch the 32-bit `lw` word. In parallel, the `IF` adder computes $\text{0x0040\,0000} + 4 = \mathbf{\text{0x0040\,0004}}$. Both the instruction word and `0x0040 0004` are written into the left half of `IF/ID`, and `0x0040 0004` also loops through the `PC` multiplexer to update `PC`.
2. **ID: decode and read registers** ([Slide 23](#slide:L18-23), "ID for Load, Store, ..."). `IF/ID` is read from its right half. The Register File reads `rs` (register 9, `$t1`), returning `1000`, and reads `rt`, which is register 16, `$s0`, whose old value `lw` ignores. `Sign-extend` widens the 16-bit offset `20` to 32 bits. `PC + 4` (`0x0040 0004`), Read data 1 (`1000`), Read data 2, and sign-extended `20` are written into the left half of `ID/EX`.
3. **EX: compute the effective address** ([Slide 24](#slide:L18-24)). `ID/EX` is read from its right half. The `ALUSrc` multiplexer selects the sign-extended immediate `20`, and the ALU computes the address $1000 + 20 = \mathbf{1020}$. The ALU result `1020` is written into the left half of `EX/MEM`.
4. **MEM: read data memory** ([Slide 25](#slide:L18-25)). `EX/MEM` supplies address `1020` from its right half. Data Memory reads the word at address `1020` (right half shaded), returning **`55`**, and writes `55` into the left half of `MEM/WB`.
5. **WB: write back to the register file** ([Slide 26](#slide:L18-26)). `MEM/WB` supplies `55` from its right half. The `MemtoReg` multiplexer selects `55` and sends it along the bottom wire to `Write data` on the Register File. The Register File (left half shaded) writes `55` into whichever register number sits on `Write register`.
:::

By the end of cycle 5, `lw` should have written **`55`** into register **`$s0`** (register 16).

{{fig:l18a-load-stages}} summarizes the five panels of [Slides 22 to 26](#slide:L18-22) side by side, shading each active unit and pipeline register half in blue.

:::diagram l18a-load-stages
Five compact stage panels for lw (IF through WB), showing active units and pipeline register read (right half) and write (left half) shading in blue.
:::

:::explain
Each panel represents one stage of `lw`, ordered 1 to 5 across the two rows. Blue shading marks active units: right half for read, left half for write, and full fill for combinational units like the ALU and the WB multiplexer. Watch the blue shading march right across the four pipeline register bars from panel to panel. Look at panel 5 (WB): the right half of MEM/WB supplies `55` through the blue multiplexer M, and the blue arrow loops back to the shaded left half of the Register File (RF).
:::

Notice the titles of [Slide 22](#slide:L18-22) and [Slide 23](#slide:L18-23): "IF for Load, Store, ..." and "ID for Load, Store, ...". Every instruction class performs the exact same work in `IF` and `ID`; instructions diverge only in `EX`, `MEM`, and `WB`.

### The Wrong Write Register and the Fix for the Load {slides:L18-26} {#l18a-write-register-bug}

Look closely at the `Write register` input of the Register File on [Slide 26](#slide:L18-26), where an orange callout warns: **Wrong register number**. Whose register number is actually arriving on that wire during cycle 5?

In the unfixed datapath, the `Write register` wire comes directly from `IF/ID`. By cycle 5, when `lw` is in `WB`, `IF/ID` no longer holds `lw` (which left `IF/ID` back in cycle 2). Instead, `IF/ID` holds the instruction fetched in cycle 4, which is currently in `ID`. As a result, `lw` writes its loaded word into a register named by that much later instruction instead of its own destination register.

Students sometimes assume that wire was already wrong in the single-cycle datapath. It was not. In a single-cycle processor, only one instruction occupies the datapath at a time, so the instruction word always matches the instruction doing the write. The bug appears only because pipelining overwrites `IF/ID` on every clock cycle.

{slides:L18-27}

[Slide 27](#slide:L18-27) ("Corrected Datapath for Load") fixes the bug by carrying the 5-bit destination register number along with the instruction through the pipeline registers. The 5-bit field leaves `IF/ID`, enters `ID/EX`, passes into `EX/MEM`, passes into `MEM/WB`, and only from `MEM/WB` loops back to the Register File's `Write register` port. Now the destination register number and the loaded data arrive at the Register File together in `WB`.

{{fig:l18a-write-register-fix}} contrasts the buggy `Write register` connection of [Slide 26](#slide:L18-26) with the pipelined 5-bit fix of [Slide 27](#slide:L18-27).

:::diagram l18a-write-register-fix
The write-register bug versus the fix: (a) Write register wired straight from IF/ID in red gives a later instruction's register number; (b) piping the 5-bit number through ID/EX, EX/MEM, and MEM/WB in green delivers lw's own destination in WB.
:::

:::explain
Panel (a) shows the buggy datapath and panel (b) shows the fixed datapath. In panel (a), locate the red circle on the red wire leaving IF/ID directly into the Register File: when an older instruction is in WB, that wire still carries the younger instruction in ID. In panel (b), follow the green 5-bit destination wire as it passes through ID/EX, EX/MEM, and MEM/WB before returning from MEM/WB to the Register File alongside Write data.
:::

### A Store in Five Stages {slides:L18-28} {#l18a-store-stages}

A store (`sw`) executes the exact same `IF` and `ID` stages as `lw` ([Slide 22](#slide:L18-22) and [Slide 23](#slide:L18-23)), then uses `EX`, `MEM`, and `WB` differently. To trace concrete values (these notes' own numbers), take `sw $s0, 24($t1)` with `$t1 = 1000` (`rs`) and `$s0 = 55` (`rt`). After `IF` and `ID`, `ID/EX` holds Read data 1 $= 1000$, Read data 2 $= 55$, and sign-extended offset $= 24$.

{slides:L18-28..30}

:::steps Tracing sw $s0, 24($t1) through EX, MEM and WB {#l18a-sw-steps}
IF and ID match lw; follow EX, MEM, and WB from cycle 3 to cycle 5.

1. **EX: calculate store address and pass store data** ([Slide 28](#slide:L18-28)). `ID/EX` is read from its right half. The `ALUSrc` multiplexer selects the offset `24`, and the ALU computes the store address: $1000 + 24 = \mathbf{1024}$. Both the address `1024` and Read data 2 (`55`, the value of `$s0`) are latched into the left half of `EX/MEM`, because `MEM` needs both.
2. **MEM: write data memory** ([Slide 29](#slide:L18-29)). `EX/MEM` supplies address `1024` and write data `55` from its right half. With its left half shaded for a write, Data Memory stores **`55`** at location `1024`.
3. **WB: do nothing** ([Slide 30](#slide:L18-30)). Nothing is shaded on [Slide 30](#slide:L18-30): a store writes no register, so `WB` performs no work.
:::

Because `sw` never writes the Register File, the write-register bug does not corrupt a register during a store. Every instruction that does write a register (`lw` and all R-type instructions) needs the pipelined destination register path.

### The Corrected Datapath for Every Instruction {slides:L18-31} {#l18a-corrected-datapath}

[Slide 31](#slide:L18-31) restates the write-register bug on the block-form datapath, warning that `WN` comes from a later instruction. That is the exact bug solved in [The Wrong Write Register and the Fix for the Load](#l18a-write-register-bug).

{slides:L18-32}

Passing that 5-bit destination register number through `ID/EX`, `EX/MEM`, and `MEM/WB` widens those three pipeline registers by $5$ bits each.

**Given.** The pre-fix data widths from [Slide 20](#slide:L18-20) (`IF/ID` $= 64$, `ID/EX` $= 128$, `EX/MEM` $= 97$, `MEM/WB` $= 64$ bits) and a 5-bit destination register number carried from `IF/ID` through `MEM/WB`.

**Find.** The updated bit widths of all four pipeline registers.

**Method.** Keep `IF/ID` unchanged (the 5-bit number is already inside the 32-bit instruction word) and add $5$ bits to each of the other three registers.

| Pipeline register | Previous width (bits) | New width (bits) $= \text{old} + 5$ (where added) |
| :- | :-: | :-: |
| `IF/ID` | $64$ | $\mathbf{64}$ (unchanged) |
| `ID/EX` | $128$ | $128 + 5 = \mathbf{133}$ |
| `EX/MEM` | $97$ | $97 + 5 = \mathbf{102}$ |
| `MEM/WB` | $64$ | $64 + 5 = \mathbf{69}$ |

**Check.** Compare all four numbers with the labels printed on [Slide 32](#slide:L18-32): `IF/ID` $= 64$, `ID/EX` $= 133$, `EX/MEM` $= 102$, and `MEM/WB` $= 69$ bits. All four match.

One detail to keep in mind: the simplified datapath on [Slide 32](#slide:L18-32) pipes a single 5-bit field, which handles a load's `rt` field. An R-type instruction writes `rd` instead of `rt`. The full datapath with control in the [second half of the lecture](#l18b-pipelined-architecture) carries both 5-bit fields into `ID/EX` and selects between them with `RegDst` in `EX`.

{{fig:l18a-corrected-datapath}} redraws [Slide 32](#slide:L18-32) with the green 5-bit destination register path and the updated register widths.

:::diagram l18a-corrected-datapath
Corrected pipelined datapath from Slide 32: the 5-bit destination register number travels in green through ID/EX (133 bits), EX/MEM (102 bits), and MEM/WB (69 bits) back to WN.
:::

:::explain
The drawing adds the green 5-bit bus along the bottom through ID/EX, EX/MEM, and MEM/WB, looping it back to the green WN port on the Register File. Read the four updated green widths beside the tall register bars: 64 bits for IF/ID, 133 bits for ID/EX, 102 bits for EX/MEM, and 69 bits for MEM/WB. Check why IF/ID stays at 64 bits: the green wire taps off the 32-bit instruction after IF/ID, so IF/ID stores no extra bits.
:::

:::keyidea The golden rule of pipelined datapaths {#l18a-golden-rule}
Every value an instruction needs in a later stage, including its 5-bit destination register number, must travel with that instruction through the pipeline registers.
:::

{slides:L18-28}

:::question Pipeline register contents for a store instruction {#l18a-q-store-registers}
Trace `sw $t3, 20($t4)` at `PC = 0x0040 0008` on the corrected pipelined datapath ([Slide 32](#slide:L18-32)). Here `$t4 = 400` is register 12 (`rs`), and `$t3 = 77` is register 11 (`rt`). List every data value `sw` writes into `IF/ID`, `ID/EX`, `EX/MEM`, and `MEM/WB`, and state which values a later stage actually uses.
:::

:::solution
**Given.** `sw $t3, 20($t4)` at `PC = 0x0040 0008`; `$t4 = 400`, register 12; `$t3 = 77`, register 11; immediate $= 20$; corrected datapath of [Slide 32](#slide:L18-32).

**Find.** Every data value written into `IF/ID`, `ID/EX`, `EX/MEM`, and `MEM/WB`, and which ones a later stage uses.

**Method.** Follow `sw` stage by stage, computing every wire entering each pipeline register, including wires whose outputs `sw` ignores.

1. **Written into `IF/ID` (end of `IF`):**
   - 32-bit `sw` instruction word: **used** in `ID` to decode fields and extract `rs`, `rt`, and the immediate.
   - `PC + 4`: $\text{0x0040\,0008} + 4 = \mathbf{\text{0x0040\,000C}}$ (passed onward, **unused** by `sw`).
2. **Written into `ID/EX` (end of `ID`):**
   - `PC + 4` $= \text{0x0040\,000C}$: **unused** by `sw` (feeds the branch adder in `EX`, which `sw` ignores).
   - Read data 1 (`$t4`) $= \mathbf{400}$: **used** in `EX` as the base address input to the ALU.
   - Read data 2 (`$t3`) $= \mathbf{77}$: **used** (passed through `EX` into `EX/MEM`, then used in `MEM` as the data to write).
   - Sign-extended immediate $= \mathbf{20}$: **used** in `EX` as the second ALU input (`ALUSrc = 1`).
   - 5-bit `rt` register number $= \mathbf{11}$: **unused** (`sw` writes no register).
3. **Written into `EX/MEM` (end of `EX`):**
   - Branch target: shift `20` left by 2 bits ($20 \times 4 = 80 = \text{0x50}$) and add to `PC + 4`: $\text{0x0040\,000C} + \text{0x50} = \mathbf{\text{0x0040\,005C}}$ (**unused** by `sw`).
   - `Zero` flag: ALU result is $420 \ne 0$, so `Zero` $= \mathbf{0}$ (**unused** by `sw`).
   - ALU result: $400 + 20 = \mathbf{420}$ (**used** in `MEM` as the Data Memory address).
   - Read data 2 $= \mathbf{77}$ (**used** in `MEM` as Data Memory `Write data`).
   - 5-bit register number $= \mathbf{11}$ (**unused** by `sw`).
4. **Written into `MEM/WB` (end of `MEM`):**
   - Data memory `RD` output (not read), ALU result `420`, and 5-bit number `11`: **none used**, because `sw` does nothing in `WB`.

**Check.** Verify the hex branch target arithmetic: $80 = 5 \times 16 + 0 = \text{0x50}$, and $\text{0x0C} + \text{0x50} = 12 + 80 = 92 = 5 \times 16 + 12 = \text{0x5C}$. Also count total field widths per register: `IF/ID` $32 + 32 = 64$; `ID/EX` $32 + 32 + 32 + 32 + 5 = 133$; `EX/MEM` $32 + 1 + 32 + 32 + 5 = 102$; `MEM/WB` $32 + 32 + 5 = 69$. Every width matches [Slide 32](#slide:L18-32).

**Answer.**

- `IF/ID` holds the `sw` instruction (used) and `0x0040 000C`.
- `ID/EX` holds `0x0040 000C`, **`400`**, **`77`**, **`20`** (the three values used later), and `11`.
- `EX/MEM` holds `0x0040 005C`, `Zero = 0`, **`420`** as the memory address, **`77`** as the write data, and `11`.
- `MEM/WB` holds values that are **all unused**, because `sw` writes no register in `WB`.
:::

{slides:L18-31}

:::question Identifying the victim register in the write-register bug {#l18a-q-write-register-bug}
Suppose the buggy datapath of [Slide 26](#slide:L18-26) and [Slide 31](#slide:L18-31) wires the Register File's `Write register` input directly to bits `[20:16]` (the `rt` field) leaving `IF/ID`. The following four instructions enter `IF` in clock cycles 1 to 4:

```mips
lw  $t0, 0($s0)
add $t1, $t2, $t3
sub $t4, $t5, $t6
and $t7, $s1, $s2
```

- **(a)** In which clock cycle does `lw` write to the Register File?
- **(b)** Which instruction is inside `IF/ID` during that cycle?
- **(c)** Which register wrongly receives the loaded word, and which register misses its update?
- **(d)** With the corrected datapath of [Slide 32](#slide:L18-32), which pipeline register supplies the `Write register` number in that cycle?
:::

:::solution
**Given.** Four instructions fetched in CC 1 to CC 4: `lw` in CC 1, `add` in CC 2, `sub` in CC 3, and `and` in CC 4. Buggy `Write register` is wired to `IF/ID` bits `[20:16]` (`rt`).

**Find.** (a) `lw`'s `WB` cycle. (b) Instruction in `IF/ID` then. (c) Corrupted and missed registers. (d) Fixed source of `Write register`.

**Method.** Locate every instruction's stage during `lw`'s `WB` cycle, then read the `rt` field of the instruction sitting in `IF/ID`.

**(a) Write cycle of `lw`.**

1. `lw` occupies IF in cycle 1, ID in cycle 2, EX in cycle 3, MEM in cycle 4, and **WB in cycle 5**.

**(b) Instruction in `IF/ID` during cycle 5.**

1. In cycle 5, the instruction in `ID` is the one fetched in cycle 4 (one cycle earlier), which is **`and $t7, $s1, $s2`**.
2. Because `IF/ID` feeds the `ID` stage, `IF/ID` holds **`and $t7, $s1, $s2`**.

**(c) Corrupted register and missed register.**

1. In R-type format (`and rd, rs, rt`), `rd` is `$t7`, `rs` is `$s1`, and the `rt` field at bits `[20:16]` is **`$s2`** (register 18).
2. Therefore the loaded word is wrongly written into **`$s2`**, corrupting it, while **`$t0`** (register 8) misses its update and keeps its old value.

**(d) Source after the fix.**

1. On the corrected datapath ([Slide 32](#slide:L18-32)), `lw`'s 5-bit destination number `8` (`$t0`) travels from `IF/ID` through `ID/EX` and `EX/MEM` into **`MEM/WB`**. `MEM/WB` then drives `Write register` in cycle 5.

**Check.** Count backward stage by stage in cycle 5: `WB` = cycle-1 instruction (`lw`), `MEM` = cycle-2 (`add`), `EX` = cycle-3 (`sub`), `ID` = cycle-4 (`and`). That confirms `and` is indeed in `IF/ID` during cycle 5.

**Answer.** (a) **Cycle 5**. (b) **`and $t7, $s1, $s2`**. (c) **`$s2`** is overwritten with the loaded word; **`$t0`** misses its update. (d) **`MEM/WB`**, via `ID/EX` and `EX/MEM`.
:::

## Quick Revision: Pipelining, Hazards and the Pipelined Datapath {slides:none} {#l18a-rev-pipelining}

:::recap Pipelining in numbers {#l18a-rev-numbers}
- Slide 4 delays (memory $2\text{ ns}$, ALU $2\text{ ns}$, register $1\text{ ns}$): single-cycle clock ==$8\text{ ns}$==; pipelined clock ==$2\text{ ns}$==. [Single-cycle versus pipelined](#l18a-single-vs-pipelined)
- Latency of one `lw` on the pipelined processor: ==$10\text{ ns}$== (five $2\text{ ns}$ slots, slower than $8\text{ ns}$ single-cycle). [Single-cycle versus pipelined](#l18a-single-vs-pipelined)
- Three loads: ==$24\text{ ns}$== single-cycle versus ==$14\text{ ns}$== pipelined (speedup $1.71$). [Single-cycle versus pipelined](#l18a-single-vs-pipelined)
- Potential speedup equals ==number of pipeline stages==; unbalanced Slide 4 stages cap the limiting speedup at ==$4$== instead of $5$. [Throughput and latency](#l18a-throughput-latency)
:::

:::recap Hazards and their fixes {#l18a-rev-hazards}
| Hazard | Cause | Fix on the slides | Cost here (ID branch) | Where |
| :- | :- | :- | :-: | :- |
| Structural | ==One shared memory== (IF and MEM clash) | Separate instruction and data memories | $0$ | [Structural hazards](#l18a-structural-hazards) |
| Control | ==Branch outcome== not yet known | Stall / predict not taken / delayed branch | ==$1$ / $0$ or $1$ / $0$== cycles | [Delayed branch](#l18a-delayed-branch) |
| Data (ALU to ALU) | ==Result not yet written== to register file | Forwarding (EX to EX) | $0$ | [Data hazards and forwarding](#l18a-data-forwarding) |
| Load-use data | ==Loaded value used next== (ready only after MEM) | One stall plus forwarding, or code reordering | ==$1$== cycle (0 if reordered) | [Load-use hazard](#l18a-load-use) |
:::

:::recap Pipeline registers {#l18a-rev-registers}
- The four inter-stage registers are `IF/ID`, `ID/EX`, `EX/MEM`, and `MEM/WB`. [Pipeline registers](#l18a-pipeline-registers)
- Data widths before and after the write-register fix: `IF/ID` $64$ (unchanged), `ID/EX` $128$ to ==$133$==, `EX/MEM` $97$ to ==$102$==, `MEM/WB` $64$ to ==$69$== bits. [Corrected datapath](#l18a-corrected-datapath)
- The extra 5 bits carried through `ID/EX`, `EX/MEM`, and `MEM/WB` hold the ==5-bit destination register number== so it arrives with the data in `WB`. [Write-register bug](#l18a-write-register-bug)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| pipelining | | #l18a-pipelined-architecture | Overlapping the execution of multiple instructions across separate hardware stages so a new instruction can start each cycle. |
| pipeline stage | stage; pipeline stages | #l18a-laundry | One separate step in an overlapped sequence of hardware units, such as IF, ID, EX, MEM, or WB. |
| potential speedup | | #l18a-throughput-latency | The best-case speedup of a pipeline, equal to the number of stages when all stages have equal length and no stalls occur. |
| hazard | pipeline hazard; hazards | #l18a-hazards | A condition in a pipeline that prevents the next instruction from executing in its planned clock cycle. |
| control hazard | control hazards | #l18a-hazards | A pipeline conflict where which instruction to fetch next depends on a branch instruction still in the pipeline. |
| data hazard | data hazards | #l18a-hazards | A pipeline conflict where an instruction needs a data value that an earlier instruction in the pipeline has not yet produced. |
| stall | pipeline stall; stalls | #l18a-hazards | Holding a later instruction back for one or more clock cycles until a pipeline hazard clears. |
| bubble | bubbles | #l18a-hazards | An empty, do-nothing slot that travels down the pipeline in place of a stalled or flushed instruction. |
| predict branch not taken | branch-not-taken prediction | #l18a-predict-not-taken | A control-hazard strategy that guesses a branch falls through and fetches the next sequential instruction immediately. |
| flush | flushed; flushing | #l18a-predict-not-taken | Discarding a wrongly fetched instruction from the pipeline by turning it into bubbles after a mispredicted branch. |
| delayed branch | | #l18a-delayed-branch | A branch design in which the instruction immediately following the branch always runs before the branch takes effect. |
| branch delay slot | delayed branch slot | #l18a-delayed-branch | The instruction position directly after a delayed branch, filled by the compiler with an instruction independent of the branch outcome. |
| forwarding | bypassing | #l18a-data-forwarding | Routing a computed result directly from an earlier pipeline stage to a later instruction's ALU input without waiting for WB. |
| load-use data hazard | load-use hazard | #l18a-load-use | A data hazard where the instruction right after a load uses the loaded register before MEM finishes reading it. |
| pipeline register | | #l18a-pipeline-registers | An internal hardware register between two neighbouring pipeline stages that holds values produced in one cycle for the next. |
| not pipelined | | | hide |
| Data hazard | | | hide |
| Reordered code | | | hide |
| Wrong register number | | | hide |
| ID stage | | | hide |
| left half shaded | | | hide |
| right half shaded | | | hide |
| one-stage stall | | | hide |
| IF/ID | | | hide |
| ID/EX | | | hide |
| EX/MEM | | | hide |
| MEM/WB | | | hide |
:::
