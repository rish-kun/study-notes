# Pipelined Architecture (slides 1 to 32) {slides:L18-1} {#l18a-pipelined-architecture}

The single-cycle processor of [Single Cycle Datapath Implementation](#l12-single-cycle-datapath-implementation) finishes one instruction in each long clock cycle. That cycle must be long enough for the slowest instruction, `lw` ([Single Cycle Control Unit](#l13-single-cycle-control-unit)). During the cycle, most of the hardware sits idle. The instruction memory works only at the start of the cycle, and the register file is written only at the end. The multicycle processor of [Multicycle Datapath Implementation](#l14-multicycle-datapath-implementation) has a shorter clock, but it still works on one instruction at a time. **Pipelining** means starting the next instruction before the one in front of it has finished, so that several instructions are in the processor at once, each in a different step. Then, while one instruction uses the arithmetic logic unit (ALU), the next one can already read its registers.

{slides:L18-2}

The agenda slide lists four topics: how instructions overlap in execution, the design of the datapath, hazards, and the design of the control unit. The slides look at hazards before they build the datapath, and these notes follow that order, because the hazards explain why the datapath needs some of its parts. The control unit is taught in [the second half of the lecture](#l18b-pipelined-architecture).

## The Pipelining Idea {slides:L18-3} {#l18a-pipelining-idea}

Before any processor, the slides show the idea on a job everyone knows: doing the laundry. Keep one question in mind through this section: when work overlaps, what exactly gets faster?

### The Laundry Analogy {#l18a-laundry}

Four loads of laundry, called A, B, C and D, each need four tasks: wash, dry, fold and store (put away). Each task takes 30 minutes.

Without pipelining, one person finishes all four tasks of load A before starting load B. One load takes $4 \times 30 = 120$ minutes. The four loads take $4 \times 120 = 480$ minutes, which is $480 / 60 = 8$ hours. Starting at 6 pm, the last load is put away at 2 am. That is the end of the time axis on [Slide 3](#slide:L18-3).

With pipelining, the washer is free as soon as load A moves to the dryer, so load B starts washing at 6:30 pm. The slide states the condition that makes this possible: **separate tasks use separate hardware and so can be overlapped**. The washer, the dryer, the folding table and the cupboard are four separate pieces of hardware. Load A still ends after 120 minutes, at 8 pm. Each later load starts 30 minutes after the one before it and takes the same 120 minutes, so it also ends 30 minutes later. Load D therefore ends $120 + 3 \times 30 = 120 + 90 = 210$ minutes after 6 pm. That is 3.5 hours, so the work is done at 9:30 pm.

The same number comes from counting 30-minute slots. A new load starts in each of the first 4 slots, and the last load needs 3 more slots for its other tasks: $4 + 3 = 7$ slots, and $7 \times 30 = 210$ minutes.

{{fig:l18a-laundry}} redraws both timelines of the slide, so you can see where the time goes.

:::diagram l18a-laundry
The laundry analogy of Slide 3: four loads done one after another (top, 6 pm to 2 am) and overlapped (bottom, 6 pm to 9:30 pm).
:::

:::explain
Each row is one load, A to D, and each coloured block is one 30-minute task: blue for wash, green for dry, amber for fold and violet for store. Start with the top panel and follow load A to the right: it finishes before load B begins, and load D ends at 2 am. Then look at the bottom panel, where each row starts one block later than the row above it. Find the column where all four colours are in use at the same time: from 7:30 pm to 8 pm, A is being stored while D is being washed.
:::

:::keyidea What pipelining improves
Pipelining does not make one load faster: load A takes 2 hours in both timelines. It makes loads finish more often. Once all four machines are busy, one load finishes every 30 minutes.
:::

Think of it like this: each machine is one hardware unit of the processor, and each load is one instruction. The analogy breaks in one place. A load of laundry never needs anything from the load before it, but an instruction often needs a result that an earlier instruction is still computing. That case is a data hazard, taught in [Pipeline Hazards](#l18a-hazards).

### Single-Cycle versus Pipelined Timing {slides:L18-4} {#l18a-single-vs-pipelined}

[Slide 4](#slide:L18-4) applies the same overlap to three `lw` instructions. Watch two numbers: the length of the clock cycle, and the time at which the last load finishes.

A load passes through five steps, and each step uses its own unit. Each step is one **pipeline stage**: one step of an instruction, done by its own hardware, taking one clock cycle of the pipeline. The stages have the short names you met in [Multicycle Datapath Implementation](#l14-multicycle-datapath-implementation). The first stage is instruction fetch (IF). The second is instruction decode and register read (ID). The third is execute (EX): the ALU computes a result or an address. The fourth is memory access (MEM). The fifth is write back (WB): the result is written into a register. Slide 4 labels the boxes by the hardware they use instead: "Instruction fetch", "Reg", "ALU", "Data access" and "Reg".

**Given.** The slide's unit times and program:

| Stage | Unit used by `lw` | Time |
| :- | :- | :-: |
| IF | instruction memory | 2 ns |
| ID | register file, read | 1 ns |
| EX | ALU | 2 ns |
| MEM | data memory | 2 ns |
| WB | register file, write | 1 ns |

The program is `lw $1, 100($0)`, `lw $2, 200($0)`, `lw $3, 300($0)`, one after another. The slides name registers by number here: `$1` is register 1.

**Find.** The clock cycle of each design, the time each design needs for the three loads, and the speedup.

**Method.** A single-cycle clock must fit the whole of the slowest instruction. A pipeline clock must fit the slowest stage, because every stage hands its instruction to the next stage on the same clock edge. The speedup is the old time divided by the new time, as in [the performance chapter](#l1-introduction-and-cpu-performance-measure).

:::steps Clocks and finishing times for three loads {#l18a-slide4-steps}
1. **Single-cycle clock.** One cycle must hold all five steps of `lw`: $2 + 1 + 2 + 2 + 1 = \mathbf{8}$ ns. The load sets the clock because it is the instruction that uses all five units.
2. **Pipeline clock.** The slowest of 2, 1, 2, 2 and 1 ns is $\mathbf{2}$ ns. ID and WB need only 1 ns, but they still get a full 2 ns cycle, because all stages share one clock.
3. **Three loads, single cycle.** The loads run one after another, 8 ns each: $3 \times 8 = \mathbf{24}$ ns.
4. **First load, pipelined.** It passes through five stages of 2 ns each: $5 \times 2 = \mathbf{10}$ ns.
5. **Third load, pipelined.** Each later load starts one cycle after the one before it, so it ends 2 ns later: $10 + 2 \times 2 = 10 + 4 = \mathbf{14}$ ns.
6. **Speedup.** $24 / 14 = \mathbf{1.71}$, to two decimals.
:::

So the clock is 8 ns against 2 ns, the three loads take 24 ns against 14 ns, and the speedup is 1.71.

**Check.** Read the start times off the slide's axis instead. The third single-cycle load starts at 16 ns and needs one 8 ns cycle: $16 + 8 = 24$ ns. The third pipelined load starts at 4 ns and needs five 2 ns cycles: $4 + 10 = 14$ ns. A wrong clock or a wrong stage count would break one of the two.

The pipeline wins even with only three instructions, although one load on its own takes longer in it: 10 ns against 8 ns. {{fig:l18a-single-vs-pipelined}} draws both timelines on one time scale.

:::diagram l18a-single-vs-pipelined
Slide 4 redrawn: three loads on the single-cycle processor (top, 8 ns clock) and on the pipeline (bottom, 2 ns clock).
:::

:::explain
Each row is one `lw`, and each box is one step: IF, then R for the slide's "Reg" (a register read or write), ALU and Data for "Data access". Start with the top panel: the five boxes of a load have widths 2, 1, 2, 2 and 1 ns, and the next load starts only when the 8 ns cycle ends. In the bottom panel, follow the grey 2 ns slots along the axis. Every step gets a whole slot, so each 1 ns R box sits in a slot that is half empty. Find the end of the third load in each panel: 24 ns at the top, 14 ns at the bottom.
:::

:::widget datapath-timing preset=l18-4
Change `reg` from 1 to 2 ns and watch which of the two clocks changes, then explain why the other one stays the same.
:::

### Throughput, Latency and the Slowest Stage {slides:L18-5} {#l18a-throughput-latency}

[Slide 5](#slide:L18-5) says in words what slide 4 showed in numbers. It answers two questions: what does pipelining speed up, and what limits it?

Two words from [the performance chapter](#l1-introduction-and-cpu-performance-measure) carry the answer. Latency (response time) is the time from the start to the end of one task. Throughput is the number of tasks finished per unit of time. The slide writes: **Pipelining does not reduce latency of a single task, it increases throughput of entire workload**. On slide 4, one `lw` takes 8 ns on the single-cycle processor and 10 ns on the pipeline, so its latency even grew. But once every stage holds an instruction, one load finishes every 2 ns instead of every 8 ns, so throughput grew by $8 / 2 = 4$ times.

The slide's second point is that the **pipeline rate is limited by the longest stage**. The clock cannot tick before the slowest stage has finished its work, and here that stage takes 2 ns.

The slide then gives the best case: the **potential speedup** equals the number of pipeline stages. Suppose the 8 ns of work of a load were split into 5 equal stages. Each stage would take $8 / 5 = 1.6$ ns, so a load would finish every 1.6 ns, which is $8 / 1.6 = 5$ times as often as every 8 ns. The real stages on slide 4 are not equal: the slowest takes 2 ns, so for a long program the speedup approaches $8 / 2 = 4$, not 5. The slide writes: **Unbalanced lengths of pipeline stages reduces speedup**.

You can see the speedup approach 4 with a long program of 1003 loads. That number is the notes' own choice; the slide uses three loads.

- Single cycle: $1003 \times 8 = 8024$ ns.
- Pipelined: the first load ends after 10 ns and each of the other 1002 loads 2 ns later: $10 + 1002 \times 2 = 10 + 2004 = 2014$ ns.
- Speedup: $8024 / 2014 = 3.98$.

So the pipeline gets close to 4 times faster, and it stays below 4 because the first load still needs its full 10 ns.

The same reasoning works for any pipeline. Write $N$ for the number of instructions, $k$ for the number of stages and $T$ for the clock period. The first instruction needs all $k$ stages, and each of the other $N - 1$ instructions ends one period later.

:::formula Time for N instructions on a pipeline {#l18a-pipeline-time}
$$
\text{time} = k \times T + (N - 1) \times T
$$
:::

On slide 4, $k = 5$, $T = 2$ ns and $N = 3$, so the time is $5 \times 2 + 2 \times 2 = 10 + 4 = 14$ ns.

:::pitfall Two mistakes about pipeline speed
- **"Each instruction runs faster in a pipeline."** It is tempting because a long program ends sooner. But a program of a single `lw` ends later on the pipeline of slide 4: after five 2 ns cycles, not one 8 ns cycle. Only the rate at which instructions finish goes up.
- **"Five stages make it five times faster."** It is tempting because the slide says the potential speedup is the number of stages. That needs equal stages and a long program. For the three loads of slide 4, "five times" predicts $24 / 5 = 4.8$ ns, but the pipeline needs 14 ns.
:::

The slowest stage sets the clock, and the number of stages sets only the best case for the speedup.

:::question Clock, latency and speedup with unequal stages {#l18a-q-unbalanced-stages}
The five steps of an instruction take these times on a processor: IF 250 ps, ID 150 ps, EX 200 ps, MEM 250 ps and WB 150 ps (1 ps is 0.001 ns). Take every instruction through all five steps, and ignore the delay of the registers between stages.

- **(a)** Find the clock period of the single-cycle processor and of a five-stage pipeline.
- **(b)** Find the latency of one instruction on each.
- **(c)** Find the time for 4 instructions and for 1000 instructions on each, and the two speedups.
- **(d)** The same 1000 ps of work is redesigned into 5 equal stages. Find the stage time and the limit of the speedup for a long program.
:::

:::solution
**Given.**

| Step | IF | ID | EX | MEM | WB |
| :- | :-: | :-: | :-: | :-: | :-: |
| Time (ps) | 250 | 150 | 200 | 250 | 150 |

**Find.** (a) Both clock periods. (b) Both latencies. (c) The times for 4 and for 1000 instructions, and the speedups. (d) The equal stage time and the speedup limit.

**Method.** A single-cycle clock holds all five steps, a pipeline clock holds the slowest step, and $N$ instructions on a $k$-stage pipeline with period $T$ take $k \times T + (N - 1) \times T$.

**(a) Clock periods.**

1. **Single cycle.** The sum of the steps: $250 + 150 + 200 + 250 + 150 = \mathbf{1000}$ ps.
2. **Pipeline.** The slowest of 250, 150, 200, 250 and 150 ps is $\mathbf{250}$ ps.

**(b) Latency of one instruction.**

1. **Single cycle.** One instruction takes one cycle: **1000** ps.
2. **Pipeline.** One instruction takes five cycles: $5 \times 250 = \mathbf{1250}$ ps. It is slower than on the single-cycle processor, because ID, EX and WB each wait out a full 250 ps cycle.

**(c) Times and speedups.**

1. **4 instructions, single cycle.** $4 \times 1000 = \mathbf{4000}$ ps.
2. **4 instructions, pipeline.** $1250 + 3 \times 250 = 1250 + 750 = \mathbf{2000}$ ps.
3. **Speedup for 4.** $4000 / 2000 = \mathbf{2.00}$.
4. **1000 instructions, single cycle.** $1000 \times 1000 = \mathbf{1\,000\,000}$ ps.
5. **1000 instructions, pipeline.** $1250 + 999 \times 250 = 1250 + 249\,750 = \mathbf{251\,000}$ ps.
6. **Speedup for 1000.** $1\,000\,000 / 251\,000 = \mathbf{3.98}$.

**(d) Equal stages.**

1. **Stage time.** $1000 / 5 = \mathbf{200}$ ps.
2. **Speedup limit.** For a long program one instruction finishes every 200 ps instead of every 1000 ps: $1000 / 200 = \mathbf{5}$.

**Check.**

- (a) The pipeline slots of one instruction add up to $5 \times 250 = 1250$ ps.
- (a) The idle parts of the ID, EX and WB slots: $(250 - 150) + (250 - 200) + (250 - 150) = 100 + 50 + 100 = 250$ ps.
- (a) Removing the idle parts leaves $1250 - 250 = 1000$ ps, the single-cycle clock.
- (b) The slots of one instruction, added one by one: $250 + 250 + 250 + 250 + 250 = 1250$ ps.
- (c) Count cycles for 1000 instructions: $1000 + 4 = 1004$ cycles of 250 ps, and $1004 \times 250 = 251\,000$ ps.
- (d) Five stages of 200 ps hold $5 \times 200 = 1000$ ps, exactly the original work.

**Answer.** (a) **1000 ps** single cycle and **250 ps** pipelined. (b) **1000 ps** and **1250 ps**: the pipeline makes one instruction slower. (c) 4 instructions: 4000 ps against 2000 ps, speedup **2.00**. 1000 instructions: 1 000 000 ps against 251 000 ps, speedup **3.98**. (d) **200 ps** stages, and the speedup limit rises from 4 to **5**.
:::

## Why MIPS Is Easy to Pipeline {slides:L18-6} {#l18a-mips-for-pipelining}

A pipeline works best when every instruction goes through the same stages in the same order. [Slide 6](#slide:L18-6) lists four features of the MIPS instruction set, the instruction set of [MIPS Instruction Set](#l4-mips-instruction-set), that make this possible.

The slide prints the three instruction formats as a reminder. Field widths are in bits:

| Format | Fields, left to right, with widths |
| :- | :- |
| R | op 6, rs 5, rt 5, rd 5, shamt 5, funct 6 |
| I | op 6, rs 5, rt 5, 16 bit address or constant |
| J | op 6, 26 bit address |

In these formats, `rs` and `rt` are the numbers of the registers an instruction reads, and `rd` is the register an R-type instruction writes. A load writes into its `rt` register instead. Each format adds up to the same length: $6 + 5 + 5 + 5 + 5 + 6 = 32$, $6 + 5 + 5 + 16 = 32$ and $6 + 26 = 32$ bits.

| Slide's point | What it gives the pipeline | Example |
| :- | :- | :- |
| All instructions are the same length | IF does the same work for every instruction: read one 32-bit word at the PC (program counter) and add 4. So the fetch and decode stages are similar for all instructions. | `add` at 0x0040 0000 and `lw` at 0x0040 0004 are each fetched in one read, and the next PC is the address plus 4. |
| Just a few instruction formats | `rs` and `rt` sit in the same bits (25 to 21 and 20 to 16) in R and I formats. So ID can read both registers while the opcode is still being decoded, and decode fits in one stage. | `add $t0, $s1, $s2` and `lw $t0, 8($s1)` both find `$s1` in bits 25 to 21. |
| Memory operands appear only in loads and stores | Every instruction can do its ALU work in EX and its memory access later, in exactly one stage, MEM. | `lw $t0, 8($s1)` computes `$s1` + 8 in EX and reads memory in MEM. |
| Operands are aligned in memory | A word starts at an address divisible by 4, so it sits inside one memory word. So one data transfer needs one memory access, and MEM takes one stage. | A word at address 1020, which is $4 \times 255$, is read in one access. |

As an addition to the slide, a contrast: an instruction set whose instructions have different lengths, or whose arithmetic instructions may read memory, would need extra stages or a stage used twice.

These four features let every MIPS instruction pass through the same five stages in the same order.

:::question An add that reads memory {#l18a-q-memory-operand-instruction}
Suppose the instruction set had an instruction `addm $t0, 8($t1)`. It means: add the word at memory address `$t1` + 8 to `$t0`, and put the sum in `$t0`. Using `$t1` = 100, the word at address 108 equal to 5, and `$t0` = 3, explain why `addm` does not fit the five stages IF, ID, EX, MEM and WB.
:::

:::solution
**Answer.** `addm` needs the ALU twice, with a memory read in between: once to compute the address and once to add the word it read. The five stages offer the ALU only in EX, which comes before MEM, so the add would need a sixth stage or a second ALU after MEM.

**Why.**

1. The address must be computed first, in EX: $100 + 8 = 108$. It is known at the end of EX.
2. The memory read comes next, in MEM. It reads the word 5 at address 108, so the 5 is known only at the end of MEM.
3. The add $3 + 5 = 8$ needs an ALU after MEM. The only ALU is in EX, and the instruction has already left EX.
4. So `addm` would need IF, ID, EX for the address, MEM for the read, EX again for the add, and then WB: six steps, with EX used twice.
5. Using EX twice clashes with other instructions. Say `addm` is fetched in cycle 1. Its second EX falls in cycle 5. The instruction fetched in cycle 3 reaches its own EX in cycle 5 too, so two instructions want the one ALU at once.
6. Slide 6's rule avoids all this. With memory operands only in loads and stores, the same work is `lw $t2, 8($t1)` followed by `add $t0, $t0, $t2`, and each of the two uses each stage once.

**Common wrong answer.** "MEM can do the add, because the word comes out of memory there." The data memory only reads and writes words; it has no adder, so the add still needs the ALU.
:::

## Pipeline Hazards {slides:L18-7} {#l18a-hazards}

The laundry never had to wait, but instructions sometimes do. This section names the three reasons why the next instruction cannot always start one cycle after the one in front of it.

A **hazard** is a situation in which the next instruction cannot run in the clock cycle planned for it. [Slide 7](#slide:L18-7) names three kinds:

| Kind | What goes wrong | Example from the coming slides |
| :- | :- | :- |
| **structural hazard** | Two instructions in different stages need the same hardware unit in the same cycle. | One memory asked for an instruction fetch and a load's data in the same cycle. |
| **control hazard** | Which instruction to fetch next depends on a branch that is still in the pipeline. | After `beq $1, $2, 40`, the next fetch depends on whether `$1` equals `$2`. |
| **data hazard** | An instruction needs a value that an earlier instruction, still in the pipeline, has not produced yet. | `sub $t2, $s0, $t3` needs the `$s0` that `add $s0, $t0, $t1` is still computing. |

The slide's own wording for the first kind is "different instructions, at different stages, in the pipeline want to use the same hardware resource". The slides look at each kind briefly before they build the datapath.

The simplest answer to any hazard is to wait. A **stall** holds a later instruction back for one cycle or more. The empty slot the stall leaves behind moves down the pipeline like an instruction that does nothing; the slides draw it as a cloud and call it a **bubble**. For example, if `lw` is held back one cycle, the stage it would have used in that cycle holds a bubble, and `lw` finishes one cycle later.

Three conventions hold in every figure of this chapter.

- Time runs to the right in 2 ns clock cycles. Cycle 1 is 0 to 2 ns, cycle 2 is 2 to 4 ns, and in general cycle $c$ ends at $2c$ ns.
- Slides 8 to 11 label each stage box by its hardware ("Instruction fetch", "Reg", "ALU", "Data access", "Reg"). The figures here use the stage names IF, ID, EX, MEM and WB, as slides 12 to 14 do.
- Red marks a conflict or a wrong path, green a forwarding path or a corrected path, grey a bubble, and blue the unit in use.

### Structural Hazards {slides:L18-8} {#l18a-structural-hazards}

The single-cycle datapath has two memories, one for instructions and one for data. [Slide 8](#slide:L18-8) asks what would happen with only one. The slide writes: **inadequate hardware to simultaneously support all instructions in the pipeline in the same clock cycle**.

The slide's case is four loads, `lw $1, 100($0)` to `lw $4, 400($0)`, fetched one per cycle. Suppose instructions and data share one memory with one read port, which means the memory can deliver one word per cycle. `lw $1` is fetched in cycle 1, so its MEM stage, its fourth stage, falls in cycle 4, from 6 to 8 ns. `lw $4` is fetched three cycles after `lw $1`, so its IF is also in cycle 4. In that cycle the memory must deliver two words: the data for `lw $1` and the instruction `lw $4`. It can deliver only one, so one of the two must wait. The slide marks this "Hazard if single memory". {{fig:l18a-structural-memory}} shows where the two requests meet.

:::diagram l18a-structural-memory
Slide 8 redrawn: with one memory, the data access of `lw $1` and the fetch of `lw $4` both need the memory from 6 to 8 ns.
:::

:::explain
Each row is one load, shifted one 2 ns cycle to the right of the row above. Start at the MEM box of the first row and the IF box of the fourth row: both are red and both sit in cycle 4, from 6 to 8 ns. Follow the red arrow between them, which marks the clash on the single memory. Then look along the same column for the other units: the second load is in EX and the third in ID, and neither of those needs the memory.
:::

The slide's last line is: **MIPS was designed to be pipelined: structural hazards are easy to avoid!** The datapath simply keeps separate instruction and data memories, as the [single-cycle datapath](#l12-single-cycle-datapath-implementation) already did. Then IF and MEM never compete. The multicycle design of [Multicycle Datapath Implementation](#l14-multicycle-datapath-implementation) could share one memory because it had only one instruction in progress at a time.

### Control Hazards, Solution 1: Stall {slides:L18-9} {#l18a-control-stall}

A branch decides which instruction comes next. The pipeline wants to fetch a new instruction in every cycle, so it would have to fetch before the branch has decided. [Slide 9](#slide:L18-9) writes the problem as: **need to make a decision based on the result of a previous instruction still executing in pipeline**.

The slide's program is `add $4, $5, $6`, then `beq $1, $2, 40`, then `lw $3, 300($0)`. The `beq` compares `$1` and `$2`; if they are equal, the next instruction comes from the branch target instead of from the next address. The slide's green note says that the **branch outcome is computed in ID stage with added hardware (later...)**. So the decision is known at the end of `beq`'s ID stage. `beq` is fetched in cycle 2, from 2 to 4 ns, so its ID ends at 6 ns.

The first solution is to stall. Nothing is fetched in cycle 3, because the pipeline does not yet know what to fetch; that cycle is a bubble. `lw` is fetched in cycle 4, at 6 ns. The slide marks 4 ns between the fetch of `beq` and the fetch of `lw`, instead of the usual 2 ns. So every branch costs one extra cycle, whether it is taken or not, because the pipeline waits in both cases. {{fig:l18a-control-stall}} shows the bubble.

:::diagram l18a-control-stall
Slide 9 redrawn: the pipeline stalls one cycle after beq until the branch outcome is known at the end of its ID stage.
:::

:::explain
The three rows are `add`, `beq` and `lw`. Find the grey bubble in cycle 3, under the blue ID box of `beq`: that is the cycle in which nothing is fetched. Follow the arrow from the end of `beq`'s ID box, where the decision is made, to the start of `lw`'s IF box at 6 ns. Then read the gap marked under the rows: 4 ns from one fetch to the next, where a stall-free pipeline has 2 ns.
:::

The note "added hardware (later...)" matters. The datapath that slides 17 to 32 build has no such hardware: on it, the branch decision is made in MEM, at the multiplexer labelled PCSrc that slide 17 circles. Lecture 21, on the second page of these notes, adds a comparator to ID. Slides 9 to 11 count as if it were already there, and so do these notes for those slides.

### Solution 2: Predict Branch Not Taken {slides:L18-10} {#l18a-predict-not-taken}

Waiting costs a cycle on every branch, even when the branch is not taken. [Slide 10](#slide:L18-10) guesses instead. **Predict branch not taken** means: keep fetching the next instruction in order, as if the branch will not be taken, and check the guess when the branch decides.

There are two cases, both drawn on the slide with the program of slide 9.

- **Prediction success.** The branch is not taken. `lw $3, 300($0)` was fetched in cycle 3, 2 ns after `beq`, and it is the right instruction. Nothing is lost.
- **Prediction failure.** The branch is taken. `lw` was fetched in cycle 3, but the right next instruction is `or $7, $8, $9` at the target. When `beq`'s ID ends at 6 ns, the pipeline throws `lw` away. Throwing away an instruction that was fetched by mistake is called a **flush**; the slide writes "undo (=flush) lw" and draws `lw`'s row as five bubbles. `or` is fetched in cycle 4, 4 ns after `beq`, so one cycle is lost.

| Case | Fetched right after `beq` | Gap from `beq`'s fetch to the right next fetch | Cycles lost |
| :- | :- | :-: | :-: |
| not taken (guess right) | `lw`, and it is kept | 2 ns | 0 |
| taken (guess wrong) | `lw`, then flushed; `or` fetched next | 4 ns | 1 |

A flush is safe here because the flushed `lw` has only been fetched. It writes nothing until its MEM and WB stages, so no register or memory word has changed yet. {{fig:l18a-predict-not-taken}} shows both cases.

:::diagram l18a-predict-not-taken
Slide 10 redrawn: predict branch not taken when the guess is right (top) and when it is wrong and lw is flushed (bottom).
:::

:::explain
The top panel is the right guess: three rows, each starting one cycle after the row above, with no bubble. In the bottom panel, find the row of five grey bubbles: it is the flushed `lw`, which entered IF in cycle 3. Then follow the `or` row underneath it and read its IF box: it starts at 6 ns, one cycle later than `lw` started in the top panel.
:::

:::widget pipeline-diagram preset=l18-10
Switch `taken` from 1 to 0 and watch what happens to the instruction fetched right after `beq`.
:::

### Solution 3: Delayed Branch {slides:L18-11} {#l18a-delayed-branch}

Both earlier solutions lose a cycle in some case. [Slide 11](#slide:L18-11) puts the cycle after a branch to work instead.

A **delayed branch** always runs the instruction right after the branch, whether or not the branch is taken; the branch takes effect one instruction later. The slide writes: **always execute the sequentially next statement with the branch executing after one instruction delay**. The position right after the branch is the **branch delay slot**, which the slide calls the "delayed branch slot". It is the compiler's job to put an instruction there that is independent of the branch outcome. The slide adds: **MIPS does this**.

The slide's program is `beq $1, $2, 40`, then `add $4, $5, $6` in the slot, then `lw $3, 300($0)`. In slide 9 the `add` came before the `beq`; here the compiler has moved it into the slot. The move is allowed for two reasons. First, `add` reads `$5` and `$6` and writes `$4`, while `beq` reads `$1` and `$2`, so they share no register and the comparison does not change. Second, `add` was going to run before the branch on both paths, so it must run on both paths, and the slot runs it on both. The three fetches come at 0, 2 and 4 ns, with no bubble. `beq` decides at the end of its ID, at 4 ns, just in time for the fetch after the slot. {{fig:l18a-delayed-branch}} shows the slot filled.

:::diagram l18a-delayed-branch
Slide 11 redrawn: beq followed by add in the branch delay slot, so no cycle is lost.
:::

:::explain
The three rows are `beq`, the `add` in the delay slot, and `lw`. Look at the first box of each row: they start at 0, 2 and 4 ns, one cycle apart, with no grey bubble anywhere. Follow the arrow from the end of `beq`'s ID box at 4 ns to the start of `lw`'s IF box, also at 4 ns: the decision arrives just as the fetch after the slot begins.
:::

As an addition to the slide: when the compiler finds no suitable instruction, it puts a `nop` (an instruction that does nothing) in the slot, and that cycle is lost after all.

The three solutions side by side, with the branch decided in ID as slides 9 to 11 assume:

| Solution | Cycles lost when taken | Cycles lost when not taken | Who does the work |
| :- | :-: | :-: | :- |
| stall | 1 | 1 | the hardware waits |
| predict not taken | 1 | 0 | the hardware guesses and flushes |
| delayed branch | 0 | 0 | the compiler fills the slot; a `nop` in the slot costs 1 |

So with the decision in ID, a branch costs at most one cycle with any of the three.

### Data Hazards and Forwarding {slides:L18-12} {#l18a-data-forwarding}

Instructions often use a result that the instruction just before them computed. [Slide 12](#slide:L18-12) shows that waiting for the register file would cost time, and how to avoid the wait. The slide's definition is: **instruction needs data from the result of a previous instruction still executing in pipeline**.

The slide draws this as an **instruction pipeline diagram**: one row per instruction, with boxes IF, ID, EX, MEM and WB along a time axis. The slide's rule is that **shade indicates use**: a box is shaded when its unit is in use. A shaded left half means the unit is written, and a shaded right half means it is read. So the WB box of `add` is shaded on the left, because WB writes the register file, and the ID box of `sub` is shaded on the right, because ID reads it.

The slide's case is `add $s0, $t0, $t1` followed by `sub $t2, $s0, $t3`.

- `add` is fetched in cycle 1, so its EX is cycle 3. The sum exists at the end of EX, at 6 ns.
- `add` writes `$s0` into the register file in WB, cycle 5, from 8 to 10 ns.
- `sub` is fetched in cycle 2, so its EX is cycle 4. It needs `$s0` at the start of its EX, at 6 ns.

Through the register file, the value would arrive at 8 ns at the earliest, 2 ns after `sub` needs it. The slide's red line runs from `add`'s WB back to `sub`'s EX: "data has to go back in time". But the sum already exists inside the pipeline at 6 ns. A wire from the output of `add`'s EX straight to the ALU input of `sub` delivers it at 6 ns: the slide's green line, "data is available in time". This is **forwarding**: a result is passed from where it is inside the pipeline directly to a later instruction, before it is written into the register file. Forwarding is also called bypassing; that name is an addition, not on the slide.

The slide's solution says **forward data if possible**. The words "if possible" matter. In the slides' drawings a forwarded value leaves the end of the stage that produces it and arrives at the start of the EX stage of the instruction that uses it. It can go forward in time or straight down, never back in time. {{fig:l18a-forwarding}} shows both lines.

:::diagram l18a-forwarding
Slide 12 redrawn: the result of add reaches sub too late through the register file (red) but in time by forwarding (green).
:::

:::explain
The top row is `add` and the bottom row is `sub`, one cycle later. Start at the end of `add`'s EX box, at 6 ns, and follow the green arrow straight down to the start of `sub`'s EX box: it does not go back in time. Then follow the red arrow from `add`'s WB box, which starts at 8 ns, to the same point: it has to run to the left, back in time, which is impossible. The blue halves follow the slide's rule: `add`'s WB box is blue on the left, because it writes.
:::

:::widget pipeline-diagram preset=l18-12
Switch `forward` from 1 to 0 and count how many cycles `sub` now waits; then switch it back and find the forwarding path.
:::

### The Load-Use Data Hazard {slides:L18-13} {#l18a-load-use}

Forwarding saved the `sub` above because the sum existed in time. [Slide 13](#slide:L18-13) shows a case where the value does not exist in time at all. The slide writes: **Forwarding may not be enough**.

The case is `lw $s0, 20($t1)` followed by `sub $t2, $s0, $t3`. The loaded word comes out of the data memory at the end of the load's MEM stage, cycle 4, at 8 ns. `sub` needs it at the start of its EX stage, cycle 4, at 6 ns. A forwarding wire would have to carry the value from 8 ns back to 6 ns, which is impossible. The slide says: "Without a stall it is impossible to provide input to the sub instruction in time". This case has a name. A **load-use data hazard** happens when an instruction uses the register that the load just before it loads. The slide's example uses an R-type instruction; slide 15 shows the same hazard with a store.

{slides:L18-14}

[Slide 14](#slide:L18-14) repeats slide 13 and adds a second panel with one stall. A row of bubbles takes the place `sub` had, and `sub` follows one cycle later, so its EX moves to cycle 5, from 8 to 10 ns. Now the loaded word leaves MEM at 8 ns, exactly when `sub`'s EX starts, and forwarding delivers it in time. The slide writes: "With a one-stage stall, forwarding can get the data to the sub instruction in time". The price is one cycle. {{fig:l18a-load-use}} shows both panels.

:::diagram l18a-load-use
Slides 13 and 14 redrawn: without a stall the loaded value would have to go back in time (top); one stall lets forwarding deliver it (bottom).
:::

:::explain
In the top panel, start at the end of the load's MEM box, at 8 ns. Follow the red arrow to the start of `sub`'s EX box at 6 ns: it runs to the left, so it cannot work. In the bottom panel, find the grey row of bubbles between the two instructions. Then follow the green arrow from the same MEM box to `sub`'s EX box, which now starts at 8 ns. Count the cycles in each panel: `sub` leaves WB in cycle 6 at the top and in cycle 7 at the bottom.
:::

:::widget pipeline-diagram preset=l18-13
Step through the cycles and find the cycle in which `sub` waits and the cycle in which its EX starts. The slide draws the wait as a row of bubbles; the widget shows it as `sub` holding its place for one more cycle.
:::

:::pitfall Two mistakes about data hazards
- **"Every dependence needs a stall."** It is tempting after the load case. But on slide 12 the result of `add` reaches `sub` by forwarding with no stall at all. A stall is needed only when the value comes out of MEM and the very next instruction needs it in EX.
- **"A load stalls whatever instruction comes next."** Only an instruction that uses the loaded register stalls. Put one other instruction between `lw $s0, 20($t1)` and the `sub`: then `sub` is fetched in cycle 3, its EX starts at 8 ns, and the loaded word leaves MEM at 8 ns, so there is no stall.
:::

### Reordering Code to Avoid a Stall {slides:L18-15} {#l18a-reorder-code}

The hardware answer to a load-use hazard costs a cycle. [Slide 15](#slide:L18-15), titled a "Software Solution", shows that the compiler can often remove the stall for free by changing the order of instructions.

**Given.** The slide's code:

```text
lw $t0, 0($t1)
lw $t2, 4($t1)
sw $t2, 0($t1)
sw $t0, 4($t1)
```

The code swaps two words in memory. If the word at address `$t1` holds A and the word at `$t1` + 4 holds B, then afterwards the word at `$t1` holds B and the word at `$t1` + 4 holds A.

**Find.** Where the code stalls, a reordering without the stall, and the number of cycles before and after.

**Method.** Two rules count the cycles. First, by the [pipeline time formula](#l18a-pipeline-time) with $k = 5$, a program of $N$ instructions with no stall takes $5 + (N - 1) = N + 4$ cycles, and each stall adds one cycle. Second, a store needs the value it writes in its EX stage, because the datapath picks it up there and carries it to MEM ([Slide 28](#slide:L18-28)). So a store whose data register was loaded by the instruction just before it is a load-use hazard too.

1. **Find the uses of loaded registers.** Line 3, `sw $t2`, uses `$t2` right after line 2 loads it: a load-use hazard, so 1 stall. The slide marks this "Data hazard". Line 4 uses `$t0` three instructions after line 1 loads it, so the word is ready in time and there is no stall.
2. **Find lines that may swap.** The two stores write different addresses, `$t1` + 0 and `$t1` + 4, and neither writes a register. So their order does not change the result.
3. **Reorder.** The slide swaps the stores, marked "Interchanged": `lw $t0, 0($t1)`, `lw $t2, 4($t1)`, `sw $t0, 4($t1)`, `sw $t2, 0($t1)`. Now `$t2` is used two instructions after its load, and `$t0` is used two instructions after its load, so there is no stall.
4. **Cycles, original order.** Four instructions and one stall: $4 + 4 + 1 = \mathbf{9}$ cycles.
5. **Cycles, reordered.** Four instructions and no stall: $4 + 4 = \mathbf{8}$ cycles.

So the reordering saves one cycle, from 9 cycles down to 8. {{fig:l18a-reorder-code}} draws both orders cycle by cycle.

:::diagram l18a-reorder-code
The code of Slide 15 cycle by cycle: the original order with one stall (top, 9 cycles) and the reordered code with none (bottom, 8 cycles).
:::

:::explain
Each grid has one row per instruction and one column per cycle. In the top grid, find the two grey "wait" cells in cycle 5. The first `sw` waits in ID for `$t2`, the `sw` behind it waits in IF, and every later box of both rows moves one column to the right. In the bottom grid, the two stores have swapped places and no cell is grey. The green arrows mark the loaded values that reach a store by forwarding. Find the last WB box of each grid: cycle 9 at the top, cycle 8 at the bottom.
:::

**Check.**

- Cycles: the last WB box in the figure sits in cycle 9 in the top grid and cycle 8 in the bottom grid, which is what the count rule gave.
- Same result: `$t2` holds B and `$t0` holds A. In the original order, line 3 writes B to `$t1` and line 4 writes A to `$t1` + 4. In the reordered code, line 3 writes A to `$t1` + 4 and line 4 writes B to `$t1`. Both orders leave B at `$t1` and A at `$t1` + 4.

:::widget pipeline-diagram preset=l18-15a
Find the stall in the original order, then open [the reordered code](#try:pipeline-diagram?preset=l18-15b) and check that every loaded value now arrives without a wait.
:::

:::keyidea The hazards of this lecture in one line each
Structural hazards are designed away with separate memories. A branch costs at most one cycle when it is decided in ID. A data hazard costs nothing with forwarding, except right after a load, where it costs one stall unless the compiler can reorder the code.
:::

{slides:L18-8}

:::question One memory for four loads {#l18a-q-single-memory}
Four instructions `lw $1, 100($0)`, `lw $2, 200($0)`, `lw $3, 300($0)` and `lw $4, 400($0)` are fetched one per cycle from cycle 1, as on slide 8. Instructions and data share one memory with one read port. Assume that when a fetch and a data access want the memory in the same cycle, the data access goes first and the fetch waits.

- **(a)** In which cycles is the memory busy with data accesses of the first three loads?
- **(b)** In which cycle is `lw $4` fetched?
- **(c)** In which cycle does `lw $4` leave WB, and how does that compare with separate instruction and data memories?
- **(d)** How many cycles would four `add` instructions take on the same single memory?
:::

:::solution
**Given.** Four loads fetched one per cycle from cycle 1, five stages each, one memory that delivers one word per cycle, and data accesses served before fetches.

**Find.** (a) The cycles with data accesses. (b) The fetch cycle of `lw $4`. (c) Its WB cycle, against separate memories. (d) The cycles for four `add` instructions.

**Method.** An instruction fetched in cycle $c$ reaches MEM, its fourth stage, in cycle $c + 3$, and a fetch can happen only in a cycle in which no data access uses the memory.

**(a) Data accesses.**

1. **`lw $1`.** Fetched in cycle 1, so MEM in $1 + 3 = \mathbf{4}$.
2. **`lw $2`.** Fetched in cycle 2, so MEM in $2 + 3 = \mathbf{5}$.
3. **`lw $3`.** Fetched in cycle 3, so MEM in $3 + 3 = \mathbf{6}$.

The memory is busy with data in cycles 4, 5 and 6.

**(b) Fetch of `lw $4`.** Test each cycle from the one it wants:

- Cycle 4: busy with `lw $1`'s data, so the fetch waits.
- Cycle 5: busy with `lw $2`'s data, so the fetch waits.
- Cycle 6: busy with `lw $3`'s data, so the fetch waits.
- Cycle 7: free, so `lw $4` is fetched in cycle **7**.

**(c) End of `lw $4`.** Its stages follow one per cycle: IF 7, ID 8, EX 9, MEM 10, WB **11**. In cycle 10 no fetch wants the memory, so its own data access does not wait. With separate memories nothing waits, and the four loads take $4 + 4 = \mathbf{8}$ cycles. The single memory costs $11 - 8 = \mathbf{3}$ cycles.

**(d) Four `add` instructions.** An `add` does nothing in MEM, so it never uses the memory for data. No fetch waits, and the time is $4 + 4 = \mathbf{8}$ cycles.

**Check.**

- (a) In time: cycle 4 runs from 6 to 8 ns, which is where slide 8 marks the clash between `lw $1` and `lw $4`.
- (c) `lw $4` is fetched in cycle 7 instead of cycle 4, so it is $7 - 4 = 3$ cycles late, and its WB moves from cycle 8 to $8 + 3 = 11$.

**Answer.** (a) Cycles **4, 5 and 6**. (b) Cycle **7**. (c) `lw $4` leaves WB in cycle **11**, 3 cycles later than the 8 cycles with separate memories. (d) **8** cycles: without data accesses, one memory causes no clash.
:::

{slides:L18-11}

:::question Branch costs over a whole loop {#l18a-q-branch-loop}
A loop has 5 instructions: 4 ordinary instructions and, at the end, a `beq` that jumps back to the first one. The loop runs 10 times, so the `beq` is taken 9 times and not taken the 10th time. One `add` follows the loop. There are no data hazards, and the branch is decided in ID, as slides 9 to 11 assume. Count the cycles from the first fetch until the `add` leaves WB:

- **(a)** with a stall after every branch;
- **(b)** with predict branch not taken;
- **(c)** with a delayed branch, where the compiler moves one of the 4 ordinary loop instructions into the delay slot. That instruction does not change `beq`'s registers.
:::

:::solution
**Given.** 5 instructions per iteration (4 ordinary, 1 `beq`), 10 iterations, `beq` taken 9 times and not taken once, 1 `add` after the loop, no data hazards, one cycle lost per bubble.

**Find.** The total cycles under (a) stall, (b) predict not taken and (c) delayed branch.

**Method.** Cycles = instructions + 4 + lost cycles, from the count rule of [Reordering Code](#l18a-reorder-code) with one more cycle for each bubble.

1. **Instructions run.** $5 \times 10 + 1 = 50 + 1 = \mathbf{51}$.
2. **Cycles with no loss.** $51 + 4 = \mathbf{55}$.

**(a) Stall.** Every `beq` loses one cycle, taken or not: $10 \times 1 = \mathbf{10}$ lost cycles, so the total is $55 + 10 = \mathbf{65}$.

**(b) Predict not taken.** The guess is wrong only when the branch is taken: $9 \times 1 = \mathbf{9}$ lost cycles. The 10th `beq` is not taken, so that guess is right and costs nothing. The total is $55 + 9 = \mathbf{64}$.

**(c) Delayed branch.** The loop body is now 3 ordinary instructions, the `beq` and the moved instruction in the slot: still 5 per iteration. The slot instruction runs on every iteration, the last one included, just as it did before the move. So 51 instructions still run, and no cycle is lost: the total is $55 + 0 = \mathbf{55}$.

**Check.**

- (a) against (b): the two differ only at the one `beq` that is not taken, where the guess saves the stall: $65 - 64 = 1$.
- (c): count the moved instruction. It runs once per iteration, 10 times, whether the branch then goes back or falls through, so the instruction count stays 51.

**Answer.** (a) **65 cycles**. (b) **64 cycles**: the guess is wrong 9 times out of 10, so it saves only one cycle here. (c) **55 cycles**, because the filled slot loses nothing.
:::

{slides:L18-14}

:::question Hazards in a four-instruction chain {#l18a-q-find-hazards}
The pipeline forwards results as on slides 12 to 14. It runs this code:

```text
lw  $t1, 0($t0)
add $t2, $t1, $t3
sub $t4, $t2, $t5
sw  $t4, 8($t0)
```

- **(a)** List every register that one instruction writes and a later one reads.
- **(b)** For each, say whether forwarding covers it or a stall is needed.
- **(c)** Give the cycle of each stage of each instruction, and the total number of cycles.
:::

:::solution
**Given.** The four instructions above, fetched in order from cycle 1. An ALU result exists at the end of EX, a loaded word at the end of MEM, and a forwarded value must arrive at the start of the using instruction's EX; a store needs its data in EX as well. A stall holds the waiting instruction in its stage, and the instruction behind it, for one cycle.

**Find.** (a) The dependences. (b) Forward or stall for each. (c) The stage cycles and the total.

**Method.** A value made in EX reaches the next instruction's EX in time; a value made in MEM reaches it only after one stall.

**(a) Dependences.**

1. `$t1`: written by `lw`, read by `add`.
2. `$t2`: written by `add`, read by `sub`.
3. `$t4`: written by `sub`, read by `sw` as the data to store.

`$t0` is read by `lw` and `sw` but written by no instruction, and `$t3` and `$t5` are only read, so they cause no hazard.

**(b) Forward or stall.**

1. `$t1`, `lw` to the next instruction: a load-use hazard, so **1 stall**.
2. `$t2`, `add` to the next instruction: an ALU result, so **forwarded**, no stall.
3. `$t4`, `sub` to the next instruction's store data: an ALU result, so **forwarded**, no stall.

**(c) Stage cycles.** The first two rows, in words. `lw` meets no wait: IF 1, ID 2, EX 3, MEM 4, WB 5. `add` is fetched in cycle 2 and is in ID in cycle 3. Its `$t1` leaves MEM only at the end of cycle 4, so `add` stays in ID for cycle 4 as well, and its EX starts in cycle 5.

| Instruction | IF | ID | EX | MEM | WB | Why |
| :- | :-: | :-: | :-: | :-: | :-: | :- |
| `lw $t1` | 1 | 2 | 3 | 4 | 5 | no wait |
| `add $t2` | 2 | 3 and 4 | 5 | 6 | 7 | `$t1` leaves MEM at the end of cycle 4, so 1 stall |
| `sub $t4` | 3 and 4 | 5 | 6 | 7 | 8 | held in IF behind `add`; `$t2` leaves EX at the end of cycle 5 and is forwarded into cycle 6 |
| `sw $t4` | 5 | 6 | 7 | 8 | 9 | `$t4` leaves EX at the end of cycle 6 and is forwarded into cycle 7 |

Slide 14 draws the same stall as a row of bubbles; here it is drawn as `add` staying in ID. Both give the same EX cycle for `add`. The last WB is in cycle **9**.

**Check.** The count rule: 4 instructions and 1 stall give $4 + 4 + 1 = 9$ cycles, the same as the table.

**Answer.** (a) `$t1` from `lw` to `add`, `$t2` from `add` to `sub`, `$t4` from `sub` to `sw`. (b) One **stall** for `$t1`; `$t2` and `$t4` are **forwarded**. (c) The code takes **9 cycles**, with stage cycles as in the table.
:::

{slides:L18-15}

:::question Moving a load to remove stalls {#l18a-q-reorder-loads}
The pipeline forwards results as on slides 12 to 14, and a store needs its data in EX. It runs:

```text
lw  $t1, 0($t0)
lw  $t2, 4($t0)
add $t3, $t1, $t2
sw  $t3, 12($t0)
lw  $t4, 8($t0)
add $t5, $t1, $t4
sw  $t5, 16($t0)
```

- **(a)** Find every stall and the total number of cycles.
- **(b)** Reorder the code, without changing what it computes, so that no stall is left.
- **(c)** Find the new total number of cycles.
:::

:::solution
**Given.** The seven instructions above, numbered 1 to 7 from the top. A loaded register used by the very next instruction costs 1 stall; a loaded register used two or more instructions later, and any ALU result, cost none.

**Find.** (a) The stalls and the cycles. (b) A stall-free order. (c) Its cycles.

**Method.** Cycles = instructions + 4 + stalls, and a stall comes only from a load whose register the next instruction reads.

**(a) Stalls in the original order.**

- Line 3, `add $t3`, reads `$t2`, loaded by line 2 right before it: **1 stall**. Its other register, `$t1`, was loaded two lines earlier: no stall.
- Line 4, `sw $t3`, reads `$t3`, an ALU result from line 3: forwarded, no stall.
- Line 6, `add $t5`, reads `$t4`, loaded by line 5 right before it: **1 stall**.
- Line 7, `sw $t5`, reads `$t5`, an ALU result from line 6: forwarded, no stall.

Cycles: $7 + 4 + 2 = \mathbf{13}$.

**(b) Reorder.** Move line 5, `lw $t4, 8($t0)`, up to third place:

```text
lw  $t1, 0($t0)
lw  $t2, 4($t0)
lw  $t4, 8($t0)
add $t3, $t1, $t2
sw  $t3, 12($t0)
add $t5, $t1, $t4
sw  $t5, 16($t0)
```

The move is allowed. The instructions it passes, `add $t3` and `sw $t3`, do not write `$t4` or `$t0`. The store writes address `$t0` + 12, and the load reads `$t0` + 8, so the store cannot change the loaded word.

Now test every use of a loaded register:

- `add $t3`, line 4, reads `$t2` from line 2: two lines later, no stall.
- `add $t5`, line 6, reads `$t4` from line 3: three lines later, no stall.
- The two stores read ALU results from the line just before them: forwarded, no stall.

**(c) New total.** $7 + 4 + 0 = \mathbf{11}$ cycles, which saves $13 - 11 = \mathbf{2}$ cycles.

**Check.**

- (a) Follow the last instruction: it is the 7th, so without stalls it would be fetched in cycle 7; two stalls make that cycle $7 + 2 = 9$, and its WB is four cycles later, in cycle $9 + 4 = 13$.
- (b) Same result: in both orders the word at `$t0` + 12 receives `$t1` + `$t2`, and the word at `$t0` + 16 receives `$t1` + `$t4`, with all three loaded from the same addresses.

**Answer.** (a) **Two stalls**, after the loads of `$t2` and `$t4`, so **13 cycles**. (b) Move `lw $t4, 8($t0)` to third place. (c) **11 cycles**, two fewer.
:::

## Building the Pipelined Datapath {slides:L18-16} {#l18a-pipelined-datapath}

So far the pipeline was only a timing picture. This section builds the hardware that can hold five instructions at once, starting from the single-cycle datapath.

### The Five Stages on the Single-Cycle Datapath {#l18a-five-stages}

[Slide 16](#slide:L18-16) recalls the five steps of an instruction by the stage names used since slide 4: IF, ID, EX, MEM and WB. It then compares how the single-cycle processor runs them with what a pipeline needs.

| Design | Steps per clock cycle | Hardware | Instructions in progress |
| :- | :- | :- | :- |
| single cycle | all five in one cycle | dedicated hardware for each step: two memories, the ALU and two adders | one |
| multicycle ([Multicycle Datapath Implementation](#l14-multicycle-datapath-implementation)) | one step per cycle | shared: one memory, one ALU | one |
| pipelined | one step per cycle | the dedicated hardware of single cycle, kept | a new one can start every cycle |

The slide ends with the question that leads to the pipeline: what happens if we break the execution into multiple cycles, but keep the extra hardware? Because every step keeps its own unit, five different instructions can use the five units in the same cycle.

{slides:L18-17}

[Slide 17](#slide:L18-17) draws the single-cycle datapath with its control signals and cuts it with four blue vertical lines into five stages. Each unit goes to the stage that uses it:

| Stage | Units in it on slide 17 |
| :- | :- |
| IF | PC, instruction memory, PC adder (PC + 4) |
| ID | register file (read), sign extension |
| EX | ALU with the multiplexer ALUSrc, shift left by 2, branch adder |
| MEM | data memory, multiplexer PCSrc |
| WB | multiplexer MemtoReg |

The register file is drawn in the ID column, but it is written in WB, with data that come back from the WB multiplexer. The slide also circles the multiplexer PCSrc in red, in the MEM column, with an arrow back to IF. On this datapath, the branch decision is made in MEM and sent back to the PC.

{slides:L18-18}

[Slide 18](#slide:L18-18) draws the same datapath in block form, without control lines, under the title "Review: Single-Cycle Datapath Steps". Its labels are short:

| Label | Meaning |
| :- | :- |
| `RN1`, `RN2` | read register number 1 and 2: the two registers the register file reads |
| `WN` | write register number (WN): the register the register file writes |
| `RD1`, `RD2` | read data 1 and 2: the two values read |
| `WD` | write data (WD): the value to write, on the register file and on the data memory |
| `ADDR`, `RD` | address (ADDR) and read data (RD) of a memory |
| `<<2` | shift left by 2, which multiplies the offset by 4 |
| `EXTND` | extend (EXTND): the sign extension from 16 to 32 bits |

Under the drawing the five stages are spelt out: Instruction Fetch, Instruction Decode, Execute/Address Calc., Memory Access and Write Back. The figures in the rest of this chapter use this block form. {{fig:l18a-five-stages}} redraws it with the five stages marked.

:::diagram l18a-five-stages
The single-cycle datapath of Slides 17 and 18 in block form, cut into the five stages IF, ID, EX, MEM and WB; the two paths that run right to left are red.
:::

:::explain
Read the drawing from left to right, one stage band at a time, with the units that slide 17 puts in each band. Almost every wire runs to the right. Find the two red wires that run to the left. One goes from the WB multiplexer back to WD of the register file. The other goes from the branch adder, through the multiplexer PCSrc, back to the PC.
:::

### Pipeline Registers {slides:L18-19} {#l18a-pipeline-registers}

When a new instruction starts every cycle, the unit on your left is already working for the next instruction. So each instruction must carry its own values with it.

[Slide 19](#slide:L18-19) answers slide 16's question. If the hardware is kept and execution is broken into cycles, **we may be able to start executing a new instruction at each clock cycle**. That is pipelining. But the slide adds a condition: we shall need extra registers to hold data between cycles. Here is why. Take `lw` in ID in cycle 2: the register file reads the registers named in its instruction word. In cycle 3, `lw` is in EX and needs its offset, but the instruction memory is now reading the next instruction. A wire straight from the instruction memory would carry the wrong word.

A **pipeline register** sits between two neighbouring stages. At the end of every clock cycle it stores everything the stage on its left produced, and during the next cycle it feeds the stage on its right. There are four, each named after the two stages it separates: `IF/ID`, `ID/EX`, `EX/MEM` and `MEM/WB`. Like the internal registers of the [multicycle datapath](#l14-multicycle-datapath-implementation), they are invisible to the programmer: no instruction can name them, unlike `$t0`.

{slides:L18-20}

[Slide 20](#slide:L18-20) adds the four registers to the datapath, with the note "Pipeline registers wide enough to hold data coming in". It prints their widths: 64, 128, 97 and 64 bits. Each width is the sum of the fields that cross the cut.

**Given.** Every field is 32 bits wide except Zero, the ALU's 1-bit output that says whether the result is 0.

| Pipeline register | Fields it holds, from the stage on its left | Why a later stage needs them |
| :- | :- | :- |
| `IF/ID` | instruction, PC + 4 | ID decodes the instruction; PC + 4 goes on to the branch adder |
| `ID/EX` | PC + 4, read data 1, read data 2, sign-extended immediate | EX uses all four |
| `EX/MEM` | branch target, Zero, ALU result, read data 2 | MEM needs the target and Zero for a branch, the ALU result as an address, read data 2 as store data |
| `MEM/WB` | memory read data, ALU result | WB writes one of the two into a register |

**Find.** The width of each pipeline register.

**Method.** Width = the sum of the widths of its fields.

| Pipeline register | Width = sum of field widths (bits) |
| :- | :- |
| `IF/ID` | $32 + 32 = \mathbf{64}$ |
| `ID/EX` | $32 + 32 + 32 + 32 = \mathbf{128}$ |
| `EX/MEM` | $32 + 1 + 32 + 32 = \mathbf{97}$ |
| `MEM/WB` | $32 + 32 = \mathbf{64}$ |

**Check.** Slide 20 prints 64, 128, 97 and 64 bits. A dropped field, or one counted twice, would change one of them.

These widths count data only. The control bits that travel with each instruction are added in [the second half of the lecture](#l18b-pipelined-architecture). {{fig:l18a-pipeline-registers}} shows the four registers on the datapath.

:::diagram l18a-pipeline-registers
The datapath of Slide 20 with the four pipeline registers IF/ID, ID/EX, EX/MEM and MEM/WB and their widths in bits.
:::

:::explain
The four tall amber bars are the pipeline registers, one at each cut between stages, with the width printed above each. Start at `IF/ID` and follow the two wires that enter it, the instruction and PC + 4. Then count the wires that enter `EX/MEM`: three 32-bit buses and the thin 1-bit Zero line, 97 bits in all. Notice that every wire into a bar comes from the left. The two grey wires run right to left, around the bars: one along the top to the PC, one along the bottom to WD.
:::

{slides:L18-21}

[Slide 21](#slide:L18-21) asks a question: **Only data flowing right to left may cause hazard..., why?** Most values move left to right, from one pipeline register to the next, one stage per cycle. Such a value always travels with its own instruction, so it always meets the right one. The slide draws two paths in red that run right to left:

1. The WB path: the write data from the WB multiplexer go back to the register file, which sits in ID.
2. The branch path: the branch target and the decision from `EX/MEM` go back through the multiplexer PCSrc to the PC, in IF.

A right-to-left path carries a value from an older instruction, further right, into a stage where a younger instruction is already working. The WB path can cause data hazards. Say `add $s0, $t0, $t1` is fetched in cycle 1 and writes `$s0` in WB in cycle 5. A `sub` that reads `$s0` and was fetched in cycle 2 was in ID in cycle 3, so it read the old `$s0` two cycles too early. The branch path can cause control hazards. A `beq` fetched in cycle 1 is in MEM in cycle 4, so its decision reaches the PC only after the instructions of cycles 2, 3 and 4 have been fetched. The slide says "may cause hazard": a right-to-left value causes a hazard only when a younger instruction needs it, as these two examples do.

The pipelined datapath is the single-cycle datapath cut into five stages, with a pipeline register at each cut. Only the two paths that run right to left can bring a value to the wrong instruction.

## Load and Store, Stage by Stage {slides:L18-22} {#l18a-load-store-stages}

Slides 22 to 30 follow one load and one store through the pipelined datapath, one stage per slide. Watching which pipeline register each value goes into shows a fault in the datapath of slide 20.

### A Load in Five Stages {#l18a-load-stages}

Take one load with real values and follow it, cycle by cycle, through the slides.

**Given.** `lw $s0, 20($t1)` at address 0x0040 0000. `$t1` holds 1000, and the word at address 1020 holds 55. `$s0` is register 16 and `$t1` is register 9, as numbered in [MIPS Instruction Set](#l4-mips-instruction-set). These values are the notes' own: the slides show no numbers.

In slides 22 to 30, the units in use are shaded blue, with the same rule as slide 12: a shaded right half means read, and a shaded left half means write. A pipeline register shaded on its left half is written at the end of the cycle; one shaded on its right half is read during the cycle.

**Find.** What each stage does, and what goes into each pipeline register.

{slides:L18-22..26}

:::steps A load through the five stages {#l18a-load-steps}
1. **IF, cycle 1** ([Slide 22](#slide:L18-22), "IF for Load, Store, ..."). The instruction memory is read at the PC, 0x0040 0000. The PC adder computes $\text{0x0040 0000} + 4 = \mathbf{0x0040\ 0004}$. The instruction and PC + 4 are written into `IF/ID`. PC + 4 also goes through the PC multiplexer back into the PC, ready for the next fetch.
2. **ID, cycle 2** ([Slide 23](#slide:L18-23), "ID for Load, Store, ..."). From the instruction in `IF/ID`, the register file reads register 9 (`rs`), so read data 1 is 1000. It also reads register 16 (`rt`), so read data 2 is the old value of `$s0`, which a load does not use. The sign extension turns the 16-bit 20 into a 32-bit 20. PC + 4, 1000, the old `$s0` and 20 are written into `ID/EX`.
3. **EX, cycle 3** ([Slide 24](#slide:L18-24), "EX for Load"). The multiplexer in front of the ALU's lower input, ALUSrc, picks the immediate. The ALU adds read data 1 and the immediate: $1000 + 20 = \mathbf{1020}$. The ALU result goes into `EX/MEM`, together with the branch adder's output, Zero and read data 2, which a load ignores.
4. **MEM, cycle 4** ([Slide 25](#slide:L18-25), "MEM for Load"). The data memory is read at address 1020 and gives **55**. The 55 goes into `MEM/WB`, together with the ALU result 1020.
5. **WB, cycle 5** ([Slide 26](#slide:L18-26), "WB for Load"). The WB multiplexer, MemtoReg, picks the memory data 55 instead of the ALU result. The register file writes 55 into the register whose number is on its write register input.
:::

So `$s0` should become 55, written in cycle 5.

**Check.** Each value a stage uses was written into the pipeline register on its left one cycle earlier. The 1000 and the 20 enter `ID/EX` at the end of cycle 2 and feed the ALU in cycle 3. The 1020 enters `EX/MEM` at the end of cycle 3 and is the address in cycle 4. The 55 enters `MEM/WB` at the end of cycle 4 and is written in cycle 5. A value taken from the wrong pipeline register would break this chain. {{fig:l18a-load-stages}} shows which units the load uses in each cycle.

:::diagram l18a-load-stages
The load of Slides 22 to 26, one row per cycle: the units it uses are blue, with the right half for a read and the left half for a write.
:::

:::explain
Each row is one cycle of the load and shows the same nine boxes: the instruction memory, `IF/ID`, the register file, `ID/EX`, the ALU, `EX/MEM`, the data memory, `MEM/WB` and the WB multiplexer. Start at the top row and follow the blue shading down and to the right, one stage per row. Find the register file in the last row: its left half is blue, because WB writes it, while in the second row its right half is blue, because ID reads it.
:::

IF and ID do the same work for every instruction, which is why the slides title them "for Load, Store, ...": the instruction is not decoded until the end of ID. EX, MEM and WB depend on the kind of instruction.

### The Wrong Write Register and the Fix for the Load {slides:L18-26} {#l18a-write-register-bug}

Step 5 wrote 55 into "the register whose number is on the write register input". [Slide 26](#slide:L18-26) asks where that number comes from, and the answer shows a bug.

On the datapath of slide 20, the write register input takes its 5-bit number from the instruction held in `IF/ID`. In cycle 5, `IF/ID` holds the instruction fetched in cycle 4. The load was fetched in cycle 1, so that instruction was fetched $4 - 1 = 3$ cycles later: it is the third instruction after the load, now in ID. So the 55 goes into the register named by that later instruction, and `$s0` keeps its old value. The slide circles the write register input and labels it "Wrong register number".

The same wire was correct on the single-cycle datapath. There, only one instruction was in the processor, so the instruction memory still held the load when the register file wrote. The bug appears only because `IF/ID` now holds a different instruction.

{slides:L18-27}

[Slide 27](#slide:L18-27), "Corrected Datapath for Load", carries the 5-bit write register number with the load. The number goes from `IF/ID` into `ID/EX` in cycle 2, into `EX/MEM` in cycle 3 and into `MEM/WB` in cycle 4. The write register input is then connected to `MEM/WB`. In cycle 5, the number 16 and the data 55 both come out of `MEM/WB`, so they belong to the same instruction. The slide draws the new wire in blue along the bottom of the datapath. {{fig:l18a-write-register-fix}} shows the wrong wire and the corrected one.

:::diagram l18a-write-register-fix
The write register bug of Slide 26 (left) and the corrected datapath for the load of Slide 27 (right).
:::

:::explain
Both panels show the register file and the four pipeline registers. In the left panel, follow the red 5-bit wire from `IF/ID` straight across to WN: it comes from whatever instruction is in ID. In the right panel, follow the green 5-bit wire from `IF/ID` through `ID/EX`, `EX/MEM` and `MEM/WB`, and back to WN: the number now arrives together with the write data, which comes from `MEM/WB` too.
:::

### A Store in Five Stages {slides:L18-28} {#l18a-store-stages}

A store shares IF and ID with the load, because those two stages are the same for every instruction. Slides 28 to 30 show what differs after that.

**Given.** `sw $s0, 24($t1)` with `$t1` = 1000 and `$s0` = 55. After IF and ID, which run as in steps 1 and 2 of the load, `ID/EX` holds read data 1 = 1000, read data 2 = 55 and the immediate 24. This time read data 2 matters: it is the value to store.

{slides:L18-28..30}

:::steps A store after ID {#l18a-store-steps}
1. **EX, cycle 3** ([Slide 28](#slide:L18-28), "EX for Store"). The ALU computes the address: $1000 + 24 = \mathbf{1024}$. Read data 2, the 55, passes from `ID/EX` into `EX/MEM`, because MEM needs it as the data to write.
2. **MEM, cycle 4** ([Slide 29](#slide:L18-29), "MEM for Store"). The data memory writes 55 at address 1024; the slide shades its left half, which means a write.
3. **WB, cycle 5** ([Slide 30](#slide:L18-30), "WB for Store"). Nothing is shaded: a store writes no register.
:::

So the word at address 1024 becomes 55 in cycle 4, and no register changes. The write register bug therefore does no harm to a store, but every instruction that writes a register needs the fix.

### The Corrected Datapath for Every Instruction {slides:L18-31} {#l18a-corrected-datapath}

Slide 27 fixed the datapath for one load. Slides 31 and 32 show the same bug and the same fix on the block datapath, for every instruction that writes a register.

[Slide 31](#slide:L18-31), "Bug in the Datapath", circles WN and says: **Write register number comes from another later instruction!** It is the bug of [the load](#l18a-write-register-bug), now for any instruction that writes a register.

{slides:L18-32}

[Slide 32](#slide:L18-32) is titled "Corrected Datapath". The slide writes: **Destination register number is also passed through ID/EX, EX/MEM and MEM/WB registers, which are now wider by 5 bits**. It prints the new widths, which follow from the widths of slide 20.

| Pipeline register | Width on slide 20 (bits) | New width = old width + 5 (bits) |
| :- | :-: | :- |
| `IF/ID` | 64 | **64**, unchanged: the number is still inside the 32-bit instruction |
| `ID/EX` | 128 | $128 + 5 = \mathbf{133}$ |
| `EX/MEM` | 97 | $97 + 5 = \mathbf{102}$ |
| `MEM/WB` | 64 | $64 + 5 = \mathbf{69}$ |

**Check.** Slide 32 prints 64, 133, 102 and 69 bits.

Slide 32 is a simplified datapath: it carries a single 5-bit field, the one that fed WN, which is `rt` for a load. An R-type instruction writes `rd` instead. The datapath with control in [the second half of the lecture](#l18b-pipelined-architecture) carries both fields into `ID/EX` and picks one with RegDst in EX. {{fig:l18a-corrected-datapath}} redraws slide 32.

:::diagram l18a-corrected-datapath
The corrected datapath of Slide 32: the 5-bit destination register number travels through ID/EX, EX/MEM and MEM/WB, which grow to 133, 102 and 69 bits.
:::

:::explain
The drawing is a simplified datapath of slide 20 with one more wire. Start at the green dot just right of `IF/ID`, where the number leaves the instruction. Follow the green 5-bit wire through `ID/EX`, `EX/MEM` and `MEM/WB`, then over the top and down into WN of the register file. Then read the widths above the four amber bars and find the one that did not change: `IF/ID`, still 64 bits.
:::

:::keyidea Every value travels with its own instruction
A value that a later stage needs must be carried in the pipeline registers together with its instruction. That holds for the destination register number too, which is why `ID/EX`, `EX/MEM` and `MEM/WB` each grow by 5 bits.
:::

{slides:L18-28}

:::question What a store leaves in the pipeline registers {#l18a-q-store-registers}
The instruction `sw $t3, 20($t4)` is at address 0x0040 0008. `$t4` is register 12 and holds 400. `$t3` is register 11 and holds 77. It runs on the corrected datapath of slide 32.

- **(a)** List what each pipeline register holds when the store leaves IF, ID, EX and MEM.
- **(b)** Say which of those values a later stage actually uses.
:::

:::solution
**Given.** `sw $t3, 20($t4)` at 0x0040 0008; `rs` is `$t4` = register 12, holding 400; `rt` is `$t3` = register 11, holding 77; immediate 20; the corrected datapath carries the `rt` field as its 5-bit number.

**Find.** (a) The contents of `IF/ID`, `ID/EX`, `EX/MEM` and `MEM/WB`. (b) Which contents a later stage uses.

**Method.** Each stage writes every value it produces into the pipeline register on its right, whether or not the instruction needs it.

**(a) Contents.**

1. **`IF/ID`, end of cycle 1.** The instruction word, and PC + 4: $\text{0x0040 0008} + 4 = \mathbf{0x0040\ 000C}$.
2. **`ID/EX`, end of cycle 2.** PC + 4 = 0x0040 000C; read data 1 = 400, from register 12; read data 2 = 77, from register 11; the sign-extended immediate 20; the 5-bit number 11.
3. **The ALU result.** $400 + 20 = \mathbf{420}$.
4. **The branch offset.** The branch adder adds PC + 4 and the immediate shifted left by 2: $20 \times 4 = \mathbf{80}$, which is 0x50.
5. **The branch target.** $\text{0x0040 000C} + \text{0x50} = \mathbf{0x0040\ 005C}$.
6. **`EX/MEM`, end of cycle 3.** The branch target 0x0040 005C; Zero = 0, because 420 is not 0; the ALU result 420; read data 2 = 77; the number 11.
7. **`MEM/WB`, end of cycle 4.** The memory read data field, which holds no useful value because the memory wrote instead of reading; the ALU result 420; the number 11.

**(b) Values used.**

- EX uses 400 and 20 from `ID/EX`.
- MEM uses 420 from `EX/MEM` as the address and 77 as the data to write.
- Nothing else is used. PC + 4, the branch target and Zero matter only for a branch. The number 11 and all of `MEM/WB` matter only for an instruction that writes a register, and a store writes none.

**Check.** Add up the fields listed in (a) and compare with slide 32. `ID/EX`: $32 + 32 + 32 + 32 + 5 = 133$ bits. `EX/MEM`: $32 + 1 + 32 + 32 + 5 = 102$ bits. `MEM/WB`: $32 + 32 + 5 = 69$ bits. A missing or extra field would change a sum.

**Answer.** (a) `IF/ID`: the instruction and **0x0040 000C**. `ID/EX`: 0x0040 000C, **400**, **77**, **20** and **11**. `EX/MEM`: **0x0040 005C**, Zero **0**, **420**, **77** and **11**. `MEM/WB`: no useful read data, **420** and **11**. (b) Only **400 and 20** in EX and **420 and 77** in MEM are used.
:::

{slides:L18-31}

:::question Which register the buggy datapath writes {#l18a-q-write-register-bug}
On the datapath of slide 26, before the fix, the write register input WN takes bits 20 to 16 (the `rt` field) of the instruction in `IF/ID`. This code is fetched one instruction per cycle from cycle 1:

```text
lw  $t0, 0($s0)
add $t1, $t2, $t3
sub $t4, $t5, $t6
and $t7, $s1, $s2
```

The word that `lw` loads is 9.

- **(a)** In which cycle does `lw` write the register file?
- **(b)** Which instruction is in `IF/ID` in that cycle?
- **(c)** Which register receives the 9, and which register misses its update?
- **(d)** On the corrected datapath, where does WN get its number, and which number is it?
:::

:::solution
**Given.** Four instructions fetched in cycles 1, 2, 3 and 4; WN wired to bits 20 to 16 of the instruction in `IF/ID`; the loaded word is 9. Register numbers: `$t0` = 8, `$s2` = 18.

**Find.** (a) The write cycle. (b) The instruction in `IF/ID` then. (c) The register written and the register missed. (d) The source and value of WN after the fix.

**Method.** An instruction fetched in cycle $c$ is in WB in cycle $c + 4$, and in any cycle `IF/ID` holds the instruction fetched one cycle earlier.

**(a) Write cycle.** `lw` is fetched in cycle 1, so WB is in $1 + 4 = \mathbf{5}$.

**(b) Instruction in `IF/ID`.** In cycle 5, `IF/ID` holds the instruction fetched in cycle $5 - 1 = 4$, which is the fourth instruction, `and`.

**(c) Register written.** `and $t7, $s1, $s2` is an R-type instruction, written as `rd, rs, rt`, so its `rt` field is `$s2`, register **18**. So the 9 is written into `$s2`, and `$t0`, register 8, keeps its old value.

**(d) After the fix.** WN takes its number from `MEM/WB`. The number has travelled with `lw` from `IF/ID` into `ID/EX` in cycle 2, `EX/MEM` in cycle 3 and `MEM/WB` in cycle 4. It is `lw`'s own `rt` field: **8**, which is `$t0`.

**Check.**

- (b) Read the five stages in cycle 5: WB, MEM, EX, ID and IF hold the instructions fetched in cycles 1, 2, 3, 4 and 5. ID, the stage fed by `IF/ID`, holds the one fetched in cycle 4: `and`.
- (c) Read the encoding order instead: the R format is op, rs, rt, rd, and `and $t7, $s1, $s2` puts `$s1` in rs, `$s2` in rt and `$t7` in rd. Bits 20 to 16 are the rt field, so they hold 18.

**Answer.** (a) Cycle **5**. (b) `and $t7, $s1, $s2`, the fourth instruction. (c) The 9 goes into `$s2`, register **18**, and `$t0` misses its update. (d) From `MEM/WB`, carrying **8**, the number of `$t0`.
:::

## Quick Revision: Pipelining, Hazards and the Pipelined Datapath {slides:none} {#l18a-rev-pipelining}

:::recap Pipelining in numbers {#l18a-rev-numbers}
| Fact | Value | Where |
| :- | :- | :- |
| Slide 4 clocks | single cycle ==8 ns==, pipelined ==2 ns== | [Timing](#l18a-single-vs-pipelined) |
| One `lw` on the pipeline | ==10 ns==, longer than on the single-cycle processor | [Timing](#l18a-single-vs-pipelined) |
| Three loads | ==24 ns== single cycle against ==14 ns== pipelined | [Timing](#l18a-single-vs-pipelined) |
| Time for $N$ instructions, $k$ stages, period $T$ | ==$k \times T + (N - 1) \times T$== | [Throughput](#l18a-throughput-latency) |
| What pipelining raises | ==throughput==, not latency | [Throughput](#l18a-throughput-latency) |
| Potential speedup | ==the number of stages==, with equal stages | [Throughput](#l18a-throughput-latency) |
| Speedup limit on slide 4 | ==4==, set by the 2 ns slowest stage | [Throughput](#l18a-throughput-latency) |
:::

:::recap Hazards and their fixes {#l18a-rev-hazards}
| Hazard | Cause | Fix on the slides | Cycles lost here | Where |
| :- | :- | :- | :- | :- |
| structural | ==one memory== for fetch and data | separate instruction and data memories | 0 | [Structural](#l18a-structural-hazards) |
| control | the next fetch depends on a ==branch outcome== | stall | ==1== per branch | [Stall](#l18a-control-stall) |
| control | as above | predict branch not taken | ==0 if right, 1 if wrong== | [Predict](#l18a-predict-not-taken) |
| control | as above | delayed branch, slot filled by the compiler | ==0== | [Delayed branch](#l18a-delayed-branch) |
| data | an ALU result needed by the next instruction | ==forwarding== | 0 | [Forwarding](#l18a-data-forwarding) |
| load-use | a ==loaded value used by the next instruction== | one stall, or reorder the code | ==1==, or 0 after reordering | [Load-use](#l18a-load-use) |
:::

:::recap Pipeline registers {#l18a-rev-registers}
- The four pipeline registers are `IF/ID`, `ID/EX`, `EX/MEM` and `MEM/WB`, each named after ==the two stages it separates==. [Pipeline registers](#l18a-pipeline-registers)
- Widths on slide 20: ==64, 128, 97 and 64== bits, the sum of the fields each one holds. [Pipeline registers](#l18a-pipeline-registers)
- Only data flowing ==right to left== may cause a hazard: the WB path and the branch path. [Pipeline registers](#l18a-pipeline-registers)
- The bug: the write register number came from ==the instruction in `IF/ID`==, three instructions after the load. [Write register](#l18a-write-register-bug)
- The fix carries the ==5-bit destination register number== to `MEM/WB`: widths 64, ==133==, ==102== and ==69== bits. [Corrected datapath](#l18a-corrected-datapath)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| pipelining | pipelined execution | #l18a-pipelined-architecture | Starting the next instruction before the one in front of it has finished, so that several instructions are in the processor at once, each in a different step. |
| pipeline stage | pipeline stages | #l18a-single-vs-pipelined | One step of an instruction (IF, ID, EX, MEM or WB), done by its own hardware in one clock cycle of the pipeline. |
| potential speedup | | #l18a-throughput-latency | The best speedup a pipeline can give: the number of stages, reached only with equal stages and a long program. |
| hazard | hazards; pipeline hazard | #l18a-hazards | A situation in which the next instruction cannot run in the clock cycle planned for it. |
| control hazard | control hazards | #l18a-hazards | A hazard in which the next instruction to fetch depends on a branch that is still in the pipeline. |
| data hazard | data hazards | #l18a-hazards | A hazard in which an instruction needs a value that an earlier instruction, still in the pipeline, has not produced yet. |
| stall | stalls; pipeline stall | #l18a-hazards | Holding a later instruction back for one cycle or more, so that a hazard can clear. |
| bubble | bubbles | #l18a-hazards | The empty slot a stall leaves; it moves down the pipeline like an instruction that does nothing. |
| predict branch not taken | branch-not-taken prediction | #l18a-predict-not-taken | Keep fetching the next instructions in order as if the branch falls through; flush them if the branch turns out taken. |
| flush | flushed; flushing | #l18a-predict-not-taken | Throwing away an instruction that was fetched by mistake, before it has changed any register or memory word. |
| delayed branch | delayed branches | #l18a-delayed-branch | A branch whose effect comes one instruction late: the instruction right after it always runs. |
| branch delay slot | delayed branch slot; delay slot | #l18a-delayed-branch | The position right after a delayed branch; the compiler fills it with an instruction independent of the branch outcome. |
| instruction pipeline diagram | | #l18a-data-forwarding | One row per instruction with boxes IF, ID, EX, MEM, WB along a time axis; a shaded left half means write, a shaded right half means read. |
| forwarding | bypassing | #l18a-data-forwarding | Passing a result from inside the pipeline straight to a later instruction's EX stage, before it is written into the register file. |
| load-use data hazard | load-use hazard | #l18a-load-use | A data hazard in which an instruction uses the register that the load just before it loads; forwarding alone cannot cover it, so it costs one stall. |
| nop | | #l18a-delayed-branch | An instruction that does nothing, used to fill a branch delay slot when no useful instruction fits. |
| MIPS does this | | | hide |
| shade indicates use | | | hide |
| forward data if possible | | | hide |
| Forwarding may not be enough | | | hide |
| forwarded | | | hide |
| Two stalls | | | hide |
:::
